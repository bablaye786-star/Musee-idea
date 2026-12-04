// Règlement intérieur du musée : affiché à l'entrée (ticket) et dans « Plus ».
import { t } from "../i18n.js";

const articles = () => [
  [t("Entrée"), t("L'entrée est libre et gratuite. Chaque visite commence par un ticket, qui ne demande ni nom ni adresse.")],
  [t("Horaires"), t("Le musée est ouvert jour et nuit. Après une première visite en ligne, il reste ouvert sans connexion.")],
  [t("Réel ou imaginé"), t("Chaque repère réel indique une source à vérifier. Chaque objet imaginé est signalé comme tel et montré en hologramme. Le musée n'invente pas de faits.")],
  [t("Photographies"), t("Les photos du musée sont sous licence libre : on peut les réutiliser en citant l'auteur et la licence indiqués sur la fiche.")],
  [t("Jeux"), t("La roulette et les cartes se jouent avec des jetons de visite. Pas d'argent réel, pas de gain matériel. Les jetons ne s'achètent pas.")],
  [t("Guide"), t("Le guide et Nour répondent avec les fiches du musée. Quand ils ne savent pas, ils le disent.")],
  [t("Vie privée"), t("Rien ne quitte votre appareil : fiches vues, jetons, langue et thème restent dans votre navigateur. Vider les données du site efface tout.")],
  [t("Accessibilité"), t("Chacun choisit sa langue, la taille du texte et le thème clair ou sombre. Les animations s'arrêtent si l'appareil demande moins de mouvement.")],
  [t("Silence"), t("La lecture à voix haute ne démarre que si vous la demandez.")],
];

export function Articles({ className = "" }) {
  return (
    <ol className={`reglement ${className}`}>
      {articles().map(([titre, texte], i) => (
        <li key={titre}>
          <span className="reglement-num">{t("Article {n}", { n: i + 1 })}</span>
          <strong className="reglement-titre">{titre}</strong>
          <p>{texte}</p>
        </li>
      ))}
    </ol>
  );
}

export default function Reglement() {
  return (
    <article className="max-w-3xl">
      <p className="planche">{t("Musée 2046 · Affiché à l'entrée")}</p>
      <h1 className="titre mt-2">{t("Règlement intérieur")}</h1>
      <p className="mt-4">{t("Comme tout musée, le Musée 2046 a ses règles. En coupant votre ticket, vous les acceptez.")}</p>
      <Articles className="mt-8" />
    </article>
  );
}
