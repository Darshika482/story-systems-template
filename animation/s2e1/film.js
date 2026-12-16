// BEAT HOLMES, case 01: The Melting Alibi.
// Every frame is seek(t), a pure function of time. The hottest day of the year; the Ashby gold watch is gone from
// its glass case; the gates were locked at noon. Holmes asks three suspects one question each. One alibi melts:
// Oliver says he has sat by the pool since two, yet his lemonade is still full of ice. The video never says so.
// It stops on a grid of the three suspects and a countdown; the answer goes in the pinned comment.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, poseBlend, walkParts, along, pathLen } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Post, gradeAt } from '../ep2/lib/look.js';
import { buildNotepad } from '../ep2/lib/home.js';
import { buildDog } from '../ep3/lib/props3.js';
import { buildDeckchair } from '../ep7/lib/props7.js';
import { buildGrounds, buildManor, buildGate, buildThermometer, buildSunflower, buildPool, buildParasol, buildSideTable, buildLemonade, buildHedge, buildShears, buildLibrary, buildKitchen, addSunglassesUp, addStrawHat, addChefHat, addPearls, addApron, addKeys, addPlaster, addCloth } from './lib/sets1.js';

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
const grounds = buildGrounds(scene);
buildManor(scene, { z0: 12 });
const gate = buildGate(scene, -8);
const thermo = buildThermometer(scene);
thermo.g.position.set(-6.0, 1.55, 11.93); thermo.g.rotation.y = Math.PI;
const sunflower = buildSunflower(scene);
sunflower.g.position.set(-5.35, 0, 10.75); sunflower.g.rotation.y = Math.PI + 0.5;
const dog = buildDog(scene);
const DOG = [-6.35, 10.45];

// the pool, Oliver's deckchair, parasol, table and lemonade
const POOL = [-8.6, 3.1];
const pool = buildPool(scene); pool.g.position.set(POOL[0], 0, POOL[1]);
const OC = [-7.45, 0.85], O_YAW = 180;                      // the deckchair, facing the lawn (-z)
const chair = buildDeckchair(scene); chair.g.position.set(OC[0], 0, OC[1]); chair.g.rotation.y = deg(O_YAW);
const O_SIT = [OC[0], OC[1] + 0.14];
buildParasol(scene).position.set(-8.25, 0, 1.45);
const TABLE = [-6.86, 0.6];
buildSideTable(scene).position.set(TABLE[0], 0, TABLE[1]);
const lemon = buildLemonade(scene); lemon.g.position.set(TABLE[0] - 0.04, 0.57, TABLE[1] - 0.06);
const GLASS = [TABLE[0] - 0.04, 0.66, TABLE[1] - 0.06];

// the front hedge and Mrs. Pike
const HEDGE0 = [3.4, 2.2];
buildHedge(scene, 7.2).g.position.set(HEDGE0[0], 0, HEDGE0[1]);
const PK = [6.05, 1.32];
const shears = buildShears(scene); shears.g.matrixAutoUpdate = false;

// the rooms, far off
const LIB = [60, 0, 0], KIT = [80, 0, 0];
const lib = buildLibrary(scene, LIB);
const kit = buildKitchen(scene, KIT);
const CASE = [LIB[0] + 0.15, 1.15, 2.2];
const ASH = [LIB[0] + 0.95, 2.95];
const MC = [KIT[0] + 1.75, 2.35];

// ------------------------------------------------------------------ cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
holmes.parts.magnifier.visible = false; holmes.parts.pipe.visible = false;
const note = buildNotepad(scene); note.g.matrixAutoUpdate = false;
{ const x = note.canvas.getContext('2d'); x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, 300, 420); x.strokeStyle = '#9fc3dc'; x.lineWidth = 3; for (let y = 60; y < 420; y += 36) { x.beginPath(); x.moveTo(10, y); x.lineTo(290, y); x.stroke(); } x.fillStyle = '#2a1d17'; x.font = '700 30px Poppins'; x.fillText('ASHBY', 24, 50); x.font = '600 24px Poppins'; for (const [i, s] of ['Oliver - pool', 'Mrs. Pike - hedge', 'Marco - kitchen'].entries()) x.fillText(s, 24, 120 + i * 72); note.page.map.needsUpdate = true; }

