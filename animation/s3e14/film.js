// HOLMES vs. THE MACHINE, round 14: The Cake.
// Every frame is seek(t), a pure function of time. Somebody ate Iris's cake in the night (the icing says IR). Holmes is the
// suspect; Iris is the detective, in his hat, much smaller. The lamp goes on in his face. "Asleep. All night. I never even
// heard the parrot scream at two." Then how does he know it screamed? The parrot has his voice: "Nobody will know!" He
// bakes her a new one; that night a fork comes in out of the dark. Scream. Morning: IR. Loop.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { makeCanvas, INK, toon } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, hash, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, applyPose } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildRoom, buildIrisStand, FIRE_X, BACK, DESK, ROOM_X } from '../s3e4/lib/sets_221b.js';
import { buildParrot, buildPerch, PERCH_H } from '../s3e9/lib/props.js';
import { buildTeaTable } from '../s3e13/lib/props.js';
import { buildCake, buildFork, buildLamp, buildCandle, tinyHat, addCream, STAND_H, CAKE_H } from './lib/props.js';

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
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.wetday = { ...PRESETS.overcast, top: C_('#4a5468'), hor: C_('#8f9aac'), sun: C_('#ffeeda'), sunI: 0.75, hemiS: C_('#e6e6f0'), hemiG: C_('#6a5a4c'), hemiI: 1.15, fog: C_('#6e7a8e'), fogN: 14, fogF: 60, night: 0, cloudI: 0, sunDisc: 0 };
PRESETS.noir = { ...PRESETS.wetday, sunI: 0.1, sun: C_('#8898c0'), hemiS: C_('#5a6488'), hemiG: C_('#2a2430'), hemiI: 0.42 };
PRESETS.dead = { ...PRESETS.wetday, sunI: 0.22, sun: C_('#7f9ae0'), hemiS: C_('#4a5c98'), hemiG: C_('#1e2038'), hemiI: 0.5 };
env.clouds.visible = false;
const room = buildRoom(scene);
const TC = [-0.3, 0, -0.15], TH = 0.64, TR = 0.43;
const SD = 0.88, SYAW = 62, SEATH = [TC[0] - SD, 0, TC[2] - 0.12];
{ const a = room.R.children.find((o) => o.isGroup && Math.abs(o.position.x - 0.55) < 1e-6 && Math.abs(o.position.z + 1.85) < 1e-6); a.position.set(SEATH[0], 0, SEATH[2]); a.rotation.y = SYAW * Math.PI / 180;
  const b = room.R.children.find((o) => o.isGroup && Math.abs(o.position.x + 2.35) < 1e-6 && Math.abs(o.position.z + 1.55) < 1e-6); b.position.set(2.5, 0, -0.3); b.rotation.y = -1.2; }
buildTeaTable(scene, TC, TH, TR);
const CAKE_P = [TC[0] - 0.02, TH, TC[2] + 0.14], IRIS_AT = [TC[0] - 0.01, TH, TC[2] - 0.2], LAMP_P = [TC[0] + 0.31, TH, TC[2] - 0.12];
const CAKE = buildCake(scene, CAKE_P), FORK = buildFork(scene);
const stand = buildIrisStand(scene); stand.g.position.set(...IRIS_AT); stand.g.scale.setScalar(1.75);
const LENS = stand.j;
const LAMP = buildLamp(scene, LAMP_P, -Math.PI / 2 - 0.1), CANDLE = buildCandle(scene, [TC[0] - 0.25, TH, TC[2] - 0.13]);
const PP = [TC[0] + 0.72, 0, TC[2] - 0.5], PS = 1.35;
buildPerch(scene, PP);
const PAR = buildParrot(); scene.add(PAR.root); PAR.root.scale.setScalar(PS); PAR.root.position.set(PP[0] - 0.03, PERCH_H + 0.014, PP[2]);

// the open beak, for screaming
const MAW = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), toon('#7a1424')); MAW.position.set(0, -0.024, 0.052); PAR.head.add(MAW);
const JAW_Y = PAR.jaw.position.y;

