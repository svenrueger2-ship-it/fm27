// v9.0 Präsidenten- & Investoren-Modus: annual general meeting (Mitgliederversammlung) with the
// "Entlastung" vote and member motions, member votes on share sales (50+1), investor conditions
// that are checked every season, investor-related fan protests and the optional president role
// (the user is the elected president, an AI head coach runs the team and can be hired and fired).
import { clamp } from '../core/rng.js';
import { money } from '../core/fmt.js';
import { ensureMood, moodChange } from './events.js';
import { ensurePolitics, STYLES } from './politics.js';
import { ensureBiz } from './clubbiz.js';
import { computeTable } from './season.js';

export const AGM_WEEK = 14;
export const isPresident = (world) => world.mode === 'president';
const leagueOf = (w, c) => w.leagues.find((l) => l.id === c.leagueId);
const news = (w, text) => w.news?.unshift({ season: w.season, week: w.week, text });
const log = (P, w, text) => { P.log.unshift({ season: w.season, week: w.week, text }); P.log = P.log.slice(0, 30); };

/** 50+1 exceptions (Lex Leverkusen / Wolfsburg / Hoffenheim) and clubs outside Germany. */
export function rule50(world, club = world.clubs[world.userClubId]) {
  const L = leagueOf(world, club);
  if (L?.country !== 'DE') return { applies: false, label: 'Keine 50+1-Regel in diesem Land' };
  if (/Leverkusen|Wolfsburg|Hoffenheim/.test(club.name)) return { applies: false, exempt: true, label: '50+1-Ausnahme (Förderung seit über 20 Jahren)' };
  return { applies: true, label: 'Verein hält mindestens 50 % + 1 Stimme' };
}

export const MOTIONS = {
  ticket: { icon: '🎟️', text: 'Ticketpreise für die nächste Saison einfrieren', base: 66, fans: 3 },
  no50: { icon: '🛡️', text: 'Bekenntnis zu 50+1 in der Satzung – keine weiteren Anteilsverkäufe', base: 62, fans: 4, needs: (w) => rule50(w).applies },
  breite: { icon: '👟', text: 'Mehr Geld für Frauen-, Jugend- und Breitensport (0,5 Mio. € pro Saison)', base: 58, fans: 1 },
  fee: { icon: '💶', text: 'Mitgliedsbeitrag um 12 € erhöhen', base: 34, fans: -2 },
  stehplatz: { icon: '🧍', text: 'Stehplätze dauerhaft erhalten', base: 72, fans: 3 },
  ausgl: { icon: '🏢', text: 'Ausgliederung der Profiabteilung in eine Kapitalgesellschaft', base: 38, fans: -5, needs: (w) => rule50(w).applies && !ensureBiz(w).ausgliederung },
  invest: { icon: '🏦', text: 'Vorstand darf Gespräche mit Investoren führen', base: 42, fans: -3, needs: (w) => !ensureBiz(w).owner && !ensureBiz(w).no50 },
  ehren: { icon: '🎖️', text: 'Vereinslegenden zu Ehrenmitgliedern ernennen', base: 88, fans: 1 },
};

export function ensureAgm(world) {
  const P = ensurePolitics(world);
  P.agm ||= { season: null, motions: [], stance: {}, result: null, history: [] };
  P.approval ??= Math.round(clamp(ensureMood(world).fans * 0.6 + ensureMood(world).board * 0.4, 20, 85));
  return P.agm;
}

/** Called from weeklyPolitics: approval drift, AGM preparation and auto-resolution. */
export function weeklyAssembly(world, rng) {
  const club = world.clubs[world.userClubId]; if (!club) return;
  const P = ensurePolitics(world, rng), A = ensureAgm(world), M = ensureMood(world), B = ensureBiz(world, club);
  if (isPresident(world)) syncPresident(world);
  // approval of the club leadership among the members
  const target = M.fans * 0.55 + M.board * 0.3 + (club.budget < 0 ? -8 : 4) - (B.owner ? 6 : 0) - (world.fans?.protest ? 5 : 0) + 6;
  P.approval = clamp(Math.round((P.approval + (target - P.approval) * 0.08) * 10) / 10, 0, 100);
  // the AGM is announced two weeks before
  if (world.week === AGM_WEEK - 2 && A.season !== world.season) {
    const pool = Object.keys(MOTIONS).filter((k) => !MOTIONS[k].needs || MOTIONS[k].needs(world));
    const ms = [];
    while (ms.length < 3 && pool.length) ms.push(pool.splice(Math.floor(rng.next() * pool.length), 1)[0]);
    Object.assign(A, { season: world.season, motions: ms, stance: {}, result: null });
    news(world, `🏛️ Mitgliederversammlung in zwei Wochen: ${ms.length} Anträge stehen zur Abstimmung. Position beziehen unter „Verein → Politik“.`);
  }
  if (A.season === world.season && !A.result && world.week >= AGM_WEEK) holdAgm(world, rng);
}

export const agmPending = (world) => { const A = world.politics?.agm; return !!(A && A.season === world.season && !A.result && A.motions.length); };

