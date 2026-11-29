// v9.0 Akademie 2.0 screen: academy level, youth coaching team, U19 development & mentors,
// youth tournaments and the loan plan for young professionals.
import { esc, money, toast, modal, flag, pname, ratingClass, confirmDialog } from '../dom.js';
import { newRng } from '../../manager/season.js';
import { ensureYouth, youthPlayers } from '../../manager/youth.js';
import { ensureAcademy, LEVELS, levelOf, COACH_SLOTS, coachCandidates, hireCoach, fireCoach, youthBoosts, setYouthMentor, toggleLoanPlan, TOURNAMENTS, MAX_YOUTH_MENTORS, academyWages } from '../../manager/academy.js';

export function academyScreen(app, el) {
  const w = app.world, club = app.club;
  const draw = () => {
    if (!w.youth) ensureYouth(w, newRng(w));
    const A = ensureAcademy(w, newRng(w)), lvl = Math.min(5, Math.max(1, club.facilities?.youth ?? 2)), L = levelOf(club);
    const boost = youthBoosts(w), ys = youthPlayers(w).sort((a, b) => b.pot - a.pot);
    const pros = club.squad.map((id) => w.players[id]).filter((p) => p && p.age >= 26).sort((a, b) => b.professionalism - a.professionalism);
    const young = [...club.squad.map((id) => w.players[id]), ...(club.loanedOut || []).map((id) => w.players[id])].filter((p) => p && p.age <= 21);
    const internat = club.campus?.internat || 0;
    el.innerHTML = `<div class="page"><div class="page-head"><h2>🎓 Akademie</h2><span class="muted">${esc(L.name)} ${L.stars} · Jugendtrainer ${money(academyWages(w))}/Saison</span></div>
      <div class="grid-2">
        <div class="card"><h3>🏫 Nachwuchsleistungszentrum</h3>
          <div class="ac-lvl">${[1, 2, 3, 4, 5].map((i) => `<div class="${i <= lvl ? 'on' : ''}" title="${esc(LEVELS[i].desc)}"><b>${i}</b><small>${esc(LEVELS[i].name)}</small></div>`).join('')}</div>
          <p class="small">${esc(L.desc)}${lvl < 5 ? ` Nächste Stufe: <b>${esc(LEVELS[lvl + 1].name)}</b> – bessere Jahrgänge und mehr Juwelen.` : ''}</p>
          <div class="kv"><span>🏠 Jugendinternat</span><b>${internat ? `Stufe ${internat}/3 · +${internat * 7} % Entwicklung` : 'nicht gebaut'}</b></div>
          <div class="row-actions"><button class="btn sm" onclick="window.ufm.go('campus')">🏗️ Campus ausbauen</button><button class="btn sm ghost" onclick="window.ufm.go('youth')">🌱 U19-Liga</button></div></div>
        <div class="card"><h3>👨‍🏫 Jugendtrainer-Team</h3>${Object.entries(COACH_SLOTS).map(([k, s]) => { const c = A.coaches[k]; return `<div class="ac-coach"><span>${s.icon}</span><div><b>${esc(s.name)}</b><small class="muted">${esc(s.desc)}</small>${c ? `<small>${esc(c.name)} ${'★'.repeat(c.q)} · ${money(c.wage)}/Saison</small>` : '<small class="bad">unbesetzt</small>'}</div>
          <div class="row-actions"><button class="btn sm" data-hire="${k}">${c ? 'Ersetzen' : 'Besetzen'}</button>${c ? `<button class="btn sm ghost" data-fire="${k}">✕</button>` : ''}</div></div>`; }).join('')}</div>
      </div>
      <div class="card table-wrap"><h3>🌱 U19-Talente · Entwicklung</h3><p class="small muted">Entwicklungstempo aus Jugendtrainern, Mentor und Turniererfahrung. Mentoren (max. ${MAX_YOUTH_MENTORS}) sind erfahrene Profis – sie geben Professionalität weiter.</p>
        <table class="tbl"><thead><tr><th>Talent</th><th>Pos</th><th>Alter</th><th>Stärke</th><th>seit Eintritt</th><th>Pot.</th><th>Tempo</th><th>Mentor</th></tr></thead><tbody>
        ${ys.map((p) => { const d = p.ovr0 != null ? p.ovr - p.ovr0 : null, f = boost[p.id] || 1; return `<tr><td>${flag(p.nation)} ${esc(pname(p))}${p.tourneyBoost ? ' <i class="tag b" title="Turniererfahrung: schnellere Entwicklung">🏆</i>' : ''}</td><td>${p.pos}</td><td>${p.age}</td><td><b class="${ratingClass(p.ovr)}">${p.ovr}</b></td><td>${d == null ? '–' : `<b class="${d > 0 ? 'good' : ''}">${d > 0 ? '+' : ''}${d}</b>`}</td><td>${p.pot}</td><td class="${f > 1.05 ? 'good' : f < 0.97 ? 'bad' : ''}">${Math.round(f * 100)} %</td>
          <td><select class="input sm" data-men="${p.id}"><option value="">–</option>${pros.map((m) => `<option value="${m.id}" ${A.mentors[p.id] === m.id ? 'selected' : ''}>${esc(m.lastName)} (${m.pos}, ${m.age})</option>`).join('')}</select></td></tr>`; }).join('') || '<tr><td colspan="8" class="muted">Keine Talente.</td></tr>'}</tbody></table></div>
      <div class="grid-2">
        <div class="card"><h3>🏆 Jugendturniere</h3>${TOURNAMENTS.map((t) => `<div class="kv"><span>${t.icon} ${esc(t.name)} <small class="muted">${t.week + 1}. Woche · ${money(t.fee)}${lvl < t.minLvl ? ` · ab NLZ-Stufe ${t.minLvl}` : ''}</small></span><b><label class="sw"><input type="checkbox" data-join="${t.id}" ${A.join[t.id] !== false ? 'checked' : ''} ${lvl < t.minLvl ? 'disabled' : ''}> Teilnehmen</label></b></div>`).join('')}
          ${A.tourneys.length ? `<h4>Ergebnisse</h4>${A.tourneys.slice(0, 6).map((r) => `<p class="small">${r.icon} ${r.season}/${String((r.season + 1) % 100).padStart(2, '0')} ${esc(r.name)}: <b>${r.won ? '🏆 Sieger' : r.place === 2 ? '🥈 Finale' : esc(String(r.place))}</b>${r.mvpName ? ` · ⭐ ${esc(r.mvpName)}` : ''}</p>`).join('')}` : '<p class="small muted">Turniere bringen Erfahrung (schnellere Entwicklung für einige Wochen), Moral – und mit Titeln etwas Renommee.</p>'}
          ${A.trophies.length ? `<p class="small">🏆 Titel: <b>${A.trophies.length}</b></p>` : ''}</div>
        <div class="card"><h3>🔁 Leihplan für junge Profis</h3><p class="small muted">Markierte Spieler (bis 21) verleiht dein Nachwuchskoordinator im nächsten Transferfenster an einen Verein, bei dem sie spielen.</p>
          ${young.map((p) => `<div class="kv"><span>${esc(pname(p))} <small class="muted">${p.pos} · ${p.age} J. · ${p.ovr}/${p.pot}</small></span><b>${p.loan ? `🔁 verliehen an ${esc(w.clubs[p.loan.to]?.short || '?')} · ${p.stats.apps} Sp.` : `<label class="sw"><input type="checkbox" data-lp="${p.id}" ${A.loanPlan[p.id] ? 'checked' : ''}> Verleihen</label>`}</b></div>`).join('') || '<p class="muted small">Keine Profis bis 21 Jahre im Kader.</p>'}</div>
      </div></div>`;
    el.querySelectorAll('[data-hire]').forEach((b) => (b.onclick = () => {
      const slot = b.dataset.hire, cands = coachCandidates(w, newRng(w), slot);
      const m = modal(`<h3>${COACH_SLOTS[slot].icon} ${esc(COACH_SLOTS[slot].name)}</h3><div class="sim-opts">${cands.map((c, i) => `<button class="btn" data-c="${i}"><b>${esc(c.name)} ${'★'.repeat(c.q)}</b><small>Ablöse ${money(c.fee)} · Gehalt ${money(c.wage)}/Saison</small></button>`).join('')}</div>`);
      m.el.querySelectorAll('[data-c]').forEach((x) => (x.onclick = () => { const r = hireCoach(w, cands[+x.dataset.c]); toast(r.msg); if (r.ok) { m.close(); app.autosave?.(); draw(); } }));
    }));
    el.querySelectorAll('[data-fire]').forEach((b) => (b.onclick = async () => { if (await confirmDialog('Trainer wirklich entlassen?')) { fireCoach(w, b.dataset.fire); draw(); } }));
    el.querySelectorAll('[data-men]').forEach((s) => (s.onchange = () => { const r = setYouthMentor(w, +s.dataset.men, s.value); if (!r.ok) toast(r.msg); draw(); }));
    el.querySelectorAll('[data-join]').forEach((c) => (c.onchange = () => { ensureAcademy(w).join[c.dataset.join] = c.checked; }));
    el.querySelectorAll('[data-lp]').forEach((c) => (c.onchange = () => { const on = toggleLoanPlan(w, +c.dataset.lp); toast(on ? 'Für eine Leihe vorgemerkt' : 'Leihplan entfernt', 1200); }));
  };
  draw();
}
