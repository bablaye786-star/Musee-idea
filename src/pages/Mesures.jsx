// Mesures de frugalité, prises en direct sur l'appareil du visiteur (rien n'est envoyé).
import { useEffect, useState } from "react";
import musee from "../data/musee.json";
import traductions from "../data/traductions.json";
import { repondre } from "../features/assistant/moteur.js";
import { t, langueActuelle } from "../i18n.js";
import { useEnLigne } from "../reglages.js";

const QUESTIONS = ["Comment avoir de l'eau avec le brouillard ?", "Un vaccin contre le paludisme", "avant 2010", "où est la salle santé ?", "recette du couscous",
  "solar energy in Morocco", "malaria vaccine", "لقاح الملاريا", "الطاقة الشمسية"];

const ko = (n) => `${(n / 1024).toLocaleString(langueActuelle(), { maximumFractionDigits: 1 })} ${t("Ko")}`;
const mo = (n) => `${(n / 1048576).toLocaleString(langueActuelle(), { maximumFractionDigits: 1 })} ${t("Mo")}`;

async function mesurer() {
  const m = {};
  // Cache hors ligne : nombre de fichiers et poids total.
  m.cacheFichiers = 0; m.cacheOctets = 0;
  if ("caches" in window) {
    for (const nom of await caches.keys()) {
      const c = await caches.open(nom);
      for (const req of await c.keys()) {
        const r = await c.match(req);
        if (r) { m.cacheOctets += (await r.blob()).size; m.cacheFichiers++; }
      }
    }
  }
  // Requêtes de cette visite : servies par le cache (0 octet transféré) ou par le réseau.
  const entrees = [...performance.getEntriesByType("navigation"), ...performance.getEntriesByType("resource")]
    .filter((e) => e.name.startsWith(location.origin));
  m.requetes = entrees.length;
  m.reseau = entrees.filter((e) => e.transferSize > 0).length;
  m.reseauOctets = entrees.reduce((n, e) => n + (e.transferSize || 0), 0);
  // Guide : temps moyen d'une réponse, calculé sur l'appareil.
  for (let i = 0; i < 50; i++) repondre(QUESTIONS[i % QUESTIONS.length]);
  const N = 900, debut = performance.now();
  for (let i = 0; i < N; i++) repondre(QUESTIONS[i % QUESTIONS.length]);
  m.guideMs = (performance.now() - debut) / N;
  m.questions = N;
  // Données cherchées par le guide.
  m.donnees = new Blob([JSON.stringify(musee), JSON.stringify(traductions)]).size;
  // Mémoire JavaScript (Chrome et Edge seulement).
  m.memoire = performance.memory?.usedJSHeapSize ?? null;
  // Environnement de test.
  m.coeurs = navigator.hardwareConcurrency ?? null;
  m.ram = navigator.deviceMemory ?? null;
  m.connexion = navigator.connection?.effectiveType ?? null;
  m.ecran = `${screen.width} × ${screen.height}`;
  m.sw = Boolean(navigator.serviceWorker?.controller);
  return m;
}

function Ligne({ nom, valeur, note }) {
  return (
    <div className="grid gap-1 border-b border-encre/20 py-3 sm:grid-cols-[1fr_auto] sm:gap-4">
      <dt>{nom}{note && <span className="block text-sm text-nuit">{note}</span>}</dt>
      <dd className="font-mono text-lg sm:text-end">{valeur}</dd>
    </div>
  );
}

export default function Mesures() {
  const [m, setM] = useState(null);
  const enLigne = useEnLigne();
  const lancer = () => { setM(null); mesurer().then(setM); };
  useEffect(() => { lancer(); }, []);
  const nd = t("non disponible ici");
  return (
    <>
      <p className="planche">{t("Frugal AI Challenge · Mesures en direct")}</p>
      <h1 className="titre mt-2">{t("Mesures de frugalité")}</h1>
      <p className="mt-3 max-w-xl">{t("Ces chiffres sont mesurés maintenant, sur cet appareil. Rien n'est envoyé. Rechargez la page hors connexion pour comparer.")}</p>
      <p className="mt-2 font-mono text-sm">{enLigne ? t("Appareil en ligne") : t("Appareil hors ligne")} · {m?.sw ? t("service worker actif") : t("service worker pas encore actif (rechargez une fois)")}</p>
      <button type="button" onClick={lancer} className="bouton mt-5">{t("Mesurer à nouveau")}</button>

      <div aria-live="polite" aria-busy={!m}>
        {!m ? <p className="mt-6">{t("Mesure en cours…")}</p> : (
          <>
            <h2 className="mt-8 font-titre text-2xl">{t("Réseau : avant et après la mise en cache")}</h2>
            <dl className="mt-2">
              <Ligne nom={t("À télécharger à la première visite (cache complet)")} valeur={`${ko(m.cacheOctets)} · ${m.cacheFichiers} ${t("fichiers")}`} />
              <Ligne nom={t("Reçu du réseau pendant cette visite")} valeur={`${ko(m.reseauOctets)} · ${m.reseau} / ${m.requetes} ${t("requêtes")}`}
                note={t("Une requête servie par le cache transfère 0 octet.")} />
            </dl>
            <h2 className="mt-8 font-titre text-2xl">{t("Guide")}</h2>
            <dl className="mt-2">
              <Ligne nom={t("Temps moyen d'une réponse")} valeur={`${m.guideMs.toLocaleString(langueActuelle(), { maximumFractionDigits: 3 })} ms`} note={t("Moyenne sur {n} questions en français, anglais et arabe.", { n: m.questions })} />
              <Ligne nom={t("Données cherchées")} valeur={ko(m.donnees)} note={t("Fiches en trois langues. Aucun modèle à télécharger.")} />
              <Ligne nom={t("Mémoire JavaScript de la page")} valeur={m.memoire ? mo(m.memoire) : nd} note={t("Donnée par Chrome et Edge seulement.")} />
            </dl>
            <h2 className="mt-8 font-titre text-2xl">{t("Environnement de test")}</h2>
            <dl className="mt-2">
              <Ligne nom={t("Processeur")} valeur={m.coeurs ? t("{n} cœurs", { n: m.coeurs }) : nd} />
              <Ligne nom={t("Mémoire de l'appareil")} valeur={m.ram ? t("environ {n} Go", { n: m.ram }) : nd} />
              <Ligne nom={t("Connexion estimée")} valeur={m.connexion ?? nd} />
              <Ligne nom={t("Écran")} valeur={m.ecran} />
            </dl>
          </>
        )}
      </div>
    </>
  );
}
