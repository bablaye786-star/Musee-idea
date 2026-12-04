# Images : état et à faire

## Fait
- Fiches imaginées 04, 05, 09, 10, 14, 15, 19, 20 : dessins originaux de l'équipe IDEA (`public/images/NN.svg`, MIT).
- 17 Accord de Paris : dessin original de l'équipe (`17.svg`, MIT). Aucune photo à licence vérifiée trouvée.
- 11, 16, 18 : photos choisies sur Wikimedia Commons, licences vérifiées, auteurs dans `musee.json` :
  - 11 : « Raspberry Pi Model B Rev. 2.jpg », Tors, CC BY-SA 3.0 DE (carte de la génération 2012).
  - 16 : « Senegal reforestation.jpg », McGahuey (USAID), domaine public (projet de reboisement au Sénégal).
  - 18 : « Line3862 - Flickr - NOAA Photo Library.jpg », Terry McTigue (NOAA), domaine public.

## À lancer une fois (télécharge 11, 16 et 18 en 1280 px au plus)
    powershell -ExecutionPolicy Bypass -File scripts\images.ps1

## Reste à décider
- 07 Vaccin contre le paludisme : l'enfant est reconnaissable (décision du leader).
- Auteurs des autres photos (01 à 03, 06 à 08, 12, 13) : lire chaque page Commons et remplir `auteur` dans `musee.json`.
