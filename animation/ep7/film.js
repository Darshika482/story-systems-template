// DON'T TOUCH THE DOMINO — episode 7, one take.
// Every frame is seek(t), a pure function of time. Holmes has built a chain reaction across the yard and told you
// not to touch the first domino. You do. Every move you make to stop it is the next link. His envelope already
// says so. The last line, "so tomorrow he'll say the same thing", cuts to the next morning, which is frame one:
// from TM on, every value is taken at t - DUR.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, pulse, ease, spring, keyed, hash, makeTimeline } from '../film/lib/time.js';
import { buildEnv } from '../film/lib/env.js';
import { PuffPool, emit, splash } from '../film/lib/fx.js';
import { buildHolmesCast, buildYouCast, applyPose, poseBlend, walkParts, along, pathLen } from '../film/lib/cast.js';
import { buildNeighborhood } from '../film/lib/sets.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post, gradeAt } from '../ep2/lib/look.js';
import { buildHome, makeIcon2 } from '../ep2/lib/home.js';
import { buildDog, makeIcon3 } from '../ep3/lib/props3.js';
import { buildCup } from '../ep4/lib/props4.js';
import { buildShadows } from '../ep6/lib/props6.js';
import { DOM, buildDominoes, buildMarble, buildSkateboard, buildRake, buildTap, buildHose, buildSprinkler, buildLadder, buildSeesaw, buildBowlingBall, buildPool, buildDeckchair, buildCard, buildEnvelope } from './lib/props7.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const yawTo = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const WT = (k, word, n = 0) => { const c = tl.chunks.find((x) => x.key === k); const ws = c.words.filter((x) => x.w.toLowerCase().replace(/[^a-z']/g, '') === word); if (!ws[n]) throw new Error('no word ' + word + ' in ' + k); return ws[n].t; };
const DUR = Math.round(tl.duration * 30) / 30;
const TM = WT('again', "he'll") - 0.03;              // the cut to the next morning: from here the film is its own opening
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const nb = buildNeighborhood(scene);
nb.house.visible = false;
for (const o of nb.W.children) if (Math.abs(o.position.z - 7.9) < 1e-3 && Math.abs(o.position.x) < 1e-3) o.visible = false;
nb.duct.visible = false; nb.mud.visible = false; nb.grill.g.visible = false;
const home = buildHome(nb.W);
nb.gnome.position.set(-3.9, 0, 6.9); nb.gnome.rotation.y = Math.PI * 0.85;

// places (the camera mostly looks at the house, +z; screen-left is +x)
const Y0 = [0.0, 0.47];                         // you, kneeling at the first domino
const H0 = [-0.58, 0.88];                         // Holmes, over you
const HC = [-1.35, 1.55], HC_YAW = 30;           // his deckchair, turned to the yard
const FWD = [Math.sin(deg(HC_YAW)), Math.cos(deg(HC_YAW))];
const HCs = [HC[0] + FWD[0] * 0.34, HC[1] + FWD[1] * 0.34];      // standing in front of it
const H_SIT = [HC[0] - FWD[0] * 0.14, HC[1] - FWD[1] * 0.14];
const CHAIN_PTS = [[0, 0.7], [0.4, 1.3], [0.15, 2.0], [-0.45, 2.4], [-0.5, 3.05], [0.05, 3.45], [0.6, 3.1], [1.05, 3.3], [1.45, 3.4]];
const CATCHP = [2.12, 3.52];
const D_START = [1.84, 1.52];                    // where your dive leaves the ground
const Y_UP = [2.12, 3.18];
const SK0 = [2.12, 3.75], SK1 = 4.5;             // the skateboard, and how far it rolls
const RK = [2.12, 4.95];                         // the rake's head; the handle points at you (-z)
const TAP = [3.3, 0.45, 8.02], Y_TAP = [3.55, 7.62], Y_TAP2 = [3.5, 7.4];
const SP = [0.72, 5.0];                          // sprinkler
const LA = [-0.28, 5.0];                         // ladder (its -x feet)
const SS = [-2.9, 5.0];                          // seesaw
const TT = [6.0, 4.4], TENT_S = 0.75;            // the tent
const PO = [5.35, 5.75];                         // the paddling pool
const YW = [4.4, 6.55];                          // where you run to
const Y_ASK = [HC[0] + FWD[0] * 0.85 - FWD[1] * 0.45, HC[1] + FWD[1] * 0.85 + FWD[0] * 0.45];   // in front of him, on his right
const DG = [-1.1, 7.15];                         // the dog, by the back door

nb.tent.g.position.set(TT[0], 0, TT[1]); nb.tent.g.rotation.y = -Math.PI * 0.6; nb.tent.g.scale.setScalar(TENT_S);

// fx
const fxRoot = new THREE.Group(); scene.add(fxRoot);
const dustFx = new PuffPool(fxRoot, 40, '#cdbf9f', { outlineScale: 0.35 });
const water = new PuffPool(fxRoot, 150, '#bfe6ff', { outlineScale: 0.35 });
const drips = new PuffPool(fxRoot, 30, '#9fd6f7', { outlineScale: 0.3 });
const steam = new PuffPool(fxRoot, 10, '#ffffff', { outlineScale: 0.3 });

// cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
const you = buildYouCast(); scene.add(you.root);
const dog = buildDog(scene);
if (you.parts.phone) you.parts.phone.visible = false;
Object.assign(you.exprs, {
  flat: { eye: [4.2, 5.6], lid: 0.35, brow: [15, -2, 15, -2], mouth: 'flat' },
  wide: { eye: [5.2, 7.0], sclera: true, brow: [22, -2, 22, -2], mouth: 'pout' },
  proud: { happyEyes: true, brow: [21, 3, 21, 3], mouth: 'cat', blush: 0.5 },
  grit: { eye: [4.2, 4.4], brow: [13, 9, 13, 9], mouth: 'grin' },
  sly: { eye: [4.2, 4.0], brow: [15, 6, 20, -2], mouth: 'cat' },
  dizzy: { closed: true, brow: [18, -8, 18, -8], mouth: 'squiggle' },
  soaked: { eye: [4.2, 5.6], lid: 0.45, brow: [14, -6, 14, -6], mouth: 'flat', messy: true },
  soakedQ: { eye: [4.6, 6.0], brow: [20, -6, 14, 4], mouth: 'squiggle', messy: true, tilt: 8 },
  soakedW: { eye: [5.2, 7.0], sclera: true, brow: [22, -2, 22, -2], mouth: 'pout', messy: true },
  soakedG: { eye: [4.2, 4.4], brow: [13, 9, 13, 9], mouth: 'grin', messy: true },
});
const glass = holmes.parts.magnifier, pipe = holmes.parts.pipe;
glass.visible = false; pipe.visible = false;

// props
const doms = buildDominoes(scene, 64);
const marble = buildMarble(scene);
const board = buildSkateboard(scene);
const rake = buildRake(scene);
const tap = buildTap(scene);
const HOSE_PTS = [[3.3, 0.36, 7.95], [3.3, 0.1, 7.86], [3.2, 0.025, 7.5], [2.9, 0.025, 6.5], [2.12, 0.025, 5.45], [1.4, 0.025, 5.1], [0.86, 0.025, 5.0]];
const hose = buildHose(scene, HOSE_PTS);
const spr = buildSprinkler(scene);
const ladder = buildLadder(scene);
const saw = buildSeesaw(scene);
const ball = buildBowlingBall(scene);
const pool = buildPool(scene);
const chair = buildDeckchair(scene);
const card = buildCard(scene);
const envl = buildEnvelope(scene);
const cup = buildCup(scene);
const shadows = buildShadows(scene, 3);
for (const o of [marble, board, rake, spr.g, ladder.g, ball.g, card.g, envl.g, cup]) o.matrixAutoUpdate = false;
tap.g.position.set(...TAP);
saw.g.position.set(SS[0], 0, SS[1]);
pool.g.position.set(PO[0], 0, PO[1]);
chair.g.position.set(HC[0], 0, HC[1]); chair.g.rotation.y = deg(HC_YAW);
const duck = pool.duck; pool.g.remove(duck); scene.add(duck); duck.matrixAutoUpdate = false;
// icons
const icon = {};
for (const k of ['q', 'q2', 'bang', 'bang2', 'heart']) icon[k] = makeIcon2(fxRoot, k.replace(/\d$/, ''), 0.3);
for (const k of ['sparkle', 'star0', 'star1', 'star2']) icon[k] = makeIcon3(fxRoot, 'sparkle', 0.3);
const prac = new Practicals(scene, 6);
patchRim(scene);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const mix2 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const toLocal = (pos, yaw, w) => { const a = -deg(yaw), dx = w[0] - pos[0], dz = w[2] - pos[2]; return [dx * Math.cos(a) + dz * Math.sin(a), w[1] - pos[1], -dx * Math.sin(a) + dz * Math.cos(a)]; };
function attach(obj, j, off = [0, 0, 0], rot = [0, 0, 0], s = 1) {
  j.updateMatrixWorld(true);
  _e.set(...rot); _q.setFromEuler(_e);
  obj.matrix.compose(_v.set(...off), _q, _s.set(s, s, s)).premultiply(j.matrixWorld);
  obj.matrixWorldNeedsUpdate = true; obj.visible = true;
}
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
function mover(path, t0, t1, accel = 0.2) {
  const L = pathLen(path);
  return (t) => { const u = ramp(t, t0, t1), [x, z, yd] = along(path, trap(u, accel) * L); return { x, z, yaw: yd, u, moving: t > t0 && t < t1 }; };
}
// head angles [pitch, yaw] (deg) to look from a head at a world point, for a body at yaw
function lookAngles(head, yaw, target, maxYaw = 75) {
  const dx = target[0] - head[0], dy = target[1] - head[1], dz = target[2] - head[2];
  let a = (Math.atan2(dx, dz) * 180) / Math.PI - yaw;
  a = ((a + 540) % 360) - 180;
  return [clamp((-Math.atan2(dy, Math.hypot(dx, dz)) * 180) / Math.PI, -50, 40), clamp(a, -maxYaw, maxYaw)];
}
const hold = (c, s, off = [0, -0.075, 0.03]) => wpos(c.parts['arm' + s].hand, off);
const fallY = (w, tl_, v = 9, g = 16) => { const d = tl_ - w; return d <= 0 ? 0 : v * d + 0.5 * g * d * d; };
const squash = (w, tl_, amt = 0.25, f = 26, k = 9) => (w < tl_ ? 0 : amt * Math.exp(-(w - tl_) * k) * Math.cos((w - tl_) * f));
const hop = (w, tl_, h = 0.12, dur = 0.3) => { const u = (w - tl_) / dur; return u <= 0 || u >= 1 ? 0 : h * 4 * u * (1 - u); };

