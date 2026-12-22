// HOLMES vs. THE MACHINE, round 15: The Chair.
// Every frame is seek(t), a pure function of time. Iris can hear two heartbeats; Holmes only has one. The viewer is looking
// at the answer from frame one: they own two armchairs and there are three in the room, one too tall and wearing shoes. It
// creeps up while Holmes searches the curtain and the clock, and then he sits in it. "One. Two. Ah." The police carry it out.
// Then: shuffle, shuffle, shuffle, and it's back where it was in the first frame. Loop.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, hash, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, walkParts } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { addTailcoat } from '../s3e2/lib/sets_hall.js';
import { buildRoom, buildIrisStand, FIRE_X, BACK, DESK } from '../s3e4/lib/sets_221b.js';
import { addScarf } from '../s3e12/lib/props.js';
import { buildTeaTable } from '../s3e13/lib/props.js';
import { buildFakeChair, TOP_Y, EYE_Y } from './lib/props.js';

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
env.clouds.visible = false;
const room = buildRoom(scene);
const TC = [-0.3, 0, -0.15], TH = 0.64, TR = 0.43;
const SYAW = 62, SEATH = [TC[0] - 0.9, 0, TC[2] - 0.12], SEAT2 = [TC[0] + 1.03, 0, TC[2] - 0.12];
{ const a = room.R.children.find((o) => o.isGroup && Math.abs(o.position.x - 0.55) < 1e-6 && Math.abs(o.position.z + 1.85) < 1e-6); a.position.set(SEATH[0], 0, SEATH[2]); a.rotation.y = SYAW * Math.PI / 180;
  const b = room.R.children.find((o) => o.isGroup && Math.abs(o.position.x + 2.35) < 1e-6 && Math.abs(o.position.z + 1.55) < 1e-6); b.position.set(...SEAT2); b.rotation.y = -SYAW * Math.PI / 180; }
buildTeaTable(scene, TC, TH, TR);
const IRIS_AT = [TC[0] - 0.02, TH, TC[2] + 0.02];
const stand = buildIrisStand(scene); stand.g.position.set(...IRIS_AT); stand.g.scale.setScalar(1.75);
const LENS = stand.j;
const FAKE = buildFakeChair(scene), CA = [0.24, 0, -1.58], CB = [0.0, 0, -1.4], CC = [TC[0], 0, TC[2] - 0.98];
const MCLOCK = room.clock[0].parent, HCLOCK = MCLOCK.clone(true); scene.add(HCLOCK);

// ------------------------------------------------------------------ cast
const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  proud: { eye: [4.0, 2.2], brow: [[22, 0], [22, 0]], mouth: 'smirk' },
  sly: { eye: [4.0, 3.6], brow: [[17, 3], [22, -2]], mouth: 'smirk' },
  cosy: { eye: [4.0, 2.4], brow: [[17, 2], [17, 2]], mouth: 'smirk' },
  caught: { eye: [4.9, 6.0], brow: [[25, -3], [25, -3]], mouth: 'line' },
  shifty: { eye: [4.0, 4.0], brow: [[21, -3], [17, 2]], mouth: 'line' },
});
const MO = buildPerson({ name: 'moriarty', h: 1.02, belly: 0.9, skin: '#e6cdb4', hair: '#3a3436', hairStyle: 'short', style: 'suit', top: '#1c1c24', pants: '#17171d', tie: '#1c1c24', browColor: '#2a2426' }); scene.add(MO.root);
addTailcoat(MO); addScarf(MO);
Object.assign(MO.exprs, {
  oily: { eye: [4.0, 3.6], brow: [17, 5, 17, 5], mouth: 'smile' },
  smug: { eye: [4.0, 3.0], brow: [14, 8, 21, -2], mouth: 'smirk' },
  cross: { eye: [4.0, 4.6], brow: [13, 10, 13, 10], mouth: 'flat' },
  shock: { eye: [4.6, 5.8], brow: [23, -3, 23, -3], mouth: 'flat' },
  sulk: { eye: [4.0, 3.2], brow: [13, 9, 13, 9], mouth: 'frown' },
});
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
const AND = T('and'), ONE = T('one'), NARR = T('narr'), CURT = T('curt'), CLOCK = T('clock'), SIX = T('six'), CLEV = T('clever'), NOBODY = T('nobody'), MANY = T('many');
const DEUX = T('deux'), COUNT = T('count'), C1 = T('c1'), C2 = T('c2'), AH = T('ah'), HEAVY = T('heavy'), TEA = T('tea'), FOUR = T('four');
const TOPIN = NARR;
const CH0 = TE('narr') + 0.15, CH1 = CH0 + 5.05;                           // find him
const OPEN0 = CH1 + 0.3, SHUT0 = CURT - 0.55;                              // the chair looks round
const HOP1 = TE('curt') + 0.12, HOP1E = CLOCK - 0.16;                      // closer
const HOP2 = CLOCK + 0.35, HOP2E = SIX - 0.1, HOP3 = TE('clever') + 0.2, HOP3E = HOP3 + 1.05;   // closer
const MID2 = 0.5;
const SITT = NOBODY - 0.42, SQ = TE('nobody') + 0.12;                      // he sits; the eyes
const POP = AH + 0.62, SCORE2 = TE('heavy') + 0.3, SCORE_T = 1e6;
const GONE = FOUR - 0.14, IN0 = TE('four') + 0.55, IN1 = DUR - 0.75;       // carried out; back again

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
const talkH = talker(HO, 'holmes'), talkM = talker(MO, 'moriarty');

