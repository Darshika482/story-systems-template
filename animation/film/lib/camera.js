// An operated camera: keyed set-ups joined by time-parametrised Hermite curves,
// plus a hand (slow float) and shakes on impacts. Keys may follow moving subjects:
// eye / look can be functions of t, evaluated at the current time.
import * as THREE from 'three';
import { ramp, shake, noise1, keyed } from './time.js';

const val = (v, t) => (typeof v === 'function' ? v(t) : v);

function hermite(p0, p1, m0, m1, u, h) {
  const u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return p0.map((_, i) => h00 * p0[i] + h10 * h * m0[i] + h01 * p1[i] + h11 * h * m1[i]);
}

export class CameraPath {
  // keys: [{ t, eye, look, fov, roll = 0, mode = 'stop' | 'flow', lookMode, ease }]
  // ease on a key shapes the segment that ENDS at that key (overrides Hermite).
  // loop: the film's length when it plays round, so the float in its last seconds runs into the float at t = 0
  constructor(keys, { hand = [[0, 0.02]], shakes = [], loop = 0 } = {}) {
    this.keys = keys.slice().sort((a, b) => a.t - b.t);
    this.hand = hand; this.shakes = shakes; this.loop = loop;
  }

  sample(t, field) {
    const K = this.keys;
    const v = (i) => {
      const x = val(K[i][field], t);
      return Array.isArray(x) ? x : [x];
    };
    if (t <= K[0].t) return v(0);
    if (t >= K[K.length - 1].t) return v(K.length - 1);
    let i = 0;
    while (K[i + 1].t < t) i++;
    const a = K[i], b = K[i + 1], h = b.t - a.t, u = ramp(t, a.t, b.t);
    const p0 = v(i), p1 = v(i + 1);
    if (b.ease) {
      const s = b.ease(u);
      // an eased move may bend through a via point (quadratic Bezier) to come in from a chosen side
      if (b.via && field === 'eye') return p0.map((x, j) => (1 - s) * (1 - s) * x + 2 * (1 - s) * s * b.via[j] + s * s * p1[j]);
      return p0.map((x, j) => x + (p1[j] - x) * s);
    }
    const tan = (k) => {
      const K0 = K[k];
      // look targets may hold still while the eye flows (lookMode), so a far-off next target can't yank the aim
      const mode = field === 'look' && K0.lookMode ? K0.lookMode : (K0.mode || 'stop');
      if (mode === 'stop' || k === 0 || k === K.length - 1) return p0.map(() => 0);
      const pa = v(k - 1), pb = v(k + 1), dt = K[k + 1].t - K[k - 1].t;
      return pa.map((x, j) => (pb[j] - x) / dt);
    };
    return hermite(p0, p1, tan(i), tan(i + 1), u, h);
  }

  // The aim is interpolated as a direction seen from the current eye, not as a point: two targets far
  // apart (or one far away) then pan at an even angular rate instead of swinging through empty frame,
  // and a single tracked target stays exactly on centre while the eye orbits it.
  aim(t, eye) {
    const K = this.keys;
    const lk = (i) => val(K[i].look, t);
    if (t <= K[0].t) return lk(0);
    if (t >= K[K.length - 1].t) return lk(K.length - 1);
    let i = 0;
    while (K[i + 1].t < t) i++;
    const a = K[i], b = K[i + 1], u = ramp(t, a.t, b.t);
    const flow = (k) => k > 0 && k < K.length - 1 && (K[k].lookMode || K[k].mode || 'stop') === 'flow';
    const s = b.ease ? b.ease(u) : (3 * u * u - 2 * u * u * u) + (u * u * u - 2 * u * u + u) * (flow(i) ? 1 : 0) + (u * u * u - u * u) * (flow(i + 1) ? 1 : 0);
    const pa = lk(i), pb = lk(i + 1);
    // Turn the aim in yaw and pitch, not along the shortest arc: a shortest-arc turn between two
    // nearly opposite headings dips through the ground and spins the picture at the bottom.
    const yp = (p, e) => { const dx = p[0] - e[0], dy = p[1] - e[1], dz = p[2] - e[2], l = Math.max(Math.hypot(dx, dy, dz), 1e-4); return [Math.atan2(dx, dz), Math.asin(Math.max(-1, Math.min(1, dy / l))), l]; };
    const wrap = (x) => x - 2 * Math.PI * Math.round(x / (2 * Math.PI));
    const [ya, pia, la] = yp(pa, eye), [yb, pib, lb] = yp(pb, eye);
    // which way round is decided by the two set-ups themselves, so it cannot flip halfway through the move
    const ref = wrap(yp(pb, val(b.eye, t))[0] - yp(pa, val(a.eye, t))[0]);
    let dyaw = wrap(yb - ya);
    while (dyaw - ref > Math.PI) dyaw -= 2 * Math.PI;
    while (ref - dyaw > Math.PI) dyaw += 2 * Math.PI;
    const yaw = ya + dyaw * s, pitch = pia + (pib - pia) * s, l = la + (lb - la) * s;
    const d = { x: Math.sin(yaw) * Math.cos(pitch) * l, y: Math.sin(pitch) * l, z: Math.cos(yaw) * Math.cos(pitch) * l };
    return [eye[0] + d.x, eye[1] + d.y, eye[2] + d.z];
  }

