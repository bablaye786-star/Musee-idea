import { useEffect, useRef, useState } from "react";
import { salles } from "../../data/musee.json";
import { useEnLigne } from "../../reglages.js";
import { t, fiche, nomSalle, useLangue } from "../../i18n.js";
import { statut } from "../../composants.jsx";
import { repondre } from "./moteur.js";

const EXEMPLES = {
  fr: ["Comment avoir de l'eau avec le brouillard ?", "Un vaccin contre le paludisme", "Qu'est-ce qui date de 2015 ?", "Une visite de la salle santé"],
  en: ["How can we get water from fog?", "A malaria vaccine", "What happened in 2015?", "A visit of the health room"],
  ar: ["كيف نحصل على الماء من الضباب؟", "لقاح ضد الملاريا", "ماذا حدث في 2015؟", "زيارة قاعة الصحة"],
};
const VOIX = { fr: "fr-FR", en: "en-GB", ar: "ar" };
const CLE = "musee2046-guide";
const MAX = 8;
const peutParler = typeof window !== "undefined" && "speechSynthesis" in window;

function lireHistorique() {
  try { return JSON.parse(localStorage.getItem(CLE)) ?? []; } catch { return []; }
}
function ecrireHistorique(h) {
  try { h.length ? localStorage.setItem(CLE, JSON.stringify(h)) : localStorage.removeItem(CLE); } catch { /* stockage indisponible */ }
}

const numSalle = (s) => salles.indexOf(s) + 1;
const nbFiches = (n) => (n > 1 ? t("{n} fiches", { n }) : t("1 fiche"));

// Liste courte de fiches sources, avec lien interne vers chacune.
function Sources({ objets }) {
  return (
    <ol className="mt-3 divide-y divide-encre/20 border-y border-encre/20">
      {objets.map((o) => (
        <li key={o.id} className="py-2">
          <a href={`#/objet/${o.id}`} className="lien">{fiche(o).nom}</a>
          <span className="block font-mono text-xs">{t("Source : fiche n° {id}", { id: o.id })} · {o.annee} · {statut(o)}</span>
        </li>
      ))}
    </ol>
  );
}

function LiensSalles({ liste }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {liste.map((s) => <li key={s.id}><a href={`#/salle/${s.id}`} className="bouton-trait inline-flex items-center">{t("Salle {n}", { n: numSalle(s) })}, {nomSalle(s.id)}</a></li>)}
    </ul>
  );
}

// Texte lu à voix haute : il reprend la réponse affichée, sans rien ajouter.
function enTexte(r) {
  const noms = (l) => l.map((o) => fiche(o).nom).join(" ; ");
  switch (r.type) {
    case "fiches": return `${r.incertain ? t("Réponse incertaine.") + " " : ""}${r.resultats.map(({ objet: o }) => `${fiche(o).nom}, ${o.annee}. ${fiche(o).texte}`).join(" ")}`;
    case "annee": return `${nbFiches(r.objets.length)} : ${r.objets.map((o) => `${fiche(o).nom}, ${o.annee}`).join(" ; ")}.`;
    case "salle": return `${t("Salle {n}", { n: numSalle(r.salle) })}, ${nomSalle(r.salle.id)} : ${noms(r.objets)}.`;
    case "visite": return r.salle ? `${t("Visite de la salle {n}, {nom}, dans l'ordre des dates :", { n: numSalle(r.salle), nom: nomSalle(r.salle.id) })} ${noms(r.objets)}.` : t("La visite guidée passe par les cinq salles en neuf étapes. Vous pouvez aussi choisir une salle.");
    case "inconnu": return t("Je ne sais pas. Aucune fiche du musée ne répond à cette question, et je n'invente pas de réponse.");
    case "jackpot": return t("Jackpot ! Ici, on ne mise que des jetons de visite. Allez voir la roulette des salles.");
    default: return t("Posez une question sur les objets, les salles ou les années du musée.");
  }
}

