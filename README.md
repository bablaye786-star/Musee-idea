# Musée 2046

Musée des réussites de l'Humanité entre 2006 et 2046. Équipe IDEA, Nuit de l'Info 2026.

## Lancer

    npm install
    npm run dev

## Organisation

- `src/data/musee.json` : salles et objets
- `src/features/casino/` : défi « All in »
- `src/features/assistant/` : défi Frugal AI
- `public/images/` : images, source et licence indiquées sur chaque fiche

Les textes sont des brouillons à relire.

## Licence

Code sous licence MIT. Chaque image garde sa propre licence.

## Tester hors connexion

1. `npm install && npm run build && npm run preview`
2. Ouvrir l'adresse affichée, attendre le chargement complet.
3. Couper le réseau (outils de développement, Réseau, Offline), puis recharger.
4. Ouvrir « Guide » et poser une question.
