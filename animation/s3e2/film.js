// HOLMES vs. THE MACHINE, round 2: Watch the Coin (v2).
// Every frame is seek(t), a pure function of time. A music hall. "Watch the coin!" Everyone in the hall is watching
// it. Except one: Holmes vaults up and snatches it out of the air. Freeze: why did Sherlock just ruin the magic show?
// Rewind. Iris, upgraded to slow motion, bets she cracks the magician's trick first, and does. But behind the front
// row, in the background of every shot of the trick, the magician's assistant is robbing it: a watch off a chain, a
// purse off a chair, a necklace off a neck. On the final trick Holmes takes the coin out of the air, the spotlight
// follows his cane onto her, and he tugs her sleeve: three watches, a purse, a cigarette case, the pearls and a dove.
// The magician tiptoes for the wings; the coin, flicked without a look, knocks his hat over his eyes and he walks into
// the curtain. "Now. Don't watch the coin." The coin goes up into the light; the film loops to it dropping into the
// magician's glove.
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
import { buildHall, buildCoin, addEmptyChain, buildPurse, addGloves, addTailcoat, addTopHat, addGown, addPlume,
  buildWatch, buildCane, addIris, addMoustache, buildPearlStrand, buildCase, buildDove, buildCord, ROWS, AISLE_X, SEAT_H, STAGE_Y } from './lib/sets_hall.js';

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
const P = (o) => { const c = buildPerson(o); scene.add(c.root); return c; };
const bellamy = P({ name: 'bellamy', style: 'suit', top: '#15151b', tie: '#f6f4ee', pants: '#15151b', skin: '#eec4a2', hair: '#1a1414', hairStyle: 'short', h: 1.02, shoes: '#0e0e10', browColor: '#1a1414' });
addTailcoat(bellamy); const hat = addTopHat(bellamy); addMoustache(bellamy, '#1a1414'); addGloves(bellamy);
const HAT0 = { p: hat.position.toArray(), rx: hat.rotation.x };
const asst = P({ name: 'assistant', style: 'shirt', top: '#c41e2c', top2: '#c41e2c', pants: '#c41e2c', skin: '#f2cdb0', hair: '#8a2c1a', hairStyle: 'bun', h: 0.95, lipstick: true, shoes: '#2a0a10', browColor: '#6a2010' });
addGown(asst); addPlume(asst); addGloves(asst, '#f6f4ee');
// the victims, front row: a gentleman with a gold watch on a chain; a lady in pearls, her purse hung on her chair
const v1 = P({ name: 'v1', style: 'suit', top: '#3a3a46', tie: '#7a1a2a', pants: '#2a2a34', skin: '#e8c0a0', hair: '#9a9490', hairStyle: 'short', mustache: true, h: 1.0, browColor: '#7a746e' });
addEmptyChain(v1);
const v2 = P({ name: 'v2', style: 'shirt', top: '#5a3a74', top2: '#e8dcc8', pants: '#4a2e62', skin: '#f0cdb4', hair: '#d8c8a8', hairStyle: 'bun', h: 0.92, browColor: '#a89878' });
const pearlsOn = addPearls(v2);
// the audience: plain folk in their Sunday best, row by row (the two seats behind the victims are empty: she stands there)
const EXTRA_COLS = [['#5a4a3a', '#2a3a5a'], ['#3a5a4a', '#6a2a3a'], ['#7a6a5a', '#3a3a3a'], ['#2a3a4a', '#8a6a3a'], ['#6a3a2a', '#2a2a2a'], ['#4a5a6a', '#5a4a6a']];
const HAIRS = ['#2a1a10', '#5a3a20', '#9a8a70', '#1a1414', '#7a4a2a', '#c8b898'];
const EXTRA_SEATS = [[2.17, 0], [1.55, 0], [0.93, 0], [0.31, 0], [-0.31, 0], [1.55, 1], [0.93, 1], [0.31, 1], [-0.31, 1], [-0.93, 1], [0.93, 2], [-2.17, 2], [-0.93, 2], [0.31, 2], [1.55, 2], [-1.55, 3], [0.93, 3]];
const extras = EXTRA_SEATS.map(([x, r], i) => {
  const lady = i % 3 === 1;
  const [a, b] = EXTRA_COLS[i % EXTRA_COLS.length];
  const c = P({ name: 'x' + i, style: lady ? 'shirt' : (i % 2 ? 'coat' : 'suit'), coat: a, top: a, top2: '#e8dcc8', tie: b, pants: lady ? a : '#2a2a30', skin: ['#f0cdb4', '#e2b08c', '#c89070', '#f2d4bc'][i % 4], hair: HAIRS[i % HAIRS.length], hairStyle: lady ? 'bun' : (i % 4 === 0 ? 'bald' : 'short'), mustache: !lady && i % 3 === 0, h: lady ? 0.92 : 0.98 + 0.04 * ((i * 7) % 3) / 2, glasses: i % 5 === 3 });
  return { c, seat: [x, 0, ROWS[r] - 0.06], row: r, stagger: ((i * 0.37) % 1) * 0.35, clap: i % 2 === 0 };
});
const PEOPLE = [holmes, bellamy, asst, v1, v2, ...extras.map((e) => e.c)];
const FACES = PEOPLE;

const BASEX = {
  show: { eye: [4.0, 5.6], brow: [21, -3, 21, -3], mouth: 'grin' },
  showT: { eye: [4.0, 5.6], brow: [22, -3, 22, -3], mouth: 'open' },
  slyB: { eye: [4.0, 3.4], brow: [15, 6, 20, -2], mouth: 'smirk' },
  rapt: { eye: [4.2, 5.6], brow: [19, -2, 19, -2], mouth: 'smile' },
  sweet: { eye: [4.0, 3.6], brow: [17, 2, 17, 2], mouth: 'smile' },
  sly: { eye: [4.0, 3.0], brow: [14, 4, 18, -2], mouth: 'smirk' },
  caught: { eye: [5.0, 6.8], brow: [23, -2, 23, -2], mouth: 'open', sclera: true },
  gasp: { eye: [5.0, 6.8], brow: [23, -2, 23, -2], mouth: 'open', sclera: true },
  laugh: { eye: [4.0, 2.2], brow: [18, -1, 18, -1], mouth: 'grin' },
};
for (const c of PEOPLE) if (c !== holmes) Object.assign(c.exprs, BASEX);
Object.assign(holmes.exprs, { hBrow: { eye: [4.0, 3.2], brow: [[15, 4], [26, -4]], mouth: 'flat', tilt: -3 } });
patchRim(scene);
const prac = new Practicals(scene, 7);