// ------------------------------------------------------------------ beat times
const TOUCH = WT('touch', 'touched') + 0.04;               // your finger, on the domino
const TIP0 = TOUCH + 0.1;
const MARB = WT('marble', 'hit') + 0.06;                   // the last domino hits the marble
const CATCH_T = WT('marble', 'caught') + 0.02;
const RUN0 = T('marble') - 0.4, DIVE0 = MARB + 0.1;
const GETUP0 = TE('marble') + 0.08, GETUP1 = GETUP0 + 0.45;
const STEP0 = WT('skate', 'stepped'), ROLL0 = WT('skate', 'back') + 0.1;
const RHIT = WT('rake', 'hit', 0) + 0.03;                  // the board hits the rake
const FLIP0 = WT('rake', 'you') - 0.24, FACE_T = WT('rake', 'you') + 0.02;
const FALL0 = WT('hose', 'fell') - 0.28, FALL1 = WT('hose', 'on') + 0.08;
const BULGE0 = WT('hose', 'hose', 1) - 0.12, BULGE1 = WT('hose', 'woke') + 0.32;
const SPR_ON = BULGE1;
const UP0 = TE('hose') - 0.12, UP1 = UP0 + 0.35;
const TRUN0 = WT('tap', 'dived') - 0.12, TRUN1 = WT('tap', 'for') + 0.18, TAP_AT = WT('tap', 'tap') + 0.04;
const TURN0 = WT('tap', 'turned'), TURN1 = WT('tap', 'wrong') + 0.04, BLAST = WT('tap', 'way');
const STAND2 = BLAST + 0.45;
const KNOCK = WT('ladder', 'knocked') + 0.05;
const LADHIT = WT('ball', 'seesaw', 0) + 0.12, LAUNCH = LADHIT + 0.06;
const TA = WT('higher', 'higher') + 0.5;                   // the ball's apex
const DOGUP = WT('dog', 'saw') - 0.05, DOGGO = WT('dog', 'went') - 0.3, DOGIN = WT('dog', 'inside') + 0.25;
const MATHS = WT('left', 'did'), RUNL0 = WT('left', 'ran') - 0.06, RUNL1 = RUNL0 + 0.62;
const T_OVER = MATHS + 0.2;
const TENT_T = TE('also') + 0.06, SPLASH = TENT_T + 0.58, DUCK_T = SPLASH + 0.55;
const ASK_CUT = WT('asked', 'you') - 0.05;
const CUPDOWN = WT('open', 'he') - 0.55;
const OPEN0 = WT('open', 'opened') - 0.05, OPEN1 = OPEN0 + 0.3, PULL1 = WT('card', 'touches') - 0.12;
const TICKS = [WT('card', 'touches'), WT('card', 'catches'), WT('card', 'turns'), WT('card', 'runs'), WT('card', 'gets')].map((x) => x + 0.12);
const LOOKD = WT('look', 'looked'), SHOWM = WT('look', 'still') - 0.1;
const FOLD0 = WT('rematch', 'asks') - 0.05, FOLD1 = FOLD0 + 0.38, FOLD_TICK = WT('asked2', 'asked') + 0.12;
const POINT0 = WT('asked2', 'you') - 0.1;
const REDO0 = WT('again', 'so') + 0.05, REDO1 = TM - 0.08;  // Holmes stands the first domino back up

