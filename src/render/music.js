// v9.0.2 Menü-Musik: a generative stadium-anthem track made with Web Audio (no audio files, works offline).
// Four chord progressions in the same key alternate, with a warm pad, sub bass, a plucked arpeggio,
// soft drums and a slow "crowd" swell. If the player imported an own music file (sound pack, slot
// "music"), that file is looped instead. Starts after the first click/key (browser autoplay rules).
import { packBuffer } from './soundpack.js';

let ctx = null, M = null;
const A = 440, midi = (n) => A * Math.pow(2, (n - 69) / 12);
// A minor – F – C – G (and variations), as MIDI root + chord tones
const PROGS = [
  [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],
  [[53, 57, 60], [55, 59, 62], [57, 60, 64], [52, 55, 59]],
  [[57, 60, 64], [55, 59, 62], [53, 57, 60], [55, 59, 62]],
  [[50, 53, 57], [53, 57, 60], [48, 52, 55], [55, 59, 62]],
];
// v9.0.2 radio: several generative "stations" plus the player's own music file
export const TRACKS = [
  { id: 'anthem', name: 'Flutlicht-Hymne', bpm: 104, progs: PROGS, pad: 0.05, clap: true, arp: 'triangle', bassEvery: 2 },
  { id: 'lounge', name: 'Kabinen-Lounge', bpm: 84, pad: 0.045, clap: false, arp: 'sine', bassEvery: 4,
    progs: [[[50, 53, 57, 60], [55, 59, 62, 65], [48, 52, 55, 59], [45, 48, 52, 55]], [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 59, 62, 65]]] },
  { id: 'drive', name: 'Matchday Drive', bpm: 124, pad: 0.038, clap: true, arp: 'square', bassEvery: 1, four: true,
    progs: [[[52, 55, 59], [48, 52, 55], [55, 59, 62], [50, 54, 57]], [[48, 52, 55], [55, 59, 62], [52, 55, 59], [50, 54, 57]]] },
];
let trackIdx = 0;
const listeners = new Set();
export const onMusic = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach((f) => { try { f(musicState()); } catch { /* ignore */ } });
export function musicState() { const t = M?.own ? { name: 'Eigene Musik' } : TRACKS[trackIdx]; return { playing: !!M && !M.stopping, track: t.name, idx: trackIdx, vol: M?.vol }; }
let BEAT = 60 / 104, BAR = BEAT * 4;

function reverbIR(c) {
  const len = Math.floor(c.sampleRate * 2.4), b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6) * 0.6; }
  return b;
}

export const musicPlaying = () => !!M && !M.stopping;

export async function startMusic(volume = 0.5, idx = null) {
  if (idx != null && idx !== trackIdx) { trackIdx = ((idx % (TRACKS.length + 1)) + TRACKS.length + 1) % (TRACKS.length + 1); if (M) stopMusic(0.4); await new Promise((r) => setTimeout(r, 450)); }
  if (volume <= 0) { stopMusic(); return; }
  if (M && !M.stopping) { setMusicVolume(volume); return; }
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  if (ctx.state === 'suspended') { try { await ctx.resume(); } catch { /* needs a gesture */ } }
  if (M) { try { M.master.disconnect(); } catch { /* old */ } clearInterval(M.timer); }
  const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(master);
  const verb = ctx.createConvolver(); verb.buffer = reverbIR(ctx); const wet = ctx.createGain(); wet.gain.value = 0.28; verb.connect(wet).connect(comp);
  const bus = ctx.createGain(); bus.gain.value = 0.9; bus.connect(comp); bus.connect(verb);
  const own = trackIdx === TRACKS.length ? await packBuffer(ctx, 'music').catch(() => null) : null;
  if (trackIdx === TRACKS.length && !own) trackIdx = 0; // no own file → first station
  const T = TRACKS[trackIdx] || TRACKS[0]; BEAT = 60 / T.bpm; BAR = BEAT * 4;
  M = { master, bus, comp, stopping: false, next: ctx.currentTime + 0.1, step: 0, prog: 0, vol: volume, src: null, T, own: !!own };
  master.gain.linearRampToValueAtTime(volume * 0.55, ctx.currentTime + 2.5);
  emit();
  if (own) { const s = ctx.createBufferSource(); s.buffer = own; s.loop = true; s.connect(comp); s.start(); M.src = s; return; }
  const noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const nd = noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  M.noise = noise;
  M.timer = setInterval(schedule, 90);
  schedule();
}

function schedule() {
  if (!M || M.stopping) return;
  while (M.next < ctx.currentTime + 0.35) { playStep(M.step, M.next); M.next += BEAT / 2; M.step++; }
}

