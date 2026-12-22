// HOLMES vs. THE MACHINE, round 8: The Body.
// Every frame is seek(t), a pure function of time. 221B on a grey afternoon. Moriarty has sent Iris a present: a crate,
// and in it a brass clockwork body with no head. "Holmes. Can I keep it?" "No." "It has hands." "It's from Moriarty."
// "Everything's from Moriarty." "...Five minutes." He clicks her lens into its empty socket; she steps out ("Oh! Knees!")
// and while she admires them his hand is on the key in her back, turning it three clicks the wrong way. Fingers. A boop
// on the nose. "Don't." Then the body turns on its own and walks her to the door, tick, tick, tick, while Holmes sits
// down with his tea. "Why isn't Holmes worried?" One brass finger an inch from the handle, it stops. "I took back three
// turns." (We see the key again.) HOLMES 5. "Can I at least keep the hands?" "...One hand." Loop: "Holmes. Can I keep it?"
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, applyPose, walkParts } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildRoom, buildIrisStand, FIRE_X, BACK, DOOR_Z0, DOOR_Z1, ROOM_X } from '../s3e4/lib/sets_221b.js';
import { buildSideTable } from '../s3e7/lib/night.js';
import { buildCrate, buildCard, buildCup, buildBody, CRATE } from './lib/props.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
const wordT = (key, re, dflt) => tl.chunks.find((c) => c.key === key)?.words.find((w) => re.test(w.w))?.t ?? dflt;

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.parlor = { ...PRESETS.overcast, top: C_('#3a3a40'), hor: C_('#5a5a60'), sun: C_('#dfe6f0'), sunI: 0.5, hemiS: C_('#ffe8cc'), hemiG: C_('#5a4030'), hemiI: 1.0, fog: C_('#2a2420'), fogN: 30, fogF: 120, night: 0, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false;
const room = buildRoom(scene);
room.rain.material.opacity = 0.4;

// the crate, open to the camera; the body stands in it, facing +z
const BP = [-0.3, 0, -1.5];
const crate = buildCrate(scene, BP);
const BOD = buildBody(0.85); scene.add(BOD.c.root);
const card = buildCard(BOD.c.parts.chest); card.g.position.set(0, 1.3 - 0.93, 0.125);
// Iris on her stand on a little table at Holmes's left
const TB = [0.55, 0, -0.95];
const side = buildSideTable(scene, TB);
const stand = buildIrisStand(scene);
stand.g.position.set(TB[0] + 0.03, side.top + 0.002, TB[2] + 0.02); stand.g.scale.setScalar(1.55);
const LENS = stand.j, LENS_S = 1.55 * 1.15;
stand.g.traverse((o) => { if (o.isMesh && o.material.type === 'MeshToonMaterial') { const c = '#' + o.material.color.getHexString(); if (c === '#8a6a2c' || c === '#6e5222') { o.material = o.material.clone(); o.material.color.set(c === '#8a6a2c' ? '#b8822e' : '#7a4c1c'); } } });
const holder = new THREE.Group(); scene.add(holder);
// Holmes's tea, in his hand once he sits down
const cup = buildCup(scene);

const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  sigh: { eye: [4.0, 3.2], brow: [[19, 5], [19, 5]], mouth: 'line' },
  sly: { eye: [4.0, 3.6], brow: [[17, 3], [22, -2]], mouth: 'smirk' },
});
patchRim(scene);
const prac = new Practicals(scene, 8);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _r = new THREE.Vector3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const D2R = Math.PI / 180;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) / D2R;
// a world point into a character's root space (pos + yaw), for IK targets
const toLocal = (pos, yaw, w) => { const dx = w[0] - pos[0], dz = w[2] - pos[2], y = yaw * D2R; return [dx * Math.cos(y) - dz * Math.sin(y), w[1] - pos[1], dx * Math.sin(y) + dz * Math.cos(y)]; };
const angLerp = (a, b, k) => a + (((b - a + 540) % 360) - 180) * k;

// ------------------------------------------------------------------ beat times
const KEEP = T('keep'), NARR = T('narr'), NO = T('no'), HANDS = T('hands'), FROM = T('from'), EVERY = T('every'), FIVE = T('five');
const KNEES = T('knees'), FINGERS = T('fingers'), DONT = T('dont'), NOTME = T('notme'), KNOW = T('know'), DOOR = T('door');
const STAIRS = T('stairs'), TEA = T('tea'), CANT = T('cant'), TURNS = T('turns'), WHEN = T('when'), KNEES2 = T('knees2');
const KEEPHAND = T('keephand'), ONE = T('one');
const TOPIN = TE('narr') + 0.3;
const CLOCKWORK_W = wordT('narr', /clockwork/i, NARR + 2.6), HEAD_W = wordT('narr', /head/i, TE('narr') - 0.4);
const TOOK = wordT('turns', /^I$/, TURNS + 2.9) - 0.1;
const LID0 = 0.35, LID1 = 0.75, LID2 = 1.15;                     // the lid slides aside, then falls flat
const REACH0 = TE('five') + 0.1, GRAB = REACH0 + 0.45, PUSH0 = GRAB + 0.7, CLICK = PUSH0 + 0.38;
const WAKE1 = CLICK + 0.6, OUT0 = WAKE1 + 0.05, OUT1 = OUT0 + 0.8;   // wakes; two steps out of the crate
const KEY0 = OUT1 + 0.15, CLICKS = [KEY0 + 0.3, KEY0 + 0.85, KEY0 + 1.4], KEY1 = KEY0 + 1.75;
const TURN0 = FINGERS - 0.35, TURN1 = FINGERS + 0.05;              // she turns to him
const BOOP_T = TE('fingers') + 0.45;
const SIT_T = TE('dont') + 0.12;                                   // the cut: he's in his chair from here
const WALK0 = SIT_T + 0.5, STOP_T = CANT - 1.1;
const FB0 = TOOK, FB1 = Math.min(TE('turns') + 0.3, WHEN - 0.12);                          // the flashback: the key, again
const SCORE_T = TE('knees2') + 0.15;
const SIPS = [KNOW - 0.9, TEA + 0.35, TE('knees2') + 0.3];