// ------------------------------------------------------------------ the armchair
const onC = (t) => t >= SITT && t < GONE;                                  // Holmes is in it
function chairAt(t) {
  if (t < HOP1) return { p: CA, w: 0, ry: -4 };
  if (t < IN0) {
    const hop = (a, b, t0, t1, n) => { const u = clamp((t - t0) / (t1 - t0), 0, 1), k = u * n, i = Math.floor(k), f = ease.sineInOut(k - i); return { p: lerp3(a, b, Math.min(1, (i + f) / n)), w: u > 0 && u < 1 ? (i % 2 ? -1 : 1) * Math.sin(Math.PI * (k - i)) : 0, ry: 0 }; };
    if (t < CLOCK - 0.14) return hop(CA, CB, HOP1, HOP1E, 3);
    if (t < HOP3) return hop(CB, lerp3(CB, CC, MID2), HOP2, HOP2E, 3);
    return hop(lerp3(CB, CC, MID2), CC, HOP3, HOP3E, 3);
  }
  const n = 7, u = clamp((t - IN0) / (IN1 - IN0), 0, 1), k = u * n, i = Math.floor(k), f = ease.sineInOut(k - i), v = Math.min(1, (i + f) / n);
  const a = [2.7, 0, -1.22], b = [0.75, 0, -1.2];
  return { p: lerp3(lerp3(a, b, v), lerp3(b, CA, v), v), w: u < 1 ? (i % 2 ? -1 : 1) * Math.sin(Math.PI * (k - i)) : 0, ry: -4 * v };
}
function chairPose(t) {
  const c = chairAt(t), bk = (a) => bump(t, a, a + 0.15, 0.06);
  let open = 0, lx = 0, ly = 0, wide = 0;
  if (t > CH1 && t < CURT) { open = ez(t, OPEN0, OPEN0 + 0.22) * (1 - ez(t, SHUT0, SHUT0 + 0.15)); lx = -ez(t, OPEN0 + 0.45, OPEN0 + 0.6) + 2 * ez(t, OPEN0 + 1.05, OPEN0 + 1.2) - ez(t, OPEN0 + 1.6, OPEN0 + 1.72); }
  if (t >= HOP1 && t < HOP3E + 0.5) { open = 0.75 * Math.max(bump(t, HOP1 - 0.05, HOP1E + 0.3, 0.1), bump(t, HOP2 - 0.1, HOP2E + 0.2, 0.1), bump(t, HOP3 - 0.1, HOP3E + 0.25, 0.12)); lx = t < CLOCK - 0.14 ? 0.9 : t < HOP3 ? -0.9 : 0; }
  if (t >= SQ && t < POP) { open = ez(t, SQ, SQ + 0.1); wide = 1; ly = -0.9; lx = 0.7 * Math.sin((t - SQ) * 1.7) * (t > C1 - 0.1 && t < C2 + 0.6 ? 0 : 1); if (t > C1 - 0.1) lx = lerp(-1, 1, ez(t, C2 - 0.12, C2 + 0.05)) * (1 - ez(t, C2 + 0.7, C2 + 0.9)); }
  if (t > IN0) { open = 0.8 * (1 - ez(t, IN1 + 0.12, IN1 + 0.26)); lx = -0.4 + 1.2 * bump(t, IN1 - 0.05, IN1 + 0.12, 0.05); }
  return { ...c, set: { open: clamp(open - 1.0 * (t > SQ ? bk(SQ + 1.9) + bk(SQ + 4.1) : 0), 0, 1), look: [lx, ly], step: c.w, lift: Math.abs(c.w) + (t >= SITT && t < SITT + 0.4 ? -0.8 * Math.sin(Math.PI * (t - SITT) / 0.4) : 0), wide, flat: t >= POP && t < GONE } };
}

