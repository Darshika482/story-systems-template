// HOLMES vs. THE MACHINE, round 2: Watch the Coin.
// Every frame is seek(t), a pure function of time. A music hall. The Great Bellamy makes a gold coin vanish; Iris,
// upgraded to slow motion, replays it and finds it up his left sleeve: her first point. But while the whole hall
// watches the coin, his assistant is working the stalls: an empty watch chain, a purse string cut clean, and the only
// face in the room not looking at the stage. On the final trick Holmes stands and snatches the coin out of the air;
// every head turns to him, and his cane turns them on to her, her hand in a gentleman's pocket. Point to Holmes.
// "Now. Don't watch the coin." He flicks it up into the light; the film loops to the coin dropping into the
// magician's palm.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, poseBlend, walkParts } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post, makeShaft } from '../ep2/lib/look.js';
import { addPearls } from '../s2e1/lib/sets1.js';
import { buildHall, buildCoin, addEmptyChain, buildPurse, buildCordEnd, addGloves, addTailcoat, addTopHat, addGown, addPlume,
  buildWatch, buildCane, addIris, addMoustache, ROWS, AISLE_X, SEAT_H, STAGE_Y } from './lib/sets_hall.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const WT = (k, word, n = 0) => { const c = tl.chunks.find((x) => x.key === k); const ws = c.words.filter((x) => x.w.toLowerCase().replace(/[^a-z']/g, '') === word); if (!ws[n]) throw new Error('no word ' + word + ' in ' + k); return ws[n].t; };
const DUR = Math.round(tl.duration * 30) / 30;
// lip sync: each voice's loudness, 60 a second (audio/mouth.py)
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.hall = { ...PRESETS.night, sun: C_('#ffe0b0'), sunI: 0.1, hemiS: C_('#d8a888'), hemiG: C_('#3a1a1a'), hemiI: 0.95, fog: C_('#1a0c10'), fogN: 30, fogF: 120 };
const hall = buildHall(scene);
const beam = makeShaft(scene);

// ------------------------------------------------------------------ cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
holmes.parts.pipe.visible = false; holmes.parts.magnifier.visible = false;
const iris = addIris(holmes);
// fingers for the hand gestures: one up for "Stalling", three for "Three things"
const fingers = [];
for (const [dx, rz] of [[0, 0], [-0.017, 14], [0.017, -14]]) {
  const fj = new THREE.Group(); holmes.parts.armL.hand.add(fj); fj.position.set(dx, -0.118, 0.02); fj.rotation.z = deg(rz);
  const fm = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.05, 4, 10), holmes.parts.armL.hand.children[0].material); fm.position.y = -0.03; fm.castShadow = true; fj.add(fm);
  fj.visible = false; fingers.push(fj);
}
const P = (o) => { const c = buildPerson(o); scene.add(c.root); return c; };
const bellamy = P({ name: 'bellamy', style: 'suit', top: '#15151b', tie: '#f6f4ee', pants: '#15151b', skin: '#eec4a2', hair: '#1a1414', hairStyle: 'short', h: 1.02, shoes: '#0e0e10', browColor: '#1a1414' });
addTailcoat(bellamy); addTopHat(bellamy); addMoustache(bellamy, '#1a1414'); addGloves(bellamy);
const asst = P({ name: 'assistant', style: 'shirt', top: '#c41e2c', top2: '#c41e2c', pants: '#c41e2c', skin: '#f2cdb0', hair: '#8a2c1a', hairStyle: 'bun', h: 0.95, lipstick: true, shoes: '#2a0a10', browColor: '#6a2010' });
addGown(asst); addPlume(asst); addGloves(asst, '#f6f4ee');
const v1 = P({ name: 'v1', style: 'suit', top: '#3a3a46', tie: '#7a1a2a', pants: '#2a2a34', skin: '#e8c0a0', hair: '#9a9490', hairStyle: 'short', mustache: true, h: 1.0, browColor: '#7a746e' });
const chain = addEmptyChain(v1);
const v2 = P({ name: 'v2', style: 'shirt', top: '#5a3a74', top2: '#e8dcc8', pants: '#4a2e62', skin: '#f0cdb4', hair: '#d8c8a8', hairStyle: 'bun', h: 0.92, browColor: '#a89878' });
addPearls(v2);
const v3 = P({ name: 'v3', style: 'coat', coat: '#4a4a3a', top: '#4a4a3a', pants: '#2e2e26', skin: '#e2b896', hair: '#3a2a1a', hairStyle: 'short', h: 1.0, browColor: '#2a1a10' });
const purse = buildPurse(v2.parts.pelvis); purse.position.set(0, 0.06, 0.26); purse.rotation.y = deg(15);
const cordEnd = buildCordEnd(v2.parts.armL.wrist); cordEnd.position.set(0, -0.01, 0.02);
// the audience: plain folk in their Sunday best, row by row
const EXTRA_COLS = [['#5a4a3a', '#2a3a5a'], ['#3a5a4a', '#6a2a3a'], ['#7a6a5a', '#3a3a3a'], ['#2a3a4a', '#8a6a3a'], ['#6a3a2a', '#2a2a2a'], ['#4a5a6a', '#5a4a6a']];
const HAIRS = ['#2a1a10', '#5a3a20', '#9a8a70', '#1a1414', '#7a4a2a', '#c8b898'];
const EXTRA_SEATS = [[2.17, 0], [1.55, 0], [0.93, 0], [0.31, 0], [-0.31, 0], [1.55, 1], [0.93, 1], [0.31, 1], [-0.31, 1], [-0.93, 1], [-1.55, 1], [-2.17, 2], [-0.93, 2], [0.31, 2], [1.55, 2], [-1.55, 3], [0.93, 3]];
const extras = EXTRA_SEATS.map(([x, r], i) => {
  const lady = i % 3 === 1;
  const [a, b] = EXTRA_COLS[i % EXTRA_COLS.length];
  const c = P({ name: 'x' + i, style: lady ? 'shirt' : (i % 2 ? 'coat' : 'suit'), coat: a, top: a, top2: '#e8dcc8', tie: b, pants: lady ? a : '#2a2a30', skin: ['#f0cdb4', '#e2b08c', '#c89070', '#f2d4bc'][i % 4], hair: HAIRS[i % HAIRS.length], hairStyle: lady ? 'bun' : (i % 4 === 0 ? 'bald' : 'short'), mustache: !lady && i % 3 === 0, h: lady ? 0.92 : 0.98 + 0.04 * ((i * 7) % 3) / 2, glasses: i % 5 === 3 });
  return { c, seat: [x, 0, ROWS[r] - 0.06], row: r, stagger: ((i * 0.37) % 1) * 0.35, clap: i % 2 === 0 };
});
const PEOPLE = [holmes, bellamy, asst, v1, v2, v3, ...extras.map((e) => e.c)];
const FACES = [holmes, bellamy, asst, v1, v2, v3, ...extras.map((e) => e.c)];

const BASEX = {
  show: { eye: [4.0, 5.6], brow: [21, -3, 21, -3], mouth: 'grin' },
  showT: { eye: [4.0, 5.6], brow: [22, -3, 22, -3], mouth: 'open' },
  slyB: { eye: [4.0, 3.4], brow: [15, 6, 20, -2], mouth: 'smirk' },
  watch: { eye: [4.0, 5.2], brow: [17, 0, 17, 0], mouth: 'smile' },
  rapt: { eye: [4.2, 5.6], brow: [19, -2, 19, -2], mouth: 'smile' },
  sweet: { eye: [4.0, 3.6], brow: [17, 2, 17, 2], mouth: 'smile' },
  caught: { eye: [5.0, 6.8], brow: [23, -2, 23, -2], mouth: 'open', sclera: true },
  gasp: { eye: [5.0, 6.8], brow: [23, -2, 23, -2], mouth: 'open', sclera: true },
  clapX: { eye: [4.0, 3.0], brow: [18, -1, 18, -1], mouth: 'grin' },
};
for (const c of PEOPLE) if (c !== holmes) Object.assign(c.exprs, BASEX);
Object.assign(holmes.exprs, { hBrow: { eye: [4.0, 3.2], brow: [[15, 4], [26, -4]], mouth: 'flat', tilt: -3 } });
patchRim(scene);
const prac = new Practicals(scene, 6);

const coin = buildCoin(scene); coin.matrixAutoUpdate = false;
const watch = buildWatch(scene); watch.matrixAutoUpdate = false;
const cane = buildCane(scene); cane.matrixAutoUpdate = false;

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function placeAt(obj, pos, rot = [0, 0, 0], sc = 1) { _e.set(...rot); _q.setFromEuler(_e); obj.matrix.compose(_v.set(...pos), _q, _s.set(sc, sc, sc)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true); }
const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
function placeAlong(obj, from, to) {     // the object's +y from `from` toward `to`
  _d.set(...sub3(to, from)).normalize(); _q.setFromUnitVectors(_up, _d);
  obj.matrix.compose(_v.set(...from), _q, _s.set(1, 1, 1)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true);
}
function applyAny(c, P_) { if (P_._blend) { const [A, B, k] = P_._blend; poseBlend(c, A, B, k); } else applyPose(c, P_); }
function poseSeq(c, t, segs, bl = 0.3) {
  let i = 0;
  while (i < segs.length - 1 && t >= segs[i + 1][0]) i++;
  const P_ = segs[i][1](t);
  const b = segs[i][2] ?? bl;
  if (i > 0 && b > 0 && t < segs[i][0] + b) {
    const Pp = segs[i - 1][1](t);
    poseBlend(c, Pp, P_, ease.sineInOut((t - segs[i][0]) / b)); return P_;
  }
  applyAny(c, P_);
  return P_;
}
const breathe = (t, k = 1) => 1.5 * Math.sin(t * 2.1) * k;
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const speaking = (t, who) => tl.chunks.find((c) => c.who === who && t >= c.start && t <= c.end);
function irisLevel(t) { const c = speaking(t, 'iris'); return c ? 0.45 + 0.55 * venv('iris', t) : 0; }
function toRoot(p, pos, yaw) {
  const dx = p[0] - pos[0], dz = p[2] - pos[2], a = deg(yaw);
  return [dx * Math.cos(a) - dz * Math.sin(a), p[1] - (pos[1] ?? 0), dx * Math.sin(a) + dz * Math.cos(a)];
}
// a head turned to look at a point: [pitch, yaw] in degrees for a character at `from` (its head), facing `yaw`
function lookAngles(from, to, yaw) {
  const d = sub3(to, from), h = Math.hypot(d[0], d[2]);
  let y = Math.atan2(d[0], d[2]) * 180 / Math.PI - yaw;
  while (y > 180) y -= 360; while (y < -180) y += 360;
  return [Math.atan2(-d[1], h) * 180 / Math.PI, y];
}

