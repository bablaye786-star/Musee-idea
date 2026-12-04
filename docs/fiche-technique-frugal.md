# Fiche technique : le guide du Musée 2046

Équipe IDEA, FST, Université de Nouakchott. Frugal AI Challenge, Nuit de l'Info 2026.
Dépôt : https://github.com/bablaye786-star/Musee-idea · Site : (lien à ajouter)

## Cas d'usage

Le guide aide le visiteur à chercher une information, comprendre une fiche, s'orienter dans les salles et construire une visite. Il est dans le menu « Guide » du musée.

## Architecture

- Site statique React + Vite + Tailwind. Aucun serveur, aucune clé d'API.
- Données : `src/data/musee.json` (4 salles, 20 fiches), incluses dans le code du site.
- Guide : `src/features/assistant/moteur.js`, environ 90 lignes, sans dépendance.
- Hors ligne : un service worker, écrit au build par `hors-ligne.js`, met en cache tout le site (code, données, images, icônes) dès la première visite.

## Méthode : règles puis recherche, sans modèle

1. **Règles** : une année (« 2015 », « avant 2020 »), une salle (« où est la salle santé ? »), une visite (« une visite de la salle terre »), une demande d'aide.
2. **Recherche BM25** sur les fiches, avec des racines de mots en français et des mots vides retirés.
3. **Sources** : chaque réponse renvoie vers ses fiches (titre, année, lien interne). Le guide ne fabrique aucune phrase sur le sujet : il montre le texte des fiches.

Pourquoi pas un modèle : avec 20 fiches, une recherche par mots suffit et répond en moins d'une milliseconde. Un petit modèle de recherche sémantique ajouterait plusieurs dizaines de Mo à télécharger, pour un gain faible sur ce volume.

## Conseils dans le musée

Le même calcul de ressemblance (mots communs, même salle) propose « Choisi pour vous » sur l'accueil et « Le guide vous conseille aussi » sous chaque fiche. Chaque conseil affiche sa raison. Aucune donnée ne quitte l'appareil.

## Réponses incertaines

- Aucun mot de la question dans les fiches : « Je ne sais pas », puis les salles qui partagent des mots avec la question, ou toutes les salles.
- Correspondance partielle (moins de 60 % des mots) : la mention « Réponse incertaine » est affichée et lue.
- Le guide ne répond jamais sans fiche source.

## Frugalité : mesures

À remplir avec `npm run build` puis `npm run mesures`, sur la machine de l'équipe :

| Mesure | Valeur |
|---|---|
| JavaScript du site, gzip | (à remplir) |
| CSS, gzip | (à remplir) |
| Cache hors ligne total | (à remplir) |
| Temps moyen d'une réponse du guide | (à remplir) |
| Données cherchées (musee.json) | (à remplir) |
| Requêtes réseau, 2e visite | (à remplir, onglet Réseau) |

Sur le banc de test de l'équipe (Chromium 158, écran 390 px, build de test) : 0 octet venu du réseau à la deuxième visite, réponse du guide affichée en moins de 1 ms.

## Hors ligne : test

Visite en ligne, puis réseau coupé et rechargement : accueil, fiches avec images, roulette et guide fonctionnent. Indicateur « En ligne / Hors ligne » en haut de chaque page. Scénario détaillé dans le README.

## Accessibilité

Clavier, lien d'évitement, focus visible, résultats annoncés aux lecteurs d'écran (`aria-live`), taille du texte réglable, cibles tactiles d'au moins 44 px, lecture vocale de la réponse avec la synthèse vocale du navigateur (hors ligne si l'appareil a une voix française installée). Aucune donnée envoyée ; historique dans le navigateur, effaçable.

## Limites et perspectives

- Français seulement. Prévu : interface en anglais et en arabe (droite à gauche), puis hassaniya avec des locuteurs pour vérifier les textes.
- Pas de synonymes : « soleil » ne trouve pas « solaire » si la racine diffère. Piste : petite liste de synonymes écrite à la main.
- 20 fiches : la méthode reste rapide pour quelques centaines.
- Tests sur téléphone réel : à faire.
