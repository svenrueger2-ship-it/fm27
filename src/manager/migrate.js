import { CLUB_TITLES_DE } from '../data/clubInfoExtra.js';
import { registerCustomClubs } from '../data/customRegistry.js';
// Brings saves of older versions (and freshly generated worlds) up to the current data format.
import { RNG } from '../core/rng.js';
import { applyBirthdates } from '../data/births.js';
import { applyRealCoaches } from './clubAI.js';
import { REAL_FORM, REAL_INJURIES } from '../data/realNews.js';
import { addRealPlayers } from '../data/generator.js';
import { ensureEconomy } from './economy.js';
import { ensureTraining } from './training.js';
import { ensureTransferState } from './transfers.js';
import { CLUB_INFO } from '../data/clubInfo.js';
import { CLUB_FOUNDED } from '../data/clubInfoExtra.js';

export const WORLD_VERSION = 3;

export function migrateWorld(world) {
  applyBirthdates(world); // v7.0.6: real birth dates for real players
  for (const l of world.leagues || []) delete l._tv; // v8.0: TV cache is no longer saved
  if (!world.eco706) { // v7.0.6 economy patch: deflate inflated potentials in older saves once
    world.eco706 = true;
    for (const p of Object.values(world.players || {})) if (p.pot > 86) p.pot = Math.max(p.ovr, Math.round(86 + (p.pot - 86) * 0.5));
    // AI clubs ruined by the old wage bug (free agents with star salaries) are restructured once
    for (const c of Object.values(world.clubs || {})) {
      if (c.nation || c.id === world.userClubId || (world.hot?.humans || []).some((h) => h.clubId === c.id || h.userClubId === c.id)) continue;
      const pl = (c.squad || []).map((id) => world.players?.[id]).filter(Boolean);
      const ww = pl.reduce((t, p) => t + (p.wage || 0), 0);
      if (c.wageBudget && ww > c.wageBudget * 1.1) { const k = (c.wageBudget * 1.0) / ww; for (const p of pl) if (!p.loan) p.wage = Math.max(p.women ? 3000 : 10000, Math.round((p.wage * k) / 1000) * 1000); }
      if (c.budget < 0) c.budget = Math.round(Math.max(0, (c.wageBudget || 0) * 0.1) / 1e4) * 1e4;
      if (c.transferBudget != null && c.transferBudget > Math.max(0, c.budget)) c.transferBudget = Math.max(0, c.budget);
    }
  }
  for (const p of Object.values(world.players || {})) if (p.photo) delete p.photo; // v7.0.5: own uploaded photos removed – only the built-in real photos are shown
  registerCustomClubs(world);
  applyRealCoaches(world); // v9.0.7
  addRealPlayers(world); // v9.0.7: players from the sportschau squad pages that were missing
  if (!world.titlesDE110) { // v11.0: real German championship counts for existing saves
    world.titlesDE110 = true;
    for (const c of Object.values(world.clubs)) if (c.info && c.info.titles == null && CLUB_TITLES_DE[c.short] != null) c.info.titles = CLUB_TITLES_DE[c.short];
  }
  if (!world.realForm91) { // v9.1: real form of the clubs (end of November 2026) for new careers
    world.realForm91 = true;
    if (world.season === 2026 && !(world.week > 0)) for (const c of Object.values(world.clubs)) {
      const v = REAL_FORM[c.short]; if (!v) continue;
      for (const id of c.squad) { const p = world.players[id]; if (!p) continue; p.morale = Math.max(5, Math.min(99, (p.morale ?? 60) + v * 9)); p.form = Math.max(5, Math.min(99, (p.form ?? 50) + v * 7)); }
      if (v < 0 && c.ai) c.ai.pressure = Math.max(c.ai.pressure || 0, -v * 0.45);
    }
    if (world.season === 2026 && !(world.week > 0)) for (const p of Object.values(world.players)) { // v11.0 real injuries
      const inj = REAL_INJURIES[`${p.firstName} ${p.lastName}`.trim()];
      if (inj && p.clubId != null) { p.injury = Math.max(p.injury || 0, inj[0]); p.injuryText = inj[1]; }
    }
  }
  const rng = new RNG((world.seed || 1) + 99);
  for (const club of Object.values(world.clubs)) {
    const league = world.leagues.find((l) => l.id === club.leagueId);
    ensureEconomy(club, league);
    ensureTraining(club);
    if ((world.version || 1) < 2 && world.userClubId != null) club.wageBudget = Math.round(club.wageBudget * 1.75);
    club.loanedOut ||= [];
    club.history ||= [];
    club.info ||= { founded: CLUB_INFO[club.short]?.founded ?? CLUB_FOUNDED[club.short] ?? null, titles: CLUB_INFO[club.short]?.titles ?? null };
  }
  ensureTransferState(world);
  const oldSave = (world.version || 1) < 2 && world.userClubId != null;
  for (const p of Object.values(world.players)) {
    if (oldSave) p.wage = Math.round(Math.min(p.wage * 1.7, 8e6 + p.value * 0.08) / 1000) * 1000;
    if (p.releaseClause === undefined) p.releaseClause = rng.chance(0.25) ? Math.round((p.value * rng.range(1.7, 3)) / 1e5) * 1e5 : null;
    p.prog ||= {};
    p.career ||= [];
    p.moves ||= [];
    if (p.loan === undefined) p.loan = null;
  }
  world.version = WORLD_VERSION;
  return world;
}