// ------------------------------------------------------------------ cast
const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  proud: { eye: [4.0, 2.2], brow: [[22, 0], [22, 0]], mouth: 'smirk' },
  sly: { eye: [4.0, 3.6], brow: [[17, 3], [22, -2]], mouth: 'smirk' },
  cosy: { eye: [4.0, 2.4], brow: [[17, 2], [17, 2]], mouth: 'smirk' },
  caught: { eye: [4.9, 6.0], brow: [[25, -3], [25, -3]], mouth: 'line' },
  shifty: { eye: [4.0, 4.0], brow: [[21, -3], [17, 2]], mouth: 'line' },
  glare: { eye: [4.0, 3.2], brow: [[12, 9], [12, 9]], mouth: 'line' },
});
const HAT = tinyHat(HO.parts.hat, LENS); HAT.position.set(0, 0.03, -0.006); HAT.rotation.set(-0.4, 0, 0.1); HAT.scale.setScalar(0.4);
const CREAM = addCream(HO.parts.headJ, [0.021, 0.03, 0.098]);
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
const EAT = T('eat'), NAME = T('name'), NARR = T('narr'), WHERE = T('where'), ASLEEP = T('asleep'), NEVER = T('never'), THANK = T('thank'), SO = T('so'), DEEP = T('deep');
const THEN = T('then'), LUCKY = T('lucky'), NOBODY = T('nobody'), GUILTY = T('guilty'), GOOD = T('good'), BAKED = T('baked'), WHISPER = T('whisper');
const N_AND = WD('narr', 'and') - 0.1, SUSP = 10.42, THEN_P = 25.98;       // "suspect."; "the parrot screamed?"
const TOPIN = TE('eat') + 0.1;
const DARK0 = SUSP, DARK1 = NOBODY - 0.2;                                  // the lamp: on for the questions, off for the bird
const CH0 = TE('thank') + 0.25, CH1 = SO - 0.14;                           // the challenge
const FB0 = TE('then') + 0.42, FB1 = LUCKY - 0.55;                         // two in the morning
const SCR1 = FB0 + 0.95;
const inFB = (t) => t >= FB0 && t < FB1;
const SCORE2 = GUILTY + 0.42, SCORE_T = 1e6;
const NIGHT0 = TE('baked') + 0.75, WAKE = TE('whisper') + 0.22, SCR2 = WAKE + 0.42, RET = SCR2 + 0.62;
const whole = (t) => (t >= BAKED - 0.1 && t < RET) || inFB(t);
const isNight = (t) => inFB(t) || (t >= NIGHT0 && t < RET);
const isNoir = (t) => t >= DARK0 && t < DARK1 && !inFB(t);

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

