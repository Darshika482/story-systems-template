// HOLMES vs. THE MACHINE, round 3: Hacked.
// Every frame is seek(t), a pure function of time. The London docks at night, in fog. Cold open: "Step left, Holmes."
// Holmes, under a crane, glances at the lens on his lapel and steps right; the chain snaps and a crate smashes into the
// spot on his left. Freeze: why did Sherlock's AI try to kill him? Rewind two minutes: Iris tracks two of Moriarty's
// men by their footprints and finds them first (2-2). Then, for three frames, her lens flickers red, and from then on
// she calls him "Holmes". She steers him under the crane. He steps right. "You never call me Holmes." On the back of
// the lens: a brass spider with a red eye and an M. "Clever, Sherlock." "Good evening, Professor." Into the river with
// it. Iris comes back: "Did I... hurt you?" "You missed." 3-2. On the river bed the spider's red eye opens, and the
// film loops to "Step left, Holmes."
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow moves only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, poseBlend, walkParts } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildDocks, buildCrane, buildCrate, buildPlanks, buildChain, buildBarrel, buildSpider, buildHeldLens, buildFootprints,
  buildPuffs, buildSplash, addIris, PATH_Z, WATER_Y, BED_Y, CRATE_X, CRATE_Z, HOOK_W } from './lib/sets_docks.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const WT = (k, word, n = 0) => { const c = tl.chunks.find((x) => x.key === k); const ws = c.words.filter((x) => x.w.toLowerCase().replace(/[^a-z']/g, '') === word); if (!ws[n]) throw new Error('no word ' + word + ' in ' + k); return ws[n].t; };
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.docks = { ...PRESETS.night, top: C_('#0a1222'), hor: C_('#22324a'), sun: C_('#9ab4e8'), sunI: 0.42, hemiS: C_('#6a80b0'), hemiG: C_('#1a2230'), hemiI: 0.78, fog: C_('#1e2c40'), fogN: 2.5, fogF: 17 };
env.clouds.visible = false;
const docks = buildDocks(scene);
const crane = buildCrane(scene);

// ------------------------------------------------------------------ cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
holmes.parts.pipe.visible = false; holmes.parts.magnifier.visible = false;
const iris = addIris(holmes);
const P = (o) => { const c = buildPerson(o); scene.add(c.root); return c; };
const HENCH = { style: 'coat', coat: '#1a1c22', top: '#1a1c22', tie: '#2a2a2a', pants: '#14161a', hat: 'fedora', hatColor: '#101216', skin: '#d0b090', hair: '#1a1414', hairStyle: 'short', shoes: '#0e0e10', browColor: '#1a1414' };
const m1 = P({ ...HENCH, name: 'm1', h: 1.04, mustache: true }), m2 = P({ ...HENCH, name: 'm2', h: 0.98, coat: '#22201c', top: '#22201c' });
const FACES = [holmes, m1, m2];
const NAMES = ['holmes', 'm1', 'm2'];
Object.assign(m1.exprs, { grim: { eye: [4.0, 3.0], brow: [14, 6, 14, 6], mouth: 'flat' } });
Object.assign(m2.exprs, { grim: { eye: [4.0, 3.0], brow: [14, 6, 14, 6], mouth: 'flat' } });
patchRim(scene);
const prac = new Practicals(scene, 9);

