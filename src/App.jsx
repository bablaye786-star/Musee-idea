import { useEffect, useRef, useState } from "react";
import { salles, objets } from "./data/musee.json";
import { useVisite, voir, aimer, cadeau } from "./visite.js";
import { useEnLigne, useTaille, TAILLES } from "./reglages.js";
import { t, fiche, nomSalle, useLangue, choisirLangue, LANGUES, langueActuelle } from "./i18n.js";
import { Etiquette, Vitrine, Rangee, trouver, numSalle, statut, studio } from "./composants.jsx";
import Roue from "./features/casino";
import { chances, raison, voisins } from "./features/casino/conseil.js";
import Assistant from "./features/assistant";
import Expositions from "./pages/Expositions.jsx";
import Mesures from "./pages/Mesures.jsx";
import { objetsDe, SALLE_FUTUR } from "./salles.js";
import Galerie from "./galerie.jsx";

// Deux objets par salle (un repère réel, une invention), puis la salle 2046 pour finir.
const parcours = ["01", "04", "07", "09", "13", "15", "16", "20", "23"];
// Objets mis en vitrine sur l'accueil : réels et imaginés, de toutes les salles.
const enVitrine = ["01", "04", "06", "09", "12", "14", "18", "20", "21", "23"];
// Mots partagés : affichés seulement en français, la langue où ils ont été calculés.
const mots = (liste) => (langueActuelle() === "fr" && liste.length ? ` : ${liste.join(", ")}` : "");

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

function Jackpot() {
  const { vus } = useVisite();
  if (vus.length < objets.length) return null;
  return (
    <p className="jackpot mb-8" role="status">
      <strong>{t("Jackpot !")}</strong> {t("Vous avez vu les {n} fiches du musée. La collection est complète.", { n: objets.length })}
    </p>
  );
}

// Compteur d'années : 2006 → 2046 à l'ouverture de l'accueil (fixe si l'appareil demande moins d'animations).
function Compteur() {
  const [an, setAn] = useState(() => (matchMedia("(prefers-reduced-motion: reduce)").matches ? 2046 : 2006));
  useEffect(() => {
    if (an >= 2046) return;
    const x = setTimeout(() => setAn((a) => Math.min(2046, a + 1)), 35 + (an - 2006) * 1.5);
    return () => clearTimeout(x);
  }, [an]);
  return <span aria-hidden="true" className="compteur">{an}</span>;
}

function PourVous() {
  const visite = useVisite();
  const choix = chances(visite).slice(0, 3).map(({ objet }) => ({ objet, r: raison(objet, visite.aimes) }));
  return (
    <section className="mt-14" aria-labelledby="pour-vous">
      <h2 id="pour-vous" className="font-titre text-3xl">{t("Choisi pour vous")}</h2>
      <p className="mt-1 max-w-xl text-sm">
        {visite.aimes.length
          ? t("Le guide compare les mots des fiches que vous aimez avec les autres, sur votre appareil. Il explique chaque choix.")
          : t("Aimez une fiche (bouton « J'aime ») : le guide choisira ensuite des fiches qui lui ressemblent, et dira pourquoi.")}
      </p>
      <Rangee grille label={t("Choisi pour vous")}>
        {choix.map(({ objet, r }) => (
          <li key={objet.id}>
            <Vitrine o={objet} raisonTexte={r ? t("Comme « {nom} »", { nom: fiche(r.fiche).nom }) + (r.mots.length ? mots(r.mots) : t(", même salle")) : null} />
          </li>
        ))}
      </Rangee>
    </section>
  );
}

