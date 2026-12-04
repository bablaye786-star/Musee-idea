import { useEffect, useRef, useState } from "react";
import { salles, objets } from "./data/musee.json";
import { useVisite, voir, aimer } from "./visite.js";
import { useEnLigne, useTaille, TAILLES } from "./reglages.js";
import Roue from "./features/casino";
import { chances, raison, voisins } from "./features/casino/conseil.js";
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

// Fond de studio : photo sur fond noir éclairé par le haut, dessin sur fond gris continu.
const studio = (image) => `studio ${image?.illustration ? "studio-gris" : "studio-noir"}`;

// Étiquette d'inventaire, comme celles attachées aux objets de musée.
function Etiquette({ children, className = "" }) {
  return <span className={`etiquette ${className}`}><span>{children}</span></span>;
}

// Objets mis en vitrine sur l'accueil : réels et imaginés, des quatre salles.
const enVitrine = ["01", "04", "06", "09", "12", "14", "18", "20"];

function Vitrine({ o, raisonTexte }) {
  return (
    <a href={`#/objet/${o.id}`} className="vitrine revele">
      <span className={`vitrine-socle ${studio(o.image)}`}>
        {o.image ? <img src={o.image.src} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} /> : <span aria-hidden="true" className="block aspect-[4/3]" />}
      </span>
      <Etiquette className="vitrine-etiquette">N° {o.id} · {o.annee}</Etiquette>
      <span className="mt-2 block font-titre text-xl leading-tight">{o.nom}</span>
      <span className="block text-sm text-nuit">{raisonTexte ?? (o.futur ? "Invention imaginée" : "Repère réel")}</span>
    </a>
  );
}

function PourVous() {
  const visite = useVisite();
  const choix = chances(visite).slice(0, 3).map(({ objet }) => ({ objet, r: raison(objet, visite.aimes) }));
  return (
    <section className="mt-14" aria-labelledby="pour-vous">
      <h2 id="pour-vous" className="font-titre text-3xl">Choisi pour vous</h2>
      <p className="mt-1 max-w-xl text-sm">
        {visite.aimes.length
          ? "Le guide compare les mots des fiches que vous aimez avec les autres, sur votre appareil. Il explique chaque choix."
          : "Aimez une fiche (bouton « J'aime ») : le guide choisira ensuite des fiches qui lui ressemblent, et dira pourquoi."}
      </p>
      <ul className="rangee mt-5 sm:grid-flow-row sm:grid-cols-3">
        {choix.map(({ objet, r }) => (
          <li key={objet.id}>
            <Vitrine o={objet} raisonTexte={r ? `Comme « ${r.fiche.nom} »${r.mots.length ? ` : ${r.mots.join(", ")}` : ", même salle"}` : null} />
          </li>
        ))}
      </ul>
    </section>
  );
}

