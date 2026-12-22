// THE SAME NIGHT, episode 1: See You at Eleven.
// Every frame is seek(t), a pure function of time. Holmes is murdered at midnight, and then it's eleven again. Three guests
// stand behind his chair and say the same words each night, except that on the third night one of them doesn't.
// Night boundaries are D1..D4 (black, then the clock). Midnight on the fourth night cuts to frame one.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, hash, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildRoom, buildIrisStand, BACK } from '../s3e4/lib/sets_221b.js';
import { buildHolmesCast, buildPerson, applyPose, walkParts } from '../film/lib/cast.js';
import { addGown, addPlume } from '../s3e2/lib/sets_hall.js';
import { buildTallClock, buildChandelier, buildTrap, buildCup, buildSaucer, buildStream, buildPlant, buildSaucepan, buildSpecs, buildTable, FACE_Y } from './lib/props.js';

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
PRESETS.late = { ...PRESETS.overcast, top: C_('#1c2030'), hor: C_('#3a3e50'), sun: C_('#ffd8a8'), sunI: 0.42, hemiS: C_('#c8c4d8'), hemiG: C_('#5a4438'), hemiI: 0.72, fog: C_('#2a2830'), fogN: 14, fogF: 60, night: 0, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false;
const room = buildRoom(scene); room.clock[0].parent.visible = false; room.rain.visible = false;
const X0 = -0.9;                                                           // the fireplace, and everything lined up on it
const CHAIR = room.R.children.find((o) => o.isGroup && Math.abs(o.position.x - 0.55) < 1e-6 && Math.abs(o.position.z + 1.85) < 1e-6);
{ const b = room.R.children.find((o) => o.isGroup && Math.abs(o.position.x + 2.35) < 1e-6 && Math.abs(o.position.z + 1.55) < 1e-6); b.position.set(X0 - 1.95, 0, -0.9); }
const CC = [X0, 0, -0.35], CC2 = [X0 + 0.98, 0, 0.02];                      // where he sits; where he thinks he'll be safe
const TC = [X0, 0, 0.5], TH = 0.62, TR = 0.4; buildTable(scene, TC, TH, TR);
const CUPAT = [X0 - 0.17, TH + 0.012, 0.24]; buildSaucer(scene, [CUPAT[0], TH, CUPAT[2]]); const CUP = buildCup(scene), STREAM = buildStream(scene);
const IRIS_AT = [X0 + 0.17, TH, 0.44];
const stand = buildIrisStand(scene); stand.g.position.set(...IRIS_AT); stand.g.scale.setScalar(1.5);
const LENS = stand.j;
const CLK = [X0 + 1.32, 0, BACK + 0.24], TALL = buildTallClock(scene, CLK);
const CHY = 2.38, CHAN = buildChandelier(scene);
const TRAP = buildTrap(scene, [CC2[0], 0, CC2[2] + 0.05]);
const PLP = [X0 - 0.72, 0, -0.02], PLANT = buildPlant(scene, PLP);

// ------------------------------------------------------------------ cast
const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  proud: { eye: [4.0, 2.2], brow: [[22, 0], [22, 0]], mouth: 'smirk' },
  think: { eye: [4.0, 3.4], brow: [[13, 7], [20, 0]], mouth: 'line' },
  hard: { eye: [4.0, 3.2], brow: [[12, 8], [12, 8]], mouth: 'line' },
  caught: { eye: [4.9, 6.0], brow: [[25, -3], [25, -3]], mouth: 'line' },
  sick: { eye: [3.0, 1.0], brow: [[13, -8], [13, -8]], mouth: 'line' },
});
const PAN = buildSaucepan(HO.parts.headJ, [0, 0.2, 0]); PAN.rotation.z = -0.06;
const oF = { name: 'finch', h: 0.97, belly: 0.92, skin: '#eac6a8', hair: '#8a7a68', hairStyle: 'bald', style: 'suit', top: '#6e6552', pants: '#4e483c', tie: '#3a6a5a', browColor: '#6a5c4c', glasses: true };
const CO = buildPerson({ name: 'colonel', h: 1.04, belly: 1.36, skin: '#e8a888', hair: '#d4d0c8', hairStyle: 'short', style: 'suit', top: '#a02a2e', pants: '#22263a', tie: '#e0b848', mustache: true, browColor: '#c8c4bc' });
const CT = buildPerson({ name: 'countess', h: 1.0, skin: '#f2d0b8', hair: '#2a2028', hairStyle: 'bun', top: '#4a2a86', lipstick: true, browColor: '#2a2028' }); addGown(CT, '#4a2a86'); addPlume(CT, '#f4f0ea', '#d8b040');
const FI = buildPerson(oF); const G3 = [CO, CT, FI]; G3.forEach((c) => scene.add(c.root));
for (const c of G3) Object.assign(c.exprs, {
  calm: { eye: [4.0, 4.4], brow: [17, 1, 17, 1], mouth: 'flat' }, meek: { eye: [3.8, 4.2], brow: [20, -6, 20, -6], mouth: 'smile' }, haughty: { eye: [4.0, 2.6], brow: [21, 2, 23, -1], mouth: 'flat' }, gruff: { eye: [3.8, 3.4], brow: [13, 8, 13, 8], mouth: 'flat' },
  shock: { eye: [4.6, 5.8], brow: [24, -3, 24, -3], mouth: 'flat' }, cold: { eye: [3.8, 3.0], brow: [15, 3, 15, 3], mouth: 'flat' }, wolf: { eye: [3.8, 3.2], brow: [14, 7, 14, 7], mouth: 'smirk' }, up: { eye: [3.8, 4.8], brow: [22, 0, 22, 0], mouth: 'flat' },
});
const SPECS = buildSpecs(FI.parts.armR.hand); SPECS.position.set(0.0, -0.1, 0.02);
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
const BLK = 0.5;                                                           // how long the dark lasts
const D1 = E('almonds') + 0.75, M2 = S('alive') - 0.12, D2 = E('alive') + 1.2, D3 = E('safe') + 1.05, D4 = E('eleven') + 0.75;
const NIGHT = (t) => (t < D1 ? 1 : t < D2 ? 2 : t < D3 ? 3 : 4);
const BORN = [0, 0, D1 + BLK, D2 + BLK, D3 + BLK], MID = [0, D1, M2, D3, D4];
const dark = (t) => (t >= D1 && t < D1 + BLK) || (t >= D2 && t < D2 + BLK) || (t >= D3 && t < D3 + BLK) || t >= D4;
const wall = (t) => { const n = NIGHT(t), m = MID[n], b = BORN[n]; if (t >= m) return 43200 + (n === 2 ? t - m : 0); if (t > m - 10 || n === 1) return 43200 - (m - t); const u = clamp((t - b - 1.6) / (m - 10 - b - 1.6), 0, 1); return 39600 + u * 3590; };
const TOPIN = E('cold') + 0.1;
const LOOK3 = E('ten') + 0.2, LK = [LOOK3, LOOK3 + 1.05, LOOK3 + 2.1];      // the three of them, a second each
const SIP0 = E('toast') + 0.1, SIP1 = SIP0 + 0.7;
const POUR0 = S('notea') + 0.5, POUR1 = POUR0 + 1.35, WILT0 = POUR0 + 0.75;
const FALL2 = D2 - 0.4, MOVE0 = S('moved') + 0.35, MOVE1 = MOVE0 + 1.15, PANT = S('moved') + 1.75, FALL3 = D3 - 0.62;
const CH0 = E('else') + 0.2, CH1 = CH0 + 6.1;                              // who else remembers?
const LEAN = E('yet') + 0.5, UNST = LEAN + 0.75, SPEC0 = UNST + 0.25, SPEC1 = SPEC0 + 0.4;
const SCORE_T = 1e6;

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
const talkH = talker(HO, 'holmes'), TALKG = [talker(CO, 'colonel'), talker(CT, 'countess'), talker(FI, 'finch')];