// props
const crate = buildCrate(scene); crate.matrixAutoUpdate = false;
const wreck = buildCrate(scene); wreck.matrixAutoUpdate = false;
const planks = buildPlanks(scene, 14);
const chainLo = buildChain(scene), chainHi = buildChain(scene);
chainLo.matrixAutoUpdate = false; chainHi.matrixAutoUpdate = false;
const barrel = buildBarrel(scene); barrel.matrixAutoUpdate = false;
const held = buildHeldLens(scene); held.j.matrixAutoUpdate = false;
const spider = buildSpider(scene); spider.g.matrixAutoUpdate = false;
const dust = buildPuffs(scene, 18), mist = buildPuffs(scene, 14);
const splash = buildSplash(scene);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
function placeAt(obj, pos, rot = [0, 0, 0], sc = 1) { _e.set(...rot); _q.setFromEuler(_e); obj.matrix.compose(_v.set(...pos), _q, typeof sc === 'number' ? _s.set(sc, sc, sc) : _s.set(...sc)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true); }
const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
function placeAlong(obj, from, to, sy = 1) {
  _d.set(...sub3(to, from)).normalize(); _q.setFromUnitVectors(_up, _d);
  obj.matrix.compose(_v.set(...from), _q, _s.set(1, sy, 1)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true);
}
function applyAny(c, P_) { if (P_._blend) { const [A, B, k] = P_._blend; poseBlend(c, A, B, k); } else applyPose(c, P_); }
function poseSeq(c, t, segs, bl = 0.3) {
  let i = 0;
  while (i < segs.length - 1 && t >= segs[i + 1][0]) i++;
  const P_ = segs[i][1](t);
  const b = segs[i][2] ?? bl;
  if (i > 0 && b > 0 && t < segs[i][0] + b) { const Pp = segs[i - 1][1](t); poseBlend(c, Pp, P_, ease.sineInOut((t - segs[i][0]) / b)); return P_; }
  applyAny(c, P_);
  return P_;
}
const breathe = (t, k = 1) => 1.5 * Math.sin(t * 2.1) * k;
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const speaking = (t, who) => tl.chunks.find((c) => c.who === who && t >= c.start && t <= c.end);
const rotY = (yaw, l) => { const a = deg(yaw); return [l[0] * Math.cos(a) + l[2] * Math.sin(a), l[1], -l[0] * Math.sin(a) + l[2] * Math.cos(a)]; };
function toRoot(p, pos, yaw) {
  const dx = p[0] - pos[0], dz = p[2] - pos[2], a = deg(yaw);
  return [dx * Math.cos(a) - dz * Math.sin(a), p[1] - (pos[1] ?? 0), dx * Math.sin(a) + dz * Math.cos(a)];
}
function lookAngles(from, to, yaw) {
  const d = sub3(to, from), h = Math.hypot(d[0], d[2]);
  let y = Math.atan2(d[0], d[2]) * 180 / Math.PI - yaw;
  while (y > 180) y -= 360; while (y < -180) y += 360;
  return [Math.atan2(-d[1], h) * 180 / Math.PI, y];
}
const arc = (a, b, u, h) => add3(lerp3(a, b, u), [0, h * 4 * u * (1 - u), 0]);
const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------------------------ beat times (story time = the docks' own clock)
const INTRO = T('tracks') - 0.25, GOOD = T('good'), THERE = T('there'), FIRST = WT('there', 'first');
const FLEE = TE('there') + 0.05, FLICKER = TE('there') + 0.55, GL0 = FLICKER + 0.04, GL1 = GL0 + 0.07;
const AHEAD = T('ahead'), SLOWW = TE('ahead') + 0.1, LEFT = T('left'), STOP = LEFT - 0.05;
const GLANCE0 = SLOWW + 0.3, GLANCE1 = TE('left') + 0.02;
const STEP = TE('left') + 0.32, SNAP = STEP + 0.12;
const RECALC = T('recalc'), NEVER = T('never');
const UNPIN = TE('never') + 0.15, RAISE = UNPIN + 0.35, TURN0 = UNPIN + 0.85, TURN1 = TURN0 + 0.45;
const CLEVER = T('clever'), EVENING = T('evening'), PINCH = TE('evening') + 0.1, TOSS = PINCH + 0.5, PLOP = TOSS + 0.62;
const BACK0 = PINCH + 0.15, BACK1 = PINCH + 0.75;           // Iris boots back up; the lens turned back round to us
const REMEMBER = T('remember'), CRATEL = T('crate'), PIN0 = CRATEL + 0.25, PIN1 = PIN0 + 0.7;
const HURT = T('hurt'), MISSED = T('missed'), WALK = TE('missed') + 0.45, SINK0 = WALK + 1.0;
const EYE_OPEN = DUR - 0.95;
// the crate: it hangs, swaying, from the crane's hook; the chain snaps; it falls under gravity and smashes
const SWAY = (tt) => 0.035 * Math.sin(tt * 1.3) + 0.012 * Math.sin(tt * 2.9);
const DROP = 0.9;      // hook to crate centre
const C0 = [CRATE_X, HOOK_W[1] - DROP * Math.cos(SWAY(SNAP)), HOOK_W[2] - DROP * Math.sin(SWAY(SNAP))];
const SMASH = SNAP + Math.sqrt(2 * (C0[1] - 0.4) / 9.8);
const TURNW0 = SMASH + 0.3, TURNW1 = TURNW0 + 0.6;
// the cold open: the crate in real time from "Step left, Holmes", a freeze in the dust, a rewind two minutes
const OFF = LEFT - T('left0');
const FREEZE = SMASH + 0.28 - OFF, FROZEN = SMASH + 0.28;
const REWIND = TE('kill') + 0.2;
function storyT(t) {
  if (t < FREEZE) return t + OFF;
  if (t < REWIND) return FROZEN;
  if (t < INTRO) return lerp(FROZEN, INTRO, ease.quadIn(ramp(t, REWIND, INTRO - 0.04)));
  return t;
}

// ------------------------------------------------------------------ places
const X0 = -9.5, V = 0.93, XSLOW = X0 + V * (SLOWW - INTRO);
const STEP_Z = PATH_Z + 0.62;
function HX(tt) {
  if (tt < SLOWW) return X0 + V * (tt - INTRO);
  if (tt < STOP) return lerp(XSLOW, 0, ease.quadOut(ramp(tt, SLOWW, STOP)));
  if (tt < WALK + 0.3) return 0;
  return 0.75 * (tt - WALK - 0.3) ** 2 / (1 + (tt - WALK - 0.3)) + 0.2 * Math.max(0, tt - WALK - 0.3);
}
const HZ = (tt) => lerp(PATH_Z, STEP_Z, ez(tt, STEP, STEP + 0.24, ease.cubicOut));
const walkAmt = (tt) => tt < SLOWW ? 1 : tt < STOP ? 1 - ease.quadIn(ramp(tt, SLOWW, STOP)) : tt > WALK + 0.3 ? ez(tt, WALK + 0.3, WALK + 0.9) : 0;
const HYAW = (tt) => lerp(lerp(90, 180, ez(tt, TURNW0, TURNW1, ease.cubicInOut)), 90, ez(tt, WALK, WALK + 0.5, ease.cubicInOut));
const M1_POS = [2.05, 0, 2.95], M2_POS = [2.7, 0, 3.5];
const SPL = [0.55, WATER_Y, -1.35], BED_SP = [0.72, BED_Y + 0.012, -1.72];
const LENS_L = [0, 0, 0];       // the lens on his lapel, root-local (filled in at init)
const TOSS_FROM = [0, 0, 0];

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
function holmesFace(t, quiet) {
  const c = holmesVoice(t);
  if (!c) return quiet;
  const base = quiet === 'surprised' ? 'neutral' : quiet;
  const o = Math.max(venv('holmes', t + 0.03), 0.85 * venv('holmes', t - 0.02));
  return talkExpr(base, o, stressNear(t) ? 1 : 0, base === 'smug' || base === 'deducing' ? 1.2 : 0);
}
const restR = [-0.19, 0.86, 0.08], restL = [0.19, 0.86, 0.08];
const HOLD = [-0.03, 1.36, 0.36];
function holmesPose(tt) {
  const x = HX(tt), z = HZ(tt), yaw = HYAW(tt);
  const amt = walkAmt(tt);
  const w = walkParts((x - X0) / 1.45 * Math.PI * 2, 'walk', amt);
  const P_ = { pos: [x, 0, z], yaw, ...w, kneeL: w.kneeL ?? 4, kneeR: w.kneeR ?? 4 };
  P_.chest = [(w.chest?.[0] ?? 0) + 3 + breathe(tt), w.chest?.[1] ?? 0, 0];
  let quiet = 'deducing';
  // the head: down at the glowing prints while he follows them; the two glances at the lens
  let hp = 10 * (tt < FLICKER ? 1 : 0.4), hy = 0;
  if (tt >= THERE - 0.2 && tt < FLEE + 0.6) { hp = -2; hy = 4; }
  const g0 = bump(tt, GLANCE0, GLANCE0 + 0.75, 0.22), g1 = bump(tt, GLANCE1, GLANCE1 + 0.32, 0.1);
  hp = lerp(hp, 26, Math.max(g0, g1)); hy = lerp(hy, 10, Math.max(g0, g1));
  // the step right; the flinch from the smash; a look down at the wreck
  const st = bump(tt, STEP - 0.02, STEP + 0.55, 0.18);
  P_.chest = [P_.chest[0], P_.chest[1], -8 * st];
  P_.hipL = [-6 * st, 0, -8 * st]; P_.hipR = [4 * st, 0, 10 * st];
  const fl = bump(tt, SMASH - 0.12, SMASH + 0.75, 0.12);
  let L = null, R = null;
  if (fl > 0) { L = lerp3(restL, [0.36, 1.32, 0.16], fl); R = lerp3(restR, [-0.3, 1.0, 0.12], fl); hp = lerp(hp, -4, fl); hy = lerp(hy, -22, fl); quiet = 'surprised'; }
  const wreckLook = bump(tt, SMASH + 0.6, RECALC + 0.6, 0.3);
  hp = lerp(hp, 24, wreckLook); hy = lerp(hy, 0, wreckLook);
  if (tt >= RECALC + 0.1 && tt < UNPIN) { hp = lerp(hp, 30, ez(tt, RECALC + 0.1, RECALC + 0.4)); hy = lerp(hy, 14, ez(tt, RECALC + 0.1, RECALC + 0.4)); }
  if (tt >= NEVER - 0.1 && tt < UNPIN) { const k = ez(tt, NEVER - 0.1, NEVER + 0.2); hp = lerp(hp, 4, k); hy = lerp(hy, 0, k); quiet = 'deducing'; }
  // unpinned: the lens up in front of his face, turned over; the spider pinched off and tossed; the lens pinned back
  if (tt >= UNPIN - 0.1 && tt < WALK + 0.2) {
    const lap = add3(LENS_L, [-0.01, -0.03, 0.06]);
    const reach = ez(tt, UNPIN, UNPIN + 0.35, ease.cubicInOut), up = ez(tt, RAISE, RAISE + 0.45, ease.cubicInOut);
    const back = ez(tt, PIN0, PIN0 + 0.4, ease.cubicInOut), down = ez(tt, PIN1, PIN1 + 0.45, ease.cubicInOut);
    let r = lerp3(lerp3(restR, lap, reach), HOLD, up); r = lerp3(r, lap, back); r = lerp3(r, restR, down);
    R = r;
    const pin = ez(tt, PINCH - 0.35, PINCH, ease.cubicInOut), wind = ez(tt, PINCH + 0.05, TOSS - 0.1, ease.cubicInOut), thr = ez(tt, TOSS - 0.1, TOSS + 0.06, ease.quadIn), rel = ez(tt, TOSS + 0.25, TOSS + 0.8, ease.cubicInOut);
    let l = lerp3(restL, add3(HOLD, [0.03, 0.0, 0.08]), pin); l = lerp3(l, [0.2, 1.55, 0.2], wind); l = lerp3(l, [0.24, 1.66, 0.62], thr); l = lerp3(l, restL, rel);
    L = l;
    const atLens = Math.max(ez(tt, RAISE + 0.1, RAISE + 0.5) * (1 - ez(tt, TOSS - 0.05, TOSS + 0.2)), bump(tt, REMEMBER - 0.2, PIN1, 0.3));
    hp = lerp(4, 20, atLens); hy = 0;
    const watch = bump(tt, TOSS, REMEMBER - 0.2, 0.25);
    hp = lerp(hp, 10, watch);
    if (tt >= HURT) { const k = ez(tt, HURT - 0.1, HURT + 0.3); hp = lerp(hp, 26, k * (1 - ez(tt, MISSED - 0.1, MISSED + 0.15))); hy = lerp(hy, 14, k * (1 - ez(tt, MISSED - 0.1, MISSED + 0.15))); }
    quiet = tt >= EVENING - 0.2 && tt < PINCH + 0.6 ? 'smug' : tt >= MISSED - 0.1 ? 'smug' : 'deducing';
  }
  P_.armL = L ? { ik: L, pole: [0.8, -0.3, -0.5] } : w.armL;
  P_.armR = R ? { ik: R, pole: [-0.8, -0.3, -0.5] } : w.armR;
  if (!P_.armL) P_.armL = { ik: restL, pole: [0.8, -0.3, -0.5] };
  if (!P_.armR) P_.armR = { ik: restR, pole: [-0.8, -0.3, -0.5] };
  P_.head = [hp + 6 * nod(tt) + 2 * venv('holmes', tt), hy, 0];
  P_.expr = holmesFace(tt, quiet);
  return P_;
}

// ------------------------------------------------------------------ Moriarty's men: by the crane, looking back; then away
const HOLMES_EYE = [-5.0, 1.7, PATH_Z];
function henchPose(c, pos, tt, k) {
  const run = ez(tt, FLEE + 0.15 * k, FLEE + 0.45 + 0.15 * k);
  const d = Math.max(0, tt - FLEE - 0.3 - 0.15 * k);
  const x = pos[0] + 3.2 * d * run;
  const yaw = lerp(-60 - 20 * k, 85, ez(tt, FLEE + 0.15 * k, FLEE + 0.45 + 0.15 * k, ease.cubicInOut));
  const w = walkParts(d * 9, 'run', run);
  const [p, y] = lookAngles(add3(pos, [0, 1.65, 0]), HOLMES_EYE, yaw);
  return { pos: [x, 0, pos[2]], yaw, ...w, kneeL: w.kneeL ?? 4, kneeR: w.kneeR ?? 4, expr: 'grim', head: [lerp(p, 0, run), lerp(clamp(y, -60, 60), 0, run), 0],
    armL: w.armL ?? { sh: [0, 0, 8], el: -12 }, armR: w.armR ?? { sh: [0, 0, -8], el: -12 } };
}

// ------------------------------------------------------------------ Iris: her lens, whatever state she is in
function irisState(tt, t) {
  const sp = speaking(t, 'iris'), hk = speaking(t, 'hacked');
  if (tt >= FLICKER && tt < FLICKER + 0.1) return [1, 1.4, 1];
  if (tt >= BACK0 && tt < BACK1) { const f = Math.floor(t * 30) % 3 === 0 || tt < BACK0 + 0.2 ? 0.05 : ez(tt, BACK0, BACK1); return [0.5, f, 0]; }
  if (tt >= FLICKER && tt < BACK0) {
    const lv = hk ? venv('hacked', t) : 0;
    const rc = tt >= RECALC - 0.05 && tt < NEVER ? (Math.floor(t * 30) % 4 === 0 ? 1 : 0.55) : 0;
    return [0.55 + 0.3 * lv, 0.6 + 0.4 * lv, Math.max(0.3, rc)];
  }
  const lv = sp ? 0.45 + 0.55 * venv('iris', t) : 0;
  return [0.5 + 0.5 * lv, 0.5 + 0.5 * lv, 0];
}

// ------------------------------------------------------------------ the crate, the chain, the planks, the dust
const PLANK = planks.map((o, i) => {
  const a = i * 2.39 + 0.4, s = 1.3 + 1.4 * hash(i, 1);
  const vz = Math.sin(a) * s;
  return { p0: [CRATE_X + 0.3 * Math.cos(a), 0.3 + 0.3 * hash(i, 2), CRATE_Z + 0.25 * Math.sin(a)], v: [Math.cos(a) * s, 1.6 + 2.2 * hash(i, 3), vz > 0 ? vz * 0.45 : vz], w: [8 * (hash(i, 4) - 0.5), 10 * (hash(i, 5) - 0.5), 9 * (hash(i, 6) - 0.5)] };
});
function plankAt(i, tt) {
  const k = PLANK[i], tau = tt - SMASH;
  const a = -4.9, b = k.v[1], c = k.p0[1] - 0.02;
  const tl_ = (-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a);
  if (tau < tl_) return { p: [k.p0[0] + k.v[0] * tau, k.p0[1] + b * tau + a * tau * tau, k.p0[2] + k.v[2] * tau], rot: [k.w[0] * tau, k.w[1] * tau, k.w[2] * tau] };
  const sl = 0.14 * (1 - Math.exp(-(tau - tl_) * 6)), fl = ez(tau, tl_, tl_ + 0.12);
  return { p: [k.p0[0] + k.v[0] * (tl_ + sl), 0.02, k.p0[2] + k.v[2] * (tl_ + sl)], rot: [k.w[0] * tl_ * (1 - fl), k.w[1] * (tl_ + sl), k.w[2] * tl_ * (1 - fl)] };
}
const DUST = dust.map((_, i) => ({ p0: [CRATE_X + 0.8 * (hash(i, 7) - 0.5), 0.15 + 0.3 * hash(i, 8), CRATE_Z + 0.8 * (hash(i, 9) - 0.5)], dir: [Math.cos(i * 2.39), 0.15 + 0.35 * hash(i, 10), Math.sin(i * 2.39)], s: 0.5 + 0.6 * hash(i, 11) }));
function placeCrate(tt) {
  if (tt < SNAP) {
    const th = SWAY(tt);
    const c = [CRATE_X, HOOK_W[1] - DROP * Math.cos(th), HOOK_W[2] - DROP * Math.sin(th)];
    placeAt(crate, c, [th, 0, 0]);
    const ring = add3(HOOK_W, [0, -0.44 * Math.cos(th), -0.44 * Math.sin(th)]);
    placeAlong(chainLo, ring, HOOK_W, 0.44); chainHi.visible = false;
    wreck.visible = false;
  } else if (tt < SMASH) {
    const tau = tt - SNAP, c = add3(C0, [0, -4.9 * tau * tau, 0]);
    placeAt(crate, c, [SWAY(SNAP) + 0.3 * tau, 0, 0.25 * tau]);
    placeAlong(chainLo, add3(c, [0, 0.46, 0]), add3(c, [0.02, 0.7, 0.03]), 0.24);
    const sw = 0.5 * Math.exp(-tau * 1.2) * Math.sin(tau * 6);
    placeAlong(chainHi, add3(HOOK_W, [0, -0.22 * Math.cos(sw), -0.22 * Math.sin(sw)]), HOOK_W, 0.22);
    wreck.visible = false;
  } else {
    crate.visible = false;
    const tau = tt - SMASH;
    const sw = 0.5 * Math.exp(-(tau + SMASH - SNAP) * 1.2) * Math.sin((tau + SMASH - SNAP) * 6);
    placeAlong(chainHi, add3(HOOK_W, [0, -0.22 * Math.cos(sw), -0.22 * Math.sin(sw)]), HOOK_W, 0.22);
    placeAlong(chainLo, [CRATE_X + 0.25, 0.27, CRATE_Z - 0.1], [CRATE_X + 0.45, 0.04, CRATE_Z - 0.3], 0.24);
    placeAt(wreck, [CRATE_X, 0.12, CRATE_Z], [0.08, 0.3, -0.06], [1.05, 0.3, 1.05]);
  }
  for (let i = 0; i < planks.length; i++) { if (tt < SMASH) { planks[i].visible = false; continue; } const k = plankAt(i, tt); placeAt(planks[i], k.p, k.rot); }
  // the barrel by the crane: knocked rolling by the smash
  const rt = Math.max(0, tt - SMASH - 0.05), bx = -0.95 - 1.4 * (1 - Math.exp(-rt * 1.4));
  placeAt(barrel, [bx, 0.29, 1.0], [0, 0, -(bx + 0.95) / 0.29]);
  // the dust
  for (const [i, s] of dust.entries()) {
    const tau = tt - SMASH;
    if (tau < 0 || tau > 5) { s.visible = false; continue; }
    const D = DUST[i], sp = 1 - Math.exp(-tau * 2.4);
    s.visible = true;
    s.position.set(...add3(D.p0, add3(D.dir, [0, 0.35 * (1 - Math.exp(-tau)), 0], 1.0), sp * 1.1));
    const sc = D.s * (0.5 + 1.8 * sp); s.scale.set(sc, sc, 1);
    s.material.opacity = 0.5 * Math.exp(-tau * 0.5) * ez(tau, 0, 0.06);
    s.material.color.set('#c8bca8');
  }
}

// ------------------------------------------------------------------ the footprints: lit ahead of him by Iris; dark from the flicker
const TRAILS = [0, 1].map((m) => {
  const out = [];
  for (let k = 0; k < 17; k++) {
    const x = -9.0 + k * 0.66 + m * 0.3, zc = PATH_Z + 0.35 + 0.5 * m + 0.12 * Math.sin(x * 0.7 + m);
    out.push({ x, z: zc + (k % 2 ? 0.1 : -0.1), yaw: -Math.PI / 2 + 0.08 * Math.sin(k * 1.7), t: INTRO + 0.35 + (x + 9.2) * 0.33 });
  }
  return out;
});
const prints = buildFootprints(scene, TRAILS);
function placePrints(tt, t) {
  for (const p of prints) {
    let k = ez(tt, p.t, p.t + 0.25) * (1 - ez(tt, FLICKER, FLICKER + 0.04));
    if (tt >= FLICKER - 0.3 && tt < FLICKER) k *= 0.85 + 0.15 * Math.sin(t * 40);
    p.o.visible = k > 0.01; p.m.opacity = 0.9 * k;
  }
}

// ------------------------------------------------------------------ the spider: on the back of the lens; pinched off; into the river; on the bed
function spiderAt(tt) {
  if (tt < PINCH + 0.12) return null;
  if (tt < TOSS) return { p: wpos(holmes.parts.armL.hand, [0, -0.085, 0.03]), rot: [0, deg(180), 0], eye: 0.3 };
  if (tt < PLOP) { const u = ramp(tt, TOSS, PLOP); return { p: arc(TOSS_FROM, SPL, u, 0.9), rot: [u * 9, u * 5, u * 3], eye: 0.3 }; }
  const u = ramp(tt, PLOP, PLOP + 2.6), e = ease.sineOut(u);
  const p = add3(lerp3(SPL, BED_SP, e), [0.06 * Math.sin(u * 9) * (1 - u), 0, 0.05 * Math.cos(u * 7) * (1 - u)]);
  return { p, rot: [0.4 * Math.sin(u * 6) * (1 - u), 2.2 + 0.5 * u, 0.3 * Math.cos(u * 5) * (1 - u)], eye: 0.05 };
}

// ------------------------------------------------------------------ camera
const ev = (v) => (typeof v === 'function' ? v() : v);
const S_ = ease.sineInOut;
const near = (p, o) => () => add3(ev(p), o);
const LENS = () => iris.world();
const HELD = () => wpos(held.j, [0, 0, 0]);
const HP = () => holmes.root.position.toArray();
const FWD = (o) => () => add3(LENS(), rotY(holmes.root.rotation.y * 180 / Math.PI, o));
const LENS_ECU = [{ eye: FWD([0.1, 0.08, 0.72]), look: () => add3(LENS(), [0, -0.02, 0]), fov: 30, ap: 1.4 }, { eye: FWD([0.1, 0.075, 0.66]), look: () => add3(LENS(), [0, -0.02, 0]), fov: 29, ap: 1.4 }];
const HELD_ECU = [{ eye: near(HELD, [0.1, 0.05, -0.62]), look: HELD, fov: 27, ap: 1.4 }, { eye: near(HELD, [0.09, 0.05, -0.56]), look: HELD, fov: 26, ap: 1.4 }];
const HMCU_Z = [{ eye: [0.08, 1.64, 1.1], look: [0, 1.6, STEP_Z], fov: 38, ap: 1.0 }, { eye: [0.08, 1.64, 1.2], look: [0, 1.6, STEP_Z], fov: 37, ap: 1.0 }];
const MCU_Z = [{ eye: [0.34, 1.5, 0.8], look: [0, 1.45, STEP_Z], fov: 40, ap: 0.8 }, { eye: [0.32, 1.5, 0.9], look: [0, 1.45, STEP_Z], fov: 38, ap: 0.8 }];
const SNAP_C = SNAP - OFF;
const SHOTS = [
  // COLD OPEN. low, in front of him: Holmes under the crane, the crate swaying high above
  [0, { eye: [3.1, 0.95, 4.5], look: [0, 2.05, 1.75], fov: 50, ap: 0.4 }, { eye: [3.0, 0.95, 4.35], look: [0, 2.05, 1.75], fov: 49, ap: 0.4 }],
  // the snap: from over the water, the crate comes down beside him; freeze in the dust; rewind
  [SNAP_C - 0.06, { eye: [4.2, 1.5, 2.15], look: [0, 1.4, 1.5], fov: 58, ap: 0.5 }, { eye: [4.12, 1.5, 2.12], look: [0, 1.35, 1.5], fov: 57.5, ap: 0.5 }],
  // TWO MINUTES EARLIER. the quay in fog; Holmes walks toward us along two trails of glowing prints
  [INTRO, { eye: [-4.7, 1.45, 3.55], look: [-8.2, 0.95, 2.0], fov: 46, ap: 0.4 }, { eye: [-4.5, 1.45, 3.45], look: [-8.0, 0.95, 2.0], fov: 45, ap: 0.4 }],
  // "Good.": walking, the camera backing ahead of him
  [GOOD - 0.2, { eye: () => [HP()[0] + 1.75, 1.62, PATH_Z + 0.55], look: () => [HP()[0], 1.45, PATH_Z], fov: 40, ap: 1.0 }, { eye: () => [HP()[0] + 1.65, 1.62, PATH_Z + 0.52], look: () => [HP()[0], 1.45, PATH_Z], fov: 39, ap: 1.0 }],
  // "There. By the crane.": his eyeline, down the quay to two men in the fog
  [THERE - 0.12, { eye: () => [HP()[0] - 0.9, 1.75, PATH_Z + 0.15], look: [2.25, 1.25, 3.1], fov: 27, ap: 0.3 }, { eye: () => [HP()[0] - 0.9, 1.75, PATH_Z + 0.15], look: [2.25, 1.25, 3.1], fov: 25, ap: 0.3 }],
  // the lens: three frames of red
  [FLEE + 0.08, ...LENS_ECU],
  // "Straight ahead, Holmes.": low, in front of the crane; he comes on under it
  [AHEAD - 0.15, { eye: [2.7, 0.85, 4.7], look: [-1.6, 1.9, 1.9], fov: 52, ap: 0.3 }, { eye: [2.6, 0.85, 4.55], look: [-1.5, 1.9, 1.9], fov: 51, ap: 0.3 }],
  // he slows; his eyes go to the lens, and away
  [SLOWW, { eye: [1.45, 1.5, 2.3], look: () => [HP()[0], 1.56, PATH_Z], fov: 37, ap: 1.0 }, { eye: [1.4, 1.5, 2.26], look: () => [HP()[0], 1.56, PATH_Z], fov: 36, ap: 1.0 }],
  // "Step left, Holmes.": the other side, from over the water; the crate comes down between us and him
  [LEFT - 0.12, { eye: [4.1, 1.45, 1.9], look: [0, 1.6, 1.88], fov: 56, ap: 0.4 }, { eye: [3.95, 1.45, 1.9], look: [0, 1.55, 1.88], fov: 55, ap: 0.4 }],
  [RECALC - 0.1, ...LENS_ECU],
  // "You never call me Holmes."
  [NEVER - 0.12, ...HMCU_Z],
  // he unpins her, lifts her up, turns her over
  [UNPIN - 0.05, ...MCU_Z],
  // the back of the lens: the spider
  [TURN1 + 0.08, ...HELD_ECU],
  // "Good evening, Professor."
  [EVENING - 0.12, { eye: [0.3, 1.5, 0.95], look: [0, 1.5, STEP_Z], fov: 38, ap: 0.8 }, { eye: [0.29, 1.5, 1.02], look: [0, 1.5, STEP_Z], fov: 37, ap: 0.8 }],
  // pinched off, tossed into the river: from the side
  [PINCH - 0.05, { eye: [-0.75, 2.15, 4.9], look: [0.3, 0.25, -0.9], fov: 48, ap: 0.3 }, { eye: [-0.74, 2.13, 4.8], look: [0.3, 0.23, -0.9], fov: 47, ap: 0.3 }],
  // "Sherlock? I can't remember the last minute.": the lens in his hand, cyan again
  [REMEMBER - 0.12, ...HELD_ECU],
  [CRATEL - 0.1, ...MCU_Z],
  [HURT - 0.1, ...LENS_ECU],
  [MISSED - 0.12, { eye: [0.02, 1.66, 1.25], look: [0, 1.62, STEP_Z], fov: 36, ap: 1.0 }, { eye: [0.02, 1.66, 1.32], look: [0, 1.62, STEP_Z], fov: 35, ap: 1.0 }],
  // he walks off into the fog; the camera sinks into the river, down to the spider on the bed
  [WALK - 0.1, { eye: [-1.6, 1.4, -1.0], look: [0.5, 1.25, 2.5], fov: 48, ap: 0.3 }, { eye: [-1.55, 1.3, -1.02], look: [0.9, 1.15, 2.5], fov: 48, ap: 0.3 }, SINK0],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A, B, tB], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A, stop: true });
  camKeys.push({ t: (tB ?? t1) - 0.002, ...B, ease: S_ });
});
// the sink: one long move on from the walk-off, through the surface, down to the bed
camKeys.push({ t: DUR - 0.25, eye: [0.62, -2.88, -1.18], look: add3(BED_SP, [0, 0.01, 0]), fov: 40, ap: 0.6, ease: ease.cubicInOut });
camKeys.push({ t: DUR + 1, eye: [0.64, -2.9, -1.22], look: add3(BED_SP, [0, 0.01, 0]), fov: 39, ap: 0.6, ease: S_ });
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]], shakes: [[SMASH - OFF, 0.008, 0.22], [SMASH, 0.012, 0.5]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 700);
const underwater = () => camera.position.y < WATER_Y;

