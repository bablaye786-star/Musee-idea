# Musée 2046

Musée numérique des réussites de l'Humanité entre 2006 et 2046. Équipe SahaFile (FST, Université de Nouakchott), Nuit de l'Info 2026.

Cinq salles, vingt-trois fiches (des repères réels et des inventions imaginées, toujours signalées comme telles), dont une salle « Souvenirs de 2046 » qui rassemble tous les objets du futur, une visite guidée en neuf étapes, une frise, des expositions permanentes, une exposition éphémère qui change chaque jour, deux collections insolites, une roulette des salles, un jeu de cartes « Vrai ou imaginé ? », Nour (la guide qui accueille le visiteur, dessinée en hologramme) et un guide qui répond hors ligne. Interface en français, anglais et arabe, thème sombre ou clair.

- Site en ligne : (lien à ajouter après le déploiement)
- Défi CGI « All in sur l'expérience utilisateur » : la roulette et le jeu de cartes, voir `docs/guide-jury-casino.md`
- Défi FST-UN « Frugal AI Challenge » : le guide, voir `docs/fiche-technique-frugal.md`

Le guide, Nour, les conseils « Le guide vous conseille aussi », et la recommandation de la roulette et des cartes sont des algorithmes classiques (règles, recherche BM25, similarité de mots), calculés sur l'appareil. Ce ne sont pas des modèles génératifs. Chaque conseil affiche sa raison.

## Lancer le projet

Il faut Node.js 20.19 ou plus (22 conseillé) et Git. Vérifier : `node -v` et `git -v`.

    git clone https://github.com/bablaye786-star/Musee-idea.git
    cd Musee-idea
    npm install
    powershell -ExecutionPolicy Bypass -File scripts\images.ps1
    npm run dev

Sur Windows PowerShell 5, lancer les commandes une par une : `&&` n'y fonctionne pas. La ligne `scripts\images.ps1` télécharge les photos de Wikimedia Commons qui ne sont pas dans le dépôt (objets 11, 16, 18, ancêtres 10 et 22, photos des salles), une seule fois. Ces photos sont sous licence libre : il faut les envoyer sur GitHub (`git add public/images`) avant de déployer, sinon le site en ligne n'aura pas les photos des salles.

Ouvrir l'adresse affichée (en général http://localhost:5173). Pour tester sur téléphone, sur le même Wi-Fi : `npm run dev -- --host`, puis ouvrir l'adresse « Network ».

Autres commandes :

    npm run build      # crée dist/, le site final
    npm run preview    # sert dist/ ; le mode hors ligne ne marche que dans ce mode ou en ligne
    npm run mesures    # après build : poids du site, poids du cache, temps de réponse du guide
    npm test           # tests : données, sources, traductions, guide FR/EN/AR, recommandation

Les mêmes étapes (installation propre, tests, build, mesures) tournent sur GitHub à chaque envoi : `.github/workflows/ci.yml`, onglet « Actions » du dépôt.

## Navigation

Comme dans un vrai musée, on coupe d'abord son ticket d'entrée : gratuit, sans inscription, en un geste, dans les trois langues. Il comprend un jeton pour la roulette et reste valable jusqu'à la fermeture de l'onglet. Le lien demandé (par exemple `#/roue`) s'ouvre juste après. Le règlement intérieur (neuf articles : entrée, horaires, réel ou imaginé, photos, jeux, guide, vie privée, accessibilité, silence) se lit depuis le ticket, le pied de page et « Plus ».

Cinq entrées seulement, en bas de l'écran sur téléphone et en haut sur ordinateur : Plan (accueil), Visite, Roulette, Guide, Plus (expositions, frise, coup de dés, mesures, à propos). L'accueil montre le plan du musée vu du ciel : toucher une salle fait plonger la caméra jusqu'à elle, puis la galerie de la salle s'ouvre à hauteur d'yeux. Sous le plan, le jeu de cartes. À la première visite de la session, Nour se présente en bas de l'écran ; on la ferme d'un geste et on la rappelle avec son bouton. Le soleil ou la lune, en haut, change de thème.

## Ce que demande le sujet, et où le trouver

