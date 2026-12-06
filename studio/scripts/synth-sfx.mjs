// Quiet, sparse sound effects synthesised locally (no samples, no downloads).
// Writes 48 kHz mono 16-bit WAVs to public/audio/sfx/.
import { writeFileSync, mkdirSync } from 'node:fs';
const SR = 48000;
let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296) * 2 - 1; // deterministic noise
const buf = (sec) => new Float32Array(Math.round(sec * SR));
// biquad band-pass / low-pass (RBJ cookbook)
function biquad(x, type, f, q = 0.707) {
  const w = 2 * Math.PI * f / SR, a = Math.sin(w) / (2 * q), c = Math.cos(w);
  let b0, b1, b2, a0 = 1 + a, a1 = -2 * c, a2 = 1 - a;
  if (type === 'lp') { b0 = (1 - c) / 2; b1 = 1 - c; b2 = (1 - c) / 2; }
  else if (type === 'bp') { b0 = a; b1 = 0; b2 = -a; }
  else { b0 = (1 + c) / 2; b1 = -(1 + c); b2 = (1 + c) / 2; }
  const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) { const v = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
  return y;
}
const env = (i, atk, dec) => { const t = i / SR; return t < atk ? t / atk : Math.exp(-(t - atk) / dec); };
const mixInto = (dst, src, at, g = 1) => { const o = Math.round(at * SR); for (let i = 0; i < src.length && o + i < dst.length; i++) dst[o + i] += src[i] * g; };
function normalize(x, peakDb) { let m = 0; for (const v of x) m = Math.max(m, Math.abs(v)); const g = Math.pow(10, peakDb / 20) / (m || 1); return x.map((v) => v * g); }
function fadeOut(x, sec = 0.03) { const n = Math.round(sec * SR); for (let i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; return x; }
function wav(name, x) {
  const d = Buffer.alloc(44 + x.length * 2);
  d.write('RIFF', 0); d.writeUInt32LE(36 + x.length * 2, 4); d.write('WAVE', 8); d.write('fmt ', 12); d.writeUInt32LE(16, 16);
  d.writeUInt16LE(1, 20); d.writeUInt16LE(1, 22); d.writeUInt32LE(SR, 24); d.writeUInt32LE(SR * 2, 28); d.writeUInt16LE(2, 32); d.writeUInt16LE(16, 34);
  d.write('data', 36); d.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => d.writeInt16LE(Math.max(-32768, Math.min(32767, Math.round(v * 32767))), 44 + i * 2));
  writeFileSync(new URL(`../public/audio/sfx/${name}.wav`, import.meta.url), d);
}
mkdirSync(new URL('../public/audio/sfx/', import.meta.url), { recursive: true });

// soft snap: two soft woody clicks (jaw closing), low-passed, very short
{ const x = buf(0.35); const n = buf(0.35).map(() => rnd());
  const click = (f) => biquad(n.map((v, i) => v * env(i, 0.002, 0.018)), 'bp', f, 1.4);
  mixInto(x, click(1400), 0, 1); mixInto(x, click(900), 0.035, 0.7);
  const knock = buf(0.3).map((_, i) => Math.sin(2 * Math.PI * 190 * i / SR) * env(i, 0.003, 0.05)); mixInto(x, knock, 0.03, 0.6);
  wav('snap', fadeOut(normalize(biquad(x, 'lp', 3500), -8))); }

// soft pretend bite: a gentle "crunch" (three tiny filtered noise grains) plus a soft "mm" tone
{ const x = buf(0.6);
  [0, 0.05, 0.11].forEach((at, k) => { const g = buf(0.12).map((_, i) => rnd() * env(i, 0.004, 0.025)); mixInto(x, biquad(g, 'bp', 2200 - k * 300, 1.2), at, 1 - k * 0.2); });
  wav('bite', fadeOut(normalize(biquad(x, 'lp', 4500), -10))); }

// one soft drum tap: low membrane with a pitch drop and a little felt noise
{ const x = buf(0.9); let ph = 0;
  for (let i = 0; i < x.length; i++) { const t = i / SR; const f = 95 + 45 * Math.exp(-t / 0.04); ph += 2 * Math.PI * f / SR; x[i] = Math.sin(ph) * env(i, 0.004, 0.22); }
  const felt = biquad(buf(0.1).map((_, i) => rnd() * env(i, 0.002, 0.02)), 'lp', 900); mixInto(x, felt, 0, 0.4);
  wav('drum', fadeOut(normalize(x, -6))); }

// xylophone: three soft wooden notes (C5, E5, G5) at 0.0, 0.35, 0.70 s
{ const x = buf(1.9);
  const note = (f) => buf(1.1).map((_, i) => (Math.sin(2 * Math.PI * f * i / SR) + 0.25 * Math.sin(2 * Math.PI * f * 3.9 * i / SR) * Math.exp(-i / SR / 0.05)) * env(i, 0.003, 0.32));
  [[523.25, 0], [659.25, 0.35], [783.99, 0.7]].forEach(([f, at]) => mixInto(x, note(f), at, 1));
  wav('xylophone', fadeOut(normalize(x, -9))); }
// tick: a tiny soft wooden tick for each counted picture (LL02)
{ const x = buf(0.25);
  const tone = buf(0.25).map((_, i) => (Math.sin(2 * Math.PI * 1180 * i / SR) * 0.6 + Math.sin(2 * Math.PI * 620 * i / SR) * 0.4) * env(i, 0.002, 0.035));
  mixInto(x, tone, 0, 1);
  wav('tick', fadeOut(normalize(biquad(x, 'lp', 3000), -12))); }
console.log('sfx: snap bite drum xylophone tick');