function Reponse({ r }) {
  if (r.type === "aide") return (
    <div>
      <p>{t("Je suis le guide du musée. Je cherche dans toutes les fiches et je cite toujours la fiche source. Je comprends le français, l'anglais et l'arabe. Vous pouvez me demander :")}</p>
      <ul className="mt-2 list-disc ps-6">
        <li>{t("un sujet : « eau », « vaccin », « télescope » ;")}</li>
        <li>{t("une année : « 2015 », « avant 2020 », « après 2030 » ;")}</li>
        <li>{t("une salle : « où est la salle santé ? » ;")}</li>
        <li>{t("une visite : « une visite de la salle terre ».")}</li>
      </ul>
    </div>
  );
  if (r.type === "jackpot") return (
    <div className="jackpot">
      <p><strong>{t("Jackpot !")}</strong> {t("Ici, on ne mise que des jetons de visite. Allez voir la roulette des salles.")}</p>
      <a href="#/roue" className="bouton mt-3">{t("Aller à la roulette")}</a>
    </div>
  );
  if (r.type === "inconnu") return (
    <div>
      <p><strong>{t("Je ne sais pas.")}</strong> {t("Aucune fiche du musée ne répond à cette question, et je n'invente pas de réponse.")}</p>
      <p className="mt-2">{r.proches.length < salles.length ? t("Ces salles parlent de sujets proches :") : t("Vous pouvez parcourir les salles :")}</p>
      <LiensSalles liste={r.proches} />
    </div>
  );
  if (r.type === "annee") return (
    <div>
      <p>{nbFiches(r.objets.length)} {r.sens === "avant" ? t("avant {a}", { a: r.annee }) : r.sens === "apres" ? t("après {a}", { a: r.annee }) : t("en {a}", { a: r.annee })} :</p>
      <Sources objets={r.objets} />
    </div>
  );
  if (r.type === "salle") return (
    <div>
      <p>{t("La salle {n}, {nom}, contient {total} fiches.", { n: numSalle(r.salle), nom: nomSalle(r.salle.id), total: r.objets.length })}</p>
      <a href={`#/salle/${r.salle.id}`} className="bouton mt-3">{t("Aller à la salle {n}", { n: numSalle(r.salle) })}</a>
      <Sources objets={r.objets} />
    </div>
  );
  if (r.type === "visite") return r.salle ? (
    <div>
      <p>{t("Visite de la salle {n}, {nom}, dans l'ordre des dates :", { n: numSalle(r.salle), nom: nomSalle(r.salle.id) })}</p>
      <Sources objets={r.objets} />
      <a href={`#/objet/${r.objets[0].id}`} className="bouton mt-3">{t("Commencer par la première fiche")}</a>
    </div>
  ) : (
    <div>
      <p>{t("La visite guidée passe par les cinq salles en neuf étapes. Vous pouvez aussi choisir une salle.")}</p>
      <a href="#/visite/1" className="bouton mt-3">{t("Commencer la visite guidée")}</a>
      <LiensSalles liste={salles} />
    </div>
  );
  return (
    <div>
      {r.incertain && <p className="mb-3 border-s-4 border-nuit ps-3"><strong>{t("Réponse incertaine :")}</strong> {t("seule une partie des mots de la question se trouve dans ces fiches.")}</p>}
      {r.resultats.map(({ objet: o }) => (
        <section key={o.id} className="mb-4 border-s-4 border-terre ps-4">
          <h3 className="font-titre text-2xl">{fiche(o).nom}</h3>
          <p className="font-mono text-sm">{o.annee} · {statut(o)}</p>
          <p className="mt-1">{fiche(o).texte}</p>
          <a href={`#/objet/${o.id}`} className="lien">{t("Source : fiche n° {id}", { id: o.id })}</a>
        </section>
      ))}
    </div>
  );
}

