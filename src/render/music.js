// v9.0.4 FM27 radio: five clearly different generative tracks (Web Audio, no files, works offline).
// Each station has its own tempo, key, instruments, rhythm and melody:
//  1 Flutlicht-Hymne  – anthem: big pad, piano chords, a sung-like lead melody, toms
//  2 Kabinen-Lounge   – lo-fi hip-hop: electric piano, jazzy 7th/9th chords, swung boom-bap, vinyl crackle
//  3 Matchday Drive   – synthwave/house: four-on-the-floor, pumping pad, 16th bassline, pluck riff
//  4 Kurve & Trommeln – ultras: drum corps, brass stabs, crowd "oh-oh" chant swells
//  5 Taktiktafel      – calm solo piano with reverb, no drums
// The player's own music file (sound pack slot "music") is a sixth station.
import { packBuffer } from './soundpack.js';

let ctx = null, M = null;
const midi = (n) => 440 * Math.pow(2, (n - 69) / 12);
const rnd = (a, b) => a + Math.random() * (b - a);

// ------------------------------------------------------------------ instruments
function env(g, t, a, peak, d) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + d); }
function out(node, pan = 0, dest = M.bus) { if (!pan) { node.connect(dest); return; } const p = ctx.createStereoPanner(); p.pan.value = pan; node.connect(p).connect(dest); }
function tone(type, n, t, dur, v, { attack = 0.01, cutoff = 0, q = 0.7, detune = 0, pan = 0, dest, vib = 0, glideFrom = null } = {}) {
  const o = ctx.createOscillator(); o.type = type; o.detune.value = detune;
  if (glideFrom != null) { o.frequency.setValueAtTime(midi(glideFrom), t); o.frequency.exponentialRampToValueAtTime(midi(n), t + 0.07); } else o.frequency.value = midi(n);
  if (vib) { const l = ctx.createOscillator(); l.frequency.value = 5.2; const lg = ctx.createGain(); lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(vib, t + 0.25); l.connect(lg).connect(o.frequency); l.start(t); l.stop(t + dur + 0.1); }
  const g = ctx.createGain(); env(g, t, attack, v, dur);
  let n0 = o; if (cutoff) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; f.Q.value = q; n0 = o.connect(f); }
  n0.connect(g); out(g, pan, dest || M.bus); o.start(t); o.stop(t + dur + 0.05);
}
function pad(chord, t, dur, v, { type = 'sawtooth', cutoff = 1200, sweep = true, dest } = {}) {
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 0.6;
  f.frequency.setValueAtTime(cutoff * 0.6, t); if (sweep) { f.frequency.linearRampToValueAtTime(cutoff * 1.3, t + dur * 0.5); f.frequency.linearRampToValueAtTime(cutoff * 0.7, t + dur); }
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.6, dur * 0.3)); g.gain.setValueAtTime(v, t + dur - 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4);
  f.connect(g).connect(dest || M.bus);
  for (const n of chord) for (const d of [-8, 8]) { const o = ctx.createOscillator(); o.type = type; o.frequency.value = midi(n); o.detune.value = d; o.connect(f); o.start(t); o.stop(t + dur + 0.5); }
}
function piano(n, t, v, dur = 1.6, pan = 0) { // hammered string: bright attack, upper partials decay fast
  for (const [h, a, dec] of [[1, 1, dur], [2, 0.45, dur * 0.6], [3, 0.18, dur * 0.35], [4, 0.08, dur * 0.2]]) {
    const o = ctx.createOscillator(); o.type = h === 1 ? 'triangle' : 'sine'; o.frequency.value = midi(n) * h * (1 + (h - 1) * 0.0008);
    const g = ctx.createGain(); env(g, t, 0.004, v * a, dec); o.connect(g); out(g, pan); o.start(t); o.stop(t + dec + 0.05);
  }
}
function epiano(n, t, v, dur = 1.2, pan = 0) { // Rhodes-like: sine body + bell tine that fades quickly, tremolo
  const o = ctx.createOscillator(); o.frequency.value = midi(n); const m = ctx.createOscillator(); m.frequency.value = midi(n) * 14; const mg = ctx.createGain(); env(mg, t, 0.002, midi(n) * 0.9, 0.35); m.connect(mg).connect(o.frequency);
  const g = ctx.createGain(); env(g, t, 0.006, v, dur); const trem = ctx.createOscillator(); trem.frequency.value = 4.5; const tg = ctx.createGain(); tg.gain.value = v * 0.25; trem.connect(tg).connect(g.gain);
  o.connect(g); out(g, pan); for (const x of [o, m, trem]) { x.start(t); x.stop(t + dur + 0.05); }
}
function noise(t, { f = 1000, q = 1, type = 'bandpass', v = 0.1, dur = 0.1, attack = 0.002, pan = 0, dest } = {}) {
  const s = ctx.createBufferSource(); s.buffer = M.noise; const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q;
  const g = ctx.createGain(); env(g, t, attack, v, dur); s.connect(fl).connect(g); out(g, pan, dest || M.drums); s.start(t, rnd(0, 0.8)); s.stop(t + dur + 0.02);
}
function kick(t, v = 0.34, low = 42) { const o = ctx.createOscillator(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(low, t + 0.13); const g = ctx.createGain(); env(g, t, 0.003, v, 0.32); o.connect(g).connect(M.drums); o.start(t); o.stop(t + 0.34); }
function snare(t, v = 0.16, tight = false) { noise(t, { f: tight ? 2600 : 1800, q: 0.8, v, dur: tight ? 0.12 : 0.2 }); const o = ctx.createOscillator(); o.frequency.setValueAtTime(200, t); o.frequency.exponentialRampToValueAtTime(140, t + 0.08); const g = ctx.createGain(); env(g, t, 0.002, v * 0.6, 0.1); o.connect(g).connect(M.drums); o.start(t); o.stop(t + 0.12); }
function hat(t, v = 0.03, open = false, pan = 0.2) { noise(t, { f: 8500, type: 'highpass', q: 0.7, v, dur: open ? 0.28 : 0.045, pan }); }
function clap(t, v = 0.1) { for (let k = 0; k < 3; k++) noise(t + k * 0.011, { f: 1400, q: 0.9, v, dur: 0.15 }); }
function tom(t, n, v = 0.22, pan = 0) { const o = ctx.createOscillator(); o.frequency.setValueAtTime(midi(n) * 1.5, t); o.frequency.exponentialRampToValueAtTime(midi(n), t + 0.08); const g = ctx.createGain(); env(g, t, 0.003, v, 0.4); o.connect(g); out(g, pan, M.drums); o.start(t); o.stop(t + 0.42); noise(t, { f: 600, v: v * 0.25, dur: 0.06, pan }); }
function brass(chord, t, dur, v) { // short brass stab: detuned saws through a fast-opening filter
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.Q.value = 2; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(2600, t + 0.06); f.frequency.exponentialRampToValueAtTime(900, t + dur);
  const g = ctx.createGain(); env(g, t, 0.02, v, dur); f.connect(g).connect(M.bus);
  for (const n of chord) for (const d of [-12, 0, 12]) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = midi(n); o.detune.value = d; o.connect(f); o.start(t); o.stop(t + dur + 0.05); }
}
function chant(t, v, notes) { // crowd "oh-oh": several detuned voices through a vowel filter
  for (const [n, at, d] of notes) {
    const f1 = ctx.createBiquadFilter(); f1.type = 'bandpass'; f1.frequency.value = 520; f1.Q.value = 3;
    const g = ctx.createGain(); env(g, t + at, 0.08, v, d); f1.connect(g).connect(M.bus);
    for (let k = 0; k < 7; k++) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = midi(n + (k % 2 ? 12 : 0)); o.detune.value = rnd(-25, 25); o.connect(f1); o.start(t + at); o.stop(t + at + d + 0.1); }
    noise(t + at, { f: 700, q: 1, v: v * 0.4, dur: d, attack: 0.05, dest: M.bus });
  }
}
function crackle(t, dur) { for (let i = 0; i < 6; i++) if (Math.random() < 0.6) noise(t + rnd(0, dur), { f: rnd(2000, 6000), q: 4, v: rnd(0.01, 0.03), dur: 0.006, pan: rnd(-0.6, 0.6), dest: M.bus }); }
function pump(t, beat) { const g = M.pumpGain.gain; g.cancelScheduledValues(t); g.setValueAtTime(0.35, t); g.linearRampToValueAtTime(1, t + beat * 0.7); }