function Accueil() {
  const { vus } = useVisite();
  return (
    <>
      <Jackpot />
      <section className="scene">
        <div aria-hidden="true" className="lumiere" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="font-titre italic text-papier/80">{t("Nouakchott · Catalogue des réussites · 2006 à 2046")}</p>
            <Compteur />
            <h1 className="titre mt-3 text-papier">{t("Les réussites de l'Humanité, de 2006 à 2046")}</h1>
            <p className="mt-4 text-papier/90">{t("Vous revenez de 2046 et vos souvenirs s'effacent déjà. Cinq salles, vingt-trois objets : certains ont existé, d'autres sont imaginés.")}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#/visite/1" className="bouton">{t("Commencer la visite")}</a>
              <a href="#/roue" className="bouton-clair">{t("Tenter la roulette")}</a>
            </div>
          </div>
          <figure className="piedestal">
            <span className="studio studio-noir block">
              <img src="/images/13.jpg" alt={t("Miroirs du télescope James Webb en essai")} className="aspect-[3/2] w-full object-cover" />
            </span>
            <figcaption className="mt-3"><Etiquette className="balance">N° 13 · {fiche(trouver("13")).nom} · 2021</Etiquette></figcaption>
          </figure>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="en-vitrine">
        <div className="flex items-end justify-between gap-4">
          <h2 id="en-vitrine" className="font-titre text-3xl">{t("En vitrine")}</h2>
          <a href="#/expos" className="lien text-sm">{t("Toutes les expositions")}</a>
        </div>
      </section>
      <div className="mt-4"><Galerie objets={enVitrine.map(trouver)} titre={t("En vitrine")} /></div>

      <PourVous />

      <h2 className="mt-14 font-titre text-3xl">{t("Plan du musée")}</h2>
      <ul className="mt-4 grid grid-cols-2 gap-1 bg-encre p-1">
        {salles.map((s, i) => {
          const liste = objetsDe(s.id);
          const n = liste.filter((o) => vus.includes(o.id)).length;
          return (
            <li key={s.id} className={s.id === SALLE_FUTUR ? "salle-futur col-span-2" : "bg-papier"}>
              <a href={`#/salle/${s.id}`} className="salle flex h-full min-h-40 flex-col justify-between gap-4 p-4">
                <span className="font-mono text-sm">{t("Salle {n}", { n: i + 1 })}</span>
                <span className="font-titre text-2xl leading-tight">{nomSalle(s.id)}</span>
                <span className="font-mono text-xs">{t("{n} / {total} vus", { n, total: liste.length })}</span>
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
          {fiche(o).nom}
          <span className="block text-sm text-nuit">N° {o.id} · {statut(o)} · {vu ? t("vu") : t("pas encore vu")}</span>
        </span>
      </a>
    </li>
  );
}

function Liste({ titre, texte, liste, planche, galerie = false }) {
  const { vus } = useVisite();
  return (
    <>
      {planche && <p className="planche">{planche}</p>}
      <h1 className="titre mt-2">{titre}</h1>
      {texte && <p className="mt-3 max-w-xl">{texte}</p>}
      {galerie && <div className="mt-6"><Galerie objets={liste} titre={titre} /></div>}
      {galerie && <h2 className="mt-10 font-titre text-2xl">{t("Tous les objets de la salle")}</h2>}
      <ul className="mt-6 divide-y divide-encre/30 border-y border-encre/30">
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
  const f = fiche(objet);
  const aime = aimes.includes(objet.id);
  const etiquette = <Etiquette>N° {objet.id} · {objet.annee} · {objet.futur ? t("imaginé") : t("réel")}</Etiquette>;
  return (
    <article>
      {etape
        ? <p className="font-mono text-sm">{t("Visite guidée, étape {n} sur {total}", { n: etape, total: parcours.length })}</p>
        : <a href={`#/salle/${objet.salle}`} className="lien">{t("Retour à la salle")}</a>}
      <p className="planche mt-6">
        <span>{t("Salle {n}", { n: numSalle(objet.salle) })}.</span> <span>{nomSalle(objet.salle)}.</span> <span>N° {objet.id}.</span>
      </p>
      <h1 className="titre mt-2">{f.nom}</h1>
      {image && (
        <figure className="mt-6">
          <div className={`${studio(image)} studio-grand entree-objet`}>
            <img src={image.src} alt={f.legende} className="max-h-[26rem] w-auto max-w-full object-contain" onError={(e) => { e.currentTarget.closest("figure").hidden = true; }} />
          </div>
          <figcaption className="mt-3 flex flex-wrap items-start gap-x-4 gap-y-2 text-sm">
            {etiquette}
            <span className="min-w-0 flex-1 basis-56">
              {f.legende}. {image.illustration
                ? <>{t("Dessin de l'équipe IDEA")}, <a href={image.page} className="lien">{t("code source")}</a>, {t("licence")} {image.licence}.</>
                : <>{image.auteur && <>{t("Photo")} : {image.auteur}. </>}<a href={image.page} className="lien">{t("Source")}</a>, {image.licence}.</>}
            </span>
          </figcaption>
        </figure>
      )}
      {!image && <p className="mt-4">{etiquette}</p>}
      <p className="mt-6 max-w-xl text-lg">{f.texte}</p>
      <button type="button" onClick={() => aimer(objet.id)} aria-pressed={aime} className="bouton-trait mt-5">
        {aime ? t("Aimé, retirer") : t("J'aime")}
      </button>
      {objet.ancetre && (
        <figure className="mt-8">
          <p className="planche"><span>{t("Aujourd'hui, déjà")}</span><span>{t("Le point de départ réel de cet objet imaginé")}</span></p>
          <div className="studio studio-noir studio-grand mt-3">
            <img src={objet.ancetre.src} alt={f.ancetre} loading="lazy" className="max-h-[22rem] w-auto max-w-full object-contain" onError={(e) => { e.currentTarget.closest("figure").hidden = true; }} />
          </div>
          <figcaption className="mt-3 flex flex-wrap items-start gap-x-4 gap-y-2 text-sm">
            <Etiquette>{t("Aujourd'hui · réel")}</Etiquette>
            <span className="min-w-0 flex-1 basis-56">{f.ancetre}. {t("Photo")} : {objet.ancetre.auteur}. <a href={objet.ancetre.page} className="lien">{t("Source")}</a>, {objet.ancetre.licence}.</span>
          </figcaption>
        </figure>
      )}
      <section className="mt-12" aria-labelledby="conseils">
        <h2 id="conseils" className="font-titre text-2xl">{t("Le guide vous conseille aussi")}</h2>
        <p className="text-sm">{t("Fiches les plus proches de celle-ci : mots en commun et même salle, calculés sur votre appareil.")}</p>
        <Rangee grille label={t("Le guide vous conseille aussi")}>
          {voisins(objet).map((v) => (
            <li key={v.objet.id}><Vitrine o={v.objet} raisonTexte={v.mots.length && langueActuelle() === "fr" ? `${t("En commun")}${mots(v.mots)}` : v.objet.salle === objet.salle ? t("Même salle") : t("Thème voisin")} /></li>
          ))}
        </Rangee>
      </section>
      <nav aria-label={t("Objets voisins")} className="mt-10 flex justify-between gap-4">
        {i > 0 ? <a className="lien py-3" href={base(i - 1)}>{t("Précédent")}</a> : <span />}
        {i < suite.length - 1 ? <a className="bouton" href={base(i + 1)}>{t("Suivant")}</a> : <a className="bouton" href="#/roue">{t("Terminer et jouer")}</a>}
      </nav>
    </article>
  );
}

// Page introuvable : une carte retournée.
function Perdu() {
  return (
    <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
      <div aria-hidden="true" className="carte"><span>4 ♠</span><strong>?</strong><span>♠ 4</span></div>
      <div>
        <h1 className="titre">{t("Mauvaise pioche")}</h1>
        <p className="mt-3">{t("Cette carte n'est pas dans le jeu : la page demandée n'existe pas.")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="#/" className="bouton">{t("Revenir à l'accueil")}</a>
          <a href="#/hasard" className="bouton-trait inline-flex items-center">{t("Tirer une autre carte")}</a>
        </div>
      </div>
    </div>
  );
}

// « Coup de dés » : ouvre une fiche au hasard, de préférence pas encore vue.
function Hasard() {
  const { vus } = useVisite();
  useEffect(() => {
    const choix = objets.filter((o) => !vus.includes(o.id));
    const liste = choix.length ? choix : objets;
    location.replace(`#/objet/${liste[Math.floor(Math.random() * liste.length)].id}`);
  }, []);
  return <p>{t("Les dés roulent…")}</p>;
}

// Code secret (haut, haut, bas, bas, gauche, droite, gauche, droite, B, A) : 3 jetons offerts, une seule fois.
const KONAMI = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
function useCodeSecret(surCode) {
  useEffect(() => {
    let pos = 0;
    const touche = (e) => {
      pos = e.key === KONAMI[pos] ? pos + 1 : e.key === KONAMI[0] ? 1 : 0;
      if (pos === KONAMI.length) { pos = 0; surCode(); }
    };
    addEventListener("keydown", touche);
    return () => removeEventListener("keydown", touche);
  }, []);
}

function Reglages() {
  const enLigne = useEnLigne();
  const [n, setN] = useTaille();
  const langue = useLangue();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span role="status" className="font-mono text-xs">
        <span aria-hidden="true" className={`me-1 inline-block h-2 w-2 ${enLigne ? "bg-nuit" : "border border-terre"}`} />
        {enLigne ? t("En ligne") : t("Hors ligne")}
      </span>
      <label htmlFor="langue" className="sr-only">{t("Langue")}</label>
      <select id="langue" value={langue} onChange={(e) => choisirLangue(e.target.value)} className="touche bg-papier px-1 text-sm">
        {LANGUES.map((l) => <option key={l.code} value={l.code} lang={l.code}>{l.nom}</option>)}
      </select>
      <div role="group" aria-label={t("Taille du texte, {n} %", { n: TAILLES[n] })} className="flex">
        <button type="button" onClick={() => setN(Math.max(0, n - 1))} disabled={n === 0} aria-label={t("Réduire le texte")} className="touche">A−</button>
        <button type="button" onClick={() => setN(Math.min(TAILLES.length - 1, n + 1))} disabled={n === TAILLES.length - 1} aria-label={t("Agrandir le texte")} className="touche -ms-0.5">A+</button>
      </div>
    </div>
  );
}

const menu = [["expos", "Expositions"], ["frise", "Frise"], ["roue", "Roulette"], ["guide", "Guide"], ["hasard", "Coup de dés"]];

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
  const langue = useLangue();
  const [message, setMessage] = useState("");
  useApparition(`${type}/${id}/${langue}`);
  useCodeSecret(() => setMessage(cadeau(3) ? t("Code secret ! 3 jetons offerts par la maison.") : t("Code secret déjà utilisé : la maison ne paie qu'une fois.")));
  useEffect(() => { if (message) { const x = setTimeout(() => setMessage(""), 5000); return () => clearTimeout(x); } }, [message]);

  const salle = salles.find((s) => s.id === id);
  const objet = trouver(type === "visite" ? parcours[id - 1] : id);
  let page = <Perdu />;
  if (!type) page = <Accueil />;
  else if (type === "salle" && salle) page = <Liste galerie planche={t("Salle {n}", { n: numSalle(id) })} titre={nomSalle(id)} texte={id === SALLE_FUTUR ? t("Tous les objets imaginés, de 2029 à 2046 : ils n'existent pas encore en 2026. À vous de les construire.") : null} liste={objetsDe(id)} />;
  else if (type === "frise") page = <Liste titre={t("La frise, 2006 à 2046")} texte={t("Les souvenirs non visités s'effacent. Ouvrez une fiche pour lui rendre ses couleurs.")} liste={[...objets].sort((a, b) => a.annee - b.annee)} />;
  else if ((type === "objet" || type === "visite") && objet) page = <Objet key={objet.id} objet={objet} etape={type === "visite" ? Number(id) : 0} />;
  else if (type === "expos") page = <Expositions />;
  else if (type === "roue") page = <><Jackpot /><Roue /></>;
  else if (type === "guide") page = <Assistant />;
  else if (type === "mesures") page = <Mesures />;
  else if (type === "hasard") page = <Hasard />;
  return (
    <div className="mx-auto max-w-4xl px-4 pb-10">
      <a href="#contenu" onClick={(e) => { e.preventDefault(); main.current?.focus(); }} className="evitement">{t("Aller au contenu")}</a>
      <header className="border-b-2 border-encre py-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a href="#/" className="font-titre text-2xl">{t("Musée 2046")}</a>
          <Reglages />
        </div>
        <nav aria-label={t("Menu")} className="mt-2">
          <ul className="flex flex-wrap gap-x-5">
            {menu.map(([cle, nom]) => (
              <li key={cle}><a href={`#/${cle}`} aria-current={type === cle ? "page" : undefined} className="inline-block py-2 underline-offset-8 hover:text-terre aria-[current]:underline">{t(nom)}</a></li>
            ))}
          </ul>
        </nav>
      </header>
      <p role="status" aria-live="polite" className={message ? "toast" : "sr-only"}>{message}</p>
      <main id="contenu" ref={main} tabIndex={-1} className="pt-8"><div key={`${type}/${id}/${langue}`} className="page">{page}</div></main>
      <footer className="mt-16 flex flex-wrap justify-between gap-3 border-t border-encre/40 pt-4 text-sm">
        <span>{t("Équipe IDEA · FST, Université de Nouakchott · Nuit de l'Info 2026")}</span>
        <span className="flex gap-4"><a href="#/mesures" className="lien">{t("Mesures de frugalité")}</a><a href="https://github.com/bablaye786-star/Musee-idea" className="lien">{t("Code source")}</a></span>
      </footer>
    </div>
  );
}
