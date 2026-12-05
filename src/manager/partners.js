// v13.0 partner clubs: a human club can sign cooperation deals with smaller clubs at home or abroad.
// Partners take your young players on loan for free (full wage), develop them faster, tip you off about
// their best talents and sell to you cheaper. The yearly fee is paid up front and renewed at season end.
import { bookTransfer } from './economy.js';
import { news, ensureTransferState } from './transfers.js';
import { isHumanClub } from './hotseat.js';
import { clamp } from '../core/rng.js';

export const PARTNER_DEV = 1.25; // development bonus for players loaned to a partner
export const PARTNER_DISCOUNT = 0.85; // asking price factor for players of a partner club

const leagueOf = (world, c) => world.leagues.find((l) => l.id === c.leagueId);
export const maxPartners = (club) => (club.rep >= 80 ? 3 : 2);
export const partnersOf = (club) => (club.partners ||= []);
export const isPartnerOf = (world, partnerId, clubId) => world.clubs[partnerId]?.partnerOf === clubId;

/** Yearly fee for a partnership – bigger clubs as partners cost more, small users pay less. */
export function partnerFee(world, me, c) {
  const f = Math.pow(c.rep, 2) * 300 * clamp(me.rep / 70, 0.5, 1.4);
  return Math.max(1e5, Math.round(f / 5e4) * 5e4);
}

/** Possible partners: smaller AI clubs that are not tied to another club yet. */
export function partnerCandidates(world, me, n = 16) {
  const mine = new Set(partnersOf(me).map((x) => x.id));
  return Object.values(world.clubs)
    .filter((c) => c.ai && !c.nation && c.id !== me.id && !mine.has(c.id) && c.partnerOf == null && !c.women === !me.women && c.rep <= me.rep - 12 && c.leagueId !== me.leagueId && c.squad?.length) // no partners from your own league
    .map((c) => ({ c, score: (c.facilities?.youth ?? 2) * 4 + c.rep * 0.5 + (leagueOf(world, c)?.country === leagueOf(world, me)?.country ? 8 : 3) }))
    .sort((a, b) => b.score - a.score).slice(0, n).map((x) => x.c);
}

export function signPartner(world, me, clubId) {
  const c = world.clubs[clubId];
  if (!c || c.partnerOf != null) return { ok: false, msg: 'Dieser Verein hat schon einen Partner.' };
  if (partnersOf(me).length >= maxPartners(me)) return { ok: false, msg: `Mehr als ${maxPartners(me)} Partnervereine sind nicht möglich.` };
  const fee = partnerFee(world, me, c);
  if (me.budget < fee) return { ok: false, msg: 'Das Budget reicht nicht für die Partnerschaftsgebühr.' };
  bookTransfer(me, -fee, `Partnerschaft ${c.name}`, world);
  c.budget = Math.round((c.budget || 0) + fee);
  c.partnerOf = me.id;
  partnersOf(me).push({ id: c.id, since: world.season, tipWeek: world.week });
  news(world, `🤝 Neue Kooperation: ${c.name} wird Partnerverein (${Math.round(fee / 1e3).toLocaleString('de-DE')} Tsd. € pro Saison). Leihen dorthin sind kostenlos und fördern die Entwicklung.`);
  return { ok: true, msg: `${c.name} ist jetzt dein Partnerverein.` };
}

export function endPartner(world, me, clubId) {
  const c = world.clubs[clubId];
  me.partners = partnersOf(me).filter((x) => x.id !== clubId);
  me.partnerTips = (me.partnerTips || []).filter((t) => t.club !== clubId);
  if (c && c.partnerOf === me.id) delete c.partnerOf;
  if (c) news(world, `✂️ Die Partnerschaft mit ${c.name} ist beendet.`);
}

/** Loan offer from a partner club – always available while it has room in the squad. */
export function partnerLoanOffers(world, me, p) {
  return partnersOf(me).map((x) => world.clubs[x.id]).filter((c) => c && c.squad.length < 34 && p.age <= 30)
    .map((c) => ({ club: c.id, share: 1, fee: 0, kind: 'none', buy: null, apps: null, partner: true }));
}

/** Weekly: every four weeks each partner reports its most promising youngster. */
export function weeklyPartners(world, rng) {
  const me = world.clubs[world.userClubId];
  if (!me?.partners?.length) return;
  const tips = (me.partnerTips ||= []);
  for (const x of me.partners) {
    const c = world.clubs[x.id];
    if (!c || c.partnerOf !== me.id) continue;
    if (world.week - (x.tipWeek ?? 0) < 4) continue;
    x.tipWeek = world.week;
    const known = new Set(tips.map((t) => t.id));
    const best = c.squad.map((id) => world.players[id])
      .filter((p) => p && p.age <= 21 && !known.has(p.id) && !(p.loan && p.loan.from === me.id))
      .sort((a, b) => b.pot - a.pot)[0];
    if (!best || !rng.chance(0.85)) continue;
    tips.unshift({ id: best.id, club: c.id, season: world.season, week: world.week });
    ensureTransferState(world);
    if (!world.scouting.watch.includes(best.id)) world.scouting.watch.push(best.id);
    news(world, `🤝 Talent-Tipp von ${c.name}: ${best.firstName} ${best.lastName} (${best.pos}, ${best.age} J.) – steht jetzt auf deiner Beobachtungsliste, als Partner bekommst du ihn günstiger.`);
  }
  me.partnerTips = tips.slice(0, 12);
}

/** Season end: partners grow a little, the fee is renewed (or the deal ends if the money is missing). */
export function seasonPartners(world) {
  for (const me of Object.values(world.clubs)) {
    if (!me.partners?.length || !isHumanClub(world, me.id)) continue;
    for (const x of me.partners.slice()) {
      const c = world.clubs[x.id];
      if (!c || c.partnerOf !== me.id) { me.partners = me.partners.filter((y) => y !== x); continue; }
      c.rep = clamp(c.rep + 1, 1, me.rep - 3);
      const fee = partnerFee(world, me, c);
      if (me.budget < fee) { endPartner(world, me, c.id); continue; }
      bookTransfer(me, -fee, `Partnerschaft ${c.name} (Verlängerung)`, world);
      c.budget = Math.round((c.budget || 0) + fee);
    }
  }
}
