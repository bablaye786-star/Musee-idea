// Mesures pour la fiche technique. À lancer après « npm run build » : npm run mesures
// 1. Poids du site (dist/) brut et compressé gzip. 2. Poids du cache hors ligne (fichiers listés dans sw.js).
// 3. Temps de réponse du guide, mesuré dans Node sur cette machine.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const DIST = process.argv[2] ?? "dist";
if (!existsSync(DIST)) { console.error(`Dossier ${DIST} absent : lancer d'abord « npm run build ».`); process.exit(1); }

const ko = (n) => `${(n / 1024).toFixed(1)} Ko`;
const fichiers = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? fichiers(p) : [p]; });

const lignes = fichiers(DIST).map((p) => { const b = readFileSync(p); return { f: p.slice(DIST.length), brut: b.length, gz: gzipSync(b).length }; });
const somme = (l, k) => l.reduce((n, x) => n + x[k], 0);
const groupe = (test) => lignes.filter((l) => test(l.f));

console.log("\n1. Poids du site (dist/)");
for (const [nom, test] of [["JavaScript", (f) => f.endsWith(".js") && !f.endsWith("sw.js")], ["CSS", (f) => f.endsWith(".css")], ["Polices", (f) => /\.woff2?$/.test(f)], ["Images", (f) => f.startsWith("/images/") || f.startsWith("/icone")], ["Autres", (f) => /\.(html|webmanifest)$/.test(f) || f.endsWith("sw.js")]]) {
  const l = groupe(test);
  console.log(`   ${nom.padEnd(11)} ${String(l.length).padStart(3)} fichiers  ${ko(somme(l, "brut")).padStart(10)}  gzip ${ko(somme(l, "gz")).padStart(10)}`);
}
console.log(`   ${"Total".padEnd(11)} ${String(lignes.length).padStart(3)} fichiers  ${ko(somme(lignes, "brut")).padStart(10)}  gzip ${ko(somme(lignes, "gz")).padStart(10)}`);

const sw = readFileSync(join(DIST, "sw.js"), "utf8");
const liste = JSON.parse(sw.match(/addAll\((\[.*?\])\)/)[1]);
const enCache = liste.map((u) => (u === "/" ? "/index.html" : u)).map((u) => lignes.find((l) => l.f === u)).filter(Boolean);
console.log(`\n2. Cache hors ligne : ${liste.length} adresses, ${ko(somme(enCache, "brut"))} (sans compression).`);
console.log("   Polices .woff exclues : les navigateurs récents utilisent .woff2.");

// Le guide est chargé par Vite pour lire musee.json comme dans le site.
const { createServer } = await import("vite");
const serveur = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
const { repondre } = await serveur.ssrLoadModule("/src/features/assistant/moteur.js");
const questions = ["Comment avoir de l'eau avec le brouillard ?", "Un vaccin contre le paludisme", "Qu'est-ce qui date de 2015 ?", "avant 2010", "bonjour", "où est la salle santé ?", "une visite de la salle terre", "recette du couscous", "les étoiles et l'univers", "énergie du soleil au Maroc"];
for (let i = 0; i < 200; i++) repondre(questions[i % questions.length]);
const N = 5000, t = performance.now();
for (let i = 0; i < N; i++) repondre(questions[i % questions.length]);
const ms = (performance.now() - t) / N;
await serveur.close();
const donnees = readFileSync("src/data/musee.json").length;

console.log("\n3. Guide (Node, cette machine)");
console.log(`   Temps moyen par question : ${ms.toFixed(3)} ms sur ${N} questions`);
console.log(`   Données cherchées (musee.json) : ${ko(donnees)}`);
console.log("   Aucun modèle téléchargé, aucune requête réseau.\n");