// ------------------------------------------------------------------ Holmes, in his chair
const sit = (pos, yaw) => ({ pos, yaw, seat: 0.43, hipL: [-84, 0, 8], hipR: [-84, 0, -8], kneeL: 80, kneeR: 84, ankleL: -4, ankleR: 0, chest: [4, 0, 0], head: [2, 0, 0] });
const hL = (w) => toLocal(SEATH, SYAW, w);
let MOUTH_H = [0, 1.18, 0.16];
const BITE_W = [CAKE_P[0] - 0.05, TH + STAND_H + CAKE_H + 0.15, CAKE_P[2] + 0.02];
function poseH(t) {
  const P = sit(SEATH, SYAW);
  P.chest = [4 + 0.7 * LP(11, 0, t), 0, 0];
  const restR = [-0.4, 0.83, 0.2], restL = [0.4, 0.83, 0.2];
  let R = restR, L = restL, hd = [3, 10, 0], ex = 'flat', fork = 0, bite = 0;
  if (t > EAT - 0.1 && t < NAME) ex = 'proud';
  if (t > NAME && t < DARK0) { ex = 'shifty'; hd[1] += 16 * bump(t, NAME + 0.4, NAME + 1.6, 0.3); }
  if (isNoir(t)) {
    // under the lamp: a squint, then the picture of innocence
    ex = t < DARK0 + 0.7 ? 'caught' : 'flat'; hd = [2, 6, 0];
    const op = bump(t, ASLEEP - 0.1, NEVER + 0.1, 0.25), wv = bump(t, NEVER + 0.2, TE('never') + 0.2, 0.3);
    R = lerp3(R, [-0.3, 1.02, 0.3], op); L = lerp3(L, [0.3, 1.02, 0.3], op);
    R = lerp3(R, [-0.2 + 0.05 * Math.sin((t - NEVER) * 7), 1.12, 0.34], wv);
    if (t > ASLEEP - 0.1) ex = 'proud'; if (t > THANK) ex = 'sly';
    if (t > CH0 + 1.6 && t < CH1) { ex = 'shifty'; hd[1] += 14 * Math.sin((t - CH0 - 1.6) * 1.9); }
    if (t > SO) ex = 'proud'; if (t > THEN_P + 0.25) ex = 'caught';
    if (t >= FB1) { ex = t < LUCKY - 0.2 ? 'caught' : 'shifty'; hd[2] = 5 * bump(t, LUCKY - 0.1, TE('lucky') + 0.5, 0.2); }
  }
  if (t >= DARK1) {
    ex = t < TE('nobody') ? 'caught' : 'glare';
    hd = [3, lerp(10, 42, ez(t, TE('nobody') - 0.3, TE('nobody') + 0.3) * (1 - ez(t, GUILTY + 0.1, GUILTY + 0.5))), 0];
    if (t > GOOD - 0.25) { ex = 'cosy'; hd = [6, 6, 4 * bump(t, GOOD, TE('good') + 0.4, 0.2)]; L = lerp3(L, [0.06, 0.98, 0.27], bump(t, GOOD - 0.2, TE('good') + 0.6, 0.3)); }
    if (t > BAKED - 0.1) { ex = 'flat'; hd = [6, 14, 0]; L = restL; }
  }
  const eat = (k) => { const w = hL(BITE_W); P.chest[0] += 24 * (1 - k); R = lerp3(w, add3(MOUTH_H, [-0.09, -0.12, 0.15]), k); fork = 1; hd = [12 - 8 * k, 10 - 6 * k, 0]; };
  if (inFB(t)) { // a big happy bite; the scream; the statue
    const k = ez(t, FB0 - 0.1, FB0 + 0.6); eat(k * 0.96); bite = 1; ex = t < SCR1 ? 'cosy' : 'caught'; if (t >= SCR1) { hd = [2, 34, 0]; P.chest[0] = 1; }
  }
  if (t >= NIGHT0 && t < RET) { const k = ez(t, NIGHT0 + 0.5, WHISPER - 0.1); eat(0); const w = hL(BITE_W); R = lerp3(add3(w, [-0.26, -0.12, -0.22]), add3(w, [0, 0.03 * Math.sin(t * 5), 0]), k); ex = t > SCR2 ? 'caught' : 'sly'; hd = [4, 12, 0]; }
  P.armR = { ik: R, pole: [-0.9, -0.6, -0.3] }; P.armL = { ik: L, pole: [0.9, -0.6, -0.3] };
  P.head = hd; P.expr = talkH(t, ex); P._fork = fork; P._bite = bite;
  return P;
}

// ------------------------------------------------------------------ the parrot: a witness
const scream = (t) => Math.max(bump(t, SCR1, FB1 + 0.05, 0.05), bump(t, SCR2, RET + 0.02, 0.05));
function parrotState(t) {
  const lv = venv('parrot_h', t), talking = t >= NOBODY - 0.03 && t <= TE('nobody') + 0.03, sc = scream(t);
  const Q = { jaw: talking ? clamp(lv * 1.3, 0, 1) : 0, flapL: 0, flapR: 0, bob: 0.004 * LP(37, 0, t), lean: 0, tilt: 0.22 * LP(6, 0.4, t), turn: 0, look: 0, blink: 0, lids: 0, fluff: 0, tail: 0, wet: 0, shake: 0 };
  for (let k = 0; k < 28; k++) { const b = 0.9 + k * 1.6 + 0.5 * hash(k); if (b < DUR - 0.3) Q.blink = Math.max(Q.blink, bump(t, b, b + 0.16, 0.06)); }
  if (talking) { Q.lean = 0.14 * lv; Q.flapL = Q.flapR = 0.4 * (0.5 + 0.5 * Math.sin(t * 28)); Q.tilt = 0.15 * Math.sin(t * 9); }
  const st = bump(t, THEN_P - 0.2, FB0, 0.15); Q.lids = 0.35 * st; Q.lean += 0.15 * st;
  if (t >= NIGHT0 && t < SCR2) { Q.lids = 1 - ez(t, WAKE, WAKE + 0.12); Q.blink = 0; Q.tilt = 0.1; }
  if (inFB(t) && t < SCR1) Q.lids = 1 - ez(t, SCR1 - 0.25, SCR1 - 0.1);
  if (sc > 0) { Q.jaw = sc; Q.flapL = sc * (0.75 + 0.25 * Math.sin(t * 40)); Q.flapR = sc * (0.75 + 0.25 * Math.sin(t * 40 + 0.5)); Q.fluff = 0.9 * sc; Q.lids = Q.blink = 0; Q.bob = 0.02 * sc * Math.abs(Math.sin(t * 20)); Q.tilt = 0; Q.lean = -0.38 * sc; Q.jaw = 1.35 * sc; }
  return Q;
}

