// v9.1 Reallife-Ticker: what really happened in football in summer/autumn 2026 (researched end of November
// 2026). The stories appear in the newspaper during the first weeks of a career that starts in 2026/27.
// week = game week in which the story is printed; player/club give the press photo.
export const REAL_NEWS = [
  { week: 1, club: 'FCB', player: 'Jamal Musiala', kicker: '🌍 Reallife · Lazarett', title: 'Bayerns Krankenakte: Musiala, Díaz und Gnabry fallen aus',
    lead: 'Der Rekordmeister muss wochenlang auf mehrere Leistungsträger verzichten.', body: ['Jamal Musiala laboriert an einem Muskelfaserriss, Luis Díaz an einem Muskelbündelriss. Auch Serge Gnabry und Michael Olise sind angeschlagen.', 'Dazu kommt Tarek Buchmann mit einer Knieverletzung. Auch international ist die Liste lang: Liverpools Hugo Ekitike (Achillessehne) fehlt monatelang. Alle Ausfälle sind im Spiel übernommen – mit echter Diagnose im Spielerprofil.'] },
  { week: 0, club: 'FCB', kicker: '🌍 Reallife · Bundesliga', title: 'Bayern geht als Doublesieger-Jäger in die Saison – 35. Meistertitel im Gepäck',
    lead: 'Der Rekordmeister hat die Schale verteidigt und startet als Topfavorit.', body: ['Mit dem zweiten Titel in Folge holte der FC Bayern die 35. deutsche Meisterschaft. Trainer Vincent Kompany bleibt an Bord.', 'Neu in der Liga: Die SV Elversberg feiert ihr Bundesliga-Debüt als erster Saarland-Klub seit Jahrzehnten, Schalke 04 ist nach drei Jahren zurück.'] },
  { week: 0, player: 'Leon Goretzka', club: 'AVL', kicker: '🌍 Reallife · Transfer', title: 'Goretzka findet neuen Klub: Aston Villa',
    lead: 'Nach acht Jahren und 15 Titeln beim FC Bayern zieht es den Mittelfeldspieler in die Premier League.', body: ['Goretzkas Vertrag in München lief im Sommer aus. Nach monatelanger Suche unterschrieb er beim Europa-League-Sieger Aston Villa.', 'Seine Rückennummer 8 bei Bayern trägt jetzt Tom Bischof.'] },
  { week: 0, kicker: '🌍 Reallife · Nationalmannschaft', title: 'Klopp ist Bundestrainer – Vertrag bis 2030',
    lead: 'Nach dem WM-Aus übernimmt Jürgen Klopp die DFB-Elf.', body: ['Am 24. Juli 2026 stellte der DFB Jürgen Klopp als neuen Bundestrainer vor. In seinem Team: Sven Bender, Peter Krawietz und Pepijn Lijnders.', 'Julian Nagelsmann hatte nach dem bitteren WM-Aus gegen Paraguay (4:5 im Elfmeterschießen im Sechzehntelfinale von Foxborough) aufgehört.'], coach: 'Jürgen Klopp', nation: 'GER' },
  { week: 1, kicker: '🌍 Reallife · WM 2026', title: 'Spanien ist Weltmeister!',
    lead: 'Im Finale von New Jersey setzte sich La Roja gegen Argentinien durch.', body: ['Für Spanien ist es der zweite WM-Titel. Viele Weltmeister kamen erst spät aus dem Urlaub zurück – die Klubs müssen ihre Stars behutsam aufbauen.'] },
  { week: 1, club: 'RMA', kicker: '🌍 Reallife · La Liga', title: 'Mourinho zurück bei Real Madrid',
    lead: 'José Mourinho übernimmt die Königlichen zum zweiten Mal.', body: ['Real Madrid holte Mourinho im Juni als Nachfolger von Álvaro Arbeloa, der zum FC Fulham wechselte.', 'Barcelona geht als zweifacher Meister in Folge ins Rennen – und hat einen Traumstart hingelegt.'], coach: 'José Mourinho' },
  { week: 2, club: 'TS', kicker: '🌍 Reallife · Transfer', title: 'Salah verlässt Liverpool – ablösefrei nach Trabzon',
    lead: 'Einer der spektakulärsten Wechsel des Sommers führt in die Süper Lig.', body: ['Mohamed Salah wechselte ablösefrei zu Trabzonspor. Dort ist inzwischen der Deutsche Thomas Reis Trainer.'] },
  { week: 2, club: 'LIV', kicker: '🌍 Reallife · Premier League', title: 'Rekord-Trainerbeben in England: Neun neue Chefs',
    lead: 'Noch nie starteten so viele Premier-League-Klubs mit einem neuen Trainer in eine Saison.', body: ['Andoni Iraola ersetzt Arne Slot in Liverpool, Xabi Alonso übernimmt Chelsea, Enzo Maresca Manchester City, Matthias Jaissle Newcastle.', 'Titelverteidiger Arsenal setzt dagegen auf Kontinuität mit Mikel Arteta.'], coach: 'Andoni Iraola' },
  { week: 3, club: 'PSG', kicker: '🌍 Reallife · Ligue 1', title: 'PSG: Meister zum fünften Mal in Folge – und wieder Europas Nummer eins',
    lead: 'Luis Enrique und Paris gehen als amtierender Champions-League-Sieger in die Saison.', body: ['Im Supercup musste PSG allerdings eine Niederlage gegen Pokalsieger Lens hinnehmen.'], coach: 'Luis Enrique' },
  { week: 3, club: 'INT', kicker: '🌍 Reallife · Serie A', title: 'Inter verteidigt das Double – Amorim übernimmt Milan',
    lead: 'In Italien ist die Trainerbank so bunt wie nie.', body: ['Inter holte Meisterschaft und Pokal. Beim Rivalen AC Milan ist jetzt Rúben Amorim Trainer, Massimiliano Allegri wechselte nach Neapel.'], coach: 'Cristian Chivu' },
  { week: 4, club: 'CFC', kicker: '🌍 Reallife · Schottland', title: "Celtic holt den 56. Titel – O'Neill macht weiter",
    lead: 'Am letzten Spieltag wurde Hearts noch abgefangen.', body: ["Martin O'Neill führt Celtic in die neue Saison. Bei Rangers ist jetzt Derek McInnes Trainer."], coach: "Martin O'Neill" },
  { week: 4, club: 'FCP', kicker: '🌍 Reallife · Portugal & Türkei', title: 'Porto und Galatasaray sind die Titelverteidiger',
    lead: 'Porto holte den 31. Titel, Galatasaray die Meisterschaft in der Süper Lig.', body: ['In Portugal holte Sporting später Paulo Fonseca als neuen Trainer. Fenerbahçe gewann gleich mit 8:0 gegen Eyüpspor.'] },
  { week: 5, club: 'BMG', kicker: '🌍 Reallife · Bundesliga', title: 'Gladbach zieht die Reißleine: Blessin kommt',
    lead: 'Erster Trainerwechsel der Bundesliga-Saison.', body: ['Borussia Mönchengladbach trennte sich im September von Eugen Polanski. Neuer Chef ist Alexander Blessin.'], coach: 'Alexander Blessin' },
  { week: 5, club: 'BSC', kicker: '🌍 Reallife · 2. Bundesliga', title: 'Hertha marschiert: ungeschlagen an der Spitze',
    lead: 'Unter Stefan Leitl ist die Alte Dame der große Favorit auf den Aufstieg.', body: ['Nach zwölf Spieltagen hatte Hertha elf Siege und ein Remis auf dem Konto.'], coach: 'Stefan Leitl' },
  { week: 6, club: 'RCL', kicker: '🌍 Reallife · Ligue 1', title: 'Chaos in Lens: drei Trainer in einer Saison',
    lead: 'Nach Toppmöller und Cahuzac ist jetzt Didier Digard im Amt.', body: ['Der Pokalsieger erlebte eine wilde Hinrunde – inklusive einer 1:9-Niederlage gegen Como in der Champions League.'], coach: 'Didier Digard' },
  { week: 7, club: 'MUN', kicker: '🌍 Reallife · Premier League', title: 'Man United im Abstiegskampf – Pochettino soll es richten',
    lead: 'Am 12. November mussten Michael Carrick und Crystal Palaces Pierre Sage am selben Tag gehen.', body: ['Mauricio Pochettino übernimmt bei United, Thomas Frank bei Crystal Palace.'], coach: 'Mauricio Pochettino' },
  { week: 7, club: 'WHU', kicker: '🌍 Reallife · Championship', title: 'West Ham holt Scott Parker zurück',
    lead: 'Der frühere Kapitän soll den direkten Wiederaufstieg schaffen.', body: ['Nuno Espírito Santo musste nach zwei Niederlagen in Folge gehen. Parker stieg schon mit Fulham, Bournemouth und Burnley auf.'], coach: 'Scott Parker' },
  { week: 8, club: 'BMG', kicker: '🌍 Reallife · Nationalmannschaft', title: 'Klopp beruft Shootingstar Mohya – Füllkrug ist zurück', nation: 'GER',
    lead: 'Der 17 Jahre alte Gladbacher Wael Mohya ist erstmals im DFB-Kader.', body: ['Auch Werder-Stürmer Niclas Füllkrug kehrte für die Nations-League-Spiele gegen Serbien und die Niederlande zurück.'] },
  { week: 9, club: 'FCBF', kicker: '🌍 Reallife · Frauen', title: 'Bayern-Frauen erneut Topfavorit – Union mit Marie-Louise Eta',
    lead: 'Alle 14 Trainerinnen und Trainer tippen auf die Münchnerinnen.', body: ['Aufsteiger Union Berlin wird von Marie-Louise Eta trainiert. In England ist Manchester City erstmals WSL-Meister geworden.'], coach: 'José Barcala' },
];

