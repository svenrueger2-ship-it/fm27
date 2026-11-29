// v9.3 Award-Gala at the end of a season: the best of the user's league as golden award cards + team of the season.
import { esc, crest, portrait, coachFace } from './dom.js';
import { computeTable } from '../manager/season.js';
import { pitchGraphic } from './graphics.js';
import { seasonXI } from './screens/manager.js';

const fmt1 = (v) => v.toFixed(1).replace('.', ',');
export function galaAwards(w, L) {
  const all = L.clubIds.flatMap((id) => w.clubs[id].squad.map((pid) => w.players[pid])).filter((p) => p && p.stats.apps > 0);
  const val = (p) => p.stats.goals * 3 + p.stats.assists * 2 + (p.stats.rating > 0 ? (p.stats.rating - 6.5) * p.stats.apps * 0.9 : 0) + p.ovr * 0.15;
  const best = (arr, f) => arr.slice().sort((a, b) => f(b) - f(a))[0];
  const out = [];
  const potS = best(all.filter((p) => p.stats.apps >= 5), val);
  if (potS) out.push({ key: 'pots', title: 'Spieler der Saison', p: potS, line: `${potS.stats.goals} Tore · ${potS.stats.assists} Vorlagen${potS.stats.rating ? ` · Ø ${fmt1(potS.stats.rating)}` : ''}` });
  const top = best(all, (p) => p.stats.goals * 100 - p.stats.apps);
  if (top?.stats.goals) out.push({ key: 'goals', title: 'Torschützenkönig', p: top, line: `${top.stats.goals} Tore in ${top.stats.apps} Spielen` });
  const ast = best(all, (p) => p.stats.assists * 100 - p.stats.apps);
  if (ast?.stats.assists) out.push({ key: 'assists', title: 'Vorlagenkönig', p: ast, line: `${ast.stats.assists} Vorlagen` });
  const gk = best(all.filter((p) => p.pos === 'TW' && p.stats.apps >= 5), (p) => (p.stats.rating || 6.5) * 10 + p.ovr * 0.3);
  if (gk) out.push({ key: 'gk', title: 'Torhüter der Saison', p: gk, line: `${gk.stats.apps} Spiele${gk.stats.rating ? ` · Ø ${fmt1(gk.stats.rating)}` : ''}` });
  const tal = best(all.filter((p) => p.age <= 21 && p.stats.apps >= 3), (p) => val(p) + (p.pot - p.ovr) * 0.3);
  if (tal) out.push({ key: 'talent', title: 'Talent der Saison', p: tal, line: `${tal.age} Jahre · Potenzial ${tal.pot}` });
  // coach of the season: biggest gain of the final rank against the reputation ranking
  const t = computeTable(L), repRank = L.clubIds.slice().sort((a, b) => w.clubs[b].rep - w.clubs[a].rep);
  const gain = t.map((r, i) => ({ c: w.clubs[r.id], d: repRank.indexOf(r.id) - i + (i === 0 ? 3 : 0) })).sort((a, b) => b.d - a.d)[0];
  if (gain) { const c = gain.c; const name = c.id === w.userClubId ? (w.manager?.name && w.manager.name !== 'Manager' ? w.manager.name : 'Du') : c.ai?.coach?.name || 'Trainer'; out.push({ key: 'coach', title: 'Trainer der Saison', coach: name, club: c, line: `Platz ${t.findIndex((r) => r.id === c.id) + 1} mit ${c.short}` }); }
  return out;
}

// v10.0 the world stage: Golden Ball, Golden Boot and Coach of the Year across all men's top leagues
export function worldAwards(w, women = false) {
  const tops = w.leagues.filter((l) => l.tier === 1 && !!l.women === women);
  const all = tops.flatMap((L) => L.clubIds.flatMap((id) => w.clubs[id].squad.map((pid) => w.players[pid]))).filter((p) => p && p.stats.apps >= 5);
  if (!all.length) return [];
  const val = (p) => p.stats.goals * 3 + p.stats.assists * 2 + (p.stats.rating > 0 ? (p.stats.rating - 6.5) * p.stats.apps : 0) + p.ovr * 0.9 + (w.clubs[p.clubId]?.rep || 50) * 0.2;
  const ball = all.slice().sort((a, b) => val(b) - val(a));
  const boot = all.slice().sort((a, b) => b.stats.goals - a.stats.goals)[0];
  const champs = tops.map((L) => { const t = computeTable(L); return w.clubs[t[0].id]; }).sort((a, b) => b.rep - a.rep);
  const cc = champs[0];
  const out = [{ key: 'ball', title: women ? 'Weltfußballerin' : 'Goldener Ball', p: ball[0], line: `${ball[0].stats.goals} Tore · ${ball[0].stats.assists} Vorlagen · ${w.clubs[ball[0].clubId]?.short}`, podium: ball.slice(1, 3) }];
  if (boot?.stats.goals) out.push({ key: 'boot', title: 'Goldener Schuh', p: boot, line: `${boot.stats.goals} Tore – bester Torjäger aller Top-Ligen` });
  if (cc) out.push({ key: 'wcoach', title: 'Welttrainer', coach: cc.id === w.userClubId ? (w.manager?.name || 'Du') : cc.ai?.coach?.name || 'Trainer', club: cc, line: `Meister mit ${cc.short}` });
  return out;
}

export function galaHtml(w, L) {
  const aw = galaAwards(w, L);
  const wa = worldAwards(w, !!L.women);
  if (!aw.length) return '';
  const card = (a) => {
    const club = a.club || w.clubs[a.p?.clubId];
    const face = a.p ? portrait(a.p, club, 120) : coachFace(a.coach, 120) || `<span class="ct-init gala-init" style="--c1:${club.colors.primary}">${esc(a.coach.split(' ').map((x) => x[0]).join('').slice(0, 2))}</span>`;
    const mine = club?.id === w.userClubId;
    return `<div class="gala-card ${mine ? 'mine' : ''}" style="--c1:${club?.colors.primary || '#3a3358'}" ${a.p ? `data-p="${a.p.id}"` : ''}>
      <div class="gc-shine"></div><small>🏆 ${esc(a.title)}</small><div class="gc-face">${face}</div>
      <b>${esc(a.p ? `${a.p.firstName} ${a.p.lastName}`.trim() : a.coach)}</b><span>${club ? crest(club, 16) : ''} ${esc(club?.short || '')}</span><em>${esc(a.line)}</em>${mine ? '<i class="gc-mine">Dein Verein</i>' : ''}</div>`;
  };
  return `<div class="gala"><div class="gala-head"><span>✨</span><div><h3>Die Award-Gala der ${esc(L.name)}</h3><p class="muted">Die Besten der Saison ${w.season}/${String((w.season + 1) % 100).padStart(2, '0')} – gewählt von Redaktion, Trainern und Fans.</p></div></div>
    <div class="gala-grid">${aw.map(card).join('')}</div>
    ${wa.length ? `<div class="gala-head world"><span>🌍</span><div><h3>Die Weltbühne</h3><p class="muted">Die Besten aus allen Top-Ligen${wa[0].podium?.length ? ` – dahinter: ${wa[0].podium.map((p) => esc(`${p.firstName} ${p.lastName}`.trim())).join(' und ')}` : ''}.</p></div></div><div class="gala-grid world">${wa.map(card).join('')}</div>` : ''}
    <div class="card">${pitchGraphic(seasonXI(w, L), { title: 'Elf der Saison', sub: L.name, size: 54 })}</div></div>`;
}
