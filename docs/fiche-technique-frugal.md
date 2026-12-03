# Fiche technique : le guide hors ligne

## Architecture
Application web statique. Les fiches sont dans `src/data/musee.json`. Un service worker garde les fichiers du site.

## Méthode
Recherche BM25 sur les 20 fiches, avec racines de mots en français. Aucun modèle de langage, aucune génération de texte, aucun serveur, aucune clé.

## Frugalité
JavaScript du site entier : environ 76 Ko compressés. Aucune donnée envoyée pendant une recherche.

## Réponses incertaines
Sous un seuil, le guide dit qu'il ne trouve pas. Une correspondance partielle est signalée « réponse incertaine ». Chaque réponse cite sa fiche.

## Tests
Chromium, écran 390 px, mode hors ligne : rechargement et questions réussis. Mesures sur téléphone réel : à faire.

## Limites
Français seulement. Pas de synonymes. 20 fiches. Des résultats secondaires peuvent être peu pertinents.
