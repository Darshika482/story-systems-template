// BEAT HOLMES, case 04: The Quiet Dog.
// Every frame is seek(t), a pure function of time. At two, Mr. Moss paints the study window of Willow House green;
// Rufus, tied on the lawn below, barks at him the whole time: he barks at every stranger. At four the pearls are gone
// from the study, the thief came through the wet window, and Rufus, right under it, never made a sound. So the thief is
// someone the dog knows (Nell or Toby) and has green paint on them (Mr. Moss or Toby). Only Toby is both. The video
// never says so: it stops on a grid of the three and a countdown.
// House rules from case 04 on: no text over a face (faceCheck below flags any frame where it happens), and a calm
// camera: no handheld float, slow push-ins only.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, poseBlend, walkParts, along, pathLen } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildDog } from '../ep3/lib/props3.js';
import { addApron, addKeys } from '../s2e1/lib/sets1.js';
import { buildGarden, buildCourt, buildStudy, buildKitchen, buildLadder, buildPaintTin, buildBrush, buildRacket, buildSpoon, addFlatCap, addPaint, addCuffSmear, addCollarBow, addLace } from './lib/sets4.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const yawTo = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const WT = (k, word, n = 0) => { const c = tl.chunks.find((x) => x.key === k); const ws = c.words.filter((x) => x.w.toLowerCase().replace(/[^a-z']/g, '') === word); if (!ws[n]) throw new Error('no word ' + word + ' in ' + k); return ws[n].t; };
const DUR = Math.round(tl.duration * 30) / 30;
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.summer = { ...PRESETS.day, sunI: 2.3, hemiI: 1.2 };
PRESETS.afternoon = { ...PRESETS.day, top: C_('#79b0de'), hor: C_('#f4e2c4'), sun: C_('#ffe0b0'), sunI: 2.1, hemiS: C_('#fff0dc'), hemiG: C_('#8a8a60'), hemiI: 1.15, fog: C_('#ecdcc4'), sunDisc: 0.8 };
PRESETS.interior = { ...PRESETS.day, sunI: 0.8, hemiS: C_('#fff6e8'), hemiG: C_('#8a7a60'), hemiI: 1.35, fogN: 40, fogF: 160 };

const garden = buildGarden(scene);
const STUDY = [60, 0, 0], KIT = [80, 0, 0], COURT = [0, 0, -200];
const study = buildStudy(scene, STUDY);
const kitchen = buildKitchen(scene, KIT);
buildCourt(scene, COURT);
const at = (base, x, z, y = 0) => [base[0] + x, base[1] + y, base[2] + z];
const xz = (p) => [p[0], p[2]];

// the painter's ladder at the study window, his tin; a second tin at the fence
const SX = garden.SX;
const LAD = [SX - 0.78, 0, 0.62];
const ladder = buildLadder(scene, 2.4, 14); ladder.position.set(...LAD);
const tinW = buildPaintTin(scene); tinW.position.set(SX - 1.25, 0, 0.75);
const tinF = buildPaintTin(scene); tinF.position.set(-7.25, 0, 9.55);
const brush = buildBrush(scene); brush.matrixAutoUpdate = false;
const racket = buildRacket(scene); racket.matrixAutoUpdate = false;
const spoon = buildSpoon(scene); spoon.matrixAutoUpdate = false;
// Rufus's lead: a thin cord from his collar to the stake
const leadM = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 6), toon('#8a3a2a')); scene.add(leadM);

// ------------------------------------------------------------------ cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
const glass = holmes.parts.magnifier; holmes.parts.pipe.visible = false; glass.visible = false;
const rufus = buildDog(scene);
const willow = buildPerson({ name: 'willow', style: 'shirt', top: '#6a3a5a', top2: '#f8f4ec', pants: '#5a2e4a', skin: '#f0c8a8', hair: '#c8c0b8', hairStyle: 'bun', h: 0.94, shoes: '#3a2a2a', browColor: '#9a928a' });
addLace(willow); scene.add(willow.root);
const moss = buildPerson({ name: 'moss', style: 'shirt', top: '#ece6d8', top2: '#d8d0c0', pants: '#e4dccc', skin: '#d8a07a', hair: '#6a4a30', hairStyle: 'short', mustache: true, belly: 1.1, h: 0.99, shoes: '#5a4030', browColor: '#5a3a24' });
addFlatCap(moss, '#d8d0c0'); addPaint(moss); scene.add(moss.root);
const nell = buildPerson({ name: 'nell', style: 'shirt', top: '#3f5a7a', top2: '#f4f0e6', pants: '#34506e', skin: '#f2c8a8', hair: '#8a4a2a', hairStyle: 'bun', h: 0.95, shoes: '#2a2a2a', browColor: '#6a3a20' });
addApron(nell, '#f8f4ec'); addKeys(nell); scene.add(nell.root);
const toby = buildPerson({ name: 'toby', style: 'shirt', top: '#ffffff', top2: '#f4f0e6', pants: '#f2eee4', skin: '#f0c4a0', hair: '#d8b060', hairStyle: 'short', h: 1.01, shoes: '#f4f4f0', browColor: '#b8904a' });
addCollarBow(toby, '#2f4f7a'); addCuffSmear(toby, 'armR'); scene.add(toby.root);

