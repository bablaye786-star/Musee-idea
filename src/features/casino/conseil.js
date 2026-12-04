// Recommandation par contenu : plus une fiche ressemble aux fiches aimées, plus elle a de chances de sortir.
// Calcul classique (mots communs + même salle), sur l'appareil, sans modèle génératif.
import { objets } from "../../data/musee.json";
import { racines } from "../../texte.js";

const vecteurs = Object.fromEntries(objets.map((o) => [o.id, new Set(racines(`${o.nom} ${o.texte}`))]));
// Mot lisible pour chaque racine, pour expliquer les choix.
const lisible = {};
for (const o of objets) for (const m of `${o.nom} ${o.texte}`.split(/[^\p{L}\d]+/u)) { const r = racines(m)[0]; if (r && !lisible[r]) lisible[r] = m.toLowerCase(); }

const communs = (a, b) => [...vecteurs[a.id]].filter((m) => vecteurs[b.id].has(m));
// Mots trop généraux pour expliquer un choix.
const FAIBLES = new Set(racines("contre premiers autorisés grands plus tout entre sans après faire leurs depuis chaque"));
const parlants = (a, b) => communs(a, b).filter((m) => !FAIBLES.has(m)).map((m) => lisible[m] ?? m).slice(0, 3);

export function ressemblance(a, b) {
  const mots = communs(a, b).length / Math.sqrt(vecteurs[a.id].size * vecteurs[b.id].size);
  return mots + (a.salle === b.salle ? 0.5 : 0);
}

export function chances({ vus, aimes }) {
  let choix = objets.filter((o) => !vus.includes(o.id));
  if (!choix.length) choix = objets;
  const preferes = objets.filter((o) => aimes.includes(o.id));
  const poids = choix.map((o) => 1 + 4 * preferes.reduce((n, p) => n + ressemblance(o, p), 0) / (preferes.length || 1));
  const total = poids.reduce((a, b) => a + b, 0);
  return choix.map((objet, i) => ({ objet, p: poids[i] / total })).sort((a, b) => b.p - a.p);
}

export function tirer(liste) {
  let r = Math.random();
  return (liste.find((c) => (r -= c.p) <= 0) ?? liste.at(-1)).objet;
}

// Pourquoi une fiche est proposée : la fiche aimée la plus proche, les mots partagés, la salle.
export function raison(objet, aimes) {
  const preferes = objets.filter((o) => aimes.includes(o.id) && o.id !== objet.id);
  if (!preferes.length) return null;
  const proche = preferes.map((p) => ({ p, s: ressemblance(objet, p) })).sort((a, b) => b.s - a.s)[0];
  if (proche.s <= 0) return null;
  return { fiche: proche.p, mots: parlants(objet, proche.p), memeSalle: proche.p.salle === objet.salle };
}

// Les fiches les plus proches d'une fiche donnée, avec les mots partagés.
export function voisins(objet, n = 3) {
  return objets.filter((o) => o.id !== objet.id)
    .map((o) => ({ objet: o, s: ressemblance(o, objet), mots: parlants(o, objet) }))
    .sort((a, b) => b.s - a.s).slice(0, n);
}
