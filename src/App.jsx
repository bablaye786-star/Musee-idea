import { useEffect, useRef, useState } from "react";
import { salles, objets } from "./data/musee.json";
import { useVisite, voir, aimer, cadeau } from "./visite.js";
import { useEnLigne, useTaille, useTheme, TAILLES } from "./reglages.js";
import { t, tr, fiche, nomSalle, useLangue, choisirLangue, LANGUES, langueActuelle } from "./i18n.js";
import { Etiquette, Vitrine, Rangee, trouver, numSalle, statut, studio } from "./composants.jsx";
import Roue from "./features/casino";
import { chances, raison, voisins } from "./features/casino/conseil.js";
import Assistant from "./features/assistant";
import Expositions from "./pages/Expositions.jsx";
import Mesures from "./pages/Mesures.jsx";
import APropos from "./pages/APropos.jsx";
import Billet, { dejaEntre } from "./pages/Billet.jsx";
import Reglement from "./pages/Reglement.jsx";
import JeuCartes from "./features/casino/cartes.jsx";
import Nour from "./features/assistant/accueil.jsx";
import { objetsDe, SALLE_FUTUR } from "./salles.js";
import Galerie from "./galerie.jsx";
import Plan from "./plan.jsx";
import lieux from "./data/lieux.json";

// Deux objets par salle (un repère réel, une invention), puis la salle 2046 pour finir.
const parcours = ["01", "04", "07", "09", "13", "15", "16", "20", "23"];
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

const Etincelle = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="inline-block shrink-0 align-[-3px]"><path d="M12 1.5C12.8 8.5 15.5 11.2 22.5 12C15.5 12.8 12.8 15.5 12 22.5C11.2 15.5 8.5 12.8 1.5 12C8.5 11.2 11.2 8.5 12 1.5Z" fill="currentColor" /></svg>
);
const Fleche = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" className="rtl:-scale-x-100"><path d="M4 12h15M14 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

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


function Accueil() {
  const { vus } = useVisite();
  return (
    <>
      <Jackpot />
      <section className="hero" style={{ "--fond": `url(${lieux.salles.eau.src})` }}>
        <div className="hero-texte">
          <p className="hero-sur"><Etincelle /> {t("Les réussites de l'Humanité · 2006 → 2046")}</p>
          <Compteur />
          <h1 className="hero-titre">{t("Les réussites de l'Humanité, de 2006 à 2046")}</h1>
          <p className="hero-intro">{t("Vous revenez de 2046 et vos souvenirs s'effacent déjà. Cinq salles, vingt-trois objets : certains ont existé, d'autres sont imaginés.")}</p>
          <div className="hero-actions mt-7 flex flex-wrap items-center gap-4">
            <a href="#/visite/1" className="bouton-hero">{t("Explorer le musée")} <Fleche /></a>
            <a href="#/roue" className="lien-hero">{t("Tenter la roulette")}</a>
          </div>
        </div>
        <p aria-hidden="true" className="hero-bas"><Etincelle /><span className="hero-ligne" /><span>{t("Découvrir · Salles · Roulette · Guide")}</span></p>
        <p className="hero-credit">{t("Photo")} : {tr(lieux.salles.eau.legende)}, {lieux.salles.eau.auteur}, <a className="lien" href={lieux.salles.eau.page}>{lieux.salles.eau.licence}</a></p>
      </section>

      <h2 className="mt-10 font-titre text-3xl">{t("Plan du musée")}</h2>
      <p className="mt-1 text-sm">{t("Touchez une salle : la caméra descend jusqu'à elle.")}</p>
      <div className="mt-4"><Plan /></div>

      <JeuCartes />

    </>
  );
}

