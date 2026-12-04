# Télécharge les photos depuis Wikimedia Commons, en taille légère (1280 px au plus).
# Pour ajouter une photo : une ligne ici (n = nom du fichier, f = nom exact sur Commons), puis la fiche dans musee.json.
# Lancer depuis le dossier du projet :  powershell -ExecutionPolicy Bypass -File scripts\images.ps1
$ErrorActionPreference = "Stop"
$images = @(
  @{ n = "11"; f = "Raspberry_Pi_Model_B_Rev._2.jpg"; w = "?width=1280" },
  @{ n = "16"; f = "Senegal_reforestation.jpg"; w = "" },
  @{ n = "18"; f = "Line3862_-_Flickr_-_NOAA_Photo_Library.jpg"; w = "?width=1280" },
  # Ancêtres réels des objets imaginés (affichés « Aujourd'hui, déjà » sur la fiche)
  @{ n = "10a"; f = "Malaria_rapid_diagnostic_test_3.jpg"; w = "?width=900" },
  @{ n = "22a"; f = "Windcatcher_at_Ganjali_Khan_Complex,_Kerman.jpg"; w = "?width=900" },
  # Vraies salles de musée (fonds des salles, accueil, atrium du plan)
  @{ n = "lieu-atrium"; f = "British_Museum_Great_Court_roof.jpg"; w = "?width=700" },
  @{ n = "lieu-eau"; f = "Uffizi_Gallery_hallway.JPG"; w = "?width=1280" },
  @{ n = "lieu-sante"; f = "Grande_Galerie_Louvre_by_Thomas_Allom.jpg"; w = "?width=1100" },
  @{ n = "lieu-savoir"; f = "Long_Room_Interior,_Trinity_College_Dublin,_Ireland_-_Diliff.jpg"; w = "?width=1100" },
  @{ n = "lieu-terre"; f = "Natural_History_Museum_Main_Hall,_London,_UK_-_Diliff.jpg"; w = "?width=1100" },
  @{ n = "lieu-futur"; f = "British_Museum_Great_Court,_London,_UK_-_Diliff.jpg"; w = "?width=1100" }
)
foreach ($i in $images) {
  $url = "https://commons.wikimedia.org/wiki/Special:FilePath/$($i.f)$($i.w)"
  $out = "public\images\$($i.n).jpg"
  try {
    Invoke-WebRequest -Uri $url -OutFile $out -UserAgent "MuseeSahaFile/1.0 (Nuit de l'Info 2026)"
    "OK    {0} : {1:N0} Ko" -f $out, ((Get-Item $out).Length / 1KB)
  } catch {
    "ECHEC {0} ({1}) : verifier le nom exact sur Commons" -f $out, $i.f
  }
}