// ------------------------------------------------------------------ the walk: out of the crate, across the rug, to the door
const HANDLE = [-ROOM_X + 0.03 + 0.05, 1.0, DOOR_Z1 - 0.12 + 0.02];
const OUTP = [BP[0], -0.95];
const PATH = [OUTP, [-0.4, 0.35], [-2.5, 0.62], [-3.2, 1.17]];
const segL = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1]));
const PL = segL.reduce((a, b) => a + b, 0);
function onPath(d) {
  d = clamp(d, 0, PL);
  let acc = 0;
  for (let i = 0; i < segL.length; i++) {
    if (d <= acc + segL[i] || i === segL.length - 1) { const u = clamp((d - acc) / segL[i], 0, 1); return [lerp(PATH[i][0], PATH[i + 1][0], u), lerp(PATH[i][1], PATH[i + 1][1], u)]; }
    acc += segL[i];
  }
  return PATH[PATH.length - 1];
}
const pathYaw = (d) => { const a = onPath(d - 0.25), b = onPath(Math.min(d + 0.25, PL)); return Math.atan2(b[0] - a[0], b[1] - a[1]) / D2R; };
const walkD = (t) => { if (t < WALK0) return 0; const u = clamp((t - WALK0) / (STOP_T - WALK0), 0, 1); return PL * (1 - Math.pow(1 - u, 1.6)) * ez(t, WALK0, WALK0 + 0.5, (x) => x); };
const STEP = 0.24;
const STEPS = [];
{ let last = 0; for (let t = WALK0; t <= STOP_T; t += 1 / 240) { const k = Math.floor(walkD(t) / STEP); if (k > last) { STEPS.push(+t.toFixed(3)); last = k; } } }
const FINAL_YAW = pathYaw(PL);

// ------------------------------------------------------------------ the key: three clicks back, then it unwinds as she walks
function keyAng(t) {
  let a = 0;
  CLICKS.forEach((c) => { a -= (2 * Math.PI / 3) * ez(t, c - 0.08, c + 0.04, ease.cubicOut); });
  a += walkD(t) * Math.PI * 2 / 0.7;
  return a;
}

