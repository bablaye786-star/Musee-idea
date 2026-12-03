// Recherche BM25 : classe les fiches selon les mots de la question. Tout est calculé sur l'appareil.
import { salles, objets } from "../../data/musee.json";
import { racines } from "../../texte.js";

const docs = objets.map((o) => {
  const salle = salles.find((s) => s.id === o.salle).nom;
  const mots = racines(`${o.nom} ${o.nom} ${o.texte} ${salle} ${o.annee} ${o.futur ? "futur invention imaginee" : "reel"}`);
  return { o, mots };
});
const moyenne = docs.reduce((n, d) => n + d.mots.length, 0) / docs.length;

export function chercher(question) {
  const q = [...new Set(racines(question))];
  if (!q.length) return [];
  return docs
    .map(({ o, mots }) => {
      let score = 0, trouves = 0;
      for (const m of q) {
        const f = mots.filter((x) => x === m).length;
        if (!f) continue;
        trouves++;
        const n = docs.filter((d) => d.mots.includes(m)).length;
        const idf = Math.log(1 + (docs.length - n + 0.5) / (n + 0.5));
        score += (idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * mots.length) / moyenne));
      }
      return { objet: o, score, part: trouves / q.length };
    })
    .filter((r) => r.score > 1 && r.part >= 0.34)
    .sort((a, b) => b.part - a.part || b.score - a.score)
    .slice(0, 3);
}
