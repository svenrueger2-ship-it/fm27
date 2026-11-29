// v9.0 Deadline Day live: the last day of every transfer window runs hour by hour (09:00 → 24:00).
// Every hour: AI deals (panic buys with a premium in the evening), late offers for the user's players,
// agent calls with short-lived discounts and a rumour mill. At midnight the window closes and the papers
// print the balance of the day.
import { windowInfo, transferAvail, askingPrice, contractDemand, makeBid, signPending, ensureTransferState, wageRoom, searchMarket, estimate } from './transfers.js';
import { aiMarket, squadNeeds, clubWants } from './clubAI.js';
import { isDeadlineDay, rollRumours } from './events.js';
import { deadlineKey } from './deadlineKey.js';
import { money } from '../core/fmt.js';
import { genderOk } from './gender.js';
import { deadlineArticle as deadlineArticleNR } from './newsroom.js';

export const DL_START = 9, DL_END = 24;
const nm = (p) => `${p.firstName} ${p.lastName}`.trim();

/** Deadline Day is today (last week of an open window) and not yet over for this window. */
export function deadlineToday(world) {
  if (world.userClubId == null || world.mode === 'wm') return false;
  const w = windowInfo(world);
  return isDeadlineDay(w) && !(world.deadline?.key === deadlineKey(world) && world.deadline.done);
}
export function ensureDeadline(world) {
  const key = deadlineKey(world);
  if (world.deadline?.key !== key) {
    const me = world.clubs[world.userClubId];
    world.deadline = { key, window: windowInfo(world).name, hour: DL_START, done: false, feed: [], calls: [], deals: [], mine: { in: [], out: [] }, startBudget: transferAvail(me), histLen: (world.transfer?.history || []).length };
    feed(world, 'info', `⏰ DEADLINE DAY – das ${windowInfo(world).name} schließt um Mitternacht. Die Telefone glühen.`);
  }
  return world.deadline;
}
function feed(world, type, text, extra = {}) {
  const D = world.deadline;
  D.feed.unshift({ hour: D.hour, type, text, ...extra });
  if (D.feed.length > 120) D.feed.length = 120;
}

// newly completed transfers (from the history) go into the ticker
function collectDeals(world) {
  const D = world.deadline, H = world.transfer?.history || [];
  const fresh = H.slice(0, Math.max(0, H.length - D.histLen));
  D.histLen = H.length;
  for (const h of fresh.reverse()) {
    const from = h.from != null ? world.clubs[h.from] : null, to = world.clubs[h.to];
    if (!to) continue;
    const mine = to.id === world.userClubId || from?.id === world.userClubId;
    D.deals.push({ hour: D.hour, name: h.name, from: from?.short || null, to: to.short, fee: h.fee || 0, mine });
    if (mine) (to.id === world.userClubId ? D.mine.in : D.mine.out).push({ name: h.name, fee: h.fee || 0, club: (to.id === world.userClubId ? from?.short : to.short) || 'vereinslos' });
    const panic = D.hour >= 20 && (h.fee || 0) > 0;
    feed(world, 'deal', `${mine ? '⭐ ' : ''}✅ OFFIZIELL: ${h.name} ${from ? `von ${from.short} ` : 'ablösefrei '}zu ${to.name}${h.fee ? ` – ${money(h.fee)}` : ''}${panic ? ' (Panikkauf kurz vor Schluss!)' : ''}`, { mine });
  }
}