// ------------------------------------------------------------------ beat times
// the final trick (story time): the coin goes up; Holmes stands and catches it; every head turns to him, then to her
const FLIP = TE('final') + 0.12, CATCH = FLIP + 0.9, RISE = FLIP + 0.22;
const PNT = WT('everyone', 'watching') - 0.3, GASP = TE('everyone') + 0.1;
// the cold open: the final trick in slow motion, a freeze on the coin, a freeze on the hall, a rewind
const CO1 = WT('watch', 'coin') + 0.28, FREEZE = WT('cold1', 'watching') - 0.05, FRZ2 = T('cold2') - 0.12;
const REWIND = TE('dare') + 0.12, INTRO = T('intro') - 0.15;
const COLD_SLOW = 0.05, FROZEN = FLIP + COLD_SLOW * (FREEZE - CO1);
// the vanish, and Iris's replay of it
const UPG = T('upg') - 0.15, LUCKY = T('lucky') - 0.12, GONE = T('gone') - 0.15;
const INHAND = WT('gone', 'hand') - 0.55, VAN = WT('gone', 'now') + 0.05, SPREAD = WT('gone', "it's") - 0.12;
const REPLAY0 = T('replay') - 0.12, SLEEVE0 = T('sleeve') - 0.12, CORRECT = T('correct') - 0.12;
const RP0 = VAN - 0.55, RP1 = VAN + 0.26;
const POINTM = WT('sleeve', 'point'), TURN = WT('correct', 'you') - 0.1;
const ONCE = T('once') - 0.15, PRODUCE = WT('once', 'more') - 0.05;
const REPEAT = T('repeat') - 0.15, STALL = T('stall') - 0.15, THREEF = T('three') - 0.12;
const C1 = T('c1') - 0.12, C2 = T('c2') - 0.12, C3 = T('c3') - 0.12;
const SMILE = T('smile') - 0.15, JOB = T('job') - 0.12, FINAL = T('final') - 0.15;
const USED = T('used') - 0.15, USING = T('using') - 0.12, POINTT = WT('point', 'point');
const FOUND = T('found') - 0.12, SODID = T('sodid') - 0.12, DONT = T('dont') - 0.14, FLICK = WT('dont', 'coin') + 0.04;
// the assistant moves from the front row's end to the second row's while Holmes says "Correct"
const WALK0 = T('correct') + 0.6, WALK1 = WALK0 + 1.6;
function storyT(t) {
  if (t < CO1) return FLIP - CO1 + t;
  if (t < FREEZE) return FLIP + COLD_SLOW * (t - CO1);
  if (t < REWIND) return FROZEN;
  if (t < INTRO) return lerp(FROZEN, FLIP - 2.6, ease.quadIn(ramp(t, REWIND, INTRO - 0.04)));
  if (t >= REPLAY0 && t < CORRECT) return t < SLEEVE0 ? lerp(RP0, RP1, ease.sineInOut(ramp(t, REPLAY0 + 0.1, SLEEVE0 - 0.1))) : RP1;
  return t;
}
const inReplay = (t) => t >= REPLAY0 && t < CORRECT;

// ------------------------------------------------------------------ places
const SIT = (pos, yaw, seat, x = {}) => ({ pos, yaw, seat, hipL: [-88, 0, 6], hipR: [-88, 0, -6], kneeL: 86, kneeR: 90, ankleL: -4, ankleR: -4, chest: [4, 0, 0], ...x });
const lapL = { ik: [0.13, 0.62, 0.34], pole: [0.8, -0.2, -0.4] }, lapR = { ik: [-0.13, 0.62, 0.34], pole: [-0.8, -0.2, -0.4] };
const H_SEAT = [-0.93, 0, ROWS[0] - 0.06], V1_SEAT = [-2.17, 0, ROWS[0] - 0.06], V2_SEAT = [-1.55, 0, ROWS[0] - 0.06], V3_SEAT = [-2.17, 0, ROWS[1] - 0.06];
const B_POS = [0, STAGE_Y, 1.6];
const A_POS0 = [AISLE_X + 0.05, 0, ROWS[0] - 0.05], A_POS1 = [AISLE_X - 0.02, 0, ROWS[1] + 0.02];
// fixed points the eyes go to (so no pose depends on another's pose this frame): Holmes standing, the assistant caught
const H_HEAD_UP = [-0.93, 1.72, -0.84], A_HEAD = [A_POS1[0] + 0.12, 1.32, A_POS1[2]];

// ------------------------------------------------------------------ Holmes
const HCHUNKS = tl.chunks.filter((c) => c.who === 'holmes');
const holmesVoice = (t) => HCHUNKS.find((c) => t >= c.start - 0.05 && t <= c.end + 0.05);
const NODS = HCHUNKS.flatMap((c) => c.words.filter((w) => w.w.replace(/[^A-Za-z]/g, '').length >= 4).map((w) => w.t));
const nod = (t) => NODS.reduce((s, w) => s + Math.exp(-(((t - w - 0.1) / 0.11) ** 2)), 0);
function talkExpr(base, open, lift, side = 0) {
  const lv = Math.round(clamp(open, 0, 1) * 6), name = `${base}~${lv}~${lift}~${side}`;
  if (!holmes.exprs[name]) {
    const B = holmes.exprs[base];
    holmes.exprs[name] = { ...B, mouth: 'talk', open: lv / 6, side, brow: B.brow.map(([e, tl_]) => [e + 3.5 * lift, tl_ - 1.5 * lift]) };
  }
  return name;
}
const stressNear = (t) => NODS.some((w) => t > w - 0.06 && t < w + 0.3);
const speakW = (t) => HCHUNKS.reduce((m, c) => Math.max(m, bump(t, c.start - 0.3, c.end + 0.45, 0.3)), 0);
const beat = (t) => NODS.reduce((s_, w) => s_ + (t > w - 0.05 ? Math.exp(-(t - w + 0.05) * 7) * Math.min(1, (t - w + 0.05) / 0.06) : 0), 0);
function holmesFace(t, quiet) {
  const c = holmesVoice(t);
  if (!c) return quiet;
  const base = quiet === 'hBrow' ? 'deducing' : quiet;
  const o = Math.max(venv('holmes', t + 0.03), 0.85 * venv('holmes', t - 0.02));
  return talkExpr(base, o, stressNear(t) ? 1 : 0, base === 'smug' || base === 'deducing' ? 1.2 : 0);
}
function talkHand(t, rest) {
  const w = speakW(t); if (w <= 0) return rest;
  const b = Math.min(beat(t), 1.2);
  const g_ = [0.11 + 0.03 * Math.sin(t * 1.7), 0.86 - 0.045 * b + 0.015 * Math.sin(t * 2.9), 0.46 + 0.02 * b];
  return lerp3(rest, g_, w);
}
const caneRest = { ik: [-0.2, 0.74, 0.42], pole: [-0.8, -0.4, -0.3] };
const STAGE_EYE = [0, 2.3, 1.5];
const H_STAND = [-0.93, 0, -0.84];
let STAND_YAW = -120;     // turned to the aisle behind him, at the cane point
const holmesSegs = [
  [-99, (t) => {
    // seated, the cane upright between his knees. Watching the stage, bored; from "Correct" on, watching the room
    const hd = [-0.93, 1.25, -0.98];
    const [sp, sy] = lookAngles(hd, STAGE_EYE, 0);
    const room = Math.max(bump(t, TURN, STALL + 0.1, 0.6), bump(t, C3 - 0.3, JOB - 0.05, 0.5));
    const wave = bump(t, LUCKY - 0.05, TE('lucky') + 0.35, 0.25);
    const fin = bump(t, STALL - 0.05, THREEF - 0.02, 0.22), thr = bump(t, THREEF - 0.02, C1 + 0.4, 0.22);
    const brow = t >= JOB - 0.25 && t < FINAL;
    const quiet = brow ? 'hBrow' : t < CORRECT ? 'bored' : t < FINAL ? 'deducing' : 'smug';
    const ex = holmesFace(t, quiet);
    const ny = 7 * nod(t) + 3 * venv('holmes', t);
    const sway = speakW(t) * (2.5 * Math.sin(t * 2.2) + 1.5 * Math.sin(t * 3.7));
    const restL = [0.15, 0.66, 0.36];
    const waveL = [0.18 + 0.03 * Math.sin((t - LUCKY) * 9), 0.92, 0.4];
    const finL = [0.17, 1.08, 0.36], thrL = [0.17, 1.06, 0.38];
    const armL = { ik: lerp3(lerp3(lerp3(talkHand(t, restL), waveL, wave), finL, fin), thrL, thr), pole: [0.8, -0.2, -0.4] };
    const pitch = lerp(sp + 4, 10, room) + ny - 5 * Math.max(fin, thr);
    const yaw = lerp(sy, -42, room) + sway;
    return SIT(H_SEAT, 0, SEAT_H, { expr: ex, head: [pitch, yaw, 0.6 * sway - 4 * room], chest: [4 + breathe(t) + 4 * Math.max(fin, thr), lerp(0, -10, room), 0],
      armR: caneRest, armL, wristL: [0, -70 * thr, 0] });
  }],
  [RISE, (t) => {
    // up out of his seat, the left hand up for the coin; then turned to the aisle, the cane out at her
    const up = ez(t, RISE, RISE + 0.45, ease.cubicOut);
    const reach = ez(t, RISE + 0.1, CATCH - 0.06, ease.cubicOut), down = ez(t, CATCH + 0.12, CATCH + 0.6, ease.cubicInOut);
    const turn = ez(t, PNT - 0.5, PNT + 0.1, ease.cubicInOut);
    const pt = ez(t, PNT - 0.25, PNT + 0.2, ease.cubicOut);
    const yaw = lerp(0, STAND_YAW, turn);
    const handUp = [0.16, 1.92, 0.3], fist = [0.14, 1.12, 0.3];
    const L = lerp3(lerp3([0.15, 0.95, 0.3], handUp, reach), fist, down);
    // the cane: the right hand out at shoulder height toward her
    const tgt = add3(A_HEAD, [0, -0.2, 0]);
    const hr = toRoot(tgt, H_STAND, yaw), dl = Math.hypot(...sub3(hr, [-0.18, 1.42, 0]));
    const outR = add3([-0.18, 1.42, 0], sub3(hr, [-0.18, 1.42, 0]), 0.5 / dl);
    const R = lerp3([-0.2, 1.0, 0.25], outR, pt);
    const watchH = lookAngles([-0.93, 1.62, -0.84], tgt, yaw);
    const ex = holmesFace(t, t < PNT ? 'deducing' : 'smug');
    return { _blend: [SIT(H_SEAT, 0, SEAT_H, { expr: ex, armR: caneRest, armL: { ik: L, pole: [0.8, -0.2, -0.4] }, head: [-20, 10, 0] }),
      { pos: H_STAND, yaw, expr: ex, chest: [2 - 4 * reach * (1 - down), 0, 0], head: [lerp(-35 * reach * (1 - down), watchH[0], pt), lerp(18 * reach * (1 - down), clamp(watchH[1], -40, 40), pt), 0], kneeL: 4, kneeR: 4,
        armL: { ik: L, pole: [0.9, -0.1, -0.3] }, armR: { ik: R, pole: [-0.8, -0.3, -0.4] } }, up] };
  }, 0],
  [USING - 0.5, (t) => {
    // back in his seat; the coin walked across his knuckles; held up; then to us, and flicked up into the light
    const walkC = bump(t, USING, POINTT + 0.2, 0.25);
    const hold = bump(t, SODID - 0.15, DONT + 0.1, 0.25);
    const tous = ez(t, DONT - 0.1, DONT + 0.35, ease.cubicInOut);
    const lift = ez(t, DONT + 0.1, FLICK - 0.08, ease.cubicOut), flick = ez(t, FLICK - 0.08, FLICK + 0.1, ease.quadIn), drop = ez(t, FLICK + 0.15, FLICK + 0.6);
    let hand = talkHand(t, [0.15, 0.7, 0.36]);
    hand = lerp3(hand, [0.1, 0.92, 0.42], walkC);
    hand = lerp3(hand, [0.04, 1.2, 0.42], hold);
    hand = lerp3(hand, [0.06, 1.04, 0.42], lift); hand = lerp3(hand, [0.08, 1.12, 0.44], flick); hand = lerp3(hand, [0.14, 0.86, 0.4], drop);
    const [sp] = lookAngles([-0.93, 1.25, -0.98], STAGE_EYE, 0);
    const look = Math.max(walkC, 0.6 * hold);
    const quiet = t > FOUND ? 'smug' : 'deducing';
    return SIT(H_SEAT, 0, SEAT_H, { expr: holmesFace(t, quiet), head: [lerp(sp + 6, 14, look) * (1 - tous) + 7 * nod(t) + 2 * venv('holmes', t) - 3 * tous - 6 * hold, lerp(-6, 6, look) * (1 - tous) - 3 * tous, 3 * tous], chest: [4 + breathe(t) + 4 * tous, 0, 0],
      armR: caneRest, armL: { ik: hand, pole: [0.8, -0.3, -0.4] }, wristL: [0, deg(0), walkC * 25 * Math.sin((t - USING) * 7)] });
  }, 0.5],
];

