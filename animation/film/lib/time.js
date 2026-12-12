// Time helpers: every value in the film is a pure function of t.
export const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
export const lerp = (a, b, k) => a + (b - a) * k;
export const ramp = (t, a, b) => (b === a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a)));
export const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

export const ease = {
  linear: (x) => x,
  sineInOut: (x) => 0.5 - 0.5 * Math.cos(Math.PI * x),
  sineOut: (x) => Math.sin((Math.PI * x) / 2),
  sineIn: (x) => 1 - Math.cos((Math.PI * x) / 2),
  cubicInOut: (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  cubicOut: (x) => 1 - Math.pow(1 - x, 3),
  cubicIn: (x) => x * x * x,
  quadIn: (x) => x * x,
  quadOut: (x) => 1 - (1 - x) * (1 - x),
  expoOut: (x) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  expoInOut: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2),
  backOut: (x) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); },
  smooth: (x) => x * x * (3 - 2 * x),
};

// Eased 0..1 between a and b.
export const ez = (t, a, b, f = ease.sineInOut) => f(ramp(t, a, b));
// Up at a..b, down at c..d.
export const pulse = (t, a, b, c, d, f = ease.sineInOut) => ez(t, a, b, f) * (1 - ez(t, c, d, f));

// Closed-form damped spring from 0 to 1 starting at t0 (pop-ins that overshoot and settle).
export function spring(t, t0, { freq = 3.2, damp = 0.32 } = {}) {
  const x = t - t0;
  if (x <= 0) return 0;
  const w = 2 * Math.PI * freq;
  return 1 - Math.exp(-damp * w * x) * Math.cos(w * Math.sqrt(1 - damp * damp) * x);
}

// Decaying shake impulse: returns a value in roughly [-1, 1].
export function shake(t, t0, { dur = 0.5, freq = 13, seed = 1 } = {}) {
  const x = t - t0;
  if (x < 0 || x > dur) return 0;
  const env = Math.pow(1 - x / dur, 2);
  return env * (Math.sin(x * freq * 6.283 + seed) * 0.7 + Math.sin(x * freq * 1.7 * 6.283 + seed * 3.1) * 0.3);
}

// Deterministic hash noise for wobble.
export function hash(n) { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
export function noise1(x, seed = 0) {
  const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
  return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1;
}

// Piecewise keyed scalar: keys = [[t, v, easeFn?], ...]; eases from the previous key's value.
export function keyed(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [t1, v1, f] = keys[i];
    if (t <= t1) {
      const [t0, v0] = keys[i - 1];
      return lerp(v0, v1, (f || ease.sineInOut)(ramp(t, t0, t1)));
    }
  }
  return keys[keys.length - 1][1];
}
export function keyed3(t, keys) {
  return [0, 1, 2].map((i) => keyed(t, keys.map(([tt, v, f]) => [tt, v[i], f])));
}

// Timeline of narration chunks (from timeline.json).
export function makeTimeline(data) {
  const by = Object.fromEntries(data.chunks.map((c) => [c.key, c]));
  const T = (k, frac = 0) => { const c = by[k]; if (!c) throw new Error('no chunk ' + k); return c.start + (c.end - c.start) * frac; };
  const TE = (k) => by[k].end;
  return { T, TE, duration: data.duration, chunks: data.chunks };
}