// ------------------------------------------------------------------ the body
function bodyState(t) {
  // position, yaw, and the pose; boopW is the hand target for the boop (filled in by seek)
  const P = { pos: [BP[0], CRATE.base, BP[2]], yaw: 0, hipL: [0, 0, 0], hipR: [0, 0, 0], kneeL: 4, kneeR: 4, ankleL: 0, ankleR: 0, chest: [8, 0, 0], head: [14, 0, 0] };
  const tick = Math.sin(t * 2 * Math.PI * 4) * 0.5;
  // asleep in the crate: slumped
  P.armL = { sh: [4, 0, 5], el: -8 }; P.armR = { sh: [4, 0, -5], el: -8 };
  let curls = [0.15, 0.2, 0.25, 0.3];
  if (t >= CLICK) {
    // waking: a shudder, the arms jerk, the head comes up
    const w = ez(t, CLICK + 0.05, WAKE1);
    const sh = Math.exp(-(t - CLICK) * 5) * Math.sin((t - CLICK) * 60);
    P.chest = [lerp(8, 0, w) + 3 * sh + tick, 2 * sh, 0]; P.head = [lerp(14, -4, w), 6 * sh, 0];
    P.armL = { sh: [-25 * bump(t, CLICK + 0.15, WAKE1, 0.12), 0, 5 + 20 * bump(t, CLICK + 0.2, WAKE1, 0.1)], el: -8 - 30 * bump(t, CLICK + 0.15, WAKE1, 0.12) };
    P.armR = { sh: [-25 * bump(t, CLICK + 0.25, WAKE1, 0.12), 0, -5 - 20 * bump(t, CLICK + 0.2, WAKE1, 0.1)], el: -8 - 30 * bump(t, CLICK + 0.2, WAKE1, 0.12) };
  }
  if (t >= OUT0) {
    // two stiff steps out of the crate
    const u = ez(t, OUT0, OUT1, (x) => x);
    const W_ = walkParts(u * 2 * Math.PI, 'walk', 0.9 * bump(t, OUT0, OUT1, 0.15));
    Object.assign(P, W_);
    P.pos = [BP[0], CRATE.base * (1 - ez(t, OUT0 + 0.25, OUT0 + 0.5)), lerp(BP[2], OUTP[1], ez(t, OUT0, OUT1, ease.sineInOut))];
    P.head = [lerp(-4, 30, ez(t, OUT1 - 0.3, OUT1 + 0.2)), 0, 0];
  }
  if (t >= OUT1) {
    // "Oh. Oh! Knees!": looking down, bouncing
    const k = ez(t, OUT1, OUT1 + 0.3) * (1 - ez(t, TURN0 - 0.2, TURN0 + 0.1));
    const b = k * (0.5 - 0.5 * Math.cos((t - OUT1) * 2 * Math.PI * 1.9));
    P.pos = [OUTP[0], 0, OUTP[1]];
    P.hipL = [-26 * b, 0, 2]; P.hipR = [-26 * b, 0, -2]; P.kneeL = 4 + 52 * b; P.kneeR = 4 + 52 * b; P.ankleL = -24 * b; P.ankleR = -24 * b;
    P.lift = -0.075 * b; P.chest = [10 * b + tick, 0, 0]; P.pelvis = [0, 0, 0];
    P.head = [lerp(30, -2, ez(t, TURN0 - 0.3, TURN0 + 0.1)) + 6 * b, 0, 8 * Math.sin((t - OUT1) * 3) * k];
    P.armL = { sh: [-20 * k, 0, 10 + 45 * k], el: -20 * k }; P.armR = { sh: [-20 * k, 0, -10 - 45 * k], el: -20 * k };
  }
  if (t >= TURN0) {
    // she turns to him; her hands up in front of her lens; wiggling
    P.yaw = HER_YAW * ez(t, TURN0, TURN1, ease.cubicInOut);
    const up = ez(t, TURN1 - 0.15, TURN1 + 0.25) * (1 - ez(t, DONT - 0.1, DONT + 0.3));
    P.armL = { ik: [lerp(0.25, 0.09, up), lerp(0.8, 1.27, up), lerp(0.02, 0.2, up)], pole: [0.7, -0.4, -0.5] };
    P.armR = { ik: [lerp(-0.25, -0.09, up), lerp(0.8, 1.27, up), lerp(0.02, 0.2, up)], pole: [-0.7, -0.4, -0.5] };
    P.head = [lerp(-2, -10, up), 25 * up * (1 - ez(t, FINGERS - 0.1, FINGERS + 0.2)) + 40 * bump(t, BOOP_T - 0.5, DONT + 0.4, 0.2), 10 * Math.sin((t - TURN1) * 2.2) * up];
    const wig = ez(t, FINGERS + 0.1, FINGERS + 0.3) * (1 - ez(t, BOOP_T - 0.4, BOOP_T - 0.2));
    curls = [0, 1, 2, 3].map((i) => 0.15 + wig * (0.55 + 0.55 * Math.sin(t * 22 + i * 1.3)));
    P._boop = bump(t, BOOP_T - 0.3, BOOP_T + 0.25, 0.22);
    P.chest = [-6 * up + tick, 0, 0];
  }
  if (t >= DONT) {
    P.head = [-6, 0, 14 * ez(t, DONT, DONT + 0.3) * (1 - ez(t, SIT_T, SIT_T + 0.2))];          // "Don't." a little tilt
  }
  if (t >= SIT_T) {
    // it turns on its own, and walks
    const d = walkD(t);
    const [x, z] = onPath(d);
    const yaw0 = pathYaw(0.01);
    P.pos = [x, 0, z];
    P.yaw = angLerp(HER_YAW, yaw0, ez(t, SIT_T + 0.05, WALK0 + 0.1, ease.cubicInOut));
    if (t >= WALK0) P.yaw = pathYaw(Math.max(d, 0.01));
    const spd = (walkD(t + 0.05) - walkD(t - 0.05)) / 0.1;
    const W_ = walkParts(d / STEP * Math.PI, 'walk', clamp(spd / 0.35, 0, 1) * 0.85);
    Object.assign(P, W_);
    P.armL = { sh: [W_.armL ? W_.armL.sh[0] * 1.3 : 0, 0, 10], el: -10 }; P.armR = { sh: [W_.armR ? W_.armR.sh[0] * 1.3 : 0, 0, -10], el: -10 };
    curls = [0.2, 0.25, 0.3, 0.35];
    // her head: struggling, looking back at him on the tea line; the last stretch: her hand out for the handle
    const back = ez(t, TEA - 0.4, TEA + 0.1, ease.cubicInOut);
    P.chest = [W_.chest[0] + tick, W_.chest[1] + 25 * back, 0];
    P.head = [-4 + 3 * Math.sin(t * 9) * (1 - back), 85 * back + 25 * bump(t, NOTME, NOTME + 1.3, 0.25), 0];
    const rch = ez(t, STOP_T - 1.7, STOP_T - 0.1, ease.sineInOut);
    if (rch > 0) {
      const hl = toLocal(P.pos, P.yaw, HANDLE);
      const fwd = Math.hypot(hl[0], hl[2]);
      const tgt = [hl[0] * (fwd - 0.12) / fwd, hl[1] + 0.03, hl[2] * (fwd - 0.12) / fwd];
      const sw = P.armR.sh[0];
      P.armR = { ik: lerp3([-0.2, 0.68 + 0.05 * Math.sin(sw * D2R), 0.03 * sw / 20], tgt, rch), pole: [-0.6, -0.5, -0.3] };
      curls = [0.2 - 0.2 * rch, 0.25 + 1.2 * rch, 0.3 + 1.3 * rch, 0.35 + 1.3 * rch];
    }
    if (t >= STOP_T) { P.chest[0] = W_.chest[0]; }
  }
  return { P, curls };
}

