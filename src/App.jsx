import { useEffect, useRef, useState } from "react";
import { salles, objets } from "./data/musee.json";
import { useVisite, voir, aimer } from "./visite.js";
import { useEnLigne, useTaille, TAILLES } from "./reglages.js";
import Roue from "./features/casino";
import Assistant from "./features/assistant";

// Deux objets par salle : un repère réel et une invention.
const parcours = ["01", "04", "07", "09", "13", "15", "16", "20"];
const trouver = (id) => objets.find((o) => o.id === id);
const nomSalle = (id) => salles.find((s) => s.id === id)?.nom;
const numSalle = (id) => salles.findIndex((s) => s.id === id) + 1;

function useRoute() {
  const [hash, setHash] = useState(location.hash);
  const main = useRef(null);
  useEffect(() => {
    const change = () => { setHash(location.hash); window.scrollTo(0, 0); main.current?.focus({ preventScroll: true }); };
    addEventListener("hashchange", change);
    return () => removeEventListener("hashchange", change);
  }, []);
  return [hash.replace(/^#\/?/, "").split("/"), main];
}

// Étiquette d'inventaire, comme celles attachées aux objets de musée.
function Etiquette({ children, className = "" }) {
  return <span className={`etiquette ${className}`}><span>{children}</span></span>;
}

function Accueil() {
  const { vus } = useVisite();
  return (
    <>
      <div className="grid items-center gap-8 md:grid-cols-2">
        <div>
          <p className="planche">Nouakchott · Catalogue des réussites · 2006 à 2046</p>
          <h1 className="titre mt-3">Les réussites de l'Humanité, de 2006 à 2046</h1>
          <p className="mt-4">Quatre salles, vingt objets. Certains ont existé, d'autres sont imaginés.</p>
          <a href="#/visite/1" className="bouton mt-6">Commencer la visite</a>
        </div>
        <figure className="socle">
          <img src="/images/13.jpg" alt="Miroirs du télescope James Webb en essai" className="aspect-[3/2] w-full object-cover" />
          <figcaption className="mt-3"><Etiquette>N° 13 · Télescope James Webb · 2021</Etiquette></figcaption>
        </figure>
      </div>
      <h2 className="mt-14 font-titre text-3xl">Plan du musée</h2>
      <ul className="mt-4 grid grid-cols-2 gap-1 bg-encre p-1">
        {salles.map((s, i) => {
          const liste = objets.filter((o) => o.salle === s.id);
          const n = liste.filter((o) => vus.includes(o.id)).length;
          return (
            <li key={s.id} className="bg-papier">
              <a href={`#/salle/${s.id}`} className="flex h-full min-h-40 flex-col justify-between gap-4 p-4 hover:bg-nuit hover:text-papier">
                <span className="font-mono text-sm">Salle {i + 1}</span>
                <span className="font-titre text-2xl leading-tight">{s.nom}</span>
                <span className="font-mono text-xs">{n} / {liste.length} vus</span>
              </a>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function Ligne({ o, vu }) {
  return (
    <li>
      <a href={`#/objet/${o.id}`} className="flex items-center gap-4 py-3 hover:text-terre">
        {o.image
          ? <img src={o.image.src} alt="" className={`h-16 w-20 shrink-0 bg-socle object-cover ${vu ? "" : "opacity-40 grayscale"}`} />
          : <span aria-hidden="true" className="h-16 w-20 shrink-0 border border-dashed border-encre/50" />}
        <span className="w-12 shrink-0 font-mono">{o.annee}</span>
        <span>
          {o.nom}
          <span className="block text-sm text-nuit">N° {o.id} · {o.futur ? "Invention imaginée" : "Repère réel"} · {vu ? "vu" : "pas encore vu"}</span>
        </span>
      </a>
    </li>
  );
}

function Liste({ titre, texte, liste, planche }) {
  const { vus } = useVisite();
  return (
    <>
      {planche && <p className="planche">{planche}</p>}
      <h1 className="titre mt-2">{titre}</h1>
      {texte && <p className="mt-3 max-w-xl">{texte}</p>}
      <ul className="mt-8 divide-y divide-encre/30 border-y border-encre/30">
        {liste.map((o) => <Ligne key={o.id} o={o} vu={vus.includes(o.id)} />)}
      </ul>
    </>
  );
}

function Objet({ objet, etape }) {
  const { aimes } = useVisite();
  useEffect(() => voir(objet.id), [objet.id]);
  const i = etape ? etape - 1 : objets.indexOf(objet);
  const suite = etape ? parcours : objets.map((o) => o.id);
  const base = (n) => (etape ? `#/visite/${n + 1}` : `#/objet/${suite[n]}`);
  const { image } = objet;
  const aime = aimes.includes(objet.id);
  return (
    <article>
      {etape
        ? <p className="font-mono text-sm">Visite guidée, étape {etape} sur {parcours.length}</p>
        : <a href={`#/salle/${objet.salle}`} className="lien">Retour à la salle</a>}
      <p className="planche mt-6">
        <span>Salle {numSalle(objet.salle)}.</span> <span>{nomSalle(objet.salle)}.</span> <span>N° {objet.id}.</span>
      </p>
      <h1 className="titre mt-2">{objet.nom}</h1>
      {image && (
        <figure className={`mt-6 ${image.illustration ? "socle socle-imagine" : "socle"}`}>
          <img src={image.src} alt={image.legende} className="max-h-[28rem] w-full object-contain" />
          <figcaption className="mt-3 flex flex-wrap items-start gap-x-4 gap-y-2 text-sm">
            <Etiquette>N° {objet.id} · {objet.annee} · {objet.futur ? "imaginé" : "réel"}</Etiquette>
            <span className="min-w-0 flex-1 basis-56">
              {image.legende}. {image.illustration
                ? <>Dessin de l'équipe IDEA, <a href={image.page} className="lien">code source</a>, licence {image.licence}.</>
                : <><a href={image.page} className="lien">Auteur et source</a>, {image.licence}.</>}
            </span>
          </figcaption>
        </figure>
      )}
      {!image && <p className="mt-4"><Etiquette>N° {objet.id} · {objet.annee} · {objet.futur ? "imaginé" : "réel"}</Etiquette></p>}
      <p className="mt-6 max-w-xl text-lg">{objet.texte}</p>
      <button type="button" onClick={() => aimer(objet.id)} aria-pressed={aime} className="bouton-trait mt-5">
        {aime ? "Aimé, retirer" : "J'aime"}
      </button>
      <nav aria-label="Objets voisins" className="mt-10 flex justify-between gap-4">
        {i > 0 ? <a className="lien py-3" href={base(i - 1)}>Précédent</a> : <span />}
        {i < suite.length - 1 ? <a className="bouton" href={base(i + 1)}>Suivant</a> : <a className="bouton" href="#/roue">Terminer et jouer</a>}
      </nav>
    </article>
  );
}

function Perdu() {
  return (
    <>
      <h1 className="titre">Mauvaise pioche</h1>
      <p className="mt-3">Cette page n'est pas dans le jeu.</p>
      <a href="#/" className="bouton mt-6">Revenir à l'accueil</a>
    </>
  );
}

function Reglages() {
  const enLigne = useEnLigne();
  const [n, setN] = useTaille();
  return (
    <div className="flex items-center gap-3">
      <span role="status" className="font-mono text-xs">
        <span aria-hidden="true" className={`mr-1 inline-block h-2 w-2 ${enLigne ? "bg-nuit" : "border border-terre"}`} />
        {enLigne ? "En ligne" : "Hors ligne"}
      </span>
      <div role="group" aria-label={`Taille du texte, ${TAILLES[n]} %`} className="flex">
        <button type="button" onClick={() => setN(Math.max(0, n - 1))} disabled={n === 0} aria-label="Réduire le texte" className="touche">A−</button>
        <button type="button" onClick={() => setN(Math.min(TAILLES.length - 1, n + 1))} disabled={n === TAILLES.length - 1} aria-label="Agrandir le texte" className="touche -ml-0.5">A+</button>
      </div>
    </div>
  );
}

const menu = [["frise", "Frise"], ["roue", "Roulette"], ["guide", "Guide"]];

export default function App() {
  const [[type = "", id], main] = useRoute();
  const salle = salles.find((s) => s.id === id);
  const objet = trouver(type === "visite" ? parcours[id - 1] : id);
  let page = <Perdu />;
  if (!type) page = <Accueil />;
  else if (type === "salle" && salle) page = <Liste planche={`Salle ${numSalle(id)}`} titre={salle.nom} liste={objets.filter((o) => o.salle === id)} />;
  else if (type === "frise") page = <Liste titre="La frise, 2006 à 2046" texte="Les souvenirs non visités s'effacent. Ouvrez une fiche pour lui rendre ses couleurs." liste={[...objets].sort((a, b) => a.annee - b.annee)} />;
  else if ((type === "objet" || type === "visite") && objet) page = <Objet key={objet.id} objet={objet} etape={type === "visite" ? Number(id) : 0} />;
  else if (type === "roue") page = <Roue />;
  else if (type === "guide") page = <Assistant />;
  return (
    <div className="mx-auto max-w-4xl px-4 pb-16">
      <a href="#contenu" onClick={(e) => { e.preventDefault(); main.current?.focus(); }} className="evitement">Aller au contenu</a>
      <header className="border-b-2 border-encre py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a href="#/" className="font-titre text-2xl">Musée 2046</a>
          <Reglages />
        </div>
        <nav aria-label="Menu" className="mt-2">
          <ul className="flex gap-5">
            {menu.map(([cle, nom]) => (
              <li key={cle}><a href={`#/${cle}`} aria-current={type === cle ? "page" : undefined} className="inline-block py-2 underline-offset-8 hover:text-terre aria-[current]:underline">{nom}</a></li>
            ))}
          </ul>
        </nav>
      </header>
      <main id="contenu" ref={main} tabIndex={-1} className="pt-8">{page}</main>
    </div>
  );
}