// ------------------------------------------------------------------ light & grade
const G = {
  docks: { bloom: 0.5, thr: 0.8, expo: 1.12, sat: 1.0, con: 1.08, vig: 0.42, lift: [0.0, 0.012, 0.03], gain: [0.96, 1.0, 1.07], fade: 0, fadeCol: [0, 0, 0] },
};
function gradeFor(t) {
  let g = G.docks;
  const tt = storyT(t);
  if (t < 0.18) g = { ...g, fade: 0.9 * (1 - ez(t, 0, 0.18)), fadeCol: [0.55, 0.0, 0.02] };                 // out of the red eye
  else if (t >= FREEZE && t < REWIND) { const f = 1 - ez(t, FREEZE, FREEZE + 0.22); g = { ...g, sat: 0.5, con: 1.16, vig: 0.52, fade: 0.85 * f, fadeCol: [1, 1, 1] }; }
  else if (t >= REWIND && t < INTRO) g = { ...g, sat: 0.22, con: 1.2, vig: 0.62, lift: [0.03, 0.03, 0.05] };
  else if (t >= INTRO && t < INTRO + 0.25) g = { ...g, fade: 0.8 * (1 - ez(t, INTRO, INTRO + 0.25)), fadeCol: [1, 1, 1] };
  else if (tt >= FLICKER && tt < FLICKER + 0.1) g = { ...g, sat: 1.3, gain: [1.35, 0.7, 0.7], fade: 0.25, fadeCol: [0.8, 0.0, 0.05] };
  if (underwater()) g = { ...g, sat: 0.75, gain: [0.7, 1.0, 1.02], lift: [0.0, 0.03, 0.04], vig: 0.62 };
  if (t > DUR - 0.14) g = { ...g, fade: 0.9 * ez(t, DUR - 0.14, DUR - 0.01), fadeCol: [0.55, 0.0, 0.02] };      // the eye, and round again
  return g;
}

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  const tt = storyT(t);
  poseSeq(holmes, tt, [[-99, holmesPose]]);
  applyPose(m1, henchPose(m1, M1_POS, tt, 0)); applyPose(m2, henchPose(m2, M2_POS, tt, 1));
  m1.root.visible = tt < FLEE + 4; m2.root.visible = tt < FLEE + 4;
  placeCrate(tt);
  placePrints(tt, t);
  // Iris: on his lapel; in his hand (the spider on her back); on his lapel again
  const [k, gl, al] = irisState(tt, t);
  const inHand = tt >= RAISE - 0.05 && tt < PIN0 + 0.4;
  iris.j.visible = !inHand;
  iris.at(k, gl, al);
  if (inHand) {
    const hp_ = wpos(holmes.parts.armR.hand, [0, -0.1, 0.075]);
    const turn = ez(tt, TURN0, TURN1, ease.cubicInOut) * (1 - ez(tt, BACK0 + 0.1, BACK1, ease.cubicInOut));
    const yaw0 = holmes.root.rotation.y;
    placeAt(held.j, hp_, [-0.12, yaw0 + Math.PI * (1 - turn) + Math.PI, 0.05], 1.5);
    held.at(k, gl, al);
    held.spider.g.visible = tt < PINCH + 0.12;
    const mv = venv('moriarty', t);
    held.spider.at(tt >= CLEVER - 0.1 && tt < TE('clever') + 0.3 ? 0.45 + 0.55 * mv * 1.6 : 0.4 + 0.1 * Math.sin(t * 3));
  } else held.j.visible = false;
  const sa = spiderAt(tt);
  if (sa) {
    placeAt(spider.g, sa.p, sa.rot, 1.5);
    spider.at(tt >= EYE_OPEN ? 0.05 + 0.95 * ez(tt, EYE_OPEN, EYE_OPEN + 0.5, ease.cubicOut) : sa.eye);
  } else spider.g.visible = false;
  // the splash
  const su = tt - PLOP;
  splash.g.visible = su >= 0 && su < 1.3;
  if (splash.g.visible) {
    splash.g.position.set(SPL[0], WATER_Y + 0.01, SPL[2]);
    splash.rings.forEach((r, i) => { const s = 0.05 + 0.5 * (1 - Math.exp(-(su - i * 0.18) * 2.5)); r.visible = su > i * 0.18; r.scale.set(s, s, 1); });
    splash.m.opacity = 0.75 * (1 - ez(su, 0.3, 1.3));
    splash.drops.forEach((d, i) => { const a = i * 0.7, u = su * 1.6; d.visible = u < 1; d.position.set(Math.cos(a) * 0.12 * u * 1.5, 0.35 * 4 * u * (1 - u), Math.sin(a) * 0.12 * u * 1.5); });
  }
  // the mist: slow banks drifting along the quay
  for (const [i, s] of mist.entries()) {
    s.visible = true;
    const x = ((hash(i, 1) * 26 + t * 0.12 * (0.5 + hash(i, 2))) % 26) - 13;
    s.position.set(x, 0.4 + 0.8 * hash(i, 3), -0.5 + 7 * hash(i, 4));
    const sc = 3 + 3 * hash(i, 5); s.scale.set(sc, sc * 0.45, 1);
    s.material.opacity = 0.0; s.visible = false;
  }
  // ---- camera
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  // ---- light: the gas lamps, a cold moon, the lens, the spider's eye down on the bed
  env.update(t, [[-1e6, 'docks'], [1e6, 'docks']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 2.5, 12), sunDir: [-0.3, 0.8, -0.5] });
  if (underwater()) { scene.fog.color.set('#06262c'); scene.fog.near = 0.2; scene.fog.far = 5.5; }
  prac.begin();
  for (const L of docks.LAMPS) prac.put(L, '#ffcf88', 1.3, 7.5, 1.3);
  prac.put([2.2, 3.0, 2.8], '#ffd8a8', 0.6, 5, 1.4);                           // a lamp behind the crane: the men's rim
  prac.put([-0.3, 2.3, 3.6], '#d8e4ff', 0.35, 4.5, 1.5);                       // a soft fill on Holmes under the crane
  const lensW = held.j.visible ? HELD() : LENS();
  const red = al > 0.5 ? 1 : 0;
  if (tt >= FLICKER && tt < FLICKER + 0.1) prac.put(add3(lensW, rotY(holmes.root.rotation.y * 180 / Math.PI, [0, 0, 0.08])), '#ff3a3a', 0.15, 0.6, 2);
  if (sa) prac.put(add3(sa.p, [0, 0.08, 0.05]), '#ff2a2a', tt >= EYE_OPEN ? 0.9 * ez(tt, EYE_OPEN, EYE_OPEN + 0.5) : 0.0, 1.4, 2);
  if (underwater()) prac.put(add3(BED_SP, [0.2, 1.4, 0.6]), '#4aa0a8', 0.8, 4, 1.5);
  prac.end();
  setRim(camera, [-0.3, 0.6, 0.75], '#b8ccff', 0.55);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
}
// paths that depend on poses at other moments, worked out once
{
  applyPose(holmes, { pos: [0, 0, 0], yaw: 0 });
  LENS_L.splice(0, 3, ...iris.world());
  poseSeq(holmes, TOSS, [[-99, holmesPose]]);
  TOSS_FROM.splice(0, 3, ...wpos(holmes.parts.armL.hand, [0, -0.085, 0.03]));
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
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', NAVY = '#0e1424', VIO = '#d08cff';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const SERIES = 'HOLMES vs. THE MACHINE';
const SUB = 'ROUND 3  ·  THE DOCKS';
const topHidden = (t) => t < GOOD - 0.2 || underwater();
const glitch = (t) => t >= GL0 && t < GL1;
function drawTop(t) {
  if (topHidden(t)) return;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.14);
  gr.addColorStop(0, 'rgba(6,8,14,0.8)'); gr.addColorStop(0.6, 'rgba(6,8,14,0.38)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.14);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 34);
  const gl = glitch(t);
  if (gl) g.translate(14 * SCALE, 0);
  const a = 'HOLMES', v = '  vs.  ', b = 'THE MACHINE';
  g.letterSpacing = `${4 * SCALE}px`;
  const BOX = 52 * SCALE, GAP = 16 * SCALE;
  const drop = ease.cubicOut(ramp(t, GOOD - 0.2, GOOD + 0.15));
  g.translate(0, -60 * SCALE * (1 - drop));
  const wa = g.measureText(a).width, wv = g.measureText(v).width, wb = g.measureText(b).width;
  let x = W / 2 - (wa + wv + wb + 2 * (BOX + GAP)) / 2; g.textAlign = 'left';
  g.fillStyle = gl ? RED : Y; g.fillText(a, x, H * 0.04); x += wa;
  const digit = (n, col, x0, k) => {
    g.save(); g.translate(x0 + GAP / 2 + BOX / 2, H * 0.04); g.scale(k, k);
    g.fillStyle = col; g.beginPath(); g.roundRect(-BOX / 2, -BOX / 2, BOX, BOX, 10 * SCALE); g.fill();
    g.fillStyle = NAVY; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillText(n, 0, 2 * SCALE); g.restore();
  };
  const SC = WT('missed', 'missed') + 0.15;
  digit(gl ? '0' : t >= SC ? '3' : '2', gl ? RED : Y, x, Math.min(spring(t, t >= SC ? SC : GOOD - 0.2, { freq: 3.4, damp: 0.45 }), 1.25)); x += BOX + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
  g.save(); if (gl) { g.font = font(800, 26); }
  digit(gl ? '99' : t >= FIRST ? '2' : '1', gl ? RED : CY, x - GAP, Math.min(spring(t, t >= FIRST ? FIRST : GOOD - 0.12, { freq: 3.4, damp: 0.45 }), 1.25));
  g.restore(); x += BOX + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = gl ? RED : CY; g.fillText(b, x, H * 0.04);
  g.letterSpacing = '0px'; g.textAlign = 'center';
  g.fillStyle = 'rgba(255,255,255,0.82)'; g.font = font(600, 24); spaced(SUB, W / 2, H * 0.064, 4);
  g.restore();
}

// captions: who is talking (a pill), then up to four words
const HOT = /^(left|kill|footprints|crane|first|straight|recalculating|never|clever|professor|remember|crate|hurt|missed)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', iris: 'Iris', ai: 'AI', i: 'I', "i'll": "I'll", "i've": "I've", "i'm": "I'm", professor: 'Professor' };
const lines = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ t: w.t, raw: w.w.replace(/["“”]/g, '') }));
  let cur = [], sent = true;
  const flush = () => { if (cur.length) { lines.push({ words: cur, chunkEnd: c.end, who: c.who, key: c.key, sent }); sent = /[.?!:]$/.test(cur[cur.length - 1].raw); } cur = []; };
  ws.forEach((w) => { cur.push(w); const len = cur.map((x) => x.raw).join(' ').length; if (/[.,:?!]$/.test(w.raw) || cur.length >= 4 || len > 17) flush(); });
  flush();
}
lines.forEach((l) => { l.t0 = l.words[0].t; });
lines.forEach((l, i) => { const nx = lines[i + 1]; l.t1 = nx ? Math.min(nx.t0, l.chunkEnd + 0.4) : l.chunkEnd + 0.6; });
lines.forEach((l) => { const c = CUTS.find((x) => x > l.chunkEnd - 0.02 && x < l.t1); if (c) l.t1 = c; });
const disp = (raw) => { const m = raw.match(/^(.*?)([.,:?!]*)$/); const b = m[1].toLowerCase(); const p = PROPER[b.replace(/[.]+$/, '')]; return (p ?? b) + m[2]; };
const bare = (raw) => raw.toLowerCase().replace(/[^a-z'0-9]/g, '').replace(/'s$/, '');
const CAP_Y = () => H * 0.8;
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'], hacked: ['IRIS', RED, 'rgba(40,6,10,0.9)', '#2a0408'], moriarty: ['MORIARTY', VIO, 'rgba(28,8,40,0.9)', '#1a0428'] };
function drawCaption(t) {
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (!L) return;
  const sp = SPK[L.who];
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
  const tint = L.who === 'iris' ? '#d8fcff' : L.who === 'hacked' ? '#ffe0e0' : L.who === 'moriarty' ? '#f0e0ff' : '#ffffff';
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
      g.fillStyle = said ? tint : 'rgba(255,255,255,0.5)'; g.fillText(texts[k], tx, 4 * SCALE);
    }
    g.restore();
    x += ws[k] + spw;
  });
  g.restore();
}