// an agent offers a player at a discount – valid only until the next full hour
function agentCall(world, rng) {
  const me = world.clubs[world.userClubId], D = world.deadline, T = ensureTransferState(world);
  const needs = squadNeeds(world, me);
  const need = needs[0];
  const budget = transferAvail(me);
  const pool = searchMarket(world, { pos: need?.pos || 'ALLE', minOvr: need ? Math.max(0, need.minOvr - 2) : 0, maxPrice: budget * 1.15, sort: 'ovr' })
    .filter((r) => r.p.clubId && !r.p.loan && genderOk(me, r.p) && !D.calls.some((c) => c.playerId === r.p.id)).slice(0, 12);
  if (!pool.length) return;
  const r = pool[Math.floor(rng.next() * pool.length)];
  const discount = Math.round(rng.range(0.1, 0.28) * 100) / 100;
  const fee = Math.round((r.price * (1 - discount)) / 1e4) * 1e4;
  T.pitches = (T.pitches || []).filter((x) => x.playerId !== r.p.id);
  T.pitches.push({ playerId: r.p.id, week: world.week, discount, agent: 'Deadline-Day-Anruf' });
  const club = world.clubs[r.p.clubId];
  const call = { id: (D.calls.at(-1)?.id || 0) + 1, playerId: r.p.id, fee, discount, until: D.hour + 1, state: 'open' };
  D.calls.push(call);
  feed(world, 'call', `📞 Berater-Anruf: ${nm(r.p)} (${r.p.pos}, ${r.est.exact ? r.p.ovr : `~${r.est.ovr}`}, ${r.p.age} J.) von ${club.short} – für ${money(fee)} statt ${money(r.price)} zu haben (−${Math.round(discount * 100)} %). Nur bis ${String(call.until).padStart(2, '0')}:00!`, { call: call.id });
}

/** The user accepts an agent call: bid at the discounted price and sign with the standard contract. */
export function acceptCall(world, callId) {
  const D = world.deadline, c = D?.calls.find((x) => x.id === callId);
  if (!c || c.state !== 'open' || D.hour >= c.until + 0) { if (c && c.state === 'open') c.state = 'expired'; return { ok: false, msg: 'Der Anruf ist vorbei – das Angebot gilt nicht mehr.' }; }
  const p = world.players[c.playerId], me = world.clubs[world.userClubId];
  const r = makeBid(world, c.playerId, c.fee);
  if (r.result !== 'accepted') { c.state = 'failed'; return { ok: false, msg: r.reason || 'Der Verein lehnt ab.' }; }
  const d = contractDemand(world, p, me);
  if (!wageRoom(world, me, d.wage)) { world.transfer.pending = null; c.state = 'failed'; return { ok: false, msg: `Das Gehaltsbudget reicht nicht für ${nm(p)}.` }; }
  const s = signPending(world, d.wage, Math.max(d.minY, Math.min(d.maxY, 3)));
  if (s && s.ok === false) { world.transfer.pending = null; c.state = 'failed'; return { ok: false, msg: s.msg }; }
  c.state = 'done';
  collectDeals(world);
  return { ok: true, msg: `🖊️ Unterschrieben! ${nm(p)} kommt für ${money(c.fee)}.` };
}
export function declineCall(world, callId) { const c = world.deadline?.calls.find((x) => x.id === callId); if (c && c.state === 'open') c.state = 'declined'; }

/** One hour passes. Returns false when the window has closed. */
export function deadlineTick(world, rng) {
  const D = ensureDeadline(world);
  if (D.done) return false;
  D.hour += 1;
  for (const c of D.calls) if (c.state === 'open' && D.hour > c.until) { c.state = 'expired'; }
  const late = D.hour >= 20, last = D.hour >= 23;
  // AI market of this hour
  world._dlPanic = late;
  try { aiMarket(world, rng, { n: last ? rng.int(3, 5) : late ? rng.int(2, 4) : rng.int(1, 2), panic: late }); } finally { delete world._dlPanic; }
  collectDeals(world);
  // late offers for the user's players (expire at midnight)
  const T = ensureTransferState(world), me = world.clubs[world.userClubId];
  if (rng.chance(late ? 0.45 : 0.25)) {
    const cands = me.squad.map((id) => world.players[id]).filter((p) => p && !p.loan && !T.offers.some((o) => o.playerId === p.id));
    const clubs = Object.values(world.clubs).filter((c) => c.id !== me.id && !c.nation && c.ai);
    for (let tries = 0; tries < 6 && cands.length; tries++) {
      const p = cands[Math.floor(rng.next() * cands.length)];
      const buyers = clubs.filter((c) => genderOk(c, p) && clubWants(world, c, p) >= 0.5 && transferAvail(c) > askingPrice(world, p) * 0.9 && c.squad.length < 30);
      if (!buyers.length) continue;
      const b = buyers[Math.floor(rng.next() * buyers.length)];
      const fee = Math.round((askingPrice(world, p) * rng.range(late ? 0.95 : 0.85, late ? 1.25 : 1.1)) / 1e4) * 1e4;
      T.offers.push({ id: T.nextId++, playerId: p.id, clubId: b.id, fee, week: world.week, countered: false, deadline: true });
      feed(world, 'offer', `📨 ${b.name} bietet ${money(fee)} für deinen ${p.pos} ${nm(p)}${late ? ' – Last-Minute-Angebot!' : ''}`, { offer: T.nextId - 1 });
      break;
    }
  }
  // agent calls and rumours
  if (rng.chance(late ? 0.5 : 0.35)) agentCall(world, rng);
  if (rng.chance(0.6)) {
    const before = (world.rumours || []).length ? world.rumours[0] : null;
    rollRumours(world, rng, 1);
    const r = world.rumours?.[0];
    if (r && r !== before) feed(world, 'rumour', `🗞️ Gerücht (${r.source}): ${r.name} soll vor einem Wechsel zu ${world.clubs[r.to]?.name || '?'} stehen.`);
  }
  if (D.hour === 18) feed(world, 'info', '🕕 Noch sechs Stunden. Jetzt wird es hektisch – erste Klubs zahlen Aufschläge.');
  if (D.hour === 22) feed(world, 'info', '🕙 Noch zwei Stunden! Faxgeräte laufen heiß, Berater stehen vor den Geschäftsstellen.');
  if (D.hour >= DL_END) finishDeadline(world);
  return !D.done;
}

