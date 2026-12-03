import { useEffect, useRef, useState } from "react";
import { salles } from "../../data/musee.json";
import { useVisite, miser } from "../../visite.js";
import { chances, tirer } from "./conseil.js";

const COULEURS = ["#9c4221", "#1f3a5f", "#1b1a17", "#5c6b3a"];

export default function Roue() {
  const visite = useVisite();
  const [angle, setAngle] = useState(0);
  const [gagne, setGagne] = useState(null);
  const [tourne, setTourne] = useState(false);
  const attente = useRef();
  useEffect(() => () => clearTimeout(attente.current), []);

  const liste = chances(visite);
  const parSalle = salles.map((s) => liste.filter((c) => c.objet.salle === s.id).reduce((n, c) => n + c.p, 0));
  const [fige, setFige] = useState(null);
  const parts = fige ?? parSalle;
  let cumul = 0;
  const secteurs = parts.map((p, i) => `${COULEURS[i]} ${cumul * 360}deg ${(cumul += p) * 360}deg`).join(",");

  function lancer() {
    if (!miser()) return;
    const objet = tirer(liste);
    const i = salles.findIndex((s) => s.id === objet.salle);
    const milieu = (parSalle.slice(0, i).reduce((a, b) => a + b, 0) + parSalle[i] / 2) * 360;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setFige(parSalle);
    setGagne(null);
    setTourne(true);
    setAngle((a) => a - (a % 360) + (calme ? 0 : 1440) + 360 - milieu);
    attente.current = setTimeout(() => { setGagne(objet); setTourne(false); }, calme ? 0 : 3000);
  }

  return (
    <>
      <h1 className="titre">La roulette des salles</h1>
      <p className="mt-3 max-w-xl">
        Chaque nouvelle fiche visitée donne un jeton. Un jeton lance la roue, qui vous propose une fiche pas encore vue. Aucun argent.
      </p>
      <p className="mt-4 font-mono text-lg" role="status">Jetons : {visite.jetons}</p>
      <div className="mt-6 flex flex-col items-center">
        <div aria-hidden="true" className="h-0 w-0 border-x-12 border-t-20 border-x-transparent border-t-encre" />
        <div aria-hidden="true" className="h-64 w-64 rounded-full border-4 border-encre motion-safe:transition-transform motion-safe:duration-[3000ms] motion-safe:ease-out"
          style={{ background: `conic-gradient(${secteurs})`, transform: `rotate(${angle}deg)` }} />
        <button onClick={lancer} disabled={tourne || visite.jetons < 1} className="bouton mt-6 disabled:opacity-50">
          {tourne ? "La roue tourne" : "Miser 1 jeton"}
        </button>
        {visite.jetons < 1 && <a href="#/visite/1" className="lien mt-3">Visitez des fiches pour gagner des jetons</a>}
      </div>
      <div aria-live="polite">
        {gagne && (
          <p className="mt-6 border-2 border-encre p-4">
            La roue propose <a className="lien font-semibold" href={`#/objet/${gagne.id}`}>{gagne.nom}</a>.
          </p>
        )}
      </div>
      <h2 className="mt-10 font-titre text-2xl">Vos chances</h2>
      <p className="text-sm">Aimez des fiches : le calcul favorise alors celles qui leur ressemblent.</p>
      <ul className="mt-3">
        {salles.map((s, i) => (
          <li key={s.id} className="flex items-center gap-3 border-b border-encre/20 py-2">
            <span aria-hidden="true" className="h-4 w-4" style={{ background: COULEURS[i] }} />
            <span className="flex-1">{s.nom}</span>
            <span className="font-mono">{Math.round(parSalle[i] * 100)} %</span>
          </li>
        ))}
      </ul>
    </>
  );
}