// ------------------------------------------------------------------ Holmes: in his chair, at the curtain, at the clock, in the wrong chair
const sit = (pos, yaw) => ({ pos, yaw, seat: 0.43, hipL: [-84, 0, 8], hipR: [-84, 0, -8], kneeL: 80, kneeR: 84, ankleL: -4, ankleR: 0, chest: [4, 0, 0], head: [2, 0, 0] });
const SEATC = [CC[0], 0, CC[2] + 0.06], ATCURT = [0.92, 0, -1.9], ATCLOCK = [-1.26, 0, -1.72];
function poseH(t) {
  const restR = [-0.4, 0.83, 0.2], restL = [0.4, 0.83, 0.2]; let P, R = restR, L = restL, hd = [3, 10, 0], ex = 'flat';
  const pole = { armR: [-0.9, -0.6, -0.3], armL: [0.9, -0.6, -0.3] }; P = null;
  if (t < CURT - 0.14 || t >= GONE) {
    P = sit(SEATH, SYAW); P.chest = [4 + 0.7 * LP(12, 0, t), 0, 0];
    if (t > AND - 0.1 && t < ONE + 0.5) ex = 'proud';
    if (t > TE('one') - 0.15 && t < CH1) { ex = 'shifty'; const k = bump(t, TE('one') - 0.1, NARR + 0.4, 0.25); L = lerp3(L, [0.05, 0.98, 0.27], k); hd[0] += 8 * k; }   // a hand to his own heart
    if (t > NARR && t < CH1) { ex = 'shifty'; hd[1] = 10 + 26 * Math.sin((t - NARR) * 1.05) * bump(t, NARR, CH1, 0.4); }
    if (t >= GONE) ex = t < DUR - 0.35 ? 'cosy' : 'flat';
  } else if (t < CLOCK - 0.14) {
    P = { pos: ATCURT, yaw: -28, chest: [2, 0, 0] }; const k = ez(t, TE('curt') - 0.05, TE('curt') + 0.3);
    L = toLocal(ATCURT, -28, [1.12, 1.42, -2.36]); R = [-0.26, 0.86, 0.12]; hd = [4 + 4 * k, lerp(-6, 62, k), 0]; ex = k > 0.5 ? 'shifty' : 'flat';
  } else if (t < SITT) {
    P = { pos: ATCLOCK, yaw: 22, chest: [3, 0, 0] }; const k = bump(t, CLOCK - 0.3, TE('clock') + 0.1, 0.25), sh = bump(t, TE('clock') + 0.2, SIX + 0.8, 0.12) * Math.sin(t * 24) * 0.018;
    R = [-0.09, 1.2 + sh, 0.36]; L = [0.13, 1.2 + sh, 0.36]; hd = [16 - 8 * k, 4 - 10 * ez(t, CLEV - 0.2, CLEV + 0.1), 0]; ex = t > CLEV ? 'proud' : 'shifty'; P._clock = 1;
  } else {
    P = sit(SEATC, 0); const d = 1 - ez(t, SITT, SITT + 0.32); P.seat += 0.12 * d; P.chest = [4 + 16 * d, 0, 0]; hd = [2 + 6 * d, 0, 0]; ex = 'cosy';
    if (t > MANY + 0.2) ex = 'shifty'; if (t > DEUX - 0.1) ex = 'proud'; if (t > COUNT + 0.3) ex = 'flat';
    const a = bump(t, C1 - 0.25, C1 + 0.75, 0.2), b = bump(t, C2 - 0.2, C2 + 0.75, 0.2), dn = ez(t, C2 + 0.85, C2 + 1.15) * (1 - ez(t, POP - 0.05, POP + 0.12));
    R = lerp3(R, [-0.58, 1.1, 0.3], a); L = lerp3(L, [0.58, 1.1, 0.3], b); hd = [hd[0] + 24 * dn, -36 * a + 36 * b, 0];
    if (a > 0.2) P.aimR = { finger: nrm([-0.9, -0.25, 0.3]), palm: [0, -1, 0] }; if (b > 0.2) P.aimL = { finger: nrm([0.9, -0.25, 0.3]), palm: [0, -1, 0] };
    if (t > C2 + 0.95) ex = 'caught'; if (t > POP) hd = [-7 * bump(t, POP, HEAVY + 0.9, 0.2), 0, 0];
    if (t > TE('heavy') + 0.2) { ex = 'sly'; const k = ez(t, TEA - 0.3, TEA + 0.1); P.chest = [lerp(4, -4, k), 0, 0]; if (t > TEA + 0.8) ex = 'cosy'; }
  }
  P.armR = { ik: R, pole: pole.armR }; P.armL = { ik: L, pole: pole.armL };
  P.head = hd; P.expr = talkH(t, ex);
  return P;
}