// ------------------------------------------------------------------ Iris: how wide, where she looks
function irisRing(t) {
  const lv = venv('iris', t); let k = 0.5 + 0.3 * lv, gl = 0.6 + 0.4 * lv;
  if (isNoir(t)) k -= 0.18;
  k += 0.3 * bump(t, THEN_P, FB0, 0.15) + 0.25 * bump(t, NOBODY, TE('nobody') + 0.2, 0.2) + 0.5 * bump(t, BAKED + 0.1, NIGHT0, 0.3);
  if (isNight(t)) { k = 0.05; gl = 0.12 + 0.9 * (t > SCR2 + 0.1 ? 1 : 0); if (t > SCR2 + 0.1) k = 0.9; }
  return [clamp(k, 0, 1), clamp(gl, 0, 1.2)];
}
function irisLook(t) {
  const h = headOf(HO, 0), c = add3(CAKE_P, [0, 0.12, 0]), p = wpos(PAR.head);
  let tg = h; tg = lerp3(tg, c, Math.max(bump(t, NAME, NARR + 0.6, 0.25), bump(t, BAKED - 0.1, NIGHT0, 0.1)));
  return lerp3(tg, p, Math.max(bump(t, NOBODY - 0.1, TE('nobody') + 0.3, 0.2), bump(t, THEN_P - 0.1, FB0, 0.15)));
}

