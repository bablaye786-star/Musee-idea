// Assistante d'accueil « Nour » : salue le visiteur, le reconnaît s'il revient, propose où aller
// et répond avec le même moteur que le guide (règles + recherche BM25, sur l'appareil). Pas d'IA générative.
import { useEffect, useId, useRef, useState } from "react";
import { salles, objets } from "../../data/musee.json";
import { objetsDe } from "../../salles.js";
import { useVisite } from "../../visite.js";
import { t, fiche, nomSalle } from "../../i18n.js";
import { repondre } from "./moteur.js";

const CLE = "musee2046-accueil";
const deja = () => { try { return sessionStorage.getItem(CLE) === "vu"; } catch { return false; } };
const marquer = () => { try { sessionStorage.setItem(CLE, "vu"); } catch { /* stockage indisponible */ } };

function salutation() {
  const h = new Date().getHours();
  return h >= 5 && h < 18 ? t("Bonjour") : t("Bonsoir");
}

// Nour apparaît en hologramme : une silhouette de points lumineux, dessinée par l'équipe (aucune photo, aucune image générée).
function Hologramme({ className = "" }) {
  const id = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 60 80" className={`holo-figure ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <pattern id={`p${id}`} width="2.6" height="2.6" patternUnits="userSpaceOnUse"><circle cx="1.3" cy="1.3" r=".8" fill="#b4f7ff" /></pattern>
        <linearGradient id={`f${id}`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#5ee7ff" stopOpacity=".45" /><stop offset="1" stopColor="#5ee7ff" stopOpacity="0" /></linearGradient>
        <radialGradient id={`s${id}`}><stop offset="0" stopColor="#c8fbff" /><stop offset=".5" stopColor="#5ee7ff" stopOpacity=".7" /><stop offset="1" stopColor="#5ee7ff" stopOpacity="0" /></radialGradient>
      </defs>
      <polygon points="17,76 43,76 58,0 2,0" fill={`url(#f${id})`} />
      <g className="holo-corps" stroke="#7eeeff" strokeWidth=".7" strokeOpacity=".85" fill={`url(#p${id})`}>
        <circle cx="30" cy="19" r="9.5" />
        <path d="M30 32 C19 32 12 38 10 49 L8 72 H52 L50 49 C48 38 41 32 30 32 Z" />
      </g>
      <ellipse cx="30" cy="75" rx="21" ry="3.6" fill={`url(#s${id})`} />
    </svg>
  );
}

// Réponse courte : la première fiche trouvée, ou « je ne sais pas » ; le détail reste dans la page Guide.
function Courte({ r }) {
  if (r.type === "fiches") {
    const o = r.resultats[0].objet;
    return <p>{r.incertain && <>{t("Réponse incertaine.")} </>}<strong>{fiche(o).nom}</strong> ({o.annee}) : {fiche(o).texte} <a className="lien" href={`#/objet/${o.id}`}>{t("Source : fiche n° {id}", { id: o.id })}</a></p>;
  }
  if (r.type === "annee" || r.type === "salle" || r.type === "visite") {
    const l = r.objets ?? [];
    return <p>{l.slice(0, 3).map((o) => fiche(o).nom).join(" · ") || t("La visite guidée passe par les cinq salles en neuf étapes. Vous pouvez aussi choisir une salle.")} <a className="lien" href="#/guide">{t("Voir la réponse complète")}</a></p>;
  }
  if (r.type === "inconnu") return <p>{t("Je ne sais pas. Aucune fiche du musée ne répond à cette question, et je n'invente pas de réponse.")}</p>;
  return <p>{t("Posez une question sur les objets, les salles ou les années du musée.")}</p>;
}

export default function Accueil() {
  const { vus } = useVisite();
  const [ouvert, setOuvert] = useState(false);
  const [q, setQ] = useState("");
  const [r, setR] = useState(null);
  const champ = useRef(null);

  // À la première arrivée de la session sur l'accueil, Nour se présente. Ailleurs, elle reste un bouton.
  useEffect(() => {
    if (deja()) return;
    const x = setTimeout(() => { if (["", "#", "#/"].includes(location.hash)) { setOuvert(true); marquer(); } }, 1400);
    return () => clearTimeout(x);
  }, []);
  // Changer de page ferme le panneau : il ne cache jamais la page suivante.
  useEffect(() => {
    const fermer = () => setOuvert(false);
    window.addEventListener("hashchange", fermer);
    return () => window.removeEventListener("hashchange", fermer);
  }, []);

  const total = objets.length;
  // Salle la moins visitée : la suggestion personnalisée.
  const reste = salles.map((s) => ({ s, n: objetsDe(s.id).filter((o) => !vus.includes(o.id)).length })).sort((a, b) => b.n - a.n)[0];

  const message = vus.length === 0
    ? t("{salut} ! Je suis Nour, la guide du Musée 2046. Vous revenez de 2046 : je vous aide à retrouver vos souvenirs. Par où commencer ?", { salut: salutation() })
    : t("{salut}, bon retour ! Vous avez vu {n} fiches sur {total}. Il vous reste surtout la salle « {salle} ».", { salut: salutation(), n: vus.length, total, salle: nomSalle(reste.s.id) });

  return (
    <div className="nour">
      {ouvert && (
        <section className="nour-panneau" role="dialog" aria-label={t("Nour, la guide d'accueil")} onKeyDown={(e) => { if (e.key === "Escape") setOuvert(false); }}>
          <div className="flex items-start gap-3">
            <span className="nour-scene"><Hologramme /></span>
            <p className="flex-1">{message}</p>
            <button type="button" onClick={() => setOuvert(false)} className="nour-fermer" aria-label={t("Fermer")}>×</button>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2">
            <li><a href="#/visite/1" className="bouton-trait inline-flex items-center text-sm" onClick={() => setOuvert(false)}>{t("Visite guidée")}</a></li>
            {vus.length > 0 && <li><a href={`#/salle/${reste.s.id}`} className="bouton-trait inline-flex items-center text-sm" onClick={() => setOuvert(false)}>{nomSalle(reste.s.id)}</a></li>}
            <li><a href="#/" onClick={() => { setOuvert(false); setTimeout(() => document.getElementById("titre-cartes")?.scrollIntoView({ behavior: "smooth" }), 50); }} className="bouton-trait inline-flex items-center text-sm">{t("Jouer aux cartes")}</a></li>
          </ul>
          <form className="mt-3 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (q.trim()) setR(repondre(q)); }}>
            <label htmlFor="q-nour" className="sr-only">{t("Votre question")}</label>
            <input id="q-nour" ref={champ} value={q} onChange={(e) => setQ(e.target.value)} dir="auto" autoComplete="off" placeholder={t("Une question ?")}
              className="min-h-11 min-w-0 flex-1 rounded-full border border-encre/40 bg-[var(--surface)] px-4" />
            <button className="bouton !min-h-11 !py-2">{t("Demander")}</button>
          </form>
          <div aria-live="polite" className="mt-2 text-sm">{r && <Courte r={r} />}</div>
          <p className="mt-2 text-xs opacity-70">{t("Je réponds avec les fiches du musée, sur votre appareil. Je ne suis pas une IA générative.")}</p>
        </section>
      )}
      <button type="button" className="nour-bouton" onClick={() => { setOuvert(!ouvert); setTimeout(() => champ.current?.focus(), 50); }} aria-expanded={ouvert} aria-label={t("Nour, la guide d'accueil")}>
        <span className="nour-avatar"><Hologramme /></span><span className="hidden sm:inline">{t("Nour")}</span>
      </button>
    </div>
  );
}
