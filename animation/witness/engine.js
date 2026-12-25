// THE ONLY WITNESS: the engine all seven cases run on.
// Every frame is a pure function of time. A case brings a set, a cast, who does what when, and a list of shots; this file brings Holmes and
// Watson, the acting (blended poses, blinks, breathing, lips and small nods in time with the voice), the camera, the picture and the game:
// captions, the dare at the top, numbered suspects, a five second countdown, a comment box, and the two signs, RIGHT and WRONG.
// House rules built in: captions in sentence case, no text over a face (faceCheck), a calm camera, and the last frame runs into the first.
// The look is for adults: night, one hard light and the rest left in the dark, evening dress, faces with some years on them, a title face
// you would see on a book, nothing that bounces.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, toonRamp, makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ez, ease, spring, shake, hash, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post, makeShaft } from '../ep2/lib/look.js';
import { buildHolmesCast, buildPerson, applyPose, tint } from '../film/lib/cast.js';
import { buildTache } from '../s5e1/lib/set.js';
import { holmesHair } from '../s6e1/lib/props.js';
import { PAPER, EASY, ROCK, mixHand, addHand } from '../s3e18/lib/props.js';
export { THREE, toon, makeCanvas, INK, clamp, lerp, ez, ease, spring, shake, hash, PRESETS, setRim, buildPerson, applyPose, tint, PAPER, EASY, ROCK, mixHand, addHand };

// ------------------------------------------------------------------ small sums
export const D2R = Math.PI / 180;
export const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const nrm = (a) => { const L = Math.hypot(...a) || 1; return a.map((x) => x / L); };
export const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _r = new THREE.Vector3();
export const wpos = (obj, off = [0, 0, 0]) => { obj.updateWorldMatrix(true, false); return obj.localToWorld(_v.set(...off)).toArray(); };
export const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
export const toLocal = (pos, yaw, w) => { const dx = w[0] - pos[0], dz = w[2] - pos[2], y = yaw * D2R; return [dx * Math.cos(y) - dz * Math.sin(y), w[1] - (pos[1] || 0), dx * Math.sin(y) + dz * Math.cos(y)]; };
export const toWorld = (pos, yaw, l) => { const y = yaw * D2R; return [pos[0] + l[0] * Math.cos(y) + l[2] * Math.sin(y), (pos[1] || 0) + l[1], pos[2] - l[0] * Math.sin(y) + l[2] * Math.cos(y)]; };
export const yawTo = (p, e) => Math.atan2(e[0] - p[0], e[2] - p[2]) / D2R;
const wrap180 = (a) => ((a + 180) % 360 + 360) % 360 - 180;
// head angles that look at a world point, for a body standing at pos and turned to yaw, with eyes at height hy
export const gaze = (pos, yaw, w, hy = 1.66, roll = 0) => { const l = toLocal([pos[0], (pos[1] || 0) + hy, pos[2]], yaw, w); return [-Math.atan2(l[1], Math.hypot(l[0], l[2])) / D2R, clamp(wrap180(Math.atan2(l[0], l[2]) / D2R), -78, 78), roll]; };

// ------------------------------------------------------------------ the camera
export const look = (eye, tgt, fov, ap = 0.6, o = {}) => ({ eye, look: tgt, fov, ap, ...o });
export const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });

// ------------------------------------------------------------------ hands and what they say
export const AT_YOU = { c: [0, 1, 1, 1], s: 0, th: 0.1 }, FISTY = { c: [0.55, 0.6, 0.62, 0.66], s: 0.1, th: 0.35 }, POINTY = { c: [0, 1, 1, 1], s: 0, th: 0.9 }, GRIP = { c: [0.5, 0.55, 0.6, 0.62], s: 0.05, th: 0.25 }, THUMB = { c: [1, 1, 1, 1], s: 0, th: -0.4 }, SOFT = { c: [0.2, 0.26, 0.3, 0.34], s: 0.2, th: 0.25 };
// each gesture: where the wrist is (character space, metres), where the fingers point, where the palm faces, what shape the hand makes
const G_ = (w, f, p, h = EASY, pole) => ({ w, f, p, h, pole });
export const ARM = {
  hang: G_([0.2, 0.86, 0.1], [-0.05, -1, 0.2], [-1, 0, 0]),
  back: G_([0.1, 1.0, -0.17], [-0.9, -0.3, 0], [0, 0, -1], EASY, [1.1, -0.2, -0.4]),                                             // behind his back
  open: G_([0.33, 1.12, 0.28], [0.5, 0.12, 1], [0, 1, 0.2], PAPER),                                                              // well?
  both: G_([0.3, 1.2, 0.3], [0.25, 0.35, 1], [-0.3, 1, 0.1], PAPER),
  up: G_([0.23, 1.42, 0.28], [0.02, 1, 0.12], [0, 0, 1], POINTY),                                                                 // one finger: listen
  stop: G_([0.2, 1.36, 0.36], [0, 1, 0.05], [0, 0, 1], PAPER),
  chin: G_([0.05, 1.37, 0.235], [-0.3, 0.92, -0.15], [-0.2, 0, -1], FISTY),
  elbow: G_([-0.1, 1.12, 0.24], [-1, 0.05, 0.1], [0, 0.6, -1]),                                                                  // the other hand, under the thinking elbow
  hip: G_([0.235, 1.03, 0.02], [-0.55, -0.55, 0.3], [-0.9, 0, -0.3], SOFT, [1.6, 0.6, -0.5]),
  heart: G_([0.02, 1.3, 0.2], [-0.95, 0.25, 0.05], [0, 0, -1], PAPER),
  mouth: G_([0.06, 1.5, 0.2], [-0.8, 0.5, -0.1], [0, 0, -1], PAPER),
  lapel: G_([0.075, 1.32, 0.19], [-0.35, 0.9, 0.05], [-0.3, 0, -1], GRIP),
  point: G_([0.16, 1.42, 0.52], [0, 0.05, 1], [-1, -0.2, 0], POINTY),
  side: G_([0.5, 1.36, 0.16], [1, 0.06, 0.12], [0, -0.2, 1], POINTY),                                                           // that one, over there
  thumb: G_([0.3, 1.3, 0.24], [0.1, 0.3, 1], [-0.2, 0.1, 1], THUMB),
};
export const arm = (n, sd, o = {}) => { const A = ARM[n], m = sd === 'R' ? -1 : 1, F = (v) => v && [v[0] * m, v[1], v[2]]; return { w: F(A.w), f: F(A.f), p: F(A.p), h: A.h, pole: F(A.pole), ...o }; };
export const aim = (A, from, to) => ({ ...A, f: nrm(sub3(to, from)) });
const REST = { L: arm('hang', 'L'), R: arm('hang', 'R') };
// a finger that points at a place (given in the character's own space)
export const pointAt = (sd, l, reach = 0.5, hand = POINTY) => { const s = sd === 'R' ? -1 : 1, sh = [s * 0.19, 1.42, 0], d = nrm(sub3(l, sh)); return { w: add3(sh, d, reach), f: d, p: nrm([-s, -0.25, 0]), h: hand }; };

// ------------------------------------------------------------------ acting: a list of [when, pose]; each pose is laid over `base` and eased into
// numbers: yaw pitch roll lift kneeL kneeR seat pelvisZ turn   triples: pos head chest pelvis hipL hipR   arms: L R   words: ex
// options per key: { d: seconds to get there, cut: true to be there already }. The head goes first, then the body, then the hands.
const NUM = ['yaw', 'pitch', 'roll', 'lift', 'kneeL', 'kneeR', 'pelvisZ', 'seat', 'ankleL', 'ankleR'], TRI = ['pos', 'chest', 'pelvis', 'neck', 'hipL', 'hipR'];
const BASE = { pos: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, lift: 0, kneeL: 0, kneeR: 0, ankleL: 0, ankleR: 0, pelvisZ: 0, chest: [1, 0, 0], pelvis: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: REST.L, R: REST.R, ex: 'neutral' };
const mixA = (a, b, k) => ({ w: lerp3(a.w, b.w, k), f: nrm(lerp3(a.f, b.f, clamp(k))), p: nrm(lerp3(a.p, b.p, clamp(k))), h: mixHand(a.h || EASY, b.h || EASY, clamp(k)), pole: b.pole || a.pole ? lerp3(a.pole || [0, -0.6, -0.3], b.pole || [0, -0.6, -0.3], clamp(k)) : undefined });
export function acting(base, keys) {
  const B = { ...BASE, ...base }, K = keys.map(([t, p, o]) => ({ t, p: { ...B, ...p }, d: o?.d ?? 0.34, cut: !!o?.cut })).sort((a, b) => a.t - b.t);
  return (t) => {
    let s = K[0].p;
    for (let i = 1; i < K.length && K[i].t <= t; i++) {
      const { p, d, cut } = K[i], x = t - K[i].t; if (cut || x > d * 3.2 + 0.4) { s = p; continue; }
      const kh = ease.sineInOut(clamp(x / (d * 0.85))), kb = ease.sineInOut(clamp((x - 0.03) / (d * 1.15))), ka = spring(x, 0.02, { freq: 0.86 / d, damp: 0.72 }), o = { ...p, ex: x > d * 0.3 ? p.ex : s.ex };
      for (const n of NUM) if (s[n] !== p[n] && s[n] != null && p[n] != null) o[n] = lerp(s[n], p[n], kb);
      for (const n of TRI) if (s[n] !== p[n]) o[n] = lerp3(s[n], p[n], kb);
      o.head = lerp3(s.head, p.head, kh); o.L = s.L === p.L ? p.L : mixA(s.L, p.L, ka); o.R = s.R === p.R ? p.R : mixA(s.R, p.R, ka); s = o;
    }
    return { ...s };
  };
}

