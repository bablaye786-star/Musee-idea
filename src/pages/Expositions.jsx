// Expositions : salles permanentes, exposition éphémère du jour, collections insolites.
import { useEffect, useState } from "react";
import { salles } from "../data/musee.json";
import { ephemeres, familles, echelle } from "../data/expositions.json";
import { t, tr, fiche, nomSalle } from "../i18n.js";
import { Vitrine, Rangee, Etiquette, trouver } from "../composants.jsx";
import { SALLE_FUTUR } from "../salles.js";

const JOUR = 86400000;
// Nouakchott est à UTC+0 : l'exposition change chaque jour à minuit, heure de Nouakchott.
const expoDuJour = (now) => ephemeres[Math.floor(now / JOUR) % ephemeres.length];
// Nuit de l'Info 2026 : du 3 décembre 16h39 au 4 décembre 08h01, heure de Nouakchott.
const NUIT = [Date.UTC(2026, 11, 3, 16, 39), Date.UTC(2026, 11, 4, 8, 1)];
const deux = (n) => String(n).padStart(2, "0");

function useMaintenant() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(id); }, []);
  return now;
}

function Ephemere() {
  const now = useMaintenant();
  const expo = expoDuJour(now);
  const reste = JOUR - (now % JOUR);
  const part = 1 - reste / JOUR; // part de la journée écoulée : les souvenirs s'effacent
  const [h, m, s] = [Math.floor(reste / 3600000), Math.floor((reste % 3600000) / 60000), Math.floor((reste % 60000) / 1000)];
  const nuit = now >= NUIT[0] && now < NUIT[1];
  return (
    <section className="mt-12" aria-labelledby="ephemere">
      <Etiquette>{t("Exposition éphémère")}</Etiquette>
      <h2 id="ephemere" className="mt-3 font-titre text-3xl">{tr(expo.titre)}</h2>
      <p className="mt-1 max-w-xl">{tr(expo.texte)}</p>
      <p className="mt-3 font-mono text-sm">
        <span aria-hidden="true">{t("Elle disparaît dans")} {deux(h)}:{deux(m)}:{deux(s)}. </span>
        <span>{t("Elle change chaque jour à minuit, heure de Nouakchott. Ses images pâlissent au fil des heures : les souvenirs du futur s'effacent.")}</span>
      </p>
      {nuit && <p className="mt-2 border-s-4 border-terre ps-3 text-sm">{t("Nuit de l'Info, 20e édition : le musée veille avec vous jusqu'à 08h01.")}</p>}
      <Rangee label={tr(expo.titre)}>
        {expo.objets.map((id) => (
          <li key={id}><Vitrine o={trouver(id)} style={{ filter: `grayscale(${(part * 0.85).toFixed(2)}) contrast(${(1 - part * 0.15).toFixed(2)})` }} /></li>
        ))}
      </Rangee>
    </section>
  );
}

export default function Expositions() {
  return (
    <>
      <p className="planche">{t("Permanentes · Éphémères · Insolites")}</p>
      <h1 className="titre mt-2">{t("Les expositions")}</h1>

      <section className="mt-8" aria-labelledby="permanentes">
        <h2 id="permanentes" className="font-titre text-3xl">{t("Expositions permanentes")}</h2>
        <ul className="mt-4 grid grid-cols-2 gap-2">
          {salles.map((s, i) => (
            <li key={s.id} className={`overflow-hidden rounded-2xl border border-encre/20 ${s.id === SALLE_FUTUR ? "salle-futur col-span-2" : "bg-socle"}`}>
              <a href={`#/salle/${s.id}`} className="salle flex h-full min-h-32 flex-col justify-between gap-3 p-4">
                <span className="font-mono text-sm">{t("Salle {n}", { n: i + 1 })}</span>
                <span className="font-titre text-2xl leading-tight">{nomSalle(s.id)}</span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <Ephemere />

      <section className="mt-14" aria-labelledby="insolites">
        <Etiquette>{t("Collection insolite")}</Etiquette>
        <h2 id="insolites" className="mt-3 font-titre text-3xl">{t("Qui l'a rendu possible ?")}</h2>
        <p className="mt-1 max-w-xl">{t("Les objets du musée rangés selon ceux qui les ont fait naître : savants, inventeurs, collectifs, équipes… ou hasard.")}</p>
        <ul className="mt-6 grid gap-6 sm:grid-cols-2">
          {familles.map((f) => (
            <li key={f.id} className="revele border-t-2 border-encre pt-3">
              <h3 className="font-titre text-2xl">{tr(f.titre)}</h3>
              <p className="text-sm">{tr(f.texte)}</p>
              {f.objets.length > 0 && (
                <ul className="mt-3 flex flex-wrap gap-2">
                  {f.objets.map((id) => (
                    <li key={id}><a href={`#/objet/${id}`} className="bouton-trait inline-flex items-center text-sm">N° {id} · {fiche(trouver(id)).nom}</a></li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="echelle">
        <Etiquette>{t("Collection insolite")}</Etiquette>
        <h2 id="echelle" className="mt-3 font-titre text-3xl">{tr(echelle.titre)}</h2>
        <p className="mt-1 max-w-xl">{tr(echelle.texte)}</p>
        <ol className="mt-6">
          {echelle.objets.map(({ id, taille }, i) => (
            <li key={id} className="revele border-b border-encre/20 py-3">
              <a href={`#/objet/${id}`} className="ligne grid gap-1 sm:grid-cols-[14rem_1fr] sm:items-center sm:gap-4">
                <span className="font-mono text-sm">{tr(taille)}</span>
                <span>
                  {fiche(trouver(id)).nom}
                  <span aria-hidden="true" className="echelle mt-1 block"><span style={{ width: `${((i + 1) / echelle.objets.length) * 100}%` }} /></span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
