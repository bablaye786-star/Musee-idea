import { useEffect, useRef, useState } from "react";
import { salles } from "../../data/musee.json";
import { useEnLigne } from "../../reglages.js";
import { repondre } from "./moteur.js";

const exemples = ["Comment avoir de l'eau avec le brouillard ?", "Un vaccin contre le paludisme", "Qu'est-ce qui date de 2015 ?", "Une visite de la salle santé"];
const CLE = "musee2046-guide";
const MAX = 8;
const peutParler = typeof window !== "undefined" && "speechSynthesis" in window;

function lireHistorique() {
  try { return JSON.parse(localStorage.getItem(CLE)) ?? []; } catch { return []; }
}
function ecrireHistorique(h) {
  try { h.length ? localStorage.setItem(CLE, JSON.stringify(h)) : localStorage.removeItem(CLE); } catch { /* stockage indisponible */ }
}

const statut = (o) => (o.futur ? "Invention imaginée" : "Repère réel");
const numSalle = (s) => salles.indexOf(s) + 1;

// Liste courte de fiches sources, avec lien interne vers chacune.
function Sources({ objets }) {
  return (
    <ol className="mt-3 divide-y divide-encre/20 border-y border-encre/20">
      {objets.map((o) => (
        <li key={o.id} className="py-2">
          <a href={`#/objet/${o.id}`} className="lien">{o.nom}</a>
          <span className="block font-mono text-xs">Source : fiche n° {o.id} · {o.annee} · {statut(o)}</span>
        </li>
      ))}
    </ol>
  );
}

function LiensSalles({ liste }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-2">
      {liste.map((s) => <li key={s.id}><a href={`#/salle/${s.id}`} className="bouton-trait inline-flex items-center">Salle {numSalle(s)}, {s.nom}</a></li>)}
    </ul>
  );
}

// Texte lu à voix haute : il reprend la réponse affichée, sans rien ajouter.
function enTexte(r) {
  switch (r.type) {
    case "fiches": return `${r.incertain ? "Réponse incertaine. " : ""}${r.resultats.map(({ objet: o }) => `${o.nom}, ${o.annee}. ${o.texte}`).join(" ")}`;
    case "annee": return `${r.objets.length} fiche${r.objets.length > 1 ? "s" : ""} : ${r.objets.map((o) => `${o.nom}, ${o.annee}`).join(" ; ")}.`;
    case "salle": return `Salle ${numSalle(r.salle)}, ${r.salle.nom} : ${r.objets.map((o) => o.nom).join(" ; ")}.`;
    case "visite": return r.salle ? `Visite de la salle ${r.salle.nom}, par date : ${r.objets.map((o) => o.nom).join(" ; ")}.` : "Je propose la visite guidée en huit étapes, ou une visite par salle.";
    case "inconnu": return "Je ne sais pas. Aucune fiche du musée ne répond à cette question.";
    default: return "Posez une question sur les objets, les salles ou les années du musée.";
  }
}

