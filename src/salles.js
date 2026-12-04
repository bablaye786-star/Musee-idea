// Objets d'une salle. La salle « Souvenirs de 2046 » rassemble tous les objets imaginés, dans l'ordre des dates.
import { objets } from "./data/musee.json";

export const SALLE_FUTUR = "futur";
export const objetsDe = (id) => (id === SALLE_FUTUR
  ? objets.filter((o) => o.futur).sort((a, b) => a.annee - b.annee)
  : objets.filter((o) => o.salle === id));