// ------------------------------------------------------------------ the Great Bellamy (standing on stage, facing us)
const BCHUNKS = tl.chunks.filter((c) => c.who === 'bellamy');
const bTalk = (t) => BCHUNKS.some((c) => t >= c.start && t <= c.end + 0.05);
const bellSegs = [
  [-99, (t, real) => {
    // the coin in his right hand; "the coin is in my hand": into the left; "and now...": the left closes, the coin
    // slides up the sleeve; "it's gone!": both arms wide. "Once more!": the coin back in his right. The final trick:
    // a little toss, then the flip
    const show = 1 - bump(t, INHAND - 0.3, ONCE + 0.6, 0.3);
    const leftUp = bump(t, INHAND - 0.3, SPREAD + 0.05, 0.3);
    const spread = bump(t, SPREAD, ONCE + 0.45, 0.22), spread2 = bump(t, ONCE - 0.05, PRODUCE + 0.1, 0.15);
    const wide = Math.max(spread, spread2 * 0.8);
    const toss = bump(t, FLIP - 2.0, FLIP - 1.45, 0.2);
    const flip = ez(t, FLIP - 0.28, FLIP, ease.cubicIn) * (1 - ez(t, FLIP + 0.1, FLIP + 0.7));
    const after = ez(t, CATCH, CATCH + 0.4);
    const roll = Math.sin(t * 2.2) * bump(t, REPEAT, FINAL, 0.5);
    // the right hand, palm up with the coin, out in front at chest height
    let R = [-0.2 + 0.05 * roll, 1.34 + 0.04 * Math.sin(t * 1.6) - 0.06 * toss, 0.36];
    R = lerp3(R, [-0.3, 1.2, 0.3], 1 - show);
    R = lerp3(R, [-0.5, 1.58, 0.18], wide);
    R = lerp3(R, [-0.16, 1.66, 0.42], flip);
    R = lerp3(R, [-0.25, 1.05, 0.25], after);
    let L = [0.28, 1.08, 0.24];
    L = lerp3(L, [0.14, 1.36, 0.38], leftUp);
    L = lerp3(L, [0.5, 1.58, 0.18], wide);
    L = lerp3(L, [0.3, 1.25, 0.3], bump(t, FINAL - 0.1, FLIP, 0.3));
    const glance = bump(t, STALL - 0.3, STALL + 1.0, 0.3) + bump(t, C2, C3 + 1.0, 0.3);
    const ex = after > 0.3 ? 'caught' : glance > 0.5 ? 'slyB' : bTalk(real) && venv('bellamy', real) > 0.25 ? 'showT' : 'show';
    const look = after > 0 ? lookAngles(add3(B_POS, [0, 1.75, 0]), H_HEAD_UP, 180) : [8 - 10 * flip, 0];
    return { pos: B_POS, yaw: 180, expr: ex, head: [look[0] * (after > 0 ? after : 1) + (after > 0 ? 0 : 0) + 3 * Math.sin(t * 1.3), (after > 0 ? look[1] * after : 0) + 28 * glance, 0],
      chest: [-4 * wide - 3 * flip, 6 * roll, 0], kneeL: 4, kneeR: 6, hipL: [-2, 0, 3], hipR: [2, 0, -3],
      armR: { ik: R, pole: [-0.8, -0.6, -0.3] }, armL: { ik: L, pole: [0.8, -0.6, -0.3] }, wristR: [deg(0), 0, 0] };
  }],
];

// ------------------------------------------------------------------ the assistant
const aSegs = [
  [-99, (t) => {
    // in the aisle by the front row's end: hands folded, a sweet smile up at the stage; then along to the second row,
    // bent over a gentleman's coat, her gloved hand at his pocket; caught
    const walk = ramp(t, WALK0, WALK1);
    const at1 = t >= WALK1;
    const pos = lerp3(A_POS0, A_POS1, ease.sineInOut(walk));
    const moving = t > WALK0 && t < WALK1;
    const bend = at1 ? ez(t, WALK1, WALK1 + 0.6) : 0;
    const lift = ez(t, FLIP - 0.4, CATCH - 0.1, ease.cubicInOut);     // the watch comes out while the coin is in the air
    const caught = ez(t, PNT + 0.1, PNT + 0.35, ease.cubicOut);
    const pocket = toRoot(add3(wpos(v3.parts.pelvis, [-0.15, 0.06, 0.02]), [0, 0, 0]), pos, 90);
    const R = lerp3([-0.06, 0.98, 0.18], lerp3(pocket, add3(pocket, [0.02, 0.16, -0.06]), lift), bend);
    const L = at1 ? [0.12, 1.02, 0.2] : [0.06, 0.98, 0.2];
    const [lp, ly] = lookAngles(add3(pos, [0, 1.5, 0]), at1 ? [V3_SEAT[0] - 0.12, 0.62, V3_SEAT[2] + 0.05] : STAGE_EYE, 90);
    const [hp, hy] = lookAngles(add3(pos, [0, 1.45, 0]), H_HEAD_UP, 90);
    const ex = caught > 0.3 ? 'caught' : 'sweet';
    // while Iris clears her, she lifts her face to the stage, all innocence, hand still at the pocket
    const sm = bump(t, SMILE - 0.2, JOB + 0.2, 0.35);
    const [sp, sy] = lookAngles(add3(pos, [0, 1.48, 0]), STAGE_EYE, 90);
    const hp0 = lerp(clamp(lp, -30, 40), clamp(sp, -30, 30), sm), hy0 = lerp(clamp(ly, -70, 70), clamp(sy, -70, 70), sm);
    const base = moving
      ? { pos: [pos[0], 0, pos[2]], yaw: 180 + 5 * Math.sin(walk * 6), ...walkParts(walk * 6 * Math.PI, 'walk', 0.7) }
      : { pos: [pos[0], 0, pos[2]], yaw: 90, kneeL: 6, kneeR: 10, hipL: [-6 * bend, 0, 3], hipR: [-12 * bend, 0, -3] };
    return { ...base, expr: ex, head: [lerp(hp0, hp, caught) + 2 * Math.sin(t * 1.7), lerp(hy0, clamp(hy, -75, 75), caught), 0],
      chest: [18 * bend * (1 - 0.5 * caught) * (1 - 0.45 * sm), -10 * sm, 0],
      armR: moving ? { sh: [10, 0, -8], el: -20 } : { ik: R, pole: [-0.7, -0.4, -0.3] }, armL: moving ? { sh: [-10, 0, 8], el: -20 } : { ik: L, pole: [0.7, -0.4, -0.3] } };
  }],
];

