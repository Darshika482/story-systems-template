// IF SHERLOCK HOLMES LIVES IN YOUR BACKYARD, HE NEEDS A WATSON — one continuous take.
// Every frame is seek(t), a pure function of time. The film is a loop: it opens by pulling out of the page in
// your notebook and ends by pushing into the note on your phone where you type the same first line; the seam is
// the white of that page. Past SEAM every value is taken at t - DUR.
// Scene changes happen inside the sepia "back home" bubbles: the camera flies into one beside Holmes and out of
// the same bubble somewhere else.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg, mesh, geo } from '../src/rig.js';
import { clamp, lerp, ramp, ez, pulse, ease, spring, keyed, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { PuffPool, emit } from '../film/lib/fx.js';
import { buildPerson, buildHolmesCast, buildYouCast, applyPose, poseBlend, walkParts, along, pathLen } from '../film/lib/cast.js';
import { buildNeighborhood } from '../film/lib/sets.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, makeShaft, Post, gradeAt } from '../ep2/lib/look.js';
import { buildHome, buildNotepad, buildPhone, makeIcon2, HOUSE } from '../ep2/lib/home.js';
import { buildDog, buildScooter, addHelmet, buildGymBag, buildCoin, buildViolin, buildChem, buildPizzaBox, buildCandle, buildMailbag, buildLetters, buildKitchen, makeBackHome, makeCard, makeIcon3, pageScreen } from './lib/props3.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const yawTo = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;
const on = (t, a, b) => t >= a && t < b;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const SEAM = DUR - 0.15;                         // inside the white of the page: from here on the film is its own opening
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins', '500 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C = (h) => new THREE.Color(h);
PRESETS.indoor = { ...PRESETS.day, hemiI: 0.78, sunI: 2.6 };
PRESETS.golden = { ...PRESETS.dusk, top: C('#5d8fd0'), hor: C('#ffd59a'), sun: C('#ffc27a'), sunI: 2.4, hemiS: C('#ffe2c0'), hemiG: C('#7a7058'), hemiI: 1.05, fog: C('#f2d2a8'), fogN: 30, fogF: 130, night: 0, cloud: C('#ffe6c8'), sunDisc: 0.8 };
PRESETS.moon = { ...PRESETS.night, sunI: 1.0, hemiI: 0.45, sun: C('#9db8ff') };
PRESETS.kNight = { ...PRESETS.night, sunI: 0.7, hemiS: C('#6a78b0'), hemiG: C('#2a2430'), hemiI: 0.42, sun: C('#9db8ff') };

const nb = buildNeighborhood(scene);
nb.house.visible = false;
for (const o of nb.W.children) if (Math.abs(o.position.z - 7.9) < 1e-3 && Math.abs(o.position.x) < 1e-3) o.visible = false;
nb.duct.visible = false; nb.mud.visible = false; nb.grill.g.visible = false;
const T_POS = [-0.9, 0, 2.6];
nb.tent.g.position.set(...T_POS);
const home = buildHome(nb.W);
const K = buildKitchen(scene, [100, 0, 0]);
// a picnic blanket at the tent door (the night scene)
const rug = new THREE.Group(); nb.W.add(rug); rug.position.set(-0.6, 0.012, 4.35);
{ const c = makeCanvas(256, 256), x = c.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#f4efe2' : '#d8574b'; x.fillRect(i * 32, j * 32, 32, 32); }
  const m = toon('#ffffff', { map: (() => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })(), outline: false });
  mesh(rug, new THREE.PlaneGeometry(1.7, 1.1), m, { rot: [-Math.PI / 2, 0, 0], shadow: false }).receiveShadow = true; }

// fx
const fxRoot = new THREE.Group(); scene.add(fxRoot);
const smoke = new PuffPool(fxRoot, 60, '#d9d6cf', { outlineScale: 0.5 });
const foam = new PuffPool(fxRoot, 40, '#b77cf2', { outlineScale: 0.5 });
const sizzle = new PuffPool(fxRoot, 40, '#9a8f98', { outlineScale: 0.4 });

// cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
const you = buildYouCast(); scene.add(you.root);
const mailman = buildPerson({ name: 'mailman', style: 'uniform', top: '#3d5a8a', top2: '#2d4570', pants: '#2d3a55', skin: '#c98d68', hair: '#2a2018', hat: 'police', hatColor: '#3d5a8a', h: 0.98, mustache: true });
scene.add(mailman.root);
const dog = buildDog(scene);
const riders = [buildPerson({ name: 'rider1', style: 'hoodie', top: '#e8483a', top2: '#c43a2e', pants: '#2b2d35', skin: '#e2b08c', hair: '#3a2a20', h: 0.95 }), buildPerson({ name: 'rider2', style: 'hoodie', top: '#2a9d8f', top2: '#21867a', pants: '#2b2d35', skin: '#a8714f', hair: '#1f1a17', h: 0.97 })];
const scooters = [buildScooter(scene, '#e8483a'), buildScooter(scene, '#2a9d8f')];
riders.forEach((r, i) => { scene.add(r.root); addHelmet(r, i ? '#2a9d8f' : '#e8483a'); });
const neighbor = buildPerson({ name: 'neighbor', style: 'shirt', top: '#f2c94c', top2: '#e0b13a', pants: '#4a5a7a', skin: '#efc6a6', hair: '#8a5a3a', hairStyle: 'curly', glasses: true, h: 1.0 });
scene.add(neighbor.root);
Object.assign(you.exprs, {
  glare: { eye: [4.2, 3.4], brow: [15, 14, 15, 14], mouth: 'flat' },
  sad: { eye: [4.2, 5.6], brow: [19, -11, 19, -11], mouth: 'flat' },
  wide: { eye: [4.6, 6.4], brow: [21, -3, 21, -3], mouth: 'flat', circles: true },
  dazed: { eye: [4.2, 5.6], lid: 0.62, brow: [13, -6, 13, -6], mouth: 'squiggle', circles: true, messy: true },
  // cute beats
  starry: { eye: [5.6, 7.4], sparkle: true, brow: [22, 3, 22, 3], mouth: 'beam', blush: 0.35 },
  determined: { eye: [4.4, 5.8], sparkle: true, brow: [17, 7, 17, 7], mouth: 'pout', blush: 0.25 },
  cute: { happyEyes: true, brow: [21, 3, 21, 3], mouth: 'cat', blush: 0.5 },
  proud: { happyEyes: true, brow: [22, 4, 22, 4], mouth: 'beam', blush: 0.45 },
  adore: { eye: [5.2, 6.8], sparkle: true, brow: [21, -4, 21, -4], mouth: 'smile', blush: 0.6, tilt: 6 },
});
Object.assign(neighbor.exprs, { busted: { eye: [5.0, 6.6], brow: [23, -3, 23, -3], mouth: 'o', sweat: true } });
Object.assign(mailman.exprs, { nervous: { eye: [4.0, 5.2], brow: [19, -7, 19, -7], mouth: 'flat', sweat: true } });

// props
const pipe = holmes.parts.pipe, glass = holmes.parts.magnifier;
const pad = buildNotepad(scene);
const bag = buildGymBag(scene);
const mailbag = buildMailbag(mailman.parts.chest); mailbag.position.set(-0.2, -0.12, 0.05); mailbag.rotation.set(0, deg(-80), 0);
const letters = buildLetters(scene);
const coins = Array.from({ length: 6 }, () => buildCoin(scene));
const vio = buildViolin(scene);
const chem = buildChem(scene);
const boxes = [buildPizzaBox(scene, 'report'), buildPizzaBox(scene, 'wifi')];
const candle = buildCandle(scene);
for (const o of [pad.g, bag.g, letters, ...coins, vio.v, vio.bow, chem.g, ...boxes.map((b) => b.g), candle.g]) o.matrixAutoUpdate = false;
// phones: YOU's (right hand) and Holmes's (left hand), both showing the page
const scrYou = pageScreen(), scrH = pageScreen();
const youScreenMat = new THREE.MeshBasicMaterial({ map: scrYou.texture, fog: false }); youScreenMat.userData.outlineParameters = { visible: false };
const youScreens = [];
for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.136), youScreenMat); m.position.z = s * 0.0056; m.rotation.set(0, s < 0 ? Math.PI : 0, Math.PI); you.parts.phone.add(m); youScreens.push(m); }
you.parts.phone.position.y = -0.12;
const hPhone = buildPhone(holmes.parts.armL.hand); hPhone.g.position.set(-0.02, -0.1, 0.03); hPhone.g.rotation.set(0, deg(80), Math.PI);
hPhone.mat.map = scrH.texture;
// icons
const icon = {};
for (const k of ['q', 'bang', 'bang2', 'heart', 'heart2', 'heart3', 'heart4', 'poof', 'poof2', 'poof3', 'x', 'zzz'])
  icon[k] = makeIcon2(fxRoot, k.replace(/\d$/, ''), 0.3);
for (const k of ['note', 'note2', 'note3', 'dumbbell', 'mar', 'sparkle', 'sparkle2', 'pound', 'pound2', 'pound3', 'wifi', 'like', 'like2', 'like3', 'follow', 'follow2', 'eye', 'coffee', 'bone', 'bone2', 'check'])
  icon[k] = makeIcon3(fxRoot, k.replace(/\d$/, ''), 0.3);
// the sepia bubble (one, moved from beat to beat) and the comment cards
const bh = makeBackHome(fxRoot, 0.55), BH_SIZE = 1.2;
const CARDS = [
  makeCard(fxRoot, { user: '@kev_77', text: 'this is so fake' }), makeCard(fxRoot, { user: 'holmes.sweet.holmes', text: 'Cornflakes. Soggy.', reply: true }),
  makeCard(fxRoot, { user: '@ritz.xx', text: 'who even reads this' }), makeCard(fxRoot, { user: 'holmes.sweet.holmes', text: 'Toast. Burnt. Twice.', reply: true }),
  makeCard(fxRoot, { user: '@troll99', text: 'ratio + L' }), makeCard(fxRoot, { user: 'holmes.sweet.holmes', text: 'Cold pizza. Again.', reply: true }),
];
const prac = new Practicals(scene, 6);
const shaftA = makeShaft(scene);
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
const H0 = [2.5, -1.4], Y0 = [3.4, -2.4];                    // the opening: Holmes by the tent, YOU with your notebook
const H_GATE = [4.2, -5.15], Y_GATE = [3.5, -5.0];            // just out of the gate, on the pavement; YOU at his elbow, on the far side from the street camera
const M_POS = [4.3, -6.45], D_POS = [3.55, -6.2];                // the mailman and the dog, on the pavement
const KH = K.W(0.95, 0, 0.15), KHV = K.W(0.95, 0, -0.95), KY = K.W(-0.2, 0, -0.57);   // the kitchen: Holmes at the table end, at the window; YOU's chair
const H_SIDE = [4.35, -5.55], Y_SIDE = [3.45, -5.3];            // Friday: out on the pavement
const RIDE_STOP = [[5.75, -7.35], [3.6, -6.98]];
const N_POS = [7.85, -5.1];                                      // the neighbour, past the end of our fence
const H_STEP = [-1.32, 7.62];                                    // golden hour on the back step, beside YOU
const H_RUG = [-0.95, 4.2], Y_STAND_N = [0.3, 5.2], Y_RUG = [-0.22, 4.28];

// ------------------------------------------------------------------ beat times
const OPEN1 = T('hook', 0.62);                                   // the pull out of the page has arrived over YOU's shoulder
const GOWALK = T('watson', 0.72), Y_GO = T('follow') - 0.3, AT_GATE = T('mailman') - 0.05;
const P1 = T('coins') - 0.25;                                    // into the bubble (221B) -> the kitchen
const COIN0 = T('coins', 0.3);
const LAPSE0 = T('anything') - 0.1, LAPSE1 = T('violin') + 0.05; // time-lapse: afternoon -> 3 A.M.
const DRIP0 = T('acid') - 0.2;
const P2 = T('riders') - 0.12;                                   // into the bubble (the street kids) -> Friday, the pavement
const COINFLIP = T('riders', 0.55), HAND_BOX = T('pizza') + 0.15, OPEN_BOX = T('pizza', 0.45), N_OPEN = T('wifi', 0.25);
const P3 = T('page') - 0.18;                                     // into the bubble (the Strand) -> golden hour, the back step
const PRESS = T('page', 0.85), BOOM = T('blows');
const CARD0 = T('haters') + 0.05;
const CRANE0 = T('logoff') + 0.3, TELE = T('night') + 0.35;      // up into the sky as the sun goes down; everyone moves while we look up
const FIND = T('night', 0.85);
const SIT0 = T('keep') - 0.35;
const TYPE0 = T('first') - 0.1;

