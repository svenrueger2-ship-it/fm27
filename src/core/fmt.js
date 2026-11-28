// v3.0.1 – all amounts are shown as decimal numbers with two places (German format)
// v8.0 performance: one cached Intl.NumberFormat per locale/options – toLocaleString() builds a new one on every call
const NF = new Map();
export function numFmt(loc, opt) {
  const k = (loc || '') + '|' + (opt ? JSON.stringify(opt) : '');
  let f = NF.get(k); if (!f) { f = new Intl.NumberFormat(loc, opt); NF.set(k, f); }
  return f;
}
const nativeTLS = Number.prototype.toLocaleString;
if (!Number.prototype.toLocaleString.__cached) {
  const fast = function (loc, opt) { try { return numFmt(loc, opt).format(this); } catch { return nativeTLS.call(this, loc, opt); } };
  fast.__cached = true;
  Number.prototype.toLocaleString = fast; // same output, ~20× faster
}
const D2F = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const dec2 = (n) => D2F.format(+n || 0);
export const eur = (v) => (v == null ? '–' : `${dec2(Math.round(+v * 100) / 100)} €`);
export function money(v) {
  if (v == null) return '–';
  const a = Math.abs(v);
  if (a >= 1e9) return dec2(v / 1e9) + ' Mrd. €';
  if (a >= 1e6) return dec2(v / 1e6) + ' Mio. €';
  if (a >= 1e3) return dec2(v / 1e3) + ' Tsd. €';
  return eur(v);
}
