// THE SAME NIGHT, episode 2: One Minute Past Midnight.
// Every frame is seek(t), a pure function of time. Nights five and six. Mr Finch explains himself; at 12:01 the lights go
// out and somebody kills him; the next night Iris turns her own light on. The toast at the end cuts to frame one.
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
import { buildTallClock, buildChandelier, buildTrap, buildCup, buildSaucer, buildStream, buildPlant, buildSaucepan, buildSpecs, buildTable, buildHatpin, FACE_Y } from './lib/props.js';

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
const CT = buildPerson({ name: 'countess', h: 1.0, skin: '#f2d0b8', hair: '#2a2028', hairStyle: 'bun', top: '#4a2a86', lipstick: true, browColor: '#2a2028' }); addGown(CT, '#4a2a86'); const PLUME = addPlume(CT, '#f4f0ea', '#d8b040'); const PIN = buildHatpin(scene), CUP2 = buildCup(scene);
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
const D5 = E('cold2') + 0.4, DK5 = E('midn') + 1.15, STEP5 = DK5 + 0.95, THUD = DK5 + 1.65, D6 = DK5 + 2.35, DEND = E('habit') + 0.75;
const M5 = S('midn') - 0.12, M6 = E('appt') + 0.45, DK6 = M6 + 1.55, STEP6 = DK6 + 0.85, BEAM = S('hello') - 0.12, LITE = S('w6') - 0.35;
const NIGHT = (t) => (t < D6 ? 5 : 6), B5 = D5 + BLK, B6 = D6 + BLK;
const dark = (t) => (t >= D5 && t < B5) || (t >= D6 && t < B6) || t >= DEND;
const unlit = (t) => (t >= DK5 && t < D6) || (t >= DK6 && t < BEAM);         // the lights are out
const wall = (t) => {
  const f = NIGHT(t) === 5, m = f ? M5 : M6, b = f ? B5 : B6, dk = f ? DK5 : DK6;
  if (t < B5) return 39600;
  if (t < m - 10) return 39600 + clamp((t - b - 1.5) / (m - 10 - b - 1.5), 0, 1) * 3590;
  if (t < m) return 43200 - (m - t); if (t < dk) return 43200 + 60 * (t - m) / (dk - m);
  if (f) return 43260 + t - dk; return t < S('two') ? 43260 + 59.9 * (t - dk) / (S('two') - dk) : 43320 + t - S('two');
};
const TOPIN = B5;
const WALK0 = E('f5') + 0.15, WALK1 = WALK0 + 1.1, BACK0 = S('midn') - 0.6;  // Mr Finch comes round the chair, and goes back
const CH0 = E('look') + 0.2, CH1 = CH0 + 6.1;                              // who kills Mr Finch?
const COME0 = S('toast') - 0.05, SIP0 = E('toast') + 0.15, SIP1 = SIP0 + 0.7;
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
const HOLD = (t) => near(t, SIP0 - 0.5, DEND, 0.3);
const rest_ = { finger: nrm([0, -0.25, 1]), palm: [0, -1, 0] };
function poseH(t) {
  const n = NIGHT(t), P = sit([CC[0], 0, CC[2]], 0); P.chest = [4 + 0.6 * Math.sin(t * 1.3), 0, 0];
  let R = [-0.4, 0.78, 0.3], L = [0.4, 0.78, 0.3], hd = [2, 0, 0], ex = 'flat';
  P.aimR = rest_; P.aimL = rest_;
  const grip = (k, f, p) => { if (k > 0.05) P.aimR = { finger: nrm(lerp3([0, -0.25, 1], f, k)), palm: nrm(lerp3([0, -1, 0], p, k)) }; };
  if (n === 5) {
    if (t > WALK0) { const k = ez(t, WALK0 + 0.4, WALK1); hd = [0, 34 * k, 0]; ex = 'hard'; }
    if (t > E('chair') + 0.1 && t < S('why') - 0.1) { const k = near(t, E('chair') + 0.35, S('why') - 0.4, 0.25); hd = [2 + 24 * k, 34 - 40 * k, 0]; ex = 'caught'; const g_ = ez(t, E('chair') + 0.5, E('chair') + 0.75); R = [-0.4, 0.78 + 0.05 * g_, 0.3]; L = [0.4, 0.78 + 0.05 * g_, 0.3]; }
    if (t > S('first') && t < S('let')) ex = 'think'; if (t > S('let') - 0.2) ex = 'proud'; if (t > S('rule') - 0.2 && t < S('tried') - 0.15) hd = [2, 0, 0];
    if (t > BACK0) { hd = [2, 34 * (1 - ez(t, BACK0, BACK0 + 0.5)), 0]; ex = 'hard'; } if (t > DK5) ex = 'caught';
  } else {
    ex = 'hard'; if (t > S('step') - 0.2 && t < S('unp')) { ex = 'think'; const k = near(t, S('step'), E('step'), 0.3); R = lerp3(R, [-0.08, 1.05, 0.22], k); grip(k, [0.2, 0.95, 0.15], [0.5, 0, -0.6]); }
    if (t > S('r1') - 0.2) { const k = near(t, S('r2') - 0.1, E('r2') + 0.1, 0.25); R = lerp3(R, [-0.1, 1.04, 0.24], k); grip(k, [0.2, 0.95, 0.15], [0.5, 0, -0.6]); hd = [3, 7 * Math.sin((t - S('r1')) * 0.9), 0]; }
    if (t > S('appt') - 0.2) { ex = 'proud'; hd = [2, 0, 0]; } if (t > S('whyhim') - 0.5) { ex = 'think'; hd = [0, 26, 0]; } if (t > S('two') - 0.2) { ex = 'flat'; hd = [0, 14 * near(t, S('alive'), E('alive') + 0.3, 0.3), 0]; }
    if (t > COME0) { hd = [0, 26 * ez(t, COME0, COME0 + 0.5) * (1 - ez(t, SIP0 - 0.3, SIP0)), 0]; ex = 'proud'; }
    const cupL = [CUPAT[0] - CC[0] - 0.055, CUPAT[1] + 0.05, CUPAT[2] - CC[2] - 0.07], k = ez(t, SIP0 - 0.5, SIP0 - 0.15), m = ez(t, SIP0, SIP1); if (k > 0) { R = lerp3(lerp3(R, cupL, k), [-0.12, 1.2 - 0.12 * ez(t, S('alm') - 0.3, S('alm') + 0.1), 0.2], m); grip(k, [0.7, 0.3, 0.5], [0.6, 0, 0.2]); hd[0] = -8 * near(t, SIP1 - 0.1, SIP1 + 0.5, 0.2); }
    if (t > S('alm') - 0.35) ex = 'think'; if (t > E('alm') + 0.1) { ex = 'caught'; hd = [0, 24 * ez(t, E('alm') + 0.2, E('alm') + 0.7), 0]; } if (t > S('habit') + 0.5) ex = 'sick';
  }
  P.armR = { ik: R, pole: [-0.9, -0.5, -0.3] }; P.armL = { ik: L, pole: [0.9, -0.5, -0.3] }; P.head = hd; P.expr = talkH(t, ex); return P;
}

