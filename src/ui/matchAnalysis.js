// v9.0 Match-Analyse: per-match data report after every engine match (3D or instant):
// xG timeline, heatmap, shot map, pass network, Zweikampfquote and the top values per player.
import { esc } from './dom.js';

const pct = (a, b) => (b ? Math.round((a / b) * 100) : 0);

function xgTimeline(teams) {
  const W = 320, H = 120, pad = 22, X = (m) => pad + (Math.min(95, m) / 95) * (W - pad - 6);
  const series = teams.map((T) => {
    const pts = [[0, 0]]; let c = 0;
    for (const s of [...T.analysis.shots].sort((a, b) => a.min - b.min)) { pts.push([s.min, c]); c += s.xg; pts.push([s.min, c]); }
    pts.push([95, c]); return { pts, total: c, T };
  });
  const max = Math.max(1, ...series.map((s) => s.total));
  const Y = (v) => H - 16 - (v / max) * (H - 30);
  const lines = series.map((s) => `<polyline points="${s.pts.map(([m, v]) => `${X(m).toFixed(1)},${Y(v).toFixed(1)}`).join(' ')}" fill="none" stroke="${s.T.kit?.primary || '#fff'}" stroke-width="2.2"/>`
    + s.T.analysis.shots.filter((x) => x.goal).map((g) => { const c = s.pts.find(([m]) => m === g.min); return `<circle cx="${X(g.min)}" cy="${Y(c ? c[1] : 0)}" r="3.4" fill="#ffd24a"><title>Tor ${esc(g.name)} ${g.min}'</title></circle>`; }).join('')).join('');
  const ticks = [0, 15, 30, 45, 60, 75, 90].map((m) => `<text x="${X(m)}" y="${H - 3}" font-size="8" text-anchor="middle" fill="currentColor" opacity=".55">${m}'</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" class="trend-svg ma-xg" preserveAspectRatio="xMidYMid meet"><line x1="${X(45)}" x2="${X(45)}" y1="6" y2="${H - 14}" stroke="currentColor" stroke-opacity=".15" stroke-dasharray="3 3"/>${ticks}${lines}</svg>`;
}

function players(T) {
  const rows = T.players.filter((p) => p.minuteIn != null).map((p) => ({ p, s: p.stats }));
  return `<div class="table-wrap"><table class="tbl small"><thead><tr><th>Spieler</th><th>Pässe</th><th>Quote</th><th>Schüsse</th><th>Zweik.</th><th>gew.</th><th>Note</th></tr></thead><tbody>
    ${rows.sort((a, b) => b.p.rating - a.p.rating).map(({ p, s }) => `<tr><td>${esc(p.data.lastName)} <small class="muted">${p.role}</small></td><td>${s.passes}</td><td>${pct(s.passesOk, s.passes)} %</td><td>${s.shots}</td><td>${s.duels || 0}</td><td>${pct(s.duelsWon || 0, s.duels || 0)} %</td><td><b>${Math.max(3, Math.min(10, p.rating)).toFixed(1)}</b></td></tr>`).join('')}</tbody></table></div>`;
}

/** Report card. ui = index of the user team (or 0 when spectating). */
export function matchAnalysisHtml(engine, ui = 0) {
  const T = engine.teams[ui < 0 ? 0 : ui], O = engine.teams[ui < 0 ? 1 : 1 - ui];
  const kpi = (l, a, b, f = (v) => v) => `<div class="ma-kpi"><b>${f(a)}</b><span>${l}</span><b>${f(b)}</b></div>`;
  const dq = (X) => pct(X.stats.duelsWon, X.stats.duels);
  // short data-driven verdict
  const notes = [];
  const xd = T.stats.xg - O.stats.xg, gd = T.score - O.score;
  if (xd > 0.8 && gd <= 0) notes.push('Mehr und bessere Chancen als der Gegner – die Chancenverwertung hat gefehlt.');
  else if (xd < -0.8 && gd >= 0) notes.push('Der Gegner hatte die besseren Chancen – das Ergebnis war glücklich.');
  else if (xd > 0.8) notes.push('Verdienter Sieg nach Chancen (xG).');
  if (dq(T) >= 56) notes.push(`Zweikämpfe dominiert (${dq(T)} %).`); else if (dq(T) <= 44) notes.push(`Zweikämpfe klar verloren (${dq(T)} %) – mehr Härte oder Pressing anpassen.`);
  if (pct(T.stats.passesOk, T.stats.passes) < pct(O.stats.passesOk, O.stats.passes) - 8) notes.push('Viele Fehlpässe – Tempo/Direktheit reduzieren könnte helfen.');
  return `<div class="card ma"><div class="row-between"><h3>📊 Match-Analyse</h3><div class="tabs small" id="ma-tabs">${[['xg', 'xG-Verlauf'], ['pl', 'Spielerdaten']].map(([k, l], i) => `<button data-ma="${k}" class="${i ? '' : 'active'}">${l}</button>`).join('')}</div></div>
    <div class="ma-kpis">${kpi('xG', T.stats.xg, O.stats.xg, (v) => v.toFixed(2))}${kpi('Zweikampfquote', dq(T), dq(O), (v) => v + ' %')}${kpi('Passquote', pct(T.stats.passesOk, T.stats.passes), pct(O.stats.passesOk, O.stats.passes), (v) => v + ' %')}${kpi('Schüsse aufs Tor', T.stats.onTarget, O.stats.onTarget)}</div>
    ${notes.length ? `<p class="small">🧠 ${notes.map(esc).join(' ')}</p>` : ''}
    <div id="ma-body" data-xg="1">${xgTimeline([T, O])}</div>
    <template data-k="pl">${players(T)}</template><template data-k="xg">${xgTimeline([T, O])}</template></div>`;
}
export function bindMatchAnalysis(root) {
  const card = root.querySelector('.ma'); if (!card) return;
  card.querySelectorAll('[data-ma]').forEach((b) => (b.onclick = () => {
    card.querySelectorAll('[data-ma]').forEach((x) => x.classList.toggle('active', x === b));
    card.querySelector('#ma-body').innerHTML = card.querySelector(`template[data-k="${b.dataset.ma}"]`).innerHTML;
  }));
}
