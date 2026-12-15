// IF SHERLOCK HOLMES LIVES IN YOUR BACKYARD, YOUR ROBOT VACUUM HAS A CRIMINAL RECORD — episode 5, one take.
// Every frame is seek(t), a pure function of time. The film is a loop: it opens on the vacuum's mugshot on the
// SUSPECTS board by the back door and pulls out of it; it ends by pushing back into the same mugshot. Past SEAM
// every value is taken at t - DUR. Three cuts, each inside a white flash: LAST WEEK -> THIS MORNING, and into
// and out of the night-time flashback.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, pulse, ease, spring, keyed, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { PuffPool, emit, splash } from '../film/lib/fx.js';
import { buildPerson, buildHolmesCast, buildYouCast, applyPose, poseBlend, walkParts, along, pathLen } from '../film/lib/cast.js';
import { buildNeighborhood } from '../film/lib/sets.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post, gradeAt } from '../ep2/lib/look.js';
import { buildHome, makeIcon2, HOUSE } from '../ep2/lib/home.js';
import { buildDog, buildLetters, makeBackHome, makeIcon3 } from '../ep3/lib/props3.js';
import { buildVacuum, buildDock, buildBasket } from '../ep4/lib/props4.js';
import { buildDust, buildDogBed, buildBowl, buildCrumbs, buildStool, buildBoard, buildRipples, buildMoustache, makeIcon5, buildCard } from './lib/props5.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const yawTo = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const SEAM = DUR - 0.15;                         // on the mugshot: from here on the film is its own opening
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C = (h) => new THREE.Color(h);
PRESETS.indoor = { ...PRESETS.day, hemiI: 0.95, sunI: 2.4 };
PRESETS.moon = { ...PRESETS.night, sunI: 0.75, hemiI: 0.5, sun: C('#9db8ff') };

const nb = buildNeighborhood(scene);
nb.house.visible = false;
for (const o of nb.W.children) if (Math.abs(o.position.z - 7.9) < 1e-3 && Math.abs(o.position.x) < 1e-3) o.visible = false;
nb.duct.visible = false; nb.mud.visible = false; nb.grill.g.visible = false;
const T_POS = [-0.9, 0, 2.6];
nb.tent.g.position.set(...T_POS);
const home = buildHome(nb.W);
const gnome = nb.gnome;
gnome.position.set(-3.0, 0, 5.0); gnome.rotation.y = Math.PI;
home.g.traverse((o) => { if (o.isMesh && o.geometry.type === 'BoxGeometry' && Math.abs(o.position.x - HOUSE.lwin.x) < 1e-3 && Math.abs(o.position.z - (HOUSE.z0 + HOUSE.wt / 2)) < 1e-3) o.visible = false; });

// fx
const fxRoot = new THREE.Group(); scene.add(fxRoot);
const smoke = new PuffPool(fxRoot, 40, '#d9d6cf', { outlineScale: 0.5 });
const water = new PuffPool(fxRoot, 90, '#bfe6ff', { outlineScale: 0.35 });
const drips = new PuffPool(fxRoot, 30, '#9fd3f5', { outlineScale: 0.3 });
const dustFx = new PuffPool(fxRoot, 30, '#cfc6b6', { outlineScale: 0.3 });

// cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
const you = buildYouCast(); scene.add(you.root);
const mailman = buildPerson({ name: 'mailman', style: 'uniform', top: '#3d5a8a', top2: '#2d4570', pants: '#2d3a55', skin: '#c98d68', hair: '#2a2018', hat: 'police', hatColor: '#3d5a8a', h: 0.98, mustache: true });
scene.add(mailman.root);
const neighbor = buildPerson({ name: 'neighbor', style: 'shirt', top: '#f2c94c', top2: '#e0b13a', pants: '#4a5a7a', skin: '#efc6a6', hair: '#8a5a3a', hairStyle: 'curly', glasses: true, h: 1.0 });
scene.add(neighbor.root);
const dog = buildDog(scene);
if (you.parts.phone) you.parts.phone.visible = false;
Object.assign(you.exprs, {
  tired: { eye: [4.2, 5.6], lid: 0.5, brow: [14, -6, 14, -6], mouth: 'flat', circles: true },
  dazed: { eye: [4.2, 5.6], lid: 0.62, brow: [13, -6, 13, -6], mouth: 'squiggle', circles: true, messy: true },
  wide: { eye: [5.2, 7.0], sclera: true, brow: [22, -2, 22, -2], mouth: 'pout' },
  laugh: { happyEyes: true, brow: [22, 3, 22, 3], mouth: 'beam', blush: 0.55, tilt: -6 },
  cute: { happyEyes: true, brow: [21, 3, 21, 3], mouth: 'cat', blush: 0.5 },
});
Object.assign(neighbor.exprs, { busted: { eye: [5.0, 6.6], brow: [23, -3, 23, -3], mouth: 'o', sweat: true } });
Object.assign(mailman.exprs, { nervous: { eye: [4.0, 5.2], brow: [19, -7, 19, -7], mouth: 'flat', sweat: true }, shocked: { eye: [5.0, 6.6], brow: [23, -3, 23, -3], mouth: 'o', sweat: true } });

// props
const glass = holmes.parts.magnifier, pipe = holmes.parts.pipe;
const vac = buildVacuum(scene), dock = buildDock(scene);
const basket = buildBasket(scene);
const brick = basket.brick.clone(); scene.add(brick);
const letters = buildLetters(scene);
const DUST_RECT = [-4.34, 8.26, -0.06, 14.94];
const STRIPE = [[-3.0, 11.55], [-2.7, 11.9], [-2.05, 12.3], [-2.0, 12.6], [-2.3, 13.2], [-2.6, 13.95], [-3.0, 14.15], [-3.35, 13.85], [-3.62, 13.2]];
const PAWS = [[-2.4, 11.08, Math.PI], [-2.52, 11.28, Math.PI + 0.2], [-2.36, 11.47, Math.PI], [-2.5, 11.67, Math.PI + 0.3], [-2.76, 11.12, 2.6]];
const dust = buildDust(scene, DUST_RECT, STRIPE, PAWS);
const bed = buildDogBed(scene), bowl = buildBowl(scene);
const crumbs = buildCrumbs(scene, 14);
const stool = buildStool(scene);
const board = buildBoard(scene);
const ripples = buildRipples(scene, 4);
const moust = buildMoustache(scene);
const cardL = buildCard(scene), cardR = buildCard(scene);
const hatFloat = holmes.parts.hat.clone(true); scene.add(hatFloat);
for (const o of [vac.g, dock.g, basket.g, brick, letters, moust, cardL, cardR]) o.matrixAutoUpdate = false;
// icons
const icon = {};
for (const k of ['q', 'q2', 'bang', 'bang2', 'bang3', 'heart', 'heart2', 'zzz', 'zzz2', 'x']) icon[k] = makeIcon2(fxRoot, k.replace(/\d$/, ''), 0.3);
for (const k of ['sparkle', 'sparkle2', 'check']) icon[k] = makeIcon3(fxRoot, k.replace(/\d$/, ''), 0.3);
for (const k of ['woof', 'woof2', 'woof3', 'woof4', 'clock', 'hand']) icon[k] = makeIcon5(fxRoot, k.replace(/\d$/, ''), 0.45);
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

// ------------------------------------------------------------------ places
// Living room x -4.34..-0.06, z 8.26..12.44; kitchen beyond the doorway at z 12.5 (x -2.0). The back door at
// x -2.0 on the yard facade (z 8.1); the SUSPECTS board on the outside wall to its left, seen from the yard.
const BOARD_AT = [-0.62, 1.4, 8.03];
board.g.position.set(...BOARD_AT); board.g.rotation.y = Math.PI;
const PH = [0, 1, 2].map((i) => board.photo(i));          // the three photo centres (world)
const PIN = (i) => add3(PH[i], [0, 0.14, -0.03]);
const JAIL = [-3.0, 11.55];                                 // the basket, last week
const DOCK = [-3.0, 12.22];
const BRICK_AT = [-2.62, 11.3];
const BED = [-3.75, 13.15], VAC_BED = [-3.58, 13.12], DOG_BED = [-3.93, 13.12];
const BOWL = [-3.0, 13.9];
const DOG_K = [-2.6, 13.25], DOG_FB = [-2.98, 13.45];                               // the dog in the kitchen, by its bowl
const CRUMB_AT = [-2.62, 13.42];
const H_JAIL = [-3.62, 11.7];                                // Holmes, last week, proud of his work
const Y_LIFT = [-3.0, 11.02];                               // YOU lifts the basket
const H_DOOR = [-2.0, 8.6];                                 // Holmes, thrilled, just inside the back door
const H_FREEZE = [-2.05, 12.72];                           // in the kitchen doorway, on the stripe                            // Holmes in the kitchen, the dog didn't bark
const DOOR_DOG = [-2.0, 8.58];                              // the dog at the back door, barking out
const MAIL = [-2.22, 6.9], NBR = [-1.62, 6.5];
const H_LICK = [-2.3, 9.2], DOG_LICK = [-2.3, 9.66];
const H_ASIDE = [-2.62, 13.02];                            // out of the doorway, to let the dog by
const H_PIN = [-0.4, 7.45];                                 // in front of the board, slot 1 to his right
const STOOL = [-0.62, 6.82];
const H_BED = [-2.55, 13.3];                                // Holmes at the dog's bed
const EDGE = [-2.6, 1.0];                                   // where the vacuum stops: the stones of the pond
const POND = [-2.7, -0.5], SPLASH_AT = [-2.66, -0.28];
const Y_POND = [-1.35, -1.5];                               // YOU, on the far side of the pond
const H_ROBE = [-1.62, 7.25], Y_PATIO = [-2.95, 7.5];
const H_FILE = [-0.95, 7.45];                               // the last pinning: slot 1 to his left

