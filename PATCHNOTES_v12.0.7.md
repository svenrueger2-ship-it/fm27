# BAKUSA 12.0.7 – Bugfix-Update

_03.12.2026_

## Verbessert
- KI-Vereine starten jede Saison mit mindestens zwei Torhütern – fehlt einer, rückt ein junger Torwart aus der eigenen Jugend auf
- KI-Vereine verkaufen ihren vorletzten Torwart nicht mehr an andere KI-Vereine
- Ist am Saisonende kein Torwart mehr bei dir unter Vertrag, wird ein vereinsloser Torwart als Notlösung für ein Jahr verpflichtet
- Neue Windows-App 12.0.7 (bisher 2.8.0) – installierte Versionen aktualisieren sich automatisch

## Behoben
- Untermenüs verschwanden, sobald man innerhalb einer Seite einen Reiter anklickte – z. B. unter Finanzen → Stadion, Design, Liga, Pokale, Kader, Analyse, Medien, Editor, Fußballwelt und Kalender
- Nach einigen Saisons standen KI-Vereine (sogar Liverpool oder Juventus) ohne einen einzigen Torwart da – ein Feldspieler musste ins Tor

## Geprüft
- Alle 35 Bildschirme zu Saisonbeginn, Saisonmitte, Saisonende und nach dem Saisonwechsel ohne Fehler
- 3D-Spiel, Text-Live und Sofortsimulation ohne Fehler
- 12 simulierte Saisons ohne Datenfehler (Kader, Finanzen, Verträge, Attribute)
- Neuer Langzeittest: `node tests/longrun.test.js 6`