// ------------------------------------------------------------------ three guests, standing behind him
const GX = [X0 - 0.6, X0, X0 + 0.6], GZ = -1.32, SIDE = [X0 + 0.7, 0, -0.56];
const ATCHAIR = (t) => near(t, WALK1, BACK0, WALK1 - WALK0) + near(t, COME0 + 0.3, 1e6, 0.9);   // how far round the chair he is
const COLD = (t) => t < D5 || t > S('habit') - 0.35;                        // his close-up, at both ends
function poseG(i, t) {
  const n = NIGHT(t), P = { pos: [GX[i], 0, GZ - (i === 1 ? 0.06 : 0)], yaw: [8, 0, -8][i], chest: [2 + 0.7 * Math.sin(t * 1.1 + i * 2), 0, 0], head: [6, 0, 1.2 * Math.sin(t * 0.7 + i)] };
  let ex = ['gruff', 'haughty', 'meek'][i], R = [-0.2, 1.0, 0.17], L = [0.2, 1.0, 0.17];
  if (i === 0) { R = [-0.27, 0.98, 0.0]; L = [0.27, 0.98, 0.0]; if (n === 6 && t > BEAM && t < S('two')) P.head[1] = 20 * near(t, E('w6') + 0.1, S('ask'), 0.3); }
  if (i === 1) {
    R = [-0.05, 1.1, 0.2]; L = [0.07, 1.08, 0.21]; P.aimR = { finger: nrm([0.9, -0.1, 0.3]), palm: [0, -0.2, -1] }; P.aimL = { finger: nrm([-0.9, -0.1, 0.3]), palm: [0, -0.2, -1] };
    if (t > S('k5') - 0.2 && t < E('k5') + 0.3) P.head[1] = 26;
    if (t > DK6 + 0.3 && t < S('two') - 0.15) { // one step, on tiptoe, with a hatpin
      const dn = ez(t, S('whyhim'), S('whyhim') + 0.7); P.pos = [X0 + 0.22, 0, GZ - 0.02]; P.yaw = 62 - 40 * dn; P.chest = [8 * (1 - dn), 0, 0]; L = lerp3([0.04, 1.8, 0.2], [0.2, 1.02, 0.2], dn); R = lerp3([-0.17, 1.12, 0.26], [-0.1, 1.05, 0.2], dn);
      P.aimL = { finger: nrm(lerp3([-0.3, 0.5, 0.8], [-0.3, -0.6, 0.6], dn)), palm: nrm(lerp3([-0.5, -0.8, 0.3], [-0.9, 0, 0.2], dn)) }; P.aimR = { finger: nrm(lerp3([0.5, 0.3, 0.8], [0.9, -0.1, 0.3], dn)), palm: nrm(lerp3([0.3, -0.9, 0], [0, -0.2, -1], dn)) };
      const k = ez(t, S('hello') + 0.25, S('hello') + 0.5) * (1 - dn); P.head = [0, -58 * k + 4 * dn, 0]; ex = k > 0.5 ? 'shock' : dn > 0.5 ? 'haughty' : 'cold'; if (t > S('ask') - 0.1) { P.head = [2, 22 * ez(t, S('ask'), S('ask') + 0.4), 0]; ex = 'cold'; }
    }
  }
  if (i === 2) {
    const st = 1, c = clamp(ATCHAIR(t), 0, 1), lean = n === 5 ? c : 0; P.chest[0] += 11 * (1 - c); P.head[0] = -3 * (1 - c); R = [-0.06, 1.06, 0.2]; L = [0.06, 1.05, 0.2];
    P.aimR = { finger: nrm([0.7, -0.3, 0.5]), palm: [0, -0.3, -1] }; P.aimL = { finger: nrm([-0.7, -0.3, 0.5]), palm: [0, -0.3, -1] };
    P.pos = lerp3(P.pos, SIDE, c); P.yaw = -8 - 26 * c; P.pos[1] = 0.012 * Math.abs(Math.sin(c * Math.PI * 3));
    if (lean > 0.01) { P.chest = [P.chest[0] + 25 * lean, 0, 9 * lean]; P.head = [-17 * lean, -14 * lean, 0]; ex = t > WALK0 + 0.3 ? 'cold' : ex; if (t > S('chair') - 0.1 && t < S('why')) ex = 'wolf'; if (t > S('rule') - 0.2 && t < S('me') - 0.2) ex = 'calm'; if (t > S('me') - 0.1) ex = 'shock';
      if (t > S('first2') - 0.2 && t < S('rule') - 0.15) P.head = [-17 * lean, 16 * near(t, S('first2'), E('first2') - 0.8, 0.4), 0]; if (t > S('rule') - 0.2 && t < S('tried') - 0.2) P.head = [-17, 6, 0]; }
    if (n === 5 && t > BACK0) ex = 'up';
    if (n === 6) { if (t > B6 && t < E('unp') + 0.3) ex = 'cold'; if (t > M6 - 0.4 && t < DK6) ex = 'up';
      if (t >= DK6 && t < S('two')) { ex = 'shock'; P.pos[0] += 0.1; P.yaw = -4; P.chest[0] = 1; P.head = [0, 4, 7]; R = [-0.12, 1.32, 0.18]; L = [0.12, 1.32, 0.18]; P.aimR = { finger: nrm([0.2, 0.95, 0.1]), palm: [0.4, 0, 1] }; P.aimL = { finger: nrm([-0.2, 0.95, 0.1]), palm: [-0.4, 0, 1] };
        if (t > S('ask')) { const k = ez(t, E('ask') + 0.2, E('ask') + 0.6); P.head = [-16 * k, 18 * k, 0]; ex = k > 0.4 ? 'up' : 'shock'; } }
      if (t >= S('two') && t < COME0) { ex = 'up'; if (t > S('alive') - 0.15) { ex = 'meek'; P.chest[0] = 0; P.head = [-4, 0, 5 * Math.sin((t - S('alive')) * 4) * near(t, S('alive'), E('alive') + 0.3, 0.2)]; } } }
    const tc = COLD(t) ? 1 : n === 6 ? ez(t, COME0 + 0.4, COME0 + 1.0) : 0; if (tc > 0) { R = lerp3(R, [-0.12, 1.43, 0.27], tc); P.aimR = { finger: nrm(lerp3([0.7, -0.3, 0.5], [0.7, 0.3, 0.5], tc)), palm: nrm(lerp3([0, -0.3, -1], [0.6, 0, 0.2], tc)) }; }
    if (t < D5) { P.chest = [2, 0, 0]; P.head = [0, 0, 3 * Math.sin(t * 1.1)]; ex = t > S('cold2') + 0.9 ? 'shock' : 'meek'; }
    if (t > S('habit') - 0.31) { P.yaw = -12; ex = t > S('habit') + 0.1 ? 'meek' : 'shock'; const k = ez(t, S('habit') - 0.3, S('habit')); P.head = [8 * k * (1 - ez(t, E('habit') - 0.3, E('habit') + 0.2)), -14 * k * (1 - ez(t, E('habit') - 0.1, E('habit') + 0.3)), 0]; }
  }
  P.armR = { ik: R, pole: [-0.9, -0.5, -0.4] }; P.armL = { ik: L, pole: [0.9, -0.5, -0.4] }; P.expr = TALKG[i](t, ex); return P;
}

