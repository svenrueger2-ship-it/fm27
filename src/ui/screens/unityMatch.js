// v3.1: live match in the Unity WebGL engine (iframe + postMessage). Falls back to the classic 3D mode.
import { crest, esc, modal } from '../dom.js';
import { ensureLineup } from '../../match/tactics.js';
import { UNITY_URL, buildUnitySetup, unityResult } from '../../match/unityBridge.js';
import { FORMATIONS } from '../../match/tactics.js';
import { recordPlayerAna } from '../../manager/playerAna.js';
import { conditions, commitResult, currentFixture } from './match.js';

const LOAD_TIMEOUT = 60000;
/** v9.0.2: is a Unity build published at all? true / false / null (unknown, e.g. custom URL or network error). */
export async function unityBuilt() {
  let url = UNITY_URL; try { url = localStorage.getItem('fm27UnityUrl') || UNITY_URL; } catch { /* default */ }
  try { const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 8000); const r = await fetch(url + 'index.html', { cache: 'no-store', signal: ctl.signal }); clearTimeout(t); return r.status === 404 ? false : r.ok ? true : null; } catch { return null; }
}

export function unityMatch(app, el, params) {
  const w = app.world, S = app.settings;
  const fx = currentFixture(w);
  const H = w.clubs[fx.h], A = w.clubs[fx.a];
  ensureLineup(H, w.players); ensureLineup(A, w.players);
  const cond = conditions(w, fx);
  const seed = (w.season * 1000 + w.week * 17 + H.id * 31 + A.id) >>> 0;
  const setup = buildUnitySetup(w, H, A, S, cond, seed);
  const userSide = H.id === w.userClubId ? 0 : A.id === w.userClubId ? 1 : -1;
  const pl = (id) => w.players[id];
  let frame = null, sent = false, done = false, speed = setup.speed || 1, mentality = userSide >= 0 ? setup.match[userSide ? 'away' : 'home'].mentality : 0;
  const ticker = [];
  const mine = () => setup.match[userSide === 1 ? 'away' : 'home'];
  const subs = { used: 0, max: 5, out: new Set() };

  el.innerHTML = `<div class="u-match">
    <div class="u-stage"><iframe id="u-frame" title="Unity 3D" allow="autoplay; fullscreen" src="${(() => { try { return localStorage.getItem('fm27UnityUrl') || UNITY_URL; } catch { return UNITY_URL; } })()}?v=${Date.now() >> 22}"></iframe>
      <div class="u-bug"><span>${crest(H, 26)}<b>${esc(H.short)}</b></span><em id="u-score">0 : 0</em><span><b>${esc(A.short)}</b>${crest(A, 26)}</span><i id="u-clock">00:00</i></div>
      <div class="u-feed" id="u-feed"></div>
      <div class="u-replay" id="u-replay" hidden><b id="u-rtag">WIEDERHOLUNG</b><span id="u-rtext"></span><button class="btn sm" id="u-skip">⏭ Überspringen</button></div>
      <div class="u-load" id="u-load"><div><b>Unity-3D-Engine wird geladen …</b><div class="u-bar"><i id="u-prog"></i></div><small id="u-hint">Beim ersten Mal einmalig ca. 15–30 MB, danach aus dem Zwischenspeicher.</small>
        <div class="row-actions center"><button class="btn ghost sm" id="u-classic">Klassisch spielen</button></div></div></div>
    </div>
    <div class="u-ctrl">
      <div class="seg" id="u-speed">${[1, 2, 4, 8].map((v) => `<button data-sp="${v}" class="${v === speed ? 'on' : ''}">${v}x</button>`).join('')}</div>
      <select id="u-cam" class="input"><option value="tv">TV-Kamera</option><option value="wide">Weit</option><option value="behind">Hinter dem Tor</option><option value="bird">Vogelperspektive</option></select>
      ${userSide >= 0 ? `<div class="seg" id="u-ment" title="Ausrichtung">${[[-2, 'Mauern'], [-1, 'Defensiv'], [0, 'Normal'], [1, 'Offensiv'], [2, 'Alles nach vorn']].map(([v, l]) => `<button data-m="${v}" class="${v === mentality ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}
      ${userSide >= 0 ? `<button class="btn sm" id="u-subs">🔁 Wechsel <span id="u-subn">0/5</span></button>
      <select id="u-form" class="input" title="Formation">${Object.keys(FORMATIONS).map((f) => `<option ${f === mine().formation ? 'selected' : ''}>${f}</option>`).join('')}</select>
      <select id="u-press" class="input" title="Pressing"><option value="0.25">Pressing: niedrig</option><option value="0.5">Pressing: mittel</option><option value="0.85">Pressing: hoch</option></select>` : ''}
      <button class="btn sm ghost" id="u-pause">⏸ Pause</button>
      <button class="btn sm" id="u-end">⏭ Spiel beenden</button>
    </div></div>`;
  const $ = (q) => el.querySelector(q);
  frame = $('#u-frame');
  const send = (method, payload) => { try { frame.contentWindow.postMessage({ fm27host: { method, payload: typeof payload === 'string' ? payload : JSON.stringify(payload) } }, '*'); } catch { /* frame gone */ } };
  const cmd = (c) => send('Command', { side: userSide < 0 ? 0 : userSide, value: 0, fvalue: 0, outId: 0, text: '', ...c });

  const fail = (why) => {
    if (done) return;
    $('#u-load').classList.add('err');
    $('#u-load').innerHTML = `<div><b>Unity-3D ist gerade nicht verfügbar</b><small>${esc(why)}</small><div class="row-actions center"><button class="btn primary" id="u-classic2">Klassisch spielen</button><button class="btn ghost" id="u-retry">Erneut versuchen</button></div></div>`;
    $('#u-classic2').onclick = () => app.go('match', { mode: '3d' });
    $('#u-retry').onclick = () => app.go('match', { mode: 'unity' });
  };
  if (!navigator.onLine) setTimeout(() => fail('Keine Internetverbindung – die Unity-Engine wird beim ersten Start aus dem Netz geladen.'), 50);
  else unityBuilt().then((ok) => { if (ok === false) fail('Die Unity-Engine wurde noch nie gebaut: Auf GitHub fehlen die drei Unity-Zugangsdaten (UNITY_LICENSE, UNITY_EMAIL, UNITY_PASSWORD). Sobald sie eingetragen sind, baut GitHub die Engine automatisch – Anleitung in UNITY_SETUP.md. Bis dahin: klassisch oder mit Unreal spielen.'); });
  const timer = setTimeout(() => { if (!sent) fail('Die Engine hat nicht rechtzeitig geantwortet. Wahrscheinlich ist der erste Unity-Build noch nicht veröffentlicht.'); }, LOAD_TIMEOUT);

  const startMatch = () => { if (sent) return; sent = true; clearTimeout(timer); send('Setup', setup); $('#u-load')?.remove(); };
  const feed = (text, cls = '') => { ticker.unshift(`<div class="${cls}">${text}</div>`); $('#u-feed').innerHTML = ticker.slice(0, 4).join(''); };
  const nameOf = (id) => esc(pl(id)?.lastName || 'Eigentor');

  const onMsg = (ev) => {
    if (ev.source !== frame?.contentWindow) return;
    const m = ev.data?.fm27unity; if (!m) return;
    switch (m.type) {
      case 'progress': { const p = $('#u-prog'); if (p) p.style.width = `${m.text}%`; break; }
      case 'ready': case 'loaded': startMatch(); break;
      case 'error': fail(m.text || 'Unbekannter Fehler'); break;
      case 'state': if (m.state) {
        $('#u-score').textContent = `${m.state.home} : ${m.state.away}`; $('#u-clock').textContent = m.state.clock;
        const rb = $('#u-replay'); rb.hidden = !m.state.replay;
        if (m.state.replay) { $('#u-rtag').textContent = m.state.phase === 'Highlights' ? `HIGHLIGHTS ${m.state.hlIndex}/${m.state.hlCount}` : 'WIEDERHOLUNG'; $('#u-rtext').textContent = m.state.replayText || ''; }
      } break;
      case 'event': {
        const e = m.ev; if (!e) break;
        const club = e.side === 0 ? H : e.side === 1 ? A : null;
        if (e.type === 'goal') { feed(`⚽ ${e.minute}' <b>${nameOf(e.player)}</b> (${esc(club?.short || '')})${e.assist ? ` · Vorlage ${nameOf(e.assist)}` : ''}`, 'goal'); $('.u-bug').classList.remove('flash'); void $('.u-bug').offsetWidth; $('.u-bug').classList.add('flash'); }
        else if (e.type === 'yellow') feed(`🟨 ${e.minute}' ${nameOf(e.player)}`);
        else if (e.type === 'red') feed(`🟥 ${e.minute}' ${nameOf(e.player)}`, 'bad');
        else if (e.type === 'save') feed(`🧤 ${e.minute}' Parade ${nameOf(e.player)}`);
        else if (e.type === 'penalty') feed(`❗ ${e.minute}' Elfmeter für ${esc(club?.short || '')}`);
        else if (e.type === 'halftime' || e.type === 'fulltime') feed(`⏱ ${esc(e.text)}`);
        break;
      }
      case 'summary': if (!done) { done = true; report(unityResult(m.summary, setup, w)); } break;
    }
  };
  window.addEventListener('message', onMsg);

  el.querySelectorAll('#u-speed [data-sp]').forEach((b) => (b.onclick = () => { speed = +b.dataset.sp; cmd({ type: 'speed', fvalue: speed }); el.querySelectorAll('#u-speed button').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#u-cam').onchange = (e) => cmd({ type: 'camera', text: e.target.value });
  el.querySelectorAll('#u-ment [data-m]').forEach((b) => (b.onclick = () => { mentality = +b.dataset.m; cmd({ type: 'mentality', value: mentality }); feed(`📣 Ausrichtung: ${esc(b.textContent)}`); el.querySelectorAll('#u-ment button').forEach((x) => x.classList.toggle('on', x === b)); }));
  $('#u-skip').onclick = () => cmd({ type: 'skip' });
  $('#u-form')?.addEventListener('change', (e) => { cmd({ type: 'formation', text: e.target.value }); mine().formation = e.target.value; feed(`📋 Formation: ${esc(e.target.value)}`); });
  $('#u-press')?.addEventListener('change', (e) => { cmd({ type: 'pressing', fvalue: +e.target.value }); feed(`⚡ ${esc(e.target.selectedOptions[0].textContent)}`); });
  $('#u-press') && ($('#u-press').value = String([0.25, 0.5, 0.85].reduce((b, v) => (Math.abs(v - mine().pressing) < Math.abs(b - mine().pressing) ? v : b), 0.5)));
  $('#u-subs')?.addEventListener('click', () => {
    if (!sent) return;
    if (subs.used >= subs.max) { feed('🔁 Alle Wechsel aufgebraucht'); return; }
    const T = mine(); let outId = null;
    const row = (p, attr) => `<button class="sub-row" ${attr}="${p.id}"><span class="pos">${esc(p.pos)}</span><b>${esc(p.name)}</b><small>${p.ovr} · Fitness ${Math.round(p.fitness ?? 100)}</small></button>`;
    const m = modal(`<h3>🔁 Auswechslung (${subs.used}/${subs.max})</h3><div class="sub-grid"><div><h4>Raus</h4>${T.players.map((p) => row(p, 'data-out')).join('')}</div><div><h4>Rein</h4>${T.bench.filter((p) => !subs.out.has(p.id)).map((p) => row(p, 'data-in')).join('') || '<p class="muted">Keine Ersatzspieler.</p>'}</div></div><p class="muted small">Erst den Spieler wählen, der raus soll, dann den Einwechselspieler.</p>`);
    m.el.querySelectorAll('[data-out]').forEach((b) => (b.onclick = () => { outId = +b.dataset.out; m.el.querySelectorAll('[data-out]').forEach((x) => x.classList.toggle('on', x === b)); }));
    m.el.querySelectorAll('[data-in]').forEach((b) => (b.onclick = () => {
      if (outId == null) return;
      const inP = T.bench.find((p) => p.id === +b.dataset.in), oi = T.players.findIndex((p) => p.id === outId);
      if (!inP || oi < 0) return;
      const outP = T.players[oi];
      cmd({ type: 'sub', outId, player: inP });
      T.players[oi] = inP; T.bench = T.bench.filter((p) => p.id !== inP.id); subs.out.add(outP.id); subs.used++;
      $('#u-subn').textContent = `${subs.used}/${subs.max}`;
      feed(`🔁 ${esc(inP.name)} für ${esc(outP.name)}`); m.close();
    }));
  });
  let paused = false;
  $('#u-pause').onclick = () => { paused = !paused; cmd({ type: paused ? 'pause' : 'resume' }); $('#u-pause').textContent = paused ? '▶ Weiter' : '⏸ Pause'; };
  $('#u-end').onclick = () => { if (!sent) return; const m = modal(`<h3>Spiel sofort beenden?</h3><p class="muted">Der Rest wird in Sekundenbruchteilen von der KI zu Ende gespielt.</p><div class="row-actions end"><button class="btn ghost" id="no">Abbrechen</button><button class="btn primary" id="yes">Beenden</button></div>`); m.el.querySelector('#no').onclick = () => m.close(); m.el.querySelector('#yes').onclick = () => { m.close(); cmd({ type: 'finish' }); }; };
  $('#u-classic').onclick = () => app.go('match', { mode: '3d' });

  function report(r) {
    window.removeEventListener('message', onMsg);
    frame?.remove(); frame = null;
    engineReport(app, el, { r, setup, H, A, label: 'UNITY-3D · NEUE KI' });
  }

  return () => { clearTimeout(timer); window.removeEventListener('message', onMsg); frame?.remove(); };
}

/** Result page shared by the Unity and Unreal modes. */
export function engineReport(app, el, { r, setup, H, A, label }) {
  const w = app.world;
  const nameOf = (id) => esc(w.players[id]?.lastName || 'Eigentor');
  const goals = r.events.filter((e) => e.type === 'goal');
  const st = r.stats;
  const row = (l, a, b) => `<div class="u-st"><b>${a}</b><span>${l}</span><b>${b}</b></div>`;
  const rated = (side) => setup.match[side].players.map((p) => ({ p, r: r.ratings[p.id] ?? 6 })).sort((x, y) => y.r - x.r).slice(0, 4)
    .map((x) => `<div class="pl-row"><span class="pos">${x.p.pos}</span><span class="nm">${esc(x.p.name)}</span><b>${x.r.toFixed(1)}</b></div>`).join('');
  el.innerHTML = `<div class="page narrow report">
    <div class="card big-result"><small class="muted">${esc(label)}</small><div class="ov-score">${crest(H, 56)}<b>${r.hg} : ${r.ag}</b>${crest(A, 56)}</div>
      <div class="goals-list">${goals.map((g) => `<p class="${g.side === 'h' ? 'l' : 'r'}">${g.minute}' ⚽ ${nameOf(g.player)}</p>`).join('') || '<p class="muted">Keine Tore.</p>'}</div></div>
    <div class="card"><h3>Statistik</h3>${row('Ballbesitz', st[0].possession + ' %', st[1].possession + ' %')}${row('Schüsse', st[0].shots, st[1].shots)}${row('aufs Tor', st[0].onTarget, st[1].onTarget)}${row('xG', (+st[0].xg).toFixed(2), (+st[1].xg).toFixed(2))}${row('Pässe (angekommen)', `${st[0].passes} (${st[0].passesOk})`, `${st[1].passes} (${st[1].passesOk})`)}${row('Zweikämpfe gewonnen', st[0].tackles, st[1].tackles)}${row('Fouls', st[0].fouls, st[1].fouls)}${row('Ecken', st[0].corners, st[1].corners)}${row('Paraden', st[0].saves, st[1].saves)}</div>
    <div class="grid-2"><div class="card"><h3>${esc(H.short)} – Beste Noten</h3>${rated('home')}</div><div class="card"><h3>${esc(A.short)} – Beste Noten</h3>${rated('away')}</div></div>
    <div class="row-actions center"><button class="btn primary lg" id="cont">Weiter</button></div></div>`;
  el.querySelector('#cont').onclick = () => commitResult(app, { r, H, A, friendly: false, record: (w2) => recordPlayerAna(w2, r.ana) });
}

/** v3.2: Unreal Engine client (Windows only) – runs in its own window, the launcher passes setup and result. */
export function unrealMatch(app, el) {
  const w = app.world, S = app.settings;
  const fx = currentFixture(w);
  const H = w.clubs[fx.h], A = w.clubs[fx.a];
  ensureLineup(H, w.players); ensureLineup(A, w.players);
  const cond = conditions(w, fx);
  const setup = buildUnitySetup(w, H, A, S, cond, (w.season * 1000 + w.week * 17 + H.id * 31 + A.id) >>> 0);
  const userSide = H.id === w.userClubId ? 0 : A.id === w.userClubId ? 1 : -1;
  const B = window.bakusa;
  const box = (title, text, buttons) => `<div class="page"><div class="card md-gate"><div class="cal-vs">${crest(H, 54)}<b>VS</b>${crest(A, 54)}</div><h3>${title}</h3><p class="muted">${text}</p><div class="row-actions center">${buttons}</div></div></div>`;
  const fallbackBtns = '<button class="btn primary" id="un-classic">Klassisch spielen</button><button class="btn ghost" id="un-retry">Erneut starten</button>';
  const bindFallback = () => { el.querySelector('#un-classic')?.addEventListener('click', () => app.go('match', { mode: '3d' })); el.querySelector('#un-retry')?.addEventListener('click', () => app.go('match', { mode: 'unreal' })); };
  if (!B?.unrealPlay) { el.innerHTML = box('Unreal Engine nur in der Windows-App', 'Der Unreal-3D-Modus läuft als eigenes Programm und wird vom FM27-Launcher gestartet.', fallbackBtns); bindFallback(); return; }
  el.innerHTML = box('Das Spiel läuft im Unreal-Fenster …', 'Steuerung dort: <b>1–4</b> Tempo · <b>C</b> Kamera · <b>Leertaste</b> Pause · <b>Pfeile</b> Ausrichtung · <b>W</b> Wechsel · <b>F</b> Formation · <b>P</b> Pressing · <b>R</b> Wiederholung überspringen · <b>Esc</b> Spiel beenden.<br>Nach dem Abpfiff geht es hier automatisch weiter.', '<span class="spinner"></span>');
  let alive = true;
  B.unrealPlay(JSON.stringify(setup), { userSide, fullscreen: !!S.fullscreenStart }).then((res) => {
    if (!alive) return;
    if (res?.ok) {
      try { const m = JSON.parse(res.result); engineReport(app, el, { r: unityResult(m.summary || m, setup, w), setup, H, A, label: 'UNREAL ENGINE · NEUE KI' }); return; }
      catch { res = { ok: false, error: 'bad-result' }; }
    }
    if (res?.error === 'not-installed' && B.unrealStatus) { unrealSetup(app, el, box, bindFallback); return; }
    const why = { 'not-installed': 'Der Unreal-Client ist auf diesem PC noch nicht gebaut. Die Anleitung steht in UNREAL_SETUP.md (einmalig Unreal 5.5 installieren, dann build_unreal.bat doppelklicken).', 'no-result': 'Das Unreal-Fenster wurde vor dem Abpfiff geschlossen.', 'start-failed': 'Das Unreal-Programm ließ sich nicht starten.', running: 'Es läuft bereits ein Unreal-Spiel.', 'bad-result': 'Das Ergebnis konnte nicht gelesen werden.' }[res?.error] || 'Unbekannter Fehler.';
    el.innerHTML = box('Unreal-3D nicht verfügbar', why, fallbackBtns); bindFallback();
  });
  return () => { alive = false; };
}

/** v9.0.2: Unreal setup assistant (Windows app 2.9+). Checks Unreal Engine, Visual Studio C++ and the
 *  built client, and starts the bundled build script in its own console window. */
export async function unrealSetup(app, el, box, bindFallback) {
  const B = window.bakusa;
  const st = await B.unrealStatus().catch(() => null);
  if (!st) { el.innerHTML = box('Unreal-3D nicht verfügbar', 'Der Status konnte nicht gelesen werden.', '<button class="btn primary" id="un-classic">Klassisch spielen</button>'); bindFallback(); return; }
  const row = (ok, title, text) => `<div class="un-step ${ok ? 'ok' : ''}"><span>${ok ? '✅' : '⬜'}</span><div><b>${title}</b><small>${text}</small></div></div>`;
  const eng = st.engine;
  const steps = [
    row(!!eng, 'Unreal Engine 5 installiert', eng ? `Gefunden: Unreal ${esc(eng.version)} (${esc(eng.dir)})${eng.version !== '5.5' ? ' – empfohlen ist 5.5, neuere Versionen werden versucht' : ''}` : 'Im Epic Games Launcher: Unreal Engine → Bibliothek → „+“ → Version 5.5 installieren.'),
    row(st.vs, 'Visual Studio 2022 mit C++', st.vs ? 'C++-Compiler gefunden.' : 'Kostenlos: Visual Studio 2022 Community – im Installer „Spieleentwicklung mit C++“ ankreuzen. Ohne Compiler kann Unreal das Spiel nicht bauen.'),
    row(st.exe, 'FM27-Unreal-Client gebaut', st.exe ? 'Fertig – das Live-Spiel startet im Unreal-Fenster.' : 'Einmalig bauen, dauert 20–60 Minuten. Danach musst du nichts mehr tun.'),
  ].join('');
  const can = !!eng && st.vs && st.src;
  el.innerHTML = box('Unreal-3D einrichten', `Epic Games installiert nur die Engine – das FM27-Spiel dafür muss einmal auf deinem PC gebaut werden.<div class="un-steps">${steps}</div>${!st.src ? '<p class="bad small">Diese App-Version enthält den Bauplan noch nicht – bitte die Windows-App aktualisieren.</p>' : ''}`,
    `${can ? '<button class="btn primary" id="un-build">🔨 Jetzt bauen</button>' : ''}<button class="btn ghost" id="un-recheck">🔄 Erneut prüfen</button><button class="btn ghost" id="un-classic">Klassisch spielen</button>`);
  bindFallback();
  el.querySelector('#un-recheck')?.addEventListener('click', () => unrealSetup(app, el, box, bindFallback));
  el.querySelector('#un-build')?.addEventListener('click', async () => {
    const r = await B.unrealBuild();
    if (r?.ok) el.querySelector('.md-gate p').insertAdjacentHTML('beforeend', '<br><br><b>🔨 Der Bau läuft im neuen Konsolenfenster.</b> Wenn dort „FERTIG!“ steht, hier auf „Erneut prüfen“ klicken. Du kannst so lange weiter klassisch spielen.');
    else el.querySelector('.md-gate p').insertAdjacentHTML('beforeend', `<br><br><b class="bad">Start fehlgeschlagen (${esc(r?.error || '?')}).</b>`);
  });
}