Object.assign(willow.exprs, {
  wilS: { eye: [5.0, 6.6], brow: [24, -4, 24, -4], mouth: 'open', sclera: true },
  mossN: { eye: [3.8, 4.4], brow: [15, 2, 15, 2], mouth: 'smile' },
  mossT: { eye: [3.8, 4.4], brow: [15, 2, 15, 2], mouth: 'open' },
  nellN: { eye: [4.2, 5.2], brow: [18, 0, 18, 0], mouth: 'smile' },
  nellT: { eye: [4.2, 5.2], brow: [18, 0, 18, 0], mouth: 'open' },
  tobyN: { eye: [4.0, 4.6], lid: 0.45, brow: [14, 4, 14, 4], mouth: 'flat' },
  tobyT: { eye: [4.0, 4.6], lid: 0.35, brow: [15, 3, 15, 3], mouth: 'open' },
});
for (const c of [moss, nell, toby]) Object.assign(c.exprs, willow.exprs);
patchRim(scene);
const prac = new Practicals(scene, 6);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function attach(obj, j, off = [0, 0, 0], rot = [0, 0, 0], s = 1) {
  j.updateMatrixWorld(true);
  _e.set(...rot); _q.setFromEuler(_e);
  obj.matrix.compose(_v.set(...off), _q, _s.set(s, s, s)).premultiply(j.matrixWorld);
  obj.matrixWorldNeedsUpdate = true; obj.visible = true;
  obj.updateMatrixWorld(true);
}
function applyAny(c, P) { if (P._blend) { const [A, B, k] = P._blend; poseBlend(c, A, B, k); } else applyPose(c, P); }
function poseSeq(c, t, segs, bl = 0.3) {
  let i = 0;
  while (i < segs.length - 1 && t >= segs[i + 1][0]) i++;
  const P = segs[i][1](t);
  const b = segs[i][2] ?? bl;
  if (i > 0 && b > 0 && t < segs[i][0] + b) {
    const Pp = segs[i - 1][1](t);
    poseBlend(c, Pp, P, ease.sineInOut((t - segs[i][0]) / b)); return P;
  }
  applyAny(c, P);
  return P;
}
const trap = (u, a) => { const v = 1 / (1 - a); return u <= 0 ? 0 : u >= 1 ? 1 : u < a ? v * u * u / (2 * a) : u > 1 - a ? 1 - v * (1 - u) * (1 - u) / (2 * a) : v * (u - a / 2); };
function walk(path, t0, t1, extra = {}, { accel = 0.25, step = 1.3, endYaw = null } = {}) {
  const L = pathLen(path);
  return (t) => {
    const u = ramp(t, t0, t1);
    const d = trap(u, accel) * L;
    const [x, z, yaw0] = along(path, d);
    const yaw = endYaw == null ? yaw0 : lerp(yaw0, endYaw, ez(u, 0.75, 1));
    const amt = Math.min(1, Math.sin(Math.PI * u) * 2.2) * (t > t0 && t < t1 ? 1 : 0);
    const ex = typeof extra === 'function' ? extra(t) : extra;
    return { pos: [x, 0, z], yaw, _d: d, ...walkParts((d / step) * Math.PI * 2, 'walk', amt), ...ex };
  };
}
const breathe = (t, k = 1) => [1.5 * Math.sin(t * 2.1) * k, 0, 0];
function talking(t, key, skip = 2) {
  const c = tl.chunks.find((x) => x.key === key);
  if (t < c.start || t > c.end) return false;
  const ws = c.words;
  for (let i = skip; i < ws.length; i++) {
    const a = ws[i].t, b = i + 1 < ws.length ? ws[i + 1].t : c.end;
    if (t >= a && t < b) { const d = Math.min(b - a, 0.5); return ((t - a) % 0.15) < 0.09 && t - a < d; }
  }
  return false;
}
function toRoot(c, p, pos, yaw) {
  const dx = p[0] - pos[0], dz = p[2] - pos[2], a = deg(yaw);
  return [dx * Math.cos(a) - dz * Math.sin(a), p[1] - (pos[1] ?? 0), dx * Math.sin(a) + dz * Math.cos(a)];
}

// ------------------------------------------------------------------ beat times
const LENS0 = WT('dare', 'beat') - 0.1, SMUG = WT('dare', 'holmes') - 0.1;
const TWO = T('two') - 0.15;
const PAINT_ = T('paint') - 0.15;
const BARK = T('bark') - 0.15;
const GONE = T('gone') - 0.15, GASP = WT('gone', 'pearls') - 0.1;
const WIN = T('window') - 0.15, SMEAR = WT('window', 'paint') - 0.3;
const QUIET = T('quiet') - 0.15;
const READ = T('read') - 0.15, KNEW = T('knew') - 0.12, LENS = WT('knew', 'will') - 0.15;
const S1 = T('moss') - 0.15, S1T = T('moss2') - 0.2;
const S2 = T('nell') - 0.15, S2T = T('nell2') - 0.2;
const S3 = T('toby') - 0.15, S3T = T('toby2') - 0.2;
const GRID = T('turn') - 0.15;
const CD0 = TE('turn') + 0.12, CD1 = CD0 + 8;
const PIN = T('pinned') - 0.08;
const END = T('follow') - 0.2, WALKE0 = END + 0.3, WALKE1 = DUR + 0.2;
const AWAY = [0, -60, 0];

// ------------------------------------------------------------------ poses
const STAND = (pos, yaw, x = {}) => ({ pos, yaw, kneeL: 4, kneeR: 4, hipL: [-2, 0, 2], hipR: [-2, 0, -2], ...x });
const SIT = (pos, yaw, seat, x = {}) => ({ pos, yaw, seat, hipL: [-88, 0, 6], hipR: [-88, 0, -6], kneeL: 86, kneeR: 92, ankleL: -6, ankleR: -4, chest: [6, 0, 0], ...x });
const hangL = { sh: [-6, 0, 10], el: -20 }, hangR = { sh: [-6, 0, -10], el: -20 };
const HIDE = () => STAND(AWAY, 0, {});

// Rufus: beside Holmes in the hook; tied and barking up at the ladder at two; flat out under the window at four;
// trotting after Holmes at the end.
const DOG_HOOK = [0.0, 0, 5.55];
const DOG_BARK = [SX + 0.75, 0, 1.5];
const DOG_LIE = [SX - 0.1, 0, 1.0];
const STAKE = garden.STAKE;

// Holmes: on the lawn turning to the lens (hook); crouched by Rufus (read); up and smug (knew); walking off (end)
const H_HOOK = [-0.6, 0, 5.2];
const H_READ = [SX - 0.95, 0, 1.35];
const READ_YAW = yawTo(xz(H_READ), xz(DOG_LIE));
const KNEW_EYE = [SX - 1.2, 1.45, 4.2];
const H_END0 = [SX - 0.9, 3.0], H_END1 = [-2.8, 13.5];
const holmesSegs = [
  [-9, (t) => {
    const turn = ez(t, LENS0, LENS0 + 0.7, ease.cubicInOut);
    return STAND(H_HOOK, lerp(150, 12, turn), { expr: t > SMUG ? 'smug' : 'deducing', head: [lerp(6, 0, turn), lerp(-20, 6, turn), 0], chest: breathe(t), armL: hangL, armR: { sh: [-10, 0, -8], el: -50 } });
  }],
  [TWO, HIDE, 0],
  [READ, (t) => {
    const dh = rufusHead();
    const look = toRoot(holmes, dh, H_READ, READ_YAW);
    const scr = 0.025 * Math.sin(t * 9);
    return SIT(H_READ, READ_YAW, 0.42, { expr: 'deducing', hipL: [-62, 0, 12], hipR: [-100, 0, -10], kneeL: 118, kneeR: 84, ankleL: 20, ankleR: 0,
      chest: [24, 0, 0], head: [14 + 2 * Math.sin(t * 1.3), 0, 0], armL: { ik: [look[0] + scr, look[1] + 0.07, look[2] - 0.04], pole: [0.8, -0.6, -0.2] }, armR: { ik: [-0.12, 0.62, 0.34], pole: [-0.8, -0.6, -0.2] } });
  }, 0],
  [KNEW, (t) => {
    const up = ez(t, KNEW, KNEW + 0.6, ease.cubicInOut), lens = ez(t, LENS, LENS + 0.5);
    const yaw = lerp(READ_YAW, yawTo(xz(H_READ), xz(KNEW_EYE)), up);
    return STAND([H_READ[0], lerp(-0.06, 0, up), H_READ[2]], yaw, { expr: t > LENS ? 'smug' : 'deducing', hipL: [lerp(-34, -2, up), 0, 2], hipR: [lerp(-30, -2, up), 0, -2], kneeL: lerp(30, 4, up), kneeR: lerp(26, 4, up),
      chest: [lerp(30, 2, up), 0, 0], head: [lerp(18, 0, up), lerp(0, -8, lens), 0], armL: hangL, armR: hangR });
  }, 0],
  [S1, HIDE, 0],
  [END, (t) => walk([H_END0, H_END1], WALKE0, WALKE1 + 2.8, { expr: 'smug', armL: hangL, armR: hangR })(t), 0],
];
const holmesWalk = holmesSegs[5][1];
function rufusHead() { rufus.g.updateMatrixWorld(true); return wpos(rufus.head, [0, 0.07, 0.05]); }