  at(t) {
    const eye = this.sample(t, 'eye'), look = this.aim(t, eye);
    const fov = this.sample(t, 'fov')[0];
    const roll = this.keys.some((k) => k.roll !== undefined) ? this.sample(t, 'roll')[0] : 0;
    // operator's hand: slow two-sine float, scaled by distance to the subject
    const dist = Math.hypot(look[0] - eye[0], look[1] - eye[1], look[2] - eye[2]);
    const amp = keyed(t, this.hand) * Math.max(dist, 0.6);
    const float = (tt) => [noise1(tt * 0.35, 1) * 0.6 + Math.sin(tt * 0.83) * 0.4, noise1(tt * 0.31, 2) * 0.6 + Math.sin(tt * 0.67 + 1) * 0.4, noise1(tt * 0.27, 3), noise1(tt * 0.2, 7)];
    let f = float(t);
    if (this.loop && t > this.loop - 2) { const w = ramp(t, this.loop - 2, this.loop), k = w * w * (3 - 2 * w), g = float(t - this.loop); f = f.map((x, i) => x + (g[i] - x) * k); }
    const [hx, hy, hz, hr] = f;
    let sx = 0, sy = 0;
    for (const [t0, a, dur = 0.45] of this.shakes) {
      sx += shake(t, t0, { dur, seed: t0 }) * a * dist;
      sy += shake(t, t0, { dur, seed: t0 + 4.2, freq: 11 }) * a * dist;
    }
    return {
      eye: [eye[0] + hx * amp * 0.5, eye[1] + hy * amp * 0.35 + sy * 0.5, eye[2] + hz * amp * 0.4],
      look: [look[0] + hx * amp * 0.25 + sx, look[1] + hy * amp * 0.2 + sy, look[2]],
      fov, roll: roll + hr * amp * 0.01 + sx * 0.02,
    };
  }

  apply(camera, t) {
    const s = this.at(t);
    camera.position.set(...s.eye);
    camera.up.set(0, 1, 0);
    camera.lookAt(...s.look);
    if (s.roll) camera.rotateZ(s.roll);
    camera.fov = s.fov;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
    return s;
  }
}

// Spherical helper: an eye at (azimuth, elevation, distance) around a pivot. Azimuth 0 = +Z.
export function orbit(pivot, az, el, dist) {
  const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180;
  return [pivot[0] + Math.sin(a) * Math.cos(e) * dist, pivot[1] + Math.sin(e) * dist, pivot[2] + Math.cos(a) * Math.cos(e) * dist];
}

// Largest on-screen travel (px) of a ring of points around the look target between two times.
const _v = new THREE.Vector3();
export function screenTravel(path, camera, t0, t1, W, H, extra = []) {
  const cams = [t0, t1].map((t) => { const c = camera.clone(); path.apply(c, t); return c; });
  const s = path.at((t0 + t1) / 2);
  const pts = [s.look];
  const d = 1.2;
  for (const [x, y, z] of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) pts.push([s.look[0] + x, s.look[1] + y, s.look[2] + z]);
  let best = 0;
  for (const p of pts.concat(extra)) {
    const sc = cams.map((c) => { _v.set(...p).project(c); return [(_v.x + 1) * W / 2, (1 - _v.y) * H / 2, _v.z]; });
    if (sc.some((q) => q[2] > 1 || q[2] < -1)) continue;
    best = Math.max(best, Math.hypot(sc[0][0] - sc[1][0], sc[0][1] - sc[1][1]));
  }
  return best;
}
