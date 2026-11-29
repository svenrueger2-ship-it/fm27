// v9.0 Akademie 2.0: academy levels (NLZ certification), a youth coaching team by age group,
// boarding school effects, invitational youth tournaments, a loan plan for young pros and
// mentoring of U19 talents by experienced pros.
import { clamp } from '../core/rng.js';
import { money } from '../core/fmt.js';
import { youthPlayers } from './youth.js';
import { loanOutOffers, acceptLoanOut } from './players.js';
import { windowInfo } from './transfers.js';

export const LEVELS = {
  1: { name: 'Jugendabteilung', stars: '', desc: 'Ehrenamtliche Trainer, ein Rasenplatz.' },
  2: { name: 'Leistungszentrum', stars: '★', desc: 'Hauptamtliche Trainer, eigene Trainingsplätze.' },
  3: { name: 'Nachwuchsleistungszentrum', stars: '★★', desc: 'DFB-zertifiziert: Sportpsychologe, Schulkooperation.' },
  4: { name: 'Top-NLZ', stars: '★★★', desc: 'Internationale Scouting-Netzwerke, bessere Jahrgänge.' },
  5: { name: 'Elite-Akademie', stars: '★★★★', desc: 'Weltklasse-Ausbildung – Juwelen kommen von selbst.' },
};
export const COACH_SLOTS = {
  u19: { name: 'U19-Cheftrainer', icon: '🧢', desc: 'Entwicklung der 17- bis 19-Jährigen', fits: (p) => p.age >= 17 },
  u17: { name: 'U17-Trainer', icon: '🎽', desc: 'Grundlagen für die Jüngsten (bis 16)', fits: (p) => p.age <= 16 },
  tw: { name: 'Torwarttrainer Jugend', icon: '🧤', desc: 'Nur für Nachwuchs-Torhüter – dafür stark', fits: (p) => p.pos === 'TW', mul: 1.6 },
  athletik: { name: 'Athletiktrainer', icon: '🏃', desc: 'Kleiner Bonus für alle, weniger Verletzungen', fits: () => true, mul: 0.5 },
};
const FIRST = ['Marcel', 'Dennis', 'Sascha', 'Timo', 'Björn', 'Uwe', 'Ingo', 'Carsten', 'Heiko', 'Sven', 'René', 'Mirko', 'Patrick', 'Enrico'];
const LAST = ['Kuntz', 'Bremer', 'Tietz', 'Möller', 'Jäger', 'Sommer', 'Frey', 'Lange', 'Ott', 'Wirth', 'Hesse', 'Kraus', 'Sauer', 'Barth'];
export const MAX_YOUTH_MENTORS = 3;
export const TOURNAMENTS = [
  { id: 'halle', week: 17, name: 'Internationaler Hallen-Cup', icon: '🏟️', minLvl: 1, fee: 15000, size: 8 },
  { id: 'pfingst', week: 29, name: 'Internationales Pfingstturnier', icon: '🌍', minLvl: 2, fee: 40000, size: 8 },
  { id: 'nextgen', week: 23, name: 'Next-Generation-Trophy', icon: '🏆', minLvl: 4, fee: 90000, size: 16 },
];

const makeCoach = (rng, slot, q, f = 1) => ({ slot, name: `${rng.pick(FIRST)} ${rng.pick(LAST)}`, q, wage: Math.round((25000 + q * q * 22000) * f / 1e3) * 1e3 });
const wf = (world) => { const c = world.clubs[world.userClubId]; const tier = world.leagues.find((l) => l.id === c?.leagueId)?.tier ?? 1; return (c?.women ? 0.25 : 1) * (tier === 1 ? 1 : tier === 2 ? 0.6 : 0.35); };

export function ensureAcademy(world, rng) {
  if (world.academy) return world.academy;
  const r = rng || { pick: (a) => a[Math.floor(Math.random() * a.length)] };
  const lvl = world.clubs[world.userClubId]?.facilities?.youth ?? 2;
  world.academy = { coaches: { u19: makeCoach(r, 'u19', clamp(lvl - 1, 1, 3), wf(world)), u17: makeCoach(r, 'u17', clamp(lvl - 1, 1, 3), wf(world)) }, mentors: {}, loanPlan: {}, tourneys: [], join: { halle: true, pfingst: true, nextgen: true }, trophies: [] };
  return world.academy;
}
export const academyWages = (world) => Object.values(world.academy?.coaches || {}).reduce((s, c) => s + (c?.wage || 0), 0);
export const levelOf = (club) => LEVELS[clamp(club.facilities?.youth ?? 2, 1, 5)];