// Mrs. Willow: at the desk, the empty box; at "pearls" she turns, a hand to her mouth
const WL = at(STUDY, -0.15, 3.0);
const willowSegs = [[-9, HIDE], [GONE, (t) => {
  const s = ez(t, GASP, GASP + 0.35);
  return STAND(WL, lerp(-60, -196, s), { expr: t > GASP ? 'wilS' : 'nellN', head: [lerp(18, 0, s), lerp(-10, 6, s), 0], chest: [lerp(14, -4, s), 0, 0],
    armR: { ik: [lerp(-0.2, -0.05, s), lerp(0.95, 1.5, s), lerp(0.3, 0.14, s)], pole: [-0.8, -0.6, -0.2] }, armL: hangL });
}, 0], [S1, HIDE, 0]];

// Mr. Moss: up the ladder painting the frame at two; at the back fence, turning to answer
const M_LAD = [LAD[0], 0.9, LAD[2] - 0.16];
const M_FEN = [-6.55, 0, garden.FZ - 0.55];
const mossSegs = [
  [-9, HIDE],
  [TWO, (t) => {
    const brushAt = [SX - 0.48, 1.45 + 0.22 * Math.sin(t * 3.2), 0.13];
    const r = toRoot(moss, brushAt, M_LAD, 180);
    const rail = toRoot(moss, [LAD[0] - 0.22, 2.05, 0.13], M_LAD, 180);
    return STAND(M_LAD, 180, { expr: 'mossN', head: [-12, 10, 0], chest: [6, 0, 0], kneeL: 20, kneeR: 6, hipL: [-22, 0, 2],
      armR: { ik: r, pole: [-0.8, -0.6, -0.4] }, armL: { ik: rail, pole: [0.8, -0.4, -0.2] } });
  }, 0],
  [GONE, HIDE, 0],
  [S1, (t) => {
    const talk = talking(t, 'moss2');
    const turn = ez(t, S1T - 0.35, S1T + 0.35, ease.cubicInOut);
    const strokeY = 0.75 + 0.2 * Math.sin(t * 3.4);
    const fence = toRoot(moss, [M_FEN[0] - 0.18, strokeY, garden.FZ - 0.04], M_FEN, 8);
    const P = STAND(M_FEN, lerp(8, 180, turn), { expr: talk ? 'mossT' : 'mossN', head: [lerp(10, 2, turn), 0, 0], chest: [lerp(14, 0, turn), 0, 0], armL: turn < 0.5 ? hangL : { ik: [0.12, 1.0, 0.27], pole: [0.8, -0.6, -0.2] },
      armR: turn < 0.5 ? { ik: fence, pole: [-0.8, -0.6, -0.4] } : { ik: [-0.1, 1.12, 0.3], pole: [-0.8, -0.6, -0.2] } });
    return P;
  }, 0],
];

// Nell: stirring the jam at the range; she turns round to answer, the spoon in her hand
const N_POS = at(KIT, 0.9, 3.22);
const panC = at(KIT, 0.9, 3.86, 1.08);
const nellSegs = [[-9, (t) => {
  const talk = talking(t, 'nell2');
  const turn = ez(t, S2T - 0.35, S2T + 0.35, ease.cubicInOut);
  const yaw = lerp(4, 180, turn);
  const stir = toRoot(nell, [panC[0] + 0.07 * Math.cos(t * 4), panC[1] + 0.1, panC[2] + 0.06 * Math.sin(t * 4)], N_POS, 4);
  return STAND(N_POS, yaw, { expr: talk ? 'nellT' : 'nellN', head: [lerp(16, 2, turn), 0, 3], chest: [lerp(10, 0, turn), 0, 0], armL: turn < 0.5 ? hangL : { ik: [0.12, 0.98, 0.26], pole: [0.8, -0.6, -0.2] },
    armR: turn < 0.5 ? { ik: stir, pole: [-0.8, -0.6, -0.4] } : { ik: [-0.1, 1.14, 0.3], pole: [-0.8, -0.6, -0.2] } });
}]];

// Toby: on the court, bored, the racket hanging from his right hand
const TB = at(COURT, 3.0, 9.0);
const tobySegs = [[-9, (t) => {
  const talk = talking(t, 'toby2');
  const look = ez(t, S3T - 0.3, S3T + 0.3);
  return STAND(TB, 180, { expr: talk ? 'tobyT' : 'tobyN', head: [lerp(-6, 2, look), lerp(-28, 0, look), lerp(6, 0, look)], chest: breathe(t, 0.7), hipL: [-2, 0, 6], hipR: [-2, 0, -4], kneeL: 10,
    armR: { ik: [lerp(-0.22, -0.11, look), lerp(0.88, 1.06, look), lerp(0.2, 0.3, look)], pole: [-0.8, -0.4, -0.3] }, armL: { ik: [0.24, 0.98, -0.02], pole: [0.8, -0.2, -0.6] } });
}]];