// ------------------------------------------------------------------ beat times
const C1 = T('empty') - 0.15;                               // LAST WEEK -> THIS MORNING (a white flash)
const LIFTB0 = T('empty') + 0.2, LIFTB1 = LIFTB0 + 0.55;    // YOU lifts the basket
const H_IN = T('thrilled') - 0.35;
const TR0 = TE('thrilled') - 0.15, TR1 = TR0 + 0.85, TR2 = TE('trail') + 0.15;   // to the stripe, then along it
const DOGOUT0 = T('knew') + 0.35, DOGOUT1 = DOGOUT0 + 1.45;
const BARK1 = T('mail', 0.55), BARK2 = T('nb', 0.35);
const ASIDE0 = TE('knew') - 0.75, H_GONE0 = TE('knew') + 0.35, H_TOLICK0 = T('never') - 0.42, H_TOLICK1 = T('never') - 0.08;
const DOGLICK0 = T('never') - 0.45, DOGLICK1 = T('never') + 0.05;
const OUT0 = TE('never') + 0.4;                            // the camera goes out of the back door
const HOUT0 = T('suspect') + 0.15, HOUT1 = HOUT0 + 1.2, PIN_H = HOUT1 + 0.25;
const SIT0 = TE('suspect') + 0.05, SIT1 = SIT0 + 0.55;
const DOGBED0 = T('long') + 0.1, DOGBED1 = DOGBED0 + 1.5;
const HIN0 = TE('long') - 0.25, HIN1 = T('asleep') + 0.9;
const FB0 = T('crumbs') - 0.25, FB1 = TE('evidence') + 0.15;
const VFB0 = T('evidence') + 0.05, VFB1 = VFB0 + 0.85;
const V_RUN0 = T('run') + 0.35, V_RUN1 = T('edges') + 0.25;
const H_RUN0 = T('run') + 0.75, LEAP0 = T('splash') - 0.05, LEAP1 = LEAP0 + 0.5;
const BACK = TE('fainted') + 0.05;                          // 3 MINUTES LATER
const JUMP = T('barked') + 0.08;
const HFILE0 = TE('barked') - 0.1, HFILE1 = HFILE0 + 0.75, UNPIN = T('file', 0.3), PIN_D = T('file', 0.7);

// bubbles
const BUBBLES = [
  { t0: T('silver') + 0.05, t1: TE('silver') + 0.1, kind: 'nightdog', who: 'h', frac: 0.6 },
  { t0: T('agents') + 0.05, t1: TE('agents') + 0.1, kind: 'spider', who: 'h', frac: 0.44, near: 0.5, x: 0.46, y: 0.6 },
  { t0: T('falls') + 0.05, t1: TE('falls') + 0.05, kind: 'falls', who: 'h', frac: 0.46, near: 0.55, y: 0.7, x: 0.5 },
  { t0: T('years') - 0.05, t1: TE('fainted') + 0.2, kind: 'bookseller', who: 'pond', frac: 0.74, y: 0.46 },
];
const bubbleAt = (t) => BUBBLES.find((b) => t >= b.t0 && t <= b.t1);
const hHead = () => headOf(holmes, 0.05), yHead = () => headOf(you, 0.05);
const _bv = new THREE.Vector3();
const bubC = (B, t) => { const hd = B.who === 'h' ? hHead() : B.who === 'pond' ? [POND[0], 0.2, POND[1]] : yHead(); _bv.set(...hd).project(camera);
  const sx = B.x ?? (B.who === 'pond' ? 0 : _bv.x > 0.05 ? -0.32 : 0.32); _bv.x = sx; _bv.y = (B.y ?? 0.5) + 0.015 * Math.sin(t * 2.4); const c = _bv.unproject(camera).toArray(); return B.near ? mix3(camera.position.toArray(), c, B.near) : c; };
const bubSize = (B, c) => { const d = new THREE.Vector3(...c).sub(camera.position).dot(camera.getWorldDirection(new THREE.Vector3())); return (B.frac * 2 * d * Math.tan(deg(camera.fov) / 2) * W / H) / 0.55; };

// ------------------------------------------------------------------ the vacuum
const V_FLASH = mover([VAC_BED, [-3.25, 12.98], [-2.85, 13.12], [-2.6, 13.36]], VFB0, VFB1, 0.3);
const V_PATH = [VAC_BED, [-2.9, 12.85], [-2.0, 12.42], [-2.0, 8.0], [-2.3, 6.0], [-2.75, 3.5], EDGE];
const V_RUN = mover(V_PATH, V_RUN0, V_RUN1, 0.08);
function vacAt(t) {
  if (t < C1) return { x: JAIL[0], z: JAIL[1], y: 0, yaw: Math.PI, lean: 0 };
  if (t >= FB0 && t < FB1) {
    const m = V_FLASH(t);
    if (t < VFB0) return { x: VAC_BED[0], z: VAC_BED[1], y: 0.07, yaw: deg(110), lean: 0 };
    const yaw = t > VFB1 ? lerp(m.yaw, deg(-90), ez(t, VFB1 + 0.2, VFB1 + 0.6)) : m.yaw;     // turns to look at the dog
    return { x: m.x, z: m.z, y: 0.07 * (1 - ez(t, VFB0, VFB0 + 0.25)), yaw, lean: 0 };
  }
  if (t < V_RUN0) {
    const wake = ez(t, T('partners') - 0.4, T('partners'));
    return { x: VAC_BED[0], z: VAC_BED[1], y: 0.07, yaw: lerp(deg(110), deg(85), wake), lean: 0, wake };
  }
  const m = V_RUN(t);
  const y = 0.07 * (1 - ez(t, V_RUN0, V_RUN0 + 0.2));
  // the brakes: it stops dead at the edge and rocks forward
  const lean = t > V_RUN1 ? Math.exp(-(t - V_RUN1) * 4) * Math.sin((t - V_RUN1) * 18) * 0.25 : 0;
  return { x: m.x, z: m.z, y, yaw: m.yaw, lean, wake: 1, moving: m.moving };
}
const vacP = (t) => { const V = vacAt(t); return [V.x, 0.06, V.z]; };
// the crumbs: where each lands, and when the vacuum passes over it
const CRUMB_HOME = crumbs.bits.map((b) => b.position.toArray());
const CRUMB_EAT = CRUMB_HOME.map(([x, , z]) => { for (let t = VFB0; t < FB1; t += 0.01) { const V = vacAt(t); if (Math.hypot(V.x - (CRUMB_AT[0] + x), V.z - (CRUMB_AT[1] + z)) < 0.17) return t; } return FB1 + 1; });

