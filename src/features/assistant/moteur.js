// Guide du musée, sans modèle génératif : règles simples, puis recherche BM25 dans les fiches.
// Questions en français, anglais ou arabe. Tout est calculé sur l'appareil.
// Chaque réponse renvoie vers ses fiches sources ; sinon, le guide dit qu'il ne sait pas.
import { salles, objets } from "../../data/musee.json";
import trad from "../../data/traductions.json";
import { racines, jetons } from "../../texte.js";
import { objetsDe } from "../../salles.js";

const STATUT = { fr: ["futur invention imaginee", "reel"], en: ["future invention imagined", "real"], ar: ["مستقبل اختراع متخيل", "حقيقي"] };
const champ = (o, l) => (l === "fr" ? o : trad[l].objets[o.id]);
const salleEn = (id, l) => (l === "fr" ? salles.find((s) => s.id === id).nom : trad[l].salles[id]);
// Autres mots pour trouver la salle 2046.
const ALIAS = { futur: { fr: "futur avenir", en: "future", ar: "المستقبل" } };

// Un index par langue, construit à la première question dans cette langue.
const index = {};
function indexDe(l) {
  if (index[l]) return index[l];
  const docs = objets.map((o) => {
    const f = champ(o, l);
    return { o, mots: racines(`${f.nom} ${f.nom} ${f.texte} ${salleEn(o.salle, l)} ${o.annee} ${STATUT[l][o.futur ? 0 : 1]}`, l) };
  });
  const moyenne = docs.reduce((n, d) => n + d.mots.length, 0) / docs.length;
  const motsSalle = salles.map((s) => ({ s, mots: new Set(racines(`${salleEn(s.id, l)} ${ALIAS[s.id]?.[l] ?? ""}`, l)) }));
  return (index[l] = { docs, moyenne, motsSalle });
}

export function chercher(question, l = "fr") {
  const { docs, moyenne } = indexDe(l);
  const q = [...new Set(racines(question, l))];
  if (!q.length) return [];
  return docs
    .map(({ o, mots }) => {
      let score = 0, trouves = 0;
      for (const m of q) {
        const f = mots.filter((x) => x === m).length;
        if (!f) continue;
        trouves++;
        const n = docs.filter((d) => d.mots.includes(m)).length;
        const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
        score += (idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * mots.length) / moyenne));
      }
      return { objet: o, score, part: trouves / q.length };
    })
    .filter((r) => r.score > 1 && r.part >= 0.34)
    .sort((a, b) => b.part - a.part || b.score - a.score)
    .slice(0, 3);
}

// Salles dont le nom ou les fiches partagent au moins un mot avec la question.
function sallesProches(question, l) {
  const { docs, motsSalle } = indexDe(l);
  const q = new Set(racines(question, l));
  const score = salles.map((s) => docs.filter((d) => d.o.salle === s.id).reduce((n, d) => n + d.mots.filter((m) => q.has(m)).length, 0)
    + 3 * [...motsSalle.find((x) => x.s === s).mots].filter((m) => q.has(m)).length);
  const triees = salles.map((s, i) => ({ s, n: score[i] })).sort((a, b) => b.n - a.n);
  return triees[0].n > 0 ? triees.filter((x) => x.n > 0).map((x) => x.s) : salles;
}

function salleCitee(question, l) {
  const q = new Set(racines(question, l));
  const t = indexDe(l).motsSalle.map(({ s, mots }) => ({ s, n: [...mots].filter((m) => q.has(m)).length })).sort((a, b) => b.n - a.n);
  return t[0].n > 0 ? t[0].s : null;
}

const ens = (s) => new Set(s.split(" "));
const AIDE = ens("bonjour salut bonsoir aide aider merci help hello hi thanks مرحبا سلام مساعده ساعدني شكرا تستطيع");
const VISITE = ens("visite visiter parcours itineraire circuit visit itinerary route زياره جوله مسار");
const ORIENTATION = ens("salle salles plan orienter aller trouve trouver room rooms where map find قاعه قاعات اين خريطه");
const AVANT = ens("avant before قبل");
const APRES = ens("apres depuis after since بعد منذ");
const JACKPOT = ens("jackpot casino roulette croupier all bluff");

// Langue de la question : arabe si elle contient des lettres arabes, sinon français ou anglais selon les mots reconnus.
function langueDe(question) {
  if (/[؀-ۿ]/.test(question)) return "ar";
  const fr = racines(question, "fr"), en = racines(question, "en");
  const connus = (l, q) => { const { docs } = indexDe(l); return q.filter((m) => docs.some((d) => d.mots.includes(m))).length / (q.length || 1); };
  return connus("en", en) > connus("fr", fr) ? "en" : "fr";
}

// Réponse structurée : { type, langue, ... }. Types : vide, aide, jackpot, annee, salle, visite, fiches, inconnu.
export function repondre(question) {
  const m = jetons(question);
  if (!m.length) return { type: "vide" };
  const l = langueDe(question);

  if (m.includes("jackpot") || /\ball[ -]in\b/i.test(question) || (m.length <= 2 && m.some((x) => JACKPOT.has(x)))) return { type: "jackpot", langue: l };

  const salle = salleCitee(question, l);
  if (m.some((x) => VISITE.has(x))) {
    const liste = salle ? [...objetsDe(salle.id)].sort((x, y) => x.annee - y.annee) : [];
    return { type: "visite", langue: l, salle, objets: liste };
  }
  const annee = m.find((x) => /^20[0-4]\d$/.test(x));
  if (annee) {
    const a = Number(annee);
    const avant = m.some((x) => AVANT.has(x)), apres = m.some((x) => APRES.has(x));
    const liste = objets.filter((o) => (avant ? o.annee < a : apres ? o.annee > a : o.annee === a)).sort((x, y) => x.annee - y.annee);
    if (liste.length) return { type: "annee", langue: l, annee: a, sens: avant ? "avant" : apres ? "apres" : "en", objets: liste };
  }

  if (salle && m.some((x) => ORIENTATION.has(x))) {
    return { type: "salle", langue: l, salle, objets: objetsDe(salle.id) };
  }

  const resultats = chercher(question, l);
  const aide = m.some((x) => AIDE.has(x)) || (m.includes("peux") && (m.includes("faire") || m.includes("tu"))) || (m.includes("can") && m.includes("you"));
  if (aide && (!resultats.length || resultats[0].part < 0.6)) return { type: "aide", langue: l };
  if (resultats.length) return { type: "fiches", langue: l, resultats, incertain: resultats[0].part < 0.6 };
  return { type: "inconnu", langue: l, proches: sallesProches(question, l) };
}