// ------------------------------------------------------------------ Iris: where her lens looks, how bright
function irisRing(t) {
  const lv = venv('iris', t);
  let k = 0.5 + 0.3 * lv, glow = 0.55 + 0.4 * lv;
  if (t < CLICK) k += 0.3 * bump(t, HANDS - 0.05, TE('hands') + 0.2, 0.15);                // pleading: wide
  k += 0.35 * bump(t, KNEES - 0.05, TE('knees') + 0.4, 0.1) + 0.3 * bump(t, FINGERS - 0.05, TE('fingers') + 0.3, 0.1);
  if (t >= CLICK - 0.02 && t < CLICK + 0.5) { const w = ez(t, CLICK + 0.05, CLICK + 0.45); k = lerp(0.1, k, w); glow = lerp(0.05, glow, w) + 0.6 * bump(t, CLICK + 0.1, CLICK + 0.5, 0.08); }
  k += 0.3 * bump(t, DOOR - 0.05, TE('tea') + 0.4, 0.2);
  if (t >= STOP_T) k -= 0.25 * bump(t, CANT - 0.1, TE('cant') + 0.2, 0.15);
  k += 0.35 * bump(t, KEEPHAND - 0.05, DUR + 1, 0.15);
  return [clamp(k, 0, 1), clamp(glow, 0, 1.2)];
}

// ------------------------------------------------------------------ Holmes
const HP0 = [0.35, 0, -1.3], HP1 = [0.2, 0, -1.4], HP2 = [0.02, 0, -1.22], HP3 = [0.2, 0, -1.0];
const HER_YAW = 30, HP3_YAW = -90;
const CH = [0.55, 0, -1.85], CRY = -0.55;
const cl = (x, z) => [CH[0] + x * Math.cos(CRY) + z * Math.sin(CRY), 0, CH[2] - x * Math.sin(CRY) + z * Math.cos(CRY)];
const SEAT = cl(0, -0.02), SEATYAW = CRY / D2R;
const restL = [0.36, 0.73, 0.2], poleL = [0.9, -0.4, -0.3];
function makeTalker(c, whos) {
  const CHK = tl.chunks.filter((x) => whos.includes(x.who));
  const voice = (t) => CHK.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05);
  const env_ = (t) => Math.max(...whos.map((w) => venv(w, t)));
  function talkExpr(base, open) {
    const lv = Math.round(clamp(open, 0, 1) * 6), name = `${base}~${lv}`;
    if (!c.exprs[name]) c.exprs[name] = { ...c.exprs[base], mouth: 'talk', open: lv / 6 };
    return name;
  }
  return { env: env_, face(t, quiet) { if (!voice(t)) return quiet; return talkExpr(quiet, Math.max(env_(t + 0.03), 0.85 * env_(t - 0.02)) * 0.8); } };
}
const talkH = makeTalker(HO, ['holmes']);
const LENS_STAND = [TB[0] + 0.03, side.top + 0.002 + 0.155 * 1.55, TB[2] + 0.02];
let SOCKET_W = null, SOCKET_Q = null;                       // where the socket is while the body is asleep (filled in below)
function lensPath(t) {
  // the lens from her stand, in his hand, to the socket
  const a = LENS_STAND, b = add3(SOCKET_W, [0.06, 0.02, 0.16]);
  if (t < PUSH0) { const u = ez(t, GRAB, PUSH0, ease.sineInOut); const p = lerp3(a, b, u); p[1] += 0.25 * Math.sin(Math.PI * u); return p; }
  return lerp3(b, SOCKET_W, ez(t, PUSH0, CLICK, ease.cubicIn));
}
function poseH(t, keyW, noseTgt) {
  const talk = talkH.env(t);
  if (t >= SIT_T) {
    // in his chair with his tea; head toward the door, or toward her
    const P_ = { pos: SEAT, yaw: SEATYAW, seat: 0.43, hipL: [-84, 0, 9], hipR: [-84, 0, -9], kneeL: 78, kneeR: 84, ankleL: -6, ankleR: -2 };
    P_.chest = [-6, 0, 2];
    P_.armL = { ik: restL, pole: poleL };
    const sip = Math.max(...SIPS.map((s) => bump(t, s, s + 1.0, 0.3)));
    P_.armR = { ik: lerp3([-0.14, 0.86, 0.3], SIP_L, sip), pole: [-0.9, -0.5, -0.4] };
    P_.head = [4 - 3 * talk + 6 * sip * 0, -22 + 6 * talk, 0];
    let ex = 'flat';
    if (t >= KNOW - 0.1) ex = 'bored';
    if (t >= STAIRS - 0.1) ex = 'deducing';
    if (t >= STOP_T) ex = 'flat';
    if (t >= TURNS - 0.1) ex = 'sly';
    if (t >= KNEES2 - 0.1) ex = 'smug';
    if (t >= ONE - 0.3) ex = 'sigh';
    if (t >= TE('one')) ex = 'happy';
    P_.expr = talkH.face(t, ex);
    P_._sip = sip;
    return P_;
  }
  const P_ = { pos: HP0, yaw: -75, hipL: [0, 0, 0], hipR: [0, 0, 0], kneeL: 2, kneeR: 2, ankleL: 0, ankleR: 0, chest: [2, 0, 0], head: [0, 0, 0] };
  P_.armL = { sh: [6, 0, 6], el: -14 }; P_.armR = { sh: [6, 0, -6], el: -14 };
  // facing the crate; turning to Iris when she pleads; looking down at her (she's on the low table)
  const toIris = ez(t, NO - 0.6, NO - 0.1, ease.cubicInOut);
  P_.yaw = lerp(-75, 22, toIris);
  P_.head = [lerp(4, 24, toIris) - 3 * talk, lerp(-10, 0, toIris), 0];
  let ex = 'flat';
  if (t >= NO - 0.1) ex = 'bored';
  if (t >= FIVE - 0.4) ex = 'sigh';
  if (t >= REACH0) {
    // the lens: reach, grab, carry, click
    const lean = bump(t, REACH0, GRAB + 0.25, 0.3);
    P_.chest = [2 + 28 * lean, 0, 0]; P_.head = [24 + 10 * lean, 0, 0];
    const turn = ez(t, GRAB + 0.05, PUSH0 - 0.05, ease.cubicInOut);
    P_.pos = lerp3(HP0, HP1, ez(t, GRAB, PUSH0));
    P_.yaw = lerp(22, -90, turn);
    const hw = t < GRAB ? lerp3(add3(P_.pos, [0.1, 0.95, 0.15]), add3(LENS_STAND, [0, -0.05, 0]), ez(t, REACH0, GRAB, ease.sineInOut)) : add3(lensPath(t), [0, -0.05, 0]);
    const wR = toLocal(P_.pos, P_.yaw, hw);
    const away = ez(t, CLICK + 0.05, CLICK + 0.45);
    P_.armR = { ik: lerp3(wR, [-0.2, 0.9, 0.12], away), pole: [-0.8, -0.3, -0.4] };
    if (t >= GRAB) P_.head = [lerp(30, 12, turn), 0, 0];
    ex = t < CLICK ? 'deducing' : 'flat';
  }
  if (t >= OUT0 - 0.1) {
    // a step to her side as she comes out; his hand on the key in her back; three twists back
    const s = ez(t, OUT0 - 0.1, OUT1, ease.sineInOut);
    P_.pos = lerp3(HP1, HP2, s);
    P_.yaw = lerp(-90, -45, s);
    P_.chest = [6, 0, 0];
    const on = ez(t, KEY0 - 0.25, KEY0, ease.sineInOut) * (1 - ez(t, KEY1, KEY1 + 0.3));
    if (keyW) {
      const sh_ = add3(P_.pos, [0, 1.4, 0]), dv = sub3(sh_, keyW), dl = Math.hypot(...dv);
      const kl = toLocal(P_.pos, P_.yaw, add3(keyW, dv, 0.1 / dl));
      P_.armR = { ik: lerp3([-0.2, 0.88, 0.1], kl, on), pole: [-0.8, -0.4, -0.5] };
      let tw = 0; CLICKS.forEach((c) => { tw += ez(t, c - 0.12, c + 0.02) * (1 - ez(t, c + 0.05, c + 0.3)); });
      P_.wristR = [0, -70 * tw * on, 0];
    }
    P_.head = [16, 6, 0];                                           // watching her knees, like she is
    ex = 'flat';
  }
  if (t >= TURN0) {
    // round to her front as she turns; leaning in to look at her fingers; the boop; "Don't."
    const mv = ez(t, KEY1 - 0.05, TURN1 + 0.25, ease.sineInOut);
    P_.pos = lerp3(HP2, HP3, mv); P_.yaw = lerp(-45, HP3_YAW, mv);
    if (mv > 0 && mv < 1) Object.assign(P_, { hipL: [-18 * Math.sin(mv * Math.PI * 2), 0, 0], hipR: [18 * Math.sin(mv * Math.PI * 2), 0, 0], kneeL: 4 + 20 * Math.max(0, Math.sin(mv * Math.PI * 2)), kneeR: 4 + 20 * Math.max(0, -Math.sin(mv * Math.PI * 2)) });
    const lean = ez(t, TURN1, FINGERS + 0.4) * (1 - ez(t, BOOP_T, BOOP_T + 0.25));
    const flinch = bump(t, BOOP_T - 0.02, DONT + 0.5, 0.08);
    P_.chest = [6 + 12 * lean - 6 * flinch, 0, 0];
    P_.head = [14 + 8 * lean - 10 * flinch, 0, 0];
    if (t >= BOOP_T - 0.02) ex = 'surprised';
    if (t >= BOOP_T + 0.35) ex = 'bored';
  }
  P_.expr = talkH.face(t, ex);
  return P_;
}
// the cup sits on the side table until he sits down with it
let SIP_L = [-0.04, 1.3, 0.22];
const CUP_TABLE = [TB[0] - 0.12, side.top + 0.004, TB[2] - 0.12];

