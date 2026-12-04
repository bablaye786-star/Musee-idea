import { useEffect, useRef, useState } from "react";
import { salles } from "../../data/musee.json";
import { useVisite, miser } from "../../visite.js";
import { chances, tirer, raison } from "./conseil.js";
import { t, fiche, nomSalle, langueActuelle } from "../../i18n.js";
import { son, useSon } from "./sons.js";

const COULEURS = ["#9c4221", "#1f3a5f", "#26241f", "#5c6b3a", "#9a6a1f"];
const DUREE = 4200;

// La roue est un dessin vectoriel (SVG) : nette sur tout écran, 4K compris, et légère.
// La 3D est faite en CSS (perspective + rotateX), sans bibliothèque.
// Vue à plat si l'utilisateur réduit les animations, si le navigateur ne gère pas la 3D CSS, ou sur demande.
const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const sans3D = () => typeof CSS === "undefined" || !CSS.supports("transform-style", "preserve-3d");

const point = (r, deg) => [200 + r * Math.sin((deg * Math.PI) / 180), 200 - r * Math.cos((deg * Math.PI) / 180)];
function secteur(r, a, b) {
  if (b - a >= 359.99) return `M200 ${200 - r}A${r} ${r} 0 1 1 199.99 ${200 - r}Z`;
  const [x1, y1] = point(r, a), [x2, y2] = point(r, b);
  return `M200 200L${x1} ${y1}A${r} ${r} 0 ${b - a > 180 ? 1 : 0} 1 ${x2} ${y2}Z`;
}

// Cuvette fixe : bois, piste de la bille, losanges en laiton.
function Cuvette() {
  return (
    <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="bois" cx="50%" cy="45%" r="55%">
          <stop offset="70%" stopColor="#7a4424" /><stop offset="92%" stopColor="#4a2713" /><stop offset="100%" stopColor="#2e180b" />
        </radialGradient>
        <linearGradient id="laiton" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#efdca5" /><stop offset=".5" stopColor="#b8954a" /><stop offset="1" stopColor="#7c5f24" />
        </linearGradient>
      </defs>
      <circle cx="200" cy="200" r="198" fill="url(#bois)" />
      <circle cx="200" cy="200" r="176" fill="#1d1b18" />
      <circle cx="200" cy="200" r="176" fill="none" stroke="url(#laiton)" strokeWidth="3" />
      {Array.from({ length: 8 }, (_, i) => {
        const [x, y] = point(163, i * 45 + 22.5);
        return <rect key={i} x={x - 4} y={y - 4} width="8" height="8" fill="url(#laiton)" transform={`rotate(${i * 45 + 22.5 + 45} ${x} ${y})`} />;
      })}
    </svg>
  );
}

// Roue tournante : secteurs à la taille des chances, numéros de salle, tourelle centrale.
function Plateau({ parts }) {
  let a = 0;
  const arcs = parts.map((p, i) => { const d = { i, a, b: a + p * 360 }; a += p * 360; return d; });
  return (
    <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="laiton2" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#f6e7b8" /><stop offset=".55" stopColor="#c09a4c" /><stop offset="1" stopColor="#6f531d" />
        </radialGradient>
      </defs>
      {arcs.map(({ i, a, b }) => b - a > 0.01 && <path key={i} d={secteur(150, a, b)} fill={COULEURS[i]} />)}
      {arcs.map(({ i, a }) => { const [x, y] = point(150, a); return <line key={`l${i}`} x1="200" y1="200" x2={x} y2={y} stroke="#d9c48c" strokeWidth="2" />; })}
      <circle cx="200" cy="200" r="150" fill="none" stroke="#d9c48c" strokeWidth="3" />
      <circle cx="200" cy="200" r="122" fill="none" stroke="#d9c48c" strokeWidth="1.5" opacity=".7" />
      {arcs.map(({ i, a, b }) => {
        if (b - a < 16) return null;
        const m = (a + b) / 2, [x, y] = point(96, m);
        return <text key={`n${i}`} x={x} y={y} transform={`rotate(${m} ${x} ${y})`} textAnchor="middle" dominantBaseline="central" fill="#f4efe6" fontFamily="IBM Plex Mono, monospace" fontSize="24" fontWeight="600">{i + 1}</text>;
      })}
      <circle cx="200" cy="200" r="58" fill="#26241f" stroke="#d9c48c" strokeWidth="2" />
      <circle cx="200" cy="200" r="30" fill="url(#laiton2)" />
      {[0, 90, 180, 270].map((r) => <g key={r} transform={`rotate(${r} 200 200)`}><rect x="196" y="136" width="8" height="40" rx="4" fill="url(#laiton2)" /><circle cx="200" cy="134" r="8" fill="url(#laiton2)" /></g>)}
    </svg>
  );
}

