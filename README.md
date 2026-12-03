# Musée 2046

Musée des réussites de l'Humanité entre 2006 et 2046. Équipe IDEA, Nuit de l'Info 2026.


## Organisation

- `src/data/musee.json` : salles et objets
- `src/features/casino/` : défi « All in »
- `src/features/assistant/` : défi Frugal AI
- `public/images/` : images, source et licence indiquées sur chaque fiche

Les textes sont des brouillons à relire.

## Lancer le projet

Il faut Node.js (version LTS récente, 20.19 ou plus) et Git. Vérifier : `node -v` et `git -v`.

    git clone https://github.com/bablaye786-star/Musee-idea.git
    cd Musee-idea
    npm install
    npm run dev

Ouvrir l'adresse affichée (en général http://localhost:5173). Pour tester sur téléphone, brancher le téléphone sur le même Wi-Fi et lancer `npm run dev -- --host`, puis ouvrir l'adresse « Network ».

Autres commandes :

    npm run build      # crée le dossier dist/ (le site final)
    npm run preview    # sert dist/ ; le mode hors ligne ne marche que dans ce mode

## Images

- `public/images/` : fichiers utilisés par le site (photos légères, dessins SVG).
- `master/` : originaux en 3000 x 2000 px des dessins, non utilisés par le site (pour la vidéo et le jury).

## Licence

Code sous licence MIT. Chaque image garde sa propre licence.

## Tester hors connexion

1. `npm install && npm run build && npm run preview`
2. Ouvrir l'adresse affichée, attendre le chargement complet.
3. Couper le réseau (outils de développement, Réseau, Offline), puis recharger.
4. Ouvrir « Guide » et poser une question.
