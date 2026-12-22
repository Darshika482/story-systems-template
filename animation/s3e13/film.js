// HOLMES vs. THE MACHINE, round 13: The Bell.
// Every frame is seek(t), a pure function of time. Iris has built a lie detector: a brass bell that rings at every lie.
// "I never lie." Ding. Moriarty comes to tea with a tray: two cups, one biscuit. "One of these is poisoned." Silence.
// "The left cup is safe." Silence. "The right cup is safe." Silence. Holmes drinks. "You never said cup": it's the biscuit,
// and the fern gets it. "You love my bell." "I hate it." Ding; Iris takes a point, and we're back at the bell. Loop.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, walkParts } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { addTailcoat } from '../s3e2/lib/sets_hall.js';
import { buildRoom, buildIrisStand, FIRE_X, BACK, DESK, ROOM_X, DOOR_Z0, DOOR_Z1 } from '../s3e4/lib/sets_221b.js';
import { buildCup } from '../s3e11/lib/props.js';
import { addScarf } from '../s3e12/lib/props.js';
import { buildTeaTable, buildBell, buildTray, buildBiscuit, buildStand, buildFern, CUPX } from './lib/props.js';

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
const SD = 0.88, SYAW = 62;
const SEATH = [TC[0] - SD, 0, TC[2] - 0.12], SEATM = [TC[0] + SD, 0, TC[2] - 0.12];
{ // the two armchairs, pulled up to the tea table
  const ch = (x, z) => room.R.children.find((o) => o.isGroup && Math.abs(o.position.x - x) < 1e-6 && Math.abs(o.position.z - z) < 1e-6);
  const a = ch(0.55, -1.85), b = ch(-2.35, -1.55), D = Math.PI / 180;
  a.position.set(SEATH[0], 0, SEATH[2]); a.rotation.y = SYAW * D; b.position.set(SEATM[0], 0, SEATM[2]); b.rotation.y = -SYAW * D;
}
buildTeaTable(scene, TC, TH, TR);
const BELL_P = [TC[0] + 0.115, TH, TC[2] - 0.19], IRIS_AT = [TC[0] - 0.13, TH, TC[2] - 0.19], TRAY_P = [TC[0], TH, TC[2] + 0.15];
const BELL = buildBell(scene, BELL_P, 1.35);
const stand = buildIrisStand(scene); stand.g.position.set(...IRIS_AT); stand.g.scale.setScalar(1.75);
const LENS = stand.j;
const TRAYG = buildTray(scene), CUPS = [buildCup(scene), buildCup(scene)], HCUP = CUPS[0], BISC_ = buildBiscuit(scene);
for (const u of CUPS) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.0395, 28), new THREE.MeshToonMaterial({ color: '#9a5a26' })); m.material.userData.outlineParameters = { visible: false }; m.rotation.x = -Math.PI / 2; m.position.y = 0.0608; u.cup.add(m); }
const FH = 0.42, FERN_P = [SEATH[0] - 0.24, 0, SEATH[2] + 0.72];
buildStand(scene, FERN_P, FH);
const FERN = buildFern(scene, [FERN_P[0], FH, FERN_P[2]], 0.85);

