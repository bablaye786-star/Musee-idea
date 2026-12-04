// À propos : méthode, intelligence artificielle utilisée, sources, crédits des images, données personnelles.
// Les crédits sont générés à partir des données : impossible d'oublier une image.
import { objets } from "../data/musee.json";
import lieux from "../data/lieux.json";
import { t, tr, fiche } from "../i18n.js";

export default function APropos() {
  const photos = [
    ...objets.filter((o) => o.image && !o.image.illustration).map((o) => ({ cle: o.id, quoi: `N° ${o.id} · ${fiche(o).nom}`, ...o.image })),
    ...objets.filter((o) => o.ancetre).map((o) => ({ cle: `${o.id}a`, quoi: `N° ${o.id} · ${t("Aujourd'hui, déjà")}`, ...o.ancetre })),
    { cle: "atrium", quoi: t("Atrium"), ...lieux.atrium, legende: tr(lieux.atrium.legende) },
    ...Object.entries(lieux.salles).map(([id, l]) => ({ cle: `lieu-${id}`, quoi: tr(l.legende), ...l, legende: tr(l.legende) })),
  ];
  const dessins = objets.filter((o) => o.image?.illustration);
  return (
    <>
      <p className="planche">{t("Méthode · Sources · Crédits")}</p>
      <h1 className="titre mt-2">{t("À propos du Musée 2046")}</h1>

      <section className="mt-8 max-w-2xl space-y-3">
        <h2 className="font-titre text-2xl">{t("Réel ou imaginé : notre règle")}</h2>
        <p>{t("Chaque fiche porte une étiquette « réel » ou « imaginé ». Les repères réels (2007 à 2023) ont une source à vérifier sur leur fiche. Les objets imaginés (2029 à 2046) sont des inventions de l'équipe, inspirées de progrès réels ; quand c'est possible, leur fiche montre l'ancêtre réel d'aujourd'hui.")}</p>
        <p>{t("Aucune image du musée n'est générée par une intelligence artificielle : ce sont des photos sous licence libre ou des dessins de l'équipe.")}</p>
        <p>{t("Les objets imaginés sont montrés en hologramme, au-dessus d'un socle : c'est une façon de dire qu'ils n'existent pas encore. L'hologramme est un dessin de l'équipe passé en lumière cyan ; Nour, la guide d'accueil, est dessinée de la même façon.")}</p>
      </section>

      <section className="mt-8 max-w-2xl space-y-3">
        <h2 className="font-titre text-2xl">{t("L'intelligence artificielle utilisée")}</h2>
        <ul className="list-disc space-y-1 ps-6">
          <li>{t("Guide et Nour : règles simples et recherche BM25 dans les fiches, en français, anglais et arabe. Chaque réponse cite sa fiche ; sinon, « je ne sais pas ».")}</li>
          <li>{t("Roulette, cartes et conseils : recommandation par contenu (mots communs, même salle), avec la raison affichée.")}</li>
          <li>{t("Tout est calculé sur l'appareil, sans serveur ni modèle génératif.")}</li>
        </ul>
      </section>

      <section className="mt-8 max-w-2xl space-y-3">
        <h2 className="font-titre text-2xl">{t("Données personnelles")}</h2>
        <p>{t("Aucun compte, aucune collecte, aucun traceur. Les fiches vues, les « J'aime », les jetons, la langue, le thème et l'historique du guide restent dans votre navigateur. Vous pouvez tout effacer en vidant les données du site.")}</p>
      </section>

      <section className="mt-8">
        <h2 className="font-titre text-2xl">{t("Crédits des photos")}</h2>
        <ul className="mt-3 divide-y divide-encre/20 border-y border-encre/20 text-sm">
          {photos.map((p) => (
            <li key={p.cle} className="py-2">
              <span className="font-mono text-xs">{p.quoi}</span>
              <span className="block">{p.legende}{p.auteur ? ` · ${p.auteur}` : ""} · <a href={p.page} className="lien">{p.licence}</a></span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm">{t("Dessins de l'équipe SahaFile (licence MIT) : fiches n° {liste}.", { liste: dessins.map((o) => o.id).join(", ") })}</p>
      </section>

      <section className="mt-8 max-w-2xl space-y-2">
        <h2 className="font-titre text-2xl">{t("Équipe et code")}</h2>
        <p>{t("Équipe SahaFile, Faculté des Sciences et Techniques, Université de Nouakchott. Nuit de l'Info 2026. Code sous licence MIT.")} <a className="lien" href="https://github.com/bablaye786-star/Musee-idea">{t("Code source")}</a></p>
      </section>
    </>
  );
}