// ------------------------------------------------------------------ the audience: everyone watches the coin; then Holmes; then her
let COIN_W = [0, 2, 1.5];
function crowdTarget(t, stagger) {
  if (t >= PNT + 0.1 + stagger) return A_HEAD;
  if (t >= CATCH + 0.08 + stagger) return H_HEAD_UP;
  return COIN_W;
}
const CLAP0 = SPREAD + 0.25, CLAP1 = ONCE + 0.2;
function sitter(c, seat, t, stagger, clap, rest = {}) {
  const hd = add3(seat, [0, 1.22, 0.06]);
  const tgt = crowdTarget(t, stagger);
  const k = t >= PNT + 0.1 + stagger ? ez(t, PNT + 0.1 + stagger, PNT + 0.45 + stagger) : t >= CATCH + 0.08 + stagger ? ez(t, CATCH + 0.08 + stagger, CATCH + 0.4 + stagger) : 1;
  const prev = t >= PNT + 0.1 + stagger ? H_HEAD_UP : COIN_W;
  const [p0, y0] = lookAngles(hd, prev, 0), [p1, y1] = lookAngles(hd, tgt, 0);
  const pitch = lerp(p0, p1, k), yaw = lerp(y0, y1, k);
  const hy = clamp(yaw, -70, 70), cy = clamp(yaw - hy, -30, 30);
  const cl = clap ? bump(t, CLAP0 + stagger * 0.5, CLAP1, 0.2) : 0;
  const hit = 0.5 + 0.5 * Math.sin((t - CLAP0) * 2 * Math.PI * 3.2);
  const gasp = t >= GASP - 0.2 + stagger * 0.5 && t < USED + 1.5;
  const ex = gasp ? 'gasp' : cl > 0.4 ? 'clapX' : t >= CATCH + 0.2 && t < USED + 1.5 ? 'caught' : 'rapt';
  return SIT(seat, 0, SEAT_H, { expr: ex, head: [clamp(pitch, -35, 35), hy, 0], chest: [4 + breathe(t + stagger * 5, 0.6), cy, 0],
    armL: cl > 0 ? { ik: lerp3(lapL.ik, [0.03 + 0.06 * hit, 1.0, 0.3], cl), pole: [0.8, -0.3, -0.4] } : lapL,
    armR: cl > 0 ? { ik: lerp3(lapR.ik, [-0.03 - 0.06 * hit, 1.0, 0.3], cl), pole: [-0.8, -0.3, -0.4] } : lapR, ...rest });
}

// ------------------------------------------------------------------ the coin
// returns { p, rot, vis } in story time
const COIN_FLY = {};
function coinAt(t) {
  const handR = () => wpos(bellamy.parts.armR.hand, [0.0, -0.1, 0.03]);
  const handL = () => wpos(bellamy.parts.armL.hand, [0.0, -0.1, 0.03]);
  if (t < INHAND) return { p: handR(), rot: [0.3, t, 0] };
  if (t < VAN) return { p: handL(), rot: [0.3, t, 0] };
  if (t < VAN + 0.3) {     // up the sleeve: from the palm to the cuff
    const u = ease.sineInOut(ramp(t, VAN, VAN + 0.3));
    return { p: lerp3(handL(), wpos(bellamy.parts.armL.wrist, [0, 0.0, 0.035]), u), rot: [0.3 + 1.2 * u, 0, 0] };
  }
  if (t < PRODUCE) return { p: wpos(bellamy.parts.armL.wrist, [0, 0.0, 0.035]), rot: [1.5, 0, 0], vis: t <= RP1 + 0.01 };
  if (t < FLIP) {
    const hp = handR();
    const toss = ramp(t, FLIP - 1.95, FLIP - 1.5);       // a little toss up and back into the palm
    return { p: add3(hp, [0, 0.32 * Math.sin(Math.PI * toss), 0]), rot: [t * 14 * (toss > 0 && toss < 1 ? 1 : 0), 0, 0] };
  }
  if (t < CATCH) {         // the flip: a high arc out over the front row, into Holmes's left hand
    const u = ramp(t, FLIP, CATCH);
    const a = COIN_FLY.from, b = COIN_FLY.to;
    const p = lerp3(a, b, u); p[1] += 1.05 * Math.sin(Math.PI * u);
    return { p, rot: [t * 30, 0.4, 0] };
  }
  const hh = () => wpos(holmes.parts.armL.hand, [0.0, -0.1, 0.035]);
  if (t < USING) return { p: hh(), rot: [0, 0, 0], vis: true };
  if (t < FLICK) {
    const walk = bump(t, USING, POINTT + 0.2, 0.25);
    if (walk > 0.5) {      // over the knuckles: rolling from one side of the hand to the other
      const ph = (t - USING) * 2.4, s_ = Math.sin(ph * Math.PI);
      return { p: wpos(holmes.parts.armL.hand, [0.022 * s_, -0.07, 0.03]), rot: [Math.PI / 2, ph * Math.PI, 0] };
    }
    const held = bump(t, SODID - 0.15, DONT + 0.1, 0.25) > 0.5 || t > DONT;
    return { p: wpos(holmes.parts.armL.hand, held ? [0.0, -0.135, 0.03] : [0, -0.1, 0.035]), rot: held ? [Math.PI / 2, 0, 0] : [0, 0, 0] };
  }
  // flicked straight up, spinning, out of the top of the frame
  const u = t - FLICK;
  return { p: add3(COIN_FLY.flick, [0.16 * u, 3.4 * u - 1.2 * u * u, 0.05 * u]), rot: [t * 26, 0.3, 0] };
}

