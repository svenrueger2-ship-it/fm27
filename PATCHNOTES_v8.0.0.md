# FUSSBALL MANAGER 2027 – Patch 8.0.0
**Performance-Update: schnellerer Start, kleinere Spielstände** · 29.11.2026

Gemessen auf demselben Rechner: 7.0.9 gegen 8.0.0, Median aus mehreren Durchläufen.

| Messung | 7.0.9 | 8.0.0 | Änderung |
|---|---|---|---|
| Start bis Hauptmenü | 619 ms | 423 ms | **−32 %** |
| Start bei langsamem/fehlendem Internet | 3,4 s | 0,42 s | **−88 %** (≈ 8× schneller) |
| Neue Karriere (Vereinswahl → Zentrale) | 254 ms | 142 ms | **−44 %** |
| Hauptmenü mit Spielständen, Übersicht bereit | 695 ms | 468 ms | **−33 %** |
| Spielstand-Größe pro Slot | 5,9 MB | 0,7 MB | **−88 %** |
| Arbeitsspeicher beim Start | 9 MB | 6 MB | **−33 %** |
| Zu übersetzender JavaScript-Code | 7,2 MB | 1,8 MB | **−76 %** |
| Skriptzeit beim Start | 63 ms | 49 ms | **−22 %** |
| Bildschirmwechsel (Summe 12 Bildschirme) | 794 ms | 718 ms | **−10 %** |
| Zahlenformatierung (Geldbeträge) | – | – | bis 26× schneller |
| Spieltag-Berechnung | ca. 60–75 ms | ca. 60–75 ms | unverändert |

## Verbessert
- Wappen, Gesichter, Flaggen, Fotos und das englische Wörterbuch werden erst beim ersten Gebrauch gelesen, nicht mehr bei jedem Start als Programmcode übersetzt.
- Internet-Schriftarten blockieren den Start nicht mehr.
- Spielstände werden im Hintergrund-Thread komprimiert. Alte Spielstände bleiben ladbar.
- Kopf- und Navigationsleiste bleiben beim Bildschirmwechsel stehen und haben keinen unsichtbaren Weichzeichner mehr.
- Schnellere Zahlenformatierung und Transfermarkt-Berechnung, Wappen werden nur einmal dekodiert.
- Die Zentrale erscheint bei einer neuen Karriere sofort.

## Behoben
- „Weiterspielen“ direkt nach dem Start meldete manchmal „Noch kein Spielstand vorhanden“.
- Ein interner TV-Gelder-Zwischenspeicher wurde unnötig mitgespeichert.
