// WHO IS SHERLOCK HOLMES? Episode 1: Three Watsons.
// Every frame is seek(t), a pure function of time. He wakes on a night train with no memory, a bump on his head and a case on his lap.
// Three men tell him they are Doctor Watson. The proof is in shot before the question: the bump is on the very top, there's a gap in the
// luggage straight above him, and only one of the three ever says anything unflattering. The case goes back up; the last black is the first.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, hash, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildHolmesCast, buildPerson, applyPose } from '../film/lib/cast.js';
import { buildCoach, buildLoco, buildNightLine, setLamps } from '../s2e5/lib/sets5.js';
import { buildCompartment, buildCase, buildBump, buildStars, buildTache, addMedals, buildNote, CASE, RY, L, SEAT, HH } from './lib/set.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
const WD = (k, w) => { const c = tl.chunks.find((x) => x.key === k); const x = c.words.find((y) => y.w.toLowerCase().startsWith(w)); return x ? x.t : c.start; };

// ------------------------------------------------------------------ world
await Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 60px Poppins`, 'Ag0123')));
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.carriage = { ...PRESETS.overcast, top: C_('#1a2440'), hor: C_('#2a3a5a'), sun: C_('#ffe0b8'), sunI: 0.4, hemiS: C_('#d8d0d8'), hemiG: C_('#6a4a38'), hemiI: 0.78, fog: C_('#2a2830'), fogN: 14, fogF: 60, night: 0, cloudI: 0, sunDisc: 0 };
PRESETS.moon = { ...PRESETS.night, top: C_('#0a1536'), hor: C_('#2a4680'), sun: C_('#a8c0ff'), sunI: 0.9, hemiI: 0.9, hemiS: C_('#6a84c8'), hemiG: C_('#1c2a48'), fog: C_('#22386a'), fogN: 60, fogF: 420, sunDisc: 0 };
env.clouds.visible = false; env.dome.material.userData.outlineParameters = { visible: false };
const ROOM = buildCompartment(scene);
const KASE = buildCase(scene), STARS = buildStars(scene);
const NAT = [0, -40, 0], NOTE_ = buildNote(scene, NAT);
const LINE = [600, 0, 0]; buildNightLine(scene, LINE);
const TRAIN = new THREE.Group(); scene.add(TRAIN); buildLoco(TRAIN); for (let i = 0; i < 4; i++) buildCoach(TRAIN).position.set(-6.7 - i * 7.5, 0, 0);

// ------------------------------------------------------------------ cast
const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  proud: { eye: [4.0, 2.2], brow: [[22, 0], [22, 0]], mouth: 'smirk' },
  think: { eye: [4.0, 3.4], brow: [[13, 7], [20, 0]], mouth: 'line' },
  hard: { eye: [4.0, 3.2], brow: [[12, 8], [12, 8]], mouth: 'line' },
  caught: { eye: [4.9, 6.0], brow: [[25, -3], [25, -3]], mouth: 'line' },
  lost: { eye: [4.6, 5.6], brow: [[23, -7], [23, -7]], mouth: 'line' },
});
buildBump(HO.parts.headJ);
const W1 = buildPerson({ name: 'w1', h: 1.06, belly: 0.92, skin: '#f0c8a8', hair: '#1e1a20', hairStyle: 'short', style: 'suit', top: '#3a4a6e', pants: '#2a3450', tie: '#c89a3a', browColor: '#1e1a20' });
const W2 = buildPerson({ name: 'w2', h: 1.02, belly: 1.3, skin: '#e8a888', hair: '#5a4030', hairStyle: 'short', style: 'suit', top: '#a8282e', pants: '#22263a', tie: '#22263a', browColor: '#5a4030' }); addMedals(W2);
const W3 = buildPerson({ name: 'w3', h: 0.95, belly: 1.16, skin: '#e6bc9c', hair: '#6a4a30', hairStyle: 'short', style: 'suit', top: '#6a5a3e', pants: '#4a3e30', tie: '#5a7a4a', browColor: '#5a3e28' });
const G3 = [W1, W2, W3]; G3.forEach((c) => scene.add(c.root));
for (const c of G3) Object.assign(c.exprs, {
  calm: { eye: [4.0, 4.4], brow: [17, 1, 17, 1], mouth: 'flat' }, charm: { eye: [4.0, 3.2], brow: [22, -2, 22, -2], mouth: 'smirk' }, brave: { eye: [4.0, 4.0], brow: [14, 7, 14, 7], mouth: 'flat' }, tired: { eye: [4.0, 5.0], lid: 0.42, brow: [17, -7, 17, -7], mouth: 'flat' },
  shock: { eye: [4.6, 5.8], brow: [24, -3, 24, -3], mouth: 'flat' }, sorry: { eye: [4.2, 5.2], brow: [20, -11, 20, -11], mouth: 'flat' }, warm: { eye: [4.0, 4.6], brow: [20, -4, 20, -4], mouth: 'smile' }, sly: { eye: [4.0, 2.8], brow: [14, 6, 20, -2], mouth: 'flat' }, oops: { eye: [5.0, 6.6], brow: [26, -8, 26, -8], mouth: 'flat' },
});
const TA = [0, 0.053, 0.113]; const T1 = buildTache(W1.parts.headJ, 'thin', '#1e1a20'), T3 = buildTache(W3.parts.headJ, 'bush', '#6a4a30'), T2 = buildTache(W2.parts.headJ, 'fake', '#d8701e'), T2W = buildTache(scene, 'fake', '#d8701e');
T1.position.set(...TA); T3.position.set(TA[0], TA[1] + 0.003, TA[2]);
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
const S = (k) => T(k), E = (k) => TE(k);
const WAKE = 0.3;                                                           // the eyes open
const EXT0 = S('nine') - 0.15, EXT1 = S('whoami') - 0.2;
const CH0 = E('chal') + 0.1, CH1 = S('slip') - 0.35;                          // the question
const FALL = E('nobody') + 0.5, FALLT = 0.42;                                 // the moustache
const REVEAL = S('hello') - 0.1, TUN = E('hello2') + 0.55, TUN2 = TUN + 1.45;    // into the tunnel and out
const UP0 = S('safe') - 0.15, UP1 = E('safe') + 0.15, ONR = E('safe') + 0.55;     // the case goes back up
const JOLT = E('ohno') + 0.2, DEND = JOLT + 0.85;                               // the brakes; the thud
const dark = (t) => t < WAKE || (t >= TUN + 0.12 && t < TUN2) || t >= DEND;
const outside = (t) => t >= EXT0 && t < EXT1;
const mins = (t) => clamp(Math.ceil(9 * (1 - (t - E('nine')) / (JOLT - 0.6 - E('nine')))), 1, 9);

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
const talkH = talker(HO, 'holmes'), TALKW = [talker(W1, 'w1'), talker(W2, 'w2'), talker(W3, 'w3')];
const near = (t, a, b, r = 0.25) => bump(t, a, b, r);
const sit = (pos, yaw) => ({ pos, yaw, seat: SEAT, hipL: [-86, 0, 5], hipR: [-86, 0, -5], kneeL: 84, kneeR: 86, ankleL: 0, ankleR: 0, chest: [2, 0, 0], head: [2, 0, 0] });

// ------------------------------------------------------------------ Holmes: a case on his lap, a bump on his head
const HP = [0, 0, -0.95], LAP = [0, 0.855, -0.6];
function poseH(t) {
  const P = sit(HP, 0); P.chest = [2 + 0.6 * Math.sin(t * 1.3), 0, 0];
  let hd = [2, 3 * Math.sin(t * 0.5), 0], ex = 'flat';
  const held = t < UP0 + 0.35 || t >= DEND, side = CASE[0] / 2 + 0.015, y = held ? 0.88 : 0.76;
  let R = [-side, y, 0.36], LH = [side, y, 0.36], fR = [0.15, -0.25, 1], pR = [1, 0, 0], fL = [-0.15, -0.25, 1], pL = [-1, 0, 0];
  if (!held) { R = [-0.13, 0.7, 0.34]; LH = [0.13, 0.7, 0.34]; pR = pL = [0, -1, 0]; fR = fL = [0, -0.2, 1]; }
  const hand = (k, to, f, p) => { R = lerp3(R, to, k); if (k > 0.05) { fR = lerp3(fR, f, k); pR = lerp3(pR, p, k); } };
  if (t < S('lost')) ex = 'lost';
  if (t > S('lost') - 0.2 && t < S('note') - 0.2) { ex = 'lost'; hd = [2, 8 * Math.sin((t - S('lost')) * 0.9), 3]; }
  if (t > S('w1b')) hd = [2, 16, 0]; if (t > S('w2b')) hd = [2, 0, 0]; if (t > S('w3b')) hd = [2, -16, 0];
  if (t > S('note') - 0.25) { ex = 'think'; hd = [8, 0, 0]; hand(near(t, S('note') - 0.2, S('w1c'), 0.35), [-0.12, 1.1, 0.24], [0.5, 0.6, 0.3], [0.4, 0, -1]); }
  if (t > S('check') - 0.2) { ex = 'flat'; hd = [2, 0, 0]; } if (t > WD('check', 'so') - 0.1) ex = 'hard';
  if (t > S('q1') - 0.35) { ex = 'think'; hd = [8, 0, 0]; } hand(near(t, S('q1') - 0.35, S('w1d') + 0.2, 0.3), [-0.13, 1.46, 0.05], [0.75, 0.5, 0], [0.4, -0.9, 0]);
  if (t > S('w3d')) ex = 'caught'; if (t > S('q2') - 0.25) { ex = 'think'; hd = [2, 0, 0]; } if (t > E('w3e') + 0.1) ex = 'caught'; if (t > S('q3') - 0.25) { ex = 'flat'; hd = [2, 0, 0]; } if (t > E('w3f') + 0.1) ex = 'think';
  if (t > S('slip') - 0.3) { ex = 'hard'; hd = [4, 0, 0]; }
  hand(near(t, S('slip') + 0.5, E('slip') + 0.15, 0.3), lerp3([-0.175, 1.25, 0.05], [-0.15, 1.24, -0.12], ez(t, WD('slip', 'behind') - 0.3, WD('slip', 'behind') + 0.15)), [0.35, 0.85, 0.1], [0.9, -0.2, 0]);
  if (t > WD('slip', 'behind') - 0.2 && t < S('top')) hd = [6, -26, 0];
  if (t > S('top') - 0.3) { ex = 'think'; hd = [10, 0, 0]; } hand(near(t, S('top') - 0.3, E('top') + 0.2, 0.25), [-0.115, 1.47, 0.05], [0.7, 0.55, 0], [0.4, -0.9, 0]);
  if (t > S('fell') - 0.1) { ex = 'caught'; hd = lerp3([2, 0, 0], [-34, 0, 0], ez(t, E('fell') - 0.35, E('fell') + 0.15)); } if (t > S('two') - 0.2) { ex = 'proud'; hd = [2, 6, 0]; } if (t > S('one') - 0.2) hd = [2, -16, 0]; if (t > S('nobody') - 0.2) { ex = 'flat'; hd = [2, -10, 0]; } if (t > S('hello') - 0.2) { ex = 'proud'; hd = [4, -14, 0]; }
  if (t > TUN2) { ex = 'caught'; hd = [2, -14, 0]; } if (t > S('fourth')) ex = 'think'; if (t > S('what') - 0.2) { ex = 'think'; hd = [2, -14, 0]; } if (t > UP0) { ex = 'flat'; hd = [-4, 14, 0]; }
  if (t > ONR + 0.4) { ex = 'flat'; hd = [2, 0, 0]; } if (t > S('where') - 0.2) { ex = 'think'; hd = lerp3([2, 0, 0], [-30, 0, 0], ez(t, E('where') + 0.1, E('where') + 0.8)); if (t > E('where') + 0.4) ex = 'caught'; } if (t > JOLT) hd = [-34, 0, 0];
  const jl = bump(t, JOLT, JOLT + 0.7, 0.12); P.chest[0] += 7 * jl;
  P.armR = { ik: R, pole: [-0.9, -0.5, -0.3] }; P.armL = { ik: LH, pole: [0.9, -0.5, -0.3] }; P.aimR = { finger: nrm(fR), palm: nrm(pR) }; P.aimL = { finger: nrm(fL), palm: nrm(pL) };
  P.head = hd; P.expr = talkH(t, ex); return P;
}

// ------------------------------------------------------------------ three men on one bench. In their own frames, -x is towards the door
const WX = [0.53, 0, -0.53], WZ = 0.95;
const upright = (t) => t >= UP0 && t < DEND;                                 // the third one, on his feet
function poseW(i, t) {
  if (i < 2 && t >= TUN2) {                                                    // two heads round the door
    const k = near(t, S('back') + 0.35 + i * 0.3, E('back') + 0.75, 0.3), z = i ? lerp(1.1, 0.66, k) : lerp(-1.1, -0.62, k);
    return { pos: [i ? 1.38 : 1.55, i ? -0.3 : 0, z], yaw: -90, roll: (i ? 1 : -1) * 14 * k, head: [4, 0, (i ? -1 : 1) * 6], chest: [4, 0, 0], expr: 'sly' };
  }
  if (i === 2 && upright(t)) {
    const P = { pos: [0.5, 0, -0.42], yaw: 205, chest: [2, 0, 0], head: [-8, 0, 0], expr: TALKW[2](t, 'warm') };
    const k = clamp((t - UP0 - 0.1) / (UP1 - UP0), 0, 1), c = caseAt(t).p, rel = 1 - ez(t, ONR, ONR + 0.3), hw = CASE[0] / 2 + 0.01;
    if (t > UP0 + 0.05 && rel > 0) { P.armR = { ik: toLocal(P.pos, P.yaw, [c[0] + hw * 0.9, c[1] - 0.03, c[2] + 0.12]), pole: [-0.9, -0.4, -0.2] }; P.armL = { ik: toLocal(P.pos, P.yaw, [c[0] - hw * 0.5, c[1] - 0.05, c[2] + 0.17]), pole: [0.9, -0.4, -0.2] }; }
    if (t > ONR + 0.35) { P.yaw = 268; P.pos = [0.52, 0, -0.42]; P.head = [6, 24, 0]; }
    if (t > S('ohno') - 0.35) { P.head = [-14, 30, 0]; P.expr = TALKW[2](t, 'oops'); }
    if (t > JOLT) P.roll = 5 * bump(t, JOLT, JOLT + 0.8, 0.12);
    return P;
  }
  const P = sit([WX[i], 0, WZ], 180); P.chest = [2 + 0.7 * Math.sin(t * 1.1 + i * 2), 0, 0]; P.head = [2, [-6, 0, 6][i], 1.0 * Math.sin(t * 0.7 + i)];
  let ex = ['charm', 'brave', 'tired'][i], R = [[-0.13, 0.7, 0.32], [-0.12, 0.72, 0.34], [-0.06, 0.74, 0.27]][i], LH = [[0.13, 0.7, 0.32], [0.12, 0.72, 0.34], [0.06, 0.75, 0.28]][i], fR = [0.1, -0.2, 1], fL = [-0.1, -0.2, 1], pR = [0, -1, 0], pL = [0, -1, 0];
  const right = (k, to, f, p) => { R = lerp3(R, to, k); if (k > 0.05) { fR = lerp3(fR, f, k); pR = lerp3(pR, p, k); } };
  const turn = (a, b, y) => { const k = near(t, a, b, 0.25); P.head = lerp3(P.head, [3, y, 0], k); return k; };
  if (i === 2) { P.chest[0] += 5; P.head[0] = 0; }
  if (i === 0) {                                                                  // a hand on the heart for every lie
    for (const k of ['w1a', 'w1b', 'w1f']) right(near(t, S(k) - 0.2, E(k) + 0.25), [0.03, 1.08, 0.17], [0.9, 0.25, 0.1], [0.1, 0, -1]);
    right(near(t, S('w1c') - 0.2, E('w1c') + 0.3), [-0.02, 0.96, 0.52], [0.1, 0.05, 1], [0, 1, 0.1]); right(near(t, S('w1d') - 0.1, E('w1d') + 0.1), [-0.1, 1.0, 0.36], [-0.3, 0.6, 0.7], [0.5, 0.5, 0]);
    turn(S('w3d') + 0.4, S('q2') - 0.2, -42); if (t > S('w3d') + 0.3 && t < S('q2')) ex = 'sly'; if (t > S('gap')) ex = 'calm'; if (t > S('one')) { ex = 'shock'; turn(S('one') + 0.3, S('hello'), -36); }
  } else if (i === 1) {                                                         // a soldier, he'd like you to think
    right(near(t, S('w2a') - 0.2, E('w2a') + 0.3), [-0.2, 1.36, 0.1], [0.6, 0.78, 0.0], [0.1, -0.2, 1]); right(near(t, S('w2c') - 0.15, E('w2c') + 0.3), [0.02, 1.08, 0.24], [0.2, 0.3, -1], [0.8, 0, 0.3]);
    right(near(t, S('w2d') - 0.1, E('w2d') + 0.15), [-0.16, 1.14, 0.34], [0, 0.9, 0.3], [0.7, 0, 0.7]); right(near(t, S('w2e') - 0.35, E('w2e') + 0.3), [0.16, 1.02, 0.36], [1, 0.1, 0.1], [0, -0.4, -1]); right(near(t, S('w2g') - 0.15, E('w2g') + 0.3), [0.04, 1.06, 0.2], [0.9, 0.2, 0.1], [0.1, 0, -1]);
    turn(S('w3d') + 0.4, S('q2') - 0.2, -38); if (t > S('w3d') + 0.3 && t < S('w2e')) ex = 'shock'; if (t > S('gap')) ex = 'shock'; if (t > FALL - 0.1) { ex = 'shock'; P.head = [12 * ez(t, FALL + 0.1, FALL + 0.5), 0, 0]; }
  } else {
    if (t > S('w3c') - 0.2 && t < S('check')) ex = 'sorry'; if (t > S('w3d') - 0.3 && t < S('q2')) { ex = 'sorry'; P.head = [12, 4, 0]; } if (t > S('w3e') && t < S('q3')) ex = 'tired';
    if (t > S('one') - 0.2) { ex = 'sorry'; P.head = [8, 4, 0]; } if (t > S('hello') - 0.1) { ex = 'warm'; P.head = [2, 6, 0]; } if (t > S('fourth') - 0.2) ex = 'tired'; if (t > S('never') - 0.2) ex = 'warm';
  }
  if (t < E('w3a') + 0.3 && t > 0) P.head[1] = [-8, 0, 8][i];
  P.armR = { ik: R, pole: [-0.5, -0.8, -0.3] }; P.armL = { ik: LH, pole: [0.5, -0.8, -0.3] }; P.aimR = { finger: nrm(fR), palm: nrm(pR) }; P.aimL = { finger: nrm(fL), palm: nrm(pL) };
  P.expr = TALKW[i](t, ex); return P;
}

// ------------------------------------------------------------------ where the case is
const ONRACK = [0, RY + 0.02 + CASE[2] / 2, -L / 2 + 0.25];
function caseAt(t) {
  if (t < UP0) return { p: LAP, r: [-0.06, 0, 0] };
  if (t < JOLT) { const k = ez(t, UP0 + 0.2, UP1), u = ez(t, UP1 - 0.1, ONR), a = [0.12, 1.96, -0.52]; return { p: lerp3(lerp3(LAP, a, k), ONRACK, u), r: [-0.06 - 1.51 * ez(t, UP0 + 0.5, ONR - 0.05), 0, 0] }; }
  const s = t - JOLT, sl = ez(t, JOLT + 0.05, JOLT + 0.55), f = Math.max(0, s - 0.55), y0 = ONRACK[1];                   // it slides, it tips, it goes
  return { p: [0, y0 - 0.5 * 9.8 * f * f * 0.62 - 0.02 * sl, ONRACK[2] + 0.2 * sl + 0.12 * f], r: [-1.57 + 0.35 * ez(t, JOLT + 0.35, JOLT + 0.6) + 1.6 * f, 0, 0.25 * f] };
}

// ------------------------------------------------------------------ pose(ts): everything but the camera
let CAM = null;
const TILT = (t) => 0.12 * ez(t, S('w2d') + 0.4, S('w2d') + 0.8) + 0.42 * clamp(spring(t, E('w2f') + 0.08, { freq: 2.2, damp: 0.4 }), 0, 1.4) + 0.28 * ez(t, S('one') + 1.0, S('one') + 1.6);
const doorU = (t) => (t < TUN2 ? 0 : ez(t, S('back') + 0.05, S('back') + 0.4) * (1 - 0.0 * t));
let LANDT = null;
function pose(ts) {
  applyPose(HO, poseH(ts)); G3.forEach((c, i) => applyPose(c, poseW(i, ts)));
  const c = caseAt(ts); KASE.position.set(...c.p); KASE.rotation.set(...c.r);
  ROOM.open(doorU(ts)); ROOM.lamp.rotation.z = 0.02 * Math.sin(ts * 2.1) + 0.3 * bump(ts, JOLT, DEND + 0.5, 0.2);
  // the second man's moustache: it slips, it slips again, it falls; and he has put it back on upside down
  const off = ts >= FALL; T2.visible = !off || ts >= TUN2; T2.position.set(TA[0], TA[1] + 0.002 - (off ? 0 : 0.014 * TILT(ts)), TA[2] + 0.004); T2.rotation.set(0, 0, ts >= TUN2 ? Math.PI : -TILT(ts)); T2W.visible = off && ts < S('back');
  if (off) { const u = clamp((ts - FALL) / FALLT, 0, 1); if (!LANDT) LANDT = wpos(W2.parts.headJ, TA); const a = LANDT, b = ts >= TUN2 ? [0.02, 0.5, 0.82] : [0.03, 0.72, 0.62]; T2W.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u * u), lerp(a[2], b[2], u)); T2W.rotation.set(ts >= TUN2 ? 0 : -1.3 * u, Math.PI, 0.9 + 1.2 * u); }
  STARS.g.visible = ts < E('nine'); STARS.at(add3(headOf(HO, 0.31), [0, 0, 0]), ts);
  NOTE_.rotation.set(0, 0, 0.03 + 0.008 * Math.sin(ts)); TRAIN.position.set(LINE[0] - 8 + 8.5 * (ts - EXT0), 0, 0);
}
const at_ = (t, fn) => { pose(t); return fn(); };
at_(FALL - 0.001, () => { LANDT = wpos(W2.parts.headJ, TA); });

// ------------------------------------------------------------------ camera. Each shot says what steps out of its way
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6, o = {}) => ({ eye, look: tgt, fov, ap, ...o });
const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const HH_ = at_(S('whoami'), () => headOf(HO, 0.06)), WHD = [0, 1, 2].map((i) => at_(S('w1b') - 0.1, () => headOf(G3[i], 0.06)));
const GW = look([0, 1.42, -2.25], [0, 1.02, 0.95], 48, 0.15, { hide: 'H' });
const WC = WHD.map((h, i) => look([h[0] * 0.8, h[1] + 0.05, h[2] - 1.12], [h[0], h[1] - 0.062, h[2]], 42, 0.4, { hide: 'H' }));
const HC = look([0.06, HH_[1] + 0.05, HH_[2] + 1.35], [0, HH_[1] - 0.11, HH_[2]], 46, 0.4, { hide: 'W' });
const HW = look([0.14, 1.52, 2.05], [0, 1.24, -0.95], 48, 0.15, { hide: 'W' });
const BUMP = look([0.02, HH_[1] + 0.33, HH_[2] + 0.92], [0, HH_[1] - 0.005, HH_[2]], 42, 0.5, { hide: 'W' });
const RACK = look([0.05, 1.5, 0.85], [0, RY + 0.02, -1.1], 46, 0.2, { hide: 'W' });
const SIDE = look([5.0, 1.5, 0.0], [0, 1.1, 0.0], 48, 0.12, { hide: 'D' });
const NOTEC = look([NAT[0], NAT[1] - 0.12, NAT[2] + 2.2], [NAT[0], NAT[1] - 0.12, NAT[2]], 44, 0.05);
const EXTC = look([LINE[0] + 6, 1.8, 30], [LINE[0] - 1, 0.2, 0], 44, 0.02);
const DOORC = look([-0.75, 1.42, 0.0], [1.4, 1.36, 0.0], 46, 0.2, { hide: 'P' });
const W3S = at_(S('ohno'), () => headOf(W3, 0.06)), W3C = look([W3S[0] - 1.06, W3S[1] + 0.02, W3S[2] + 0.42], [W3S[0], W3S[1] - 0.09, W3S[2]], 44, 0.4, { hide: 'P' });
const SHOTS = [
  [0, GW, nudge(GW, 0.02)], [S('w1a') - 0.1, WC[0], nudge(WC[0])], [S('w2a') - 0.15, WC[1], nudge(WC[1])], [S('w3a') - 0.15, WC[2], nudge(WC[2], 0.07)],
  [S('lost') - 0.2, HW, nudge(HW, 0.05)], [WD('lost', 'one') - 0.2, GW, nudge(GW, 0.03)], [WD('lost', 'other') - 0.35, SIDE, nudge(SIDE, 0.04)], [EXT0, EXTC, EXTC],
  [EXT1, HC, nudge(HC)], [S('w1b') - 0.15, WC[0], nudge(WC[0])], [S('w2b') - 0.15, WC[1], nudge(WC[1])], [S('w3b') - 0.15, WC[2], nudge(WC[2])],
  [S('note') - 0.3, HC, nudge(HC)], [S('note2') - 0.2, NOTEC, nudge(NOTEC, 0.06)], [S('w1c') - 0.2, WC[0], nudge(WC[0])], [S('w2c') - 0.15, WC[1], nudge(WC[1], 0.03)], [S('w3c') - 0.15, WC[2], nudge(WC[2])],
  [S('check') - 0.2, HW, nudge(HW, 0.06)], [WD('check', 'so') - 0.15, HC, nudge(HC)], [S('q1') - 0.35, BUMP, nudge(BUMP, 0.06)],
  [S('w1d') - 0.15, WC[0], nudge(WC[0])], [S('w2d') - 0.15, WC[1], nudge(WC[1])], [S('w3d') - 0.25, WC[2], nudge(WC[2], 0.07)], [S('w2e') - 0.45, GW, nudge(GW, 0.03)],
  [S('q2') - 0.25, HC, nudge(HC, 0.03)], [S('w1e') - 0.15, WC[0], nudge(WC[0], 0.03)], [S('w2f') - 0.12, WC[1], nudge(WC[1], 0.05)], [S('w3e') - 0.15, WC[2], nudge(WC[2])], [E('w3e') + 0.15, HC, nudge(HC, 0.05)],
  [S('w1f') - 0.15, WC[0], nudge(WC[0], 0.03)], [S('w2g') - 0.12, WC[1], nudge(WC[1], 0.05)], [S('w3f') - 0.2, WC[2], nudge(WC[2])], [S('chal') - 0.3, GW, nudge(GW, 0.03)], [CH0 + 2.2, HW, nudge(HW, 0.05)], [CH0 + 4.2, GW, nudge(GW, 0.03)],
  [CH1 + 0.1, HC, nudge(HC, 0.05)], [S('top') - 0.3, BUMP, nudge(BUMP, 0.05)], [S('fell') - 0.1, HC, nudge(HC, 0.03)], [S('gap') - 0.2, RACK, nudge(RACK, 0.1)],
  [S('two') - 0.2, GW, nudge(GW, 0.03)], [S('one') - 0.15, WC[2], nudge(WC[2], 0.09)], [S('nobody') - 0.15, HC, nudge(HC, 0.04)], [E('nobody') + 0.12, WC[1], nudge(WC[1], 0.03)],
  [S('hello') - 0.2, HC, nudge(HC, 0.04)], [S('hello2') - 0.15, WC[2], nudge(WC[2], 0.05)], [TUN, SIDE, SIDE], [TUN2, GW, nudge(GW, 0.05)], [S('always') - 0.15, HC, nudge(HC, 0.03)], [S('fourth') - 0.15, WC[2], nudge(WC[2])],
  [S('back') + 0.05, DOORC, nudge(DOORC, 0.04)], [S('what') - 0.15, HC, nudge(HC, 0.04)], [S('never') - 0.15, WC[2], nudge(WC[2])], [UP0, HW, nudge(HW, 0.05)],
  [S('where') - 0.25, HC, nudge(HC, 0.08)], [S('ohno') - 0.3, W3C, nudge(W3C, 0.06)], [JOLT, HW, nudge(HW, 0.04)],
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
const G = { bloom: 0.5, thr: 0.8, expo: 1.1, sat: 1.05, con: 1.06, vig: 0.38, lift: [0.012, 0.01, 0.012], gain: [1.03, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] };
const gradeFor = (t) => (dark(t) ? { ...G, fade: 1, fadeCol: [0, 0, 0] } : G);

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
const VS = Math.round(0.07 * DUR) / DUR;                                       // the hills go by, a whole number of times
function seek(t) {
  const cs = rig.at(t), ext = outside(t), hide = shotAt(t)[1].hide || ''; CAM = cs.eye; pose(t);
  setCam(cs.eye, cs.look, cs.fov);
  ROOM.g.visible = !ext; HO.root.visible = !ext && hide !== 'H'; ROOM.back.visible = hide !== 'H'; ROOM.front.visible = hide !== 'W'; ROOM.side.visible = hide !== 'D'; ROOM.shell.visible = hide === 'D'; KASE.visible = !ext && (hide !== 'H'); if (hide === 'H') STARS.g.visible = false;
  G3.forEach((c, i) => { c.root.visible = !ext && (hide !== 'W' || (i === 2 && upright(t))) && !(i < 2 && t >= TUN2 && hide !== 'P'); }); if (hide === 'W' || ext) T2W.visible = false; TRAIN.visible = ext;
  if (hide === 'P' && t >= S('ohno') - 0.4) { W1.root.visible = W2.root.visible = false; }
  const lit = !(t >= TUN - 0.05 && t < TUN2); setLamps(lit); ROOM.view((t * VS) % 1, t >= TUN && t < TUN2 + 0.2 ? 0.02 : 1);
  env.update(t, [[-1e6, ext ? 'moon' : 'carriage'], [1e6, ext ? 'moon' : 'carriage']], { focus: cs.look, shadowSize: ext ? 26 : clamp(cs.dist * 0.9, 1.5, 6), sunDir: ext ? [-0.3, 0.6, 0.75] : hide === 'H' ? [0.25, 1, -0.75] : [0.3, 1, 0.75] });
  prac.begin();
  if (!ext) {
    prac.put([0, 2.12, 0], '#ffe2b0', 0.95, 3.2, 1.3);
    if (hide === 'H') { prac.put([0, 1.75, -0.75], '#ffdcae', 1.0, 3.0, 1.3); prac.put([-0.9, 1.35, 0.2], '#8aa8e8', 0.35, 1.6, 1.4); prac.put([0.95, 1.9, 0.6], '#ffc070', 0.45, 1.6, 1.4); }
    else if (hide === 'D') { prac.put([1.3, 1.9, -0.7], '#ffdcae', 0.75, 2.6, 1.3); prac.put([1.3, 1.9, 0.7], '#ffdcae', 0.75, 2.6, 1.3); }
    else if (hide === 'P') { prac.put([1.55, 2.1, 0], '#ffd090', 0.9, 2.2, 1.3); if (t > S('ohno') - 0.4) prac.put([-0.7, 1.7, 0.3], '#ffe0b8', 0.75, 2.4, 1.3); else prac.put([0.35, 1.8, 0.2], '#ffe0b8', 0.8, 2.2, 1.3); }
    else { prac.put([0.1, 1.8, 0.55], '#ffdcae', 1.0, 3.0, 1.3); prac.put([-0.9, 1.35, -0.3], '#8aa8e8', 0.35, 1.6, 1.4); prac.put([0.3, 2.28, -0.65], '#ffd8a0', 0.55, 1.5, 1.4); }
  }
  prac.end();
  if (ext) setRim(camera, [-0.4, 0.7, -0.6], '#9ab8ff', 0.4); else setRim(camera, [-0.4, 0.5, -0.75], '#ffb878', 0.6);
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

const topHidden = (t) => t < S('whoami') - 0.2 || dark(t);
function drawTop(t) {
  if (topHidden(t)) return;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.12); gr.addColorStop(0, 'rgba(6,6,12,0.78)'); gr.addColorStop(0.6, 'rgba(6,6,12,0.5)'); gr.addColorStop(1, 'rgba(6,6,12,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.12);
  const now = t >= JOLT - 0.6, m = mins(t), hot = now || m <= 1, a = 'NEXT STOP', b = now ? 'NOW' : `${m} MIN`, y = H * 0.05, fr = hot ? 1 + 0.05 * Math.sin(t * 9) : 1;
  g.save(); g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = font(800, 44); g.letterSpacing = `${3 * SCALE}px`; const wa = g.measureText(a).width; g.letterSpacing = '0px'; g.font = font(800, 60); const wb = g.measureText('9 MIN').width, pad = 24 * SCALE, gap = 40 * SCALE, w = wa + gap + wb + 2 * pad, x = W / 2 - w / 2;
  g.font = font(800, 44); g.letterSpacing = `${3 * SCALE}px`; g.fillStyle = '#ffffff'; g.fillText(a, x, y + 2 * SCALE); g.letterSpacing = '0px';
  g.translate(x + wa + gap + pad + wb / 2, y); g.scale(fr, fr); g.fillStyle = hot ? '#d8242a' : 'rgba(20,18,26,0.92)'; g.strokeStyle = hot ? '#ffb0a0' : '#ffd23e'; g.lineWidth = 4 * SCALE; g.beginPath(); g.roundRect(-wb / 2 - pad, -42 * SCALE, wb + 2 * pad, 84 * SCALE, 16 * SCALE); g.fill(); g.stroke(); g.fillStyle = hot ? '#ffffff' : '#ffd23e'; g.font = font(800, 60); g.textAlign = 'center'; g.fillText(b, 0, 4 * SCALE); g.restore();
}

// captions: who is talking (a pill), then up to four words
const HOT = /^(watson|memory|friend|rob|nine|who|great|finest|eleven|note|case|nobody|me|careful|answers|watch|head|slipped|behind|sorry|admits|violin|beautifully|angel|moved|friends|brothers|die|today|which|side|back|top|fell|gap|size|wonderful|dropped|pretend|run|always|fourth|forget|told|safe|where|no|holmes)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', watson: 'Watson', doctor: 'Doctor', england: 'England', i: 'I', "i'm": "I'm" };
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
const CAP_Y = (t) => H * (shotAt(t)[1] === RACK ? 0.62 : 0.8);   // over the rack shot he is at the bottom
const PG = '#8ee86a';
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], w1: ['WATSON 1', '#ffa878', 'rgba(44,14,8,0.9)', '#2a0c04'], w2: ['WATSON 2', '#cfa4ff', 'rgba(28,10,44,0.9)', '#1c0830'], w3: ['WATSON 3', '#a8dc98', 'rgba(12,32,12,0.9)', '#0a200a'] };
function drawCaption(t) {
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (!L) return;
  const sp0 = SPK[L.who], sp = sp0 && L.who === 'w3' && t >= REVEAL ? ['WATSON', ...sp0.slice(1)] : sp0;
  const y = CAP_Y(t);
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
  const tint = '#ffffff';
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
const HOOK = [[1.3, S('lost') - 0.25, ['Two of them', 'are lying.'], '#ff6a5a', 'lying.', 0.07], [CH0 - 1.7, CH1, ['Which one', 'is Watson?'], BR, 'Watson?', 0.125]];
function drawHook(t, measure = false) {
  const R_ = [];
  for (const [a, b, ls, col, hot, yy] of HOOK) {
    if (t < a || t >= b) continue;
    const k = Math.min(spring(t, a, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, b - 0.2, b));
    g.save(); g.font = font(800, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const y0 = H * yy;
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
  if (dark(t)) return 0;
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), KASE.position.toArray(), wpos(TRAIN, [0, 1, 0])]; for (const c of G3) ps.push(headOf(c, 0), wpos(c.parts.armR.hand)); if (T2W.visible) ps.push(T2W.position.toArray());
    const d = Math.max(0.2, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(toScreen);
  };
  const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2));
  let m = 0; const on = (p) => p[0] > -0.2 * W && p[0] < 1.2 * W && p[1] > -0.15 * H && p[1] < 1.15 * H; // only what can be seen
  for (let i = 0; i < Math.min(a.length, b.length); i++) if ((on(a[i]) || on(b[i])) && Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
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
  drawTop(t); drawClue(t);
  drawHook(t); drawLids(t); if (!dark(t)) drawCaption(t);
}

// ---- numbers on the men, and his eyelids
function plate(x, y, s_, col, k, size = 56) { g.save(); g.translate(x, y); g.scale(k, k); g.font = font(800, size); g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s_).width / 2 + 30 * SCALE, h = size * 0.82 * SCALE; g.fillStyle = col; g.strokeStyle = '#14131a'; g.lineWidth = 7 * SCALE; g.beginPath(); g.roundRect(-w, -h, 2 * w, 2 * h, 18 * SCALE); g.fill(); g.stroke(); g.fillStyle = '#17131a'; g.fillText(s_, 0, 4 * SCALE); g.restore(); }
const NC = ['#ffa878', '#cfa4ff', '#a8dc98'];
const pop = (t, t0, m = 1.15) => Math.min(spring(t, t0, { freq: 3.6, damp: 0.55 }), m);
function drawClue(t) {
  if (dark(t)) return;
  if (t >= S('chal') && t < CH1 + 0.1 && shotAt(t)[1] === GW) G3.forEach((c, i) => { const [x, y] = toScreen(add3(headOf(c, 0.06), [0, -0.44, -0.12])), k = pop(t, S('chal') + 0.1 + i * 0.16, 1.2); if (k > 0.01) plate(x, y, String(i + 1), NC[i], k, 84); });
  if (t >= S('gap') + 0.35 && t < S('two') - 0.2) { const c = [ONRACK[0], RY + 0.13, -1.09], hw = 0.27, a = toScreen([c[0] - hw, c[1] + 0.13, c[2]]), b = toScreen([c[0] + hw, c[1] - 0.1, c[2]]), k = pop(t, S('gap') + 0.35, 1.06); g.save(); g.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); g.scale(k, k); g.strokeStyle = '#ffd23e'; g.lineWidth = 10 * SCALE; g.setLineDash([34 * SCALE, 20 * SCALE]); g.lineDashOffset = -t * 60 * SCALE; g.beginPath(); g.roundRect(-(b[0] - a[0]) / 2, -(b[1] - a[1]) / 2, b[0] - a[0], b[1] - a[1], 18 * SCALE); g.stroke(); g.restore(); }
}
function drawLids(t) {                                                             // he wakes: open, a blink, open
  if (t >= 1.45) return;
  const o = clamp(0.5 * ez(t, WAKE, WAKE + 0.32) - 0.38 * ez(t, WAKE + 0.36, WAKE + 0.52) + 0.88 * ez(t, WAKE + 0.56, WAKE + 1.05), 0, 1), h = H * 0.62 * o; g.save(); g.fillStyle = '#000'; g.shadowColor = '#000'; g.shadowBlur = 50 * SCALE;
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(-W, s < 0 ? -H : 2 * H); g.lineTo(-W, H / 2); g.lineTo(-W * 0.1, H / 2); g.quadraticCurveTo(W / 2, H / 2 + s * h * 2, W * 1.1, H / 2); g.lineTo(2 * W, H / 2); g.lineTo(2 * W, s < 0 ? -H : 2 * H); if (o < 0.999) g.fill(); }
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
  if (dark(t) || outside(t)) return o;
  for (const [n, c] of [['holmes', HO], ['w1', W1], ['w2', W2], ['w3', W3]]) { if (!c.root.visible) continue; const hb = boxAt(headOf(c, 0.095), 0.12); if (hb) o.push([n, hb]); }
  return o;
};
function textRects(t) {
  const R = [];
  seek(t);
  const w = 640 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.05 - 50 * SCALE, W / 2 + w / 2, H * 0.05 + 50 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(t); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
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
const THUMB_T = +(q.get('thumbT') || S('chal') + 0.9);
function thumb() {
  const t = THUMB_T;
  renderView(t, 1);
  g.globalCompositeOperation = 'copy'; g.drawImage(renderer.domElement, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,1)'; g.globalCompositeOperation = 'destination-over'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  seek(t);
  const gr = g.createLinearGradient(0, 0, 0, H * 0.32); gr.addColorStop(0, 'rgba(6,8,14,0.92)'); gr.addColorStop(0.7, 'rgba(6,8,14,0.6)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.32);
  G3.forEach((c, i) => { const [x, y] = toScreen(add3(headOf(c, 0.06), [0, -0.44, -0.12])); plate(x, y, String(i + 1), NC[i], 1.15, 100); });
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#06080c'; g.lineWidth = 18 * SCALE;
  g.font = font(800, 176); g.strokeText('THREE', W / 2, H * 0.08); g.fillStyle = '#ffffff'; g.fillText('THREE', W / 2, H * 0.08); g.font = font(800, 176); g.strokeText('WATSONS', W / 2, H * 0.17); g.fillStyle = '#ffd23e'; g.fillText('WATSONS', W / 2, H * 0.17);
  g.font = font(800, 84); g.lineWidth = 16 * SCALE; for (const [k, s_] of ['TWO OF THEM', 'ARE LYING'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 98 * SCALE); g.fillStyle = k === 1 ? '#ff6a5a' : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 98 * SCALE); }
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
  cues: { WAKE, EXT0, EXT1, CH0, CH1, FALL, FALLT, TUN, TUN2, UP0, UP1, ONR, JOLT, DEND, REVEAL, DUR, CUTS },
};
window.__dbg = { seek, pose, HO, G3, wpos, headOf, T, TE, rig, camera, THREE, scene, faceCheck, faceBoxes, W1, W2, W3, KASE, toScreen, caseAt };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
