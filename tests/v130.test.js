// v13.0: partner clubs – signing, free loans with faster development, talent tips, discount, season renewal.
import { generateWorld } from '../src/data/generator.js';
import { finishWeek, endSeason, isUserSeasonOver, newRng } from '../src/manager/season.js';
import { RNG } from '../src/core/rng.js';
import { partnerCandidates, signPartner, partnersOf, partnerFee, endPartner } from '../src/manager/partners.js';
import { askingPrice } from '../src/manager/transfers.js';
import { loanOutOffers, acceptLoanOut } from '../src/manager/players.js';
const ok = (c, m) => { if (!c) throw new Error('FAIL ' + m); };
const w = generateWorld(5);
w.userClubId = w.leagues[0].clubIds[0];
const me = w.clubs[w.userClubId];
console.log('club id type', typeof me.id, me.name, 'rep', me.rep, 'budget', me.budget);
me.budget = Math.max(me.budget, 5e7);
const cands = partnerCandidates(w, me);
ok(cands.length >= 5, 'candidates');
ok(cands.every((c) => c.rep <= me.rep - 12 && c.ai && c.id !== me.id), 'candidate filter');
const c = cands[0], fee = partnerFee(w, me, c), before = me.budget;
const p0 = w.players[c.squad[0]], priceBefore = askingPrice(w, p0);
const r = signPartner(w, me, c.id);
ok(r.ok, 'sign ' + r.msg);
ok(me.budget === before - fee, 'fee booked');
ok(c.partnerOf === me.id && partnersOf(me).length === 1, 'state');
ok(askingPrice(w, p0) < priceBefore, 'discount ' + priceBefore + ' -> ' + askingPrice(w, p0));
ok(!signPartner(w, me, c.id).ok, 'no double');
// loan a youngster to the partner: offer must be free with full wage
w.week = 0; // transfer window open at season start
const young = me.squad.map((id) => w.players[id]).filter((p) => p.age <= 23).sort((a, b) => a.ovr - b.ovr)[0];
const lo = loanOutOffers(w, young.id, new RNG(3));
ok(lo.ok, 'loan offers ' + lo.msg);
const po = lo.offers.find((o) => o.partner);
ok(po && po.club === c.id && po.fee === 0 && po.share === 1, 'partner loan offer');
acceptLoanOut(w, young.id, po);
ok(young.loan.to === c.id, 'loaned');
let weeks = 0; while (!isUserSeasonOver(w) && weeks < 40) { finishWeek(w, new RNG(100 + weeks)); weeks++; }
ok((me.partnerTips || []).length >= 1, 'talent tips: ' + (me.partnerTips || []).length);
const budgetBefore = me.budget;
endSeason(w, newRng(w));
ok(partnersOf(me).length === 1, 'renewed');
ok(me.budget !== budgetBefore, 'renewal booked');
endPartner(w, me, c.id);
ok(c.partnerOf == null && partnersOf(me).length === 0, 'ended');
console.log('v130 ok · tips', (me.partnerTips || []).length, '· fee', fee, '· weeks', weeks);