// bubbles: when, where (beside Holmes's head, along a fixed world direction R, away from YOU) and what
const BUBBLES = [
  { t0: T('watson') + 0.05, t1: GOWALK + 0.15, kind: 'watson', R: [0.67, 0, -0.74], up: 0.75, size: 2.2, popIn: true, popOut: true },
  { t0: T('rent') + 0.05, t1: P1 - 1e-4, kind: 'rent', R: [0.8, 0, -0.25], up: 0.42, popIn: true, popOut: false, from: [4.55, 1.62, -8.1] },
  { t0: P1, t1: T('coins') + 0.5, kind: 'rent', R: [0, 0, 1], up: 0.38, popIn: false, popOut: true, from: K.W(0.6, 1.5, 1.9) },
  { t0: T('irregulars') + 0.05, t1: P2 - 1e-4, kind: 'kids', R: [-1, 0, 0], up: 0.38, popIn: true, popOut: false, from: K.W(1.98, 1.55, -1.6) },
  { t0: P2, t1: T('riders') + 0.6, kind: 'kids', R: [-0.6, 0, -0.8], up: 0.4, popIn: false, popOut: true, from: [1.2, 1.6, -9.0] },
  { t0: T('famous') + 0.15, t1: P3 - 1e-4, kind: 'strand', R: [-0.5, 0, -0.3], up: 0.55, popIn: true, popOut: false, from: [3.75, 1.6, -8.1] },
  { t0: P3, t1: T('page') + 0.3, kind: 'strand', R: [-0.25, 0, -2.1], up: 0.3, popIn: false, popOut: true, from: [-1.64, 1.3, 4.45] },
  { t0: T('lost') + 0.1, t1: T('keep') + 0.2, kind: 'boswell', R: [0.6, 0, 0.3], up: 0.55, popIn: true, popOut: true },
];
const CARD_AT = [[-1.68, 2.12, 6.5], [-1.62, 1.86, 6.48], [-1.7, 1.6, 6.46]];
const bubbleAt = (t) => BUBBLES.find((b) => t >= b.t0 && t <= b.t1);
const hHead = () => headOf(holmes, 0.05), yHead = () => headOf(you, 0.05);
const bubSize = (B) => B.size ?? BH_SIZE;
const bubC = (B, t) => add3(add3(hHead(), B.R, 0.42), [0, B.up + 0.02 * Math.sin(t * 2.4), 0]);
// the eye that fills the frame with the bubble, on the line toward where the camera comes from / goes to
const bubFill = (B, t) => { const c = bubC(B, t), d = sub3(B.from, c), L = Math.hypot(...d); return add3(c, d, 0.55 / L); };
const BUB = (i) => BUBBLES[i];

// ------------------------------------------------------------------ HOLMES
const H_PATH = [H0, [4.0, -3.4], [4.25, -4.55], H_GATE];
const violinPose = (t, play = 1) => {
  const bowX = Math.sin(t * 9.5) * 0.16 * play;
  return { armL: { ik: [0.36, 0.05, 0.3], space: 'chest', pole: [0.9, -0.6, -0.2] }, aimL: { finger: [0.2, 1, 0.3], palm: [-0.4, 0, 0.8], space: 'chest' },
    armR: { ik: [-0.02 + bowX, 0.24 - bowX * 0.3, 0.32], space: 'chest', pole: [-0.9, -0.3, -0.4] }, wristR: [0, 0, -20],
    head: [12, 18, -14], neck: [6, 10, 0] };
};
const holmesSegs = [
  // the opening: by his tent, pipe going; "he needs a Watson" — the pipe stem points at YOU
  [-9, (t) => {
    const pt = pulse(t, T('hook', 0.72), T('hook', 0.88), T('watson', 0.3), T('watson', 0.45));
    return STAND([H0[0], 0, H0[1]], yawTo(H0, Y0), { armR: pt > 0.02 ? { ik: [lerp(-0.09, -0.14, pt), lerp(1.28, 1.36, pt), lerp(0.2, 0.52, pt)], pole: [-0.9, 0.3, -0.3] } : H_ARMS.armR, chest: [-4 * pt, 0, 0], expr: pt > 0.3 ? 'smug' : 'deducing' });
  }],
  // off to the gate, YOU at his heels
  [GOWALK, walk(H_PATH, GOWALK, AT_GATE, 'walk', { ...H_ARMS, expr: 'deducing' }, { accel: 0.15, step: 1.45, endYaw: 180 }), 0.3],
  // reads the mailman, then the dog, then spins round on YOU
  [AT_GATE - 0.25, (t) => {
    const down = pulse(t, T('dog') - 0.15, T('dog') + 0.15, TE('dog') + 0.05, T('youread') - 0.05);
    const spin = ez(t, T('youread') - 0.1, T('youread') + 0.25, ease.backOut);
    const yaw = lerp(yawTo(H_GATE, M_POS) + 32 * down, yawTo(H_GATE, Y_GATE), spin);
    return { ...STAND([H_GATE[0], 0, H_GATE[1]], yaw), ...MAG_EYE, chest: [30 * down, -10 * down, 0], neck: [14 * down, 0, 0], head: [10 * down, 0, 0], hipL: [-18 * down, 0, 0], hipR: [-18 * down, 0, 0], kneeL: 24 * down, kneeR: 24 * down, expr: spin > 0.5 ? 'wild' : 'deducing' };
  }, 0.25],
  // "since March": the glass comes down, a finger up
  [T('gym') - 0.1, (t) => ({ ...STAND([H_GATE[0], 0, H_GATE[1]], yawTo(H_GATE, Y_GATE)), armL: { ik: [0.1, 1.4 + 0.02 * Math.sin(t * 20), 0.35], pole: [0.9, 0.3, -0.3] }, aimL: { finger: [0, 1, 0.2], palm: [-1, 0, 0] }, expr: 'smug' }), 0.25],
  // sniffs the gym bag
  [T('bag') - 0.15, (t) => {
    const k = ez(t, T('bag') - 0.15, T('bag') + 0.35) * (1 - ez(t, T('rent') - 0.1, T('rent') + 0.35)), sniff = Math.sin(t * 18) * 3 * ez(t, T('bag') + 0.3, T('bag') + 0.5) * (1 - ez(t, T('bag', 0.7), T('bag', 0.9)));
    return { ...STAND([H_GATE[0], 0, H_GATE[1]], yawTo(H_GATE, Y_GATE) + 6 * k), chest: [20 * k, 0, 0], neck: [14 * k + sniff, 0, 0], head: [12 * k, 0, 0], hipL: [-6 * k, 0, 0], hipR: [-6 * k, 0, 0], kneeL: 8 * k, kneeR: 8 * k, expr: t > T('bag', 0.6) ? 'surprised' : 'deducing' };
  }, 0.2],
  // the kitchen: drops gold coins on the table, one by one
  [P1, (t) => {
    const drop = pulse(t, COIN0 - 0.4, COIN0 - 0.1, COIN0 + 1.0, COIN0 + 1.4);
    return { ...STAND([KH[0], 0, KH[2]], -90), chest: [10 * drop, 0, 0], armL: drop > 0.02 ? { ik: [lerp(0.25, 0.08, drop), lerp(0.9, 1.05, drop), lerp(0.07, 0.5, drop)], pole: [0.9, 0.5, -0.3] } : H_ARMS.armL, aimL: drop > 0.02 ? { finger: [0, -0.2, 1], palm: [0, -1, 0] } : undefined, wristL: [0, 20 * Math.sin(t * 16) * drop, 0], expr: 'smug' };
  }, 0],
  // the time-lapse: across to the window with the violin
  [LAPSE0, walk([[KH[0], KH[2]], [KH[0] + 0.15, KH[2] - 0.5], [KHV[0], KHV[2]]], LAPSE0, LAPSE0 + 0.6, 'walk', { ...H_ARMS, expr: 'neutral' }, { accel: 0.3, step: 1.0, endYaw: 0 }), 0.15],
  // 3 A.M.: playing, eyes closed
  [LAPSE0 + 0.6, (t) => ({ ...STAND([KHV[0], 0, KHV[2]], 6 + 8 * Math.sin(t * 1.3)), ...violinPose(t, t < T('eyes') ? 1 : 1 - ez(t, T('eyes'), T('eyes') + 0.3)), chest: [-4, 6 * Math.sin(t * 1.9), 0], expr: t < T('eyes') ? 'thinking' : 'neutral' }), 0.3],
  // "eyes on the street": turns to the window, the glass up
  [T('eyes') + 0.25, (t) => ({ ...STAND([KHV[0], 0, KHV[2]], 180 - 10 * ez(t, T('eyes') + 0.3, T('irregulars'))), ...MAG_EYE, chest: [8, 0, 0], expr: 'deducing' }), 0.4],
  // Friday, on the pavement: flips each rider a coin, takes a pizza, opens it, reads the report; then looks at the neighbour
  [P2, (t) => {
    const flip = pulse(t, COINFLIP - 0.25, COINFLIP, COINFLIP + 0.5, COINFLIP + 0.8);
    const take = ez(t, HAND_BOX - 0.2, HAND_BOX + 0.25), turnN = ez(t, T('wifi') - 0.1, T('wifi') + 0.4);
    const yaw = lerp(lerp(180, 205, flip), yawTo(H_SIDE, N_POS), turnN);
    const P = { ...STAND([H_SIDE[0], 0, H_SIDE[1]], yaw), expr: turnN > 0.5 ? 'smug' : take > 0.5 ? 'deducing' : 'smug' };
    if (take > 0.02) return { ...P, chest: [10 * take, 0, 0], neck: [12 * take, 0, 0], head: [10 * take, 0, 0], armL: { ik: [0.17, 1.02, 0.36], pole: [0.9, 0.4, -0.3] }, armR: { ik: [-0.17, 1.02, 0.36], pole: [-0.9, 0.4, -0.3] }, aimL: { finger: [0, 0, 1], palm: [-1, 0, 0] }, aimR: { finger: [0, 0, 1], palm: [1, 0, 0] } };
    return flip > 0.02 ? { ...P, armR: { ik: [-0.22, lerp(1.1, 1.42, flip), lerp(0.25, 0.45, flip)], pole: [-0.9, 0.3, -0.3] }, wristR: [0, 0, 40 * flip] } : P;
  }, 0],
  [T('wifi', 0.85), (t) => ({ ...STAND([H_SIDE[0], 0, H_SIDE[1]], -172), expr: 'smug' }), 0.5],
  // the back step at golden hour: beside YOU; leans in with the glass to read every comment
  [P3, (t) => {
    const lean = ez(t, T('comments') - 0.2, T('comments') + 0.35) * (1 - ez(t, T('haters') + 0.2, T('haters') + 0.7));
    const P = STEP_SIT([H_STEP[0], 0, H_STEP[1]], { chest: [16 + 22 * lean, -28 * lean, 0], neck: [10 * lean, -10 * lean, 0], head: [6 * lean, -16 * lean, 0], armR: { ik: [-0.14, 0.5, 0.42], pole: [-0.9, 0.5, -0.3] }, expr: lean > 0.5 ? 'deducing' : t > T('haters') + 0.3 ? 'smug' : 'neutral' });
    return lean > 0.02 ? { ...P, ...MAG_EYE } : { ...P, ...HAND_KNEE_L };
  }, 0],
  // night: cross-legged on the blanket at the tent door, reading the page on his phone by the candle
  [TELE, (t) => {
    const up = ez(t, T('lost') - 0.3, T('lost') + 0.3);
    return CROSS([H_RUG[0], 0, H_RUG[1]], 0, { chest: [10 - 8 * up, 0, 0], neck: [10 - 12 * up, 8 * up, 0], head: [16 - 22 * up, 10 * up, 0], armL: { ik: [0.1, 0.6, 0.44], pole: [0.9, 0.2, -0.3] }, aimL: { finger: [0, 0.55, 1], palm: [0, 1, -0.5] }, armR: { ik: [-0.24, 0.36, 0.3], pole: [-0.9, 0.4, -0.3] }, expr: t > T('keep') ? 'happy' : up > 0.5 ? 'shy' : 'neutral' });
  }, 0],
];

