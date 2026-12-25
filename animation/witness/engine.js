// THE ONLY WITNESS: the engine all seven cases run on.
// Every frame is a pure function of time. A case brings a set, a cast, who does what when, and a list of shots; this file brings Holmes and
// Watson, the acting (blended poses, blinks, breathing, lips and small nods in time with the voice), the camera, the picture and the game:
// captions, the dare at the top, numbered suspects, a five second countdown, a comment box, and the two signs, RIGHT and WRONG.
// House rules built in: captions in sentence case, no text over a face (faceCheck), a calm camera, and the last frame runs into the first.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ez, ease, spring, shake, hash, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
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

// ------------------------------------------------------------------ people
const MOREH = {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' }, proud: { eye: [4.0, 2.6], brow: [[22, 0], [22, 0]], mouth: 'smirk' }, think: { eye: [4.0, 2.6], brow: [[12, 7], [19, 0]], mouth: 'line' },
  hard: { eye: [4.0, 3.4], brow: [[12, 8], [12, 8]], mouth: 'line' }, tired: { eye: [4.0, 2.2], brow: [[19, -3], [19, -3]], mouth: 'line' }, know: { eye: [4.0, 3.2], brow: [[13, 5], [22, 0]], mouth: 'smirk' },
};
const MOREP = {
  boast: { eye: [4.2, 2.6], brow: [13, 4, 13, 4], mouth: 'flat' }, grand: { eye: [4.2, 3.6], brow: [21, -3, 21, -3], mouth: 'smile' }, squint: { eye: [4.2, 2.0], brow: [11, 7, 11, 7], mouth: 'flat' }, calm: { eye: [4.0, 4.8], brow: [17, 0, 17, 0], mouth: 'flat' },
  sorry: { eye: [4.2, 5.2], brow: [20, -11, 20, -11], mouth: 'flat' }, warm: { eye: [4.0, 4.8], brow: [20, -4, 20, -4], mouth: 'smile' }, jolt: { eye: [5.0, 6.6], brow: [25, -4, 25, -4], mouth: 'flat', sclera: true }, puzz: { eye: [4.2, 4.2], brow: [23, -7, 12, 6], mouth: 'flat' },
  puff: { eye: [4.0, 4.6], brow: [21, -7, 21, -7], mouth: 'open', sweat: true }, eager: { eye: [4.6, 5.8], brow: [23, 2, 23, 2], mouth: 'smile' }, hurt: { eye: [4.4, 5.4], brow: [21, -14, 21, -14], mouth: 'frown' }, sure: { eye: [4.2, 3.4], brow: [14, 7, 14, 7], mouth: 'smirk' }, guilty: { eye: [4.4, 5.0], brow: [19, -9, 19, -9], mouth: 'grin', sweat: true },
};
const mirrorL = (c) => { c.hands.L.g.scale.z *= -1; return c; };                       // a left hand is a right hand in a mirror
export function bare(c, skin, K = 1.24) { const m = toon(skin); c.hands = {}; for (const s of ['L', 'R']) c.hands[s] = addHand(c.parts['arm' + s].hand, m, K); return mirrorL(c); }
export function gloves(c, col = '#ffffff', K = 1.32) { const m = toon(col, { emissive: col, emissiveIntensity: 0.1 }); c.gloveM = m; c.hands = {}; for (const s of ['L', 'R']) { const a = c.parts['arm' + s]; c.hands[s] = addHand(a.hand, m, K); const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.05, 0.12, 20), m); cuff.position.y = 0.022; cuff.castShadow = true; a.wrist.add(cuff); } return mirrorL(c); }

