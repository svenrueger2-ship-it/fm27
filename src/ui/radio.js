// v9.0.2 Radio: a small music player at the bottom left (menu and manager screens).
// Pauses itself during live 3D matches (stadium sound) and comes back afterwards.
import { startMusic, stopMusic, nextTrack, onMusic, musicState, setMusicVolume, TRACKS } from '../render/music.js';
import { saveSettings } from '../storage/db.js';

let app = null, el = null, autoPaused = false, armed = false;
const ICON = {
  play: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  pause: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><rect x="6" y="4.5" width="4" height="15" rx="1"/><rect x="14" y="4.5" width="4" height="15" rx="1"/></svg>',
  next: '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M5 5v14l10-7zM16 5h3v14h-3z"/></svg>',
  min: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 12h12"/></svg>',
};
const vol = () => app.settings.musicVol ?? 0.35;
const save = () => saveSettings(app.settings);

function render() {
  if (!el) return;
  const st = musicState(), S = app.settings;
  el.classList.toggle('mini', !!S.radioMini);
  el.classList.toggle('on', st.playing);
  el.innerHTML = S.radioMini
    ? `<button class="rd-b" data-r="open" title="Radio öffnen" aria-label="Radio öffnen">${st.playing ? '<span class="rd-eq"><i></i><i></i><i></i></span>' : '📻'}</button>`
    : `<span class="rd-ico" aria-hidden="true">${st.playing ? '<span class="rd-eq"><i></i><i></i><i></i></span>' : '📻'}</span>
      <div class="rd-t"><small>FM27 RADIO</small><b>${st.track}</b></div>
      <button class="rd-b" data-r="toggle" aria-label="${st.playing ? 'Pause' : 'Abspielen'}" title="${st.playing ? 'Pause' : 'Abspielen'}">${st.playing ? ICON.pause : ICON.play}</button>
      <button class="rd-b" data-r="next" aria-label="Nächster Titel" title="Nächster Titel">${ICON.next}</button>
      <input class="rd-v" type="range" min="0" max="1" step="0.05" value="${vol()}" aria-label="Lautstärke Musik" title="Lautstärke">
      <button class="rd-b sm" data-r="min" aria-label="Radio verkleinern" title="Verkleinern">${ICON.min}</button>`;
  el.querySelectorAll('[data-r]').forEach((b) => (b.onclick = (e) => { e.stopPropagation(); act(b.dataset.r); }));
  const v = el.querySelector('.rd-v');
  if (v) v.oninput = () => { S.musicVol = +v.value; setMusicVolume(+v.value); if (+v.value > 0 && !musicState().playing) { S.musicOn = true; startMusic(+v.value, S.musicTrack ?? 0); } save(); };
}
function act(a) {
  const S = app.settings;
  if (a === 'toggle') { if (musicState().playing) { S.musicOn = false; stopMusic(); } else { S.musicOn = true; autoPaused = false; startMusic(Math.max(0.1, vol()), S.musicTrack ?? 0); } }
  if (a === 'next') { S.musicOn = true; autoPaused = false; nextTrack(Math.max(0.1, vol())).then(() => { S.musicTrack = musicState().idx; save(); }); }
  if (a === 'min') S.radioMini = true;
  if (a === 'open') S.radioMini = false;
  save(); render();
}

export function mountRadio(a) {
  app = a;
  if (el || app.settings.radio === false) return;
  el = document.createElement('div'); el.className = 'radio'; el.setAttribute('role', 'region'); el.setAttribute('aria-label', 'Radio');
  document.body.appendChild(el);
  onMusic(render); render();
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