// ------------------------------------------------------------------ tracks (one step = a 16th note)
const C = (root, kind) => ({ maj: [0, 4, 7], min: [0, 3, 7], maj7: [0, 4, 7, 11], min7: [0, 3, 7, 10], dom7: [0, 4, 7, 10], min9: [0, 3, 7, 10, 14], sus: [0, 5, 7] }[kind]).map((x) => root + x);

export const TRACKS = [
  { id: 'anthem', name: 'Flutlicht-Hymne', bpm: 100, swing: 0,
    chords: [C(57, 'min'), C(53, 'maj'), C(48, 'maj'), C(55, 'maj')],
    melody: [[0, 76, 6], [6, 74, 2], [8, 72, 4], [12, 71, 4], [16, 72, 6], [22, 74, 2], [24, 76, 8], [32, 77, 6], [38, 76, 2], [40, 74, 4], [44, 72, 4], [48, 74, 6], [54, 72, 2], [56, 71, 8]],
    step(s, t, T) {
      const bar = Math.floor(s / 16), i = s % 16, ch = T.chords[bar % 4], B = T.beat;
      if (i === 0) { pad(ch.map((n) => n + 12), t, B * 4, 0.035, { cutoff: 1500 }); for (const n of ch) piano(n, t, 0.07, 2.2, ((n % 3) - 1) * 0.3); }
      if (i === 8 && bar >= 2) for (const n of ch) piano(n + 12, t, 0.04, 1.2);
      if (i % 4 === 0 && bar >= 2) tone('sine', ch[0] - 12, t, B * 0.9, 0.17);
      if (bar >= 4) for (const [st, n, len] of T.melody) if (st === s % 64) tone('square', n, t, (B * len) / 4, 0.045, { cutoff: 2400, vib: 6, attack: 0.03 });
      if (bar >= 2) { if (i === 0 || i === 8 || (i === 10 && bar % 2)) kick(t, 0.3); if (i === 4 || i === 12) clap(t, 0.08); hat(t, i % 4 === 2 ? 0.03 : 0.012); }
      if (bar % 8 === 7 && i >= 8 && i % 2 === 0) tom(t, 45 - (i - 8), 0.2, (i - 12) / 8);
    } },
  { id: 'lounge', name: 'Kabinen-Lounge', bpm: 78, swing: 0.16,
    chords: [C(50, 'min9'), C(55, 'dom7'), C(48, 'maj7'), C(45, 'min7')],
    step(s, t, T) {
      const bar = Math.floor(s / 16), i = s % 16, ch = T.chords[bar % 4], B = T.beat;
      if (i === 0) ch.forEach((n, k) => epiano(n + 12, t + k * 0.018, 0.06, B * 3.6, (k - 2) * 0.2));
      if (i === 10 && bar % 2) ch.slice(1, 4).forEach((n, k) => epiano(n + 12, t + k * 0.02, 0.035, B * 1.2));
      if ([0, 6, 10].includes(i)) tone('sine', (i === 6 ? ch[2] : ch[0]) - 12, t, B * 0.8, 0.2, { cutoff: 400 });
      if (bar >= 1) { if (i === 0 || i === 7 || (i === 10 && bar % 2 === 0)) kick(t, 0.28, 48); if (i === 4 || i === 12) snare(t, 0.12); if (i % 2 === 0) hat(t, i % 4 ? 0.014 : 0.024, false, -0.3); }
      if (i % 4 === 0) crackle(t, B);
      if (bar % 4 === 3 && i === 12) tone('triangle', ch[3] + 24, t, B * 1.5, 0.03, { vib: 4 });
    } },
  { id: 'drive', name: 'Matchday Drive', bpm: 124, swing: 0,
    chords: [C(52, 'min'), C(48, 'maj'), C(55, 'maj'), C(50, 'maj')],
    riff: [0, 7, 12, 7, 15, 12, 7, 12],
    step(s, t, T) {
      const bar = Math.floor(s / 16), i = s % 16, ch = T.chords[bar % 4], B = T.beat, drop = bar % 16 >= 12 && bar % 16 < 14;
      if (i === 0) pad(ch.map((n) => n + 12), t, B * 4, 0.05, { cutoff: 1800, sweep: false, dest: M.pumpGain });
      if (!drop) { if (i % 4 === 0) { kick(t, 0.33, 45); pump(t, B); } if (i % 4 === 2) hat(t, 0.035, true, 0.25); if (i === 4 || i === 12) clap(t, 0.09); }
      tone('sawtooth', ch[0] - 12 + (i % 2 ? 12 : 0), t, B * 0.22, drop ? 0.04 : 0.075, { cutoff: 700 + (bar % 4) * 250, q: 4 });
      if (bar >= 4 && i % 2 === 0) tone('sawtooth', ch[0] + 12 + T.riff[(i / 2) % 8], t, B * 0.3, 0.035, { cutoff: 3000, pan: (i / 2) % 2 ? 0.35 : -0.35 });
    } },
  { id: 'ultras', name: 'Kurve & Trommeln', bpm: 132, swing: 0,
    chords: [C(55, 'maj'), C(53, 'maj'), C(48, 'maj'), C(55, 'sus')],
    step(s, t, T) {
      const bar = Math.floor(s / 16), i = s % 16, ch = T.chords[bar % 4], B = T.beat;
      if ([0, 4, 8].includes(i) || (bar % 2 && i === 14)) { kick(t, 0.36, 50); tom(t, 38, 0.12, -0.4); }
      if (i % 2 === 1 && bar % 4 === 3) snare(t, 0.06, true); else if (i === 12) snare(t, 0.14, true);
      if (i % 2 === 0) hat(t, 0.015, false, 0.4);
      if (bar % 4 === 1 && (i === 0 || i === 6 || i === 12)) for (let k = 0; k < 4; k++) clap(t + k * 0.008, 0.05);
      if (i === 0 && bar % 2 === 0) brass(ch, t, B * 0.8, 0.05);
      if (i === 6 && bar % 2 === 0) brass(ch.map((n) => n + 2), t, B * 0.4, 0.04);
      if (i === 0 && bar % 8 === 4) chant(t, 0.035, [[55, 0, B * 1.5], [59, B * 2, B * 1.5], [57, B * 4, B], [55, B * 5, B * 2.5]]);
    } },
  { id: 'piano', name: 'Taktiktafel (Piano)', bpm: 72, swing: 0.08,
    chords: [C(48, 'maj7'), C(45, 'min7'), C(53, 'maj7'), C(55, 'sus'), C(52, 'min7'), C(57, 'min7'), C(50, 'min7'), C(55, 'dom7')],
    step(s, t, T) {
      const bar = Math.floor(s / 16), i = s % 16, ch = T.chords[bar % 8];
      if (i === 0) piano(ch[0] - 12, t, 0.08, 3.5);
      if (i % 2 === 0) { const order = [0, 1, 2, 3, 2, 1, 3, 2]; const n = ch[order[i / 2] % ch.length] + 12 + (i >= 8 && bar % 2 ? 12 : 0); piano(n, t + rnd(0, 0.012), 0.05 + (i === 0 ? 0.02 : 0), 1.8, (i / 16 - 0.5) * 0.6); }
      if (bar % 4 === 3 && i === 12) piano(ch[ch.length - 1] + 24, t, 0.04, 2.5, 0.4);
    } },
];