export function setStance(world, key, v) { const A = ensureAgm(world); A.stance[key] = v; }

/** The meeting: Entlastung vote, then each motion. The user's stance moves undecided members. */
export function holdAgm(world, rng) {
  const club = world.clubs[world.userClubId], P = ensurePolitics(world, rng), A = ensureAgm(world), B = ensureBiz(world, club);
  if (A.result) return A.result;
  const pres = isPresident(world);
  const L = leagueOf(world, club), rank = computeTable(L).findIndex((r) => r.id === club.id) + 1;
  const sway = (P.approval - 50) / 6; // trusted leaders convince more members
  const ent = Math.round(clamp(P.approval + rng.range(-7, 7) + (club.budget < 0 ? -6 : 3), 8, 97));
  const votes = A.motions.map((k) => {
    const m = MOTIONS[k], st = A.stance[k] || 0; // 1 = dafür, -1 = dagegen
    const yes = Math.round(clamp(m.base + rng.range(-12, 12) + st * (8 + sway), 5, 95));
    const passed = yes > (k === 'ausgl' ? 75 : 50); // spin-offs need a 3/4 majority
    applyMotion(world, k, passed, club, B);
    if (st) P.approval = clamp(P.approval + ((st > 0) === passed ? 1.5 : -2.5), 0, 100);
    return { k, yes, passed, st };
  });
  const turnout = Math.round(clamp(B.members * (0.006 + rng.range(0, 0.006)), 120, 9000));
  const lines = [`Entlastung ${pres ? 'des Präsidiums (du)' : 'des Vorstands'}: ${ent} % Ja`];
  for (const v of votes) lines.push(`${MOTIONS[v.k].icon} ${MOTIONS[v.k].text}: ${v.yes} % – ${v.passed ? 'angenommen' : 'abgelehnt'}`);
  A.result = { season: world.season, ent, votes, turnout, rank };
  A.history = [A.result, ...(A.history || [])].slice(0, 6);
  if (ent < 50) {
    moodChange(world, pres ? 0 : -6, -2);
    if (pres) { P.noConfidence = (P.noConfidence || 0) + 1; if (P.nextElection > world.season) { P.nextElection = world.season; } }
    else P.presidentWeak = true;
  } else moodChange(world, 2, 1);
  const txt = `🏛️ Mitgliederversammlung (${turnout.toLocaleString('de-DE')} Mitglieder): ${lines.join(' · ')}.${ent < 50 ? pres ? ' Die Mitglieder verweigern dir die Entlastung – es gibt vorgezogene Neuwahlen am Saisonende!' : ' Der Vorstand wird nicht entlastet – der Präsident wackelt.' : ''}`;
  news(world, txt); log(P, world, txt);
  return A.result;
}

function applyMotion(world, k, ok, club, B) {
  if (!ok) { if (k === 'invest') B.no50 = true; return; }
  if (k === 'ticket') { club.ticketFreeze = { season: world.season + 1, price: club.finance?.ticketPrice || 30 }; }
  if (k === 'no50') { B.no50 = true; B.investorOffer = null; }
  if (k === 'breite') { club.budget -= 5e5; club.finance?.ledger.unshift({ season: world.season, week: world.week + 1, rows: [{ key: 'facilities', label: 'Breitensport-Förderung (Mitgliederbeschluss)', amount: -5e5 }], net: -5e5 }); moodChange(world, 0, 2); }
  if (k === 'fee') { B.fee = (B.fee || 72) + 12; B.members = Math.round(B.members * 0.97); }
  if (k === 'stehplatz') moodChange(world, 0, 3);
  if (k === 'ausgl') { B.ausgliederung = true; moodChange(world, 3, -4); }
  if (k === 'invest') { B.no50 = false; B.investorOpen = world.season; }
  if (k === 'ehren') moodChange(world, 0, 1);
}

/** Members vote on selling shares (only where 50+1 applies). Returns { ok, yes, text }. */
export function shareVote(world, offer, rng) {
  const club = world.clubs[world.userClubId], B = ensureBiz(world, club), P = ensurePolitics(world, rng);
  if (!rule50(world, club).applies) return { ok: true, yes: null };
  if (B.no50) return { ok: false, yes: 0, text: 'Die Satzung verbietet seit dem Mitgliederbeschluss weitere Anteilsverkäufe (Bekenntnis zu 50+1).' };
  const st = STYLES[P.president.style];
  let yes = 34 + (P.approval - 50) * 0.5 + (club.budget < 0 ? 16 : 0) + (B.ausgliederung ? 10 : -6) + (B.investorOpen ? 8 : 0) + (st.investor - 1) * 8 - offer.share * 0.35 - (world.fans?.ultras < 35 ? 6 : 0);
  yes = Math.round(clamp(yes + rng.range(-8, 8), 6, 92));
  const ok = yes > 50;
  const text = `🗳️ Außerordentliche Mitgliederversammlung zum Einstieg von ${offer.name} (${offer.share} %): ${yes} % Ja – ${ok ? 'genehmigt' : 'abgelehnt'}.`;
  news(world, text); log(P, world, text);
  if (!ok) moodChange(world, -3, 2);
  return { ok, yes, text };
}

