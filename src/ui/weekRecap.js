// v12.0 Wochenrückblick: after every simulated week a compact recap – your result, table movement,
// the round's results, injuries in your squad, the top story of the week and the next opponent.
import { computeTable, userFixture } from '../manager/season.js';
import { crest, esc, modal, money, portrait } from './dom.js';
import { saveSettings } from '../storage/db.js';

export function recapSnapshot(w) {
  const club = w.clubs[w.userClubId];
  const L = w.leagues.find((l) => l.id === club.leagueId);
  const t = computeTable(L);
  const rank = t.findIndex((r) => r.id === club.id) + 1;
  return {
    week: w.week, season: w.season, rank, pts: t[rank - 1]?.pts ?? 0, budget: club.budget,
    injured: new Set(club.squad.filter((id) => w.players[id]?.injury > 0)),
    arts: new Set((w.media?.articles || []).map((a) => a.id)),
  };
}

export function showWeekRecap(app, snap) {
  const w = app.world;
  if (!w || app.settings.weekRecap === false || w.season !== snap.season || w.week !== snap.week + 1) return;
  const club = w.clubs[w.userClubId];
  const L = w.leagues.find((l) => l.id === club.leagueId);
  const round = (L.fixtures[snap.week] || []).filter((m) => m.hg != null);
  if (!round.length) return;
  const t = computeTable(L);
  const rank = t.findIndex((r) => r.id === club.id) + 1;
  const row = t[rank - 1] || {};
  const my = round.find((m) => m.h === club.id || m.a === club.id);
  const delta = snap.week === 0 ? 0 : snap.rank - rank, first = snap.week === 0;
  let res = '';
  if (my) {
    const home = my.h === club.id, gf = home ? my.hg : my.ag, ga = home ? my.ag : my.hg;
    const k = gf > ga ? 'w' : gf === ga ? 'd' : 'l';
    const H = w.clubs[my.h], A = w.clubs[my.a];
    res = `<div class="wr-res wr-${k}"><span class="wr-tag">${k === 'w' ? 'SIEG' : k === 'd' ? 'REMIS' : 'NIEDERLAGE'}</span>
      <div class="wr-score">${crest(H, 54)}<b>${my.hg} : ${my.ag}</b>${crest(A, 54)}</div><small>${esc(H.name)} – ${esc(A.name)}</small></div>`;
  }
  const newInj = club.squad.map((id) => w.players[id]).filter((p) => p?.injury > 0 && !snap.injured.has(p.id));
  const healed = [...snap.injured].map((id) => w.players[id]).filter((p) => p && !(p.injury > 0) && p.clubId === club.id);
  const art = (w.media?.articles || []).find((a) => !snap.arts.has(a.id));
  const nf = userFixture(w);
  const opp = nf ? w.clubs[nf.h === club.id ? nf.a : nf.h] : null;
  const oppRank = opp ? t.findIndex((r) => r.id === opp.id) + 1 : 0;
  const scorers = round.reduce((s, m) => s + m.hg + m.ag, 0);
  const lo = Math.max(0, Math.min(rank - 3, t.length - 5)), mini = t.slice(lo, lo + 5);
  const m = modal(`<div class="wrecap" style="--c1:${club.colors.primary}">
    <div class="wr-head"><small>📅 Wochenrückblick · ${snap.week + 1}. Spieltag ${esc(L.name)}</small><h3>Deine Woche in 30 Sekunden</h3></div>
    <div class="wr-top">${res}
      <div class="wr-rank"><small>Tabellenplatz</small><b>${rank}.</b><span class="${delta > 0 ? 'up' : delta < 0 ? 'down' : ''}">${delta > 0 ? `▲ ${delta}` : delta < 0 ? `▼ ${-delta}` : first ? '🏁 Saisonstart' : '● gehalten'}</span><small>${row.pts} Punkte · ${row.gf}:${row.ga}</small></div>
      <div class="wr-mini">${mini.map((r, i) => `<div class="${r.id === club.id ? 'me' : ''}"><i>${lo + i + 1}</i>${crest(w.clubs[r.id], 16)}<span>${esc(w.clubs[r.id].short)}</span><b>${r.pts}</b></div>`).join('')}</div></div>
    <div class="wr-grid">
      <div class="wr-box"><h4>⚽ Der Spieltag</h4><div class="wr-round">${round.slice(0, 9).map((x) => `<div class="${x === my ? 'me' : ''}">${crest(w.clubs[x.h], 16)}<span>${esc(w.clubs[x.h].short)}</span><b>${x.hg}:${x.ag}</b><span>${esc(w.clubs[x.a].short)}</span>${crest(w.clubs[x.a], 16)}</div>`).join('')}</div><small class="muted">${scorers} Tore in ${round.length} Spielen</small></div>
      <div class="wr-box"><h4>🩹 Kader-Lage</h4>${newInj.length ? newInj.map((p) => `<div class="wr-p">${portrait(p, club, 34)}<span><b>${esc(p.lastName)}</b><small>${esc(p.injuryText || 'verletzt')} · ${p.injury} Wo.</small></span></div>`).join('') : '<p class="muted">Keine neuen Verletzungen.</p>'}
        ${healed.length ? `<p class="wr-ok">✅ Wieder fit: ${healed.map((p) => esc(p.lastName)).join(', ')}</p>` : ''}
        <p class="muted">Kontostand ${money(club.budget)}${club.budget !== snap.budget ? ` (${club.budget > snap.budget ? '+' : ''}${money(club.budget - snap.budget)})` : ''}</p></div>
      <div class="wr-box">${art ? `<h4>📰 Schlagzeile</h4><button class="wr-art" data-goto2="media"><small>${esc(art.paper || '')}</small><b>${esc(art.title)}</b><span class="muted">${esc(art.lead || '')}</span></button>` : '<h4>📰 Schlagzeile</h4><p class="muted">Ruhige Woche in der Presse.</p>'}
        ${opp ? `<h4>🔜 Nächster Gegner</h4><div class="wr-next">${crest(opp, 40)}<span><b>${esc(opp.name)}</b><small>${nf.h === club.id ? 'Heimspiel' : 'Auswärtsspiel'} · Tabellenplatz ${oppRank}</small></span></div>` : ''}</div>
    </div>
    <div class="row-actions center"><button class="btn ghost" id="wr-off">Nicht mehr anzeigen</button><button class="btn primary" id="wr-ok">Weiter</button></div></div>`, { wide: true });
  m.el.querySelector('#wr-ok').onclick = () => m.close();
  m.el.querySelector('#wr-off').onclick = () => { app.settings.weekRecap = false; saveSettings(app.settings); m.close(); };
  m.el.querySelector('[data-goto2]')?.addEventListener('click', () => { m.close(); app.go('media'); });
}
