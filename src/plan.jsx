// Plan du musée vu du ciel. La caméra descend à l'ouverture ; toucher une salle fait plonger la caméra jusqu'à elle.
// SVG + CSS seulement. Chaque salle est un lien (clavier, lecteur d'écran) ; sans animation si l'appareil le demande.
import { useEffect, useState } from "react";
import { objetsDe } from "./salles.js";
import { useVisite } from "./visite.js";
import { t, tr, nomSalle } from "./i18n.js";
import { salles } from "./data/musee.json";
import lieux from "./data/lieux.json";

// Deux plans du même bâtiment : en largeur (ordinateur, 1000 × 700) et en hauteur (téléphone, 600 × 1000).
const PLANS = {
  large: { l: 1000, h: 700, atrium: [500, 440, 112], pieces: {
    eau: { x: 60, y: 60, w: 320, h: 270 }, futur: { x: 400, y: 60, w: 200, h: 200 }, sante: { x: 620, y: 60, w: 320, h: 270 },
    savoir: { x: 60, y: 400, w: 320, h: 240 }, terre: { x: 620, y: 400, w: 320, h: 240 } } },
  haut: { l: 600, h: 1000, atrium: [300, 585, 80], pieces: {
    eau: { x: 40, y: 40, w: 250, h: 250 }, sante: { x: 310, y: 40, w: 250, h: 250 }, futur: { x: 40, y: 310, w: 520, h: 180 },
    savoir: { x: 40, y: 690, w: 250, h: 270 }, terre: { x: 310, y: 690, w: 250, h: 270 } } },
};
function usePortrait() {
  const requete = "(max-width: 640px)";
  const [p, setP] = useState(() => matchMedia(requete).matches);
  useEffect(() => { const m = matchMedia(requete); const f = () => setP(m.matches); m.addEventListener("change", f); return () => m.removeEventListener("change", f); }, []);
  return p;
}
const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function Vitrines({ p, liste, vus }) {
  const cols = 3, larg = 54, haut = 30, gx = (p.w - cols * larg) / (cols + 1);
  return liste.map((o, k) => {
    const c = k % cols, r = Math.floor(k / cols);
    const x = p.x + gx + c * (larg + gx), y = p.y + 92 + r * (haut + 20);
    if (y + haut > p.y + p.h - 12) return null;
    const vu = vus.includes(o.id);
    return (
      <g key={o.id}>
        <rect x={x} y={y} width={larg} height={haut} rx="3" className={vu ? "vitrine-plan vitrine-vue" : "vitrine-plan"} />
        <circle cx={x + larg / 2} cy={y + haut / 2} r="5" className={vu ? "lueur-vue" : "lueur"} />
      </g>
    );
  });
}