// ------------------------------------------------------------------ Moriarty: out of the top of the chair
const mShown = (t) => t >= POP - 0.02 && t < GONE;
const MZ = CC[2] - 0.62;
let MO_UP = 0;
function poseM(t) {
  const u = spring(t, POP, { freq: 2.6, damp: 0.5 }), dn = 0.05 * bump(t, TEA + 0.2, TE('tea') + 0.4, 0.4);
  const P = { pos: [CC[0], MO_UP - 0.55 * (1 - u) - dn, MZ], yaw: 0, chest: [6, 0, 0], head: [10, 0, 0] };
  P.armR = { ik: [-0.3, TOP_Y + 0.02 - MO_UP, 0.36], pole: [-0.9, -0.3, -0.3] }; P.armL = { ik: [0.3, TOP_Y + 0.02 - MO_UP, 0.36], pole: [0.9, -0.3, -0.3] };
  P.head = [14, 0, 5 * bump(t, HEAVY - 0.1, TE('heavy') + 0.3, 0.2)]; P.expr = talkM(t, t < HEAVY - 0.1 ? 'shock' : t < TE('heavy') + 0.4 ? 'cross' : 'sulk');
  return P;
}

// ------------------------------------------------------------------ Iris: how wide, where she looks
function irisRing(t) {
  const lv = venv('iris', t); let k = 0.5 + 0.3 * lv, gl = 0.6 + 0.4 * lv;
  k += 0.35 * bump(t, HOP3, HOP3E + 0.4, 0.15) + 0.4 * bump(t, SITT, MANY, 0.12) + 0.45 * bump(t, POP, HEAVY + 1.0, 0.1) + 0.4 * bump(t, IN0 + 0.3, DUR - 0.2, 0.15);
  return [clamp(k, 0, 1), clamp(gl, 0, 1.2)];
}
function irisLook(t) {
  const h = headOf(HO, 0), c = add3(chairAt(t).p, [0, 1.3, 0.3]);
  return lerp3(h, c, Math.max(bump(t, HOP3 - 0.1, NOBODY, 0.2), bump(t, POP, HEAVY + 1.8, 0.15), bump(t, IN0 + 0.4, DUR - 0.05, 0.25)));
}

