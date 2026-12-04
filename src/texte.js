// Découpe un texte en racines simples, sans dépendance, en français, anglais ou arabe.
const ACCENTS = /[̀-ͯ]/g;

// Arabe : on retire les voyelles courtes et le tatouil, on unifie alif, ta marbuta, alif maqsura et les chiffres.
export const normArabe = (t) => t
  .replace(/[ً-ْٰـ]/g, "")
  .replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
  .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632));

const liste = (s) => new Set(s.split(" "));
const VIDES = {
  fr: liste("a au aux avec ce ces dans de des du elle en est et il ils la le les leur mais on ou par pas pour que qui sa se ses son sur un une plus quoi quel quelle quels qu date annee avoir faire comment pourquoi quand moi parle dis donne musee objet salle"),
  en: liste("a an the of in on at to for and or is are was were be by with what which who when where how why do does did me tell show about from that this it its can there any some museum object room item i you"),
  ar: new Set([...liste("في من على الى إلى عن ما ماذا هل هو هي هذا هذه ذلك تلك التي الذي كيف متى لماذا اين أين مع او أو ثم كل لي اريد أريد عندي المتحف متحف")].map(normArabe)),
};

const PREFIXES = ["وال", "بال", "كال", "فال", "لل", "ال"];
const SUFFIXES = ["ات", "ون", "ين", "ها", "ه", "ي"];

function racineArabe(m) {
  let r = m;
  for (const p of PREFIXES) if (r.startsWith(p) && r.length - p.length >= 3) { r = r.slice(p.length); break; }
  for (const s of SUFFIXES) if (r.endsWith(s) && r.length - s.length >= 3) { r = r.slice(0, -s.length); break; }
  return r.slice(0, 6);
}

export function racines(t, langue = "fr") {
  if (langue === "ar") {
    return normArabe(t).split(/[^ء-يa-zA-Z0-9]+/)
      .filter((m) => m.length > 1 && !VIDES.ar.has(m)).map(racineArabe);
  }
  const mots = t.toLowerCase().normalize("NFD").replace(ACCENTS, "").split(/[^a-z0-9]+/)
    .filter((m) => m.length > 1 && !VIDES[langue].has(m));
  return mots.map((m) => m.replace(langue === "en" ? /(es|s)$/ : /(s|x)$/, "").slice(0, 6));
}

// Mots bruts, pour reconnaître les intentions (année, salle, visite, aide).
export const jetons = (t) => normArabe(t.toLowerCase().normalize("NFD").replace(ACCENTS, ""))
  .split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  .map((m) => (/^[ء-ي]/.test(m) ? m.replace(/^(وال|بال|لل|ال)(?=..)/, "") : m));
