// v12.0 Statistik-Zentrale: player leaderboards plus home, away and form tables computed from the fixtures.
import { crest, esc, flag, pname, portrait } from './dom.js';

function splitTable(w, L, mode) {
  const rows = {};
  for (const id of L.clubIds) rows[id] = { id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 };
  const played = L.fixtures.flat().filter((m) => m.hg != null);
  const add = (id, gf, ga) => { const r = rows[id]; if (!r) return; r.p++; r.gf += gf; r.ga += ga; if (gf > ga) { r.w++; r.pts += 3; } else if (gf === ga) { r.d++; r.pts++; } else r.l++; };
  if (mode === 'form') {
    const last = {};
    for (const md of L.fixtures) for (const m of md) if (m.hg != null) { (last[m.h] ||= []).push([m.hg, m.ag]); (last[m.a] ||= []).push([m.ag, m.hg]); }
    for (const id in last) for (const [gf, ga] of last[id].slice(-5)) add(id, gf, ga);
  } else for (const m of played) { if (mode !== 'away') add(m.h, m.hg, m.ag); if (mode !== 'home') add(m.a, m.ag, m.hg); }
  return Object.values(rows).sort((a, b) => b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf);
}

export function statsCenter(w, L, mode = 'home') {
  const ps = L.clubIds.flatMap((cid) => w.clubs[cid].squad.map((id) => w.players[id])).filter(Boolean);
  const board = (title, list, val, unit) => `<div class="sc-board"><h4>${title}</h4>${list.length ? list.map((p, i) => `<div class="sc-row ${p.clubId === w.userClubId ? 'me' : ''}" data-p="${p.id}"><i>${i + 1}</i>${i === 0 ? portrait(p, w.clubs[p.clubId], 38) : crest(w.clubs[p.clubId], 18)}<span>${flag(p.nation)} ${esc(pname(p))}<small>${esc(w.clubs[p.clubId].short)} · ${p.pos}</small></span><b>${val(p)}</b><em>${unit}</em></div>`).join('') : '<p class="muted">Noch keine Daten.</p>'}</div>`;
  const top = (f, n = 8) => ps.filter((p) => f(p) > 0).sort((a, b) => f(b) - f(a)).slice(0, n);
  const pts = (p) => p.stats.goals + p.stats.assists;
  const rated = ps.filter((p) => p.stats.apps >= 3 && p.stats.rating > 0).sort((a, b) => b.stats.rating - a.stats.rating || b.stats.apps - a.stats.apps).slice(0, 8);
  const t = splitTable(w, L, mode);
  const totalGoals = L.fixtures.flat().filter((m) => m.hg != null).reduce((s, m) => s + m.hg + m.ag, 0), games = L.fixtures.flat().filter((m) => m.hg != null).length;
  const homeW = L.fixtures.flat().filter((m) => m.hg != null && m.hg > m.ag).length, draws = L.fixtures.flat().filter((m) => m.hg != null && m.hg === m.ag).length;
  const pct = (x) => (games ? Math.round((x / games) * 100) : 0);
  return `<div class="statc">
    <div class="sc-kpis"><div><b>${totalGoals}</b><small>Tore</small></div><div><b>${games ? (totalGoals / games).toFixed(2).replace('.', ',') : '–'}</b><small>Tore pro Spiel</small></div><div><b>${pct(homeW)} %</b><small>Heimsiege</small></div><div><b>${pct(draws)} %</b><small>Remis</small></div><div><b>${pct(games - homeW - draws)} %</b><small>Auswärtssiege</small></div></div>
    <div class="sc-boards">${board('🔥 Scorerpunkte', top(pts), pts, 'Pkt')}${board('🎯 Vorlagen', top((p) => p.stats.assists), (p) => p.stats.assists, 'Vorl.')}${board('⭐ Beste Ø Note', rated, (p) => p.stats.rating.toFixed(2).replace('.', ','), 'Note')}${board('🟨 Gelbe Karten', top((p) => p.stats.yellow), (p) => p.stats.yellow, 'Gelb')}</div>
    <div class="card sc-split"><div class="row-between"><h3>Tabellen-Check</h3><div class="tabs small">${[['home', '🏠 Heim'], ['away', '✈️ Auswärts'], ['form', '📈 Form (5 Spiele)']].map(([k, l]) => `<button data-sm="${k}" class="${k === mode ? 'active' : ''}">${l}</button>`).join('')}</div></div>
      <table class="tbl compact"><thead><tr><th>#</th><th>Verein</th><th>Sp</th><th>S</th><th>U</th><th>N</th><th>Tore</th><th>Pkt</th></tr></thead><tbody>
      ${t.map((r, i) => { const c = w.clubs[r.id]; return `<tr class="${c.id === w.userClubId ? 'me' : ''}" data-club="${c.id}"><td>${i + 1}</td><td class="nm">${crest(c, 18)} <span>${esc(c.name)}</span></td><td>${r.p}</td><td>${r.w}</td><td>${r.d}</td><td>${r.l}</td><td>${r.gf}:${r.ga}</td><td><b>${r.pts}</b></td></tr>`; }).join('')}</tbody></table></div></div>`;
}