// ------------------------------------------------------------------ Holmes in the chair
const sit = (pos, yaw) => ({ pos, yaw, seat: 0.43, hipL: [-84, 0, 8], hipR: [-84, 0, -8], kneeL: 80, kneeR: 84, ankleL: -4, ankleR: 0, chest: [4, 0, 0], head: [2, 0, 0] });
const near = (t, a, b, r = 0.25) => bump(t, a, b, r);
function chairAt(t) { const n = NIGHT(t); if (n !== 3) return { p: CC, y: 0 }; const u = ez(t, MOVE0, MOVE1), hop = Math.abs(Math.sin(u * Math.PI * 4)) * 0.03 * (u < 1 ? 1 : 0), dt = Math.max(0, t - FALL3 - 0.16); return { p: lerp3(CC, CC2, u), y: hop - 4.9 * dt * dt * 1.25 }; }
const HOLD = (t) => { const n = NIGHT(t); return n === 1 ? near(t, SIP0 - 0.45, D1 - 0.12, 0.3) : n === 2 ? near(t, POUR0 - 0.55, POUR1 + 0.45, 0.35) : 0; };
function poseH(t) {
  const n = NIGHT(t), c = chairAt(t), P = sit([c.p[0], 0, c.p[2]], 0); P.seat += c.y; P.pos = [c.p[0], 0, c.p[2]]; P.chest = [4 + 0.6 * Math.sin(t * 1.3), 0, 0];
  let R = [-0.4, 0.78, 0.3], L = [0.4, 0.78, 0.3], hd = [2, 0, 0], ex = 'flat';
  P.aimR = { finger: nrm([0, -0.25, 1]), palm: [0, -1, 0] }; P.aimL = { finger: nrm([0, -0.25, 1]), palm: [0, -1, 0] };
  const cupL = [CUPAT[0] - CC[0] - 0.055, CUPAT[1] + 0.05, CUPAT[2] - CC[2] - 0.07];
  if (n === 1) {
    const k = ez(t, SIP0 - 0.45, SIP0 - 0.12), m = ez(t, SIP0, SIP1); R = lerp3(lerp3(R, cupL, k), [-0.12, 1.2, 0.2], m); if (k > 0.05) P.aimR = { finger: nrm(lerp3([0, -0.25, 1], [0.7, 0.3, 0.5], k)), palm: nrm(lerp3([0, -1, 0], [0.6, 0, 0.2], k)) };
    hd[0] = 2 - 8 * near(t, SIP1 - 0.1, SIP1 + 0.55, 0.2); ex = t > S('almonds') - 0.35 ? 'think' : t > SIP0 ? 'proud' : 'flat'; if (t < LK[0]) hd[1] = 3 * Math.sin(t * 0.8);
    const s = ez(t, D1 - 0.42, D1, ease.quadIn); if (t > E('almonds') + 0.05) ex = 'caught'; if (s > 0.01) { ex = 'sick'; P.chest[0] += 34 * s; hd = [22 * s, 0, 8 * s]; R = lerp3(R, [-0.42, 0.62, 0.3], s); }
  }
  if (n === 2) {
    if (t < S('asleep') + 0.4) { ex = 'caught'; hd = [2, 14 * Math.sin((t - S('dead')) * 5) * near(t, S('dead') - 0.3, S('dead') + 0.5, 0.2), 0]; const k = near(t, S('dead') - 0.2, S('asleep') + 0.2, 0.3); R = lerp3(R, [-0.02, 1.02, 0.2], k); if (k > 0.05) P.aimR = { finger: nrm(lerp3([0, -0.25, 1], [1, 0.3, 0.1], k)), palm: nrm(lerp3([0, -1, 0], [0, 0, -1], k)) }; }
    if (t > S('w2') && t < S('wastea')) { ex = 'think'; hd = [2, -20 + 30 * ez(t, S('k2'), S('f2')), 0]; } if (t > S('wastea') - 0.2) { ex = 'hard'; hd = [4, 0, 0]; }
    const k = HOLD(t), over = near(t, POUR0 - 0.15, POUR1 + 0.1, 0.3); R = lerp3(lerp3(R, cupL, k), [-0.55, 0.98, 0.24], over); if (k > 0.05) P.aimR = { finger: nrm(lerp3([0, -0.25, 1], [-0.75, 0.1, 0.6], k)), palm: nrm(lerp3([0, -1, 0], [0.4, 0, -0.6], k)) }; hd[1] = lerp(hd[1], -34, over); if (over > 0.3) { ex = 'proud'; P.chest[1] = -8 * over; }
    if (t > M2 - 0.1) { ex = 'proud'; hd = [0, 0, 0]; } if (t > E('alive') + 0.4) { const u = ez(t, E('alive') + 0.4, E('alive') + 0.75); ex = 'caught'; hd = [-24 * u, 0, 0]; }
  }
  if (n === 3) {
    ex = 'hard'; if (t > S('w3') && t < S('told')) { ex = 'think'; hd = [2, -20 + 30 * ez(t, S('k3'), S('f3')), 0]; if (t > S('f3') + 0.5) hd = [-22 * ez(t, S('f3') + 0.5, S('f3') + 1.1), 4, 0]; } // he's looking at the chandelier. He misses it.
    if (t >= S('told') - 0.15 && t < S('moved')) { hd = [7, 13, 0]; ex = 'hard'; }
    const m = near(t, MOVE0 - 0.2, MOVE1 + 0.1, 0.2); if (m > 0) { P.chest[0] += 8 * m; ex = 'hard'; }
    const p = near(t, PANT - 0.4, PANT + 0.75, 0.3); R = lerp3(R, [-0.2, 1.43, 0.1], p); L = lerp3(L, [0.2, 1.43, 0.1], p); if (p > 0.05) { P.aimR = { finger: nrm(lerp3([0, -0.25, 1], [0.35, 0.9, 0], p)), palm: nrm(lerp3([0, -1, 0], [0.9, -0.2, 0], p)) }; P.aimL = { finger: nrm(lerp3([0, -0.25, 1], [-0.35, 0.9, 0], p)), palm: nrm(lerp3([0, -1, 0], [-0.9, -0.2, 0], p)) }; }
    if (t > PANT) { ex = 'proud'; hd = [0, 0, 0]; } if (t > FALL3) { ex = 'caught'; hd = [8 * ez(t, FALL3, FALL3 + 0.12), 0, 0]; const f = ez(t, FALL3 + 0.16, FALL3 + 0.4); R = lerp3(R, [-0.5, 1.5, 0.1], f); L = lerp3(L, [0.5, 1.5, 0.1], f); }
  }
  if (n === 4) {
    ex = 'hard'; if (t > S('nobody') - 0.2 && t < S('else')) { ex = 'think'; const k = near(t, S('nobody'), E('nobody'), 0.35); R = lerp3(R, [-0.08, 1.05, 0.22], k); P.aimR = { finger: nrm(lerp3([0, -0.25, 1], [0.3, 0.9, 0.1], k)), palm: nrm(lerp3([0, -1, 0], [0.5, 0, -0.6], k)) }; }
    if (t > S('e1') - 0.2) hd = [3, 8 * Math.sin((t - S('e1')) * 0.9), 0]; if (t > S('e4') - 0.2) hd = [3, 0, 0]; if (t > S('yet') - 0.2) { ex = 'proud'; hd = [2, 26 * ez(t, S('yet') + 0.6, S('yet') + 1.2), 0]; } if (t > LEAN + 0.6) ex = 'flat'; if (t > S('h3') - 0.2) hd = [2, 22, 0]; if (t > E('f4a') + 0.3) ex = 'caught';
  }
  P.armR = { ik: R, pole: [-0.9, -0.5, -0.3] }; P.armL = { ik: L, pole: [0.9, -0.5, -0.3] }; P.head = hd; P.expr = talkH(t, ex); return P;
}

