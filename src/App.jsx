import { useEffect, useState } from "react";
import { salles, objets } from "./data/musee.json";

function useRoute() {
  const [hash, setHash] = useState(location.hash);
  useEffect(() => {
    const change = () => { setHash(location.hash); window.scrollTo(0, 0); };
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  return hash.replace(/^#\/?/, "").split("/");
}

const titre = "font-titre text-4xl leading-tight sm:text-5xl";
const lien = "underline underline-offset-4 hover:text-terre";

function Accueil() {
  return (
    <>
      <h1 className={`${titre} max-w-2xl`}>Les réussites de l'Humanité, de 2006 à 2046</h1>
      <p className="mt-4 max-w-xl">Quatre salles, vingt objets. Certains ont existé, d'autres sont imaginés.</p>
      <a href={`#/objet/${objets[0].id}`} className="mt-6 inline-block bg-terre px-5 py-3 font-semibold text-papier">
        Commencer la visite
      </a>
      <h2 className="mt-12 font-titre text-2xl">Plan du musée</h2>
      <ul className="mt-4 grid grid-cols-2 border-l-2 border-t-2 border-encre">
        {salles.map((s, i) => (
          <li key={s.id} className="border-b-2 border-r-2 border-encre">
            <a href={`#/salle/${s.id}`} className="flex min-h-36 flex-col justify-between p-4 hover:bg-nuit hover:text-papier">
              <span className="font-mono text-sm">Salle {i + 1}</span>
              <span className="font-titre text-2xl">{s.nom}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

function Salle({ salle }) {
  return (
    <>
      <h1 className={titre}>{salle.nom}</h1>
      <ul className="mt-8 divide-y divide-encre/30 border-y border-encre/30">
        {objets.filter((o) => o.salle === salle.id).map((o) => (
          <li key={o.id}>
            <a href={`#/objet/${o.id}`} className="flex gap-4 py-4 hover:text-terre">
              <span className="w-12 shrink-0 font-mono">{o.annee}</span>
              <span>{o.nom}{o.futur && <span className="block text-sm text-nuit">Invention imaginée</span>}</span>
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

function Objet({ objet }) {
  const i = objets.indexOf(objet);
  const avant = objets[i - 1];
  const apres = objets[i + 1];
  const { image } = objet;
  return (
    <article>
      <a href={`#/salle/${objet.salle}`} className={lien}>Retour à la salle</a>
      <p className="mt-6 font-mono">N° {objet.id} · {objet.annee} · {objet.futur ? "Invention imaginée" : "Repère réel"}</p>
      <h1 className={titre}>{objet.nom}</h1>
      {image && (
        <figure className="mt-6">
          <img src={image.src} alt={image.legende} className="max-h-[28rem] w-full border border-encre object-contain" />
          <figcaption className="mt-2 text-sm">
            {image.legende}. <a href={image.page} className={lien}>Auteur et source</a>, {image.licence}.
          </figcaption>
        </figure>
      )}
      <p className="mt-6 max-w-xl text-lg">{objet.texte}</p>
      <nav aria-label="Objets voisins" className="mt-10 flex justify-between gap-4">
        {avant ? <a className={lien} href={`#/objet/${avant.id}`}>Objet précédent</a> : <span />}
        {apres ? <a className={lien} href={`#/objet/${apres.id}`}>Objet suivant</a> : <a className={lien} href="#/">Terminer</a>}
      </nav>
    </article>
  );
}

export default function App() {
  const [type, id] = useRoute();
  const salle = type === "salle" && salles.find((s) => s.id === id);
  const objet = type === "objet" && objets.find((o) => o.id === id);
  return (
    <div className="mx-auto max-w-3xl px-4 pb-16">
      <header className="border-b-2 border-encre py-4">
        <a href="#/" className="font-titre text-xl">Musée 2046</a>
      </header>
      <main className="pt-10">
        {salle ? <Salle salle={salle} /> : objet ? <Objet objet={objet} /> : <Accueil />}
      </main>
    </div>
  );
}