// ------------------------------------------------------------------ YOU
const holdPad = (look = 1) => ({ armL: { ik: [0.11, 1.0, 0.3], pole: [0.8, 0.2, -0.4] }, armR: { ik: [-0.11, 1.0, 0.3], pole: [-0.8, 0.2, -0.4] }, head: [24 * look, 0, 0], neck: [8 * look, 0, 0] });
// the gym bag sits on the grass by YOU's right foot; YOU crouches for it before following him, carries it by the handle
// (the right arm is then driven by holdBag(), which keeps the hand on the handle and the bag out of everyone's body)
const TPICK = T('watson', 0.62), TGRIP = TPICK + 0.42, TUP = TGRIP + 0.5;
const TLIFT0 = T('bag') - 0.55, TLIFT1 = T('bag') - 0.05;
const crouch = (t) => pulse(t, TPICK, TGRIP, TGRIP + 0.08, TUP + 0.05);
// a squat that keeps both feet planted: the pelvis drops and slides back by exactly what the bent legs take up
const CROUCH = (k) => {
  const hA = deg(72 * k), kA = deg(104 * k), L1 = 0.43, L2 = 0.42;
  const lift = L1 * Math.cos(hA) + L2 * Math.cos(hA - kA) - (L1 + L2), back = L1 * Math.sin(hA) + L2 * Math.sin(hA - kA);
  return { lift, pelvisZ: -back, hipL: [-72 * k, 0, 10 * k], hipR: [-72 * k, 0, -14 * k], kneeL: 104 * k, kneeR: 104 * k, ankleL: -32 * k, ankleR: -32 * k, chest: [58 * k, 0, 8 * k], neck: [4 * k, 0, 0] };
};
const Y_PATH = [Y0, [3.95, -3.55], [3.95, -4.5], Y_GATE];
const youSegs = [
  // the opening: notebook in both hands, reading what you wrote; looks up at Holmes
  [-9, (t) => { const up = ez(t, T('hook', 0.5), T('hook', 0.8)); return YSTAND([Y0[0], 0, Y0[1]], yawTo(Y0, H0), { ...holdPad(1 - up), expr: up > 0.5 ? 'starry' : 'neutral' }); }],
  [T('watson') + 0.2, (t) => YSTAND([Y0[0], 0, Y0[1]], yawTo(Y0, H0), { armL: { ik: [0.16, 1.0, 0.28], pole: [0.8, 0.2, -0.4] }, head: [-4 + 14 * crouch(t), 0, 6 * Math.sin(t * 2)], ...CROUCH(crouch(t)), expr: crouch(t) > 0.3 ? 'determined' : 'starry' }), 0.4],
  // follows him to the gate, step for step
  [Y_GO, walk(Y_PATH, Y_GO, AT_GATE + 0.15, 'walk', { armL: { ik: [0.16, 1.0, 0.28], pole: [0.8, 0.2, -0.4] }, expr: 'cute' }, { accel: 0.15, step: 1.3, endYaw: yawTo(Y_GATE, H_GATE) }), 0.25],
  [AT_GATE + 0.15, (t) => {
    const read = ez(t, T('youread') + 0.05, T('youread') + 0.3);
    return YSTAND([Y_GATE[0], 0, Y_GATE[1]], yawTo(Y_GATE, H_GATE) + 10 * (1 - read), { chest: [-10 * read, 0, 0], head: [-6 * read, 0, 0],
      armL: { ik: [0.12, 1.05, 0.26], pole: [0.8, 0.2, -0.4] },
      expr: t > T('bag', 0.5) ? 'shocked' : t > T('gym') + 0.3 ? 'nervous' : read > 0.5 ? 'shocked' : 'happy' });
  }, 0.25],
  // the kitchen: at the table; a coin up to the eye; then slumped over the table at 3 A.M.
  [P1, (t) => {
    const pick = ez(t, T('worth') - 0.3, T('worth') + 0.2) * (1 - ez(t, LAPSE0, LAPSE0 + 0.3));
    return CHAIR_SIT(KY, 0, 0.46, { chest: [6, 0, 0], armL: { ik: [0.18, 0.84, 0.36], pole: [0.9, 0.5, -0.3] },
      armR: pick > 0.02 ? { ik: [lerp(-0.12, -0.06, pick), lerp(0.84, 1.13, pick), lerp(0.36, 0.22, pick)], pole: [-0.9, 0.3, -0.3] } : { ik: [-0.12, 0.84, 0.36], pole: [-0.9, 0.5, -0.3] },
      head: [lerp(18, -4, pick), 0, 0], expr: t > T('worth') + 0.3 ? 'starry' : t > COIN0 + 0.2 ? 'shocked' : 'neutral' });
  }, 0],
  [LAPSE0 + 0.3, (t) => {
    const lift = pulse(t, T('acid') + 0.25, T('acid') + 0.55, T('eyes') + 0.4, T('eyes') + 0.9);
    return CHAIR_SIT(KY, 0, 0.46, { chest: [48 - 34 * lift, 0, 0], neck: [10 - 10 * lift, 0, 0], head: [-14 + 10 * lift, 0, 6 * (1 - lift)],
      armL: { ik: [0.2, 0.84, 0.5], pole: [0.9, 0.7, 0.2] }, armR: { ik: [-0.2, 0.84, 0.5], pole: [-0.9, 0.7, 0.2] }, expr: lift > 0.4 ? 'wide' : 'dazed' });
  }, 0.45],
  // Friday: on the pavement beside Holmes; glares at the neighbour
  [P2, (t) => YSTAND([Y_SIDE[0], 0, Y_SIDE[1]], lerp(lerp(200, yawTo(Y_SIDE, H_SIDE), ez(t, HAND_BOX, HAND_BOX + 0.4)), yawTo(Y_SIDE, N_POS), ez(t, T('wifi', 0.4), T('wifi', 0.6))), { armL: { ik: [0.18, 0.98, 0.22], pole: [0.8, 0.2, -0.4] }, expr: t > T('wifi', 0.55) ? 'glare' : t > OPEN_BOX ? 'shocked' : 'proud' }), 0],
  [T('famous') - 0.1, (t) => YSTAND([Y_SIDE[0], 0, Y_SIDE[1]], yawTo(Y_SIDE, H_SIDE), { expr: 'adore', head: [-6, 0, 4] }), 0.5],
  // golden hour on the step: makes the page; it blows up
  [P3, (t) => {
    const boom = ez(t, BOOM, BOOM + 0.3);
    return STEP_SIT([STEP[0], 0, STEP[1]], { chest: [16 - 10 * boom, 0, 0], neck: [10, 0, 0], head: [12 - 18 * boom, 0, 0], ...PHONE_LOOK_R(0.1 * boom), ...HAND_KNEE_L, expr: t > T('haters') + 0.5 ? 'proud' : t > T('comments') ? 'starry' : boom > 0.5 ? 'shocked' : 'neutral' });
  }, 0],
  // night: out of the back door, across the lawn; finds him; sits down beside him and writes
  [TELE, walk([[STEP[0], STEP[1] - 0.3], [-0.9, 6.4], Y_STAND_N], TELE, FIND, 'walk', { ...Y_DOWN, expr: 'neutral' }, { accel: 0.3, step: 1.1, endYaw: yawTo(Y_STAND_N, H_RUG) }), 0],
  [FIND, (t) => YSTAND(Y_STAND_N && [Y_STAND_N[0], 0, Y_STAND_N[1]], yawTo(Y_STAND_N, H_RUG), { chest: [8, 0, 0], head: [14, 0, 6], armL: { sh: [10, 0, 6], el: -20 }, armR: { sh: [10, 0, -6], el: -20 }, expr: t > T('lost') + 0.4 ? 'adore' : 'neutral' }), 0.3],
  [SIT0, (t) => {
    const k = ez(t, SIT0, SIT0 + 0.8);
    const turn = lerp(yawTo(Y_STAND_N, H_RUG), 0, ez(t, SIT0, SIT0 + 0.5));
    const S = CROSS([Y_RUG[0], 0, Y_RUG[1]], 0, { chest: [16, 0, 0], neck: [12, 0, 0], head: [16, 0, 0], ...PHONE_LOOK_R(-0.08), armL: { ik: [0.05, 0.6, 0.34], pole: [0.9, 0.2, -0.3] }, expr: 'cute' });
    if (k > 0.999) return S;
    return { _blend: [YSTAND([lerp(Y_STAND_N[0], Y_RUG[0], k), 0, lerp(Y_STAND_N[1], Y_RUG[1], k)], turn, { expr: 'happy' }), S, ease.sineInOut(k)] };
  }, 0],
];

// ------------------------------------------------------------------ the others
const M_GO = T('dog') + 0.2;
const mailSegs = [
  [-9, walk([[9.5, -6.5], [6.4, -6.45], M_POS], 2.2, 6.6, 'walk', { armR: { ik: [-0.18, 1.0, 0.25], pole: [-0.9, 0.3, -0.3] }, expr: 'neutral' }, { accel: 0.2, step: 1.2, endYaw: 0 })],
  [6.6, (t) => ({ pos: [M_POS[0], 0, M_POS[1]], yaw: 0, armR: { ik: [-0.16, 1.08, 0.38], pole: [-0.9, 0.3, -0.3] }, armL: { sh: [4, 0, 9], el: -14 }, chest: [-6 * ez(t, T('mailman'), T('mailman') + 0.3), 0, 0], expr: t > T('mailman') + 0.1 ? 'nervous' : 'neutral' }), 0.3],
  // read, he hurries off along the pavement, well clear of the dog
  [M_GO, walk([M_POS, [M_POS[0] + 0.5, -6.95], [M_POS[0] + 6, -7.0]], M_GO, M_GO + 3.4, 'walk', { armR: { ik: [-0.18, 1.0, 0.25], pole: [-0.9, 0.3, -0.3] }, expr: 'nervous' }, { accel: 0.25, step: 1.3 }), 0.3],
];
// riders: ride in along the street and stop; pose on the scooter
const RIDE0 = P2 - 0.3, RIDE_OFF = T('wifi', 0.35);
function riderAt(i, t) {
  const [sx, sz] = RIDE_STOP[i];
  const u = ez(t, RIDE0 + i * 0.25, RIDE0 + 1.2 + i * 0.25, ease.cubicOut);
  const off = ez(t, RIDE_OFF + i * 0.3, RIDE_OFF + 1.6 + i * 0.3, ease.cubicIn);   // and off again, on along the street
  return [lerp(sx + 9, sx, u) - 10 * off, sz];
}
const RIDE_POSE = (pos, x = {}) => ({ pos, yaw: -90, seat: 0.6, hipL: [-70, 0, 8], hipR: [-70, 0, -8], kneeL: 66, kneeR: 66, ankleL: 0, ankleR: 0, chest: [22, 0, 0],
  armL: { ik: [0.24, 1.05, 0.5], pole: [0.9, 0.2, -0.3] }, armR: { ik: [-0.24, 1.05, 0.5], pole: [-0.9, 0.2, -0.3] }, expr: 'happy', ...x });
const neighborPose = (t) => {
  const peek = ez(t, T('pizza', 0.6), T('wifi') - 0.1), bust = ez(t, N_OPEN + 0.3, N_OPEN + 0.6);
  return { pos: [N_POS[0], 0, N_POS[1]], yaw: yawTo(N_POS, H_SIDE), chest: [8 - 14 * bust, 0, 0], head: [6 - 10 * bust, 0, 0],
    armL: { ik: [0.18, 1.0, 0.34], pole: [0.9, 0.4, -0.3] }, armR: { ik: [-0.18, 1.0, 0.34], pole: [-0.9, 0.4, -0.3] }, aimL: { finger: [0, 0, 1], palm: [-1, 0, 0] }, aimR: { finger: [0, 0, 1], palm: [1, 0, 0] },
    expr: bust > 0.4 ? 'busted' : peek > 0.5 ? 'happy' : 'neutral' };
};