export function coachCandidates(world, rng, slot) {
  const A = ensureAcademy(world, rng), cur = A.coaches[slot]?.q || 0;
  return [cur + 1, cur + 2, Math.max(1, cur)].filter((q, i, a) => q <= 5 && a.indexOf(q) === i).map((q) => ({ ...makeCoach(rng, slot, q, wf(world)), fee: Math.round(q * q * 30000 * wf(world) / 1e3) * 1e3 }));
}
export function hireCoach(world, cand) {
  const club = world.clubs[world.userClubId], A = ensureAcademy(world);
  if (club.budget < cand.fee) return { ok: false, msg: 'Nicht genug Budget.' };
  club.budget -= cand.fee;
  club.finance?.ledger.unshift({ season: world.season, week: world.week + 1, rows: [{ key: 'wages', label: `${COACH_SLOTS[cand.slot].name} ${cand.name}`, amount: -cand.fee }], net: -cand.fee });
  A.coaches[cand.slot] = { slot: cand.slot, name: cand.name, q: cand.q, wage: cand.wage };
  return { ok: true, msg: `${cand.name} ist neuer ${COACH_SLOTS[cand.slot].name}.` };
}
export function fireCoach(world, slot) { const A = ensureAcademy(world); delete A.coaches[slot]; }

/** Development multiplier per U19 player from coaches, boarding school and mentor. */
export function youthBoosts(world) {
  const A = ensureAcademy(world), club = world.clubs[world.userClubId], out = {};
  for (const p of youthPlayers(world)) {
    let f = 1;
    for (const [slot, c] of Object.entries(A.coaches)) if (c && COACH_SLOTS[slot]?.fits(p)) f += (c.q - 2) * 0.06 * (COACH_SLOTS[slot].mul || 1);
    const m = world.players[A.mentors[p.id]];
    if (m && m.clubId === club.id) f += 0.1 + (m.professionalism - 60) / 500 + (m.pos === p.pos ? 0.06 : 0);
    if (p.tourneyBoost > 0) f += 0.12;
    out[p.id] = clamp(f, 0.75, 1.6);
  }
  return out;
}

/** Weekly: mentors pass on professionalism, loan plan in the transfer window, tournaments. */
export function weeklyAcademy(world, rng) {
  if (!world.youth || world.userClubId == null) return;
  const A = ensureAcademy(world, rng), club = world.clubs[world.userClubId];
  for (const p of youthPlayers(world)) if (p.tourneyBoost > 0) p.tourneyBoost--;
  for (const [yid, mid] of Object.entries(A.mentors)) {
    const y = world.players[yid], m = world.players[mid];
    if (!y || !m || !world.youth.includes(+yid) || m.clubId !== club.id) { delete A.mentors[yid]; continue; }
    if (rng.chance(0.07) && y.professionalism < m.professionalism) y.professionalism++;
  }
  // loan plan: during a window the youth coordinator places planned players where they will play
  if (windowInfo(world).open && world.week % 2 === 0) {
    for (const [id, on] of Object.entries(A.loanPlan)) {
      const p = world.players[id];
      if (!on || !p || p.loan || p.clubId !== club.id || !club.squad.includes(+id)) { if (!p || p.clubId !== club.id) delete A.loanPlan[id]; continue; }
      const r = loanOutOffers(world, +id, rng);
      if (!r.ok) continue;
      const best = r.offers.filter((o) => o.kind !== 'obligation').sort((a, b) => world.clubs[b.club].rep - world.clubs[a.club].rep)[0];
      if (best) { acceptLoanOut(world, +id, best); A.loanPlan[id] = false; (world.news ||= []).unshift({ season: world.season, week: world.week, text: `🎓 Leihplan umgesetzt: ${p.lastName} sammelt Spielpraxis bei ${world.clubs[best.club].name}.` }); }
    }
  }
  const T = TOURNAMENTS.find((t) => t.week === world.week);
  if (T) playTournament(world, rng, T);
}

