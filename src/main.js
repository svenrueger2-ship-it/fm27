import { IS_MOBILE } from './core/device.js';
// Entry point
import { App } from './ui/app.js';
import { preloadCrests } from './render/crestImages.js';
import { loadGame } from './storage/db.js';
import { startI18n, setLang } from './i18n/i18n.js';
{ const lm = location.hash.match(/lang=(\w+)/); if (lm) setLang(lm[1]); }
startI18n();

const root = document.getElementById('app');
if (/FM27-Android/.test(navigator.userAgent)) document.documentElement.classList.add('android');
if (IS_MOBILE) {
  document.documentElement.classList.add('mobile');
  // v3.0.1 landscape lock: works in fullscreen / installed app; otherwise a "please rotate" hint is shown in portrait
  const lock = () => { try { screen.orientation?.lock?.('landscape').catch(() => {}); } catch { /* unsupported */ } };
  lock(); document.addEventListener('fullscreenchange', lock);
  document.addEventListener('pointerdown', function once() { document.removeEventListener('pointerdown', once);
    if (!document.fullscreenElement && !/FM27-Android/.test(navigator.userAgent)) document.documentElement.requestFullscreen?.().then(lock).catch(() => {}); }, { once: true });
  const hint = document.createElement('div'); hint.className = 'rotate-hint';
  // v12.0.6: rotate screen as a floodlit night stadium with a turning phone showing a mini pitch
  hint.innerHTML = `<div class="rh-sky"></div><div class="rh-lights"><i></i><i></i><i></i><i></i></div><div class="rh-crowd"></div>
    <svg class="rh-pitch" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden="true">
      <defs><clipPath id="rhpc"><polygon points="70,0 330,0 470,300 -70,300"/></clipPath>
        <linearGradient id="rhpf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset=".45" stop-color="#000" stop-opacity="0"/></linearGradient></defs>
      <g clip-path="url(#rhpc)"><rect width="400" height="300" fill="#24893f"/>
        <g fill="#2e9e4c"><rect y="0" width="400" height="22"/><rect y="44" width="400" height="30"/><rect y="104" width="400" height="38"/><rect y="182" width="400" height="48"/><rect y="280" width="400" height="20"/></g>
        <g fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2.2"><polygon points="86,6 314,6 430,296 -30,296"/><line x1="40" y1="120" x2="360" y2="120"/><ellipse cx="200" cy="120" rx="52" ry="20"/><polygon points="150,6 250,6 262,34 138,34"/></g>
        <circle cx="200" cy="120" r="3" fill="#fff"/><rect width="400" height="300" fill="url(#rhpf)"/></g></svg>
    <div class="rh-in">
      <div class="rh-logo">FM<span>2027</span></div><div class="rh-sub">© BAKUSA</div>
      <div class="rh-phone"><svg viewBox="0 0 120 200" aria-hidden="true">
        <defs><linearGradient id="rhg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f9e4f"/><stop offset="1" stop-color="#1d7a3a"/></linearGradient></defs>
        <rect x="4" y="4" width="112" height="192" rx="18" fill="#0d0b1d" stroke="#e8ecff" stroke-width="4"/>
        <rect x="12" y="16" width="96" height="168" rx="8" fill="url(#rhg)"/>
        <g fill="rgba(255,255,255,.07)"><rect x="12" y="16" width="96" height="21"/><rect x="12" y="58" width="96" height="21"/><rect x="12" y="100" width="96" height="21"/><rect x="12" y="142" width="96" height="21"/></g>
        <g fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.6"><rect x="18" y="22" width="84" height="156" rx="1"/><line x1="18" y1="100" x2="102" y2="100"/><circle cx="60" cy="100" r="14"/><rect x="38" y="22" width="44" height="22"/><rect x="38" y="156" width="44" height="22"/></g>
        <circle class="rh-ball" cx="60" cy="100" r="5" fill="#fff" stroke="#111" stroke-width="1"/>
        <rect x="48" y="8" width="24" height="3" rx="1.5" fill="#2a2740"/></svg>
        <div class="rh-arrow">↻</div></div>
      <div class="rh-card"><b>Bitte Handy drehen</b><small>Der Anpfiff erfolgt im Querformat</small><div class="rh-dots"><i></i><i></i><i></i></div></div>
    </div>`;
  document.body.appendChild(hint);
}
const app = new App(root);
// v7.0.5: after an update show what's new – also when the game restarts straight into a save
setTimeout(() => import('./ui/whatsnew.js').then((m) => m.showWhatsNew(null)).catch(() => {}), 1500);
window.ufm = app; // handy for debugging in the console
import('./manager/season.js').then((S) => { window.ufmQA = { week: () => S.finishWeek(app.world, S.newRng(app.world)) }; }); // QA hook: simulate one week
import('./manager/tourney.js').then((m) => { window.ufmDev = { startTourney: m.startTourney }; }).catch(() => {});
preloadCrests().finally(async () => {
  app.render();
  // v2.6: the launcher can open the game straight into a save (#continue=slot)
  const m = location.hash.match(/continue=([^&]+)/);
  if (m) {
    history.replaceState(null, '', location.pathname);
    const slot = decodeURIComponent(m[1]);
    const w = await loadGame(slot);
    if (w) { app.world = w; app.slot = slot === 'auto' ? 'slot1' : slot; app.go('home'); }
  }
});