export default function Assistant() {
  const langue = useLangue();
  const [question, setQuestion] = useState("");
  const [reponse, setReponse] = useState(null);
  const [historique, setHistorique] = useState(lireHistorique);
  const enLigne = useEnLigne();
  const champ = useRef(null);
  useEffect(() => () => peutParler && speechSynthesis.cancel(), []);

  function demander(q) {
    setQuestion(q);
    const debut = performance.now();
    const r = repondre(q);
    const ms = performance.now() - debut;
    if (r.type === "vide") return setReponse(null);
    setReponse({ q, r, ms });
    const h = [q, ...historique.filter((x) => x !== q)].slice(0, MAX);
    setHistorique(h);
    ecrireHistorique(h);
  }

  function effacer() {
    setHistorique([]);
    ecrireHistorique([]);
    champ.current?.focus();
  }

  function ecouter() {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(enTexte(reponse.r));
    u.lang = VOIX[langue];
    speechSynthesis.speak(u);
  }

  return (
    <>
      <p className="planche">{t("Guide du musée · Recherche sur l'appareil")}</p>
      <h1 className="titre mt-2">{t("Le guide")}</h1>
      <p className="mt-3 max-w-xl">
        {t("Il cherche dans les fiches du musée et cite sa source. Il fonctionne sur votre appareil, sans connexion, et n'envoie rien.")}
      </p>
      <p className="mt-2 font-mono text-sm">{enLigne ? t("Connexion active, le guide n'en a pas besoin") : t("Hors connexion, le guide reste disponible")}</p>
      <form className="mt-6 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); demander(question); }}>
        <label htmlFor="q" className="sr-only">{t("Votre question")}</label>
        <input id="q" ref={champ} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={t("Votre question, en français, anglais ou arabe")} autoComplete="off" dir="auto"
          className="min-h-12 min-w-0 flex-1 rounded-full border-[1.5px] border-encre/50 bg-[var(--surface)] px-5 py-3 placeholder:text-encre/50" />
        <button className="bouton">{t("Demander")}</button>
      </form>
      <p className="mt-4 text-sm">{t("Exemples :")}</p>
      <ul className="mt-1 flex flex-wrap gap-2">
        {EXEMPLES[langue].map((x) => (
          <li key={x}><button type="button" onClick={() => demander(x)} className="min-h-11 rounded-full border border-encre/40 px-4 py-2 text-start text-sm transition-colors hover:border-[#e3c77d]">{x}</button></li>
        ))}
      </ul>

      <div aria-live="polite" className="mt-8">
        {reponse && (
          <section aria-label={t("Réponse du guide")}>
            <h2 className="mb-3 font-mono text-sm">{t("Question :")} <span dir="auto">{reponse.q}</span></h2>
            <Reponse r={reponse.r} />
            <div className="mt-4 flex flex-wrap items-center gap-4">
              {peutParler && <button type="button" onClick={ecouter} className="bouton-trait">{t("Écouter la réponse")}</button>}
              <p className="font-mono text-xs">{t("Calculé sur l'appareil en {ms} ms", { ms: reponse.ms.toFixed(1) })} · <a href="#/mesures" className="lien">{t("Mesures")}</a></p>
            </div>
          </section>
        )}
      </div>

      {historique.length > 0 && (
        <section className="mt-10" aria-labelledby="titre-historique">
          <h2 id="titre-historique" className="font-titre text-2xl">{t("Vos questions")}</h2>
          <p className="text-sm">{t("Gardées seulement dans ce navigateur.")}</p>
          <ul className="mt-2">
            {historique.map((x) => <li key={x}><button type="button" onClick={() => demander(x)} className="lien min-h-11 text-start" dir="auto">{x}</button></li>)}
          </ul>
          <button type="button" onClick={effacer} className="bouton-trait mt-3">{t("Effacer l'historique")}</button>
        </section>
      )}
    </>
  );
}