// ------------------------------------------------------------------ camera
const yPhoneW = () => wpos(you.parts.phone), hPhoneW = () => wpos(hPhone.screen);
const scrNormal = (o) => { const a = wpos(o, [0, 0, 0]), b = wpos(o, [0, 0, 1]); return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; };
const fillEye = (o, h, fov, extra = 1, n = null) => () => { const c = wpos(o), nn = n ? n() : scrNormal(o), d = (h / 2) / Math.tan(deg(fov) / 2) * extra; return add3(c, norm3(nn), d); };
const padPage = () => pad.g;
const padNormal = () => sub3(add3(yHead(), [0.36, 0.2, 0.16]), wpos(pad.g));   // from the page up over YOU's left shoulder
const YSCR = () => youScreens[0];
// Steady anchors: a character's root (feet) position at a given height. Aiming at heads made the camera sway with
// every walk step and nod; the root moves on smooth paths, so the frame stays calm.
const at = (c, y = 1.2, off = [0, 0, 0]) => [c.root.position.x + off[0], y + off[1], c.root.position.z + off[2]];
const pairAt = (y = 1.2, k = 0.5) => mix3(at(holmes, y), at(you, y), k);
const KW = (x, y, z) => K.W(x, y, z);
const Y_OTS = [0.4, 0.34, -0.16];        // over YOU's left shoulder onto the phone in YOU's lap (night)
const Y_STEP_OTS = [0.24, 0.44, 0.26];   // over YOU's right shoulder on the back step (YOU faces the yard)
const S_ = ease.sineInOut, CIO = ease.cubicInOut;
// every move is one eased glide to a set-up that frames the beat; a set-up then holds with a slow push-in
const camKeys = [
  // the open: the page fills the frame, then one glide up over YOU's shoulder onto Holmes by his tent
  { t: SEAM - DUR, eye: fillEye(pad.g, 0.13, 40, 1.0, padNormal), look: () => wpos(pad.g), fov: 40, stop: true },
  { t: 0.45, eye: fillEye(pad.g, 0.13, 40, 1.0, padNormal), look: () => wpos(pad.g), fov: 40, stop: true },
  { t: 1.3, eye: [3.94, 1.86, -2.25], look: () => mix3(wpos(pad.g), at(holmes, 1.1), 0.55), fov: 48 },   // up over YOU's left shoulder: the page below, Holmes beyond it          // round YOU's left side, clear of the head
  { t: 2.6, eye: [4.7, 1.6, -2.65], look: () => at(holmes, 1.25, [0.3, 0, -0.3]), fov: 42, stop: true },
  { t: T('watson') - 0.05, eye: [4.5, 1.6, -2.5], look: () => at(holmes, 1.25, [0.3, 0, -0.3]), fov: 41, ease: S_ },
  // "Back home, Watson...": wide and side-on, both of them and the bubble; YOU picks the bag up off the grass
  { t: T('watson') + 1.0, eye: [6.25, 1.6, 1.0], look: [2.95, 1.6, -1.95], fov: 48, ease: S_ },
  { t: GOWALK + 0.1, eye: [6.0, 1.6, 0.75], look: [2.95, 1.45, -1.95], fov: 47, ease: S_ },
  // "So you follow him everywhere": behind them, following across the lawn to the gate
  { t: T('follow') + 0.6, eye: () => add3(pairAt(0, 0.6), [1.05, 1.85, 2.6]), look: () => add3(pairAt(1.0, 0.6), [0, 0, -1.4]), fov: 46, ease: S_ },
  // ...up over the fence and down on the pavement: the mailman
  { t: T('mailman') + 0.35, eye: [8.35, 1.5, -5.75], via: [7.0, 3.1, -3.6], look: [4.25, 1.15, -5.8], fov: 44, ease: CIO },
  { t: T('dog') - 0.05, eye: [8.05, 1.45, -5.75], look: [4.2, 1.1, -5.8], fov: 43, ease: S_ },
  // the dog: down to it
  { t: T('dog') + 0.6, eye: [7.85, 1.35, -5.95], look: [4.05, 0.95, -5.6], fov: 44, ease: S_ },
  // "Then you.": round to the street side as he spins on YOU; the two of them face to face
  { t: T('youread') + 0.45, eye: [3.72, 1.52, -8.6], via: [6.4, 1.6, -8.4], look: [3.82, 1.2, -5.05], fov: 42, ease: CIO },
  { t: T('gym') + 1.4, eye: [3.72, 1.5, -8.35], look: [3.82, 1.28, -5.05], fov: 41, ease: S_ },
  // the gym bag: in on the bag and his nose
  { t: T('bag') + 0.45, eye: [3.78, 1.42, -8.05], look: [3.84, 1.25, -5.05], fov: 40, ease: S_ },
  { t: T('bag') + 1.4, eye: [3.78, 1.42, -7.9], look: [3.84, 1.25, -5.05], fov: 39, ease: S_ },
  // "Back home, his rent...": back for the bubble beside him, then into it
  { t: T('rent') + 0.7, eye: BUB(1).from, look: () => mix3(bubC(BUB(1), T('rent') + 0.7), at(holmes, 1.25), 0.45), fov: 44, ease: S_ },
  { t: T('rent', 0.75), eye: BUB(1).from, look: () => mix3(bubC(BUB(1), T('rent', 0.75)), at(holmes, 1.25), 0.4), fov: 43, ease: S_ },
  { t: P1 - 1e-4, eye: () => bubFill(BUB(1), P1 - 1e-3), look: () => bubC(BUB(1), P1 - 1e-3), fov: 40, ease: ease.sineIn },
  // ...out of it in the kitchen: the coins on the table
  { t: P1, eye: () => bubFill(BUB(2), P1 + 1e-3), look: () => bubC(BUB(2), P1 + 1e-3), fov: 40, stop: true },
  { t: COIN0 + 0.6, eye: KW(1.6, 1.65, 2.45), look: KW(0.32, 1.18, -0.25), fov: 48, ease: CIO },
  // "Each one is worth hundreds now": YOU, the coin to the eye
  { t: T('worth') + 0.25, eye: KW(-0.05, 1.3, 1.4), look: KW(-0.18, 1.4, -0.45), fov: 46, ease: S_ },
  { t: T('anything') - 0.15, eye: KW(-0.05, 1.3, 1.3), look: KW(-0.18, 1.4, -0.45), fov: 45, ease: S_ },
  // the time-lapse: back and wide, the window going dark
  { t: LAPSE1 - 0.3, eye: KW(0.1, 1.65, 2.65), look: KW(0.45, 1.15, -0.6), fov: 48, ease: S_ },
  { t: T('violin') + 1.0, eye: KW(0.3, 1.58, 2.0), look: KW(0.5, 1.2, -0.7), fov: 46, ease: S_ },
  // the acid: down onto the table, YOU jolted awake
  { t: T('acid', 0.5), eye: KW(0.55, 1.55, 1.8), look: KW(0.12, 1.05, -0.3), fov: 46, ease: S_ },
  { t: TE('acid') + 0.1, eye: KW(0.52, 1.53, 1.65), look: KW(0.12, 1.05, -0.3), fov: 45, ease: S_ },
  // "eyes on the street": round to his side at the window
  { t: T('eyes') + 0.9, eye: KW(2.0, 1.5, -1.62), look: KW(0.85, 1.55, -0.85), fov: 48, ease: S_ },
  { t: T('irregulars') + 0.6, eye: BUB(3).from, look: () => bubC(BUB(3), T('irregulars') + 0.6), fov: 44, ease: S_ },
  { t: P2 - 1e-4, eye: () => bubFill(BUB(3), P2 - 1e-3), look: () => bubC(BUB(3), P2 - 1e-3), fov: 40, ease: ease.sineIn },
  // Friday on the pavement: out of the bubble; the riders pull up
  { t: P2, eye: () => bubFill(BUB(4), P2 + 1e-3), look: () => bubC(BUB(4), P2 + 1e-3), fov: 40, stop: true },
  { t: T('riders') + 1.2, eye: [4.75, 2.3, -12.2], look: [4.65, 0.95, -6.4], fov: 48, ease: CIO },
  // the pizza and its report
  { t: OPEN_BOX + 0.2, eye: [4.5, 1.6, -7.25], look: [4.38, 1.3, -5.75], fov: 40, ease: S_ },
  { t: T('pizza') + 2.4, eye: [4.42, 1.55, -6.6], look: () => wpos(boxes[0].note), fov: 38, ease: S_ },
  // the neighbour, caught
  { t: N_OPEN + 0.35, eye: [6.3, 1.55, -6.6], look: () => at(neighbor, 1.42), fov: 46, ease: CIO },
  { t: T('wifi') + 1.9, eye: [6.45, 1.55, -6.45], look: () => at(neighbor, 1.42), fov: 45, ease: S_ },
  // "But Watson didn't just follow him. He made him famous": the two of them, then the bubble
  { t: T('famous') + 0.75, eye: [3.9, 1.6, -9.5], via: [5.6, 1.7, -8.6], look: [3.9, 1.3, -5.42], fov: 44, ease: CIO },
  { t: T('magazine') + 0.1, eye: [3.9, 1.6, -9.2], look: [3.9, 1.35, -5.42], fov: 43, ease: S_ },
  { t: T('magazine', 0.6), eye: BUB(5).from, look: () => mix3(bubC(BUB(5), T('magazine', 0.6)), at(holmes, 1.3), 0.4), fov: 44, ease: S_ },
  { t: P3 - 1e-4, eye: () => bubFill(BUB(5), P3 - 1e-3), look: () => bubC(BUB(5), P3 - 1e-3), fov: 40, ease: ease.sineIn },
  // golden hour on the back step: out of the bubble, onto YOU's phone: the page is made; it blows up
  { t: P3, eye: () => bubFill(BUB(6), P3 + 1e-3), look: () => bubC(BUB(6), P3 + 1e-3), fov: 40, stop: true },
  { t: T('page') + 0.1, eye: BUB(6).from, look: [-1.66, 0.95, 7.45], fov: 44, ease: S_ },
  // over YOU's right shoulder onto the phone: the page is made; it blows up
  { t: PRESS - 0.05, eye: () => add3(yPhoneW(), Y_STEP_OTS), via: [-1.8, 3.4, 7.3], look: () => yPhoneW(), fov: 36, ease: CIO },
  { t: BOOM + 0.8, eye: () => add3(yPhoneW(), mix3(Y_STEP_OTS, [0, 0, 0], 0.1)), look: () => yPhoneW(), fov: 35, ease: S_ },
  // out in front: Holmes leans in with his glass to read every comment; the replies; they log off
  { t: T('comments') + 0.45, eye: [-1.64, 1.3, 4.2], look: [-1.66, 0.95, 7.45], fov: 46, ease: CIO },
  { t: CARD0 + 0.3, eye: [-1.64, 1.45, 4.3], look: [-1.66, 1.45, 7.0], fov: 47, ease: S_ },
  { t: T('logoff') + 0.6, eye: [-1.64, 1.45, 4.5], look: [-1.66, 1.45, 7.0], fov: 46, ease: S_ },
  // a short look up at the sky as the sun goes down (the set changes behind our backs) and down onto the tent
  { t: TELE - 0.35, eye: [-1.4, 1.6, 4.9], look: [-1.0, 6.6, 7.9], fov: 52, ease: S_ },
  { t: TELE + 0.3, eye: [-0.5, 1.75, 5.5], look: [0.2, 6.6, 3.0], fov: 52, ease: S_ },
  { t: T('night', 0.6), eye: [1.35, 1.5, 6.9], look: [-0.6, 0.85, 4.55], fov: 46, ease: CIO },
  // "Not the comments. Just what you wrote.": his phone
  // "Not the comments. Just what you wrote.": in on his face in the candlelight, low in frame; the page itself comes up
  // beside him as a phone card (drawPhoneCard), so the words are always square to the viewer and never under a thumb
  { t: T('notcomm') + 0.1, eye: [-0.58, 1.0, 5.55], via: [0.9, 1.35, 5.9], look: [-0.88, 1.17, 4.3], fov: 48, ease: CIO },
  { t: TE('wrote') + 0.2, eye: [-0.58, 1.0, 5.42], look: [-0.88, 1.17, 4.3], fov: 47, ease: S_ },
  // he looks up at YOU; the bubble: the two of them by the fire, back home
  { t: T('lost', 0.45), eye: [-0.55, 1.28, 5.8], look: [-0.82, 1.12, 4.3], fov: 46, ease: CIO },
  { t: SIT0 + 0.1, eye: [-0.55, 1.27, 5.65], look: [-0.82, 1.12, 4.3], fov: 45, ease: S_ },
  // "So you keep writing": the two of them on the blanket
  { t: SIT0 + 1.0, eye: [-0.5, 1.2, 6.25], look: [-0.6, 0.75, 4.3], fov: 42, ease: S_ },
  // over YOU's shoulder, into the note: the first line, and the white of the page
  { t: TYPE0 + 0.9, eye: () => add3(yPhoneW(), Y_OTS), via: [0.65, 1.3, 5.4], look: () => yPhoneW(), fov: 36, ease: CIO },
  { t: SEAM, eye: fillEye(YSCR(), 0.09, 40, 1.0), look: () => wpos(YSCR()), fov: 40, ease: ease.cubicIn },
];
const rig = new Rig(camKeys, { hand: [[-3, 0.0012], [DUR + 3, 0.0012]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 600);
const AP = [[-1, 0], [0.4, 0], [OPEN1, 5], [AT_GATE, 6], [T('bag'), 10], [P1 - 0.4, 3], [P1, 0], [P1 + 0.5, 7], [LAPSE0, 5], [T('acid'), 10], [P2 - 0.4, 3], [P2, 0], [P2 + 0.5, 6], [OPEN_BOX, 10],
  [P3 - 0.4, 3], [P3, 0], [P3 + 0.5, 8], [BOOM + 0.5, 6], [CARD0, 5], [TELE, 3], [FIND, 7], [T('notcomm'), 5], [T('lost'), 7], [TYPE0 + 0.5, 6], [SEAM - 0.5, 0]];
function lensAt(t, cs) { return { focus: cs.dist, ap: keyed(t, AP) }; }

// ------------------------------------------------------------------ light & grade
const ENV_KEYS = [
  [-2, 'day'], [P1 - 0.01, 'day'], [P1, 'indoor'], [LAPSE0, 'indoor'], [LAPSE1, 'kNight'], [P2 - 0.01, 'kNight'], [P2, 'day'], [P3 - 0.01, 'day'], [P3, 'golden'],
  [CRANE0, 'golden'], [TELE + 0.3, 'moon'], [SEAM - 0.01, 'moon'], [SEAM, 'day'], [DUR + 2, 'day'],
];
const inKitchen = (t) => t >= P1 && t < P2;
const SUN = (t) => {
  if (inKitchen(t)) return t < LAPSE0 + 0.6 ? [0.25, 0.5, -0.83] : [0.35, 0.45, -0.82];   // through the kitchen window (sun, then moon)
  if (t >= P3 && t < TELE) return [0.72, 0.3, -0.62];
  if (t >= TELE) return [0.45, 0.6, -0.66];
  return [0.32, 0.61, -0.73];
};
const G = {
  day: { bloom: 0.22, thr: 1.3, expo: 1.0, sat: 1.08, con: 1.05, vig: 0.22, lift: [0.008, 0.01, 0.03], gain: [1.02, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] },
  indoor: { bloom: 0.3, thr: 1.2, expo: 1.04, sat: 1.06, con: 1.08, vig: 0.32, lift: [0.01, 0.006, 0.02], gain: [1.05, 1.0, 0.93], fade: 0, fadeCol: [0, 0, 0] },
  night3: { bloom: 0.45, thr: 1.0, expo: 1.04, sat: 0.98, con: 1.1, vig: 0.44, lift: [0.004, 0.01, 0.04], gain: [0.98, 0.96, 1.06], fade: 0, fadeCol: [0, 0, 0] },
  golden: { bloom: 0.34, thr: 1.15, expo: 1.0, sat: 1.12, con: 1.06, vig: 0.28, lift: [0.015, 0.008, 0.02], gain: [1.07, 1.0, 0.9], fade: 0, fadeCol: [0, 0, 0] },
  night: { bloom: 0.5, thr: 0.95, expo: 1.08, sat: 0.95, con: 1.1, vig: 0.42, lift: [0.0, 0.01, 0.045], gain: [0.96, 0.96, 1.08], fade: 0, fadeCol: [0, 0, 0] },
  sepia: { bloom: 0.25, thr: 1.2, expo: 1.02, sat: 0.9, con: 1.04, vig: 0.3, lift: [0.02, 0.01, 0.0], gain: [1.06, 1.0, 0.9], fade: 0, fadeCol: [0, 0, 0] },
  white: { bloom: 0.6, thr: 1.0, expo: 1.2, sat: 1.0, con: 1.0, vig: 0.1, lift: [0, 0, 0], gain: [1, 1, 1], fade: 1, fadeCol: [1, 1, 1] },
};
const GRADE_KEYS = [
  [-2, 'white'], [0.0, 'white'], [0.42, 'day'], [P1 - 0.3, 'day'], [P1 - 0.05, 'sepia'], [P1 + 0.05, 'sepia'], [P1 + 0.35, 'indoor'], [LAPSE0, 'indoor'], [LAPSE1, 'night3'],
  [P2 - 0.3, 'night3'], [P2 - 0.05, 'sepia'], [P2 + 0.05, 'sepia'], [P2 + 0.35, 'day'], [P3 - 0.3, 'day'], [P3 - 0.05, 'sepia'], [P3 + 0.05, 'sepia'], [P3 + 0.35, 'golden'],
  [CRANE0, 'golden'], [TELE + 0.4, 'night'], [SEAM - 0.4, 'night'], [SEAM, 'white'], [DUR + 2, 'white'],
];
const RIMS = (t) => {
  if (t < P1) return [[0.3, 0.5, -0.8], '#fff1d0', 0.9];
  if (inKitchen(t)) return t < LAPSE0 + 0.4 ? [[0.25, 0.5, -0.83], '#ffe6c0', 0.8] : [[0.3, 0.45, -0.84], '#9db8ff', 1.0];
  if (t < P3) return [[0.3, 0.5, -0.8], '#fff1d0', 0.9];
  if (t < TELE) return [[0.72, 0.3, -0.62], '#ffc27a', 1.2];
  return [[0.0, 0.2, -1.0], '#ffb060', 1.1];     // candle and tent glow, from behind
};
// the sky beyond the kitchen window
const KSKY = [[-1, '#9fd3f2'], [LAPSE0, '#9fd3f2'], [LAPSE0 + 0.45, '#f6a06a'], [LAPSE0 + 0.85, '#3a3f78'], [LAPSE1, '#141a3a'], [99, '#141a3a']];
const colAt = (t, keys) => { let i = 0; while (i < keys.length - 2 && t >= keys[i + 1][0]) i++; const [a, ca] = keys[i], [b, cb] = keys[i + 1]; return new THREE.Color(ca).lerp(new THREE.Color(cb), ramp(t, a, b)); };

// ------------------------------------------------------------------ props: placements
const PILE = [[0.18, 0.05], [0.26, 0.12], [0.2, 0.2], [0.3, 0.02], [0.12, 0.13], [0.24, 0.06]];
function coinsAt(t) {
  const hand = holmes.parts.armL.hand;
  coins.forEach((c, i) => {
    if (!inKitchen(t)) { c.visible = false; return; }
    const td = COIN0 + i * 0.17, land = td + 0.3;
    const rest = K.W(PILE[i][0], K.TOPY + 0.004 + (i === 1 || i === 4 ? 0.006 : 0), PILE[i][1] + 0.15);
    if (i === 3 && t > T('worth') - 0.1 && t < LAPSE0 + 0.2) { attach(c, you.parts.armR.hand, [0, -0.09, 0.03], [Math.PI / 2, 0, 0.3]); return; }
    if (t < td) { c.visible = false; return; }
    if (t < land) {
      const u = ramp(t, td, land), h = wpos(hand, [0, -0.1, 0.04]);
      const p = [lerp(h[0], rest[0], u), lerp(h[1], rest[1], u * u), lerp(h[2], rest[2], u)];
      place(c, p, [u * 9, u * 4, 0]); return;
    }
    const b = Math.max(0, 1 - (t - land) * 3) * Math.abs(Math.sin((t - land) * 22)) * 0.03;
    place(c, add3(rest, [0, b, 0]), [0.08 * Math.sin(i * 3) * Math.max(0, 1 - (t - land) * 2), i, 0]);
  });
}
function violinAt(t) {
  const show = inKitchen(t) && t > LAPSE0 + 0.35 && t < T('eyes') + 0.3;
  vio.v.visible = show; vio.bow.visible = show;
  if (!show) return;
  // under the chin on his left shoulder, neck out to his left-front; the bow in his right hand across the strings
  attach(vio.v, holmes.parts.chest, [0.17, 0.43, 0.13], [deg(-100), deg(0), deg(-62)]);
  attach(vio.bow, holmes.parts.armR.hand, [0, -0.08, 0.03], [deg(10), 0, deg(95)]);
}
function chemAt(t) {
  chem.g.visible = inKitchen(t) && t > LAPSE0 + 0.2;
  if (!chem.g.visible) return;
  place(chem.g, K.W(0.48, K.TOPY, 0.05), [0, 0.4, 0]);
  const boil = ez(t, LAPSE0 + 0.5, T('acid'));
  chem.liq.scale.set(0.06, 0.05 + 0.02 * boil + 0.006 * Math.sin(t * 30) * boil, 0.06);
  chem.flame.scale.setScalar(0.8 + 0.25 * Math.sin(t * 40));
  for (let i = 0; i < K.burns.length; i++) K.burns[i].material.opacity = ez(t, DRIP0 + 0.25 + i * 0.35, DRIP0 + 0.6 + i * 0.35);
}
function boxesAt(t) {
  const [b0, b1] = boxes;
  const fri = t >= P2 && t < P3;
  b0.g.visible = fri; b1.g.visible = fri;
  if (!fri) return;
  // the report pizza: on rider 2's box... handed to Holmes, opened
  const r2 = riders[1];
  const onRider = mWorld(add3(wpos(r2.parts.chest, [0, 0.12, 0.38]), [0, 0, 0]), [0, deg(-90), 0]);
  const inHands = () => { const a = wpos(holmes.parts.armL.hand), b = wpos(holmes.parts.armR.hand); return mWorld(add3(mix3(a, b, 0.5), [0, -0.05, 0]), [0, deg(holmes.root.rotation.y * 180 / Math.PI) * 0 + holmes.root.rotation.y, 0])(); };
  if (t < HAND_BOX - 0.2) placeBetween(b0.g, onRider, onRider, 0);
  else { const k = ez(t, HAND_BOX - 0.2, HAND_BOX + 0.25); placeBetween(b0.g, onRider, inHands, k); b0.g.matrix.elements[13] += 0.35 * Math.sin(Math.PI * k); }
  b0.lid.rotation.x = -deg(105) * ez(t, OPEN_BOX, OPEN_BOX + 0.35, ease.backOut);
  b0.note.position.y = 0.065 + 0.08 * ez(t, OPEN_BOX + 0.3, OPEN_BOX + 0.6);
  b0.note.rotation.x = deg(60) * ez(t, OPEN_BOX + 0.3, OPEN_BOX + 0.6);
  // the neighbour's
  const a = wpos(neighbor.parts.armL.hand), b = wpos(neighbor.parts.armR.hand);
  place(b1.g, add3(mix3(a, b, 0.5), [0, -0.05, 0]), [0, neighbor.root.rotation.y, 0]);
  b1.lid.rotation.x = -deg(105) * ez(t, N_OPEN, N_OPEN + 0.35, ease.backOut);
  b1.note.position.y = 0.065 + 0.1 * ez(t, N_OPEN + 0.25, N_OPEN + 0.55);
  b1.note.rotation.x = deg(75) * ez(t, N_OPEN + 0.25, N_OPEN + 0.55);
}

// ------------------------------------------------------------------ solid props: the gym bag never enters a body
// Bodies are capsules hung on the rig's joints; the bag is a capsule along its own x. Each frame the bag is pushed
// out of every capsule it overlaps (and kept above the grass), then YOU's right hand is put back on its handle.
const _a = new THREE.Vector3(), _b = new THREE.Vector3();
const jp = (j, off = [0, 0, 0]) => { j.updateMatrixWorld(true); return j.localToWorld(_a.set(...off)).toArray(); };
function segSeg(p1, q1, p2, q2) {   // closest points between segments p1q1 and p2q2
  const d1 = sub3(q1, p1), d2 = sub3(q2, p2), r = sub3(p1, p2);
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const a = dot(d1, d1), e = dot(d2, d2), f = dot(d2, r);
  let s = 0, t = 0;
  if (a < 1e-9 && e < 1e-9) { s = 0; t = 0; }
  else if (a < 1e-9) { t = clamp(f / e, 0, 1); }
  else {
    const c = dot(d1, r);
    if (e < 1e-9) { s = clamp(-c / a, 0, 1); }
    else {
      const b = dot(d1, d2), den = a * e - b * b;
      s = den > 1e-9 ? clamp((b * f - c * e) / den, 0, 1) : 0;
      t = (b * s + f) / e;
      if (t < 0) { t = 0; s = clamp(-c / a, 0, 1); } else if (t > 1) { t = 1; s = clamp((b - c) / a, 0, 1); }
    }
  }
  return [add3(p1, d1, s), add3(p2, d2, t)];
}
const limb = (A, B, r) => () => [jp(A), jp(B), r];
function bodyCapsules(c, { torso, head, legR = 0.08, armR = 0.06, skipArm = null }) {
  const p = c.parts, out = [
    () => [jp(p.chest, [0, torso[0], 0]), jp(p.chest, [0, torso[1], 0]), torso[2]],
    () => [jp(p.headJ, [0, 0.06, 0.02]), jp(p.headJ, [0, 0.16, 0]), head],
  ];
  for (const s of ['L', 'R']) {
    const lg = p['leg' + s];
    out.push(limb(lg.hip, lg.knee, legR), limb(lg.knee, lg.ankle, legR - 0.01));
    if (skipArm === s) continue;
    const a = p['arm' + s];
    out.push(limb(a.shoulder, a.elbow, armR), limb(a.elbow, a.wrist, armR - 0.01));
  }
  return out;
}
const BODIES = [
  ...bodyCapsules(holmes, { torso: [-0.52, 0.42, 0.2], head: 0.17 }),
  ...bodyCapsules(you, { torso: [-0.06, 0.45, 0.17], head: 0.15, legR: 0.075, armR: 0.055, skipArm: 'R' }),
  () => [jp(you.parts.pelvis, [-0.04, -0.03, 0]), jp(you.parts.pelvis, [0.04, -0.03, 0]), 0.15],
];
const BAG_R = 0.115, BAG_HALF = 0.26, BAG_GRIP = 0.2, BAG_GAP = 0.012;
const BAG_GROUND = [-0.34, BAG_R + 0.002, 0.3], BAG_CARRY = [-0.33, 0.56, 0.04], BAG_OFFER = [-0.04, 1.18, 0.34];
const bagAxis = (yaw) => [Math.cos(yaw) * BAG_HALF, 0, -Math.sin(yaw) * BAG_HALF];
// worst overlap of a bag at centre c, axis yaw, with any body (negative = clear by that much)
function bagOverlap(c, yaw) {
  const ax = bagAxis(yaw), A = sub3(c, ax), B = add3(c, ax);
  let worst = -9, hit = null;
  for (const body of BODIES) {
    const [P, Q, r] = body();
    const [x, y] = segSeg(A, B, P, Q);
    const pen = BAG_R + r - Math.hypot(...sub3(x, y));
    if (pen > worst) { worst = pen; hit = [x, y]; }
  }
  return [worst, hit];
}
function holdBag(t) {
  const yy = you.root.rotation.y;
  const lift = ez(t, TLIFT0, TLIFT1), carry = ez(t, TGRIP, TUP);
  let local = t < TGRIP ? BAG_GROUND : lift > 0 ? mix3(BAG_CARRY, BAG_OFFER, lift) : mix3(BAG_GROUND, BAG_CARRY, carry);
  // a little swing while it hangs from the hand
  const swing = t > TUP && lift < 1 ? 0.07 * Math.sin(t * 6.2) * (1 - lift) : 0;
  let yaw = yy + lerp(-Math.PI / 2, 0, lift);
  you.root.updateMatrixWorld(true);
  let c = you.root.localToWorld(_b.set(...local)).toArray();
  const solve = (c) => {   // push out of bodies (a few relaxation passes), never into the ground
    for (let it = 0; it < 6; it++) {
      const [pen, hit] = bagOverlap(c, yaw);
      if (pen <= -BAG_GAP) break;
      c = add3(c, norm3(sub3(hit[0], hit[1])), pen + BAG_GAP);
      c[1] = Math.max(c[1], BAG_R + 0.002);
    }
    return c;
  };
  c = solve(c);
  if (t >= TPICK) {
    const toL = (w) => new THREE.Vector3(...you.root.worldToLocal(_b.set(...w)).toArray());
    const pole = new THREE.Vector3(-0.9, 0.2, -0.4);
    const grab = (w) => { you.reach(-1, toL(w), pole); you.aimHand(-1, new THREE.Vector3(0, -1, 0.05), new THREE.Vector3(1, 0, 0)); you.root.updateMatrixWorld(true); return jp(you.parts.armR.hand); };
    if (t < TGRIP) grab(mix3(jp(you.parts.armR.hand), add3(c, [0, BAG_GRIP, 0]), ez(t, TPICK, TGRIP)));   // reaching down for it
    else {
      // the bag hangs from the hand: reach for the handle, hang the bag off wherever the hand got to, keep it out of bodies
      for (let it = 0; it < 3; it++) c = solve(sub3(grab(add3(c, [0, BAG_GRIP, 0])), [0, BAG_GRIP, 0]));
    }
  }
  place(bag.g, c, [0, yaw, swing]);
}

// ------------------------------------------------------------------ seek(t)
const SHUTTER = 0.5 / FPS;
function seek(t0) {
  const t = t0 >= SEAM ? t0 - DUR : t0;
  const yard1 = t < P1, kitchen = inKitchen(t), fri = t >= P2 && t < P3, eve = t >= P3;

  // ---- characters
  poseSeq(holmes, t, holmesSegs);
  poseSeq(you, t, youSegs);
  mailman.root.visible = yard1; dog.g.visible = yard1;
  if (yard1) {
    poseSeq(mailman, t, mailSegs);
    dog.g.position.set(D_POS[0], 0, D_POS[1]); dog.g.rotation.y = deg(18);
    const look = pulse(t, T('dog') - 0.2, T('dog') + 0.1, T('youread'), T('youread') + 0.3);
    dog.set(t, { tilt: 22 * look, wag: 0.4 + 0.6 * look, pant: 1 - 0.7 * look, look: 10 * look });
  }
  riders.forEach((r, i) => {
    r.root.visible = fri; scooters[i].g.visible = fri;
    if (!fri) return;
    const [x, z] = riderAt(i, t);
    scooters[i].g.position.set(x, 0, z); scooters[i].g.rotation.y = deg(-90);
    scooters[i].wheels.forEach((w) => { w.rotation.x = -(x - RIDE_STOP[i][0]) / 0.17; });
    const catchK = i === 0 ? pulse(t, COINFLIP + 0.1, COINFLIP + 0.35, COINFLIP + 0.8, COINFLIP + 1.2) : 0;
    const give = i === 1 ? pulse(t, HAND_BOX - 0.5, HAND_BOX - 0.2, HAND_BOX + 0.1, HAND_BOX + 0.5) : 0;
    applyPose(r, RIDE_POSE([x + 0.05, 0, z], { ...(catchK > 0.02 ? { armR: { ik: [-0.3, lerp(1.05, 1.45, catchK), 0.3], pole: [-0.9, 0.3, -0.3] } } : {}),
      ...(i === 1 ? { armL: { ik: [0.2, 1.05 + 0.05 * give, 0.4 + 0.15 * give], pole: [0.9, 0.2, -0.3] }, armR: { ik: [-0.2, 1.05 + 0.05 * give, 0.4 + 0.15 * give], pole: [-0.9, 0.2, -0.3] }, chest: [22, 30 * give, 0] } : {}),
      head: [0, 35, 0], expr: 'happy' }));
  });
  neighbor.root.visible = fri;
  if (fri) applyPose(neighbor, neighborPose(t));

  pipe.visible = !kitchen && !(t >= TELE) && !(fri && t > HAND_BOX - 0.3 && t < T('wifi'));
  glass.visible = (yard1 && t > AT_GATE - 0.3 && t < T('gym') + 0.1) || (kitchen && t > T('eyes') + 0.2) || (eve && t < TELE && t > T('comments') - 0.3 && t < T('haters') + 0.6);
  hPhone.g.visible = t >= TELE;
  you.parts.phone.visible = eve;
  holmes.disguise('none');

  // ---- screens
  if (you.parts.phone.visible) {
    if (t < TELE) {
      if (t < BOOM) scrYou.draw('create', { typed: Math.round(20 * ez(t, P3 + 0.2, T('page', 0.7))) / 20, press: ez(t, PRESS, PRESS + 0.1) });
      else scrYou.draw('profile', { followers: Math.round(Math.pow(10, 6.08 * ez(t, BOOM, BOOM + 1.0, ease.cubicIn))) - 1, boom: t > BOOM + 0.5 });
    } else if (t < TYPE0) scrYou.draw('type', { k: 0, blink: t * 2 });
    else scrYou.draw('type', { k: Math.round(40 * ez(t, TYPE0 + 0.2, SEAM - 0.4)) / 40, blink: t * 2 });
  }
  if (hPhone.g.visible) {
    scrH.draw('post', { scroll: Math.round(30 * ez(t, T('notcomm') - 0.1, T('wrote') + 0.2)) / 30, glow: t > T('wrote') + 0.1 });
    hPhone.mat.color.setScalar(1.25);
  }
  // the notebook page: the first line, handwritten
  if (!seek.padDrawn) {
    const g = pad.canvas.getContext('2d');
    g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 300, 420);
    g.strokeStyle = 'rgba(80,120,200,0.3)'; g.lineWidth = 2; for (let y = 70; y < 420; y += 38) { g.beginPath(); g.moveTo(0, y); g.lineTo(300, y); g.stroke(); }
    g.strokeStyle = 'rgba(220,80,80,0.35)'; g.beginPath(); g.moveTo(36, 0); g.lineTo(36, 420); g.stroke();
    g.fillStyle = '#1f3a8a'; g.font = '600 28px Poppins'; g.textAlign = 'center';
    ['If Sherlock', 'Holmes lives', 'in your', 'backyard,'].forEach((l, i) => g.fillText(l, 160, 140 + i * 38));
    pad.page.map.needsUpdate = true; seek.padDrawn = true;
  }

  // ---- props
  nb.tent.g.visible = true; nb.tent.g.scale.set(1, 1, 1);
  nb.gate.rotation.y = fri ? 0 : -deg(95);   // open behind them on the first day; shut on Friday
  home.door.rotation.y = deg(t >= TELE ? 100 : 0);
  // notebook: in both hands at the opening, then in YOU's left hand
  pad.g.visible = yard1;
  if (yard1) {
    if (t < T('watson') + 0.25) { const a = wpos(you.parts.armL.hand), b = wpos(you.parts.armR.hand); place(pad.g, add3(mix3(a, b, 0.5), [0, 0.02, 0]), [deg(42), you.root.rotation.y + Math.PI, 0]); }
    else attach(pad.g, you.parts.armL.hand, [0, -0.1, 0.05], [Math.PI / 2, 0, 0]);
  }
  bag.g.visible = yard1;
  if (yard1) holdBag(t);
  bag.tag.rotation.z = 0.25 * Math.sin(t * 3.1);
  letters.visible = yard1 && t > 3;
  if (letters.visible) attach(letters, mailman.parts.armR.hand, [0, -0.08, 0.05], [Math.PI / 2, 0, 0.2]);
  coinsAt(t); violinAt(t); chemAt(t); boxesAt(t);
  candle.g.visible = t >= TELE;
  if (candle.g.visible) place(candle.g, [-0.42, 0.012, 4.62]);
  rug.visible = t >= TELE;
  // the kitchen: clock, sky, lamp
  {
    const minutes = lerp(16 * 60 + 10, 27 * 60, ez(t, LAPSE0, LAPSE1, ease.sineInOut));
    K.clock.hMin.rotation.z = -(minutes % 60) / 60 * Math.PI * 2;
    K.clock.hHour.rotation.z = -((minutes / 60) % 12) / 12 * Math.PI * 2;
    K.sky.color.copy(colAt(t, KSKY));
    K.moonM.opacity = ez(t, LAPSE0 + 0.6, LAPSE1);
    K.roofM.color.copy(new THREE.Color('#6f8aa6').lerp(new THREE.Color('#1c2238'), ez(t, LAPSE0 + 0.3, LAPSE1)));
    const lamp = ez(t, LAPSE0 + 0.5, LAPSE0 + 0.6);
    K.shade.material.emissiveIntensity = 0.9 * lamp; K.bulb.material.emissiveIntensity = 2.2 * lamp;
  }

  // ---- camera
  const cs = rig.at(t);
  camera.position.set(...cs.eye); camera.up.set(0, 1, 0); camera.lookAt(...cs.look);
  camera.fov = cs.fov;
  if (window.__camOverride) { const o = window.__camOverride; camera.position.set(...o.eye); camera.lookAt(...o.look); camera.fov = o.fov; }
  camera.near = (t < 0.6 || t > TYPE0) ? 0.01 : 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);

  // ---- bubbles and cards
  bh.m.visible = false;
  const B = bubbleAt(t);
  if (B) {
    const c = bubC(B, t);
    const sc = bubSize(B) * (B.popIn ? Math.min(spring(t, B.t0, { freq: 2.6, damp: 0.42 }), 1.2) : 1) * (B.popOut ? 1 - ez(t, B.t1 - 0.25, B.t1, ease.cubicIn) : 1);
    bh.m.visible = sc > 0.01; bh.m.position.set(...c); bh.m.scale.setScalar(Math.max(sc, 0.001)); bh.m.quaternion.copy(camera.quaternion);
    bh.draw(t, B.kind);
  }
  CARDS.forEach((m, i) => {
    const pair = Math.floor(i / 2), isReply = i % 2;
    const t0 = CARD0 + pair * 0.95 + isReply * 0.45, t1 = T('logoff') + pair * 0.18 + 0.1;
    m.visible = t >= t0 && t < t1 + 0.2 && eve && t < TELE;
    if (!m.visible) return;
    const base = CARD_AT[pair];
    const p = add3(base, isReply ? [-0.12, -0.13, -0.04] : [0.08, 0, 0]);
    p[1] += 0.02 * Math.sin(t * 2 + i);
    const s = Math.min(spring(t, t0, { freq: 3, damp: 0.45 }), 1.15) * (1 - ez(t, t1, t1 + 0.18, ease.cubicIn));
    m.position.set(...p); m.scale.setScalar(Math.max(s, 0.001) * 0.5); m.quaternion.copy(camera.quaternion);
  });

  // ---- icons
  for (const k of Object.keys(icon)) icon[k].visible = false;
  const pop = (k, p, t0, t1, s = 1) => { if (t < t0 || t > t1) return; const m = icon[k]; m.visible = true; m.position.set(...p); const sc = Math.min(spring(t, t0, { freq: 3, damp: 0.4 }), 1.25) * (1 - ez(t, t1 - 0.18, t1)) * s; m.scale.setScalar(Math.max(sc, 0.001)); };
  const above = (c, up = 0.42) => add3(headOf(c, 0), [0, up, 0]);
  if (yard1) {
    pop('coffee', add3(above(mailman, 0.38), [-0.22, 0, 0]), T('mailman') + 0.2, T('dog') + 0.2, 0.75);
    pop('bone', add3(above(mailman, 0.38), [0.22, 0.05, 0]), T('mailman') + 0.45, T('dog') + 0.2, 0.75);
    pop('heart', add3(wpos(dog.head), [0.05, 0.3, 0]), T('dog') + 0.25, T('youread') + 0.3, 0.6);
    pop('bone2', add3(wpos(dog.head), [-0.25, 0.25, 0]), T('dog') + 0.4, T('youread') + 0.3, 0.55);
    pop('bang', above(you, 0.32), T('youread') + 0.1, T('gym'), 0.55);
    pop('dumbbell', add3(above(you, 0.38), [-0.2, 0, 0]), T('gym') + 0.4, T('bag') - 0.1, 0.8);
    pop('x', add3(above(you, 0.38), [-0.2, 0, 0.02]), T('gym') + 0.9, T('bag') - 0.1, 0.6);
    pop('mar', add3(above(you, 0.38), [0.22, 0.04, 0]), T('gym', 0.75), T('bag') - 0.1, 0.8);
    if (t > T('bag', 0.4)) { pop('sparkle', add3(wpos(bag.card), [0.08, 0.1, 0]), T('bag', 0.4), T('rent') + 0.3, 0.45); pop('sparkle2', add3(wpos(bag.g), [-0.2, 0.15, 0]), T('bag', 0.55), T('rent') + 0.3, 0.35); }
  }
  if (kitchen) {
    if (t > COIN0 + 0.3) pop('sparkle', K.W(0.22, K.TOPY + 0.14, 0.27), COIN0 + 0.3, T('worth') - 0.2, 0.4);
    ['pound', 'pound2', 'pound3'].forEach((k, i) => { if (t > T('worth') + 0.1 + i * 0.15) pop(k, add3(yHead(), [-0.3 + i * 0.3, 0.42 + 0.08 * (i % 2), 0.05]), T('worth') + 0.1 + i * 0.15, LAPSE0, 0.55); });
    if (t > T('worth') + 0.1) pop('sparkle2', add3(wpos(you.parts.armR.hand), [0, 0.0, 0.08]), T('worth') + 0.1, LAPSE0, 0.3);
    if (t > LAPSE1 && t < T('eyes') + 0.2) ['note', 'note2', 'note3'].forEach((k, i) => { const u = ((t - LAPSE1) * 0.6 + i / 3) % 1; const m = icon[k]; m.visible = true; m.position.set(...add3(wpos(vio.v), [0.15 + u * 0.35 * (i % 2 ? -1 : 1), 0.15 + u * 0.55, 0.1])); m.scale.setScalar(0.22 * Math.sin(Math.PI * u) + 0.02); });
    if (t > LAPSE1 && t < T('acid') + 0.3) ['zzz'].forEach((k) => pop(k, add3(yHead(), [0.18, 0.25, 0.1]), LAPSE1, T('acid') + 0.3, 0.4));
    pop('bang2', above(you, 0.3), T('acid') + 0.45, T('eyes') + 0.3, 0.5);
    pop('eye', add3(hHead(), [0.0, 0.4, -0.25]), T('eyes') + 0.6, T('irregulars') + 0.1, 0.5);
  }
  if (fri) {
    pop('sparkle', add3(wpos(holmes.parts.armR.hand), [0, 0.12, 0]), COINFLIP - 0.1, COINFLIP + 0.6, 0.35);
    pop('check', add3(wpos(boxes[0].g), [0.22, 0.3, 0]), OPEN_BOX + 0.6, T('wifi') - 0.1, 0.35);
    pop('wifi', add3(headOf(neighbor, 0), [-0.28, 0.42, 0]), N_OPEN + 0.4, T('famous') + 0.3, 0.55);
    pop('x', add3(headOf(neighbor, 0), [-0.28, 0.42, 0.02]), N_OPEN + 0.75, T('famous') + 0.3, 0.45);
    pop('bang', add3(headOf(neighbor, 0), [0.22, 0.38, 0]), N_OPEN + 0.35, T('famous') + 0.3, 0.45);
  }
  if (eve && t < TELE) {
    const burst = ['like', 'like2', 'like3', 'follow', 'follow2', 'heart2', 'heart3'];
    if (t > BOOM && t < CARD0) burst.forEach((k, i) => {
      const u = clamp((t - BOOM - i * 0.08) / 1.6, 0, 1); if (u <= 0 || u >= 1) return;
      const a = i * 0.9 + 0.4, m = icon[k]; m.visible = true;
      m.position.set(...add3(yPhoneW(), [Math.cos(a) * 0.5 * u, 0.15 + 1.1 * ease.cubicOut(u), Math.sin(a) * 0.25 * u - 0.2 * u]));
      m.scale.setScalar(0.38 * Math.sin(Math.PI * Math.min(1, u * 1.2)) + 0.01);
    });
    ['poof', 'poof2', 'poof3'].forEach((k, i) => { const t1 = T('logoff') + i * 0.18 + 0.1; pop(k, CARD_AT[i], t1 + 0.05, t1 + 0.5, 1.0); });
  }
  if (t >= TELE) {
    ['heart', 'heart4'].forEach((k, i) => { if (t > T('lost', 0.5) + i * 0.3) pop(k, add3(hHead(), [0.25 + 0.15 * i, 0.25 + 0.15 * i, 0.1]), T('lost', 0.5) + i * 0.3, T('keep') + 0.3, 0.35); });
  }
  for (const k of Object.keys(icon)) if (icon[k].visible) icon[k].quaternion.copy(camera.quaternion);

  // ---- fx
  smoke.begin(); foam.begin(); sizzle.begin();
  // pipe smoke drifts off to his right, away from his face
  if (pipe.visible) { const hy = holmes.root.rotation.y, sx = -0.16, sz = 0.05; emit(smoke, t, { t0: -5, rate: 1.1, life: 1.5, origin: () => wpos(pipe, [0, 0.01, 0.128]), vel: [sx * Math.cos(hy) + sz * Math.sin(hy), 0.26, -sx * Math.sin(hy) + sz * Math.cos(hy)], spread: 0.03, size: 0.022, grow: 1.5, seed: 3, wobble: 0.05 }); }
  if (kitchen && t > DRIP0 - 0.4) {
    emit(foam, t, { t0: DRIP0 - 0.4, t1: T('eyes') - 0.45, rate: 9, life: 0.9, origin: () => wpos(chem.flask, [0, 0.17, 0]), vel: [0.05, 0.25, 0.04], spread: 0.03, size: 0.022, grow: 1.4, seed: 11 });
    emit(sizzle, t, { t0: DRIP0 + 0.25, t1: T('eyes') + 1.5, rate: 10, life: 1.0, origin: (ts) => { const i = Math.floor(ts * 7) % 4; const b = K.burns[i]; return wpos(b, [0, 0, 0.01]); }, vel: [0, 0.35, 0], spread: 0.05, size: 0.02, grow: 2.0, seed: 13 });
  }
  smoke.end(); foam.end(); sizzle.end();
  smoke.avoid(cs.eye, 0.15, 0.3);

  // ---- light
  env.update(t, ENV_KEYS, { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.2, 26), sunDir: SUN(t) });
  prac.begin();
  if (kitchen) {
    const lamp = ez(t, LAPSE0 + 0.5, LAPSE0 + 0.6);
    prac.put(K.W(0, 1.6, 0.15), '#ffcf8a', 1.1 * lamp + 0.15, 4.5, 1.2);
    if (t > DRIP0 - 0.4) prac.put(add3(wpos(chem.flask), [0, 0.1, 0.1]), '#b46cff', 0.45, 1.6, 1.2);
    prac.put(K.W(0.9, 1.6, -1.6), t < LAPSE0 + 0.6 ? '#fff1d0' : '#9db8ff', 0.4, 3, 1.2);
  }
  if (t >= TELE) {
    const fl = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 7.3);
    prac.put(add3(wpos(candle.flame), [0, 0.05, 0]), '#ffae55', 0.9 * fl, 3.5, 1.4);
    prac.put([T_POS[0], 0.6, T_POS[2]], '#ff9a40', 0.8, 3.0, 1.2);          // a lantern inside the tent
    if (hPhone.g.visible) prac.put(add3(hPhoneW(), scrNormal(hPhone.screen), 0.12), '#dfe9ff', 0.2, 1.3, 1);
    if (t > SIT0) prac.put(add3(yPhoneW(), [0, 0.1, -0.1]), '#dfe9ff', 0.2, 1.3, 1);
  }
  if (eve && t < TELE && you.parts.phone.visible && t > BOOM && t < CARD0) prac.put(add3(yPhoneW(), [0, 0.1, 0]), '#ff7aa8', 0.5 * (1 - ez(t, BOOM + 1, CARD0)), 2, 1);
  prac.end();
  candle.flame.scale.set(0.016, 0.034 * (0.9 + 0.12 * Math.sin(t * 19)), 0.016);
  nb.tent.dome.material.emissive = nb.tent.dome.material.emissive || new THREE.Color(0, 0, 0);
  nb.tent.dome.material.emissive.set('#ff7a1a'); nb.tent.dome.material.emissiveIntensity = t >= TELE ? 0.55 : 0;
  home.porchBulb.material.color.setScalar(t >= TELE ? 1.6 : 0.9);
  for (const l of nb.lamps) l.material.emissiveIntensity = t >= TELE ? 1.2 : 0;
  nb.winGlow.emissiveIntensity = t >= TELE ? 0.9 : 0;
  // the kitchen window's light on the table
  shaftA.aim(K.W((K.win.x0 + K.win.x1) / 2, (K.win.y0 + K.win.y1) / 2, K.win.z + 0.1), SUN(t).map((x) => -x), K.win.x1 - K.win.x0, K.win.y1 - K.win.y0, 3.0, t < LAPSE0 + 0.5 ? '#fff0c8' : '#8fb0ff', kitchen ? (t < LAPSE0 + 0.5 ? 0.09 : 0.06) : 0);
  const [rd, rc, rk] = RIMS(t);
  setRim(camera, rd, rc, rk);

  return { ...cs, ...lensAt(t, cs), t };
}

