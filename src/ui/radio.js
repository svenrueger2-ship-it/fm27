// v9.0.2 Radio: a small music player at the bottom left (menu and manager screens).
// Pauses itself during live 3D matches (stadium sound) and comes back afterwards.
import { startMusic, stopMusic, nextTrack, prevTrack, onMusic, musicState, setMusicVolume, TRACKS } from '../render/music.js';
import { saveSettings } from '../storage/db.js';

let app = null, el = null, autoPaused = false, armed = false;
const ICON = {
  play: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
  prev: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M19 5v14L9 12zM5 5h3v14H5z"/></svg>',
  grip: '<svg viewBox="0 0 24 24" width="12" height="16" fill="currentColor" aria-hidden="true"><circle cx="8" cy="6" r="1.6"/><circle cx="16" cy="6" r="1.6"/><circle cx="8" cy="12" r="1.6"/><circle cx="16" cy="12" r="1.6"/><circle cx="8" cy="18" r="1.6"/><circle cx="16" cy="18" r="1.6"/></svg>',
  next: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M5 5v14l10-7zM16 5h3v14h-3z"/></svg>',
  min: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>',
};
const vol = () => app.settings.musicVol ?? 0.35;
const save = () => saveSettings(app.settings);

let lastHtml = '', mobStarted = false, autoMini = 0;
function render() {
  if (!el) return;
  const st = musicState(), S = app.settings;
  const mob = document.documentElement.classList.contains('mobile');
  if (mob && !mobStarted) { mobStarted = true; S.radioMini = true; } // v12.0.4: on phones the radio always starts small
  clearTimeout(autoMini);
  if (mob && !S.radioMini) autoMini = setTimeout(() => { app.settings.radioMini = true; save(); render(); place(); }, 7000); // …and folds itself away again
  el.classList.toggle('mini', !!S.radioMini);
  el.classList.toggle('on', st.playing);
  const html = S.radioMini
    ? `<button class="rd-b" data-r="open" title="Radio öffnen" aria-label="Radio öffnen">${st.playing ? '<span class="rd-eq"><i></i><i></i><i></i></span>' : '📻'}</button>`
    : `<span class="rd-grip" title="Ziehen zum Verschieben · Doppelklick: zurück nach unten links" aria-hidden="true">${ICON.grip}</span><span class="rd-ico" aria-hidden="true">${st.playing ? '<span class="rd-eq"><i></i><i></i><i></i></span>' : '📻'}</span>
      <div class="rd-t"><small>FM27 RADIO</small><b>${st.track}</b></div>
      <button class="rd-b" data-r="prev" aria-label="Vorheriger Titel" title="Vorheriger Titel">${ICON.prev}</button>
      <button class="rd-b" data-r="toggle" aria-label="${st.playing ? 'Pause' : 'Abspielen'}" title="${st.playing ? 'Pause' : 'Abspielen'}">${st.playing ? ICON.pause : ICON.play}</button>
      <button class="rd-b" data-r="next" aria-label="Nächster Titel" title="Nächster Titel">${ICON.next}</button>
      <input class="rd-v" type="range" min="0" max="1" step="0.05" value="${vol()}" aria-label="Lautstärke Musik" title="Lautstärke">
      <button class="rd-b sm" data-r="min" aria-label="Radio verkleinern" title="Verkleinern">${ICON.min}</button>`;
  if (html === lastHtml) return; // v9.0.6: don't rebuild the buttons when nothing changed
  lastHtml = html; el.innerHTML = html;
  const v = el.querySelector('.rd-v');
  if (v) v.oninput = () => { S.musicVol = +v.value; setMusicVolume(+v.value); if (+v.value > 0 && !musicState().playing) { S.musicOn = true; startMusic(+v.value, S.musicTrack ?? 0); } save(); };
}
function act(a) {
  const S = app.settings;
  if (a === 'toggle') { if (musicState().playing) { S.musicOn = false; stopMusic(); } else { S.musicOn = true; autoPaused = false; startMusic(Math.max(0.1, vol()), S.musicTrack ?? 0); } }
  if (a === 'prev') { S.musicOn = true; autoPaused = false; prevTrack(Math.max(0.1, vol())).then(() => { S.musicTrack = musicState().idx; save(); }); }
  if (a === 'next') { S.musicOn = true; autoPaused = false; nextTrack(Math.max(0.1, vol())).then(() => { S.musicTrack = musicState().idx; save(); }); }
  if (a === 'min') S.radioMini = true;
  if (a === 'open') S.radioMini = false;
  save(); render(); place();
}

