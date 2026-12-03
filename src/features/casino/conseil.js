// Recommandation par contenu : plus une fiche ressemble aux fiches aimées, plus elle a de chances de sortir.
import { objets } from "../../data/musee.json";
import { racines } from "../../texte.js";

const vecteurs = Object.fromEntries(objets.map((o) => [o.id, new Set(racines(`${o.nom} ${o.texte}`))]));

function ressemblance(a, b) {
  const communs = [...vecteurs[a.id]].filter((m) => vecteurs[b.id].has(m)).length;
  const mots = communs / Math.sqrt(vecteurs[a.id].size * vecteurs[b.id].size);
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