function Jetons({ n }) {
  return (
    <div className="flex items-end gap-3">
      <div aria-hidden="true" className="flex h-12 flex-col-reverse justify-start">
        {Array.from({ length: Math.min(n, 8) }, (_, i) => <span key={i} className="jeton" style={{ marginTop: i ? "-0.95rem" : 0 }} />)}
      </div>
      <p className="font-mono text-lg" role="status">{t("Jetons : {n}", { n })}</p>
    </div>
  );
}

export default function Roue() {
  const visite = useVisite();
  const [angle, setAngle] = useState(0);
  const [bille, setBille] = useState(0);
  const [posee, setPosee] = useState(true);
  const [gagne, setGagne] = useState(null);
  const [tourne, setTourne] = useState(false);
  const [plat, setPlat] = useState(() => calme() || sans3D());
  const attente = useRef([]);
  const resultat = useRef(null);
  useEffect(() => () => attente.current.forEach(clearTimeout), []);
  useEffect(() => { if (gagne) resultat.current?.focus(); }, [gagne]);

  const liste = chances(visite);
  const parSalle = salles.map((s) => liste.filter((c) => c.objet.salle === s.id).reduce((n, c) => n + c.p, 0));
  const [fige, setFige] = useState(null);
  const parts = fige ?? parSalle;

  function lancer() {
    if (!miser()) return;
    son("jeton");
    const objet = tirer(liste);
    const i = salles.findIndex((s) => s.id === objet.salle);
    // Point au hasard dans le secteur gagnant, pour que la bille ne tombe pas toujours au milieu.
    const debut = parSalle.slice(0, i).reduce((a, b) => a + b, 0) * 360;
    const cible = debut + parSalle[i] * 360 * (0.25 + Math.random() * 0.5);
    const immobile = calme();
    setFige(parSalle);
    setGagne(null);
    setTourne(true);
    setPosee(false);
    setAngle((a) => a - (a % 360) + (immobile ? 0 : 1800) + 360 - cible);
    setBille((b) => b - (b % 360) - (immobile ? 0 : 2160));
    const fin = immobile ? 0 : DUREE;
    if (!immobile) son("bille", DUREE - 700);
    attente.current = [
      setTimeout(() => setPosee(true), immobile ? 0 : fin - 900),
      setTimeout(() => { setGagne({ objet, pourquoi: raison(objet, visite.aimes) }); setTourne(false); son("gain"); }, fin),
    ];
  }

  const salleGagnee = gagne && salles.find((s) => s.id === gagne.objet.salle);
  const [sonActif, basculerSon] = useSon();

  return (
    <>
      <p className="planche">{t("Salle des jeux · Mise en jetons de visite")}</p>
      <h1 className="titre mt-2">{t("La roulette des salles")}</h1>
      <p className="mt-3 max-w-xl">
        {t("Chaque nouvelle fiche visitée donne un jeton. Misez un jeton : la bille choisit une salle et vous ouvre une fiche pas encore vue. Aucun argent, rien à gagner d'autre qu'une découverte.")}
      </p>

      <div className="mt-6 grid items-start gap-8 md:grid-cols-[1fr_16rem]">
        <div className="flex flex-col items-center">
          <div aria-hidden="true" className={`table-roue ${plat ? "" : "table-roue-3d"}`}>
            <div className="plateau">
              <Cuvette />
              <div className="roue-tourne" style={{ transform: `rotate(${angle}deg)`, transitionDuration: `${DUREE}ms` }}>
                <Plateau parts={parts} />
              </div>
              <div className="orbite" style={{ transform: `rotate(${bille}deg)`, transitionDuration: `${DUREE - 600}ms` }}>
                <span className={`bille ${posee ? "bille-posee" : ""}`} />
              </div>
            </div>
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={lancer} disabled={tourne || visite.jetons < 1} className="bouton disabled:opacity-50">
              {tourne ? t("La bille tourne") : t("Miser 1 jeton")}
            </button>
            <button type="button" onClick={() => setPlat(!plat)} aria-pressed={plat} className="bouton-trait">{t("Vue à plat")}</button>
            <button type="button" onClick={basculerSon} aria-pressed={sonActif} className="bouton-trait">{t("Son")}</button>
          </div>
          {visite.jetons < 1 && !tourne && <a href="#/visite/1" className="lien mt-3 py-2">{t("Visitez des fiches pour gagner des jetons")}</a>}
        </div>

        <aside>
          <Jetons n={visite.jetons} />
          <h2 className="mt-6 font-titre text-2xl">{t("Vos chances")}</h2>
          <p className="text-sm">{t("Calculées sur votre appareil. Aimez des fiches : les salles qui leur ressemblent prennent plus de place sur la roue.")}</p>
          <ul className="mt-3">
            {salles.map((s, i) => (
              <li key={s.id} className="flex items-center gap-3 border-b border-encre/20 py-2">
                <span aria-hidden="true" className="grid h-6 w-6 place-items-center font-mono text-sm text-papier" style={{ background: COULEURS[i] }}>{i + 1}</span>
                <span className="flex-1 text-sm">{nomSalle(s.id)}</span>
                <span className="font-mono">{Math.round(parSalle[i] * 100)} %</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <div aria-live="polite">
        {gagne && (
          <section className="vitrine-resultat mt-8 grid gap-4 sm:grid-cols-[12rem_1fr]">
            {gagne.objet.image
              ? <span className={`studio ${gagne.objet.image.illustration ? "studio-gris" : "studio-noir"} block`}><img src={gagne.objet.image.src} alt="" className="aspect-[4/3] w-full object-cover" /></span>
              : <span aria-hidden="true" className="aspect-[4/3] w-full border border-dashed border-encre/50" />}
            <div>
              <p className="font-mono text-sm">{t("Salle {n}", { n: salles.indexOf(salleGagnee) + 1 })} · {nomSalle(salleGagnee.id)}</p>
              <h2 className="font-titre text-3xl leading-tight">{fiche(gagne.objet).nom}</h2>
              <p className="mt-1">{t("La bille s'arrête sur la salle {n}. Elle vous propose cette fiche, pas encore vue.", { n: salles.indexOf(salleGagnee) + 1 })}</p>
              {gagne.pourquoi && (
                <p className="mt-2 border-s-4 border-nuit ps-3 text-sm">
                  <strong>{t("Pourquoi elle ?")}</strong> {t("Vous avez aimé « {nom} »", { nom: fiche(gagne.pourquoi.fiche).nom })}
                  {gagne.pourquoi.mots.length && langueActuelle() === "fr" ? <>, qui parle aussi de {gagne.pourquoi.mots.map((m) => `« ${m} »`).join(", ")}</> : null}
                  {gagne.pourquoi.memeSalle ? t(", dans la même salle") : ""}.
                </p>
              )}
              <a ref={resultat} className="bouton mt-4" href={`#/objet/${gagne.objet.id}`}>{t("Ouvrir la fiche n° {id}", { id: gagne.objet.id })}</a>
            </div>
          </section>
        )}
      </div>
    </>
  );
}