export async function boot({ preset = {}, lights = 8 } = {}) {
  const q = new URLSearchParams(location.search), SCALE = +(q.get('scale') || 1), W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
  const tl = makeTimeline(await (await fetch('./timeline.json')).json()), { T, TE } = tl, DUR = Math.round(tl.duration * 30) / 30, MOUTH = await (await fetch('./mouth.json')).json();
  const venv = (who, t) => { const a = MOUTH[who], f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
  const WD = (k, w) => { const c = tl.chunks.find((x) => x.key === k), x = c.words.find((y) => y.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); return x ? x.t : c.start; };
  await Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 60px Poppins`, 'Ag0123')));
  const scene = new THREE.Scene(), env = buildEnv(scene), C_ = (h) => new THREE.Color(h), P0 = { ...PRESETS.overcast };
  for (const [k, v] of Object.entries(preset)) P0[k] = typeof v === 'string' ? C_(v) : v;
  PRESETS.case = { ...P0, night: 0, cloudI: 0, sunDisc: 0 }; env.clouds.visible = false; env.dome.material.userData.outlineParameters = { visible: false };
  const K = { THREE, scene, env, tl, T, TE, WD, DUR, MOUTH, venv, W, H, SCALE, FPS, q, cast: [] };

  // a character: its name in the script, the acting for it, and a seed for its blinks
  let seed = 1;
  const enrol = (c, who, more) => { scene.add(c.root); Object.assign(c.exprs, more); c.who = who; c.seed = seed++; c.lines = tl.chunks.filter((x) => x.who === who); K.cast.push(c); return c; };
  K.holmes = () => { const c = buildHolmesCast(); c.parts.pipe.visible = false; c.parts.magnifier.visible = false; holmesHair(c.parts.headJ); bare(c, '#efc6a6', 1.18); c.K0 = 1.18; return enrol(c, 'holmes', MOREH); };
  K.watson = () => { const c = buildPerson({ name: 'watson', h: 0.96, belly: 1.16, skin: '#e6bc9c', hair: '#6a4a30', hairStyle: 'short', style: 'suit', top: '#6a5a3e', pants: '#4a3e30', tie: '#5a7a4a', browColor: '#5a3e28' }); buildTache(c.parts.headJ, 'bush', '#6a4a30').position.set(0, 0.056, 0.113); bare(c, '#e6bc9c'); return enrol(c, 'watson', MOREP); };
  K.person = (o, who = o.name) => enrol(buildPerson(o), who, MOREP);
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
    const h = c.hands.R.g, z = clamp(k, 0, 1.1); h.scale.setScalar(c.K0 * (1 + 0.6 * z)); h.children[2].scale.y = 1 + 0.7 * Math.min(1, z); if (z <= 0) return P;
    const Lw = [-0.13, 1.54, 0.58], ew = add3(toLocal(P.pos, P.yaw, eye), [0.08, -0.22, 0]); return { ...P, R: { w: lerp3(P.R.w, Lw, z), f: nrm(lerp3(P.R.f, nrm(sub3(ew, Lw)), Math.min(1, z))), p: nrm(lerp3(P.R.p, [1, -0.3, 0], Math.min(1, z))), h: mixHand(P.R.h || EASY, AT_YOU, Math.min(1, z)) } };
  };
  K.prac = new Practicals(scene, lights);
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
      H: [[t0, { ...H0, head: gh, L: arm('up', 'L', { w: [0.14, 1.37, 0.3] }), R: arm('back', 'R'), ex: 'hard' }, { cut: true }], [r - 0.1, { ...H0, head: add3(gh, [-4, 0, -3]), L: arm('lapel', 'L'), R: arm('back', 'R'), ex: 'proud' }], [w - 0.06, { ...H0, head: add3(gh, [1, 3, 0]), R: arm('back', 'R'), L: arm('back', 'L'), ex: 'know' }, { d: 0.3 }], [y - 0.12, { ...H0, head: [hw[0], hw[1] * 0.72, 4], R: arm('back', 'R'), L: arm('back', 'L'), ex: 'know' }, { d: 0.26 }], [ll - 0.05, { ...H0, head: gh, R: arm('back', 'R'), L: arm('back', 'L'), ex: 'proud' }, { d: 0.4 }]],
      W: [[t0, { ...W0, head: gw, R: arm('hang', 'R'), L: arm('hang', 'L'), ex: 'warm' }, { cut: true }], [r - 0.05, { ...W0, head: [wh[0], wh[1] * 0.7, 0], R: arm('hang', 'R'), L: arm('hang', 'L'), ex: 'warm' }], [w + 0.1, { ...W0, head: gw, R: arm('hang', 'R'), L: arm('hang', 'L'), ex: 'grand' }], [y + 0.12, { ...W0, chest: [-3, 0, 0], head: [wh[0], wh[1] * 0.85, -4], R: arm('hang', 'R'), L: arm('heart', 'L'), ex: 'jolt' }, { d: 0.2 }], [ll - 0.1, { ...W0, chest: [1, 0, 0], head: add3(gw, [3, 0, 7]), R: arm('hang', 'R'), L: arm('hang', 'L'), ex: lastEx }, { d: 0.3 }]],
    };
  };
  K.finish = (cfg) => finish(K, cfg);
  return K;
}

// ------------------------------------------------------------------ the picture
const Y = '#ffd23f', CREAM = '#fffaf0', DARK = '#12141c', GREEN = '#2fb457', RED = '#e8404c';
const GR0 = { bloom: 0.42, thr: 0.86, expo: 1.08, sat: 1.08, con: 1.06, vig: 0.28, lift: [0.01, 0.012, 0.018], gain: [1.02, 1.0, 0.98], fade: 0, fadeCol: [0, 0, 0] };
export const SPKR = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], watson: ['WATSON', '#a8dc98', 'rgba(12,32,12,0.9)', '#0a200a'] };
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
    let cs = rig.at(t); const s = shotAt(t); if (cfg.jolt) { const j = cfg.jolt(t); if (j) { cs.eye = add3(cs.eye, j); cs.look = add3(cs.look, j); } }
    pose(t, s); setCam(cs.eye, cs.look, cs.fov); const lt = s[1].lit || {};
    env.update(t, [[-1e6, 'case'], [1e6, 'case']], { focus: lt.focus || cs.look, shadowSize: lt.shadow || 2.8, sunDir: lt.sun || cfg.sun || [-0.45, 0.85, 0.75] });
    prac.begin(); light(t, cs, prac, s); prac.end(); const rm = cfg.rim || [[0.15, 0.6, -0.75], '#ffe6c0', 0.5]; setRim(camera, rm[0], rm[1], typeof rm[2] === 'function' ? rm[2](t) : rm[2]);
    return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
  }

  const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setSize(W, H, false); renderer.setPixelRatio(1); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.outputColorSpace = THREE.SRGBColorSpace;
  const effect = new OutlineEffect(renderer, { defaultThickness: 0.003, defaultColor: INK, defaultKeepAlive: true }), post = new Post(renderer, W, H, SCALE);
  const out = makeCanvas(W, H); out.style.width = '100%'; document.body.appendChild(out);
  const g = out.getContext('2d'), S = SCALE, font = (wt, px) => `${wt} ${Math.round(px * S)}px Poppins`;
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
  const disp = (raw) => { const m = raw.match(/^(\.*)(.*?)([.,:?!]*)$/), b = m[2].toLowerCase(), b2 = b.replace(/'s$/, ''); return m[1] + (PROPER[b] ?? (PROPER[b2] && b !== b2 ? PROPER[b2] + "'s" : b)) + m[3]; }, bareW = (raw) => raw.toLowerCase().replace(/[^a-z'0-9%]/g, '').replace(/'s$/, ''), capF = (s_) => s_.replace(/^(\.*)(.)/, (m, d, c) => d + c.toUpperCase());
  const CAP_Y = H * 0.79, capAt = (t) => lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  const capText = (L) => { const o = L.words.map((w) => disp(w.raw)); if (L.sent) o[0] = capF(o[0]); o.forEach((s_, k) => { if (k && /[.?!:]$/.test(o[k - 1])) o[k] = capF(s_); }); return o; };
  function drawCaption(t) {
    const L = capAt(t); if (!L) return; const sp = SPK[L.who], y = CAP_Y; if (!sp) throw new Error('no caption colours for ' + L.who);
    g.save(); g.font = font(800, 26); g.textAlign = 'center'; g.textBaseline = 'middle'; const pw = g.measureText(sp[0]).width + 44 * S + sp[0].length * 3 * S;
    g.fillStyle = sp[2]; rr(W / 2 - pw / 2, y - 98 * S, pw, 40 * S, 20 * S); g.fill(); g.strokeStyle = sp[1]; g.lineWidth = 2.5 * S; g.stroke(); g.fillStyle = sp[1]; g.letterSpacing = `${3 * S}px`; g.fillText(sp[0], W / 2, y - 76 * S); g.letterSpacing = '0px'; g.restore();
    g.save(); g.font = font(800, 66); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
    const tx = capText(L), hk = L.words.findIndex((w) => hot.test(bareW(w.raw))), sw = g.measureText(' ').width, PAD = 16 * S, ws = tx.map((s_, k) => g.measureText(s_).width + (k === hk ? 2 * PAD : 0)); let x = (W - ws.reduce((a, b) => a + b, 0) - sw * (ws.length - 1)) / 2;
    L.words.forEach((w, k) => {
      const said = t >= w.t - 0.03, pop = said ? 1 + 0.08 * Math.exp(-(t - w.t) * 16) : 1; g.save(); g.translate(x + ws[k] / 2, y); g.scale(pop, pop); const x0 = -ws[k] / 2 + (k === hk ? PAD : 0);
      if (k === hk && said) { shadow(14, 5, 0.4); g.fillStyle = sp[1]; rr(-ws[k] / 2, -45 * S, ws[k], 90 * S, 18 * S); g.fill(); noShadow(); g.fillStyle = sp[3]; g.fillText(tx[k], x0, 4 * S); }
      else { shadow(16, 5, 0.55); if (said) { g.strokeStyle = 'rgba(8,10,12,0.92)'; g.lineWidth = 10 * S; g.strokeText(tx[k], x0, 4 * S); noShadow(); } g.fillStyle = said ? '#ffffff' : 'rgba(255,255,255,0.5)'; g.fillText(tx[k], x0, 4 * S); }
      g.restore(); x += ws[k] + sw;
    }); g.restore();
  }

  // ---- the dare at the top: [from, to, [lines], colour of the hot word, hot word, height (fraction), size]
  const wt = (t) => (cfg.tail != null && t >= cfg.tail ? t - DUR : t);
  function drawHooks(t, measure) {
    const R = [];
    for (const [a, b, ls, col, hw, yy = 0.105, px = 74] of hooks) {
      if (t < a || t >= b) continue; const k = a < 0 ? 1 : Math.min(spring(t, a, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, b - 0.16, b)); g.save(); g.font = font(800, px); g.textBaseline = 'middle'; g.lineJoin = 'round';
      ls.forEach((ln, i) => {
        const y = H * yy + i * px * 1.17 * S, w = g.measureText(ln).width; R.push([W / 2 - w / 2 - 10 * S, y - px * 0.62 * S, W / 2 + w / 2 + 10 * S, y + px * 0.62 * S]); if (measure || k < 0.01) return;
        g.save(); g.translate(W / 2, y); g.scale(k, k); g.textAlign = 'center'; shadow(18, 6, 0.45); g.strokeStyle = 'rgba(6,8,12,0.96)'; g.lineWidth = 15 * S; g.strokeText(ln, 0, 0); noShadow(); g.textAlign = 'left'; let x = -w / 2;
        for (const wd of ln.split(' ')) { g.fillStyle = (Array.isArray(hw) ? hw.includes(wd) : wd === hw) ? col : '#ffffff'; g.fillText(wd, x, 0); x += g.measureText(wd + ' ').width; } g.restore();
      }); g.restore();
    } return R;
  }

  // ---- the suspects: a number on every chest and a name under it. During the countdown they light up one after another
  const numAt = (t) => numbers.find(([a, b]) => t >= a && t < b);
  function drawNumbers(t, measure) {
    const N = numAt(t), R = []; if (!N) return R; const [a, , o = {}] = N;
    suspects.forEach((s, i) => {
      if (o.only && !o.only.includes(s.n)) return; const t0 = a + (o.delay ?? 0.08) + i * (o.step ?? 0.09), [x, y0, z] = toScreen(wpos(s.c.parts.chest, s.at || [0, 0.26, 0.2])); if (z > 1 || x < -60 * S || x > W + 60 * S) return;
      const r = (o.r ?? 47) * S, k = Math.min(spring(t, t0, { freq: 3.4, damp: 0.5 }), 1.15), y = y0 + (o.dy ?? 0) * S; if (s.name || 1) R.push([x - r, y - r, x + r, y + r + (o.names === false ? 0 : 46 * S)]); if (measure || k < 0.01) return;
      let pul = 0; if (count && t >= count[0] && t < count[1]) { const u = ((t - count[0]) / (count[1] - count[0]) * suspects.length * 2) % suspects.length - i; pul = u >= 0 && u < 1 ? Math.sin(Math.PI * u) : 0; }
      g.save(); g.translate(x, y); g.scale(k * (1 + 0.2 * pul), k * (1 + 0.2 * pul)); shadow(16, 6, 0.5); g.fillStyle = pul > 0.05 ? Y : CREAM; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); noShadow(); g.lineWidth = 7 * S; g.strokeStyle = DARK; g.stroke();
      g.font = font(800, (o.r ?? 47) * 1.36); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = DARK; g.fillText(String(s.n), 0, 5 * S);
      if (o.names !== false && s.name) { g.font = font(800, 27); g.letterSpacing = `${1.5 * S}px`; const w = g.measureText(s.name).width + 26 * S; g.fillStyle = 'rgba(12,14,20,0.88)'; rr(-w / 2, r + 3 * S, w, 40 * S, 20 * S); g.fill(); g.fillStyle = '#ffffff'; g.fillText(s.name, 1 * S, r + 25 * S); g.letterSpacing = '0px'; }
      g.restore();
    }); return R;
  }

  // ---- five seconds: a ring that empties, a number that lands
  const CR = 90;
  function drawCount(t) {
    if (!count || t < count[0] - 0.02 || t >= count[1] + 0.12) return; const [a, b] = count, n = Math.round(b - a), u = clamp((t - a) / (b - a)), left = Math.max(1, n - Math.floor(t - a + 1e-6)), f = (t - a) % 1, last = left <= 2, col = last ? '#ff5a4a' : Y, k = Math.min(1, spring(t, a, { freq: 3.4, damp: 0.6 })) * (1 - ez(t, b, b + 0.12)), sh = last ? 5 * S * Math.exp(-f * 7) * Math.sin(f * 60) : 0;
    g.save(); g.translate(W / 2 + sh, H * 0.79); g.scale(k, k); shadow(24, 6, 0.55); g.fillStyle = 'rgba(12,14,20,0.92)'; g.beginPath(); g.arc(0, 0, CR * S, 0, 7); g.fill(); noShadow(); g.lineWidth = 15 * S; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.arc(0, 0, (CR - 14) * S, 0, 7); g.stroke();
    g.strokeStyle = col; g.beginPath(); g.arc(0, 0, (CR - 14) * S, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * (1 - u)); g.stroke(); const p = 1 + 0.42 * Math.exp(-f * 9); g.scale(p, p); g.font = font(800, 96); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.fillText(String(left), 0, 7 * S); g.restore();
  }

  // ---- the comment box: it types, and then it cannot decide. { a, b, text, roll: [...] }
  const CB = { y: 0.142, h: 116, w: 900 };
  function drawComment(t, measure) {
    if (!comment || t < comment.a || t >= comment.b) return []; const { a, b, text, roll } = comment, x0 = W / 2 - CB.w / 2 * S, y0 = H * CB.y - CB.h / 2 * S, R = [[x0 - 8 * S, y0 - 8 * S, x0 + (CB.w + 8) * S, y0 + (CB.h + 8) * S]]; if (measure) return R;
    const k = Math.min(spring(t, a, { freq: 2.6, damp: 0.58 }), 1.06) * (1 - ez(t, b - 0.18, b)); if (k < 0.01) return R;
    g.save(); g.translate(W / 2, H * CB.y); g.scale(k, k); const w = CB.w * S, h = CB.h * S; shadow(30, 10, 0.5); g.fillStyle = '#ffffff'; rr(-w / 2, -h / 2, w, h, h / 2); g.fill(); noShadow(); g.lineWidth = 6 * S; g.strokeStyle = DARK; g.stroke();
    const cx = -w / 2 + h * 0.54; g.fillStyle = Y; g.beginPath(); g.arc(cx, 0, h * 0.33, 0, 7); g.fill(); g.lineWidth = 5 * S; g.stroke(); g.fillStyle = DARK; g.beginPath(); g.arc(cx, -h * 0.07, h * 0.115, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(cx, 0, h * 0.31, 0, 7); g.clip(); g.beginPath(); g.ellipse(cx, h * 0.3, h * 0.23, h * 0.19, 0, 0, 7); g.fill(); g.restore();      // that is you
    const n = Math.floor(clamp((t - a - 0.22) * 26, 0, text.length)), tx = cx + h * 0.52; g.font = font(800, 50); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = DARK; g.fillText(text.slice(0, n), tx, 4 * S); let x = tx + g.measureText(text.slice(0, n)).width;
    if (n >= text.length) { const tr = a + 0.22 + text.length / 26, i = Math.floor(Math.max(0, t - tr) / (comment.step ?? 0.16)) % roll.length, u = ((t - tr) / (comment.step ?? 0.16)) % 1; x += 14 * S; g.font = font(800, comment.px ?? 62); const rw = Math.max(...roll.map((r_) => g.measureText(r_).width)); g.save(); g.beginPath(); g.rect(x - 4 * S, -h / 2, rw + 12 * S, h); g.clip(); g.fillStyle = RED; g.fillText(roll[i], x, 4 * S + (1 - ease.cubicOut(Math.min(1, u * 2))) * -30 * S); g.restore(); x += rw + 8 * S; }
    if (Math.floor(t * 2.6) % 2 === 0 || n < text.length) { g.fillStyle = '#2f7cf6'; g.fillRect(x + 6 * S, -27 * S, 6 * S, 54 * S); }
    const bx = w / 2 - h * 0.5, ps = 1 + 0.08 * Math.sin(t * 9); g.save(); g.translate(bx, 0); g.scale(ps, ps); g.fillStyle = '#2f7cf6'; g.beginPath(); g.arc(0, 0, h * 0.35, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 9 * S; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, h * 0.16); g.lineTo(0, -h * 0.15); g.moveTo(-h * 0.13, -h * 0.03); g.lineTo(0, -h * 0.16); g.lineTo(h * 0.13, -h * 0.03); g.stroke(); g.restore(); g.restore(); return R;
  }

  // ---- RIGHT and WRONG: a sign for each of them. { right: [character, when], wrong: [character, when], b }
  function drawSigns(t, measure) {
    if (!signs || t >= signs.b) return []; const R = [];
    for (const [kind, sm, big, col, rot] of [['right', 'RIGHT', 'SHERLOCK', GREEN, -0.05], ['wrong', 'WRONG', 'WATSON', RED, 0.055]]) {
      const [c, a] = signs[kind]; if (t < a) continue; const p = toScreen(wpos(c.parts.chest, [0, signs.y ?? 0.2, 0.2])), w = 392 * S, h = 178 * S, x = clamp(p[0], w / 2 + 26 * S, W - w / 2 - 26 * S), y = p[1]; R.push([x - w / 2 - 6 * S, y - h / 2 - 10 * S, x + w / 2 + 6 * S, y + h / 2 + 10 * S]); if (measure) continue;
      const k = Math.min(spring(t, a, { freq: 2.9, damp: 0.42 }), 1.16) * (1 - ez(t, signs.b - 0.14, signs.b)); if (k < 0.01) continue; g.save(); g.translate(x, y); g.rotate(rot + 0.12 * Math.exp(-(t - a) * 5) * Math.sin((t - a) * 17)); g.scale(k, k); shadow(26, 10, 0.55); g.fillStyle = col; rr(-w / 2, -h / 2, w, h, 26 * S); g.fill(); noShadow(); g.lineWidth = 9 * S; g.strokeStyle = '#ffffff'; g.stroke();
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff'; g.font = font(800, 40); g.letterSpacing = `${3 * S}px`; const sw = g.measureText(sm).width; g.fillText(sm, 24 * S, -h * 0.25); g.letterSpacing = '0px'; g.lineWidth = 10 * S; g.lineCap = 'round'; g.lineJoin = 'round'; const mx = -sw / 2 - 14 * S, my = -h * 0.27; g.beginPath(); if (kind === 'right') { g.moveTo(mx - 15 * S, my + 1 * S); g.lineTo(mx - 4 * S, my + 12 * S); g.lineTo(mx + 15 * S, my - 13 * S); } else { g.moveTo(mx - 12 * S, my - 12 * S); g.lineTo(mx + 12 * S, my + 12 * S); g.moveTo(mx + 12 * S, my - 12 * S); g.lineTo(mx - 12 * S, my + 12 * S); } g.stroke();
      g.font = font(800, big.length > 7 ? 68 : 76); g.fillText(big, 0, h * 0.17); g.restore();
    } return R;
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
  const API = { g, W, H, S, font, toScreen, rr, shadow, noShadow, seek, camera, out, wpos, headOf };
  function renderAt(t, n) { renderView(t, n); blit(); seek(t); if (under) under(t, API); const u = wt(t); drawHooks(u); drawNumbers(t); drawSigns(t); drawComment(t); drawCount(t); if (overlay) overlay(t, API); drawCaption(t); }

  // ---- the face rule: nothing written over a face. faceCheck(t) lists every overlap
  function boxAt(ctr, rad, k = [1.05, 1.3, 1.45]) { _p.set(...ctr).project(camera); if (_p.z > 1 || _p.z < -1) return null; const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2; _r.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(rad).add(new THREE.Vector3(...ctr)).project(camera); const r = Math.abs((_r.x + 1) * W / 2 - x); if (x + r < 0 || x - r > W || y + 0.3 * r < 0 || y - r > H) return null; return [x - r * k[0], y - r * k[1], x + r * k[0], y + r * k[2]]; }
  const faceBoxes = (t) => { const o = []; for (const c of K.cast) { if (!c.root.visible || c.noFace || (cfg.noFace && cfg.noFace(c, t))) continue; const hb = boxAt(headOf(c, 0.095), 0.12); if (hb) o.push([c.name || c.who, hb]); } for (const [nm, p, r] of (cfg.faces ? cfg.faces(t) : [])) { const hb = boxAt(p, r); if (hb) o.push([nm, hb]); } return o; };
  function textRects(t) {
    const R = []; seek(t); const L = capAt(t); if (L) { g.font = font(800, 66); const tw = g.measureText(capText(L).join(' ')).width + 40 * S; R.push(['caption', [W / 2 - tw / 2, CAP_Y - 100 * S, W / 2 + tw / 2, CAP_Y + 50 * S]]); }
    drawHooks(wt(t), true).forEach((r) => R.push(['hook', r])); drawNumbers(t, true).forEach((r) => R.push(['number', r])); drawSigns(t, true).forEach((r) => R.push(['sign', r])); drawComment(t, true).forEach((r) => R.push(['comment', r]));
    if (count && t >= count[0] && t < count[1]) R.push(['countdown', [W / 2 - CR * S, H * 0.79 - CR * S, W / 2 + CR * S, H * 0.79 + CR * S]]); if (cfg.rects) cfg.rects(t, API).forEach((r) => R.push(r)); return R;
  }
  function faceCheck(t) { const hits = [], ov = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]), R = textRects(t); seek(t); for (const [nm, f] of faceBoxes(t)) for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn); return hits; }

  // ---- the thumbnail. TH: { t, cam, words: [[text, y, px, colour]], before(), after() }
  function thumb() {
    const t = +(q.get('thumbT') || TH.t), hold = rig.at; if (TH.before) TH.before(); rig.at = () => ({ ...TH.cam, dist: TH.dist || 3 }); renderView(t, 1); blit(); seek(t); if (TH.paint) TH.paint(API);
    const gr = g.createLinearGradient(0, 0, 0, H * 0.27); gr.addColorStop(0, 'rgba(6,8,14,0.92)'); gr.addColorStop(0.7, 'rgba(6,8,14,0.55)'); gr.addColorStop(1, 'rgba(6,8,14,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.27);
    g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#06080c'; g.lineWidth = 26 * S; for (const [s_, y, px, col] of TH.words) { g.font = font(800, px); g.strokeText(s_, W / 2, H * y); g.fillStyle = col; g.fillText(s_, W / 2, H * y); } g.restore(); rig.at = hold; if (TH.after) TH.after(); return out.toDataURL('image/jpeg', 0.95);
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
