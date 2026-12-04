# Défi « All in sur l'expérience utilisateur » : guide pour le jury

**Où** : menu « Roulette » (`#/roue`). Le bouton « Terminer et jouer » y mène à la fin de chaque parcours ; « Tenter la roulette » depuis l'accueil. Le jeu de cartes « Vrai ou imaginé ? » est sur l'accueil, sous le plan.

**Mécanique** : chaque nouvelle fiche visitée donne un jeton de visite. On mise un jeton : la roue tourne, la bille tourne en sens inverse puis tombe dans la case d'une salle, et une fiche pas encore vue s'ouvre en vitrine. Aucun argent réel, aucun gain matériel.

**Jeu de cartes** : trois cartes face cachée sur un tapis vert. On en retourne une, puis on parie : ce progrès a-t-il vraiment existé, ou vient-il de 2046 ? Une bonne réponse rapporte un jeton pour la roulette. Le jeu fait jouer la règle du musée (réel ou imaginé) au lieu de la cacher dans une étiquette.

**Valeur** : la roue (cinq cases, une par salle) pousse à explorer tout le musée au lieu de s'arrêter à l'accueil. Les jetons récompensent la visite elle-même. Les chances affichées rendent la recommandation lisible.

**Rôle de l'IA** : une recommandation par contenu, calculée sur l'appareil (algorithme classique : mots communs entre fiches, même salle ; pas de modèle génératif, pas d'API). Plus une salle ressemble aux fiches aimées (« J'aime »), plus elle prend de place sur la roue. Après le tirage, « Pourquoi elle ? » explique le choix (fiche aimée la plus proche, mots partagés, même salle). Le même calcul choisit les cartes distribuées (fiches pas encore vues, proches de celles qu'on aime) et explique « Pourquoi cette carte ? » ; il alimente aussi « Le guide vous conseille aussi » sous chaque fiche.

**Références casino** :
1. Roulette dorée dessinée en SVG (jante en or à 24 rivets, cases couleur pierre précieuse avec numéro et icône de salle, moyeu doré à gemme, aiguille, bille), inclinée en 3D CSS sur une scène sombre aux lumières floues, avec une lueur pendant la rotation ; vue à plat au choix.
2. Jetons de visite, empilés comme des jetons de casino.
3. « Miser 1 jeton ».
4. « Vos chances » : probabilités affichées par salle, comme des cotes.
5. En-tête « Salle des jeux ».
6. Sons produits par le navigateur : jeton misé, cliquetis de la bille qui ralentit, trois notes au résultat (bouton « Son » pour couper).
7. **Mode aléatoire** : « Coup de dés » dans le menu ouvre une fiche au hasard.
8. **Page 404 thématisée** : « Mauvaise pioche », une carte retournée, et « Tirer une autre carte ».
9. **Jackpot** : quand les 23 fiches ont été vues, « Jackpot ! La collection est complète ».
10. **Easter egg** : le code Konami (↑ ↑ ↓ ↓ ← → ← → B A) offre 3 jetons « de la maison », une seule fois.
11. **Easter egg** : taper « jackpot », « all in » ou « roulette » au guide.
12. **Cartes** : donne de trois cartes au dos rouge, retournement en 3D, tapis vert, pari « Réel » ou « Imaginé », score, « Nouvelle donne ».
13. **Ticket d'entrée** : à l'arrivée, on coupe son ticket (numéro, code-barres, tampon « Bonne visite », talon qui se détache) ; il comprend un premier jeton offert par la maison.

**Accessibilité** : clavier, résultat annoncé aux lecteurs d'écran et focus sur la fiche proposée, vue à plat automatique si l'appareil demande moins d'animations, trois langues.

**Lancer** : site en ligne : (lien à ajouter) ; sinon `npm install`, puis `npm run dev` (voir README).
