// Découpe un texte français en racines simples, sans dépendance.
const VIDES = new Set("a au aux avec ce ces dans de des du elle en est et il ils la le les leur mais on ou par pas pour que qui sa se ses son sur un une plus quoi quel quelle quels qu date annee avoir faire comment pourquoi quand moi parle dis donne musee objet salle".split(" "));
export const racines = (t) =>
  t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .split(/[^a-z0-9]+/)
    .filter((m) => m.length > 1 && !VIDES.has(m))
    .map((m) => m.replace(/(s|x)$/, "").slice(0, 6));
