// v9.0.7: real head coaches of every club in the game (status: end of November 2026, researched from the
// 2026/27 league pages, club announcements and sportschau.de). [name, nation]
// Clubs missing here keep a generated coach. Assistants are used for the user's Co-Trainer and in the newspaper.
export const REAL_COACHES = {
  // Bundesliga
  FCB: ['Vincent Kompany', 'BEL'], BVB: ['Niko Kovač', 'CRO'], B04: ['Carles Martínez Novell', 'ESP'], RBL: ['Martín Demichelis', 'ARG'],
  VFB: ['Sebastian Hoeneß', 'GER'], SGE: ['Adi Hütter', 'AUT'], TSG: ['Christian Ilzer', 'AUT'], SCF: ['Julian Schuster', 'GER'],
  BMG: ['Alexander Blessin', 'GER'], SVW: ['Daniel Thioune', 'GER'], M05: ['Urs Fischer', 'SUI'], FCU: ['Mauro Lustrinelli', 'SUI'],
  FCA: ['Manuel Baum', 'GER'], HSV: ['Merlin Polzin', 'GER'], KOE: ['René Wagner', 'GER'], S04: ['Miron Muslić', 'AUT'],
  SCP: ['Ralf Kettemann', 'GER'], SVE: ['Vincent Wagner', 'GER'],
  // 2. Bundesliga
  WOB: ['Tobias Strobl', 'GER'], STP: ['Marcel Rapp', 'GER'], FCH: ['Frank Schmidt', 'GER'], BSC: ['Stefan Leitl', 'GER'],
  H96: ['Sandro Wagner', 'GER'], FCK: ['Torsten Lieberknecht', 'GER'], BOC: ['Uwe Rösler', 'GER'], FCN: ['Miroslav Klose', 'GER'],
  D98: ['Florian Kohfeldt', 'GER'], KSV: ['Tim Walter', 'GER'], KSC: ['Maximilian Senft', 'AUT'], FCM: ['Petrik Sander', 'GER'],
  SGF: ['Heiko Vogel', 'GER'], DSC: ['Oliver Kirch', 'GER'], SGD: ['Thomas Stamm', 'SUI'], EBS: ['Lars Kornetka', 'GER'],
  OSN: ['Timo Schultz', 'GER'], FCE: ['Claus-Dieter Wollitz', 'GER'],
  // 3. Liga
  F95: ['Alexander Ende', 'GER'], SCM: ['Thomas Wörle', 'GER'], FCH2: ['Daniel Brinkmann', 'GER'], RWE: ['Uwe Koschinat', 'GER'],
  MSV: ['Dietmar Hirsch', 'GER'], AAC: ['Mersad Selimbegović', 'BIH'], SVW2: ['Rui Mota', 'POR'], FCI: ['Sabrina Wittmann', 'GER'],
  SVWW: ['Daniel Scherning', 'GER'], FCS: ['Argirios Giannikis', 'GER'], SSV: ['Sascha Hildmann', 'GER'], VER: ['Orest Shala', 'KOS'],
  VIK: ['Marian Wilhelm', 'GER'], VFB2: ['Nico Willig', 'GER'], TSG2: ['Stefan Kleineheismann', 'GER'], SVM: ['Lucas Beniermann', 'GER'],
  FWK: ['Michael Schiele', 'GER'], SCFK: ['Matthias Mink', 'GER'], SGS: ['Pascal Reinhardt', 'GER'], HAV: ['Samir Ferchichi', 'GER'],
  // Premier League
  MCI: ['Enzo Maresca', 'ITA'], ARS: ['Mikel Arteta', 'ESP'], LIV: ['Andoni Iraola', 'ESP'], CHE: ['Xabi Alonso', 'ESP'],
  MUN: ['Mauricio Pochettino', 'ARG'], NEW: ['Matthias Jaissle', 'GER'], TOT: ['Roberto De Zerbi', 'ITA'], AVL: ['Unai Emery', 'ESP'],
  BHA: ['Fabian Hürzeler', 'GER'], NFO: ['Oliver Glasner', 'AUT'], CRY: ['Thomas Frank', 'DEN'], BOU: ['Marco Rose', 'GER'],
  BRE: ['Keith Andrews', 'IRL'], FUL: ['Álvaro Arbeloa', 'ESP'], EVE: ['David Moyes', 'SCO'], SUN: ['Régis Le Bris', 'FRA'],
  LEE: ['Daniel Farke', 'GER'], COV: ['Frank Lampard', 'ENG'], IPS: ["Gary O'Neil", 'ENG'], HUL: ['Sergej Jakirović', 'CRO'],
  // Championship
  WHU: ['Scott Parker', 'ENG'], WOL: ['César Peixoto', 'POR'], BUR: ['Nicky Hayen', 'BEL'], SOU: ['Tonda Eckert', 'GER'],
  MID: ['Kim Hellberg', 'SWE'], SHU: ['Chris Wilder', 'ENG'], WBA: ['James Morrison', 'SCO'], NOR: ['Philippe Clement', 'BEL'],
  BIR: ['Chris Davies', 'WAL'], WAT: ['Alessio Dionisi', 'ITA'], STK: ['Mark Robins', 'ENG'], BRC: ['Michael Skubala', 'ENG'],
  DER: ['John Eustace', 'ENG'], MIL: ['Alex Neil', 'SCO'], SWA: ['Vítor Matos', 'POR'], WRX: ['Phil Parkinson', 'ENG'],
  BLB: ['Tony Mowbray', 'ENG'], PNE: ['Graham Alexander', 'SCO'], CAR: ['Brian Barry-Murphy', 'IRL'], QPR: ['Julien Stéphan', 'FRA'],
  POR: ['John Mousinho', 'ENG'], CHA: ['Nathan Jones', 'WAL'], BOL: ['Steven Schumacher', 'ENG'], LIN: ['Chris Cohen', 'ENG'],
  // La Liga
  RMA: ['José Mourinho', 'POR'], FCB2: ['Hansi Flick', 'GER'], ATM: ['Diego Simeone', 'ARG'], ATH: ['Edin Terzić', 'GER'],
  VIL: ['Iñigo Pérez', 'ESP'], RSO: ['Pellegrino Matarazzo', 'USA'], BET: ['Manuel Pellegrini', 'CHI'], SEV: ['Luis García', 'ESP'],
  VAL: ['Javier Aguirre', 'MEX'], CEL: ['Claudio Giráldez', 'ESP'], OSA: ['Jagoba Arrasate', 'ESP'], RAY: ['Beñat San José', 'ESP'],
  ESP: ['Eder Sarabia', 'ESP'], GET: ['José Bordalás', 'ESP'], ALA: ['Quique Sánchez Flores', 'ESP'], ELC: ['Martín Anselmi', 'ARG'],
  LEV: ['Luís Castro', 'POR'], DEP: ['Antonio Hidalgo', 'ESP'], RAC: ['José Alberto López', 'ESP'], MAL: ['Juan Francisco Funes', 'ESP'],
  // Serie A
  INT: ['Cristian Chivu', 'ROU'], NAP: ['Massimiliano Allegri', 'ITA'], JUV: ['Luciano Spalletti', 'ITA'], MIL2: ['Rúben Amorim', 'POR'],
  ATA: ['Maurizio Sarri', 'ITA'], ROM: ['Gian Piero Gasperini', 'ITA'], COM: ['Cesc Fàbregas', 'ESP'], BOL2: ['Raffaele Palladino', 'ITA'],
  LAZ: ['Gennaro Gattuso', 'ITA'], FIO: ['Paolo Vanoli', 'ITA'], TOR: ['Ignazio Abate', 'ITA'], UDI: ['Paolo Zanetti', 'ITA'],
  GEN: ['Daniele De Rossi', 'ITA'], SAS: ["Roberto D'Aversa", 'ITA'], PAR: ['Alberto Gilardino', 'ITA'], CAG: ['Fabio Pisacane', 'ITA'],
  LEC: ['Eusebio Di Francesco', 'ITA'], VEN: ['Davide Nicola', 'ITA'], MON: ['Ivan Jurić', 'CRO'], FRO: ['Massimiliano Alvini', 'ITA'],
  // Ligue 1
  PSG: ['Luis Enrique', 'ESP'], OM: ['Bruno Génésio', 'FRA'], ASM: ['Filipe Luís', 'BRA'], LIL: ['Davide Ancelotti', 'ITA'],
  OL: ['Carlos Vicens', 'ESP'], RCL: ['Didier Digard', 'FRA'], NIC: ['Olivier Pantaloni', 'FRA'], REN: ['Franck Haise', 'FRA'],
  RCS: ['Hugo Oliveira', 'POR'], TFC: ['Jens Berthel Askou', 'DEN'], SB29: ['Julien Lachuer', 'FRA'], PFC: ['Liam Rosenior', 'ENG'],
  FCL: ['Alexandre Dujeux', 'FRA'], AJA: ['Will Still', 'BEL'], HAC: ['Valérien Ismaël', 'FRA'], SCO: ['Stéphane Gilli', 'FRA'],
  ESTAC: ['Stéphane Dumont', 'FRA'], LMFC: ['Patrick Videira', 'FRA'],
  // Eredivisie
  PSV: ['Peter Bosz', 'NED'], AFC: ['Míchel', 'ESP'], FEY: ['Giovanni van Bronckhorst', 'NED'], AZ: ['Lee-Roy Echteld', 'NED'],
  TWE: ['John van den Brom', 'NED'], UTR: ['Anthony Correia', 'NED'], NEC: ['Dick Schreuder', 'NED'], GAE: ['Joseph Oosting', 'NED'],
  HEE: ['Robin Veldman', 'NED'], GRO: ['Dick Lukkien', 'NED'], SPA: ['Rogier Meijer', 'NED'], FOR: ['Danny Buijs', 'NED'],
  PEC: ['Alex Pastoor', 'NED'], EXC: ['Ruben den Uil', 'NED'], TEL: ['Henk Brugge', 'NED'], ADO: ['Levi Schwiebbe', 'NED'],
  CAM: ['Johan Plat', 'NED'], WII: ['Jurgen Streppel', 'NED'],
  // Liga Portugal
  SPO: ['Paulo Fonseca', 'POR'], SLB: ['Marco Silva', 'POR'], FCP: ['Francesco Farioli', 'ITA'], SCB: ['Franclim Carvalho', 'POR'],
  VSC: ['Tiago Margarido', 'POR'], FAM: ['Ricardo Silva', 'POR'], GVF: ['Luís Pinto', 'POR'], MOR: ['Vasco Botelho da Costa', 'POR'],
  ARO: ['Vítor Severino', 'POR'], EST: ['Sérgio Raimundo', 'POR'], RAV: ['Vasco Seabra', 'POR'], CPA: ['Filipe Coelho', 'POR'],
  SCL: ['Petit', 'POR'], NAC: ['João Henriques', 'POR'], EAM: ['Pepa', 'POR'], ALV: ['Sérgio Ferreira', 'POR'],
  MAR: ['Mitchell van der Gaag', 'NED'], ACV: ['Bruno Pinheiro', 'POR'],
  // Süper Lig
  GS: ['Okan Buruk', 'TUR'], FB: ['İsmail Kartal', 'TUR'], BJK: ['Vincenzo Italiano', 'ITA'], TS: ['Thomas Reis', 'GER'],
  IBFK: ['Nuri Şahin', 'TUR'], GOZ: ['Stanimir Stoilov', 'BUL'], SAM: ['Thorsten Fink', 'GER'], KAS: ['Emre Belözoğlu', 'TUR'],
  RIZ: ['Recep Uçar', 'TUR'], ALY: ['João Pereira', 'POR'], EYP: ['Özhan Pulat', 'TUR'], GFK: ['Mirel Rădoi', 'ROU'],
  KON: ['İlhan Palut', 'TUR'], KOC: ['Selçuk İnan', 'TUR'], GEB: ['Metin Diyadin', 'TUR'], ERZ: ['Serkan Özbalta', 'TUR'],
  AMD: ['Besnik Hasi', 'KOS'], COR: ['Uğur Uçar', 'TUR'],
  // Scottish Premiership
  CFC: ["Martin O'Neill", 'NIR'], RFC: ['Derek McInnes', 'SCO'], HOM: ['Wouter Vrancken', 'BEL'], HIB: ['Marink Reedijk', 'NED'],
  ABE: ['Stephen Robinson', 'NIR'], DUU: ['Jim Goodwin', 'IRL'], MOT: ['Alfred Johansson', 'SWE'], KIL: ['Neil McCann', 'SCO'],
  SMI: ['Craig McLeish', 'SCO'], FAL: ['John McGlynn', 'SCO'], DFC: ['Steven Pressley', 'SCO'], SJO: ['Simo Valakari', 'FIN'],
  // Frauen-Bundesliga
  FCBF: ['José Barcala', 'ESP'], WOBF: ['Stephan Lerch', 'GER'], SGEF: ['Niko Arnautis', 'GER'], TSGF: ['Eva-Maria Virsinger', 'GER'],
  B04F: ['Roberto Pätzold', 'GER'], SCFF: ['Marco Konrad', 'GER'], SVWF: ['Friederike Kromp', 'GER'], RBLF: ['Jonas Stephan', 'GER'],
  KOEF: ['Britta Carlson', 'GER'], FCUF: ['Marie-Louise Eta', 'GER'], HSVF: ['Rodolfo Cardoso', 'ARG'], VFBF: ['Nico Schneck', 'GER'],
  FCNF: ['Omar Adlani', 'GER'], M05F: ['Takashi Yamashita', 'JPN'],
  // Women's Super League
  MCIF: ['Andrée Jeglertz', 'SWE'], CHEF: ['Sonia Bompastor', 'FRA'], ARSF: ['Renée Slegers', 'NED'], MUNF: ['Eva Olid', 'ESP'],
  BHAF: ['Arturo Ruiz', 'ESP'], LIVF: ['Gareth Taylor', 'WAL'], TOTF: ['Martin Ho', 'ENG'], AVLF: ['Brian Sørensen', 'DEN'],
  LCL: ['Eder Maestre', 'ESP'], EVEF: ['Scott Phelan', 'ENG'], WHUF: ['Rita Guarino', 'ITA'], BIRF: ['Amy Merricks', 'ENG'],
  CRYF: ['Jo Potter', 'ENG'], CHAF: ['Karen Hills', 'ENG'],
};

