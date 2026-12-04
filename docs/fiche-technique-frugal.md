# Fiche technique : le guide du Musée 2046

Équipe SahaFile, FST, Université de Nouakchott. Frugal AI Challenge, Nuit de l'Info 2026.
Dépôt : https://github.com/bablaye786-star/Musee-idea · Site : (lien à ajouter)

## Cas d'usage

Le guide aide le visiteur du musée national à chercher une information, comprendre une fiche, s'orienter dans les salles et construire une visite, en français, en anglais ou en arabe, même sans connexion. Il est dans le menu « Guide ». Nour, la guide qui accueille le visiteur sur l'accueil, pose les mêmes questions au même moteur. Le même calcul de recommandation choisit les cartes du jeu « Vrai ou imaginé ? », les fiches proposées sous chaque fiche (« Le guide vous conseille aussi ») et les chances de la roulette.

## Architecture

- Site statique React + Vite + Tailwind. Aucun serveur, aucune clé d'API, aucun appel réseau pour répondre.
- Données : `musee.json` (5 salles, 23 fiches) et `traductions.json` (anglais, arabe), incluses dans le code.
- Guide : `src/features/assistant/moteur.js`, environ 110 lignes, sans dépendance.
- Ticket d'entrée : composant local, sans donnée envoyée ; il s'affiche aussi hors ligne.
- Hors ligne : un service worker, écrit au build par `hors-ligne.js`, met en cache tout le site (code, données, images, icônes) dès la première visite. Manifest : le site s'installe comme une application.

## Méthode : règles puis recherche, sans modèle génératif

1. **Langue** : arabe si la question contient des lettres arabes, sinon français ou anglais selon les mots reconnus.
2. **Règles** : une année (« 2015 », « avant 2020 », « قبل ٢٠١٠ »), une salle, une demande de visite, une demande d'aide.
3. **Recherche BM25** dans un index par langue. Racines simples : accents retirés en français ; pluriels en anglais ; voyelles courtes, article « ال » et quelques suffixes retirés en arabe.
4. **Sources** : chaque réponse renvoie vers ses fiches (titre, année, lien interne). Le guide montre le texte des fiches et ne rédige rien lui-même. Chaque repère réel porte en plus un lien « Pour vérifier » vers une source publique (Wikipédia, OMS, ONU).

Pourquoi pas un modèle : avec 23 fiches, une recherche par mots répond en moins d'une milliseconde. Un petit modèle sémantique ajouterait plusieurs dizaines de Mo à télécharger, impossible sur une connexion faible, pour un gain faible sur ce volume.

## Réponses incertaines et données personnelles

- Aucun mot de la question dans les fiches : « Je ne sais pas », puis les salles proches de la question, ou toutes les salles.
- Correspondance partielle (moins de 60 % des mots) : « Réponse incertaine » est affiché et lu.
- Aucun compte, aucune collecte. Historique des questions dans le navigateur, effaçable en un clic.

## Mesures

La page **« Mesures de frugalité »** (lien en bas de chaque page) mesure en direct, sur l'appareil du visiteur : poids du cache, octets reçus du réseau pendant la visite, temps moyen du guide (900 questions en trois langues), mémoire JavaScript (Chrome et Edge), processeur, mémoire, connexion et écran.

Banc de test de l'équipe (Chromium 158, écran 390 px, 2 cœurs, build de test sans les photos 11, 16 et 18) :

| Mesure | En ligne, 2e visite | Hors ligne |
|---|---|---|
| Reçu du réseau | 0 Ko | 0 Ko (0 requête sur 3) |
| Temps moyen d'une réponse du guide | 0,03 ms | 0,03 ms |
| Mémoire JavaScript de la page | — | 9,5 Mo |
| Cache complet (1re visite) | 1 005 Ko, 24 fichiers | |

À compléter avec le vrai build (`npm run build` puis `npm run mesures`) et un vrai téléphone : (à remplir).

**Tests** : `npm test` lance 12 tests sans navigateur ni réseau (données, sources des repères réels, traductions de chaque texte, guide en trois langues, questions hors sujet, recommandation). Ils tournent aussi sur GitHub à chaque envoi (`.github/workflows/ci.yml`).

## Accessibilité et inclusion

Français, anglais et arabe (mise en page de droite à gauche). Clavier, lien d'évitement, focus visible, résultats annoncés aux lecteurs d'écran, taille du texte réglable, cibles tactiles d'au moins 44 px, animations coupées si l'appareil le demande, lecture vocale de la réponse avec la synthèse vocale du navigateur (hors ligne si une voix est installée sur l'appareil).

## Limites et perspectives

- Hassaniya : la structure est prête (`traductions.json`), mais aucune traduction n'est inventée ; il faut des locuteurs pour l'écrire et la vérifier.
- Traductions anglaises et arabes écrites pendant la nuit : à relire.
- Pas de synonymes : « soleil » ne trouve pas toujours « solaire ». Piste : petite liste de synonymes écrite à la main.
- Saisie vocale non incluse : dans Chrome, elle passe par un serveur, donc pas hors ligne.
- Tests sur téléphone réel : à faire.