const coin = buildCoin(scene); coin.matrixAutoUpdate = false;
const cane = buildCane(scene); cane.matrixAutoUpdate = false;
// the haul: the gentleman's watch (on his chain until she lifts it), two more watches, the purse (on the lady's chair),
// a cigarette case, the pearls (on the lady until she lifts them), and a dove
const watch1 = buildWatch(scene), watch2 = buildWatch(scene), watch3 = buildWatch(scene);
const purse = buildPurse(scene), cord = buildCord(scene), ccase = buildCase(scene), strand = buildPearlStrand(scene), dove = buildDove(scene);
for (const o of [watch1, watch2, watch3, purse, cord, ccase, strand, dove]) o.matrixAutoUpdate = false;

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
function placeAt(obj, pos, rot = [0, 0, 0], sc = 1) { _e.set(...rot); _q.setFromEuler(_e); obj.matrix.compose(_v.set(...pos), _q, _s.set(sc, sc, sc)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true); }
const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
function placeAlong(obj, from, to, sy = 1) {     // the object's +y from `from` toward `to`
  _d.set(...sub3(to, from)).normalize(); _q.setFromUnitVectors(_up, _d);
  obj.matrix.compose(_v.set(...from), _q, _s.set(1, sy, 1)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true);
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
function toWorld(l, pos, yaw) {
  const a = deg(yaw);
  return [pos[0] + l[0] * Math.cos(a) + l[2] * Math.sin(a), (pos[1] ?? 0) + l[1], pos[2] - l[0] * Math.sin(a) + l[2] * Math.cos(a)];
}
// a head turned to look at a point: [pitch, yaw] in degrees for a character at `from` (its head), facing `yaw`
function lookAngles(from, to, yaw) {
  const d = sub3(to, from), h = Math.hypot(d[0], d[2]);
  let y = Math.atan2(d[0], d[2]) * 180 / Math.PI - yaw;
  while (y > 180) y -= 360; while (y < -180) y += 360;
  return [Math.atan2(-d[1], h) * 180 / Math.PI, y];
}
// a parabola from a to b over u in [0, 1], rising `h` above the straight line at the middle
const arc = (a, b, u, h) => add3(lerp3(a, b, u), [0, h * 4 * u * (1 - u), 0]);

// ------------------------------------------------------------------ beat times (story time = the hall's own clock)
// the trick, the bet
const INTRO = T('keep') - 0.15, BET = T('bet') - 0.15, ON = T('on') - 0.12;
const GONE = T('gone') - 0.15, INHAND = WT('gone', 'hand') - 0.55, VAN = WT('gone', 'now') + 0.05, SPREAD = WT('gone', "it's") - 0.12;
const REPLAY0 = T('replay') - 0.12, REPLAY1 = TE('replay') + 0.15, SLEEVE0 = WT('replay', 'up') - 0.1, POINTM = WT('replay', 'point');
const RP0 = VAN - 0.55, RP1 = VAN + 0.26;
const SLOW = T('slow') - 0.12, MM = T('mm') - 0.15;
const ONCE = T('once') - 0.15, PRODUCE = WT('once', 'more') - 0.05, INHAND2 = PRODUCE + 0.6, VAN2 = TE('once') + 0.25, SPREAD2 = VAN2 + 0.15;
const AGAIN = T('again') - 0.12, STILL = T('still') - 0.12;
const FINAL = T('final') - 0.15, PROD3 = FINAL - 0.3, TOSS0 = FINAL + 0.35, TOSS1 = FINAL + 0.85;
const FLIP = TE('final') + 0.12, RISE = FLIP + 0.22, CATCH = FLIP + 0.9;
const PNT = T('madam') - 0.3, MADAM = T('madam') - 0.12;
// the payoff: the hook, the tug, the haul, the hat
const HOOK = TE('madam') + 0.35, TUG = HOOK + 0.4, SPILL0 = TUG + 0.12, SPILL_DT = 0.17;
const DOVE0 = SPILL0 + 6 * SPILL_DT;
const TIPTOE0 = PNT + 0.9, HATFLICK = DOVE0 + 0.45, HATHIT = HATFLICK + 0.5, RETURN = HATHIT + 0.55, BONK = HATHIT + 0.75;
const SIT0 = RETURN + 0.12;
const DOES = T('does') - 0.12, POINTT = WT('does', 'stealing'), WAS = T('was') - 0.12, EVERY = T('everyone') - 0.12;
const DONT = T('dont') - 0.14, FLICK = WT('dont', 'coin') + 0.04;
// the assistant's three lifts
const LIFT1 = VAN - 0.25, TUCK1 = SPREAD + 0.75;           // the watch, during the vanish
const SNIP = VAN2 - 0.1, TUCK2 = VAN2 + 0.75;               // the purse, during the second vanish
const LIFT3 = FLIP - 0.25;                                   // the pearls, while the coin is in the air
const STEP0 = SLOW + 0.1, STEP1 = STEP0 + 1.4;               // she sidles from behind him to behind her
// the cold open: the final trick from "Watch the coin!" in real time, slow motion from the flip, the snatch at speed,
// a freeze on Holmes pointing, a rewind to the top of the act
const CO1 = WT('watch', 'coin') + 0.28, COLD_SLOW = 0.05, SNATCH0 = TE('except') + 0.12;
const SN_STORY = FLIP + COLD_SLOW * (SNATCH0 - CO1), FROZEN = PNT + 0.15;
const FREEZE = SNATCH0 + (FROZEN - SN_STORY);
const REWIND = TE('stare') + 0.1;
function storyT(t) {
  if (t < CO1) return FLIP - CO1 + t;
  if (t < SNATCH0) return FLIP + COLD_SLOW * (t - CO1);
  if (t < FREEZE) return SN_STORY + (t - SNATCH0);
  if (t < REWIND) return FROZEN;
  if (t < INTRO) return lerp(FROZEN, INTRO, ease.quadIn(ramp(t, REWIND, INTRO - 0.04)));
  if (t >= REPLAY0 && t < REPLAY1) return lerp(RP0, RP1, ease.sineInOut(ramp(t, REPLAY0 + 0.1, WT('replay', 'sleeve'))));
  return t;
}
const inReplay = (t) => t >= REPLAY0 && t < REPLAY1;

// ------------------------------------------------------------------ places
const SIT = (pos, yaw, seat, x = {}) => ({ pos, yaw, seat, hipL: [-88, 0, 6], hipR: [-88, 0, -6], kneeL: 86, kneeR: 90, ankleL: -4, ankleR: -4, chest: [4, 0, 0], ...x });
const lapL = { ik: [0.13, 0.62, 0.34], pole: [0.8, -0.2, -0.4] }, lapR = { ik: [-0.13, 0.62, 0.34], pole: [-0.8, -0.2, -0.4] };
const H_SEAT = [-0.93, 0, ROWS[0] - 0.06], V1_SEAT = [-2.17, 0, ROWS[0] - 0.06], V2_SEAT = [-1.55, 0, ROWS[0] - 0.06];
const B_POS = [0, STAGE_Y, 1.6], BONK_POS = [2.3, STAGE_Y, 1.38];
// she works from behind the front row: at the aisle end behind him, then behind her
const A_POS1 = [-2.0, 0, -1.6], A_POS2 = [-1.72, 0, -1.62];
// fixed points the eyes go to (so no pose depends on another's pose this frame)
const H_STAND = [-0.93, 0, -0.84], H_HEAD_UP = [-0.93, 1.72, -0.84];
const A_HEAD = [A_POS2[0], 1.42, A_POS2[2] + 0.12];
const STAGE_EYE = [0, 2.3, 1.5];
const PURSE_HOOK = [V2_SEAT[0] - 0.31, SEAT_H + 0.61, ROWS[0] - 0.2];
let STAND_YAW = -95;      // standing, he turns side-on to the stage, toward her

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
// the hook: her left wrist where his cane catches it, and where the tug takes it (filled in at init, from her pose)
const HOOKP = [0, 0, 0], TUGP = [0, 0, 0];
const holmesSegs = [
  [-99, (t) => {
    // seated, the cane between his knees, slumped and bored; from "Hmm." his eyes go along the row; at "still
    // watching" back to the stage; on the final trick, on her again
    const hd = [-0.93, 1.25, -0.98];
    const [sp, sy] = lookAngles(hd, STAGE_EYE, 0);
    const side = Math.max(bump(t, MM - 0.05, STILL + 0.3, 0.35), bump(t, FINAL - 0.3, RISE + 0.1, 0.3));
    const slump = 1 - ez(t, MM - 0.3, MM + 0.3);
    const quiet = t < MM - 0.1 ? 'bored' : t < FINAL - 0.3 ? 'deducing' : 'smug';
    const ex = holmesFace(t, quiet);
    const ny = 7 * nod(t) + 3 * venv('holmes', t);
    const sway = speakW(t) * (2.5 * Math.sin(t * 2.2) + 1.5 * Math.sin(t * 3.7));
    const armL = { ik: talkHand(t, [0.15, 0.66, 0.36]), pole: [0.8, -0.2, -0.4] };
    const pitch = lerp(sp + 4 + 7 * slump, 10, side) + ny;
    const yaw = lerp(sy, -52, side) + sway;
    return SIT(H_SEAT, 0, SEAT_H, { expr: ex, head: [pitch, yaw, 0.6 * sway + 5 * slump], chest: [4 + breathe(t) + 7 * slump, lerp(0, -18, side), 0],
      armR: caneRest, armL });
  }],
  [RISE, (t) => {
    // up out of his seat, the left hand up for the coin; turned side-on, the cane out at her; the hook and the tug;
    // a flick of the coin to the stage without a look; it comes back; he sits
    const up = ez(t, RISE, RISE + 0.45, ease.cubicOut);
    const reach = ez(t, RISE + 0.1, CATCH - 0.06, ease.cubicOut), down = ez(t, CATCH + 0.12, CATCH + 0.6, ease.cubicInOut);
    const turn = ez(t, PNT - 0.5, PNT + 0.1, ease.cubicInOut);
    const yaw = lerp(0, STAND_YAW, turn);
    const flk = bump(t, HATFLICK - 0.3, HATFLICK + 0.22, 0.18), ret = bump(t, RETURN - 0.3, RETURN + 0.3, 0.22);
    let L = lerp3(lerp3([0.15, 0.95, 0.3], [0.42, 1.86, 0.34], reach), [0.16, 1.1, 0.26], down);
    L = lerp3(L, [0.44, 1.32, 0.1], flk); L = lerp3(L, [0.4, 1.42, 0.12], ret);
    // the cane: out at her face, then down on her wrist, then the tug
    const pt = ez(t, PNT - 0.25, PNT + 0.2, ease.cubicOut);
    const hook = ez(t, HOOK - 0.4, HOOK, ease.cubicInOut), tug = ez(t, TUG - 0.05, TUG + 0.22, ease.cubicOut);
    const sh = [-0.18, 1.42, 0];
    const at = (w) => { const r = toRoot(w, H_STAND, yaw), d = sub3(r, sh), dl = len3(d); return add3(sh, d, Math.min(0.5, dl - 0.82) / dl); };
    const R0 = [-0.2, 1.0, 0.25];
    const Rpt = at(add3(A_HEAD, [0, -0.15, 0]));
    const Rhk = at(lerp3(HOOKP, TUGP, tug));
    const R = lerp3(lerp3(R0, Rpt, pt), add3(Rhk, [0.06 * tug, 0, 0.06 * tug]), hook);
    const watchH = lookAngles([-0.93, 1.62, -0.84], A_HEAD, yaw);
    const ex = holmesFace(t, t < PNT ? 'deducing' : 'smug');
    return { _blend: [SIT(H_SEAT, 0, SEAT_H, { expr: ex, armR: caneRest, armL: { ik: L, pole: [0.8, -0.2, -0.4] }, head: [-20, 10, 0] }),
      { pos: H_STAND, yaw, expr: ex, chest: [2 - 4 * reach * (1 - down) + 6 * hook, -8 * hook, 0], head: [lerp(-35 * reach * (1 - down), watchH[0], turn), lerp(18 * reach * (1 - down), clamp(watchH[1], -45, 45), turn), 0], kneeL: 4, kneeR: 4,
        armL: { ik: L, pole: [0.9, -0.1, -0.3] }, armR: { ik: R, pole: [-0.8, -0.3, -0.4] } }, up] };
  }, 0],
  [SIT0, (t) => {
    // back in his seat; "Everyone was": the coin walked across his knuckles; then to us, and flicked up into the light
    const walkC = bump(t, EVERY, TE('everyone') + 0.25, 0.25);
    const tous = ez(t, DONT - 0.1, DONT + 0.35, ease.cubicInOut);
    const lift = ez(t, DONT + 0.1, FLICK - 0.08, ease.cubicOut), flick = ez(t, FLICK - 0.08, FLICK + 0.1, ease.quadIn), drop = ez(t, FLICK + 0.15, FLICK + 0.6);
    let hand = talkHand(t, [0.15, 0.7, 0.36]);
    hand = lerp3(hand, [0.1, 0.92, 0.42], walkC);
    hand = lerp3(hand, [0.06, 1.04, 0.42], lift); hand = lerp3(hand, [0.08, 1.12, 0.44], flick); hand = lerp3(hand, [0.14, 0.86, 0.4], drop);
    const [sp] = lookAngles([-0.93, 1.25, -0.98], STAGE_EYE, 0);
    const fix = bump(t, SIT0, DOES + 1.2, 0.4);         // straightening his coat
    const R = { ik: lerp3(caneRest.ik, [-0.06, 1.18, 0.2], fix * bump(t, SIT0 + 0.5, DOES + 0.6, 0.3)), pole: [-0.8, -0.4, -0.3] };
    return SIT(H_SEAT, 0, SEAT_H, { expr: holmesFace(t, 'smug'), head: [lerp(sp + 6, 14, walkC) * (1 - tous) + 7 * nod(t) + 2 * venv('holmes', t) - 3 * tous, lerp(-6, 6, walkC) * (1 - tous) - 3 * tous, 3 * tous], chest: [4 + breathe(t) + 4 * tous, 0, 0],
      armR: R, armL: { ik: hand, pole: [0.8, -0.3, -0.4] }, wristL: [0, deg(0), walkC * 25 * Math.sin((t - EVERY) * 7)] });
  }, 0.7],
];

// ------------------------------------------------------------------ the Great Bellamy (on stage, facing us)
const BCHUNKS = tl.chunks.filter((c) => c.who === 'bellamy');
const bTalk = (t) => BCHUNKS.some((c) => t >= c.start && t <= c.end + 0.05);
const B_DIR = Math.atan2(BONK_POS[0] - B_POS[0], BONK_POS[2] - B_POS[2]) * 180 / Math.PI;
const bellSegs = [
  [-99, (t, real) => {
    // "Keep your eyes on the coin!": the coin over his knuckles. "The coin is in my hand": into the left; "and
    // now...": up the sleeve; "it's gone!": arms wide. "Once more!": from behind his ear, and again. The final trick:
    // a little toss, then the flip
    const leftUp = Math.max(bump(t, INHAND - 0.3, SPREAD + 0.05, 0.3), bump(t, INHAND2 - 0.3, SPREAD2 + 0.05, 0.3));
    const spread = Math.max(bump(t, SPREAD, PRODUCE - 0.35, 0.22), 0.85 * bump(t, SPREAD2, PROD3 - 0.35, 0.25));
    const ear = Math.max(bump(t, PRODUCE - 0.45, PRODUCE + 0.2, 0.2), bump(t, PROD3 - 0.45, PROD3 + 0.2, 0.2));
    const toss = bump(t, TOSS0, TOSS1, 0.2);
    const flip = ez(t, FLIP - 0.28, FLIP, ease.cubicIn) * (1 - ez(t, FLIP + 0.1, FLIP + 0.7));
    const after = ez(t, CATCH, CATCH + 0.4);
    let R = [-0.2, 1.34 + 0.04 * Math.sin(t * 1.6) - 0.06 * toss, 0.36];
    R = lerp3(R, [-0.17, 1.74, 0.06], ear);
    R = lerp3(R, [-0.5, 1.58, 0.18], spread);
    R = lerp3(R, [-0.16, 1.66, 0.42], flip);
    R = lerp3(R, [-0.25, 1.05, 0.25], after);
    let L = [0.28, 1.08, 0.24];
    L = lerp3(L, [0.14, 1.36, 0.38], leftUp);
    L = lerp3(L, [0.5, 1.58, 0.18], spread);
    L = lerp3(L, [0.3, 1.25, 0.3], bump(t, FINAL - 0.1, FLIP, 0.3));
    const ex = after > 0.3 ? 'caught' : bTalk(real) && venv('bellamy', real) > 0.25 ? 'showT' : 'show';
    const look = after > 0 ? lookAngles(add3(B_POS, [0, 1.75, 0]), t < PNT + 0.1 ? H_HEAD_UP : A_HEAD, 180) : [8 - 10 * flip, 0];
    return { pos: B_POS, yaw: 180, expr: ex, head: [look[0] * (after > 0 ? after : 1) + 3 * Math.sin(t * 1.3), after > 0 ? look[1] * after : 0, 0],
      chest: [-4 * spread - 3 * flip, 0, 0], kneeL: 4, kneeR: 6, hipL: [-2, 0, 3], hipR: [2, 0, -3],
      armR: { ik: R, pole: [-0.8, -0.6, -0.3] }, armL: { ik: L, pole: [0.8, -0.6, -0.3] }, wristR: [deg(0), 0, 0] };
  }],
  [TIPTOE0, (t) => {
    // the act is over: he tiptoes for the wings, hands up like a burglar; the coin knocks his hat over his eyes; he
    // walks on, blind, into the curtain, and bounces off it
    const turn = ez(t, TIPTOE0, TIPTOE0 + 0.4);
    const u = ramp(t, TIPTOE0 + 0.25, BONK);
    const back = 0.14 * ease.cubicOut(ramp(t, BONK, BONK + 0.35));
    const pos = add3(lerp3(B_POS, BONK_POS, ease.sineIn(u) * 0.3 + u * 0.7), [Math.sin(deg(B_DIR)) * -back, 0, Math.cos(deg(B_DIR)) * -back]);
    const moving = t < BONK;
    const wp = walkParts(u * 9 * Math.PI, 'tiptoe', moving ? 1.3 : 0);
    const blind = ez(t, HATHIT, HATHIT + 0.15);
    const wob = t > BONK ? 6 * Math.sin((t - BONK) * 11) * Math.exp(-(t - BONK) * 2.5) : 0;
    const sneakL = [0.16, 1.32, 0.26], sneakR = [-0.16, 1.32, 0.26];
    const flail = blind * (t < BONK ? 1 : 0.4);
    return { pos, yaw: lerp(180, B_DIR, turn), expr: blind > 0.5 ? 'gasp' : 'slyB', ...wp,
      head: [lerp(6, 18, blind) - 14 * ez(t, BONK, BONK + 0.12) * (1 - ez(t, BONK + 0.3, BONK + 0.8)), lerp(-30, 0, blind) * turn, wob],
      chest: [10 - 6 * blind, 0, wob * 0.5],
      armR: { ik: add3(sneakR, [-0.18 * flail, 0.22 * flail + 0.04 * Math.sin(t * 13) * flail, 0.06 * flail]), pole: [-0.8, -0.6, -0.3] },
      armL: { ik: add3(sneakL, [0.18 * flail, 0.22 * flail + 0.04 * Math.cos(t * 13) * flail, 0.06 * flail]), pole: [0.8, -0.6, -0.3] } };
  }, 0.35],
];
function hatAt(t) {      // his top hat: on his head; knocked down over his eyes
  const k = ease.cubicOut(ramp(t, HATHIT, HATHIT + 0.14));
  hat.position.set(HAT0.p[0], HAT0.p[1] - 0.12 * k, HAT0.p[2] + 0.025 * k);
  hat.rotation.x = HAT0.rx + deg(14) * k;
}

// ------------------------------------------------------------------ the assistant (behind the front row, facing the stage)
const CHAIN_W = [0, 0, 0], NECK_W = [0, 0, 0];      // the watch on his chain, the clasp at her neck (filled in at init)
const aSegs = [
  [-99, (t) => {
    // a sweet smile up at the stage, hands folded; but each time the hall gasps at the coin, her hands go to work:
    // the watch off his chain, the purse off her chair, the pearls off her neck
    const step = ramp(t, STEP0, STEP1);
    const pos = lerp3(A_POS1, A_POS2, ease.sineInOut(step));
    const at2 = t >= STEP1 - 0.2;
    const W1 = toRoot(CHAIN_W, A_POS1, 0), N3 = toRoot(NECK_W, A_POS2, 0);
    const HK = toRoot(PURSE_HOOK, A_POS2, 0);
    // theft 1: her left hand down over his shoulder to the chain, the watch lifted, tucked into her right sleeve
    const g1 = bump(t, GONE + 0.2, TUCK1 + 0.15, 0.4), l1 = ez(t, LIFT1, LIFT1 + 0.4, ease.cubicInOut), t1 = ez(t, TUCK1 - 0.35, TUCK1);
    // theft 2: right hand to the cord, the snip; the purse drops into her left; tucked
    const g2 = bump(t, PRODUCE, TUCK2 + 0.15, 0.4), t2 = ez(t, TUCK2 - 0.35, TUCK2), snipped = ez(t, SNIP, SNIP + 0.15);
    // theft 3: both hands to the clasp at the back of her neck; the pearls lifted in her left
    const g3 = ez(t, FINAL + 0.1, FINAL + 0.6, ease.cubicInOut), l3 = ez(t, LIFT3, LIFT3 + 0.4, ease.cubicInOut);
    const caught = ez(t, PNT + 0.05, PNT + 0.25, ease.cubicOut);
    const hook = ez(t, HOOK - 0.05, HOOK + 0.1), tug = ez(t, TUG - 0.05, TUG + 0.22, ease.cubicOut);
    const restL = [0.06, 1.0, 0.2], restR = [-0.06, 0.98, 0.2];
    let L = restL, R = restR;
    if (!at2) {
      R = lerp3(R, lerp3(add3(W1, [0, 0.02, 0]), add3(W1, [0.02, 0.28, -0.12]), l1), g1);
      R = lerp3(R, [0.1, 1.12, 0.18], t1 * g1);
      L = lerp3(L, [0.12, 1.08, 0.16], t1 * g1);
    } else {
      R = lerp3(R, add3(HK, [0, -0.03, 0.04]), g2);
      L = lerp3(L, add3(HK, [0.02, -0.2 + 0.05 * snipped, 0.06]), g2);
      L = lerp3(L, [-0.08, 1.1, 0.2], t2 * g2);
      // the clasp: both hands at the back of her neck; the pearls come up in her left, and she freezes there
      R = lerp3(R, add3(N3, [-0.04, 0.02, -0.02]), g3 * (1 - l3));
      L = lerp3(L, lerp3(add3(N3, [0.04, 0.02, -0.02]), add3(N3, [0.12, 0.18, -0.08]), l3), g3);
      if (hook > 0) L = lerp3(L, toRoot(lerp3(HOOKP, TUGP, tug), A_POS2, 0), hook);
    }
    const bend = Math.max(g1 * 0.9, g2 * 0.75, g3 * 0.6);
    // her face: up at the stage, all innocence; a glance down at her hands as each one goes in; caught; a smile and a
    // shake of the head; then the tug
    const [sp, sy] = lookAngles(add3(pos, [0, 1.48, 0]), STAGE_EYE, 0);
    const glance = Math.max(bump(t, LIFT1 - 0.4, LIFT1 + 0.2, 0.15), bump(t, SNIP - 0.4, SNIP + 0.15, 0.15), bump(t, LIFT3 - 0.4, LIFT3 + 0.15, 0.15));
    const [hp, hy] = lookAngles(add3(pos, [0, 1.45, 0]), H_HEAD_UP, 0);
    const shake = bump(t, PNT + 0.7, HOOK - 0.3, 0.2) * Math.sin((t - PNT) * 11) * 14;
    const ex = tug > 0.3 ? 'gasp' : caught > 0.3 ? (shake !== 0 ? 'sweet' : 'caught') : glance > 0.4 ? 'sly' : 'sweet';
    const base = step > 0 && step < 1
      ? { pos: [pos[0], 0, pos[2]], yaw: 0, kneeL: 8 + 10 * Math.max(0, Math.sin(step * 4 * Math.PI)), kneeR: 8 + 10 * Math.max(0, -Math.sin(step * 4 * Math.PI)) }
      : { pos: [pos[0], 0, pos[2]], yaw: 0, kneeL: 6, kneeR: 10, hipL: [-8 * bend, 0, 3], hipR: [-12 * bend, 0, -3] };
    const head = [lerp(clamp(sp, -20, 20) - 6 * bend, 34, glance) + 2 * Math.sin(t * 1.7), lerp(sy, at2 ? 10 : -18, glance), 0];
    return { ...base, expr: ex,
      head: [lerp(head[0], clamp(hp, -25, 25) * 0.5 - 4, caught), lerp(head[1], clamp(hy, -70, 70) * 0.3, caught) + shake, 0],
      chest: [22 * bend * (1 - 0.6 * caught * (1 - g3)), 0, 0],
      armR: { ik: R, pole: [-0.7, -0.4, -0.3] }, armL: { ik: L, pole: [0.7, -0.4, -0.3] } };
  }],
];

// ------------------------------------------------------------------ the audience: the coin; then Holmes; then her; then the hat
let COIN_W = [0, 2, 1.5];
const B_HAT = [1.75, 2.55, 1.42];
const CROWD = [[-99, () => COIN_W], [CATCH + 0.08, () => H_HEAD_UP], [PNT + 0.12, () => A_HEAD], [HATHIT + 0.05, () => B_HAT], [SIT0 + 0.6, () => STAGE_EYE]];
const CLAPS = [[SPREAD + 0.25, SPREAD + 2.2], [SPREAD2 + 0.25, SPREAD2 + 1.7]];
function crowdLook(t, hd, stagger, yaw0 = 0) {
  let i = 0; while (i < CROWD.length - 1 && t >= CROWD[i + 1][0] + stagger) i++;
  const [p1, y1] = lookAngles(hd, CROWD[i][1](), yaw0);
  if (i === 0) return [p1, y1];
  const [p0, y0] = lookAngles(hd, CROWD[i - 1][1](), yaw0);
  const k = ez(t, CROWD[i][0] + stagger, CROWD[i][0] + stagger + 0.35);
  return [lerp(p0, p1, k), lerp(y0, y1, k)];
}
function crowdFace(t, stagger, cl) {
  if (t >= DOVE0 + 0.1 + stagger * 0.5 && t < DOES + 1.5) return 'laugh';
  if (t >= BONK && t < DOES + 2) return 'laugh';
  if (t >= CATCH - 0.05 + stagger * 0.4 && t < PNT + 0.1) return 'gasp';
  if (t >= PNT + 0.1 && t < DOVE0) return 'caught';
  return cl > 0.4 ? 'laugh' : 'rapt';
}
function sitter(c, seat, t, stagger, clap, rest = {}) {
  const hd = add3(seat, [0, 1.22, 0.06]);
  const [pitch, yaw] = crowdLook(t, hd, stagger);
  const hy = clamp(yaw, -70, 70), cy = clamp(yaw - hy, -30, 30);
  const cl = clap ? Math.max(...CLAPS.map(([a, b]) => bump(t, a + stagger * 0.5, b, 0.2))) : 0;
  const hit = 0.5 + 0.5 * Math.sin((t - CLAPS[0][0]) * 2 * Math.PI * 3.2);
  return SIT(seat, 0, SEAT_H, { expr: crowdFace(t, stagger, cl), head: [clamp(pitch, -35, 35), hy, 0], chest: [4 + breathe(t + stagger * 5, 0.6), cy, 0],
    armL: cl > 0 ? { ik: lerp3(lapL.ik, [0.03 + 0.06 * hit, 1.0, 0.3], cl), pole: [0.8, -0.3, -0.4] } : lapL,
    armR: cl > 0 ? { ik: lerp3(lapR.ik, [-0.03 - 0.06 * hit, 1.0, 0.3], cl), pole: [-0.8, -0.3, -0.4] } : lapR, ...rest });
}

// ------------------------------------------------------------------ the coin (story time)
const COIN_FLY = {};
function coinAt(t) {
  const handR = () => wpos(bellamy.parts.armR.hand, [0.0, -0.1, 0.03]);
  const handL = () => wpos(bellamy.parts.armL.hand, [0.0, -0.1, 0.03]);
  const cuff = () => wpos(bellamy.parts.armL.wrist, [0, 0.0, 0.035]);
  const knuck = (ph) => ({ p: wpos(bellamy.parts.armR.hand, [0.024 * Math.sin(ph * Math.PI), -0.075, 0.03]), rot: [Math.PI / 2, ph * Math.PI, 0] });
  const sleeve = (a, b) => ({ p: lerp3(handL(), cuff(), ease.sineInOut(ramp(t, a, b))), rot: [0.3 + 1.2 * ramp(t, a, b), 0, 0] });
  if (t < INHAND) return t > INTRO - 0.5 && t < BET + 0.3 ? knuck((t - INTRO) * 2.6) : { p: handR(), rot: [0.3, t, 0] };
  if (t < VAN) return { p: handL(), rot: [0.3, t, 0] };
  if (t < VAN + 0.3) return sleeve(VAN, VAN + 0.3);
  if (t < PRODUCE) return { p: cuff(), rot: [1.5, 0, 0], vis: t <= RP1 + 0.01 };
  if (t < INHAND2) return { p: handR(), rot: [0.3, t, 0] };
  if (t < VAN2) return { p: handL(), rot: [0.3, t, 0] };
  if (t < VAN2 + 0.3) return sleeve(VAN2, VAN2 + 0.3);
  if (t < PROD3) return { p: cuff(), rot: [1.5, 0, 0], vis: false };
  if (t < FLIP) {
    const toss = ramp(t, TOSS0, TOSS1);       // a little toss up and back into the palm
    return { p: add3(handR(), [0, 0.32 * Math.sin(Math.PI * toss), 0]), rot: [t * 14 * (toss > 0 && toss < 1 ? 1 : 0), 0, 0] };
  }
  if (t < CATCH) return { p: arc(COIN_FLY.from, COIN_FLY.to, ramp(t, FLIP, CATCH), 1.05), rot: [t * 30, 0.4, 0] };
  const hh = () => wpos(holmes.parts.armL.hand, [0.0, -0.1, 0.035]);
  if (t < HATFLICK) return { p: hh(), rot: [0, 0, 0] };
  if (t < HATHIT) return { p: arc(COIN_FLY.flk, COIN_FLY.hat, ramp(t, HATFLICK, HATHIT), 0.5), rot: [t * 28, 0.3, 0] };
  if (t < RETURN) return { p: arc(COIN_FLY.hat, COIN_FLY.ret, ramp(t, HATHIT, RETURN), 0.45), rot: [t * 24, 0.5, 0] };
  if (t < FLICK) {
    const walk = bump(t, EVERY, TE('everyone') + 0.25, 0.25);
    if (walk > 0.5) {      // over the knuckles
      const ph = (t - EVERY) * 2.4, s_ = Math.sin(ph * Math.PI);
      return { p: wpos(holmes.parts.armL.hand, [0.022 * s_, -0.07, 0.03]), rot: [Math.PI / 2, ph * Math.PI, 0] };
    }
    const held = t > DONT;
    return { p: wpos(holmes.parts.armL.hand, held ? [0.0, -0.135, 0.03] : [0, -0.1, 0.035]), rot: held ? [Math.PI / 2, 0, 0] : [0, 0, 0] };
  }
  const u = t - FLICK;       // flicked up, spinning, out of the top of the frame
  return { p: add3(COIN_FLY.flick, [0.16 * u, 3.4 * u - 1.2 * u * u, 0.05 * u]), rot: [t * 26, 0.3, 0] };
}

// ------------------------------------------------------------------ the haul: where each thing is, in story time
// out of her left sleeve one after another, into the lady's lap; the dove last, up and away over the stalls
const SPILL = [watch1, watch2, strand, purse, watch3, ccase];
const LAP = [V2_SEAT[0], SEAT_H + 0.2, V2_SEAT[2] + 0.24];
const LAND = [[-0.05, 0.0, 0.02, 0.4, 0.2], [0.05, 0.0, -0.03, -0.3, 1.1], [0.0, 0.02, 0.05, 0.1, 2.2], [-0.04, 0.03, -0.02, 0.0, 0.6], [0.06, 0.03, 0.04, 0.5, 1.7], [0.0, 0.05, -0.04, -0.2, 0.9]];
const SLEEVE_W = [0, 0, 0];
function haulAt(i, t) {
  const t0 = SPILL0 + i * SPILL_DT, d = 0.6;
  if (t < t0) return null;
  const [dx, dy, dz, rx, ry] = LAND[i];
  const L = add3(LAP, [dx, dy + (i === 2 ? 0.01 : 0.012), dz]);
  const u = ramp(t, t0, t0 + d);
  const bounce = t > t0 + d ? 0.03 * Math.abs(Math.sin((t - t0 - d) * 14)) * Math.exp(-(t - t0 - d) * 9) : 0;
  const p = add3(arc(SLEEVE_W, L, u, 0.1), [0, bounce, 0]);
  const spin = (1 - u) * 6;
  return { p, rot: i === 2 ? [deg(-80) * u + spin, ry, 0] : [rx * u + spin, ry, 0.3 * spin] };
}
function doveAt(t) {
  if (t < DOVE0) return null;
  const u = ramp(t, DOVE0, DOVE0 + 1.8);
  const a = SLEEVE_W, b = [-0.4, 3.1, -3.2];
  const p = add3(lerp3(a, b, ease.sineIn(u)), [0.25 * Math.sin(u * Math.PI), 0.35 * Math.sin(u * Math.PI), 0]);
  const dir = sub3(b, a);
  return { p, yaw: Math.atan2(dir[0], dir[2]), flap: Math.sin((t - DOVE0) * 26) };
}

// ------------------------------------------------------------------ camera
const ev = (v) => (typeof v === 'function' ? v() : v);
const S_ = ease.sineInOut;
const near = (p, o) => () => add3(ev(p), o);
const LENS = () => iris.world();
const BLH = () => wpos(bellamy.parts.armL.wrist, [0, -0.04, 0]);
const BRH = () => wpos(bellamy.parts.armR.hand, [0, -0.06, 0]);
const HMCU = (dy = 0) => [{ eye: [-0.76, 1.445 + dy, 0.12], look: [-0.92, 1.265 + dy, -0.96], fov: 38, ap: 1.0 }, { eye: [-0.77, 1.445 + dy, 0.05], look: [-0.92, 1.265 + dy, -0.96], fov: 37, ap: 1.0 }];
const LENS_ECU = [{ eye: near(LENS, [-0.12, 0.1, 0.56]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 29, ap: 1.4 }, { eye: near(LENS, [-0.11, 0.09, 0.5]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 28, ap: 1.4 }];
// over the magician's right shoulder: his hands low in the frame, the front row and the woman behind it beyond
const OTS_A = [{ eye: [1.5, 3.3, 2.6], look: [-1.85, 1.2, -1.35], fov: 30, ap: 0.2 }, { eye: [1.47, 3.28, 2.5], look: [-1.85, 1.2, -1.35], fov: 29, ap: 0.2 }];
// over his left shoulder, the other side: her, behind the lady
const OTS_B = [{ eye: [-1.0, 3.2, 2.7], look: [-1.75, 1.15, -1.45], fov: 30, ap: 0.2 }, { eye: [-1.0, 3.18, 2.6], look: [-1.75, 1.15, -1.45], fov: 29, ap: 0.2 }];
const SNATCH = [{ eye: [-0.4, 1.95, 0.35], look: [-0.95, 1.62, -0.85], fov: 52, ap: 0.6 }, { eye: [-0.41, 1.95, 0.3], look: [-0.95, 1.62, -0.85], fov: 51, ap: 0.6 }];
// from the aisle: Holmes's face, the cane out at her, and her, frozen mid-lift
const FRZ = [{ eye: [-3.6, 1.85, -0.3], look: [-1.3, 1.4, -1.28], fov: 56, ap: 0.5 }, { eye: [-3.55, 1.85, -0.33], look: [-1.3, 1.4, -1.28], fov: 55, ap: 0.5 }];
const FRZ_COLD = SNATCH0 + (PNT - 0.4 - SN_STORY);
const SHOTS = [
  // COLD OPEN. the magician from the front row, looking up: the coin in his glove; "Watch the coin!"; the flip
  [0, { eye: [0.3, 1.5, -0.55], look: [-0.08, 2.2, 1.6], fov: 35, ap: 0.4 }, { eye: [0.3, 1.5, -0.45], look: [-0.08, 2.22, 1.6], fov: 34, ap: 0.4 }],
  // slow motion: over his shoulder, the coin turning in the light, every face up at it
  [CO1, ...OTS_A],
  // "Except one.": Holmes, whose eyes are not on the coin
  [T('except') - 0.12, { eye: [-0.8, 1.45, -0.1], look: [-0.94, 1.27, -0.98], fov: 40, ap: 1.0 }, { eye: [-0.81, 1.45, -0.16], look: [-0.94, 1.27, -0.98], fov: 38, ap: 1.0 }],
  // at speed: up, the snatch, the cane out. Freeze. Rewind (the same shot, running backwards)
  [SNATCH0, ...SNATCH],
  [FRZ_COLD, ...FRZ],
  // INTRO. thirty seconds earlier: his gloved hands, the coin walking over his knuckles
  [INTRO, { eye: near(BRH, [0.12, -0.12, -0.62]), look: near(BRH, [0.0, 0.02, 0]), fov: 30, ap: 1.0 }, { eye: near(BRH, [0.11, -0.12, -0.56]), look: near(BRH, [0.0, 0.02, 0]), fov: 29, ap: 1.0 }],
  // the bet: Holmes slumped in the front row, the lens awake
  [BET, { eye: [-0.76, 1.47, 0.12], look: [-0.92, 1.3, -0.96], fov: 46, ap: 1.0 }, { eye: [-0.77, 1.47, 0.05], look: [-0.92, 1.3, -0.96], fov: 44, ap: 1.0 }],
  [ON, ...HMCU()],
  // the vanish, over his shoulder: behind the front row, the watch comes off the chain
  [GONE, ...OTS_A],
  // Iris's replay: close on his left hand and cuff
  [REPLAY0, { eye: near(BLH, [0.3, -0.3, -0.95]), look: near(BLH, [0.0, -0.03, 0]), fov: 16, ap: 1.2 }, { eye: near(BLH, [0.28, -0.28, -0.88]), look: near(BLH, [0.0, -0.03, 0]), fov: 15.5, ap: 1.2 }],
  [SLOW, ...LENS_ECU],
  // "Hmm.": his eyes along the row (from his right, so we see them go)
  [MM, { eye: [-1.58, 1.5, -0.08], look: [-0.95, 1.25, -0.98], fov: 42, ap: 1.0 }, { eye: [-1.55, 1.5, -0.13], look: [-0.95, 1.25, -0.98], fov: 40, ap: 1.0 }],
  // "Once more!": the other shoulder; behind the lady, the purse string goes
  [ONCE, ...OTS_B],
  [AGAIN, ...LENS_ECU],
  [STILL, ...HMCU()],
  // the final trick: over his shoulder again; behind the lady, the pearls
  [FINAL, ...OTS_A],
  // the coin comes down; Holmes is up and has it
  [RISE, ...SNATCH],
  // "Madam. Your sleeve.": the cane out at her; the spotlight swings off the stage and follows it
  [PNT - 0.4, FRZ[0], { eye: [-3.45, 1.85, -0.36], look: [-1.3, 1.22, -1.28], fov: 50, ap: 0.5 }],
  // "Your sleeve.": close on her sleeve, her face, the lady's lap: the hook, the tug, the haul tumbling out, the dove
  [WT('madam', 'sleeve') - 0.12, { eye: [-1.52, 2.08, 0.2], look: [-1.45, 1.1, -1.12], fov: 54, ap: 0.8 }, { eye: [-1.5, 2.04, 0.06], look: [-1.45, 1.1, -1.12], fov: 50, ap: 0.8 }],
  // the magician, tiptoeing for the wings; the coin; the hat; the curtain
  [HATFLICK - 0.15, { eye: [1.3, 2.3, -2.4], look: [2.2, 2.05, 1.4], fov: 40, ap: 0.4 }, { eye: [1.31, 2.3, -2.3], look: [2.2, 2.05, 1.4], fov: 39, ap: 0.4 }],
  [DOES, ...HMCU()],
  [WAS, ...LENS_ECU],
  [EVERY, ...HMCU()],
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
  if (t < 0.16) g = { ...g, fade: 0.85 * (1 - ez(t, 0, 0.16)), fadeCol: [1, 1, 1] };                  // the loop's white, going
  else if (t >= CO1 && t < SNATCH0) g = { ...g, sat: 0.9, con: 1.12, vig: 0.46 };                   // slow motion
  else if (t >= FREEZE && t < REWIND) {
    const f = 1 - ez(t, FREEZE, FREEZE + 0.22);
    g = { ...g, sat: 0.55, con: 1.16, vig: 0.5, fade: 0.85 * f, fadeCol: [1, 1, 1] };
  } else if (t >= REWIND && t < INTRO) g = { ...g, sat: 0.25, con: 1.2, vig: 0.6, lift: [0.03, 0.03, 0.05] };
  else if (t >= INTRO && t < INTRO + 0.25) g = { ...g, fade: 0.8 * (1 - ez(t, INTRO, INTRO + 0.25)), fadeCol: [1, 1, 1] };
  else if (inReplay(t)) {         // Iris's replay: blue-grey, a flash in and out
    const f = 1 - ez(t, REPLAY0, REPLAY0 + 0.18);
    g = { ...g, sat: 0.28, con: 1.14, vig: 0.5, lift: [0.0, 0.03, 0.06], gain: [0.86, 1.0, 1.12], fade: 0.7 * f, fadeCol: [0.6, 0.95, 1] };
  } else if (t >= REPLAY1 && t < REPLAY1 + 0.18) g = { ...g, fade: 0.6 * (1 - ez(t, REPLAY1, REPLAY1 + 0.18)), fadeCol: [0.6, 0.95, 1] };
  else if (t > DUR - 0.18) g = { ...g, fade: 0.92 * ez(t, DUR - 0.18, DUR - 0.01), fadeCol: [1, 1, 1] };     // up into the light: white, and round again
  return g;
}

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
// the lady, as her lap fills: eyes down at it
function downAtLap(P_, x) {
  const k = ez(x, SPILL0 + 0.2, SPILL0 + 0.6) * (1 - ez(x, DOES, DOES + 0.6));
  if (k > 0) { P_.head = [lerp(P_.head[0], 34, k), lerp(P_.head[1], 6, k), 0]; P_.chest = [P_.chest[0] + 6 * k, P_.chest[1] * (1 - k), 0]; }
  return P_;
}
function poseAll(tt, t) {
  poseSeq(bellamy, tt, bellSegs.map(([a, f, b]) => [a, (x) => f(x, t), b])); hatAt(tt);
  poseSeq(holmes, tt, holmesSegs);
  const cw = coinAt(tt); COIN_W = cw.p;
  poseSeq(asst, tt, aSegs);
  const spill = ez(tt, SPILL0 + 0.1, SPILL0 + 0.4);
  const pat = bump(tt, SPILL0 + 0.4, DOES + 0.8, 0.3);
  poseSeq(v1, tt, [[-99, (x) => sitter(v1, V1_SEAT, x, 0.2, true, pat > 0 ? { armR: { ik: lerp3(lapR.ik, [0.02 + 0.03 * Math.sin(x * 9), 1.02, 0.2], pat), pole: [-0.8, -0.3, -0.4] } } : {})]]);
  poseSeq(v2, tt, [[-99, (x) => downAtLap(sitter(v2, V2_SEAT, x, 0.05, false, { armL: { ik: lerp3([0.06, 0.64, 0.3], [0.17, 1.02, 0.24], spill), pole: [0.8, -0.2, -0.4] }, armR: { ik: lerp3([-0.06, 0.64, 0.3], [-0.17, 1.02, 0.24], spill), pole: [-0.8, -0.2, -0.4] } }), x)]]);
  for (const e of extras) applyPose(e.c, sitter(e.c, e.seat, tt, e.stagger, e.clap));
  return cw;
}
function seek(t) {
  const tt = storyT(t);
  const cw = poseAll(tt, t);
  // the coin
  if (cw.vis === false && !inReplay(t)) coin.visible = false;
  else placeAt(coin, cw.p, cw.rot);
  if (tt > FLICK && t > DUR - 0.02) coin.visible = false;
  // the cane: upright between his knees; standing, out at her, then hooked on her wrist
  const hh = wpos(holmes.parts.armR.hand, [0, -0.05, 0.0]);
  let tip;
  if (tt < RISE || tt >= SIT0 + 0.35) tip = add3(H_SEAT, [-0.2, 0, 0.56]);
  else {
    const out = ez(tt, PNT - 0.25, PNT + 0.2, ease.cubicOut);
    const hook = ez(tt, HOOK - 0.4, HOOK, ease.cubicInOut), tug = ez(tt, TUG - 0.05, TUG + 0.22, ease.cubicOut);
    const tgt = add3(A_HEAD, [0, -0.25, 0]), u = sub3(tgt, hh), d = len3(u);
    const pt = add3(hh, u, 0.82 / d);
    const hang = add3(hh, [0.02, -0.8, 0.1]);
    tip = lerp3(lerp3(hang, pt, out), lerp3(HOOKP, TUGP, tug), hook);
    if (tt >= SIT0) tip = lerp3(tip, add3(H_SEAT, [-0.2, 0, 0.56]), ez(tt, SIT0, SIT0 + 0.35));
  }
  const dir = sub3(hh, tip);
  placeAlong(cane, tip, add3(hh, dir, 0.1 / len3(dir)));
  // the watch on his chain until she lifts it; in her left glove; up her sleeve; out again with the rest
  const g1 = tt >= LIFT1 && tt < TUCK1;
  if (tt < LIFT1) placeAt(watch1, wpos(v1.parts.chest, [-0.04, 0.2, 0.16]), [deg(90), 0, 0.1 * Math.sin(tt * 2)], 1.4);
  else if (g1) placeAt(watch1, wpos(asst.parts.armR.hand, [0, -0.12, 0.02]), [deg(90) + 0.25 * Math.sin(tt * 6), 0, 0.2 * Math.sin(tt * 4)], 1.4);
  else watch1.visible = false;
  // the purse on its cord off the back of her chair; snipped into the assistant's glove; up her sleeve
  if (tt < SNIP) { placeAt(purse, add3(PURSE_HOOK, [0, -0.25, 0.02]), [0, 0.3, 0], 1.3); placeAlong(cord, PURSE_HOOK, add3(PURSE_HOOK, [0, -0.1, 0.02]), 0.1); }
  else if (tt < TUCK2) { placeAt(purse, wpos(asst.parts.armL.hand, [0, -0.2, 0.03]), [0, 0.3, 0], 1.3); placeAlong(cord, PURSE_HOOK, add3(PURSE_HOOK, [0, -0.06, -0.01]), 0.06); }
  else { purse.visible = false; placeAlong(cord, PURSE_HOOK, add3(PURSE_HOOK, [0, -0.06, -0.01]), 0.06); }
  // the pearls: round the lady's neck; lifted; in the assistant's fingers; spilled
  pearlsOn.visible = tt < LIFT3 + 0.15;
  strand.visible = false;
  if (tt >= LIFT3 + 0.15 && tt < SPILL0 + 2 * SPILL_DT) placeAt(strand, wpos(asst.parts.armL.hand, [0, -0.1, 0.02]), [0, 0, 0.15 * Math.sin(tt * 5)]);
  // the haul
  for (const [i, o] of SPILL.entries()) {
    if (o === strand && tt < SPILL0 + 2 * SPILL_DT) continue;
    if (o === watch1 && tt < SPILL0) continue;
    if (o === purse && tt < SPILL0) continue;
    const h = haulAt(i, tt);
    if (h) placeAt(o, h.p, h.rot, o === strand ? 1.2 : 1.5); else if (o !== watch1 && o !== purse) o.visible = false;
  }
  const dv = doveAt(tt);
  if (dv && tt < DOVE0 + 1.8) { placeAt(dove, dv.p, [0, dv.yaw, 0], 1.0); for (const [k, w] of dove.userData.wings.entries()) w.rotation.z = (k ? -1 : 1) * deg(10 + 45 * dv.flap); } else dove.visible = false;
  // Iris
  iris.at(tt >= SLOW && tt < MM ? 0.35 : t >= WAS && t < EVERY ? 0.15 : 0.5 + 0.5 * irisLevel(t), 0.5 + 0.5 * irisLevel(t), 0);
  if (t >= INTRO && t < BET + 0.2) {     // asleep until the bet; she wakes with a stutter
    const on = t < BET ? 0 : (Math.floor((t - BET) * 22) % 3 === 0 && t < BET + 0.18) ? 0.15 : ez(t, BET, BET + 0.2);
    iris.at(0.4 + 0.6 * on, on);
    if (on < 0.05) iris.glowM.color.setRGB(0.03, 0.05, 0.06);
  }
  // ---- camera
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  // ---- light: the follow spot (on the magician; at "Madam" it swings onto her; at the coin's flick, back onto him),
  // the footlights, the gas sconces, a warm fill over the stalls
  env.update(t, [[-1e6, 'hall'], [1e6, 'hall']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 2.5, 12), sunDir: [0.1, 0.9, -0.6] });
  const bh = headOf(bellamy, -0.5);
  const swing = ez(tt, MADAM - 0.05, MADAM + 0.45, ease.cubicInOut) * (1 - ez(tt, HATFLICK - 0.1, HATFLICK + 0.4, ease.cubicInOut));
  const spotOn = lerp3(add3(bh, [0, 0.3, 0]), add3(A_HEAD, [0, -0.2, 0]), swing);
  prac.begin();
  prac.put(lerp3(add3(bh, [0.2, 1.6, -1.4]), add3(A_HEAD, [0.6, 1.0, 1.0]), swing), '#fff1d8', 2.4, 5.5, 1.2);
  prac.put([0, 1.1, 0.3], '#ffd49a', 1.2, 4.5, 1.4);
  prac.put([1.7, 2.4, 0.4], '#ffe0b8', 0.9 * ez(tt, TIPTOE0, TIPTOE0 + 0.5), 3.0, 1.4);   // the wings, where he is heading
  prac.put([-1.4, 2.8, -1.4], '#ffcf98', 0.9, 5.5, 1.3);
  prac.put([-2.0, 2.3, -0.9], '#ffd8a8', 0.55, 2.6, 1.5);          // a little light on the woman behind the row
  prac.put(hall.SCONCES[0], '#ffcf80', 0.5, 3.5, 1.6);
  prac.put([1.4, 2.6, -2.6], '#ffcf98', 0.5, 5, 1.4);
  if (!q.has('noiris')) prac.put(iris.world(), '#6ff4ff', (t >= INTRO && t < BET ? 0 : 1) * (0.03 + 0.07 * irisLevel(t)), 0.4, 2);
  prac.end();
  const from = [0.4, 4.9, -5.6];
  beam.aim(from, sub3(spotOn, from), 1.0, 1.0, len3(sub3(spotOn, from)) * 1.1, '#ffe6b8', 0.11);
  setRim(camera, [0.3, 0.6, 0.75], '#ffe2b8', 0.5);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
}
// paths that depend on poses at other moments, worked out once: the flip, the flick to the hat and back, the hook,
// the sleeve the haul comes out of, the flick at the end
{
  const bs = bellSegs.map(([a, f, b]) => [a, (x) => f(x, x), b]);
  const aPose = (x) => { poseSeq(asst, x, aSegs); };
  poseSeq(v1, INHAND, [[-99, (x) => sitter(v1, V1_SEAT, x, 0.2, true)]]);
  CHAIN_W.splice(0, 3, ...wpos(v1.parts.chest, [-0.04, 0.22, 0.16]));
  poseSeq(v2, FINAL, [[-99, (x) => sitter(v2, V2_SEAT, x, 0.05, false)]]);
  NECK_W.splice(0, 3, ...wpos(v2.parts.neck, [0, 0.0, -0.05]));
  aPose(HOOK - 0.5);
  HOOKP.splice(0, 3, ...wpos(asst.parts.armL.wrist, [0, 0, 0]));
  TUGP.splice(0, 3, ...add3(HOOKP, [0.3, 0.06, 0.26]));
  poseSeq(asst, TUG + 0.3, aSegs);
  SLEEVE_W.splice(0, 3, ...wpos(asst.parts.armL.wrist, [0, 0.03, 0]));
  poseSeq(bellamy, FLIP, bs); COIN_FLY.from = wpos(bellamy.parts.armR.hand, [0.0, -0.1, 0.03]);
  poseSeq(holmes, CATCH, holmesSegs); COIN_FLY.to = wpos(holmes.parts.armL.hand, [0.0, -0.1, 0.035]);
  poseSeq(holmes, HATFLICK, holmesSegs); COIN_FLY.flk = wpos(holmes.parts.armL.hand, [0.0, -0.1, 0.035]);
  poseSeq(holmes, RETURN, holmesSegs); COIN_FLY.ret = wpos(holmes.parts.armL.hand, [0.0, -0.1, 0.035]);
  poseSeq(bellamy, HATHIT, bs); hatAt(HATHIT - 0.01); COIN_FLY.hat = wpos(hat, [0.02, 0.21, 0]);
  B_HAT.splice(0, 3, ...COIN_FLY.hat);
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
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', NAVY = '#0e1424', ROSE = '#ff9ab0';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const SERIES = 'HOLMES vs. THE MACHINE';
const SUB = 'ROUND 2  ·  THE MUSIC HALL';
// the top bar: only once the bet is on; not over the shots where a face would be under it
const topHidden = (t) => t < ON || (t >= RISE && t < HATFLICK - 0.15);
function drawTop(t) {
  if (topHidden(t)) return;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.14);
  gr.addColorStop(0, 'rgba(10,6,8,0.8)'); gr.addColorStop(0.6, 'rgba(10,6,8,0.38)'); gr.addColorStop(1, 'rgba(10,6,8,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.14);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 34);
  const a = 'HOLMES', v = '  vs.  ', b = 'THE MACHINE';
  g.letterSpacing = `${4 * SCALE}px`;
  const BOX = 52 * SCALE, GAP = 16 * SCALE;
  const drop = ease.cubicOut(ramp(t, ON, ON + 0.35));
  g.translate(0, -60 * SCALE * (1 - drop));
  const wa = g.measureText(a).width, wv = g.measureText(v).width, wb = g.measureText(b).width;
  let x = W / 2 - (wa + wv + wb + 2 * (BOX + GAP)) / 2; g.textAlign = 'left';
  g.fillStyle = Y; g.fillText(a, x, H * 0.04); x += wa;
  const digit = (n, col, x0, k) => {
    g.save(); g.translate(x0 + GAP / 2 + BOX / 2, H * 0.04); g.scale(k, k);
    g.fillStyle = col; g.beginPath(); g.roundRect(-BOX / 2, -BOX / 2, BOX, BOX, 10 * SCALE); g.fill();
    g.fillStyle = NAVY; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillText(n, 0, 2 * SCALE); g.restore();
  };
  digit(t >= POINTT ? '2' : '1', Y, x, Math.min(spring(t, t >= POINTT ? POINTT : ON, { freq: 3.4, damp: 0.45 }), 1.25)); x += BOX + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
  digit(t >= POINTM ? '1' : '0', CY, x - GAP, Math.min(spring(t, t >= POINTM ? POINTM : ON + 0.08, { freq: 3.4, damp: 0.45 }), 1.25)); x += BOX + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = CY; g.fillText(b, x, H * 0.04);
  g.letterSpacing = '0px'; g.textAlign = 'center';
  g.fillStyle = 'rgba(255,255,255,0.82)'; g.font = font(600, 24); spaced(SUB, W / 2, H * 0.064, 4);
  g.restore();
}

// captions: who is talking (a pill: HOLMES yellow, IRIS cyan, BELLAMY rose, none for the narrator), then up to four words
const HOT = /^(coin|everyone|except|staring|eyes|thousand|crack|on|hand|gone|sleeve|point|slow|hmm|once|closely|same|watching|final|madam|trick|stealing|don't)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', iris: 'Iris', ai: 'AI', i: 'I', "i'll": "I'll", "i've": "I've" };
const lines = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ t: w.t, raw: w.w.replace(/["“”]/g, '') }));
  let cur = [];
  let sent = true;
  const flush = () => { if (cur.length) { lines.push({ words: cur, chunkEnd: c.end, who: c.who, key: c.key, sent }); sent = /[.?!:]$/.test(cur[cur.length - 1].raw); } cur = []; };
  ws.forEach((w) => {
    cur.push(w);
    const len = cur.map((x) => x.raw).join(' ').length;
    if (/[.,:?!]$/.test(w.raw) || cur.length >= 4 || len > 17) flush();
  });
  flush();
}
lines.forEach((l) => { l.t0 = l.words[0].t; });
lines.forEach((l, i) => { const nx = lines[i + 1]; l.t1 = nx ? Math.min(nx.t0, l.chunkEnd + 0.4) : l.chunkEnd + 0.6; });
// a caption that is done does not carry over a cut
lines.forEach((l) => { const c = CUTS.find((x) => x > l.chunkEnd - 0.02 && x < l.t1); if (c) l.t1 = c; });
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
  if (texts[0] && L.sent) texts[0] = texts[0].charAt(0).toUpperCase() + texts[0].slice(1);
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
  { t0: BET + 0.3, t1: ON, title: 'UPGRADE', box: () => pointBox(iris.world(), 0.045), items: [['SLOW-MO: ON', BET + 0.45], ['1000 FRAMES / SEC', ITEM('bet', 'thousand')]] },
  { t0: SLEEVE0, t1: REPLAY1, title: 'REPLAY · FOUND', box: () => pointBox(BLH(), 0.06), items: [['COIN: LEFT SLEEVE', ITEM('replay', 'left')], ['POINT: IRIS', ITEM('replay', 'point'), CY]] },
];
const PANEL_W = 380, ROW = 46;
function hudLayout(t) {
  const out_ = [];
  for (const h of HUDS) {
    if (t < h.t0 || t >= h.t1) continue;
    const b = h.box(); if (!b) continue;
    const pw = PANEL_W * SCALE, ph = (62 + h.items.length * ROW + 14) * SCALE;
    const faces = FACES.map((c) => faceBox(c)).filter(Boolean);
    if (inReplay(t)) faces.push(REPLAY_RECT());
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

// ---- Iris's replay: a scrub bar and a frame counter low in the frame, scan lines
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

// ---- the cold open's marks: a ring round the coin in the air; the question on the freeze; the rewind; the tag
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
const HOOK_Q = [['Why did Sherlock just', null], ['ruin the magic show?', 'ruin']];
function drawCold(t, measure = false) {
  const R_ = [];
  const R0 = WT('cold1', 'watching') - 0.1;
  if (t >= R0 && t < T('except') - 0.12) {
    const b = pointBox(COIN_W, 0.03); if (b) {
      const k = ease.cubicOut(ramp(t, R0, R0 + 0.3));
      const [cx, cy, r] = measure ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.max(46 * SCALE, (b[2] - b[0]) / 2 + 22 * SCALE)] : circleMark(b, k, Y);
      if (t >= R0 + 0.2) R_.push(pill('THE COIN', cx, cy - r - 52 * SCALE, Y, NAVY, 36, measure, 0, Math.min(spring(t, R0 + 0.2, { freq: 3.2, damp: 0.5 }), 1.1)));
    }
  }
  if (t >= FREEZE + 0.1 && t < REWIND) {       // the question, on the freeze
    const k = Math.min(spring(t, FREEZE + 0.1, { freq: 3.0, damp: 0.55 }), 1.08);
    g.save(); g.font = font(800, 74); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    HOOK_Q.forEach(([line, hot], i) => {
      const y = H * (0.085 + i * 0.055);
      const w = g.measureText(line).width;
      R_.push([W / 2 - w / 2 - 10 * SCALE, y - 50 * SCALE, W / 2 + w / 2 + 10 * SCALE, y + 50 * SCALE]);
      if (measure) return;
      g.save(); g.translate(W / 2, y); g.scale(k, k);
      g.strokeStyle = 'rgba(6,8,12,0.95)'; g.lineWidth = 14 * SCALE; g.strokeText(line, 0, 0);
      if (!hot) { g.fillStyle = '#ffffff'; g.fillText(line, 0, 0); } else {
        const words = line.split(' '); let xx = -w / 2; g.textAlign = 'left';
        for (const wd of words) { g.fillStyle = wd === hot ? Y : '#ffffff'; g.fillText(wd, xx, 0); xx += g.measureText(wd + ' ').width; }
      }
      g.restore();
    });
    g.restore();
  }
  if (t >= REWIND && t < INTRO) {
    if (!measure) {
      g.save(); g.fillStyle = 'rgba(0,0,0,0.18)';
      for (let y = 0; y < H; y += 6 * SCALE) g.fillRect(0, y, W, 2 * SCALE);
      const by = ((t - REWIND) * 2.6 % 1) * H; g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, by, W, 70 * SCALE);
      g.restore();
      g.save(); g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10 * SCALE;
      const x0 = 70 * SCALE, y0 = H * 0.2, s_ = 34 * SCALE;
      for (const dx of [0, s_ * 1.05]) { g.beginPath(); g.moveTo(x0 + dx + s_, y0 - s_ / 2); g.lineTo(x0 + dx, y0); g.lineTo(x0 + dx + s_, y0 + s_ / 2); g.closePath(); g.fill(); }
      g.font = font(800, 40); g.textBaseline = 'middle'; g.textAlign = 'left'; spaced('REWIND', x0 + s_ * 2.4, y0 + 2 * SCALE, 4);
      g.restore();
    }
    R_.push([40 * SCALE, H * 0.2 - 30 * SCALE, 380 * SCALE, H * 0.2 + 30 * SCALE]);
  }
  if (t >= INTRO && t < INTRO + 1.9) {
    const k = Math.min(spring(t, INTRO + 0.05, { freq: 3, damp: 0.55 }), 1.08) * (1 - ez(t, INTRO + 1.6, INTRO + 1.9));
    R_.push(pill('30 SECONDS EARLIER', W / 2, H * 0.7, 'rgba(10,12,18,0.88)', Y, 40, measure, 0, Math.max(k, 0.001)));
  }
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
    for (const o of [dove, watch2, ccase]) if (o.visible) ps.push(wpos(o));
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
  drawReplay(t); drawCold(t);
  drawHud(t); drawTop(t); drawCaption(t);
}

// ---- the face rule: no caption, HUD panel or banner over a face. faceCheck(t) lists every overlap.
function textRects(t) {
  const R = [];
  g.font = font(800, 34); let w = g.measureText(SERIES).width + 270 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.04 + 24 * SCALE]]);
  g.font = font(600, 24); w = g.measureText(SUB).width + 120 * SCALE;
  if (!topHidden(t)) R.push(['sub', [W / 2 - w / 2, H * 0.064 - 20 * SCALE, W / 2 + w / 2, H * 0.064 + 20 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && t < x.t1);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  seek(t); for (const h of hudLayout(t)) R.push(['hud ' + h.h.title, h.rect]);
  drawReplay(t, true).forEach((r) => R.push(['replay', r]));
  drawCold(t, true).forEach((r) => R.push(['cold', r]));
  return R;
}
const NAMES = ['holmes', 'bellamy', 'assistant', 'v1', 'v2', ...extras.map((e, i) => 'x' + i)];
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

// ---- the thumbnail: the freeze, the question on top
function thumb() {
  const t = FREEZE + 0.8;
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
  for (const [k, s_] of ['WHY DID HE JUST RUIN', 'THE MAGIC SHOW?'].entries()) { g.strokeText(s_, W / 2, H * 0.86 + k * 92 * SCALE); g.fillStyle = k === 1 ? Y : '#ffffff'; g.fillText(s_, W / 2, H * 0.86 + k * 92 * SCALE); }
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
  cues: { CO1, SNATCH0, FREEZE, REWIND, INTRO, BET, ON, GONE, INHAND, VAN, SPREAD, REPLAY0, REPLAY1, SLEEVE0, POINTM, SLOW, MM, ONCE, PRODUCE, INHAND2, VAN2, SPREAD2,
    AGAIN, STILL, FINAL, PROD3, TOSS0, TOSS1, FLIP, RISE, CATCH, PNT, MADAM, HOOK, TUG, SPILL0, SPILL_DT, DOVE0, TIPTOE0, HATFLICK, HATHIT, RETURN, BONK, SIT0,
    DOES, POINTT, WAS, EVERY, DONT, FLICK, DUR, CUTS, CLAPS, LIFT1, SNIP, LIFT3,
    IRIS: tl.chunks.filter((c) => c.who === 'iris').map((c) => [c.start, c.end, c.words.map((w) => w.t)]),
    HUDITEMS: HUDS.flatMap((h) => [h.t0, ...h.items.map((x) => x[1])]) },
};
window.__dbg = { storyT, seek, holmes, bellamy, asst, v1, v2, extras, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, faceCheck, faceBox, hudLayout, iris, coin, cane, COIN_FLY, HOOKP, TUGP, SLEEVE_W, CHAIN_W, NECK_W };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