// ---- Iris's HUD: corner brackets round what she is reading, and a readout typed beside it (never over a face)
const _p = new THREE.Vector3(), _r = new THREE.Vector3();
function faceBox(c, cam = camera) {
  if (!c.root.visible) return null;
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
  { t0: T('tracks') + 0.15, t1: GOOD - 0.2, title: 'TRACKING', col: CY, box: () => pointBox([-6.4, 0.06, PATH_Z + 0.6], 0.42), items: [['MEN: 2', ITEM('tracks', 'two')], ['PRINTS: FRESH', ITEM('tracks', 'fresh')], ['WENT: LEFT', ITEM('tracks', 'left')]] },
  { t0: AHEAD + 0.15, t1: SLOWW, title: 'ROUTE', col: RED, box: () => pointBox([0, 0.08, PATH_Z], 0.34), items: [['STRAIGHT AHEAD', ITEM('ahead', 'straight')], ['UNDER THE CRANE', ITEM('ahead', 'under')]] },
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
    const cands = [[b[2] + 30 * SCALE, cy], [b[0] - 30 * SCALE - pw, cy], [cx, b[1] - 30 * SCALE - ph], [cx, b[3] + 30 * SCALE],
      [safe[2] - pw, safe[1]], [safe[0], safe[1]], [safe[2] - pw, safe[3] - ph], [safe[0], safe[3] - ph]];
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
  for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * L); g.lineTo(x, y); g.lineTo(x + dx * L, y); g.stroke(); }
  g.restore();
}
function drawHud(t) {
  for (const { h, box, rect } of hudLayout(t)) {
    const k = ease.cubicOut(ramp(t, h.t0, h.t0 + 0.3)), col = h.col;
    const dim = col === RED ? 'rgba(255,74,90,0.35)' : 'rgba(94,240,255,0.35)';
    brackets(box, k, col);
    const [x0, y0, x1, y1] = rect;
    const bx = clamp((x0 + x1) / 2, box[0], box[2]), by = clamp((y0 + y1) / 2, box[1], box[3]);
    const px = clamp(bx, x0, x1), py = clamp(by, y0, y1);
    g.save(); g.globalAlpha = 0.85 * k;
    g.strokeStyle = col; g.lineWidth = 2 * SCALE; g.setLineDash([6 * SCALE, 6 * SCALE]);
    g.beginPath(); g.moveTo(bx, by); g.lineTo(px, py); g.stroke(); g.setLineDash([]);
    g.fillStyle = col === RED ? 'rgba(26,4,8,0.82)' : 'rgba(4,18,26,0.82)'; g.beginPath(); g.roundRect(x0, y0, x1 - x0, (y1 - y0) * k, 14 * SCALE); g.fill();
    g.strokeStyle = col; g.lineWidth = 2.5 * SCALE; g.stroke();
    g.globalAlpha = k;
    g.font = font(800, 24); g.textBaseline = 'middle'; g.textAlign = 'left';
    const blink = Math.floor(t * 4) % 2 === 0;
    g.beginPath(); g.arc(x0 + 26 * SCALE, y0 + 32 * SCALE, 7 * SCALE, 0, 7); g.fillStyle = blink ? col : dim; g.fill();
    g.fillStyle = col; spaced('IRIS  ·  ' + h.title, x0 + 44 * SCALE, y0 + 33 * SCALE, 3);
    g.fillStyle = dim; g.fillRect(x0 + 18 * SCALE, y0 + 58 * SCALE, x1 - x0 - 36 * SCALE, 2 * SCALE);
    let y = y0 + 62 * SCALE + ROW * SCALE / 2;
    g.font = font(700, 28);
    for (const [txt, ti] of h.items) {
      if (t >= ti) {
        const n = Math.floor(clamp((t - ti) / 0.28, 0, 1) * txt.length);
        g.fillStyle = col === RED ? '#ffe4e4' : '#e8fdff'; spaced(txt.slice(0, n), x0 + 22 * SCALE, y, 1.5);
        if (n < txt.length && blink) { g.fillStyle = col; g.fillRect(x0 + 24 * SCALE + g.measureText(txt.slice(0, n)).width + n * 1.5 * SCALE, y - 14 * SCALE, 12 * SCALE, 28 * SCALE); }
      }
      y += ROW * SCALE;
    }
    g.restore();
  }
}