// ------------------------------------------------------------------ camera
const ev = (v) => (typeof v === 'function' ? v() : v);
const S_ = ease.sineInOut;
const near = (p, o) => () => add3(ev(p), o);
const LENS = () => iris.world();
// an offset in Holmes's own frame (seated he faces +z; standing he has turned to the aisle)
const nearLens = (o) => () => { const a = holmes.root.rotation.y, c = Math.cos(a), sn = Math.sin(a); return add3(LENS(), [o[0] * c + o[2] * sn, o[1], -o[0] * sn + o[2] * c]); };
const BLH = () => wpos(bellamy.parts.armL.wrist, [0, -0.04, 0]);
const CHAINP = () => wpos(v1.parts.chest, [-0.02, 1.13 - 0.93, 0.13]);
const PURSEP = () => wpos(purse, [0.02, 0.08, 0.03]);
const COINP = () => COIN_W;
const WIDE = [{ eye: [-1.3, 3.45, 2.45], look: [-1.82, 0.95, -1.75], fov: 55, ap: 0 }, { eye: [-1.3, 3.43, 2.36], look: [-1.82, 0.95, -1.75], fov: 54, ap: 0 }];
const HMCU = (dy = 0) => [{ eye: [-0.76, 1.445 + dy, 0.12], look: [-0.92, 1.265 + dy, -0.96], fov: 38, ap: 1.0 }, { eye: [-0.77, 1.445 + dy, 0.05], look: [-0.92, 1.265 + dy, -0.96], fov: 37, ap: 1.0 }];
const BELL = [{ eye: [-0.45, 1.6, -2.1], look: [0.0, 2.1, 1.6], fov: 27, ap: 0.6 }, { eye: [-0.45, 1.6, -2.0], look: [0.0, 2.11, 1.6], fov: 26, ap: 0.6 }];
const SHOTS = [
  // COLD OPEN. the magician from the front row, looking up: the coin drops into his glove; "Watch the coin!"; the flip
  [0, { eye: [0.3, 1.5, -0.55], look: [-0.08, 2.2, 1.6], fov: 35, ap: 0.4 }, { eye: [0.3, 1.5, -0.45], look: [-0.08, 2.22, 1.6], fov: 34, ap: 0.4 }],
  // freeze: punch in on the coin in the light
  [FREEZE, { eye: near(COINP, [0.35, -0.9, -2.3]), look: near(COINP, [0, -0.28, 0]), fov: 30, ap: 0.4 }, { eye: near(COINP, [0.33, -0.86, -2.15]), look: near(COINP, [0, -0.28, 0]), fov: 29, ap: 0.4 }],
  // still frozen: the whole hall from the stage, every face up at the coin. Somewhere in it, a theft
  [FRZ2, ...WIDE],
  // rewind: back on the magician
  [REWIND, { eye: [0.3, 1.5, -0.45], look: [-0.08, 2.22, 1.6], fov: 34, ap: 0.4 }, { eye: [0.3, 1.5, -0.55], look: [-0.08, 2.2, 1.6], fov: 35, ap: 0.4 }],
  // INTRO. a minute earlier: Holmes in the front stalls, bored
  [INTRO, { eye: [-0.76, 1.47, 0.12], look: [-0.92, 1.3, -0.96], fov: 46, ap: 1.0 }, { eye: [-0.77, 1.47, 0.05], look: [-0.92, 1.3, -0.96], fov: 44, ap: 1.0 }],
  // "I've been upgraded": the lens on his lapel
  [UPG, { eye: near(LENS, [-0.12, 0.1, 0.56]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 29, ap: 1.4 }, { eye: near(LENS, [-0.11, 0.09, 0.5]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 28, ap: 1.4 }],
  // "Lucky you."
  [LUCKY, ...HMCU(0.01)],
  // the vanish: the magician from the stalls
  [GONE, ...BELL],
  // Iris's replay: close on his left hand and cuff
  [REPLAY0, { eye: near(BLH, [0.3, -0.3, -0.95]), look: near(BLH, [0.0, -0.03, 0]), fov: 16, ap: 1.2 }, { eye: near(BLH, [0.28, -0.28, -0.88]), look: near(BLH, [0.0, -0.03, 0]), fov: 15.5, ap: 1.2 }],
  // "Correct. You watched the coin.": Holmes; his head turns away from the stage
  [CORRECT, ...HMCU()],
  // "Once more!"
  [ONCE, ...BELL],
  // "repeated the trick three times": wider, room for her readout
  [REPEAT, { eye: [-0.5, 1.65, -2.5], look: [0.0, 2.0, 1.6], fov: 36, ap: 0.6 }, { eye: [-0.5, 1.65, -2.4], look: [0.0, 2.0, 1.6], fov: 35, ap: 0.6 }],
  // "Stalling.": Holmes leans in, a finger up; "Three things."
  [STALL, ...HMCU(0.008)],
  // clue 1: the empty chain
  [C1, { eye: near(CHAINP, [0.22, 0.12, 0.85]), look: near(CHAINP, [0, 0.02, 0]), fov: 30, ap: 1.4 }, { eye: near(CHAINP, [0.21, 0.11, 0.78]), look: near(CHAINP, [0, 0.02, 0]), fov: 29, ap: 1.4 }],
  // clue 2: the cut purse string
  [C2, { eye: near(PURSEP, [0.26, 0.4, 0.62]), look: PURSEP, fov: 30, ap: 1.4 }, { eye: near(PURSEP, [0.24, 0.38, 0.57]), look: PURSEP, fov: 29, ap: 1.4 }],
  // clue 3: the hall from the stage: one face not looking up
  [C3, ...WIDE],
  // "The assistant? She is smiling.": her, bent over the gentleman
  [SMILE, { eye: [-1.9, 1.71, -0.88], look: [-2.6, 1.51, -1.93], fov: 32, ap: 1.0 }, { eye: [-1.92, 1.71, -0.94], look: [-2.6, 1.51, -1.93], fov: 30, ap: 1.0 }],
  // "That's her job."
  [JOB, ...HMCU()],
  // the final trick: the magician, the flip
  [FINAL, { eye: [0.3, 1.5, -0.55], look: [-0.08, 2.2, 1.6], fov: 35, ap: 0.4 }, { eye: [0.3, 1.5, -0.47], look: [-0.08, 2.22, 1.6], fov: 34, ap: 0.4 }],
  // the coin comes down; Holmes stands and catches it
  [FLIP + 0.22, { eye: [0.35, 1.62, 0.2], look: [-0.88, 1.55, -0.95], fov: 44, ap: 0.6 }, { eye: [0.33, 1.62, 0.15], look: [-0.88, 1.55, -0.95], fov: 43, ap: 0.6 }],
  // every head turns to him; then his cane turns them on to her
  [CATCH + 0.3, ...WIDE],
  // her, caught
  [GASP, { eye: [-1.84, 1.7, -0.92], look: [-2.58, 1.5, -1.93], fov: 32, ap: 1.0 }, { eye: [-1.86, 1.7, -0.97], look: [-2.58, 1.5, -1.93], fov: 30, ap: 1.0 }],
  // "You used his own trick."
  [USED, { eye: nearLens([-0.12, 0.1, 0.56]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 29, ap: 1.4 }, { eye: nearLens([-0.11, 0.09, 0.5]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 28, ap: 1.4 }],
  // "He was using it on you.": back in his seat, the coin over his knuckles
  [USING, ...HMCU(-0.04)],
  // "But I found the coin."
  [FOUND, { eye: near(LENS, [-0.12, 0.1, 0.56]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 29, ap: 1.4 }, { eye: near(LENS, [-0.11, 0.09, 0.5]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 28, ap: 1.4 }],
  // "So did I."
  [SODID, ...HMCU()],
  // "Now. Don't watch the coin.": straight down the lens
  [DONT, { eye: [-0.93, 1.36, -0.02], look: [-0.93, 1.26, -0.98], fov: 42, ap: 1.0 }, { eye: [-0.93, 1.36, -0.12], look: [-0.93, 1.26, -0.98], fov: 39, ap: 1.0 }],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A, B], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B, ease: S_ });
});
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 700);

// ------------------------------------------------------------------ light & grade
const G = {
  hall: { bloom: 0.42, thr: 0.82, expo: 1.1, sat: 1.08, con: 1.08, vig: 0.38, lift: [0.012, 0.006, 0.008], gain: [1.06, 1.0, 0.94], fade: 0, fadeCol: [0, 0, 0] },
};
function gradeFor(t) {
  let g = G.hall;
  if (t < FREEZE) g = { ...g, sat: 0.95, con: 1.12, vig: 0.46, fade: t < 0.16 ? 0.85 * (1 - ez(t, 0, 0.16)) : 0, fadeCol: [1, 1, 1] };     // slow motion (and the loop's white, going)
  else if (t < REWIND) {
    const f = 1 - ez(t, FREEZE, FREEZE + 0.22), f2 = t >= FRZ2 ? 1 - ez(t, FRZ2, FRZ2 + 0.16) : 0;
    g = { ...g, sat: 0.6, con: 1.16, vig: 0.5, fade: 0.85 * Math.max(f, f2 * 0.7), fadeCol: [1, 1, 1] };
  } else if (t < INTRO) g = { ...g, sat: 0.25, con: 1.2, vig: 0.6, lift: [0.03, 0.03, 0.05] };
  else if (t < INTRO + 0.25) g = { ...g, fade: 0.8 * (1 - ez(t, INTRO, INTRO + 0.25)), fadeCol: [1, 1, 1] };
  else if (inReplay(t)) {         // Iris's replay: blue-grey, a flash in and out
    const f = 1 - ez(t, REPLAY0, REPLAY0 + 0.18);
    g = { ...g, sat: 0.28, con: 1.14, vig: 0.5, lift: [0.0, 0.03, 0.06], gain: [0.86, 1.0, 1.12], fade: 0.7 * f, fadeCol: [0.6, 0.95, 1] };
  } else if (t >= CORRECT && t < CORRECT + 0.18) g = { ...g, fade: 0.6 * (1 - ez(t, CORRECT, CORRECT + 0.18)), fadeCol: [0.6, 0.95, 1] };
  else if (t > DUR - 0.18) g = { ...g, fade: 0.92 * ez(t, DUR - 0.18, DUR - 0.01), fadeCol: [1, 1, 1] };     // up into the light: white, and round again
  return g;
}

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function poseAll(tt, t) {
  poseSeq(bellamy, tt, bellSegs.map(([a, f, b]) => [a, (x) => f(x, t), b]));
  poseSeq(holmes, tt, holmesSegs);
  const cw = coinAt(tt); COIN_W = cw.p;
  poseSeq(v3, tt, [[-99, (x) => ({ ...sitter(v3, V3_SEAT, x, 0.12, false), armL: lapL, armR: lapR })]]);
  poseSeq(asst, tt, aSegs);
  poseSeq(v1, tt, [[-99, (x) => sitter(v1, V1_SEAT, x, 0.2, true)]]);
  poseSeq(v2, tt, [[-99, (x) => sitter(v2, V2_SEAT, x, 0.05, false, { armL: { ik: [0.06, 0.64, 0.3], pole: [0.8, -0.2, -0.4] }, armR: { ik: [-0.06, 0.64, 0.3], pole: [-0.8, -0.2, -0.4] } })]]);
  for (const e of extras) applyPose(e.c, sitter(e.c, e.seat, tt, e.stagger, e.clap));
  return cw;
}
function seek(t) {
  const tt = storyT(t);
  const cw = poseAll(tt, t);
  // fingers: one for "Stalling", three for "Three things"
  const fin = bump(tt, STALL - 0.05, THREEF - 0.02, 0.22) > 0.5, thr = bump(tt, THREEF - 0.02, C1 + 0.4, 0.22) > 0.5;
  fingers[0].visible = (fin || thr) && tt < FLIP; fingers[1].visible = fingers[2].visible = thr && tt < FLIP;
  // the coin
  const replayVis = inReplay(t);
  if (cw.vis === false && !replayVis) coin.visible = false;
  else placeAt(coin, cw.p, cw.rot);
  if (tt > FLICK && t > DUR - 0.02) coin.visible = false;
  // the watch: her hand, coming out of his pocket with it, the chain swinging
  if (tt > FLIP - 0.2 && tt < USING + 3) { const h = wpos(asst.parts.armR.hand, [0, -0.13, 0.02]); placeAt(watch, h, [deg(90) + 0.2 * Math.sin(tt * 5), 0, 0.15 * Math.sin(tt * 3.4)]); } else watch.visible = false;
  // the cane: upright between his knees; standing, out in his right hand at her
  const hh = wpos(holmes.parts.armR.hand, [0, -0.05, 0.0]);
  const out = tt > RISE ? ez(tt, PNT - 0.25, PNT + 0.2, ease.cubicOut) * (1 - ez(tt, USING - 0.5, USING, ease.cubicInOut)) : 0;
  let tip;
  if (tt < RISE || tt >= USING) tip = add3(H_SEAT, [-0.2, 0, 0.56]);
  else {
    const tgt = add3(A_HEAD, [0, -0.3, 0]), u = sub3(tgt, hh), d = Math.hypot(...u);
    const pt = add3(hh, u, 0.78 / d);
    const hang = add3(hh, [0.02, -0.8, 0.1]);
    tip = lerp3(hang, pt, out);
  }
  const dir = sub3(hh, tip);
  placeAlong(cane, tip, add3(hh, dir, 0.1));
  // Iris
  iris.at(tt >= FOUND && t < SODID ? 0.05 : 0.5 + 0.5 * irisLevel(t), 0.5 + 0.5 * irisLevel(t), 0);
  if (t >= INTRO && t < UPG + 0.2) {     // asleep until she speaks; she wakes with a stutter
    const on = t < UPG ? 0 : (Math.floor((t - UPG) * 22) % 3 === 0 && t < UPG + 0.18) ? 0.15 : ez(t, UPG, UPG + 0.2);
    iris.at(0.4 + 0.6 * on, on);
    if (on < 0.05) iris.glowM.color.setRGB(0.03, 0.05, 0.06);
  }
  // ---- camera
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  // ---- light: the follow spot on the magician, the footlights, the gas sconces, a warm fill over the stalls
  env.update(t, [[-1e6, 'hall'], [1e6, 'hall']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 2.5, 12), sunDir: [0.1, 0.9, -0.6] });
  const bh = headOf(bellamy, -0.5);
  prac.begin();
  prac.put(add3(bh, [0.2, 1.6, -1.4]), '#fff1d8', 2.4, 5.5, 1.2);
  prac.put([0, 1.1, 0.3], '#ffd49a', 1.2, 4.5, 1.4);
  prac.put([-1.4, 2.8, -1.4], '#ffcf98', 0.9, 5.5, 1.3);
  prac.put(hall.SCONCES[0], '#ffcf80', 0.5, 3.5, 1.6);
  prac.put([1.4, 2.6, -2.6], '#ffcf98', 0.5, 5, 1.4);
  if (!q.has('noiris')) prac.put(iris.world(), '#6ff4ff', (t >= INTRO && t < UPG ? 0 : 1) * (0.03 + 0.07 * irisLevel(t)), 0.4, 2);
  prac.end();
  const from = [0.4, 4.9, -5.6], to = add3(bh, [0, 0.3, 0]);
  beam.aim(from, sub3(to, from), 1.0, 1.0, Math.hypot(...sub3(to, from)) * 1.1, '#ffe6b8', 0.11);
  setRim(camera, [0.3, 0.6, 0.75], '#ffe2b8', 0.5);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
}
// the flip's path: from his hand at the flip to Holmes's left hand at the catch
{
  const bs = bellSegs.map(([a, f, b]) => [a, (x) => f(x, x), b]);
  poseSeq(bellamy, FLIP, bs); COIN_FLY.from = wpos(bellamy.parts.armR.hand, [0.0, -0.1, 0.03]);
  poseSeq(holmes, CATCH, holmesSegs); COIN_FLY.to = wpos(holmes.parts.armL.hand, [0.0, -0.1, 0.035]);
  poseSeq(holmes, FLICK, holmesSegs); COIN_FLY.flick = wpos(holmes.parts.armL.hand, [0.0, -0.135, 0.03]);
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

// ---- type
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', GREEN = '#3ee07a', NAVY = '#0e1424', ROSE = '#ff9ab0';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const SERIES = 'HOLMES vs. THE MACHINE';
const SUB = 'ROUND 2  ·  THE MUSIC HALL';
const BEATS = [
  [-9, null, null],
  [FREEZE, 'everyone is watching', 'watching'],
  [FRZ2, 'find the theft', 'theft'],
  [REWIND, null, null],
  [INTRO, 'round two', 'two'],
  [UPG, 'the AI got an upgrade', 'upgrade'],
  [GONE, null, null],
  [REPLAY0, 'slow-motion replay', 'replay'],
  [CORRECT, 'he watches the room', 'room'],
  [ONCE, null, null],
  [STALL, 'three clues', 'three'],
  [SMILE, null, null],
];
const topHidden = (t) => t < FREEZE || (t >= FLIP + 0.22 && t < CATCH + 0.3) || (t >= USED && t < USING);      // the lens close-up over the crowd
function drawTop(t) {
  if (topHidden(t)) return;
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [t0, head, hot] = BEATS[i];
  const gr = g.createLinearGradient(0, 0, 0, H * 0.2);
  gr.addColorStop(0, 'rgba(10,6,8,0.8)'); gr.addColorStop(0.6, 'rgba(10,6,8,0.38)'); gr.addColorStop(1, 'rgba(10,6,8,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.2);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 34);
  const live = t >= INTRO;
  const a = 'HOLMES', v = '  vs.  ', b = 'THE MACHINE';
  g.letterSpacing = `${4 * SCALE}px`;
  const BOX = live ? 52 * SCALE : 0, GAP = live ? 16 * SCALE : 0;
  const wa = g.measureText(a).width, wv = g.measureText(v).width, wb = g.measureText(b).width;
  let x = W / 2 - (wa + wv + wb + 2 * (BOX + GAP)) / 2; g.textAlign = 'left';
  g.fillStyle = Y; g.fillText(a, x, H * 0.04); x += wa;
  const digit = (n, col, x0, k) => {
    g.save(); g.translate(x0 + GAP / 2 + BOX / 2, H * 0.04); g.scale(k, k);
    g.fillStyle = col; g.beginPath(); g.roundRect(-BOX / 2, -BOX / 2, BOX, BOX, 10 * SCALE); g.fill();
    g.fillStyle = NAVY; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillText(n, 0, 2 * SCALE); g.restore();
  };
  if (live) digit(t >= POINTT ? '2' : '1', Y, x, Math.min(spring(t, t >= POINTT ? POINTT : INTRO, { freq: 3.4, damp: 0.45 }), 1.25)), x += BOX + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
  if (live) digit(t >= POINTM ? '1' : '0', CY, x - GAP, Math.min(spring(t, t >= POINTM ? POINTM : INTRO + 0.08, { freq: 3.4, damp: 0.45 }), 1.25)), x += BOX + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = CY; g.fillText(b, x, H * 0.04);
  g.letterSpacing = '0px'; g.textAlign = 'center';
  g.fillStyle = 'rgba(255,255,255,0.82)'; g.font = font(600, 24); spaced(SUB, W / 2, H * 0.064, 4);
  if (head) {
    const pop = Math.min(spring(t, Math.max(t0, 0.3), { freq: 3.2, damp: 0.55 }), 1.08);
    g.translate(W / 2, H * 0.108); g.scale(pop, pop);
    g.font = font(800, 72);
    const words = head.split(' ');
    const shown = words.map((w, k) => { const bb = w.replace(/[^a-z']/g, ''); const cap = k === 0 || /^(holmes|sherlock|i)$/.test(bb); return cap ? w.charAt(0).toUpperCase() + w.slice(1) : w; });
    const widths = shown.map((w) => g.measureText(w + ' ').width);
    const tw = widths.reduce((p, c) => p + c, 0) - g.measureText(' ').width;
    let xx = -tw / 2;
    g.textAlign = 'left'; g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
    words.forEach((w, k) => { g.fillStyle = w === hot ? (/^(AI|upgrade|replay)$/.test(hot) ? CY : hot === 'theft' ? RED : Y) : '#ffffff'; g.fillText(shown[k], xx, 0); xx += widths[k]; });
  }
  g.restore();
}

// captions: who is talking (a pill: HOLMES yellow, IRIS cyan, BELLAMY rose), then a line of up to four words
const HOT = /^(coin|everyone|robbed|sherlock|upgraded|thousand|lucky|gone|replaying|sleeve|point|correct|watched|closely|repeated|showmanship|stalling|waiting|three|empty|cut|face|stage|assistant|smiling|job|final|watching|own|using|found|i|don't)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', iris: 'Iris', ai: 'AI', i: 'I', "i've": "I've" };
const lines = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ t: w.t, raw: w.w.replace(/["“”]/g, '') }));
  let cur = [];
  const flush = () => { if (cur.length) lines.push({ words: cur, chunkEnd: c.end, who: c.who, key: c.key }); cur = []; };
  ws.forEach((w) => {
    cur.push(w);
    const len = cur.map((x) => x.raw).join(' ').length;
    if (/[.,:?!]$/.test(w.raw) || cur.length >= 4 || len > 17) flush();
  });
  flush();
}
lines.forEach((l) => { l.t0 = l.words[0].t; });
lines.forEach((l, i) => { const nx = lines[i + 1]; l.t1 = nx ? Math.min(nx.t0, l.chunkEnd + 0.4) : l.chunkEnd + 0.6; });
const disp = (raw) => { const m = raw.match(/^(.*?)([.,:?!]*)$/); const b = m[1].toLowerCase(); const p = PROPER[b.replace(/[.]+$/, '')]; return (p ?? b) + m[2]; };
const bare = (raw) => raw.toLowerCase().replace(/[^a-z'0-9]/g, '').replace(/'s$/, '');
const CAP_Y = () => H * 0.8;
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'], bellamy: ['THE GREAT BELLAMY', ROSE, 'rgba(40,8,16,0.9)', '#2a0610'] };
function drawCaption(t) {
  const L = lines.find((x) => t >= x.t0 - 0.02 && t < x.t1);
  if (!L) return;
  const isIris = L.who === 'iris', sp = SPK[L.who];
  const y = CAP_Y();
  if (sp) {
    g.save(); g.font = font(800, 26); g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(sp[0]).width + 44 * SCALE + sp[0].length * 3 * SCALE;
    g.fillStyle = sp[2];
    g.beginPath(); g.roundRect(W / 2 - w / 2, y - 98 * SCALE, w, 40 * SCALE, 20 * SCALE); g.fill();
    g.strokeStyle = sp[1]; g.lineWidth = 2.5 * SCALE; g.stroke();
    g.fillStyle = sp[1]; spaced(sp[0], W / 2, y - 76 * SCALE, 3);
    g.restore();
  }
  g.save(); g.font = font(800, 64); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const texts = L.words.map((w) => disp(w.raw));
  if (texts[0]) texts[0] = texts[0].charAt(0).toUpperCase() + texts[0].slice(1);
  texts.forEach((s_, k) => { if (k > 0 && /[.?!:]$/.test(texts[k - 1])) texts[k] = s_.charAt(0).toUpperCase() + s_.slice(1); });
  let hk = -1;
  L.words.forEach((w, k) => { if (hk < 0 && HOT.test(bare(w.raw))) hk = k; });
  const spw = g.measureText(' ').width, PAD = 16 * SCALE;
  const ws = texts.map((s_, k) => g.measureText(s_).width + (k === hk ? 2 * PAD : 0));
  const tw = ws.reduce((a, b) => a + b, 0) + spw * (ws.length - 1);
  let x = (W - tw) / 2;
  const hotCol = sp ? sp[1] : Y, hotInk = sp ? sp[3] : '#1a1410';
  L.words.forEach((w, k) => {
    const said = t >= w.t - 0.03;
    const pop = said ? 1 + 0.08 * Math.exp(-(t - w.t) * 16) : 1;
    g.save(); g.translate(x + ws[k] / 2, y); g.scale(pop, pop);
    const tx = -ws[k] / 2 + (k === hk ? PAD : 0);
    if (k === hk && said) {
      g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 14 * SCALE; g.shadowOffsetY = 5 * SCALE;
      g.fillStyle = hotCol; g.beginPath(); g.roundRect(-ws[k] / 2, -44 * SCALE, ws[k], 88 * SCALE, 18 * SCALE); g.fill();
      g.shadowColor = 'transparent'; g.fillStyle = hotInk; g.fillText(texts[k], tx, 4 * SCALE);
    } else {
      g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
      if (said) { g.strokeStyle = 'rgba(8,10,12,0.92)'; g.lineWidth = 10 * SCALE; g.strokeText(texts[k], tx, 4 * SCALE); g.shadowColor = 'transparent'; }
      g.fillStyle = said ? (isIris ? '#d8fcff' : '#ffffff') : 'rgba(255,255,255,0.5)'; g.fillText(texts[k], tx, 4 * SCALE);
    }
    g.restore();
    x += ws[k] + spw;
  });
  g.restore();
}

// ---- Iris's HUD: corner brackets round what she is reading, and a readout typed beside it (never over a face)
const _p = new THREE.Vector3(), _r = new THREE.Vector3();
function faceBox(c, cam = camera) {
  const ctr = headOf(c, 0.1);
  if (Math.hypot(ctr[0] - cam.position.x, ctr[1] - cam.position.y, ctr[2] - cam.position.z) > 30) return null;
  _p.set(...ctr).project(cam);
  if (_p.z > 1 || _p.z < -1) return null;
  const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2;
  const sc = c.parts.body ? c.parts.body.scale.x : 1;
  _r.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(0.13 * sc).add(new THREE.Vector3(...ctr)).project(cam);
  const r = Math.abs((_r.x + 1) * W / 2 - x);
  if (x + r < 0 || x - r > W || y + 0.3 * r < 0 || y - r > H) return null;
  return [x - r * 1.1, y - r * 1.35, x + r * 1.1, y + r * 1.6];
}
function pointBox(p, rad) {
  _p.set(...p).project(camera);
  if (_p.z > 1 || _p.z < -1) return null;
  const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2;
  _r.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(rad).add(new THREE.Vector3(...p)).project(camera);
  const r = Math.abs((_r.x + 1) * W / 2 - x);
  return [x - r, y - r, x + r, y + r];
}
const ITEM = (k, w, n = 0) => WT(k, w, n) - 0.05;
const HUDS = [
  { t0: UPG + 0.3, t1: LUCKY, title: 'UPGRADE', box: () => pointBox(iris.world(), 0.045), items: [['SLOW-MO: ENABLED', ITEM('upg', 'upgraded')], ['1000 FRAMES / SEC', ITEM('upg', 'thousand')]] },
  { t0: SLEEVE0, t1: CORRECT, title: 'REPLAY · FOUND', box: () => pointBox(BLH(), 0.06), items: [['COIN: LEFT SLEEVE', ITEM('sleeve', 'left')], ['POINT: IRIS', ITEM('sleeve', 'point'), CY]] },
  { t0: REPEAT + 0.1, t1: STALL, title: 'MAGICIAN', box: () => faceBox(bellamy), items: [['REPEATS: 3', ITEM('repeat', 'three')], ['SHOWMANSHIP', ITEM('repeat', 'showmanship')], ['RELEVANCE: LOW', ITEM('repeat', 'showmanship') + 0.4]] },
  { t0: SMILE + 0.1, t1: JOB, title: 'ASSISTANT', box: () => faceBox(asst), items: [['SMILE DETECTED', ITEM('smile', 'smiling')], ['THREAT: LOW', ITEM('smile', 'unlikely')]] },
];
const PANEL_W = 380, ROW = 46;
function hudLayout(t) {
  const out_ = [];
  for (const h of HUDS) {
    if (t < h.t0 || t >= h.t1) continue;
    const b = h.box(); if (!b) continue;
    const pw = PANEL_W * SCALE, ph = (62 + h.items.length * ROW + 14) * SCALE;
    const faces = FACES.map((c) => faceBox(c)).filter(Boolean);
    const safe = [36 * SCALE, H * 0.17, W - 36 * SCALE, H * 0.8 - 120 * SCALE];
    const cy = clamp((b[1] + b[3]) / 2 - ph / 2, safe[1], safe[3] - ph);
    const cx = clamp((b[0] + b[2]) / 2 - pw / 2, safe[0], safe[2] - pw);
    const cands = [
      [b[2] + 30 * SCALE, cy], [b[0] - 30 * SCALE - pw, cy],
      [cx, b[3] + 30 * SCALE], [cx, b[1] - 30 * SCALE - ph],
      [safe[2] - pw, safe[3] - ph], [safe[0], safe[3] - ph], [safe[2] - pw, safe[1]], [safe[0], safe[1]],
    ];
    const ov = (a, c) => !(a[2] < c[0] || a[0] > c[2] || a[3] < c[1] || a[1] > c[3]);
    let pick = null;
    for (const [x, y] of cands) {
      const r = [x, y, x + pw, y + ph];
      if (r[0] < safe[0] - 1 || r[2] > safe[2] + 1 || r[1] < safe[1] - 1 || r[3] > safe[3] + 1) continue;
      if (faces.some((f) => ov(r, f))) continue;
      pick = r; break;
    }
    if (!pick) continue;
    out_.push({ h, box: b, rect: pick });
  }
  return out_;
}
function brackets(b, k, col) {
  const pad = 10 * SCALE, L = Math.min(48 * SCALE, (b[2] - b[0]) * 0.3);
  const [x0, y0, x1, y1] = [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad];
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, s = lerp(1.35, 1, k);
  g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy);
  g.strokeStyle = col; g.lineWidth = 5 * SCALE; g.lineCap = 'round'; g.globalAlpha = clamp(k * 1.5, 0, 1);
  g.shadowColor = col; g.shadowBlur = 12 * SCALE;
  for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    g.beginPath(); g.moveTo(x, y + dy * L); g.lineTo(x, y); g.lineTo(x + dx * L, y); g.stroke();
  }
  g.restore();
}
function drawHud(t) {
  for (const { h, box, rect } of hudLayout(t)) {
    const k = ease.cubicOut(ramp(t, h.t0, h.t0 + 0.3));
    brackets(box, k, CY);
    const [x0, y0, x1, y1] = rect;
    const bx = clamp((x0 + x1) / 2, box[0], box[2]), by = clamp((y0 + y1) / 2, box[1], box[3]);
    const px = clamp(bx, x0, x1), py = clamp(by, y0, y1);
    g.save(); g.globalAlpha = 0.85 * k;
    g.strokeStyle = CY; g.lineWidth = 2 * SCALE; g.setLineDash([6 * SCALE, 6 * SCALE]);
    g.beginPath(); g.moveTo(bx, by); g.lineTo(px, py); g.stroke(); g.setLineDash([]);
    g.fillStyle = 'rgba(4,18,26,0.82)'; g.beginPath(); g.roundRect(x0, y0, x1 - x0, (y1 - y0) * k, 14 * SCALE); g.fill();
    g.strokeStyle = CY; g.lineWidth = 2.5 * SCALE; g.stroke();
    g.globalAlpha = k;
    g.font = font(800, 24); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = CY;
    const blink = Math.floor(t * 4) % 2 === 0;
    g.beginPath(); g.arc(x0 + 26 * SCALE, y0 + 32 * SCALE, 7 * SCALE, 0, 7); g.fillStyle = blink ? CY : 'rgba(94,240,255,0.3)'; g.fill();
    g.fillStyle = CY; spaced('IRIS  ·  ' + h.title, x0 + 44 * SCALE, y0 + 33 * SCALE, 3);
    g.fillStyle = 'rgba(94,240,255,0.35)'; g.fillRect(x0 + 18 * SCALE, y0 + 58 * SCALE, x1 - x0 - 36 * SCALE, 2 * SCALE);
    let y = y0 + 62 * SCALE + ROW * SCALE / 2;
    g.font = font(700, 28);
    for (const [txt, ti, col] of h.items) {
      if (t >= ti) {
        const n = Math.floor(clamp((t - ti) / 0.28, 0, 1) * txt.length);
        g.fillStyle = col || '#e8fdff'; spaced(txt.slice(0, n), x0 + 22 * SCALE, y, 1.5);
        if (n < txt.length && blink) { g.fillStyle = CY; g.fillRect(x0 + 24 * SCALE + g.measureText(txt.slice(0, n)).width + n * 1.5 * SCALE, y - 14 * SCALE, 12 * SCALE, 28 * SCALE); }
      }
      y += ROW * SCALE;
    }
    g.restore();
  }
}

// ---- Iris's replay: a scrub bar and a frame counter low in the frame, scan lines, a REPLAY mark
const REPLAY_RECT = () => [40 * SCALE, H * 0.655 - 60 * SCALE, W - 40 * SCALE, H * 0.655 + 40 * SCALE];
function drawReplay(t, measure = false) {
  if (!inReplay(t)) return [];
  if (measure) return [REPLAY_RECT()];
  const k = ease.cubicOut(ramp(t, REPLAY0, REPLAY0 + 0.25));
  g.save(); g.globalAlpha = k;
  g.fillStyle = 'rgba(0,30,40,0.14)'; for (let y = 0; y < H; y += 6 * SCALE) g.fillRect(0, y, W, 2 * SCALE);
  const y = H * 0.655, x0 = 70 * SCALE, x1 = W - 70 * SCALE;
  const u = ramp(storyT(t), RP0, RP1);
  g.fillStyle = 'rgba(4,18,26,0.7)'; g.beginPath(); g.roundRect(x0 - 26 * SCALE, y - 58 * SCALE, x1 - x0 + 52 * SCALE, 96 * SCALE, 16 * SCALE); g.fill();
  g.fillStyle = 'rgba(94,240,255,0.3)'; g.fillRect(x0, y + 14 * SCALE, x1 - x0, 6 * SCALE);
  g.fillStyle = CY; g.fillRect(x0, y + 14 * SCALE, (x1 - x0) * u, 6 * SCALE);
  g.beginPath(); g.arc(x0 + (x1 - x0) * u, y + 17 * SCALE, 12 * SCALE, 0, 7); g.fill();
  g.font = font(800, 28); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = CY;
  spaced('IRIS  ·  REPLAY  0.1x', x0, y - 22 * SCALE, 3);
  g.textAlign = 'right'; g.fillStyle = '#e8fdff';
  spaced('FRAME ' + String(Math.floor(400 + u * 780)).padStart(4, '0'), x1, y - 22 * SCALE, 2);
  g.restore();
  return [];
}

// ---- the cold open's marks: a circle round the coin in the air; FIND IT; the rewind; the tag
function pill(txt, x, y, bg, fg, px = 34, measure = false, rot = 0, k = 1) {
  g.save(); g.font = font(800, px);
  g.letterSpacing = `${2 * SCALE}px`;
  const w = g.measureText(txt).width + 44 * SCALE, h = (px + 26) * SCALE;
  const r = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  if (!measure) {
    g.translate(x, y); g.rotate(rot); g.scale(k, k);
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
    g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill();
    g.shadowColor = 'transparent'; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 2 * SCALE);
  }
  g.restore();
  return r;
}
function circleMark(b, k, col) {
  const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, r = Math.max(46 * SCALE, (b[2] - b[0]) / 2 + 22 * SCALE);
  g.save(); g.strokeStyle = col; g.lineWidth = 7 * SCALE; g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = 14 * SCALE;
  g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); g.stroke(); g.restore();
  return [cx, cy, r];
}
function drawCold(t, measure = false) {
  const R_ = [];
  if (t >= FREEZE && t < FRZ2) {
    const b = pointBox(COIN_W, 0.03); if (b) {
      const k = ease.cubicOut(ramp(t, FREEZE + 0.08, FREEZE + 0.4));
      const [cx, cy, r] = measure ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.max(46 * SCALE, (b[2] - b[0]) / 2 + 22 * SCALE)] : circleMark(b, k, Y);
      if (t >= FREEZE + 0.3) R_.push(pill('THE COIN', cx, cy + r + 58 * SCALE, Y, NAVY, 38, measure, 0, Math.min(spring(t, FREEZE + 0.3, { freq: 3.2, damp: 0.5 }), 1.1)));
    }
  }
  if (t >= FRZ2 + 0.2 && t < REWIND) {
    const tf = WT('cold2', 'robbed') - 0.05;
    if (t >= tf) R_.push(pill('FIND IT', W / 2, H * 0.715, RED, '#ffffff', 44, measure, deg(-4), lerp(1.7, 1, ease.cubicOut(ramp(t, tf, tf + 0.14)))));
    const td = T('dare') - 0.05;
    if (t >= td && !measure) {     // a clock ticking down beside it
      const u = ramp(t, td, REWIND), cx = W / 2 + 230 * SCALE, cy = H * 0.715;
      g.save(); g.fillStyle = 'rgba(10,12,18,0.85)'; g.beginPath(); g.arc(cx, cy, 34 * SCALE, 0, 7); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 5 * SCALE; g.beginPath(); g.arc(cx, cy, 26 * SCALE, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * (1 - u)); g.stroke(); g.restore();
    }
    if (t >= td) R_.push([W / 2 + 190 * SCALE, H * 0.715 - 40 * SCALE, W / 2 + 270 * SCALE, H * 0.715 + 40 * SCALE]);
  }
  if (t >= REWIND && t < INTRO) {
    if (!measure) {
      g.save(); g.fillStyle = 'rgba(0,0,0,0.18)';
      for (let y = 0; y < H; y += 6 * SCALE) g.fillRect(0, y, W, 2 * SCALE);
      const by = ((t - REWIND) * 2.6 % 1) * H; g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, by, W, 70 * SCALE);
      g.restore();
      g.save(); g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10 * SCALE;
      const x0 = 70 * SCALE, y0 = H * 0.68, s_ = 34 * SCALE;
      for (const dx of [0, s_ * 1.05]) { g.beginPath(); g.moveTo(x0 + dx + s_, y0 - s_ / 2); g.lineTo(x0 + dx, y0); g.lineTo(x0 + dx + s_, y0 + s_ / 2); g.closePath(); g.fill(); }
      g.font = font(800, 40); g.textBaseline = 'middle'; g.textAlign = 'left'; spaced('REWIND', x0 + s_ * 2.4, y0 + 2 * SCALE, 4);
      g.restore();
    }
    R_.push([40 * SCALE, H * 0.68 - 30 * SCALE, 380 * SCALE, H * 0.68 + 30 * SCALE]);
  }
  if (t >= INTRO && t < INTRO + 1.9) {
    const k = Math.min(spring(t, INTRO + 0.05, { freq: 3, damp: 0.55 }), 1.08) * (1 - ez(t, INTRO + 1.6, INTRO + 1.9));
    R_.push(pill('ONE MINUTE EARLIER', W / 2, H * 0.7, 'rgba(10,12,18,0.88)', Y, 40, measure, 0, Math.max(k, 0.001)));
  }
  return R_;
}

// ---- the three clues: a counter, then a stamp slammed onto each thing as he names it
const CLUES = [
  [C1, WT('c1', 'empty'), C2, 'EMPTY', RED],
  [C2, WT('c2', 'cut'), C3, 'CUT', RED],
  [C3, WT('c3', 'not'), SMILE, 'LOOKING AWAY', RED],
];
function drawClues(t, measure = false) {
  const R_ = [];
  if (!measure && t >= CLUES[2][1] + 0.15 && t < CLUES[2][2]) { const b = faceBox(asst); if (b) circleMark([b[0] + 6 * SCALE, b[1] + 6 * SCALE, b[2] - 6 * SCALE, b[3] - 6 * SCALE], ease.cubicOut(ramp(t, CLUES[2][1] + 0.15, CLUES[2][1] + 0.5)), RED); }
  CLUES.forEach(([t0, ts, t1, word, col], i) => {
    if (t < t0 || t >= t1) return;
    R_.push(pill(`CLUE ${i + 1} OF 3`, W / 2, H * 0.19, 'rgba(10,12,18,0.85)', '#ffffff', 32, measure, 0, Math.min(spring(t, t0, { freq: 3.4, damp: 0.55 }), 1.08)));
    if (t >= ts - 0.03) {
      const k = lerp(1.9, 1, ease.cubicOut(ramp(t, ts - 0.03, ts + 0.1)));
      g.save(); g.font = font(800, i === 2 ? 84 : 104); g.letterSpacing = `${6 * SCALE}px`;
      const w = g.measureText(word).width + 70 * SCALE, h = 150 * SCALE, x = W / 2, y = H * 0.685;
      R_.push([x - w / 2 - 20 * SCALE, y - h / 2 - 30 * SCALE, x + w / 2 + 20 * SCALE, y + h / 2 + 30 * SCALE]);
      if (!measure) {
        g.translate(x, y); g.rotate(deg(i === 1 ? 6 : -6)); g.scale(k, k);
        g.globalAlpha = clamp((t - ts + 0.03) / 0.06, 0, 1);
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 16 * SCALE); g.fill();
        g.strokeStyle = col; g.lineWidth = 10 * SCALE; g.stroke();
        g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 3 * SCALE, 6 * SCALE);
      }
      g.restore();
    }
  });
  return R_;
}