// ------------------------------------------------------------------ pose(ts): everything but the camera
let CAM = null;
function pose(ts) {
  const PH = poseH(ts); applyPose(HO, PH);
  CAKE.set(whole(ts)); CREAM.visible = !whole(ts) && ts < BAKED - 0.1 || ts >= RET;
  FORK.g.visible = !!PH._fork; FORK.bite.visible = !!PH._bite;
  if (PH._fork) {
    const h = wpos(HO.parts.armR.hand, [0, -0.05, 0.02]); FORK.g.position.set(...h);
    // tines at the cake when it's down there, at his mouth when it's up
    const tip = PH._bite ? wpos(HO.parts.headJ, [0, 0.02, 0.13]) : [h[0] + 0.05, h[1] - 0.3, h[2] - 0.02];
    FORK.g.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(...sub3(tip, h)).normalize());
  }
  PAR.root.rotation.y = -0.45 + 0.0 * ts; PAR.set(parrotState(ts)); { const k = scream(ts); MAW.visible = k > 0.02; MAW.scale.set(0.019, 0.004 + 0.021 * k, 0.017); PAR.jaw.position.y = JAW_Y - 0.032 * k; PAR.jaw.scale.setScalar(1 + 0.35 * k); } PAR.root.updateMatrixWorld(true);
  const [rk, rg] = irisRing(ts), sw = wpos(stand.sw), dT = nrm(sub3(irisLook(ts), sw)), dC = CAM ? nrm(sub3(CAM, sw)) : dT, d = nrm(lerp3(dT, dC, 0.6));
  const shud = bump(ts, SCR2, RET, 0.05) * 0.06 * Math.sin(ts * 47), nod = 0.12 * bump(ts, GUILTY, GUILTY + 0.4, 0.12);
  stand.aim(Math.atan2(d[0], d[2]) + shud, Math.atan2(-d[1], Math.hypot(d[0], d[2])) + nod); stand.g.rotation.set(shud, 0, 0.5 * shud); stand.at(rk, rg);
  LAMP.on(isNoir(ts) ? 1 : 0); CANDLE.g.visible = inFB(ts); CANDLE.f.scale.set(0.009, 0.022 * (1 + 0.12 * Math.sin(ts * 17)), 0.009);
  room.door.rotation.y = 0; room.rainT.offset.y = 24 * ts / DUR; room.daylight.visible = false;
  room.rain.parent.children[0].material.color.set(isNight(ts) ? '#1c2440' : isNoir(ts) ? '#4a5064' : '#9aa0a8');
  room.fire.forEach((f, i) => { f.visible = !isNight(ts); f.scale.set(0.08, 0.14 + 0.03 * LP(66 + 9 * i, i, ts), 0.06); });
}
const at_ = (t, fn) => { pose(t); return fn(); };
MOUTH_H = at_(6, () => toLocal(SEATH, SYAW, wpos(HO.parts.headJ, [0, -0.03, 0.1])));
const LENS_W = () => wpos(LENS), PHEAD = () => wpos(PAR.head);

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6, o = {}) => ({ eye, look: tgt, fov, ap, ...o });
const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const HH = at_(6, () => headOf(HO, 0)), LW0 = at_(6, LENS_W), PH0 = at_(6, PHEAD);
const fw = (y) => [Math.sin(y * D2R), 0, Math.cos(y * D2R)], sd = (y) => [Math.cos(y * D2R), 0, -Math.sin(y * D2R)];
const off3 = (p, y, f, s, u) => add3(add3(add3(p, fw(y), f), sd(y), s), [0, u, 0]);
// the cake, Iris in the hat, Holmes behind them: the opening and the end
const OPEN = look([TC[0] + 0.72, TH + 0.62, TC[2] + 0.92], [TC[0] - 0.21, TH + 0.27, TC[2] - 0.03], 67, 0.7);
const CAKEC = look([TC[0] + 0.0, TH + 0.78, TC[2] + 0.82], [TC[0] + 0.02, TH + 0.14, TC[2] + 0.02], 48, 0.7);
const ICU = look([LW0[0] - 0.16, LW0[1] + 0.07, LW0[2] + 0.62], [LW0[0], LW0[1] + 0.015, LW0[2]], 40, 1.0);
const HCH = look(off3(HH, SYAW, 1.4, -0.22, 0.0), off3(HH, SYAW, 0, 0, -0.1), 42, 0.9);
const HTELL = look(off3(HH, SYAW, 1.5, -0.2, 0.02), off3(HH, SYAW, 0, 0, -0.16), 50, 0.9);
const HCHAL = look(off3(HH, SYAW, 1.55, -0.2, 0.02), off3(HH, SYAW, 0, 0, -0.03), 52, 0.9);
const TWO = look([TC[0] + 0.02, 1.45, TC[2] + 3.6], [TC[0] + 0.02, 0.92, TC[2] - 0.1], 54, 0.5);
const PARC = look(add3(PH0, [-0.3, 0.02, 0.85]), add3(PH0, [0, -0.06, 0]), 40, 0.9);
const NCAKE = look([TC[0] + 0.62, TH + 0.6, TC[2] + 1.0], [TC[0] - 0.2, TH + 0.3, TC[2] - 0.02], 60, 0.7);
const FBC = look(off3(HH, SYAW, 1.55, 0.05, 0.08), off3(HH, SYAW, 0.1, 0, -0.16), 48, 0.8);
const SHOTS = [
  [0, OPEN, nudge(OPEN)],
  [EAT - 0.14, HCH, nudge(HCH)],
  [NAME - 0.14, CAKEC, nudge(CAKEC, 0.07)],
  [NARR - 0.14, TWO, nudge(TWO, 0.07)],
  [N_AND, HCH, nudge(HCH, 0.07)],
  [WHERE - 0.14, ICU, nudge(ICU)],
  [ASLEEP - 0.14, HTELL, nudge(HTELL, 0.1)],
  [THANK - 0.14, ICU, nudge(ICU)],
  [CH0, HCHAL, nudge(HCHAL, 0.07)],
  [CH1, ICU, nudge(ICU)],
  [DEEP - 0.14, HCH, nudge(HCH)],
  [THEN - 0.14, ICU, nudge(ICU)],
  [THEN_P, PARC, nudge(PARC)],
  [FB0, FBC, nudge(FBC, 0.05)],
  [SCR1, PARC, nudge(PARC, 0.03)],
  [SCR1 + 0.5, nudge(FBC, 0.1), nudge(FBC, 0.13)],
  [FB1, HCH, nudge(HCH)],
  [NOBODY - 0.2, PARC, nudge(PARC)],
  [TE('nobody') + 0.12, HCH, nudge(HCH, 0.04)],
  [GUILTY - 0.14, ICU, nudge(ICU)],
  [GOOD - 0.25, HCH, nudge(HCH)],
  [BAKED - 0.1, CAKEC, nudge(CAKEC, 0.07)],
  [NIGHT0, NCAKE, nudge(NCAKE, 0.07)],
  [WAKE - 0.1, PARC, nudge(PARC, 0.04)],
  [RET, nudge(OPEN, 0.04), OPEN],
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
const GN = { ...G, sat: 0.9, con: 1.12, vig: 0.7, expo: 1.05, gain: [1.0, 0.99, 1.0], lift: [0.01, 0.01, 0.022] };
const gradeFor = (t) => (isNight(t) ? { ...GN, vig: 0.6, gain: [0.94, 0.98, 1.1], fade: inFB(t) ? 0.5 * (1 - ez(t, FB0, FB0 + 0.14)) : 0, fadeCol: [1, 0.96, 0.88] } : isNoir(t) ? GN : t >= RET && t < RET + 0.2 ? { ...G, fade: 0.35 * (1 - ez(t, RET, RET + 0.18)), fadeCol: [1, 0.98, 0.92] } : G);

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  const cs = rig.at(t); CAM = cs.eye; pose(t);
  setCam(cs.eye, cs.look, cs.fov);
  const nt = isNight(t), no = isNoir(t), nm = nt ? 'dead' : no ? 'noir' : 'wetday', fl = 1 + 0.06 * Math.sin(t * 13) + 0.04 * Math.sin(t * 23);
  env.update(t, [[-1e6, nm], [1e6, nm]], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: [0.45, 1, 0.75] });
  prac.begin();
  if (no) {
    const b = LAMP.bulb(), h = headOf(HO, 0.1); prac.put(b, '#ffe2a0', 0.28, 1.0, 1.5);
    prac.put(lerp3(h, add3(b, [0, 0.25, 0.25]), 0.55), '#ffe6b0', 0.62, 1.7, 1.3);
    prac.put(add3(IRIS_AT, [-0.25, 0.45, 0.5]), '#8fb8e0', 0.35, 1.2, 1.5); prac.put(add3(PP, [-0.3, PERCH_H + 0.4, 0.6]), '#a8c0e8', 0.5, 1.3, 1.5);
  } else if (nt) {
    if (inFB(t)) { prac.put(add3(CANDLE.g.position.toArray(), [0.08, 0.25, 0.12]), '#ffb860', 0.6 * fl, 2.4, 1.2); prac.put(add3(PP, [-0.5, PERCH_H + 0.2, 0.5]), '#ffc070', 0.45 * fl, 1.5, 1.4); }
    else { prac.put([TC[0] + 0.1, 1.7, TC[2] + 0.6], '#9ab4f0', 0.7, 2.6, 1.4); prac.put(add3(PP, [-0.35, PERCH_H + 0.5, 0.6]), '#a8c4ff', 0.6, 1.5, 1.4); }
  } else {
    prac.put([FIRE_X, 0.4, BACK + 0.6], '#ff9a50', 0.7 + 0.05 * LP(90, 0, t), 3.4, 1.5);
    prac.put([DESK[0], 1.9, BACK + 0.7], '#c8d8f0', 0.45, 3.6, 1.3);
    for (const p of room.LAMPS) prac.put(p, '#ffd090', 0.5, 3.6, 1.5);
  }
  prac.end();
  setRim(camera, [-0.4, 0.5, -0.75], nt ? '#9ab4ff' : no ? '#a8bce8' : '#ffe8c8', no || nt ? 0.75 : 0.5);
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
const topHidden = (t) => t < TOPIN || inFB(t) || t >= NIGHT0;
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
  digit('10', Y, x, H * 0.04, Math.min(spring(t, TOPIN, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
const won2 = t >= SCORE2;
  digit(won2 ? '6' : '5', CY, x - GAP, H * 0.04, Math.min(spring(t, won2 ? SCORE2 : TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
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
const HOT = /^(cake|ate|eat|name|night|suspect|asleep|never|parrot|scream|screamed|thank|deeply|know|lucky|nobody|guilty|good|bake|new)$/;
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
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'], parrot_h: ['PARROT', PG, 'rgba(12,32,10,0.9)', '#0c2a0a'] };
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
  const tint = L.who === 'iris' ? '#d8fcff' : L.who === 'parrot_h' ? '#e6ffd8' : '#ffffff';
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
const HOOK = [[0.5, EAT - 0.16, ['One of them', 'ate the cake.'], BR, 'ate', 0.055], [NARR + 0.1, N_AND - 0.02, ['Can you catch', 'Sherlock Holmes?'], BR, 'catch', 0.128], [CH0 + 0.1, CH1 - 0.02, ['Holmes just gave', 'himself away. How?'], BR, 'How?', 0.128], [FB0 + 0.1, FB1 - 0.02, ['2:00 AM'], BR, '2:00', 0.1]];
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
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), LENS_W(), PHEAD(), wpos(PAR.wings[0].inner, [0, -0.1, 0]), wpos(PAR.wings[1].inner, [0, -0.1, 0])];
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
  drawHook(t); drawClue(t);
  drawTop(t); drawCaption(t);
}

// ---- his statement, typed out under the challenge
const STATE = ['"Asleep. All night.', 'I never even heard the', 'parrot scream at two."'];
const cardOn = (t) => t >= CH0 + 0.25 && t < CH1 - 0.02;
const CARD = [W * 0.09, H * 0.665, W * 0.91, H * 0.835];
function drawClue(t) {
  if (!cardOn(t)) return;
  const k = ease.cubicOut(ramp(t, CH0 + 0.25, CH0 + 0.55)), n = Math.floor((t - CH0 - 0.5) * 42);
  g.save(); g.globalAlpha = k; g.translate(0, (1 - k) * 60 * SCALE);
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 24 * SCALE; g.fillStyle = '#f6efdc'; g.beginPath(); g.roundRect(CARD[0], CARD[1], CARD[2] - CARD[0], CARD[3] - CARD[1], 18 * SCALE); g.fill(); g.shadowColor = 'transparent';
  g.fillStyle = '#b8282e'; g.font = font(800, 28); g.textAlign = 'left'; g.textBaseline = 'middle'; spaced('STATEMENT OF S. HOLMES', CARD[0] + 46 * SCALE, CARD[1] + 48 * SCALE, 3);
  g.fillStyle = '#1e1812'; g.font = font(600, 58); let left = n;
  STATE.forEach((l, i) => { if (left > 0) g.fillText(l.slice(0, left), CARD[0] + 46 * SCALE, CARD[1] + (118 + 76 * i) * SCALE); left -= l.length; });
  g.restore();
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
  for (const [n, c] of [['holmes', HO]]) { const hb = boxAt(headOf(c, 0.095), 0.12); if (hb) o.push([n, hb]); }
  const lb = boxAt(LENS_W(), 0.065, camera, [1.1, 1.1, 1.1]); if (lb) o.push(['iris', lb]);
  const pb = boxAt(PHEAD(), 0.075 * PS, camera, [1.15, 1.25, 1.25]); if (pb) o.push(['parrot', pb]);
  return o;
};
function textRects(t) {
  const R = [];
  seek(t);
  g.font = font(800, 34); const w = g.measureText(SERIES).width + 270 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.074 + 26 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  if (cardOn(t)) R.push(['card', CARD]);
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
const THUMB_T = +(q.get('thumbT') || 0.9);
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
  for (const [k, s_] of ['CATCH HOLMES', 'LYING.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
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
  cues: { FB0, FB1, SCR1, SCR2, TOPIN, N_AND, SUSP, DARK0, DARK1, THEN_P, CH0, CH1, SCORE2, NIGHT0, WAKE, RET, DUR, CUTS },
};
window.__dbg = { seek, pose, HO, PAR, wpos, headOf, T, TE, rig, camera, THREE, scene, faceCheck, faceBoxes, LENS_W };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
