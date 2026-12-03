// Stress: N seasons, invariants checked after every week. Usage: node tests/longrun.test.js [seasons] [seed] [leagueIdx]
import { generateWorld } from '../src/data/generator.js';
import { finishWeek, endSeason, isUserSeasonOver, newRng } from '../src/manager/season.js';
const SEASONS = +process.argv[2] || 5, SEED = +process.argv[3] || 42, LI = +process.argv[4] || 0;
const w = generateWorld(SEED);
w.userClubId = w.leagues[LI].clubIds[3];
const problems = new Map();
const flag = (k, ex) => { if (!problems.has(k)) problems.set(k, { n: 0, ex }); problems.get(k).n++; };
const bad = (v) => typeof v === 'number' && !Number.isFinite(v);
function scanNum(o, path, depth = 0) {
  if (!o || typeof o !== 'object' || depth > 5) return;
  for (const [k, v] of Object.entries(o)) { if (bad(v)) flag('NaN/Infinity: ' + path + '.' + k, v); else if (v && typeof v === 'object') scanNum(v, path + '.' + (Array.isArray(o) ? '[]' : k), depth + 1); }
}
function check(tag) {
  const owner = new Map();
  for (const c of Object.values(w.clubs)) {
    scanNum(c.finance, 'club.finance'); for (const k of ['budget', 'wageBudget', 'transferBudget']) if (bad(c[k])) flag('club.' + k + ' NaN', c.name);
    if (c.squad.length < 14) flag('Kader < 14', `${tag} ${c.name}: ${c.squad.length}`);
    if (c.squad.length > 40) flag('Kader > 40', `${tag} ${c.name}: ${c.squad.length}`);
    for (const id of c.squad) {
      const p = w.players[id];
      if (!p) { flag('Kader verweist auf fehlenden Spieler', `${c.name} #${id}`); continue; }
      if (owner.has(id)) flag('Spieler in zwei Kadern', `${p.lastName}: ${owner.get(id)} + ${c.name}`); owner.set(id, c.name);
      if (p.clubId !== c.id && !(p.loan)) flag('clubId passt nicht zum Kader', `${p.lastName} clubId=${p.clubId} in ${c.name}`);
    }
    const gk = c.squad.filter((id) => w.players[id]?.pos === 'TW').length; if (gk === 0) flag('Kein Torwart', `${tag} ${c.name}`);
  }
  for (const p of Object.values(w.players)) {
    scanNum(p, 'player');
    for (const [k, v] of Object.entries(p.attrs || {})) if (v < 1 || v > 99) flag('Attribut auÃŸerhalb 1â€“99', `${p.lastName} ${k}=${v}`);
    if (p.fitness < 0 || p.fitness > 100) flag('Fitness auÃŸerhalb 0â€“100', p.fitness);
    if (p.morale < 0 || p.morale > 100) flag('Moral auÃŸerhalb 0â€“100', p.morale);
    if (p.contract < 0) flag('Vertrag negativ', `${p.lastName} ${p.contract}`);
    if (p.injury < 0) flag('Verletzung negativ', p.injury);
    if (p.value < 0) flag('Marktwert negativ', p.value);
    if (p.clubId != null && w.clubs[p.clubId] && !w.clubs[p.clubId].squad.includes(p.id) && !p.loan && !p.retired) flag('Spieler mit Verein, aber nicht im Kader', `${p.lastName} -> ${w.clubs[p.clubId].name}`);
  }
}
const t0 = Date.now();
for (let s = 0; s < SEASONS; s++) {
  let wk = 0;
  while (!isUserSeasonOver(w)) { try { finishWeek(w, newRng(w)); } catch (e) { flag('finishWeek wirft', e.stack.split('\n').slice(0, 4).join(' | ')); break; } if (++wk % 6 === 0) check(`S${w.season} W${w.week}`); if (wk > 80) { flag('Saison endet nicht', w.season); break; } }
  let sum; try { sum = endSeason(w, newRng(w)); } catch (e) { flag('endSeason wirft', e.stack.split('\n').slice(0, 4).join(' | ')); break; }
  check('Saisonende ' + w.season);
  console.log(`Saison ${sum.season}: Platz ${sum.user.rank} Â· Spieler ${Object.keys(w.players).length} Â· ${((Date.now() - t0) / 1000).toFixed(0)}s`);
}
for (const [k, v] of problems) console.log(`PROBLEM ${k} Ã—${v.n} Â· z. B. ${JSON.stringify(v.ex)}`);
console.log(problems.size ? 'FERTIG mit Problemen' : 'FERTIG ohne Probleme');