// ---- static: the three red frames; a crackle on "Recalculating"
function drawStatic(t) {
  const tt = storyT(t);
  let k = 0;
  if (tt >= FLICKER && tt < FLICKER + 0.1) k = 1;
  if (t >= RECALC - 0.05 && t < TE('recalc') + 0.1) k = Math.max(k, Math.floor(t * 30) % 4 === 0 ? 0.6 : 0.15);
  if (k <= 0) return;
  const f = Math.floor(t * 30);
  g.save();
  for (let i = 0; i < 26; i++) {
    const y = hash(f, i) * H, h_ = (2 + 10 * hash(f, i + 40)) * SCALE;
    g.fillStyle = `rgba(${hash(f, i + 80) < 0.5 ? '255,60,70' : '255,255,255'},${0.08 + 0.25 * k * hash(f, i + 120)})`;
    g.fillRect(0, y, W, h_);
  }
  g.restore();
}

// ---- the cold open's marks: the question on the freeze; the rewind; the tag
function pill(txt, x, y, bg, fg, px = 34, measure = false, k = 1) {
  g.save(); g.font = font(800, px);
  g.letterSpacing = `${2 * SCALE}px`;
  const w = g.measureText(txt).width + 44 * SCALE, h = (px + 26) * SCALE;
  const r = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  if (!measure) {
    g.translate(x, y); g.scale(k, k);
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
    g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill();
    g.shadowColor = 'transparent'; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 2 * SCALE);
  }
  g.restore();
  return r;
}
const HOOK_Q = [["Why did Sherlock's AI", null], ['try to kill him?', 'kill']];
function drawCold(t, measure = false) {
  const R_ = [];
  if (t >= FREEZE + 0.1 && t < REWIND) {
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
        for (const wd of words) { g.fillStyle = wd === hot ? RED : '#ffffff'; g.fillText(wd, xx, 0); xx += g.measureText(wd + ' ').width; }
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
    R_.push(pill('2 MINUTES EARLIER', W / 2, H * 0.075, 'rgba(10,12,18,0.88)', Y, 40, measure, Math.max(k, 0.001)));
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
    const ps = [cs.look, headOf(holmes, 0), wpos(holmes.parts.armR.hand), wpos(holmes.parts.armL.hand), headOf(m1, 0), headOf(m2, 0)];
    if (crate.visible) ps.push(wpos(crate));
    for (const o of planks.slice(0, 5)) if (o.visible) ps.push(wpos(o));
    if (spider.g.visible) ps.push(wpos(spider.g));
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
  drawStatic(t); drawCold(t);
  drawHud(t); drawTop(t); drawCaption(t);
}

// ---- the face rule: no caption, HUD panel or banner over a face. faceCheck(t) lists every overlap.
function textRects(t) {
  const R = [];
  seek(t);
  g.font = font(800, 34); let w = g.measureText(SERIES).width + 270 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.04 + 24 * SCALE]]);
  g.font = font(600, 24); w = g.measureText(SUB).width + 120 * SCALE;
  if (!topHidden(t)) R.push(['sub', [W / 2 - w / 2, H * 0.064 - 20 * SCALE, W / 2 + w / 2, H * 0.064 + 20 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  for (const h of hudLayout(t)) R.push(['hud ' + h.h.title, h.rect]);
  drawCold(t, true).forEach((r) => R.push(['cold', r]));
  return R;
}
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
  const gr = g.createLinearGradient(0, 0, 0, H * 0.3); gr.addColorStop(0, 'rgba(6,8,14,0.92)'); gr.addColorStop(0.7, 'rgba(6,8,14,0.6)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.3);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = font(800, 150); g.strokeStyle = '#06080c'; g.lineWidth = 18 * SCALE;
  g.strokeText('HOLMES', W / 2, H * 0.07); g.fillStyle = Y; g.fillText('HOLMES', W / 2, H * 0.07);
  g.font = font(800, 70); g.strokeText('vs.', W / 2, H * 0.135); g.fillStyle = '#ffffff'; g.fillText('vs.', W / 2, H * 0.135);
  g.font = font(800, 150); g.strokeText('THE AI', W / 2, H * 0.2); g.fillStyle = CY; g.fillText('THE AI', W / 2, H * 0.2);
  g.restore();
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 76); g.lineJoin = 'round'; g.strokeStyle = '#06080c'; g.lineWidth = 16 * SCALE;
  for (const [k, s_] of ['HIS OWN AI JUST', 'TRIED TO KILL HIM'].entries()) { g.strokeText(s_, W / 2, H * 0.86 + k * 92 * SCALE); g.fillStyle = k === 1 ? RED : '#ffffff'; g.fillText(s_, W / 2, H * 0.86 + k * 92 * SCALE); }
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
  cues: { OFF, FREEZE, REWIND, INTRO, GOOD, THERE, FIRST, FLEE, FLICKER, AHEAD, SLOWW, GLANCE0, LEFT, GLANCE1, STEP, SNAP, SMASH, SNAP_C, SMASH_C: SMASH - OFF,
    RECALC, NEVER, UNPIN, RAISE, TURN0, TURN1, CLEVER, EVENING, PINCH, TOSS, PLOP, BACK0, BACK1, REMEMBER, CRATEL, PIN0, PIN1, HURT, MISSED, WALK, SINK0, EYE_OPEN, DUR, CUTS,
    PRINTS: prints.map((p) => p.t).sort((a, b) => a - b),
    IRIS: tl.chunks.filter((c) => c.who === 'iris').map((c) => [c.start, c.end]),
    HACKED: tl.chunks.filter((c) => c.who === 'hacked').map((c) => [c.start, c.end]),
    HUDITEMS: HUDS.flatMap((h) => [h.t0, ...h.items.map((x) => x[1])]) },
};
window.__dbg = { storyT, seek, holmes, m1, m2, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, faceCheck, faceBox, hudLayout, iris, held, spider, crate, LENS_L, TOSS_FROM, HX };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
