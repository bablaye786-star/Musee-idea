# Télécharge les photos 11, 16 et 18 depuis Wikimedia Commons, en taille légère (1280 px au plus).
# Lancer depuis le dossier du projet :  powershell -ExecutionPolicy Bypass -File scripts\images.ps1
$ErrorActionPreference = "Stop"
$images = @(
  @{ n = "11"; f = "Raspberry_Pi_Model_B_Rev._2.jpg"; w = "?width=1280" },
  @{ n = "16"; f = "Senegal_reforestation.jpg"; w = "" },
  @{ n = "18"; f = "Line3862_-_Flickr_-_NOAA_Photo_Library.jpg"; w = "?width=1280" }
)
foreach ($i in $images) {
  $url = "https://commons.wikimedia.org/wiki/Special:FilePath/$($i.f)$($i.w)"
  $out = "public\images\$($i.n).jpg"
  Invoke-WebRequest -Uri $url -OutFile $out -UserAgent "MuseeIDEA/1.0 (Nuit de l'Info 2026)"
  "{0} : {1:N0} Ko" -f $out, ((Get-Item $out).Length / 1KB)
}
