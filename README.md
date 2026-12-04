# Musée 2046

Musée numérique des réussites de l'Humanité entre 2006 et 2046. Équipe IDEA (FST, Université de Nouakchott), Nuit de l'Info 2026.

Quatre salles, vingt fiches (des repères réels et des inventions imaginées, toujours signalées comme telles), une visite guidée en huit étapes, une frise, une roulette des salles et un guide qui répond hors ligne.

- Site en ligne : (lien à ajouter après le déploiement)
- Défi CGI « All in sur l'expérience utilisateur » : la roulette, voir `docs/guide-jury-casino.md`
- Défi FST-UN « Frugal AI Challenge » : le guide, voir `docs/fiche-technique-frugal.md`

Le guide et la recommandation de la roulette sont des algorithmes classiques (recherche BM25, similarité de mots). Ce ne sont pas des modèles génératifs.

## Lancer le projet

Il faut Node.js 20.19 ou plus (22 conseillé) et Git. Vérifier : `node -v` et `git -v`.

    git clone https://github.com/bablaye786-star/Musee-idea.git
    cd Musee-idea
    npm install
    npm run dev

Ouvrir l'adresse affichée (en général http://localhost:5173). Pour tester sur téléphone, sur le même Wi-Fi : `npm run dev -- --host`, puis ouvrir l'adresse « Network ».

Autres commandes :

    npm run build      # crée dist/, le site final
    npm run preview    # sert dist/ ; le mode hors ligne ne marche que dans ce mode ou en ligne
    npm run mesures    # après build : poids du site, poids du cache, temps de réponse du guide

## Tester hors connexion

1. `npm run build && npm run preview`, ouvrir l'adresse affichée et attendre le chargement complet.
2. Outils de développement, onglet Application, Service workers : vérifier que `sw.js` est actif.
3. Onglet Réseau : cocher « Offline », puis recharger. Le haut de page affiche « Hors ligne ».
4. Ouvrir une fiche (l'image s'affiche), la roulette, puis le guide et poser une question.
5. Sur téléphone : ouvrir le site en ligne une fois, passer en mode avion, fermer l'onglet, rouvrir le site.

Pour compter les requêtes : onglet Réseau, recharger une fois en ligne (fichiers marqués « ServiceWorker »), puis hors ligne.

## Organisation

- `src/App.jsx` : pages (accueil, salles, fiches, visite, frise) et menu
- `src/data/musee.json` : salles et fiches, avec légende, licence et source de chaque image
- `src/features/casino/` : la roulette (`conseil.js` calcule les chances)
- `src/features/assistant/` : le guide (`moteur.js` : règles et recherche BM25)
- `src/visite.js` : fiches vues, aimées et jetons, gardés dans le navigateur
- `src/reglages.js` : état du réseau et taille du texte
- `hors-ligne.js` : écrit le service worker au build
- `public/` : images, icônes, manifest
- `scripts/mesures.mjs` : mesures pour la fiche technique
- `master/` : originaux en 3000 x 2000 px des dessins (non utilisés par le site)

## Accessibilité

Navigation au clavier, lien « Aller au contenu », focus visible, textes alternatifs en français, annonce des résultats aux lecteurs d'écran, taille du texte réglable (A− / A+), roue à plat si les animations sont réduites, boutons d'au moins 44 px.

## Données personnelles

Aucun compte, aucune collecte, aucun serveur. Les fiches vues, les « J'aime », les jetons et l'historique du guide restent dans le navigateur. L'historique s'efface depuis la page du guide.

## Licence

Code sous licence MIT. Chaque image garde sa propre licence, indiquée sur sa fiche.