// ------------------------------------------------------------------ camera: held frames, slow push-ins, no float
const S_ = ease.sineInOut;
const SHOTS = [
  // think you can beat Sherlock Holmes? the lawn; he turns from the house, Rufus at his feet
  [-9, { eye: [-0.35, 1.5, 7.9], look: [-0.45, 1.3, 5.2], fov: 40, ap: 1.4 }, { eye: [-0.38, 1.5, 7.55], look: [-0.45, 1.32, 5.2], fov: 39, ap: 1.4 }],
  // a clue that never happened: Willow House in the sun, the painter at the window
  [TWO, { eye: [3.6, 1.7, 14.0], look: [0.4, 2.5, 0], fov: 46, ap: 0 }, { eye: [3.3, 1.72, 12.8], look: [0.4, 2.5, 0], fov: 45, ap: 0 }],
  // two o'clock: the brush on the window frame, the WET PAINT sign
  [PAINT_, { eye: [2.75, 1.3, 4.6], look: [1.05, 1.55, 0.3], fov: 44, ap: 0.8 }, { eye: [2.65, 1.31, 4.3], look: [1.05, 1.56, 0.3], fov: 43, ap: 0.8 }],
  // Rufus barks at him the whole time: low by the dog, the painter up the ladder behind
  [BARK, { eye: [0.75, 0.6, 5.2], look: [1.95, 1.05, 1.0], fov: 60, ap: 1.0 }, { eye: [0.8, 0.6, 4.95], look: [1.95, 1.06, 1.0], fov: 59, ap: 1.0 }],
  // four o'clock, the study: the open box, Mrs. Willow
  [GONE, { eye: at(STUDY, 0.55, 0.6, 1.5), look: at(STUDY, -0.35, 3.4, 1.12), fov: 48, ap: 0 }, { eye: at(STUDY, 0.5, 0.82, 1.5), look: at(STUDY, -0.35, 3.4, 1.12), fov: 47, ap: 0 }],
  // the door was locked; the thief came through the window
  [WIN, { eye: at(STUDY, 0.9, 2.15, 1.5), look: at(STUDY, 0.9, 4.3, 1.3), fov: 46, ap: 0 }, { eye: at(STUDY, 0.9, 2.4, 1.5), look: at(STUDY, 0.9, 4.3, 1.3), fov: 45, ap: 0 }],
  // and the paint was still wet: down on the sill, the smear
  [SMEAR, { eye: at(STUDY, 0.9, 2.75, 1.6), look: at(STUDY, 0.9, 4.3, 1.0), fov: 40, ap: 1.0 }, { eye: at(STUDY, 0.9, 2.9, 1.57), look: at(STUDY, 0.9, 4.3, 0.98), fov: 39, ap: 1.0 }],
  // and Rufus, tied right under it, never made a sound
  [QUIET, { eye: [SX + 0.1, 1.1, 4.3], look: [SX - 0.05, 0.62, 0.8], fov: 38, ap: 0.8 }, { eye: [SX + 0.1, 1.09, 4.05], look: [SX - 0.05, 0.62, 0.8], fov: 37, ap: 0.8 }],
  // Holmes looked at the dog
  [READ, { eye: [SX + 1.95, 1.05, 3.1], look: [SX - 0.5, 0.62, 1.2], fov: 42, ap: 1.4 }, { eye: [SX + 1.8, 1.04, 2.95], look: [SX - 0.5, 0.62, 1.2], fov: 41, ap: 1.4 }],
  // by the third answer, he knew. Will you?
  [KNEW, { eye: KNEW_EYE, look: add3(H_READ, [0, 1.4, 0]), fov: 38, ap: 2 }, { eye: add3(KNEW_EYE, [H_READ[0] - KNEW_EYE[0], 0, H_READ[2] - KNEW_EYE[2]], 0.06), look: add3(H_READ, [0, 1.5, 0]), fov: 37, ap: 2 }],
  // suspect 1: the back fence
  [S1, { eye: [-5.05, 1.55, 6.1], look: [-6.9, 0.95, 9.9], fov: 50, ap: 0 }, { eye: [-5.15, 1.55, 6.35], look: [-6.9, 0.95, 9.9], fov: 49, ap: 0 }],
  [S1T, { eye: [-6.55, 1.5, 7.0], look: add3(M_FEN, [0, 1.3, 0]), fov: 46, ap: 1.2 }, { eye: [-6.55, 1.5, 7.25], look: add3(M_FEN, [0, 1.3, 0]), fov: 45, ap: 1.2 }],
  // suspect 2: the kitchen
  [S2, { eye: at(KIT, -0.7, 0.35, 1.62), look: at(KIT, 0.7, 3.3, 1.05), fov: 52, ap: 0 }, { eye: at(KIT, -0.62, 0.55, 1.62), look: at(KIT, 0.7, 3.3, 1.05), fov: 51, ap: 0 }],
  [S2T, { eye: at(KIT, 0.9, 1.0, 1.48), look: at(KIT, 0.9, 3.22, 1.3), fov: 46, ap: 1.2 }, { eye: at(KIT, 0.9, 1.2, 1.48), look: at(KIT, 0.9, 3.22, 1.3), fov: 45, ap: 1.2 }],
  // suspect 3: the court
  [S3, { eye: at(COURT, 1.1, 4.0, 1.6), look: at(COURT, 3.0, 9.2, 1.0), fov: 50, ap: 0 }, { eye: at(COURT, 1.25, 4.3, 1.6), look: at(COURT, 3.0, 9.2, 1.0), fov: 49, ap: 0 }],
  [S3T, { eye: at(COURT, 3.0, 6.45, 1.5), look: at(COURT, 3.0, 9.0, 1.3), fov: 46, ap: 1.2 }, { eye: at(COURT, 3.0, 6.7, 1.5), look: at(COURT, 3.0, 9.0, 1.3), fov: 45, ap: 1.2 }],
  // the grid (the main camera rests; the panels have their own)
  [GRID, { eye: [0, 1.6, -30], look: [0, 1.6, -20], fov: 40 }, { eye: [0, 1.6, -30], look: [0, 1.6, -20], fov: 40 }],
  // tomorrow's case is harder: Holmes walks off across the lawn, Rufus at his heels
  [END, { eye: [SX - 0.3, 2.2, 0.95], look: [-1.0, 0.1, 9.0], fov: 46, ap: 0 }, { eye: [SX - 0.32, 2.22, 1.15], look: [-1.1, 0.1, 9.5], fov: 45, ap: 0 }],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A, B], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B, ease: S_ });
});
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 600);
const inGrid = (t) => t >= GRID && t < END;
const INSIDE = (t) => (t >= GONE && t < QUIET) || (t >= S2 && t < S3);
const LATE = (t) => t >= GONE;                                         // four o'clock light

// the three panels: tall columns from the knees up, so the hands and the sleeves are big
const PANEL_FOV = 30;
const PANELS = [
  { name: 'MR. MOSS', a: { eye: add3(M_FEN, [0, 1.24, -3.2]), look: add3(M_FEN, [0, 1.24, 0]) }, b: { eye: add3(M_FEN, [0, 1.24, -3.05]), look: add3(M_FEN, [0, 1.24, 0]) }, focus: add3(M_FEN, [0, 1.1, 0]) },
  { name: 'NELL', a: { eye: add3(N_POS, [0, 1.22, -3.15]), look: add3(N_POS, [0, 1.22, 0]) }, b: { eye: add3(N_POS, [0, 1.22, -3.0]), look: add3(N_POS, [0, 1.22, 0]) }, focus: add3(N_POS, [0, 1.1, 0]) },
  { name: 'TOBY', a: { eye: add3(TB, [0, 1.26, -3.25]), look: add3(TB, [0, 1.26, 0]) }, b: { eye: add3(TB, [0, 1.26, -3.1]), look: add3(TB, [0, 1.26, 0]) }, focus: add3(TB, [0, 1.12, 0]) },
];
const PANEL_T = [S1T + 2.5, S2T + 2.5, S3T + 2.5];       // the pose each panel holds: answering, facing us

