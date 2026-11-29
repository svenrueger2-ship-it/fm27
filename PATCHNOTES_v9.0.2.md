# FUSSBALL MANAGER 2027 – Patch 9.0.2 (29.11.2026)

## FM27-Radio, Menü-Musik, Sound-Fixes & Unreal-Einrichtung

### Neu
- 📻 FM27-Radio unten links: Abspielen, Pause, nächster Titel und Lautstärke – im Menü und im ganzen Manager. Drei eingebaute Sender (Flutlicht-Hymne, Kabinen-Lounge, Matchday Drive) plus eigene Musik. Im Live-Spiel pausiert das Radio automatisch und läuft danach weiter. Mit „–“ lässt es sich zu einem kleinen Knopf verkleinern
- 🎵 Musik im Hauptmenü – startet nach dem ersten Klick (Browser-Regel), abschaltbar unter Einstellungen → Ton
- 🎙️ Eigene Stadion-Sounds: Unter Einstellungen → Ton kannst du echte Aufnahmen für Atmosphäre, Torjubel, Raunen, Applaus, Pfiffe, Fangesang, Schiedsrichterpfiff und Menü-Musik laden (z. B. kostenlose CC0-Aufnahmen von freesound.org). Sie ersetzen die eingebauten Sounds und bleiben nur auf deinem Gerät
- 🔨 Unreal-Einrichtungsassistent (Windows-App 2.9): prüft Unreal Engine, Visual Studio C++ und den FM27-Client und startet den einmaligen Bau mit einem Klick

### Verbessert
- Bau-Skript für Unreal findet jetzt jede installierte Unreal-5-Version (5.5 bevorzugt) und prüft vorher, ob Visual Studio mit C++ installiert ist
- Unity-3D erklärt sofort, wenn die Engine noch gar nicht gebaut wurde, statt eine Minute auf eine Zeitüberschreitung zu warten

### Behoben
- Ton: Unter dem Stadion lag die ganze Partie ein künstliches Rauschen – es verschwindet jetzt, sobald die Zuschauer-Atmosphäre geladen ist
- Ton: Bei 4×/8× und „Nur Highlights“ stapelten sich Jubel, Pfiffe und Applaus zu Lärm – jetzt nur noch Tore und Abpfiff, die Atmosphäre wird leiser
- Ton: Kein dumpfes „Bumm“ mehr bei jedem Aufsetzen des Balls – nur noch bei echten Schüssen und Pässen
- Ton: In der Pause des Live-Spiels wird das Stadion leiser und der Stadionsprecher verstummt
- Ton: Startete manchmal stumm, weil der Browser die Wiedergabe blockiert hatte – wird jetzt beim ersten Klick freigegeben

### Geplant
- Echte Geburtsdaten für die übrigen ausländischen Vereine