function Ligne({ o, vu }) {
  return (
    <li className="revele">
      <a href={`#/objet/${o.id}`} className="ligne flex items-center gap-4 py-3">
        {o.image
          ? <img src={o.image.src} alt="" className={`h-16 w-20 shrink-0 rounded-lg object-cover ${o.image.illustration ? "bg-[#e9e3d7]" : "bg-socle"} ${vu ? "" : "opacity-40 grayscale"}`} />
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

function Liste({ titre, texte, liste, planche, galerie = false, lieu = null }) {
  const { vus } = useVisite();
  return (
    <>
      {planche && <p className="planche">{planche}</p>}
      <h1 className="titre mt-2">{titre}</h1>
      {texte && <p className="mt-3 max-w-xl">{texte}</p>}
      {galerie && <div className="mt-6"><Galerie arrivee objets={liste} titre={titre} lieu={lieu} /></div>}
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
          <div className={`${studio(image, objet.futur)} studio-grand entree-objet`}>
            <img src={image.src} alt={f.legende} className="max-h-[26rem] w-auto max-w-full object-contain" onError={(e) => { e.currentTarget.closest("figure").hidden = true; }} />
          </div>
          <figcaption className="mt-3 flex flex-wrap items-start gap-x-4 gap-y-2 text-sm">
            {etiquette}
            <span className="min-w-0 flex-1 basis-56">
              {f.legende}. {image.illustration
                ? <>{t("Dessin de l'équipe SahaFile")}, <a href={image.page} className="lien">{t("code source")}</a>, {t("licence")} {image.licence}.</>
                : <>{image.auteur && <>{t("Photo")} : {image.auteur}. </>}<a href={image.page} className="lien">{t("Source")}</a>, {image.licence}.</>}
            </span>
          </figcaption>
        </figure>
      )}
      {!image && <p className="mt-4">{etiquette}</p>}
      <p className="mt-6 max-w-xl text-lg">{f.texte}</p>
      {objet.verifier && <p className="mt-2 text-sm">{t("Pour vérifier")} : <a href={objet.verifier.url} className="lien" rel="noopener">{objet.verifier.titre}</a></p>}
      {objet.futur && <p className="mt-2 text-sm text-nuit">{t("Objet imaginé : il n'existe pas en 2026. Il est inventé par l'équipe à partir de progrès réels.")}</p>}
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
  const [theme, basculerTheme] = useTheme();
  return (
    <div className="ms-auto flex flex-wrap items-center justify-end gap-2">
      <span role="status" className="flex items-center gap-1.5 font-mono text-xs" title={enLigne ? t("En ligne") : t("Hors ligne")}>
        <span aria-hidden="true" className={`inline-block h-2.5 w-2.5 rounded-full ${enLigne ? "bg-[#7fc08a]" : "border-2 border-terre"}`} />
        <span className="sr-only sm:not-sr-only">{enLigne ? t("En ligne") : t("Hors ligne")}</span>
      </span>
      <label htmlFor="langue" className="sr-only">{t("Langue")}</label>
      <select id="langue" value={langue} onChange={(e) => choisirLangue(e.target.value)} className="touche bg-papier px-2 text-sm">
        {LANGUES.map((l) => <option key={l.code} value={l.code} lang={l.code}>{l.nom}</option>)}
      </select>
      <button type="button" onClick={() => setN((n + 1) % TAILLES.length)} className="touche px-2" aria-label={t("Taille du texte : {n} %, toucher pour changer", { n: TAILLES[n] })}>
        <span aria-hidden="true">A<span className="text-[0.75em]">a</span></span>
      </button>
      <button type="button" onClick={basculerTheme} className="touche grid place-items-center" aria-pressed={theme === "clair"} aria-label={t("Thème clair")}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">{theme === "clair"
          ? <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" fill="currentColor" />
          : <g fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></g>}</svg>
      </button>
    </div>
  );
}

// Barre de navigation : cinq entrées seulement, en bas sur téléphone, en haut sur ordinateur.
const ICONES_NAV = {
  "": "M3 6.5l6-3 6 3 6-3v14l-6 3-6-3-6 3zM9 3.5v14M15 6.5v14",
  "visite/1": "M5 12h13M12.5 6l6 6-6 6",
  roue: "M12 3a9 9 0 1 0 .01 0zM12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6L5.6 18.4",
  guide: "M4 5h16v11H10l-5 4v-4H4z",
  plus: "M6 12h.01M12 12h.01M18 12h.01",
};
const ONGLETS = [["", "Plan"], ["visite/1", "Visite"], ["roue", "Roulette"], ["guide", "Guide"], ["plus", "Plus"]];
const ongletDe = (type) => (["", "salle", "objet"].includes(type) ? "" : type === "visite" ? "visite/1" : ["roue", "guide"].includes(type) ? type : "plus");

function Onglets({ type }) {
  const actif = ongletDe(type);
  return (
    <nav aria-label={t("Menu")} className="onglets">
      <ul>
        {ONGLETS.map(([cle, nom]) => (
          <li key={cle}>
            <a href={`#/${cle}`} aria-current={actif === cle ? "page" : undefined}>
              <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d={ICONES_NAV[cle]} fill="none" stroke="currentColor" strokeWidth={cle === "plus" ? 3.2 : 1.8} strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span>{t(nom)}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

// « Plus » : tout le reste du musée, en grands boutons.
function PagePlus() {
  const liens = [["#/expos", "Expositions", "Permanentes, éphémère du jour, collections insolites"], ["#/frise", "Frise", "Les objets de 2006 à 2046, dans l'ordre"],
    ["#/hasard", "Coup de dés", "Une fiche au hasard"], ["#/mesures", "Mesures de frugalité", "Ce que le site consomme, mesuré en direct"],
    ["#/reglement", "Règlement intérieur", "Les règles du musée, affichées à l'entrée"],
    ["#/apropos", "À propos et crédits", "Méthode, sources, photos, données personnelles"]];
  return (
    <>
      <h1 className="titre">{t("Plus")}</h1>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {liens.map(([href, nom, texte]) => (
          <li key={href}><a href={href} className="carte-lien"><span className="font-titre text-2xl">{t(nom)}</span><span className="text-sm text-nuit">{t(texte)}</span></a></li>
        ))}
      </ul>
    </>
  );
}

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

// Avant d'entrer, on coupe son ticket (une fois par session).
export default function App() {
  const [entre, setEntre] = useState(dejaEntre);
  if (!entre) return <Billet onEntrer={() => setEntre(true)} />;
  return <Musee />;
}

function Musee() {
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
  else if (type === "salle" && salle) page = <Liste galerie lieu={lieux.salles[id]} planche={t("Salle {n}", { n: numSalle(id) })} titre={nomSalle(id)} texte={id === SALLE_FUTUR ? t("Tous les objets imaginés, de 2029 à 2046 : ils n'existent pas encore en 2026. À vous de les construire.") : null} liste={objetsDe(id)} />;
  else if (type === "frise") page = <Liste titre={t("La frise, 2006 à 2046")} texte={t("Les souvenirs non visités s'effacent. Ouvrez une fiche pour lui rendre ses couleurs.")} liste={[...objets].sort((a, b) => a.annee - b.annee)} />;
  else if ((type === "objet" || type === "visite") && objet) page = <Objet key={objet.id} objet={objet} etape={type === "visite" ? Number(id) : 0} />;
  else if (type === "expos") page = <Expositions />;
  else if (type === "roue") page = <><Jackpot /><Roue /></>;
  else if (type === "guide") page = <Assistant />;
  else if (type === "mesures") page = <Mesures />;
  else if (type === "hasard") page = <Hasard />;
  else if (type === "plus") page = <PagePlus />;
  else if (type === "apropos") page = <APropos />;
  else if (type === "reglement") page = <Reglement />;
  return (
    <div className="mx-auto max-w-5xl px-4 pb-28 md:pb-10">
      <a href="#contenu" onClick={(e) => { e.preventDefault(); main.current?.focus(); }} className="evitement">{t("Aller au contenu")}</a>
      <header className="entete">
        <a href="#/" className="whitespace-nowrap font-titre text-xl sm:text-2xl">{t("Musée 2046")}</a>
        <Onglets type={type} />
        <Reglages />
      </header>
      <p role="status" aria-live="polite" className={message ? "toast" : "sr-only"}>{message}</p>
      <Nour />
      <main id="contenu" ref={main} tabIndex={-1} className="pt-8"><div key={`${type}/${id}/${langue}`} className="page">{page}</div></main>
      <footer className="mt-16 flex flex-wrap justify-between gap-3 border-t border-encre/40 pt-4 text-sm">
        <span>{t("Équipe SahaFile · FST, Université de Nouakchott · Nuit de l'Info 2026")}</span>
        <span className="flex flex-wrap gap-x-4 gap-y-2"><a href="#/reglement" className="lien">{t("Règlement intérieur")}</a><a href="#/apropos" className="lien">{t("À propos et crédits")}</a><a href="#/mesures" className="lien">{t("Mesures de frugalité")}</a><a href="https://github.com/bablaye786-star/Musee-idea" className="lien">{t("Code source")}</a></span>
      </footer>
    </div>
  );
}