- Salles thématiques et expositions permanentes : accueil et page « Expositions ». Chaque salle s'ouvre sur une galerie 3D (mur sombre, spots, parquet, cadres dorés) qu'on parcourt au doigt, au clavier ou avec les flèches.
- Visite guidée : bouton « Commencer la visite » (9 étapes, la dernière en 2046).
- Objets du futur : salle 5 « Souvenirs de 2046 » (11 objets imaginés, de 2029 à 2046, dans l'ordre des dates).
- Exposition éphémère : page « Expositions », elle change chaque jour à minuit (heure de Nouakchott) et ses images pâlissent au fil des heures.
- Collections insolites : « Qui l'a rendu possible ? » (savants, inventeurs, collectifs, équipes, hasards) et « Du plus petit au plus grand » (d'une molécule aux océans).
- Souvenirs qui s'effacent : frise (fiches non vues en gris) et exposition éphémère.
- Accessible à tous : clavier, taille du texte, thème clair ou sombre, trois langues dont l'arabe, hors ligne, lecture vocale.
- Réel ou imaginé : chaque repère réel porte un lien « Pour vérifier » (Wikipédia, OMS, ONU) ; chaque objet imaginé le dit sur sa fiche et apparaît en hologramme au-dessus de son socle (un dessin de l'équipe passé en lumière cyan, pas une image générée). La page « À propos et crédits » explique la règle et liste l'auteur et la licence de chaque photo.

## Tester hors connexion

1. `npm run build`, puis `npm run preview`. Ouvrir l'adresse affichée et attendre le chargement complet.
2. Outils de développement, onglet Application, Service workers : vérifier que `sw.js` est actif.
3. Onglet Réseau : cocher « Offline », puis recharger. Le haut de page affiche « Hors ligne ».
4. Ouvrir un nouvel onglet sur le site : le ticket d'entrée s'affiche hors ligne. Le couper, ouvrir une fiche (l'image s'affiche), la roulette, puis le guide et poser une question.
5. Ouvrir « Mesures de frugalité » (bas de page) : la ligne « Reçu du réseau pendant cette visite » doit indiquer 0 Ko.
6. Sur téléphone : ouvrir le site en ligne une fois, passer en mode avion, fermer l'onglet, rouvrir le site.

Pour compter les requêtes : onglet Réseau, recharger une fois en ligne (fichiers marqués « ServiceWorker »), puis hors ligne.

## Organisation

- `src/App.jsx` : pages (accueil, salles, fiches, visite, frise, 404), menu, réglages
- `src/pages/` : Billet (ticket d'entrée), Règlement intérieur, Expositions, Mesures, À propos et crédits
- `src/composants.jsx` : vitrine, étiquette, fond de studio
- `src/i18n.js`, `src/data/dico.json`, `src/data/traductions.json` : langues (clé = phrase française ; hassaniya prévu, vide)
- `src/data/expositions.json` : expositions éphémères et familles de la collection insolite
- `src/data/musee.json` : salles et fiches, avec légende, licence et source de chaque image
- `src/features/casino/` : la roulette, dessinée en SVG (`conseil.js` : chances, fiches voisines et raisons ; `sons.js` : sons Web Audio) et le jeu de cartes (`cartes.jsx`)
- `src/features/assistant/` : le guide (`moteur.js` : règles et recherche BM25 en français, anglais et arabe) et Nour, l'accueil (`accueil.jsx`, même moteur)
- `src/visite.js` : fiches vues, aimées et jetons, gardés dans le navigateur
- `src/reglages.js` : état du réseau, taille du texte, thème
- `hors-ligne.js` : écrit le service worker au build
- `public/` : images, icônes, manifest
- `scripts/mesures.mjs` : mesures pour la fiche technique
- `scripts/tests.mjs` : tests (`json-esm.mjs` lit les .json comme Vite)
- `scripts/images.ps1` : téléchargement des photos absentes du dépôt
- `.github/workflows/ci.yml` : vérification automatique sur GitHub
- `master/` : originaux en 3000 x 2000 px des dessins (non utilisés par le site)

## Accessibilité

Polices servies par le site, sans appel réseau : Playfair Display (titres), Source Sans 3 (texte), Noto Sans Arabic (arabe), IBM Plex Mono (étiquettes).

Interface en français, anglais et arabe (droite à gauche), navigation au clavier, lien « Aller au contenu », focus visible, textes alternatifs en français, annonce des résultats aux lecteurs d'écran, taille du texte réglable (bouton Aa, trois tailles), thème clair ou sombre, roue à plat et toutes les animations coupées si l'appareil demande moins d'animations, boutons d'au moins 44 px.

## Données personnelles

Aucun compte, aucune collecte, aucun serveur. Les fiches vues, les « J'aime », les jetons, la langue, le thème et l'historique du guide restent dans le navigateur. L'historique s'efface depuis la page du guide.

## Licence

Code sous licence MIT. Chaque image garde sa propre licence, indiquée sur sa fiche.