// ------------------------------------------------------------------ pose(ts): everything but the camera
function pose(ts) {
  // the body first (the key and the socket ride on it)
  const bs = bodyState(ts);
  applyPose(BOD.c, bs.P);
  BOD.setFingers('R', bs.curls); BOD.setFingers('L', bs.curls.map((c, i) => (bs.P._boop && i > 0 ? c + 1.3 * bs.P._boop : c)));
  BOD.keyJ.rotation.z = keyAng(ts);
  BOD.c.root.updateMatrixWorld(true);
  const keyW = wpos(BOD.keyJ, [0, 0, -0.075]);
  // Holmes
  const PH = poseH(ts, keyW);
  applyPose(HO, PH);
  HO.root.updateMatrixWorld(true);
  // the boop: her right hand to his nose
  if (bs.P._boop > 0.001) {
    const nose = wpos(HO.parts.headJ, [0, 0.075, 0.13]);
    const nl = toLocal(bs.P.pos, bs.P.yaw, nose);
    const nt = add3(nl, [0, 0, -0.1]);
    bs.P.armL = { ik: lerp3(bs.P.armL.ik, nt, bs.P._boop), pole: [0.7, -0.4, -0.5] };
    bs.P.chest = [bs.P.chest[0], 20 * bs.P._boop, 0];
    applyPose(BOD.c, bs.P);
    BOD.setFingers('L', [0.05, 1.4 * bs.P._boop + 0.2, 1.5 * bs.P._boop + 0.2, 1.5 * bs.P._boop + 0.2]);
  }
  // the card: on her chest until she wakes, then it falls
  const fall = ez(ts, CLICK + 0.25, CLICK + 0.75, ease.quadIn);
  if (ts < CLICK + 0.25) { if (card.g.parent !== BOD.c.parts.chest) { BOD.c.parts.chest.add(card.g); } card.g.position.set(0, 1.3 - 0.93, 0.125); card.g.rotation.set(-0.1, 0, 0); }
  else {
    if (card.g.parent !== scene) scene.add(card.g);
    const top = [BP[0] + 0.02, 1.25 + CRATE.base, BP[2] + 0.14], bot = [BP[0] + 0.12, CRATE.base + 0.005, BP[2] + 0.2];
    card.g.position.set(...lerp3(top, bot, fall)); card.g.position.y += 0.07 * fall; card.g.rotation.set(lerp(-0.1, -Math.PI / 2, fall), 0.4 * fall, 0); card.g.scale.setScalar(1);
  }
  // the lens: on her stand; in his hand; in the socket
  const [rk, rg] = irisRing(ts);
  if (ts < GRAB) {
    if (LENS.parent !== stand.tilt) { stand.tilt.add(LENS); LENS.position.set(0, 0, 0); LENS.quaternion.identity(); LENS.scale.setScalar(1.15); }
    // she looks at him (or at the crate when it opens)
    const hh = headOf(HO, 0.02), cr = [BP[0], 1.3, BP[2]];
    const tg = ts < NO - 0.4 ? lerp3(cr, hh, ez(ts, KEEP - 0.3, KEEP) * (1 - ez(ts, TE('keep') + 0.2, TE('keep') + 0.6))) : hh;
    stand.g.updateMatrixWorld(true);
    const sw = stand.sw.getWorldPosition(_v).toArray();
    stand.aim(Math.atan2(tg[0] - sw[0], tg[2] - sw[2]), Math.atan2(-(tg[1] - sw[1]), Math.hypot(tg[0] - sw[0], tg[2] - sw[2])));
  } else if (ts < CLICK) {
    if (LENS.parent !== holder) { holder.add(LENS); LENS.position.set(0, 0, 0); LENS.quaternion.identity(); LENS.scale.setScalar(1); }
    holder.position.set(...lensPath(ts)); holder.scale.setScalar(LENS_S);
    const u = ez(ts, GRAB, PUSH0, ease.sineInOut);
    _q.setFromEuler(new THREE.Euler(-0.5, Math.PI * 0.15, 0, 'YXZ'));
    holder.quaternion.copy(_q).slerp(SOCKET_Q, u);
  } else {
    if (LENS.parent !== BOD.socket) { BOD.socket.add(LENS); LENS.position.set(0, 0, 0.012); LENS.quaternion.identity(); LENS.scale.setScalar(LENS_S / 0.85); }
  }
  stand.at(rk, rg);
  // the crate lid
  crate.setLid(ez(ts, LID0, LID1, ease.cubicInOut), ez(ts, LID1, LID2, ease.quadIn) - 0.04 * bump(ts, LID2, LID2 + 0.25, 0.1));
  // the cup: on the table, then in his right hand
  if (ts < SIT_T) { cup.position.set(...CUP_TABLE); cup.rotation.set(0, 0, 0); }
  else { const hw = wpos(HO.parts.armR.hand, [0, -0.06, 0.04]); cup.position.set(hw[0], hw[1] - 0.04, hw[2]); cup.rotation.set(0, 0, 0.35 * (PH._sip || 0)); }
  // the room
  room.fire.forEach((f, i) => { const k = 0.9 + 0.15 * Math.sin(ts * 5 + i * 1.7) + 0.08 * Math.sin(ts * 13 + i); f.scale.set(0.08, 0.14 * k, 0.06); });
  room.clock[0].rotation.z = -ts * 0.05; room.clock[1].rotation.z = -ts * 0.6;
  room.rainT.offset.y = ts * 0.32;
  return { rg, keyW };
}
// the socket, before she wakes; the head position for each set-up
applyPose(BOD.c, bodyState(0).P); BOD.c.root.updateMatrixWorld(true);
SOCKET_W = wpos(BOD.socket, [0, 0, 0.012]);
SOCKET_Q = BOD.socket.getWorldQuaternion(new THREE.Quaternion());
{ applyPose(HO, poseH(SIT_T + 1)); HO.root.updateMatrixWorld(true); const m = wpos(HO.parts.headJ, [0.0, 0.0, 0.17]); SIP_L = toLocal(SEAT, SEATYAW, m); SIP_L[1] -= 0.0; }
const at_ = (t, fn) => { pose(t); return fn(); };
const LENS_W = () => LENS.getWorldPosition(new THREE.Vector3()).toArray();
const LENS_N = () => { const q_ = LENS.getWorldQuaternion(new THREE.Quaternion()); return new THREE.Vector3(0, 0, 1).applyQuaternion(q_).toArray(); };

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6) => ({ eye, look: tgt, fov, ap });
const nudge = (s, k = 0.06) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
// the opening: the crate, Holmes beside it, Iris on her table
const OPEN = look([0.55, 1.4, 1.95], [0.0, 1.1, -1.35], 44, 0.4);
// Holmes, standing, from Iris's eye line (low, looking up)
const HST = at_(12.0, () => headOf(HO, 0.05));
const HCU = look(add3(HST, [0.3, -0.38, 1.05]), add3(HST, [0, -0.04, 0]), 34, 0.9);
// Iris on her table, seen from his eye line, looking up at him
const IRT = at_(12.0, () => LENS_W());
const ICU = look(add3(IRT, [-0.5, 0.73, 0.02]), add3(IRT, [0, -0.02, 0.0]), 30, 1.0);
// the body in the crate, close: chest, card, empty socket
const BCU = look([BP[0] + 0.06, 1.22, BP[2] + 1.15], [BP[0], 1.17, BP[2]], 40, 0.9);
const BCU2 = look([BP[0] + 0.04, 1.52, BP[2] + 0.8], [BP[0], 1.5, BP[2]], 36, 0.9);
// the insert: Holmes, the lens, the socket
const INS = look([-0.5, 1.5, 1.05], [0.1, 1.22, -1.25], 46, 0.6);
// out of the crate, the knees, his hand on the key (profile, from her right)
const KNE = look([-2.3, 1.42, -0.7], [-0.2, 1.3, -1.08], 46, 0.6);
// over his shoulder at her fingers
const HB = at_(FINGERS + 0.3, () => headOf(HO, 0.0));
const FIN = look([-0.5, 1.55, 0.72], [-0.12, 1.45, -0.98], 42, 0.7); void HB;
// "Don't.": over her shoulder at him
const HD = at_(DONT + 0.2, () => headOf(HO, 0.05));
const DNT = look(add3(HD, [-1.2, -0.08, -0.72]), add3(HD, [0, -0.02, 0]), 36, 0.9);
// the walk toward us; the walk to the door; over his shoulder (tea) at her
const WLK = look([-0.5, 1.2, 2.05], [-0.33, 1.02, -0.5], 42, 0.4);
const WLK2 = look([-0.49, 1.19, 1.9], [-0.33, 1.02, -0.5], 41, 0.4);
const DOR = look([-0.9, 1.45, 3.5], [-1.95, 0.95, 0.65], 46, 0.35);
const HS = at_(STAIRS + 0.5, () => headOf(HO, 0.0));
const TEAS = look([0.3, 1.5, -0.35], [-2.8, 0.95, 1.0], 44, 0.4); void HS;
const TEAS2 = look([0.22, 1.49, -0.28], [-2.8, 0.95, 1.0], 43, 0.4);
// Holmes in his chair, close
const HSE = at_(TURNS + 1, () => headOf(HO, 0.05));
const fwdS = [Math.sin(CRY - 0.38), 0, Math.cos(CRY - 0.38)];
const HSC = look(add3(HSE, [fwdS[0] * 1.15 - 0.1, -0.16, fwdS[2] * 1.15]), add3(HSE, [0, -0.05, 0]), 34, 0.9);
// the finger and the handle
const FNG = look([-2.88, 1.16, 1.98], [-3.42, 1.0, 1.36], 34, 1.0);
// her lens, frozen at the door, looking back
const LD = at_(CANT + 0.2, () => [LENS_W(), LENS_N()]);
const LCU = look(add3(LD[0], [LD[1][0] * 0.62, 0.06, LD[1][2] * 0.62]), add3(LD[0], [0, -0.05, 0]), 40, 1.0);
// the flashback: the key, his fingers on it
const KW = at_(CLICKS[1], () => wpos(BOD.keyJ, [0, 0, -0.075]));
const FLB = look(add3(KW, [-0.82, 0.16, 0.12]), add3(KW, [0.12, 0.0, -0.02]), 32, 1.0);
pose(0);
const SHOTS = [
  [0, OPEN, nudge(OPEN, 0.12)],
  [CLOCKWORK_W - 0.15, BCU, BCU2],
  [NO - 0.12, HCU, nudge(HCU)],
  [HANDS - 0.12, ICU, nudge(ICU)],
  [FROM - 0.12, HCU, nudge(HCU)],
  [EVERY - 0.12, ICU, nudge(ICU)],
  [FIVE - 0.12, HCU, nudge(HCU)],
  [REACH0 - 0.05, INS, nudge(INS, 0.08)],
  [OUT0 - 0.1, KNE, nudge(KNE, 0.06)],
  [TURN1 - 0.1, FIN, nudge(FIN)],
  [DONT - 0.12, DNT, nudge(DNT)],
  [SIT_T, WLK, WLK2],
  [KNOW - 0.12, HSC, nudge(HSC)],
  [DOOR - 0.12, DOR, nudge(DOR, 0.05)],
  [STAIRS - 0.12, TEAS, TEAS2],
  [TEA - 0.12, HSC, nudge(HSC)],
  [STOP_T - 0.45, FNG, nudge(FNG, 0.08)],
  [CANT - 0.12, LCU, nudge(LCU)],
  [TURNS - 0.12, HSC, nudge(HSC)],
  [FB0, FLB, nudge(FLB, 0.1)],
  [FB1, LCU, nudge(LCU)],
  [KNEES2 - 0.12, HSC, nudge(HSC)],
  [KEEPHAND - 0.12, LCU, nudge(LCU)],
  [ONE - 0.15, HSC, nudge(HSC)],
  [TE('one') + 0.05, LCU, nudge(LCU)],
];
// FB1 is "When?": keep the order strict
if (SHOTS[19][0] > WHEN - 0.12) SHOTS[19][0] = WHEN - 0.12;
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A_, B_], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A_, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B_, ease: S_ });
});
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 700);