// one eighth note per step; 8 steps per bar, 4 bars per progression, 16 bars per "song part"
function playStep(step, t) {
  const T = M.T, P = T.progs;
  const bar = Math.floor(step / 8), inBar = step % 8, part = Math.floor(bar / 16) % 4;
  if (bar % 4 === 0 && inBar === 0) M.prog = (part + Math.floor(bar / 4)) % P.length;
  const chord = P[M.prog][bar % 4];
  const intro = bar < 4, drums = bar >= 4 && !(part === 2 && bar % 16 < 4);
  if (inBar === 0) pad(chord, t, BAR * 0.98, T.pad);
  if (!intro && inBar % T.bassEvery === 0) bass(chord[0] - 12, t, BEAT * 0.45 * T.bassEvery, inBar === 0 ? 1 : 0.7);
  if (bar >= 2) { const arp = [0, 1, 2, 1, 2, 0, 1, 2][inBar] % chord.length; pluck(chord[arp] + 12 + (inBar === 4 ? 12 : 0), t, inBar % 2 ? 0.05 : 0.08, T.arp); }
  if (drums) {
    if (inBar === 0 || inBar === 4 || (T.four && inBar % 2 === 0)) kick(t);
    if (T.clap && (inBar === 2 || inBar === 6)) clap(t);
    hat(t, inBar % 2 ? 0.018 : 0.03);
  }
  if (bar % 16 === 15 && inBar === 0) swell(t, BAR);
}

function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); }
function pad(chord, t, dur, lvl = 0.05) {
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(700, t); lp.frequency.linearRampToValueAtTime(1500, t + dur * 0.5); lp.frequency.linearRampToValueAtTime(800, t + dur); lp.Q.value = 0.6;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(lvl, t + 0.6); g.gain.setValueAtTime(lvl, t + dur - 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.3);
  lp.connect(g).connect(M.bus);
  for (const n of chord) for (const det of [-7, 7]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = midi(n); o.detune.value = det; o.connect(lp); o.start(t); o.stop(t + dur + 0.4); }
}
function bass(n, t, dur, v) { const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = midi(n); const g = ctx.createGain(); env(g, t, 0.01, 0.16 * v, dur); o.connect(g).connect(M.comp); o.start(t); o.stop(t + dur + 0.05); }
function pluck(n, t, v, type = 'triangle') {
  const o = ctx.createOscillator(); o.type = type; if (type === 'square') v *= 0.45; o.frequency.value = midi(n);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(600, t + 0.3);
  const g = ctx.createGain(); env(g, t, 0.005, v, 0.42); const p = ctx.createStereoPanner(); p.pan.value = Math.sin(t * 1.7) * 0.5;
  o.connect(lp).connect(g).connect(p).connect(M.bus); o.start(t); o.stop(t + 0.45);
}
function kick(t) { const o = ctx.createOscillator(); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14); const g = ctx.createGain(); env(g, t, 0.003, 0.32, 0.3); o.connect(g).connect(M.comp); o.start(t); o.stop(t + 0.32); }
function noiseHit(t, f, q, peak, dur, type = 'bandpass', dest = M.bus) {
  const s = ctx.createBufferSource(); s.buffer = M.noise; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = ctx.createGain(); env(g, t, 0.002, peak, dur); s.connect(fl).connect(g).connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
}
function clap(t) { for (let k = 0; k < 3; k++) noiseHit(t + k * 0.012, 1500, 0.9, 0.09, 0.16); }
function hat(t, v) { noiseHit(t, 9000, 0.7, v, 0.05, 'highpass'); }
function swell(t, dur) { // distant crowd "ooooh" before a new part
  const s = ctx.createBufferSource(); s.buffer = M.noise; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = 1.2;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f).connect(g).connect(M.bus); s.start(t); s.stop(t + dur + 0.05);
}

export function setMusicVolume(v) { if (!M || !ctx) return; M.vol = v; M.master.gain.setTargetAtTime(v * 0.55, ctx.currentTime, 0.3); if (v <= 0) stopMusic(); }
export function nextTrack(vol) { return startMusic(vol ?? M?.vol ?? 0.5, trackIdx + 1); }
export function stopMusic(fade = 1.2) {
  if (!M || M.stopping || !ctx) return;
  const m = M; m.stopping = true; clearInterval(m.timer); setTimeout(emit, 0);
  m.master.gain.cancelScheduledValues(ctx.currentTime); m.master.gain.setTargetAtTime(0, ctx.currentTime, fade / 4);
  setTimeout(() => { try { m.src?.stop(); m.master.disconnect(); } catch { /* gone */ } if (M === m) M = null; }, fade * 1000 + 300);
}
