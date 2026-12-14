// Episode 2 camera: an operated camera whose eye, aim, lens and roll are all keyed in time and joined
// by cubic Hermite curves with time-aware tangents, so speed carries smoothly through every key
// (C1 in time) unless a key says stop. The aim is keyed as yaw and pitch seen from the moving eye,
// so a pan between two far-apart targets turns at an even angular rate. Lens keys give focus
// distance and aperture for the depth-of-field pass.
import { ramp, shake, noise1, keyed } from '../../film/lib/time.js';

const val = (v, t) => (typeof v === 'function' ? v(t) : v);
const wrap = (x) => x - 2 * Math.PI * Math.round(x / (2 * Math.PI));

function hermite(p0, p1, m0, m1, u, h) {
  const u2 = u * u, u3 = u2 * u;
  const a = 2 * u3 - 3 * u2 + 1, b = u3 - 2 * u2 + u, c = -2 * u3 + 3 * u2, d = u3 - u2;
  return p0.map((_, i) => a * p0[i] + b * h * m0[i] + c * p1[i] + d * h * m1[i]);
}
const yawPitch = (p, e) => {
  const dx = p[0] - e[0], dy = p[1] - e[1], dz = p[2] - e[2], l = Math.max(Math.hypot(dx, dy, dz), 1e-5);
  return [Math.atan2(dx, dz), Math.asin(Math.max(-1, Math.min(1, dy / l))), l];
};

export class Rig {
  // keys: { t, eye, look, fov, roll, focus, ap, stop, ease, via }
  //   eye / look: [x,y,z] or fn(t) (evaluated at the current time, so a key can follow a moving subject)
  //   focus: distance in metres, or a point / fn(t) -> point (distance from the eye); ap: blur in px at infinity
  //   stop: zero velocity at this key; ease: the segment ending at this key is a plain eased blend
  //   via: with ease, the eye bends through this point (quadratic Bezier)
  constructor(keys, { hand = [[0, 0.01]], shakes = [] } = {}) {
    this.K = keys.slice().sort((a, b) => a.t - b.t);
    this.hand = hand; this.shakes = shakes;
    // fields carry forward from the previous key when a key leaves them out
    const carry = ['fov', 'roll', 'focus', 'ap'];
    let last = { fov: 50, roll: 0, focus: 3, ap: 0 };
    for (const k of this.K) { for (const f of carry) if (k[f] === undefined) k[f] = last[f]; last = k; }
  }

  seg(t) {
    const K = this.K;
    if (t <= K[0].t) return [0, 0, 0];
    if (t >= K[K.length - 1].t) return [K.length - 1, K.length - 1, 0];
    let i = 0;
    while (K[i + 1].t < t) i++;
    return [i, i + 1, ramp(t, K[i].t, K[i + 1].t)];
  }

  // generic keyed vector field with C1 tangents; get(k) -> array at key k
  curve(t, get, i, j, u) {
    const K = this.K;
    if (i === j) return get(i);
    const p0 = get(i), p1 = get(j), b = K[j];
    if (b.ease) {
      const s = b.ease(u);
      return p0.map((x, n) => x + (p1[n] - x) * s);
    }
    const tan = (k) => {
      if (K[k].stop || k === 0 || k === K.length - 1 || (K[k + 1] && K[k + 1].ease && k === j) || (K[k].ease && k === i)) return p0.map(() => 0);
      const pa = get(k - 1), pb = get(k + 1), dt = K[k + 1].t - K[k - 1].t;
      return pa.map((x, n) => (pb[n] - x) / dt);
    };
    return hermite(p0, p1, tan(i), tan(j), u, b.t - K[i].t);
  }

  eyeAt(t) {
    const K = this.K, [i, j, u] = this.seg(t);
    const b = K[j];
    if (i !== j && b.ease && b.via) {
      const s = b.ease(u), p0 = val(K[i].eye, t), p1 = val(b.eye, t);
      return p0.map((x, n) => (1 - s) * (1 - s) * x + 2 * (1 - s) * s * b.via[n] + s * s * p1[n]);
    }
    return this.curve(t, (k) => val(K[k].eye, t), i, j, u);
  }

  at(t) {
    const K = this.K, [i, j, u] = this.seg(t);
    const eye = this.eyeAt(t);
    // aim: yaw/pitch of each key's target seen from the current eye; each key's yaw is unwrapped
    // against its neighbour the way the set-ups themselves turn, so a move can't flip direction halfway
    const lo = Math.max(0, i - 1), hi = Math.min(K.length - 1, j + 1);
    const A = {};
    const ref = (k) => yawPitch(val(K[k].look, t), val(K[k].eye, t))[0];
    A[i] = yawPitch(val(K[i].look, t), eye);
    for (let k = i + 1; k <= hi; k++) {
      const raw = yawPitch(val(K[k].look, t), eye), want = A[k - 1][0] + wrap(ref(k) - ref(k - 1));
      raw[0] = want + wrap(raw[0] - want); A[k] = raw;
    }
    for (let k = i - 1; k >= lo; k--) {
      const raw = yawPitch(val(K[k].look, t), eye), want = A[k + 1][0] - wrap(ref(k + 1) - ref(k));
      raw[0] = want + wrap(raw[0] - want); A[k] = raw;
    }
    const aim = this.curve(t, (k) => A[k], i, j, u);
    const [yaw, pitch, dist] = aim;
    const look = [eye[0] + Math.sin(yaw) * Math.cos(pitch) * dist, eye[1] + Math.sin(pitch) * dist, eye[2] + Math.cos(yaw) * Math.cos(pitch) * dist];
    const fov = this.curve(t, (k) => [K[k].fov], i, j, u)[0];
    const roll = this.curve(t, (k) => [K[k].roll], i, j, u)[0];
    const ap = Math.max(0, this.curve(t, (k) => [K[k].ap], i, j, u)[0]);
    // focus is blended in dioptres (1/d): a rack focus then moves the way a lens does
    const fd = (k) => { const f = val(K[k].focus, t); return [1 / Math.max(0.05, Array.isArray(f) ? Math.hypot(f[0] - eye[0], f[1] - eye[1], f[2] - eye[2]) : f)]; };
    const focus = 1 / Math.max(1e-3, this.curve(t, fd, i, j, u)[0]);

    // operator's hand: a slow float, scaled with distance to the subject
    const amp = keyed(t, this.hand) * Math.max(Math.min(dist, 8), 0.6);
    const hx = noise1(t * 0.35, 1) * 0.6 + Math.sin(t * 0.83) * 0.4, hy = noise1(t * 0.31, 2) * 0.6 + Math.sin(t * 0.67 + 1) * 0.4;
    const hz = noise1(t * 0.27, 3), hr = noise1(t * 0.2, 7);
    let sx = 0, sy = 0;
    for (const [t0, a, dur = 0.45] of this.shakes) {
      sx += shake(t, t0, { dur, seed: t0 }) * a * dist;
      sy += shake(t, t0, { dur, seed: t0 + 4.2, freq: 11 }) * a * dist;
    }
    return {
      eye: [eye[0] + hx * amp * 0.5, eye[1] + hy * amp * 0.35 + sy * 0.5, eye[2] + hz * amp * 0.4],
      look: [look[0] + hx * amp * 0.25 + sx, look[1] + hy * amp * 0.2 + sy, look[2]],
      fov, roll: roll + hr * amp * 0.01 + sx * 0.02, focus, ap, dist,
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
