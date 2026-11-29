// v12.0 Spielervergleich: two players side by side – overlaid radar, every attribute head to head,
// contract and season numbers. Unscouted players only show estimates.
import { OUTFIELD_ATTRS, GK_ATTRS } from '../data/attributes.js';
import { knowledge, estimate } from '../manager/transfers.js';
import { crest, esc, money, flag, modal, portrait, ratingClass } from './dom.js';

const groupsOf = (p, gk) => (gk
  ? [['Reflexe', p.attrs.reflexe], ['Fangen', p.attrs.fangen], ['Stellung', p.attrs.tw_stellung], ['Herauslaufen', p.attrs.herauslaufen], ['Abschlag', p.attrs.abschlag], ['Sprungkraft', p.attrs.sprungkraft]]
  : [['Tempo', (p.attrs.tempo + p.attrs.beschleunigung) / 2], ['Schuss', (p.attrs.abschluss + p.attrs.schusskraft) / 2], ['Pass', (p.attrs.passspiel + p.attrs.uebersicht) / 2],
    ['Dribbling', (p.attrs.dribbling + p.attrs.ballkontrolle + p.attrs.technik) / 3], ['Defensive', (p.attrs.tackling + p.attrs.stellungsspiel) / 2], ['Physis', (p.attrs.kraft + p.attrs.ausdauer + p.attrs.sprungkraft) / 3]]);

function duoRadar(a, b, ca, cb, gk) {
  const ga = groupsOf(a, gk), gb = groupsOf(b, gk), n = ga.length, R = 82, cx = 120, cy = 104;
  const pt = (i, v) => { const t = -Math.PI / 2 + (i / n) * Math.PI * 2; return [cx + Math.cos(t) * R * v, cy + Math.sin(t) * R * v]; };
  const rings = [0.25, 0.5, 0.75, 1].map((r) => `<polygon points="${ga.map((_, i) => pt(i, r).join(',')).join(' ')}" fill="none" stroke="rgba(255,255,255,.1)"/>`).join('');
  const poly = (g, c) => `<polygon points="${g.map(([, v], i) => pt(i, Math.max(0.05, v / 100)).join(',')).join(' ')}" fill="${c}44" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>`;
  const labels = ga.map(([l], i) => { const [x, y] = pt(i, 1.2); return `<text x="${x}" y="${y + 3}" text-anchor="middle" font-size="11" fill="#b8c4dc" font-weight="700">${l}</text>`; }).join('');
  return `<svg viewBox="-20 -10 280 232" class="cmp-radar">${rings}${poly(ga, ca)}${poly(gb, cb)}${labels}</svg>`;
}

const pickColors = (w, a, b) => {
  const c1 = (a.clubId && w.clubs[a.clubId]?.colors.primary) || '#9d6bff';
  let c2 = (b.clubId && w.clubs[b.clubId]?.colors.primary) || '#3fd8ff';
  if (c2.toLowerCase() === c1.toLowerCase() || a.clubId === b.clubId) c2 = c1.toLowerCase() === '#3fd8ff' ? '#ffd24a' : '#3fd8ff';
  return [c1, c2];
};

