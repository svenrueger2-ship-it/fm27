// v9.2: social-media style graphics – line-up on a pitch, podiums, award cards. Pure HTML/CSS built from game data
// and the real photos shipped with the game.
import { esc, crest, portrait, coachFace } from './dom.js';

const ROW = { TW: 0, IV: 1, LV: 1, RV: 1, DM: 2, ZM: 2, LM: 2, RM: 2, OM: 3, LA: 4, RA: 4, ST: 4 };
const XORD = { LV: 0, LM: 0, LA: 0, IV: 1, DM: 1, ZM: 1, OM: 1, ST: 1, RV: 2, RM: 2, RA: 2, TW: 1 };

/** Players on a pitch (TW at the bottom). items: [{ p, club, label? }] */
export function pitchGraphic(items, { title = '', sub = '', club = null, size = 58 } = {}) {
  const rows = [[], [], [], [], []];
  for (const it of items) rows[ROW[it.p.pos] ?? 2].push(it);
  for (const r of rows) r.sort((a, b) => (XORD[a.p.pos] ?? 1) - (XORD[b.p.pos] ?? 1));
  const used = rows.map((r, i) => [r, i]).filter(([r]) => r.length);
  const H = used.length;
  const spots = used.flatMap(([r], k) => r.map((it, j) => {
    const x = ((j + 1) / (r.length + 1)) * 100, y = 90 - (k / Math.max(1, H - 1)) * 78;
    const name = it.p.lastName || it.p.firstName;
    return `<div class="pg-spot" style="left:${x}%;top:${y}%">${portrait(it.p, it.club, size)}<b>${esc(name)}</b>${it.label != null ? `<em>${esc(String(it.label))}</em>` : ''}</div>`;
  }));
  const c1 = club?.colors?.primary || '#2b8a45';
  return `<div class="pitch-gfx" style="--c1:${c1}">
    <div class="pg-head">${club ? crest(club, 34) : ''}<div><b>${esc(title)}</b><small>${esc(sub)}</small></div></div>
    <div class="pg-field"><i class="pg-lines"></i>${spots.join('')}</div></div>`;
}

/** Podium of three: [{ p, club, value, unit }] */
export function podium(items, title) {
  const order = [items[1], items[0], items[2]].filter(Boolean);
  return `<div class="podium"><h4>${esc(title)}</h4><div class="pd-row">${order.map((it) => {
    const place = items.indexOf(it) + 1;
    return `<div class="pd pd-${place}" data-p="${it.p.id}">${portrait(it.p, it.club, place === 1 ? 104 : 80)}<b>${esc(it.p.firstName?.[0] ? it.p.firstName[0] + '. ' : '')}${esc(it.p.lastName)}</b><small>${crest(it.club, 14)} ${esc(it.club?.short || '')}</small><div class="pd-step"><span>${place}</span><strong>${esc(String(it.value))}</strong><em>${esc(it.unit)}</em></div></div>`;
  }).join('')}</div></div>`;
}

/** A coach tile: photo or initials, name, club */
export function coachTile(name, club, extra = '') {
  const face = coachFace(name, 46) || `<span class="ct-init" style="--c1:${club.colors.primary}">${esc(name.split(' ').map((x) => x[0]).slice(0, 2).join(''))}</span>`;
  return `<div class="coach-tile" data-club="${club.id}">${face}<span><b>${esc(name)}</b><small>${crest(club, 14)} ${esc(club.short)}${extra}</small></span></div>`;
}
