// Réglages partagés : état du réseau et taille du texte. Rien ne quitte l'appareil.
import { useEffect, useState } from "react";

export function useEnLigne() {
  const [enLigne, setEnLigne] = useState(navigator.onLine);
  useEffect(() => {
    const maj = () => setEnLigne(navigator.onLine);
    addEventListener("online", maj);
    addEventListener("offline", maj);
    return () => { removeEventListener("online", maj); removeEventListener("offline", maj); };
  }, []);
  return enLigne;
}

export const TAILLES = [100, 112, 125, 140];
const CLE = "musee2046-taille";

function lire() {
  try { return Math.max(0, TAILLES.indexOf(Number(localStorage.getItem(CLE)))); } catch { return 0; }
}

export function useTaille() {
  const [n, setN] = useState(lire);
  useEffect(() => {
    document.documentElement.style.fontSize = `${TAILLES[n]}%`;
    try { localStorage.setItem(CLE, String(TAILLES[n])); } catch { /* stockage indisponible */ }
  }, [n]);
  return [n, setN];
}

// Thème : sombre (musée de nuit) par défaut, clair au choix. Les scènes (accueil, salles, plan, roulette) restent sombres.
const CLE_THEME = "musee2046-theme";
function themeInitial() {
  try { const v = localStorage.getItem(CLE_THEME); if (v === "clair" || v === "sombre") return v; } catch { /* stockage indisponible */ }
  return "sombre";
}
export function useTheme() {
  const [theme, setTheme] = useState(themeInitial);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "clair" ? "#f4efe6" : "#14110e");
    try { localStorage.setItem(CLE_THEME, theme); } catch { /* stockage indisponible */ }
  }, [theme]);
  return [theme, () => setTheme(theme === "clair" ? "sombre" : "clair")];
}
