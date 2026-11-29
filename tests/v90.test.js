// v9.0: president mode, members' assembly, share vote, investor conditions; analyst & Moneyball.
import { generateWorld } from '../src/data/generator.js';
import { finishWeek, endSeason, isUserSeasonOver, newRng } from '../src/manager/season.js';
import { ensurePolitics } from '../src/manager/politics.js';
import { ensureAgm, shareVote, rule50 } from '../src/manager/assembly.js';
import { opponentReport } from '../src/manager/analysis.js';
import { ensureStaff } from '../src/manager/staff.js';
import { searchMarket } from '../src/manager/transfers.js';
import { ensureCareer } from '../src/manager/career.js';
const w = generateWorld(7);
w.userClubId = w.leagues[0].clubIds[3]; w.mode = 'president'; w.manager = { name: 'Test Präsident' };
ensureCareer(w); ensureStaff(w, newRng(w));
const club = w.clubs[w.userClubId];
console.log(club.name, rule50(w).label);
let agmSeen = 0;
for (let s = 0; s < 3; s++) {
  while (!isUserSeasonOver(w)) { finishWeek(w, newRng(w)); if (w.politics?.agm?.result?.season === w.season && !agmSeen) agmSeen = 1; }
  const A = ensureAgm(w);
  if (!A.result || A.result.season !== w.season) throw new Error('no AGM in season ' + w.season);
  console.log(`S${w.season} Entlastung ${A.result.ent}% · ${A.result.votes.map((v) => `${v.k}:${v.yes}`).join(' ')} · Zustimmung ${Math.round(w.politics.approval)} · Präsident ${w.politics.president.name}`);
  endSeason(w, newRng(w));
  if (ensureCareer(w).pendingSack) { console.log('abgewählt'); break; }
}
const P = ensurePolitics(w);
if (!P.president.user && !ensureCareer(w).pendingSack) throw new Error('president not synced');
w.clubs[w.userClubId].biz.no50 = false; const v = shareVote(w, { name: 'X', share: 20 }, newRng(w)); console.log('share vote', v.yes, v.ok);
const opp = w.leagues[0].clubIds.find((id) => id !== w.userClubId);
const R = opponentReport(w, opp); console.log('analyst', R.analyst, R.weak.map((x) => x.icon + ' ' + x.text));
if (!Array.isArray(R.weak)) throw new Error('weak missing');
const mb = searchMarket(w, { pos: 'ALLE', league: 'ALLE', sort: 'moneyball' });
console.log('moneyball top', mb.slice(0, 3).map((r) => `${r.p.lastName} ds=${r.ds} dpm=${r.dpm.toFixed(1)}`));
if (!mb.length || !(mb[0].dpm >= mb[1].dpm)) throw new Error('moneyball sort');
const AC = w.academy; console.log('academy', Object.keys(AC.coaches), 'turniere', AC.tourneys.map((t) => t.name + ':' + t.place).join(', '));
if (!AC || !AC.tourneys.length) throw new Error('no youth tournaments');
console.log('OK v9.0');
