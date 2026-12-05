// v13.0.1: cup knock-out ties (DFB-Pokal, Champions League, Europa League, Conference League) never end level.
import { generateWorld } from '../src/data/generator.js';
import { finishWeek, isUserSeasonOver, newRng } from '../src/manager/season.js';
import { resolveCupFixture, cupById } from '../src/manager/cups.js';
import { RNG } from '../src/core/rng.js';
const ok = (c, m) => { if (!c) throw new Error('FAIL ' + m); };
const w = generateWorld(7);
w.userClubId = w.leagues[0].clubIds[0];
let guard = 0;
while (!isUserSeasonOver(w) && guard++ < 80) finishWeek(w, new RNG(300 + guard));
const names = (w.cups || []).map((c) => c.name);
console.log('cups', names.join(', '));
let ties = 0, level = 0;
for (const c of w.cups || []) for (const rd of c.rounds) for (const t of rd.ties || []) {
  if (!t.fixtures.length || t.fixtures.some((f) => f.hg == null)) { if (t.bye) continue; continue; }
  ties++;
  ok(t.winner === t.a || t.winner === t.b, `${c.name} ${rd.name}: Sieger fehlt`);
  if (t.bye) continue;
  if (t.agg[0] === t.agg[1]) { level++; ok(/i\. E\./.test(t.note), `${c.name}: Gleichstand ohne Elfmeterschießen`); }
  const last = t.fixtures[t.fixtures.length - 1];
  if (t.note) ok(last.extra && last.winner === t.winner, `${c.name}: Entscheidung nicht am letzten Spiel vermerkt`);
}
ok(ties > 50, 'zu wenige Pokalduelle ' + ties);
// a level tie (live result) is decided by extra time / penalties – single game (DFB-Pokal) and two legs (Champions League)
for (const cup of [w.cups.find((c) => c.name === 'DFB-Pokal'), w.cups.find((c) => c.name === 'Champions League')]) {
  const t = cup.rounds.flatMap((r) => r.ties || []).find((x) => x.fixtures.length === (cup.name === 'DFB-Pokal' ? 1 : 2));
  ok(t, cup.name + ': Duell gefunden');
  const f = t.fixtures[t.fixtures.length - 1];
  delete t.winner; delete f.extra; delete f.pens; delete f.winner;
  for (const x of t.fixtures) { x.hg = 1; x.ag = 1; }
  resolveCupFixture(w, f, newRng(w), { et: [0, 0], pens: true });
  ok(t.winner === t.a && f.pens && /i\. E\./.test(f.extra) && f.winner === t.a, cup.name + ': Elfmeterschießen nach Gleichstand');
  delete t.winner; delete f.extra; delete f.pens; delete f.winner;
  resolveCupFixture(w, f, newRng(w), { et: [0, 1], pens: null });
  ok(t.winner === t.b && !f.pens && /n\. V\./.test(f.extra), cup.name + ': Entscheidung in der Verlängerung');
}
ok(cupById(w, w.cups[0].id) === w.cups[0], 'cupById');
console.log(`v1301 ok – ${ties} Duelle, ${level} per Elfmeterschießen entschieden`);