// ------------------------------------------------------------------ the dog
const DOG_OUT = mover([DOG_K, [-1.72, 12.95], [-1.72, 12.25], [-2.0, 9.1], DOOR_DOG], DOGOUT0, DOGOUT1, 0.15);
const DOG_IN = mover([DOOR_DOG, [-2.15, 9.2], DOG_LICK], DOGLICK0, DOGLICK1, 0.3);
const DOG_BACK = mover([DOG_LICK, [-2.0, 10.4], [-2.0, 12.3], [-2.9, 12.92], DOG_BED], DOGBED0, DOGBED1, 0.15);
function dogAt(t) {
  const D = { x: DOG_K[0], z: DOG_K[1], yaw: yawTo(DOG_K, H_FREEZE), tilt: 0, wag: 0.4, pant: 0.6, look: 0, sleep: 0, bark: 0, lie: 0, pitch: 0, bob: 0, vis: t >= C1 };
  const go = (m, extra = {}) => { const r = m(t); Object.assign(D, { x: r.x, z: r.z, yaw: r.yaw * 180 / Math.PI, bob: r.moving ? Math.abs(Math.sin(t * 22)) * 0.03 : 0, wag: 1, pant: 1 }, extra); };
  const barkAt = (tb) => Math.max(pulse(t, tb - 0.05, tb + 0.03, tb + 0.2, tb + 0.32), pulse(t, tb + 0.38, tb + 0.44, tb + 0.58, tb + 0.7));
  if (t >= FB0 && t < FB1) {
    // night: at the bowl, a biscuit; crumbs everywhere; then a look at its partner
    const chew = Math.max(0, Math.sin((t - FB0) * 14)) * (t < T('crumbs') + 1.4 ? 1 : 0);
    Object.assign(D, { x: DOG_FB[0], z: DOG_FB[1], yaw: 90, pitch: 10 + 8 * chew, wag: 0.8, pant: 0.2, look: t > VFB1 + 0.1 ? -55 * ez(t, VFB1 + 0.1, VFB1 + 0.5) : 0, tilt: t > VFB1 + 0.5 ? 14 : 0, vis: true });
    return D;
  }
  if (t < DOGOUT0) {
    // by the bowl: the yawn (it was up all night)
    const yawn = pulse(t, T('nobark') - 0.05, T('nobark') + 0.25, TE('nobark') - 0.1, TE('nobark') + 0.2);
    Object.assign(D, { yaw: -22, bark: 0.8 * yawn, sleep: yawn > 0.3 ? 1 : 0, wag: 0.3, pant: 0.4, look: t > TE('nobark') + 0.2 ? 30 : 0 });
  } else if (t < DOGLICK0) {
    go(DOG_OUT);
    if (t > DOGOUT1) Object.assign(D, { yaw: 180, bark: Math.max(barkAt(BARK1), barkAt(BARK2)), wag: 0.6 });
  } else if (t < DOGBED0) {
    go(DOG_IN);
    if (t > DOGLICK1) { const lick = Math.max(0, Math.sin((t - DOGLICK1) * 11)) * (t < TE('never') + 0.2 ? 1 : 0); Object.assign(D, { yaw: 180, pitch: -18 - 14 * lick, tilt: 10 * lick, pant: 1, wag: 1 }); }
  } else if (t < V_RUN0 + 2.5 || t < BACK - 0.3) {
    if (t < DOGBED1) go(DOG_BACK);
    else {
      // curled up in its bed with its partner
      const lie = ez(t, DOGBED1, DOGBED1 + 0.4), up = ez(t, T('partners') - 0.5, T('partners'));
      Object.assign(D, { x: DOG_BED[0], z: DOG_BED[1], yaw: lerp(0, 70, up), lie: lie * (1 - 0.55 * up), sleep: up < 0.5 && t > DOGBED1 + 0.3 ? 1 : 0, look: lerp(40, 10, up), pitch: lerp(14, -4, up), wag: up, pant: 0.4 * up, tilt: 12 * up });
      if (t > V_RUN0) Object.assign(D, { look: 40 * ez(t, V_RUN0, V_RUN0 + 0.4), tilt: 18 });
    }
  } else {
    // in the doorway: it doesn't know this man in a bathrobe
    Object.assign(D, { x: DOOR_DOG[0], z: DOOR_DOG[1] - 0.05, yaw: 180, tilt: t < JUMP ? 20 * ez(t, BACK + 0.4, BACK + 0.8) : 0, bark: Math.max(barkAt(JUMP), barkAt(JUMP + 0.85), barkAt(PIN_D - 0.1)), wag: 0.3, pant: 0.5 });
  }
  return D;
}

// ------------------------------------------------------------------ HOLMES
const H_TRAIL = walk([H_DOOR, [-2.45, 10.0], [-2.85, 11.0], [-2.82, 11.6]], TR0, TR1, 'walk', { ...H_ARMS, expr: 'happy' }, { accel: 0.25, step: 1.3 });
const H_FOLLOW = walk([[-2.82, 11.6], [-2.55, 11.95], [-2.12, 12.3], [-2.02, 12.62], H_FREEZE], TR1, TR2, 'sneak', { ...MAG_DOWN, armR: { ik: [-0.14, 0.75, 0.3], pole: [-0.9, 0.2, -0.3] }, chest: [30, 0, 0], neck: [14, 0, 0], head: [16, 0, 0], expr: 'deducing' }, { accel: 0.15, step: 0.9 });
const holmesSegs = [
  // last week: beside the basket he jailed it under, very pleased with himself
  [-9, (t) => {
    const dust2 = Math.sin(t * 24) * 0.04 * pulse(t, T('jail', 0.55), T('jail', 0.6), TE('jail') - 0.2, TE('jail'));
    return STAND([H_JAIL[0], 0, H_JAIL[1]], 88, { chest: [-4, 0, 0], head: [8, 0, 4], expr: 'smug',
      ...(dust2 ? { armL: { ik: [0.05 + dust2, 1.0, 0.3], pole: [0.9, 0.3, -0.3] }, armR: { ik: [-0.05 + dust2, 1.0, 0.3], pole: [-0.9, 0.3, -0.3] } } : {}) });
  }],
  // this morning: in the back door, thrilled, bouncing on his toes
  [C1, (t) => {
    const hop = Math.abs(Math.sin((t - H_IN) * 9)) * 0.05 * (t > H_IN + 0.2 ? 1 : 0);
    return STAND([H_DOOR[0], hop, H_DOOR[1]], 0, { armR: { ik: [-0.05, 1.32, 0.28], pole: [-0.9, -0.3, -0.3] }, armL: { ik: [0.05, 1.32, 0.28], pole: [0.9, -0.3, -0.3] }, chest: [-6, 0, 0], head: [-8, 0, 6 * Math.sin(t * 3)], expr: 'happy' });
  }, 0],
  [TR0, H_TRAIL, 0.3],
  [TR1, H_FOLLOW, 0.3],
  // the dog didn't bark: he freezes, then the bubble, then he taps his temple
  [TR2, (t) => {
    const tap = pulse(t, T('knew') + 0.1, T('knew') + 0.35, TE('knew') - 0.2, TE('knew') + 0.1);
    const P = STAND([H_FREEZE[0], 0, H_FREEZE[1]], lerp(yawTo(H_FREEZE, DOG_K), -35, ez(t, T('silver') - 0.2, T('silver') + 0.3)), { chest: [4, 0, 0], ...MAG_DOWN,
      expr: t < T('silver') ? 'surprised' : t < T('knew') ? 'thinking' : 'smug' });
    if (tap > 0.02) Object.assign(P, { armR: { ik: [-0.13, 0.15, 0.03], space: 'headJ', pole: [-0.9, -0.4, -0.3] }, aimR: { finger: [0, 1, 0], palm: [-1, 0, 0] }, head: [0, 0, -6 * tap] });
    return P;
  }, 0.25],
  // a step aside to let the dog out; (off camera) after it to the living room, where the dog licks his face
  [ASIDE0, walk([H_FREEZE, H_ASIDE], ASIDE0, ASIDE0 + 0.45, 'walk', { ...H_ARMS, expr: 'smug' }, { endYaw: 60, step: 1.0 }), 0.25],
  [H_TOLICK0, walk([[-2.55, 9.95], H_LICK], H_TOLICK0, H_TOLICK1, 'walk', { ...H_ARMS, expr: 'deducing' }, { endYaw: 0, step: 1.2 }), 0],
  [H_TOLICK1, (t) => KNEEL([H_LICK[0], 0, H_LICK[1]], 0, { chest: [16, 0, 0], head: [10, 0, 8 * Math.sin(t * 6)], armL: { ik: [0.18, 0.62, 0.28], pole: [0.9, 0.2, -0.3] }, armR: { ik: [-0.18, 0.62, 0.28], pole: [-0.9, 0.2, -0.3] },
    expr: t > T('never') + 0.15 ? 'shy' : 'neutral' }), 0.3],
  // out of the back door to the board: his own photo goes up
  [HOUT0, walk([H_LICK, [-2.05, 8.7], [-1.95, 7.65], [-1.2, 7.3], H_PIN], HOUT0, HOUT1, 'walk', { ...H_ARMS, armR: { ik: [-0.1, 1.05, 0.3], pole: [-0.9, 0.2, -0.3] }, expr: 'deducing' }, { endYaw: 0, step: 1.5 }), 0.3],
  [HOUT1, (t) => {
    const reach = pulse(t, PIN_H - 0.35, PIN_H, PIN_H + 0.25, PIN_H + 0.6);
    const P = STAND([H_PIN[0], 0, H_PIN[1]], 0, { chest: [6 * reach, 0, 0], expr: t > PIN_H + 0.3 ? 'thinking' : 'deducing' });
    if (reach > 0.01) { const r = toLocal([H_PIN[0], 0, H_PIN[1]], 0, PIN(1)), rest = [-0.1, 1.05, 0.3]; Object.assign(P, { armR: { ik: mix3(rest, r, reach), pole: [-0.9, -0.2, -0.3] }, aimR: { finger: [0, 0.4, 1], palm: [0, 0, 1] } }); }
    else Object.assign(P, { armR: { ik: [-0.1, 1.05, 0.3], pole: [-0.9, 0.2, -0.3] } });
    return P;
  }, 0.25],
  // he thinks about it for a very long time
  [SIT0, walk([H_PIN, STOOL], SIT0, SIT1, 'walk', { ...H_ARMS, expr: 'thinking' }, { endYaw: 0, step: 1.0 }), 0.25],
  [SIT1, (t) => CHAIR_SIT([STOOL[0], 0, STOOL[1]], 0, 0.5, { chest: [14, 0, 0], neck: [6, 0, 0], head: [-4, 0, 4],
    armR: { ik: [-0.04, 0.12, 0.07], space: 'headJ', pole: [-0.9, -0.6, 0.2] }, aimR: { finger: [0, 1, 0.2], palm: [0, 0, 1] }, armL: { ik: [0.16, 0.66, 0.34], pole: [0.9, 0.2, -0.3] },
    expr: t > TE('long') - 0.6 ? 'bored' : 'thinking' }), 0.4],
  // back in, along the trail to its end: the dog's bed
  [HIN0, walk([STOOL, [-1.4, 7.25], [-1.95, 7.75], [-2.0, 8.8], [-2.0, 12.3], [-2.2, 12.95], H_BED], HIN0, HIN1, 'walk', { ...H_ARMS, ...MAG_DOWN, chest: [14, 0, 0], expr: 'deducing' }, { accel: 0.12, step: 1.6, endYaw: yawTo(H_BED, BED) }), 0.3],
  [HIN1, (t) => {
    const yaw = yawTo(H_BED, BED);
    const ex = t < T('agents') ? (t > T('asleep', 0.5) ? 'surprised' : 'deducing') : t < TE('agents') - 0.6 ? 'thinking' : 'smug';
    return STAND([H_BED[0], 0, H_BED[1]], yaw, { chest: [8, 0, 0], ...(t > T('agents') ? H_ARMS : MAG_DOWN), expr: t > FB1 ? 'surprised' : ex });
  }, 0.3],
  // the chase
  [H_RUN0, walk([H_BED, [-2.05, 12.45], [-2.0, 8.0], [-2.3, 6.0], [-2.75, 3.5], [-2.62, 1.7]], H_RUN0, LEAP0, 'run', { expr: 'wild' }, { accel: 0.08, step: 1.9 }), 0.25],
  // Reichenbach: a flying leap over the vacuum, into the pond
  [LEAP0, (t) => {
    const u = ramp(t, LEAP0, LEAP1), xz = mix3([-2.62, 0, 1.7], [SPLASH_AT[0], 0, SPLASH_AT[1]], u);
    return { pos: [xz[0], 0.75 * Math.sin(Math.PI * u) - 0.35 * u * u, xz[2]], yaw: 180, pitch: 70 * ez(t, LEAP0, LEAP0 + 0.3), chest: [10, 0, 0], head: [-30, 0, 0],
      armR: { ik: [-0.12, 1.95, 0.35], pole: [-0.9, 0.2, -0.3] }, armL: { ik: [0.12, 1.95, 0.35], pole: [0.9, 0.2, -0.3] }, hipL: [10, 0, 0], hipR: [-10, 0, 0], kneeL: 30, kneeR: 10, expr: 'wild' };
  }, 0],
  // three minutes later: at the back door, in your bathrobe and a fake moustache, dripping, dignified
  [BACK - 0.3, (t) => {
    const shiver = Math.sin(t * 40) * 1.6, jump = pulse(t, JUMP, JUMP + 0.12, JUMP + 0.3, JUMP + 0.55, ease.cubicOut);
    return STAND([H_ROBE[0], 0.18 * jump, H_ROBE[1]], 180 + (t > JUMP ? 25 * ez(t, JUMP, JUMP + 0.3) : 0), { chest: [-8 + shiver * 0.5, shiver, 0], head: [-10, 0, 0],
      armR: { ik: [-0.05, 1.12, 0.22], pole: [-0.9, 0.3, -0.3] }, armL: { ik: [0.05, 1.12, 0.2], pole: [0.9, 0.3, -0.3] }, expr: t > JUMP ? (t > JUMP + 0.6 ? 'bored' : 'surprised') : 'smug' });
  }, 0],
  // and the dog's photo goes up next to the vacuum's; his own comes down
  [HFILE0, walk([H_ROBE, [-1.35, 7.15], H_FILE], HFILE0, HFILE1, 'walk', { armR: { ik: [-0.1, 1.05, 0.3], pole: [-0.9, 0.2, -0.3] }, armL: { ik: [0.12, 1.0, 0.3], pole: [0.9, 0.2, -0.3] }, expr: 'bored' }, { endYaw: 0, step: 1.2 }), 0.3],
  [HFILE1, (t) => {
    const pos = [H_FILE[0], 0, H_FILE[1]];
    const un = pulse(t, UNPIN - 0.3, UNPIN, UNPIN + 0.08, UNPIN + 0.3), pin = pulse(t, PIN_D - 0.28, PIN_D, PIN_D + 0.15, PIN_D + 0.5);
    const restR = [-0.1, 1.05, 0.3], restL = [0.12, 1.0, 0.3];
    return STAND(pos, 0, { chest: [4 + 8 * Math.max(un, pin), 0, 0], expr: t > PIN_D + 0.2 ? 'smug' : 'deducing',
      armL: { ik: mix3(restL, toLocal(pos, 0, PIN(1)), Math.max(un, pin)), pole: [0.9, -0.2, -0.3] }, armR: { ik: restR, pole: [-0.9, 0.2, -0.3] } });
  }, 0.25],
];

