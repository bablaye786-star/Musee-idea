import { useEffect, useRef, useState } from "react";
import { salles } from "../../data/musee.json";
import { useVisite, miser } from "../../visite.js";
import { chances, tirer, raison } from "./conseil.js";
import { t, fiche, nomSalle, langueActuelle } from "../../i18n.js";
import { son, useSon } from "./sons.js";

const COULEURS = ["#7d1f2a", "#1f3a5f", "#2b2824", "#1f5c45", "#8a6418"];
// Icône de chaque salle, dessinée autour de (0, 0) : goutte, croix, livre, feuille, étoile.
const ICONES = [
  "M0 -13C6 -4 9 1 9 5A9 9 0 0 1 -9 5C-9 1 -6 -4 0 -13Z",
  "M-4 -12H4V-4H12V4H4V12H-4V4H-12V-4H-4Z",
  "M-12 -8Q-6 -11 0 -7Q6 -11 12 -8V9Q6 6 0 10Q-6 6 -12 9ZM0 -7V10",
  "M-10 10C-10 -6 2 -12 12 -12C12 0 6 10 -10 10ZM-10 10L4 -4",
  "M0 -13L3 -3L13 0L3 3L0 13L-3 3L-13 0L-3 -3Z",
];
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

// Jante fixe : or, rivets, piste de la bille, aiguille.
function Cuvette() {
  return (
    <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="or" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbeab2" /><stop offset=".3" stopColor="#c8962f" /><stop offset=".55" stopColor="#f7df98" /><stop offset=".8" stopColor="#8a6119" /><stop offset="1" stopColor="#e2bd62" />
        </linearGradient>
        <radialGradient id="rivet" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#fff6d2" /><stop offset=".5" stopColor="#d4a548" /><stop offset="1" stopColor="#6d4b12" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="199" fill="url(#or)" />
      <circle cx="200" cy="200" r="199" fill="none" stroke="#5a3e0e" strokeWidth="2" />
      <circle cx="200" cy="200" r="172" fill="#15120f" stroke="#6d4b12" strokeWidth="3" />
      {Array.from({ length: 24 }, (_, i) => { const [x, y] = point(186, i * 15 + 7.5); return <circle key={i} cx={x} cy={y} r="4.5" fill="url(#rivet)" />; })}
      {Array.from({ length: 8 }, (_, i) => {
        const [x, y] = point(162, i * 45 + 22.5);
        return <rect key={i} x={x - 4} y={y - 4} width="8" height="8" fill="url(#rivet)" transform={`rotate(${i * 45 + 22.5 + 45} ${x} ${y})`} />;
      })}
    </svg>
  );
}

// Roue tournante : cases à la taille des chances, couleur pierre précieuse, numéro et icône de salle, moyeu doré.
function Plateau({ parts }) {
  let a = 0;
  const arcs = parts.map((p, i) => { const d = { i, a, b: a + p * 360 }; a += p * 360; return d; });
  return (
    <svg viewBox="0 0 400 400" className="absolute inset-0 h-full w-full">
      <defs>
        <radialGradient id="moyeu" cx="38%" cy="32%" r="75%">
          <stop offset="0" stopColor="#fff3c4" /><stop offset=".45" stopColor="#d6a647" /><stop offset="1" stopColor="#5e400e" />
        </radialGradient>
        <radialGradient id="gemme" cx="35%" cy="30%" r="70%">
          <stop offset="0" stopColor="#ffb3a6" /><stop offset=".4" stopColor="#c0281f" /><stop offset="1" stopColor="#4a0808" />
        </radialGradient>
        <radialGradient id="ombre-case" cx="50%" cy="50%" r="50%">
          <stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".45" />
        </radialGradient>
      </defs>
      {arcs.map(({ i, a, b }) => b - a > 0.01 && <path key={i} d={secteur(152, a, b)} fill={COULEURS[i]} />)}
      <circle cx="200" cy="200" r="152" fill="url(#ombre-case)" />
      {arcs.map(({ i, a }) => { const [x, y] = point(152, a); return <line key={`l${i}`} x1="200" y1="200" x2={x} y2={y} stroke="#e8c76f" strokeWidth="3" />; })}
      <circle cx="200" cy="200" r="152" fill="none" stroke="#e8c76f" strokeWidth="4" />
      {arcs.map(({ i, a, b }) => {
        if (b - a < 18) return null;
        const m = (a + b) / 2, [x, y] = point(128, m), [xi, yi] = point(92, m);
        return (
          <g key={`n${i}`}>
            <text x={x} y={y} transform={`rotate(${m} ${x} ${y})`} textAnchor="middle" dominantBaseline="central" fill="#f7df98" fontFamily="'Playfair Display', Georgia, serif" fontSize="28" fontWeight="600">{i + 1}</text>
            <path d={ICONES[i]} transform={`translate(${xi} ${yi}) rotate(${m}) scale(1.35)`} fill="none" stroke="#f7df98" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
          </g>
        );
      })}
      <circle cx="200" cy="200" r="54" fill="#1d1915" stroke="#e8c76f" strokeWidth="3" />
      {[0, 90, 180, 270].map((r) => <g key={r} transform={`rotate(${r} 200 200)`}><rect x="196" y="138" width="8" height="36" rx="4" fill="url(#moyeu)" /><circle cx="200" cy="136" r="8" fill="url(#moyeu)" /></g>)}
      <circle cx="200" cy="200" r="30" fill="url(#moyeu)" />
      <circle cx="200" cy="200" r="11" fill="url(#gemme)" />
    </svg>
  );
}

function Aiguille() {
  return (
    <svg viewBox="0 0 40 46" className="aiguille" aria-hidden="true">
      <defs><linearGradient id="or-aiguille" x1="0" x2="1"><stop offset="0" stopColor="#8a6119" /><stop offset=".5" stopColor="#fbeab2" /><stop offset="1" stopColor="#8a6119" /></linearGradient></defs>
      <path d="M20 44L5 10A15 15 0 1 1 35 10Z" fill="url(#or-aiguille)" stroke="#5a3e0e" strokeWidth="2" />
      <circle cx="20" cy="14" r="5" fill="#c0281f" stroke="#5a3e0e" strokeWidth="1.5" />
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
        <div className={`scene-roue ${tourne ? "scene-roue-active" : ""}`}>
          <div aria-hidden="true" className={`relative z-10 -mb-5 transition-transform duration-500 ${plat ? "" : "translate-y-14"}`}><Aiguille /></div>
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
                <span aria-hidden="true" className="grid h-6 w-6 place-items-center rounded-full font-mono text-sm text-[#f4efe6]" style={{ background: COULEURS[i] }}>{i + 1}</span>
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