export function compareModal(app, a, b) {
  const w = app.world;
  const ka = knowledge(w, a) >= 100, kb = knowledge(w, b) >= 100;
  const [ca, cb] = pickColors(w, a, b);
  const gk = a.pos === 'TW' && b.pos === 'TW';
  const attrs = gk ? GK_ATTRS : OUTFIELD_ATTRS;
  const ea = estimate(w, a), eb = estimate(w, b);
  const head = (p, k, e, c) => { const cl = p.clubId ? w.clubs[p.clubId] : null; return `<div class="cmp-head" style="--cc:${c}">${portrait(p, cl, 110)}<div><small>${esc(p.firstName)}</small><h3>${esc(p.lastName)}</h3><p>${cl ? crest(cl, 18) + ' ' + esc(cl.short) : 'Vereinslos'} · ${flag(p.nation)} · ${p.pos}</p><div class="cmp-ovr"><b class="${ratingClass(k ? p.ovr : (e.ovrLo + e.ovrHi) / 2)}">${k ? p.ovr : `${e.ovrLo}–${e.ovrHi}`}</b><span>Stärke</span><b>${k ? p.pot : `${e.potLo}–${e.potHi}`}</b><span>Potenzial</span></div></div></div>`; };
  const facts = [
    ['Alter', a.age, b.age, -1], ['Marktwert', a.value, b.value, 0, money], ['Gehalt / Jahr', a.wage, b.wage, -1, money], ['Vertrag bis', w.season + a.contract, w.season + b.contract, 0],
    ['Spiele', a.stats.apps, b.stats.apps, 1], ['Tore', a.stats.goals, b.stats.goals, 1], ['Vorlagen', a.stats.assists, b.stats.assists, 1], ['Ø Note', a.stats.rating || 0, b.stats.rating || 0, 1, (v) => (v ? v.toFixed(1).replace('.', ',') : '–')],
    ['Form', a.form, b.form, 1, Math.round], ['Fitness', a.fitness, b.fitness, 1, Math.round],
  ];
  const win = (x, y, dir) => (dir === 0 || x === y || (dir === -1 && (!x || !y)) ? ['', ''] : (dir > 0 ? x > y : x < y) ? ['win', ''] : ['', 'win']);
  const factRows = facts.map(([l, x, y, dir, f = (v) => v]) => { const [wa, wb] = win(x, y, dir); return `<div class="cmp-f"><b class="${wa}">${f(x)}</b><span>${l}</span><b class="${wb}">${f(y)}</b></div>`; }).join('');
  let sa = 0, sb = 0;
  const attrRows = attrs.map(([k, l]) => {
    const x = a.attrs[k], y = b.attrs[k], vx = ka ? x : null, vy = kb ? y : null;
    if (vx != null && vy != null) { if (x > y) sa++; else if (y > x) sb++; }
    const [wa, wb] = vx != null && vy != null ? win(x, y, 1) : ['', ''];
    return `<div class="cmp-a"><b class="${wa}">${vx ?? '?'}</b><i class="l"><u style="width:${vx ?? 0}%;background:${ca}"></u></i><span>${l}</span><i class="r"><u style="width:${vy ?? 0}%;background:${cb}"></u></i><b class="${wb}">${vy ?? '?'}</b></div>`;
  }).join('');
  const m = modal(`<div class="cmp" style="--ca:${ca};--cb:${cb}">
    <div class="cmp-top">${head(a, ka, ea, ca)}<div class="cmp-vs"><span>VS</span>${ka && kb ? `<small>${sa} : ${sb}<br>Attribut-Duelle</small>` : '<small>Ungescoutete Werte<br>sind verdeckt</small>'}</div>${head(b, kb, eb, cb)}</div>
    <div class="cmp-mid">${ka && kb ? duoRadar(a, b, ca, cb, gk) : '<p class="muted center">Radar erst nach vollständigem Scouting beider Spieler.</p>'}<div class="cmp-facts">${factRows}</div></div>
    <h4>Attribute im Duell</h4><div class="cmp-attrs">${attrRows}</div>
    <div class="row-actions center"><button class="btn" id="cmp-swap">⇄ Seiten tauschen</button><button class="btn" id="cmp-other">🔎 Anderen Spieler wählen</button></div></div>`, { wide: true });
  m.el.querySelector('#cmp-swap').onclick = () => { m.close(); compareModal(app, b, a); };
  m.el.querySelector('#cmp-other').onclick = () => { m.close(); comparePicker(app, a); };
}

export function comparePicker(app, a) {
  const w = app.world;
  const userSquad = new Set(w.clubs[w.userClubId].squad);
  const all = Object.values(w.players).filter((p) => p.id !== a.id && p.clubId != null && p.attrs);
  const base = (q) => {
    const s = q.trim().toLowerCase();
    const list = s ? all.filter((p) => `${p.firstName} ${p.lastName}`.toLowerCase().includes(s)) : all.filter((p) => p.pos === a.pos && (userSquad.has(p.id) || p.ovr >= a.ovr - 4));
    return list.sort((x, y) => (userSquad.has(y.id) - userSquad.has(x.id)) || y.ovr - x.ovr).slice(0, 24);
  };
  const m = modal(`<div class="cmp-pick"><h3>⚖️ ${esc(a.lastName)} vergleichen mit …</h3><input class="input" id="cp-q" placeholder="Name suchen (z. B. Wirtz, Musiala) …" autocomplete="off"><div class="cp-list" id="cp-l"></div></div>`, { wide: true });
  const L = m.el.querySelector('#cp-l');
  const render = (q) => {
    L.innerHTML = base(q).map((p) => { const cl = w.clubs[p.clubId]; return `<button class="cp-it" data-id="${p.id}">${portrait(p, cl, 40)}<span><b>${esc(p.firstName)} ${esc(p.lastName)}</b><small>${crest(cl, 14)} ${esc(cl.short)} · ${p.pos} · ${p.age} J.${userSquad.has(p.id) ? ' · <em>dein Kader</em>' : ''}</small></span><b class="${ratingClass(p.ovr)}">${knowledge(w, p) >= 100 ? p.ovr : '?'}</b></button>`; }).join('') || '<p class="muted">Kein Spieler gefunden.</p>';
    L.querySelectorAll('[data-id]').forEach((bt) => (bt.onclick = () => { m.close(); compareModal(app, a, w.players[bt.dataset.id]); }));
  };
  const q = m.el.querySelector('#cp-q');
  q.oninput = () => render(q.value);
  render(''); setTimeout(() => q.focus(), 50);
}