// ------------------------------------------------------------------ cast
const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  proud: { eye: [4.0, 2.2], brow: [[22, 0], [22, 0]], mouth: 'smirk' },
  sly: { eye: [4.0, 3.6], brow: [[17, 3], [22, -2]], mouth: 'smirk' },
  cosy: { eye: [4.0, 2.4], brow: [[17, 2], [17, 2]], mouth: 'smirk' },
  sour: { eye: [4.0, 2.0], brow: [[13, 8], [19, 5]], mouth: 'line' },
  glare: { eye: [4.0, 3.2], brow: [[12, 9], [12, 9]], mouth: 'line' },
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
const NEVER = T('never'), NARR = T('narr'), PEACE = T('peace'), ROOM = T('room'), ONE = T('one'), DIDNT = T('didnt'), LEFT = T('left'), RIGHT = T('right');
const IMP = T('imp'), NO = T('no'), DELI = T('deli'), HOW = T('how'), CUP = T('cup'), BISC = T('bisc'), TRY = T('trying'), ADMIT = T('admit'), HATE = T('hate');
const TOPIN = TE('narr') + 0.2;
const DINGS = ['never', 'peace', 'room', 'deli', 'trying', 'hate'].map((k) => TE(k) + 0.06);
const [D1, D2, D3, D4, D5, D6] = DINGS;
const dingA = (t) => { let a = -1; for (const d of DINGS) if (t >= d) a = t - d; return a < 3 ? a : -1; };
const N_VIS = WD('narr', 'and') - 0.12;
const WALK0 = N_VIS - 0.1, WALK1 = PEACE - 0.35;
const SITC = D3 + 0.82, SET1 = ONE - 0.28;                                // seated, the tray comes down
const SAFE_L = TE('left') + 0.38, SAFE_R = TE('right') + 0.38;
const HK0 = TE('imp') + 0.12, HK1 = HK0 + 4.05;                           // the challenge
const GRAB0 = HK1 + 0.1, GRAB = GRAB0 + 0.5, LIFT1 = GRAB + 0.5;
const SIP0 = TE('no') + 0.1, SIP1 = DELI - 0.12;
const FB0 = TE('cup') + 0.1, FB1 = FB0 + 1.3;
const inFB = (t) => t >= FB0 && t < FB1;
const FBT = (t) => ONE + 0.25 + (t - FB0);
const SCORE_T = FB1 + 0.06;
const FERN0 = TE('bisc') + 0.35, REL = FERN0 + 0.4, LAND = REL + 0.2, WILT0 = LAND + 0.2, WILT1 = WILT0 + 0.75;
const LEAVE0 = D5 + 0.75, LEAVE1 = ADMIT - 0.12;
const SCORE2 = D6 + 0.3;

// ------------------------------------------------------------------ talking
function talker(c, who) {
  const CHK = tl.chunks.filter((x) => x.who === who);
  return (t, base) => {
    if (REAL_FB || !CHK.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05)) return base;
    const lv = Math.round(clamp(Math.max(venv(who, t + 0.03), 0.85 * venv(who, t - 0.02)) * 0.85, 0, 1) * 6), nm = `${base}~${lv}`;
    if (!c.exprs[nm]) c.exprs[nm] = { ...c.exprs[base], mouth: 'talk', open: lv / 6 };
    return nm;
  };
}
let REAL_FB = false;
const talkH = talker(HO, 'holmes'), talkM = talker(MO, 'moriarty');