// ------------------------------------------------------------------ YOU
const youSegs = [
  [-9, () => YSTAND([-6, 0, 11], 90)],
  // this morning: on your knees, you lift the basket. Nothing.
  [C1, (t) => {
    const up = ez(t, LIFTB0, LIFTB1, ease.cubicInOut);
    const pos = [Y_LIFT[0], 0, Y_LIFT[1]];
    return KNEEL(pos, 0, { chest: [34 - 26 * up, 0, 0], neck: [10, 0, 0], head: [12 - 4 * up, t > T('gone') ? -18 * ez(t, T('gone'), T('gone') + 0.4) * (1 - ez(t, T('thrilled'), T('thrilled') + 0.4)) : 0, 0],
      armL: { ik: [0.24, lerp(0.32, 0.98, up), lerp(0.5, 0.36, up)], pole: [0.9, 0.2, -0.3] }, armR: { ik: [-0.24, lerp(0.32, 0.98, up), lerp(0.5, 0.36, up)], pole: [-0.9, 0.2, -0.3] },
      expr: t < LIFTB1 + 0.1 ? 'tired' : t < T('thrilled') ? 'wide' : 'dazed' });
  }, 0],
  // the splash, from across the pond
  [T('pond'), (t) => YSTAND([Y_POND[0], 0, Y_POND[1]], yawTo(Y_POND, SPLASH_AT), { chest: [4, 0, 0],
    ...(t > LEAP1 ? { armL: { ik: [0.06, 1.38, 0.2], pole: [0.9, 0.3, -0.3] }, armR: { ik: [-0.06, 1.38, 0.2], pole: [-0.9, 0.3, -0.3] } } : {}), expr: t > LEAP1 - 0.1 ? 'wide' : 'confused' }), 0],
  // the bathrobe: laughing on the patio
  [BACK - 0.3, (t) => {
    const lol = Math.sin(t * 16) * pulse(t, JUMP + 0.1, JUMP + 0.3, TE('file'), TE('file') + 0.3);
    return YSTAND([Y_PATIO[0], 0, Y_PATIO[1]], 142, { chest: [10 + 6 * lol, 0, 0], head: [-6 + 4 * lol, 0, 0], armL: { ik: [0.06, 0.95, 0.22], pole: [0.9, 0.3, -0.3] }, armR: { ik: [-0.08, 1.38, 0.2], pole: [-0.9, 0.3, -0.3] },
      expr: t > JUMP ? 'laugh' : 'cute' });
  }, 0],
];