// ------------------------------------------------------------------ three guests, standing behind him
const GX = [X0 - 0.6, X0, X0 + 0.6], GZ = -1.32;
function poseG(i, t) {
  const n = NIGHT(t), P = { pos: [GX[i], 0, GZ - (i === 1 ? 0.06 : 0)], yaw: [8, 0, -8][i], chest: [2 + 0.7 * Math.sin(t * 1.1 + i * 2), 0, 0], head: [6, 0, 1.2 * Math.sin(t * 0.7 + i)] };
  let ex = ['gruff', 'haughty', 'meek'][i], R = [-0.2, 1.0, 0.17], L = [0.2, 1.0, 0.17];
  if (i === 0) { R = [-0.27, 0.98, 0.0]; L = [0.27, 0.98, 0.0]; if (n === 1) { const k = near(t, S('toast') - 0.3, E('toast') + 0.4, 0.3); R = lerp3(R, [-0.2, 1.42, 0.3], k); } }
  if (i === 1) { R = [-0.05, 1.1, 0.2]; L = [0.07, 1.08, 0.21]; P.aimR = { finger: nrm([0.9, -0.1, 0.3]), palm: [0, -0.2, -1] }; P.aimL = { finger: nrm([-0.9, -0.1, 0.3]), palm: [0, -0.2, -1] }; if (t > S('k2') - 0.2 && t < E('k2') + 0.3 || t > S('k3') - 0.2 && t < E('k3') + 0.3) P.head[1] = 26; }
  if (i === 2) {
    // he stoops, until he doesn't. And he always looks where it's going to come from.
    const st = 1 - ez(t, UNST, UNST + 0.5) * (n === 4 ? 1 : 0); P.chest[0] += 11 * st; P.head[0] = 6 - 9 * st - 2 * (1 - st); R = lerp3([-0.24, 1.0, 0.05], [-0.06, 1.06, 0.2], st); L = lerp3([0.24, 1.0, 0.05], [0.06, 1.05, 0.2], st);
    if (st > 0.5) { P.aimR = { finger: nrm([0.7, -0.3, 0.5]), palm: [0, -0.3, -1] }; P.aimL = { finger: nrm([-0.7, -0.3, 0.5]), palm: [0, -0.3, -1] }; }
    if (n === 1) { const k = near(t, SIP0 + 0.2, D1, 0.3); P.head = [P.head[0] + 5 * k, -14 * k, 0]; }
    if (n === 2) { const k = near(t, E('alive') - 0.3, E('alive') + 0.6, 0.18); P.head = [P.head[0] - 24 * k, -8 * k, 0]; if (k > 0.4) ex = 'up'; if (t > POUR0 && t < POUR1 + 0.6) ex = 'cold'; }
    if (n === 3) { const k = ez(t, PANT + 0.6, PANT + 1.2); P.pos[0] -= 0.12 * k; P.head = [P.head[0] + 14 * k, 18 * k, 0]; }
    if (n === 4 && t > SPEC0 - 0.3) { const k = near(t, SPEC0 - 0.3, SPEC1 + 0.45, 0.28); R = lerp3(R, [-0.06, 1.55, 0.2], k); if (k > 0.05) P.aimR = { finger: nrm(lerp3([0, -1, 0.1], [0.4, 0.9, 0.05], k)), palm: nrm(lerp3([1, 0, 0], [0.3, 0, -1], k)) }; }
    if (n === 4 && t > UNST) { ex = 'cold'; if (t > S('f4a') - 0.1) ex = 'wolf'; if (t > S('hund')) P.head[2] = 4 * ez(t, S('hund'), S('hund') + 1); P.head[1] = -12 * (1 - ez(t, S('many') - 0.4, S('many'))); }
  } else if (n === 4 && t > LEAN) { const k = ez(t, LEAN, LEAN + 0.9), s = i === 0 ? -1 : -1; P.pos[0] += (i === 0 ? -0.12 : -0.14) * k; P.chest[2] = -s * 7 * k; P.head = [4, 24 * k, 0]; ex = 'shock'; }
  P.armR = { ik: R, pole: [-0.9, -0.5, -0.4] }; P.armL = { ik: L, pole: [0.9, -0.5, -0.4] }; P.expr = TALKG[i](t, ex); return P;
}

