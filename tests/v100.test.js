// v10.0: Ausgliederung on request, national team call-ups, world awards
import { generateWorld } from '../src/data/generator.js';
import { finishWeek, newRng, isUserSeasonOver } from '../src/manager/season.js';
import { ausgliederungInfo, requestAusgliederung, seekPartner, ensureAgm, holdAgm } from '../src/manager/assembly.js';
import { ensureBiz } from '../src/manager/clubbiz.js';
import { ensurePolitics } from '../src/manager/politics.js';
import { ensureNewsroom } from '../src/manager/newsroom.js';
const w = generateWorld(5);
const by = (s) => Object.values(w.clubs).find((c) => c.short === s);
w.userClubId = by('S04').id; if (ausgliederungInfo(w).done) throw new Error('S04 is e.V.'); const wb = generateWorld(9); wb.userClubId = Object.values(wb.clubs).find((c) => c.short === 'FCB').id; if (ausgliederungInfo(wb).done?.form !== 'AG') throw new Error('Bayern AG'); w.manager = { name: 'T' };
let I = ausgliederungInfo(w);
if (!I.needsVote || I.done) throw new Error('S04 should need a vote');
let r = requestAusgliederung(w, newRng(w), { form: 'AG', mode: 'agenda' }); console.log(r.text);
for (let i = 0; i < 16; i++) finishWeek(w, newRng(w));
const A = ensureAgm(w); console.log('agenda', A.motions, A.result?.votes?.map((v) => `${v.k}:${v.yes}`));
if (!A.motions.includes('ausgl')) throw new Error('ausgl not on agenda');
ensurePolitics(w).approval = 90; delete ensureBiz(w).ausglTried;
if (!ausgliederungInfo(w).done) { r = requestAusgliederung(w, newRng(w), { form: 'AG', mode: 'now' }); console.log(r.text); }
// England: board decision
const w2 = generateWorld(6); w2.userClubId = Object.values(w2.clubs).find((c) => c.short === 'ARS').id;
r = requestAusgliederung(w2, newRng(w2), { form: 'GmbH', mode: 'board' }); if (!r.passed || !ausgliederungInfo(w2).done) throw new Error('board decision failed');
r = seekPartner(w2, newRng(w2)); console.log('partner', r.text);
const nati = ensureNewsroom(w).articles.filter((a) => a.type === 'nati'); console.log('nati articles', nati.length, nati[0]?.title);
if (!nati.length) throw new Error('no national squad article');
console.log('v100 ok');
