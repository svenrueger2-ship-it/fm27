// v9.0 Deadline Day live screen: clock, countdown, ticker with deals, offers, agent calls and rumours.
import { esc, money, toast, crest } from '../dom.js';
import { newRng } from '../../manager/season.js';
import { ensureDeadline, deadlineTick, finishDeadline, acceptCall, declineCall, deadlineToday, DL_START, DL_END } from '../../manager/deadline.js';
import { transferAvail, respondOffer, windowInfo } from '../../manager/transfers.js';
import { weeklyWages } from '../../manager/economy.js';
import { playerModal } from './manager.js';

const hh = (h) => `${String(Math.min(h, 24) % 24).padStart(2, '0')}:00`;
const ICON = { deal: 'dd-deal', offer: 'dd-offer', call: 'dd-call', rumour: 'dd-rumour', info: 'dd-info' };

export function deadlineScreen(app, el) {
  const w = app.world;
  if (!windowInfo(w).open && !w.deadline?.done) { el.innerHTML = '<div class="page"><div class="card"><h2>⏰ Deadline Day</h2><p class="muted">Gerade ist kein Transferfenster offen.</p></div></div>'; return; }
  const D = ensureDeadline(w), me = w.clubs[w.userClubId];
  let auto = null;
  const stop = () => { if (auto) { clearInterval(auto); auto = null; } };
  const step = () => { const go = deadlineTick(w, newRng(w)); draw(); if (!go) { stop(); toast('🔒 Transferschluss! Das Fenster ist zu.'); app.save(app.slot, true); } };
  const draw = () => {
    const left = Math.max(0, DL_END - D.hour), pct = Math.round(((D.hour - DL_START) / (DL_END - DL_START)) * 100);
    const T = w.transfer, offers = (T.offers || []).filter((o) => o.deadline);
    el.innerHTML = `<div class="page dd-page">
      <div class="card dd-head ${D.hour >= 20 && !D.done ? 'hot' : ''}">
        <div class="dd-clock"><small>${esc(D.window)}</small><b>${D.done ? '00:00' : hh(D.hour)}</b><span>${D.done ? '🔒 Fenster geschlossen' : `noch ${left} Std. bis Transferschluss`}</span></div>
        <div class="dd-bar"><i style="width:${pct}%"></i></div>
        <div class="dd-kpis"><span>Transferbudget <b>${money(transferAvail(me))}</b></span><span>Gehälter <b>${money(weeklyWages(w, me))}</b> / ${money(me.wageBudget)}</span><span>Kader <b>${me.squad.length}</b></span><span>Transfers heute <b>${D.deals.length}</b></span></div>
        <div class="row-actions">${D.done ? '' : `<button class="btn primary" id="dl-step">▶ Nächste Stunde</button><button class="btn" id="dl-auto">${auto ? '⏸ Ticker anhalten' : '⏩ Live-Ticker'}</button><button class="btn ghost" id="dl-end">🏁 Bis Mitternacht vorspulen</button>`}<button class="btn ghost" id="dl-market">🔎 Zum Transfermarkt</button></div>
      </div>
      ${D.done ? summaryHtml(w, D) : ''}
      ${offers.length && !D.done ? `<div class="card"><h3>📨 Offene Last-Minute-Angebote</h3>${offers.map((o) => { const p = w.players[o.playerId], c = w.clubs[o.clubId]; return p && c ? `<div class="dd-row">${crest(c, 22)}<span><b>${esc(c.name)}</b> will <a data-p="${p.id}">${esc(p.firstName)} ${esc(p.lastName)}</a> (${p.pos}, ${p.ovr}) für <b>${money(o.fee)}</b></span><button class="btn sm primary" data-acc="${o.id}">Verkaufen</button><button class="btn sm" data-rej="${o.id}">Ablehnen</button></div>` : ''; }).join('')}<p class="muted small">Gilt bis Mitternacht – danach ist das Fenster zu.</p></div>` : ''}
      <div class="card"><h3>📺 Live-Ticker</h3><div class="dd-feed">${D.feed.map((f) => {
        const call = f.call ? D.calls.find((c) => c.id === f.call) : null;
        const btns = call && call.state === 'open' && !D.done ? `<span class="dd-btns"><button class="btn sm primary" data-call="${call.id}">Zuschlagen</button><button class="btn sm" data-nocall="${call.id}">Ablehnen</button><a data-p="${call.playerId}">Profil</a></span>` : call ? `<i class="tag">${{ done: '✅ unterschrieben', declined: 'abgelehnt', expired: '⌛ verfallen', failed: '❌ geplatzt' }[call.state] || ''}</i>` : '';
        return `<div class="dd-item ${ICON[f.type] || ''} ${f.mine ? 'mine' : ''}"><time>${hh(f.hour)}</time><span>${esc(f.text)}</span>${btns}</div>`;
      }).join('') || '<p class="muted">Noch ruhig …</p>'}</div></div>
    </div>`;
    const q = (s) => el.querySelector(s);
    q('#dl-step')?.addEventListener('click', step);
    q('#dl-auto')?.addEventListener('click', () => { if (auto) stop(); else auto = setInterval(step, 1600); draw(); });
    q('#dl-end')?.addEventListener('click', () => { stop(); while (deadlineTick(w, newRng(w))); draw(); app.save(app.slot, true); });
    q('#dl-market').onclick = () => { stop(); app.go('transfers'); };
    el.querySelectorAll('[data-call]').forEach((b) => (b.onclick = () => { const r = acceptCall(w, +b.dataset.call); toast(r.msg); draw(); }));
    el.querySelectorAll('[data-nocall]').forEach((b) => (b.onclick = () => { declineCall(w, +b.dataset.nocall); draw(); }));
    el.querySelectorAll('[data-acc]').forEach((b) => (b.onclick = () => { const r = respondOffer(w, +b.dataset.acc, 'accept', newRng(w)); toast(r.msg); if (r.ok) { D.histLen = Math.max(0, D.histLen); } draw(); }));
    el.querySelectorAll('[data-rej]').forEach((b) => (b.onclick = () => { const r = respondOffer(w, +b.dataset.rej, 'reject', newRng(w)); toast(r.msg); draw(); }));
    el.querySelectorAll('a[data-p]').forEach((a) => (a.onclick = () => playerModal(app, w.players[a.dataset.p], { onChange: draw })));
  };
  draw();
  return stop;
}