// ------------------------------------------------------------------ light & grade
const G = { bloom: 0.45, thr: 0.82, expo: 1.08, sat: 1.0, con: 1.06, vig: 0.38, lift: [0.01, 0.01, 0.02], gain: [1.0, 0.99, 1.02], fade: 0, fadeCol: [0, 0, 0] };
const GF = { ...G, sat: 0.25, con: 1.12, vig: 0.75, gain: [1.08, 0.98, 0.84], lift: [0.03, 0.02, 0.0], fadeCol: [1, 0.96, 0.88] };
const inFB = (t) => t >= FB0 && t < FB1;
const gradeFor = (t) => {
  if (inFB(t)) return { ...GF, fade: 0.55 * (1 - ez(t, FB0, FB0 + 0.15)) };
  return { ...G, fade: 0.45 * (1 - ez(t, FB1, FB1 + 0.12)) * (t >= FB1 ? 1 : 0), fadeCol: [1, 0.96, 0.88] };
};

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  const ts = inFB(t) ? KEY0 + 0.15 + (t - FB0) : t;          // the flashback replays his three clicks
  const st = pose(ts);
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  env.update(t, [[-1e6, 'parlor'], [1e6, 'parlor']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: [0.35, 0.75, 0.55] });
  prac.begin();
  prac.put([FIRE_X, 0.35, BACK + 0.9], '#ff8a40', 0.5 + 0.08 * Math.sin(ts * 5) + 0.05 * Math.sin(ts * 13), 4.5, 1.6);
  prac.put([1.8, 1.7, BACK + 0.6], '#c8d4ea', 0.5, 5.5, 1.3);
  prac.end();
  setRim(camera, [-0.4, 0.5, -0.75], '#ffe2c0', 0.5);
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
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', NAVY = '#0e1424', BR = '#f0c450';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const SERIES = 'HOLMES vs. THE MACHINE';
const topHidden = (t) => t < TOPIN || inFB(t);
function drawTop(t) {
  if (topHidden(t)) return;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.14);
  gr.addColorStop(0, 'rgba(6,8,14,0.8)'); gr.addColorStop(0.6, 'rgba(6,8,14,0.38)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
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
  const won = t >= SCORE_T;
  digit(won ? '5' : '4', Y, x, H * 0.04, Math.min(spring(t, won ? SCORE_T : TOPIN, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
  digit('4', CY, x - GAP, H * 0.04, Math.min(spring(t, TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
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
const HOT = /^(keep|no|hands|moriarty|minutes|knees|fingers|don't|door|cab|tea|move|turns|when|hand)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', "holmes's": "Holmes's", iris: 'Iris', i: 'I', "i'm": "I'm", "i've": "I've", "i'm": "I'm", moriarty: 'Moriarty', "moriarty's": "Moriarty's", ai: 'AI', "it's": "it's", "everything's": "everything's", "you're": "you're", "can't": "can't", "don't": "don't" };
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
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'] };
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
  const tint = L.who === 'iris' ? '#d8fcff' : '#ffffff';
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
const HOOK = [[0.5, TE('narr') - 0.1, ['Spot how Holmes wins', 'before he tells you.'], BR, 'wins'], [DOOR + 0.3, TEA - 0.14, ['Why isn\'t Holmes', 'worried?'], BR, 'worried?']];
function drawHook(t, measure = false) {
  const R_ = [];
  for (const [a, b, ls, col, hot] of HOOK) {
    if (t < a || t >= b) continue;
    const k = Math.min(spring(t, a, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, b - 0.2, b));
    g.save(); g.font = font(800, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const y0 = H * (t < TOPIN ? 0.07 : 0.17);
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
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), LENS_W(), wpos(BOD.c.parts.armR.hand), wpos(BOD.c.parts.armL.hand), wpos(BOD.c.parts.legL.ankle), wpos(BOD.c.parts.legR.ankle), wpos(crate.lidP, [0, 1.6, 0])];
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
  drawHook(t);
  drawTop(t); drawCaption(t);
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
const faceBoxes = () => {
  const o = [];
  const hb = boxAt(headOf(HO, 0.1), 0.13); if (hb) o.push(['holmes', hb]);
  const lb = boxAt(LENS_W(), 0.075, camera, [1.15, 1.15, 1.15]); if (lb) o.push(['iris', lb]);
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
  for (const [nm, f] of faceBoxes()) for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn);
  return hits;
}

// ---- the thumbnail
const THUMB_T = +(q.get('thumbT') || 26.0);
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
  for (const [k, s_] of ['MORIARTY GAVE', 'HIS AI A BODY.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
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
  cues: { TOPIN, LID0, LID1, LID2, REACH0, GRAB, PUSH0, CLICK, WAKE1, OUT0, OUT1, KEY0, CLICKS, KEY1, TURN0, TURN1, BOOP_T, SIT_T, WALK0, STOP_T, FB0, FB1, SCORE_T, SIPS, STEPS, DUR, CUTS },
};
window.__dbg = { drawHook, HOOK, TOPIN, seek, pose, HO, BOD, stand, crate, wpos, headOf, T, TE, rig, camera, applyPose, THREE, scene, faceCheck, faceBoxes, poseH, bodyState, SEAT, STEPS, PL };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
