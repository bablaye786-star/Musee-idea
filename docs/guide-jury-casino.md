# Défi « All in sur l'expérience utilisateur » : guide pour le jury

- **Où** : menu « Roulette » (page `#/roue`). Le bouton « Terminer et jouer » y mène à la fin de chaque parcours.
- **Mécanique** : chaque nouvelle fiche visitée donne un jeton de visite. On mise un jeton : la roue tourne, la bille tourne en sens inverse puis tombe dans la case d'une salle, et une fiche pas encore vue s'ouvre en vitrine. Aucun argent, aucun gain matériel, aucune mise réelle.
- **Valeur** : la roue pousse à explorer le musée au lieu de s'arrêter à l'accueil. Les jetons récompensent la visite elle-même.
- **Rôle de l'IA** : une recommandation par contenu, calculée sur l'appareil. Plus une fiche partage de mots et de salle avec les fiches aimées (bouton « J'aime »), plus sa salle prend de place sur la roue. Après le tirage, l'encadré « Pourquoi elle ? » explique le choix (fiche aimée la plus proche, mots partagés). Ce n'est pas un modèle génératif.
- **Transparence** : les chances de chaque salle sont affichées en pourcentage sous la roue (comme des cotes), et changent quand on aime des fiches.
- **Références casino** : roulette, jetons, « Miser 1 jeton », « Vos chances », en-tête « Salle des jeux », page introuvable « Mauvaise pioche ».
- **3D** : roue dessinée en SVG (cuvette en bois, piste, losanges et tourelle en laiton, bille), nette sur tout écran, 4K compris, pour quelques Ko. Inclinaison en CSS (perspective), sans bibliothèque. Vue à plat au choix, et automatiquement si l'utilisateur réduit les animations.
- **Accessibilité** : utilisable au clavier, résultat annoncé aux lecteurs d'écran et focus placé sur le lien de la fiche proposée.
- **Site** : (lien à ajouter)
