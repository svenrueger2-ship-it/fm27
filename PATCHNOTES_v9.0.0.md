# FUSSBALL MANAGER 2027 – Patch 9.0.0 (29.11.2026)

## Big Patch: Match-Analyse, Live-Coaching, Präsident, Akademie & Deadline Day

### Neu
- ⏰ Deadline Day live: Am letzten Tag des Transferfensters tickt die Uhr von 9 bis 24 Uhr – Liveticker mit Deals, Gerüchten, Last-Minute-Angeboten für deine Spieler und Berateranrufen, die du annehmen oder ablehnen kannst. Am Ende gibt es eine Zusammenfassung in der Zeitung
- 📊 Match-Analyse nach jedem Spiel (3D und Sofort-Simulation): xG-Verlauf über 90 Minuten, Zweikampfquote, Passquote, Schüsse aufs Tor, eine Kurz-Einschätzung („Mehr Chancen, aber schwache Verwertung“) und Spielerdaten mit Pässen, Passquote, Schüssen, Zweikämpfen und Note
- 🧠 Neuer Stab: Spielanalyst – findet in der Gegneranalyse konkrete Schwachstellen (langsamer Innenverteidiger gegen deinen schnellsten Stürmer, Kopfballschwäche, Torwart-Schwäche, müde Spieler, Gelb-belastete Spieler). Je besser der Analyst, desto mehr findet er
- 📈 Daten-Scouting & Moneyball im Transfermarkt: sortieren nach echter Leistung (Ø-Note, Torbeteiligung pro Spiel, Einsätze) oder nach Leistung pro Euro (Ablöse + Gehalt) – findet unterschätzte Schnäppchen. Nutzt die Vorsaison, solange es noch zu wenige Einsätze gibt
- 🗣️ Live-Coaching: Einzelanweisungen an einzelne Spieler während des Spiels – Loben, Wachrütteln, Beruhigen, „Mehr Abschluss!“, „Spiel ab!“ (wirken ca. 10 Spielminuten)
- 😀 Spieler-Emotionen im Spiel: Tore, Vorlagen, Paraden, Fehlschüsse und Karten verändern das Selbstvertrauen. Euphorische Spieler passen und schießen genauer, frustrierte foulen öfter – sichtbar als 🤩 😀 😐 😟 😡 bei Aufstellungen und Kommandos
- 🏛️ Präsidenten-Modus (neuer Spielmodus): Du bist der gewählte Präsident, ein KI-Trainer coacht. Du gibst die Vereinsphilosophie vor, stellst den Trainer ein und ab – entlassen können dich nur die Mitglieder per Wahl
- 🗳️ Mitgliederversammlung jede Saison (14. Spieltag): Entlastung des Vorstands und 3 Anträge (z. B. Ticketpreise einfrieren, 50+1 in die Satzung, Ausgliederung, Mitgliedsbeitrag, Stehplätze). Du beziehst Position – folgen dir die Mitglieder, steigt deine Zustimmung. Verweigerte Entlastung kann vorgezogene Neuwahlen auslösen
- 🏦 Investoren mit Bedingungen: Unter 50+1 stimmen die Mitglieder über jeden Anteilsverkauf ab; Ausgliederung bringt bessere Angebote. Investoren-Ziele werden jede Saison geprüft – zweimal verfehlt kostet eine Ausgleichszahlung. Einstiege lösen Fanproteste (Tennisbälle) aus
- 🎓 Akademie 2.0 (Kader → Akademie): NLZ-Stufen von „Jugendabteilung“ bis „Elite-Akademie“, Jugendtrainer-Team (U19, U17, Torwart, Athletik) mit Gehalt und Qualität, Entwicklungstempo jedes Talents, Fortschritt seit Eintritt
- 🏆 Jugendturniere: Hallen-Cup, Pfingstturnier und (ab Top-NLZ) Next-Generation-Trophy – Turniererfahrung beschleunigt die Entwicklung für einige Wochen, Titel bringen Renommee
- 🤝 Mentoren für U19-Talente (erfahrene Profis geben Professionalität weiter) und ein Leihplan: Markierte junge Profis werden im nächsten Transferfenster automatisch an einen Verein verliehen, bei dem sie spielen
- 🎂 Echte Geburtsdaten 2.0: erste ausländische Kader (u. a. Arsenal, Aston Villa, Brighton, Ipswich, Real Madrid, FC Barcelona, Juventus) mit Geburtsdaten von sportschau.de

### Verbessert
- ⚡ Spieltag-Berechnung schneller – gemessen gegen 7.0.9 (Median aus 8 Durchläufen, 20 Spieltage): 53,0 → 48,4 ms pro Spieltag (−9 %), obwohl jetzt zusätzlich Akademie, Mitgliederversammlung und Deadline Day mitlaufen. Die Engine-Optimierungen allein bringen −15 %
- ⚡ Weltgenerierung beim Karrierestart: 150 → 136 ms (−9 %) · automatische Aufstellungen ca. 15 % schneller (Spielerstärken vorberechnet, ohne jede Änderung am Ergebnis – 75.420 Bewertungen und 1.512 Aufstellungen bitgenau verglichen)
- Kaderbedarf der KI-Vereine wird pro Spieltag zwischengespeichert statt bei jedem Transferversuch neu berechnet
- Die Halbzeitansprache zeigt jetzt, welche Spieler voll dabei sind und wer sich nicht abgeholt fühlt – und die Reaktion wirkt direkt auf deren Emotionen in der 2. Halbzeit
- Ticketpreise lassen sich nach einem Mitgliederbeschluss „Preise einfrieren“ nicht über den eingefrorenen Wert anheben
- Erinnerungs-Popup vor dem Anstoß weist auch auf eine anstehende Mitgliederversammlung ohne deine Position hin

### Behoben
- Ultras reagierten nie auf einen eingestiegenen Investor (falsches Datenfeld)
- Das alte Deadline-Day-Fenster in der Zentrale wurde durch den neuen Live-Bildschirm ersetzt

### Geplant
- Echte Geburtsdaten für alle übrigen ausländischen Vereine (England, Spanien, Italien, Frankreich, Niederlande, Portugal, Türkei, Schottland)