function summaryHtml(w, D) {
  const s = D.summary || {};
  return `<div class="card dd-sum"><h3>🧾 Bilanz des Deadline Day</h3>
    <div class="dd-kpis"><span>Transfers <b>${s.deals || 0}</b></span><span>Volumen <b>${money(s.volume || 0)}</b></span><span>Deine Ausgaben <b>${money(s.spent || 0)}</b></span><span>Deine Einnahmen <b>${money(s.earned || 0)}</b></span></div>
    ${(s.top || []).length ? `<h4>Die größten Deals</h4>${s.top.map((t, i) => `<div class="dd-row"><b>${i + 1}.</b><span>${esc(t.name)} · ${esc(t.from || 'vereinslos')} → <b>${esc(t.to)}</b></span><b>${money(t.fee)}</b></div>`).join('')}` : ''}
    <h4>Dein Verein</h4><p>${D.mine.in.length ? `Zugänge: ${D.mine.in.map((x) => `${esc(x.name)} (${money(x.fee)})`).join(', ')}` : 'Keine Zugänge'} · ${D.mine.out.length ? `Abgänge: ${D.mine.out.map((x) => `${esc(x.name)} (${money(x.fee)})`).join(', ')}` : 'keine Abgänge'}</p>
    <p class="muted small">Die Bilanz steht auch im „Ballblick“ unter Medien.</p></div>`;
}

/** banner for the main screen and the transfer screen while Deadline Day is running */
export function deadlineBanner(w) {
  if (!deadlineToday(w)) return '';
  const D = w.deadline?.key ? w.deadline : null, started = D && !D.done && D.hour > DL_START;
  return `<div class="card dd-banner"><div><b>⏰ HEUTE IST DEADLINE DAY</b><br><small>Das ${esc(windowInfo(w).name)} schließt um Mitternacht${started ? ` · live verfolgt bis ${String(D.hour).padStart(2, '0')}:00` : ''}. Last-Minute-Angebote, Berater-Anrufe, Panikkäufe.</small></div><button class="btn primary" data-goto="deadline">${started ? '▶ Weiter verfolgen' : '📺 Live verfolgen'}</button></div>`;
}