// ---- motion blur where things move (never across a cut)
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look];
    for (const c of [holmes, bellamy, asst]) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand));
    for (const e of extras.slice(0, 6)) ps.push(headOf(e.c, 0));
    if (coin.visible) ps.push(wpos(coin));
    ps.push(wpos(cane, [0, 0.4, 0]));
    const d = Math.max(0.3, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(proj);
  };
  const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2));
  let m = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
  return m;
}
function renderView(t, n) {
  post.begin();
  for (let i = 0; i < n; i++) {
    const ts = n === 1 ? t : sideOf(t, t + ((i + 0.5) / n - 0.5) * SHUTTER);
    const cs = seek(ts);
    post.addSample(() => effect.render(scene, camera), camera, cs, 1 / n);
  }
  post.finish(gradeFor(t));
}
function renderAt(t, n) {
  renderView(t, n);
  g.drawImage(renderer.domElement, 0, 0, W, H);
  seek(t);
  drawReplay(t); drawCold(t); drawClues(t);
  drawHud(t); drawTop(t); drawCaption(t);
}

// ---- the face rule: no headline, caption, HUD panel or banner over a face. faceCheck(t) lists every overlap.
function textRects(t) {
  const R = [];
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [, head] = BEATS[i];
  g.font = font(800, 34); let w = g.measureText(SERIES).width + 120 * SCALE + (t >= INTRO ? 150 * SCALE : 0);
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.04 + 24 * SCALE]]);
  g.font = font(600, 24); w = g.measureText(SUB).width + 120 * SCALE;
  if (!topHidden(t)) R.push(['sub', [W / 2 - w / 2, H * 0.064 - 20 * SCALE, W / 2 + w / 2, H * 0.064 + 20 * SCALE]]);
  if (head && !topHidden(t)) { g.font = font(800, 72); w = g.measureText(head).width * 1.08; R.push(['headline', [W / 2 - w / 2, H * 0.108 - 48 * SCALE, W / 2 + w / 2, H * 0.108 + 48 * SCALE]]); }
  const L = lines.find((x) => t >= x.t0 - 0.02 && t < x.t1);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  seek(t); for (const h of hudLayout(t)) R.push(['hud ' + h.h.title, h.rect]);
  drawReplay(t, true).forEach((r) => R.push(['replay', r]));
  drawCold(t, true).forEach((r) => R.push(['cold', r])); drawClues(t, true).forEach((r) => R.push(['clue', r]));
  return R;
}
const NAMES = ['holmes', 'bellamy', 'assistant', 'v1', 'v2', 'v3', ...extras.map((e, i) => 'x' + i)];
function faceCheck(t) {
  const hits = [];
  const ov = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
  const R = textRects(t);
  seek(t);
  FACES.forEach((c, i) => {
    const f = faceBox(c, camera); if (!f) return;
    for (const [rn, r] of R) if (ov(f, r)) hits.push(NAMES[i] + ' under ' + rn);
  });
  return hits;
}

