// IF SHERLOCK HOLMES LIVES IN YOUR BACKYARD, THINGS START TO GO MISSING — one continuous take.
// Every frame is seek(t), a pure function of time. The film is a loop: it opens by pulling out of the white
// beard of the garden gnome on the lawn, and ends by pushing into the same beard in Holmes's tent. The seam is
// that white. Past SEAM every value is taken at t - DUR.
// One world: the yard, the house (living room, kitchen), the tent. The camera travels between them through
// real openings (the living-room window, the back door, the kitchen doorway); the two flashbacks are the only
// cuts, each hidden in a white flash.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg, mesh, geo } from '../src/rig.js';
import { clamp, lerp, ramp, ez, pulse, ease, spring, keyed, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { PuffPool, emit } from '../film/lib/fx.js';
import { buildPerson, buildHolmesCast, buildYouCast, applyPose, poseBlend, walkParts, along, pathLen, tint } from '../film/lib/cast.js';
import { buildNeighborhood } from '../film/lib/sets.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post, gradeAt } from '../ep2/lib/look.js';
import { buildHome, makeIcon2, HOUSE } from '../ep2/lib/home.js';
import { buildDog, buildLetters, makeBackHome, makeIcon3 } from '../ep3/lib/props3.js';
import { buildVacuum, buildDock, buildSlipper, buildRemote, buildFlour, buildBasket, buildNailGun, buildVR, buildChess, buildCup, buildHeightChart, chalkOutline, grassPatch, makeIcon4 } from './lib/props4.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const yawTo = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const SEAM = DUR - 0.15;                         // inside the white of the beard: from here on the film is its own opening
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
nb.tent.g.position.set(...T_POS); nb.tent.g.scale.setScalar(1.4);   // roomy enough for three, and a camera at the door
const home = buildHome(nb.W);
const gnome = nb.gnome;
home.g.traverse((o) => { if (o.isMesh && o.geometry.type === 'BoxGeometry' && Math.abs(o.position.x - HOUSE.lwin.x) < 1e-3 && Math.abs(o.position.z - (HOUSE.z0 + HOUSE.wt / 2)) < 1e-3) o.visible = false; });
const BEARD = [0, 0.165, 0.045];

// fx
const fxRoot = new THREE.Group(); scene.add(fxRoot);
const smoke = new PuffPool(fxRoot, 50, '#d9d6cf', { outlineScale: 0.5 });
const flourFx = new PuffPool(fxRoot, 90, '#fbf8f0', { outlineScale: 0.35 });
const steam = new PuffPool(fxRoot, 20, '#f4f1ea', { outlineScale: 0.3 });

// cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
const you = buildYouCast(); scene.add(you.root);
const mailman = buildPerson({ name: 'mailman', style: 'uniform', top: '#3d5a8a', top2: '#2d4570', pants: '#2d3a55', skin: '#c98d68', hair: '#2a2018', hat: 'police', hatColor: '#3d5a8a', h: 0.98, mustache: true });
scene.add(mailman.root);
const dog = buildDog(scene);
const neighbor = buildPerson({ name: 'neighbor', style: 'shirt', top: '#f2c94c', top2: '#e0b13a', pants: '#4a5a7a', skin: '#efc6a6', hair: '#8a5a3a', hairStyle: 'curly', glasses: true, h: 1.0 });
scene.add(neighbor.root);
Object.assign(you.exprs, {
  dazed: { eye: [4.2, 5.6], lid: 0.62, brow: [13, -6, 13, -6], mouth: 'squiggle', circles: true, messy: true },
  yawn: { closed: true, brow: [17, -5, 17, -5], mouth: 'yawn', circles: true },
  tired: { eye: [4.2, 5.6], lid: 0.5, brow: [14, -6, 14, -6], mouth: 'flat', circles: true },
  caught: { eye: [5.4, 7.2], sclera: true, brow: [23, -3, 23, -3], mouth: 'flat', sweat: true },
  starry: { eye: [5.6, 7.4], sparkle: true, brow: [22, 3, 22, 3], mouth: 'beam', blush: 0.35 },
  determined: { eye: [4.4, 5.8], sparkle: true, brow: [17, 7, 17, 7], mouth: 'pout', blush: 0.25 },
  cute: { happyEyes: true, brow: [21, 3, 21, 3], mouth: 'cat', blush: 0.5 },
  adore: { eye: [5.2, 6.8], sparkle: true, brow: [21, -4, 21, -4], mouth: 'smile', blush: 0.6, tilt: 6 },
  sneaky: { eye: [4.0, 3.6], brow: [17, 8, 17, 8], mouth: 'cat' },
});
Object.assign(neighbor.exprs, { busted: { eye: [5.0, 6.6], brow: [23, -3, 23, -3], mouth: 'o', sweat: true } });
Object.assign(mailman.exprs, { nervous: { eye: [4.0, 5.2], brow: [19, -7, 19, -7], mouth: 'flat', sweat: true } });
// everything YOU wears, for the flour
const youMats = (() => { const s = new Set(); you.root.traverse((o) => { if (o.isMesh && o.material?.color && !o.material.map) s.add(o.material); }); return [...s]; })();

// props
const pipe = holmes.parts.pipe, glass = holmes.parts.magnifier;
const vac = buildVacuum(scene), dock = buildDock(scene);
const slipOn = buildSlipper(scene), slipLost = buildSlipper(scene), slipHand = buildSlipper(scene);
const remoteLost = buildRemote(scene), remoteHand = buildRemote(scene);
const flour = buildFlour(scene);
const basket = buildBasket(scene);
const nailgun = buildNailGun(scene);
const vr = buildVR(scene, 1.0);
const chess = buildChess(scene);
const cupH = buildCup(scene, '#ffffff'), cupY = buildCup(scene, '#f2c94c');
const chart = buildHeightChart(nb.W, 2.7, 2.1);
const letters = buildLetters(scene);
const patch = grassPatch(nb.W, 0.42);
const outlineGnome = chalkOutline(nb.W, 'gnome', 0.46), outlineSlip = chalkOutline(scene, 'slipper', 0.3), outlineRemote = chalkOutline(scene, 'remote', 0.34);
for (const o of [vac.g, dock.g, slipOn, slipLost, slipHand, remoteLost, remoteHand, flour.g, basket.g, nailgun, chess.g, cupH, cupY, letters]) o.matrixAutoUpdate = false;
// icons
const icon = {};
for (const k of ['q', 'q2', 'bang', 'bang2', 'heart', 'heart2', 'x', 'x2', 'x3', 'x4', 'zzz', 'poof']) icon[k] = makeIcon2(fxRoot, k.replace(/\d$/, ''), 0.3);
for (const k of ['wifi', 'sparkle', 'sparkle2', 'check']) icon[k] = makeIcon3(fxRoot, k.replace(/\d$/, ''), 0.3);
for (const k of ['alibi', 'parcel', 'paper', 'paw', 'king']) icon[k] = makeIcon4(fxRoot, k, 0.3);
const bh = makeBackHome(fxRoot, 0.55), BH_SIZE = 1.15;
const prac = new Practicals(scene, 6);
patchRim(scene);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const norm3 = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const toLocal = (pos, yaw, w) => { const a = -deg(yaw), dx = w[0] - pos[0], dz = w[2] - pos[2]; return [dx * Math.cos(a) + dz * Math.sin(a), w[1] - pos[1], -dx * Math.sin(a) + dz * Math.cos(a)]; };
function attach(obj, j, off = [0, 0, 0], rot = [0, 0, 0], s = 1) {
  j.updateMatrixWorld(true);
  _e.set(...rot); _q.setFromEuler(_e);
  obj.matrix.compose(_v.set(...off), _q, _s.set(s, s, s)).premultiply(j.matrixWorld);
  obj.matrixWorldNeedsUpdate = true; obj.visible = true;
}
// world placement; rotation as [pitch, yaw, roll] applied yaw first (YXZ), so a tilt is about the object's own x
function place(obj, pos, rot = [0, 0, 0], s = 1) { _e.set(rot[0], rot[1], rot[2], 'YXZ'); _q.setFromEuler(_e); obj.matrix.compose(_v.set(...pos), _q, _s.set(s, s, s)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; }
const _pa = new THREE.Vector3(), _qa = new THREE.Quaternion(), _sa = new THREE.Vector3(), _pb = new THREE.Vector3(), _qb = new THREE.Quaternion(), _sb = new THREE.Vector3();
function placeBetween(obj, A, B, k) { A().decompose(_pa, _qa, _sa); B().decompose(_pb, _qb, _sb); obj.matrix.compose(_pa.lerp(_pb, k), _qa.slerp(_qb, k), _sa.lerp(_sb, k)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; }
const mJoint = (j, off = [0, 0, 0], rot = [0, 0, 0]) => () => { j.updateMatrixWorld(true); _e.set(...rot); return new THREE.Matrix4().compose(new THREE.Vector3(...off), new THREE.Quaternion().setFromEuler(_e), new THREE.Vector3(1, 1, 1)).premultiply(j.matrixWorld); };
const mWorld = (pos, rot = [0, 0, 0]) => () => { const e = new THREE.Euler(rot[0], rot[1], rot[2], 'YXZ'); return new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(e), new THREE.Vector3(1, 1, 1)); };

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

// ------------------------------------------------------------------ poses
const H_ARMS = { armR: { ik: [-0.09, 1.28, 0.2], pole: [-0.8, 0.9, -0.5] }, wristR: [-10, -20, -10], armL: { ik: [0.25, 0.9, 0.07], pole: [0.5, 1.4, -0.8] }, wristL: [0, -70, 0] };
const Y_DOWN = { armR: { sh: [4, 0, -9], el: -14 }, armL: { sh: [4, 0, 9], el: -14 } };
const STAND = (pos, yaw, x = {}) => ({ pos, yaw, ...H_ARMS, expr: 'neutral', ...x });
const YSTAND = (pos, yaw, x = {}) => ({ pos, yaw, ...Y_DOWN, expr: 'neutral', ...x });
const CHAIR_SIT = (pos, yaw, seat = 0.45, x = {}) => ({ pos, yaw, seat, hipL: [-84, 0, 6], hipR: [-84, 0, -6], kneeL: 80, kneeR: 80, ankleL: 0, ankleR: 0, chest: [-4, 0, 0], armL: { sh: [-35, 0, 18], el: -45 }, armR: { sh: [-35, 0, -18], el: -45 }, ...x });
const MAG_EYE = { armL: { ik: [0.05, -0.19, 0.2], space: 'headJ', pole: [0.9, -0.5, -0.4] }, aimL: { finger: [0, 1, 0.1], palm: [0, 0, 1], space: 'headJ' } };
const STEP = [-2.0, 7.62];
const STEP_SIT = (pos, x = {}) => ({ pos, yaw: 180, seat: 0.22, hipL: [-100, 0, 8], hipR: [-100, 0, -8], kneeL: 108, kneeR: 108, ankleL: -6, ankleR: -6, chest: [12, 0, 0], ...x });
const PHONE_LOOK_R = (lift = 0) => ({ armR: { ik: [-0.06, 0.62 + lift, 0.36], pole: [-0.9, 0.3, -0.3] }, aimR: { finger: [0.2, 0.4, 1], palm: [0, 0.6, -1] } });
const HAND_KNEE_L = { armL: { ik: [0.14, 0.44, 0.42], pole: [0.9, 0.5, -0.3] } };
// on the ground, legs crossed
const CROSS = (pos, yaw, x = {}) => ({ pos, yaw, seat: 0.02, hipL: [-78, -28, 42], hipR: [-78, 28, -42], kneeL: 132, kneeR: 132, ankleL: [-30, 0, -20], ankleR: [-30, 0, 20], chest: [10, 0, 0], ...x });

// ------------------------------------------------------------------ places
// The yard faces the house's back facade (z = 8.1). Living room x -4.34..-0.06, z 8.26..12.44; kitchen beyond
// the doorway at z = 12.5 (x = -2.0), the fridge straight through it. The tent's door faces the house.
const G0 = [-3.0, 5.0];                                   // the gnome's spot on the lawn, under the living-room window
const H0 = [-2.05, 6.45];                                 // the opening: Holmes on the patio with his pipe
const SOFA_Y = [-3.6, 10.05];                             // YOU on the sofa (Monday, Tuesday)
const H_KNEEL = [-3.0, 4.42], Y_WED = [-3.6, 5.5];        // Wednesday: Holmes on his knees at the spot, YOU beside it
const Y_DOOR = [-1.95, 7.45];                             // YOU at the back door when the flour comes out
const H_FLOUR = [-2.15, 9.3];
const LINE = { mail: [0.62, 7.72], dog: [1.6, 7.62], nb: [2.55, 7.72] };   // the line-up against the house
const DOCK = [-3.0, 12.22];                               // the vacuum's dock, against the kitchen wall, facing the room (-z)
const VAC0 = [-3.0, 12.07];
const H_SOFA = [-3.72, 11.98];                            // Holmes at the end of the sofa
const H_JAIL = [-3.5, 11.45];
const FRIDGE_Y = [-1.9, 13.72];
const Y_FEED = [-3.0, 11.52];                             // flashback: YOU on your knees at the dock
const TENT_H = [-1.42, 2.45], TENT_G = [-0.42, 2.45], BOARD = [-0.92, 2.55], TENT_Y = [0.05, 2.78], TENT_DOOR = [-0.1, 3.75];

// ------------------------------------------------------------------ beat times
const DIVE0 = T('hook', 0.7);                              // dive through the living-room window
const RUN0 = TE('happy') - 0.1, RUN1 = RUN0 + 1.25;      // Holmes dashes into the house
const Y_GO = RUN0 + 0.3, Y_AT = Y_GO + 1.15;               // YOU follows to the back door
const BLAST = T('flour', 0.42);                            // the flour comes out of the door
const LINE0 = TE('flour') - 0.25;                          // the line-up
const IN0 = TE('rule') - 0.55;                             // dive back into the house, down to the floor
const DARK0 = T('dark') - 0.05, LIGHTS = T('vacuum') - 0.08;
const LIFT0 = T('sofa') - 0.05, LIFT1 = TE('sofa') + 0.15;
const PICK = T('moriarty') - 0.15, DROP = T('basket', 0.5), BRICK = TE('basket') - 0.35;
const ESC0 = T('closed') + 0.5, ESC1 = T('doors') + 0.05;  // the jailed vacuum shuffles to the back door
const NIGHT0 = T('night') - 0.2, NIGHT1 = T('night') + 0.7;
const SNEAK0 = T('night', 0.45), SNEAK1 = T('you') - 0.2;
const FOPEN = T('you') - 0.28;
const FB0 = T('took') - 0.32, FB1 = T('bored') - 0.22;    // the flashback: two cuts, each inside a white flash
const SWOOP0 = TE('never') - 0.15;
const TENT0 = T('chess') - 0.3;
const SLIDE = T('game', 0.25);
const SIT = T('silent') - 0.2;
const MEMO_T = T('tue', 0.62);                             // the yawn the memory shows

// bubbles
const BUBBLES = [
  { t0: T('rule') + 0.05, t1: TE('rule') - 0.25, kind: 'rule', who: 'h', side: -1, up: 0, frac: 0.5 },
  { t0: T('spider') + 0.05, t1: TE('spider') + 0.1, kind: 'spider', who: 'h', side: -1, up: 0, frac: 0.52 },
  { t0: T('bored') + 0.05, t1: TE('bored') + 0.05, kind: 'vr', who: 'y', side: 1, up: 0, frac: 0.5 },
];
const bubbleAt = (t) => BUBBLES.find((b) => t >= b.t0 && t <= b.t1);
const hHead = () => headOf(holmes, 0.05), yHead = () => headOf(you, 0.05);
const _bv = new THREE.Vector3();
// a fixed spot in the frame (upper third, on the side away from the speaker's head), at the head's depth
const bubC = (B, t) => { const hd = B.who === 'h' ? hHead() : yHead(); _bv.set(...hd).project(camera);
  const sx = _bv.x > 0.05 ? -0.36 : 0.36; _bv.x = sx; _bv.y = 0.5 + 0.015 * Math.sin(t * 2.4); return _bv.unproject(camera).toArray(); };
const bubSize = (B, c) => { const d = new THREE.Vector3(...c).sub(camera.position).dot(camera.getWorldDirection(new THREE.Vector3())); return (B.frac * 2 * d * Math.tan(deg(camera.fov) / 2) * W / H) / 0.55; };

// ------------------------------------------------------------------ more poses
// on both knees, upright; lean with chest
const KNEEL = (pos, yaw, x = {}) => ({ pos, yaw, seat: 0.33, hipL: [-12, 0, 5], hipR: [-12, 0, -5], kneeL: 100, kneeR: 100, ankleL: 45, ankleR: 45, ...x });
const PAW_HOLD = { armR: { ik: [-0.12, 0.42, 0.42], pole: [-0.9, 0.2, -0.3] }, armL: { ik: [0.18, 0.82, 0.24], pole: [0.9, 0.3, -0.3] } };
const POINT_R = (tgt) => ({ armR: { ik: tgt, pole: [-0.9, 0.1, -0.4] }, aimR: { finger: [tgt[0], tgt[1] - 1.3, tgt[2]], palm: [0, -1, 0] } });

// ------------------------------------------------------------------ HOLMES
const holmesSegs = [
  // the opening: on the patio, pipe in, looking out over the lawn and the gnome
  [-9, (t) => STAND([H0[0], 0, H0[1]], yawTo(H0, [G0[0] + 0.4, G0[1] - 1.5]), { expr: 'smug', head: [4, 0, 2 * Math.sin(t)] })],
  // Wednesday: on his knees at the spot, magnifier down at the grass; then up at YOU, beaming
  [T('mon'), (t) => {
    const up = ez(t, T('happy') - 0.1, T('happy') + 0.35);
    const look = 1 - up;
    return KNEEL([H_KNEEL[0], 0, H_KNEEL[1]], 0, { chest: [38 * look + 4, -10 * up, 0], neck: [18 * look - 8 * up, -8 * up, 0], head: [14 * look - 22 * up, -26 * up, 0],
      ...(look > 0.5 ? { armL: { ik: [0.05, 0.42, 0.42], pole: [0.9, 0.2, -0.3] }, aimL: { finger: [0, -1, 0.3], palm: [0, 0, 1] } } : { armL: { ik: [0.22, 0.5, 0.2], pole: [0.9, 0.2, -0.3] } }),
      armR: { ik: [-0.22, 0.48, 0.2], pole: [-0.9, 0.2, -0.3] },
      expr: up > 0.5 ? 'happy' : 'deducing' });
  }, 0],
  // the dash into the house
  [RUN0, walk([H_KNEEL, [-3.45, 5.75], [-2.55, 7.35], [-2.0, 8.05], [-2.05, 8.9], H_FLOUR], RUN0, RUN1, 'run', { expr: 'happy' }, { accel: 0.2, step: 1.9, endYaw: 180 }), 0.3],
  // flour, everywhere: the bag in his left hand, fistfuls thrown with the right, out toward the door
  [RUN1, (t) => {
    const s = Math.sin((t - RUN1) * 13), th = 0.5 + 0.5 * s;
    return STAND([H_FLOUR[0], 0, H_FLOUR[1]], 180 + 12 * Math.sin((t - RUN1) * 3), { armL: { ik: [0.24, 1.0, 0.3], pole: [0.9, 0.3, -0.3] }, armR: { ik: [-0.25 + 0.1 * th, 1.0 + 0.45 * th, 0.15 + 0.35 * th], pole: [-0.9, 0.2, -0.3] }, chest: [6, 10 * s, 0], expr: 'wild' });
  }, 0.2],
  // the line-up: the mailman, the dog, the neighbour
  [LINE0, walk([[0.05, 6.55], [1.12, 7.42]], LINE0, LINE0 + 0.65, 'walk', { ...H_ARMS, expr: 'deducing' }, { accel: 0.3, step: 1.3, endYaw: -88 }), 0],
  [LINE0 + 0.65, () => STAND([1.12, 0, 7.42], -88, { ...MAG_EYE, chest: [6, 0, 0], expr: 'deducing' }), 0.3],
  [T('dog') - 0.35, (t) => {
    const k = ez(t, T('dog') - 0.35, T('dog') + 0.25);
    return KNEEL([lerp(1.12, 2.08, k), 0, 7.38], -100, { chest: [20, 0, 0], neck: [10, 0, 0], head: [8, 0, 0], ...PAW_HOLD, expr: t > T('dog', 0.55) ? 'thinking' : 'deducing' });
  }, 0.3],
  [T('neighbour') - 0.3, (t) => STAND([2.08, 0, 7.3], 72, { ...H_ARMS, chest: [-4, 0, 0], head: [-6, 0, 0], expr: t > T('neighbour', 0.5) ? 'bored' : 'surprised' }), 0.4],
  [T('rule') - 0.25, walk([[2.08, 7.3], [1.14, 6.55]], T('rule') - 0.25, T('rule') + 0.5, 'walk', { ...H_ARMS, expr: 'thinking' }, { endYaw: 180 }), 0.25],
  [T('rule') + 0.5, (t) => STAND([1.14, 0, 6.55], 180, { armR: { ik: [-0.12, 1.55, 0.25], pole: [-0.9, 0.2, -0.3] }, aimR: { finger: [0, 1, 0], palm: [0, 0, 1] }, chest: [-4, 0, 0], head: [-6, 0, 4 * Math.sin(t * 2)], expr: t > TE('rule') - 1.2 ? 'smug' : 'thinking' }), 0.3],
  // in the living room: by the end of the sofa, then he lifts it
  [IN0 + 0.6, (t) => {
    const lift = pulse(t, LIFT0, LIFT0 + 0.5, LIFT1 - 0.35, LIFT1, ease.cubicInOut);
    const pt = ez(t, LIGHTS + 0.2, LIGHTS + 0.5) * (1 - ez(t, LIFT0 - 0.4, LIFT0 - 0.1));
    const P = STAND([H_SOFA[0], 0, H_SOFA[1]], lerp(150, 180, ez(t, LIFT0 - 0.4, LIFT0)), { chest: [10 + 25 * lift, 0, 0], expr: lift > 0.5 ? 'surprised' : 'deducing' });
    if (lift > 0.02) Object.assign(P, { armL: { ik: [0.26, 0.6 + 0.3 * lift, 0.44], pole: [0.9, -0.3, -0.3] }, armR: { ik: [-0.26, 0.6 + 0.3 * lift, 0.44], pole: [-0.9, -0.3, -0.3] }, aimL: { finger: [0, 0, 1], palm: [0, 1, 0] }, aimR: { finger: [0, 0, 1], palm: [0, 1, 0] }, hipL: [-16 * (1 - lift), 0, 0], hipR: [-16 * (1 - lift), 0, 0], kneeL: 20 * (1 - lift), kneeR: 20 * (1 - lift) });
    else if (pt > 0.02) Object.assign(P, POINT_R([-0.05, 1.0, 0.55]));
    return P;
  }, 0.2],
  // Moriarty: he points at it; the basket comes down over it; case closed (dusting his hands)
  [LIFT1, (t) => {
    const yaw = yawTo(H_JAIL, VAC0);
    const P = STAND([H_JAIL[0], 0, H_JAIL[1]], yaw, { expr: 'smug' });
    if (t < PICK) Object.assign(P, POINT_R([-0.1, 1.1, 0.55]), { expr: t > T('spider') + 0.3 ? 'deducing' : 'surprised' });
    else if (t < DROP + 0.25) { const lo = ez(t, DROP - 0.35, DROP); Object.assign(P, { chest: [10 + 30 * lo, 0, 0], armL: { ik: [0.28, lerp(1.15, 0.5, lo), lerp(0.45, 0.6, lo)], pole: [0.9, 0.2, -0.3] }, armR: { ik: [-0.28, lerp(1.15, 0.5, lo), lerp(0.45, 0.6, lo)], pole: [-0.9, 0.2, -0.3] }, expr: 'wild' }); }
    else if (t > T('closed') - 0.15 && t < TE('closed') + 0.3) { const s = Math.sin(t * 26) * 0.04; Object.assign(P, { armL: { ik: [0.05 + s, 1.0, 0.3], pole: [0.9, 0.3, -0.3] }, armR: { ik: [-0.05 + s, 1.0, 0.3], pole: [-0.9, 0.3, -0.3] }, expr: 'smug' }); }
    return P;
  }, 0.3],
  // the tent at night: cross-legged at the board
  [NIGHT0, (t) => {
    const look = ez(t, T('known') - 0.1, T('known') + 0.3);
    const slide = pulse(t, SLIDE - 0.4, SLIDE, SLIDE + 0.4, SLIDE + 0.8);
    const give = pulse(t, SIT + 0.3, SIT + 0.7, SIT + 1.3, SIT + 1.7);
    const P = CROSS([TENT_H[0], 0, TENT_H[1]], 60, { chest: [14 - 8 * look, 0, 0], neck: [10 - 8 * look, -20 * look, 0], head: [12 - 14 * look, -28 * look, 4 * look],
      armL: { ik: [0.12, 0.42, 0.34], pole: [0.9, 0.3, -0.3] }, ...(look < 0.5 ? { armR: { ik: [-0.1, 0.78, 0.22], pole: [-0.9, 0.2, -0.3] }, aimR: { finger: [0, 1, 0.2], palm: [0, 0, 1] } } : { armR: { ik: [-0.16, 0.4, 0.34], pole: [-0.9, 0.3, -0.3] } }),
      expr: t > SLIDE + 0.2 ? (t > SIT ? 'happy' : 'shy') : look > 0.5 ? 'surprised' : 'thinking' });
    if (slide > 0.02) Object.assign(P, { armL: { ik: [0.0, lerp(0.42, 0.18, slide), lerp(0.34, 0.5, slide)], pole: [0.9, 0.4, -0.3] } });
    if (give > 0.02) Object.assign(P, { armR: { ik: [-0.05, lerp(0.4, 0.8, give), lerp(0.34, 0.16, give)], pole: [-0.9, 0.2, -0.3] }, aimR: undefined, head: [4, -10, 0] });
    return P;
  }, 0],
];

// ------------------------------------------------------------------ YOU
const youSegs = [
  // Monday and Tuesday: on the sofa, one slipper, yawning
  [-9, (t) => {
    const point = pulse(t, T('tue') + 0.15, T('tue') + 0.45, TE('tue') + 0.2, TE('tue') + 0.5);
    const yawn = pulse(t, T('mon', 0.45), T('mon', 0.6), TE('mon') + 0.05, TE('mon') + 0.25) + pulse(t, T('tue', 0.45), T('tue', 0.6), TE('tue') + 0.3, TE('tue') + 0.5);
    return CHAIR_SIT([SOFA_Y[0], 0, SOFA_Y[1]], 90, 0.47, { chest: [-14 + 4 * yawn, 0, 0], neck: [-4, 0, 0], head: [-8 - 12 * yawn, 0, 0], kneeL: 74, kneeR: 74,
      armL: yawn > 0.3 && point < 0.3 ? { ik: [0.06, 1.42, 0.2], pole: [0.9, 0.3, -0.3] } : { sh: [-35, 0, 18], el: -45 },
      ...(point > 0.02 ? { armR: { ik: [-0.1, lerp(0.7, 1.05, point), lerp(0.25, 0.6, point)], pole: [-0.9, 0.2, -0.3] }, aimR: { finger: [0, 0.1, 1], palm: [-1, 0, 0] } } : {}),
      expr: yawn > 0.5 ? 'yawn' : point > 0.5 ? 'tired' : 'tired' });
  }],
  // Wednesday: beside the empty spot
  [T('wed') - 0.2, (t) => YSTAND([Y_WED[0], 0, Y_WED[1]], yawTo(Y_WED, [G0[0], G0[1] - 0.3]), { chest: [6, 0, 0], head: [16, 0, 6], expr: t > T('happy') + 0.2 ? 'confused' : t > T('clues') ? 'tired' : 'yawn' }), 0],
  // after Holmes, to the back door; the flour hits
  [Y_GO, walk([Y_WED, [-2.85, 6.55], Y_DOOR], Y_GO, Y_AT, 'walk', { expr: 'confused' }, { accel: 0.25, step: 1.25, endYaw: 0 }), 0.3],
  [Y_AT, (t) => {
    const hit = ez(t, BLAST, BLAST + 0.25, ease.cubicOut);
    return YSTAND([Y_DOOR[0], 0, Y_DOOR[1] - 0.25 * hit], 0, { chest: [-14 * hit, 0, 0], head: [-10 * hit, 0, 0], armL: { sh: [-20 * hit, 0, 40 * hit + 9], el: -30 }, armR: { sh: [-20 * hit, 0, -40 * hit - 9], el: -30 }, expr: t > BLAST + 0.1 ? 'dazed' : 'confused' });
  }, 0.2],
  // 3 A.M.: tiptoe through the living room into the kitchen, to the fridge
  [NIGHT0, walk([[-3.3, 10.9], [-2.3, 11.6], [-2.0, 12.5], FRIDGE_Y], SNEAK0, SNEAK1, 'tiptoe', { armL: { sh: [-30, 0, 20], el: -60 }, armR: { sh: [-30, 0, -20], el: -60 }, expr: 'sneaky' }, { accel: 0.2, step: 0.9, endYaw: 0 }), 0],
  [SNEAK1, (t) => YSTAND([FRIDGE_Y[0], 0, FRIDGE_Y[1]], 0, { armR: { ik: [-0.15, 1.05, 0.42], pole: [-0.9, 0.2, -0.3] }, chest: [4, 0, 0], expr: t > FOPEN + 0.25 ? 'caught' : 'sneaky' }), 0.25],
  // the flashback: on your knees at the dock, feeding it the slipper, then the remote
  [FB0, (t) => {
    const feed = Math.max(pulse(t, T('took', 0.1), T('took', 0.3), T('took', 0.42), T('took', 0.5)), pulse(t, T('fed') - 0.1, T('fed') + 0.25, TE('fed') - 0.1, TE('fed') + 0.15));
    return KNEEL([Y_FEED[0], 0, Y_FEED[1]], 0, { chest: [26 + 10 * feed, 0, 0], neck: [10, 0, 0], head: [10, 0, 0],
      armR: { ik: [-0.04, lerp(0.55, 0.25, feed), lerp(0.32, 0.5, feed)], pole: [-0.9, 0.2, -0.3] }, aimR: { finger: [0, -0.3, 1], palm: [0, -1, 0] },
      armL: { ik: [0.18, 0.45, 0.3], pole: [0.9, 0.2, -0.3] }, expr: 'sneaky' });
  }, 0],
  // back in the present: turned round from the open fridge, caught; then working it out
  [FB1, (t) => {
    const wall = pulse(t, T('nailgun') - 0.1, T('nailgun') + 0.3, TE('nailgun') + 0.2, TE('nailgun') + 0.5);
    return YSTAND([FRIDGE_Y[0], 0, FRIDGE_Y[1] - 0.15], 180, { head: [0, -40 * wall, 0], armL: { sh: [-10, 0, 14], el: -20 }, armR: { sh: [-10, 0, -14], el: -20 },
      expr: t > T('never', 0.55) ? 'determined' : t > T('never') ? 'wide' : wall > 0.5 ? 'caught' : 'nervous' });
  }, 0],
  // the tent: in the doorway, then sitting down beside the gnome with a cup of tea
  [T('light'), (t) => {
    const yaw = yawTo(TENT_Y, BOARD), sip = pulse(t, SIT + 1.6, SIT + 1.9, SIT + 2.4, SIT + 2.7);
    const ex = t > SIT + 0.3 ? 'cute' : t > T('known') + 0.2 ? 'adore' : 'wide';
    return KNEEL([TENT_DOOR[0], 0, TENT_DOOR[1]], yawTo(TENT_DOOR, BOARD), { chest: [12, 0, 0], head: [6, 0, 6], expr: ex });
  }, 0],
  [SIT - 0.25, (t) => {
    const yaw = yawTo(TENT_Y, BOARD), sip = pulse(t, SIT + 1.6, SIT + 1.9, SIT + 2.4, SIT + 2.7);
    const ex = t > SIT + 0.3 ? 'cute' : 'adore';
    return CROSS([TENT_Y[0], 0, TENT_Y[1]], yaw, { chest: [8, 0, 0], head: [4 - 8 * sip, 0, 6], armR: { ik: [-0.05, lerp(0.72, 1.32, sip), lerp(0.28, 0.16, sip)], pole: [-0.9, 0.2, -0.3] }, armL: { ik: [0.12, 0.42, 0.32], pole: [0.9, 0.3, -0.3] }, expr: ex });
  }, 0.55],
];

// ------------------------------------------------------------------ the suspects
const mailSegs = [
  [-9, (t) => ({ pos: [LINE.mail[0], 0, LINE.mail[1]], yaw: 180, armR: { ik: [-0.1, 1.15, 0.3], pole: [-0.9, 0.3, -0.3] }, armL: { ik: [0.12, 1.12, 0.3], pole: [0.9, 0.3, -0.3] }, chest: [-4, 0, 0], expr: t > T('mailman', 0.6) ? 'happy' : 'nervous' })],
];
const nbPose = (t) => {
  const k = ez(t, T('neighbour') - 0.1, T('neighbour') + 0.3);
  const P = { pos: [LINE.nb[0], 0, LINE.nb[1]], yaw: 180, armL: { sh: [4, 0, 9], el: -14 }, armR: { sh: [4, 0, -9], el: -14 }, expr: t > T('neighbour') - 0.1 ? 'busted' : 'nervous' };
  if (k > 0.02) Object.assign(P, { seat: lerp(0.8, 0.33, k), hipL: [-12 * k, 0, 5], hipR: [-12 * k, 0, -5], kneeL: 100 * k, kneeR: 100 * k, ankleL: 45 * k, ankleR: 45 * k,
    armL: { ik: [0.03, 1.12, 0.3], pole: [0.9, -0.3, -0.3] }, armR: { ik: [-0.03, 1.12, 0.3], pole: [-0.9, -0.3, -0.3] }, head: [-12, 0, 0] });
  return P;
};

// ------------------------------------------------------------------ camera
const beardW = () => wpos(gnome, BEARD);
const beardN = () => { const a = wpos(gnome, [0, 0.165, 0]), b = wpos(gnome, [0, 0.165, 1]); return norm3(sub3(b, a)); };
const beardEye = (d) => () => add3(beardW(), beardN(), d);
const S_ = ease.sineInOut, CIO = ease.cubicInOut;
const FB_A = [-2.0, 1.47, 14.55];                 // inside the fridge, looking out at YOU
const camKeys = [
  // the open: out of the gnome's beard, back over the lawn: the gnome, Holmes on the patio, the house beyond
  { t: SEAM - DUR, eye: beardEye(0.045), look: beardW, fov: 40, stop: true },
  { t: 0.4, eye: beardEye(0.045), look: beardW, fov: 40, stop: true },
  { t: 2.2, eye: [-3.3, 0.78, 3.1], look: [-2.7, 0.95, 6.3], fov: 50, ease: S_ },
  { t: DIVE0, eye: [-3.3, 0.9, 3.35], look: [-3.0, 1.05, 6.4], fov: 50, ease: S_ },
  // ...up over the gnome and in through the living-room window
  { t: DIVE0 + 0.65, eye: [-3.55, 1.38, 6.6], look: [-3.62, 1.35, 9.5], fov: 52 },
  { t: DIVE0 + 0.95, eye: [-3.62, 1.42, 8.15], look: [-3.3, 0.9, 10.3], fov: 52 },
  // Monday: your feet, one slipper; Tuesday: you, yawning at the TV with no remote
  { t: T('mon') + 0.25, eye: [-2.15, 0.98, 9.0], look: [-3.2, 0.32, 10.05], fov: 52, stop: true },
  { t: TE('mon') - 0.05, eye: [-2.1, 1.0, 9.1], look: [-3.2, 0.4, 10.1], fov: 50, ease: S_ },
  { t: T('tue') + 0.3, eye: [-1.55, 1.1, 10.0], look: [-3.4, 0.7, 10.38], fov: 48, ease: S_ },
  { t: TE('tue') - 0.3, eye: [-1.7, 1.1, 10.05], look: [-3.4, 0.72, 10.38], fov: 47, ease: S_ },
  // Wednesday: back out through the window, down to the empty spot on the lawn
  { t: T('wed') - 0.05, eye: [-3.5, 1.42, 8.9], look: [-3.62, 1.2, 6.5], fov: 50 },
  { t: T('wed') + 0.25, eye: [-3.62, 1.45, 7.75], look: [-3.1, 0.5, 5.4], fov: 50 },
  { t: T('wed') + 0.95, eye: [-2.3, 1.35, 6.55], look: [-3.0, 0.4, 4.85], fov: 48, stop: true },
  // no footprints: down low on Holmes and the magnifier
  { t: T('clues') + 0.4, eye: [-2.35, 0.38, 6.15], look: [-3.0, 0.62, 4.75], fov: 44, ease: S_ },
  // never been happier: over YOU's shoulder, onto his face
  { t: T('happy') + 0.3, eye: [-2.6, 1.2, 6.2], look: [-3.0, 0.95, 4.5], fov: 44, ease: CIO },
  { t: RUN0 + 0.15, eye: [-2.55, 1.22, 6.25], look: [-3.0, 0.95, 4.6], fov: 45, ease: S_ },
  { t: RUN0 + 0.65, eye: [-1.6, 1.4, 5.1], look: () => add3(hHead(), [0, -0.35, 0]), fov: 50 },
  // he dashes into the house; the flour comes out of the door
  { t: RUN1 - 0.1, eye: [-0.55, 1.5, 5.05], look: [-2.05, 1.1, 7.9], fov: 48, ease: CIO },
  { t: TE('flour') - 0.35, eye: [-0.75, 1.45, 5.4], look: [-1.9, 1.05, 7.8], fov: 46, ease: S_ },
  // the line-up, suspect by suspect
  { t: T('mailman') + 0.25, eye: [0.82, 1.38, 5.05], look: [0.88, 1.2, 7.5], fov: 44, ease: CIO },
  { t: T('dog') - 0.1, eye: [0.9, 1.35, 5.1], look: [0.95, 1.15, 7.5], fov: 44, ease: S_ },
  { t: T('dog') + 0.45, eye: [1.85, 0.92, 5.35], look: [1.85, 0.62, 7.5], fov: 44, ease: S_ },
  { t: T('neighbour') - 0.05, eye: [1.88, 0.95, 5.4], look: [1.9, 0.65, 7.5], fov: 44, ease: S_ },
  { t: T('neighbour') + 0.45, eye: [2.95, 1.25, 5.25], look: [2.45, 1.0, 7.6], fov: 46, ease: S_ },
  // the rule: back, the whole line-up, Holmes in front with the bubble
  { t: T('rule') + 0.7, eye: [1.62, 1.55, 3.05], look: [1.62, 1.28, 7.2], fov: 50, ease: S_ },
  { t: IN0, eye: [1.55, 1.5, 3.45], look: [1.55, 1.26, 7.2], fov: 49, ease: S_ },
  // what's left never leaves the house: round to the back door and in, down to the floor
  { t: IN0 + 0.7, eye: [-0.75, 1.05, 6.3], look: [-1.95, 0.75, 8.4], fov: 50 },
  { t: IN0 + 1.15, eye: [-2.0, 0.55, 8.2], look: [-2.05, 0.25, 10.2], fov: 54 },
  { t: T('rooms') - 0.1, eye: [-1.75, 0.22, 9.35], look: [-1.95, 0.2, 11.2], fov: 56 },
  { t: TE('rooms') + 0.1, eye: [-1.85, 0.2, 10.75], look: [-2.6, 0.18, 12.0], fov: 56 },
  { t: DARK0 + 0.4, eye: [-2.35, 0.2, 11.3], look: [-3.0, 0.12, 12.1], fov: 52 },
  // the lights come on: the vacuum, on its dock
  { t: LIGHTS + 0.35, eye: [-2.72, 0.26, 11.42], look: [-3.0, 0.1, 12.12], fov: 44, stop: true },
  { t: T('sofa') - 0.15, eye: [-2.72, 0.3, 11.4], look: [-3.0, 0.12, 12.1], fov: 43, ease: S_ },
  // under the sofa: one slipper, one remote
  { t: T('sofa') + 0.55, eye: [-1.75, 0.95, 11.3], look: [-3.7, 0.5, 11.35], fov: 58, ease: CIO },
  // Moriarty: Holmes, the vacuum and the bubble
  { t: T('spider') + 0.45, eye: [-1.2, 1.25, 9.6], look: [-3.1, 1.05, 11.7], fov: 52, ease: S_ },
  { t: PICK, eye: [-1.3, 1.22, 9.75], look: [-3.1, 0.95, 11.75], fov: 50, ease: S_ },
  // the basket, the label
  { t: DROP + 0.1, eye: [-2.3, 0.8, 11.15], look: [-3.0, 0.35, 12.05], fov: 46, ease: S_ },
  { t: TE('basket') + 0.05, eye: [-2.72, 0.5, 11.45], look: [-3.0, 0.24, 12.07], fov: 40, ease: S_ },
  // case closed... and the basket starts to move
  { t: T('closed') + 0.55, eye: [-1.5, 1.35, 9.9], look: [-3.2, 0.9, 11.6], fov: 52, ease: S_ },
  // but the gnome was in the garden: out of the window, the chalk outline on the lawn
  { t: T('garden') + 0.35, eye: [-3.45, 1.7, 9.4], look: [-3.05, 0.12, 5.0], fov: 40, ease: CIO },
  // and a vacuum can't open doors: the basket, bumping the back door
  { t: T('doors') + 0.3, eye: [-2.9, 1.1, 10.2], look: [-2.05, 0.7, 8.3], fov: 50, ease: CIO },
  { t: TE('doors') + 0.15, eye: [-2.85, 1.08, 10.1], look: [-2.05, 0.65, 8.3], fov: 49, ease: S_ },
  // 3 A.M.: night falls on the same room; through the doorway to the fridge, YOU creeps past
  { t: NIGHT1, eye: [-2.05, 1.3, 10.4], look: [-2.0, 1.05, 14.0], fov: 46, ease: S_ },
  { t: SNEAK1, eye: [-2.0, 1.32, 11.4], look: [-2.0, 1.15, 14.0], fov: 44, ease: S_ },
  // it's you: from inside the fridge
  { t: FOPEN + 0.5, eye: FB_A, look: () => yHead(), fov: 46, ease: CIO },
  { t: FB0, eye: add3(FB_A, [0, 0, 0.05]), look: () => yHead(), fov: 44, stop: true },
  // the flashback: from the vacuum, looking up at YOU
  { t: FB0 + 0.001, eye: [-1.6, 1.12, 10.85], look: [-2.95, 0.6, 11.75], fov: 56, stop: true },
  { t: FB1, eye: [-1.7, 1.1, 10.95], look: [-2.95, 0.6, 11.75], fov: 53, ease: S_ },
  // back in the present: YOU at the fridge; the V.R. in nails on the kitchen wall
  { t: FB1 + 0.001, eye: [-2.35, 1.5, 11.5], look: [-1.95, 1.3, 13.6], fov: 54, stop: true },
  { t: T('nailgun') - 0.15, eye: [-2.3, 1.5, 11.75], look: [-1.95, 1.3, 13.6], fov: 52, ease: S_ },
  { t: T('nailgun') + 0.45, eye: [-1.55, 1.45, 12.95], look: [-0.15, 1.45, 13.55], fov: 46, ease: CIO },
  { t: TE('nailgun') + 0.1, eye: [-1.5, 1.45, 12.95], look: [-0.15, 1.42, 13.55], fov: 45, ease: S_ },
  // but you never touched the gnome
  { t: T('never') + 0.4, eye: [-1.75, 1.5, 12.75], look: () => add3(yHead(), [0, -0.05, 0]), fov: 40, ease: CIO },
  // a light on in his tent: whip round, through the house and out of the back door
  { t: SWOOP0 + 0.45, eye: [-2.0, 1.4, 12.3], look: [-2.0, 1.2, 9.0], fov: 52 },
  { t: SWOOP0 + 0.95, eye: [-2.0, 1.3, 8.4], look: [-1.3, 0.9, 4.5], fov: 52 },
  { t: T('light') + 0.9, eye: [-0.95, 1.1, 5.7], look: [-0.9, 0.7, 2.6], fov: 48, stop: true },
  // inside: chess with the gnome
  { t: T('chess') + 0.4, eye: [-0.85, 1.15, 5.2], look: [-0.9, 0.45, 2.55], fov: 56, ease: CIO },
  { t: T('known') + 0.3, eye: [-0.98, 0.95, 4.3], look: [-1.42, 0.78, 2.45], fov: 44, ease: S_ },
  { t: TE('yawn') + 0.2, eye: [-0.98, 0.93, 4.2], look: [-1.42, 0.78, 2.45], fov: 43, ease: S_ },
  { t: T('game') + 0.3, eye: [-0.78, 0.8, 3.75], look: [-0.92, 0.2, 2.6], fov: 48, ease: S_ },
  { t: T('silent') + 0.4, eye: [-0.6, 1.25, 5.4], look: [-0.65, 0.45, 2.7], fov: 64, ease: S_ },
  { t: T('loop') - 0.1, eye: [-0.62, 1.2, 5.2], look: [-0.68, 0.45, 2.7], fov: 62, ease: S_ },
  // and that is why: into the gnome's beard
  { t: SEAM, eye: beardEye(0.045), look: beardW, fov: 40, ease: ease.cubicIn },
];
const rig = new Rig(camKeys, { hand: [[-3, 0.0012], [DUR + 3, 0.0012]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 600);
const AP = [[-1, 0], [0.4, 0], [2.0, 5], [DIVE0, 4], [T('mon'), 9], [T('wed'), 4], [T('clues'), 8], [RUN0, 5], [LINE0, 6], [T('rule'), 4], [IN0, 3], [T('rooms'), 6], [LIGHTS, 9],
  [T('sofa'), 6], [T('spider'), 5], [DROP, 8], [T('garden'), 4], [NIGHT1, 5], [FOPEN, 7], [FB0, 9], [FB1, 6], [T('never'), 8], [SWOOP0, 3], [T('chess'), 7], [T('loop'), 6], [SEAM - 0.4, 0]];
function lensAt(t, cs) { return { focus: cs.dist, ap: keyed(t, AP) }; }

// ------------------------------------------------------------------ light & grade
const isNight = (t) => t >= NIGHT0 + 0.3;
const ENV_KEYS = [
  [-2, 'day'], [DIVE0 + 0.6, 'day'], [DIVE0 + 0.95, 'indoor'], [T('wed') - 0.1, 'indoor'], [T('wed') + 0.3, 'day'], [IN0 + 0.7, 'day'], [IN0 + 1.15, 'indoor'],
  [NIGHT0, 'indoor'], [NIGHT1, 'moon'], [SEAM - 0.01, 'moon'], [SEAM, 'day'], [DUR + 2, 'day'],
];
const SUN = (t) => (isNight(t) ? [0.4, 0.55, -0.73] : [0.32, 0.61, -0.73]);
const G = {
  day: { bloom: 0.22, thr: 1.3, expo: 1.0, sat: 1.08, con: 1.05, vig: 0.22, lift: [0.008, 0.01, 0.03], gain: [1.02, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] },
  indoor: { bloom: 0.3, thr: 1.2, expo: 1.06, sat: 1.06, con: 1.06, vig: 0.3, lift: [0.01, 0.006, 0.02], gain: [1.05, 1.0, 0.94], fade: 0, fadeCol: [0, 0, 0] },
  dark: { bloom: 0.6, thr: 0.7, expo: 0.32, sat: 0.9, con: 1.15, vig: 0.75, lift: [0, 0, 0.01], gain: [1.0, 0.95, 1.05], fade: 0, fadeCol: [0, 0, 0] },
  night: { bloom: 0.5, thr: 0.95, expo: 1.1, sat: 0.95, con: 1.1, vig: 0.42, lift: [0.0, 0.01, 0.045], gain: [0.96, 0.96, 1.08], fade: 0, fadeCol: [0, 0, 0] },
  fridge: { bloom: 0.35, thr: 1.1, expo: 1.0, sat: 0.98, con: 1.1, vig: 0.4, lift: [0.0, 0.012, 0.04], gain: [0.94, 1.0, 1.07], fade: 0, fadeCol: [0, 0, 0] },
  flash: { bloom: 0.4, thr: 1.0, expo: 1.45, sat: 0.35, con: 1.12, vig: 0.55, lift: [0.02, 0.03, 0.06], gain: [0.92, 0.98, 1.12], fade: 0, fadeCol: [0, 0, 0] },
  tent: { bloom: 0.45, thr: 1.0, expo: 1.08, sat: 1.08, con: 1.06, vig: 0.38, lift: [0.01, 0.006, 0.03], gain: [1.08, 0.98, 0.9], fade: 0, fadeCol: [0, 0, 0] },
  flashW: { bloom: 0.6, thr: 1.0, expo: 1.2, sat: 1.0, con: 1.0, vig: 0.1, lift: [0, 0, 0], gain: [1, 1, 1], fade: 0.9, fadeCol: [1, 1, 1] },
  white: { bloom: 0.6, thr: 1.0, expo: 1.2, sat: 1.0, con: 1.0, vig: 0.1, lift: [0, 0, 0], gain: [1, 1, 1], fade: 1, fadeCol: [1, 1, 1] },
};
const GRADE_KEYS = [
  [-2, 'white'], [0.0, 'white'], [0.42, 'day'], [DIVE0 + 0.75, 'day'], [DIVE0 + 1.05, 'indoor'], [T('wed') - 0.05, 'indoor'], [T('wed') + 0.3, 'day'],
  [IN0 + 0.9, 'day'], [IN0 + 1.2, 'indoor'], [DARK0, 'indoor'], [DARK0 + 0.3, 'dark'], [LIGHTS, 'dark'], [LIGHTS + 0.12, 'indoor'],
  [NIGHT0, 'indoor'], [NIGHT1, 'night'], [FOPEN + 0.25, 'night'], [FOPEN + 0.5, 'fridge'], [FB0 - 0.1, 'fridge'], [FB0, 'flashW'], [FB0 + 0.3, 'flash'],
  [FB1 - 0.1, 'flash'], [FB1, 'flashW'], [FB1 + 0.3, 'night'], [SWOOP0 + 0.6, 'night'], [T('chess'), 'tent'], [SEAM - 0.4, 'tent'], [SEAM, 'white'], [DUR + 2, 'white'],
];
const RIMS = (t) => {
  if (isNight(t) && t >= SWOOP0) return [[0.0, 0.2, -1.0], '#ffb060', 1.1];     // the lantern, from inside the tent
  if (isNight(t)) return [[0.3, 0.45, -0.84], '#9db8ff', 1.0];
  return [[0.3, 0.5, -0.8], '#fff1d0', 0.9];
};

// ------------------------------------------------------------------ props: placements
const onFloor = (x, z, y = 0) => [x, y, z];
// the sofa, lifted at its +z end about its -z end on the floor
const SOFA = { pos: [-3.85, 0, 10.5], len: 2.0 };
const _qs = new THREE.Quaternion(), _qx = new THREE.Quaternion(), _ax = new THREE.Vector3(1, 0, 0), _ay = new THREE.Vector3(0, 1, 0);
function sofaLift(a) {
  const s = home.sofa, piv = SOFA.pos[2] - SOFA.len / 2;
  _qs.setFromAxisAngle(_ay, Math.PI / 2); _qx.setFromAxisAngle(_ax, -a);
  s.quaternion.copy(_qx).multiply(_qs);
  s.position.set(SOFA.pos[0], (SOFA.len / 2) * Math.sin(a), piv + (SOFA.len / 2) * Math.cos(a));
}
// the vacuum: on its dock, then jailed under the basket, which it drags to the back door
const ESC_PATH = [[VAC0[0], VAC0[1]], [-2.55, 11.5], [-1.85, 10.6], [-1.9, 9.4], [-2.0, 8.62]];
function vacAt(t) {
  const flash = t >= FB0 && t < FB1;
  if (flash || t < ESC0) return { x: VAC0[0], z: VAC0[1], yaw: Math.PI, bump: 0 };
  const L = pathLen(ESC_PATH), u = ez(t, ESC0, ESC1, ease.sineInOut);
  const [x, z, yd] = along(ESC_PATH, u * L);
  const bump = t > ESC1 ? Math.max(0, Math.sin((t - ESC1) * 9)) * 0.06 * (t < TE('doors') + 0.3 ? 1 : 0) : 0;
  return { x, z: z - bump, yaw: deg(yd), bump };
}

// ------------------------------------------------------------------ seek(t)
const SHUTTER = 0.5 / FPS;
function seek(t0) {
  const t = t0 >= SEAM ? t0 - DUR : t0;
  const lineup = t >= LINE0 - 0.6 && t < IN0 + 1.0;
  const flash = t >= FB0 && t < FB1;
  const night = isNight(t);

  // ---- characters
  poseSeq(holmes, t, holmesSegs);
  poseSeq(you, t, youSegs);
  holmes.root.visible = !(t >= T('closed') + 1.4 && t < NIGHT0) && !(t >= RUN1 + 0.4 && t < LINE0);
  you.root.visible = !(t >= LINE0 + 0.2 && t < NIGHT0) && !(t >= SWOOP0 + 0.2 && t < T('known') - 0.3);
  mailman.root.visible = lineup; dog.g.visible = lineup; neighbor.root.visible = lineup;
  if (lineup) {
    poseSeq(mailman, t, mailSegs);
    applyPose(neighbor, nbPose(t));
    dog.g.position.set(LINE.dog[0], 0, LINE.dog[1]); dog.g.rotation.y = Math.PI;
    const paw = pulse(t, T('dog'), T('dog') + 0.3, TE('dog'), TE('dog') + 0.3);
    dog.set(t, { tilt: 18 * paw, wag: 0.5 + 0.5 * paw, pant: 1 - 0.6 * paw, look: -20 * paw });
  }
  // flour on YOU, and on YOU's socks/slipper days
  tint(youMats, '#fbf9f2', t > BLAST + 0.05 && t < NIGHT0 ? 0.82 * ez(t, BLAST + 0.05, BLAST + 0.35) : 0);
  you.shoeMat.color.set(t < T('wed') - 0.2 ? '#dfe6f0' : '#f4f4f1');

  pipe.visible = t < T('mon') - 0.2 || (t >= LINE0 && t < IN0);
  glass.visible = (t >= T('mon') && t < T('happy') + 0.1) || (t >= LINE0 + 0.5 && t < T('dog') - 0.3);
  holmes.disguise('none');

  // ---- the set
  nb.tent.g.visible = true;
  nb.tent.dome.material.emissive = nb.tent.dome.material.emissive || new THREE.Color(0, 0, 0);
  nb.tent.dome.material.emissive.set('#ff7a1a'); nb.tent.dome.material.emissiveIntensity = night ? 0.6 : 0;
  // back door: open while Holmes runs in, while we dive in, and at night for the swoop out
  const doorOpen = (t > RUN0 + 0.6 && t < LINE0 + 0.5) || (t > IN0 && t < T('closed') + 0.6) || t > SWOOP0 - 0.2;
  const shudder = t > ESC1 && t < TE('doors') + 0.3 ? Math.max(0, Math.sin((t - ESC1) * 9 - 0.6)) * 0.03 : 0;
  home.door.rotation.y = doorOpen ? deg(100) : shudder;
  home.fridge.setDoor(deg(105) * ez(t, FOPEN, FOPEN + 0.35, ease.cubicOut) * (t < SWOOP0 + 0.6 ? 1 : 0) * (flash ? 0 : 1));
  sofaLift(deg(24) * pulse(t, LIFT0 + 0.1, LIFT0 + 0.55, LIFT1 - 0.35, LIFT1, ease.cubicInOut));
  chart.visible = lineup;
  chart.position.set(1.6, 0, 8.03); chart.rotation.set(-0.04, Math.PI, 0);

  // the gnome: on the lawn until it vanishes (Wednesday); in the tent at night
  const inTent = night;
  gnome.visible = t < T('wed') - 0.5 || inTent;
  if (inTent) { gnome.position.set(TENT_G[0], 0, TENT_G[1]); gnome.rotation.y = deg(-50); }
  else { gnome.position.set(G0[0], 0, G0[1]); gnome.rotation.y = Math.PI; }
  patch.visible = outlineGnome.visible = t >= T('wed') - 0.5 && !night;
  patch.position.set(G0[0], 0.025, G0[1]); outlineGnome.position.set(G0[0], 0.03, G0[1]); outlineGnome.rotation.set(-Math.PI / 2, 0, Math.PI);
  // the slipper and the remote: chalk outlines where they lived; the real ones under the sofa
  outlineSlip.visible = t >= T('mon') - 0.3 && t < NIGHT0; outlineSlip.position.set(-3.0, 0.03, 9.72); outlineSlip.rotation.set(-Math.PI / 2, 0, 1.2);
  outlineRemote.visible = t >= T('tue') - 0.3 && t < NIGHT0; outlineRemote.position.set(-3.66, 0.585, 10.72); outlineRemote.rotation.set(-Math.PI / 2, 0, 1.3);
  slipOn.visible = t < T('wed') - 0.2;
  if (slipOn.visible) attach(slipOn, you.parts.legR.ankle, [0, -0.075, 0.03], [0, 0, 0], 1.05);
  const under = t > LIFT0 + 0.2 && t < LIFT1 + 2.5 && !flash;
  slipLost.visible = remoteLost.visible = under;
  if (under) { place(slipLost, [-3.88, 0.002, 11.05], [0, 0.6, 0]); place(remoteLost, [-3.62, 0.002, 10.95], [0, -0.4, 0]); }
  // the flashback: YOU feeds them in, one at a time
  const feedS = flash && t < T('took', 0.5), feedR = flash && t >= T('took', 0.5) && t < TE('fed') - 0.05;
  slipHand.visible = feedS; remoteHand.visible = feedR;
  if (feedS) attach(slipHand, you.parts.armR.hand, [0, -0.08, 0.04], [Math.PI / 2, 0, 0]);
  if (feedR) {
    const swallow = ez(t, T('fed') + 0.15, TE('fed') - 0.1);
    if (swallow > 0.01) place(remoteHand, mix3(wpos(you.parts.armR.hand, [0, -0.06, 0.04]), [VAC0[0], 0.06, VAC0[1] - 0.05], swallow), [0, 0, 0], 1 - 0.7 * swallow);
    else attach(remoteHand, you.parts.armR.hand, [0, -0.06, 0.04], [Math.PI / 2, 0, 0]);
  }
  // flour bag, in Holmes's left hand
  flour.g.visible = t > RUN1 - 0.1 && t < LINE0;
  if (flour.g.visible) attach(flour.g, holmes.parts.armL.hand, [0, -0.2, 0.04], [0, 0, 0]);
  // the mailman's route sheet (his alibi)
  letters.visible = lineup;
  if (lineup) attach(letters, mailman.parts.armR.hand, [-0.06, -0.04, 0.06], [0.1, 0, 0.1]);
  // the vacuum, its dock, the basket and the brick
  place(dock.g, [DOCK[0], 0, DOCK[1]], [0, Math.PI, 0]);
  const V = vacAt(t);
  place(vac.g, [V.x, 0, V.z], [0, V.yaw, 0]);
  vac.ledM.emissiveIntensity = (t > DARK0 && t < LIGHTS + 0.5) || flash ? (Math.sin(t * 9) > 0 ? 1.4 : 0.4) : 1.0;
  const jailed = t >= DROP && !flash;
  basket.g.visible = t >= PICK && !flash;
  if (basket.g.visible) {
    if (!jailed) {
      const hl = wpos(holmes.parts.armL.hand), hr = wpos(holmes.parts.armR.hand), mid = mix3(hl, hr, 0.5);
      place(basket.g, add3(mid, [0, -basket.Hh - 0.02, 0]), [0, Math.PI, 0]);
    } else {
      const slam = Math.max(0, 1 - (t - DROP) * 6) * Math.abs(Math.sin((t - DROP) * 30)) * 0.03;
      place(basket.g, [V.x, slam, V.z], [0, V.yaw, 0]);
    }
    basket.brick.visible = t >= BRICK;
    basket.brick.position.y = basket.Hh + 0.045 + Math.max(0, 0.3 * (1 - (t - BRICK) * 6));
  }
  // nail gun on the kitchen counter, V.R. on the kitchen wall
  place(nailgun, [-0.42, 0.912, 14.42], [0, deg(-120), Math.PI / 2]);
  vr.position.set(-0.135, 1.62, 13.5); vr.rotation.set(0, -Math.PI / 2, 0);
  // the tent: the board, the pawn, the cups
  place(chess.g, [BOARD[0], 0.012, BOARD[1]], [0, Math.PI / 2, 0]);
  const slid = ez(t, SLIDE - 0.1, SLIDE + 0.25);
  chess.pawn.position.set(...chess.sq(4, lerp(5, 4, slid)));
  chess.g.visible = cupH.visible = night;
  if (t > SIT + 0.2 && t < SIT + 1.8) attach(cupH, holmes.parts.armR.hand, [0, -0.09, 0.03], [0, 0, 0]);
  else place(cupH, [TENT_H[0] + 0.32, 0.012, TENT_H[1] + 0.12]);
  cupY.visible = night && t > SIT - 0.1;
  if (cupY.visible) attach(cupY, you.parts.armR.hand, [0, -0.09, 0.03], [0, 0, 0]);

  // ---- camera
  const cs = rig.at(t);
  camera.position.set(...cs.eye); camera.up.set(0, 1, 0); camera.lookAt(...cs.look);
  camera.fov = cs.fov;
  if (window.__camOverride) { const o = window.__camOverride; camera.position.set(...o.eye); camera.lookAt(...o.look); camera.fov = o.fov; }
  camera.near = (t < 0.7 || t > T('loop')) ? 0.005 : 0.02;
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
  const above = (c, up = 0.42) => add3(headOf(c, 0), [0, up, 0]);
  pop('zzz', add3(yHead(), [0.05, 0.3, 0.2]), T('mon', 0.5), TE('mon') + 0.2, 0.45);
  pop('q', add3(yHead(), [0.1, 0.32, 0.25]), T('tue', 0.3), TE('tue') + 0.2, 0.45);
  pop('heart', add3(hHead(), [0.18, 0.3, 0.1]), T('happy') + 0.35, RUN0 + 0.2, 0.4);
  pop('bang', above(you, 0.32), BLAST + 0.15, TE('flour'), 0.5);
  if (lineup) {
    pop('alibi', add3(above(mailman, 0.16), [0.12, 0, -0.1]), T('mailman', 0.45), T('dog'), 0.85);
    pop('paw', add3(wpos(dog.head), [-0.18, 0.32, -0.1]), T('dog', 0.55), TE('dog') + 0.1, 0.45);
    pop('x', add3(wpos(dog.head), [-0.18, 0.32, -0.12]), T('dog', 0.75), TE('dog') + 0.1, 0.4);
    pop('wifi', add3(above(neighbor, 0.45), [-0.3, 0, -0.1]), T('neighbour', 0.35), TE('neighbour') + 0.2, 0.7);
    pop('parcel', add3(above(neighbor, 0.5), [0, 0.06, -0.1]), T('neighbour', 0.5), TE('neighbour') + 0.2, 0.7);
    pop('paper', add3(above(neighbor, 0.45), [0.3, 0, -0.1]), T('neighbour', 0.65), TE('neighbour') + 0.2, 0.7);
    // the rule: each suspect crossed out in turn
    pop('x2', add3(above(mailman, 0.3), [0, 0, -0.1]), T('rule', 0.45), IN0 + 0.4, 0.55);
    pop('x3', add3(wpos(dog.head), [0, 0.35, -0.1]), T('rule', 0.55), IN0 + 0.4, 0.5);
    pop('x4', add3(above(neighbor, 0.3), [0, 0, -0.1]), T('rule', 0.65), IN0 + 0.4, 0.55);
  }
  pop('sparkle', [VAC0[0] + 0.12, 0.3, VAC0[1] - 0.12], LIGHTS + 0.15, T('sofa') - 0.1, 0.3);
  pop('bang2', above(holmes, 0.3), LIFT0 + 0.5, T('spider') - 0.1, 0.5);
  pop('q2', [V.x + 0.05, 0.6, V.z - 0.05], ESC1 + 0.2, TE('doors') + 0.2, 0.4);
  pop('check', add3(wpos(basket.g), [0.25, 0.45, 0]), T('closed') - 0.05, TE('closed') + 0.3, 0.32);
  if (night && t >= T('chess')) {
    pop('king', add3([BOARD[0], 0.4, BOARD[1]], [0.05, 0.15, 0.1]), T('chess') + 0.3, T('known'), 0.3);
    pop('heart2', add3(hHead(), [0.15, 0.25, 0.15]), SLIDE + 0.3, T('silent') + 0.5, 0.35);
  }
  for (const k of Object.keys(icon)) if (icon[k].visible) icon[k].quaternion.copy(camera.quaternion);

  // ---- fx
  smoke.begin(); flourFx.begin(); steam.begin();
  if (pipe.visible) { const hy = holmes.root.rotation.y, sx = -0.16, sz = 0.05; emit(smoke, t, { t0: -5, rate: 1.1, life: 1.5, origin: () => wpos(pipe, [0, 0.01, 0.128]), vel: [sx * Math.cos(hy) + sz * Math.sin(hy), 0.26, -sx * Math.sin(hy) + sz * Math.cos(hy)], spread: 0.02, size: 0.022, grow: 2.2, seed: 2, wobble: 0.05 }); }
  // flour: fistfuls in the room, then the cloud out of the door
  if (t > RUN1 && t < LINE0 + 0.3) {
    emit(flourFx, t, { t0: RUN1, t1: BLAST + 0.6, rate: 22, life: 1.3, origin: () => wpos(holmes.parts.armR.hand), vel: [0, 0.4, -1.4], spread: 0.25, size: 0.06, grow: 3.0, seed: 21, wobble: 0.1 });
    emit(flourFx, t, { t0: BLAST - 0.15, t1: BLAST + 0.55, rate: 40, life: 1.4, origin: () => [-2.0 + (Math.sin(t * 13) * 0.3), 1.1, 8.15], vel: [0, 0.35, -1.8], spread: 0.35, size: 0.12, grow: 2.6, seed: 23, wobble: 0.12 });
  }
  if (night && t > T('silent')) { for (const c of [cupH, cupY]) if (c.visible) emit(steam, t, { t0: T('silent'), rate: 2.5, life: 1.2, origin: () => wpos(c, [0, 0.07, 0]), vel: [0, 0.18, 0], spread: 0.01, size: 0.012, grow: 1.6, seed: 31, wobble: 0.04 }); }
  smoke.end(); flourFx.end(); steam.end();
  smoke.avoid(cs.eye, 0.15, 0.3);

  // ---- light
  env.update(t, ENV_KEYS, { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.2, 26), sunDir: SUN(t) });
  prac.begin();
  const fridgeOn = flash ? 0 : ez(t, FOPEN + 0.05, FOPEN + 0.25) * (t < SWOOP0 + 0.6 ? 1 : 0);
  home.fridge.bulb.material.color.setScalar(0.4 + 1.1 * fridgeOn); home.fridge.inner.emissiveIntensity = 0.06 * fridgeOn;
  if (fridgeOn > 0) prac.put(wpos(home.fridge.body, [0, 1.3, 0.74]), '#e6f4ff', 0.45 * fridgeOn, 3.0, 1);
  if ((t > DARK0 && t < LIGHTS + 0.3) || flash) prac.put(wpos(vac.led, [0, 0.05, 0.05]), '#ff4030', flash ? 0.15 : 0.2 * (Math.sin(t * 9) > 0 ? 1 : 0.3), 1.0, 1.4);
  if (night && !flash && t < SWOOP0) prac.put([-2.6, 2.2, 10.0], '#7d96d8', 0.35, 6, 1);   // moonlight in the living room
  if (flash) prac.put([-2.2, 1.3, 11.0], '#b9ccff', 1.0, 4.5, 1);
  if (night && t > SWOOP0 - 0.5) {
    const fl = 0.9 + 0.1 * Math.sin(t * 17) * Math.sin(t * 7.3);
    prac.put([T_POS[0] + 0.2, 0.75, T_POS[2] + 0.1], '#ffae55', 1.1 * fl, 3.2, 1.3);   // the lantern in the tent
  }
  prac.end();
  home.porchBulb.material.color.setScalar(night ? 1.6 : 0.9);
  for (const l of nb.lamps) l.material.emissiveIntensity = night ? 1.2 : 0;
  nb.winGlow.emissiveIntensity = night ? 0.9 : 0;
  const [rd, rc, rk] = RIMS(t);
  setRim(camera, rd, rc, rk);

  return { ...cs, ...lensAt(t, cs), t };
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
const FUNC = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'your', 'his', 'he', 'you', 'and', 'so', 'but', 'by', 'it', 'is', 'for', 'then', 'her', 'from', 'into', 'him', 'not', 'no', "it's", "he's", "what's", "can't", "didn't", 'has', 'had', 'with', 'every', 'one', 'that', 'never', 'just', 'last', 'there\'s', 'like', 'says']);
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
const clean = (w) => w.replace(/[^a-z0-9'"\-.]/g, '').replace(/\.+$/, '').replace(/^am$/, 'A.M.').replace(/^tv$/, 'TV').replace(/^queen's$/, "Queen's").replace(/^moriarty$/, 'Moriarty').replace(/^monday$/, 'Monday').replace(/^tuesday$/, 'Tuesday').replace(/^wednesday$/, 'Wednesday');
const HOT = /missing|slipper|remote|gnome|flour|alibi|thumbs|confesses|impossible|truth|vacuum|moriarty|spider|basket|closed|you\b|nail|chess|monday|game|nothing|3/i;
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
// stamps: the day of the week, 3:00 A.M., the flashback's time
const STAMPS = [
  [T('mon') - 0.15, TE('mon') + 0.1, 'MONDAY', '#ffd23f'], [T('tue') - 0.1, TE('tue') + 0.1, 'TUESDAY', '#ffd23f'], [T('wed') - 0.1, TE('wed') + 0.3, 'WEDNESDAY', '#ffd23f'],
  [T('night') + 0.5, SNEAK1, '3:00 A.M.', '#ff5a4a'], [FB0 + 0.1, T('took', 0.5), 'MON  3:02 A.M.', '#9fc4ff'], [T('took', 0.5), FB1 - 0.05, 'TUE  3:07 A.M.', '#9fc4ff'],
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
// the memory: a polaroid of Monday's yawn, captured from the film itself
const memo = makeCanvas(Math.round(W * 0.42), Math.round(W * 0.42));
const MEMO_T0 = T('yawn') - 0.1, MEMO_T1 = TE('yawn') + 0.35;
function drawMemo(t) {
  if (t < MEMO_T0 || t > MEMO_T1) return;
  const k = Math.min(spring(t, MEMO_T0, { freq: 2.6, damp: 0.5 }), 1.08), o = 1 - ez(t, MEMO_T1 - 0.25, MEMO_T1, ease.cubicIn);
  const pw = memo.width, bz = 26 * SCALE;
  g.save(); g.globalAlpha = o; g.translate(W * 0.5, H * 0.4); g.rotate(0.06); g.scale(k, k);
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 40 * SCALE; g.shadowOffsetY = 14 * SCALE;
  g.fillStyle = '#fbf8f1'; g.fillRect(-pw / 2 - bz, -pw / 2 - bz, pw + 2 * bz, pw + 2 * bz + 90 * SCALE);
  g.shadowColor = 'transparent';
  g.drawImage(memo, -pw / 2, -pw / 2);
  g.fillStyle = '#2a2a2a'; g.font = `700 ${40 * SCALE}px Poppins`; g.textAlign = 'center'; g.fillText('Monday, 8:14 A.M.', 0, pw / 2 + 62 * SCALE);
  g.restore();
}

const _p = new THREE.Vector3();
const CUTS = [FB0, FB1, SEAM];
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
function travel(t) {
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look];
    for (const c of [holmes, you, mailman, neighbor]) if (c.root.visible) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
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
  drawStamp(tt); drawMemo(tt); drawCaption(t);
}
// the memory, rendered once from Tuesday's yawn (a square crop round YOU's face)
{
  post.begin(); const cs = seek(MEMO_T); post.addSample(() => effect.render(scene, camera), camera, cs, 1); post.finish(gradeAt(MEMO_T, GRADE_KEYS, G));
  const p = _p.set(...yHead()).project(camera), cx = (p.x + 1) / 2 * W, cy = (1 - p.y) / 2 * H, s = W * 0.62;
  memo.getContext('2d').drawImage(renderer.domElement, cx - s / 2, cy - s * 0.42, s, s, 0, 0, memo.width, memo.height);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 10); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { holmes: r(wpos(holmes.root)), you: r(wpos(you.root)), hHead: r(hHead()), yHead: r(yHead()), eye: r(camera.position.toArray()) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
  cues: { DIVE0, RUN0, RUN1, Y_GO, Y_AT, BLAST, LINE0, IN0, DARK0, LIGHTS, LIFT0, LIFT1, PICK, DROP, BRICK, ESC0, ESC1, NIGHT0, NIGHT1, SNEAK0, SNEAK1, FOPEN, FB0, FB1, SWOOP0, SLIDE, SIT, SEAM },
};
window.__dbg = { seek, holmes, you, mailman, dog, neighbor, nb, home, wpos, headOf, T, TE, rig, camera, applyPose, THREE, scene, vac, basket, gnome, icon, cues: window.__film.cues };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