// ------------------------------------------------------------------ Holmes, in his chair
const sit = (pos, yaw) => ({ pos, yaw, seat: 0.43, hipL: [-84, 0, 8], hipR: [-84, 0, -8], kneeL: 80, kneeR: 84, ankleL: -4, ankleR: 0, chest: [4, 0, 0], head: [2, 0, 0] });
const hL = (w) => toLocal(SEATH, SYAW, w), mL = (w) => toLocal(SEATM, -SYAW, w);
const CUPW = (i, dy = 0) => [TRAY_P[0] + (i ? 1 : -1) * CUPX, TH + 0.012 + dy, TRAY_P[2] + 0.01];
let MOUTH_H = [0, 1.18, 0.16];
function poseH(t) {
  const P = sit(SEATH, SYAW);
  P.chest = [4 + 0.7 * LP(12, 0, t), 0, 0];
  const restR = [-0.4, 0.83, 0.2], restL = [0.4, 0.83, 0.2];
  let R = restR, L = restL, hd = [3, 10, 0], ex = 'flat';
  const oath = bump(t, NEVER - 0.35, D1 + 0.35, 0.28);                    // hand on heart
  R = lerp3(R, [0.04, 1.0, 0.25], oath); hd[0] -= 7 * oath; if (oath > 0.5) ex = 'proud';
  if (t > D1 + 0.1 && t < NARR + 1.5) ex = 'glare';
  if (t > ONE) ex = 'flat';
  // the cup: reach, lift, a pause for "No!", drink
  const rc = ez(t, GRAB0, GRAB) * (1 - ez(t, GRAB, LIFT1)), have = t >= GRAB && t < FB0;
  const up = ez(t, GRAB, LIFT1), sip = bump(t, SIP0, SIP1, 0.28);
  if (t >= GRAB0 && t < FB1) {
    P.chest[0] += 24 * rc; hd[0] += 6 * rc;
    const cupH = add3(hL(CUPW(0)), [0, 0.05, 0]), hold = [-0.13, 1.0, 0.36], mouth = add3(MOUTH_H, [-0.02, -0.035, 0.095]);
    R = t < GRAB ? lerp3(restR, cupH, ez(t, GRAB0, GRAB)) : lerp3(lerp3(cupH, hold, up), mouth, sip);
    hd[0] -= 13 * sip; ex = sip > 0.4 ? 'cosy' : t > SIP1 - 0.1 && t < D4 + 0.9 ? 'sour' : 'sly';
  }
  P._cup = have ? 1 : 0; P._sip = sip;
  // the biscuit: held out to him, then out over the fern
  const off = bump(t, FB1, FERN0 + 0.02, 0.3);
  if (t >= FB1 && t < FERN0) { R = lerp3([-0.2, 0.95, 0.35], [-0.06, 1.02, 0.52], ez(t, FB1 + 0.2, BISC - 0.15)); P.chest[0] += 8 * off; ex = 'sly'; }
  if (t >= FERN0 && t < TRY - 0.1) {
    const over = add3(hL([FERN_P[0], FH + 0.62, FERN_P[2]]), [0, 0.07, 0]);
    R = lerp3(over, restR, ez(t, REL + 0.35, REL + 0.9)); P.chest = [4, -14, -10]; hd = [14, -40, 0]; ex = 'flat';
  }
  if (t >= LEAVE0 + 0.2) ex = 'sly';
  if (t >= HATE - 0.4) ex = 'glare';
  if (t >= HATE - 0.4 && t < D6) { hd = [9, 4, 0]; P.chest[0] += 7; R = [-0.36, 0.84, 0.3]; L = [0.36, 0.84, 0.3]; }
  if (t >= D6) { hd = [3 + 6 * bump(t, D6 + 0.1, DUR - 0.1, 0.25), 10, 0]; ex = t > DUR - 0.25 ? 'flat' : 'glare'; }
  P.armR = { ik: R, pole: [-0.9, -0.6, -0.3] }; P.armL = { ik: L, pole: [0.9, -0.6, -0.3] };
  P.head = hd; P.expr = talkH(t, ex);
  return P;
}

