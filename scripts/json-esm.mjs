// Pour les tests sous Node : charge les fichiers .json comme Vite le fait (export par défaut + un export par clé).
import { readFile } from "node:fs/promises";

export async function load(url, context, next) {
  if (!url.startsWith("file:") || !url.endsWith(".json")) return next(url, context);
  const donnees = JSON.parse(await readFile(new URL(url), "utf8"));
  const cles = Object.keys(donnees).filter((k) => /^[A-Za-z_$][\w$]*$/.test(k) && k !== "default");
  const source = `const d = ${JSON.stringify(donnees)};\nexport default d;\n`
    + cles.map((k) => `export const ${k} = d[${JSON.stringify(k)}];`).join("\n");
  return { format: "module", source, shortCircuit: true };
}
