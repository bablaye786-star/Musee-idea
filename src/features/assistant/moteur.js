// Guide du musée, sans modèle génératif : règles simples, puis recherche BM25 dans les fiches.
// Tout est calculé sur l'appareil. Chaque réponse renvoie vers ses fiches sources ; sinon, le guide dit qu'il ne sait pas.
import { salles, objets } from "../../data/musee.json";
import { racines } from "../../texte.js";

const docs = objets.map((o) => {
  const salle = salles.find((s) => s.id === o.salle).nom;
  const mots = racines(`${o.nom} ${o.nom} ${o.texte} ${salle} ${o.annee} ${o.futur ? "futur invention imaginee" : "reel"}`);
  return { o, mots };
});
const moyenne = docs.reduce((n, d) => n + d.mots.length, 0) / docs.length;
const motsSalle = salles.map((s) => ({ s, mots: new Set(racines(s.nom)) }));

// Texte en minuscules, sans accents, découpé en mots.
const mots = (t) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").split(/[^a-z0-9]+/).filter(Boolean);

export function chercher(question) {
  const q = [...new Set(racines(question))];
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
function sallesProches(question) {
  const q = new Set(racines(question));
  const score = salles.map((s) => docs.filter((d) => d.o.salle === s.id).reduce((n, d) => n + d.mots.filter((m) => q.has(m)).length, 0)
    + 3 * [...motsSalle.find((x) => x.s === s).mots].filter((m) => q.has(m)).length);
  const triees = salles.map((s, i) => ({ s, n: score[i] })).sort((a, b) => b.n - a.n);
  return triees[0].n > 0 ? triees.filter((x) => x.n > 0).map((x) => x.s) : salles;
}

function salleCitee(question) {
  const q = new Set(racines(question));
  const t = motsSalle.map(({ s, mots }) => ({ s, n: [...mots].filter((m) => q.has(m)).length })).sort((a, b) => b.n - a.n);
  return t[0].n > 0 ? t[0].s : null;
}

const AIDE = new Set(["bonjour", "salut", "bonsoir", "aide", "aider", "help", "merci"]);
const VISITE = new Set(["visite", "visiter", "parcours", "itineraire", "circuit"]);
const ORIENTATION = new Set(["salle", "salles", "plan", "orienter", "aller", "trouve", "trouver"]);

// Réponse structurée : { type, ... }. Types : vide, aide, annee, salle, visite, fiches, inconnu.
export function repondre(question) {
  const m = mots(question);
  if (!m.length) return { type: "vide" };

  const annee = m.find((x) => /^20[0-4]\d$/.test(x));
  if (annee) {
    const a = Number(annee);
    const avant = m.includes("avant"), apres = m.includes("apres") || m.includes("depuis");
    const liste = objets.filter((o) => (avant ? o.annee < a : apres ? o.annee > a : o.annee === a)).sort((x, y) => x.annee - y.annee);
    if (liste.length) return { type: "annee", annee: a, sens: avant ? "avant" : apres ? "apres" : "en", objets: liste };
  }

  const salle = salleCitee(question);
  if (m.some((x) => VISITE.has(x))) {
    const liste = salle ? objets.filter((o) => o.salle === salle.id).sort((x, y) => x.annee - y.annee) : [];
    return { type: "visite", salle, objets: liste };
  }
  if (salle && m.some((x) => ORIENTATION.has(x))) {
    return { type: "salle", salle, objets: objets.filter((o) => o.salle === salle.id) };
  }

  const resultats = chercher(question);
  const aide = m.some((x) => AIDE.has(x)) || (m.includes("peux") && (m.includes("faire") || m.includes("tu")));
  if (aide && (!resultats.length || resultats[0].part < 0.6)) return { type: "aide" };
  if (resultats.length) return { type: "fiches", resultats, incertain: resultats[0].part < 0.6 };
  return { type: "inconnu", proches: sallesProches(question) };
}