function Reponse({ r }) {
  if (r.type === "aide") return (
    <div>
      <p>Je suis le guide du musée. Je cherche dans les vingt fiches et je cite toujours la fiche source. Vous pouvez me demander :</p>
      <ul className="mt-2 list-disc pl-6">
        <li>un sujet : « eau », « vaccin », « télescope » ;</li>
        <li>une année : « 2015 », « avant 2020 », « après 2030 » ;</li>
        <li>une salle : « où est la salle santé ? » ;</li>
        <li>une visite : « une visite de la salle terre ».</li>
      </ul>
    </div>
  );
  if (r.type === "inconnu") return (
    <div>
      <p><strong>Je ne sais pas.</strong> Aucune fiche du musée ne répond à cette question, et je n'invente pas de réponse.</p>
      <p className="mt-2">{r.proches.length < salles.length ? "Ces salles parlent de sujets proches :" : "Vous pouvez parcourir les salles :"}</p>
      <LiensSalles liste={r.proches} />
    </div>
  );
  if (r.type === "annee") return (
    <div>
      <p>{r.objets.length} fiche{r.objets.length > 1 ? "s" : ""} {r.sens === "avant" ? `avant ${r.annee}` : r.sens === "apres" ? `après ${r.annee}` : `en ${r.annee}`} :</p>
      <Sources objets={r.objets} />
    </div>
  );
  if (r.type === "salle") return (
    <div>
      <p>La salle {numSalle(r.salle)}, {r.salle.nom}, contient {r.objets.length} fiches.</p>
      <a href={`#/salle/${r.salle.id}`} className="bouton mt-3">Aller à la salle {numSalle(r.salle)}</a>
      <Sources objets={r.objets} />
    </div>
  );
  if (r.type === "visite") return r.salle ? (
    <div>
      <p>Visite de la salle {numSalle(r.salle)}, {r.salle.nom}, dans l'ordre des dates :</p>
      <Sources objets={r.objets} />
      <a href={`#/objet/${r.objets[0].id}`} className="bouton mt-3">Commencer par la première fiche</a>
    </div>
  ) : (
    <div>
      <p>La visite guidée passe par les quatre salles en huit étapes. Vous pouvez aussi choisir une salle.</p>
      <a href="#/visite/1" className="bouton mt-3">Commencer la visite guidée</a>
      <LiensSalles liste={salles} />
    </div>
  );
  return (
    <div>
      {r.incertain && <p className="mb-3 border-l-4 border-nuit pl-3"><strong>Réponse incertaine :</strong> seule une partie des mots de la question se trouve dans ces fiches.</p>}
      {r.resultats.map(({ objet: o }) => (
        <section key={o.id} className="mb-4 border-l-4 border-terre pl-4">
          <h3 className="font-titre text-2xl">{o.nom}</h3>
          <p className="font-mono text-sm">{o.annee} · {statut(o)}</p>
          <p className="mt-1">{o.texte}</p>
          <a href={`#/objet/${o.id}`} className="lien">Source : fiche n° {o.id}</a>
        </section>
      ))}
    </div>
  );
}

export default function Assistant() {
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
    u.lang = "fr-FR";
    speechSynthesis.speak(u);
  }

  return (
    <>
      <p className="planche">Guide du musée · Recherche sur l'appareil</p>
      <h1 className="titre mt-2">Le guide</h1>
      <p className="mt-3 max-w-xl">
        Il cherche dans les fiches du musée et cite sa source. Il fonctionne sur votre appareil, sans connexion, et n'envoie rien.
      </p>
      <p className="mt-2 font-mono text-sm">{enLigne ? "Connexion active, le guide n'en a pas besoin" : "Hors connexion, le guide reste disponible"}</p>
      <form className="mt-6 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); demander(question); }}>
        <label htmlFor="q" className="sr-only">Votre question</label>
        <input id="q" ref={champ} value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Votre question" autoComplete="off"
          className="min-h-12 min-w-0 flex-1 border-2 border-encre bg-white px-3 py-3" />
        <button className="bouton">Demander</button>
      </form>
      <p className="mt-4 text-sm">Exemples :</p>
      <ul className="mt-1 flex flex-wrap gap-2">
        {exemples.map((x) => (
          <li key={x}><button type="button" onClick={() => demander(x)} className="min-h-11 border border-encre/50 px-3 py-2 text-left text-sm hover:border-encre">{x}</button></li>
        ))}
      </ul>

      <div aria-live="polite" className="mt-8">
        {reponse && (
          <section aria-label="Réponse du guide">
            <h2 className="mb-3 font-mono text-sm">Question : {reponse.q}</h2>
            <Reponse r={reponse.r} />
            <div className="mt-4 flex flex-wrap items-center gap-4">
              {peutParler && <button type="button" onClick={ecouter} className="bouton-trait">Écouter la réponse</button>}
              <p className="font-mono text-xs">Calculé sur l'appareil en {reponse.ms.toFixed(1)} ms</p>
            </div>
          </section>
        )}
      </div>

      {historique.length > 0 && (
        <section className="mt-10" aria-labelledby="titre-historique">
          <h2 id="titre-historique" className="font-titre text-2xl">Vos questions</h2>
          <p className="text-sm">Gardées seulement dans ce navigateur.</p>
          <ul className="mt-2">
            {historique.map((x) => <li key={x}><button type="button" onClick={() => demander(x)} className="lien min-h-11 text-left">{x}</button></li>)}
          </ul>
          <button type="button" onClick={effacer} className="bouton-trait mt-3">Effacer l'historique</button>
        </section>
      )}
    </>
  );
}