// ------------------------------------------------------------------ Moriarty: in with a tray, in the other chair, out with the tray
const DZ = (DOOR_Z0 + DOOR_Z1) / 2, IN0 = [-ROOM_X - 1.1, 0, DZ], IN1 = [-ROOM_X + 0.85, 0, DZ];
const mShown = (t) => t >= WALK0 && t < LEAVE1;
const carry = (P) => { P.armL = { ik: [0.25, 1.03, 0.36], pole: [0.9, -0.6, -0.2] }; P.armR = { ik: [-0.25, 1.03, 0.36], pole: [-0.9, -0.6, -0.2] }; return P; };
function poseM(t) {
  if (t < SITC || t >= LEAVE0) {
    const out = t >= LEAVE0, a = out ? [-2.3, 0, DZ] : IN0, b = out ? IN0 : IN1, t0 = out ? LEAVE0 - 0.25 : WALK0, t1 = out ? LEAVE1 + 0.35 : WALK1;
    const u = ez(t, t0, t1), d = u * Math.hypot(b[0] - a[0], b[2] - a[2]);
    const P = carry({ pos: lerp3(a, b, u), yaw: out ? -90 : 90, ...walkParts(d / 0.34 * Math.PI, 'walk', bump(t, t0, t1, 0.3)), chest: [out ? 7 : 2, 0, 0] });
    P.head = out ? [10, 0, 0] : [2 + 5 * bump(t, PEACE - 0.15, D2, 0.25), 0, 5 * bump(t, PEACE - 0.1, D2, 0.2)];
    if (!out) {
      const f1 = bump(t, D2, D2 + 0.7, 0.07), f2 = bump(t, ROOM - 0.1, D3, 0.3);
      P.head[0] -= 6 * f1; P.head[1] += 24 * f2 * Math.sin((t - ROOM) * 3.2); P.chest[0] -= 5 * f1;
    }
    P.expr = talkM(t, out ? 'sulk' : t > D2 && t < D2 + 0.75 ? 'shock' : 'oily');
    return P;
  }
  const P = sit(SEATM, -SYAW); P.chest = [5 + 0.7 * LP(13, 1, t), 0, 0];
  let L = [0.13, 0.74, 0.42], R = [-0.1, 0.72, 0.44], hd = [3, -10, 0], ex = 'smug';
  const set = 1 - ez(t, SET1, SET1 + 0.3);
  if (set > 0) { const tp = trayAt(t).p; L = lerp3(L, mL(add3(tp, [0.2, 0.04, 0.13])), set); R = lerp3(R, mL(add3(tp, [0.27, 0.04, -0.05])), set); P.chest[0] += 16 * set; hd[0] += 8 * set; }
  const sweep = bump(t, ONE - 0.05, TE('one') + 0.1, 0.22), s1 = ez(t, ONE + 0.1, TE('one') - 0.2);
  L = lerp3(L, mL([TRAY_P[0] + lerp(0.26, 0.04, s1), TH + 0.25, TRAY_P[2] + 0.03]), sweep); P.chest[0] += 14 * sweep;
  const pl = bump(t, LEFT - 0.1, SAFE_L + 0.5, 0.25), pr = bump(t, RIGHT - 0.2, SAFE_R + 0.2, 0.25);
  R = lerp3(R, mL([TRAY_P[0] + 0.12, TH + 0.24, TRAY_P[2] - 0.02]), pl); L = lerp3(L, mL([CUPW(1)[0] + 0.03, TH + 0.2, TRAY_P[2] + 0.02]), pr);
  P.chest[0] += 17 * pl + 8 * pr;
  if (pl > 0.2) P.aimR = { finger: nrm([0.1, -0.35, 0.9]), palm: [0, -0.9, -0.3] };
  if (pr > 0.2) P.aimL = { finger: nrm([0, -1, 0.2]), palm: [0, -0.2, -0.95] };
  if (t > GRAB) ex = 'oily';
  if (t > SIP1 - 0.2) ex = 'shock';
  if (t > CUP) ex = 'cross';
  if (t >= FB1) { hd[1] += 17 * bump(t, BISC + 0.2, FERN0 + 0.3, 0.15) * Math.sin((t - BISC) * 13); P.chest[0] -= 6; }
  if (t > TRY - 0.4) { L = [-0.1, 1.0, 0.26]; R = [0.1, 0.94, 0.28]; hd = [-4, 26 - 18 * ez(t, D5, D5 + 0.15), 0]; ex = 'sulk'; }
  if (t > HOW - 0.3 && t < CUP) { P.chest[0] += 8; }
  P.armL = { ik: L, pole: [0.9, -0.5, -0.3] }; P.armR = { ik: R, pole: [-0.9, -0.5, -0.3] };
  P.head = hd; P.expr = talkM(t, ex);
  return P;
}
// the tray: in his hands, down on the table, away again
function trayAt(t) {
  if (t < SITC || t >= LEAVE0) { const o = MO.root.position, y = MO.root.rotation.y; return { p: [o.x + 0.4 * Math.sin(y), 1.0, o.z + 0.4 * Math.cos(y)], ry: y, on: mShown(t) }; }
  return { p: [TRAY_P[0], TH + 0.16 * (1 - ez(t, SITC + 0.05, SET1)), TRAY_P[2]], ry: 0, on: true };
}