/** Midnight: the window closes, open offers lapse, the papers print the balance. */
export function finishDeadline(world) {
  const D = ensureDeadline(world);
  if (D.done) return D;
  D.hour = DL_END; D.done = true;
  for (const c of D.calls) if (c.state === 'open') c.state = 'expired';
  const T = ensureTransferState(world);
  T.offers = T.offers.filter((o) => !o.deadline);
  const top = [...D.deals].sort((a, b) => b.fee - a.fee).slice(0, 5);
  const spent = D.mine.in.reduce((a, x) => a + x.fee, 0), earned = D.mine.out.reduce((a, x) => a + x.fee, 0);
  D.summary = { deals: D.deals.length, volume: D.deals.reduce((a, x) => a + x.fee, 0), top, spent, earned };
  feed(world, 'info', `🔒 00:00 – Das ${D.window} ist geschlossen. ${D.deals.length} Transfers am Deadline Day, Gesamtvolumen ${money(D.summary.volume)}.`);
  const me = world.clubs[world.userClubId];
  (world.news ||= []).unshift({ season: world.season, week: world.week + 1, text: `🔒 Deadline Day vorbei: ${D.deals.length} Transfers, größter Deal: ${top[0] ? `${top[0].name} zu ${top[0].to} (${money(top[0].fee)})` : 'keiner'}. ${me.short}: ${D.mine.in.length} Zugänge, ${D.mine.out.length} Abgänge.` });
  try { deadlineArticle(world, D); } catch { /* newsroom optional */ }
  return D;
}

function deadlineArticle(world, D) {
  const me = world.clubs[world.userClubId], s = D.summary, t = s.top[0];
  const verdict = D.mine.in.length && s.spent > 0 ? `${me.short} hat zugeschlagen: ${D.mine.in.map((x) => x.name).join(', ')} für zusammen ${money(s.spent)}.` : D.mine.out.length ? `${me.short} hat vor allem abgegeben: ${D.mine.out.map((x) => x.name).join(', ')} (${money(s.earned)}).` : `${me.short} blieb ruhig – kein Transfer am letzten Tag.`;
  const body = [
    `Bis kurz vor Mitternacht klingelten die Telefone: ${s.deals} Wechsel gingen am Deadline Day über die Bühne, das Gesamtvolumen lag bei ${money(s.volume)}.`,
    t ? `Der größte Deal: ${t.name} wechselt ${t.from ? `von ${t.from} ` : ''}zu ${t.to} – ${money(t.fee)}.${s.top[1] ? ` Dahinter: ${s.top.slice(1, 3).map((x) => `${x.name} (${x.to}, ${money(x.fee)})`).join(' und ')}.` : ''}` : 'Große Deals blieben diesmal aus.',
    verdict,
  ];
  deadlineArticleNR(world, { title: t ? `DEADLINE-DAY-WAHNSINN: ${t.name.split(' ').slice(-1)[0].toUpperCase()} FÜR ${money(t.fee).toUpperCase()}!` : 'Ein ruhiger Deadline Day', lead: `Die Bilanz des letzten Transfertags im ${D.window}.`, body });
}