// ------------------------------------------------------------------ Iris: how wide, where she looks
function irisRing(t) { const lv = venv('iris', t); let k = 0.5 + 0.3 * lv; for (const d of [D1, D2, D3]) k += 0.45 * bump(t, d - 0.5, d, 0.12); k += 0.4 * bump(t, S('fb') + 0.6, S('yet'), 0.2) + 0.45 * bump(t, UNST, D4, 0.3); return [clamp(k, 0, 1), clamp(0.6 + 0.4 * lv, 0, 1.2)]; }

// ------------------------------------------------------------------ pose(ts): everything but the camera
let CAM = null;
function pose(ts) {
  const n = NIGHT(ts), P = poseH(ts), c = chairAt(ts);
  oF.glasses = !(n === 4 && ts > (SPEC0 + SPEC1) / 2); if (FI._g !== oF.glasses) { FI._g = oF.glasses; FI.expression = ''; } SPECS.visible = !oF.glasses;
  applyPose(HO, P); G3.forEach((g_, i) => applyPose(g_, poseG(i, ts)));
  CHAIR.position.set(c.p[0], c.y, c.p[2]); CHAIR.rotation.y = 0;
  PAN.visible = n === 3 && ts >= PANT - 0.02; PAN.position.y = 0.2 + 0.5 * (1 - ez(ts, PANT, PANT + 0.16, ease.quadIn));
  // the chandelier: over the chair, wherever the chair is supposed to be
  const dt = n === 2 ? Math.max(0, ts - FALL2) : 0; CHAN.g.position.set(CC[0], CHY - 5.6 * dt * dt - 0.3 * dt, CC[2] + 0.03); CHAN.g.rotation.z = 0.012 * Math.sin(ts * 1.4) + 0.05 * bump(ts, D2 - 0.95, FALL2, 0.1) * Math.sin(ts * 34) * (n === 2 ? 1 : 0); CHAN.fl.forEach((f, i) => { f.scale.y = 0.028 * (1 + 0.18 * Math.sin(ts * 11 + i * 2.3)); });
  TRAP.open(n === 3 ? ez(ts, FALL3, FALL3 + 0.13) : n === 4 ? bump(ts, WD('list', 'floor') + 0.05, WD('list', 'whatever') - 0.25, 0.1) : 0);
  // the cup
  const h = HOLD(ts), hp = wpos(HO.parts.armR.hand, [0, -0.085, 0.0]); let cp = lerp3(CUPAT, add3(hp, [0.03, -0.02, 0.03]), h > 0.92 ? 1 : 0), tilt = 0;
  if (h <= 0.92 && h > 0) cp = lerp3(CUPAT, add3(hp, [0.03, -0.02, 0.03]), clamp((h - 0.5) / 0.42, 0, 1)); if (n === 1 && ts > D1 - 0.42) { const u = ts - D1 + 0.42; cp = [X0 - 0.1, 1.12 - 4.9 * u * u, 0.02]; tilt = 5 * u; }
  const pr = n === 2 ? bump(ts, POUR0, POUR1, 0.22) : 0; tilt += 1.75 * pr - (n === 1 ? 0.5 * bump(ts, SIP1 - 0.05, SIP1 + 0.6, 0.2) : 0); CUP.g.position.set(...cp); CUP.g.rotation.set(n === 1 ? -tilt : 0, 0, n === 2 ? tilt : 0); CUP.tea.visible = !(n === 2 && ts > POUR1 - 0.25);
  STREAM.visible = n === 2 && ts > POUR0 + 0.17 && ts < POUR1 - 0.15; if (STREAM.visible) { const y1 = cp[1] + 0.02, y0 = 0.62; STREAM.position.set(cp[0] - 0.052, (y0 + y1) / 2, cp[2]); STREAM.scale.y = Math.max(0.01, y1 - y0); }
  PLANT.wilt(n === 2 ? ez(ts, WILT0, WILT0 + 0.85) : 0, n === 2 ? 0.05 * bump(ts, WILT0 - 0.2, WILT0 + 0.4, 0.1) : 0);
  TALL.set(wall(ts), ts);
  const [rk, rg] = irisRing(ts), sw = wpos(stand.sw), tgt = n === 4 && ts > S('fb') ? headOf(FI, 0.1) : headOf(HO, 0), dT = nrm(sub3(tgt, sw)), dC = CAM ? nrm(sub3(CAM, sw)) : dT, d = nrm(lerp3(dT, dC, 0.72));
  stand.aim(Math.atan2(d[0], d[2]), Math.atan2(-d[1], Math.hypot(d[0], d[2]))); stand.at(rk, rg);
}
const at_ = (t, fn) => { pose(t); return fn(); };
const LENS_W = () => wpos(LENS);

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6, o = {}) => ({ eye, look: tgt, fov, ap, ...o });
const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const X = (x, y, z) => [X0 + x, y, z];
const LW0 = at_(20, LENS_W), GH = [0, 1, 2].map((i) => at_(20, () => headOf(G3[i], 0.06))), FH4 = at_(S('hund'), () => headOf(FI, 0.06));
const WIDE = look(X(0.12, 1.56, 3.05), X(0.06, 1.3, -0.6), 53, 0.15);
const HC = look(X(0.1, 1.36, 1.1), X(0.0, 1.2, -0.35), 50, 0.5);
const GC = GH.map((h, i) => look([h[0] + [0.1, 0.04, -0.1][i], h[1] + 0.02, h[2] + 1.18], [h[0], h[1] - 0.09, h[2]], 45, 0.5));
const FINC = look([FH4[0] - 0.1, FH4[1] - 0.02, FH4[2] + 1.12], [FH4[0], FH4[1] - 0.08, FH4[2]], 44, 0.5);
const ICU = look([LW0[0] - 0.04, LW0[1] + 0.09, LW0[2] + 0.7], [LW0[0], LW0[1] - 0.01, LW0[2]], 40, 1.0);
const CLKC = look([CLK[0] - 0.06, FACE_Y + 0.02, CLK[2] + 1.45], [CLK[0], FACE_Y - 0.02, CLK[2]], 40, 0.3);
const POURC = look(X(-0.24, 1.46, 1.8), X(-0.34, 1.13, -0.15), 51, 0.4);
const TALLC = look(X(0.14, 1.02, 2.7), X(0.03, 1.62, -0.4), 57, 0.15);
const SAFEW = look(X(0.72, 1.62, 3.1), X(0.62, 0.98, -0.2), 55, 0.15);
const SAFEC = look(X(0.98 + 0.06, 1.42, 1.62), X(0.98, 1.28, 0.02), 50, 0.5);
const LINE = look(X(0.0, 1.74, 1.55), X(0.0, 1.42, -1.32), 55, 0.15);
const CUPC = look([CUPAT[0] + 0.05, 0.98, CUPAT[2] + 0.62], [CUPAT[0], 0.67, CUPAT[2]], 40, 0.6), CHANC = look(X(0.1, 1.5, 1.2), X(0.0, 2.36, -0.32), 52, 0.3), FLOORC = look(X(0.98, 1.5, 1.7), X(0.98, 0.0, 0.05), 52, 0.2);
const LT = (w) => WD('list', w);
const SHOTS = [
  [0, WIDE, nudge(WIDE, 0.09)],
  [S('ten') - 0.1, CLKC, nudge(CLKC)],
  [LK[0], GC[0], nudge(GC[0], 0.04)], [LK[1], GC[1], nudge(GC[1], 0.04)], [LK[2], GC[2], nudge(GC[2], 0.04)],
  [S('toast') - 0.12, HC, nudge(HC, 0.09)],
  [D1, CLKC, nudge(CLKC, 0.07)],
  [S('good2') - 0.15, ICU, nudge(ICU)], [S('dead') - 0.18, HC, nudge(HC)], [S('asleep') - 0.12, ICU, nudge(ICU)],
  [S('w2') - 0.15, GC[0], nudge(GC[0])], [S('k2') - 0.15, GC[1], nudge(GC[1])], [S('f2') - 0.15, GC[2], nudge(GC[2])],
  [S('same') - 0.15, WIDE, nudge(WIDE, 0.08)], [S('wastea') - 0.15, HC, nudge(HC)], [S('notea') - 0.1, POURC, nudge(POURC, 0.06)],
  [M2 - 0.08, TALLC, nudge(TALLC, 0.03)],
  [D2, CLKC, nudge(CLKC, 0.07)],
  [S('good3') - 0.15, ICU, nudge(ICU)], [S('twice') - 0.15, HC, nudge(HC)],
  [S('w3') - 0.15, GC[0], nudge(GC[0])], [S('k3') - 0.15, GC[1], nudge(GC[1])], [S('f3') - 0.15, GC[2], nudge(GC[2])],
  [S('told') - 0.15, HC, nudge(HC, 0.08)], [S('ask') - 0.12, ICU, nudge(ICU)], [S('moved') - 0.15, SAFEW, nudge(SAFEW, 0.05)], [S('safe') - 0.15, SAFEC, nudge(SAFEC, 0.05)], [FALL3 - 0.25, SAFEW, SAFEW],
  [D3, CLKC, nudge(CLKC, 0.07)],
  [S('good4') - 0.15, ICU, nudge(ICU)], [S('three') - 0.15, HC, nudge(HC)],
  [S('list') - 0.1, CUPC, nudge(CUPC)], [LT('chandelier') - 0.2, CHANC, nudge(CHANC)], [LT('floor') - 0.2, FLOORC, nudge(FLOORC)], [LT('whatever') - 0.15, WIDE, nudge(WIDE, 0.07)],
  [S('nobody') - 0.15, HC, nudge(HC, 0.09)], [S('else') - 0.15, WIDE, nudge(WIDE, 0.08)],
  [CH0 - 0.05, LINE, nudge(LINE, 0.06)],
  [S('e1') - 0.15, GC[0], nudge(GC[0])], [S('e2') - 0.15, GC[1], nudge(GC[1])], [S('e3') - 0.15, GC[2], nudge(GC[2], 0.08)], [S('e4') - 0.15, HC, nudge(HC)],
  [S('fb') - 0.12, GC[2], nudge(GC[2])], [S('yet') - 0.12, HC, nudge(HC)],
  [LEAN - 0.25, LINE, nudge(LINE, 0.06)],
  [S('many') - 0.2, FINC, nudge(FINC)], [S('h3') - 0.15, HC, nudge(HC)], [S('f4a') - 0.15, nudge(FINC, 0.02), nudge(FINC, 0.12)], [S('eleven') - 0.2, nudge(FINC, 0.14), nudge(FINC, 0.24)],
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
const flash = (t) => t >= S('fb') - 0.12 && t < S('yet') - 0.12;              // last night, in grey
const gradeFor = (t) => (dark(t) ? { ...G, fade: 1, fadeCol: [0, 0, 0] } : flash(t) ? { ...G, sat: 0.0, con: 1.1, vig: 0.55 } : G);

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  const cs = rig.at(t), tp = flash(t) ? S('f3') + (t - S('fb')) : t; CAM = cs.eye; pose(tp);
  setCam(cs.eye, cs.look, cs.fov);
  env.update(t, [[-1e6, 'late'], [1e6, 'late']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: [0.3, 1, 0.75] });
  const low = NIGHT(t) === 4 ? 1 - 0.5 * ez(t, LEAN, UNST + 0.4) : 1, fl = 1 + 0.06 * Math.sin(t * 13) + 0.04 * Math.sin(t * 21.7), cy = CHAN.g.position.y;
  prac.begin();
  prac.put([X0, cy - 0.12, CC[2] + 0.35], '#ffd9a0', 0.95 * low, 2.9, 1.3); prac.put(X(0, 2.2, 0.95), '#ffe4c0', 0.55 * low, 2.8, 1.3);
  prac.put(X(-0.55, 0.55, BACK + 0.75), '#ff9a4a', 0.7 * fl * low, 1.7, 1.4); prac.put(X(0.55, 0.55, BACK + 0.75), '#ff9a4a', 0.7 * fl * low, 1.7, 1.4);
  prac.put([CLK[0] - 0.3, 2.3, CLK[2] + 1.1], '#ffe2b8', 0.3 * low, 1.8, 1.3); prac.put([-2.6, 2.05, BACK + 0.35], '#ffc868', 0.7 * low, 1.9, 1.4); prac.put([0.6, 2.05, BACK + 0.35], '#ffc868', 0.6 * low, 1.7, 1.4);
  prac.end();
  setRim(camera, [-0.4, 0.5, -0.75], '#ffb878', 0.65);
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
const topHidden = (t) => t < TOPIN || dark(t);
const clockText = (t) => { const s = Math.floor(wall(t) + 1e-4), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60, p = (v) => String(v).padStart(2, '0'); return s >= 43190 ? `${h}:${p(m)}:${p(x)}` : `${h}:${p(m)}`; };
const HOTT = (t) => wall(t) >= 43190;
function drawTop(t) {
  if (topHidden(t)) return;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.12); gr.addColorStop(0, 'rgba(6,6,12,0.78)'); gr.addColorStop(0.6, 'rgba(6,6,12,0.5)'); gr.addColorStop(1, 'rgba(6,6,12,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.12);
  const hot = HOTT(t), s = Math.floor(wall(t)), fr = hot && wall(t) < 43200 ? 1 + 0.12 * Math.exp(-((wall(t) - s) * 7)) : 1, a = `NIGHT ${NIGHT(t)}`, b = clockText(t), y = H * 0.05;
  g.save(); g.textBaseline = 'middle'; g.textAlign = 'left'; g.font = font(800, 44); g.letterSpacing = `${3 * SCALE}px`; const wa = g.measureText(a).width; g.letterSpacing = '0px'; g.font = font(800, 60); const wb = g.measureText(hot ? '11:59:59' : '11:59').width, pad = 24 * SCALE, gap = 40 * SCALE, w = wa + gap + wb + 2 * pad, x = W / 2 - w / 2;
  g.font = font(800, 44); g.letterSpacing = `${3 * SCALE}px`; g.fillStyle = '#ffffff'; g.fillText(a, x, y + 2 * SCALE); g.letterSpacing = '0px';
  g.translate(x + wa + gap + pad + wb / 2, y); g.scale(fr, fr); g.fillStyle = hot ? '#d8242a' : 'rgba(20,18,26,0.92)'; g.strokeStyle = hot ? '#ffb0a0' : '#ffd23e'; g.lineWidth = 4 * SCALE; g.beginPath(); g.roundRect(-wb / 2 - pad, -42 * SCALE, wb + 2 * pad, 84 * SCALE, 16 * SCALE); g.fill(); g.stroke(); g.fillStyle = hot ? '#ffffff' : '#ffd23e'; g.font = font(800, 60); g.textAlign = 'center'; g.fillText(b, 0, 4 * SCALE); g.restore();
}

// captions: who is talking (a pill), then up to four words
const HOT = /^(kill|ten|almonds|dead|asleep|weather|clock|tea|same|midnight|alive|twice|murdered|who|chair|precautions|nothing|three|chandelier|floor|killer|nobody|seen|remembers|away|except|refused|times|four|hundredth|eleven)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', iris: 'Iris', i: 'I', "i'm": "I'm", "i've": "I've", mister: 'Mr', finch: 'Finch', colonel: 'Colonel', countess: 'Countess' };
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
const CAP_Y = (t) => { let a = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) a = x; return H * (a[1] === TALLC ? 0.865 : a[1] === WIDE ? 0.835 : 0.8); };   // the wide shots keep Iris clear of the words
const PG = '#8ee86a';
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'], colonel: ['THE COLONEL', '#ff9a6a', 'rgba(44,14,8,0.9)', '#2a0c04'], countess: ['THE COUNTESS', '#cfa4ff', 'rgba(28,10,44,0.9)', '#1c0830'], finch: ['MR FINCH', '#a8dc98', 'rgba(12,32,12,0.9)', '#0a200a'] };
function drawCaption(t) {
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (!L) return;
  const sp = SPK[L.who];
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
const HOOK = [[0.2, TOPIN - 0.1, ['Which one of them', 'kills him?'], BR, 'kills', 0.075], [CH0, CH1 - 0.02, ['Who else', 'remembers?'], BR, 'remembers?', 0.125]];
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
  if (dark(t)) return 0;
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), LENS_W()]; for (const c of G3) ps.push(headOf(c, 0), wpos(c.parts.armR.hand)); ps.push(CHAN.g.position.toArray(), CUP.g.position.toArray());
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
  drawTop(t); drawClue(t);
  drawHook(t); if (!dark(t)) drawCaption(t);
}