// ------------------------------------------------------------------ Iris: how wide, where she looks
function irisRing(t) {
  const lv = REAL_FB ? 0 : venv('iris', t); let k = 0.5 + 0.3 * lv, gl = 0.6 + 0.4 * lv;
  for (const d of DINGS) k += 0.28 * bump(t, d, d + 0.8, 0.1);
  k += 0.3 * bump(t, TE('one') + 0.15, DIDNT + 0.5, 0.2) + 0.45 * bump(t, IMP - 0.1, TE('imp') + 0.2, 0.1) + 0.5 * bump(t, NO - 0.1, SIP0 + 0.3, 0.1);
  k -= 0.2 * bump(t, ADMIT - 0.1, HATE - 0.2, 0.2);
  return [clamp(k, 0, 1), clamp(gl, 0, 1.2)];
}
function irisLook(t) {
  const bell = add3(BELL_P, [0, 0.13, 0.25]), h = headOf(HO, 0), m = mShown(t) ? headOf(MO, 0) : h, tr = add3(TRAY_P, [0, 0.03, 0]);
  let tg = h;
  tg = lerp3(tg, m, ez(t, PEACE - 0.3, PEACE) * (1 - ez(t, LEAVE1, LEAVE1 + 0.05)));
  tg = lerp3(tg, tr, Math.max(bump(t, SAFE_L - 0.3, SAFE_L + 0.5, 0.2), bump(t, SAFE_R - 0.3, IMP, 0.2), bump(t, HK0, HK1, 0.3)));
  tg = lerp3(tg, h, bump(t, HK1, HOW - 0.3, 0.2));
  tg = lerp3(tg, bell, Math.max(...DINGS.map((d) => bump(t, d + 0.04, d + 0.85, 0.14)), bump(t, TE('one') + 0.1, DIDNT + 0.1, 0.2)));
  return tg;
}