export default function Plan() {
  const { vus } = useVisite();
  const [cible, setCible] = useState(null);
  const P = PLANS[usePortrait() ? "haut" : "large"];
  const PIECES = P.pieces;
  const [ax, ay, ar] = P.atrium;

  function plonger(e, id) {
    if (calme()) return; // le lien s'ouvre tout de suite
    e.preventDefault();
    const p = PIECES[id];
    setCible({ id, ox: ((p.x + p.w / 2) / P.l) * 100, oy: ((p.y + p.h / 2) / P.h) * 100 });
    setTimeout(() => { location.hash = `#/salle/${id}`; }, 1050);
  }

  return (
    <div className="plan-cadre">
      <div className={`plan-camera ${cible ? "plonge" : ""}`} style={cible ? { transformOrigin: `${cible.ox}% ${cible.oy}%` } : undefined}>
        <svg viewBox={`0 0 ${P.l} ${P.h}`} className="block h-auto w-full" role="group" aria-label={t("Plan du musée vu du dessus")}>
          <defs>
            <pattern id="parquet" width="44" height="14" patternUnits="userSpaceOnUse">
              <rect width="44" height="14" fill="#5f3f24" /><path d="M0 13.5H44M22 0V7M0 7H44M44 7V14" stroke="#4a301b" strokeWidth="1.2" />
            </pattern>
            <pattern id="dalles" width="30" height="30" patternUnits="userSpaceOnUse">
              <rect width="30" height="30" fill="#2d2924" /><path d="M0 .5H30M.5 0V30" stroke="#24201c" />
            </pattern>
            <pattern id="coupole" width="26" height="26" patternUnits="userSpaceOnUse">
              <path d="M13 0L26 13L13 26L0 13Z" fill="none" stroke="#8c7a5a" strokeWidth="1.3" /><circle cx="13" cy="13" r="2.2" fill="#f3dfae" opacity=".55" />
            </pattern>
            <linearGradient id="voile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0c0a08" stopOpacity=".85" /><stop offset=".45" stopColor="#0c0a08" stopOpacity=".35" /><stop offset="1" stopColor="#0c0a08" stopOpacity=".75" /></linearGradient>
            <radialGradient id="lumiere-atrium"><stop offset=".6" stopColor="#0c0a08" stopOpacity="0" /><stop offset="1" stopColor="#0c0a08" stopOpacity=".6" /></radialGradient>
          </defs>
          <rect width={P.l} height={P.h} fill="#191612" />
          <rect x="20" y="20" width={P.l - 40} height={P.h - 40} fill="url(#dalles)" />
          {/* Atrium : photo réelle d'une verrière de musée */}
          <clipPath id="clip-atrium"><circle cx={ax} cy={ay} r={ar} /></clipPath>
          <circle cx={ax} cy={ay} r={ar} fill="#2d2924" />
          <image href={lieux.atrium.src} x={ax - ar} y={ay - ar} width={ar * 2} height={ar * 2} preserveAspectRatio="xMidYMid slice" clipPath="url(#clip-atrium)" />
          <circle cx={ax} cy={ay} r={ar} fill="url(#lumiere-atrium)" stroke="#e3c77d" strokeWidth="4" />
          <text x={ax} y={ay + 6} textAnchor="middle" className="plan-legende">{t("Atrium")}</text>
          {/* Annotations, comme sur un relevé d'architecte */}
          {P.l > P.h && <path d={`M${ax} ${ay + ar}v22`} className="plan-annotation" />}
          {P.l > P.h && <text x={ax} y={ay + ar + 42} textAnchor="middle" className="plan-annotation-texte">{t("verrière")}</text>}
          <path d={`M${P.l / 2} ${P.h - 20}v16`} className="plan-annotation" />
          <text x={P.l / 2 + 10} y={P.h - 6} className="plan-annotation-texte">{t("entrée")}</text>
          {salles.map((s, i) => {
            const p = PIECES[s.id];
            const liste = objetsDe(s.id);
            const n = liste.filter((o) => vus.includes(o.id)).length;
            return (
              <a key={s.id} href={`#/salle/${s.id}`} className={`piece ${cible?.id === s.id ? "piece-cible" : ""}`} onClick={(e) => plonger(e, s.id)}
                aria-label={t("Salle {n} : {nom}, {vus} sur {total} objets vus", { n: i + 1, nom: nomSalle(s.id), vus: n, total: liste.length })}>
                <clipPath id={`clip-${s.id}`}><rect x={p.x} y={p.y} width={p.w} height={p.h} /></clipPath>
                <rect x={p.x} y={p.y} width={p.w} height={p.h} className={s.id === "futur" ? "sol sol-futur" : "sol"} />
                <image href={lieux.salles[s.id].src} x={p.x} y={p.y} width={p.w} height={p.h} preserveAspectRatio="xMidYMid slice" clipPath={`url(#clip-${s.id})`} className="photo-salle" />
                <rect x={p.x} y={p.y} width={p.w} height={p.h} fill="url(#voile)" clipPath={`url(#clip-${s.id})`} />
                <rect x={p.x} y={p.y} width={p.w} height={p.h} className="contour-salle" />
                <text x={p.x + 18} y={p.y + 34} className="plan-numero">{t("Salle {n}", { n: i + 1 })}</text>
                <text x={p.x + 18} y={p.y + 66} className="plan-nom">{nomSalle(s.id)}</text>
                <Vitrines p={p} liste={liste} vus={vus} />
                <text x={p.x + p.w - 16} y={p.y + p.h - 16} textAnchor="end" className="plan-compte">{n} / {liste.length}</text>
              </a>
            );
          })}
          {/* Murs extérieurs, avec l'entrée en bas */}
          <path d={`M${P.l / 2 - 40} ${P.h - 20}H20V20H${P.l - 20}V${P.h - 20}H${P.l / 2 + 40}`} fill="none" stroke="#0b0907" strokeWidth="12" />
          <g className="plan-rose" transform={`translate(${P.l - 50} ${P.h - 70}) scale(.8)`}><path d="M0 -26L7 0L0 26L-7 0Z" /><text y="-32" textAnchor="middle">N</text></g>
        </svg>
      </div>
      <div aria-hidden="true" className={`nuages ${cible ? "nuages-plonge" : ""}`} />
      <p className="plan-credit">{t("Atrium")} : {tr(lieux.atrium.legende)}. {lieux.atrium.auteur}, <a href={lieux.atrium.page} className="underline underline-offset-2">{lieux.atrium.licence}</a></p>
    </div>
  );
}
