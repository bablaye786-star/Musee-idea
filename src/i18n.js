// Langues de l'interface : français, anglais, arabe (de droite à gauche).
// La clé de chaque texte est la phrase française : si une traduction manque, le français s'affiche.
// Hassaniya : structure prête (traductions.json), à remplir seulement par des locuteurs.
import { useSyncExternalStore } from "react";
import trad from "./data/traductions.json";
import { salles } from "./data/musee.json";
import DICO from "./data/dico.json";

export const LANGUES = [
  { code: "fr", nom: "Français" },
  { code: "en", nom: "English" },
  { code: "ar", nom: "العربية" },
];
const CLE = "musee2046-langue";

function initiale() {
  try { const l = localStorage.getItem(CLE); if (LANGUES.some((x) => x.code === l)) return l; } catch { /* stockage indisponible */ }
  return "fr";
}

let langue = initiale();
const abonnes = new Set();
function appliquer() {
  document.documentElement.lang = langue;
  document.documentElement.dir = langue === "ar" ? "rtl" : "ltr";
}
appliquer();

export function choisirLangue(l) {
  langue = l;
  try { localStorage.setItem(CLE, l); } catch { /* stockage indisponible */ }
  appliquer();
  abonnes.forEach((f) => f());
}
export const useLangue = () => useSyncExternalStore((f) => (abonnes.add(f), () => abonnes.delete(f)), () => langue);
export const langueActuelle = () => langue;

export function t(fr, vars = {}) {
  let s = langue === "fr" ? fr : DICO[langue]?.[fr] ?? fr;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, v);
  return s;
}
// Texte écrit en trois langues dans les données : { fr, en, ar }.
export const tr = (o) => (o && typeof o === "object" ? o[langue] ?? o.fr : o);

// Fiche et salle dans la langue choisie.
export function fiche(o) {
  const x = trad[langue]?.objets?.[o.id];
  return { nom: x?.nom ?? o.nom, texte: x?.texte ?? o.texte, legende: x?.legende ?? o.image?.legende, ancetre: x?.ancetre ?? o.ancetre?.legende };
}
export const nomSalle = (id) => trad[langue]?.salles?.[id] ?? salles.find((s) => s.id === id)?.nom;