// ------------------------------------------------------------------ pose(ts): everything but the camera
let CAM = null;
function pose(ts) {
  applyPose(HO, poseH(ts)); const PH = poseH(ts);
  MO.root.visible = mShown(ts); applyPose(MO, poseM(ts));
  const tr = trayAt(ts), c = Math.cos(tr.ry), s = Math.sin(tr.ry), on = (x, y, z) => [tr.p[0] + x * c + z * s, tr.p[1] + y, tr.p[2] - x * s + z * c];
  TRAYG.visible = tr.on; TRAYG.position.set(...tr.p); TRAYG.rotation.y = tr.ry;
  CUPS.forEach((u, i) => {
    u.g.visible = tr.on; u.g.position.set(...on((i ? 1 : -1) * CUPX, 0.012, 0.01)); u.g.rotation.set(0, tr.ry, 0);
    u.cup.position.set(0, 0.012, 0); u.cup.rotation.set(0, 0, 0);
  });
  if (PH._cup) {
    const h = wpos(HO.parts.armR.hand, [0, -0.05, 0.02]), y = HO.root.rotation.y;
    const w = [h[0] + 0.035 * Math.cos(y), h[1] - 0.03, h[2] - 0.035 * Math.sin(y)];
    HCUP.g.updateMatrixWorld(true); HCUP.cup.position.copy(HCUP.g.worldToLocal(_v.set(...w))); HCUP.cup.rotation.set(-1.05 * PH._sip, y, 0, 'YXZ');
  }
  // the biscuit
  const inHand = ts >= FB1 && ts < REL; BISC_.visible = tr.on && ts < LAND + 0.02; BISC_.rotation.set(0, tr.ry, 0);
  if (inHand) { const h = wpos(HO.parts.armR.hand, [0, -0.085, 0.02]); BISC_.position.set(...h); BISC_.rotation.set(1.35, SYAW * D2R, 0, 'YXZ'); }
  else if (ts >= REL) { const a = ts - REL; BISC_.position.set(FERN_P[0], FH + 0.6 - 0.5 * 9.8 * a * a * 1.6, FERN_P[2]); BISC_.rotation.set(1.35 + a * 7, 1, 0); }
  else BISC_.position.set(...on(0, 0.03, 0));
  FERN.wilt(ts >= WILT0 && ts < ADMIT - 0.12 ? ez(ts, WILT0, WILT1, ease.sineInOut) : 0);
  // the bell; Iris
  BELL.lit = BELL.at(dingA(ts));
  const [rk, rg] = irisRing(ts), sw = wpos(stand.sw), dT = nrm(sub3(irisLook(ts), sw)), dC = CAM ? nrm(sub3(CAM, sw)) : dT, d = nrm(lerp3(dT, dC, 0.68));
  const shud = (bump(ts, IMP - 0.05, TE('imp') + 0.2, 0.1) + bump(ts, NO - 0.05, TE('no') + 0.2, 0.1)) * 0.06 * Math.sin(ts * 47);
  stand.aim(Math.atan2(d[0], d[2]) + shud, Math.atan2(-d[1], Math.hypot(d[0], d[2]))); stand.g.rotation.set(shud, 0, 0.5 * shud); stand.at(rk, rg);
  // the room
  room.door.rotation.y = ts < LEAVE1 && ts > N_VIS - 0.4 ? -1.35 : 0;
  room.rainT.offset.y = 26 * ts / DUR;
  room.fire.forEach((f, i) => f.scale.set(0.08, 0.14 + 0.03 * LP(70 + 9 * i, i, ts), 0.06));
}
const at_ = (t, fn) => { pose(t); return fn(); };
MOUTH_H = at_(6, () => toLocal(SEATH, SYAW, wpos(HO.parts.headJ, [0, -0.03, 0.1])));
const LENS_W = () => wpos(LENS);

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6, o = {}) => ({ eye, look: tgt, fov, ap, ...o });
const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const HH = at_(6, () => headOf(HO, 0)), HM = at_(HOW + 0.4, () => headOf(MO, 0)), HD = at_(PEACE + 0.4, () => headOf(MO, 0));
const fw = (y) => [Math.sin(y * D2R), 0, Math.cos(y * D2R)], sd = (y) => [Math.cos(y * D2R), 0, -Math.sin(y * D2R)];
const off3 = (p, y, f, s, u) => add3(add3(add3(p, fw(y), f), sd(y), s), [0, u, 0]);
// Iris and the bell up close, Holmes in his chair behind them: the opening and the end
const OPEN = look([TC[0] + 0.95, TH + 0.42, TC[2] + 0.24], [TC[0] - 0.1, TH + 0.27, TC[2] - 0.09], 62, 0.7);
const BELLC = look([TC[0] + 0.02, TH + 0.27, TC[2] + 0.8], [TC[0] + 0.012, TH + 0.125, TC[2] - 0.19], 50, 1.0);
const HCH = look(off3(HH, SYAW, 1.45, -0.2, -0.02), off3(HH, SYAW, 0, 0, -0.1), 42, 0.9);
const HCUPC = look(off3(HH, SYAW, 1.5, -0.45, 0.02), off3(HH, SYAW, 0.1, -0.02, -0.14), 46, 0.8);
const MCH = look(off3(HM, -SYAW, 1.45, 0.2, -0.02), off3(HM, -SYAW, 0, 0, -0.1), 42, 0.9);
const DOORC = look([HD[0] + 2.35, 1.5, DZ + 0.3], [HD[0], 1.42, DZ], 48, 0.7);
const DOORX = look([-1.0, 1.45, DZ + 0.35], [-3.2, 1.2, DZ], 52, 0.6);
const TWO = look([TC[0], 1.42, TC[2] + 3.75], [TC[0], 0.86, TC[2] - 0.1], 56, 0.5);
const TRAYC = look([TC[0], TH + 0.66, TC[2] + 1.18], [TC[0], TH + 0.03, TC[2] - 0.03], 54, 0.6);
const TRAYS = { ...TRAYC, safe: 1 };
const FERNC = look([FERN_P[0] + 0.75, 1.1, FERN_P[2] + 1.35], [FERN_P[0] + 0.02, 0.76, FERN_P[2]], 42, 0.8);
const SHOTS = [
  [0, OPEN, nudge(OPEN)],
  [NEVER - 0.16, HCH, nudge(HCH)],
  [D1 - 0.03, BELLC, nudge(BELLC)],
  [NARR - 0.12, TWO, nudge(TWO, 0.08)],
  [N_VIS, DOORC, nudge(DOORC, 0.09)],
  [D3 - 0.03, BELLC, nudge(BELLC, 0.03)],
  [SITC, TWO, nudge(TWO, 0.03)],
  [ONE - 0.12, TRAYC, nudge(TRAYC, 0.05)],
  [TE('one') + 0.25, BELLC, nudge(BELLC, 0.08)],
  [LEFT - 0.14, MCH, nudge(MCH, 0.04)],
  [TE('left') + 0.12, TRAYS, nudge(TRAYS, 0.07)],
  [IMP - 0.12, BELLC, nudge(BELLC, 0.03)],
  [HK0, TRAYS, nudge(TRAYS, 0.07)],
  [HK1, TWO, nudge(TWO, 0.04)],
  [NO - 0.14, BELLC, nudge(BELLC, 0.03)],
  [SIP0 - 0.05, HCUPC, nudge(HCUPC)],
  [D4 - 0.03, BELLC, nudge(BELLC)],
  [HOW - 0.16, MCH, nudge(MCH)],
  [CUP - 0.16, HCUPC, nudge(HCUPC)],
  [FB0, TRAYC, nudge(TRAYC, 0.08)],
  [FB1, TWO, nudge(TWO, 0.06)],
  [FERN0, FERNC, nudge(FERNC, 0.06)],
  [TRY - 0.14, MCH, nudge(MCH)],
  [D5 - 0.03, BELLC, nudge(BELLC, 0.03)],
  [LEAVE0, DOORX, nudge(DOORX, 0.05)],
  [LEAVE1, OPEN, nudge(OPEN)],
  [HATE - 0.3, HCH, nudge(HCH, 0.04)],
  [D6 - 0.03, nudge(OPEN, 0.05), OPEN],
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
const GF = { ...G, sat: 0.25, con: 1.12, vig: 0.75, gain: [1.08, 0.98, 0.84], lift: [0.03, 0.02, 0.0], fadeCol: [1, 0.96, 0.88] };
const gradeFor = (t) => {
  if (inFB(t)) return { ...GF, fade: 0.55 * (1 - ez(t, FB0, FB0 + 0.15)) };
  if (t >= FB1 && t < FB1 + 0.2) return { ...G, fade: 0.45 * (1 - ez(t, FB1, FB1 + 0.12)), fadeCol: [1, 0.96, 0.88] };
  return G;
};

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  REAL_FB = inFB(t);
  const ts = REAL_FB ? FBT(t) : t, cs = rig.at(t);
  CAM = cs.eye; pose(ts);
  setCam(cs.eye, cs.look, cs.fov);
  env.update(t, [[-1e6, 'wetday'], [1e6, 'wetday']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: [0.45, 1, 0.75] });
  prac.begin();
  prac.put([FIRE_X, 0.4, BACK + 0.6], '#ff9a50', 0.7 + 0.05 * LP(90, 0, ts), 3.4, 1.5);
  prac.put([DESK[0], 1.9, BACK + 0.7], '#c8d8f0', 0.45, 3.6, 1.3);
  for (const p of room.LAMPS) prac.put(p, '#ffd090', 0.5, 3.6, 1.5);
  prac.put([-ROOM_X - 0.4, 2.0, DZ + 0.2], '#ffd090', 0.6, 3.5, 1.5);
  if (BELL.lit > 0.02 && !REAL_FB) prac.put(add3(BELL_P, [0.07, 0.16, 0.12]), '#ff3040', 0.42 * BELL.lit, 1.3, 1.6);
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
const topHidden = (t) => t < TOPIN || inFB(t);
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
  const won = t >= SCORE_T;
  digit(won ? '10' : '9', Y, x, H * 0.04, Math.min(spring(t, won ? SCORE_T : TOPIN, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
const won2 = t >= SCORE2;
  digit(won2 ? '5' : '4', CY, x - GAP, H * 0.04, Math.min(spring(t, won2 ? SCORE2 : TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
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
const HOT = /^(bell|lie|lies|never|detector|wrong|visitor|peace|lovely|poisoned|ring|safe|impossible|no|delicious|know|cup|biscuit|trying|love|hate)$/;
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
const HOOK = [[0.5, NEVER - 0.18, ['This bell', 'catches liars.'], BR, 'liars.', 0.055], [NARR + 0.1, N_VIS - 0.02, ['The bell is never wrong.', 'Can you beat Holmes?'], BR, 'beat', 0.1], [HK0 + 0.1, HK1 - 0.04, ['The bell is never wrong.', 'So what is poisoned?'], BR, 'poisoned?', 0.128], [FB0 + 0.12, FB1 - 0.02, ['One of these.'], BR, 'these.', 0.15]];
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
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), LENS_W(), wpos(BELL.dome, [0, 0.05, 0]), BISC_.position.toArray()]; if (MO.root.visible) ps.push(headOf(MO, 0.05), wpos(MO.parts.armR.hand), wpos(MO.parts.armL.hand));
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

// ---- the bell's word, the cups' labels, and the flashback's ring round the biscuit
const DING_Y = 0.148, dingX = (t) => (t >= D6 - 0.1 ? 0.7 : 0.5) * W;   // the last one beside his head
const dingOn = (t) => { const a = dingA(t); return !inFB(t) && a >= 0 && a < 0.72 ? a : -1; };
function drawClue(t) {
  const a = dingOn(t);
  if (a >= 0) {
    const k = Math.min(spring(t, t - a, { freq: 4.2, damp: 0.4 }), 1.25) * (1 - ez(a, 0.58, 0.72));
    g.save(); g.translate(dingX(t), H * DING_Y); g.rotate(-0.06 + 0.02 * Math.sin(a * 60) * Math.exp(-a * 4)); g.scale(Math.max(k, 1e-3), Math.max(k, 1e-3));
    g.font = font(800, 150); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(6,8,12,0.95)'; g.lineWidth = 26 * SCALE; g.strokeText('DING!', 0, 0); g.fillStyle = RED; g.fillText('DING!', 0, 0); g.restore();
  }
  if (shotAt(t)[1].safe) for (const [i, t0] of [[0, SAFE_L], [1, SAFE_R]]) {
    if (t < t0) continue;
    const c = toScreen(add3(CUPW(i), [0, 0.125, 0])), k = Math.min(spring(t, t0, { freq: 3.4, damp: 0.5 }), 1.15);
    g.save(); g.translate(c[0], c[1]); g.scale(Math.max(k, 1e-3), Math.max(k, 1e-3)); g.font = font(800, 44); g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText('Safe').width + 48 * SCALE, h = 70 * SCALE;
    g.fillStyle = '#2e9e5a'; g.strokeStyle = 'rgba(6,8,12,0.9)'; g.lineWidth = 6 * SCALE; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; g.fillText('Safe', 0, 3 * SCALE); g.restore();
  }
  if (!inFB(t)) return;
  const bp = add3(TRAY_P, [0, 0.03, 0]), c = toScreen(bp), r0 = toScreen(add3(bp, [0.085, 0, 0])), k = ease.cubicOut(ramp(t, FB0 + 0.3, FB0 + 0.62));
  if (k <= 0) return;
  const r = Math.abs(r0[0] - c[0]);
  g.save(); g.globalAlpha = k; g.strokeStyle = BR; g.lineWidth = 13 * SCALE; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 10 * SCALE;
  g.beginPath(); g.ellipse(c[0], c[1], r * (1.6 - 0.6 * k), r * 0.8 * (1.6 - 0.6 * k), 0, 0, Math.PI * 2); g.stroke(); g.restore();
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
  return o;
};
function textRects(t) {
  const R = [];
  seek(t);
  g.font = font(800, 34); const w = g.measureText(SERIES).width + 270 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.074 + 26 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  if (dingOn(t) >= 0) R.push(['ding', [dingX(t) - 250 * SCALE, H * DING_Y - 84 * SCALE, dingX(t) + 250 * SCALE, H * DING_Y + 84 * SCALE]]);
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
const THUMB_T = +(q.get('thumbT') || (HK0 + 2));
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
  for (const [k, s_] of ['ONE OF THESE', 'IS POISONED.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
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
  cues: { FB0, FB1, TOPIN, DINGS, N_VIS, WALK0, WALK1, SITC, SET1, SAFE_L, SAFE_R, HK0, HK1, GRAB0, GRAB, SIP0, SIP1, SCORE_T, SCORE2, FERN0, REL, LAND, WILT0, WILT1, LEAVE0, LEAVE1, DUR, CUTS },
};
window.__dbg = { seek, pose, HO, MO, BELL, wpos, headOf, T, TE, rig, camera, THREE, scene, faceCheck, faceBoxes, LENS_W, shotAt };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
