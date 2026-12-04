import { useSyncExternalStore } from "react";
const CLE = "musee2046";
const vide = { vus: [], aimes: [], jetons: 0 };
let etat = vide;
try { etat = { ...vide, ...JSON.parse(localStorage.getItem(CLE)) }; } catch { /* stockage indisponible */ }
const abonnes = new Set();
function changer(suite) {
  etat = { ...etat, ...suite };
  try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* stockage indisponible */ }
  abonnes.forEach((f) => f());
}
export const useVisite = () =>
  useSyncExternalStore((f) => (abonnes.add(f), () => abonnes.delete(f)), () => etat);
export function voir(id) {
  if (!etat.vus.includes(id)) changer({ vus: [...etat.vus, id], jetons: etat.jetons + 1 });
}
export function aimer(id) {
  const aimes = etat.aimes.includes(id) ? etat.aimes.filter((x) => x !== id) : [...etat.aimes, id];
  changer({ aimes });
}
export function miser() {
  if (etat.jetons < 1) return false;
  changer({ jetons: etat.jetons - 1 });
  return true;
}
// Jetons offerts une seule fois (code secret). Renvoie false si déjà utilisé.
export function cadeau(n) {
  if (etat.cadeau) return false;
  changer({ jetons: etat.jetons + n, cadeau: true });
  return true;
}
// Jetons gagnés (jeu de cartes : bonne réponse).
export function gagner(n) {
  changer({ jetons: etat.jetons + n });
}