// ------------------------------------------------------------------ framing check (debug): who must be whole in frame when
const top = (c, up = 0.3) => () => headOf(c, up), foot = (c) => () => wpos(c.parts.legL.ankle), hand = (c, s) => () => wpos(c.parts['arm' + s].hand);
const SUBJ = [
  [0.0, 0.45, []],
  [2.6, T('watson'), [top(holmes), () => at(holmes, 0.6)]],
  [T('watson') + 1.0, GOWALK, [top(holmes), top(you), foot(holmes), foot(you), () => bubC(BUB(0), T('watson') + 1)]],
  [T('follow') + 0.6, T('follow') + 1.2, [top(holmes), top(you)]],
  [T('mailman') + 0.35, T('dog'), [top(holmes), top(mailman), () => headOf(mailman, 0.55)]],
  [T('dog') + 0.6, T('youread'), [top(holmes, 0.2), () => wpos(dog.head), foot(holmes)]],
  [T('youread') + 0.45, T('bag'), [top(holmes), top(you), () => headOf(you, 0.55)]],
  [T('bag') + 0.45, T('rent'), [top(holmes, 0.2), top(you, 0.2), () => wpos(bag.g)]],
  [COIN0 + 0.6, T('worth'), [top(holmes), top(you), () => KW(0.22, 0.8, 0.3)]],
  [T('worth') + 0.25, T('anything') - 0.15, [top(you, 0.5), hand(you, 'R')]],
  [LAPSE1 - 0.3, T('acid'), [top(holmes), top(you)]],
  [T('acid', 0.5), TE('acid'), [top(you, 0.4), () => wpos(chem.g)]],
  [T('eyes') + 0.9, T('irregulars'), [top(holmes, 0.5)]],
  [T('riders') + 1.2, T('pizza'), [top(holmes), top(you), top(riders[0]), top(riders[1])]],
  [OPEN_BOX + 0.2, OPEN_BOX + 1.0, [top(holmes), () => wpos(boxes[0].g)]],
  [N_OPEN + 0.35, T('famous'), [top(neighbor, 0.6), () => wpos(boxes[1].g)]],
  [T('famous') + 0.75, T('magazine'), [top(holmes), top(you)]],
  [T('comments') + 0.45, CARD0, [top(holmes), top(you), foot(you), foot(holmes)]],
  [CARD0 + 0.3, T('logoff') + 0.6, [top(holmes), top(you), () => add3(CARD_AT[0], [0, 0.14, 0])]],
  [T('night', 0.62), T('notcomm'), [top(holmes), () => wpos(candle.g), top(you)]],
  [T('lost', 0.45), SIT0, [top(holmes), top(you), () => bubC(BUB(7), T('lost') + 1)]],
  [SIT0 + 1.0, TYPE0, [top(holmes), top(you), foot(you)]],
];
const _rc = new THREE.Raycaster(), _pv = new THREE.Vector3();
const CAST = new Set([holmes.root, you.root, mailman.root, neighbor.root, ...riders.map((r) => r.root), fxRoot, dog.g, env.dome, env.clouds]);
const isCast = (o) => { for (; o; o = o.parent) if (CAST.has(o)) return true; return false; };
const shown = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
function frameCheck(t) {
  seek(t); scene.updateMatrixWorld(true);
  const issues = [];
  const S = SUBJ.find(([a, b]) => t >= a && t < b);
  for (const f of S ? S[2] : []) {
    const p = f(); _pv.set(...p).project(camera);
    if (Math.abs(_pv.x) > 0.94 || _pv.y > 0.95 || _pv.y < -0.97 || _pv.z > 1) issues.push(`out ${_pv.x.toFixed(2)},${_pv.y.toFixed(2)}`);
    const d = sub3(p, camera.position.toArray()), L = Math.hypot(...d);
    _rc.set(camera.position, new THREE.Vector3(...d).normalize()); _rc.far = L - 0.25; _rc.near = 0;
    const hit = _rc.intersectObjects(scene.children, true).find((h) => shown(h.object) && !isCast(h.object) && h.object.isMesh && !h.object.material?.transparent);
    if (hit) issues.push(`blocked by ${hit.object.name || hit.object.parent?.name || hit.object.geometry.type} at ${hit.distance.toFixed(2)}`);
  }
  // the lens inside something
  _rc.set(camera.position, camera.getWorldDirection(new THREE.Vector3())); _rc.near = 0; _rc.far = 0.3;
  const near = _rc.intersectObjects(scene.children, true).find((h) => shown(h.object) && h.object.isMesh && !isCast(h.object) && !h.object.material?.transparent);
  if (near && t > 0.6 && t < TYPE0) issues.push(`lens ${near.distance.toFixed(2)} from ${near.object.name || near.object.geometry.type}`);
  return issues;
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
const FUNC = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'your', 'his', 'he', 'you', 'and', 'so', 'but', 'by', 'it', 'is', 'for', 'then', 'her', 'from', 'into', 'him', 'not', 'next', "they're", "you're", "didn't", "can't", "don't", "haven't", "he's", 'has', 'been', 'can', 'every', 'now', 'she', 'just', 'what', 'with', 'one', 'each', 'up', 'could', 'have', 'since', 'still', 'always', 'was', 'he', 'they', 'had']);
const groups = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ ...w, w: w.w.toLowerCase() }));
  for (let i = 0; i < ws.length; i++) {
    const grp = [ws[i]];
    const bare = ws[i].w.replace(/[^a-z0-9'"]/g, '');
    if ((FUNC.has(bare.replace(/"/g, '')) || /^\d/.test(bare)) && i + 1 < ws.length && !/[,.]$/.test(ws[i].w)) grp.push(ws[++i]);
    groups.push({ words: grp, t0: grp[0].t, chunkEnd: c.end });
  }
}
groups.forEach((gr, i) => { const nx = groups[i + 1]; gr.t1 = nx ? Math.min(nx.t0, gr.chunkEnd + 0.35) : gr.chunkEnd + 0.6; });
const clean = (w) => w.replace(/[^a-z0-9'"\-.]/g, '').replace(/\.+$/, '').replace(/^a\.m$/, 'A.M.').replace(/^wi-fi$/, 'Wi-Fi');
const HOT = /gold|watson|violin|acid|pizza|wi-fi|famous|page|candlelight|lost|same|hundreds|march|report/i;
function drawCaption(t) {
  const gr = groups.find((x) => t >= x.t0 && t < x.t1);
  if (!gr) return;
  const text = gr.words.filter((w) => t >= w.t - 0.02).map((w) => clean(w.w)).join(' ');
  if (!text) return;
  const pop = 1 + 0.12 * Math.exp(-(t - gr.t0) * 18);
  const fs = Math.round(88 * SCALE * pop);
  g.save();
  g.font = `700 ${fs}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const insert = (t > T('page') + 0.3 && t < T('blows') + 0.4) || (t > T('notcomm') - 0.2 && t < TE('wrote') + 0.3) || t > TYPE0 + 0.4;
  const y = H * (insert ? 0.17 : 0.7);
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 20 * SCALE; g.shadowOffsetY = 7 * SCALE;
  g.strokeStyle = 'rgba(16,12,10,0.92)'; g.lineWidth = 15 * SCALE; g.strokeText(text, W / 2, y);
  g.shadowColor = 'transparent'; g.fillStyle = HOT.test(text) ? '#ffd23f' : '#ffffff'; g.fillText(text, W / 2, y);
  g.restore();
}
// a little stamp in the time-lapse: 3:00 A.M.
function drawLapse(t) {
  const t0 = LAPSE0 + 0.2, t1 = T('violin') + 1.0;
  if (t < t0 || t > t1) return;
  const k = Math.min(spring(t, t0, { freq: 3, damp: 0.5 }), 1.1), fade = 1 - ez(t, t1 - 0.3, t1);
  const minutes = lerp(16 * 60 + 10, 27 * 60, ez(t, LAPSE0, LAPSE1, ease.sineInOut));
  const hh = Math.floor(minutes / 60) % 24, mm = Math.floor(minutes % 60);
  const txt = `${((hh + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${hh < 12 ? 'A.M.' : 'P.M.'}`;
  g.save(); g.globalAlpha = fade; g.translate(W / 2, H * 0.16); g.scale(k, k);
  g.fillStyle = 'rgba(16,12,10,0.8)'; g.beginPath(); g.roundRect(-250 * SCALE, -70 * SCALE, 500 * SCALE, 140 * SCALE, 30 * SCALE); g.fill();
  g.fillStyle = '#ff5a4a'; g.font = `800 ${92 * SCALE}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 4 * SCALE);
  g.restore();
}

// the page on Holmes's phone, as a card that springs up over the shot while he reads it
const CARD_T0 = T('notcomm') - 0.15, CARD_T1 = TE('wrote') + 0.35;
function drawPhoneCard(t) {
  if (t < CARD_T0 || t > CARD_T1) return;
  const k = Math.min(spring(t, CARD_T0, { freq: 2.6, damp: 0.5 }), 1.08), out = 1 - ez(t, CARD_T1 - 0.3, CARD_T1, ease.cubicIn);
  const src = scrH.texture.image, pw = W * 0.4, ph = pw * src.height / src.width, bz = 16 * SCALE;
  g.save(); g.globalAlpha = out; g.translate(W / 2, H * 0.44); g.rotate(-0.04); g.scale(k * (0.9 + 0.1 * out), k * (0.9 + 0.1 * out));
  g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 50 * SCALE; g.shadowOffsetY = 18 * SCALE;
  g.fillStyle = '#16181d'; g.beginPath(); g.roundRect(-pw / 2 - bz, -ph / 2 - bz, pw + 2 * bz, ph + 2 * bz, 46 * SCALE); g.fill();
  g.shadowColor = 'transparent';
  g.save(); g.beginPath(); g.roundRect(-pw / 2, -ph / 2, pw, ph, 32 * SCALE); g.clip(); g.drawImage(src, -pw / 2, -ph / 2, pw, ph); g.restore();
  g.restore();
}

const _p = new THREE.Vector3();
const CUTS = [P1, P2, P3, SEAM];
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
function travel(t) {
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look];
    for (const c of [holmes, you, mailman, neighbor, ...riders]) if (c.root.visible) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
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
  drawLapse(tt); drawPhoneCard(tt); drawCaption(t);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 10); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  scan(step = 1 / 30) { const res = []; for (let t = 0; t < DUR; t += step) { const c = rig.at(t >= SEAM ? t - DUR : t); const d = [c.look[0] - c.eye[0], c.look[1] - c.eye[1], c.look[2] - c.eye[2]]; const n = Math.hypot(...d); res.push([+t.toFixed(3), +(Math.asin(d[1] / n) * 180 / Math.PI).toFixed(1), +(Math.atan2(d[0], d[2]) * 180 / Math.PI).toFixed(1), c.eye.map((x) => +x.toFixed(2)), +c.fov.toFixed(1)]); } return res; },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { holmes: r(wpos(holmes.root)), you: r(wpos(you.root)), hHead: r(hHead()), yHead: r(yHead()), eye: r(camera.position.toArray()) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
  cues: { OPEN1, GOWALK, Y_GO, AT_GATE, P1, COIN0, LAPSE0, LAPSE1, DRIP0, P2, RIDE0, COINFLIP, HAND_BOX, OPEN_BOX, N_OPEN, P3, PRESS, BOOM, CARD0, CRANE0, TELE, FIND, SIT0, TYPE0, SEAM },
};
window.__dbg = { frameCheck, seek, holmes, you, mailman, dog, riders, neighbor, K, nb, wpos, headOf, T, TE, rig, camera, applyPose, THREE, scene, hPhone, pad, bag, bagOverlap, holdBag, coins, vio, chem, boxes, icon, cues: window.__film.cues };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