function Accueil() {
  const { vus } = useVisite();
  return (
    <>
      <section className="scene">
        <div aria-hidden="true" className="lumiere" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="font-titre italic text-papier/80">Nouakchott · Catalogue des réussites · 2006 à 2046</p>
            <h1 className="titre mt-3 text-papier">Les réussites de l'Humanité, de 2006 à 2046</h1>
            <p className="mt-4 text-papier/90">Quatre salles, vingt objets. Certains ont existé, d'autres sont imaginés.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#/visite/1" className="bouton">Commencer la visite</a>
              <a href="#/roue" className="bouton-clair">Tenter la roulette</a>
            </div>
          </div>
          <figure className="piedestal">
            <span className="studio studio-noir block">
              <img src="/images/13.jpg" alt="Miroirs du télescope James Webb en essai" className="aspect-[3/2] w-full object-cover" />
            </span>
            <figcaption className="mt-3"><Etiquette className="balance">N° 13 · Télescope James Webb · 2021</Etiquette></figcaption>
          </figure>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="en-vitrine">
        <div className="flex items-end justify-between gap-4">
          <h2 id="en-vitrine" className="font-titre text-3xl">En vitrine</h2>
          <a href="#/frise" className="lien text-sm">Toute la frise</a>
        </div>
        <ul className="rangee mt-5">
          {enVitrine.map((id) => <li key={id}><Vitrine o={trouver(id)} /></li>)}
        </ul>
      </section>

      <PourVous />

      <h2 className="mt-14 font-titre text-3xl">Plan du musée</h2>
      <ul className="mt-4 grid grid-cols-2 gap-1 bg-encre p-1">
        {salles.map((s, i) => {
          const liste = objets.filter((o) => o.salle === s.id);
          const n = liste.filter((o) => vus.includes(o.id)).length;
          return (
            <li key={s.id} className="bg-papier">
              <a href={`#/salle/${s.id}`} className="salle flex h-full min-h-40 flex-col justify-between gap-4 p-4">
                <span className="font-mono text-sm">Salle {i + 1}</span>
                <span className="font-titre text-2xl leading-tight">{s.nom}</span>
                <span className="font-mono text-xs">{n} / {liste.length} vus</span>
                <span aria-hidden="true" className="jauge"><span style={{ width: `${(n / liste.length) * 100}%` }} /></span>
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
    <li className="revele">
      <a href={`#/objet/${o.id}`} className="ligne flex items-center gap-4 py-3">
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
        <figure className="mt-6">
          <div className={`${studio(image)} studio-grand`}>
            <img src={image.src} alt={image.legende} className="max-h-[26rem] w-auto max-w-full object-contain" onError={(e) => { e.currentTarget.closest("figure").hidden = true; }} />
          </div>
          <figcaption className="mt-3 flex flex-wrap items-start gap-x-4 gap-y-2 text-sm">
            <Etiquette>N° {objet.id} · {objet.annee} · {objet.futur ? "imaginé" : "réel"}</Etiquette>
            <span className="min-w-0 flex-1 basis-56">
              {image.legende}. {image.illustration
                ? <>Dessin de l'équipe IDEA, <a href={image.page} className="lien">code source</a>, licence {image.licence}.</>
                : <>{image.auteur && <>Photo : {image.auteur}. </>}<a href={image.page} className="lien">Source</a>, {image.licence}.</>}
            </span>
          </figcaption>
        </figure>
      )}
      {!image && <p className="mt-4"><Etiquette>N° {objet.id} · {objet.annee} · {objet.futur ? "imaginé" : "réel"}</Etiquette></p>}
      <p className="mt-6 max-w-xl text-lg">{objet.texte}</p>
      <button type="button" onClick={() => aimer(objet.id)} aria-pressed={aime} className="bouton-trait mt-5">
        {aime ? "Aimé, retirer" : "J'aime"}
      </button>
      <section className="mt-12" aria-labelledby="conseils">
        <h2 id="conseils" className="font-titre text-2xl">Le guide vous conseille aussi</h2>
        <p className="text-sm">Fiches les plus proches de celle-ci : mots en commun et même salle, calculés sur votre appareil.</p>
        <ul className="rangee mt-4 sm:grid-flow-row sm:grid-cols-3">
          {voisins(objet).map((v) => (
            <li key={v.objet.id}><Vitrine o={v.objet} raisonTexte={v.mots.length ? `En commun : ${v.mots.join(", ")}` : v.objet.salle === objet.salle ? "Même salle" : "Thème voisin"} /></li>
          ))}
        </ul>
      </section>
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

// Fait apparaître doucement les éléments « revele » quand ils entrent à l'écran.
function useApparition(cle) {
  useEffect(() => {
    const elements = document.querySelectorAll(".revele:not(.vu)");
    if (!("IntersectionObserver" in window)) { elements.forEach((e) => e.classList.add("vu")); return; }
    const obs = new IntersectionObserver((entrees) => entrees.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("vu"); obs.unobserve(e.target); }
    }), { rootMargin: "0px 0px -5% 0px" });
    elements.forEach((e) => obs.observe(e));
    return () => obs.disconnect();
  }, [cle]);
}

export default function App() {
  const [[type = "", id], main] = useRoute();
  useApparition(`${type}/${id}`);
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
      <main id="contenu" ref={main} tabIndex={-1} className="pt-8"><div key={`${type}/${id}`} className="page">{page}</div></main>
    </div>
  );
}