// Co-trainers (from the sportschau squad pages and club announcements)
export const REAL_ASSISTANTS = {
  FCB: ['Aaron Danks', 'René Marić', 'Daniel Fradley', 'Michael Rechner'],
  RBL: ['Stefan Buck', 'Cristian Fiel'],
  WHU: ['Mark Noble', 'Steve Boots'],
  HAC: ['Dennis Baraznowski', 'Mo Sahli'],
};

// The German national team: Jürgen Klopp has been Bundestrainer since 24 July 2026.
export const NATIONAL_COACHES = { GER: ['Jürgen Klopp', ['Sven Bender', 'Peter Krawietz', 'Pepijn Lijnders']] };

// Real coaches currently without a club – they fill the coach carousel (sackings hire from this pool first).
// [name, nation, quality 1–5]
export const FREE_COACHES = [
  ['Michael Carrick', 'ENG', 3], ['Pierre Sage', 'FRA', 3], ['Nuno Espírito Santo', 'POR', 4], ['Dino Toppmöller', 'GER', 3],
  ['Yannick Cahuzac', 'FRA', 2], ['Eugen Polanski', 'GER', 2], ['Carlos Corberán', 'ESP', 3], ['Domenico Tedesco', 'GER', 3],
  ['Kosta Runjaić', 'GER', 3], ['Alberto Aquilani', 'ITA', 2], ['Fabio Grosso', 'ITA', 3], ['Giovanni Stroppa', 'ITA', 2],
  ['Carlos Cuesta', 'ESP', 2], ['Rui Borges', 'POR', 3], ['Christian Titz', 'GER', 2], ['Kasper Hjulmand', 'DEN', 3],
  ['Albert Riera', 'ESP', 3], ['Ole Werner', 'GER', 3], ['Antonio Conte', 'ITA', 5], ['Ernesto Valverde', 'ESP', 4],
  ['Marcelino', 'ESP', 4], ['Julian Nagelsmann', 'GER', 4], ['Fatih Tekke', 'TUR', 3], ['Manolo González', 'ESP', 2],
  ['Arne Slot', 'NED', 4], ['Danny Röhl', 'GER', 3],
  ['Robin van Persie', 'NED', 3], ['Dieter Hecking', 'GER', 3], ['Christian Eichner', 'GER', 3], ['Habib Beye', 'SEN', 3],
];
