// THIS IS YOU. THAT IS A PIANO — episode 6, one take.
// Every frame is seek(t), a pure function of time. The world has its own clock, w(t): the film opens on the last
// instant of its own story (a piano a metre above your head, time all but stopped), rewinds the whole thing in a
// second and a half, and then plays it forward until the piano is back over your head. That is the seam: past
// SEAM every value is taken at t - DUR, so the last frame is the first.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, pulse, ease, spring, keyed, hash, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { PuffPool, emit, splash } from '../film/lib/fx.js';
import { buildHolmesCast, buildYouCast, applyPose, poseBlend, walkParts, along, pathLen } from '../film/lib/cast.js';
import { buildNeighborhood } from '../film/lib/sets.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post, gradeAt } from '../ep2/lib/look.js';
import { buildHome, makeIcon2, HOUSE } from '../ep2/lib/home.js';
import { buildDog, makeBackHome, makeIcon3 } from '../ep3/lib/props3.js';
import { buildVacuum, buildCup } from '../ep4/lib/props4.js';
import { buildSock, buildToaster, buildArmchair, buildPlates, buildFridge, buildPiano, buildCatapult, buildCrater, buildShadows, ARM_REST, ARM_FIRED } from './lib/props6.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const yawTo = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
// the start of a word inside a chunk (the n-th match)
const WT = (k, word, n = 0) => { const c = tl.chunks.find((x) => x.key === k); const ws = c.words.filter((x) => x.w.toLowerCase().replace(/[^a-z']/g, '') === word); if (!ws[n]) throw new Error('no word ' + word + ' in ' + k); return ws[n].t; };
const DUR = Math.round(tl.duration * 30) / 30;
const SEAM = DUR - 0.15;                         // the piano, a metre over your head: from here the film is its own opening
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);

const nb = buildNeighborhood(scene);
nb.house.visible = false;
for (const o of nb.W.children) if (Math.abs(o.position.z - 7.9) < 1e-3 && Math.abs(o.position.x) < 1e-3) o.visible = false;
nb.duct.visible = false; nb.mud.visible = false; nb.grill.g.visible = false;
nb.tent.g.position.set(-3.3, 0, 5.6); nb.tent.g.rotation.y = Math.PI * 0.85;
const home = buildHome(nb.W);
nb.gnome.position.set(2.9, 0, 6.6); nb.gnome.rotation.y = Math.PI * 1.1;

// fx
const fxRoot = new THREE.Group(); scene.add(fxRoot);
const smoke = new PuffPool(fxRoot, 30, '#d9d6cf', { outlineScale: 0.5 });
const dustFx = new PuffPool(fxRoot, 90, '#cdbf9f', { outlineScale: 0.35 });
const dirt = new PuffPool(fxRoot, 70, '#6f4c2d', { outlineScale: 0.3 });
const coffee = new PuffPool(fxRoot, 16, '#7a4a22', { outlineScale: 0.3 });

// cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
const you = buildYouCast(); scene.add(you.root);
const dog = buildDog(scene);
if (you.parts.phone) you.parts.phone.visible = false;
Object.assign(you.exprs, {
  tired: { eye: [4.2, 5.6], lid: 0.5, brow: [14, -6, 14, -6], mouth: 'flat', circles: true },
  flat: { eye: [4.2, 5.6], lid: 0.35, brow: [15, -2, 15, -2], mouth: 'flat' },
  wide: { eye: [5.2, 7.0], sclera: true, brow: [22, -2, 22, -2], mouth: 'pout' },
  proud: { happyEyes: true, brow: [21, 3, 21, 3], mouth: 'cat', blush: 0.5 },
  grit: { eye: [4.2, 4.4], brow: [13, 9, 13, 9], mouth: 'grin' },
  dread: { eye: [5.0, 6.6], sclera: true, brow: [22, -7, 22, -7], mouth: 'squiggle', sweat: true },
});

// props
const glass = holmes.parts.magnifier, pipe = holmes.parts.pipe;
const vac = buildVacuum(scene);
const cup = buildCup(scene);
const sock = buildSock(scene);
const toaster = buildToaster(scene);
const chair = buildArmchair(scene);
const PL_N = 12;
const plates = buildPlates(scene, PL_N);
const fridge = buildFridge(scene);
const piano = buildPiano(scene);
const cata = buildCatapult(scene);
const craterT = buildCrater(scene, 0.36), craterF = buildCrater(scene, 0.75);
const shadows = buildShadows(scene, 18);
for (const o of [vac.g, cup, sock, toaster.g, ...toaster.toasts, chair.g, fridge.g, fridge.saus, piano.g, craterT, craterF]) o.matrixAutoUpdate = false;
// icons
const icon = {};
for (const k of ['q', 'q2', 'bang', 'bang2', 'bang3', 'heart', 'x']) icon[k] = makeIcon2(fxRoot, k.replace(/\d$/, ''), 0.3);
for (const k of ['sparkle', 'sparkle2']) icon[k] = makeIcon3(fxRoot, k.replace(/\d$/, ''), 0.3);
const bh = makeBackHome(fxRoot, 0.55);
const prac = new Practicals(scene, 6);
patchRim(scene);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const toLocal = (pos, yaw, w) => { const a = -deg(yaw), dx = w[0] - pos[0], dz = w[2] - pos[2]; return [dx * Math.cos(a) + dz * Math.sin(a), w[1] - pos[1], -dx * Math.sin(a) + dz * Math.cos(a)]; };
function attach(obj, j, off = [0, 0, 0], rot = [0, 0, 0], s = 1) {
  j.updateMatrixWorld(true);
  _e.set(...rot); _q.setFromEuler(_e);
  obj.matrix.compose(_v.set(...off), _q, _s.set(s, s, s)).premultiply(j.matrixWorld);
  obj.matrixWorldNeedsUpdate = true; obj.visible = true;
}
// world placement; rotation as [pitch, yaw, roll] applied yaw first (YXZ), so a tilt is about the object's own x
function place(obj, pos, rot = [0, 0, 0], s = 1) { _e.set(rot[0], rot[1], rot[2], 'YXZ'); _q.setFromEuler(_e); obj.matrix.compose(_v.set(...pos), _q, _s.set(s, s, s)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; }

function applyAny(c, P) { if (P._blend) { const [A, B, k] = P._blend; poseBlend(c, A, B, k); } else applyPose(c, P); }
function poseSeq(c, t, segs, bl = 0.3) {
  let i = 0;
  while (i < segs.length - 1 && t >= segs[i + 1][0]) i++;
  const P = segs[i][1](t);
  const b = segs[i][2] ?? bl;
  if (i > 0 && b > 0 && t < segs[i][0] + b) {
    const Pp = segs[i - 1][1](t);
    if (!Pp._blend && !P._blend) { poseBlend(c, Pp, P, ease.sineInOut((t - segs[i][0]) / b)); return P; }
  }
  applyAny(c, P);
  return P;
}
const trap = (u, a) => { const v = 1 / (1 - a); return u <= 0 ? 0 : u >= 1 ? 1 : u < a ? v * u * u / (2 * a) : u > 1 - a ? 1 - v * (1 - u) * (1 - u) / (2 * a) : v * (u - a / 2); };
function walk(path, t0, t1, kind = 'walk', extra = {}, { accel = 0.25, step = 1.3, endYaw = null } = {}) {
  const L = pathLen(path);
  return (t) => {
    const u = ramp(t, t0, t1);
    const d = trap(u, accel) * L;
    const [x, z, yaw0] = along(path, d);
    const yaw = endYaw == null ? yaw0 : lerp(yaw0, endYaw, ez(u, 0.8, 1));
    const amt = Math.min(1, Math.sin(Math.PI * u) * 2.2) * (t > t0 && t < t1 ? 1 : 0);
    const ex = typeof extra === 'function' ? extra(t) : extra;
    return { pos: [x, 0, z], yaw, ...walkParts((d / step) * Math.PI * 2, kind, amt), expr: 'neutral', ...ex };
  };
}
// a point moving along a path between t0 and t1 (trapezoid speed), with its heading in radians
function mover(path, t0, t1, accel = 0.2) {
  const L = pathLen(path);
  return (t) => { const u = ramp(t, t0, t1), [x, z, yd] = along(path, trap(u, accel) * L); return { x, z, yaw: deg(yd), u, moving: t > t0 && t < t1 }; };
}

// ------------------------------------------------------------------ poses
const H_ARMS = { armR: { ik: [-0.09, 1.28, 0.2], pole: [-0.8, 0.9, -0.5] }, wristR: [-10, -20, -10], armL: { ik: [0.25, 0.9, 0.07], pole: [0.5, 1.4, -0.8] }, wristL: [0, -70, 0] };
const Y_DOWN = { armR: { sh: [4, 0, -9], el: -14 }, armL: { sh: [4, 0, 9], el: -14 } };
const STAND = (pos, yaw, x = {}) => ({ pos, yaw, ...H_ARMS, expr: 'neutral', ...x });
const YSTAND = (pos, yaw, x = {}) => ({ pos, yaw, ...Y_DOWN, expr: 'neutral', ...x });
const CHAIR_SIT = (pos, yaw, seat = 0.45, x = {}) => ({ pos, yaw, seat, hipL: [-84, 0, 6], hipR: [-84, 0, -6], kneeL: 80, kneeR: 80, ankleL: 0, ankleR: 0, chest: [-4, 0, 0], armL: { sh: [-35, 0, 18], el: -45 }, armR: { sh: [-35, 0, -18], el: -45 }, ...x });
const KNEEL = (pos, yaw, x = {}) => ({ pos, yaw, seat: 0.33, hipL: [-12, 0, 5], hipR: [-12, 0, -5], kneeL: 100, kneeR: 100, ankleL: 45, ankleR: 45, ...x });
const MAG_DOWN = { armL: { ik: [0.06, 0.62, 0.42], pole: [0.9, 0.2, -0.3] }, aimL: { finger: [0, -1, 0.4], palm: [0, 0, 1] } };
const reachTo = (s, pos, yaw, w, x = {}) => { const l = toLocal(pos, yaw, w); return { ['arm' + s]: { ik: l, pole: [s === 'L' ? 0.9 : -0.9, -0.2, -0.3] }, ['aim' + s]: { finger: [0, 0.3, 1], palm: [0, 0, 1] }, ...x }; };

function placeS(obj, pos, rot, sv) { _e.set(rot[0], rot[1], rot[2], 'YXZ'); _q.setFromEuler(_e); obj.matrix.compose(_v.set(...pos), _q, _s.set(...sv)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; }
const hold = (c, s, off = [0, -0.075, 0.03]) => wpos(c.parts['arm' + s].hand, off);

// ------------------------------------------------------------------ places (the lawn; the camera looks at the house, +z)
const Y_COF = [0.9, 4.2];                                   // YOU, with a coffee
const H0 = [-0.2, 4.6];                                     // Holmes, beside you
const H_SOCK = [0.3, 4.0];                                  // he steps in to examine the sock
const H1 = [-0.3, 4.5];                                     // where he is standing when the armchair arrives behind him
const CHAIR_AT = [-0.3, 5.08], H_SIT = [-0.3, 5.0];
const TOASTER_AT = [-0.15, 3.3];
const CATCH = [[1.7, 4.3], [1.0, 3.7], [2.0, 3.4], [1.6, 3.9]];
const SMASH = [[0.5, 3.7], [2.45, 4.5], [2.35, 2.4], [-0.95, 3.7], [2.6, 3.1], [0.5, 5.3], [1.9, 5.3], [2.4, 3.85]];
const CAUGHT = [2, 5, 8, 10];
const FRIDGE_AT = [1.6, 4.0];
const Y_END = [0.85, 2.9];                                  // where the piano finds you
const D0 = [-1.2, 4.0], D_REST = [-1.5, 3.9];
const CAT = [0.3, 5.21, 8.3];                               // the catapult's deck, on the ridge over the yard gable
const V_ROOF = [-0.27, 5.26, 8.02];
const CUP_LAND = [1.45, 4.9];

// ------------------------------------------------------------------ the world's clock
const SLOW = 0.015;
const RW0 = T('back') + 0.35, RW1 = TE('back') + 0.45;      // the rewind
const freezeW = (t) => SEAM + (t - (SEAM - DUR)) * SLOW;
const worldTime = (t) => (t >= RW1 ? t : t < RW0 ? freezeW(t) : lerp(freezeW(RW0), RW1, ez(t, RW0, RW1, ease.sineInOut)));

// ------------------------------------------------------------------ beat times (world time)
const SOCK_L = TE('sock') - 0.12;                           // the sock lands in your coffee
const TAKE0 = T('wool') - 0.6, TAKE = T('wool') - 0.12;     // Holmes steps in and takes it
const GIVE0 = TE('wool') - 0.05, GIVE = GIVE0 + 0.32;       // and leaves it on your head
const BACK1 = GIVE + 0.55;                                  // he is back at his spot
const TOAST_L = TE('toaster') + 0.1, POP = TOAST_L + 0.32, BITE = POP + 0.5;
const CHAIR_L = TE('chair') + 0.08, SIT0 = CHAIR_L + 0.14, SIT1 = SIT0 + 0.4;
const PL0 = T('plates') + 0.3, PLT = (i) => PL0 + i * 0.24;
const FRIDGE_L = TE('fridge') + 0.25, LEAP0 = FRIDGE_L - 0.36, LEAP1 = FRIDGE_L - 0.04;
const DOOR0 = FRIDGE_L + 0.35, DOGF0 = FRIDGE_L + 0.25, DOGF1 = DOGF0 + 0.95, GRAB = DOGF1 + 0.15, DOGB1 = GRAB + 1.4, SHUT0 = GRAB + 0.7;
const UP0 = T('theory') + 0.45;                             // you get up
const SOCKUP0 = WT('yours', "that's") - 0.35, SOCKUP1 = SOCKUP0 + 0.3;
const LOOKUP = T('up') + 0.2;
const LOAD = T('last') - 0.3;
const LAUNCH = TE('last') + 0.25, REL = LAUNCH + 0.12;
const SHADE0 = TE('odd') - 0.2;                             // a shadow, round your feet

const fallY = (w, tl_, v = 9, g = 16) => { const d = tl_ - w; return d <= 0 ? 0 : v * d + 0.5 * g * d * d; };
const squash = (w, tl_, amt = 0.25, f = 26, k = 9) => (w < tl_ ? 0 : amt * Math.exp(-(w - tl_) * k) * Math.cos((w - tl_) * f));
const hop = (w, tl_, h = 0.12, dur = 0.3) => { const u = (w - tl_) / dur; return u <= 0 || u >= 1 ? 0 : h * 4 * u * (1 - u); };

// the plates: when each lands, and whether it lands in your hands or on the lawn
const PLATE = []; { let si = 0; for (let i = 0; i < PL_N; i++) { const k = CAUGHT.indexOf(i); PLATE.push(k >= 0 ? { tl: PLT(i), k } : { tl: PLT(i), at: SMASH[si++] }); } }

// bubbles
const BUBBLES = [
  { t0: T('theory') + 0.95, t1: TE('theory') + 0.3, kind: 'moving', who: 'h', frac: 0.46, near: 0.55, x: 0.42, y: 0.52 },
];
const bubbleAt = (t) => BUBBLES.find((b) => t >= b.t0 && t <= b.t1);
const hHead = () => headOf(holmes, 0.05), yHead = () => headOf(you, 0.05);
const _bv = new THREE.Vector3();
const bubC = (B, t) => { const hd = B.who === 'h' ? hHead() : yHead(); _bv.set(...hd).project(camera);
  const sx = B.x ?? (_bv.x > 0.05 ? -0.32 : 0.32); _bv.x = sx; _bv.y = (B.y ?? 0.5) + 0.015 * Math.sin(t * 2.4); const c = _bv.unproject(camera).toArray(); return B.near ? mix3(camera.position.toArray(), c, B.near) : c; };
const bubSize = (B, c) => { const d = new THREE.Vector3(...c).sub(camera.position).dot(camera.getWorldDirection(new THREE.Vector3())); return (B.frac * 2 * d * Math.tan(deg(camera.fov) / 2) * W / H) / 0.55; };

// ------------------------------------------------------------------ the catapult and the piano
const PIVOT = [CAT[0], CAT[1] + 0.68, CAT[2] - 0.15];
const armAt = (w) => { if (w < LAUNCH) return ARM_REST; const u = ramp(w, LAUNCH, LAUNCH + 0.16); return lerp(ARM_REST, ARM_FIRED, u * u) + (u >= 1 ? 0.22 * Math.exp(-(w - LAUNCH - 0.16) * 7) * Math.sin((w - LAUNCH - 0.16) * 30) : 0); };
const cupAt = (a) => [PIVOT[0], PIVOT[1] + 0.12 * Math.cos(a) - 1.18 * Math.sin(a), PIVOT[2] + 0.12 * Math.sin(a) + 1.18 * Math.cos(a)];
const onCup = (a) => { const th = a - ARM_REST, c = cupAt(a); return { pos: [c[0], c[1] + 0.92 * Math.cos(th), c[2] + 0.92 * Math.sin(th)], rot: [-th, Math.PI, 0] }; };
const P_REL = onCup(armAt(REL));
const PIANO_Y = 3.35, PIANO_V = 9, PIANO_G = 10, PIANO_IN = 1.4;
function pianoAt(w) {
  if (w >= SEAM - PIANO_IN) {                                // the last second: straight down, onto you
    const d = SEAM - w, y = d > 0 ? PIANO_Y + PIANO_V * d + 0.5 * PIANO_G * d * d : PIANO_Y + PIANO_V * d;
    return { pos: [Y_END[0] - 0.05, y, Y_END[1] + 0.12], rot: [0.62 + 0.22 * d, Math.PI + 0.22, 0.1 - 0.1 * d], vis: true };
  }
  if (w < LOAD) return { pos: [0, -50, 0], rot: [0, 0, 0], vis: false };
  if (w < REL) { const P = onCup(armAt(w)); const s = Math.min(spring(w, LOAD, { freq: 2.6, damp: 0.5 }), 1.15); return { ...P, vis: true, s }; }
  const dt = w - REL;
  return { pos: [P_REL.pos[0] + 0.15 * dt, P_REL.pos[1] + 15 * dt - 2.5 * dt * dt, P_REL.pos[2] - 2.6 * dt], rot: [P_REL.rot[0] + 2.4 * dt, Math.PI, 0.5 * dt], vis: dt < 2.6 };
}
const pianoP = (w) => pianoAt(w).pos;

// ------------------------------------------------------------------ the dog
const TOAST_HOP = [[-0.75, 3.55], [0.4, 3.0]];
const DOG_A = mover([D0, TOAST_HOP[0]], POP - 0.15, POP + 0.2, 0.3);
const DOG_B = mover([TOAST_HOP[1], [-0.3, 2.65], [-1.1, 3.2], D_REST], POP + 0.8, POP + 2.1, 0.2);
const DOG_F = mover([D_REST, [-0.3, 3.95], [0.6, 3.6], [1.3, 3.25], [1.62, 3.22]], DOGF0, DOGF1, 0.2);
const DOG_R = mover([[1.62, 3.22], [1.1, 3.4], [0.5, 3.65], [-0.3, 3.95], D_REST], GRAB + 0.1, DOGB1, 0.2);
function dogAt(w) {
  const D = { x: D0[0], z: D0[1], y: 0, yaw: 150, tilt: 0, wag: 0.5, pant: 0.6, look: 0, sleep: 0, bark: 0, lie: 0, pitch: 0 };
  const go = (m, extra = {}) => { const r = m(w); Object.assign(D, { x: r.x, z: r.z, yaw: r.yaw * 180 / Math.PI, y: r.moving ? Math.abs(Math.sin(w * 22)) * 0.03 : 0, wag: 1, pant: 1 }, extra); return r; };
  if (w < POP - 0.15) {
    // sitting by Holmes; it watches the sock come down, and the toaster
    const up = pulse(w, SOCK_L - 0.7, SOCK_L - 0.4, SOCK_L, SOCK_L + 0.3) + pulse(w, TOAST_L - 0.5, TOAST_L - 0.3, TOAST_L - 0.05, TOAST_L + 0.05);
    Object.assign(D, { pitch: -22 * up, tilt: w > SOCK_L && w < T('toaster') ? 14 : 0, look: w > SOCK_L + 0.2 ? -30 : 0, y: hop(w, TOAST_L, 0.16, 0.3) });
  } else if (w < POP + 0.2) go(DOG_A);
  else if (w < POP + 0.8) {
    // the leap: over the toaster, and the toast out of the air
    const u = ramp(w, POP + 0.2, POP + 0.8);
    Object.assign(D, { x: lerp(TOAST_HOP[0][0], TOAST_HOP[1][0], u), z: lerp(TOAST_HOP[0][1], TOAST_HOP[1][1], u), y: 0.82 * 4 * u * (1 - u), yaw: yawTo(...TOAST_HOP), pitch: -18 + 30 * u, bark: w < BITE ? 0.7 : 0, wag: 1 });
  } else if (w < DOGF0) {
    const r = go(DOG_B);
    if (!r.moving) { const chew = Math.max(0, Math.sin(w * 13)) * (w < BITE + 3.2 ? 1 : 0); Object.assign(D, { yaw: 120, lie: ez(w, POP + 2.1, POP + 2.5), pitch: 6 + 8 * chew, wag: 0.8, pant: 0.2, y: 0 }); }
    if (w > FRIDGE_L - 0.5) Object.assign(D, { pitch: -24 * pulse(w, FRIDGE_L - 0.5, FRIDGE_L - 0.3, FRIDGE_L, FRIDGE_L + 0.1), lie: 1 - ez(w, FRIDGE_L, FRIDGE_L + 0.2), y: hop(w, FRIDGE_L, 0.22, 0.32) });
  } else if (w < GRAB + 0.1) {
    const r = go(DOG_F);
    if (!r.moving) Object.assign(D, { yaw: 20, pitch: -10 + 14 * Math.sin((w - DOGF1) * 20), y: 0, wag: 1 });
  } else {
    const r = go(DOG_R);
    if (!r.moving) {
      // home with the sausages; at the very end it looks up, and thinks better of sitting there
      const up = ez(w, T('odd') + 0.2, T('odd') + 0.6);
      Object.assign(D, { yaw: 120, lie: ez(w, DOGB1, DOGB1 + 0.4) * (1 - up), pitch: lerp(8 + 6 * Math.max(0, Math.sin(w * 12)), -30, up), wag: 0.8 * (1 - up), pant: 0.3, y: 0, tilt: 12 * up });
    }
  }
  return D;
}
const dogMouth = () => wpos(dog.head, [0, 0.01, 0.13]);

// ------------------------------------------------------------------ HOLMES
const H_UP = (k) => ({ head: [-26 * k, 0, 0], neck: [-10 * k, 0, 0] });
const holmesSegs = [
  // a quiet morning: the pipe, the sky
  [-9, (w) => STAND([H0[0], 0, H0[1]], 172, { chest: [-3, 0, 0], head: [-4 + 2 * Math.sin(w * 0.9), w > SOCK_L + 0.15 ? -38 * ez(w, SOCK_L + 0.15, SOCK_L + 0.45) : 6 * Math.sin(w * 0.6), 0], expr: w > SOCK_L + 0.2 ? 'surprised' : 'neutral' })],
  // a sock. He steps in, takes it out of your coffee by the cuff, and puts the glass on it
  [TAKE0, walk([H0, H_SOCK], TAKE0, TAKE0 + 0.4, 'walk', { ...H_ARMS, expr: 'deducing' }, { endYaw: 150, step: 0.9 }), 0.2],
  [TAKE0 + 0.4, (w) => {
    const reach = pulse(w, TAKE0 + 0.4, TAKE - 0.02, TAKE, TAKE + 0.25);
    const give = pulse(w, GIVE0, GIVE, GIVE + 0.05, GIVE + 0.3);
    const pos = [H_SOCK[0], 0, H_SOCK[1]], yaw = 150;
    const cupL = toLocal(pos, yaw, CUP_W), shL = toLocal(pos, yaw, SHOULDER_W);
    const upR = [-0.2, 1.52, 0.34];
    const tgt = give > 0.01 ? mix3(upR, shL, give) : mix3(upR, add3(cupL, [0, 0.12, 0]), reach);
    const insp = ez(w, TAKE + 0.25, TAKE + 0.6) * (1 - ez(w, GIVE0 - 0.1, GIVE0 + 0.1));
    return { pos, yaw, armR: { ik: tgt, pole: [-0.9, 0.3, -0.4] }, wristR: [0, 0, 0],
      armL: { ik: mix3([0.25, 0.9, 0.07], [-0.02, 1.44, 0.4], insp), pole: [0.9, 0.6, -0.5] }, wristL: [0, lerp(-70, -20, insp), 0],
      chest: [6 * reach + 4 * insp, -8 * insp, 0], head: [4 + 6 * insp, -14 * insp - 20 * give, 0], expr: insp > 0.5 ? 'deducing' : give > 0.3 ? 'bored' : 'neutral' };
  }, 0.2],
  // no sign of the owner: he leaves it on your head, and goes back to his spot
  [GIVE + 0.3, walk([H_SOCK, H1], GIVE + 0.3, BACK1, 'walk', { ...H_ARMS, expr: 'neutral' }, { endYaw: 178, step: 0.9 }), 0.2],
  // a toaster: one eyebrow
  [BACK1, (w) => STAND([H1[0], hop(w, TOAST_L, 0.05, 0.25), H1[1]], 178, { chest: [2, 0, 0], head: [w > TOAST_L ? 16 : -18 * pulse(w, TOAST_L - 0.5, TOAST_L - 0.3, TOAST_L - 0.02, TOAST_L + 0.05), w > TOAST_L ? -8 : 0, 0],
    expr: w > TOAST_L + 0.1 ? 'deducing' : 'neutral' }), 0.2],
  // an armchair arrives behind him. He sits down in it without looking
  [SIT0, (w) => {
    const k = ez(w, SIT0, SIT1, ease.cubicInOut);
    const S = CHAIR_SIT([H_SIT[0], 0, H_SIT[1]], 180, chair.seat, {});
    return { pos: [H1[0], 0, lerp(H1[1], H_SIT[1], k)], yaw: 180, seat: lerp(0.99 - 0.135, chair.seat, k), hipL: S.hipL.map((x) => x * k), hipR: S.hipR.map((x) => x * k), kneeL: 80 * k, kneeR: 80 * k, ...H_ARMS, chest: [10 * Math.sin(Math.PI * k), 0, 0], expr: 'neutral' };
  }, 0.1],
  // convenient. He stays in it for the rest of the film
  [SIT1, (w) => {
    const pos = [H_SIT[0], 0, H_SIT[1]];
    const feet = pulse(w, PLT(3) - 0.25, PLT(3) - 0.05, PLT(3) + 0.35, PLT(3) + 0.6);                // a plate, by his shoes
    const point = pulse(w, T('theory', 0.3), T('theory', 0.42), TE('theory') + 0.1, TE('theory') + 0.5);    // someone up there
    const up = Math.max(point * 0.6, pulse(w, FRIDGE_L - 0.5, FRIDGE_L - 0.3, FRIDGE_L - 0.05, FRIDGE_L + 0.1) * 0.5, ez(w, LOOKUP + 0.3, LOOKUP + 0.7) * (1 - ez(w, T('odd', 0.42), T('odd', 0.55))) , ez(w, TE('odd') + 0.15, TE('odd') + 0.5) * 0.9);
    const toYou = pulse(w, T('odd', 0.5), T('odd', 0.62), TE('odd') + 0.1, TE('odd') + 0.4) + pulse(w, T('yours'), T('yours') + 0.3, TE('yours'), TE('yours') + 0.3) * 0.8;
    const chin = pulse(w, T('odd') - 0.1, T('odd') + 0.25, TE('odd') + 0.2, TE('odd') + 0.5);
    const P = CHAIR_SIT(pos, 180, chair.seat, { hipL: [-84 - 30 * feet, 0, 6], hipR: [-84 - 30 * feet, 0, -6], kneeL: 80 - 50 * feet, kneeR: 80 - 50 * feet,
      chest: [2, 0, 0], neck: [-10 * up, 0, 0], head: [7 - 34 * up, 30 * toYou, 0],
      armR: { ik: mix3([-0.1, 1.02, 0.22], [-0.24, 1.95, 0.25], point), pole: [-0.9, 0.2, -0.4] }, wristR: [-10, -20, -10],
      armL: { ik: mix3([0.38, 1.04, 0.2], [0.05, 1.56, 0.16], chin), pole: [0.9, 0.2, -0.5] }, wristL: [0, -70, 0],
      expr: w < T('conv') ? 'neutral' : w < T('plates') ? 'smug' : w < T('theory') ? 'bored' : w < T('yours') ? 'deducing' : w < T('odd') ? 'neutral' : w < T('odd', 0.5) ? 'thinking' : w < TE('odd') + 0.3 ? 'surprised' : 'neutral' });
    P.armR.ik[1] -= 0.99 - 0.135 - chair.seat; P.armL.ik[1] -= 0.99 - 0.135 - chair.seat;     // ik heights are from the ground; he is sitting
    return P;
  }, 0.2],
];

// ------------------------------------------------------------------ YOU
const CUP_ARMS = { armR: { ik: [-0.13, 1.1, 0.27], pole: [-0.9, 0.2, -0.3] }, armL: { ik: [0.02, 1.04, 0.27], pole: [0.9, 0.2, -0.3] } };
const CATCH_ARMS = (dy = 0) => ({ armL: { ik: [0.13, 1.02 + dy, 0.34], pole: [0.9, 0.2, -0.3] }, armR: { ik: [-0.13, 1.02 + dy, 0.34], pole: [-0.9, 0.2, -0.3] } });
const Y_KEYS = [[PL0 - 0.3, Y_COF], [PL0 + 0.02, Y_COF], [PL0 + 0.28, [1.2, 4.4]], [PLT(2) - 0.08, CATCH[0]], [PLT(2) + 0.12, CATCH[0]], [PLT(5) - 0.08, CATCH[1]], [PLT(5) + 0.12, CATCH[1]],
  [PLT(8) - 0.08, CATCH[2]], [PLT(8) + 0.12, CATCH[2]], [PLT(10) - 0.08, CATCH[3]]];
const Y_DIST = Y_KEYS.map((k, i) => (i ? Math.hypot(k[1][0] - Y_KEYS[i - 1][1][0], k[1][1] - Y_KEYS[i - 1][1][1]) : 0));
function yRun(w) {
  let i = 0, d = 0;
  while (i < Y_KEYS.length - 2 && w >= Y_KEYS[i + 1][0]) { i++; d += Y_DIST[i]; }
  const a = Y_KEYS[i], b = Y_KEYS[i + 1], u = ez(w, a[0], b[0], ease.sineInOut), L = Y_DIST[i + 1];
  return { x: lerp(a[1][0], b[1][0], u), z: lerp(a[1][1], b[1][1], u), d: d + L * u, amt: L > 0.05 ? Math.sin(Math.PI * ramp(w, a[0], b[0])) : 0, dx: Math.sign(b[1][0] - a[1][0]) };
}
const catchDip = (w) => CAUGHT.reduce((m, i) => Math.max(m, pulse(w, PLT(i) - 0.02, PLT(i) + 0.04, PLT(i) + 0.08, PLT(i) + 0.3)), 0);
const youSegs = [
  // coffee
  [-9, (w) => {
    const sip = pulse(w, T('intro', 0.62), T('intro', 0.8), TE('intro') + 0.05, TE('intro') + 0.3);
    const down = ez(w, SOCK_L + 0.1, SOCK_L + 0.4) * (1 - ez(w, TAKE + 0.1, TAKE + 0.4));
    const toH = ez(w, TAKE + 0.2, TAKE + 0.5) * (1 - ez(w, GIVE + 0.3, GIVE + 0.6));
    return YSTAND([Y_COF[0], 0, Y_COF[1]], 180, { ...CUP_ARMS, armR: { ik: mix3([-0.13, 1.1, 0.27], [-0.05, 1.47, 0.2], sip), pole: [-0.9, 0.2, -0.3] },
      chest: [2 * down, 0, 0], head: [-6 * sip + 24 * down - 14 * pulse(w, SOCK_L - 0.5, SOCK_L - 0.3, SOCK_L - 0.1, SOCK_L), 34 * toH, 0],
      expr: w < SOCK_L - 0.5 ? 'neutral' : w < SOCK_L ? 'confused' : w < TAKE ? 'flat' : w < GIVE ? 'tired' : 'flat' });
  }],
  // a toaster: the coffee goes one way, you go the other
  [TOAST_L - 0.02, (w) => {
    const j = hop(w, TOAST_L, 0.22, 0.36), k = ez(w, TOAST_L, TOAST_L + 0.12), calm = ez(w, TOAST_L + 0.9, TOAST_L + 1.3);
    const toH = ez(w, CHAIR_L + 0.1, CHAIR_L + 0.4) * (1 - ez(w, T('plates') - 0.1, T('plates') + 0.15));
    const upP = ez(w, T('plates'), T('plates') + 0.25);
    return YSTAND([Y_COF[0] + 0.12 * k, j, Y_COF[1] + 0.1 * k], 180, {
      armR: { ik: mix3([-0.34, 1.5, 0.12], [-0.2, 0.95, 0.15], calm), pole: [-0.9, 0.2, -0.3] }, armL: { ik: mix3([0.34, 1.5, 0.12], [0.2, 0.95, 0.15], calm), pole: [0.9, 0.2, -0.3] },
      chest: [-8 * (1 - calm), 0, 0], head: [10 * (1 - toH) * (1 - upP) - 28 * upP, 52 * toH, 0], expr: w < TOAST_L + 1.0 ? 'wide' : toH > 0.5 ? 'confused' : upP > 0.3 ? 'wide' : 'flat' });
  }, 0.08],
  // plates. You run; you catch four
  [PL0 - 0.3, (w) => {
    const r = yRun(w), dip = catchDip(w);
    const n = CAUGHT.filter((i) => w >= PLT(i)).length;
    const done = ez(w, PLT(10) + 0.3, PLT(10) + 0.6);
    const up = Math.max(pulse(w, FRIDGE_L - 0.75, FRIDGE_L - 0.55, LEAP0, LEAP0 + 0.1), (1 - done) * 0.8 * (1 - dip));
    return { pos: [r.x, hop(w, PL0, 0.2, 0.3), r.z], yaw: 180 - 38 * r.dx * r.amt, ...walkParts((r.d / 0.95) * Math.PI * 2, 'run', r.amt), ...CATCH_ARMS(-0.09 * dip),
      chest: [8 * r.amt - 4 * done, 0, 0], neck: [-8 * up, 0, 0], head: [-26 * up + 8 * dip, 0, 0], expr: w > FRIDGE_L - 0.75 ? 'wide' : done > 0.5 ? 'proud' : n ? 'grit' : 'wide' };
  }, 0.15],
  // the fridge: out from under it
  [LEAP0, (w) => {
    const u = ramp(w, LEAP0, LEAP1), s = Math.sin(Math.PI * u), k = ease.sineInOut(u);
    return { pos: [lerp(CATCH[3][0], Y_END[0], k), 0.34 * s, lerp(CATCH[3][1], Y_END[1], k)], yaw: lerp(180, 150, s), ...CATCH_ARMS(0.06 * s),
      hipL: [-55 * s, 0, 5], hipR: [-30 * s, 0, -5], kneeL: 80 * s, kneeR: 50 * s, chest: [22 * s, 0, 0], head: [-8, 0, 0], expr: 'wide' };
  }, 0.06],
  // down on your knees, the plates held clear; then up again
  [LEAP1, (w) => KNEEL([Y_END[0], 0, Y_END[1]], 180, { chest: [16, 0, 0], neck: [4, 0, 0], head: [-12 + 10 * hop(w, FRIDGE_L, 1, 0.3), w > DOGF0 + 0.3 ? -40 * ez(w, DOGF0 + 0.3, DOGF0 + 0.6) : 0, 0],
    armL: { ik: [0.13, 0.66, 0.34], pole: [0.9, 0.2, -0.3] }, armR: { ik: [-0.13, 0.66, 0.34], pole: [-0.9, 0.2, -0.3] }, expr: w < FRIDGE_L + 0.5 ? 'wide' : 'tired' }), 0.1],
  [UP0, (w) => {
    const toH = pulse(w, UP0 + 0.4, UP0 + 0.8, TE('theory') + 0.1, TE('theory') + 0.4);
    const k = ez(w, SOCKUP0, SOCKUP1);                                            // the left hand goes for the sock
    const show = ez(w, SOCKUP1, SOCKUP1 + 0.3);
    const up = ez(w, LOOKUP, LOOKUP + 0.3) * (1 - 0.0);
    const toH2 = pulse(w, T('odd', 0.52), T('odd', 0.7), TE('odd') + 0.15, TE('odd') + 0.45);    // you don't own a piano
    const cam = ez(w, SEAM - 0.5, SEAM - 0.15);                                    // and, at the very end, at us
    const up2 = up * (1 - toH2) * (1 - cam);
    const sway = Math.sin(w * 1.3) * 0.5;
    return YSTAND([Y_END[0], 0, Y_END[1]], 180, {
      armR: { ik: mix3([-0.13, 1.02, 0.34], [-0.02, 1.0, 0.3], k), pole: [-0.9, 0.2, -0.3] },
      armL: { ik: show > 0 ? mix3(SH_L, [0.38, 1.5, 0.26], show) : mix3([0.13, 1.02, 0.34], SH_L, k), pole: [0.9, 0.2, -0.3] },
      chest: [-3 * up2, 0, sway * 0.4], neck: [-12 * up2, 0, 0], head: [-30 * up2 + 2 + 12 * cam, -20 * cam + 46 * toH + 50 * toH2 - 20 * pulse(w, WT('yours', 'toaster') - 0.1, WT('yours', 'toaster') + 0.1, WT('yours', 'fridge') - 0.1, WT('yours', 'fridge') + 0.05) + 24 * pulse(w, WT('yours', 'fridge') - 0.05, WT('yours', 'fridge') + 0.15, TE('yours') + 0.1, TE('yours') + 0.3), 0],
      expr: w < T('yours') ? (toH > 0.4 ? 'tired' : 'flat') : w < LOOKUP ? 'tired' : w < T('odd') ? 'wide' : w < T('odd', 0.5) ? 'confused' : w < TE('odd') + 0.3 ? 'confused' : w < T('loop') ? 'nervous' : cam > 0.5 ? 'tired' : 'dread' });
  }, 0.6],
];

// things the poses reach for, measured once: your left shoulder (root-local), the cup when Holmes takes the sock
applyPose(you, YSTAND([0, 0, 0], 0));
const HEAD_L = wpos(you.parts.headJ, [0, 0.24, 0.02]);
const SH_L = [0.03, HEAD_L[1] + 0.02, 0.06];                     // where your left hand finds the sock: on top of your head
const SHOULDER_W = [Y_COF[0] - HEAD_L[0], HEAD_L[1] + 0.06, Y_COF[1] - HEAD_L[2]];
const cupPos = () => add3(hold(you, 'R'), [0, 0.0, 0]);
poseSeq(you, TAKE, youSegs);
const CUP_W = add3(cupPos(), [0, 0.06, 0]);
poseSeq(you, TOAST_L - 0.03, youSegs);
const CUP_REL = cupPos();
// the plates you catch: where your hands are when each arrives
const stackC = () => add3(mix3(hold(you, 'L'), hold(you, 'R'), 0.5), [0, 0.04, 0]);
const CATCH_P = CAUGHT.map((i) => { poseSeq(you, PLT(i), youSegs); return stackC(); });
const youXZ = (w) => { poseSeq(you, w, youSegs); return [you.root.position.x, you.root.position.z]; };

// ------------------------------------------------------------------ camera (film time)
const S_ = ease.sineInOut, CIO = ease.cubicInOut;
const OPEN_EYE = [1.65, 0.5, 0.6], OPEN_LOOK = [0.8, 2.08, 2.95];
const VAC_LOOK = [V_ROOF[0], V_ROOF[1] + 0.1, V_ROOF[2]];
const camKeys = [
  // the open: you, and a piano. Time has all but stopped; we drift round you
  { t: SEAM - DUR, eye: OPEN_EYE, look: OPEN_LOOK, fov: 60, stop: true },
  { t: RW0, eye: [0.2, 0.55, 0.45], look: [0.82, 2.05, 2.95], fov: 60 },
  // the rewind: pulled back, the whole yard un-happening
  { t: RW0 + 0.55, eye: [0.45, 1.5, -1.6], look: [0.4, 2.1, 4.5], fov: 62, ease: CIO },
  { t: RW1 - 0.1, eye: [0.45, 1.45, -1.2], look: [0.4, 1.9, 4.5], fov: 60, ease: S_ },
  // one minute earlier: Holmes, you, a coffee
  { t: T('intro') + 0.5, eye: [0.5, 1.25, 1.0], look: [0.36, 1.3, 4.4], fov: 52, ease: CIO },
  { t: TE('intro'), eye: [0.55, 1.25, 1.25], look: [0.42, 1.32, 4.4], fov: 49, ease: S_ },
  // a sock: you, the sky over you
  { t: T('sock') + 0.45, eye: [1.2, 1.05, 2.35], look: [0.92, 1.52, 4.2], fov: 46, ease: CIO },
  { t: SOCK_L + 0.5, eye: [1.15, 1.1, 2.5], look: [0.9, 1.36, 4.2], fov: 42, ease: S_ },
  // Holmes examines it
  { t: T('wool') + 0.3, eye: [0.78, 1.36, 2.1], look: [0.63, 1.42, 4.1], fov: 46, ease: CIO },
  { t: TE('wool'), eye: [0.78, 1.4, 2.2], look: [0.65, 1.46, 4.1], fov: 45, ease: S_ },
  // a toaster: low and wide, the lawn in front of them
  { t: T('toaster') + 0.35, eye: [0.75, 0.32, 0.85], look: [0.3, 1.25, 3.7], fov: 62, ease: CIO },
  { t: T('chair') - 0.3, eye: [0.6, 0.36, 1.0], look: [0.1, 1.05, 3.6], fov: 58, ease: S_ },
  // an armchair: on Holmes
  { t: T('chair') + 0.5, eye: [-1.0, 1.1, 1.9], look: [-0.3, 1.35, 4.8], fov: 54, ease: CIO },
  { t: T('conv') + 0.2, eye: [-0.95, 1.2, 2.1], look: [-0.3, 1.05, 4.9], fov: 50, ease: S_ },
  { t: TE('conv') + 0.1, eye: [-0.8, 1.25, 2.6], look: [-0.3, 1.02, 4.95], fov: 44, ease: S_ },
  // plates: we go with you
  { t: T('plates') + 0.35, eye: [1.2, 0.5, 1.0], look: [1.15, 1.7, 4.0], fov: 60, ease: CIO },
  { t: PLT(5), eye: [1.3, 0.5, 1.1], look: (t) => [lerp(1.3, youXZ(worldTime(t))[0], 0.5), 1.65, 3.9], fov: 60 },
  { t: PLT(10) + 0.5, eye: [1.45, 0.6, 1.2], look: [1.58, 1.4, 3.9], fov: 54 },
  // the fridge
  { t: T('fridge') + 0.25, eye: [0.25, 0.3, 0.7], look: [1.3, 1.6, 3.9], fov: 64, ease: CIO },
  { t: FRIDGE_L + 0.5, eye: [0.3, 0.34, 0.6], look: [1.3, 1.2, 3.9], fov: 62, ease: S_ },
  { t: GRAB + 0.15, eye: [0.5, 0.45, 0.9], look: [1.45, 0.95, 3.7], fov: 54, ease: S_ },
  // Holmes has a theory
  { t: T('theory') + 0.75, eye: [-0.85, 1.3, 2.5], look: [-0.2, 1.36, 5.0], fov: 54, ease: CIO },
  { t: TE('theory') + 0.2, eye: [-0.8, 1.3, 2.65], look: [-0.2, 1.36, 5.0], fov: 52, ease: S_ },
  // you have a better one
  { t: T('yours') + 0.4, eye: [0.45, 1.3, 1.0], look: [0.85, 1.4, 2.9], fov: 46, ease: CIO },
  { t: WT('yours', 'toaster') - 0.18, eye: [0.42, 1.32, 1.1], look: [0.82, 1.4, 2.9], fov: 44, ease: S_ },
  // your toaster. Your fridge (two whips)
  { t: WT('yours', 'toaster') + 0.08, eye: [0.65, 0.75, 1.6], look: [-0.13, 0.14, 3.28], fov: 40, ease: CIO },
  { t: WT('yours', 'fridge') - 0.22, eye: [0.62, 0.75, 1.7], look: [-0.13, 0.14, 3.28], fov: 39, ease: S_ },
  { t: WT('yours', 'fridge') + 0.05, eye: [1.45, 0.98, 2.45], look: [1.54, 0.86, 3.6], fov: 38, ease: CIO },
  { t: TE('yours') + 0.15, eye: [1.46, 0.97, 2.55], look: [1.54, 0.86, 3.6], fov: 36, ease: S_ },
  // so you looked up
  { t: T('up') + 0.3, eye: [0.5, 1.3, 1.1], look: () => add3(yHead(), [0, -0.12, 0]), fov: 44, ease: CIO },
  { t: TE('up') + 0.1, eye: [0.5, 1.25, 1.2], look: () => add3(yHead(), [0, -0.08, 0]), fov: 42, ease: S_ },
  // up, over the lawn, to the roof: Moriarty
  { t: T('mor') - 0.02, eye: [-1.15, 5.6, 6.2], look: VAC_LOOK, fov: 32, ease: CIO, via: [-0.6, 4.2, 2.6] },
  { t: WT('mor', 'your') - 0.1, eye: [-1.1, 5.58, 6.35], look: VAC_LOOK, fov: 30, ease: S_ },
  // on your roof
  { t: WT('mor', 'on') + 0.3, eye: [-1.5, 2.6, 1.2], look: [0.0, 4.6, 8.2], fov: 52, ease: CIO },
  // with a catapult
  { t: WT('mor', 'with') + 0.45, eye: [-1.9, 5.75, 5.6], look: [0.3, 5.75, 8.5], fov: 46, ease: CIO },
  { t: T('last') - 0.25, eye: [-1.85, 5.75, 5.7], look: [0.3, 5.75, 8.5], fov: 45, ease: S_ },
  // one last thing
  { t: T('last') + 0.55, eye: [-2.4, 5.6, 4.7], look: [0.3, 6.3, 8.9], fov: 54, ease: CIO },
  { t: LAUNCH, eye: [-2.45, 5.55, 4.6], look: [0.3, 6.3, 8.9], fov: 54, ease: S_ },
  { t: LAUNCH + 0.75, eye: [-2.3, 5.2, 4.2], look: (t) => pianoP(worldTime(t)), fov: 56 },
  // and down to the two of you
  { t: T('odd') + 0.1, eye: [1.1, 1.15, 0.3], look: [0.4, 1.35, 3.9], fov: 52, ease: CIO, via: [-1.2, 4.0, 1.2] },
  { t: TE('odd') + 0.2, eye: [1.15, 1.12, 0.5], look: [0.4, 1.35, 3.9], fov: 50, ease: S_ },
  // which is how you got here
  { t: T('loop') + 0.3, eye: [1.3, 0.6, 0.6], look: [0.8, 2.0, 2.95], fov: 56, ease: CIO },
  { t: SEAM, eye: OPEN_EYE, look: OPEN_LOOK, fov: 60, ease: S_ },
];
const SMASH_T = PLATE.filter((P) => P.at).map((P) => [P.tl, 0.008, 0.2]);
const rig = new Rig(camKeys, { hand: [[-3, 0.0012], [DUR + 3, 0.0012]], shakes: [[TOAST_L, 0.03, 0.4], [CHAIR_L, 0.045, 0.45], [FRIDGE_L, 0.09, 0.6], [LAUNCH + 0.1, 0.02, 0.3], ...SMASH_T] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 600);
const AP = [[-1, 4], [RW0, 4], [RW0 + 0.5, 0], [RW1, 0], [T('intro') + 0.5, 4], [T('sock') + 0.5, 6], [T('toaster'), 2], [T('chair') + 0.5, 4], [T('plates'), 1], [T('theory') + 0.8, 5], [T('yours') + 0.4, 6], [T('mor'), 5], [WT('mor', 'on'), 1], [T('odd'), 3], [SEAM, 4]];
function lensAt(t, cs) { return { focus: cs.dist, ap: keyed(t, AP) }; }

// ------------------------------------------------------------------ light & grade
const ENV_KEYS = [[-2, 'day'], [DUR + 2, 'day']];
const SUN = [0.32, 0.61, -0.73];
const G = {
  day: { bloom: 0.22, thr: 1.3, expo: 1.0, sat: 1.1, con: 1.05, vig: 0.22, lift: [0.008, 0.01, 0.03], gain: [1.02, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] },
  freeze: { bloom: 0.3, thr: 1.2, expo: 1.02, sat: 0.92, con: 1.12, vig: 0.42, lift: [0.0, 0.006, 0.03], gain: [1.0, 1.0, 1.02], fade: 0, fadeCol: [0, 0, 0] },
  rew: { bloom: 0.3, thr: 1.15, expo: 1.05, sat: 0.6, con: 1.06, vig: 0.38, lift: [0.02, 0.02, 0.04], gain: [0.98, 1.0, 1.06], fade: 0, fadeCol: [0, 0, 0] },
  flashW: { bloom: 0.6, thr: 1.0, expo: 1.2, sat: 1.0, con: 1.0, vig: 0.1, lift: [0, 0, 0], gain: [1, 1, 1], fade: 0.85, fadeCol: [1, 1, 1] },
};
const GRADE_KEYS = [[-2, 'freeze'], [RW0 - 0.06, 'freeze'], [RW0, 'flashW'], [RW0 + 0.25, 'rew'], [RW1 - 0.12, 'rew'], [RW1, 'flashW'], [RW1 + 0.3, 'day'], [SEAM - 0.45, 'day'], [SEAM, 'freeze'], [DUR + 2, 'freeze']];

// ------------------------------------------------------------------ seek(t)
const SHUTTER = 0.5 / FPS;
const hud = { you: [0, 0, 0], piano: [0, 0, 0], count: 0 };
cata.g.position.set(...CAT);
function seek(t0) {
  const t = t0 >= SEAM ? t0 - DUR : t0;
  const w = worldTime(t);
  const rew = t >= RW0 && t < RW1;

  // ---- characters
  poseSeq(holmes, w, holmesSegs);
  poseSeq(you, w, youSegs);
  holmes.disguise('none');
  const sockH = w >= TAKE && w < GIVE;                         // the sock is in Holmes's right hand
  pipe.visible = !(w > TAKE0 && w < BACK1);
  glass.visible = true;
  const D = dogAt(w);
  dog.g.position.set(D.x, D.y, D.z); dog.g.rotation.set(0, deg(D.yaw), 0);
  dog.set(w, D);
  home.door.rotation.y = 0;

  // ---- the roof: the catapult and the vacuum
  cata.arm.rotation.x = armAt(w);
  const bump = pulse(w, LAUNCH - 0.3, LAUNCH - 0.04, LAUNCH, LAUNCH + 0.3), spin = ez(w, LAUNCH + 0.5, LAUNCH + 1.5);
  place(vac.g, [V_ROOF[0] + 0.14 * bump, V_ROOF[1], V_ROOF[2] + 0.1 * bump], [0, Math.PI + 0.5 * bump + Math.PI * 2 * spin, 0]);
  vac.ledM.emissiveIntensity = 1.2 + 0.8 * Math.sin(w * 5);
  for (const e of vac.eyes) e.scale.y = w > T('mor') && w < T('last') ? 0.012 : 0.02;

  // ---- the shadows that come first
  let sn = 0;
  const shade = (at, tl_, r, lead = 0.9, max = 0.34) => { if (w < tl_ - lead || w >= tl_ || sn >= shadows.length) return; const k = ez(w, tl_ - lead, tl_, ease.quadIn ?? ((x) => x * x)); const o = shadows[sn++]; o.visible = true; o.position.set(at[0], 0.03, at[1]); o.scale.setScalar(r * (0.3 + 0.7 * k)); o.material.opacity = 0.08 + (max - 0.08) * k; };

  // ---- the sock
  if (w < SOCK_L) {
    const d = SOCK_L - w, c = cupPos();
    place(sock, [c[0] + 0.1 * Math.sin(d * 9) * Math.min(1, d * 2), c[1] + 0.03 + 3.4 * d, c[2] + 0.06 * Math.cos(d * 7) * Math.min(1, d * 2)], [0.6 * Math.sin(d * 7), d * 5, 0.5 * Math.cos(d * 6) * Math.min(1, d * 3) + 0.4]);
    sock.visible = d < 2.5;
  } else if (w < TAKE) place(sock, add3(cupPos(), [0.0, 0.05, 0]), [0.25, 0.6, 0.45]);
  else if (sockH) place(sock, add3(hold(holmes, 'R'), [0, -0.19, 0.0]), [0.15 * Math.sin(w * 5), 2.6, 0.12 * Math.cos(w * 4)]);
  else if (w < SOCKUP1) attach(sock, you.parts.headJ, [-0.05, 0.215, 0.0], [0.15, 0.2, 2.0]);
  else place(sock, add3(hold(you, 'L'), [0, -0.19, 0]), [0.12 * Math.sin(w * 4), Math.PI - 0.5, 0.1 * Math.cos(w * 3)]);

  // ---- the coffee
  if (w < TOAST_L) { const sip = pulse(w, T('intro', 0.62), T('intro', 0.8), TE('intro') + 0.05, TE('intro') + 0.3); place(cup, add3(cupPos(), [0, -0.03, 0.0]), [-0.5 * sip, 0, 0]); }
  else {
    const dt = w - TOAST_L, ta = 0.75, u = Math.min(dt / ta, 1);
    const p = [lerp(CUP_REL[0], CUP_LAND[0], u), u < 1 ? CUP_REL[1] + 4.2 * dt - 0.5 * 14.3 * dt * dt : 0.04, lerp(CUP_REL[2], CUP_LAND[1], u)];
    place(cup, [p[0], Math.max(p[1], 0.04), p[2]], u < 1 ? [dt * 9, dt * 4, dt * 6] : [0, 0.8, Math.PI / 2]);
  }

  // ---- the toaster and its toast
  const ty = fallY(w, TOAST_L) + hop(w, TOAST_L, 0.14, 0.26);
  const tsq = squash(w, TOAST_L, 0.3);
  const tp = [TOASTER_AT[0], ty - (w >= TOAST_L ? 0.02 : 0), TOASTER_AT[1]], trot = [w >= TOAST_L ? 0.1 : (TOAST_L - w) * 5, 2.6, w >= TOAST_L ? 0.08 : (TOAST_L - w) * 3];
  placeS(toaster.g, tp, trot, [1 + tsq * 0.5, 1 - tsq, 1 + tsq * 0.5]); toaster.g.visible = ty < 40;
  shade(TOASTER_AT, TOAST_L, 0.45);
  craterT.visible = w >= TOAST_L; if (craterT.visible) place(craterT, [TOASTER_AT[0], 0, TOASTER_AT[1]]);
  toaster.toasts.forEach((ts, i) => {
    const slot = wpos(toaster.g, [0, toaster.slotY, toaster.slotZ[i]]), dt = w - POP;
    ts.visible = toaster.g.visible;
    if (dt < 0) { place(ts, add3(slot, [0, -0.06, 0]), trot); return; }
    if (i === 0) {
      if (w >= BITE) { ts.visible = w < BITE + 3.2; place(ts, dogMouth(), [0.3, deg(D.yaw), 1.2], Math.max(0.3, 1 - 0.2 * Math.floor((w - BITE) / 0.9))); return; }
      place(ts, [slot[0] + 0.1 * dt, slot[1] + 4.6 * dt - 4.9 * dt * dt, slot[2] - 0.04 * dt], [dt * 11, 2.6, dt * 3]);
    } else { const ta = 3.9 / 4.9, d = Math.min(dt, ta); place(ts, add3(slot, [0, Math.max(3.9 * d - 4.9 * d * d, 0) + (dt >= ta ? -0.03 : 0), 0]), [d / ta * Math.PI * 2 + trot[0], 2.6, trot[2]]); }
  });

  // ---- the armchair
  const cy = fallY(w, CHAIR_L) + hop(w, CHAIR_L, 0.16, 0.28), csq = squash(w, CHAIR_L, 0.22);
  placeS(chair.g, [CHAIR_AT[0], cy, CHAIR_AT[1]], [0, Math.PI, 0], [1 + csq * 0.5, 1 - csq, 1 + csq * 0.5]); chair.g.visible = cy < 40;
  shade(CHAIR_AT, CHAIR_L, 0.85);

  // ---- the plates
  const sc = stackC();
  hud.count = 0;
  PLATE.forEach((P, i) => {
    const pl = plates.plates[i], d = P.tl - w;
    if (P.k != null) {
      if (d > 0) { const c = CATCH_P[P.k]; place(pl, [c[0], c[1] + P.k * 0.03 + fallY(w, P.tl, 4, 8), c[2]], [d * 7, i, d * 5]); pl.visible = d < 2; }
      else { hud.count = P.k + 1; const wob = 0.02 * Math.sin(w * 9 + P.k) * Math.exp(-(w - P.tl) * 3); place(pl, [sc[0] + wob * P.k, sc[1] + P.k * 0.03 + 0.03 * Math.exp(-(-d) * 14) * 0, sc[2]], [0.03 * Math.sin(w * 3 + P.k), i, 0.03 * Math.cos(w * 2.3 + P.k)]); }
    } else {
      pl.visible = d > 0 && d < 2;
      if (pl.visible) place(pl, [P.at[0], 0.02 + fallY(w, P.tl, 4.5, 8), P.at[1]], [d * 6 + 0.3, i * 1.3, d * 4]);
      shade(P.at, P.tl, 0.22, 0.7, 0.3);
    }
  });
  let sj = 0;
  PLATE.forEach((P, i) => {
    if (P.k != null) return;
    const dt = w - P.tl;
    for (let j = 0; j < plates.perPlate; j++) {
      const s = plates.shards[sj++];
      if (dt < 0) { s.visible = false; continue; }
      const a = hash(i * 7.1 + j * 3.3) * 6.283, sp = 0.5 + 1.5 * hash(i * 1.7 + j * 9.1), vy = 1.5 + 2.2 * hash(i * 4.3 + j * 2.9), g = 12, ta = 2 * vy / g, d = Math.min(dt, ta), air = dt < ta;
      place(s, [P.at[0] + Math.cos(a) * sp * d, 0.02 + Math.max(0, vy * d - 0.5 * g * d * d), P.at[1] + Math.sin(a) * sp * d], [air ? dt * 13 : 0, a * 3 + (air ? dt * 9 : 0), air ? dt * 8 : 0], 0.6 + 0.6 * hash(i + j * 5.5));
    }
  });

  // ---- the fridge, its door, the sausages
  const fy = fallY(w, FRIDGE_L, 10, 16) + hop(w, FRIDGE_L, 0.1, 0.24), fsq = squash(w, FRIDGE_L, 0.12, 24, 8);
  placeS(fridge.g, [FRIDGE_AT[0], fy, FRIDGE_AT[1]], [0, Math.PI, 0.03 * squash(w, FRIDGE_L, 1, 15, 5)], [1 + fsq * 0.4, 1 - fsq, 1 + fsq * 0.4]); fridge.g.visible = fy < 40;
  shade(FRIDGE_AT, FRIDGE_L, 1.15, 1.2, 0.42);
  craterF.visible = w >= FRIDGE_L; if (craterF.visible) place(craterF, [FRIDGE_AT[0], 0, FRIDGE_AT[1]]);
  const openK = Math.min(spring(w, DOOR0, { freq: 1.6, damp: 0.55 }), 1.2) * (w >= DOOR0 ? 1 : 0) * (1 - ez(w, SHUT0, SHUT0 + 0.45, ease.cubicIn));
  fridge.door.rotation.y = 1.75 * openK;
  fridge.saus.visible = w >= DOOR0;
  if (w < GRAB) place(fridge.saus, [FRIDGE_AT[0] - 0.05, 0.5, FRIDGE_AT[1] - 0.3], [0, Math.PI / 2, -0.25]);
  else place(fridge.saus, dogMouth(), [0, deg(D.yaw) + Math.PI / 2, 0.15 + 0.2 * Math.sin(w * 16) * (Math.abs(D.y) > 0.001 ? 1 : 0)]);

  // ---- the piano
  const PN = pianoAt(w);
  piano.g.visible = PN.vis;
  if (PN.vis) place(piano.g, PN.pos, PN.rot, PN.s ?? 1);
  shade([Y_END[0] - 0.05, Y_END[1] + 0.12], SEAM + 0.42, 1.5, SEAM + 0.42 - SHADE0, 0.5);
  for (let i = sn; i < shadows.length; i++) shadows[i].visible = false;
  hud.you = yHead(); hud.piano = PN.pos;

  // ---- camera
  const cs = rig.at(t);
  camera.position.set(...cs.eye); camera.up.set(0, 1, 0); camera.lookAt(...cs.look);
  camera.fov = cs.fov;
  if (window.__camOverride) { const o = window.__camOverride; camera.position.set(...o.eye); camera.lookAt(...o.look); camera.fov = o.fov; }
  camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
  // the poses above may have been re-laid by a camera target (youXZ): lay them again for this instant
  poseSeq(you, w, youSegs);

  // ---- bubbles
  bh.m.visible = false;
  const B = rew ? null : bubbleAt(w);
  if (B) {
    const c = bubC(B, w);
    const sc2 = bubSize(B, c) * Math.min(spring(w, B.t0, { freq: 2.6, damp: 0.42 }), 1.2) * (1 - ez(w, B.t1 - 0.25, B.t1, ease.cubicIn));
    bh.m.visible = sc2 > 0.01; bh.m.position.set(...c); bh.m.scale.setScalar(Math.max(sc2, 0.001)); bh.m.quaternion.copy(camera.quaternion);
    bh.draw(w - B.t0, B.kind);
  }

  // ---- icons
  for (const k of Object.keys(icon)) icon[k].visible = false;
  const pop = (k, p, t0, t1, s = 1) => { if (rew || w < t0 || w > t1) return; const m = icon[k]; m.visible = true; m.position.set(...p); const dd = Math.hypot(...sub3(p, camera.position.toArray())); const sc3 = Math.min(spring(w, t0, { freq: 3, damp: 0.4 }), 1.25) * (1 - ez(w, t1 - 0.18, t1)) * s * clamp(dd / 2.0, 0.8, 2.4); m.scale.setScalar(Math.max(sc3, 0.001)); };
  const dogHead = () => wpos(dog.head, [0, 0.12, 0.05]);
  pop('q', add3(yHead(), [-0.14, 0.3, -0.05]), SOCK_L + 0.15, TAKE0 + 0.2, 0.4);
  pop('bang', add3(yHead(), [0.0, 0.34, -0.05]), TOAST_L + 0.05, TOAST_L + 0.7, 0.42);
  pop('heart', add3(dogHead(), [0, 0.2, 0]), BITE + 0.05, BITE + 0.9, 0.36);
  pop('q2', add3(yHead(), [0.14, 0.3, -0.05]), CHAIR_L + 0.3, T('conv') + 0.3, 0.4);
  pop('bang2', add3(yHead(), [0.0, 0.34, -0.05]), FRIDGE_L - 0.7, LEAP0 + 0.05, 0.45);
  pop('sparkle', [FRIDGE_AT[0] - 0.1, 1.0, FRIDGE_AT[1] - 0.6], DOOR0 + 0.1, DOOR0 + 0.9, 0.4);
  pop('heart', add3(dogHead(), [0, 0.2, 0]), GRAB + 0.05, GRAB + 0.8, 0.36);
  pop('q', add3(hHead(), [0.12, 0.3, -0.05]), T('odd') + 0.15, T('odd', 0.5), 0.4);
  pop('bang3', add3(yHead(), [0.16, 0.26, -0.05]), TE('odd') + 0.3, T('loop') + 0.4, 0.4);
  for (const k of Object.keys(icon)) if (icon[k].visible) icon[k].quaternion.copy(camera.quaternion);

  // ---- fx
  smoke.begin(); dustFx.begin(); dirt.begin(); coffee.begin();
  if (pipe.visible) { const hy = holmes.root.rotation.y, sx = -0.16, sz = 0.05; emit(smoke, w, { t0: -5, rate: 1.1, life: 1.5, origin: () => wpos(pipe, [0, 0.01, 0.128]), vel: [sx * Math.cos(hy) + sz * Math.sin(hy), 0.26, -sx * Math.sin(hy) + sz * Math.cos(hy)], spread: 0.02, size: 0.022, grow: 2.2, seed: 2, wobble: 0.05 }); }
  // the toaster, still warm
  if (w > TOAST_L) emit(smoke, w, { t0: TOAST_L + 0.2, rate: 2.2, life: 1.4, origin: [TOASTER_AT[0], 0.22, TOASTER_AT[1]], vel: [0.06, 0.45, 0], spread: 0.04, size: 0.04, grow: 2.0, seed: 9, wobble: 0.06 });
  // coffee, when the sock goes in
  if (w > SOCK_L - 0.02 && w < SOCK_L + 0.8) splash(coffee, w, { t0: SOCK_L, at: add3(CUP_W, [0, -0.02, 0]), n: 8, speed: 0.5, up: 2.2, size: 0.012, life: 0.65, seed: 5 });
  // every landing: dust and turf
  const land = (tl_, at, k, seed) => {
    if (w < tl_ - 0.02 || w > tl_ + 1.5) return;
    emit(dustFx, w, { t0: tl_, t1: tl_ + 0.1, rate: 60 * k + 30, life: 0.9, origin: (ts) => { const a = hash(ts * 91.7 + seed) * 6.283, r = 0.35 * k; return [at[0] + Math.cos(a) * r, 0.08, at[1] + Math.sin(a) * r]; }, vel: [0, 0.35, 0], spread: 0.5 * k, size: 0.1 * k + 0.03, grow: 1.5, seed, wobble: 0.08 });
    splash(dirt, w, { t0: tl_, at: [at[0], 0.05, at[1]], n: Math.round(10 * k + 5), speed: 1.6 * k + 0.6, up: 3.2 + 1.5 * k, size: 0.03 + 0.02 * k, life: 1.0, seed: seed + 3 });
  };
  land(TOAST_L, TOASTER_AT, 0.6, 11); land(CHAIR_L, CHAIR_AT, 1.0, 17); land(FRIDGE_L, FRIDGE_AT, 1.7, 23);
  smoke.end(); dustFx.end(); dirt.end(); coffee.end();
  dustFx.avoid(cs.eye, 0.2, 0.3); dirt.avoid(cs.eye, 0.15, 0.3);

  // ---- light
  env.update(t, ENV_KEYS, { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.2, 26), sunDir: SUN });
  prac.begin(); prac.end();
  home.porchBulb.material.color.setScalar(0.9);
  for (const l of nb.lamps) l.material.emissiveIntensity = 0;
  nb.winGlow.emissiveIntensity = 0;
  setRim(camera, [0.3, 0.5, -0.8], '#fff1d0', 0.9);

  return { ...cs, ...lensAt(t, cs), t, w, rew, outside: true };
}

// ------------------------------------------------------------------ render
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const effect = new OutlineEffect(renderer, { defaultThickness: 0.003, defaultColor: INK, defaultKeepAlive: true });
setOutlineWidth(scene, 3.0 * SCALE, H);
const post = new Post(renderer, W, H, SCALE);

const out = makeCanvas(W, H); out.style.width = '100%';
document.body.appendChild(out);
const g = out.getContext('2d');

// captions: one or two words at a time, revealed word by word
const FUNC = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'your', 'his', 'he', 'you', 'and', 'so', 'but', 'by', 'it', 'is', 'for', 'then', 'this', 'that', 'we', 'go', 'were', 'out', 'no', 'had', 'with', 'every', 'one', 'up', 'own', "that's", "don't", 'which', 'how', 'got', 'left', 'called', 'someone']);
const groups = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ ...w, w: w.w.toLowerCase() }));
  for (let i = 0; i < ws.length; i++) {
    const grp = [ws[i]];
    const bare = ws[i].w.replace(/[^a-z0-9'"]/g, '');
    if ((FUNC.has(bare.replace(/"/g, '')) || /^\d/.test(bare)) && i + 1 < ws.length && !/[,.:]$/.test(ws[i].w)) grp.push(ws[++i]);
    groups.push({ words: grp, t0: grp[0].t, chunkEnd: c.end });
  }
}
groups.forEach((gr, i) => { const nx = groups[i + 1]; gr.t1 = nx ? Math.min(nx.t0, gr.chunkEnd + 0.35) : gr.chunkEnd + 0.6; });
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', moriarty: 'Moriarty', watson: 'Watson', "they're": "they're" };
const clean = (w) => { const b = w.replace(/[^a-z0-9'"\-.]/g, '').replace(/\.+$/, ''); return PROPER[b] ?? b; };
const HOT = /piano|sock|toaster|armchair|plate|four|twelve|fridge|moving|hurry|better|moriarty|vacuum|roof|catapult|odd|here|convenient|wool|sky|minute/i;
function drawCaption(t) {
  const gr = groups.find((x) => t >= x.t0 && t < x.t1);
  if (!gr) return;
  const text = gr.words.filter((w) => t >= w.t - 0.02).map((w) => clean(w.w)).join(' ');
  if (!text) return;
  const pop = 1 + 0.12 * Math.exp(-(t - gr.t0) * 18);
  const fs = Math.round(88 * SCALE * pop);
  g.save();
  g.font = `700 ${fs}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const y = H * 0.7;
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 20 * SCALE; g.shadowOffsetY = 7 * SCALE;
  g.strokeStyle = 'rgba(16,12,10,0.92)'; g.lineWidth = 15 * SCALE; g.strokeText(text, W / 2, y);
  g.shadowColor = 'transparent'; g.fillStyle = HOT.test(text) ? '#ffd23f' : '#ffffff'; g.fillText(text, W / 2, y);
  g.restore();
}

// ------------------------------------------------------------------ the overlay: labels on the frozen moment, the rewind, the count
const proj2 = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2]; };
function tag(t, txt, target, off, t0, t1) {
  if (t < t0 || t > t1) return;
  const k = Math.min(spring(t, t0, { freq: 3, damp: 0.5 }), 1.1) * (1 - ez(t, t1 - 0.15, t1));
  if (k <= 0.01) return;
  const [px, py] = proj2(target);
  const x = clamp(px + off[0] * W, 0.2 * W, 0.8 * W), y = clamp(py + off[1] * H, 0.07 * H, 0.63 * H);
  const dx = px - x, dy = py - y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, e = Math.max(L - 0.085 * H, 0);
  const ax = x + ux * e, ay = y + uy * e, hs = 40 * SCALE;
  g.save(); g.globalAlpha = Math.min(k, 1); g.lineCap = 'round'; g.lineJoin = 'round';
  for (const [col, lw] of [['rgba(16,12,10,0.92)', 26 * SCALE], ['#ffd23f', 12 * SCALE]]) {
    g.strokeStyle = col; g.fillStyle = col; g.lineWidth = lw;
    g.beginPath(); g.moveTo(x, y); g.lineTo(ax, ay); g.stroke();
    g.beginPath(); g.moveTo(ax + ux * hs, ay + uy * hs); g.lineTo(ax - uy * hs * 0.6, ay + ux * hs * 0.6); g.lineTo(ax + uy * hs * 0.6, ay - ux * hs * 0.6); g.closePath(); g.fill(); g.stroke();
  }
  g.translate(x, y); g.scale(k, k); g.rotate(-0.05);
  g.font = `800 ${92 * SCALE}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const bw = g.measureText(txt).width + 90 * SCALE;
  g.fillStyle = 'rgba(16,12,10,0.92)'; g.beginPath(); g.roundRect(-bw / 2 - 8 * SCALE, -78 * SCALE, bw + 16 * SCALE, 156 * SCALE, 36 * SCALE); g.fill();
  g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(-bw / 2, -70 * SCALE, bw, 140 * SCALE, 30 * SCALE); g.fill();
  g.fillStyle = '#16100c'; g.fillText(txt, 0, 6 * SCALE);
  g.restore();
}
function drawHUD(t) {
  // the frozen moment
  const off1 = RW0 - 0.02;
  tag(t, 'YOU', hud.you, [-0.25, -0.02], T('hook') + 0.08, off1);
  tag(t, 'A PIANO', add3(hud.piano, [0, -0.2, 0]), [0.2, 0.19], WT('hook', 'that') + 0.05, off1);
  // the rewind: tape noise and the two arrows
  if (t >= RW0 && t < RW1) {
    const a = Math.min(1, (t - RW0) * 8, (RW1 - t) * 8), fr = Math.round(t * FPS);
    g.save(); g.globalAlpha = a;
    for (let i = 0; i < 5; i++) { const y = hash(fr * 3.1 + i * 7.7) * H, hh = (0.004 + 0.02 * hash(fr * 1.3 + i)) * H; g.fillStyle = `rgba(255,255,255,${0.1 + 0.25 * hash(fr + i * 2.2)})`; g.fillRect(0, y, W, hh); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(0, y + hh, W, hh * 0.4); }
    g.translate(0.09 * W, 0.105 * H); g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 12 * SCALE;
    const s = 46 * SCALE;
    if (fr % 6 < 4) for (const ox of [0, s * 1.05]) { g.beginPath(); g.moveTo(ox + s, -s * 0.6); g.lineTo(ox, 0); g.lineTo(ox + s, s * 0.6); g.closePath(); g.fill(); }
    g.font = `800 ${64 * SCALE}px Poppins`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('REWIND', s * 2.5, 4 * SCALE);
    g.restore();
  }
  // the count, over your head
  if (t > RW1) for (let k = 0; k < CAUGHT.length; k++) {
    const t0 = PLT(CAUGHT[k]), t1 = k < CAUGHT.length - 1 ? Math.min(t0 + 0.6, PLT(CAUGHT[k + 1])) : t0 + 0.9;
    if (t < t0 || t >= t1) continue;
    const [px, py] = proj2(add3(hud.you, [0, 0.34, 0])), sc = Math.min(spring(t, t0, { freq: 3.4, damp: 0.4 }), 1.3) * (1 - ez(t, t1 - 0.12, t1));
    g.save(); g.translate(px, py); g.scale(sc, sc); g.font = `800 ${190 * SCALE}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(16,12,10,0.92)'; g.lineWidth = 26 * SCALE; g.strokeText(String(k + 1), 0, 0); g.fillStyle = '#ffd23f'; g.fillText(String(k + 1), 0, 0); g.restore();
  }
}
// stamps
const STAMPS = [[RW1 + 0.05, T('intro') + 1.5, 'ONE MINUTE EARLIER', '#ffd23f']];
function drawStamp(t) {
  const s = STAMPS.find(([a, b]) => t >= a && t < b);
  if (!s) return;
  const [t0, t1, txt, col] = s;
  const k = Math.min(spring(t, t0, { freq: 3, damp: 0.5 }), 1.1), fade = 1 - ez(t, t1 - 0.2, t1);
  g.save(); g.globalAlpha = fade; g.translate(W / 2, H * 0.15); g.scale(k, k);
  g.font = `800 ${84 * SCALE}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(txt).width + 110 * SCALE;
  g.fillStyle = 'rgba(16,12,10,0.8)'; g.beginPath(); g.roundRect(-w / 2, -70 * SCALE, w, 140 * SCALE, 30 * SCALE); g.fill();
  g.fillStyle = col; g.fillText(txt, 0, 4 * SCALE);
  g.restore();
}

const _p = new THREE.Vector3();
const CUTS = [SEAM];
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
function travel(t) {
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look];
    for (const c of [holmes, you]) if (c.root.visible) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
    if (dog.g.visible) ps.push(wpos(dog.head));
    for (const o of [piano.g, fridge.g, chair.g, toaster.g, sock, cup, ...plates.plates]) if (o.visible) { o.updateMatrixWorld(true); ps.push([o.matrixWorld.elements[12], o.matrixWorld.elements[13], o.matrixWorld.elements[14]]); }
    const d = Math.max(0.5, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(proj);
  };
  const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2));
  let m = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
  return m;
}
function renderAt(t, n) {
  post.begin();
  for (let i = 0; i < n; i++) {
    const ts = n === 1 ? t : sideOf(t, t + ((i + 0.5) / n - 0.5) * SHUTTER);
    const cs = seek(ts);
    post.addSample(() => effect.render(scene, camera), camera, cs, 1 / n);
  }
  const tt = t >= SEAM ? t - DUR : t;
  post.finish(gradeAt(tt, GRADE_KEYS, G));
  g.drawImage(renderer.domElement, 0, 0, W, H);
  drawHUD(tt); drawStamp(tt); drawCaption(t);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 10); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { w: +worldTime(t).toFixed(2), holmes: r(wpos(holmes.root)), you: r(wpos(you.root)), hHead: r(hHead()), yHead: r(yHead()), eye: r(camera.position.toArray()), piano: r(pianoP(worldTime(t))) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
  cues: { RW0, RW1, SOCK_L, TAKE0, TAKE, GIVE, TOAST_L, POP, BITE, CHAIR_L, SIT1, PL0, PLDT: 0.24, CAUGHT, FRIDGE_L, LEAP0, DOOR0, DOGF0, DOGF1, GRAB, SHUT0, UP0, SOCKUP1, LOOKUP, LOAD, LAUNCH, SHADE0, SEAM },
};
window.__dbg = { seek, holmes, you, dog, nb, home, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, vac, icon, piano, fridge, cata, worldTime, cues: window.__film.cues };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
