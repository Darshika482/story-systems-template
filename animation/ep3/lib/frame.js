// Episode 3 camera: a framing rig. A shot names what must be seen (points from the characters and
// props, evaluated at the current time) and the side it is seen from (compass yaw and tilt); the
// rig works out how far back the camera stands and where it sits so that all of them land inside
// a safe box on screen, so a moving subject can't slide out of frame. Between two shots the camera
// moves around the subject: target, yaw, tilt, distance (in log) and lens are blended with an ease,
// so every move is one clear arc from one composition to the next. A key may also give eye and
// look directly (the dives into and out of the bubbles).
import { ramp, noise1, keyed } from '../../film/lib/time.js';

const D2R = Math.PI / 180;
const val = (v, t) => (typeof v === 'function' ? v(t) : v);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const wrap = (x) => x - 2 * Math.PI * Math.round(x / (2 * Math.PI));
export const fwd = (yaw, pitch) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
const sstep = (u) => u * u * u * (u * (u * 6 - 15) + 10);

// fit points into the screen box [x0,x1]x[y0,y1] (NDC) looking along yaw/pitch; returns eye, target, dist
export function solveFrame(points, yawDeg, tiltDeg, fov, aspect, { x = [-0.78, 0.78], y = [-0.72, 0.8], minD = 0.35, maxD = 60, ax = 0.5, ay = 0.5, near = 0.25 } = {}) {
  const yaw = yawDeg * D2R, pitch = -tiltDeg * D2R;
  const f = fwd(yaw, pitch), r = norm(cross(f, [0, 1, 0])), u = cross(r, f);
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const p of points) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); }
  const c = [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
  const P = points.map((p) => { const d = sub(p, c); return [dot(d, r), dot(d, u), dot(d, f)]; });
  const tv = Math.tan(fov * D2R / 2), th = tv * aspect;
  const range = (D, k, t, [a, b]) => {
    let l = -Infinity, h = Infinity;
    for (const q of P) { const z = D + q[2]; if (z < near) return null; l = Math.max(l, q[k] - b * t * z); h = Math.min(h, q[k] - a * t * z); }
    return l <= h ? [l, h] : null;
  };
  const ok = (D) => range(D, 0, th, x) && range(D, 1, tv, y);
  let a = minD, b = maxD;
  if (!ok(b)) a = b;
  else if (!ok(a)) { for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (ok(m)) b = m; else a = m; } a = b; }
  const D = a, rx = range(D, 0, th, x) || [0, 0], ry = range(D, 1, tv, y) || [0, 0];
  const ex = rx[0] + (rx[1] - rx[0]) * ax, ey = ry[0] + (ry[1] - ry[0]) * ay;
  const eye = [c[0] - f[0] * D + r[0] * ex + u[0] * ey, c[1] - f[1] * D + r[1] * ex + u[1] * ey, c[2] - f[2] * D + r[2] * ex + u[2] * ey];
  return { eye, target: [eye[0] + f[0] * D, eye[1] + f[1] * D, eye[2] + f[2] * D], yaw, pitch, dist: D, fov };
}

export class FrameRig {
  // keys: { t, frame: { subj: t => points, yaw, tilt, fov, box... } | { eye, look, fov }, ease, rise }
  constructor(keys, { aspect, hand = [[0, 0.01]], room = null } = {}) {
    this.K = keys.slice().sort((a, b) => a.t - b.t);
    this.aspect = aspect; this.hand = hand; this.room = room;
  }

  pose(k, t) {
    if (k.frame) {
      const F = k.frame;
      let fov = val(F.fov ?? 40, t), tilt = val(F.tilt ?? 6, t);
      const pts = F.subj(t);
      let s = solveFrame(pts, val(F.yaw, t), tilt, fov, this.aspect, F);
      // a camera that must look over something (a fence) rises by tilting further down
      if (F.minY != null) for (let i = 0; i < 30 && s.eye[1] < F.minY; i++) { tilt += 1.5; s = solveFrame(pts, val(F.yaw, t), tilt, fov, this.aspect, F); }
      // inside a room the camera may not back through a wall: widen the lens instead
      const R = F.room;
      if (R) for (let i = 0; i < 30 && (s.eye[0] < R[0] || s.eye[0] > R[1] || s.eye[1] > R[3] || s.eye[2] < R[4] || s.eye[2] > R[5]); i++) { fov += 2; s = solveFrame(pts, val(F.yaw, t), tilt, fov, this.aspect, F); }
      return s;
    }
    const eye = val(k.eye, t), look = val(k.look, t), d = sub(look, eye), L = Math.hypot(...d);
    return { eye, target: look, yaw: Math.atan2(d[0], d[2]), pitch: Math.asin(Math.max(-1, Math.min(1, d[1] / L))), dist: L, fov: val(k.fov ?? 40, t) };
  }

  seg(t) {
    const K = this.K;
    if (t <= K[0].t) return [0, 0, 0];
    if (t >= K[K.length - 1].t) return [K.length - 1, K.length - 1, 0];
    let i = 0;
    while (K[i + 1].t < t) i++;
    return [i, i + 1, ramp(t, K[i].t, K[i + 1].t)];
  }

  raw(t) {
    const K = this.K, [i, j, u] = this.seg(t);
    const A = this.pose(K[i], t);
    if (i === j) return A;
    const B = this.pose(K[j], t);
    const s = (K[j].ease || sstep)(u);
    const target = A.target.map((x, n) => x + (B.target[n] - x) * s);
    const yaw = A.yaw + wrap(B.yaw - A.yaw) * s, pitch = A.pitch + (B.pitch - A.pitch) * s;
    const dist = Math.exp(Math.log(A.dist) + (Math.log(B.dist) - Math.log(A.dist)) * s);
    const fov = A.fov + (B.fov - A.fov) * s;
    const f = fwd(yaw, pitch);
    // rise: the eye lifts by this much at the middle of the move (over a shoulder, over a fence)
    const up = (K[j].rise || 0) * Math.sin(Math.PI * s);
    return { eye: [target[0] - f[0] * dist, target[1] - f[1] * dist + up, target[2] - f[2] * dist], target, yaw, pitch, dist, fov };
  }

  at(t) {
    const p = this.raw(t);
    const amp = keyed(t, this.hand) * Math.max(Math.min(p.dist, 8), 0.6);
    const hx = noise1(t * 0.35, 1) * 0.6 + Math.sin(t * 0.83) * 0.4, hy = noise1(t * 0.31, 2) * 0.6 + Math.sin(t * 0.67 + 1) * 0.4, hz = noise1(t * 0.27, 3);
    return {
      eye: [p.eye[0] + hx * amp * 0.5, p.eye[1] + hy * amp * 0.35, p.eye[2] + hz * amp * 0.4],
      look: [p.target[0] + hx * amp * 0.25, p.target[1] + hy * amp * 0.2, p.target[2]],
      fov: p.fov, roll: 0, focus: p.dist, ap: 0, dist: p.dist,
    };
  }
}