function playTournament(world, rng, T) {
  const A = ensureAcademy(world), club = world.clubs[world.userClubId], lvl = club.facilities?.youth ?? 2;
  if (lvl < T.minLvl || A.join[T.id] === false) return null;
  const ys = youthPlayers(world).sort((a, b) => b.ovr - a.ovr);
  if (ys.length < 7) return null;
  const mine = ys.slice(0, 11).reduce((s, p) => s + p.ovr, 0) / Math.min(11, ys.length);
  const pool = Object.values(world.clubs).filter((c) => c.id !== club.id && !c.women && Math.abs((c.rep || 50) - club.rep - (T.id === 'nextgen' ? 8 : 0)) < 22).sort(() => rng.next() - 0.5).slice(0, T.size - 1);
  let field = [{ id: club.id, s: mine }, ...pool.map((c) => ({ id: c.id, s: 30 + c.rep * 0.22 + (c.facilities?.youth ?? 2) * 2.2 + rng.normal(0, 2.5) }))];
  let round = 0; const path = [];
  while (field.length > 1) {
    const next = [];
    for (let i = 0; i < field.length; i += 2) {
      const a = field[i], b = field[i + 1]; if (!b) { next.push(a); continue; }
      const pa = clamp(0.5 + (a.s - b.s) / 18, 0.12, 0.88), aw = rng.chance(pa);
      const w = aw ? a : b;
      if (a.id === club.id || b.id === club.id) path.push({ opp: (a.id === club.id ? b : a).id, won: w.id === club.id, ga: aw === (a.id === club.id) ? rng.int(1, 3) : rng.int(0, 1), gb: aw === (a.id === club.id) ? rng.int(0, 1) : rng.int(1, 3) });
      next.push(w);
    }
    field = next; round++;
    if (!field.some((f) => f.id === club.id)) break;
  }
  const rounds = Math.log2(T.size), won = field.length === 1 && field[0].id === club.id;
  const reached = path.filter((x) => x.won).length;
  const place = won ? 1 : reached === rounds - 1 ? 2 : reached === rounds - 2 ? 'Halbfinale' : 'Vorrunde';
  club.budget -= T.fee;
  const mvp = ys[Math.floor(rng.next() * Math.min(4, ys.length))];
  // exposure: tournament minutes help development and morale; a title adds reputation
  for (const p of ys.slice(0, 14)) { p.morale = clamp((p.morale ?? 60) + (won ? 8 : reached ? 3 : -2), 0, 100); if (rng.chance(0.4 + reached * 0.15)) p.tourneyBoost = 4; } // ~4 weeks of faster development
  if (won) { club.rep = Math.min(99, club.rep + (T.id === 'nextgen' ? 1 : 0.4)); A.trophies.unshift({ season: world.season, name: T.name }); }
  const res = { season: world.season, id: T.id, name: T.name, icon: T.icon, place, won, path, mvp: mvp?.id, mvpName: mvp ? `${mvp.firstName} ${mvp.lastName}` : null };
  A.tourneys = [res, ...A.tourneys].slice(0, 12);
  (world.news ||= []).unshift({ season: world.season, week: world.week, text: `${T.icon} ${T.name}: Deine U19 ${won ? 'gewinnt das Turnier! 🏆' : place === 2 ? 'wird Zweiter.' : place === 'Halbfinale' ? 'scheitert im Halbfinale.' : 'scheidet früh aus.'}${mvp && reached ? ` Bester Spieler: ${mvp.lastName}.` : ''} (Reisekosten ${money(T.fee)})` });
  return res;
}

export function setYouthMentor(world, yid, mid) {
  const A = ensureAcademy(world);
  if (!mid) { delete A.mentors[yid]; return { ok: true }; }
  if (!A.mentors[yid] && Object.keys(A.mentors).length >= MAX_YOUTH_MENTORS) return { ok: false, msg: `Maximal ${MAX_YOUTH_MENTORS} Mentoren für die U19.` };
  A.mentors[yid] = +mid; return { ok: true };
}
export function toggleLoanPlan(world, id) { const A = ensureAcademy(world); A.loanPlan[id] = !A.loanPlan[id]; return A.loanPlan[id]; }