// ------------------------------------------------------------------ Iris: how wide, where she looks
function irisRing(t) { const lv = venv('iris', t); let k = 0.5 + 0.3 * lv; k += 0.45 * bump(t, DK5, D6, 0.12) + 0.45 * bump(t, BEAM - 0.05, S('expl'), 0.1) + 0.4 * bump(t, S('alm') + 0.3, DEND, 0.2); return [clamp(k, 0, 1), clamp(0.6 + 0.4 * lv, 0, 1.2)]; }

// ------------------------------------------------------------------ pose(ts): everything but the camera
let CAM = null;
function pose(ts) {
  const n = NIGHT(ts), P = poseH(ts); SPECS.visible = false; TRAP.open(0); STREAM.visible = false; PAN.visible = false; PLANT.wilt(0, 0);
  applyPose(HO, P); G3.forEach((g_, i) => applyPose(g_, poseG(i, ts)));
  CHAIR.position.set(...CC); CHAIR.rotation.y = 0;
  CHAN.g.position.set(CC[0], CHY, CC[2] + 0.03); CHAN.g.rotation.z = 0.012 * Math.sin(ts * 1.4); CHAN.fl.forEach((f, i) => { f.scale.y = 0.028 * (1 + 0.18 * Math.sin(ts * 11 + i * 2.3)); });
  const h = HOLD(ts), hp = wpos(HO.parts.armR.hand, [0, -0.085, 0.0]), cp = lerp3(CUPAT, add3(hp, [0.03, -0.02, 0.03]), clamp((h - 0.5) / 0.42, 0, 1)); CUP.g.position.set(...cp); CUP.g.rotation.set(0.5 * bump(ts, SIP1 - 0.05, SIP1 + 0.5, 0.2), 0, 0); CUP.tea.visible = true;
  CUP2.g.visible = COLD(ts) || ts > COME0 + 0.4; CUP2.g.position.set(...add3(wpos(FI.parts.armR.hand, [0, -0.085, 0]), [0.03, -0.02, 0.03]));
  const pin = ts > DK6 && ts < S('two') - 0.15; PIN.visible = pin; PIN.scale.setScalar(1.5); PLUME.visible = !pin; if (pin) { const a = wpos(CT.parts.armL.hand, [0.02, -0.07, 0]), dn = ez(ts, S('whyhim'), S('whyhim') + 0.7), b = headOf(FI, -0.06); PIN.position.set(...a); PIN.lookAt(...lerp3(b, add3(a, [0.25, -0.5, 0.2]), dn)); }
  TALL.set(wall(ts), ts);
  const [rk, rg] = irisRing(ts), sw = wpos(stand.sw), tgt = n === 6 && ts > DK6 && ts < S('whyhim') ? headOf(CT, 0) : ATCHAIR(ts) > 0.5 ? headOf(FI, 0) : headOf(HO, 0), dT = nrm(sub3(tgt, sw)), dC = CAM ? nrm(sub3(CAM, sw)) : dT, d = nrm(lerp3(dT, dC, ts > BEAM && ts < S('expl') - 0.2 ? 0.45 : 0.72));
  stand.aim(Math.atan2(d[0], d[2]), Math.atan2(-d[1], Math.hypot(d[0], d[2]))); stand.at(rk, rg);
}
const at_ = (t, fn) => { pose(t); return fn(); };
const LENS_W = () => wpos(LENS);

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6, o = {}) => ({ eye, look: tgt, fov, ap, ...o });
const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const X = (x, y, z) => [X0 + x, y, z];
const LW0 = at_(S('w5'), LENS_W), GH = [0, 1, 2].map((i) => at_(S('w5'), () => headOf(G3[i], 0.06)));
const close = (h, d = 1.18, dx = 0, fov = 45) => look([h[0] + dx, h[1] + 0.02, h[2] + d], [h[0], h[1] - 0.09, h[2]], fov, 0.5);
const headAt = (t, i) => at_(t, () => headOf(G3[i], 0.06));
const WIDE = look(X(0.12, 1.56, 3.05), X(0.06, 1.3, -0.6), 53, 0.15);
const HC = look(X(0.1, 1.36, 1.1), X(0.0, 1.2, -0.35), 50, 0.5);
const GC = GH.map((h, i) => close(h, 1.18, [0.1, 0.04, -0.1][i]));
const FCOLD = close(headAt(1.0, 2), 1.12, -0.06), FEND = close(headAt(E('habit') + 0.6, 2), 1.12, 0.1), FALIVE = close(headAt(E('alive'), 2), 1.05, -0.06), FASK = close(headAt(E('ask') + 0.9, 2), 1.1, -0.06), CTASK = close(headAt(E('ask'), 1), 1.12, 0.04);
const ICU = look([LW0[0] - 0.04, LW0[1] + 0.09, LW0[2] + 0.7], [LW0[0], LW0[1] - 0.01, LW0[2]], 40, 1.0);
const CLKC = look([CLK[0] - 0.06, FACE_Y + 0.02, CLK[2] + 1.45], [CLK[0], FACE_Y - 0.02, CLK[2]], 40, 0.3);
const TWO = look(X(0.26, 1.5, 1.35), X(0.27, 1.22, -0.35), 52, 0.35);
const TOAST = look(X(0.26, 1.5, 1.75), X(0.28, 1.24, -0.4), 54, 0.35);
const LINE = look(X(0.0, 1.74, 1.55), X(0.0, 1.42, -1.32), 55, 0.15);
const PINC = look(X(0.5, 1.64, 0.36), X(0.49, 1.44, -1.34), 50, 0.4);
const STAND = look(X(0.1, 1.62, 2.7), X(0.08, 1.24, -0.7), 54, 0.15);
const SHOTS = [
  [0, FCOLD, nudge(FCOLD, 0.1)],
  [D5, CLKC, nudge(CLKC, 0.07)],
  [S('good5') - 0.15, ICU, nudge(ICU)], [S('w5') - 0.15, GC[0], nudge(GC[0])], [S('k5') - 0.15, GC[1], nudge(GC[1])], [S('f5') - 0.15, GC[2], nudge(GC[2])],
  [WALK0, WIDE, nudge(WIDE, 0.04)], [S('what') - 0.12, TWO, nudge(TWO, 0.05)], [S('why') - 0.15, HC, nudge(HC, 0.07)], [S('first') - 0.15, TWO, nudge(TWO, 0.08)],
  [S('rule') - 0.15, WIDE, nudge(WIDE, 0.05)], [S('tried') - 0.15, nudge(TWO, 0.04), nudge(TWO, 0.1)],
  [BACK0 - 0.05, WIDE, nudge(WIDE, 0.05)], [DK5 - 0.04, HC, HC],
  [D6, CLKC, nudge(CLKC, 0.07)],
  [S('good6') - 0.15, ICU, nudge(ICU)], [S('step') - 0.15, HC, nudge(HC)], [S('unp') - 0.15, GC[2], nudge(GC[2])], [S('look') - 0.15, STAND, nudge(STAND, 0.12)],
  [S('r1') - 0.15, LINE, nudge(LINE, 0.05)], [S('r3') - 0.15, HC, nudge(HC)], [S('fbk') - 0.12, GC[1], nudge(GC[1])], [S('appt') - 0.12, HC, nudge(HC)],
  [M6 - 0.05, LINE, nudge(LINE, 0.03)], [BEAM, PINC, nudge(PINC, 0.05)], [S('w6') - 0.15, GC[0], nudge(GC[0])], [S('whyhim') - 0.15, HC, nudge(HC, 0.03)], [S('ask') - 0.12, CTASK, nudge(CTASK)], [E('ask') + 0.15, FASK, nudge(FASK)],
  [S('two') - 0.15, CLKC, nudge(CLKC, 0.08)], [S('two') + 1.75, WIDE, nudge(WIDE, 0.05)], [S('alive') - 0.15, FALIVE, nudge(FALIVE)],
  [S('toast') - 0.15, TOAST, nudge(TOAST, 0.08)], [S('alm') - 0.3, HC, nudge(HC, 0.06)], [S('habit') - 0.3, FEND, nudge(FEND, 0.06)],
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
const flash = (t) => t >= S('fbk') - 0.12 && t < S('appt') - 0.12;            // last night, in grey
const gradeFor = (t) => (dark(t) || unlit(t) ? { ...G, fade: 1, fadeCol: [0, 0, 0] } : flash(t) ? { ...G, sat: 0.0, con: 1.1, vig: 0.55 } : G);

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  const cs = rig.at(t), tp = flash(t) ? S('k5') + (t - S('fbk')) : t; CAM = cs.eye; pose(tp);
  setCam(cs.eye, cs.look, cs.fov);
  env.update(t, [[-1e6, 'late'], [1e6, 'late']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: [0.3, 1, 0.75] });
  const low = 1, fl = 1 + 0.06 * Math.sin(t * 13) + 0.04 * Math.sin(t * 21.7), cy = CHAN.g.position.y;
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
const HOT = /^(murdered|murder|four|hundred|midnight|out|killed|dies|never|hurts|kill|once|nobody|one|step|unpleasant|standing|say|walk|clock|right|question|appointment|hello|explain|him|money|two|alive|tomorrow|almonds|habit|weather|tea|chair|why)$/;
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
const CAP_Y = (t) => { let a = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) a = x; return H * (a[1] === WIDE || a[1] === STAND ? 0.845 : a[1] === TOAST ? 0.755 : 0.8); };   // the wide shots keep Iris clear of the words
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
const HOOK = [[0.2, D5 - 0.05, ['Somebody kills', 'the killer.'], BR, 'killer.', 0.075], [CH0, CH1 - 0.02, ['Who kills', 'Mr Finch?'], BR, 'Finch?', 0.125]];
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
  if (dark(t) || unlit(t)) return 0;
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), LENS_W()]; for (const c of G3) ps.push(headOf(c, 0), wpos(c.parts.armR.hand)); ps.push(CHAN.g.position.toArray(), CUP.g.position.toArray());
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
  drawHook(t); if (!dark(t)) drawCaption(t);
}

