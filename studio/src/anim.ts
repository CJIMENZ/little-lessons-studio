// Small deterministic animation helpers. Everything is a pure function of time so renders are repeatable.
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const easeInOut = (x: number) => { const t = clamp01(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3);
export const easeIn = (x: number) => Math.pow(clamp01(x), 3);
/** eased 0→1 progress over [a, a+len] */
export const ramp = (t: number, a: number, len: number, ease = easeInOut) => ease((t - a) / len);
/** smooth 0→1→0 bump over [a, a+len] */
export const bump = (t: number, a: number, len: number) => (t < a || t > a + len ? 0 : Math.sin(Math.PI * ((t - a) / len)) ** 2);
/** damped oscillation starting at a: gentle wobble that settles */
export const wobble = (t: number, a: number, freq = 1, decay = 2) => (t < a ? 0 : Math.sin(2 * Math.PI * freq * (t - a)) * Math.exp(-decay * (t - a)));
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
/** soft settle spring (critically damped-ish, tiny overshoot) */
export const settle = (t: number, a: number, dur = 1.1) => {
  if (t <= a) return 0;
  const x = (t - a) / dur;
  if (x >= 1.6) return 1;
  return 1 - Math.exp(-5.2 * x) * Math.cos(2.2 * x);
};

/** One readable gesture 0→1 with a small anticipation (dip below 0) and a soft overshoot that settles. */
export const gesture = (mt: number, len = 1.2) => {
  if (mt <= 0) return 0;
  const a = 0.2 * len, b = 0.72 * len;
  if (mt < a) return -0.1 * easeInOut(mt / a);
  if (mt < b) return -0.1 + 1.14 * easeInOut((mt - a) / (b - a));
  if (mt < len) return 1.04 - 0.04 * easeInOut((mt - b) / (len - b));
  return 1;
};
/** There-and-back gesture 0→1→0 with anticipation and a tiny undershoot on return. */
export const pulse = (mt: number, len = 1.4) => {
  if (mt <= 0 || mt >= len) return 0;
  const a = 0.15 * len;
  if (mt < a) return -0.08 * Math.sin((Math.PI / 2) * (mt / a));
  const x = (mt - a) / (len - a);
  return -0.08 * (1 - x) + Math.sin(Math.PI * x) ** 1.4 * 1.0 - 0.04 * Math.sin(Math.PI * x * 2) * x;
};
