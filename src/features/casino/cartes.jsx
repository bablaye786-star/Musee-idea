// Jeu de cartes « Vrai ou imaginé ? » : trois cartes face cachée, choisies par la recommandation (conseil.js).
// On retourne une carte, on parie « Réel » ou « Imaginé » ; une bonne réponse rapporte un jeton de visite. Aucun argent.
import { useState } from "react";
import { chances, raison } from "./conseil.js";
import { useVisite, gagner } from "../../visite.js";
import { t, fiche, langueActuelle } from "../../i18n.js";
import { son } from "./sons.js";

// Tirage pondéré sans remise : les fiches proches de vos « J'aime » et pas encore vues sortent plus souvent.
function donner(visite, deja) {
  let pool = chances(visite).filter((c) => !deja.includes(c.objet.id));
  if (pool.length < 3) pool = chances({ ...visite, vus: [] });
  const main = [];
  while (main.length < 3 && pool.length) {
    let r = Math.random() * pool.reduce((n, c) => n + c.p, 0);
    const i = Math.max(0, pool.findIndex((c) => (r -= c.p) <= 0));
    main.push(pool[i].objet);
    pool = pool.filter((_, k) => k !== i);
  }
  return main;
}

export default function JeuCartes() {
  const visite = useVisite();
  const [main, setMain] = useState(() => donner(visite, []));
  const [jouees, setJouees] = useState([]);
  const [etats, setEtats] = useState({});
  const [active, setActive] = useState(null);
  const [score, setScore] = useState({ justes: 0, total: 0 });
  const [annonce, setAnnonce] = useState("");

  function retourner(o) {
    if (etats[o.id]) { setActive(o.id); return; }
    son("jeton");
    setEtats((e) => ({ ...e, [o.id]: "retournee" }));
    setActive(o.id);
    setAnnonce(t("Carte retournée : {nom}, {annee}. Réel ou imaginé ?", { nom: fiche(o).nom, annee: o.annee }));
  }

  function parier(o, futur) {
    const juste = futur === o.futur;
    setEtats((e) => ({ ...e, [o.id]: juste ? "gagne" : "perdu" }));
    setScore((s) => ({ justes: s.justes + (juste ? 1 : 0), total: s.total + 1 }));
    setJouees((j) => [...j, o.id]);
    if (juste) { gagner(1); son("gain"); }
    setAnnonce(juste
      ? t("Bien joué ! « {nom} » est {statut}. La maison vous offre un jeton.", { nom: fiche(o).nom, statut: o.futur ? t("une invention imaginée") : t("un repère réel") })
      : t("Perdu : « {nom} » est {statut}.", { nom: fiche(o).nom, statut: o.futur ? t("une invention imaginée") : t("un repère réel") }));
  }

  function redonner() {
    setMain(donner(visite, jouees));
    setEtats({});
    setActive(null);
    setAnnonce(t("Nouvelle donne : trois cartes face cachée."));
  }

  const o = main.find((x) => x.id === active);
  const etat = o && etats[o.id];
  const pourquoi = o && raison(o, visite.aimes);

  return (
    <section className="jeu-cartes" aria-labelledby="titre-cartes">
      <p className="hero-sur">{t("Salle des jeux")}</p>
      <h2 id="titre-cartes" className="mt-2 font-titre text-3xl">{t("Vrai ou imaginé ?")}</h2>
      <p className="mt-1 max-w-xl text-sm">{t("Retournez une carte et pariez : ce progrès a-t-il vraiment existé, ou vient-il de 2046 ? Une bonne réponse rapporte un jeton pour la roulette.")}</p>

      <ul className="table-cartes">
        {main.map((c, i) => {
          const e = etats[c.id];
          return (
            <li key={c.id}>
              <button type="button" onClick={() => retourner(c)} aria-pressed={active === c.id}
                aria-label={e ? t("Carte {n} : {nom}", { n: i + 1, nom: fiche(c).nom }) : t("Retourner la carte {n}", { n: i + 1 })}
                className={`carte-jeu ${e ? "carte-retournee" : ""} ${e === "gagne" ? "carte-gagne" : ""} ${e === "perdu" ? "carte-perdu" : ""} ${active === c.id ? "carte-active" : ""}`}>
                <span className="carte-dos" aria-hidden="true"><span>2046</span></span>
                <span className="carte-face" aria-hidden="true">
                  <span className="font-mono text-[0.65rem]">N° {c.id} · {c.annee}</span>
                  {(e === "gagne" || e === "perdu") && c.image && <img src={c.image.src} alt="" className="carte-image" onError={(ev) => { ev.currentTarget.style.display = "none"; }} />}
                  <span className="carte-nom">{fiche(c).nom}</span>
                  {(e === "gagne" || e === "perdu") && <span className="carte-verdict">{e === "gagne" ? "✓" : "✗"} {c.futur ? t("imaginé") : t("réel")}</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="tapis" aria-live="polite">
        {!o && <p>{t("Choisissez une carte.")}</p>}
        {o && etat === "retournee" && (
          <div className="flex flex-wrap items-center gap-3">
            <p className="w-full font-titre text-xl">{fiche(o).nom} ({o.annee}) : {t("réel ou imaginé ?")}</p>
            <button type="button" className="bouton" onClick={() => parier(o, false)}>{t("Réel")}</button>
            <button type="button" className="bouton-trait" onClick={() => parier(o, true)}>{t("Imaginé")}</button>
          </div>
        )}
        {o && (etat === "gagne" || etat === "perdu") && (
          <div>
            <p className="font-titre text-xl">{annonce}</p>
            <p className="mt-1 text-sm text-nuit">
              {pourquoi ? t("Pourquoi cette carte ? Vous avez aimé « {nom} »", { nom: fiche(pourquoi.fiche).nom }) + (pourquoi.memeSalle ? t(", dans la même salle") : "") + "."
                : t("Pourquoi cette carte ? Elle fait partie des fiches que vous n'avez pas encore vues.")}
            </p>
            <a href={`#/objet/${o.id}`} className="lien mt-2 inline-block">{t("Voir la fiche n° {id}", { id: o.id })}</a>
          </div>
        )}
        <p className="sr-only">{annonce}</p>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <button type="button" className="bouton-trait" onClick={redonner}>{t("Nouvelle donne")}</button>
        <p className="font-mono text-sm">{t("Score : {justes} / {total}", score)} · {t("Jetons : {n}", { n: visite.jetons })}</p>
        <a href="#/roue" className="lien text-sm">{t("Miser à la roulette")}</a>
      </div>
    </section>
  );
}
