// Tests automatiques : données du musée, traductions, guide (FR/EN/AR), recommandation.
// Lancer : npm test (Node 22, sans navigateur ni réseau).
import { register } from "node:module";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

register("./json-esm.mjs", import.meta.url);
const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const lire = (f) => readFileSync(join(racine, f), "utf8");
const json = (f) => JSON.parse(lire(f));

const { salles, objets } = json("src/data/musee.json");
const trad = json("src/data/traductions.json");
const dico = json("src/data/dico.json");
const lieux = json("src/data/lieux.json");
const scriptImages = lire("scripts/images.ps1");

const { repondre } = await import("../src/features/assistant/moteur.js");
const { chances, tirer, raison, voisins } = await import("../src/features/casino/conseil.js");
const { objetsDe, SALLE_FUTUR } = await import("../src/salles.js");

const reels = objets.filter((o) => !o.futur);
const imagines = objets.filter((o) => o.futur);

// Une image existe dans public/ ou sera téléchargée par scripts/images.ps1.
const imageDisponible = (src) => {
  const nom = src.replace(/^\/images\//, "");
  return existsSync(join(racine, "public", src)) || scriptImages.includes(`n = "${nom.replace(/\.\w+$/, "")}"`);
};

test("données : identifiants uniques et salles connues", () => {
  const ids = objets.map((o) => o.id);
  assert.equal(new Set(ids).size, ids.length, "identifiant en double");
  const idsSalles = new Set(salles.map((s) => s.id));
  for (const o of objets) assert.ok(idsSalles.has(o.salle), `salle inconnue pour ${o.id}`);
});

test("données : réel jusqu'en 2026, imaginé après 2026", () => {
  for (const o of reels) assert.ok(o.annee >= 2006 && o.annee <= 2026, `${o.id} : ${o.annee}`);
  for (const o of imagines) assert.ok(o.annee > 2026 && o.annee <= 2046, `${o.id} : ${o.annee}`);
});

test("données : chaque repère réel a une source à vérifier", () => {
  for (const o of reels) {
    assert.ok(o.verifier?.titre, `${o.id} sans titre de source`);
    assert.match(o.verifier.url, /^https:\/\//, `${o.id} : lien non sécurisé`);
  }
  for (const o of imagines) assert.equal(o.verifier, undefined, `${o.id} est imaginé : pas de source réelle`);
});

test("images : présentes ou téléchargées, photos sous licence libre avec leur page", (t) => {
  const images = [...objets.flatMap((o) => [o.image, o.ancetre?.image]), lieux.atrium, ...Object.values(lieux.salles)].filter(Boolean);
  const sansAuteur = [];
  for (const im of images) {
    assert.ok(imageDisponible(im.src), `image introuvable : ${im.src}`);
    if (/\.(jpe?g|png)$/i.test(im.src)) {
      assert.ok(im.licence && im.page, `licence ou page manquante : ${im.src}`);
      assert.match(im.page, /^https:\/\/commons\.wikimedia\.org\//, `source non libre : ${im.src}`);
      if (!im.auteur && !/domaine public|cc0/i.test(im.licence)) sansAuteur.push(im.src);
    }
  }
  // Signalé sans bloquer : l'auteur figure sur la page Commons liée, à recopier dans musee.json.
  if (sansAuteur.length) t.diagnostic(`auteur à recopier depuis Commons : ${sansAuteur.join(", ")}`);
});

test("traductions : chaque fiche et chaque salle en anglais et en arabe", () => {
  for (const l of ["en", "ar"]) {
    for (const s of salles) assert.ok(trad[l].salles[s.id], `${l} : salle ${s.id}`);
    for (const o of objets) assert.ok(trad[l].objets[o.id]?.nom && trad[l].objets[o.id]?.texte, `${l} : fiche ${o.id}`);
  }
});

test("traductions : chaque texte de l'interface existe en anglais et en arabe", () => {
  const fichiers = [];
  const parcourir = (d) => readdirSync(d).forEach((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) parcourir(p);
    else if (/\.jsx?$/.test(f)) fichiers.push(p);
  });
  parcourir(join(racine, "src"));
  const textes = new Set();
  for (const f of fichiers) {
    for (const m of readFileSync(f, "utf8").matchAll(/\bt\(\s*"((?:[^"\\]|\\.)*)"/g)) textes.add(JSON.parse(`"${m[1]}"`));
  }
  assert.ok(textes.size > 100, `trop peu de textes trouvés (${textes.size})`);
  const manquants = [...textes].filter((x) => !dico.en?.[x] || !dico.ar?.[x]);
  assert.deepEqual(manquants, [], "textes sans traduction");
});

test("salles : la salle 2046 rassemble tous les objets imaginés, par date", () => {
  const futur = objetsDe(SALLE_FUTUR);
  assert.equal(futur.length, imagines.length);
  assert.deepEqual(futur.map((o) => o.annee), [...futur.map((o) => o.annee)].sort((a, b) => a - b));
  for (const s of salles.filter((x) => x.id !== SALLE_FUTUR)) assert.ok(objetsDe(s.id).length > 0, `salle ${s.id} vide`);
});

const premier = (q) => repondre(q).resultats?.[0]?.objet.id;

test("guide : trouve la bonne fiche dans les trois langues", () => {
  const cas = [
    ["Un vaccin contre le paludisme", "fr", "07"],
    ["malaria vaccine for children", "en", "07"],
    ["لقاح الملاريا للأطفال", "ar", "07"],
    ["solar energy in Morocco", "en", "01"],
    ["الطاقة الشمسية في المغرب", "ar", "01"],
    ["Tour du monde en avion solaire", "fr", "02"],
    ["Comment avoir de l'eau avec le brouillard ?", "fr", "04"],
  ];
  for (const [q, l, id] of cas) {
    const r = repondre(q);
    assert.equal(r.type, "fiches", q);
    assert.equal(r.langue, l, q);
    assert.equal(premier(q), id, q);
  }
});

test("guide : chaque fiche se retrouve par son propre nom", () => {
  for (const l of ["fr", "en", "ar"]) {
    for (const o of objets) {
      const nom = l === "fr" ? o.nom : trad[l].objets[o.id].nom;
      const r = repondre(nom);
      const ids = (r.resultats ?? []).slice(0, 3).map((x) => x.objet.id);
      assert.ok(ids.includes(o.id), `${l} « ${nom} » → ${ids.join(", ") || r.type}`);
    }
  }
});

test("guide : années, salles, visites et questions hors sujet", () => {
  const r2015 = repondre("Qu'est-ce qui date de 2015 ?");
  assert.equal(r2015.type, "annee");
  assert.deepEqual(r2015.objets.map((o) => o.id).sort(), objets.filter((o) => o.annee === 2015).map((o) => o.id).sort());
  assert.ok(repondre("avant 2010").objets.every((o) => o.annee < 2010));
  assert.equal(repondre("où est la salle santé ?").salle?.id, "sante");
  assert.equal(repondre("where is the health room?").salle?.id, "sante");
  const visite = repondre("fais-moi une visite de la salle terre");
  assert.equal(visite.type, "visite");
  assert.equal(visite.salle?.id, "terre");
  assert.equal(repondre("").type, "vide");
  assert.equal(repondre("jackpot").type, "jackpot");
  for (const q of ["recette du couscous", "chocolate cake recipe", "وصفة الكسكس"]) {
    const r = repondre(q);
    assert.ok(r.type === "inconnu" || r.incertain, `${q} : le guide doit dire qu'il ne sait pas`);
  }
});

test("recommandation : probabilités valides et tirage dans le musée", () => {
  for (const etat of [{ vus: [], aimes: [] }, { vus: ["01", "02"], aimes: ["07"] }, { vus: objets.map((o) => o.id), aimes: [] }]) {
    const c = chances(etat);
    const somme = c.reduce((n, x) => n + x.p, 0);
    assert.ok(Math.abs(somme - 1) < 1e-9, `somme = ${somme}`);
    assert.ok(c.every((x) => x.p > 0));
    for (let i = 0; i < 200; i++) { const o = tirer(c); assert.ok(c.some((x) => x.objet === o)); }
  }
  const sansVus = chances({ vus: ["01", "02"], aimes: [] });
  assert.ok(sansVus.every((x) => !["01", "02"].includes(x.objet.id)), "une fiche vue revient");
});

test("recommandation : une fiche aimée rend ses voisines plus probables, avec une raison", () => {
  const avant = chances({ vus: [], aimes: [] });
  const apres = chances({ vus: [], aimes: ["07"] });
  const p = (liste, id) => liste.find((x) => x.objet.id === id).p;
  const proche = voisins(objets.find((o) => o.id === "07"), 1)[0].objet;
  assert.ok(p(apres, proche.id) > p(avant, proche.id), `${proche.id} devrait monter`);
  const r = raison(proche, ["07"]);
  assert.equal(r?.fiche.id, "07");
  assert.equal(raison(proche, []), null);
});