// ------------------------------------------------------------------ the mailman and the neighbour
const mailPose = (t) => {
  const jump = pulse(t, BARK1, BARK1 + 0.1, BARK1 + 0.25, BARK1 + 0.45, ease.cubicOut), go = ez(t, BARK2 - 0.2, BARK2 + 0.6);
  const P = { pos: [MAIL[0] - 1.4 * go, 0.12 * jump, MAIL[1] - 0.6 * go], yaw: lerp(0, -110, ez(t, BARK2 - 0.3, BARK2)), armR: { ik: [-0.1, 1.0, 0.3], pole: [-0.9, 0.3, -0.3] }, armL: { ik: [0.12, 1.0, 0.3], pole: [0.9, 0.3, -0.3] }, expr: t > BARK1 ? 'shocked' : 'nervous' };
  if (t > BARK1) Object.assign(P, { armR: { ik: [-0.15, 1.45, 0.15], pole: [-0.9, 0.3, -0.3] }, armL: { ik: [0.15, 1.45, 0.15], pole: [0.9, 0.3, -0.3] } });
  if (go > 0) Object.assign(P, walkParts(go * 6, 'run', Math.min(1, go * 4)));
  return P;
};
const nbPose = (t) => {
  const k = ez(t, BARK2, BARK2 + 0.2);
  const P = { pos: [NBR[0], 0, NBR[1]], yaw: -8, armL: { sh: [4, 0, 9], el: -14 }, armR: { sh: [4, 0, -9], el: -14 }, expr: t > BARK2 ? 'busted' : 'nervous' };
  if (k > 0.02) Object.assign(P, { seat: lerp(0.8, 0.33, k), hipL: [-12 * k, 0, 5], hipR: [-12 * k, 0, -5], kneeL: 100 * k, kneeR: 100 * k, ankleL: 45 * k, ankleR: 45 * k,
    armL: { ik: [0.03, 1.12, 0.3], pole: [0.9, -0.3, -0.3] }, armR: { ik: [-0.03, 1.12, 0.3], pole: [-0.9, -0.3, -0.3] }, head: [-12, 0, 0] });
  return P;
};

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut, CIO = ease.cubicInOut;
const MUG = (d) => add3(PH[0], [0, 0, -d]);
const D_MUG = 0.95;
// the chase camera: ahead of the vacuum, looking back at it (and at Holmes behind it)
const chaseEye = (t) => { const V = vacAt(t), a = V.yaw; return [V.x + Math.sin(a) * 1.75 + Math.cos(a) * 0.3, 0.55, V.z + Math.cos(a) * 1.75 - Math.sin(a) * 0.3]; };
const chaseLook = (t) => { const V = vacAt(t), a = V.yaw; return [V.x - Math.sin(a) * 0.9, 0.42, V.z - Math.cos(a) * 0.9]; };
const camKeys = [
  // the open: out of the vacuum's mugshot, back from the board, round and in through the back door
  { t: SEAM - DUR, eye: MUG(D_MUG), look: PH[0], fov: 40, stop: true },
  { t: 0.45, eye: MUG(D_MUG), look: PH[0], fov: 40, stop: true },
  { t: 2.1, eye: [-0.6, 1.38, 5.15], look: [-0.62, 1.32, 8.0], fov: 46, ease: S_ },
  { t: 2.9, eye: [-1.25, 1.3, 5.75], look: [-2.0, 1.05, 8.4], fov: 48 },
  { t: 3.6, eye: [-2.0, 1.15, 7.45], look: [-2.15, 0.85, 9.9], fov: 50 },
  { t: 4.3, eye: [-1.95, 0.98, 9.6], look: [-2.75, 0.45, 11.4], fov: 50 },
  // last week: the basket, the brick, the label; Holmes, proud
  { t: T('jail') - 0.1, eye: [-0.95, 1.15, 11.45], look: [-3.1, 1.05, 11.63], fov: 56, stop: true },
  { t: C1, eye: [-1.2, 1.12, 11.48], look: [-3.1, 1.0, 11.63], fov: 53, ease: S_ },
  // this morning (cut): a week of dust; YOU lifts the basket
  { t: C1 + 0.001, eye: [-1.1, 0.9, 11.95], look: [-3.0, 0.8, 11.32], fov: 54, stop: true },
  { t: LIFTB1 + 0.1, eye: [-1.15, 0.95, 11.9], look: [-3.0, 0.88, 11.3], fov: 54, ease: S_ },
  // the brick on the floor, paw prints; the dock, empty
  { t: T('gone') + 0.25, eye: [-2.05, 0.42, 10.75], look: [-2.55, 0.06, 11.35], fov: 44, ease: CIO },
  { t: T('gone', 0.6), eye: [-2.45, 0.38, 11.45], look: [-3.0, 0.1, 12.2], fov: 44, ease: CIO },
  { t: TE('gone') + 0.1, eye: [-2.5, 0.4, 11.5], look: [-3.0, 0.12, 12.2], fov: 43, ease: S_ },
  // thrilled: whip round to the back door
  { t: T('thrilled') + 0.3, eye: [-2.45, 1.12, 10.75], look: [-2.0, 1.28, 8.6], fov: 44, ease: CIO },
  { t: TE('thrilled'), eye: [-2.42, 1.1, 10.5], look: [-2.0, 1.25, 8.7], fov: 43, ease: S_ },
  // the trail: down on the floor, the stripe through the dust, Holmes and the magnifier
  // from the kitchen doorway: the stripe, and Holmes coming along it with the magnifier
  { t: TR1 + 0.25, eye: [-2.0, 1.9, 13.2], look: [-2.6, 0.5, 11.8], fov: 54, ease: CIO },
  { t: TR2 - 0.6, eye: [-1.75, 1.85, 14.0], look: [-2.15, 0.45, 12.4], fov: 52, ease: S_ },
  // and the dog didn't bark: the dog yawns in front, Holmes freezes in the doorway behind it
  { t: T('nobark') + 0.35, eye: [-3.2, 0.78, 14.2], look: [-2.35, 0.98, 12.9], fov: 62, ease: CIO },
  { t: TE('nobark') + 0.05, eye: [-3.18, 0.8, 14.18], look: [-2.35, 1.0, 12.9], fov: 61, ease: S_ },
  // Holmes turns to us, and the bubble
  { t: T('silver') + 0.45, eye: [-3.15, 1.35, 14.2], look: [-1.9, 1.18, 12.9], fov: 54, ease: CIO },
  { t: TE('silver'), eye: [-3.12, 1.37, 14.18], look: [-1.9, 1.2, 12.9], fov: 53, ease: S_ },
  { t: T('knew') + 0.35, eye: [-2.7, 1.62, 13.6], look: () => add3(hHead(), [0, -0.12, 0]), fov: 44, ease: CIO },
  // the dog runs off; through the kitchen doorway, back to the back door
  { t: TE('knew') - 0.15, eye: [-2.15, 1.35, 13.4], look: [-2.0, 1.0, 10.0], fov: 48, ease: S_ },
  { t: TE('knew') + 0.25, eye: [-2.0, 1.25, 12.6], look: [-2.0, 0.9, 9.0], fov: 48 },
  { t: T('mail') - 0.05, eye: [-2.0, 0.78, 10.0], look: [-2.05, 0.92, 6.8], fov: 46 },
  { t: TE('nb') + 0.05, eye: [-1.95, 0.8, 9.9], look: [-1.95, 0.9, 6.7], fov: 45, ease: S_ },
  // it never barks at Holmes
  { t: T('never') + 0.25, eye: [-1.62, 1.12, 10.85], look: [-2.3, 0.85, 9.3], fov: 46, ease: CIO },
  { t: TE('never') - 0.05, eye: [-1.65, 1.12, 10.8], look: [-2.3, 0.86, 9.3], fov: 45, ease: S_ },
  // out of the back door ahead of him, round to the board
  { t: OUT0, eye: [-1.8, 1.25, 9.25], look: [-2.0, 1.15, 6.5], fov: 50 },
  { t: T('suspect') + 0.45, eye: [-1.9, 1.4, 6.6], look: [-1.0, 1.3, 7.95], fov: 48 },
  { t: PIN_H - 0.1, eye: [-1.55, 1.42, 6.0], look: [-0.6, 1.35, 7.95], fov: 46, ease: S_ },
  { t: TE('suspect'), eye: [-1.5, 1.42, 6.1], look: [-0.6, 1.35, 7.95], fov: 45, ease: S_ },
  // a very long time: over his shoulder, his own face on the board
  { t: SIT1 + 0.2, eye: [-0.92, 1.62, 5.85], look: [-0.62, 1.28, 8.0], fov: 44, ease: CIO },
  { t: HIN0, eye: [-0.9, 1.6, 6.0], look: [-0.62, 1.28, 8.0], fov: 43, ease: S_ },
  // back in, along the trail to the dog's bed
  { t: HIN0 + 0.55, eye: [-2.1, 1.2, 7.2], look: [-2.1, 0.95, 9.5], fov: 50 },
  { t: HIN0 + 1.05, eye: [-2.1, 1.05, 9.6], look: [-2.05, 0.7, 12.5], fov: 50 },
  { t: HIN0 + 1.45, eye: [-2.0, 0.9, 11.9], look: [-2.0, 0.55, 13.6], fov: 50 },
  { t: HIN0 + 1.9, eye: [-2.05, 0.7, 12.75], look: [-3.2, 0.25, 13.1], fov: 50 },
  { t: T('bed', 0.95), eye: [-2.5, 0.55, 12.8], look: [-3.62, 0.15, 13.15], fov: 48, ease: S_ },
  // fast asleep, together
  { t: T('asleep') + 0.55, eye: [-3.05, 0.42, 12.72], look: [-3.75, 0.16, 13.16], fov: 42, ease: CIO },
  { t: TE('asleep') + 0.05, eye: [-3.1, 0.4, 12.75], look: [-3.75, 0.16, 13.16], fov: 41, ease: S_ },
  // he had agents: Holmes and the bubble, from beside the bed
  { t: T('agents') + 0.45, eye: [-4.05, 0.8, 13.78], look: [-2.6, 1.15, 13.35], fov: 60, ease: CIO },
  { t: FB0, eye: [-4.0, 0.82, 13.78], look: [-2.6, 1.17, 13.35], fov: 59, ease: S_ },
  // every night (cut): the dog drops crumbs, the vacuum eats the evidence
  { t: FB0 + 0.001, eye: [-1.55, 0.62, 12.75], look: [-2.85, 0.3, 13.42], fov: 54, stop: true },
  { t: VFB0, eye: [-1.6, 0.6, 12.78], look: [-2.85, 0.28, 13.42], fov: 53, ease: S_ },
  { t: FB1, eye: [-1.7, 0.55, 12.82], look: [-2.8, 0.22, 13.4], fov: 50, ease: S_ },
  // partners (cut): Holmes's view of the two of them
  { t: FB1 + 0.001, eye: [-2.6, 0.7, 12.9], look: [-3.75, 0.25, 13.15], fov: 44, stop: true },
  { t: V_RUN0, eye: [-2.65, 0.66, 12.9], look: [-3.72, 0.24, 13.15], fov: 42, ease: S_ },
  // the run: it shoots past, into the living room; the camera turns and gives chase
  { t: V_RUN0 + 0.55, eye: [-2.35, 0.6, 12.7], look: (t) => vacP(t), fov: 50 },
  { t: V_RUN0 + 1.0, eye: [-2.0, 0.62, 12.2], look: (t) => vacP(t), fov: 52 },
  { t: V_RUN0 + 1.6, eye: chaseEye, look: chaseLook, fov: 54 },
  { t: T('pond'), eye: chaseEye, look: chaseLook, fov: 54 },
  { t: V_RUN1 - 0.5, eye: chaseEye, look: chaseLook, fov: 54 },
  // robot vacuums stop at edges
  { t: V_RUN1 + 0.1, eye: [-1.75, 0.3, 1.6], look: [-2.6, 0.18, 0.85], fov: 46, ease: S_ },
  { t: LEAP0 - 0.45, eye: [-1.8, 0.32, 1.65], look: [-2.6, 0.2, 0.9], fov: 45, ease: S_ },
  // Holmes doesn't
  { t: LEAP0 + 0.1, eye: [-3.75, 1.3, 3.5], look: [-2.55, 0.45, 0.15], fov: 50, ease: CIO },
  { t: T('dead') - 0.3, eye: [-3.7, 1.32, 3.4], look: [-2.55, 0.4, 0.05], fov: 49, ease: S_ },
  // the world thought he was dead: ripples, a hat
  { t: T('dead') + 0.5, eye: [-2.35, 1.85, 1.35], look: [-2.58, 0.05, -0.35], fov: 44, ease: CIO },
  { t: BACK - 0.35, eye: [-2.3, 1.95, 1.45], look: [-2.6, 0.08, -0.35], fov: 46, ease: S_ },
  // three minutes later: the back door
  { t: BACK + 0.4, eye: [-1.8, 1.3, 4.8], look: [-1.66, 1.3, 7.25], fov: 46, ease: CIO },
  { t: TE('yours') - 0.3, eye: [-1.82, 1.3, 4.9], look: [-1.66, 1.28, 7.25], fov: 45, ease: S_ },
  // the dog barks: wider, Holmes, the dog in the doorway, YOU laughing
  { t: JUMP + 0.1, eye: [-2.3, 1.2, 4.3], look: [-2.25, 1.0, 7.4], fov: 52, ease: CIO },
  { t: TE('barked') + 0.1, eye: [-2.3, 1.2, 4.4], look: [-2.25, 1.0, 7.4], fov: 51, ease: S_ },
  // the board: two mugshots
  { t: UNPIN - 0.15, eye: [0.3, 1.45, 6.1], look: [-0.68, 1.34, 7.95], fov: 46, ease: CIO },
  { t: T('loop') - 0.1, eye: [0.22, 1.44, 6.2], look: [-0.62, 1.34, 7.95], fov: 45, ease: S_ },
  // because now: into the vacuum's mugshot
  { t: SEAM, eye: MUG(D_MUG), look: PH[0], fov: 40, ease: ease.cubicIn },
];
const rig = new Rig(camKeys, { hand: [[-3, 0.0012], [DUR + 3, 0.0012]], shakes: [[LEAP1, 0.03, 0.5]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 600);
const AP = [[-1, 0], [0.45, 0], [2.0, 4], [3.6, 3], [T('jail'), 8], [C1, 9], [T('thrilled'), 5], [TR1, 9], [T('nobark'), 6], [T('silver'), 5], [T('mail'), 6], [T('never'), 7], [OUT0, 3], [PIN_H, 5],
  [SIT1, 6], [HIN0, 3], [T('bed'), 8], [T('asleep'), 10], [T('agents'), 5], [FB0, 9], [FB1, 8], [V_RUN0 + 1, 3], [V_RUN1, 9], [LEAP0, 4], [T('dead'), 6], [BACK, 5], [UNPIN, 4], [SEAM - 0.4, 0]];
function lensAt(t, cs) { return { focus: cs.dist, ap: keyed(t, AP) }; }

// ------------------------------------------------------------------ light & grade
const flashNow = (t) => t >= FB0 && t < FB1;
const outside = (t) => t < 3.55 || (t > OUT0 + 0.3 && t < HIN0 + 0.75) || t > V_RUN0 + 2.4;
const ENV_KEYS = [
  [-2, 'day'], [3.3, 'day'], [3.65, 'indoor'], [OUT0 + 0.2, 'indoor'], [OUT0 + 0.5, 'day'], [HIN0 + 0.6, 'day'], [HIN0 + 0.9, 'indoor'],
  [FB0 - 0.01, 'indoor'], [FB0, 'moon'], [FB1 - 0.01, 'moon'], [FB1, 'indoor'], [V_RUN0 + 2.1, 'indoor'], [V_RUN0 + 2.5, 'day'], [DUR + 2, 'day'],
];
const SUN = (t) => (flashNow(t) ? [0.4, 0.55, -0.73] : [0.32, 0.61, -0.73]);
const G = {
  day: { bloom: 0.22, thr: 1.3, expo: 1.0, sat: 1.08, con: 1.05, vig: 0.22, lift: [0.008, 0.01, 0.03], gain: [1.02, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] },
  indoor: { bloom: 0.3, thr: 1.2, expo: 1.06, sat: 1.06, con: 1.06, vig: 0.3, lift: [0.01, 0.006, 0.02], gain: [1.05, 1.0, 0.94], fade: 0, fadeCol: [0, 0, 0] },
  past: { bloom: 0.32, thr: 1.15, expo: 1.06, sat: 0.72, con: 1.04, vig: 0.42, lift: [0.03, 0.02, 0.0], gain: [1.08, 1.0, 0.86], fade: 0, fadeCol: [0, 0, 0] },
  night: { bloom: 0.5, thr: 0.95, expo: 1.1, sat: 0.95, con: 1.1, vig: 0.45, lift: [0.0, 0.01, 0.045], gain: [0.94, 0.97, 1.1], fade: 0, fadeCol: [0, 0, 0] },
  flashW: { bloom: 0.6, thr: 1.0, expo: 1.2, sat: 1.0, con: 1.0, vig: 0.1, lift: [0, 0, 0], gain: [1, 1, 1], fade: 0.9, fadeCol: [1, 1, 1] },
};
const GRADE_KEYS = [
  [-2, 'day'], [3.3, 'day'], [3.7, 'indoor'], [T('jail') - 0.2, 'indoor'], [T('jail') + 0.3, 'past'], [C1 - 0.1, 'past'], [C1, 'flashW'], [C1 + 0.3, 'indoor'],
  [OUT0 + 0.2, 'indoor'], [OUT0 + 0.55, 'day'], [HIN0 + 0.55, 'day'], [HIN0 + 0.9, 'indoor'],
  [FB0 - 0.1, 'indoor'], [FB0, 'flashW'], [FB0 + 0.3, 'night'], [FB1 - 0.1, 'night'], [FB1, 'flashW'], [FB1 + 0.3, 'indoor'],
  [V_RUN0 + 2.1, 'indoor'], [V_RUN0 + 2.5, 'day'], [DUR + 2, 'day'],
];
const RIMS = (t) => (flashNow(t) ? [[0.3, 0.45, -0.84], '#9db8ff', 1.0] : [[0.3, 0.5, -0.8], '#fff1d0', 0.9]);

// ------------------------------------------------------------------ seek(t)
const SHUTTER = 0.5 / FPS;
function seek(t0) {
  const t = t0 >= SEAM ? t0 - DUR : t0;
  const flash = flashNow(t);
  const lastWeek = t < C1;

  // ---- characters
  poseSeq(holmes, t, holmesSegs);
  poseSeq(you, t, youSegs);
  holmes.root.visible = !(t >= C1 && t < H_IN - 0.05) && !flash && !(t > LEAP1 + 0.04 && t < BACK - 0.35) && !(t > H_GONE0 && t < H_TOLICK0);
  you.root.visible = (t >= C1 && t < T('suspect')) || (t >= T('pond') && t < T('dead') + 0.2) || t >= BACK - 0.3;
  const robe = t >= BACK - 0.35;
  holmes.disguise(robe ? 'robe' : 'none');
  glass.visible = !robe && t >= TR0 && t < H_RUN0 && !(t > H_TOLICK0 && t < HIN0);
  pipe.visible = lastWeek;
  const lineup = t >= T('mail') - 0.6 && t < TE('nb') + 0.5;
  mailman.root.visible = neighbor.root.visible = lineup;
  if (lineup) { applyPose(mailman, mailPose(t)); applyPose(neighbor, nbPose(t)); }

  // the dog
  const D = dogAt(t);
  dog.g.visible = D.vis;
  dog.g.position.set(D.x, D.bob + (D.lie > 0 && Math.hypot(D.x - BED[0], D.z - BED[1]) < 0.5 ? 0.05 : 0), D.z); dog.g.rotation.set(0, deg(D.yaw), 0);
  dog.set(t, D);

  // ---- the set
  nb.tent.g.visible = true;
  home.door.rotation.y = deg(100);                         // the back door stands open all film
  // the board: the vacuum; then Holmes himself; then (his photo down) the dog
  board.set(lastWeek ? ['vac', 'dog', ''] : t < PIN_H ? ['vac', '', ''] : t < UNPIN ? ['vac', 'holmes', ''] : t < PIN_D ? ['vac', null, ''] : ['vac', 'dog', '']);
  dust.visible = !lastWeek && !flash;
  place(dock.g, [DOCK[0], 0, DOCK[1]], [0, Math.PI, 0]);
  place(bed, [BED[0], 0, BED[1]], [0, 0.15, 0]); place(bowl, [BOWL[0], 0, BOWL[1]], [0, -0.3, 0]);
  place(stool, [STOOL[0], 0, STOOL[1]]);
  bed.matrixAutoUpdate = bowl.matrixAutoUpdate = stool.matrixAutoUpdate = false;

  // the vacuum
  const V = vacAt(t);
  vac.g.visible = true;
  place(vac.g, [V.x, V.y, V.z], [V.lean, V.yaw, 0]);
  const asleep = !lastWeek && t < V_RUN0 && !(V.wake > 0.5) && !flash;
  vac.ledM.emissiveIntensity = asleep ? 0.3 + 1.1 * (0.5 + 0.5 * Math.sin(t * 2.2)) : flash ? 1.4 : 1.2;
  for (const e of vac.eyes) e.scale.y = asleep ? 0.004 : 0.02;

  // the basket: over the vacuum last week; this morning, lifted off nothing
  basket.g.visible = true;
  if (lastWeek) place(basket.g, [JAIL[0], 0, JAIL[1]], [0, Math.PI, 0]);
  else if (t < LIFTB0 || t >= T('suspect')) place(basket.g, t < LIFTB0 ? [JAIL[0], 0, JAIL[1]] : [-3.45, 0, 10.95], [0, Math.PI + (t < LIFTB0 ? 0 : 0.5), 0]);
  else { const hl = wpos(you.parts.armL.hand), hr = wpos(you.parts.armR.hand), mid = mix3(hl, hr, 0.5); place(basket.g, add3(mid, [0, -basket.Hh - 0.02, 0.0]), [0, Math.PI, 0]); }
  basket.brick.visible = lastWeek;
  brick.matrixAutoUpdate = false;
  brick.visible = !lastWeek && !flash;
  place(brick, [BRICK_AT[0], 0.05, BRICK_AT[1]], [Math.PI / 2, 0.6, 0]);

  // crumbs (the flashback): out of the dog's mouth, onto the floor, into the vacuum
  crumbs.g.visible = flash;
  if (flash) {
    crumbs.g.position.set(CRUMB_AT[0], 0, CRUMB_AT[1]);
    const mouth = wpos(dog.head, [0, 0.02, 0.15]);
    crumbs.bits.forEach((b, i) => {
      const ta = T('crumbs') + 0.15 + i * 0.09, u = ez(t, ta, ta + 0.28, ease.sineIn ?? ease.sineInOut);
      const h3 = CRUMB_HOME[i], hw = [CRUMB_AT[0] + h3[0], h3[1], CRUMB_AT[1] + h3[2]];
      b.visible = t >= ta && t < CRUMB_EAT[i];
      const p = mix3(mouth, hw, u);
      b.position.set(p[0] - CRUMB_AT[0], p[1], p[2] - CRUMB_AT[1]);
    });
  }

  // the mailman's letters: in his hand, then all over the patio
  letters.visible = lineup;
  if (lineup) {
    const fall = ez(t, BARK1 + 0.05, BARK1 + 0.4, ease.cubicIn);
    if (fall <= 0) attach(letters, mailman.parts.armR.hand, [-0.06, -0.04, 0.06], [0.1, 0, 0.1]);
    else place(letters, mix3(wpos(mailman.parts.armR.hand), [MAIL[0] + 0.15, 0.012, MAIL[1] + 0.2], fall), [-Math.PI / 2 * fall, 0.4, 0.3 * fall]);
  }

  // the photo cards: his own, carried out to the board; later, the dog's to pin up and his own taken down
  cardR.visible = cardL.visible = false;
  if (t > HOUT0 && t < PIN_H) attach(cardR, holmes.parts.armR.hand, [0, -0.1, 0.04], [Math.PI / 2, 0, 0]);
  if (t > UNPIN && t < PIN_D) attach(cardL, holmes.parts.armL.hand, [0, -0.1, 0.04], [Math.PI / 2, 0, 0]);

  // the moustache, the floating hat, the ripples
  moust.visible = robe && holmes.root.visible;
  if (moust.visible) attach(moust, holmes.parts.headJ, [0, 0.052, 0.112], [0, 0, 0], 1.1);
  hatFloat.visible = t > LEAP1 + 0.25 && t < BACK - 0.3;
  if (hatFloat.visible) { const bob = Math.sin(t * 2.2) * 0.012; hatFloat.position.set(SPLASH_AT[0] + 0.18 + 0.05 * Math.sin(t * 0.7), 0.09 + bob, SPLASH_AT[1] - 0.05); hatFloat.rotation.set(0.1 * Math.sin(t * 1.7), t * 0.3, 0.08 * Math.cos(t * 2.1)); }
  ripples.g.visible = t > LEAP1 && t < BACK;
  if (ripples.g.visible) { ripples.g.position.set(SPLASH_AT[0], 0.056, SPLASH_AT[1]); ripples.set(t - LEAP1); }

  // ---- camera
  const cs = rig.at(t);
  camera.position.set(...cs.eye); camera.up.set(0, 1, 0); camera.lookAt(...cs.look);
  camera.fov = cs.fov;
  if (window.__camOverride) { const o = window.__camOverride; camera.position.set(...o.eye); camera.lookAt(...o.look); camera.fov = o.fov; }
  camera.near = (t < 0.9 || t > T('loop')) ? 0.01 : 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);

  // ---- bubbles
  bh.m.visible = false;
  const B = bubbleAt(t);
  if (B) {
    const c = bubC(B, t);
    const sc = bubSize(B, c) * Math.min(spring(t, B.t0, { freq: 2.6, damp: 0.42 }), 1.2) * (1 - ez(t, B.t1 - 0.25, B.t1, ease.cubicIn));
    bh.m.visible = sc > 0.01; bh.m.position.set(...c); bh.m.scale.setScalar(Math.max(sc, 0.001)); bh.m.quaternion.copy(camera.quaternion);
    bh.draw(t - B.t0, B.kind);
  }

  // ---- icons
  for (const k of Object.keys(icon)) icon[k].visible = false;
  const pop = (k, p, t0, t1, s = 1) => { if (t < t0 || t > t1) return; const m = icon[k]; m.visible = true; m.position.set(...p); const dd = Math.hypot(...sub3(p, camera.position.toArray())); const sc = Math.min(spring(t, t0, { freq: 3, damp: 0.4 }), 1.25) * (1 - ez(t, t1 - 0.18, t1)) * s * clamp(dd / 2.0, 0.8, 2.4); m.scale.setScalar(Math.max(sc, 0.001)); };
  const dogHead = () => wpos(dog.head, [0, 0.12, 0.05]);
  pop('q', add3(yHead(), [-0.12, 0.3, 0.05]), LIFTB1 + 0.1, TE('empty') + 0.2, 0.42);
  pop('heart', add3(hHead(), [0.18, 0.3, -0.05]), T('thrilled') + 0.1, TE('thrilled') + 0.15, 0.42);
  pop('heart2', add3(hHead(), [-0.16, 0.26, -0.05]), T('thrilled') + 0.35, TE('thrilled') + 0.15, 0.32);
  pop('zzz', add3(dogHead(), [0.06, 0.18, 0]), T('nobark') + 0.1, TE('nobark') + 0.2, 0.35);
  pop('bang', add3(hHead(), [0.12, 0.3, 0]), T('nobark') + 0.15, TE('nobark') + 0.1, 0.4);
  pop('woof', add3(dogHead(), [0.1, 0.12, -0.3]), BARK1 - 0.05, BARK1 + 0.75, 0.55);
  pop('woof2', add3(dogHead(), [-0.12, 0.16, -0.3]), BARK2 - 0.05, BARK2 + 0.75, 0.55);
  pop('heart', add3(hHead(), [0.15, 0.25, 0.08]), T('never') + 0.3, TE('never') + 0.25, 0.35);
  if (t > SIT1 && t < HIN0) {
    const at = add3(hHead(), [0.02, 0.38, 0.08]);
    pop('clock', at, T('long') + 0.1, TE('long'), 0.4); pop('hand', add3(at, [0, 0, -0.01]), T('long') + 0.1, TE('long'), 0.4);
  }
  pop('zzz2', [BED[0] + 0.1, 0.45, BED[1] - 0.1], T('asleep') + 0.2, T('agents'), 0.32);
  pop('bang2', add3(hHead(), [0.1, 0.3, 0]), T('asleep', 0.5), T('agents') - 0.1, 0.4);
  if (flash) pop('sparkle', [CRUMB_AT[0] + 0.05, 0.35, CRUMB_AT[1] - 0.15], VFB1 - 0.1, FB1, 0.3);
  pop('bang3', add3(hHead(), [0.1, 0.3, 0]), FB1 + 0.05, V_RUN0, 0.4);
  pop('x', [EDGE[0], 0.5, EDGE[1] - 0.05], V_RUN1 + 0.05, LEAP0 - 0.1, 0.35);
  pop('woof3', add3(dogHead(), [0.0, 0.18, -0.3]), JUMP - 0.05, JUMP + 0.8, 0.5);
  pop('woof4', add3(dogHead(), [0.0, 0.18, -0.3]), PIN_D - 0.15, PIN_D + 0.6, 0.45);
  pop('q2', add3(dogHead(), [0.0, 0.2, -0.2]), BACK + 0.4, JUMP - 0.1, 0.35);
  pop('check', add3(PH[1], [0.16, 0.26, -0.1]), PIN_D + 0.05, T('loop'), 0.3);
  for (const k of Object.keys(icon)) if (icon[k].visible) icon[k].quaternion.copy(camera.quaternion);
  if (icon.hand.visible) icon.hand.rotateZ(-(t - T('long')) * 9);

  // ---- fx
  smoke.begin(); water.begin(); drips.begin(); dustFx.begin();
  if (pipe.visible) { const hy = holmes.root.rotation.y, sx = -0.16, sz = 0.05; emit(smoke, t, { t0: -5, rate: 1.1, life: 1.5, origin: () => wpos(pipe, [0, 0.01, 0.128]), vel: [sx * Math.cos(hy) + sz * Math.sin(hy), 0.26, -sx * Math.sin(hy) + sz * Math.cos(hy)], spread: 0.02, size: 0.022, grow: 2.2, seed: 2, wobble: 0.05 }); }
  // dust kicked up by the vacuum as it bolts
  if (t > V_RUN0 && t < V_RUN0 + 2.2) emit(dustFx, t, { t0: V_RUN0, t1: V_RUN0 + 1.8, rate: 14, life: 0.7, origin: (ts) => { const P = vacAt(ts); return [P.x, 0.05, P.z]; }, vel: [0, 0.25, 0], spread: 0.15, size: 0.04, grow: 2.0, seed: 5, wobble: 0.05 });
  // the splash
  if (t > LEAP1 - 0.05 && t < LEAP1 + 1.4) {
    splash(water, t, { t0: LEAP1, at: [SPLASH_AT[0], 0.06, SPLASH_AT[1]], n: 34, speed: 1.6, up: 4.2, size: 0.07, life: 1.3, seed: 7 });
    splash(water, t, { t0: LEAP1 + 0.05, at: [SPLASH_AT[0], 0.06, SPLASH_AT[1]], n: 20, speed: 0.6, up: 5.5, size: 0.09, life: 1.35, seed: 11 });
  }
  // dripping, in your bathrobe
  if (robe && holmes.root.visible) emit(drips, t, { t0: BACK - 0.4, rate: 9, life: 0.5, origin: (ts) => { const k = Math.sin(ts * 37) * 0.18; return wpos(holmes.root, [k, 0.45 + 0.4 * Math.abs(Math.cos(ts * 13)), 0.08]); }, vel: [0, -1.6, 0], spread: 0.04, size: 0.016, grow: 0.3, seed: 13, wobble: 0 });
  smoke.end(); water.end(); drips.end(); dustFx.end();
  water.avoid(cs.eye, 0.15, 0.3);

  // ---- light
  env.update(t, ENV_KEYS, { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.2, 26), sunDir: SUN(t) });
  prac.begin();
  if (flash) { prac.put([-2.2, 1.9, 13.0], '#aebcf0', 1.1, 5, 1); prac.put(wpos(vac.led, [0, 0.05, 0.05]), '#ff4030', 0.05, 0.6, 1.4); }
  if (asleep && t > T('bed')) prac.put(wpos(vac.led, [0, 0.05, 0.05]), '#ff4030', 0.04 * (0.5 + 0.5 * Math.sin(t * 2.2)), 0.6, 1.4);
  prac.end();
  home.porchBulb.material.color.setScalar(0.9);
  for (const l of nb.lamps) l.material.emissiveIntensity = 0;
  nb.winGlow.emissiveIntensity = flash ? 0.9 : 0;
  const [rd, rc, rk] = RIMS(t);
  setRim(camera, rd, rc, rk);

  return { ...cs, ...lensAt(t, cs), t, outside: outside(t) };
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
const FUNC = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'your', 'his', 'he', 'you', 'and', 'so', 'but', 'by', 'it', 'is', 'for', 'then', 'her', 'from', 'into', 'him', 'not', 'no', "it's", "he's", "can't", "didn't", "doesn't", 'has', 'had', 'with', 'every', 'one', 'that', 'never', 'just', 'last', 'there', 'like', 'back', 'two', 'three', 'very', 'fast', 'robot', 'old', 'dressed', 'came']);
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
const HOT = /criminal|record|moriarty|empty|gone|thrilled|trail|stripe|dust|bark|knew|thief|suspect|long|bed|asleep|agents|crumbs|evidence|partners|runs|waterfall|pond|edges|doesn't|dead|bookseller|fainted|bathrobe|barked|mugshots/i;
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
// stamps
const STAMPS = [
  [T('jail') - 0.1, C1 - 0.05, 'LAST WEEK', '#c9b48a'], [C1 + 0.12, TE('empty') + 0.1, 'THIS MORNING', '#ffd23f'],
  [T('long') + 0.35, TE('long') + 0.15, '3 HOURS LATER', '#ffd23f'], [FB0 + 0.12, FB1 - 0.05, 'EVERY NIGHT', '#9fc4ff'],
  [BACK + 0.1, T('yours') + 1.1, '3 MINUTES LATER', '#ffd23f'],
];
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
const CUTS = [C1, FB0, FB1, SEAM];
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
function travel(t) {
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look];
    for (const c of [holmes, you, mailman, neighbor]) if (c.root.visible) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
    if (dog.g.visible) ps.push(wpos(dog.head));
    ps.push(wpos(vac.g));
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
  drawStamp(tt); drawCaption(t);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 10); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { holmes: r(wpos(holmes.root)), you: r(wpos(you.root)), hHead: r(hHead()), yHead: r(yHead()), eye: r(camera.position.toArray()), vac: r(wpos(vac.g)) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
  cues: { C1, LIFTB0, LIFTB1, H_IN, TR0, TR1, TR2, DOGOUT0, DOGOUT1, BARK1, BARK2, DOGLICK1, HOUT0, HOUT1, PIN_H, SIT1, DOGBED1, HIN0, HIN1, FB0, VFB0, VFB1, FB1, V_RUN0, V_RUN1, H_RUN0, LEAP0, LEAP1, BACK, JUMP, UNPIN, PIN_D, SEAM },
};
window.__dbg = { seek, holmes, you, mailman, dog, neighbor, nb, home, wpos, headOf, T, TE, rig, camera, applyPose, THREE, scene, vac, basket, board, icon, PH, cues: window.__film.cues };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
