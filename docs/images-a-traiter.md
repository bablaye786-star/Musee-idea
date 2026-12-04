# Images : état et à faire

## Fait
- Dessins originaux de l'équipe (MIT) : 04, 05, 09, 10, 14, 15, 17, 19, 20, 21, 22, 23.
- Photos Wikimedia Commons, licences vérifiées, auteurs dans `musee.json` : 11 (Tors, CC BY-SA 3.0 DE), 16 (McGahuey/USAID, domaine public), 18 (Terry McTigue/NOAA, domaine public).
- « Aujourd'hui, déjà » (ancêtre réel d'un objet imaginé, affiché sous le dessin) : 10 (test rapide du paludisme, USAID, domaine public), 22 (tour à vent de Kerman, Bernard Gagnon, CC BY-SA 4.0).

## Vraies salles de musée (fonds des salles, accueil, atrium)
Photos Wikimedia Commons, licences vérifiées, détails dans `src/data/lieux.json` (aucune image générée par IA) :
- Atrium : Great Court du British Museum, Andrew Dunn, CC BY-SA 2.0.
- Salle 1 : couloir de la Galerie des Offices (Florence), Petar Milošević, CC BY-SA 4.0. Aussi en fond de l'accueil.
- Salle 2 : Grande Galerie du Louvre vers 1840, gravure de Thomas Allom, domaine public.
- Salle 3 : Long Room de Trinity College (Dublin), Diliff, CC BY-SA 3.0.
- Salle 4 : grand hall du Natural History Museum (Londres), Diliff, CC BY-SA 3.0.
- Salle 5 : Great Court du British Museum, Diliff, CC BY-SA 3.0.

## À lancer une fois
    powershell -ExecutionPolicy Bypass -File scripts\images.ps1

## Ajouter une photo « Aujourd'hui, déjà » (travail pour l'équipe)
Les objets imaginés n'existent pas : on montre leur ancêtre réel d'aujourd'hui, jamais une fausse photo de l'objet.
1. Chercher sur https://commons.wikimedia.org une photo de l'ancêtre réel. Pistes :
   04 filet à brouillard (catégorie « Fog collection »), 05 mini-réseau solaire de village, 09 téléphone simple utilisé pour la santé,
   14 traduction ou radio communautaire, 15 école avec ordinateurs hors ligne, 19 pépinière d'arbres au Sahel,
   20 pépinière de corail (NOAA, domaine public), 21 distillateur solaire, 23 enregistrement de langues (Lingua Libre).
2. Sur la page du fichier, vérifier la licence (domaine public, CC0, CC BY ou CC BY-SA ; jamais « NC » ni « ND ») et noter l'auteur.
   Éviter les enfants reconnaissables.
3. Ajouter une ligne dans `scripts/images.ps1` : `@{ n = "04a"; f = "Nom_exact_du_fichier.jpg"; w = "?width=900" },`
4. Dans `src/data/musee.json`, sur la fiche, ajouter :
   `"ancetre": {"src": "/images/04a.jpg", "legende": "…", "auteur": "…", "licence": "…", "page": "https://commons.wikimedia.org/wiki/File:…"}`
5. Dans `src/data/traductions.json`, ajouter `"ancetre": "…"` en anglais et en arabe pour cette fiche.
6. Relancer le script, puis `npm run dev` pour vérifier.

## Reste à décider
- 07 Vaccin contre le paludisme : l'enfant est reconnaissable (décision du leader).
- Auteurs des photos sous licence CC BY ou CC BY-SA sans auteur : 01, 02, 03, 06, 08 (`npm test` les liste). Lire chaque page Commons et remplir `auteur`. Pour 02, la page indique un envoi par Milko Vuille (à confirmer comme auteur). 07 est CC0, 12 et 13 sont du domaine public.
