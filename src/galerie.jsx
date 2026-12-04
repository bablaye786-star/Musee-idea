// Galerie 3D : les objets d'une salle accrochés comme des tableaux, en carrousel autour d'un socle.
// CSS 3D seulement (aucune bibliothèque). Clavier (flèches), glisser au doigt, boutons et points ; annonce pour lecteur d'écran.
import { useRef, useState } from "react";
import { useVisite, aimer } from "./visite.js";
import { t, tr, fiche } from "./i18n.js";

const Chevron = ({ sens }) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" className="galerie-chevron">
    <path d={sens < 0 ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const Coeur = ({ plein }) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={plein ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

export default function Galerie({ objets, titre, arrivee = false, lieu = null }) {
  const [i, setI] = useState(0);
  const { aimes } = useVisite();
  const depart = useRef(null);
  const n = objets.length;
  const aller = (k) => setI(((k % n) + n) % n);
  const actif = objets[i];
  const aime = aimes.includes(actif.id);

  const touche = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); aller(i + (document.dir === "rtl" ? -1 : 1)); }
    if (e.key === "ArrowLeft") { e.preventDefault(); aller(i + (document.dir === "rtl" ? 1 : -1)); }
  };

  return (
    <section className={`galerie ${arrivee ? "galerie-arrivee" : ""} ${lieu ? "galerie-photo" : ""}`} style={lieu ? { "--fond": `url(${lieu.src})` } : undefined}
      aria-roledescription={t("carrousel")} aria-label={titre} onKeyDown={touche}>
      <div aria-hidden="true" className="galerie-spots" />
      <div className="galerie-scene"
        onPointerDown={(e) => { depart.current = e.clientX; }}
        onPointerUp={(e) => {
          if (depart.current == null) return;
          const dx = e.clientX - depart.current; depart.current = null;
          if (Math.abs(dx) > 40) aller(i + (dx < 0 ? 1 : -1) * (document.dir === "rtl" ? -1 : 1));
        }}>
        <div aria-hidden="true" className="galerie-socle" />
        {objets.map((o, k) => {
          let d = k - i;
          if (d > n / 2) d -= n;
          if (d < -n / 2) d += n;
          const ad = Math.abs(d);
          const f = fiche(o);
          return (
            <article key={o.id} className={`cadre-galerie ${d === 0 ? "cadre-actif" : ""}`} aria-hidden={d !== 0}
              onClick={() => d !== 0 && aller(k)}
              style={{ "--d": d, "--ad": ad, zIndex: 20 - ad, opacity: ad > 2 ? 0 : 1, pointerEvents: ad > 2 ? "none" : undefined }}>
              {/* Objet réel : tableau dans un cadre doré. Objet imaginé : hologramme projeté dans une vitrine en verre, au-dessus de son socle. */}
              <div className={o.futur ? "vitrine-verre" : "cadre-dore"}>
                <div className={o.futur ? "fond-vitrine holo" : `passe-partout ${o.image?.illustration ? "" : "passe-photo"}`}>
                  {o.image && <img src={o.image.src} alt="" loading="lazy" draggable="false" onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />}
                </div>
                <div className="cartel">
                  <span className="font-mono text-[0.7rem] tracking-wider">N° {o.id} · {o.annee}</span>
                  <span className="block font-titre text-lg leading-tight">{f.nom}</span>
                  {d === 0 && <a href={`#/objet/${o.id}`} className="cartel-lien">{t("Voir la fiche")}</a>}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      <div className="galerie-nav">
        <button type="button" onClick={() => aller(i - 1)} aria-label={t("Objet précédent")}><Chevron sens={-1} /></button>
        <span className="galerie-titre">{titre}</span>
        <button type="button" onClick={() => aimer(actif.id)} aria-pressed={aime} aria-label={t("J'aime « {nom} »", { nom: fiche(actif).nom })}><Coeur plein={aime} /></button>
        <button type="button" onClick={() => aller(i + 1)} aria-label={t("Objet suivant")}><Chevron sens={1} /></button>
      </div>
      <ol className="galerie-points">
        {objets.map((o, k) => (
          <li key={o.id}><button type="button" onClick={() => aller(k)} aria-label={t("Objet {n} : {nom}", { n: k + 1, nom: fiche(o).nom })} aria-current={k === i ? "true" : undefined} /></li>
        ))}
      </ol>
      {lieu && <p className="galerie-credit">{t("Salle photographiée")} : {tr(lieu.legende)}. {lieu.auteur}, <a href={lieu.page} className="underline underline-offset-2">{lieu.licence}</a></p>}
      <p className="sr-only" aria-live="polite">{t("{n} sur {total} : {nom}", { n: i + 1, total: n, nom: fiche(actif).nom })}</p>
    </section>
  );
}