// ------------------------------------------------------------------ the dominoes
const chainCurve = new THREE.CatmullRomCurve3(CHAIN_PTS.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
const CHAIN_L = chainCurve.getLength();
const SPACING = 0.12;
const N_DOM = Math.min(doms.length, Math.floor(CHAIN_L / SPACING) + 1);
const DOMS = [];
for (let i = 0; i < N_DOM; i++) {
  const u = Math.min((i * SPACING) / CHAIN_L, 1), p = chainCurve.getPointAt(u), tg = chainCurve.getTangentAt(u);
  DOMS.push({ x: p.x, z: p.z, yaw: Math.atan2(tg.x, tg.z), s: i * SPACING });
}
for (let i = N_DOM; i < doms.length; i++) doms[i].visible = false;
const TIP_DUR = 0.26, TIP_MAX = deg(64), TIP_LAST = deg(84);
const V_WAVE = DOMS[N_DOM - 1].s / (MARB - TIP_DUR * 0.7 - TIP0);
const tipT = (i) => TIP0 + DOMS[i].s / V_WAVE;
function domAngle(i, w) {
  const t0 = tipT(i), u = ramp(w, t0, t0 + TIP_DUR);
  let a = (i === N_DOM - 1 ? TIP_LAST : TIP_MAX) * u * u;
  if (i === 0 && w < t0) a = deg(3) * ez(w, TOUCH - 0.08, TOUCH);
  if (i === 0 && w > REDO0) a *= 1 - ez(w, REDO0 + 0.12, REDO1, ease.cubicInOut);
  return a;
}
const lastD = DOMS[N_DOM - 1];
const MARB0 = [lastD.x + Math.sin(lastD.yaw) * 0.22, lastD.z + Math.cos(lastD.yaw) * 0.22];
const D0_TOP = (w) => { const d = DOMS[0], a = domAngle(0, w); return [d.x + Math.sin(d.yaw) * Math.sin(a) * DOM.h, Math.cos(a) * DOM.h, d.z + Math.cos(d.yaw) * Math.sin(a) * DOM.h]; };

// ------------------------------------------------------------------ the contraption
const boardZ = (w) => { const u = ramp(w, ROLL0, RHIT); return SK0[1] + (SK1 - SK0[1]) * (u * u * (3 - 2 * u) * 0.35 + u * 0.65); };
let PHI_HIT = deg(70);
const rakePhi = (w) => {
  if (w < RHIT) return 0;
  if (w < FLIP0) return deg(6) * Math.exp(-(w - RHIT) * 6) * Math.abs(Math.sin((w - RHIT) * 22));
  if (w < FACE_T) return PHI_HIT * ease.quadIn(ramp(w, FLIP0, FACE_T));
  const k = ramp(w, FACE_T, FACE_T + 0.6);
  return PHI_HIT * (1 - ease.quadIn(k)) - deg(10) * Math.exp(-(w - FACE_T) * 4) * Math.abs(Math.sin((w - FACE_T) * 14)) * (k < 1 ? 1 : 0);
};
// the sprinkler: off, ticking, then full blast, hopping toward the ladder
const sprAngle = (w) => {
  if (w < SPR_ON) return 0;
  const tick = (w - SPR_ON) * 2.2, slow = Math.floor(tick) * 0.35 + 0.35 * ease.cubicOut(tick - Math.floor(tick));
  if (w < BLAST) return slow;
  const d = w - BLAST, r = 26;
  return Math.floor((BLAST - SPR_ON) * 2.2) * 0.35 + 0.35 + r * (d - (1 - Math.exp(-d * 2.5)) / 2.5);
};
const sprRate = (w) => (w < SPR_ON ? 0 : w < BLAST ? 0.25 : clamp((w - BLAST) * 2.5, 0.25, 1));
const sprPos = (w) => { const k = ez(w, BLAST + 0.4, KNOCK - 0.05); const j = w > BLAST ? Math.abs(Math.sin(w * 31)) * 0.012 : 0; return [SP[0] - 0.08 * k, j, SP[1] + 0.03 * Math.sin(w * 7) * k]; };
// the ladder: a kick, a slow topple, the seesaw
const TH_HIT = deg(76), TH_END = deg(87);
const ladderTh = (w) => {
  if (w < KNOCK) return 0;
  if (w < LADHIT) { const u = ramp(w, KNOCK, LADHIT); return deg(3) * Math.sin(Math.min(u * 8, Math.PI)) * (u < 0.12 ? 1 : 0) + TH_HIT * Math.pow(u, 2.4); }
  return TH_HIT + (TH_END - TH_HIT) * ease.cubicOut(ramp(w, LADHIT, LADHIT + 0.12)) + deg(1.5) * Math.exp(-(w - LADHIT) * 6) * Math.sin((w - LADHIT) * 30);
};
const SAW_UP = deg(19);
const sawTilt = (w) => (w < LADHIT ? SAW_UP : -SAW_UP + (w < LADHIT + 0.08 ? 2 * SAW_UP * (1 - ease.quadIn(ramp(w, LADHIT, LADHIT + 0.08))) : deg(3) * Math.exp(-(w - LADHIT - 0.08) * 7) * Math.sin((w - LADHIT - 0.08) * 26)));
saw.plank.rotation.z = SAW_UP; saw.g.updateMatrixWorld(true);
const BALL0 = new THREE.Vector3(-0.88, 0.055 + ball.r, 0).applyMatrix4(saw.plank.matrixWorld).toArray();
// the bowling ball: up past the roof, a long hang, down on the tent, into the pool
const TOP_Y = 16;
const TENT_TOP = 1.3 * TENT_S + ball.r - 0.02;
const BALL_XZ = [[LAUNCH, [BALL0[0], BALL0[2]]], [TA, [0.2, 7.3]], [T_OVER, [3.4, 7.3]], [TENT_T, [TT[0], TT[1]]]];
function crXZ(w) {
  const K = BALL_XZ;
  let i = 0; while (i < K.length - 2 && w > K[i + 1][0]) i++;
  const [t0, p0] = K[i], [t1, p1] = K[i + 1], u = ramp(w, t0, t1), dt = t1 - t0;
  const tan = (k) => { if (k === 0 || k === K.length - 1) return [(K[Math.min(k + 1, K.length - 1)][1][0] - K[Math.max(k - 1, 0)][1][0]) / (K[Math.min(k + 1, K.length - 1)][0] - K[Math.max(k - 1, 0)][0]), (K[Math.min(k + 1, K.length - 1)][1][1] - K[Math.max(k - 1, 0)][1][1]) / (K[Math.min(k + 1, K.length - 1)][0] - K[Math.max(k - 1, 0)][0])]; return [(K[k + 1][1][0] - K[k - 1][1][0]) / (K[k + 1][0] - K[k - 1][0]), (K[k + 1][1][1] - K[k - 1][1][1]) / (K[k + 1][0] - K[k - 1][0])]; };
  const m0 = tan(i), m1 = tan(i + 1), u2 = u * u, u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
  return [h00 * p0[0] + h10 * dt * m0[0] + h01 * p1[0] + h11 * dt * m1[0], h00 * p0[1] + h10 * dt * m0[1] + h01 * p1[1] + h11 * dt * m1[1]];
}
const POOL_IN = [PO[0] - 0.12, 0.2, PO[1] + 0.05];
function ballAt(w) {
  if (w < LADHIT) return { pos: BALL0, rot: 0 };
  if (w < LAUNCH) { saw.plank.rotation.z = sawTilt(w); saw.g.updateMatrixWorld(true); return { pos: new THREE.Vector3(-0.88, 0.055 + ball.r, 0).applyMatrix4(saw.plank.matrixWorld).toArray(), rot: 0 }; }
  if (w < TENT_T) {
    const [x, z] = crXZ(w);
    const y = w < TA ? lerp(BALL0[1], TOP_Y, 1 - Math.pow(1 - ramp(w, LAUNCH, TA), 2)) : TOP_Y - (TOP_Y - TENT_TOP) * Math.pow(ramp(w, TA, TENT_T), 2.2);
    return { pos: [x, y, z], rot: (w - LAUNCH) * 5 };
  }
  if (w < SPLASH) { const u = ramp(w, TENT_T, SPLASH); return { pos: [lerp(TT[0], POOL_IN[0], u), lerp(TENT_TOP, POOL_IN[1], u) + 0.9 * 4 * u * (1 - u), lerp(TT[1], POOL_IN[2], u)], rot: (w - LAUNCH) * 5 }; }
  return { pos: [POOL_IN[0], POOL_IN[1] + 0.02 * Math.sin((w - SPLASH) * 5) * Math.exp(-(w - SPLASH) * 1.5), POOL_IN[2]], rot: (SPLASH - LAUNCH) * 5 };
}
const ballP = (w) => ballAt(w).pos;
const bulgeU = (() => { let best = 0, bd = 9; for (let i = 0; i <= 200; i++) { const p = hose.curve.getPointAt(i / 200); const d = Math.hypot(p.x - 2.12, p.z - 5.45); if (d < bd) { bd = d; best = i / 200; } } return best; })();

// ------------------------------------------------------------------ the dog
const DOG_IN = mover([DG, [-1.7, 7.5], [-2.0, 7.95], [-2.0, 8.9]], DOGGO, DOGIN, 0.2);
function dogAt(w) {
  const D = { x: DG[0], z: DG[1], y: 0, yaw: 200, tilt: 0, wag: 0.4, pant: 0.4, look: 0, sleep: 0, bark: 0, lie: 1, pitch: 6, vis: true };
  if (w < DOGGO) {
    const up = ez(w, DOGUP, DOGUP + 0.3);
    // it watches the yard; when the ball goes up, so does its head
    const lookBall = ez(w, LAUNCH + 0.2, LAUNCH + 0.6) * (1 - ez(w, TA + 0.4, TA + 0.8));
    Object.assign(D, { pitch: lerp(6, -34, Math.max(up, lookBall * 0.8)), lie: 1 - up * 0.8, tilt: 14 * up, wag: 0.4 * (1 - up), look: 10 * up });
  } else {
    const r = DOG_IN(w);
    Object.assign(D, { x: r.x, z: r.z, yaw: r.yaw, y: r.moving ? Math.abs(Math.sin(w * 20)) * 0.025 : 0, lie: 0, pitch: -6, wag: 0, pant: 0.2 });
    if (r.u >= 1) D.vis = false;
  }
  return D;
}
const doorAt = (w) => 1.1 * ez(w, DOGGO + 0.15, DOGGO + 0.55) * (1 - ez(w, DOGIN + 0.05, DOGIN + 0.3, ease.cubicIn));

// ------------------------------------------------------------------ poses
const Y_DOWN = { armR: { sh: [4, 0, -9], el: -14 }, armL: { sh: [4, 0, 9], el: -14 } };
const YSTAND = (pos, yaw, x = {}) => ({ pos, yaw, ...Y_DOWN, expr: 'neutral', ...x });
const KNEEL = (pos, yaw, x = {}) => ({ pos, yaw, seat: 0.33, hipL: [-12, 0, 5], hipR: [-12, 0, -5], kneeL: 100, kneeR: 100, ankleL: 45, ankleR: 45, ...x });
const H_REST = { armR: { ik: [-0.09, 1.28, 0.2], pole: [-0.8, 0.9, -0.5] }, wristR: [-10, -20, -10], armL: { ik: [0.12, 1.2, 0.26], pole: [0.8, 0.3, -0.6] }, wristL: [0, -60, 0] };
const DECK = (pos, yaw, x = {}) => ({ pos, yaw, seat: chair.seat + 0.02, hipL: [-62, 0, 8], hipR: [-62, 0, -8], kneeL: 52, kneeR: 52, ankleL: -10, ankleR: -10, chest: [-16, 0, 0], neck: [6, 0, 0], ...x });

// ------------------------------------------------------------------ HOLMES
const H_YAW0 = yawTo(H0, Y0);
const CUP_GROUND = [HC[0] - FWD[1] * 0.45 - FWD[0] * 0.15, 0.0, HC[1] + FWD[0] * 0.45 - FWD[1] * 0.15];
const holmesSegs = [
  // don't touch that domino: the finger, wagging; the envelope at his chest
  [-9, (w) => {
    const wag = 1 - ez(w, TOUCH + 0.05, TOUCH + 0.45), s = Math.sin(w * 10) * wag;
    const lean = 6 * (1 - wag);
    const hd = [0, 1.62, 0], tgt = add3([Y0[0], 0, Y0[1]], [0, 0.6, 0.2]);
    return { pos: [H0[0], 0, H0[1]], yaw: H_YAW0, ...H_REST,
      armR: { ik: mix3([-0.09, 1.28, 0.2], [-0.3 + 0.04 * s, 1.56, 0.34], wag), pole: [-0.9, 0.0, -0.4] },
      aimR: wag > 0.1 ? { finger: [0.35 * s, 1, 0.2], palm: [0, 0, 1] } : undefined,
      chest: [lean, 0, 0], head: [16 + 4 * (1 - wag), -8, 0], expr: w < TOUCH ? 'neutral' : 'smug' };
  }],
  // to his deckchair
  [TOUCH + 1.4, walk([H0, [-0.95, 1.2], HCs], TOUCH + 1.4, TOUCH + 3.3, 'walk', { ...H_REST, expr: 'smug' }, { endYaw: HC_YAW, step: 0.9 }), 0.3],
  // he had already written down how this ends. Sealed it
  [TOUCH + 3.3, (w) => {
    const show = pulse(w, WT('intro', 'written') - 0.3, WT('intro', 'written'), TE('intro') - 0.1, TE('intro') + 0.25);
    const seal = pulse(w, WT('seal', 'sealed') - 0.2, WT('seal', 'sealed') + 0.05, WT('seal', 'envelope') + 0.1, WT('seal', 'and'));
    return { pos: [HCs[0], 0, HCs[1]], yaw: HC_YAW, ...H_REST,
      armL: { ik: mix3([0.12, 1.2, 0.26], [0.06, 1.5, 0.34], show), pole: [0.8, 0.3, -0.6] }, wristL: [0, -60, 0],
      armR: { ik: mix3([-0.09, 1.28, 0.2], [0.07, 1.24, 0.31], seal), pole: [-0.8, 0.3, -0.5] }, wristR: [-10, -20, -10],
      head: [14 * seal + 6 * show, 10 * show, 0], expr: show > 0.5 ? 'deducing' : 'smug' };
  }, 0.2],
  // and sat down to watch
  [WT('seal', 'sat') - 0.05, (w) => {
    const k = ez(w, WT('seal', 'sat') - 0.05, WT('seal', 'watch'), ease.cubicInOut);
    const S = DECK([H_SIT[0], 0, H_SIT[1]], HC_YAW);
    const P = { pos: [lerp(HCs[0], H_SIT[0], k), 0, lerp(HCs[1], H_SIT[1], k)], yaw: HC_YAW, seat: lerp(0.99 - 0.135, S.seat, k),
      hipL: S.hipL.map((x) => x * k), hipR: S.hipR.map((x) => x * k), kneeL: S.kneeL * k, kneeR: S.kneeR * k, ankleL: S.ankleL * k, ankleR: S.ankleR * k,
      chest: [lerp(10 * Math.sin(Math.PI * k), -16, k * k), 0, 0], expr: 'smug',
      armR: { ik: mix3([-0.09, 1.28, 0.2], [-0.2, 0.72, 0.32], k), pole: [-0.8, 0.6, -0.5] }, wristR: [-10, -20, -10], armL: { ik: mix3([0.12, 1.2, 0.26], [0.17, 0.62, 0.36], k), pole: [0.8, 0.3, -0.6] }, wristL: [0, -60, 0] };
    return P;
  }, 0.1],
  // in the chair, tea in one hand, envelope on his knee, watching it all happen
  [WT('seal', 'watch') + 0.05, (w) => {
    const pos = [H_SIT[0], 0, H_SIT[1]];
    const sip = (a) => pulse(w, a, a + 0.3, a + 0.9, a + 1.2);
    const sp = Math.max(sip(T('marble') - 0.6), sip(T('ladder') - 0.4), sip(T('dog') + 0.2), sip(TE('also') + 1.0));
    const cupHold = 1 - ez(w, CUPDOWN, CUPDOWN + 0.4);
    // what he watches
    const tgt = w < T('skate') ? [1.8, 0.4, 2.8] : w < SPR_ON ? [2.1, 1.0, 4.4] : w < KNOCK - 0.6 ? [0.7, 0.4, 5.0] : w < LAUNCH ? [-1.0, 0.8, 5.0] : w < TA + 0.8 ? ballP(Math.min(w, TA)) : w < T('dog') + 1.0 ? [-1.5, 0.5, 7.3] : w < T('also') ? [3.6, 1.2, 7.3] : w < ASK_CUT ? [0.8, 0.9, 4.0] : headOf(you, 0);
    const head0 = [pos[0], 1.12, pos[2]];
    let [hp, hy] = lookAngles(head0, HC_YAW, tgt, 60);
    const calm = pulse(w, T('also') - 0.1, T('also') + 0.2, TE('also') + 0.6, TE('also') + 1.0);     // he doesn't even look
    hp = lerp(hp, 6, calm); hy = lerp(hy, -5, calm);
    const P = DECK(pos, HC_YAW, {
      neck: [6 + hp * 0.3, hy * 0.3, 0], head: [hp * 0.7 - 10 * sp, hy * 0.7, 0],
      armR: { ik: mix3([-0.2, 0.72, 0.32], [-0.06, 1.1, 0.22], sp * cupHold), pole: [-0.9, 0.0, -0.3] }, wristR: [0, 0, 0],
      armL: { ik: [0.17, 0.62, 0.36], pole: [0.9, 0.3, -0.2] }, wristL: [0, -70, 0],
      expr: calm > 0.5 ? 'thinking' : w < T('also') && w > LAUNCH + 0.3 ? 'deducing' : 'smug' });
    // the cup goes down on the lawn before the envelope opens
    if (w > CUPDOWN) { const d = pulse(w, CUPDOWN, CUPDOWN + 0.3, CUPDOWN + 0.45, CUPDOWN + 0.7); P.armR = { ik: mix3([-0.2, 0.72, 0.32], toLocal(pos, HC_YAW, add3(CUP_GROUND, [0, 0.12, 0])), d), pole: [-0.9, 0.2, -0.3] }; }
    return P;
  }, 0.3],
  // he opened it: the flap, the card out, held up for you
  [OPEN0 - 0.25, (w) => {
    const pos = [H_SIT[0], 0, H_SIT[1]];
    const P = DECK(pos, HC_YAW, { neck: [6, 10, 0], head: [10, 14, 0], expr: 'smug' });
    const out = ez(w, OPEN1, PULL1, ease.cubicInOut);
    const E = envHeld(w), C = cardHeld(w);
    P.armL = { ik: toLocal(pos, HC_YAW, out < 1 ? E.hand : C.left), pole: [0.9, 0.3, -0.3] }; P.wristL = [0, -60, 0];
    P.armR = { ik: toLocal(pos, HC_YAW, w < OPEN1 ? add3(E.flapP, [0, 0.02, 0]) : C.right), pole: [-0.9, 0.3, -0.3] }; P.wristR = [0, 0, 0];
    const smile = pulse(w, T('you') - 0.1, T('you') + 0.3, TE('you') + 0.4, TE('you') + 0.8);
    P.head = [12 - 6 * smile, 16 + 10 * smile, 4 * smile];
    P.expr = smile > 0.4 ? 'happy' : w > FOLD0 && w < FOLD1 + 0.8 ? 'deducing' : 'smug';
    return P;
  }, 0.25],
  // so tomorrow: he stands the first domino back up
  [REDO0 - 0.05, (w) => {
    const pos = [DOMS[0].x - 0.42, 0, DOMS[0].z - 0.1], yaw = 76;
    return KNEEL(pos, yaw, { chest: [26, 0, 0], neck: [10, 0, 0], head: [18, 0, 0], armR: { ik: toLocal(pos, yaw, add3(D0_TOP(w), [0, 0.01, -0.02])), pole: [-0.9, 0.3, -0.3] },
      aimR: { finger: [0.2, -0.2, 1], palm: [0, -0.3, 1] }, armL: { ik: [0.2, 0.62, 0.3], pole: [0.9, 0.2, -0.3] }, expr: 'smug' });
  }, 0],
];

// ------------------------------------------------------------------ YOU
const youSegs = [
  // a finger on the domino. Holmes says don't. You look at him; you look at it
  [-9, (w) => {
    const pos = [Y0[0], 0, Y0[1]];
    const atH = pulse(w, WT('hook', 'said') - 0.2, WT('hook', 'said') + 0.1, WT('hook', 'domino') - 0.1, WT('hook', 'domino') + 0.25);
    const push = ez(w, TOUCH - 0.12, TOUCH);
    const back = ez(w, TOUCH + 0.35, TOUCH + 0.9);           // and you sit back on your heels to watch it go
    const top = D0_TOP(Math.min(w, TOUCH + 0.1));
    const fing = add3(top, [0, 0.03 * (1 - push), -0.012]);
    const P = KNEEL(pos, 0, { chest: [lerp(32, 4, back), 0, 0], neck: [lerp(-10, 6, back), 0, 0], head: [lerp(-14, -4, back), -40 * atH, 0],
      armL: { ik: mix3(add3(toLocal(pos, 0, fing), [0.01, 0, 0]), [0.18, 0.55, 0.24], back), pole: [0.9, 0.0, -0.4] }, aimL: back < 0.5 ? { finger: [0, -0.6, 1], palm: [0, -1, 0.2] } : undefined,
      armR: { ik: [-0.16, 0.5, 0.26], pole: [-0.9, 0.2, -0.3] },
      expr: atH > 0.4 ? 'sly' : w < TOUCH + 0.2 ? 'sly' : back > 0.5 ? (w > T('seal') ? 'nervous' : 'wide') : 'wide' });
    // hands to cheeks while the wave goes away from you
    const cheeks = ez(w, T('intro') + 0.6, T('intro') + 1.0);
    if (cheeks > 0) { P.armL = { ik: mix3([0.18, 0.55, 0.24], [0.09, 1.2, 0.13], cheeks), pole: [0.9, -0.3, -0.3] }; P.armR = { ik: mix3([-0.16, 0.5, 0.26], [-0.09, 1.2, 0.13], cheeks), pole: [-0.9, -0.3, -0.3] }; P.head = [lerp(-4, 4, cheeks), 8 * Math.sin(w * 1.3), 0]; }
    return P;
  }],
  // the dominoes hit a marble: you go for it
  [RUN0, walk([Y0, [1.15, 1.0], D_START], RUN0, DIVE0, 'run', { expr: 'grit', chest: [12, 0, 0] }, { step: 0.95, accel: 0.15, endYaw: yawTo(D_START, CATCHP) }), 0.25],
  [DIVE0, (w) => {
    const u = ease.sineInOut(ramp(w, DIVE0, CATCH_T - 0.04)), yaw = yawTo(D_START, CATCHP);
    const fwd = [Math.sin(deg(yaw)), Math.cos(deg(yaw))];
    const land = w > CATCH_T ? 1 - Math.exp(-(w - CATCH_T) * 9) : 0;
    return { pos: [D_START[0] + fwd[0] * 0.12 * u, 0.12 * u + 0.32 * Math.sin(Math.PI * u), D_START[1] + fwd[1] * 0.12 * u], yaw, pitch: 90 * u,
      armL: { ik: [0.1, lerp(1.4, 1.92, u), 0.12], pole: [0.9, 0.2, -0.3] }, armR: { ik: [-0.12, lerp(1.4, 1.88, u), 0.12], pole: [-0.9, 0.2, -0.3] },
      hipL: [10 * u, 0, 6], hipR: [10 * u, 0, -6], kneeL: 30 * (1 - land), kneeR: 40 * (1 - land), head: [-30 * u, 0, 0], neck: [-20 * u, 0, 0],
      expr: w < CATCH_T ? 'grit' : 'proud' };
  }, 0.1],
  // caught it. Up, round, the marble held high for Holmes to see
  [GETUP0, (w) => {
    const k = ease.cubicInOut(ramp(w, GETUP0, GETUP1)), yaw0 = yawTo(D_START, CATCHP);
    const P0 = [D_START[0] + Math.sin(deg(yaw0)) * 0.12, D_START[1] + Math.cos(deg(yaw0)) * 0.12];
    const show = ez(w, GETUP1 - 0.1, GETUP1 + 0.25) * (1 - ez(w, STEP0 - 0.1, STEP0 + 0.2));
    const xz = mix2(P0, Y_UP, k);
    return { pos: [xz[0], 0.12 * (1 - k) + 0.35 * Math.sin(Math.PI * k), xz[1]], yaw: lerp(yaw0, 180, k), pitch: 90 * (1 - k),
      ...Y_DOWN, armL: { ik: mix3([0.1, 1.92, 0.12], [0.26, 1.72, 0.18], k), pole: [0.9, 0.0, -0.4] }, armR: { sh: [4, 0, -9], el: -14 },
      chest: [-6 * show, 0, 0], head: [-8 * show, 20 * show, 0], expr: 'proud' };
  }, 0.05],
  // and stepped back, onto the skateboard
  [STEP0, (w) => {
    const k = ez(w, STEP0, ROLL0), z = lerp(Y_UP[1], boardZ(w), k);
    const roll = ramp(w, ROLL0, RHIT) > 0 && w < RHIT;
    const mill = ez(w, ROLL0 - 0.1, ROLL0 + 0.2) * (1 - ez(w, FACE_T - 0.05, FACE_T + 0.1));
    const a = w * 13;
    const stop = w > RHIT ? Math.exp(-(w - RHIT) * 3) * Math.sin((w - RHIT) * 14) : 0;
    const dizzy = ez(w, FACE_T, FACE_T + 0.3);
    const sway = dizzy * Math.sin(w * 6);
    const P = { pos: [SK0[0], 0.11 * k + hop(w, STEP0, 0.08, 0.3), z], yaw: 180 - 6 * Math.sin(w * 3) * mill,
      hipL: [-6 * k, 0, 6], hipR: [8 * k, 0, -6], kneeL: 12 * k, kneeR: 12 * k,
      chest: [-10 * mill + 14 * stop - 4 * sway, 0, 6 * Math.sin(w * 5) * mill + 8 * sway], head: [-6 + 8 * stop, 0, 6 * sway],
      armL: { sh: [lerp(4, Math.sin(a) * 160, mill), 0, lerp(9, 70, mill)], el: -20 * mill - 14 * (1 - mill) }, armR: { sh: [lerp(4, Math.sin(a + 2.2) * 160, mill), 0, lerp(-9, -70, mill)], el: -20 * mill - 14 * (1 - mill) },
      expr: w < ROLL0 ? 'proud' : w < FACE_T ? 'wide' : 'dizzy' };
    if (w > FACE_T) { const hit = Math.exp(-(w - FACE_T) * 5); P.head[0] -= 34 * hit; P.chest[0] -= 14 * hit; P.armL = { sh: [-20, 0, 60], el: -40 }; P.armR = { sh: [-20, 0, -60], el: -40 }; }
    return P;
  }, 0.15],
  // timber: backwards, onto the garden hose
  [FALL0, (w) => {
    const u = ease.quadIn(ramp(w, FALL0, FALL1)), bounce = w > FALL1 ? 4 * Math.exp(-(w - FALL1) * 7) * Math.abs(Math.sin((w - FALL1) * 16)) : 0;
    return { pos: [SK0[0], lerp(0.11, 0.12, u) + 0.004 * bounce, SK1 + 0.06 * u], yaw: 180, pitch: -90 * u + bounce,
      armL: { sh: [-20, 0, lerp(60, 85, u)], el: -30 }, armR: { sh: [-20, 0, lerp(-60, -85, u)], el: -30 }, hipL: [0, 0, 10 * u], hipR: [0, 0, -10 * u],
      head: [-10 * (1 - u), 0, 0], expr: 'dizzy' };
  }, 0.08],
  // up, and a dive for the tap
  [UP0, (w) => {
    const k = ease.cubicInOut(ramp(w, UP0, UP1)), yaw = yawTo([2.4, 5.6], Y_TAP);
    const xz = mix2([SK0[0], SK1 + 0.06], [2.4, 5.6], k);
    return { pos: [xz[0], 0.12 * (1 - k) + 0.25 * Math.sin(Math.PI * k), xz[1]], yaw: lerp(180, yaw + 360 * 0, k), pitch: -90 * (1 - k),
      armL: { sh: [-20, 0, 40], el: -40 }, armR: { sh: [-20, 0, -40], el: -40 }, expr: 'wide' };
  }, 0.05],
  [TRUN0, walk([[2.4, 5.6], [3.1, 6.9], Y_TAP2], TRUN0, TRUN1, 'run', { expr: 'grit', chest: [14, 0, 0] }, { step: 0.95, accel: 0.12, endYaw: 0 }), 0.2],
  [TRUN1, (w) => {
    // the dive: down on your knees in front of the tap; you turn it the wrong way; full blast
    const k = ease.cubicOut(ramp(w, TRUN1, TAP_AT));
    const xz = mix2(Y_TAP2, Y_TAP, k);
    const pos = [xz[0], 0, xz[1]];
    const handle = add3(TAP, [0, 0.1, -0.05]);
    const turn = ez(w, TURN0, TURN1);
    const recoil = ez(w, BLAST, BLAST + 0.12) * (1 - ez(w, STAND2 - 0.1, STAND2));
    const toSpr = ez(w, BLAST + 0.05, BLAST + 0.35);
    const P = KNEEL(pos, 0, { seat: lerp(0.6, 0.33, k), chest: [lerp(40, 18, k) - 26 * recoil, -20 * toSpr, 0], neck: [4, 0, 0], head: [8 - 12 * recoil, -50 * toSpr, 0],
      armR: { ik: toLocal(pos, 0, add3(handle, [0.02 * Math.cos(turn * 6), 0.0, -0.03])), pole: [-0.9, 0.0, -0.4] }, wristR: [0, 0, -260 * turn],
      armL: { ik: mix3([0.22, 0.55, 0.25], [0.3, 1.2, 0.1], recoil), pole: [0.9, 0.2, -0.3] },
      expr: w < TURN1 ? 'grit' : w < BLAST + 0.1 ? 'proud' : 'wide' });
    return P;
  }, 0.1],
  // you stand and watch it all happen
  [STAND2, (w) => {
    const pos = [Y_TAP2[0], 0, Y_TAP2[1]], yaw = 235;
    const tgt = w < KNOCK - 0.4 ? [SP[0], 0.3, SP[1]] : w < LAUNCH ? [-1.4, 0.7, 5.0] : w < TA + 0.8 ? ballP(Math.min(w, TA)) : w < T('dog') + 0.8 ? [-1.5, 0.4, 7.3] : w < MATHS ? [-1.8, 0.8, 8.0] : ballP(Math.min(w, T_OVER));
    const head0 = [pos[0], 1.55, pos[2]];
    const [hp, hy] = lookAngles(head0, yaw, tgt, 80);
    const count = pulse(w, MATHS, MATHS + 0.15, RUNL0 - 0.1, RUNL0);
    const P = YSTAND(pos, yaw, { neck: [hp * 0.3, hy * 0.3, 0], head: [hp * 0.7, hy * 0.7, 0], chest: [0, hy * 0.2, 0],
      expr: w < KNOCK ? 'wide' : w < LAUNCH + 0.2 ? 'nervous' : w < TA + 0.8 ? 'shocked' : w < MATHS ? 'flat' : 'worried' });
    if (count > 0) { P.armR = { ik: mix3([-0.18, 0.95, 0.15], [-0.05, 1.42, 0.22], count), pole: [-0.9, 0.0, -0.3] }; P.aimR = { finger: [0, 0.6, 1], palm: [0, 0, 1] }; }
    return P;
  }, 0.4],
  // you did the maths. You ran left
  [RUNL0, walk([Y_TAP2, [3.9, 6.9], YW], RUNL0, RUNL1, 'run', { expr: 'grit', chest: [12, 0, 0] }, { step: 0.95, accel: 0.15, endYaw: 300 }), 0.12],
  [RUNL1, (w) => {
    const pos = [YW[0], 0, YW[1]], yaw = 300;
    const turn = ez(w, TENT_T + 0.05, TENT_T + 0.3);
    const hit = ez(w, SPLASH + 0.05, SPLASH + 0.2);
    const head0 = [pos[0], 1.55, pos[2]];
    const tgt = turn > 0 ? ballP(Math.min(w, SPLASH)) : [3.3, 4, 8.5];
    const [hp, hy] = lookAngles(head0, yaw, tgt, 90);
    const relief = ez(w, RUNL1, RUNL1 + 0.3) * (1 - turn);
    const P = YSTAND(pos, yaw + 40 * turn * (1 - hit), { neck: [hp * 0.3, hy * 0.3 * (1 - hit), 0], head: [hp * 0.7 * (1 - hit) + 10 * hit, hy * 0.7 * (1 - hit), 0],
      chest: [-4 * relief, 0, 0],
      armL: { ik: mix3([0.18, 0.95, 0.15], [0.35, 1.0, 0.2], hit), pole: [0.9, 0.2, -0.3] }, armR: { ik: mix3([-0.18, 0.95, 0.15], [-0.35, 1.0, 0.2], hit), pole: [-0.9, 0.2, -0.3] },
      expr: w < TENT_T ? 'proud' : w < SPLASH ? 'wide' : w < SPLASH + 0.6 ? 'soakedW' : 'soaked' });
    if (relief > 0 && w < TENT_T) { P.armR = { ik: [-0.12, 1.25, 0.2], pole: [-0.9, 0.0, -0.4] }; P.aimR = { finger: [0, 1, 0.3], palm: [0, 0, 1] }; }   // a thumbs-up, to nobody
    return P;
  }, 0.15],
  // soaking wet, you asked him what was in the envelope
  [ASK_CUT, (w) => {
    const pos = [Y_ASK[0], 0, Y_ASK[1]], yaw = yawTo(Y_ASK, H_SIT);
    const ask = pulse(w, WT('asked', 'asked') - 0.15, WT('asked', 'asked') + 0.1, WT('asked', 'envelope'), TE('asked') + 0.3);
    const flinch = TICKS.reduce((m, t) => Math.max(m, pulse(w, t - 0.05, t + 0.05, t + 0.15, t + 0.4)), 0);
    const down = pulse(w, LOOKD - 0.1, LOOKD + 0.2, TE('look') + 0.2, TE('look') + 0.6);
    const show = pulse(w, LOOKD, SHOWM, TE('look') + 0.2, TE('look') + 0.6);
    const point = ez(w, POINT0, POINT0 + 0.25) * (1 - ez(w, TE('asked2') + 0.4, TE('asked2') + 0.8));
    const D0 = [DOMS[0].x, 0.1, DOMS[0].z];
    const P = YSTAND(pos, yaw, { chest: [4 * down - 6 * flinch, 0, 0], neck: [14 * down, 0, 0], head: [26 * down - 6 * flinch, -10 * down, 4 * ask],
      armL: { ik: mix3([0.18, 0.95, 0.15], [0.06, 1.02, 0.32], show), pole: [0.9, 0.2, -0.3] }, aimL: show > 0.2 ? { finger: [0, 0.2, 1], palm: [0, 1, 0.2] } : undefined,
      armR: { ik: mix3([-0.18, 0.95, 0.15], [-0.2, 1.25, 0.32], ask), pole: [-0.9, 0.0, -0.4] },
      expr: w < WT('asked', 'asked') ? 'soaked' : w < T('card') ? 'soakedQ' : w < LOOKD ? 'soakedW' : w < T('you') ? 'soakedW' : w < POINT0 ? 'soaked' : 'soakedG' });
    if (ask > 0.01) P.aimR = { finger: [0, 0.4, 1], palm: [0, 1, 0] };
    if (point > 0.01) { const l = toLocal(pos, yaw, D0), d = Math.hypot(l[0], l[2]); P.armR = { ik: mix3([-0.18, 0.95, 0.15], [-0.2 + l[0] / d * 0.55, 1.35, l[2] / d * 0.55], point), pole: [-0.9, 0.0, -0.4] }; P.aimR = { finger: [l[0] / d, -0.3, l[2] / d], palm: [0, -1, 0] }; P.head = [8, -20 * point, 0]; P.chest = [-4, -12 * point, 0]; }
    return P;
  }, 0],
];

// ------------------------------------------------------------------ the envelope and the card
// measured once: where Holmes's hands are, sitting, so the card can be held still for its close-ups
applyPose(holmes, DECK([H_SIT[0], 0, H_SIT[1]], HC_YAW, {}));
const CARD_P = add3([H_SIT[0], 0, H_SIT[1]], [FWD[0] * 0.44, 1.0, FWD[1] * 0.44]);
const CARD_ROT = [deg(-14), deg(HC_YAW), 0], CARD_S = 1.5;
const cardMat = new THREE.Matrix4().compose(new THREE.Vector3(...CARD_P), new THREE.Quaternion().setFromEuler(new THREE.Euler(...CARD_ROT, 'YXZ')), new THREE.Vector3(CARD_S, CARD_S, CARD_S));
const onCard = (x, y) => new THREE.Vector3(x, y, 0.01).applyMatrix4(cardMat).toArray();
const CARD_C = onCard(0, -card.H * 0.45);
const CARD_N = new THREE.Vector3(0, 0, 1).transformDirection(cardMat).toArray();
const LAP = add3([H_SIT[0], 0, H_SIT[1]], [FWD[0] * 0.36 - FWD[1] * 0.02, 0.56, FWD[1] * 0.36 + FWD[0] * 0.02]);
function envHeld(w) {
  // the envelope in Holmes's left hand (standing), on his knee (sitting), opened on his lap
  const hand = hold(holmes, 'L', [0, -0.09, 0.04]);
  const open = ez(w, OPEN0, OPEN1);
  const flapP = add3(LAP, [0, 0.16, 0]);
  return { hand: add3(LAP, [0.02, 0.02, 0]), flapP, open };
}
function cardHeld(w) {
  const out = ez(w, OPEN1, PULL1, ease.cubicInOut);
  const from = add3(LAP, [0, 0.12, 0]);
  const top = mix3(from, CARD_P, out);
  const hw = card.W * CARD_S * 0.5 + 0.03, back = [-FWD[0] * 0.04, -0.07, -FWD[1] * 0.04];
  const left = add3(add3(top, [Math.cos(deg(HC_YAW)) * hw, 0, -Math.sin(deg(HC_YAW)) * hw]), back);
  const right = add3(add3(top, [-Math.cos(deg(HC_YAW)) * hw, 0, Math.sin(deg(HC_YAW)) * hw]), back);
  return { top, out, left: out < 0.6 ? add3(LAP, [0.05, 0.03, 0]) : left, right };
}

// things measured once: your face, when the rake arrives; the marble in your hand when you show it
poseSeq(you, FACE_T - 0.02, youSegs);
{ const f = wpos(you.parts.headJ, [0, 0.06, 0.1]); PHI_HIT = Math.atan2(f[1] - 0.03, RK[1] - f[2]); }
const hHead = () => headOf(holmes, 0.05), yHead = () => headOf(you, 0.05);
const marbleInHand = () => wpos(you.parts.armL.hand, [0.0, -0.085, 0.045]);
poseSeq(you, (SHOWM + TE('look')) / 2, youSegs);
const MARBLE_SHOW = marbleInHand();
const youXZ = (w) => { poseSeq(you, w, youSegs); return [you.root.position.x, you.root.position.z]; };

// ------------------------------------------------------------------ camera (folded film time)
const S_ = ease.sineInOut;
const OPEN_A = { eye: [2.15, 0.95, 2.8], look: [-0.25, 0.82, 0.62], fov: 46 };
const OPEN_B = { eye: [1.9, 0.88, 2.5], look: [-0.22, 0.78, 0.62], fov: 45 };
const fol = (f) => (t) => f(t >= TM ? t - DUR : t);
const SHOTS = [
  [TM - DUR, OPEN_A, OPEN_B],
  // the chain goes; Holmes strolls to his chair
  [TOUCH + 0.95, { eye: [2.5, 2.4, -2.3], look: [-0.1, 0.3, 1.9], fov: 52 }, { eye: [2.3, 3.0, -2.0], look: [-0.2, 0.4, 2.6], fov: 54 }],
  // he sealed it
  [T('seal') - 0.12, { eye: [HCs[0] + FWD[0] * 1.55 - FWD[1] * 0.3, 1.5, HCs[1] + FWD[1] * 1.55 + FWD[0] * 0.3], look: [HCs[0] + FWD[0] * 0.15, 1.38, HCs[1] + FWD[1] * 0.15], fov: 44 },
    { eye: [HCs[0] + FWD[0] * 1.4 - FWD[1] * 0.26, 1.48, HCs[1] + FWD[1] * 1.4 + FWD[0] * 0.26], look: [HCs[0] + FWD[0] * 0.15, 1.36, HCs[1] + FWD[1] * 0.15], fov: 42 }],
  // and sat down to watch
  [WT('seal', 'and') - 0.05, { eye: [0.1, 1.25, 4.0], look: [-1.3, 0.75, 1.55], fov: 46 }, { eye: [-0.05, 1.15, 3.75], look: [-1.3, 0.7, 1.55], fov: 44 }],
  // the dominoes hit a marble. You caught it
  [T('marble') - 0.15, { eye: [3.35, 1.55, -2.0], look: [1.8, 0.45, 2.5], fov: 44 }, { eye: [3.2, 1.4, -1.6], look: [2.0, 0.4, 3.0], fov: 42 }],
  // and stepped back, onto the skateboard
  [TE('marble') + 0.2, { eye: [2.75, 1.15, -0.2], look: [2.1, 0.95, 3.6], fov: 48 }, { eye: [2.85, 1.1, 0.2], look: [2.1, 0.9, 4.0], fov: 48 }],
  // the skateboard hit the rake. The rake hit you
  [T('rake') - 0.1, { eye: [5.7, 1.05, 4.2], look: [2.1, 0.85, 4.45], fov: 48 }, { eye: [5.5, 1.0, 4.3], look: [2.1, 0.85, 4.55], fov: 46 }],
  // you fell on the garden hose
  [T('hose') - 0.05, { eye: [3.7, 2.1, 3.4], look: [2.1, 0.4, 5.1], fov: 50 }, { eye: [3.55, 2.2, 3.6], look: [2.0, 0.3, 5.3], fov: 48 }],
  // the hose woke up the sprinkler
  [WT('hose', 'the', 0) + 1.2 > WT('hose', 'hose', 1) - 0.25 ? WT('hose', 'hose', 1) - 0.25 : WT('hose', 'hose', 1) - 0.25, { eye: [0.95, 0.75, 3.2], look: [1.7, 0.1, 5.3], fov: 48 }, { eye: [0.55, 0.7, 3.4], look: [0.75, 0.22, 5.0], fov: 46 }],
  // you dived for the tap
  [T('tap') - 0.1, { eye: [1.0, 1.5, 3.9], look: [2.7, 0.7, 6.9], fov: 52 }, { eye: [1.3, 1.4, 4.4], look: [3.3, 0.6, 7.6], fov: 50 }],
  // you turned it the wrong way
  [WT('tap', 'you', 1) - 0.08, { eye: [2.2, 0.95, 6.75], look: [3.35, 0.6, 7.85], fov: 46 }, { eye: [2.1, 1.0, 6.6], look: [3.3, 0.65, 7.8], fov: 48 }],
  // the sprinkler spun round, and knocked over the ladder
  [T('ladder') - 0.1, { eye: [1.85, 0.9, 2.6], look: [0.2, 0.45, 5.0], fov: 52 }, { eye: [1.6, 1.0, 2.5], look: [-0.1, 0.6, 5.0], fov: 54 }],
  // the ladder hit the seesaw
  [T('ball') - 0.1, { eye: [1.9, 1.25, 3.3], look: [-1.6, 0.6, 5.1], fov: 50 }, { eye: [1.6, 1.15, 3.4], look: [-2.1, 0.6, 5.1], fov: 50 }],
  // the seesaw launched the bowling ball
  [WT('ball', 'the', 2) - 0.1, { eye: [-1.2, 0.45, 2.0], look: [-2.4, 2.6, 6.0], fov: 66 }, { eye: [-1.3, 0.45, 1.9], look: [-1.6, 4.6, 6.8], fov: 68 }],
  // higher than the house
  [T('higher') - 0.1, { eye: fol((t) => add3(ballP(t), [0.3, 0.9, -1.4])), look: fol((t) => add3(ballP(t), [0, -2.2, 1.8])), fov: 66 }, { eye: fol((t) => add3(ballP(t), [0.35, 1.0, -1.3])), look: fol((t) => add3(ballP(t), [0, -2.4, 1.8])), fov: 66 }],
  // the dog saw it first. The dog went inside
  [T('dog') - 0.1, { eye: [-0.2, 0.8, 5.2], look: [-1.5, 0.5, 7.4], fov: 50 }, { eye: [-0.35, 0.85, 5.3], look: [-1.85, 0.65, 7.8], fov: 50 }],
  // you did the maths. You ran left
  [T('left') - 0.1, { eye: [4.0, 1.35, 4.7], look: [3.7, 1.3, 7.3], fov: 52 }, { eye: [4.2, 1.25, 4.5], look: [4.0, 1.1, 7.0], fov: 54 }],
  // Holmes had done the maths too
  [T('also') - 0.1, { eye: [-0.55, 1.0, 2.95], look: [-1.3, 0.85, 1.6], fov: 44 }, { eye: [-0.6, 1.0, 2.85], look: [-1.3, 0.85, 1.6], fov: 42 }],
  // the tent, the pool, you
  [TENT_T - 0.3, { eye: [1.0, 1.8, 1.2], look: [5.0, 0.7, 5.3], fov: 52 }, { eye: [1.6, 1.65, 2.0], look: [4.8, 0.8, 5.8], fov: 50 }],
  // soaking wet, you asked him what was in the envelope
  [ASK_CUT, { eye: [1.8, 1.3, 2.1], look: [-1.37, 0.92, 1.98], fov: 50 }, { eye: [1.6, 1.28, 2.05], look: [-1.37, 0.92, 1.98], fov: 49 }],
  // he opened it
  [T('open') - 0.12, { eye: add3(LAP, [FWD[0] * 1.25 + FWD[1] * 0.35, 0.5, FWD[1] * 1.25 - FWD[0] * 0.35]), look: add3(LAP, [0, 0.25, 0]), fov: 42 }, { eye: add3(LAP, [FWD[0] * 1.1 + FWD[1] * 0.32, 0.5, FWD[1] * 1.1 - FWD[0] * 0.32]), look: add3(LAP, [0, 0.3, 0]), fov: 42 }],
  // the card
  [T('card') - 0.15, { eye: add3(CARD_C, CARD_N, 1.12), look: CARD_C, fov: 34 }, { eye: add3(CARD_C, CARD_N, 1.04), look: CARD_C, fov: 34 }],
  // you looked down. You were still holding the marble
  [T('look') - 0.1, { eye: add3(MARBLE_SHOW, [0.05 * FWD[0] - 0.25 * FWD[1], 0.55, 0.05 * FWD[1] + 0.25 * FWD[0]]), look: MARBLE_SHOW, fov: 40 }, { eye: add3(MARBLE_SHOW, [0.02 * FWD[0] - 0.22 * FWD[1], 0.5, 0.02 * FWD[1] + 0.22 * FWD[0]]), look: MARBLE_SHOW, fov: 36 }],
  // he wasn't predicting the dominoes
  [T('you') - 0.15, { eye: () => add3(hHead(), [FWD[0] * 0.95 + FWD[1] * 0.15, -0.02, FWD[1] * 0.95 - FWD[0] * 0.15]), look: () => add3(hHead(), [0, -0.1, 0]), fov: 38 }, { eye: () => add3(hHead(), [FWD[0] * 0.8 + FWD[1] * 0.12, -0.02, FWD[1] * 0.8 - FWD[0] * 0.12]), look: () => add3(hHead(), [0, -0.1, 0]), fov: 36 }],
  // one more line, at the bottom
  [T('line') - 0.15, { eye: add3(onCard(0, -card.H * 0.55), CARD_N, 1.0), look: onCard(0, -card.H * 0.55), fov: 34 }, { eye: add3(onCard(0, -card.H * 0.64), CARD_N, 0.95), look: onCard(0, -card.H * 0.64), fov: 34 }],
  // you asked for a rematch
  [T('asked2') - 0.12, { eye: () => add3(hHead(), [-FWD[0] * 0.45 - FWD[1] * 0.35, 0.12, -FWD[1] * 0.45 + FWD[0] * 0.35]), look: () => add3(yHead(), [0, -0.25, 0]), fov: 46 }, { eye: () => add3(hHead(), [-FWD[0] * 0.4 - FWD[1] * 0.35, 0.12, -FWD[1] * 0.4 + FWD[0] * 0.35]), look: () => add3(yHead(), [0, -0.25, 0]), fov: 44 }],
  // so tomorrow, he'll say the same thing
  [T('again') - 0.05, { eye: [1.25, 0.55, 0.15], look: [-0.25, 0.5, 0.72], fov: 46 }, { eye: [1.15, 0.52, 0.2], look: [-0.25, 0.48, 0.72], fov: 44 }],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A, B], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : TM;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B, ease: S_ });
});
CUTS.push(TM);
const rig = new Rig(camKeys, { hand: [[-3, 0.0012], [DUR + 3, 0.0012]], shakes: [[FACE_T, 0.05, 0.4], [FALL1, 0.04, 0.35], [BLAST, 0.02, 0.4], [LADHIT, 0.06, 0.45], [TENT_T, 0.03, 0.3], [SPLASH, 0.07, 0.6]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 600);
function lensAt(t, cs) { return { focus: cs.dist, ap: 3 }; }

// ------------------------------------------------------------------ light & grade
const ENV_KEYS = [[-5, 'day'], [DUR + 5, 'day']];
const SUN = [0.32, 0.61, -0.73];
const G = {
  day: { bloom: 0.22, thr: 1.3, expo: 1.0, sat: 1.1, con: 1.05, vig: 0.22, lift: [0.008, 0.01, 0.03], gain: [1.02, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] },
  flashW: { bloom: 0.6, thr: 1.0, expo: 1.2, sat: 1.0, con: 1.0, vig: 0.1, lift: [0, 0, 0], gain: [1, 1, 1], fade: 0.85, fadeCol: [1, 1, 1] },
};
const GRADE_KEYS = [[-9, 'flashW'], [TM - DUR + 0.02, 'flashW'], [TM - DUR + 0.4, 'day'], [TM - 0.18, 'day'], [TM - 0.001, 'flashW'], [DUR + 9, 'flashW']];

// ------------------------------------------------------------------ seek(t)
const SHUTTER = 0.5 / FPS;
const fold = (t) => (t >= TM ? t - DUR : t);
function seek(t0) {
  const t = fold(t0), w = t;

  // ---- characters
  poseSeq(holmes, w, holmesSegs);
  poseSeq(you, w, youSegs);
  holmes.disguise('none');
  glass.visible = false; pipe.visible = false;
  const D = dogAt(w);
  dog.g.visible = D.vis;
  dog.g.position.set(D.x, D.y, D.z); dog.g.rotation.set(0, deg(D.yaw), 0);
  dog.set(w, D);
  home.door.rotation.y = doorAt(w);

  // ---- the dominoes and the marble
  for (let i = 0; i < N_DOM; i++) { const d = DOMS[i]; place(doms[i], [d.x, 0, d.z], [domAngle(i, w), d.yaw, 0]); }
  if (w < MARB) place(marble, [MARB0[0], 0.04, MARB0[1]], [0, 0, 0]);
  else if (w < CATCH_T) { const u = ease.quadOut(ramp(w, MARB, CATCH_T)); place(marble, [lerp(MARB0[0], CATCHP[0], u), 0.04, lerp(MARB0[1], CATCHP[1], u)], [u * 14, 0, 0]); }
  else place(marble, marbleInHand(), [0, 0, 0]);

  // ---- skateboard, rake
  const bz = boardZ(w);
  const kick = w > FALL0 ? ease.cubicOut(ramp(w, FALL0, FALL0 + 0.7)) : 0;            // it shoots off as you go over
  place(board, [SK0[0] - 0.6 * kick, 0, bz - 0.9 * kick], [0, 0.4 * kick, 0]);
  place(rake, [RK[0], 0, RK[1]], [0, Math.PI / 2, rakePhi(w)]);

  // ---- hose, sprinkler, tap
  const bu = ramp(w, BULGE0, BULGE1);
  hose.bulge.visible = bu > 0 && bu < 1;
  if (hose.bulge.visible) { const p = hose.curve.getPointAt(lerp(bulgeU, 1, ease.sineInOut(bu))); hose.bulge.position.set(p.x, p.y + 0.01, p.z); hose.bulge.scale.setScalar(0.04 + 0.015 * Math.sin(bu * Math.PI)); }
  const sp = sprPos(w);
  place(spr.g, sp, [0, 0, 0]);
  spr.arms.rotation.y = sprAngle(w);
  tap.handle.rotation.y = -Math.PI * 1.6 * ez(w, TURN0, TURN1);

  // ---- ladder, seesaw, ball
  place(ladder.g, [LA[0], 0, LA[1]], [0, 0, ladderTh(w)]);
  saw.plank.rotation.z = sawTilt(w);
  const B = ballAt(w);
  place(ball.g, B.pos, [B.rot, 0.3, B.rot * 0.4]);
  // the tent takes the hit
  const tsq = squash(w, TENT_T, 0.28, 20, 6);
  nb.tent.g.scale.set(TENT_S * (1 + tsq * 0.4), TENT_S * (1 - tsq), TENT_S * (1 + tsq * 0.4));
  // the ball's shadow, growing as it comes down
  shadows.forEach((s) => (s.visible = false));
  if (w > TA && w < TENT_T) { const s = shadows[0], k = 1 - (B.pos[1] - TENT_TOP) / (TOP_Y - TENT_TOP); s.visible = true; s.position.set(B.pos[0], 0.03, B.pos[2]); s.scale.setScalar(0.1 + 0.25 * k); s.material.opacity = 0.1 + 0.35 * k; }
  pool.water.position.y = 0.26 - 0.07 * ez(w, SPLASH, SPLASH + 0.4);

  // ---- the duck: off the pool, onto your head
  const DUCK0 = [PO[0] + 0.25, 0.28 + 0.012 * Math.sin(w * 2), PO[1] + 0.1];
  if (w < SPLASH) place(duck, DUCK0, [0, 1.2, 0]);
  else if (w < DUCK_T) { const u = ramp(w, SPLASH, DUCK_T), hd = headOf(you, 0.2); place(duck, [lerp(DUCK0[0], hd[0], u), lerp(DUCK0[1], hd[1], u) + 1.4 * 4 * u * (1 - u), lerp(DUCK0[2], hd[2], u)], [u * 7, 1.2 + u * 3, 0]); }
  else attach(duck, you.parts.headJ, [0, 0.215, -0.01], [0, 0, 0.12 * Math.exp(-(w - DUCK_T) * 4) * Math.sin((w - DUCK_T) * 20)]);

  // ---- Holmes's things: the envelope, the card, the tea
  const sitting = w > WT('seal', 'sat') + 0.2;
  const E = envHeld(w);
  envl.flap.rotation.x = -2.6 * E.open;
  envl.seal.visible = w > WT('seal', 'sealed') + 0.05 || w < TM - DUR + 0.0 && false;
  envl.seal.scale.setScalar(1 + 0.6 * Math.exp(-(w - WT('seal', 'sealed') - 0.05) * 10) * (w > WT('seal', 'sealed') ? 1 : 0));
  if (w > REDO0 - 0.05) envl.g.visible = false;
  else if (w < OPEN0 - 0.25) place(envl.g, hold(holmes, 'L', [0, -0.1, 0.06]), [sitting ? deg(-60) : deg(-8), holmes.root.rotation.y, 0]);
  else place(envl.g, E.hand, [deg(-30), deg(HC_YAW), 0]);
  const C = cardHeld(w);
  card.g.visible = w > OPEN1 && w < REDO0 - 0.05;
  if (card.g.visible) place(card.g, C.top, [lerp(deg(-80), CARD_ROT[0], C.out), CARD_ROT[1], 0], lerp(1, CARD_S, C.out));
  card.set(TICKS.filter((x) => w >= x).length, ez(w, FOLD0, FOLD1, ease.cubicOut), w >= FOLD_TICK);
  if (w < WT('seal', 'sat') + 0.3 || w > REDO0 - 0.05) cup.visible = false;
  else if (w < CUPDOWN + 0.45) attach(cup, holmes.parts.armR.hand, [0, -0.09, 0.03], [0, 0, 0]);
  else place(cup, CUP_GROUND, [0, 0.4, 0]);

  // ---- camera
  const cs = rig.at(t);
  camera.position.set(...cs.eye); camera.up.set(0, 1, 0); camera.lookAt(...cs.look);
  camera.fov = cs.fov;
  if (window.__camOverride) { const o = window.__camOverride; camera.position.set(...o.eye); camera.lookAt(...o.look); camera.fov = o.fov; }
  camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
  poseSeq(you, w, youSegs); poseSeq(holmes, w, holmesSegs);

  // ---- icons
  for (const k of Object.keys(icon)) icon[k].visible = false;
  const pop = (k, p, t0, t1, s = 1) => { if (w < t0 || w > t1) return; const m = icon[k]; m.visible = true; m.position.set(...p); const dd = Math.hypot(...sub3(p, camera.position.toArray())); const sc3 = Math.min(spring(w, t0, { freq: 3, damp: 0.4 }), 1.25) * (1 - ez(w, t1 - 0.18, t1)) * s * clamp(dd / 2.0, 0.8, 2.4); m.scale.setScalar(Math.max(sc3, 0.001)); };
  pop('bang', add3(yHead(), [0, 0.34, 0]), FACE_T, FACE_T + 0.45, 0.42);
  // a ring of stars round your head
  if (w > FACE_T + 0.1 && w < UP0) for (let i = 0; i < 3; i++) { const a = w * 6 + i * 2.094, hd = headOf(you, 0.2); pop('star' + i, [hd[0] + Math.cos(a) * 0.17, hd[1] + 0.04 * Math.sin(a * 2), hd[2] + Math.sin(a) * 0.17], FACE_T + 0.1, UP0, 0.16); }
  pop('bang2', add3(yHead(), [0, 0.34, 0]), BLAST + 0.05, BLAST + 0.7, 0.4);
  pop('q', add3(yHead(), [0.0, 0.34, 0]), MATHS + 0.1, RUNL0 + 0.1, 0.38);
  pop('q2', add3(yHead(), [0.1, 0.36, 0]), WT('asked', 'what') - 0.1, TE('asked') + 0.3, 0.32);
  pop('sparkle', add3(MARBLE_SHOW, [0, 0.08, 0]), SHOWM, TE('look') + 0.2, 0.18);
  for (const k of Object.keys(icon)) if (icon[k].visible) icon[k].quaternion.copy(camera.quaternion);

  // ---- fx
  dustFx.begin(); water.begin(); drips.begin(); steam.begin();
  // the sprinkler's jets: a dribble, then full blast
  const rate = sprRate(w);
  if (rate > 0) {
    const a0 = sprAngle(w);
    for (const s of [-1, 1]) {
      const n = Math.round(6 + 14 * rate);
      for (let i = 0; i < n; i++) {
        const age = (i / n) * Math.min(0.55, w - SPR_ON), a = sprAngle(w - age) + (s < 0 ? Math.PI : 0), r0 = spr.R;
        const vt = (1.2 + 3.8 * rate), vr = 0.6 + 1.5 * rate;
        const x = sp[0] + Math.cos(a) * r0 * s * 0 + Math.cos(a) * (r0 + vr * age) - Math.sin(a) * vt * age * 0.15;
        const z = sp[2] + -Math.sin(a) * (r0 + vr * age) - Math.cos(a) * vt * age * 0.15;
        const y = 0.21 + (1.0 + 1.6 * rate) * age - 4.9 * age * age;
        if (y > 0.02) water.put(x, y, z, 0.022 + 0.02 * rate);
      }
      void a0;
    }
  }
  // the tap at full blast leaks
  if (w > BLAST) emit(water, w, { t0: BLAST, rate: 14, life: 0.35, origin: add3(TAP, [0, 0.05, -0.08]), vel: [0, -0.2, -0.3], spread: 0.04, size: 0.018, grow: 0.5, seed: 4, wobble: 0.02 });
  // the splash: a wall of water over you
  if (w > SPLASH - 0.02 && w < SPLASH + 1.6) {
    splash(water, w, { t0: SPLASH, at: [POOL_IN[0], 0.3, POOL_IN[2]], n: 46, speed: 1.6, up: 5.2, size: 0.08, life: 1.4, seed: 7 });
    splash(water, w, { t0: SPLASH + 0.04, at: [POOL_IN[0], 0.3, POOL_IN[2]], n: 26, speed: 0.6, up: 6.4, size: 0.1, life: 1.5, seed: 11 });
    // the part that lands on you
    const age = w - SPLASH, hd = headOf(you, 0.1);
    for (let i = 0; i < 44; i++) {
      const d0 = hash(i * 3.7) * 0.3, u = (age - d0) / 0.5;
      if (u <= 0 || u > 1.6) continue;
      const tgt = add3(hd, [(hash(i) - 0.5) * 0.7, -1.4 * hash(i * 2.3), (hash(i * 5.1) - 0.5) * 0.7]);
      const p = mix3([POOL_IN[0] + (hash(i * 1.3) - 0.5) * 0.5, 0.35, POOL_IN[2] + (hash(i * 2.9) - 0.5) * 0.5], tgt, Math.min(u, 1));
      const y = u < 1 ? p[1] + 1.3 * 4 * u * (1 - u) : Math.max(0.03, tgt[1] - 4.9 * (u - 1) * (u - 1) * 0.25 - 2.0 * (u - 1));
      water.put(p[0], y, p[2], (0.07 + 0.05 * hash(i * 7.3)) * (u < 1 ? 1 : 1.6 - u));
    }
  }
  // dripping, ever after
  if (w > SPLASH + 0.3 && w < REDO0) emit(drips, w, { t0: SPLASH + 0.3, rate: 9, life: 0.7, origin: (ts) => { const hd = headOf(you, 0.0); const a = hash(ts * 13.1) * 6.28; return [hd[0] + Math.cos(a) * 0.12, hd[1] - 0.2 - 0.9 * hash(ts * 7.7), hd[2] + Math.sin(a) * 0.12]; }, vel: [0, -1.6, 0], spread: 0.02, size: 0.016, grow: 0.2, seed: 21, wobble: 0 });
  // the tea steams
  if (cup.visible) emit(steam, w, { t0: -5, rate: 2, life: 1.2, origin: () => wpos(cup, [0, 0.07, 0]), vel: [0.02, 0.18, 0], spread: 0.01, size: 0.012, grow: 1.6, seed: 3, wobble: 0.02 });
  // dust: the ladder on the seesaw, you on the lawn
  const land = (tl_, at, k, seed) => { if (w < tl_ - 0.02 || w > tl_ + 1.2) return; emit(dustFx, w, { t0: tl_, t1: tl_ + 0.1, rate: 60 * k + 20, life: 0.8, origin: (ts) => { const a = hash(ts * 91.7 + seed) * 6.283, r = 0.3 * k; return [at[0] + Math.cos(a) * r, 0.06, at[1] + Math.sin(a) * r]; }, vel: [0, 0.3, 0], spread: 0.4 * k, size: 0.08 * k + 0.02, grow: 1.5, seed, wobble: 0.06 }); };
  land(FALL1, [SK0[0], SK1 + 0.9], 0.8, 17); land(LADHIT, [-1.9, 5.0], 0.6, 23); land(CATCH_T - 0.05, [2.0, 2.6], 0.6, 29);
  dustFx.end(); water.end(); drips.end(); steam.end();
  water.avoid(cs.eye, 0.15, 0.3); dustFx.avoid(cs.eye, 0.15, 0.3);

  // ---- light
  env.update(t, ENV_KEYS, { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.2, 26), sunDir: SUN });
  prac.begin(); prac.end();
  home.porchBulb.material.color.setScalar(0.9);
  for (const l of nb.lamps) l.material.emissiveIntensity = 0;
  nb.winGlow.emissiveIntensity = 0;
  setRim(camera, [0.3, 0.5, -0.8], '#fff1d0', 0.9);

  return { ...cs, ...lensAt(t, cs), t, w, outside: true };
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

// captions: one or two words at a time, revealed word by word (not over the card: it says it)
const NO_CAP = new Set(['card', 'rematch']);
const FUNC = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'your', 'his', 'he', 'you', 'and', 'so', 'but', 'by', 'it', 'is', 'for', 'then', 'this', 'that', 'we', 'had', 'with', 'one', 'up', "don't", 'how', 'was', 'were', 'did', 'went', "wasn't", "he'll", 'him', 'what', 'still', 'there', 'than', 'too']);
const groups = [];
for (const c of tl.chunks) {
  if (NO_CAP.has(c.key)) continue;
  const ws = c.words.map((w) => ({ ...w, w: w.w.toLowerCase() }));
  for (let i = 0; i < ws.length; i++) {
    const grp = [ws[i]];
    const bare = ws[i].w.replace(/[^a-z0-9'"]/g, '');
    if (FUNC.has(bare) && i + 1 < ws.length && !/[,.:]$/.test(ws[i].w)) grp.push(ws[++i]);
    groups.push({ words: grp, t0: grp[0].t, chunkEnd: c.end });
  }
}
groups.forEach((gr, i) => { const nx = groups[i + 1]; gr.t1 = nx ? Math.min(nx.t0, gr.chunkEnd + 0.35) : gr.chunkEnd + 0.6; });
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes' };
const clean = (w) => { const b = w.replace(/[^a-z0-9'"\-.]/g, '').replace(/\.+$/, ''); return PROPER[b] ?? b; };
const HOT = /domino|marble|skateboard|rake|hose|sprinkler|tap|wrong|ladder|seesaw|bowling|higher|house|dog|inside|maths|left|envelope|soaking|wet|predicting|rematch|tomorrow|same|touch/i;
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
// stamps (folded time)
const STAMPS = [[TM - DUR + 0.06, -0.15, 'NEXT MORNING', '#ffd23f']];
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
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
function travel(t) {
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look];
    for (const c of [holmes, you]) if (c.root.visible) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
    if (dog.g.visible) ps.push(wpos(dog.head));
    for (const o of [ball.g, board, marble, duck]) if (o.visible) { o.updateMatrixWorld(true); ps.push([o.matrixWorld.elements[12], o.matrixWorld.elements[13], o.matrixWorld.elements[14]]); }
    ps.push(wpos(rake, [1.7, 0, 0]), wpos(ladder.g, [0, 1.7, 0]), wpos(doms[0], [0, DOM.h, 0]));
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
  const tt = fold(t);
  post.finish(gradeAt(tt, GRADE_KEYS, G));
  g.drawImage(renderer.domElement, 0, 0, W, H);
  drawStamp(tt); drawCaption(t);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 10); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { w: +fold(t).toFixed(2), holmes: r(wpos(holmes.root)), you: r(wpos(you.root)), hHead: r(hHead()), yHead: r(yHead()), eye: r(camera.position.toArray()), ball: r(ballP(fold(t))) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
  cues: { TOUCH, TIP0, MARB, CATCH_T, RUN0, DIVE0, GETUP0, STEP0, ROLL0, RHIT, FLIP0, FACE_T, FALL0, FALL1, BULGE0, BULGE1, SPR_ON, UP0, TRUN0, TAP_AT, TURN0, TURN1, BLAST, KNOCK, LADHIT, LAUNCH, TA, DOGUP, DOGGO, DOGIN, MATHS, RUNL0, RUNL1, TENT_T, SPLASH, DUCK_T, ASK_CUT, CUPDOWN, OPEN0, OPEN1, PULL1, TICKS, LOOKD, SHOWM, FOLD0, FOLD_TICK, POINT0, REDO0, TM, DUR, N_DOM, DOMT: Array.from({ length: N_DOM }, (_, i) => +tipT(i).toFixed(3)), CUTS },
};
window.__dbg = { seek, holmes, you, dog, nb, home, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, icon, worldTime: fold, cues: window.__film.cues };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
