// HOLMES vs. THE MACHINE, round 18: The Mirror.
// Every frame is seek(t), a pure function of time. Holmes's reflection blinks and he doesn't. The mirror is a hole in the
// wall with a second hall behind it (the same hall, scale z -1) and Moriarty in it, dressed as Holmes. The tell: the street
// sign on the far wall isn't backwards. Rock, paper, scissors. Then real glass goes in, and slides away again. Loop.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, hash, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildIrisStand } from '../s3e4/lib/sets_221b.js';
import { buildHolmesCast, buildPerson, applyPose, walkParts } from '../film/lib/cast.js';
import { addTailcoat } from '../s3e2/lib/sets_hall.js';
import { addScarf } from '../s3e12/lib/props.js';
import { buildHall, buildMirrorWall, buildSign, buildConsole, addHand, mixHand, ROCK, PAPER, SCISS, EASY, HW, SIGN, SW, DEP } from './lib/props.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
const WD = (k, w) => { const c = tl.chunks.find((x) => x.key === k); const x = c.words.find((y) => y.w.toLowerCase().startsWith(w)); return x ? x.t : c.start; };
const LP = (n, ph = 0, t) => Math.sin(2 * Math.PI * n * t / DUR + ph);     // a slow sway that meets itself at the loop

// ------------------------------------------------------------------ world
await Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 60px Poppins`, 'Ag0123')));
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.hall = { ...PRESETS.overcast, top: C_('#3a4458'), hor: C_('#6a7488'), sun: C_('#ffe4c0'), sunI: 0.42, hemiS: C_('#dcdce8'), hemiG: C_('#6a5444'), hemiI: 0.95, fog: C_('#3a4048'), fogN: 14, fogF: 60, night: 0, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false;
const MIR = new THREE.Group(); scene.add(MIR);                              // everything behind the glass: the same, the other way round
const hall = buildHall(scene); buildHall(MIR); const wall = buildMirrorWall(scene);
buildSign(scene, SIGN, Math.PI).set(1); const sign2 = buildSign(scene, [SIGN[0], SIGN[1], -SIGN[2]], 0);
const IP = [0.86, 0.86, 0.24]; buildConsole(scene, [IP[0], 0, IP[2]]);
const stand = buildIrisStand(scene); stand.g.position.set(...IP); stand.g.scale.setScalar(1.6);
const LENS = stand.j;

// ------------------------------------------------------------------ cast: Holmes, the Holmes in the mirror, and who that is
const EXPRS = {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  blink: { eye: [4.2, 0.4], brow: [[14, 1], [14, 1]], mouth: 'line' },
  sly: { eye: [4.0, 3.2], brow: [[14, 5], [22, -2]], mouth: 'smirk' },
  think: { eye: [4.0, 3.4], brow: [[13, 7], [20, 0]], mouth: 'line' },
  hard: { eye: [4.0, 3.2], brow: [[12, 8], [12, 8]], mouth: 'line' },
  proud: { eye: [4.0, 2.2], brow: [[22, 0], [22, 0]], mouth: 'smirk' },
  caught: { eye: [4.9, 6.0], brow: [[25, -3], [25, -3]], mouth: 'line' },
};
const mk = (par) => { const c = buildHolmesCast(); par.add(c.root); c.parts.pipe.visible = false; c.parts.magnifier.visible = false; Object.assign(c.exprs, JSON.parse(JSON.stringify(EXPRS))); return c; };
const HO = mk(scene), H2 = mk(MIR); H2.exprs = HO.exprs;
const MO = buildPerson({ name: 'moriarty', h: 1.02, belly: 0.9, skin: '#e6cdb4', hair: '#3a3436', hairStyle: 'short', style: 'suit', top: '#1c1c24', pants: '#17171d', tie: '#1c1c24', browColor: '#2a2426' }); MIR.add(MO.root);
addTailcoat(MO); addScarf(MO);
Object.assign(MO.exprs, {
  oily: { eye: [4.0, 3.6], brow: [17, 5, 17, 5], mouth: 'smile' },
  smug: { eye: [4.0, 3.0], brow: [14, 8, 21, -2], mouth: 'smirk' },
  cross: { eye: [4.0, 4.6], brow: [13, 10, 13, 10], mouth: 'flat' },
  shock: { eye: [4.6, 5.8], brow: [23, -3, 23, -3], mouth: 'flat' },
  sulk: { eye: [4.0, 3.2], brow: [13, 9, 13, 9], mouth: 'frown' },
});
const mHat = H2.parts.hat.clone(true); MO.parts.headJ.add(mHat);
const skinOf = (c) => { let m = null; c.parts.armR.hand.traverse((o) => { if (!m && o.isMesh) m = o.material; }); return m; };
const hands = (c) => [addHand(c.parts.armR.hand, skinOf(c)), addHand(c.parts.armL.hand, skinOf(c))];
const FH = hands(HO), F2 = hands(H2), FM = hands(MO);
patchRim(scene);
const prac = new Practicals(scene, 8);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _r = new THREE.Vector3();
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const nrm = (a) => { const L = Math.hypot(...a) || 1; return a.map((x) => x / L); };
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const D2R = Math.PI / 180;
const toLocal = (pos, yaw, w) => { const dx = w[0] - pos[0], dz = w[2] - pos[2], y = yaw * D2R; return [dx * Math.cos(y) - dz * Math.sin(y), w[1] - pos[1], dx * Math.sin(y) + dz * Math.cos(y)]; };

// ------------------------------------------------------------------ beat times
const REFL = T('reflect'), DIDNOT = T('didnot'), NARR = T('narr'), SIGN_ = T('sign'), NOTMIR = T('notmir'), HOLE = T('hole'), WHO = T('who'), WAY = T('way'), RPS1 = T('rps1'), LOST = T('lost'), DOUBLE = T('double'), RPS2 = T('rps2'), ALWAYS = T('always'), FINE = T('fine'), REAL_ = T('real'), BACK = T('back');
const BL0 = 0.5, BL1 = 0.76;                                               // the blink
const TOPIN = NARR;
const TURN0 = TE('didnot') + 0.15, TURN1 = TURN0 + 0.75;                   // back to the glass, slowly
const CH0 = TE('narr') + 0.2, CH1 = CH0 + 4.95;                            // what is wrong with this mirror?
const RW = (k) => tl.chunks.find((c) => c.key === k).words.map((w) => w.t);
const PUMP = [...RW('rps1'), ...RW('rps2')], TH1 = TE('rps1') + 0.02, TH2 = TE('rps2') + 0.02;
const DUCK = TE('lost') + 0.35, POP = DUCK + 0.55;                         // under the frame, and up again
const SLIDE0 = TE('fine') + 0.35, SLIDE1 = SLIDE0 + 1.05;                  // glass going in, heard and not seen
const SCORE2 = SLIDE1 + 0.05, SCORE_T = 1e6;
const OPEN0 = TE('back') + 0.02, OPEN1 = OPEN0 + 1.0, LOOK1 = OPEN1 + 0.1; // and out again, while he's admiring himself
const isMO = (t) => t >= DUCK + 0.4 && t < SLIDE0 + 0.2;
const glassX = (t) => (t < SLIDE1 ? HW : lerp(-HW, HW, ez(t, OPEN0, OPEN1)));  // where the glass starts; HW means there isn't any

// ------------------------------------------------------------------ talking
function talker(c, who) {
  const CHK = tl.chunks.filter((x) => x.who === who);
  return (t, base) => {
    if (!CHK.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05)) return base;
    const lv = Math.round(clamp(Math.max(venv(who, t + 0.03), 0.85 * venv(who, t - 0.02)) * 0.85, 0, 1) * 6), nm = `${base}~${lv}`;
    if (!c.exprs[nm]) c.exprs[nm] = { ...c.exprs[base], mouth: 'talk', open: lv / 6 };
    return nm;
  };
}
const talkH = talker(HO, 'holmes');
const talkM = talker(MO, 'moriarty');

// ------------------------------------------------------------------ Holmes at the glass; the man in the glass
const FP = [-0.14, 0, 0.74], FY = 180;
const pumpY = (t) => { let y = 0; for (const p of PUMP) y += 0.13 * Math.exp(-(((t - p + 0.09) / 0.065) ** 2)) - 0.05 * Math.exp(-(((t - p - 0.05) / 0.05) ** 2)); return y; };
const throwK = (t) => bump(t, RPS1 - 0.35, DUCK + 0.1, 0.25) + bump(t, RPS2 - 0.4, FINE + 0.2, 0.25);
const FIST = [-0.12, 1.2, 0.44];                                            // local: just this side of the frame
function handShape(t, mine) {
  const r1 = ez(t, RPS1 - 0.35, RPS1 - 0.15) * (t < TH1 ? 1 : 1), r2 = ez(t, RPS2 - 0.4, RPS2 - 0.2);
  let s = mixHand(EASY, ROCK, t < DUCK + 1 ? r1 : r2);
  if (mine && t >= TH1 && t < RPS2 - 0.4) s = mixHand(mixHand(ROCK, SCISS, ez(t, TH1, TH1 + 0.09)), EASY, ez(t, DUCK, DUCK + 0.3));
  if (mine && t >= TH2) s = mixHand(ROCK, PAPER, ez(t, TH2, TH2 + 0.09));
  if (t > FINE) s = mixHand(s, EASY, ez(t, FINE, FINE + 0.3)); return s;
}
function throwArm(P, t, base, tilt) {
  const k = clamp(throwK(t), 0, 1); if (k < 0.01) { P.armR = { ik: base, pole: [-0.9, -0.5, -0.3] }; return; }
  P.armR = { ik: lerp3(base, add3(FIST, [0, pumpY(t), 0]), k), pole: [-0.9, -0.7, -0.2] }; P.aimR = { finger: nrm(lerp3([0, -1, 0.15], [0.06, 0.02 + pumpY(t) * 1.5, 1], k)), palm: nrm(lerp3([1, 0, 0], tilt, k)) }; P.chest[0] += 4 * k;
}
function poseH(t) {
  const P = { pos: FP, yaw: FY, chest: [2 + 0.5 * LP(10, 0, t), 0, 0] };
  let R = [-0.29, 0.98, 0.12], L = [0.29, 0.98, 0.12], hd = [1, 0, 0], ex = 'flat', sl = EASY;
  // he answers Iris over his shoulder, then turns back to the glass
  const a = bump(t, REFL - 0.25, TURN1, 0.7) * (t < TURN0 ? 1 : 1), a_ = t < TURN0 ? ez(t, REFL - 0.25, REFL + 0.15) : 1 - ez(t, TURN0, TURN1); void a;
  const b_ = ez(t, BACK - 0.3, BACK + 0.1) * (1 - ez(t, LOOK1, LOOK1 + 0.45)), look_ = Math.max(a_, b_); hd = [1 + 2 * look_, -58 * look_, 0]; P.chest[1] = -16 * look_;
  if (t > DIDNOT && t < TURN1) ex = 'caught'; if (b_ > 0.3) ex = 'proud';
  // testing it: a wave, a lean
  const w = bump(t, CH0 + 0.3, CH0 + 2.35, 0.35), l = bump(t, CH0 + 2.5, CH1 - 0.25, 0.4);
  if (t >= NARR && t < SIGN_) ex = 'think';
  if (w > 0.01) { R = lerp3(R, [-0.5 - 0.05 * Math.sin((t - CH0) * 8.5), 1.36, 0.12], w); P.aimR = { finger: nrm(lerp3([0, -1, 0.1], [-0.12 - 0.35 * Math.sin((t - CH0) * 8.5), 1, 0], w)), palm: nrm(lerp3([1, 0, 0], [0, 0, 1], w)) }; P._w = w; }
  if (l > 0.01) { const s = Math.sin((t - CH0 - 2.5) * 2.9); P.chest[2] = 15 * s * l; hd[2] = 10 * s * l; }
  if (t > SIGN_ && t < HOLE) { hd = [-4, 9 * bump(t, SIGN_, NOTMIR, 0.25), 0]; ex = 'hard'; }
  if (t >= HOLE && t < RPS1 - 0.4) ex = 'hard'; if (t >= TH1 && t < POP) ex = 'caught'; if (t >= POP) ex = t < BACK - 0.3 ? 'hard' : ex; if (t > TH2 + 0.1 && t < FINE + 1.4) ex = 'proud';
  throwArm(P, t, R, t >= TH2 ? [0.5, -0.8, 0] : [0.85, -0.5, 0]); P.armL = { ik: lerp3(L, [0.13, 1.02, -0.2], clamp(throwK(t), 0, 1)), pole: [0.9, -0.5, -0.3] };
  P.head = hd; P._ex = ex; P.expr = talkH(t, ex); P._hR = P._w ? mixHand(EASY, PAPER, P._w) : handShape(t, true); P._hL = sl; return P;
}
function poseMirror(t, PH) {                                               // he copies everything, except when he doesn't
  const P = { ...PH, chest: [...PH.chest] };
  if (t > BL0 && t < BL1) P.expr = 'blink'; if (t > DUR - 0.5 && t < DUR - 0.12) P.expr = 'sly';
  if (t >= RPS1 - 0.4 && t < DUCK + 0.6) { P._hR = handShape(t, false); P.aimR = { finger: nrm([0.06, 0.02 + pumpY(t) * 1.5, 1]), palm: nrm([0.85, -0.5, 0]) }; if (t > TH1 + 0.1) P.expr = 'sly'; }
  if (t > WHO && t < WAY - 0.1) P.expr = 'sly';
  const d = t < DUCK + 1 ? ez(t, DUCK, DUCK + 0.32, ease.cubicIn) : 0; P.pos = [FP[0], -1.5 * d, FP[2]];
  return P;
}
function poseM(t) {
  const P = { pos: [FP[0], -1.5 * (1 - Math.min(spring(t, POP, { freq: 2.2, damp: 0.6 }), 1.04)), FP[2]], yaw: FY, chest: [2, 0, 0], head: [0, 0, 5 * bump(t, POP + 0.3, RPS2, 0.3)] };
  let ex = 'smug'; if (t > TH2 + 0.12) ex = 'shock'; if (t > ALWAYS + 0.5) ex = 'cross'; if (t > FINE - 0.1) { ex = 'sulk'; P.head = [8, 0, 0]; }
  throwArm(P, t, [-0.3, 0.98, 0.12], [0.85, -0.5, 0]); P.armL = { ik: lerp3([0.3, 0.98, 0.12], [0.13, 1.02, -0.2], clamp(throwK(t), 0, 1)), pole: [0.9, -0.5, -0.3] }; P.expr = talkM(t, ex); P._hR = handShape(t, false); P._hL = EASY; return P;
}

// ------------------------------------------------------------------ Iris: how wide, where she looks
function irisRing(t) { const lv = venv('iris', t); let k = 0.5 + 0.3 * lv; k += 0.4 * bump(t, TH1 + 0.1, LOST, 0.12) + 0.45 * bump(t, POP, DOUBLE, 0.12) - 0.25 * bump(t, SLIDE0, SLIDE1, 0.2) + 0.45 * bump(t, OPEN0 + 0.2, DUR, 0.12); return [clamp(k, 0, 1), clamp(0.6 + 0.4 * lv, 0, 1.2)]; }
function irisLook(t) { return lerp3(headOf(HO, 0), [0, 1.4, 0], bump(t, SLIDE0 - 0.1, SLIDE1 + 0.1, 0.2)); }

// ------------------------------------------------------------------ pose(ts): everything but the camera
let CAM = null;
function pose(ts) {
  const PH = poseH(ts), P2 = poseMirror(ts, PH); applyPose(HO, PH);
  // posed the right way round first, then turned inside out with the rest of the room
  MIR.scale.z = 1; MIR.updateMatrixWorld(true); applyPose(H2, P2); if (isMO(ts)) { const PM = poseM(ts); applyPose(MO, PM); FM[0].shape(PM._hR); FM[1].shape(PM._hL); } MIR.scale.z = -1; MIR.updateMatrixWorld(true);
  MO.root.visible = isMO(ts); H2.root.visible = !isMO(ts);
  FH[0].shape(PH._hR); FH[1].shape(PH._hL); F2[0].shape(P2._hR); F2[1].shape(P2._hL);
  const gx = glassX(ts); wall.glass(gx); const c = CAM || [0.4, 1.5, 2.5], xs = c[0] + (gx - c[0]) * (c[2] + DEP) / Math.max(c[2], 0.01); sign2.set(gx >= HW ? 1 : gx <= -HW ? 0 : (xs - (SIGN[0] - SW / 2)) / SW);
  const [rk, rg] = irisRing(ts), sw = wpos(stand.sw), dT = nrm(sub3(irisLook(ts), sw)), dC = CAM ? nrm(sub3(CAM, sw)) : dT, d = nrm(lerp3(dT, dC, 0.66));
  stand.aim(Math.atan2(d[0], d[2]), Math.atan2(-d[1], Math.hypot(d[0], d[2]))); stand.at(rk, rg);
}
const at_ = (t, fn) => { pose(t); return fn(); };
const LENS_W = () => wpos(LENS);

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6, o = {}) => ({ eye, look: tgt, fov, ap, ...o });
const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const HH = at_(0, () => headOf(HO, 0)), LW0 = at_(0, LENS_W);
// over his shoulder into the glass: Holmes's back, his reflection's face, the sign, Iris at the edge
const OPEN = look([0.45, 1.66, 2.2], [0.0, 1.57, -0.7], 44, 0.1);
const OPEN2 = { ...OPEN, look: [0.01, 1.58, -0.7], fov: 40 };
const CHAL = look([0.42, 1.62, 2.5], [0.02, 1.52, -0.3], 58, 0.1);
const HCH = look(add3(HH, [0.16, 0.0, -1.42]), add3(HH, [0.03, -0.07, 0]), 45, 0.5);
const ICU = look([LW0[0] - 0.1, LW0[1] + 0.05, LW0[2] + 0.72], [LW0[0], LW0[1] - 0.01, LW0[2]], 40, 1.0);
const SIGNC = look([0.36, 1.68, 0.62], [0.13, 1.86, -1.6], 50, 0.05);
const FACEM = look([0.2, 1.62, 0.62], [-0.02, 1.54, -0.74], 50, 0.3);
const HANDS = look([0.92, 1.66, 0.72], [-0.02, 1.16, 0.045], 47, 0.2);
const SHOTS = [
  [0, OPEN2, nudge(OPEN2, 0.02)],
  [DIDNOT - 0.12, ICU, nudge(ICU)],
  [TURN0, nudge(OPEN, 0.04), nudge(OPEN, 0.12)],
  [CH0 - 0.1, CHAL, nudge(CHAL, 0.05)],
  [SIGN_ - 0.12, SIGNC, nudge(SIGNC, 0.06)],
  [NOTMIR - 0.1, ICU, nudge(ICU)],
  [HOLE - 0.12, HCH, nudge(HCH)],
  [WHO - 0.12, FACEM, nudge(FACEM, 0.06)],
  [WAY - 0.1, HCH, nudge(HCH)],
  [RPS1 - 0.42, HANDS, nudge(HANDS, 0.06)],
  [LOST - 0.12, ICU, nudge(ICU)],
  [DUCK - 0.12, FACEM, nudge(FACEM, 0.05)],
  [RPS2 - 0.42, HANDS, nudge(HANDS, 0.06)],
  [ALWAYS - 0.12, HCH, nudge(HCH)],
  [FINE - 0.35, FACEM, nudge(FACEM, 0.04)],
  [SLIDE0 - 0.05, ICU, nudge(ICU, 0.07)],
  [BACK - 0.35, OPEN, OPEN2],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A_, B_], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A_, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B_, ease: S_ });
});
const shotAt = (t) => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; return s; };
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 700);

// ------------------------------------------------------------------ light & grade
const G = { bloom: 0.5, thr: 0.8, expo: 1.1, sat: 1.05, con: 1.06, vig: 0.4, lift: [0.012, 0.01, 0.012], gain: [1.03, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] };
const gradeFor = () => G;

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  const cs = rig.at(t); CAM = cs.eye; pose(t);
  setCam(cs.eye, cs.look, cs.fov);
  env.update(t, [[-1e6, 'hall'], [1e6, 'hall']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: [0.25, 1, 0.1] });
  prac.begin();
  for (const s of [1, -1]) { for (const p of hall.L) prac.put([p[0], p[1], p[2] * s], '#ffd490', 0.75, 2.4, 1.4); prac.put([0.1, 2.35, 0.55 * s], '#ffe2b4', 0.75, 2.4, 1.4); }
  prac.end();
  setRim(camera, [-0.4, 0.5, -0.75], '#ffe0b0', 0.5);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
}

// ------------------------------------------------------------------ render
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const effect = new OutlineEffect(renderer, { defaultThickness: 0.003, defaultColor: INK, defaultKeepAlive: true });
const post = new Post(renderer, W, H, SCALE);
const out = makeCanvas(W, H); out.style.width = '100%';
document.body.appendChild(out);
const g = out.getContext('2d');

// ---- type
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', NAVY = '#0e1424', BR = '#f0c450', VIO = '#d08cff';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const SERIES = 'HOLMES vs. THE MACHINE';
const topHidden = (t) => t < TOPIN || t >= OPEN0 - 0.02;
function drawTop(t) {
  if (topHidden(t)) return;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.14);
  gr.addColorStop(0, 'rgba(6,8,14,0.8)'); gr.addColorStop(0.6, 'rgba(6,8,14,0.6)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.14);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 34);
  const a = 'HOLMES', v = '  vs.  ', b = 'THE MACHINE';
  g.letterSpacing = `${4 * SCALE}px`;
  const BOX_ = 52 * SCALE, GAP = 16 * SCALE;
  const drop = ease.cubicOut(ramp(t, TOPIN, TOPIN + 0.35));
  g.translate(0, -60 * SCALE * (1 - drop));
  const wa = g.measureText(a).width, wv = g.measureText(v).width, wb = g.measureText(b).width;
  let x = W / 2 - (wa + wv + wb + 2 * (BOX_ + GAP)) / 2; g.textAlign = 'left';
  g.fillStyle = Y; g.fillText(a, x, H * 0.04); x += wa;
  const digit = (n, col, x0, y0, k, ink = NAVY) => {
    g.save(); g.translate(x0 + GAP / 2 + BOX_ / 2, y0); g.scale(k, k);
    g.fillStyle = col; g.beginPath(); g.roundRect(-BOX_ / 2, -BOX_ / 2, BOX_, BOX_, 10 * SCALE); g.fill();
    g.fillStyle = ink; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillText(n, 0, 2 * SCALE); g.restore();
  };
  digit(t >= SCORE2 ? '12' : '11', Y, x, H * 0.04, Math.min(spring(t, t >= SCORE2 ? SCORE2 : TOPIN, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
const won2 = false;
  digit('8', CY, x - GAP, H * 0.04, Math.min(spring(t, won2 ? SCORE2 : TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = CY; g.fillText(b, x, H * 0.04);
  g.font = font(800, 28); g.letterSpacing = `${4 * SCALE}px`;
  const m = 'MORIARTY', wm = g.measureText(m).width, B2 = 42 * SCALE;
  const xs = W / 2 - (wm + B2 + GAP) / 2;
  g.fillStyle = RED; g.fillText(m, xs, H * 0.074);
  g.letterSpacing = '0px';
  g.save(); g.translate(xs + wm + GAP / 2 + B2 / 2, H * 0.074); g.fillStyle = RED; g.beginPath(); g.roundRect(-B2 / 2, -B2 / 2, B2, B2, 8 * SCALE); g.fill();
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.fillText('1', 0, 2 * SCALE); g.restore();
  g.restore();
}

// captions: who is talking (a pill), then up to four words
const HOT = /^(reflection|blinked|blink|wrong|mirror|sign|backwards|hole|who|rock|paper|scissors|lost|double|always|fine|real|obviously)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', iris: 'Iris', i: 'I', "i'm": "I'm", "i've": "I've", moriarty: 'Moriarty' };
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
const disp = (raw) => { const m = raw.match(/^(\.*)(.*?)([.,:?!]*)$/); const b = m[2].toLowerCase(); const p = PROPER[b]; return m[1] + (p ?? b) + m[3]; };
const bare = (raw) => raw.toLowerCase().replace(/[^a-z'0-9,%]/g, '').replace(/'s$/, '').replace(/,$/, '');
const CAP_Y = () => H * 0.8;
const PG = '#8ee86a';
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'], moriarty: ['MORIARTY', VIO, 'rgba(28,8,40,0.9)', '#1a0428'] };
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
  const capF = (s_) => s_.replace(/^(\.*)(.)/, (m, d, c) => d + c.toUpperCase());
  if (texts[0] && L.sent) texts[0] = capF(texts[0]);
  texts.forEach((s_, k) => { if (k > 0 && /[.?!:]$/.test(texts[k - 1])) texts[k] = capF(s_); });
  let hk = -1;
  L.words.forEach((w, k) => { if (hk < 0 && HOT.test(bare(w.raw))) hk = k; });
  const spw = g.measureText(' ').width, PAD = 16 * SCALE;
  const ws = texts.map((s_, k) => g.measureText(s_).width + (k === hk ? 2 * PAD : 0));
  const tw = ws.reduce((a, b) => a + b, 0) + spw * (ws.length - 1);
  let x = (W - tw) / 2;
  const hotCol = sp ? sp[1] : Y, hotInk = sp ? sp[3] : '#1a1410';
  const tint = L.who === 'iris' ? '#d8fcff' : L.who === 'moriarty' ? '#f0e0ff' : '#ffffff';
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

// ---- the hook and the challenge
const HOOK = [[0.25, REFL - 0.2, ['Watch the man', 'in the mirror.'], BR, 'mirror.', 0.06], [CH0, CH1 - 0.02, ['What is wrong', 'with this mirror?'], BR, 'wrong', 0.112]];
function drawHook(t, measure = false) {
  const R_ = [];
  for (const [a, b, ls, col, hot, yy] of HOOK) {
    if (t < a || t >= b) continue;
    const k = Math.min(spring(t, a, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, b - 0.2, b));
    g.save(); g.font = font(800, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const y0 = H * (yy ?? (t < TOPIN ? 0.07 : 0.15));
    ls.forEach((line, i) => {
      const y = y0 + i * 84 * SCALE, w = g.measureText(line).width;
      R_.push([W / 2 - w / 2 - 10 * SCALE, y - 48 * SCALE, W / 2 + w / 2 + 10 * SCALE, y + 48 * SCALE]);
      if (measure) return;
      g.save(); g.translate(W / 2, y); g.scale(Math.max(k, 0.001), Math.max(k, 0.001));
      g.strokeStyle = 'rgba(6,8,12,0.95)'; g.lineWidth = 14 * SCALE; g.strokeText(line, 0, 0);
      let xx = -w / 2; g.textAlign = 'left';
      for (const wd of line.split(' ')) { g.fillStyle = wd === hot ? col : '#ffffff'; g.fillText(wd, xx, 0); xx += g.measureText(wd + ' ').width; }
      g.restore();
    });
    g.restore();
  }
  return R_;
}

const toScreen = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
// ---- motion blur where things move (never across a cut)
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 0.0021; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), LENS_W()]; ps.push(headOf(isMO(t) ? MO : H2, 0), wpos((isMO(t) ? MO : H2).parts.armR.hand));
    const d = Math.max(0.2, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(toScreen);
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
  g.globalCompositeOperation = 'copy'; g.drawImage(renderer.domElement, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,1)'; g.globalCompositeOperation = 'destination-over'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  seek(t);
  drawClue(t); drawTop(t);
  drawHook(t); drawCaption(t);
}

// ---- what each of them threw
function tag(p, a, b, col, k, dy) {
  const [x0, y0] = toScreen(p), x = clamp(x0, W * 0.24, W * 0.76), y = y0 + dy * SCALE; g.save(); g.translate(x, y); g.scale(k, k); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(800, 62); const w = g.measureText(b).width / 2 + 34 * SCALE;
  g.fillStyle = col; g.strokeStyle = '#14131a'; g.lineWidth = 7 * SCALE; g.beginPath(); g.roundRect(-w, -48 * SCALE, 2 * w, 96 * SCALE, 20 * SCALE); g.fill(); g.stroke(); g.fillStyle = '#17131a'; g.fillText(b, 0, 5 * SCALE);
  g.font = font(800, 34); g.lineWidth = 9 * SCALE; g.lineJoin = 'round'; g.strokeStyle = 'rgba(6,8,12,0.95)'; g.strokeText(a, 0, -76 * SCALE); g.fillStyle = '#ffffff'; g.fillText(a, 0, -76 * SCALE); g.restore();
}
function drawClue(t) {
  for (const [T0, T1, mine, his, win] of [[TH1 + 0.12, LOST - 0.12, 'SCISSORS', 'ROCK', 1], [TH2 + 0.12, ALWAYS - 0.12, 'PAPER', 'ROCK', 0]]) if (t >= T0 && t < T1) {
    const k = Math.min(spring(t, T0, { freq: 3.4, damp: 0.5 }), 1.2), c = isMO(t) ? MO : H2; tag(wpos(HO.parts.armR.hand), 'HOLMES', mine, win === 0 ? '#ffd23e' : '#e8e4da', k, 250); tag(wpos(c.parts.armR.hand), isMO(t) ? 'MORIARTY' : 'REFLECTION', his, win === 1 ? '#ffd23e' : '#e8e4da', k, -210);
  }
}

// ---- the face rule: no caption, tag or banner over a face (Holmes's, or her lens). faceCheck(t) lists every overlap.
function boxAt(ctr, rad, cam = camera, k = [1.1, 1.35, 1.6]) {
  _p.set(...ctr).project(cam);
  if (_p.z > 1 || _p.z < -1) return null;
  const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2;
  _r.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(rad).add(new THREE.Vector3(...ctr)).project(cam);
  const r = Math.abs((_r.x + 1) * W / 2 - x);
  if (x + r < 0 || x - r > W || y + 0.3 * r < 0 || y - r > H) return null;
  return [x - r * k[0], y - r * k[1], x + r * k[0], y + r * k[2]];
}
const faceBoxes = (t) => {
  const o = [];
  for (const [n, c] of [['holmes', HO], isMO(t) ? ['moriarty', MO] : ['mirror', H2]]) { const hb = boxAt(headOf(c, 0.095), 0.12); if (hb) o.push([n, hb]); }
  const lb = boxAt(LENS_W(), 0.065, camera, [1.1, 1.1, 1.1]); if (lb) o.push(['iris', lb]);
  return o;
};
function textRects(t) {
  const R = [];
  seek(t);
  g.font = font(800, 34); const w = g.measureText(SERIES).width + 270 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.074 + 26 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  drawHook(t, true).forEach((r) => R.push(['hook', r]));
  return R;
}
function faceCheck(t) {
  const hits = [];
  const ov = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
  const R = textRects(t);
  seek(t);
  for (const [nm, f] of faceBoxes(t)) for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn);
  return hits;
}

// ---- the thumbnail
const THUMB_T = +(q.get('thumbT') || 0.95);
function thumb() {
  const t = THUMB_T;
  renderView(t, 1);
  g.globalCompositeOperation = 'copy'; g.drawImage(renderer.domElement, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,1)'; g.globalCompositeOperation = 'destination-over'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  seek(t);
  const gr = g.createLinearGradient(0, 0, 0, H * 0.3); gr.addColorStop(0, 'rgba(6,8,14,0.92)'); gr.addColorStop(0.7, 'rgba(6,8,14,0.6)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.3);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = font(800, 150); g.strokeStyle = '#06080c'; g.lineWidth = 18 * SCALE;
  g.strokeText('HOLMES', W / 2, H * 0.07); g.fillStyle = Y; g.fillText('HOLMES', W / 2, H * 0.07);
  g.font = font(800, 70); g.strokeText('vs.', W / 2, H * 0.135); g.fillStyle = '#ffffff'; g.fillText('vs.', W / 2, H * 0.135);
  g.font = font(800, 150); g.strokeText('THE AI', W / 2, H * 0.2); g.fillStyle = CY; g.fillText('THE AI', W / 2, H * 0.2);
  g.font = font(800, 76); g.lineWidth = 16 * SCALE;
  for (const [k, s_] of ['THIS IS NOT', 'A MIRROR.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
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
  cues: { BL0, BL1, TOPIN, TURN0, TURN1, CH0, CH1, PUMP, TH1, TH2, DUCK, POP, SLIDE0, SLIDE1, SCORE2, OPEN0, OPEN1, LOOK1, DUR, CUTS },
};
window.__dbg = { seek, pose, HO, H2, MO, wpos, headOf, T, TE, rig, camera, THREE, scene, faceCheck, faceBoxes, LENS_W };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