// v9.0.4: the radio can be dragged anywhere (position saved, kept inside the window)
function place() {
  if (!el) return;
  const p = app.settings.radioPos;
  if (!p) { el.style.left = el.style.top = el.style.right = el.style.bottom = ''; el.classList.remove('moved'); return; }
  el.classList.add('moved');
  const r = el.getBoundingClientRect(), x = Math.min(Math.max(6, p.x * innerWidth), innerWidth - r.width - 6), y = Math.min(Math.max(6, p.y * innerHeight), innerHeight - r.height - 6);
  el.style.left = `${x}px`; el.style.top = `${y}px`; el.style.right = 'auto'; el.style.bottom = 'auto';
}
function enableDrag() {
  let drag = null, lastDrag = 0, downR = null;
  el.addEventListener('click', (c) => { if (Date.now() - lastDrag < 300) { c.stopPropagation(); c.preventDefault(); downR = null; } }, true);
  // v9.0.6: buttons react on pointerup (pressed and released on the same button, no drag). A plain click was lost
  // when the radio re-rendered between press and release (e.g. the music starting on the very first click),
  // and pointer capture used to steal the click from the minimized radio. Keyboard clicks (detail 0) still work.
  el.addEventListener('pointerdown', (e) => { downR = e.button === 0 ? e.target.closest('[data-r]')?.dataset.r || null : null; }, true);
  el.addEventListener('pointerup', (e) => {
    const r = downR; downR = null;
    if (!r || drag?.moved || Date.now() - lastDrag < 300) return;
    const hit = document.elementFromPoint(e.clientX, e.clientY);
    if (hit && el.contains(hit)) act(r);
  }, true);
  el.addEventListener('click', (c) => { const b = c.target.closest?.('[data-r]'); if (b && c.detail === 0) act(b.dataset.r); });
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button, input')) { if (!e.target.closest('[data-r=open]') || !app.settings.radioMini) return; }
    const r = el.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId };
    // v9.0.6: capture the pointer only once a real drag starts – capturing on pointerdown sent the click
    // to the radio box instead of the button, so the minimized radio could not be opened again
  });
  el.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 5) return;
    if (!drag.moved) { try { el.setPointerCapture(drag.id); } catch { /* pointer already gone */ } }
    drag.moved = true; el.classList.add('dragging', 'moved');
    const x = Math.min(Math.max(6, e.clientX - drag.dx), innerWidth - el.offsetWidth - 6), y = Math.min(Math.max(6, e.clientY - drag.dy), innerHeight - el.offsetHeight - 6);
    el.style.left = `${x}px`; el.style.top = `${y}px`; el.style.right = 'auto'; el.style.bottom = 'auto';
  });
  const end = (e) => {
    if (!drag) return; const moved = drag.moved; drag = null; el.classList.remove('dragging');
    if (moved) { const r = el.getBoundingClientRect(); app.settings.radioPos = { x: r.left / innerWidth, y: r.top / innerHeight }; save(); lastDrag = Date.now(); }
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('dblclick', (e) => { if (e.target.closest('button, input')) return; app.settings.radioPos = null; save(); place(); });
  addEventListener('resize', place);
}

export function mountRadio(a) {
  app = a;
  if (el || app.settings.radio === false) return;
  lastHtml = ''; el = document.createElement('div'); el.className = 'radio'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Radio');
  document.body.appendChild(el);
  onMusic(render); render(); enableDrag(); requestAnimationFrame(place);
  // autoplay rules: start on the first click / key press
  if (!armed) {
    armed = true;
    const first = () => { removeEventListener('pointerdown', first); removeEventListener('keydown', first); if (app.settings.musicOn !== false && vol() > 0 && !autoPaused && !inMatch()) startMusic(vol(), app.settings.musicTrack ?? 0); };
    addEventListener('pointerdown', first); addEventListener('keydown', first);
  }
}
export function unmountRadio() { stopMusic(0.5); el?.remove(); el = null; }
const inMatch = () => app?.screen === 'match' || app?.screen === 'live';

/** Called on every screen change: pause during live matches, resume afterwards. */
export function radioScreen(screen) {
  if (!app || !el) return;
  el.hidden = screen === 'match';
  if (screen === 'match') { if (musicState().playing) { autoPaused = true; stopMusic(0.8); } }
  else if (autoPaused) { autoPaused = false; if (app.settings.musicOn !== false) startMusic(vol(), app.settings.musicTrack ?? 0); }
}
export const RADIO_TRACKS = TRACKS;
