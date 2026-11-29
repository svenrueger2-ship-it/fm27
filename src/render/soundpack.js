// v9.0.2 Eigene Sounds: the player can import real recordings (e.g. CC0 stadium recordings from
// freesound.org) per slot. Files are stored locally in IndexedDB and replace the synthesised sound.
export const SLOTS = {
  ambience: { name: 'Stadion-Atmosphäre', hint: 'Lange Aufnahme (30 s+), läuft in Schleife', icon: '🏟️' },
  goal: { name: 'Torjubel', hint: 'Lauter Jubel, 4–10 s', icon: '⚽' },
  ooh: { name: 'Raunen bei Großchance', hint: '„Uuuh“, 2–4 s', icon: '😮' },
  applause: { name: 'Applaus', hint: '3–6 s', icon: '👏' },
  boo: { name: 'Pfiffe / Buhrufe', hint: '2–5 s', icon: '👎' },
  chant: { name: 'Fangesang', hint: 'Gesang aus der Kurve, 5–20 s', icon: '🎶' },
  whistle: { name: 'Schiedsrichterpfiff', hint: 'Ein kurzer Pfiff, unter 1 s', icon: '📣' },
  music: { name: 'Menü-Musik', hint: 'Eigene Musik statt der eingebauten Hymne', icon: '🎵' },
};
const DB = 'fm27-sounds', STORE = 'files';
let dbp = null;
const open = () => (dbp ||= new Promise((res, rej) => {
  const r = indexedDB.open(DB, 1);
  r.onupgradeneeded = () => r.result.createObjectStore(STORE);
  r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
}));
const tx = async (mode, fn) => { const db = await open(); return new Promise((res, rej) => { const t = db.transaction(STORE, mode); const out = fn(t.objectStore(STORE)); t.oncomplete = () => res(out?.result ?? out); t.onerror = () => rej(t.error); }); };

let INDEX = null;
export async function packIndex() {
  if (INDEX) return INDEX;
  try { INDEX = (await tx('readonly', (s) => s.get('__index'))) || {}; } catch { INDEX = {}; }
  return INDEX;
}
export async function saveSound(slot, file) {
  const blob = new Blob([await file.arrayBuffer()], { type: file.type || 'audio/mpeg' });
  // check that the browser can decode it before storing
  const c = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 44100, 44100);
  const buf = await c.decodeAudioData(await blob.arrayBuffer());
  const idx = await packIndex();
  idx[slot] = { name: file.name, size: blob.size, sec: Math.round(buf.duration * 10) / 10 };
  await tx('readwrite', (s) => { s.put(blob, slot); s.put(idx, '__index'); });
  DECODED.delete(slot);
  return idx[slot];
}
export async function removeSound(slot) {
  const idx = await packIndex(); delete idx[slot];
  await tx('readwrite', (s) => { s.delete(slot); s.put(idx, '__index'); });
  DECODED.delete(slot);
}
const DECODED = new Map();
/** Decoded AudioBuffer of a slot for the given context, or null. */
export async function packBuffer(ctx, slot) {
  const idx = await packIndex(); if (!idx[slot]) return null;
  const key = slot;
  if (DECODED.has(key) && DECODED.get(key).ctx === ctx) return DECODED.get(key).p;
  const p = tx('readonly', (s) => s.get(slot)).then((blob) => blob ? blob.arrayBuffer() : null).then((ab) => ab ? ctx.decodeAudioData(ab) : null).catch(() => null);
  DECODED.set(key, { ctx, p });
  return p;
}
/** Play a short preview of a slot. */
export async function previewSound(slot) {
  const c = new (window.AudioContext || window.webkitAudioContext)();
  const b = await packBuffer(c, slot); if (!b) { c.close(); return; }
  const s = c.createBufferSource(); s.buffer = b; const g = c.createGain(); g.gain.value = 0.8; s.connect(g).connect(c.destination); s.start(); s.stop(c.currentTime + Math.min(6, b.duration));
  s.onended = () => c.close();
}