// ------------------------------------------------------------------ the light: deep shadow, a short turn, then full light
{ const r = toonRamp(); [22, 34, 70, 158, 226, 250, 255, 255].forEach((v, i) => r.image.data.set([v, v, v, 255], i * 4)); r.needsUpdate = true; }
export const NIGHT = { top: '#0a0e18', hor: '#141b2a', sun: '#ffdcae', sunI: 2.0, hemiS: '#6d84b4', hemiG: '#3a2a20', hemiI: 0.42, fog: '#0a0f1a', fogN: 7, fogF: 34 };

// ------------------------------------------------------------------ faces with some years on them, painted under the features
// o: { age 0..1.4 how much of it, stubble 0..1, lines: true for a forehead that has been worried for decades }
export function years(c, o = {}) {
  const F = c.parts.face, draw0 = F.draw.bind(F), { age = 0.8, stubble = 0, lines = false } = o, T_ = '26,10,8';
  const soft = (ctx, P, a, e, rw, rh, k, rot = 0) => { ctx.save(); ctx.translate(P.x(a), P.y(e)); ctx.rotate(rot); ctx.scale(P.s(rw), P.s(rh)); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${T_},${k * age})`); g.addColorStop(0.5, `rgba(${T_},${k * age * 0.55})`); g.addColorStop(1, `rgba(${T_},0)`); ctx.fillStyle = g; ctx.fillRect(-1, -1, 2, 2); ctx.restore(); };
  const stroke = (ctx, P, a, b, d, w, k) => { ctx.strokeStyle = `rgba(${T_},${k * age})`; ctx.lineWidth = P.s(w); ctx.beginPath(); ctx.moveTo(P.x(a[0]), P.y(a[1])); ctx.quadraticCurveTo(P.x(b[0]), P.y(b[1]), P.x(d[0]), P.y(d[1])); ctx.stroke(); };
  F.draw = (fn) => draw0((ctx, P) => {
    if (stubble) { soft(ctx, P, 0, -40, 46, 22, 0.42 * stubble); for (const s of [-1, 1]) soft(ctx, P, s * 38, -34, 26, 22, 0.32 * stubble); soft(ctx, P, 0, -20, 16, 5, 0.3 * stubble); }
    for (const s of [-1, 1]) {
      soft(ctx, P, s * 15, 10, 13, 8, 0.42, s * -0.1); soft(ctx, P, s * 18, -3, 10, 5, 0.24);                                    // the sockets
      soft(ctx, P, s * 47, -17, 13, 27, 0.4, s * 0.42); soft(ctx, P, s * 66, 14, 14, 26, 0.22);                                   // cheekbones, temples
      soft(ctx, P, s * 7.5, -6, 4.2, 13, 0.3);                                                                                   // the sides of the nose
      stroke(ctx, P, [s * 11, -3.4], [s * 18, -7.2], [s * 25, -3.0], 0.75, 0.42); stroke(ctx, P, [s * 9.5, -15], [s * 14.5, -20], [s * 14, -28.5], 0.8, 0.42);   // bags; the lines a mouth makes
    }
    soft(ctx, P, 0, -36.5, 9, 3.6, 0.42); soft(ctx, P, 0, -19.5, 3, 4, 0.2);
    if (lines) for (const [e, w] of [[27, 17], [32, 14]]) stroke(ctx, P, [-w, e], [0, e + 2.2], [w, e], 0.6, 0.3);
    fn(ctx, P);
  }); c.setExpression(c.expression); return c;
}

// ------------------------------------------------------------------ tailoring: cloth with a check in it, lapels, a waistcoat, a watch chain
const SPH_ = new THREE.SphereGeometry(1, 24, 16);
const sew = (parent, geom, mat, pos, rot = [0, 0, 0], scale = [1, 1, 1], cast = false) => { const o = new THREE.Mesh(geom, mat); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; };
export function checkCloth(base, light, dark, rep = 5) {
  const c = makeCanvas(256, 256), x = c.getContext('2d'); x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 64; i++) for (let j = 0; j < 64; j++) if ((i + j) % 4 < 2) { x.fillStyle = 'rgba(0,0,0,0.10)'; x.fillRect(i * 4, j * 4, 4, 4); }                                   // the weave
  for (const [w, o, col, a] of [[26, 0, dark, 0.34], [5, 11, light, 0.3], [26, 128, dark, 0.2], [3, 139, light, 0.22]]) { x.globalAlpha = a; x.fillStyle = col; x.fillRect(o, 0, w, 256); x.fillRect(0, o, 256, w); } x.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep); t.anisotropy = 8; return t;
}
// a patch of cloth that lies on the body: y from y0 to y1, x between L(y) and R(y), standing `off` clear of it
const bodyR = (B) => { const P = [[0.148, -0.07], [0.162 * B, 0.02], [0.17 * B, 0.13], [0.172 * Math.sqrt(B), 0.27], [0.186, 0.39], [0.19, 0.47], [0.172, 0.53], [0.11, 0.575], [0.062, 0.6]]; return (y) => { if (y <= P[0][1]) return P[0][0]; for (let i = 1; i < P.length; i++) if (y <= P[i][1]) return lerp(P[i - 1][0], P[i][0], (y - P[i - 1][1]) / (P[i][1] - P[i - 1][1])); return 0.06; }; };
export function drape(ch, B, [y0, y1], L, R, off, mat, ny = 26, nx = 8, zs = 0.66) {
  const r = bodyR(B), pos = [], idx = []; for (let j = 0; j <= ny; j++) { const y = lerp(y0, y1, j / ny), a = L(y), b = R(y), q = r(y); for (let i = 0; i <= nx; i++) { const x = lerp(a, b, i / nx), an = Math.asin(clamp(x / (q + off), -1, 1)); pos.push((q + off) * Math.sin(an), y, (q * zs + off) * Math.cos(an)); } }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i; idx.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; ch.add(m); return m;
}
const tri = (pts, d = 0.004) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }); };
// a jacket that is a jacket. cut: 'lounge' (tie, notched lapel), 'dinner' (black tie, silk), 'tails' (white tie, white waistcoat)
export function suitUp(c, { cut = 'lounge', lapel, shirt = '#ddd8cc', tie = '#2a2d38', bow, vest = null, chain = false, square = true, open = false } = {}) {
  const ch = c.parts.chest, B = c.belly_ ?? 1, dress = cut !== 'lounge', L = toon(lapel ?? (dress ? '#23242c' : '#1d1e24'), { side: THREE.DoubleSide }), W = toon(shirt, { side: THREE.DoubleSide }), dark = toon('#0b0c10'), sig = (s) => (s < 0 ? -1 : 1);
  for (const o of ch.children) if (o.isMesh && ((o.geometry.type === 'TorusGeometry' && Math.abs(o.position.y - 0.58) < 0.004) || (o.geometry.type === 'SphereGeometry' && o.position.x === 0 && (Math.abs(o.position.y - 0.49) < 0.004 || Math.abs(o.position.y - 0.43) < 0.004) && o.position.z > 0.1))) o.visible = false;                  // the old paper shirt front
  const yB = { lounge: 0.26, dinner: 0.2, tails: 0.17 }[cut], yT = 0.582, sOf = (y) => clamp((y - yB) / (yT - yB)), V = (y) => 0.066 * sOf(y) ** 0.82, vb = vest || (cut === 'tails' ? '#d8d3c6' : null);
  drape(ch, B, [yB - 0.004, yT + 0.012], (y) => -V(y) - 0.012 * sOf(y), (y) => V(y) + 0.012 * sOf(y), 0.0035, W);                                                                                                         // the shirt
  if (vb) { const vm = toon(vb, { side: THREE.DoubleSide }), yv = cut === 'tails' ? 0.3 : 0.385, U = (y) => Math.max(0, (y - yv)) * 0.33; for (const s of [-1, 1]) drape(ch, B, [yB - 0.004, 0.53], (y) => (s < 0 ? -V(y) - 0.006 : Math.min(U(y), V(y) + 0.006)), (y) => (s < 0 ? -Math.min(U(y), V(y) + 0.006) : V(y) + 0.006), 0.0065, vm); for (let i = 0; i < 3; i++) { const y = yv - 0.022 - i * 0.042; if (y > yB) sew(ch, SPH_, cut === 'tails' ? toon('#b9b2a2') : dark, [0, y, bodyR(B)(y) * 0.66 + 0.009], [0, 0, 0], [0.0055, 0.0055, 0.003]); } }
  for (const s of [-1, 1]) {                                                                                                                                                                                                 // the lapels, and the collar above them
    const sN = dress ? 0.74 : 0.7, w = (y) => (dress ? 0.06 : 0.052) * clamp(sOf(y) / sN) ** 0.8, yN = yB + sN * (yT - yB), io = (a, b) => (s < 0 ? [(y) => -b(y), (y) => -a(y)] : [a, b]);
    drape(ch, B, [yB, yN], ...io(V, (y) => V(y) + w(y)), 0.0095, L); if (dress) sew(ch, tri([[0, 0], [s * 0.03, 0.032], [s * -0.02, 0.004]], 0.003), L, [s * (V(yN) + w(yN) - 0.012), yN - 0.004, bodyR(B)(yN) * 0.66 * 0.86 + 0.006], [-0.25, s * 0.42, 0]);
    drape(ch, B, [yN + 0.006, yT + 0.016], ...io((y) => V(y) + 0.001, (y) => V(y) + lerp(dress ? 0.03 : 0.036, 0.016, clamp((y - yN) / (yT - yN)))), 0.0105, L, 14);
    sew(ch, tri([[s * 0.002, 0.02], [s * 0.034, 0.03], [s * 0.031, dress && cut === 'tails' ? 0.0 : -0.02]], 0.005), W, [0, 0.585, 0.062], [-0.5, s * 0.42, 0]);                                                               // two white collar points
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.0462, 0.0468, 0.024, 24), W); cuff.position.y = -0.002; c.parts[s < 0 ? 'armR' : 'armL'].wrist.add(cuff);
  }
  sew(ch, new THREE.CylinderGeometry(0.0525, 0.057, 0.044, 32, 1, true), W, [0, 0.604, 0.002]); const back = new THREE.TorusGeometry(0.064, 0.0125, 10, 32, Math.PI * 1.25); sew(ch, back, L, [0, 0.594, 0.0], [Math.PI / 2 + 0.24, 0, Math.PI * 0.875 - Math.PI / 2 + Math.PI / 2]);
  if (dress || bow) { const m = toon(bow ?? (cut === 'tails' ? '#e6e1d5' : '#101116')); for (const s of [-1, 1]) sew(ch, tri([[0, -0.004], [s * 0.038, -0.017], [s * 0.034, 0], [s * 0.038, 0.017], [0, 0.004]], 0.008), m, [0, 0.578, 0.071], [-0.12, s * 0.22, s * 0.03]); sew(ch, SPH_, m, [0, 0.578, 0.078], [0, 0, 0], [0.0085, 0.0095, 0.007]); if (!vb || cut === 'tails') for (const y of [0.49, 0.43, 0.37]) if (y > (cut === 'tails' ? 0.33 : yB)) sew(ch, SPH_, dark, [0, y, bodyR(B)(y) * 0.66 + 0.006], [0, 0, 0], [0.0048, 0.0048, 0.003]); }
  else if (!open) { const m = toon(tie, { side: THREE.DoubleSide }), w = (y) => lerp(0.0195, 0.0095, clamp((y - 0.25) / 0.3)); drape(ch, B, [yB + 0.004, 0.562], (y) => -Math.min(w(y), V(y) + 0.001), (y) => Math.min(w(y), V(y) + 0.001), vb ? 0.0055 : 0.0075, m, 26, 6); sew(ch, tri([[-0.0135, 0.012], [0.0135, 0.012], [0.0085, -0.014], [-0.0085, -0.014]], 0.012), m, [0, 0.572, 0.066], [-0.3, 0, 0]); }
  drape(ch, B, [-0.055, yB], () => 0.0, () => 0.0035, 0.0045, dark, 20, 1); for (const y of dress ? [yB - 0.012] : [yB - 0.014, yB - 0.085]) sew(ch, SPH_, dark, [0.013, y, bodyR(B)(y) * 0.66 + 0.004], [0, 0, 0], [0.0088, 0.0088, 0.004]);
  if (square) drape(ch, B, [0.415, 0.432], () => 0.088, (y) => 0.126 - (y - 0.415) * 0.6, 0.0085, W, 2, 5);
  if (chain && vb) { const gd = toon('#b48a3a'); for (let i = 0; i < 15; i++) { const u = i / 14, y = 0.3 - 0.022 * Math.sin(Math.PI * u); sew(ch, SPH_, gd, [lerp(-0.034, 0.034, u) * 0.8, y, bodyR(B)(y) * 0.66 + 0.012], [0, 0, 0], [0.0042, 0.0042, 0.0042]); } }
  if (cut === 'tails') { const black = toon('#121217', { side: THREE.DoubleSide }), D = Math.PI / 180; const t = new THREE.Mesh(new THREE.LatheGeometry([[0.17, 0.12], [0.165, 0.0], [0.17, -0.2], [0.18, -0.42]].map(([r, y]) => new THREE.Vector2(r * Math.sqrt(B), y)), 24, 130 * D, 100 * D), black); t.position.set(0, 0.02, -0.01); t.scale.set(1, 1, 0.72); ch.add(t); }
  void sig; return c;
}

// ------------------------------------------------------------------ people
const MOREH = {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' }, proud: { eye: [4.0, 2.6], brow: [[22, 0], [22, 0]], mouth: 'smirk' }, think: { eye: [4.0, 2.6], brow: [[12, 7], [19, 0]], mouth: 'line' },
  hard: { eye: [4.0, 3.4], brow: [[12, 8], [12, 8]], mouth: 'line' }, tired: { eye: [4.0, 2.2], brow: [[19, -3], [19, -3]], mouth: 'line' }, know: { eye: [4.0, 3.2], brow: [[13, 5], [22, 0]], mouth: 'smirk' },
};
const MOREP = {
  boast: { eye: [4.2, 2.6], brow: [13, 4, 13, 4], mouth: 'flat' }, grand: { eye: [4.2, 3.6], brow: [21, -3, 21, -3], mouth: 'smile' }, squint: { eye: [4.2, 2.0], brow: [11, 7, 11, 7], mouth: 'flat' }, calm: { eye: [4.0, 4.8], brow: [17, 0, 17, 0], mouth: 'flat' },
  sorry: { eye: [4.2, 5.2], brow: [20, -11, 20, -11], mouth: 'flat' }, warm: { eye: [4.0, 4.8], brow: [20, -4, 20, -4], mouth: 'smile' }, jolt: { eye: [4.4, 5.9], brow: [24, -5, 24, -5], mouth: 'flat' }, puzz: { eye: [4.2, 4.2], brow: [23, -7, 12, 6], mouth: 'flat' },
  puff: { eye: [4.0, 4.4], brow: [18, -5, 18, -5], mouth: 'flat' }, eager: { eye: [4.6, 5.8], brow: [23, 2, 23, 2], mouth: 'smile' }, hurt: { eye: [4.4, 5.4], brow: [21, -14, 21, -14], mouth: 'frown' }, sure: { eye: [4.2, 3.4], brow: [14, 7, 14, 7], mouth: 'smirk' }, guilty: { eye: [4.4, 5.0], brow: [19, -9, 19, -9], mouth: 'flat' }, short: { eye: [4.0, 4.2], brow: [18, -6, 18, -6], mouth: 'flat' },
};
const mirrorL = (c) => { c.hands.L.g.scale.z *= -1; return c; };                       // a left hand is a right hand in a mirror
export function bare(c, skin, K = 1.24) { const m = toon(skin); c.hands = {}; for (const s of ['L', 'R']) c.hands[s] = addHand(c.parts['arm' + s].hand, m, K); return mirrorL(c); }
export function gloves(c, col = '#ffffff', K = 1.32) { const m = toon(col, { emissive: col, emissiveIntensity: 0.1 }); c.gloveM = m; c.hands = {}; for (const s of ['L', 'R']) { const a = c.parts['arm' + s]; c.hands[s] = addHand(a.hand, m, K); const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.12, 20), m); cuff.position.y = 0.022; cuff.castShadow = true; a.wrist.add(cuff); } return mirrorL(c); }

export async function boot({ preset = {}, lights = 8 } = {}) {
  const q = new URLSearchParams(location.search), SCALE = +(q.get('scale') || 1), W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
  const tl = makeTimeline(await (await fetch('./timeline.json')).json()), { T, TE } = tl, DUR = Math.round(tl.duration * 30) / 30, MOUTH = await (await fetch('./mouth.json')).json();
  const venv = (who, t) => { const a = MOUTH[who], f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
  const WD = (k, w) => { const c = tl.chunks.find((x) => x.key === k), x = c.words.find((y) => y.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return x ? x.t : c.start; };
  await Promise.all([['700', 'Playfair'], ['900', 'Playfair'], ['600', 'Barlow'], ['700', 'Barlow'], ['700', 'Poppins']].map(([w, f]) => document.fonts.load(`${w} 60px ${f}`, 'Ag0123')));
  const scene = new THREE.Scene(), env = buildEnv(scene), C_ = (h) => new THREE.Color(h), P0 = { ...PRESETS.overcast };
  for (const [k, v] of Object.entries({ ...NIGHT, ...preset })) P0[k] = typeof v === 'string' ? C_(v) : v;
  PRESETS.case = { ...P0, night: 0, cloudI: 0, sunDisc: 0 }; env.clouds.visible = false; env.dome.material.userData.outlineParameters = { visible: false };
  const K = { THREE, scene, env, tl, T, TE, WD, DUR, MOUTH, venv, W, H, SCALE, FPS, q, cast: [] };

  // a character: its name in the script, the acting for it, and a seed for its blinks
  let seed = 1;
  const enrol = (c, who, more) => { scene.add(c.root); Object.assign(c.exprs, more); c.who = who; c.seed = seed++; c.lines = tl.chunks.filter((x) => x.who === who); K.cast.push(c); return c; };
  K.holmes = () => { const c = buildHolmesCast(); c.parts.pipe.visible = false; c.parts.magnifier.visible = false; holmesHair(c.parts.headJ); bare(c, '#efc6a6', 1.12); c.K0 = 1.12; years(c, { age: 0.75 });
    const cloth = checkCloth('#4d473f', '#8d8069', '#1e1b18', 5), hat = checkCloth('#4d473f', '#8d8069', '#1e1b18', 2.4); c.root.traverse((o) => { if (o.isMesh && o.material.map && o.material.isMeshToonMaterial) { let h = false; for (let q = o; q; q = q.parent) if (q === c.parts.headJ) h = true; o.material.map = h ? hat : cloth; o.material.color.set('#ffffff'); o.material.needsUpdate = true; } });      // a darker coat, for a darker house
    { const ch = c.parts.chest, silk = toon('#20242f'); for (const o of ch.children) if (o.isMesh && o.position.x === 0 && Math.abs(o.position.y - 0.576) < 0.003 && Math.abs(o.position.z - 0.06) < 0.003) o.visible = false; for (const s of [-1, 1]) { sew(ch, SPH_, silk, [s * 0.017, 0.583, 0.063], [0.2, s * 0.3, s * 0.55], [0.024, 0.0125, 0.012]); sew(ch, SPH_, silk, [s * 0.009, 0.556, 0.075], [0.3, 0, s * 0.3], [0.0125, 0.026, 0.008]); } sew(ch, SPH_, silk, [0, 0.579, 0.071], [0, 0, 0], [0.0105, 0.012, 0.0095]); }
    return enrol(c, 'holmes', MOREH); };
  K.watson = () => { const c = buildPerson({ name: 'watson', h: 0.96, belly: 1.16, skin: '#e6bc9c', hair: '#6a4a30', hairStyle: 'short', style: 'suit', top: '#4a3f2e', pants: '#2c2620', tie: '#31463a', browColor: '#5a3e28' }); c.belly_ = 1.16; suitUp(c, { lapel: '#3f3526', vest: '#5a4a30', tie: '#2c4436', chain: true }); buildTache(c.parts.headJ, 'bush', '#6a4a30').position.set(0, 0.056, 0.113); bare(c, '#e6bc9c', 1.16); years(c, { age: 0.8, lines: true }); return enrol(c, 'watson', MOREP); };
  K.person = (o, who = o.name) => { const c = years(buildPerson(o), o.years); c.belly_ = o.belly ?? 1; if (o.style === 'suit' && o.suit !== false) suitUp(c, { tie: o.tie, ...o.suit }); return enrol(c, who, MOREP); };
  // blinks: one every three or four seconds, each person in their own time; never across the loop
  const blink = (c, t) => { if (t < 0.25 || t > DUR - 0.25) return false; const p = 2.9 + 1.7 * hash(c.seed), n = Math.floor(t / p), tb = (n + 0.15 + 0.7 * hash(c.seed * 7.3 + n)) * p; return t >= tb && t < tb + 0.115; };
  const soft = (who, t) => (venv(who, t - 0.09) + venv(who, t - 0.03) + venv(who, t + 0.03) + venv(who, t + 0.09)) / 4;
  const face = (c, t, base, o) => {
    let nm = base, X = c.exprs[base]; if (!X) throw new Error(`${c.who}: no expression ${base}`);
    if (!o.mute && c.lines.some((x) => t >= x.start - 0.05 && t <= x.end + 0.05)) {
      const lv = Math.round(clamp(Math.max(venv(c.who, t + 0.03), 0.85 * venv(c.who, t - 0.02)) * 0.85, 0, 1) * 6); nm = `${base}~${lv}`; X = { ...X, mouth: 'talk', open: lv / 6 }; c.exprs[nm] ||= X;
    } else if (o.open != null) { const lv = Math.round(clamp(o.open) * 6); nm = `${base}~${lv}`; X = { ...X, mouth: 'talk', open: lv / 6 }; c.exprs[nm] ||= X; }
    if (!o.stare && blink(c, t) && !X.closed && !X.happyEyes) { nm += '!'; c.exprs[nm] ||= { ...X, closed: true, lid: 0, sclera: false }; }
    return nm;
  };
  // put a pose on a character. o: { open: mouth 0..1 for a voice that is not theirs, mute, stare: no blinking, still: no breathing }
  K.play = (c, t, P, o = {}) => {
    const s = c.seed * 1.7, br = o.still ? 0 : Math.sin(t * 2 * Math.PI / (3.0 + 0.3 * (c.seed % 4)) + s), e = o.mute ? 0 : soft(c.who, t), spk = e > 0.02 ? 1 : 0;
    const A = { ...P, chest: add3(P.chest, [0.7 * br, 0.5 * Math.sin(t * 0.7 + s) * (o.still ? 0 : 1), 0]), head: add3(P.head, [-0.5 * br - 3.4 * e, 1.0 * Math.sin(t * 0.9 + s * 2) * (o.still ? 0 : 1), 1.6 * Math.sin(t * 4.1 + s) * e * spk]) };
    for (const sd of ['L', 'R']) { const a = P[sd]; if (a.raw) { A['arm' + sd] = a.raw; if (a.aim) A['aim' + sd] = a.aim; } else { A['arm' + sd] = { ik: add3(a.w, [0, 0.004 * br, 0]), pole: a.pole || [sd === 'L' ? 0.9 : -0.9, -0.6, -0.3] }; A['aim' + sd] = { finger: nrm(a.f), palm: nrm(a.p) }; } if (c.hands) c.hands[sd].shape(a.h || EASY); }
    if (P.seat == null) delete A.seat;
    A.expr = face(c, t, P.ex, o); applyPose(c, A); return A;
  };
  // a line-up that is alive: weight from foot to foot, a look round now and then
  K.idle = (c, t, k = 1) => { const s = c.seed * 2.3, p = 2.6 + 1.1 * hash(c.seed * 3.1), n = Math.floor(t / p + hash(c.seed)), u = (t / p + hash(c.seed)) % 1, a = hash(n * 5.7 + c.seed * 11), b = hash((n - 1) * 5.7 + c.seed * 11), y = lerp((b - 0.5) * 2, (a - 0.5) * 2, ease.smooth(clamp(u * 4))); return { head: [1.5 * Math.sin(t * 0.8 + s) * k, 15 * y * k, 3 * Math.sin(t * 0.55 + s * 2) * k], sway: 1.1 * Math.sin(t * 0.9 + s) * k }; };
  // "You.": palm to the side, one finger on top, straight out of the picture. The hand grows as it comes and stops short of his face
  K.atYou = (c, P, eye, k) => {
    const h = c.hands.R.g, z = clamp(k, 0, 1.1); h.scale.setScalar(c.K0 * (1 + 0.22 * z)); h.children[2].scale.y = 1 + 0.3 * Math.min(1, z); if (z <= 0) return P;
    const Lw = [-0.13, 1.54, 0.58], ew = add3(toLocal(P.pos, P.yaw, eye), [0.08, -0.22, 0]); return { ...P, R: { w: lerp3(P.R.w, Lw, z), f: nrm(lerp3(P.R.f, nrm(sub3(ew, Lw)), Math.min(1, z))), p: nrm(lerp3(P.R.p, [1, -0.3, 0], Math.min(1, z))), h: mixHand(P.R.h || EASY, AT_YOU, Math.min(1, z)) } };
  };
  K.prac = new Practicals(scene, lights); K.shaft = () => makeShaft(scene);
  K.track = (keys) => (t) => { let k = keys[0]; for (const x of keys) if (t >= x[0]) k = x; return k[1]; };

  // Holmes on the left, Watson on the right, both talking to the lens. at: the floor between them; yaw: which way they face
  K.duo = (at, yaw = 0, { gap = 0.66, dist = 2.95, y = 1.5, ty = 1.36, fov = 44, inH = 9, inW = 11, side = 1 } = {}) => {
    const eye = toWorld(at, yaw, [0, y, dist]), Hp = toWorld(at, yaw, [-gap / 2 * side, 0, 0.02]), Wp = toWorld(at, yaw, [gap / 2 * side, 0, 0]);
    return { eye, H: { pos: Hp, yaw: yaw + inH * side }, W: { pos: Wp, yaw: yaw - inW * side }, cam: look(eye, toWorld(at, yaw, [0, ty, 0]), fov, 0.35) };
  };
  // the call to comment, acted: the same for every case, so the last word is all a case has to write. key0: the first line, end: when it is over
  K.pitch = (D, { key0 = 'comment', last, lastEx = 'hurt' } = {}) => {
    const t0 = T(key0) - 0.13, r = T('right'), w = T('wrong'), y = WD('wrong', 'watson'), H0 = { ...D.H, chest: [2, 0, 0] }, W0 = { ...D.W, chest: [2, 0, 0] }, gh = gaze(D.H.pos, D.H.yaw, D.eye, 1.72), gw = gaze(D.W.pos, D.W.yaw, D.eye, 1.58), hw = gaze(D.H.pos, D.H.yaw, add3(D.W.pos, [0, 1.58, 0]), 1.72), wh = gaze(D.W.pos, D.W.yaw, add3(D.H.pos, [0, 1.72, 0]), 1.58), ll = last ? T(last) : y + 1.2;
    return {
      H: [[t0, { ...H0, head: gh, L: arm('up', 'L', { w: [0.14, 1.37, 0.3] }), R: arm('back', 'R'), ex: 'hard' }, { cut: true }], [r - 0.1, { ...H0, head: add3(gh, [-4, 0, -3]), L: arm('lapel', 'L'), R: arm('back', 'R'), ex: 'proud' }], [w - 0.16, { ...H0, head: add3(gh, [1, 3, 0]), R: arm('back', 'R'), L: arm('back', 'L'), ex: 'know' }, { d: 0.52 }], [y - 0.12, { ...H0, head: [hw[0], hw[1] * 0.72, 4], R: arm('back', 'R'), L: arm('back', 'L'), ex: 'know' }, { d: 0.26 }], [ll - 0.05, { ...H0, head: gh, R: arm('back', 'R'), L: arm('back', 'L'), ex: 'proud' }, { d: 0.4 }]],
      W: [[t0, { ...W0, head: gw, R: arm('hang', 'R'), L: arm('hang', 'L'), ex: 'warm' }, { cut: true }], [r - 0.05, { ...W0, head: [wh[0], wh[1] * 0.7, 0], R: arm('hang', 'R'), L: arm('hang', 'L'), ex: 'warm' }], [w + 0.1, { ...W0, head: gw, R: arm('hang', 'R'), L: arm('hang', 'L'), ex: 'calm' }], [y + 0.16, { ...W0, head: [wh[0], wh[1] * 0.9, 0], R: arm('hang', 'R'), L: arm('hang', 'L'), ex: 'bored' }, { d: 0.42 }], [ll - 0.1, { ...W0, chest: [1, 0, 0], head: add3(gw, [2, 0, 3]), R: arm('hang', 'R'), L: arm('hang', 'L'), ex: lastEx }, { d: 0.36 }]],
    };
  };
  K.finish = (cfg) => finish(K, cfg);
  return K;
}

// ------------------------------------------------------------------ the picture
export const GOLD = '#e6b65c', BONE = '#f4ecdc', BLOOD = '#e2493c', COAL = '#0b0d13';
const GR0 = { bloom: 0.5, thr: 0.8, expo: 1.04, sat: 0.86, con: 1.13, vig: 0.5, lift: [0.006, 0.01, 0.022], gain: [1.03, 1.0, 0.95], fade: 0, fadeCol: [0, 0, 0] };
// who is speaking: the name over the caption, and its colour
export const SPKR = { holmes: ['HOLMES', GOLD], watson: ['WATSON', '#a9c0a4'] };
async function finish(K, cfg) {
  const { scene, env, tl, DUR, W, H, SCALE, FPS, q, prac } = K, { pose, shots, light, spk = {}, hot = /^$/, proper = {}, hooks = [], suspects = [], numbers = [], count, comment, signs, thumb: TH, overlay, under } = cfg;
  patchRim(scene);
  const SPK = { ...SPKR, ...spk }, PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', watson: 'Watson', i: 'I', "i'm": "I'm", ...proper };

  const camKeys = [], CUTS = [];
  shots.forEach(([t0, A, B], i) => { const t1 = i < shots.length - 1 ? shots[i + 1][0] : DUR; if (i > 0) CUTS.push(t0); camKeys.push({ t: t0, ...A, stop: true }); camKeys.push({ t: t1 - 1e-5, ...(B || nudge(A)), ease: ease.sineInOut }); });
  const shotAt = (t) => { let s = shots[0]; for (const x of shots) if (t >= x[0]) s = x; return s; };
  const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] }), camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 700);
  const setCam = (eye, lk, fov) => { camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true); env.dome.position.copy(camera.position); };
  function seek(t) {
    const O_ = window.OPT; if (O_?.preset) for (const [k, v] of Object.entries(O_.preset)) PRESETS.case[k] = typeof v === 'string' ? new THREE.Color(v) : v;                // for trying things out
    let cs = rig.at(t); const s = shotAt(t); if (cfg.jolt) { const j = cfg.jolt(t); if (j) { cs.eye = add3(cs.eye, j); cs.look = add3(cs.look, j); } }
    pose(t, s); setCam(cs.eye, cs.look, cs.fov); const lt = s[1].lit || {};
    env.update(t, [[-1e6, 'case'], [1e6, 'case']], { focus: lt.focus || cs.look, shadowSize: lt.shadow || 2.8, sunDir: O_?.sun || lt.sun || cfg.sun || [-0.95, 0.52, 0.12] });
    prac.begin(); light(t, cs, prac, s); prac.end(); const rm = cfg.rim || [[0.6, 0.45, -0.7], '#9db8ff', 0.95]; setRim(camera, rm[0], rm[1], typeof rm[2] === 'function' ? rm[2](t) : rm[2]);
    return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
  }

  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setSize(W, H, false); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const effect = new OutlineEffect(renderer, { defaultThickness: 0.0017, defaultColor: [0.02, 0.02, 0.03], defaultKeepAlive: true }), post = new Post(renderer, W, H, SCALE);
  const out = makeCanvas(W, H); out.style.width = '100%'; document.body.appendChild(out);
  const g = out.getContext('2d'), S = SCALE, font = (wt, px) => `${wt >= 700 ? 700 : 600} ${Math.round(px * S)}px Barlow`, serif = (px, wt = 900) => `${wt} ${Math.round(px * S)}px Playfair`;
  const toScreen = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
  const shadow = (b = 16, y = 5, a = 0.5) => { g.shadowColor = `rgba(0,0,0,${a})`; g.shadowBlur = b * S; g.shadowOffsetY = y * S; }, noShadow = () => { g.shadowColor = 'transparent'; };

  // ---- captions: who is talking (a pill), then up to four words
  const lines = [];
  for (const c of tl.chunks) {
    const ws = c.words.map((w) => ({ t: w.t, raw: w.w.replace(/["“”]/g, '') })); let cur = [], sent = true;
    const flush = () => { if (cur.length) { lines.push({ words: cur, chunkEnd: c.end, who: c.who, key: c.key, sent }); sent = /[.?!:]$/.test(cur[cur.length - 1].raw); } cur = []; };
    ws.forEach((w) => { cur.push(w); if (/[.:?!]$/.test(w.raw) || (/,$/.test(w.raw) && cur.length > 1) || cur.length >= 4 || cur.map((x) => x.raw).join(' ').length > 17) flush(); }); flush();
  }
  lines.forEach((l) => { l.t0 = l.words[0].t; }); lines.forEach((l, i) => { const nx = lines[i + 1]; l.t1 = nx ? Math.min(nx.t0, l.chunkEnd + 0.4) : l.chunkEnd + 0.5; const c = CUTS.find((x) => x > l.chunkEnd - 0.02 && x < l.t1); if (c) l.t1 = c; });
  const disp = (raw) => { const m = raw.match(/^(\.*)(.*?)([.,:?!]*)$/), b = m[2].toLowerCase(), b2 = b.replace(/'s$/, ''); return m[1] + (PROPER[b] ?? (PROPER[b2] && b !== b2 ? PROPER[b2] + "'s" : b)) + m[3]; }, bareW = (raw) => raw.toLowerCase().replace(/[^a-z'0-9%]/g, '').replace(/'s$/, ''), capF = (s_) => s_.replace(/^([.¡¿]*)(.)/, (m, d, c) => d + c.toUpperCase());
  const CAP_Y = H * 0.79, capAt = (t) => lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  const capText = (L) => { const o = L.words.map((w) => disp(w.raw)); if (L.sent) o[0] = capF(o[0]); o.forEach((s_, k) => { if (k && /[.?!:]$/.test(o[k - 1])) o[k] = capF(s_); }); return o; };
  const said_ = (t, a, d = 0.3) => ease.cubicOut(clamp((t - a) / d));                                                          // everything written arrives like this: quietly
  function drawCaption(t) {
    const L = capAt(t); if (!L) return; const sp = SPK[L.who], y = CAP_Y; if (!sp) throw new Error('no caption colours for ' + L.who);
    g.save(); g.font = font(600, 30); g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = `${7 * S}px`; shadow(12, 2, 0.9); g.fillStyle = sp[1]; g.fillText(sp[0], W / 2 + 3 * S, y - 72 * S); g.letterSpacing = '0px'; g.restore();
    g.save(); g.font = font(700, 78); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
    const tx = capText(L), hk = L.words.findIndex((w) => hot.test(bareW(w.raw))), sw = g.measureText(' ').width * 1.1, ws = tx.map((s_) => g.measureText(s_).width); let x = (W - ws.reduce((a, b) => a + b, 0) - sw * (ws.length - 1)) / 2;
    L.words.forEach((w, k) => { const on = clamp((t - w.t + 0.05) / 0.09); shadow(18, 3, 0.95); g.globalAlpha = 0.34 + 0.66 * on; g.strokeStyle = 'rgba(6,7,11,0.72)'; g.lineWidth = 7 * S; g.strokeText(tx[k], x, y + 4 * S); noShadow(); g.fillStyle = k === hk && on > 0 ? GOLD : '#ffffff'; g.fillText(tx[k], x, y + 4 * S); x += ws[k] + sw; });
    g.restore();
  }

  // ---- the dare at the top: [from, to, [lines], colour of the hot word, hot word, height (fraction), size]
  const wt = (t) => (cfg.tail != null && t >= cfg.tail ? t - DUR : t);
  function drawHooks(t, measure) {
    const R = [];
    for (const [a, b, ls, col, hw, yy = 0.105, px = 88] of hooks) {
      if (t < a || t >= b) continue; const k = (a < 0 ? 1 : said_(t, a, 0.35)) * (1 - ez(t, b - 0.14, b)), dy = (1 - k) * 16 * S; g.save(); g.font = serif(px); g.textBaseline = 'middle'; g.lineJoin = 'round';
      ls.forEach((ln, i) => {
        const y = H * yy + i * px * 1.16 * S, w = g.measureText(ln).width; R.push([W / 2 - w / 2 - 10 * S, y - px * 0.6 * S, W / 2 + w / 2 + 10 * S, y + px * 0.6 * S]); if (measure || k < 0.01) return; let x = W / 2 - w / 2; g.textAlign = 'left';
        for (const wd of ln.split(' ')) { g.globalAlpha = k; shadow(26, 4, 0.95); g.strokeStyle = 'rgba(5,6,10,0.7)'; g.lineWidth = 8 * S; g.strokeText(wd, x, y + dy); noShadow(); g.fillStyle = (Array.isArray(hw) ? hw.includes(wd) : wd === hw) ? col : BONE; g.fillText(wd, x, y + dy); x += g.measureText(wd + ' ').width; }
      }); g.restore();
    } return R;
  }

  // ---- the suspects: a number on every chest and a name under it. During the countdown the light goes round them
  const numAt = (t) => numbers.find(([a, b]) => t >= a && t < b);
  function drawNumbers(t, measure) {
    const N = numAt(t), R = []; if (!N) return R; const [a, , o = {}] = N;
    suspects.forEach((s, i) => {
      if (o.only && !o.only.includes(s.n)) return; const t0 = a + (o.delay ?? 0.08) + i * (o.step ?? 0.09), [x, y0, z] = toScreen(wpos(s.c.parts.chest, s.at || [0, 0.26, 0.2])); if (z > 1 || x < -60 * S || x > W + 60 * S) return;
      const r = (o.r ?? 44) * S, k = said_(t, t0, 0.24), y = y0 + (o.dy ?? 0) * S; R.push([x - r, y - r, x + r, y + r + (o.names === false ? 0 : 40 * S)]); if (measure || k < 0.01) return;
      let pul = 0; if (count && t >= count[0] && t < count[1]) { const u = ((t - count[0]) / (count[1] - count[0]) * suspects.length * 2) % suspects.length - i; pul = u >= 0 && u < 1 ? Math.sin(Math.PI * u) : 0; }
      g.save(); g.globalAlpha = k; g.translate(x, y); shadow(16, 4, 0.7); g.fillStyle = 'rgba(9,11,17,0.9)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); noShadow(); if (pul > 0.02) { g.globalAlpha = k * pul; g.fillStyle = GOLD; g.fill(); g.globalAlpha = k; } g.lineWidth = 3.5 * S; g.strokeStyle = GOLD; g.beginPath(); g.arc(0, 0, r - 3 * S, 0, 7); g.stroke();
      g.font = serif((o.r ?? 44) * 1.22); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = pul > 0.5 ? COAL : BONE; g.fillText(String(s.n), 0, -1 * S);
      if (o.names !== false && s.name) { g.font = font(600, 27); g.letterSpacing = `${3.5 * S}px`; shadow(8, 1, 1); g.strokeStyle = 'rgba(6,7,11,0.8)'; g.lineWidth = 6 * S; g.lineJoin = 'round'; g.strokeText(s.name, 2 * S, r + 21 * S); g.fillStyle = BONE; g.fillText(s.name, 2 * S, r + 21 * S); g.letterSpacing = '0px'; }
      g.restore();
    }); return R;
  }

  // ---- five seconds: a thin ring that empties like a watch, a number inside it
  const CR = 86, CAT = cfg.countAt || [0.5, 0.79];
  function drawCount(t) {
    if (!count || t < count[0] - 0.02 || t >= count[1] + 0.12) return; const [a, b] = count, n = Math.round(b - a), u = clamp((t - a) / (b - a)), left = Math.max(1, n - Math.floor(t - a + 1e-6)), f = (t - a) % 1, col = left <= 2 ? BLOOD : GOLD, k = said_(t, a - 0.02, 0.2) * (1 - ez(t, b, b + 0.12));
    g.save(); g.globalAlpha = k; g.translate(W * CAT[0], H * CAT[1]); shadow(26, 4, 0.7); g.fillStyle = 'rgba(8,10,15,0.9)'; g.beginPath(); g.arc(0, 0, CR * S, 0, 7); g.fill(); noShadow(); g.lineWidth = 4 * S; g.strokeStyle = 'rgba(244,236,220,0.2)'; g.beginPath(); g.arc(0, 0, (CR - 9) * S, 0, 7); g.stroke();
    g.lineWidth = 7 * S; g.strokeStyle = col; g.beginPath(); g.arc(0, 0, (CR - 9) * S, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * (1 - u)); g.stroke(); const q = -Math.PI / 2 + 2 * Math.PI * (1 - u); g.fillStyle = col; g.beginPath(); g.arc(Math.cos(q) * (CR - 9) * S, Math.sin(q) * (CR - 9) * S, 8 * S, 0, 7); g.fill();
    const p = 1 + 0.16 * Math.exp(-f * 10); g.scale(p, p); g.font = serif(94); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = left <= 2 ? BLOOD : BONE; g.fillText(String(left), 0, -3 * S); g.restore();
  }

  // ---- the comment box: it types, and then it cannot decide. { a, b, text, roll: [...] }
  const CB = { y: 0.142, h: 116, w: 900 };
  function drawComment(t, measure) {
    if (!comment || t < comment.a || t >= comment.b) return []; const { a, b, text, roll } = comment, x0 = W / 2 - CB.w / 2 * S, y0 = H * CB.y - CB.h / 2 * S, R = [[x0 - 8 * S, y0 - 8 * S, x0 + (CB.w + 8) * S, y0 + (CB.h + 8) * S]]; if (measure) return R;
    const k = said_(t, a, 0.3) * (1 - ez(t, b - 0.18, b)); if (k < 0.01) return R;
    g.save(); g.globalAlpha = k; g.translate(W / 2, H * CB.y - (1 - k) * 18 * S); const w = CB.w * S, h = CB.h * S; shadow(34, 8, 0.6); g.fillStyle = 'rgba(17,19,26,0.95)'; rr(-w / 2, -h / 2, w, h, h / 2); g.fill(); noShadow(); g.lineWidth = 2.5 * S; g.strokeStyle = 'rgba(244,236,220,0.28)'; g.stroke();
    const cx = -w / 2 + h * 0.54; g.fillStyle = '#4a5160'; g.beginPath(); g.arc(cx, 0, h * 0.32, 0, 7); g.fill(); g.fillStyle = '#c9ced8'; g.beginPath(); g.arc(cx, -h * 0.07, h * 0.105, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(cx, 0, h * 0.32, 0, 7); g.clip(); g.beginPath(); g.ellipse(cx, h * 0.3, h * 0.22, h * 0.18, 0, 0, 7); g.fill(); g.restore();      // that is you
    const n = Math.floor(clamp((t - a - 0.22) * 26, 0, text.length)), tx = cx + h * 0.52; g.font = font(600, 56); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = BONE; g.fillText(text.slice(0, n), tx, 3 * S); let x = tx + g.measureText(text.slice(0, n)).width;
    if (n >= text.length) { const tr = a + 0.22 + text.length / 26, st = comment.step ?? 0.2, i = Math.floor(Math.max(0, t - tr) / st) % roll.length, u = ((t - tr) / st) % 1; x += 14 * S; g.font = font(700, comment.px ?? 64); const rw = Math.max(...roll.map((r_) => g.measureText(r_).width)); g.save(); g.beginPath(); g.rect(x - 4 * S, -h / 2, rw + 12 * S, h); g.clip(); g.fillStyle = GOLD; g.globalAlpha = k * Math.min(1, u * 3); g.fillText(roll[i], x, 3 * S); g.restore(); x += rw + 8 * S; }
    if (Math.floor(t * 2.6) % 2 === 0 || n < text.length) { g.fillStyle = BONE; g.fillRect(x + 6 * S, -27 * S, 4 * S, 54 * S); }
    const bx = w / 2 - h * 0.5; g.save(); g.translate(bx, 0); g.fillStyle = '#3a78e8'; g.beginPath(); g.arc(0, 0, h * 0.33, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 7 * S; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, h * 0.15); g.lineTo(0, -h * 0.14); g.moveTo(-h * 0.12, -h * 0.03); g.lineTo(0, -h * 0.15); g.lineTo(h * 0.12, -h * 0.03); g.stroke(); g.restore(); g.restore(); return R;
  }

  // ---- RIGHT and WRONG: a nameplate for each of them. { right: [character, when], wrong: [character, when], b }
  function drawSigns(t, measure) {
    if (!signs || t >= signs.b) return []; const R = [];
    for (const [kind, sm, big, col] of [['right', 'RIGHT', 'Sherlock', GOLD], ['wrong', 'WRONG', 'Watson', BLOOD]]) {
      const [c, a] = signs[kind]; if (t < a) continue; const p = toScreen(wpos(c.parts.chest, [0, signs.y ?? 0.2, 0.2])), w = 380 * S, h = 158 * S, x = clamp(p[0], w / 2 + 26 * S, W - w / 2 - 26 * S), y = p[1]; R.push([x - w / 2 - 4 * S, y - h / 2 - 4 * S, x + w / 2 + 4 * S, y + h / 2 + 4 * S]); if (measure) continue;
      const k = said_(t, a, 0.28) * (1 - ez(t, signs.b - 0.14, signs.b)); if (k < 0.01) continue; g.save(); g.globalAlpha = k; g.translate(x, y + (1 - k) * 16 * S); shadow(28, 6, 0.7); g.fillStyle = 'rgba(9,11,17,0.92)'; rr(-w / 2, -h / 2, w, h, 8 * S); g.fill(); noShadow(); g.lineWidth = 3 * S; g.strokeStyle = col; rr(-w / 2 + 8 * S, -h / 2 + 8 * S, w - 16 * S, h - 16 * S, 4 * S); g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(244,236,220,0.82)'; g.font = font(600, 30); g.letterSpacing = `${9 * S}px`; g.fillText(sm, 4 * S, -h * 0.25); g.letterSpacing = '0px'; g.fillStyle = col; g.font = serif(78); g.fillText(big, 0, h * 0.12); g.restore();
    } return R;
  }

  // ---- the print: a dark foot for the words to stand on, and grain
  const NOISE = [...Array(5)].map((_, n) => { const c = makeCanvas(256, 256), x = c.getContext('2d'), d = x.createImageData(256, 256); let q = 1234 + n * 977; for (let i = 0; i < d.data.length; i += 4) { q = (Math.imul(q, 1103515245) + 12345) & 0x7fffffff; d.data[i] = d.data[i + 1] = d.data[i + 2] = 92 + (q >> 16) % 72; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); return c; });
  function print(t) {
    const f = g.createLinearGradient(0, H * 0.64, 0, H); f.addColorStop(0, 'rgba(4,6,10,0)'); f.addColorStop(0.42, 'rgba(4,6,10,0.42)'); f.addColorStop(1, 'rgba(4,6,10,0.62)'); g.fillStyle = f; g.fillRect(0, H * 0.64, W, H * 0.36);
    const h = g.createLinearGradient(0, 0, 0, H * 0.24); h.addColorStop(0, 'rgba(4,6,10,0.55)'); h.addColorStop(1, 'rgba(4,6,10,0)'); g.fillStyle = h; g.fillRect(0, 0, W, H * 0.24);
    const i = ((Math.round(t * FPS) % 1000) + 1000) % 1000, z = 2 * Math.max(S, 0.5); g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.09; g.scale(z, z); g.translate(-(i * 53) % 256, -(i * 97) % 256); g.fillStyle = g.createPattern(NOISE[i % 5], 'repeat'); g.fillRect(0, 0, W / z + 256, H / z + 256); g.restore();
  }

  // ---- motion blur where things move (never across a cut)
  const HARD = [...CUTS, ...(cfg.jumps || [])].sort((a, b) => a - b), sideOf = (t, ts) => { for (const c of HARD) { if (t < c && ts >= c) return c - 0.0021; if (t >= c && ts < c) return c; } return ts; }, SHUTTER = 0.5 / FPS;
  function travel(t) {
    const pts = (tt) => { const cs = seek(tt), ps = [cs.look]; for (const c of K.cast) if (c.root.visible) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand)); for (const o of cfg.movers || []) ps.push(wpos(o)); const d = Math.max(0.2, cs.dist * 0.3); for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0]]) ps.push(add3(cs.look, o)); return ps.map(toScreen); };
    const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2)); let m = 0; const on = (p) => p[0] > -0.1 * W && p[0] < 1.1 * W && p[1] > -0.1 * H && p[1] < 1.1 * H;
    if (a.length !== b.length) return 0; for (let i = 0; i < a.length; i++) if ((on(a[i]) || on(b[i])) && Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1])); return m < 400 * S ? m : 0;
  }
  const grade = (t) => ({ ...GR0, ...(cfg.grade ? cfg.grade(t, GR0) : {}) });
  function renderView(t, n) { post.begin(); for (let i = 0; i < n; i++) { const cs = seek(n === 1 ? t : sideOf(t, t + ((i + 0.5) / n - 0.5) * SHUTTER)); post.addSample(() => effect.render(scene, camera), camera, cs, 1 / n); } post.finish(grade(t)); }
  const blit = () => { g.globalCompositeOperation = 'copy'; g.drawImage(renderer.domElement, 0, 0, W, H); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; };
  const API = { g, W, H, S, font, serif, GOLD, BONE, BLOOD, COAL, fadeIn: said_, toScreen, rr, shadow, noShadow, seek, camera, out, wpos, headOf };
  function renderAt(t, n) { renderView(t, n); blit(); print(t); seek(t); if (under) under(t, API); const u = wt(t); drawHooks(u); drawNumbers(t); drawSigns(t); drawComment(t); drawCount(t); if (overlay) overlay(t, API); drawCaption(t); }

  // ---- the face rule: nothing written over a face. faceCheck(t) lists every overlap
  function boxAt(ctr, rad, k = [1.05, 1.3, 1.45]) { _p.set(...ctr).project(camera); if (_p.z > 1 || _p.z < -1) return null; const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2; _r.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(rad).add(new THREE.Vector3(...ctr)).project(camera); const r = Math.abs((_r.x + 1) * W / 2 - x); if (x + r < 0 || x - r > W || y + 0.3 * r < 0 || y - r > H) return null; return [x - r * k[0], y - r * k[1], x + r * k[0], y + r * k[2]]; }
  const faceBoxes = (t) => { const o = []; for (const c of K.cast) { if (!c.root.visible || c.noFace || (cfg.noFace && cfg.noFace(c, t))) continue; const hb = boxAt(headOf(c, 0.095), 0.12); if (hb) o.push([c.name || c.who, hb]); } for (const [nm, p, r] of (cfg.faces ? cfg.faces(t) : [])) { const hb = boxAt(p, r); if (hb) o.push([nm, hb]); } return o; };
  function textRects(t) {
    const R = []; seek(t); const L = capAt(t); if (L) { g.font = font(700, 78); const tw = g.measureText(capText(L).join(' ')).width + 40 * S; R.push(['caption', [W / 2 - tw / 2, CAP_Y - 100 * S, W / 2 + tw / 2, CAP_Y + 50 * S]]); }
    drawHooks(wt(t), true).forEach((r) => R.push(['hook', r])); drawNumbers(t, true).forEach((r) => R.push(['number', r])); drawSigns(t, true).forEach((r) => R.push(['sign', r])); drawComment(t, true).forEach((r) => R.push(['comment', r]));
    if (count && t >= count[0] && t < count[1]) R.push(['countdown', [W * CAT[0] - CR * S, H * CAT[1] - CR * S, W * CAT[0] + CR * S, H * CAT[1] + CR * S]]); if (cfg.rects) cfg.rects(t, API).forEach((r) => R.push(r)); return R;
  }
  function faceCheck(t) { const hits = [], ov = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]), R = textRects(t); seek(t); for (const [nm, f] of faceBoxes(t)) for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn); return hits; }

  // ---- the thumbnail. TH: { t, cam, words: [[text, y, px, colour]], before(), after() }
  function thumb() {
    const t = +(q.get('thumbT') || TH.t), hold = rig.at; if (TH.before) TH.before(); rig.at = () => ({ ...TH.cam, dist: TH.dist || 3 }); renderView(t, 1); blit(); print(t); seek(t); if (TH.paint) TH.paint(API);
    const gr = g.createLinearGradient(0, 0, 0, H * 0.27); gr.addColorStop(0, 'rgba(6,8,14,0.92)'); gr.addColorStop(0.7, 'rgba(6,8,14,0.55)'); gr.addColorStop(1, 'rgba(6,8,14,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.27);
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; for (const [s_, y, px, col] of TH.words) { g.font = serif(px); shadow(40, 6, 0.95); g.strokeStyle = 'rgba(5,6,10,0.85)'; g.lineWidth = 14 * S; g.strokeText(s_, W / 2, H * y); noShadow(); g.fillStyle = col; g.fillText(s_, W / 2, H * y); } g.restore(); rig.at = hold; if (TH.after) TH.after(); return out.toDataURL('image/jpeg', 0.95);
  }
  const cues = { DUR, CUTS, COUNT: count || null, COMMENT: comment ? comment.a : null, RIGHT: signs ? signs.right[1] : null, WRONG: signs ? signs.wrong[1] : null, NUMS: numbers.map(([a, , o = {}]) => suspects.filter((s) => !o.only || o.only.includes(s.n)).map((_, i) => a + (o.delay ?? 0.08) + i * (o.step ?? 0.09))), ...(cfg.cues || {}) };
  window.__film = {
    W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS), samplesFor(i) { return clamp(Math.ceil(travel(i / FPS) / (9 * S)), 1, 7); },
    frame(i, n) { const s = n ?? this.samplesFor(i); renderAt(i / FPS, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; }, still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); }, thumb, chunks: tl.chunks.map((c) => [c.key, c.start, c.end, c.who]), cues,
  };
  window.__dbg = { seek, pose, K, wpos, headOf, T: K.T, TE: K.TE, rig, camera, THREE, scene, faceCheck, faceBoxes, toScreen };
  if (q.has('t')) renderAt(+q.get('t'), 1);
  window.__ready = true;
}

// ------------------------------------------------------------------ the tape: used when somebody wants to see it again
export function drawTape({ g, W, H, S, out, font }, t, k, label, dir = -1) {
  if (k <= 0) return; g.save(); const n = 16, seedy = Math.floor(t * 30);
  for (let i = 0; i < n; i++) { const y = ((hash(i * 3.1 + seedy * 0.37) + t * 0.9 * dir) % 1 + 1) % 1 * H, h = (6 + 40 * hash(i * 7.7 + seedy)) * S, dx = (hash(i * 1.9 + seedy * 1.3) - 0.5) * 90 * S * k; g.drawImage(out, 0, y, W, h, dx, y, W, h); }
  g.globalAlpha = 0.16 * k; g.fillStyle = '#000'; for (let y = 0; y < H; y += 8 * S) g.fillRect(0, y, W, 3 * S); g.globalAlpha = 0.1 * k; g.fillStyle = '#9fd0ff'; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  const yb = ((t * 0.8 * dir) % 1 + 1) % 1 * H; const gr = g.createLinearGradient(0, yb - 70 * S, 0, yb + 70 * S); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${0.28 * k})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, yb - 70 * S, W, 140 * S);
  if (label) { g.font = font(800, 66); g.textAlign = 'left'; g.textBaseline = 'middle'; const w = g.measureText(label).width, x = (W - w - 110 * S) / 2, y = H * 0.79; g.lineJoin = 'round'; g.strokeStyle = 'rgba(6,8,12,0.95)'; g.fillStyle = '#ffffff'; for (const q of [0, 1]) { g.beginPath(); const px = x + q * 44 * S; g.moveTo(px + 40 * S, y - 32 * S); g.lineTo(px, y); g.lineTo(px + 40 * S, y + 32 * S); g.closePath(); g.lineWidth = 12 * S; g.stroke(); g.fill(); } g.lineWidth = 13 * S; g.strokeText(label, x + 110 * S, y + 4 * S); g.fillText(label, x + 110 * S, y + 4 * S); }
  g.restore();
}