// ---- the thumbnail: the hall from the stage, every face up at the coin, one hand in a pocket, the question on top
function thumb() {
  const t = FRZ2 + 0.6;
  renderView(t, 1);
  g.drawImage(renderer.domElement, 0, 0, W, H);
  seek(t);
  const gr = g.createLinearGradient(0, 0, 0, H * 0.3); gr.addColorStop(0, 'rgba(10,6,8,0.92)'); gr.addColorStop(0.7, 'rgba(10,6,8,0.6)'); gr.addColorStop(1, 'rgba(10,6,8,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.3);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = font(800, 150); g.strokeStyle = '#06080c'; g.lineWidth = 18 * SCALE;
  g.strokeText('HOLMES', W / 2, H * 0.07); g.fillStyle = Y; g.fillText('HOLMES', W / 2, H * 0.07);
  g.font = font(800, 70); g.strokeText('vs.', W / 2, H * 0.135); g.fillStyle = '#ffffff'; g.fillText('vs.', W / 2, H * 0.135);
  g.font = font(800, 150); g.strokeText('THE AI', W / 2, H * 0.2); g.fillStyle = CY; g.fillText('THE AI', W / 2, H * 0.2);
  g.restore();
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 76); g.lineJoin = 'round'; g.strokeStyle = '#06080c'; g.lineWidth = 16 * SCALE;
  for (const [k, s_] of ['SOMEONE IN HERE', 'IS BEING ROBBED'].entries()) { g.strokeText(s_, W / 2, H * 0.86 + k * 92 * SCALE); g.fillStyle = k === 1 ? RED : '#ffffff'; g.fillText(s_, W / 2, H * 0.86 + k * 92 * SCALE); }
  g.restore();
  return out.toDataURL('image/jpeg', 0.95);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 8); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  thumb,
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end, c.who]),
  cues: { CO1, FREEZE, FRZ2, REWIND, INTRO, UPG, LUCKY, GONE, INHAND, VAN, SPREAD, REPLAY0, SLEEVE0, CORRECT, POINTM, TURN, ONCE, PRODUCE, REPEAT, STALL, THREEF, C1, C2, C3,
    STAMPS: CLUES.map((c) => c[1]), SMILE, JOB, FINAL, FLIP, RISE, CATCH, PNT, GASP, USED, USING, POINTT, FOUND, SODID, DONT, FLICK, DUR, CUTS, CLAP0, CLAP1,
    IRIS: tl.chunks.filter((c) => c.who === 'iris').map((c) => [c.start, c.end, c.words.map((w) => w.t)]),
    HUDITEMS: HUDS.flatMap((h) => [h.t0, ...h.items.map((x) => x[1])]) },
};
window.__dbg = { storyT, seek, holmes, bellamy, asst, v1, v2, v3, extras, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, faceCheck, faceBox, hudLayout, iris, coin, cane, watch, COIN_FLY };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