// Real form at the end of November 2026: + flying, − in crisis (morale/form at the start of a 2026 career)
export const REAL_FORM = {
  FCB: 2, FCB2: 2, BSC: 2, GS: 2, PSV: 2, CFC: 2, ATM: 1, RMA: 1, BET: 1, ASM: 1, MID: 1, FCN: 1,
  MUN: -2, CRY: -2, HAC: -2, RCL: -2, WHU: -1, BMG: -1, KSV: -1, KON: -2, WII: -1, ADO: -1, VAL: -1, OSA: -1,
};

// v11.0 real injuries (status around 10–20 November 2026, club injury lists and dpa reports) – applied to new
// careers in 2026/27: [weeks out, reason]
export const REAL_INJURIES = {
  'Jamal Musiala': [4, 'Muskelfaserriss'], 'Luis Díaz': [4, 'Muskelbündelriss'], 'Michael Olise': [2, 'Muskelverletzung'],
  'Serge Gnabry': [3, 'Muskelverletzung'], 'Ismael Saibari': [3, 'Knöchelverletzung'], 'Tarek Buchmann': [8, 'Knieverletzung'],
  'Emre Can': [2, 'Knieverletzung'], 'Giannis Konstantelias': [26, 'Kreuzbandriss'], 'Assan Ouédraogo': [5, 'Schulterverletzung'],
  'Amadou Onana': [10, 'Knieverletzung'], 'Evan Ferguson': [10, 'Sprunggelenk'], 'Hugo Ekitike': [12, 'Achillessehne'],
};