// ------------------------------------------------------------------ light & grade
const G = {
  day: { bloom: 0.26, thr: 1.0, expo: 1.03, sat: 1.06, con: 1.05, vig: 0.24, lift: [0.01, 0.01, 0.015], gain: [1.0, 1.0, 1.0], fade: 0, fadeCol: [1, 1, 1] },
  late: { bloom: 0.32, thr: 0.95, expo: 1.03, sat: 1.06, con: 1.06, vig: 0.28, lift: [0.014, 0.008, 0.0], gain: [1.05, 1.0, 0.92], fade: 0, fadeCol: [1, 1, 1] },
  room: { bloom: 0.3, thr: 0.95, expo: 1.05, sat: 1.04, con: 1.05, vig: 0.3, lift: [0.012, 0.008, 0.004], gain: [1.04, 1.0, 0.94], fade: 0, fadeCol: [1, 1, 1] },
};
function gradeFor(t) {
  if (inGrid(t)) return G.day;
  let g = INSIDE(t) ? G.room : LATE(t) ? G.late : G.day;
  if (t < 0.45) g = { ...g, fade: 1 - ez(t, 0, 0.45) };
  if (t >= END) g = { ...g, fade: ez(t, DUR - 1.1, DUR - 0.05) };
  return g;
}
const presetFor = (t) => INSIDE(t) ? 'interior' : LATE(t) ? 'afternoon' : 'summer';
const sunFor = (t) => LATE(t) ? [0.75, 0.48, 0.62] : [0.4, 0.82, 0.55];

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
const barkAt = (t) => Math.pow(Math.max(0, Math.sin((t - PAINT_) * Math.PI * 2 * 1.6)), 0.6);
function poseRufus(t) {
  const g = rufus.g;
  if (t < TWO) {
    g.position.set(...DOG_HOOK); g.rotation.set(0, deg(yawTo(xz(DOG_HOOK), xz(H_HOOK)) + 20), 0);
    rufus.set(t, { wag: 0.9, pant: 1, tilt: 10 * Math.sin(t * 1.3), look: 0, pitch: -14 });
  } else if (t < GONE) {
    g.position.set(...DOG_BARK); g.rotation.set(0, deg(yawTo(xz(DOG_BARK), xz(LAD)) - 10), 0);
    rufus.set(t, { wag: 0.3, pant: 0.4, bark: barkAt(t), pitch: -22, look: 0 });
  } else if (t < END) {
    g.position.set(...DOG_LIE); g.rotation.set(0, deg(-12), 0);
    const pet = t >= READ && t < S1 ? 1 : 0;
    rufus.set(t, { lie: 1, wag: pet ? 0.9 : 0.22, pant: pet ? 0.8 : 0.2, tilt: pet ? 12 : 0, pitch: pet ? -6 : 16, look: pet ? -20 : 0 });
  } else {
    const P = holmesWalk(t), d = Math.max(0, (P._d ?? 0) + 1.6);
    const [x, z, yaw] = along([H_END0, H_END1], d);
    g.position.set(x - 0.5, 0, z); g.rotation.set(0, deg(yaw), 0);
    const moving = t > WALKE0 + 0.3;
    rufus.set(t, { wag: 1, pant: 1, pitch: -8 });
    if (moving) rufus.body.position.y += 0.025 * Math.abs(Math.sin(t * 11));
  }
}
function seek(t, panel = -1) {
  const tp = panel >= 0 ? PANEL_T[panel] : t;
  // ---- characters
  poseRufus(t);
  poseSeq(holmes, t, holmesSegs);
  poseSeq(willow, t, willowSegs);
  poseSeq(moss, panel === 0 ? tp : t, mossSegs); poseSeq(nell, panel === 1 ? tp : t, nellSegs); poseSeq(toby, panel === 2 ? tp : t, tobySegs);
  // props in hands
  attach(brush, moss.parts.armR.hand, [0, -0.05, 0.01], [0, 0, 0]);
  attach(spoon, nell.parts.armR.hand, [0, -0.04, 0.01], [0, 0, 0]);
  attach(racket, toby.parts.armR.hand, [0, -0.06, 0.02], [Math.PI, 0, 0]);
  // ---- the world
  const late = t >= GONE;
  ladder.visible = t >= TWO && t < GONE; tinW.visible = ladder.visible;
  garden.sash.position.y = late ? 0.62 : 0;
  garden.smear.visible = late;
  // the jam bubbles
  kitchen.bubbles.forEach((b, i) => { const u = ((t * 0.9 + i / 6) % 1); const a = i * 2.4; b.position.set(Math.cos(a) * 0.11, 0.125 + 0.01 * Math.sin(u * Math.PI), Math.sin(a) * 0.1); b.scale.setScalar(0.022 * Math.sin(u * Math.PI)); });
  // the lead, collar to stake, while he is tied
  leadM.visible = t >= TWO && t < END;
  if (leadM.visible) {
    rufus.g.updateMatrixWorld(true);
    const a = new THREE.Vector3(...wpos(rufus.body, [0, 0.12, 0.08])), b = new THREE.Vector3(STAKE[0], 0.3, STAKE[2]);
    const mid = a.clone().add(b).multiplyScalar(0.5); mid.y -= 0.04;
    leadM.position.copy(mid); leadM.scale.set(1, a.distanceTo(b), 1);
    leadM.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), b.clone().sub(a).normalize());
  }
  // ---- camera
  let cs;
  if (panel >= 0) {
    const P = PANELS[panel], u = ramp(t, GRID, END);
    const eye = P.a.eye.map((x, i) => lerp(x, P.b.eye[i], u)), look = P.a.look.map((x, i) => lerp(x, P.b.look[i], u));
    setCam(eye, look, PANEL_FOV);
    cs = { eye, look, fov: PANEL_FOV, dist: Math.hypot(...sub3(look, eye)), focus: Math.hypot(...sub3(P.focus, eye)), ap: 1.0 };
  } else {
    cs = rig.at(t);
    setCam(cs.eye, cs.look, cs.fov);
  }
  // ---- light
  const pre = panel === 1 ? 'interior' : panel >= 0 ? 'afternoon' : presetFor(t);
  env.update(t, [[-1e6, pre], [1e6, pre]], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.5, 16), sunDir: panel >= 0 ? [0.75, 0.48, 0.62] : sunFor(t) });
  prac.begin();
  prac.put(at(STUDY, 0.9, 3.6, 1.6), '#fff2dc', 1.1, 5, 1.2);
  prac.put(at(STUDY, -0.5, 1.6, 2.3), '#fff6ea', 0.7, 5, 1.2);
  prac.put(at(KIT, -1.2, 3.4, 1.7), '#fff6e6', 1.0, 5, 1.2);
  prac.put(at(KIT, 0.6, 1.4, 2.3), '#fff6ea', 0.7, 5, 1.2);
  prac.end();
  setRim(camera, [0.3, 0.6, 0.75], INSIDE(t) ? '#ffe6c0' : '#fff4e0', 0.45);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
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