let trackIdx = 0;
const listeners = new Set();
export const onMusic = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
const emit = () => listeners.forEach((f) => { try { f(musicState()); } catch { /* ignore */ } });
export function musicState() { const t = M?.own ? { name: 'Eigene Musik' } : TRACKS[trackIdx] || TRACKS[0]; return { playing: !!M && !M.stopping, track: t.name, idx: trackIdx, vol: M?.vol }; }
export const musicPlaying = () => !!M && !M.stopping;

function reverbIR(c, sec = 2.4) {
  const len = Math.floor(c.sampleRate * sec), b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6) * 0.6; }
  return b;
}

export async function startMusic(volume = 0.5, idx = null) {
  if (volume <= 0) { stopMusic(); return; }
  if (idx != null && idx !== trackIdx) { trackIdx = ((idx % (TRACKS.length + 1)) + TRACKS.length + 1) % (TRACKS.length + 1); if (M) { stopMusic(0.4); await new Promise((r) => setTimeout(r, 450)); } }
  if (M && !M.stopping) { setMusicVolume(volume); return; }
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
  if (ctx.state === 'suspended') { try { await ctx.resume(); } catch { /* needs a gesture */ } }
  if (M) { try { M.master.disconnect(); } catch { /* old */ } clearInterval(M.timer); }
  const master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(master);
  const own = trackIdx === TRACKS.length ? await packBuffer(ctx, 'music').catch(() => null) : null;
  if (trackIdx === TRACKS.length && !own) trackIdx = 0; // no own file → first station
  const T = TRACKS[trackIdx] || TRACKS[0];
  const verb = ctx.createConvolver(); verb.buffer = reverbIR(ctx, T.id === 'piano' ? 3.2 : T.id === 'ultras' ? 1.8 : 2.4);
  const wet = ctx.createGain(); wet.gain.value = T.id === 'piano' ? 0.45 : T.id === 'lounge' ? 0.18 : 0.28; verb.connect(wet).connect(comp);
  const bus = ctx.createGain(); bus.gain.value = 0.9; bus.connect(comp); bus.connect(verb);
  const drums = ctx.createGain(); drums.gain.value = 0.95; drums.connect(comp); const dv = ctx.createGain(); dv.gain.value = T.id === 'ultras' ? 0.35 : 0.12; drums.connect(dv).connect(verb);
  const pumpGain = ctx.createGain(); pumpGain.connect(bus);
  const nb = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  T.beat = 60 / T.bpm;
  M = { master, bus, drums, comp, pumpGain, noise: nb, stopping: false, next: ctx.currentTime + 0.12, step: 0, vol: volume, src: null, T, own: !!own };
  master.gain.linearRampToValueAtTime(volume * 0.55, ctx.currentTime + 2);
  emit();
  if (own) { const s = ctx.createBufferSource(); s.buffer = own; s.loop = true; s.connect(comp); s.start(); M.src = s; return; }
  M.timer = setInterval(schedule, 80);
  schedule();
}