// ---- names, numbers, and which night it is
function plate(x, y, s_, col, k, size = 56) { g.save(); g.translate(x, y); g.scale(k, k); g.font = font(800, size); g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s_).width / 2 + 30 * SCALE, h = size * 0.82 * SCALE; g.fillStyle = col; g.strokeStyle = '#14131a'; g.lineWidth = 7 * SCALE; g.beginPath(); g.roundRect(-w, -h, 2 * w, 2 * h, 18 * SCALE); g.fill(); g.stroke(); g.fillStyle = '#17131a'; g.fillText(s_, 0, 4 * SCALE); g.restore(); }
const NAMES = [['THE COLONEL', '#ff9a6a'], ['THE COUNTESS', '#cfa4ff'], ['MR FINCH', '#a8dc98']];
const pop = (t, t0, m = 1.15) => Math.min(spring(t, t0, { freq: 3.6, damp: 0.55 }), m);
function drawClue(t) {
  if (dark(t)) {
    if (t < DEND) { const n = NIGHT(t), n_ = t < D6 ? 5 : 6, d = n_ === 5 ? D5 : D6, k = Math.min(spring(t, d + 0.08, { freq: 3.2, damp: 0.6 }), 1.1); g.save(); g.translate(W / 2, H * 0.47); g.scale(Math.max(k, 0.001), Math.max(k, 0.001)); g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(800, 150); g.fillStyle = '#ffffff'; g.fillText(`NIGHT ${n}`, 0, 0); g.restore(); }
    return;
  }
  if (unlit(t)) { // only his eyes, and a sound
    const five = t < D6, st = five ? STEP5 : STEP6;
    if (five) { const [x, y] = toScreen(headOf(HO, 0.1)), bl = 1 - bump(t, DK5 + 0.35, DK5 + 0.42, 0.06), wide = 1 + 0.25 * ez(t, THUD, THUD + 0.1), dx = 9 * SCALE * ez(t, STEP5 - 0.05, STEP5 + 0.15); for (const s_ of [-1, 1]) { g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(x + s_ * 48 * SCALE, y, 30 * SCALE * wide, Math.max(2, 36 * SCALE * bl * wide), 0, 0, 7); g.fill(); g.fillStyle = '#0c0a10'; if (bl > 0.4) { g.beginPath(); g.ellipse(x + s_ * 48 * SCALE + dx, y, 13 * SCALE, 17 * SCALE, 0, 0, 7); g.fill(); } } }
    if (t > st) { const a = clamp(1 - (t - st - 0.45) / 0.25, 0, 1); g.save(); g.globalAlpha = five && t > THUD ? 0 : a; plate(W * 0.68, H * 0.62, 'STEP', '#e8e4da', pop(t, st), 60); g.restore(); }
    if (five && t > THUD) plate(W * 0.64, H * 0.7, 'THUD', '#ff6a5a', pop(t, THUD, 1.25), 84);
    return;
  }
  if (t >= BEAM && t < LITE + 0.2) { // Iris has a light of her own
    const a = toScreen(headOf(CT, 0)), b = toScreen(headOf(FI, 0)), x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2 + 60 * SCALE, R_ = 500 * SCALE * Math.min(spring(t, BEAM, { freq: 3.4, damp: 0.6 }), 1.1);
    const gr = g.createRadialGradient(x, y, Math.max(1, R_ * 0.9), x, y, Math.max(2, R_ * 1.06)); gr.addColorStop(0, 'rgba(4,8,14,0)'); gr.addColorStop(1, 'rgba(4,8,14,0.965)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(120,235,255,0.10)'; g.beginPath(); g.arc(x, y, R_, 0, 7); g.fill();
  }
  if (t > S('rule') + 0.1 && t < S('tried') - 0.15) { plate(W / 2, H * 0.125, 'HOLMES DIES = BACK TO 11:00', '#ffd23e', pop(t, S('rule') + 0.2), 50); if (t > S('rule') + 0.7) plate(W / 2, H * 0.185, 'FINCH DIES = BACK TO 11:00', NAMES[2][1], pop(t, S('rule') + 0.7), 50); }
  if (t >= CH0 + 0.35 && t < CH1) {
    [0, 1].forEach((i) => { const [x, y] = toScreen(headOf(G3[i], i === 1 ? 0.42 : 0.33)); plate(x, y, String(i + 1), NAMES[i][1], pop(t, CH0 + 0.35 + 0.18 * i), 62); });
    { const [x, y] = toScreen(add3(LENS_W(), [0.24, 0.02, 0])); plate(x, y, '3', '#5fe8ff', pop(t, CH0 + 0.71), 62); const [u, v] = toScreen(headOf(FI, 0.33)); plate(Math.min(u, W - 150 * SCALE), v, 'MR FINCH', '#f4f0e6', pop(t, CH0 + 0.2), 36); }
  }
  if (flash(t)) plate(W / 2, H * 0.14, 'EVERY NIGHT', '#e8e4da', pop(t, S('fbk') - 0.08, 1.1), 54);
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
  if (dark(t) || unlit(t)) return o;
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
  for (const [k, s_] of ['SOMEBODY KILLS', 'THE KILLER.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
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
  cues: { D5, D6, DEND, DK5, DK6, STEP5, STEP6, THUD, M5, M6, BEAM, LITE, B5, B6, WALK0, WALK1, BACK0, CH0, CH1, COME0, SIP0, SIP1, TOPIN, DUR, CUTS },
};
window.__dbg = { seek, pose, HO, G3, wpos, headOf, T, TE, rig, camera, THREE, scene, faceCheck, faceBoxes, LENS_W };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
