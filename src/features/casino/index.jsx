import { useEffect, useRef, useState } from "react";
import { salles } from "../../data/musee.json";
import { useVisite, miser } from "../../visite.js";
import { chances, tirer } from "./conseil.js";

const COULEURS = ["#9c4221", "#1f3a5f", "#1b1a17", "#5c6b3a"];
const DUREE = 3000;

// La 3D est faite en CSS (perspective + rotateX) : aucune bibliothèque, rien à télécharger.
// Vue à plat si l'utilisateur réduit les animations, si le navigateur ne gère pas la 3D CSS, ou sur demande.
const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const sans3D = () => typeof CSS === "undefined" || !CSS.supports("transform-style", "preserve-3d");

export default function Roue() {
  const visite = useVisite();
  const [angle, setAngle] = useState(0);
  const [gagne, setGagne] = useState(null);
  const [tourne, setTourne] = useState(false);
  const [plat, setPlat] = useState(() => calme() || sans3D());
  const attente = useRef();
  const resultat = useRef(null);
  useEffect(() => () => clearTimeout(attente.current), []);
  useEffect(() => { if (gagne) resultat.current?.focus(); }, [gagne]);

  const liste = chances(visite);
  const parSalle = salles.map((s) => liste.filter((c) => c.objet.salle === s.id).reduce((n, c) => n + c.p, 0));
  const [fige, setFige] = useState(null);
  const parts = fige ?? parSalle;
  let cumul = 0;
  const secteurs = parts.map((p, i) => `${COULEURS[i]} ${cumul * 360}deg ${(cumul += p) * 360}deg`).join(",");
  const milieux = parts.map((p, i) => (parts.slice(0, i).reduce((a, b) => a + b, 0) + p / 2) * 360);

  function lancer() {
    if (!miser()) return;
    const objet = tirer(liste);
    const i = salles.findIndex((s) => s.id === objet.salle);
    const milieu = (parSalle.slice(0, i).reduce((a, b) => a + b, 0) + parSalle[i] / 2) * 360;
    const immobile = calme();
    setFige(parSalle);
    setGagne(null);
    setTourne(true);
    setAngle((a) => a - (a % 360) + (immobile ? 0 : 1440) + 360 - milieu);
    attente.current = setTimeout(() => { setGagne(objet); setTourne(false); }, immobile ? 0 : DUREE);
  }

  const salleGagnee = gagne && salles.find((s) => s.id === gagne.salle);

  return (
    <>
      <p className="planche">Salle des jeux · Mise en jetons de visite</p>
      <h1 className="titre mt-2">La roulette des salles</h1>
      <p className="mt-3 max-w-xl">
        Chaque nouvelle fiche visitée donne un jeton. Un jeton lance la roue, qui vous propose une fiche pas encore vue. Aucun argent, rien à gagner d'autre qu'une découverte.
      </p>
      <p className="mt-4 font-mono text-lg" role="status">Jetons : {visite.jetons}</p>

      <div className="mt-6 flex flex-col items-center">
        <div aria-hidden="true" className={`relative z-10 h-0 w-0 ${plat ? "" : "translate-y-7"} border-x-[12px] border-t-[20px] border-x-transparent border-t-encre`} />
        <div aria-hidden="true" className={`table-roue ${plat ? "" : "table-roue-3d"}`}>
          <div className="plateau">
            <div className="roue motion-safe:transition-transform motion-safe:ease-out"
              style={{ background: `conic-gradient(${secteurs})`, transform: `rotate(${angle}deg)`, transitionDuration: `${DUREE}ms` }}>
              {milieux.map((m, i) => parts[i] > 0.04 && (
                <span key={i} className="numero" style={{ transform: `rotate(${m}deg) translateY(-6.2rem)` }}>{i + 1}</span>
              ))}
              <span className="moyeu" />
            </div>
          </div>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={lancer} disabled={tourne || visite.jetons < 1} className="bouton disabled:opacity-50">
            {tourne ? "La roue tourne" : "Miser 1 jeton"}
          </button>
          <button type="button" onClick={() => setPlat(!plat)} aria-pressed={plat} className="bouton-trait">Vue à plat</button>
        </div>
        {visite.jetons < 1 && !tourne && <a href="#/visite/1" className="lien mt-3 py-2">Visitez des fiches pour gagner des jetons</a>}
      </div>

      <div aria-live="polite">
        {gagne && (
          <p className="mt-6 border-2 border-encre p-4">
            La roue s'arrête sur la salle {salles.indexOf(salleGagnee) + 1}, {salleGagnee.nom}. Elle propose{" "}
            <a ref={resultat} className="lien font-semibold" href={`#/objet/${gagne.id}`}>{gagne.nom}, fiche n° {gagne.id}</a>.
          </p>
        )}
      </div>

      <h2 className="mt-10 font-titre text-2xl">Vos chances</h2>
      <p className="text-sm">Calculées sur votre appareil. Aimez des fiches : le calcul favorise alors celles qui leur ressemblent.</p>
      <ul className="mt-3">
        {salles.map((s, i) => (
          <li key={s.id} className="flex items-center gap-3 border-b border-encre/20 py-2">
            <span aria-hidden="true" className="w-4 text-center font-mono text-sm">{i + 1}</span>
            <span aria-hidden="true" className="h-4 w-4" style={{ background: COULEURS[i] }} />
            <span className="flex-1">{s.nom}</span>
            <span className="font-mono">{Math.round(parSalle[i] * 100)} %</span>
          </li>
        ))}
      </ul>
    </>
  );
}
