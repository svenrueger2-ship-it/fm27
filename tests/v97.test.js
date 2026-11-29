// v9.0.7: real coaches, missing real players, transfer & coach newspaper coverage
import { generateWorld } from '../src/data/generator.js';
import { finishWeek, isUserSeasonOver, newRng } from '../src/manager/season.js';
import { ensureStaff } from '../src/manager/staff.js';
import { ensureNewsroom } from '../src/manager/newsroom.js';
import { applyRealCoaches } from '../src/manager/clubAI.js';
const w = generateWorld(11);
const by = (s) => Object.values(w.clubs).find((c) => c.short === s);
w.userClubId = by('FCB').id; w.manager = { name: 'Test' };
ensureStaff(w, newRng(w));
if (by('BVB').ai.coach.name !== 'Niko Kovač') throw new Error('BVB coach ' + by('BVB').ai.coach.name);
if (w.staff.members.assistant.name !== 'Aaron Danks') throw new Error('assistant ' + w.staff.members.assistant.name);
const names = new Set(Object.values(w.players).map((p) => `${p.firstName} ${p.lastName}`));
for (const n of ['Leon Goretzka', 'Ethan Nwaneri', 'Klaus Gjasula', 'Tarek Buchmann']) if (!names.has(n)) throw new Error('missing ' + n);
if (!w.coachPool.some((c) => c.name === 'Antonio Conte')) throw new Error('free coaches missing');
// old save simulation
delete w.realCoaches97; by('RMA').ai.coach.name = 'Old Name'; applyRealCoaches(w);
if (by('RMA').ai.coach.name !== 'José Mourinho') throw new Error('migration');
let wk = 0; while (!isUserSeasonOver(w) && wk++ < 40) finishWeek(w, newRng(w));
const types = {}; for (const a of ensureNewsroom(w).articles) types[a.type] = (types[a.type] || 0) + 1;
console.log('articles', JSON.stringify(types), 'sackings', w.sackings || 0);
console.log('v97 ok');