// ------------------------------------------------------------------ pose(ts): everything but the camera
let CAM = null, CUR_T = 0;
function pose(ts) {
  CUR_T = ts;
  const PH = poseH(ts); applyPose(HO, PH);
  MO.root.visible = mShown(ts); applyPose(MO, poseM(ts));
  const c = chairPose(ts); FAKE.g.position.set(...c.p); FAKE.g.rotation.y = c.ry * D2R; FAKE.set(c.set); FAKE.g.visible = !(ts >= GONE && ts < IN0);
  HCLOCK.visible = !!PH._clock; MCLOCK.visible = !PH._clock;
  if (PH._clock) { const a = wpos(HO.parts.armR.hand, [0, -0.04, 0]), b = wpos(HO.parts.armL.hand, [0, -0.04, 0]); const m = lerp3(a, b, 0.5); HCLOCK.position.set(m[0], m[1] - 0.12, m[2] + 0.02); HCLOCK.scale.setScalar(0.8); HCLOCK.rotation.y = 0.38; }
  const [rk, rg] = irisRing(ts), sw = wpos(stand.sw), dT = nrm(sub3(irisLook(ts), sw)), dC = CAM ? nrm(sub3(CAM, sw)) : dT, d = nrm(lerp3(dT, dC, 0.72));
  stand.aim(Math.atan2(d[0], d[2]), Math.atan2(-d[1], Math.hypot(d[0], d[2]))); stand.at(rk, rg);
  room.door.rotation.y = 0; room.rainT.offset.y = 24 * ts / DUR; room.daylight.visible = false;
  room.rain.parent.children[0].material.color.set('#9aa0a8');
  room.fire.forEach((f, i) => { f.scale.set(0.08, 0.14 + 0.03 * LP(66 + 9 * i, i, ts), 0.06); });
}
const at_ = (t, fn) => { pose(t); return fn(); };
{ const y = at_(HEAVY, () => headOf(MO, 0.08))[1]; MO_UP = TOP_Y + 0.21 - y; }
const LENS_W = () => wpos(LENS), EYES_W = (t) => add3(chairAt(t).p, [0, EYE_Y, -0.2]);

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6, o = {}) => ({ eye, look: tgt, fov, ap, ...o });
const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const HH = at_(6, () => headOf(HO, 0)), HC = at_(MANY, () => headOf(HO, 0)), HK = at_(CLEV, () => headOf(HO, 0)), LW0 = at_(6, LENS_W);
const fw = (y) => [Math.sin(y * D2R), 0, Math.cos(y * D2R)], sd = (y) => [Math.cos(y * D2R), 0, -Math.sin(y * D2R)];
const off3 = (p, y, f, s, u) => add3(add3(add3(p, fw(y), f), sd(y), s), [0, u, 0]);
// Holmes, Iris, and an armchair: the opening and the end
const OPEN = look([-0.28, 1.72, 3.0], [-0.4, 0.98, -0.7], 57, 0.5);
const WIDE = look([-0.2, 1.75, 4.1], [-0.2, 0.94, -0.8], 52, 0.4);
const HCH = look(off3(HH, SYAW, 1.4, -0.22, 0.0), off3(HH, SYAW, 0, 0, -0.1), 42, 0.9);
const ICU = look([LW0[0] + 0.1, LW0[1] + 0.06, LW0[2] + 0.74], [LW0[0], LW0[1] - 0.02, LW0[2]], 40, 1.0);
const ICU2 = look([LW0[0] + 0.56, LW0[1] + 0.05, LW0[2] + 0.5], [LW0[0], LW0[1] - 0.02, LW0[2]], 40, 1.0);
const CEYE = look([CA[0] - 0.12, 1.5, CA[2] + 1.75], [CA[0], 1.24, CA[2] - 0.2], 47, 0.8);
const CURTC = look([-0.95, 1.8, 0.95], [0.5, 1.02, -1.9], 50, 0.5);
const CLOCKC = look([0.25, 1.8, 1.25], [-0.62, 1.28, -1.6], 54, 0.5);
const HCLK = look(off3(HK, 22, 1.45, 0.1, 0.02), off3(HK, 22, 0, 0, -0.14), 44, 0.9);
const CREEP = look([-0.24, 1.55, 1.5], [CC[0] + 0.02, 0.98, CC[2]], 50, 0.6);
const FRONT = look([TC[0] + 0.04, 1.68, 2.6], [TC[0] + 0.04, 1.0, -0.8], 56, 0.5);
const HTOP = look([CC[0] + 0.03, 1.52, CC[2] + 2.05], [CC[0], 1.33, CC[2] - 0.1], 44, 0.9);
const POPC = look([CC[0] + 0.05, 1.62, CC[2] + 2.35], [CC[0], 1.5, CC[2] - 0.2], 51, 0.8);
const SHOTS = [
  [0, OPEN, nudge(OPEN)],
  [AND - 0.14, HCH, nudge(HCH)],
  [ONE - 0.14, ICU, nudge(ICU)],
  [NARR - 0.14, WIDE, nudge(WIDE, 0.12)],
  [CH1, CEYE, nudge(CEYE, 0.1)],
  [CURT - 0.14, CURTC, nudge(CURTC, 0.05)],
  [CLOCK - 0.14, CLOCKC, nudge(CLOCKC, 0.05)],
  [SIX - 0.12, ICU, nudge(ICU)],
  [CLEV - 0.14, HCLK, nudge(HCLK)],
  [HOP3 - 0.1, CREEP, nudge(CREEP, 0.06)],
  [SITT, FRONT, nudge(FRONT, 0.05)],
  [SQ - 0.06, HTOP, nudge(HTOP, 0.04)],
  [MANY - 0.12, ICU2, nudge(ICU2)],
  [DEUX - 0.14, nudge(HTOP, 0.03), nudge(HTOP, 0.05)],
  [COUNT - 0.12, nudge(ICU2, 0.06), nudge(ICU2, 0.09)],
  [C1 - 0.3, FRONT, nudge(FRONT, 0.06)],
  [C2 + 0.8, HTOP, nudge(HTOP, 0.04)],
  [POP - 0.1, POPC, nudge(POPC, 0.06)],
  [TEA - 0.14, FRONT, nudge(FRONT, 0.08)],
  [GONE, nudge(OPEN, 0.04), OPEN],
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
const gradeFor = (t) => (t >= GONE && t < GONE + 0.25 ? { ...G, fade: 0.3 * (1 - ez(t, GONE, GONE + 0.22)), fadeCol: [1, 0.98, 0.92] } : G);

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  const cs = rig.at(t); CAM = cs.eye; pose(t);
  setCam(cs.eye, cs.look, cs.fov);
  env.update(t, [[-1e6, 'wetday'], [1e6, 'wetday']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: [0.45, 1, 0.75] });
  prac.begin();
  prac.put([FIRE_X, 0.4, BACK + 0.6], '#ff9a50', 0.7 + 0.05 * LP(90, 0, t), 3.4, 1.5);
  prac.put([DESK[0], 1.9, BACK + 0.7], '#c8d8f0', 0.45, 3.6, 1.3);
  for (const p of room.LAMPS) prac.put(p, '#ffd090', 0.5, 3.6, 1.5);
  prac.end();
  setRim(camera, [-0.4, 0.5, -0.75], '#ffe8c8', 0.5);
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
const topHidden = (t) => t < TOPIN || t >= GONE;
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
  digit(won2 ? '7' : '6', CY, x - GAP, H * 0.04, Math.min(spring(t, won2 ? SCORE2 : TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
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
const HOT = /^(two|heartbeats|hiding|straight|him|curtain|clock|six|clever|nobody|chairs|count|one|ah|heavier|tea|police|policemen)$/;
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
const HOOK = [[0.4, AND - 0.16, ['Someone is hiding', 'in this room.'], BR, 'hiding', 0.055], [CH0, CH1 - 0.02, ['Find him.'], BR, 'Find', 0.125]];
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
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), LENS_W(), EYES_W(t)]; if (MO.root.visible) ps.push(headOf(MO, 0.05));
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

// ---- five seconds, counted down; and the two heartbeats, drawn as they're heard
const beatPh = (t) => ((t - 0.2) * 1.18) % 1;
const cntOn = (t) => t >= CH0 + 0.05 && t < CH1 - 0.02;
const ecgOn = (t) => t >= 0.55 && t < AND - 0.16;
const CNT = [W * 0.4, H * 0.168, W * 0.6, H * 0.238], ECG = [W * 0.1, H * 0.148, W * 0.9, H * 0.226];
function trace(y, col, label, ph, t, a) {
  const x0 = W * 0.34, x1 = W * 0.88; g.globalAlpha = a; g.fillStyle = col; g.font = font(800, 34); g.textAlign = 'left'; g.textBaseline = 'middle'; g.lineWidth = 8 * SCALE; g.strokeStyle = 'rgba(8,10,14,0.85)'; g.lineJoin = 'round'; g.strokeText(label, W * 0.12, y); g.fillText(label, W * 0.12, y);
  const pt = (x) => { const u = (((x - x0) / (x1 - x0) * 3.2 - t * 1.18 + ph) % 1 + 1) % 1, q = (c, w, h) => h * Math.exp(-(((u - c) / w) ** 2)); return y - SCALE * (q(0.3, 0.018, 44) - q(0.345, 0.018, 20) + q(0.52, 0.045, 10)); };
  for (const [w, c] of [[13, 'rgba(8,10,14,0.8)'], [6, col]]) { g.beginPath(); for (let x = x0; x <= x1; x += 4 * SCALE) x === x0 ? g.moveTo(x, pt(x)) : g.lineTo(x, pt(x)); g.lineWidth = w * SCALE; g.strokeStyle = c; g.stroke(); }
  g.globalAlpha = 1;
}
function drawClue(t) {
  if (ecgOn(t)) { const a = bump(t, 0.55, AND - 0.16, 0.18); trace(H * 0.168, '#ffd23e', 'HOLMES', 0, t, a); trace(H * 0.21, '#ff5a6a', 'WHO?', 0.47, t, a); }
  if (cntOn(t)) {
    const u = (t - CH0 - 0.05), n = Math.max(1, 5 - Math.floor(u)), f = u - Math.floor(u), k = 1 + 0.35 * (1 - ease.cubicOut(clamp(f / 0.25, 0, 1)));
    g.save(); g.translate(W / 2, H * 0.204); g.scale(k, k); g.font = font(800, 120); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 20 * SCALE; g.strokeStyle = 'rgba(8,10,14,0.92)'; g.strokeText(String(n), 0, 0); g.fillStyle = '#ff5a6a'; g.fillText(String(n), 0, 0); g.restore();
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
  for (const [n, c] of [['holmes', HO], ...(MO.root.visible ? [['moriarty', MO]] : [])]) { const hb = boxAt(headOf(c, 0.095), 0.12); if (hb) o.push([n, hb]); }
  const lb = boxAt(LENS_W(), 0.065, camera, [1.1, 1.1, 1.1]); if (lb) o.push(['iris', lb]);
  if (chairPose(CUR_T).set.open > 0.1) { const pb = boxAt(EYES_W(CUR_T), 0.17, camera, [1.0, 0.7, 0.9]); if (pb) o.push(['chair', pb]); }
  return o;
};
function textRects(t) {
  const R = [];
  seek(t);
  g.font = font(800, 34); const w = g.measureText(SERIES).width + 270 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.074 + 26 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  if (cntOn(t)) R.push(['count', CNT]);
  if (ecgOn(t)) R.push(['ecg', ECG]);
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
  for (const [k, s_] of ['HE IS IN', 'THIS ROOM.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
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
  cues: { AND, CH0, CH1, OPEN0, SHUT0, HOP1, HOP1E, HOP2, HOP2E, HOP3, HOP3E, SITT, SQ, POP, SCORE2, GONE, IN0, IN1, TOPIN, DUR, CUTS },
};
window.__dbg = { seek, pose, HO, MO, wpos, headOf, T, TE, rig, camera, THREE, scene, faceCheck, faceBoxes, LENS_W };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
