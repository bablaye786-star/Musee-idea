// Plugin Vite : écrit sw.js au build. Tous les fichiers du site sont gardés pour l'usage hors ligne.
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { createHash } from "node:crypto";

// Liste les fichiers de public/, sous-dossiers compris, en chemins d'URL.
export function fichiersPublics(dossier = "public", base = "") {
  return readdirSync(dossier).flatMap((f) => {
    const chemin = join(dossier, f);
    return statSync(chemin).isDirectory() ? fichiersPublics(chemin, `${base}/${f}`) : [`${base}/${f}`];
  });
}

// Code du service worker : tout est mis en cache à l'installation, puis servi depuis le cache.
export function codeSW(fichiers, version) {
  return `
const CACHE = "musee-${version}";
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(${JSON.stringify(fichiers)})).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreVary: true, ignoreSearch: e.request.mode === "navigate" })
    .then((r) => r || fetch(e.request))
    .catch(() => (e.request.mode === "navigate" ? caches.match("/") : Response.error())));
});`;
}

export default function horsLigne() {
  return {
    name: "hors-ligne",
    generateBundle(_, bundle) {
      const fichiers = ["/", ...Object.keys(bundle).filter((f) => !f.endsWith(".woff")).map((f) => `/${f}`), ...fichiersPublics()];
      const version = createHash("sha1").update(JSON.stringify(fichiers) + Object.values(bundle).map((b) => b.code ?? "").join("")).digest("hex").slice(0, 8);
      this.emitFile({ type: "asset", fileName: "sw.js", source: codeSW(fichiers, version) });
    },
  };
}