// ---- names, numbers, and which night it is
function plate(x, y, s_, col, k, size = 56) { g.save(); g.translate(x, y); g.scale(k, k); g.font = font(800, size); g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s_).width / 2 + 30 * SCALE, h = size * 0.82 * SCALE; g.fillStyle = col; g.strokeStyle = '#14131a'; g.lineWidth = 7 * SCALE; g.beginPath(); g.roundRect(-w, -h, 2 * w, 2 * h, 18 * SCALE); g.fill(); g.stroke(); g.fillStyle = '#17131a'; g.fillText(s_, 0, 4 * SCALE); g.restore(); }
const NAMES = [['THE COLONEL', '#ff9a6a'], ['THE COUNTESS', '#cfa4ff'], ['MR FINCH', '#a8dc98']];
function drawClue(t) {
  if (dark(t)) {
    if (t < D4) { const n = NIGHT(t), d = [0, 0, D1, D2, D3][n], k = Math.min(spring(t, d + 0.08, { freq: 3.2, damp: 0.6 }), 1.1); g.save(); g.translate(W / 2, H * 0.47); g.scale(Math.max(k, 0.001), Math.max(k, 0.001)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(800, 150); g.fillStyle = '#ffffff'; g.fillText(`NIGHT ${n}`, 0, 0); g.restore(); }
    return;
  }
  if (t >= LK[0] && t < S('toast') - 0.12) { const i = t < LK[1] ? 0 : t < LK[2] ? 1 : 2; plate(W / 2, H * 0.79, NAMES[i][0], NAMES[i][1], Math.min(spring(t, LK[i] + 0.04, { freq: 3.6, damp: 0.5 }), 1.2), 64); }
  if (t >= CH0 + 0.35 && t < CH1) G3.forEach((c, i) => { const [x, y] = toScreen(headOf(c, i === 1 ? 0.46 : 0.36)); plate(x, y, String(i + 1), NAMES[i][1], Math.min(spring(t, CH0 + 0.35 + 0.18 * i, { freq: 3.6, damp: 0.5 }), 1.2), 70); });
  if (flash(t)) plate(W / 2, H * 0.14, 'LAST NIGHT', '#e8e4da', Math.min(spring(t, S('fb') - 0.08, { freq: 3.6, damp: 0.6 }), 1.1), 54);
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
  if (dark(t)) return o;
  for (const [n, c] of [['holmes', HO], ['colonel', CO], ['countess', CT], ['finch', FI]]) { const hb = boxAt(headOf(c, 0.095), 0.12); if (hb) o.push([n, hb]); }
  const lb = boxAt(LENS_W(), 0.065, camera, [1.1, 1.1, 1.1]); if (lb) o.push(['iris', lb]);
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
  g.font = font(800, 142); g.strokeText('THE SAME', W / 2, H * 0.08); g.fillStyle = '#ffffff'; g.fillText('THE SAME', W / 2, H * 0.08); g.font = font(800, 190); g.strokeText('NIGHT', W / 2, H * 0.165); g.fillStyle = '#ff4a3c'; g.fillText('NIGHT', W / 2, H * 0.165);
  g.font = font(800, 76); g.lineWidth = 16 * SCALE;
  for (const [k, s_] of ['ONE OF THEM', 'REMEMBERS.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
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
  cues: { D1, D2, D3, D4, M2, BLK, BORN, TOPIN, LK, SIP0, SIP1, POUR0, POUR1, WILT0, FALL2, FALL3, MOVE0, MOVE1, PANT, CH0, CH1, LEAN, UNST, SPEC0, DUR, CUTS },
};
window.__dbg = { seek, pose, HO, G3, wpos, headOf, T, TE, rig, camera, THREE, scene, faceCheck, faceBoxes, LENS_W };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