function schedule() {
  if (!M || M.stopping) return;
  const T = M.T, sixteenth = T.beat / 4;
  while (M.next < ctx.currentTime + 0.3) {
    const sw = M.step % 2 === 1 ? sixteenth * T.swing : 0;
    try { T.step(M.step, M.next + sw, T); } catch (err) { if (!M.warned) { M.warned = true; console.warn('[music]', T.id, err?.message); } }
    M.next += sixteenth; M.step++;
  }
}

export function nextTrack(vol) { return startMusic(vol ?? M?.vol ?? 0.5, trackIdx + 1); }
export function prevTrack(vol) { return startMusic(vol ?? M?.vol ?? 0.5, trackIdx <= 0 ? TRACKS.length - 1 : trackIdx - 1); }
export function setMusicVolume(v) { if (!M || !ctx) return; M.vol = v; M.master.gain.setTargetAtTime(v * 0.55, ctx.currentTime, 0.3); if (v <= 0) stopMusic(); }
export function stopMusic(fade = 1.2) {
  if (!M || M.stopping || !ctx) return;
  const m = M; m.stopping = true; clearInterval(m.timer); setTimeout(emit, 0);
  m.master.gain.cancelScheduledValues(ctx.currentTime); m.master.gain.setTargetAtTime(0, ctx.currentTime, fade / 4);
  setTimeout(() => { try { m.src?.stop(); m.master.disconnect(); } catch { /* gone */ } if (M === m) M = null; }, fade * 1000 + 300);
}
