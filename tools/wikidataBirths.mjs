// v13.0: fetches real birth dates from Wikidata for the real squads that have none yet.
// Writes data/births/wikidata_<league>.txt in the usual 'Name|dd.mm.yyyy' format (then run tools/build_births.py).
// Only unambiguous matches are kept: an association football player (P106 = Q937857) with that exact label,
// currently on a team (P54 without end date), and exactly one distinct birth date among all such matches.
// Run: node tools/wikidataBirths.mjs "Ligue 1" "Eredivisie" ...   (no argument = all leagues with gaps)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateWorld } from '../src/data/generator.js';
import { REAL_SQUADS } from '../src/data/realSquads.js';
import { BIRTHDATES } from '../src/data/birthdates.js';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const key = (name) => name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ø/g, 'o').replace(/ß/g, 'ss').replace(/ł/g, 'l').replace(/ı/g, 'i').replace(/æ/g, 'ae').split(/[^a-z0-9]+/).filter(Boolean).sort().join(' ');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function query(names) {
  const values = names.map((n) => `"${n.replace(/"/g, '\\"')}"@en`).join(' ');
  const q = `SELECT ?name ?dob WHERE { VALUES ?name { ${values} } ?p rdfs:label ?name ; wdt:P106 wd:Q937857 ; wdt:P569 ?dob ; p:P54 ?st . FILTER NOT EXISTS { ?st pq:P582 ?end } }`;
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch('https://query.wikidata.org/sparql', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/sparql-results+json', 'User-Agent': 'fm27-data-builder/1.0 (offline football manager game data)' },
      body: 'query=' + encodeURIComponent(q),
    });
    if (res.ok) return (await res.json()).results.bindings.map((b) => [b.name.value, b.dob.value.slice(0, 10)]);
    await sleep(3000 * (attempt + 1));
  }
  throw new Error('Wikidata query failed');
}

const wanted = process.argv.slice(2);
const w = generateWorld(1);
for (const l of w.leagues) {
  if (wanted.length && !wanted.includes(l.name)) continue;
  const names = [];
  for (const id of l.clubIds) for (const r of REAL_SQUADS[w.clubs[id].short] || []) if (!BIRTHDATES[key(r[1])]) names.push(r[1]);
  if (!names.length) continue;
  const found = new Map();
  for (let i = 0; i < names.length; i += 60) {
    for (const [n, d] of await query(names.slice(i, i + 60))) { if (!found.has(n)) found.set(n, new Set()); found.get(n).add(d); }
    await sleep(1200);
  }
  const lines = [`# Wikidata (P569, aktive Fußballspieler mit eindeutigem Namen), abgerufen ${new Date().toISOString().slice(0, 10)}`];
  let n = 0;
  for (const [name, ds] of found) {
    if (ds.size !== 1) continue; // ambiguous name – skip rather than guess
    const [y, m, d] = [...ds][0].split('-');
    if (+y < 1975 || +y > 2011) continue;
    lines.push(`${name}|${d}.${m}.${y}`); n++;
  }
  const file = path.join(ROOT, 'data', 'births', `wikidata_${(l.country || l.id).toString().toLowerCase()}${l.tier > 1 ? l.tier : ''}.txt`);
  fs.writeFileSync(file, lines.join('\n') + '\n');
  console.log(`${l.name}: ${names.length} fehlend, ${found.size} gefunden, ${n} eindeutig -> ${path.basename(file)}`);
}
