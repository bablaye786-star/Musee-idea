// Billetterie : comme dans un vrai musée, on coupe son ticket avant d'entrer.
// Entrée libre, aucune donnée demandée. Un ticket par session ; il fonctionne hors ligne.
import { useEffect, useRef, useState } from "react";
import { t, useLangue, choisirLangue, LANGUES } from "../i18n.js";
import { gagner } from "../visite.js";
import lieux from "../data/lieux.json";
import { Articles } from "./Reglement.jsx";

const CLE = "musee2046-ticket";
const COMPTEUR = "musee2046-tickets";

export const dejaEntre = () => { try { return sessionStorage.getItem(CLE) === "coupe"; } catch { return false; } };

// Numéro du ticket : nombre de visites sur cet appareil (rien n'est envoyé).
function numero() {
  try { return Number(localStorage.getItem(COMPTEUR) ?? 0) + 1; } catch { return 1; }
}

// Code-barres décoratif, tiré du numéro.
function CodeBarres({ n }) {
  let x = 0, graine = n * 7919 + 17;
  const barres = [];
  while (x < 118) {
    graine = (graine * 16807) % 2147483647;
    const l = 1 + (graine % 3);
    barres.push(<rect key={x} x={x} y="0" width={l} height="26" />);
    x += l + 1 + (graine % 2);
  }
  return <svg viewBox="0 0 120 26" className="billet-code" aria-hidden="true" focusable="false"><g fill="currentColor">{barres}</g></svg>;
}

function Ciseaux() {
  return (
    <svg viewBox="0 0 24 24" className="billet-ciseaux" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M8.6 7.5 20 17M8.6 16.5 20 7M13 12h.01" />
    </svg>
  );
}

export default function Billet({ onEntrer }) {
  const langue = useLangue();
  const [coupe, setCoupe] = useState(false);
  const [n] = useState(numero);
  const bouton = useRef(null);
  useEffect(() => { bouton.current?.focus(); }, []);

  const date = new Intl.DateTimeFormat(langue === "ar" ? "ar" : langue, { day: "numeric", month: "long", year: "numeric" }).format(new Date());
  const lent = typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function couper() {
    if (coupe) return;
    setCoupe(true);
    gagner(1);
    try { sessionStorage.setItem(CLE, "coupe"); localStorage.setItem(COMPTEUR, String(n)); } catch { /* stockage indisponible */ }
    setTimeout(onEntrer, lent ? 0 : 1300);
  }

  return (
    <main className={`billetterie ${coupe ? "billet-coupe" : ""}`} style={{ "--fond": `url(${lieux.atrium.src})` }}>
      <div className="billetterie-langues" role="group" aria-label={t("Langue")}>
        {LANGUES.map((l) => (
          <button key={l.code} type="button" lang={l.code} aria-pressed={langue === l.code} onClick={() => choisirLangue(l.code)} className="billetterie-langue">{l.nom}</button>
        ))}
      </div>

      <p className="billetterie-accueil">{t("Billetterie")}</p>
      <h1 className="billetterie-titre">{t("Bienvenue au Musée 2046")}</h1>

      <div className="billet">
        <div className="billet-corps">
          <p className="billet-musee">{t("Musée 2046")}</p>
          <p className="billet-sous">{t("Les réussites de l'Humanité · 2006 → 2046")}</p>
          <p className="billet-type">{t("Ticket d'entrée")}</p>
          <dl className="billet-infos">
            <div><dt>{t("Date")}</dt><dd>{date}</dd></div>
            <div><dt>{t("Visiteur")}</dt><dd>1</dd></div>
            <div><dt>{t("Tarif")}</dt><dd>{t("Entrée libre")}</dd></div>
          </dl>
          <p className="billet-note">{t("Comprend un jeton pour la roulette.")}</p>
          <div className="billet-bas"><CodeBarres n={n} /><span className="billet-num">N° {String(n).padStart(6, "0")}</span></div>
          <span className="billet-tampon" aria-hidden="true">{t("Bonne visite")}</span>
        </div>
        <div className="billet-perfo" aria-hidden="true"><Ciseaux /></div>
        <button type="button" className="billet-talon" onClick={couper} tabIndex={-1} aria-hidden="true">
          <span className="billet-talon-titre">{t("Contrôle")}</span>
          <span className="billet-talon-num">N° {String(n).padStart(6, "0")}</span>
          <span className="billet-talon-an">2046</span>
        </button>
      </div>

      <button ref={bouton} type="button" onClick={couper} disabled={coupe} className="bouton billetterie-bouton">
        {coupe ? t("Ticket coupé. Bonne visite !") : t("Couper le ticket et entrer")}
      </button>
      <p className="billetterie-aide">{t("Gratuit, sans inscription. Le ticket reste valable jusqu'à la fermeture de l'onglet.")} {t("En coupant ce ticket, vous acceptez le règlement intérieur.")}</p>
      <details className="billetterie-reglement">
        <summary>{t("Lire le règlement intérieur")}</summary>
        <Articles className="mt-3" />
      </details>
      <p className="sr-only" aria-live="polite">{coupe ? t("Ticket coupé. Bonne visite !") : ""}</p>
    </main>
  );
}
