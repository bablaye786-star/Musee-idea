// Composants partagés par les pages : étiquette d'inventaire, vitrine d'objet, fond de studio.
import { objets, salles } from "./data/musee.json";
import { t, fiche } from "./i18n.js";

export const trouver = (id) => objets.find((o) => o.id === id);
export const numSalle = (id) => salles.findIndex((s) => s.id === id) + 1;
export const statut = (o) => (o.futur ? t("Invention imaginée") : t("Repère réel"));

// Fond de studio : photo sur fond noir éclairé par le haut, dessin sur fond gris continu.
// Objet imaginé : projeté en hologramme au-dessus d'un socle, puisqu'il n'existe pas encore.
export const studio = (image, futur = false) => `studio ${futur ? "studio-holo" : image?.illustration ? "studio-gris" : "studio-noir"}`;

// Étiquette d'inventaire, comme celles attachées aux objets de musée.
export function Etiquette({ children, className = "" }) {
  return <span className={`etiquette ${className}`}><span>{children}</span></span>;
}

export function Vitrine({ o, raisonTexte, style }) {
  return (
    <a href={`#/objet/${o.id}`} className="vitrine revele">
      <span className={`vitrine-socle ${studio(o.image, o.futur)}`}>
        {o.image
          ? <img src={o.image.src} alt="" loading="lazy" style={style} onError={(e) => { e.currentTarget.style.visibility = "hidden"; }} />
          : <span aria-hidden="true" className="block aspect-[4/3]" />}
      </span>
      <Etiquette className="vitrine-etiquette">N° {o.id} · {o.annee}</Etiquette>
      <span className="mt-2 block font-titre text-xl leading-tight">{fiche(o).nom}</span>
      <span className="block text-sm text-nuit">{raisonTexte ?? statut(o)}</span>
    </a>
  );
}

export function Rangee({ children, label, grille = false }) {
  return <ul aria-label={label} className={`rangee mt-5 ${grille ? "sm:grid-flow-row sm:grid-cols-3" : ""}`}>{children}</ul>;
}
