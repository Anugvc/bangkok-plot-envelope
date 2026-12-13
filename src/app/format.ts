// Number formatting: units on every number (06 §6).
const nf = (d: number) => new Intl.NumberFormat('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
export const num = (v: number, d = 0) => (Number.isFinite(v) ? nf(d).format(v) : '—');
export const m2 = (v: number) => `${num(v)} m²`;
export const m = (v: number, d = 1) => `${num(v, d)} m`;
export const pct = (v: number, d = 0) => `${num(v * 100, d)}%`;
export const ratio = (v: number) => `${num(v, 2)} : 1`;