/** Investor conditions: checked at the end of every season for minority and majority owners. */
export function seasonInvestor(world, rank, notes) {
  const club = world.clubs[world.userClubId], B = ensureBiz(world, club), O = B.owner;
  if (!O || O.majority) return; // majority owners are handled in seasonBiz
  const S = club.finance?.lastSeason || {}, inc = ['tickets', 'hospitality', 'sponsors', 'merch'].reduce((a, k) => a + Math.max(0, S[k] || 0), 0);
  let ok = true;
  if (/ersten 6/.test(O.demand)) ok = rank <= 6;
  else if (/Einnahmen/.test(O.demand)) { ok = !O.lastInc || inc >= O.lastInc * 1.03; O.lastInc = inc; }
  else if (/Junge/.test(O.demand)) ok = club.squad.map((id) => world.players[id]).filter((p) => p && p.age <= 21 && (p.stats?.apps || 0) >= 10).length >= 2;
  O.record = [...(O.record || []), ok ? '✅' : '❌'].slice(-5);
  if (ok) { O.strikes = 0; moodChange(world, 3, 0); notes.push(`🏦 Investor ${O.name} ist zufrieden: Ziel „${O.demand}“ erfüllt.`); return; }
  O.strikes = (O.strikes || 0) + 1;
  if (O.strikes >= 2) {
    const pay = Math.round(Math.max(1e6, (O.paid || 0) * 0.08) / 1e5) * 1e5; // demands a dividend
    club.budget -= pay;
    club.finance?.ledger.unshift({ season: world.season, week: world.week + 1, rows: [{ key: 'sponsors', label: `Ausgleichszahlung an ${O.name}`, amount: -pay }], net: -pay });
    moodChange(world, -12, -3);
    notes.push(`🏦 ${O.name} verfehlt sein Ziel zum zweiten Mal in Folge („${O.demand}“) und verlangt ${money(pay)} Ausgleichszahlung. Der Vorstand ist alarmiert.`);
  } else { moodChange(world, -6, 0); notes.push(`🏦 Investor ${O.name}: Ziel „${O.demand}“ verfehlt. Beim nächsten Mal wird es teuer.`); }
}

/** Fans react to a new investor: tennis balls and a long interruption at the next home game. */
export function investorProtest(world, offer) {
  const F = (world.fans ||= {});
  F.protest = { type: 'tennis', until: world.week + 2 };
  F.ultras = clamp((F.ultras ?? 60) - 10 - offer.share * 0.3, 0, 100);
  news(world, `🎾 Fanprotest gegen den Investoreneinstieg: Beim nächsten Heimspiel fliegen Tennisbälle und Schokotaler – das Spiel wird minutenlang unterbrochen.`);
}

// ------------------------------------------------------------------ president mode

/** Election when the user is the president: he stands for re-election against a challenger. */
export function presidentElection(world, rng) {
  const P = ensurePolitics(world, rng), M = ensureMood(world);
  const me = world.manager?.name || 'Du';
  let p = 0.42 + (P.approval - 50) / 90 + (M.fans - 50) / 200 - (P.noConfidence ? 0.1 : 0);
  const won = rng.chance(clamp(p, 0.08, 0.92));
  const pct = Math.round(clamp(50 + (won ? 1 : -1) * (Math.abs(p - 0.5) * 60 + rng.range(1, 9)), 51, 82));
  const rival = P.candidates?.[1]?.name || 'Herausforderer';
  P.noConfidence = 0; P.candidates = null; P.endorse = null; P.nextElection = world.season + 3;
  const txt = won ? `🗳️ Wiedergewählt! ${me} bleibt mit ${pct} % Präsident – ${rival} unterliegt.` : `🗳️ Abgewählt! ${rival} gewinnt mit ${pct} % die Präsidentschaftswahl. Deine Amtszeit endet.`;
  news(world, txt); P.log.unshift({ season: world.season, week: world.week, text: txt });
  if (won) moodChange(world, 10, 4);
  return { won, pct, rival };
}

/** In president mode the user *is* the president (name from his manager profile). */
export function syncPresident(world) {
  const P = ensurePolitics(world);
  if (!P.president.user) P.president = { name: world.manager?.name || 'Du', style: P.president.style, since: world.season, user: true };
  else P.president.name = world.manager?.name || P.president.name;
  return P.president;
}
/** President picks the club philosophy (once per season). */
export function setPhilosophy(world, style) {
  const P = ensurePolitics(world); syncPresident(world);
  if (P.philSeason === world.season) return { ok: false, msg: 'Die Vereinsphilosophie kann nur einmal pro Saison geändert werden.' };
  if (!STYLES[style]) return { ok: false };
  P.president.style = style; P.philSeason = world.season;
  moodChange(world, 0, STYLES[style].fans);
  return { ok: true, msg: `Neue Vereinsphilosophie: ${STYLES[style].name}` };
}