const ashby = buildPerson({ name: 'ashby', style: 'coat', coat: '#6c3f86', belt: '#4f2d63', top: '#6c3f86', pants: '#4f2d63', skin: '#f0c8a8', hair: '#d9d4cf', hairStyle: 'bun', glasses: true, lipstick: true, h: 0.93, shoes: '#3a2a3a', browColor: '#9a948e' });
addPearls(ashby); scene.add(ashby.root);
const oliver = buildPerson({ name: 'oliver', style: 'shirt', top: '#f08a5d', top2: '#ffd8a8', pants: '#efe6d2', skin: '#f2c6a2', hair: '#e2b25a', hairStyle: 'short', shoes: '#f4f2ee', browColor: '#b8873a' });
addSunglassesUp(oliver); scene.add(oliver.root);
// a sunburnt nose: the nose is the small skin ellipsoid on the face
oliver.parts.headJ.children.filter((o) => o.isMesh && Math.abs(o.scale.x - 0.013) < 1e-4).forEach((o) => { o.material = o.material.clone(); o.material.color.set('#f2786a'); });
const pike = buildPerson({ name: 'pike', style: 'shirt', top: '#6f9a5c', top2: '#efe8d4', pants: '#7a5c40', skin: '#e8b892', hair: '#c4bfb8', hairStyle: 'bun', shoes: '#4a3a2a', h: 0.94, browColor: '#8e8a84' });
addStrawHat(pike); addApron(pike); addPlaster(pike, 'R'); scene.add(pike.root);
const marco = buildPerson({ name: 'marco', style: 'shirt', top: '#f6f4ee', top2: '#d8342c', pants: '#2e2e33', skin: '#d9a27a', hair: '#2a1d17', hairStyle: 'short', mustache: true, belly: 1.3, h: 1.02 });
addChefHat(marco); addKeys(marco); const cloth = addCloth(marco); scene.add(marco.root);

