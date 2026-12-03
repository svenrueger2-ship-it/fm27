# BAKUSA 12.0.8 – Alpha-Patch: Unreal Engine 5

_04.12.2026_

> **Alpha:** Der Unreal-3D-Modus (nur Windows-App) ist noch in Arbeit. Klassisch und Unity bleiben unverändert.

## Verbessert
- Unreal-3D: Die TV-Kamera steht jetzt vor dem Tribünendach und zeigt mehr vom Stadion – Spielfeld, Spieler und Ball sind zu sehen
- Unreal-3D: Weichere Schatten durch funktionierendes Himmelslicht, ruhigere Belichtung, mehr Kontrast im TV-Look, keine Bewegungsunschärfe
- Unreal-3D: Weite Kamera [C] ebenfalls vor das Dach versetzt
- Unreal-Client lässt sich jetzt auch mit Unreal Engine 5.6 bis 5.8 bauen
- Einstellung „3D-Engine“ zeigt Unreal jetzt als „Alpha“

## Behoben
- Unreal-3D: Im Spielfenster war nur eine graue Fläche mit Anzeigetafel zu sehen – die Kamera stand im Tribünendach
- Unreal-3D: Die beiden Hintertor-Tribünen standen verdreht im Strafraum und verdeckten Tor und Torwart (graue/schwarze Fläche)
- Unreal-3D: Schatten auf dem Rasen waren komplett schwarz
- Unreal-Bau brach mit neueren Engine-Versionen ab (Build-Einstellungen, Kommazahlen-Fehler im C++-Code)

## So kommt das Update
- Spielinhalt: automatisch per Live-Update
- Windows-App 12.0.8: automatisch per App-Update (bringt den neuen Unreal-Quellcode mit)
- Unreal-Client: danach in der Windows-App unter Einstellungen → 3D-Engine → Unreal den Bau erneut starten (oder `unreal\build_unreal.bat`)