// ---- the grid geometry (canvas px): three tall columns
const PX = Math.round(W * 0.045), PGAP = Math.round(22 * SCALE), PW = Math.round((W - 2 * PX - 2 * PGAP) / 3);
const PY0 = Math.round(H * 0.215), PH = Math.round(H * 0.735 - PY0);
const BAND_W = Math.round(H * PW / PH);                       // the slice of a full render a panel shows
const panelX = (i) => PX + i * (PW + PGAP);

// ---- type
const Y = '#ffd23f', NAVY = '#132433';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const BEATS = [
  [-9, 'THE QUIET DOG', 'beat holmes?', 'holmes?'],
  [TWO, 'THE QUIET DOG', 'one never happened', 'happened'],
  [PAINT_, 'WILLOW HOUSE · 2:00 PM', 'fresh paint', 'paint'],
  [BARK, 'WILLOW HOUSE · 2:00 PM', 'every stranger', 'stranger'],
  [GONE, 'THE STUDY · 4:00 PM', 'the pearls are gone', 'gone'],
  [WIN, 'THE STUDY · 4:00 PM', 'through the window', 'window'],
  [QUIET, 'THE LAWN · 4:00 PM', 'not a sound', 'sound'],
  [READ, 'THE LAWN · 4:10 PM', 'holmes looks', 'looks'],
  [KNEW, 'THE LAWN · 4:10 PM', 'he knew. will you?', 'you?'],
  [S1, 'SUSPECT 1 · THE FENCE', 'since three', 'three'],
  [S2, 'SUSPECT 2 · THE KITCHEN', 'making jam', 'jam'],
  [S3, 'SUSPECT 3 · THE COURT', 'tennis since lunch', 'tennis'],
  [GRID, 'ONE CLUE IS A SILENCE', 'who took them?', 'took'],
  [CD0, 'MOSS, NELL OR TOBY?', null, null],
  [CD1, 'MOSS, NELL OR TOBY?', 'drop a name', 'name'],
  [END, 'A NEW CASE EVERY DAY', 'it gets harder', 'harder'],
];
function drawTop(t) {
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [t0, sub, head, hot] = BEATS[i];
  if (!inGrid(t)) {
    const gr = g.createLinearGradient(0, 0, 0, H * 0.24);
    gr.addColorStop(0, 'rgba(8,14,24,0.78)'); gr.addColorStop(0.6, 'rgba(8,14,24,0.4)'); gr.addColorStop(1, 'rgba(8,14,24,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.24);
  }
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = Y; g.font = font(700, 30); spaced('BEAT HOLMES  ·  CASE 04', W / 2, H * 0.04, 5);
  g.fillStyle = 'rgba(255,255,255,0.86)'; g.font = font(600, 25); spaced(sub, W / 2, H * 0.064, 4);
  if (head) {
    const pop = Math.min(spring(t, t0, { freq: 3.2, damp: 0.55 }), 1.08);
    g.translate(W / 2, H * 0.112); g.scale(pop, pop);
    g.font = font(800, 84);
    const words = head.split(' ');
    // sentence case: capital at the start of each sentence, and on names
    const shown = words.map((w, k) => { const b = w.replace(/[^a-z']/g, ''); const cap = k === 0 || /[.?!]$/.test(words[k - 1]) || /^(holmes|sherlock|rufus)$/.test(b); return cap ? w.charAt(0).toUpperCase() + w.slice(1) : w; });
    const widths = shown.map((w) => g.measureText(w + ' ').width);
    const tw = widths.reduce((a, b) => a + b, 0) - g.measureText(' ').width;
    let x = -tw / 2;
    g.textAlign = 'left'; g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
    words.forEach((w, k) => { g.fillStyle = w === hot ? Y : '#ffffff'; g.fillText(shown[k], x, 0); x += widths[k]; });
  }
  g.restore();
}

// captions: a line of up to four words, the spoken ones bright, the next ones dim, the key word boxed in yellow
const HOT = /^(beat|holmes|two|never|happened|painter|green|rufus|stranger|four|pearls|gone|locked|window|wet|sound|dog|three|knew|moss|fence|nell|jam|kitchen|toby|tennis|lunch|thief|turn|took|name|right|wrong|everyone|pinned|peeking|score|harder)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', rufus: 'Rufus', moss: 'Moss', nell: 'Nell', toby: 'Toby', willow: 'Willow', mr: 'Mr', mrs: 'Mrs', i: 'I', "i've": "I've", "i'm": "I'm", "o'clock": "o'clock", "you're": "you're", "tomorrow's": "tomorrow's" };
const ABBR = /^(mr|mrs)\.$/i;
const lines = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ t: w.t, raw: w.w.replace(/["“”]/g, '') }));
  let cur = [];
  const flush = () => { if (cur.length) lines.push({ words: cur, chunkEnd: c.end }); cur = []; };
  ws.forEach((w) => {
    cur.push(w);
    const len = cur.map((x) => x.raw).join(' ').length;
    if ((/[.,:?!]$/.test(w.raw) && !ABBR.test(w.raw)) || cur.length >= 4 || len > 17) flush();
  });
  flush();
}
lines.forEach((l) => { l.t0 = l.words[0].t; });
lines.forEach((l, i) => { const nx = lines[i + 1]; l.t1 = nx ? Math.min(nx.t0, l.chunkEnd + 0.4) : l.chunkEnd + 0.6; });
const disp = (raw) => { const b = raw.toLowerCase().replace(/[.,:?!]+$/, ''); const p = PROPER[b]; return (p ?? b) + raw.slice(b.length).replace(/[^.,:?!]/g, ''); };
const bare = (raw) => raw.toLowerCase().replace(/[^a-z']/g, '').replace(/'s$/, '');
function drawCaption(t) {
  const L = lines.find((x) => t >= x.t0 - 0.02 && t < x.t1);
  if (!L) return;
  const y = inGrid(t) ? H * 0.845 : H * 0.8;
  g.save(); g.font = font(800, 66); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const texts = L.words.map((w) => disp(w.raw));
  if (texts[0]) texts[0] = texts[0].charAt(0).toUpperCase() + texts[0].slice(1);   // every caption line starts with a capital
  let hk = -1;
  L.words.forEach((w, k) => { if (hk < 0 && HOT.test(bare(w.raw))) hk = k; });
  const sp = g.measureText(' ').width, PAD = 16 * SCALE;
  const ws = texts.map((s_, k) => g.measureText(s_).width + (k === hk ? 2 * PAD : 0));
  const tw = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  let x = (W - tw) / 2;
  L.words.forEach((w, k) => {
    const said = t >= w.t - 0.03;
    const pop = said ? 1 + 0.08 * Math.exp(-(t - w.t) * 16) : 1;
    g.save(); g.translate(x + ws[k] / 2, y); g.scale(pop, pop);
    const tx = -ws[k] / 2 + (k === hk ? PAD : 0);
    if (k === hk && said) {
      g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 14 * SCALE; g.shadowOffsetY = 5 * SCALE;
      g.fillStyle = Y; g.beginPath(); g.roundRect(-ws[k] / 2, -44 * SCALE, ws[k], 88 * SCALE, 18 * SCALE); g.fill();
      g.shadowColor = 'transparent'; g.fillStyle = '#1a1410'; g.fillText(texts[k], tx, 4 * SCALE);
    } else {
      g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
      if (said) { g.strokeStyle = 'rgba(12,10,8,0.9)'; g.lineWidth = 10 * SCALE; g.strokeText(texts[k], tx, 4 * SCALE); g.shadowColor = 'transparent'; }
      g.fillStyle = said ? '#ffffff' : 'rgba(255,255,255,0.5)'; g.fillText(texts[k], tx, 4 * SCALE);
    }
    g.restore();
    x += ws[k] + sp;
  });
  g.restore();
}

// name tags over heads, in their own shots. Never over a face: the tag sits above the face's box, and if that would
// run into the headline band it drops below the chin instead.
const TAGS = [
  { c: rufus, name: 'RUFUS', t0: BARK + 0.25, t1: GONE, dog: true },
  { c: willow, name: 'MRS. WILLOW', t0: GONE + 0.25, t1: WIN },
  { c: moss, name: 'MR. MOSS', t0: S1 + 0.25, t1: S2 },
  { c: nell, name: 'NELL', t0: S2 + 0.25, t1: S3 },
  { c: toby, name: 'TOBY', t0: S3 + 0.25, t1: GRID },
];
const _p = new THREE.Vector3(), _r = new THREE.Vector3();
// A face's box on screen (canvas px), from the head's centre and its radius, or null when it is off screen.
function faceBox(c, cam = camera, dog = false) {
  const ctr = dog ? rufusHead() : headOf(c, 0.1);
  if (Math.hypot(ctr[0] - cam.position.x, ctr[1] - cam.position.y, ctr[2] - cam.position.z) > 30) return null;
  _p.set(...ctr).project(cam);
  if (_p.z > 1 || _p.z < -1) return null;
  const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2;
  _r.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(dog ? 0.13 : 0.13).add(new THREE.Vector3(...ctr)).project(cam);
  const r = Math.abs((_r.x + 1) * W / 2 - x);
  if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) return null;
  return [x - r, y - r * 1.25, x + r, y + r * 1.05];
}
const TAG_H = 80;
function tagLayout(t) {
  const out = [];
  for (const T_ of TAGS) {
    if (t < T_.t0 || t >= T_.t1) continue;
    const f = faceBox(T_.c, camera, T_.dog);
    if (!f) continue;
    g.font = font(800, 40);
    const w = g.measureText(T_.name).width + 58 * SCALE, h = TAG_H * SCALE;
    let y = f[1] - h / 2 - 14 * SCALE;
    if (y - h / 2 < H * 0.17) y = f[3] + h / 2 + 18 * SCALE;
    const x = clamp((f[0] + f[2]) / 2, w / 2 + 30 * SCALE, W - w / 2 - 30 * SCALE);
    out.push({ ...T_, x, y, rect: [x - w / 2, y - h / 2, x + w / 2, y + h / 2] });
  }
  return out;
}
function tagBox(name, x, y, k) {
  g.save(); g.translate(x, y); g.scale(k, k);
  g.font = font(800, 40); g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(name).width + 48 * SCALE, h = 70 * SCALE;
  g.fillStyle = '#1a1410'; g.beginPath(); g.roundRect(-w / 2 - 5 * SCALE, -h / 2 - 5 * SCALE, w + 10 * SCALE, h + 10 * SCALE, 20 * SCALE); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 16 * SCALE); g.fill();
  g.fillStyle = '#1a1410'; spaced(name, 0, 3 * SCALE, 2);
  g.restore();
}
function drawTags(t) {
  for (const L of tagLayout(t)) tagBox(L.name, L.x, L.y, Math.min(spring(t, L.t0, { freq: 3, damp: 0.5 }), 1.1));
}

// falling snow before six: round flakes drifting down, a pure function of time
const FLAKES = Array.from({ length: 220 }, (_, i) => { const h = (k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; return { x: h(1), y: h(2), v: 0.05 + 0.06 * h(3), r: 2 + 4 * h(4), a: 0.5 + 0.45 * h(5), ph: h(6) * 6.28, near: h(7) < 0.12 }; });
function flakes(t, k) {
  if (k <= 0.01) return;
  g.save();
  for (const [i, d] of FLAKES.entries()) {
    if (i / FLAKES.length > k) continue;
    const sp = d.v * (d.near ? 1.8 : 1);
    const y = ((d.y + t * sp) % 1.1) - 0.05, x = d.x + 0.012 * Math.sin(t * 1.3 + d.ph);
    g.fillStyle = `rgba(255,255,255,${d.a})`;
    g.beginPath(); g.arc(x * W, y * H, d.r * (d.near ? 2.2 : 1) * SCALE, 0, 7); g.fill();
  }
  g.restore();
}

// the grid: background, three columns rising in, labels, the countdown ring, the pinned banner
function gridBg() {
  g.fillStyle = NAVY; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.07; g.fillStyle = '#ffffff';
  for (const d of FLAKES) { g.beginPath(); g.arc(d.x * W, d.y * H, d.r * 1.4 * SCALE, 0, 7); g.fill(); }
  g.restore();
}
function drawPanel(i, t) {
  const slide = ease.cubicOut(ramp(t, GRID + i * 0.12, GRID + i * 0.12 + 0.45));
  const x = panelX(i), y = PY0 + (1 - slide) * H;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 24 * SCALE; g.shadowOffsetY = 8 * SCALE;
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - 6 * SCALE, y - 6 * SCALE, PW + 12 * SCALE, PH + 12 * SCALE, 24 * SCALE); g.fill();
  g.shadowColor = 'transparent';
  g.beginPath(); g.roundRect(x, y, PW, PH, 18 * SCALE); g.clip();
  g.drawImage(renderer.domElement, (W - BAND_W) / 2, 0, BAND_W, H, x, y, PW, PH);
  g.restore();
  g.save(); g.font = font(800, 27); g.textBaseline = 'middle'; g.textAlign = 'center';
  const lw = g.measureText(PANELS[i].name).width + 30 * SCALE;
  g.fillStyle = '#1a1410'; g.beginPath(); g.roundRect(x + PW / 2 - lw / 2, y + 14 * SCALE, lw, 46 * SCALE, 12 * SCALE); g.fill();
  g.fillStyle = '#ffffff'; spaced(PANELS[i].name, x + PW / 2, y + 39 * SCALE, 1.5);
  g.restore();
}
function drawRing(t) {
  if (t < CD0 - 0.2 || t >= CD1 + 0.2) return;
  const rem = clamp(CD1 - t, 0, 8), n = Math.max(1, Math.ceil(rem - 1e-6));
  const cx = W / 2, cy = H * 0.118, R = 60 * SCALE;
  const k = Math.min(spring(t, CD0 - 0.2, { freq: 3, damp: 0.5 }), 1.1) * (1 - ez(t, CD1, CD1 + 0.2));
  const tick = 1 + 0.08 * Math.exp(-((8 - rem) % 1) * 10);
  g.save(); g.translate(cx, cy); g.scale(k * tick, k * tick);
  g.fillStyle = 'rgba(10,18,28,0.9)'; g.beginPath(); g.arc(0, 0, R + 10 * SCALE, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 12 * SCALE; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
  g.strokeStyle = rem < 3 ? '#ff5a4a' : Y; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + (rem / 8) * Math.PI * 2); g.stroke();
  g.fillStyle = '#ffffff'; g.font = font(800, 64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 4 * SCALE);
  g.restore();
  g.save(); g.globalAlpha = clamp(k, 0, 1); g.fillStyle = '#ffffff'; g.font = font(800, 34); g.textAlign = 'center'; g.textBaseline = 'middle';
  spaced('COMMENT YOUR ANSWER', W / 2, H * 0.18, 4); g.restore();
}
function drawPinned(t) {
  if (t < PIN || t >= END) return;
  const k = Math.min(spring(t, PIN, { freq: 3, damp: 0.5 }), 1.1);
  g.save(); g.translate(W / 2, PY0 + PH - 10 * SCALE); g.scale(k, k);
  g.font = font(800, 40); g.textAlign = 'center'; g.textBaseline = 'middle';
  const txt = 'ANSWER IN THE PINNED COMMENT', w = g.measureText(txt).width + 110 * SCALE;
  g.fillStyle = Y; g.beginPath(); g.roundRect(-w / 2, -40 * SCALE, w, 80 * SCALE, 40 * SCALE); g.fill();
  g.fillStyle = '#d8342c'; g.beginPath(); g.arc(-w / 2 + 44 * SCALE, -6 * SCALE, 12 * SCALE, 0, 7); g.fill();
  g.strokeStyle = '#1a1410'; g.lineWidth = 4 * SCALE; g.beginPath(); g.moveTo(-w / 2 + 44 * SCALE, 6 * SCALE); g.lineTo(-w / 2 + 38 * SCALE, 24 * SCALE); g.stroke();
  g.fillStyle = '#1a1410'; spaced(txt, 22 * SCALE, 3 * SCALE, 1);
  g.restore();
}

// ---- motion blur where things move (never across a cut)
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  if (inGrid(t)) return 0;
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, wpos(brush), rufusHead()];
    for (const c of [holmes, willow, moss, nell, toby]) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
    const d = Math.max(0.5, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(proj);
  };
  const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2));
  let m = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
  return m;
}
function renderView(t, n, panel = -1) {
  post.begin();
  for (let i = 0; i < n; i++) {
    const ts = n === 1 ? t : sideOf(t, t + ((i + 0.5) / n - 0.5) * SHUTTER);
    const cs = seek(ts, panel);
    post.addSample(() => effect.render(scene, camera), camera, cs, 1 / n);
  }
  post.finish(gradeFor(t));
}
function renderAt(t, n) {
  if (inGrid(t)) {
    gridBg();
    for (let i = 0; i < 3; i++) { renderView(t, 1, i); drawPanel(i, t); }
    seek(t);
    drawTop(t); drawRing(t); drawPinned(t); drawCaption(t);
    return;
  }
  renderView(t, n);
  g.drawImage(renderer.domElement, 0, 0, W, H);
  drawTags(t); drawTop(t); drawCaption(t);
}

// ---- the face rule: no headline, caption or tag over a face. faceCheck(t) lists every overlap at time t.
function textRects(t) {
  const R = [];
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [, sub, head] = BEATS[i];
  g.font = font(700, 30); let w = g.measureText('BEAT HOLMES  ·  CASE 04').width + 80 * SCALE;
  R.push(['series', [W / 2 - w / 2, H * 0.04 - 24 * SCALE, W / 2 + w / 2, H * 0.04 + 22 * SCALE]]);
  g.font = font(600, 25); w = g.measureText(sub).width + 60 * SCALE;
  R.push(['sub', [W / 2 - w / 2, H * 0.064 - 20 * SCALE, W / 2 + w / 2, H * 0.064 + 20 * SCALE]]);
  if (head) { g.font = font(800, 84); w = g.measureText(head).width * 1.08; R.push(['headline', [W / 2 - w / 2, H * 0.112 - 55 * SCALE, W / 2 + w / 2, H * 0.112 + 55 * SCALE]]); }
  const L = lines.find((x) => t >= x.t0 - 0.02 && t < x.t1);
  if (L) { g.font = font(800, 66); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = inGrid(t) ? H * 0.845 : H * 0.8; R.push(['caption', [W / 2 - tw / 2, y - 50 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  if (!inGrid(t)) { seek(t); for (const L2 of tagLayout(t)) R.push(['tag ' + L2.name, L2.rect]); }
  return R;
}
function faceCheck(t) {
  const hits = [];
  const ov = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
  const R = textRects(t);
  if (!inGrid(t)) {
    seek(t);
    for (const [nm, c, dog] of [['holmes', holmes], ['willow', willow], ['moss', moss], ['nell', nell], ['toby', toby], ['rufus', rufus, true]]) {
      const f = faceBox(c, camera, dog); if (!f) continue;
      for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn);
    }
  } else if (t > GRID + 0.7) {
    for (let p = 0; p < 3; p++) {
      seek(t, p);
      const f = faceBox([moss, nell, toby][p], camera); if (!f) { hits.push('panel ' + p + ': face off screen'); continue; }
      const s = PW / BAND_W, x0 = panelX(p) - (W - BAND_W) / 2 * s;
      const pf = [x0 + f[0] * s, PY0 + f[1] * PH / H, x0 + f[2] * s, PY0 + f[3] * PH / H];
      if (ov(pf, [panelX(p), PY0 + 14 * SCALE, panelX(p) + PW, PY0 + 60 * SCALE])) hits.push('panel ' + p + ': face under its label');
      for (const [rn, r] of R) if (ov(pf, r)) hits.push('panel ' + p + ': face under ' + rn);
      if (pf[1] < PY0 || pf[0] < panelX(p) || pf[2] > panelX(p) + PW) hits.push('panel ' + p + ': face cut off');
    }
    seek(t);
  }
  return hits;
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 8); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { holmes: r(wpos(holmes.root)), eye: r(camera.position.toArray()) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
  cues: { LENS0, SMUG, TWO, PAINT: PAINT_, BARK, GONE, GASP, WIN, SMEAR, QUIET, READ, KNEW, LENS, S1, S1T, S2, S2T, S3, S3T, GRID, CD0, CD1, PIN, END, WALKE0, DUR, CUTS },
};
window.__dbg = { holmesSegs, lines, seek, holmes, willow, moss, nell, toby, rufus, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, garden, faceCheck, faceBox, tagLayout };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