Object.assign(oliver.exprs, {
  lazy: { eye: [4.0, 4.6], lid: 0.32, brow: [15, 3, 17, 0], mouth: 'smirk' },
  lazyT: { eye: [4.0, 4.6], lid: 0.32, brow: [15, 3, 17, 0], mouth: 'open' },
  pikeN: { eye: [4.0, 5.0], brow: [17, 2, 17, 2], mouth: 'smile' },
  pikeT: { eye: [4.0, 5.0], brow: [17, 2, 17, 2], mouth: 'open' },
  hot: { eye: [4.0, 5.0], brow: [19, -6, 19, -6], mouth: 'grin', sweat: true },
  hotT: { eye: [4.0, 5.0], brow: [19, -6, 19, -6], mouth: 'open', sweat: true },
  gasp: { eye: [5.2, 7.0], brow: [24, -3, 24, -3], mouth: 'open', sclera: true },
});
patchRim(scene);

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
    return { pos: [x, 0, z], yaw, ...walkParts((d / step) * Math.PI * 2, 'walk', amt), ...ex };
  };
}
function lookAngles(head, yaw, target, maxYaw = 75) {
  const dx = target[0] - head[0], dy = target[1] - head[1], dz = target[2] - head[2];
  let a = (Math.atan2(dx, dz) * 180) / Math.PI - yaw;
  a = ((a + 540) % 360) - 180;
  return [clamp((-Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI, -40, 35), clamp(a, -maxYaw, maxYaw)];
}
const breathe = (t, k = 1) => [1.5 * Math.sin(t * 2.1) * k, 0, 0];
// mouth flaps while a quoted chunk is spoken: open on the front of each word, shut in the gaps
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

// ------------------------------------------------------------------ beat times
const TURN_H = 0.25, SMUG = 0.75;                            // Holmes turns to the lens in the dare
const THERMO0 = T('hot') - 0.05, DOGSHOT = WT('hot', 'of') - 0.1;
const CASECUT = T('gone') - 0.1, LADYCUT = WT('gone', 'and') - 0.12;
const GATECUT = T('gate') - 0.12;
const ARRIVE = T('arrive') - 0.15, IN0 = ARRIVE + 0.2, IN1 = IN0 + 1.45, NOTE_UP = IN1 + 0.3;
const KNEW = T('knew') - 0.12, TAP0 = WT('knew', 'third') - 0.1, LENS = WT('knew', 'will') - 0.15;
const S1 = T('oliver') - 0.15, S1T = T('oliver2') - 0.2;
const S2 = T('pike') - 0.15, S2T = T('pike2') - 0.2;
const S3 = T('marco') - 0.15, S3T = T('marco2') - 0.2;
const WIPE0 = WT('marco2', 'heat') - 0.45;
const ASKY = WT('pike2', 'ask') - 0.1;
const GRID = T('turn') - 0.15;
const CD0 = TE('turn') + 0.12, CD1 = CD0 + 8;               // the countdown
const PIN = T('pinned') - 0.08;
const END = T('follow') - 0.2, HW0 = END + 0.1, HW1 = HW0 + 2.6;
const TIP0 = WT('follow', 'tomorrow') + 0.1;

// ------------------------------------------------------------------ poses
const STAND = (pos, yaw, x = {}) => ({ pos, yaw, kneeL: 4, kneeR: 4, hipL: [-2, 0, 2], hipR: [-2, 0, -2], ...x });
const DECK = (pos, yaw, x = {}) => ({ pos, yaw, seat: chair.seat + 0.02, hipL: [-62, 0, 9], hipR: [-62, 0, -9], kneeL: 40, kneeR: 50, ankleL: -10, ankleR: -10, chest: [-18, 0, 0], neck: [8, 0, 0], ...x });
const noteHand = { ik: [0.06, 1.12, 0.3], pole: [0.8, -0.4, -0.3] };
const noteHandR = { ik: [-0.04, 1.16, 0.32], pole: [-0.8, -0.4, -0.3] };

// Holmes
const H_GATE = [0.42, -8.9], H_LOOK = [-0.2, -9.15];
const H_LIB0 = [LIB[0] - 3.55, 1.4], H_LIB = [LIB[0] - 2.15, 1.3];
const H_POOL = [-5.75, -0.35], H_HEDGE = [7.75, -0.2], H_KIT = [KIT[0] + 2.75, 0.55];
const H_END0 = [0.25, 6.2], H_END = [0.25, -4.1];
const hYawTo = (from, to) => yawTo(from, to);
const holmesSegs = [
  [-9, (t) => {
    const k = ez(t, TURN_H, TURN_H + 0.55, ease.cubicInOut);
    const hd = [lerp(-4, 4, k), lerp(-35, 0, k), 0];
    return STAND([H_GATE[0], 0, H_GATE[1]], lerp(15, 180, k), { expr: t > SMUG ? 'smug' : 'neutral', head: hd, chest: [2, lerp(-10, 0, k), 0], armL: { sh: [-8, 0, 10], el: -20 }, armR: { sh: [-8, 0, -10], el: -20 }, hipL: [-4 * Math.sin(Math.PI * k), 0, 3], kneeL: 4 + 14 * Math.sin(Math.PI * k) });
  }],
  [T('look') - 0.15, (t) => STAND([H_LOOK[0], 0, H_LOOK[1]], 8, { expr: 'deducing', head: [-8, 0, 0], armR: { ik: [-0.01, 0.2, 0.14], space: 'headJ', pole: [-0.9, 0.2, 0.2] }, armL: { sh: [-6, 0, 10], el: -22 }, chest: breathe(t) })],
  [ARRIVE, walk([H_LIB0, H_LIB], IN0, IN1, { expr: 'neutral' }, { endYaw: hYawTo(H_LIB, [CASE[0], CASE[2]]) }), 0],
  [NOTE_UP, (t) => STAND([H_LIB[0], 0, H_LIB[1]], hYawTo(H_LIB, [CASE[0], CASE[2]]), { expr: 'deducing', armL: noteHand, armR: { ik: [-0.22, -0.72, 0.08], space: 'headJ', pole: [-0.9, -0.3, 0.2] }, chest: breathe(t) }), 0.4],
  [KNEW, (t) => {
    const yaw = hYawTo(H_LIB, [CASE[0], CASE[2]]);
    const lens = ez(t, LENS, LENS + 0.35);
    const tap = ez(t, TAP0, TAP0 + 0.3) * (1 - ez(t, LENS - 0.1, LENS + 0.25));
    return STAND([H_LIB[0], 0, H_LIB[1]], lerp(yaw, yaw + 34, lens), { expr: t > LENS ? 'smug' : 'deducing', head: [lerp(-4, 2, lens), lerp(0, 36, lens), 0], armL: noteHand,
      armR: { ik: [lerp(-0.22, -0.105, tap), lerp(-0.72, 0.12 + 0.012 * Math.sin(t * 26), tap), lerp(0.08, 0.06, tap)], space: 'headJ', pole: [-0.9, -0.3, 0.2] }, chest: breathe(t) });
  }, 0],
  [S1, (t) => { const yaw = hYawTo(H_POOL, O_SIT); return STAND([H_POOL[0], 0, H_POOL[1]], yaw, { expr: 'deducing', armL: noteHand, armR: noteHandR, head: [8, 0, 0], chest: breathe(t) }); }, 0],
  [S2, (t) => { const yaw = hYawTo(H_HEDGE, PK); return STAND([H_HEDGE[0], 0, H_HEDGE[1]], yaw, { expr: 'deducing', armL: noteHand, armR: noteHandR, head: [6, 0, 0], chest: breathe(t) }); }, 0],
  [S3, (t) => { const yaw = hYawTo(H_KIT, MC); return STAND([H_KIT[0], 0, H_KIT[1]], yaw, { expr: 'deducing', armL: noteHand, armR: noteHandR, head: [4, 0, 0], chest: breathe(t) }); }, 0],
  [GRID, () => STAND([0, 0, -30], 0, {}), 0],
  [END, walk([H_END0, H_END], HW0, HW1, { expr: 'neutral', armL: noteHand }, { endYaw: 180 }), 0],
  [HW1, (t) => {
    const tip = ez(t, TIP0, TIP0 + 0.35) * (1 - ez(t, TIP0 + 0.9, TIP0 + 1.3));
    return STAND([H_END[0], 0, H_END[1]], 180, { expr: 'smug', head: [-4, 0, 0], chest: breathe(t), armL: noteHand,
      armR: { ik: [lerp(-0.22, -0.07, tip), lerp(-0.72, 0.2, tip), lerp(0.08, 0.15, tip)], space: 'headJ', pole: [-0.9, -0.2, 0.3] } });
  }, 0.4],
];

// Lady Ashby, by the case: hands to her mouth
const ashbySegs = [[-9, (t) => {
  const yaw = hYawTo(ASH, [LIB[0] + 0.3, -1]);
  return STAND([ASH[0], 0, ASH[1]], yaw, { expr: 'shocked', head: [4, 0, 3 * Math.sin(t * 1.3)], chest: [4, 0, 0],
    armL: { ik: [0.1, 0.05, 0.09], space: 'headJ', pole: [0.9, -0.8, 0.1] }, armR: { ik: [-0.1, 0.05, 0.09], space: 'headJ', pole: [-0.9, -0.8, 0.1] } });
}]];
// Oliver: lounging; a lazy hand toward the lemonade on "lemonade", a hand on his chest on "I haven't moved"
const LEMW = WT('oliver2', 'lemonade') - 0.15, MOVED = WT('oliver2', "haven't") - 0.15;
const oliverSegs = [[-9, (t) => {
  const talk = talking(t, 'oliver2');
  const wave = ez(t, LEMW, LEMW + 0.3) * (1 - ez(t, MOVED - 0.1, MOVED + 0.2));
  const chest = ez(t, MOVED, MOVED + 0.3) * (1 - ez(t, TE('oliver2') + 0.3, TE('oliver2') + 0.7));
  return DECK([O_SIT[0], 0, O_SIT[1]], O_YAW, { expr: talk ? 'lazyT' : 'lazy', head: [6 + Math.sin(t * 0.9) * 2, -8 + 14 * wave, 4],
    armR: wave > 0.01 ? { ik: [lerp(-0.3, -0.42, wave), lerp(0.85, 0.95, wave), lerp(0.05, 0.32, wave)], pole: [-0.8, -0.6, -0.4] } : { ik: [-0.3, 0.85, 0.05], pole: [-0.8, -0.6, -0.4] },
    armL: chest > 0.01 ? { ik: [lerp(0.28, 0.02, chest), lerp(0.85, 1.12, chest), lerp(0.02, 0.2, chest)], pole: [0.8, -0.6, -0.4] } : { ik: [0.28, 0.85, 0.02], pole: [0.8, -0.6, -0.4] } });
}]];
// Mrs. Pike: shears in her left hand, snipping; "Ask anyone" waves her right hand (the plaster) out to the side
const pikeSegs = [[-9, (t) => {
  const yaw = 180 + 12;
  const talk = talking(t, 'pike2');
  const ask = Math.max(ez(t, ASKY, ASKY + 0.3) * (1 - ez(t, TE('pike2') + 0.2, TE('pike2') + 0.6)), t > GRID ? ez((t - GRID) % 5, 2.0, 2.4) * (1 - ez((t - GRID) % 5, 3.6, 4.0)) : 0);
  return STAND([PK[0], 0, PK[1]], yaw, { expr: talk ? 'pikeT' : 'pikeN', head: [4, -6 + 10 * ask, 0], chest: breathe(t),
    armL: { ik: [0.16, 1.02, 0.3], pole: [0.8, -0.5, -0.3] },
    armR: { ik: [lerp(-0.2, -0.3, ask), lerp(0.95, 1.22, ask), lerp(0.18, 0.42, ask)], pole: [-0.8, -0.6, -0.2] } });
}]];
// Marco: hand on the counter, the other wiping his brow with the towel on "in this heat"
const marcoSegs = [[-9, (t) => {
  const yaw = 180 - 14;
  const talk = talking(t, 'marco2');
  const wipe = ez(t, WIPE0, WIPE0 + 0.3) * (1 - ez(t, WIPE0 + 1.4, WIPE0 + 1.8));
  const idleWipe = t > GRID ? ez(((t - GRID) % 4.0), 1.2, 1.5) * (1 - ez(((t - GRID) % 4.0), 2.4, 2.8)) : 0;
  const wp = Math.max(wipe, idleWipe);
  return STAND([MC[0], 0, MC[1]], yaw, { expr: talk ? 'hotT' : 'hot', head: [4, 6, 0], chest: breathe(t, 1.3),
    armL: { ik: [0.36, 0.98, 0.2], pole: [0.8, -0.2, -0.3] },
    armR: { ik: [lerp(-0.3, -0.05, wp) + 0.035 * Math.sin(t * 14) * wp, lerp(0.95, 1.74, wp), lerp(0.15, 0.16, wp)], pole: [-0.8, -0.5, -0.2] } });
}]];

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const SHOTS = [
  // think you're smarter than Sherlock Holmes?
  [-9, { eye: [0.15, 1.5, -11.2], look: [0.42, 1.55, -8.9], fov: 38, ap: 2 }, { eye: [0.18, 1.52, -10.9], look: [0.42, 1.6, -8.9], fov: 35, ap: 2 }],
  // he solved this case in one look
  [T('look') - 0.15, { eye: [-0.62, 1.6, -11.3], look: [0.0, 2.2, 8], fov: 44, ap: 0 }, { eye: [-0.5, 1.66, -10.8], look: [0.0, 2.4, 8], fov: 40, ap: 0 }],
  // three o'clock: the thermometer
  [THERMO0, { eye: [-5.9, 1.62, 10.85], look: [-6.0, 1.66, 11.93], fov: 42, ap: 0 }, { eye: [-5.92, 1.62, 10.98], look: [-6.0, 1.66, 11.93], fov: 40, ap: 0 }],
  // the hottest day: the dog flat on the terrace, the sunflower giving up
  [DOGSHOT, { eye: [-5.65, 1.0, 7.85], look: [-6.0, 0.48, 10.6], fov: 36, ap: 1.2 }, { eye: [-5.7, 0.98, 8.05], look: [-6.0, 0.48, 10.6], fov: 35, ap: 1.2 }],
  // someone opened the glass case: the empty stand
  [CASECUT, { eye: [LIB[0] + 0.95, 1.72, 0.6], look: [CASE[0], 0.98, CASE[2]], fov: 42, ap: 1.5 }, { eye: [LIB[0] + 0.85, 1.66, 0.82], look: [CASE[0], 0.98, CASE[2]], fov: 40, ap: 1.5 }],
  // and took the Ashby gold watch: Lady Ashby
  [LADYCUT, { eye: [LIB[0] + 0.3, 1.5, 0.55], look: [ASH[0], 1.3, ASH[1]], fov: 38, ap: 1.5 }, { eye: [LIB[0] + 0.36, 1.5, 0.78], look: [ASH[0], 1.32, ASH[1]], fov: 36, ap: 1.5 }],
  // the gates were locked at noon
  [GATECUT, { eye: [0.35, 1.1, -9.5], look: [0.0, 0.95, -8.0], fov: 36, ap: 1.5 }, { eye: [0.28, 1.06, -9.2], look: [0.0, 0.92, -8.0], fov: 34, ap: 1.5 }],
  // Holmes arrived at half past three
  [ARRIVE, { eye: [LIB[0] - 0.2, 1.55, -0.7], look: [LIB[0] - 2.4, 1.35, 1.5], fov: 50, ap: 0 }, { eye: [LIB[0] - 0.45, 1.55, -0.45], look: [LIB[0] - 2.2, 1.4, 1.4], fov: 46, ap: 0 }],
  // by the third answer, he knew. Will you?
  [KNEW, { eye: [LIB[0] - 1.1, 1.7, -0.15], look: [H_LIB[0], 1.62, H_LIB[1]], fov: 36, ap: 2 }, { eye: [LIB[0] - 1.22, 1.72, 0.05], look: [H_LIB[0], 1.66, H_LIB[1]], fov: 33, ap: 2 }],
  // suspect 1: the pool (wide, then Oliver and the glass)
  [S1, { eye: [-4.95, 1.7, -3.1], look: [-7.6, 0.75, 1.3], fov: 48, ap: 0 }, { eye: [-5.15, 1.62, -2.75], look: [-7.5, 0.75, 1.2], fov: 46, ap: 0 }],
  [S1T, { eye: [-7.15, 1.32, -1.95], look: [-7.15, 0.94, 0.8], fov: 38, ap: 1.2 }, { eye: [-7.15, 1.3, -1.65], look: [-7.15, 0.94, 0.8], fov: 36, ap: 1.2 }],
  // suspect 2: the front hedge
  [S2, { eye: [8.7, 1.65, -2.9], look: [6.0, 0.95, 1.6], fov: 48, ap: 0 }, { eye: [8.5, 1.6, -2.6], look: [6.0, 0.95, 1.6], fov: 46, ap: 0 }],
  [S2T, { eye: [6.0, 1.55, -1.25], look: [5.95, 1.42, PK[1]], fov: 42, ap: 1.2 }, { eye: [6.0, 1.55, -1.0], look: [5.95, 1.42, PK[1]], fov: 40, ap: 1.2 }],
  // suspect 3: the kitchen
  [S3, { eye: [KIT[0] - 1.2, 1.75, -1.15], look: [KIT[0] + 1.1, 1.05, 2.4], fov: 52, ap: 0 }, { eye: [KIT[0] - 1.0, 1.7, -0.9], look: [KIT[0] + 1.1, 1.05, 2.4], fov: 50, ap: 0 }],
  [S3T, { eye: [MC[0] - 0.15, 1.5, -0.35], look: [MC[0] - 0.1, 1.32, MC[1]], fov: 42, ap: 1.2 }, { eye: [MC[0] - 0.15, 1.5, -0.1], look: [MC[0] - 0.1, 1.34, MC[1]], fov: 40, ap: 1.2 }],
  // the grid (the main camera rests; the panels have their own)
  [GRID, { eye: [0, 1.6, -12], look: [0, 1.6, 0], fov: 40 }, { eye: [0, 1.6, -12], look: [0, 1.6, 0], fov: 40 }],
  // follow, and keep score: Holmes walks down the drive to the lens
  [END, { eye: [0.55, 1.5, -6.9], look: [0.2, 1.55, 0.5], fov: 40, ap: 0 }, { eye: [0.5, 1.6, -6.6], look: [0.25, 1.62, -4.1], fov: 36, ap: 1.5 }],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A, B], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B, ease: S_ });
});
const rig = new Rig(camKeys, { hand: [[-3, 0.0012], [DUR + 3, 0.0012]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 600);
const inGrid = (t) => t >= GRID && t < END;
const EXTERIOR = (t) => t < THERMO0 || (t >= GATECUT && t < ARRIVE) || (t >= S1 && t < S3) || t >= END;

// the three panels: each its own camera, a slow drift
const PANEL_FOV = 23;
const PANELS = [
  { name: 'OLIVER', a: { eye: [-7.15, 1.08, -1.35], look: [-7.15, 0.98, 0.9] }, b: { eye: [-7.15, 1.08, -1.2], look: [-7.15, 0.98, 0.9] }, focus: [-7.3, 0.95, 0.95] },
  { name: 'MRS. PIKE', a: { eye: [6.0, 1.4, -1.0], look: [6.0, 1.3, PK[1]] }, b: { eye: [6.0, 1.4, -0.86], look: [6.0, 1.3, PK[1]] }, focus: [6.0, 1.3, PK[1]] },
  { name: 'CHEF MARCO', a: { eye: [MC[0] - 0.12, 1.42, -0.95], look: [MC[0] - 0.12, 1.32, MC[1]] }, b: { eye: [MC[0] - 0.12, 1.42, -0.8], look: [MC[0] - 0.12, 1.32, MC[1]] }, focus: [MC[0], 1.3, MC[1]] },
];

// ------------------------------------------------------------------ light & grade
const ENV_KEYS = [[-5, 'day'], [DUR + 5, 'day']];
const SUN = [0.42, 0.78, -0.47];
const G = {
  hot: { bloom: 0.28, thr: 1.2, expo: 0.97, sat: 1.12, con: 1.08, vig: 0.24, lift: [0.012, 0.006, 0.0], gain: [1.05, 1.0, 0.9], fade: 0, fadeCol: [0, 0, 0] },
};
const GRADE_KEYS = [[-9, 'hot'], [DUR + 9, 'hot']];

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t, panel = -1) {
  // ---- characters
  poseSeq(holmes, t, holmesSegs);
  poseSeq(ashby, t, ashbySegs); poseSeq(oliver, t, oliverSegs); poseSeq(pike, t, pikeSegs); poseSeq(marco, t, marcoSegs);
  note.g.visible = t > NOTE_UP || (t >= S1 && t < GRID) || t >= END;
  if (note.g.visible) attach(note.g, holmes.parts.armL.hand, [0.0, -0.06, 0.05], [deg(-70), 0, deg(-10)], 1.25);
  attach(shears.g, pike.parts.armL.hand, [0, -0.07, 0.03], [deg(-80), 0, deg(-30)]);
  shears.set(0.25 + 0.25 * Math.max(0, Math.sin(t * 7)) * (t < S2T ? 1 : 0.3));
  cloth.visible = true;
  // ---- the world
  const th = t < THERMO0 + 0.2 ? 36 : 36 + 5 * clamp(spring(t, THERMO0 + 0.2, { freq: 1.6, damp: 0.55 }), 0, 1.06);
  thermo.set(Math.min(th, 41.3));
  sunflower.set(lerp(0.55, 1.0, ez(t, DOGSHOT, DOGSHOT + 1.0, ease.cubicInOut)));
  dog.g.position.set(DOG[0], 0, DOG[1]); dog.g.rotation.set(0, deg(160), 0);
  dog.set(t, { lie: 1, pant: 1, wag: 0.08, tilt: 8, look: 10, pitch: 10 });
  gate.chain.rotation.z = 0.04 * Math.sin(t * 1.7);
  pool.waterT.offset.set(t * 0.02, Math.sin(t * 0.6) * 0.01);
  lemon.cubes.forEach((c, i) => { c.position.y += 0; c.rotation.y = 0.3 * i + 0.05 * Math.sin(t * 0.8 + i); });

  // ---- camera
  let cs;
  if (panel >= 0) {
    const P = PANELS[panel], u = ramp(t, GRID, END);
    const eye = P.a.eye.map((x, i) => lerp(x, P.b.eye[i], u)), look = P.a.look.map((x, i) => lerp(x, P.b.look[i], u));
    const full = 2 * Math.atan(Math.tan(deg(PANEL_FOV) / 2) * (H / BAND_H)) * 180 / Math.PI;
    setCam(eye, look, full);
    cs = { eye, look, fov: full, dist: Math.hypot(...sub3(look, eye)), focus: Math.hypot(...sub3(P.focus, eye)), ap: 1.2 };
  } else {
    cs = rig.at(t);
    setCam(cs.eye, cs.look, cs.fov);
  }
  // ---- light
  env.update(t, ENV_KEYS, { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.5, 18), sunDir: SUN });
  setRim(camera, [0.3, 0.6, 0.75], '#fff1d0', 0.8);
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

// ---- the grid geometry (canvas px)
const PX = Math.round(W * 0.06), PW = W - 2 * PX, PGAP = Math.round(26 * SCALE);
const PY0 = Math.round(H * 0.205), PH = Math.round((H * 0.735 - PY0 - 2 * PGAP) / 3);
const BAND_H = Math.round(W * PH / PW);                      // the slice of a full render a panel shows
const panelY = (i) => PY0 + i * (PH + PGAP);

// ---- type
const Y = '#ffd23f', NAVY = '#121a2e';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const BEATS = [
  [-9, 'THE MELTING ALIBI', 'smarter than holmes?', 'holmes?'],
  [T('look') - 0.15, 'THE MELTING ALIBI', 'he needed one look', 'one'],
  [THERMO0, 'ASHBY HOUSE · 3:00 PM', 'the hottest day', 'hottest'],
  [CASECUT, 'THE LIBRARY · 3:00 PM', 'the watch is gone', 'gone'],
  [GATECUT, 'THE GATES · LOCKED AT NOON', 'nobody left', 'nobody'],
  [ARRIVE, 'THE LIBRARY · 3:30 PM', 'holmes arrives', 'arrives'],
  [KNEW, 'THE LIBRARY · 3:30 PM', 'he knew. will you?', 'you?'],
  [S1, 'SUSPECT 1 · THE POOL', "i haven't moved", "haven't"],
  [S2, 'SUSPECT 2 · THE FRONT HEDGE', 'clipping all afternoon', 'afternoon'],
  [S3, 'SUSPECT 3 · THE KITCHEN', 'the ovens were on', 'on'],
  [GRID, 'LOOK CLOSELY', 'who took it?', 'took'],
  [CD0, 'OLIVER, MRS. PIKE OR MARCO?', null, null],
  [CD1, 'OLIVER, MRS. PIKE OR MARCO?', 'drop a name', 'name'],
  [END, 'A NEW CASE EVERY DAY', 'keep score', 'score'],
];
function drawTop(t) {
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [t0, sub, head, hot] = BEATS[i];
  if (!inGrid(t)) {
    const gr = g.createLinearGradient(0, 0, 0, H * 0.24);
    gr.addColorStop(0, 'rgba(10,14,28,0.78)'); gr.addColorStop(0.6, 'rgba(10,14,28,0.4)'); gr.addColorStop(1, 'rgba(10,14,28,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.24);
  }
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = Y; g.font = font(700, 30); spaced('BEAT HOLMES  ·  CASE 01', W / 2, H * 0.04, 5);
  g.fillStyle = 'rgba(255,255,255,0.86)'; g.font = font(600, 25); spaced(sub, W / 2, H * 0.064, 4);
  if (head) {
    const pop = Math.min(spring(t, t0, { freq: 3.2, damp: 0.55 }), 1.08);
    g.translate(W / 2, H * 0.112); g.scale(pop, pop);
    g.font = font(800, 84);
    const words = head.split(' ');
    const widths = words.map((w) => g.measureText(w + ' ').width);
    const tw = widths.reduce((a, b) => a + b, 0) - g.measureText(' ').width;
    let x = -tw / 2;
    g.textAlign = 'left'; g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
    words.forEach((w, k) => { g.fillStyle = w === hot ? Y : '#ffffff'; g.fillText(w, x, 0); x += widths[k]; });
  }
  g.restore();
}

// captions: a line of up to four words, the spoken ones bright, the next ones dim, the key word boxed in yellow
const HOT = /^(smarter|holmes|one|look|screen|hottest|glass|case|watch|gold|locked|nobody|three|third|knew|oliver|pool|lemonade|moved|pike|hedge|afternoon|marco|baking|ovens|heat|thief|turn|took|name|right|wrong|everyone|pinned|peeking|score|easy)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', "holmes's": "Holmes's", oliver: 'Oliver', pike: 'Pike', marco: 'Marco', ashby: 'Ashby', mrs: 'Mrs.', chef: 'Chef', i: 'I', "i've": "I've", "i'm": "I'm", "couldn't": "couldn't" };
const lines = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ t: w.t, raw: w.w.replace(/["“”]/g, '') }));
  let cur = [];
  const flush = () => { if (cur.length) lines.push({ words: cur, chunkEnd: c.end }); cur = []; };
  ws.forEach((w, i) => {
    cur.push(w);
    const len = cur.map((x) => x.raw).join(' ').length;
    if (/[.,:?!]$/.test(w.raw) || cur.length >= 4 || len > 17) flush();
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

// name tags over the suspects' heads, in their own shots
const TAGS = [
  { c: ashby, name: 'LADY ASHBY', t0: LADYCUT + 0.15, t1: GATECUT },
  { c: oliver, name: 'OLIVER', t0: S1 + 0.25, t1: S2 },
  { c: pike, name: 'MRS. PIKE', t0: S2 + 0.25, t1: S3 },
  { c: marco, name: 'CHEF MARCO', t0: S3 + 0.25, t1: GRID },
];
const _p = new THREE.Vector3();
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
  for (const T_ of TAGS) {
    if (t < T_.t0 || t >= T_.t1) continue;
    _p.set(...headOf(T_.c, 0.42)).project(camera);
    if (_p.z > 1) continue;
    const x = clamp((_p.x + 1) * W / 2, W * 0.2, W * 0.8), y = clamp((1 - _p.y) * H / 2, H * 0.2, H * 0.7);
    tagBox(T_.name, x, y, Math.min(spring(t, T_.t0, { freq: 3, damp: 0.5 }), 1.1));
  }
}

// heat haze: the lower-middle of an exterior frame wobbles, a few pixels at most
function haze(t) {
  const y0 = Math.round(H * 0.28), y1 = Math.round(H * 0.62), step = Math.max(2, Math.round(5 * SCALE));
  for (let y = y0; y < y1; y += step) {
    const k = Math.sin(Math.PI * (y - y0) / (y1 - y0));
    const dx = 1.6 * SCALE * k * Math.sin(y * 0.045 / SCALE + t * 7.0) * Math.sin(y * 0.011 / SCALE - t * 2.3);
    g.drawImage(renderer.domElement, 0, y, W, step, dx, y, W, step);
  }
}

// the grid: background, three panels sliding in, labels, the countdown ring, the pinned banner
function gridBg(t) {
  g.fillStyle = NAVY; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.06; g.strokeStyle = '#ffffff'; g.lineWidth = 2 * SCALE;
  for (let k = -H; k < W + H; k += 60 * SCALE) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k - H * 0.6, H); g.stroke(); }
  g.restore();
}
function drawPanel(i, t) {
  const slide = ease.cubicOut(ramp(t, GRID + i * 0.12, GRID + i * 0.12 + 0.45));
  const x = PX + (1 - slide) * W, y = panelY(i);
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 24 * SCALE; g.shadowOffsetY = 8 * SCALE;
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - 6 * SCALE, y - 6 * SCALE, PW + 12 * SCALE, PH + 12 * SCALE, 26 * SCALE); g.fill();
  g.shadowColor = 'transparent';
  g.beginPath(); g.roundRect(x, y, PW, PH, 20 * SCALE); g.clip();
  g.drawImage(renderer.domElement, 0, (H - BAND_H) / 2, W, BAND_H, x, y, PW, PH);
  g.restore();
  // label tab
  g.save(); g.font = font(800, 30); g.textBaseline = 'middle';
  const lw = g.measureText(PANELS[i].name).width + 34 * SCALE;
  g.fillStyle = '#1a1410'; g.beginPath(); g.roundRect(x + 18 * SCALE, y + 16 * SCALE, lw, 48 * SCALE, 12 * SCALE); g.fill();
  g.fillStyle = '#ffffff'; spaced(PANELS[i].name, x + 35 * SCALE, y + 42 * SCALE, 2);
  g.restore();
}
function drawRing(t) {
  if (t < CD0 - 0.2 || t >= CD1 + 0.2) return;
  const rem = clamp(CD1 - t, 0, 8), n = Math.max(1, Math.ceil(rem - 1e-6));
  const cx = W / 2, cy = H * 0.118, R = 60 * SCALE;
  const k = Math.min(spring(t, CD0 - 0.2, { freq: 3, damp: 0.5 }), 1.1) * (1 - ez(t, CD1, CD1 + 0.2));
  const tick = 1 + 0.08 * Math.exp(-((8 - rem) % 1) * 10);
  g.save(); g.translate(cx, cy); g.scale(k * tick, k * tick);
  g.fillStyle = 'rgba(10,14,28,0.9)'; g.beginPath(); g.arc(0, 0, R + 10 * SCALE, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 12 * SCALE; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
  g.strokeStyle = rem < 3 ? '#ff5a4a' : Y; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + (rem / 8) * Math.PI * 2); g.stroke();
  g.fillStyle = '#ffffff'; g.font = font(800, 64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 4 * SCALE);
  g.restore();
  g.save(); g.globalAlpha = clamp(k, 0, 1); g.fillStyle = '#ffffff'; g.font = font(800, 34); g.textAlign = 'center'; g.textBaseline = 'middle';
  spaced('COMMENT YOUR ANSWER', W / 2, H * 0.176, 4); g.restore();
}
function drawPinned(t) {
  if (t < PIN || t >= END) return;
  const k = Math.min(spring(t, PIN, { freq: 3, damp: 0.5 }), 1.1);
  g.save(); g.translate(W / 2, panelY(2) + PH - 10 * SCALE); g.scale(k, k);
  g.font = font(800, 40); g.textAlign = 'center'; g.textBaseline = 'middle';
  const txt = 'ANSWER IN THE PINNED COMMENT', w = g.measureText(txt).width + 110 * SCALE;
  g.fillStyle = Y; g.beginPath(); g.roundRect(-w / 2, -40 * SCALE, w, 80 * SCALE, 40 * SCALE); g.fill();
  // a pin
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
    const ps = [cs.look];
    for (const c of [holmes, oliver, pike, marco, ashby]) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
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
  post.finish(gradeAt(t, GRADE_KEYS, G));
}
function renderAt(t, n) {
  if (inGrid(t)) {
    gridBg(t);
    for (let i = 0; i < 3; i++) { renderView(t, 1, i); drawPanel(i, t); }
    seek(t);
    drawTop(t); drawRing(t); drawPinned(t); drawCaption(t);
    return;
  }
  renderView(t, n);
  g.drawImage(renderer.domElement, 0, 0, W, H);
  if (EXTERIOR(t)) haze(t);
  drawTags(t); drawTop(t); drawCaption(t);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 8); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { holmes: r(wpos(holmes.root)), eye: r(camera.position.toArray()) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
  cues: { TURN_H, THERMO0, DOGSHOT, CASECUT, LADYCUT, GATECUT, ARRIVE, IN0, IN1, KNEW, TAP0, LENS, S1, S1T, S2, S2T, S3, S3T, WIPE0, ASKY, LEMW, MOVED, GRID, CD0, CD1, PIN, END, HW0, HW1, TIP0, DUR, CUTS },
};
window.__dbg = { lines, seek, holmes, oliver, pike, marco, ashby, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
