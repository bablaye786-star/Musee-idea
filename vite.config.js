import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { readdirSync } from "node:fs";
import { createHash } from "node:crypto";

// Écrit sw.js au build : tous les fichiers sont gardés pour l'usage hors ligne.
function horsLigne() {
  return {
    name: "hors-ligne",
    generateBundle(_, bundle) {
      const fichiers = ["/", ...Object.keys(bundle).filter((f) => !f.endsWith(".woff")).map((f) => `/${f}`),
        ...readdirSync("public/images").map((f) => `/images/${f}`)];
      const version = createHash("sha1").update(JSON.stringify(fichiers) + Object.values(bundle).map((b) => b.code ?? "").join("")).digest("hex").slice(0, 8);
      this.emitFile({ type: "asset", fileName: "sw.js", source: `
const CACHE = "musee-${version}";
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(${JSON.stringify(fichiers)})).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== CACHE).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request, { ignoreVary: true }).then((r) => r || fetch(e.request)));
});` });
    },
  };
}

export default defineConfig({ plugins: [react(), tailwindcss(), horsLigne()] });
