import { useEffect, useState } from "react";
import { chercher } from "./moteur.js";

const exemples = ["Comment avoir de l'eau avec le brouillard ?", "Un vaccin contre le paludisme", "Qu'est-ce qui date de 2015 ?"];

export default function Assistant() {
  const [question, setQuestion] = useState("");
  const [reponse, setReponse] = useState(null);
  const [enLigne, setEnLigne] = useState(navigator.onLine);
  useEffect(() => {
    const maj = () => setEnLigne(navigator.onLine);
    addEventListener("online", maj);
    addEventListener("offline", maj);
    return () => { removeEventListener("online", maj); removeEventListener("offline", maj); };
  }, []);

  function demander(q) {
    setQuestion(q);
    if (!q.trim()) return setReponse(null);
    const debut = performance.now();
    const resultats = chercher(q);
    setReponse({ resultats, ms: (performance.now() - debut).toFixed(1) });
  }

  return (
    <>
      <h1 className="titre">Le guide</h1>
      <p className="mt-3 max-w-xl">
        Il cherche dans les fiches du musée et cite sa source. Il fonctionne sur votre appareil et n'envoie rien.
      </p>
      <p className="mt-2 font-mono text-sm" role="status">{enLigne ? "Connexion active" : "Hors connexion, le guide reste disponible"}</p>
      <form className="mt-6 flex flex-wrap gap-2" onSubmit={(e) => { e.preventDefault(); demander(question); }}>
        <label htmlFor="q" className="sr-only">Votre question</label>
        <input id="q" value={question} onChange={(e) => setQuestion(e.target.value)} placeholder="Votre question"
          className="min-w-0 flex-1 border-2 border-encre bg-white px-3 py-3" />
        <button className="bouton">Demander</button>
      </form>
      <ul className="mt-3 flex flex-wrap gap-2">
        {exemples.map((x) => (
          <li key={x}><button type="button" onClick={() => demander(x)} className="border border-encre/40 px-3 py-2 text-sm hover:border-encre">{x}</button></li>
        ))}
      </ul>
      <div aria-live="polite" className="mt-8">
        {reponse && !reponse.resultats.length && (
          <p>Je ne trouve pas de réponse dans les fiches du musée. Essayez avec d'autres mots, par exemple « eau », « santé » ou une année.</p>
        )}
        {reponse?.resultats.map(({ objet, part }, i) => (
          <section key={objet.id} className="mb-4 border-l-4 border-terre pl-4">
            <h2 className="font-titre text-2xl">{objet.nom}</h2>
            <p className="font-mono text-sm">{objet.annee} · {objet.futur ? "Invention imaginée" : "Repère réel"}{i === 0 && part < 0.6 && " · réponse incertaine"}</p>
            <p className="mt-1">{objet.texte}</p>
            <a href={`#/objet/${objet.id}`} className="lien">Source : fiche n° {objet.id}</a>
          </section>
        ))}
        {reponse && <p className="font-mono text-xs">Recherche effectuée sur l'appareil en {reponse.ms} ms</p>}
      </div>
    </>
  );
}
