// Sons de la roulette, produits par le navigateur (Web Audio) : aucun fichier audio à télécharger.
import { useSyncExternalStore } from "react";

const CLE = "musee2046-son";
let actif = true;
try { actif = localStorage.getItem(CLE) !== "non"; } catch { /* stockage indisponible */ }
const abonnes = new Set();
let ctx = null;

export function useSon() {
  const etat = useSyncExternalStore((f) => (abonnes.add(f), () => abonnes.delete(f)), () => actif);
  const basculer = () => {
    actif = !actif;
    try { localStorage.setItem(CLE, actif ? "oui" : "non"); } catch { /* stockage indisponible */ }
    abonnes.forEach((f) => f());
  };
  return [etat, basculer];
}

function bip(debut, frequence, duree, forme = "square", volume = 0.05) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = forme;
  o.frequency.value = frequence;
  g.gain.setValueAtTime(volume, debut);
  g.gain.exponentialRampToValueAtTime(0.0001, debut + duree);
  o.connect(g).connect(ctx.destination);
  o.start(debut);
  o.stop(debut + duree + 0.02);
}

// type : "jeton" (mise), "bille" (cliquetis qui ralentit pendant `dureeMs`), "gain" (trois notes).
export function son(type, dureeMs = 0) {
  if (!actif) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t0 = ctx.currentTime + 0.01;
    if (type === "jeton") { bip(t0, 1900, 0.05); bip(t0 + 0.06, 1500, 0.06); }
    if (type === "bille") {
      // Les chocs de la bille s'espacent comme la roue ralentit.
      let t = 0, pas = 0.05;
      while (t < dureeMs / 1000) { bip(t0 + t, 2600, 0.015, "square", 0.025); t += pas; pas *= 1.09; }
    }
    if (type === "gain") [523, 659, 784].forEach((f, i) => bip(t0 + i * 0.12, f, 0.18, "triangle", 0.08));
  } catch { /* son indisponible : la roulette marche sans */ }
}
