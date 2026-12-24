// THE ONLY WITNESS, case 1: YOU.
// Every frame is seek(t), a pure function of time. Lord Pym gives a toast and is poisoned in front of six guests and one viewer.
// In plain sight: there are six people on the stairs behind him. The lights flicker and there are five. They flicker again and there are
// six. Everybody is watching the hand. The hand is the Colonel's own arm: he really is standing there, just outside the picture.
// The film ends on the frame it starts with. House rules: no text over a face (faceCheck), a calm camera (held, slow push-ins).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ez, ease, spring, shake, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildHolmesCast, buildPerson, applyPose, tint } from '../film/lib/cast.js';
import { buildTache } from '../s5e1/lib/set.js';
import { holmesHair } from '../s6e1/lib/props.js';
import { PAPER, EASY, mixHand } from '../s3e18/lib/props.js';
import { buildHall, tread, buildPedestal, PED, buildGoblet, buildBottle, buildDrops, buildPuff, buildCard, whiteGloves, bareHands, dressPym, dressButler, dressColonel, dressLady, ladyHat, pearls, goatee, bowTie, topKnot, buildSweat } from './lib/hall.js';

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
PRESETS.hall = { ...PRESETS.overcast, top: C_('#20283a'), hor: C_('#39445a'), sun: C_('#ffe8cc'), sunI: 0.8, hemiS: C_('#ffe8cc'), hemiG: C_('#5a5468'), hemiI: 1.0, fog: C_('#1a2134'), fogN: 16, fogF: 70, night: 0, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false; env.dome.material.userData.outlineParameters = { visible: false };
const hall = buildHall(scene), PEDX = [0.455, 0, 0.02]; buildPedestal(scene, PEDX);
const BOT = buildBottle(scene), DROPS = buildDrops(scene), PUFF = buildPuff(scene), PUFF2 = buildPuff(scene);

// ------------------------------------------------------------------ cast
const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false; holmesHair(HO.parts.headJ); bareHands(HO, '#efc6a6', 1.18);
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' }, proud: { eye: [4.0, 2.6], brow: [[22, 0], [22, 0]], mouth: 'smirk' }, think: { eye: [4.0, 2.6], brow: [[12, 7], [19, 0]], mouth: 'line' },
  hard: { eye: [4.0, 3.4], brow: [[12, 8], [12, 8]], mouth: 'line' }, tired: { eye: [4.0, 2.2], brow: [[19, -3], [19, -3]], mouth: 'line' },
});
const WA = buildPerson({ name: 'watson', h: 0.96, belly: 1.16, skin: '#e6bc9c', hair: '#6a4a30', hairStyle: 'short', style: 'suit', top: '#6a5a3e', pants: '#4a3e30', tie: '#5a7a4a', browColor: '#5a3e28' });
buildTache(WA.parts.headJ, 'bush', '#6a4a30').position.set(0, 0.056, 0.113); bareHands(WA, '#e6bc9c');
const PY = buildPerson({ name: 'pym', h: 1.0, belly: 1.4, skin: '#f0b292', hair: '#f4f0e6', hairStyle: 'bald', style: 'suit', top: '#2d4fa6', pants: '#20264a', tie: '#f0ece0', browColor: '#c4bcaa' }); dressPym(PY); bareHands(PY, '#f0b292');
PY.root.traverse((o) => { if (o.isMesh && o.material.color && o.material.color.getHexString() === 'f0b292' && !PY.skinMats.includes(o.material)) PY.skinMats.push(o.material); });
const CUP = buildGoblet(PY.root), CUP2 = buildGoblet(HO.root);
const G = [
  buildPerson({ name: 'butler', h: 1.065, belly: 0.88, skin: '#ecc8ae', hair: '#8f8a84', hairStyle: 'bald', style: 'shirt', top: '#191920', pants: '#191920', browColor: '#77716a' }),
  buildPerson({ name: 'plume', h: 0.98, skin: '#f4d2ba', hair: '#4a2a22', hairStyle: 'bun', top: '#7d3bb0', lipstick: true, browColor: '#4a2a22' }),
  buildPerson({ name: 'colonel', h: 1.04, belly: 1.42, skin: '#eda184', hair: '#f4f1ea', hairStyle: 'bald', style: 'shirt', top: '#d61f2c', pants: '#1b2040', browColor: '#eda184' }),
  buildPerson({ name: 'doctor', h: 1.0, belly: 0.98, skin: '#e2ae8a', hair: '#4a3222', hairStyle: 'short', style: 'suit', top: '#c8a56c', pants: '#a5875a', tie: '#2a6a5a', glasses: true, browColor: '#4a3222' }),
  buildPerson({ name: 'aunt', h: 0.95, skin: '#f6d6c0', hair: '#c04a28', hairStyle: 'bun', top: '#1c9fae', lipstick: true, browColor: '#8a3a20' }),
  buildPerson({ name: 'nephew', h: 1.02, belly: 0.92, skin: '#f0c4a2', hair: '#f2d070', hairStyle: 'curly', style: 'suit', top: '#e2a028', pants: '#7a3a5a', tie: '#7a3a5a', browColor: '#b8903a' }),
];
dressButler(G[0]); dressLady(G[1], '#7d3bb0'); ladyHat(G[1], '#5e2a8a', '#f0c450', '#ff9ac8'); pearls(G[1]); dressColonel(G[2]); goatee(G[3], '#4a3222'); dressLady(G[4], '#1c9fae'); pearls(G[4], '#f0c450'); topKnot(G[4], '#c04a28'); bowTie(G[5], '#7a3a5a');
for (const c of [WA, PY, ...G]) { scene.add(c.root); Object.assign(c.exprs, {
  boast: { eye: [4.2, 2.6], brow: [13, 4, 13, 4], mouth: 'flat' }, grand: { eye: [4.2, 3.6], brow: [21, -3, 21, -3], mouth: 'smile' }, squint: { eye: [4.2, 2.0], brow: [11, 7, 11, 7], mouth: 'flat' }, calm: { eye: [4.0, 4.8], brow: [17, 0, 17, 0], mouth: 'flat' },
  sorry: { eye: [4.2, 5.2], brow: [20, -11, 20, -11], mouth: 'flat' }, warm: { eye: [4.0, 4.8], brow: [20, -4, 20, -4], mouth: 'smile' }, jolt: { eye: [5.0, 6.6], brow: [25, -4, 25, -4], mouth: 'flat', sclera: true }, puzz: { eye: [4.2, 4.2], brow: [23, -7, 12, 6], mouth: 'flat' }, puff: { eye: [4.0, 4.6], brow: [21, -7, 21, -7], mouth: 'open', sweat: true },
}); }
for (const c of G) whiteGloves(c);
for (const c of [HO, WA, PY, ...G]) c.hands.L.g.scale.z *= -1;                 // a left hand is a right hand in a mirror
const LONG = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.058, 0.34, 20), G[2].hands.L.g.children[0].material); LONG.position.y = 0.17; G[2].parts.armL.wrist.add(LONG);   // the arm in the picture is all glove: the coat stays out of it
const COAT = []; G[2].parts.armL.shoulder?.traverse((o) => { if (o.isMesh && o.material.color?.getHexString() === 'd61f2c') COAT.push(o); });
const SWEAT = buildSweat(G[2]);
const CARDS = [0.142, 0.15, 0.196, 0.142, 0.15, 0.14].map((z, i) => buildCard(G[i], i + 1, z, i === 2 ? 0.33 : i > 2 ? 0.335 : 0.31));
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
const FA = 0.95, FB = 3.72, GONE = [FA + 0.13, FB + 0.13];                       // two flickers, and the two and a half seconds between them
const HIN = 1.62, TIP = 2.12, UNTIP = 2.92, HOUT = 3.12;                         // the hand: in, tip, straighten, out
const GRAB = FB + 0.3, UP = S('cheers') - 0.02, SIP = E('cheers') + 0.12, GULP = SIP + 0.5, HIC = GULP + 0.24, FALL = HIC + 0.3, THUD = FALL + 0.36, CUT1 = THUD + 0.78;
const POINT = S('you') - 0.06, HANDSUP = E('please') + 0.1, TAIL = E('dont') + 0.32, ALL = E('looked') + 0.12;
const wrapT = (t) => (t >= TAIL ? t - DUR : t);                                  // the last half second is the half second before the start
const FLASH = [[0, 1], [FA, 0.95], [FB, 0.95], [POINT, 0.9], [DUR, 1]], OUTAGE = [[FA + 0.06, 0.17], [FB + 0.06, 0.17], [TAIL - 0.2, 0.2]];
// (one flash and one blackout at a time, never a strobe: under three flashes in any second)
const flashAt = (t) => { let k = 0; for (const [a, v] of FLASH) { const x = t - a; if (x >= 0 && x < 0.7) k = Math.max(k, v * Math.exp(-x * 9)); } return k; };
const lampAt = (t) => { for (const [a, d] of OUTAGE) { const x = t - a; if (x >= 0 && x < d) return 0; if (x >= d && x < d + 0.24) return [0.3, 0.55, 0.45, 0.7, 0.82, 0.92, 0.97][Math.floor((x - d) * 30 + 1e-6)] ?? 1; } return 1; };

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

const talkH = talker(HO, 'holmes'), talkP = talker(PY, 'pym'), talkW = talker(WA, 'watson');
const setHands = (c, l, r) => { c.hands.L.shape(l); c.hands.R.shape(r); };
const AT_YOU = { c: [0, 1, 1, 1], s: 0, th: 0.1 }, FISTY = { c: [0.55, 0.6, 0.62, 0.66], s: 0.1, th: 0.35 }, POINTY = { c: [0, 1, 1, 1], s: 0, th: 0.9 }, GRIP = { c: [0.5, 0.55, 0.6, 0.62], s: 0.05, th: 0.25 };

// a glass in a left hand: where its foot is and how far it is tipped towards the drinker, in root space; the hand goes where the glass is
function holdCup(cup, P, foot, deg) {
  const a = deg * D2R, c = Math.cos(a), s = Math.sin(a), ax = [0, c, -s], R = (v) => [v[0], v[1] * c + v[2] * s, -v[1] * s + v[2] * c];
  cup.g.position.set(...foot); cup.g.rotation.set(-a, 0, 0); const grip = add3(foot, ax, 0.105);
  return { w: add3(grip, R([0.046, -0.008, -0.092])), f: R([-0.18, 0, 1]), p: [-1, 0, 0] };
}
const mixArm = (P, s, A, B, k) => { P['arm' + s] = { ik: lerp3(A.w, B.w, k), pole: s === 'L' ? [0.9, -0.6, -0.3] : [-0.9, -0.6, -0.3] }; P['aim' + s] = { finger: nrm(lerp3(A.f, B.f, k)), palm: nrm(lerp3(A.p, B.p, k)) }; };

// ------------------------------------------------------------------ Lord Pym: a toast, a drink, a hiccup, the floor
const PP = [-0.12, 0, 0], REST = [PEDX[0] - PP[0], PED - 0.03, PEDX[2]], MOUTHY = [0, 1.642, 0.118];
function poseP(t) {
  const P = { pos: PP, yaw: 0, chest: [-3, 1.5 * Math.sin(t * 2 * Math.PI / 3), 0], hipL: [0, 0, 4], hipR: [0, 0, -4] }; let hd = [-2, 0, 0], ex = 'grand';
  const la = 1 - ez(t, 0.75, 1.15); P.lift = 0.009 * la * Math.abs(Math.sin(t * 2 * Math.PI * 2.5));                       // he is enjoying this already
  const wag = bump(t, S('will') - 0.2, E('will') + 0.25, 0.22), R0 = { w: [-0.13, 1.03, 0.29], f: [0.75, 0.05, 0.4], p: [0.3, 0, -1] }, L0 = { w: [0.13, 1.03, 0.29], f: [-0.75, 0.05, 0.4], p: [-0.3, 0, -1] };
  mixArm(P, 'R', R0, { w: [-0.29, 1.37 + 0.012 * Math.sin(t * 13), 0.24], f: [0.12 * Math.sin(t * 13), 1, 0.12], p: [0.25, 0, 1] }, wag);
  hd = lerp3(hd, [-3 + 3 * Math.sin(t * 6), -26, 6], bump(t, S('will') + 0.25, E('will') + 0.35, 0.35));              // and he is not looking at his glass
  { const k = bump(t, FB + 0.22, FB + 0.75, 0.15); hd = lerp3(hd, [-20, 8, 0], k); if (k > 0.4) ex = 'calm'; }
  // the glass, from the tray to the toast to the mouth
  const k1 = ez(t, GRAB + 0.24, UP + 0.12), k2 = ez(t, SIP - 0.14, SIP + 0.08), k3 = ez(t, GULP + 0.06, HIC - 0.02), a = lerp(lerp(0, 24, k2), 82, ez(t, SIP + 0.06, GULP)) * (1 - k3) + 8 * k3, r = a * D2R, ax = [0, Math.cos(r), -Math.sin(r)], b = [0, -Math.sin(r), -Math.cos(r)];
  const sip = add3(add3(MOUTHY, ax, -0.2), b, -0.045), toast = [0.27, 1.33 + 0.045 * bump(t, S('cheers'), S('cheers') + 0.4, 0.14), 0.36]; let ft = lerp3(REST, toast, k1); ft = lerp3(ft, sip, k2); ft = lerp3(ft, [0.17, 1.17, 0.33], k3);
  const H = holdCup(CUP, P, ft, a), g = ez(t, GRAB - 0.1, GRAB + 0.2); mixArm(P, 'L', L0, H, g); setHands(PY, mixHand(EASY, GRIP, g), mixHand(EASY, POINTY, wag));
  CUP.set(ez(t, TIP + 0.24, TIP + 0.34) * (1 - 0.86 * ez(t, UNTIP, UNTIP + 0.5)), 0.95 * (1 - ez(t, SIP + 0.1, GULP)));
  if (t > UP - 0.1) ex = 'grand'; hd = lerp3(hd, [-24, 0, 0], bump(t, SIP - 0.1, GULP + 0.16, 0.16)); if (t > SIP && t < GULP + 0.06) ex = 'closed'; if (t > GULP + 0.06) { ex = 'jolt'; }
  const h = bump(t, HIC, HIC + 0.2, 0.05); P.lift += 0.035 * h; hd = add3(hd, [-9 * h, 0, 0]);
  if (t > FALL) { const u = clamp((t - FALL) / (THUD - FALL), 0, 1); P.pitch = -85 * u * u - (t > THUD ? 3.5 * Math.exp(-(t - THUD) * 9) * Math.sin((t - THUD) * 26) : 0); P.roll = 4 * u; }
  tint(PY.skinMats, '#7fe05a', 0.72 * ez(t, GULP + 0.04, HIC + 0.05)); P.head = hd; P.expr = talkP(t, ex); return P;
}

// ------------------------------------------------------------------ six guests, twelve white gloves
const GP = [[-0.95, 9], [0, 9], [0.95, 9], [-0.77, 4], [0, 4], [0.77, 4]], EXA = ['bored', 'neutral', 'boast', 'calm', 'neutral', 'sly'], EXB = ['bored', 'sorry', 'puff', 'sorry', 'sad', 'nervous'], EXL = ['bored', 'jolt', 'puff', 'calm', 'sad', 'sly'];
const away = (t) => t >= GONE[0] && t < GONE[1];
function poseG(i, t0) {
  const t = wrapT(t0), [x, st] = GP[i], [y, z] = tread(st), s = Math.sin(t * 2 * Math.PI / (3.1 + 0.37 * i) + i * 1.9), P = { pos: [x, y, z + 0.02], yaw: -x * 9, chest: [1 + 0.5 * s, 0, 0], hipL: [0, 0, 2], hipR: [0, 0, -2] }; let hd = [2, 2.2 * s, 0], ex = EXA[i];
  const nod = (a, b, v, r) => { hd = lerp3(hd, v, bump(t, a, b, r ?? 0.18)); };
  for (const f of [FA, FB]) nod(f + 0.2 + i * 0.02, f + 0.8 + i * 0.05, [-17, i % 3 === 0 ? 14 : -10, 0]);              // they look at the lamps. So did you
  if (i === 0) nod(S('will') + 1.5, S('will') + 2.15, [3, 32, 0]); if (i === 1) nod(S('will') + 1.35, S('will') + 2.2, [4, -34, 4]); if (i === 3) nod(S('will') + 1.45, S('will') + 2.2, [3, 34, 0]); if (i === 4) nod(S('will') + 1.55, S('will') + 2.25, [2, -32, -4]);
  const A = (sg) => ({ w: [sg * 0.075, 0.985 + (i === 2 ? 0.0 : 0), i === 2 ? 0.31 : 0.235], f: [-sg * 0.8, -0.42, 0.25], p: [-sg * 0.25, -0.1, -1] }), cl = bump(t, S('cheers') + 0.12 + 0.03 * i, E('cheers') + 0.42, 0.14), q = 0.5 + 0.5 * Math.cos((t - 0.02 * i) * 2 * Math.PI * 4.2);
  const gs = ez(t, THUD + 0.03 + 0.015 * i, THUD + 0.17 + 0.02 * i) * (1 - ez(t, CUT1 + 0.5, CUT1 + 0.9)), up = t0 >= TAIL ? 0 : clamp(spring(t, HANDSUP + 0.022 * i + (i === 2 ? 0.16 : 0), { freq: 3.4, damp: 0.5 }), 0, 1.14) * (t < S('always') ? 1 : 1);
  for (const [sd, sg] of [['R', -1], ['L', 1]]) {
    let B = A(sg); const M = (Q, k) => { B = { w: lerp3(B.w, Q.w, k), f: lerp3(B.f, Q.f, k), p: lerp3(B.p, Q.p, k) }; };
    M({ w: [sg * (0.045 + 0.055 * q), 1.14, i === 2 ? 0.34 : 0.27], f: [-sg * 0.15, 0.75, 0.65], p: [-sg, 0, 0.05] }, cl);
    M({ w: [sg * 0.275, 1.47, 0.1], f: [sg * 0.08, 1, 0.06], p: [0, -0.05, 1] }, up);
    P['arm' + sd] = { ik: B.w, pole: [sg * 0.9, -0.6, -0.25] }; P['aim' + sd] = { finger: nrm(B.f), palm: nrm(B.p) };
    if (gs > 0.02) { const m = [sg * 0.125, 1.545, i === 2 ? 0.2 : 0.17]; P['arm' + sd].ik = lerp3(B.w, m, gs); P['aim' + sd] = { finger: nrm(lerp3(B.f, [-sg * 0.96, 0.22, 0.02], gs)), palm: nrm(lerp3(B.p, [0, 0, -1], gs)) }; }
  }
  const sh = mixHand(mixHand(EASY, PAPER, cl), PAPER, Math.min(1, Math.max(up, gs * 0.6))); setHands(G[i], sh, sh);
  if (gs > 0.3) ex = 'shocked'; else if (t > CUT1) ex = EXB[i]; if (t > S('please') - 0.2) ex = EXL[i]; hd = lerp3(hd, [9, 0, 0], gs * (1 - ez(t, CUT1, CUT1 + 0.3)));
  if (t > CUT1 && t < S('please') - 0.2) hd = add3(hd, [5, -x * 14, 0]);
  if (i === 2) {
    if (t >= GONE[1]) { const pt = Math.exp(-(t - GONE[1]) * 0.012), w = Math.sin(t * 2 * Math.PI * 2.1); P.chest[0] += 4.2 * pt * w; P.lift = 0.011 * pt * w; hd = add3(hd, [-3 * pt * w, 0, 0]); if (gs < 0.3) ex = 'puff'; }          // stairs
    if (away(t)) return arm(t);
  }
  P.head = hd; P.expr = ex; return P;
}
// the Colonel, where you were not looking: beside the pedestal, one step out of the picture
const CPOS = [1.09, 0, -0.1], SPOT = [PEDX[0] + 0.076, PED + 0.262, PEDX[2] + 0.015];
let GR = [0, 0, 0], TILT = 0;
function arm(t) {
  const k = ez(t, HIN, HIN + 0.42) * (1 - ez(t, HOUT, HOUT + 0.36)), tp = ez(t, TIP, TIP + 0.22) * (1 - ez(t, UNTIP, UNTIP + 0.18)); TILT = 118 * tp; GR = lerp3([1.02, 1.3, 0.1], add3(SPOT, [0.012 * (1 - tp), 0.035 * (1 - tp), 0]), k);
  const w = add3(GR, [0.142, 0.036, 0.004]), L = toLocal(CPOS, -90, w); setHands(G[2], { c: [0.42, 0.45, 0.5, 0.55], s: 0.1, th: 0.55 }, EASY);
  return { pos: CPOS, yaw: -90, chest: [6, 0, 0], head: [6, 0, 0], armL: { ik: L, pole: [0.8, -0.8, -0.2] }, aimL: { finger: nrm([0.02, -0.24, 1]), palm: nrm([-0.35, -1, -0.2]) }, armR: { ik: [-0.2, 0.95, 0.12], pole: [-0.8, -0.6, -0.3] }, expr: 'squint' };
}

// ------------------------------------------------------------------ Holmes, who has noticed you, and Watson, who has not
const yawTo = (p, e) => Math.atan2(e[0] - p[0], e[2] - p[2]) / D2R;
const HP = [-0.44, 0, 0.5], WP = [0.47, 0, 0.55], EH = [-0.3, 1.72, 2.3], EW = [0.36, 1.62, 2.28], EV = [0.02, 1.6, 2.62];
const both = (t) => t >= S('whole') - 0.12 && t < S('hand') - 0.1;
function poseH(t) {
  const P = { pos: HP, yaw: 34, chest: [2 + 0.6 * Math.sin(t * 1.3), 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3] }; let hd = [2, 0, 0], ex = 'flat', sh = EASY;
  let R = { w: [-0.2, 0.88, 0.12], f: [0.05, -1, 0.2], p: [1, 0, 0] }; const L0 = { w: [0.2, 0.88, 0.12], f: [-0.05, -1, 0.2], p: [-1, 0, 0] };
  const cup = t < S('who') - 0.15; CUP2.g.visible = cup; CUP2.set(0.5, 0);
  const lens = yawTo(HP, EH), tn = ez(t, E('one') + 0.22, S('you') - 0.3);                                                                   // he turns round, in no hurry at all
  if (cup) {
    const low = ez(t, E('one') + 0.1, E('one') + 0.7), H = holdCup(CUP2, P, lerp3([0.035, 1.5 + 0.006 * Math.sin(t * 5), 0.27], [0.19, 1.13, 0.27], low), lerp(26, 4, low)); mixArm(P, 'L', L0, H, 1); P.yaw = lerp(36, lens + 6, ease.sineInOut(clamp(tn * 1.15 - 0.15, 0, 1))); hd = lerp3([13, 0, 0], [1, lens - P.yaw, 0], tn); ex = tn < 0.9 ? 'think' : 'hard';
    // palm to the side, finger on top and coming straight out of the picture; the hand grows as it comes, and stops short of his face
    const p = clamp(spring(t, POINT, { freq: 3.6, damp: 0.86 }), 0, 1.1); if (p > 0) { const Lw = [-0.13, 1.54, 0.58], ew = add3(toLocal(HP, P.yaw, EH), [0.08, -0.22, 0]), big = 1.18 * (1 + 0.6 * p); R = { w: lerp3(R.w, Lw, p), f: lerp3([0.05, -0.2, 1], nrm(sub3(ew, Lw)), Math.min(1, p)), p: [1, -0.3, 0] }; sh = mixHand(EASY, AT_YOU, Math.min(1, p)); HO.hands.R.g.scale.setScalar(big); HO.hands.R.g.children[2].scale.y = 1 + 0.7 * Math.min(1, p); } else { HO.hands.R.g.scale.setScalar(1.18); HO.hands.R.g.children[2].scale.y = 1; }
  } else {
    HO.hands.R.g.scale.setScalar(1.18); HO.hands.R.g.children[2].scale.y = 1; mixArm(P, 'L', L0, L0, 0);
    if (t < S('whole') - 0.12) { P.yaw = 52; hd = [3, 20, 0]; ex = 'flat'; }
    else if (both(t)) { P.pos = [-0.3, 0, 0.42]; P.yaw = yawTo(P.pos, EV) - 4; hd = [3, 4, 0]; ex = 'flat'; if (t > S('watched') - 0.1) { hd = [5, 5, 3]; ex = 'hard'; } }
    else if (t < S('please') - 0.1) { P.yaw = lens + 8; hd = lerp3([2, 26, 0], [2, -8, 0], ez(t, S('glove') + 0.15, S('glove') + 0.55)); ex = 'proud'; const k = bump(t, S('glove') - 0.05, S('glove') + 1.6, 0.25); R = { w: lerp3(R.w, [-0.23, 1.33, 0.3], k), f: lerp3(R.f, [0.1, 1, 0.2], k), p: lerp3(R.p, [0.2, 0.1, 1], k) }; sh = mixHand(EASY, PAPER, k); }
    else if (t < S('looked') - 0.15) { P.yaw = 50; hd = lerp3([3, 18, 0], [9, 4, 0], ez(t, S('always'), S('always') + 0.5)); ex = 'tired'; }
    else if (t < ALL) { P.yaw = lens + 5; hd = [2, -5, 0]; ex = 'hard'; }
    else { P.pos = [0, 0, 0.1]; P.yaw = 3; hd = [-7 + 3 * ez(t, S('this') - 0.05, S('this') + 0.3), -3, 0]; ex = 'hard'; }
    if (POSTER) { P.pos = [0, 0, 0.5]; P.yaw = 2; hd = [-3, -2, 0]; }
  }
  P.armR = { ik: R.w, pole: [-0.8, -0.6, -0.3] }; P.aimR = { finger: nrm(R.f), palm: nrm(R.p) }; setHands(HO, cup ? GRIP : EASY, sh); P.head = hd; P.expr = talkH(t, ex); return P;
}
let POSTER = false;
const LEAN = E('witness') + 0.22, JUMP = WD('lord', 'lord') + 0.42;
function poseW(t) {
  const P = { pos: WP, yaw: -34, chest: [2, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3] }; let hd = [0, -4, 0], ex = 'sorry', R = { w: [-0.19, 0.84, 0.12], f: [0.05, -1, 0.2], p: [1, 0, 0] }, L = { w: [0.19, 0.84, 0.12], f: [-0.05, -1, 0.2], p: [-1, 0, 0] }, sR = EASY, sL = EASY;
  const lens = yawTo(WP, EW), to = (A, B, k) => ({ w: lerp3(A.w, B.w, k), f: lerp3(A.f, B.f, k), p: lerp3(A.p, B.p, k) });
  if (t < S('one') - 0.12) { const k = bump(t, S('nobody') + 0.1, E('nobody') + 0.3, 0.25); R = to(R, { w: [-0.33, 1.1, 0.26], f: [-0.5, 0.1, 1], p: [0, 1, 0.2] }, k); L = to(L, { w: [0.33, 1.1, 0.26], f: [0.5, 0.1, 1], p: [0, 1, 0.2] }, k); sR = sL = mixHand(EASY, PAPER, k); hd = [0, -6, 5 * k]; }
  else if (t < LEAN) { const u = t - S('who'); P.yaw = -20; hd = [0, -24, 0]; ex = 'calm'; if (u > 0.55) { hd = lerp3(hd, [0, lens + 20 + 24, 0], ez(u, 0.55, 0.95)); hd = lerp3(hd, [-3, lens + 20 - 22, 0], ez(u, 1.1, 1.45)); ex = 'puzz'; } }     // left of you, right of you
  else if (t < S('whole') - 0.12) {
    const k = ez(t, LEAN - 0.1, LEAN + 0.5), j = ez(t, JUMP, JUMP + 0.13), bk = ez(t, S('lord') + 1.95, E('lord') + 0.05); P.pos = [0.05, 0, lerp(lerp(0.62, 1.12, k), 0.86, j)]; P.yaw = 0; P.chest = [lerp(20 * k, -4, j), 0, 0]; hd = lerp3([-16 * k, 0, -7 * k], [2, 0, 0], j); ex = j > 0.3 ? 'jolt' : 'puzz'; hd = lerp3(hd, [0, -38, 0], bk); if (bk > 0.4) ex = 'sorry';
    const m = bump(t, JUMP, E('lord') + 0.4, 0.13); R = to(R, { w: [-0.16, 1.24, 0.22], f: [0.55, 0.65, 0.2], p: [0.2, 0, -1] }, m); sR = mixHand(EASY, PAPER, m);
  } else if (both(t)) { P.pos = [0.33, 0, 0.5]; P.yaw = yawTo(P.pos, EV); hd = [1, 0, 7]; ex = 'warm'; const k = ez(t, S('whole') + 0.1, S('whole') + 0.4); R = to(R, { w: [-0.29, 1.36, 0.22], f: [0.34 * Math.sin(t * 13), 1, 0.05], p: [0, 0, 1] }, k); sR = mixHand(EASY, PAPER, k); }           // well, one should be polite
  else if (t < S('glove') - 0.12) { P.yaw = lens - 16; hd = lerp3([-2, 12, 0], [-2, -18, 0], ez(t, WD('hand', 'hand') - 0.1, E('hand') + 0.1)); ex = 'warm'; const k = ez(t, S('hand') + 0.05, S('hand') + 0.3); R = to(R, { w: [-0.25, 1.4 + 0.02 * Math.sin(t * 15), 0.26], f: [0.05, 1, 0.1], p: [0.3, 0, 1] }, k); sR = mixHand(EASY, POINTY, k); }
  else { P.yaw = lens - 8; P.chest = [10, 0, 0]; hd = [-9, 8 + 4 * Math.sin((t - S('butler')) * 3), 7]; ex = 'puzz'; R = { w: [-0.05, 1.33, 0.235], f: [0.3, 0.92, -0.15], p: [0.2, 0, -1] }; sR = FISTY; L = { w: [-0.1, 1.1, 0.24], f: [-1, 0.05, 0.1], p: [0, 0.6, -1] }; if (t > E('butler') + 0.05) hd = lerp3(hd, [-4, -36, 0], ez(t, E('butler') + 0.02, E('butler') + 0.3)); }
  P.armR = { ik: R.w, pole: [-0.7, -0.6, -0.3] }; P.armL = { ik: L.w, pole: [0.7, -0.6, -0.3] }; P.aimR = { finger: nrm(R.f), palm: nrm(R.p) }; P.aimL = { finger: nrm(L.f), palm: nrm(L.p) }; setHands(WA, sL, sR); P.head = hd; P.expr = talkW(t, ex); return P;
}

// ------------------------------------------------------------------ pose(ts): everything but the camera
let CAM = null;
function pose(t0) {
  const t = wrapT(t0), fx = t0 < CUT1 || t0 >= TAIL;
  applyPose(PY, poseP(t)); G.forEach((c, i) => applyPose(c, poseG(i, t0))); applyPose(HO, poseH(t0)); applyPose(WA, poseW(t0));
  CARDS.forEach((c) => { c.visible = t0 >= S('please') - 0.1 && t0 < TAIL; });
  // the bottle: held at the fingertips, its mouth over the glass
  SWEAT(t, t >= GONE[1] && t0 < TAIL ? 1 : 0); LONG.visible = away(t); COAT.forEach((o) => { o.visible = !LONG.visible; }); BOT.visible = fx && away(t); if (BOT.visible) { BOT.position.set(...GR); BOT.rotation.set(0, 0, TILT * D2R); }
  const a = 118 * D2R, m = add3(SPOT, [-0.072 * Math.sin(a), 0.072 * Math.cos(a), 0]); DROPS.forEach((d, i) => { const u = (t - TIP - 0.17 - i * 0.12) / 0.13; d.visible = fx && u > 0 && u < 1; if (d.visible) d.position.set(m[0], lerp(m[1], PED + 0.13, u * u), m[2]); });
  const w = fx ? wpos(CUP.g, [0, 0.2, 0]) : [0, 0, 0]; PUFF.at(w, fx ? (t - TIP - 0.3) / 1.0 : -1); PUFF2.at(add3(headOf(PY, 0.02), [0.1, 0, 0.14]), fx ? (t - HIC) / 0.6 : -1); PUFF2.g.scale.setScalar(0.62);
  hall.rainT.offset.y = (t * 0.75) % 1; hall.light(lampAt(t0), flashAt(t0));
}
const at_ = (t, fn) => { pose(t); return fn(); };

// ------------------------------------------------------------------ camera: it is standing where you are standing
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6, o = {}) => ({ eye, look: tgt, fov, ap, ...o });
const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const A = look([0.05, 1.62, 2.74], [0.05, 1.622, 0], 44, 0.05);
const TWO = look([0.0, 1.55, 3.05], [0.0, 1.4, 0.3], 44, 0.25);
const HH = at_(S('you') + 0.3, () => headOf(HO, 0.06)), WH = at_(S('who') + 0.2, () => headOf(WA, 0.06));
const HC = look(EH, add3(HH, [0.02, -0.05, 0]), 42, 0.5), HX = look([EH[0] - 0.02, 1.69, 1.92], add3(HH, [0, -0.1, 0]), 40, 0.6);
const WC = look(EW, add3(WH, [-0.02, -0.01, 0]), 42, 0.5), WX = look([0.05, 1.61, 2.12], [0.05, 1.485, 0.6], 48, 0.35);
const HQ = look([HP[0] + 1.26, 1.68, HP[2] + 0.82], [HP[0] + 0.12, 1.62, HP[2] - 0.12], 42, 0.35);
const TWO2 = look(EV, [0.02, 1.46, 0.45], 46, 0.35);
const END = look([0, 2.03, 2.78], [0, 2.02, -3.2], 44, 0.06), WIDES = new Set();
const LINE = look([0, 2.16, 2.62], [0, 2.04, -3.2], 44, 0.03);
WIDES.add(LINE).add(END);
const SHOTS = [
  [0, A, nudge(A, 0.045)], [CUT1, TWO, nudge(TWO, 0.05)], [S('one') - 0.12, HC, nudge(HC, 0.1)], [S('who') - 0.15, WC, nudge(WC, 0.05)], [S('witness') - 0.15, HQ, nudge(HQ, 0.05)], [LEAN, WX, nudge(WX, 0.02)],
  [S('whole') - 0.12, TWO2, nudge(TWO2, 0.05)], [S('hand') - 0.1, WC, nudge(WC, 0.05)], [S('glove') - 0.12, HC, nudge(HC, 0.05)], [S('please') - 0.1, LINE, nudge(LINE, 0.045)], [S('butler') - 0.15, WC, nudge(WC, 0.09)], [S('always') - 0.12, HQ, nudge(HQ, 0.05)],
  [S('looked') - 0.15, HX, nudge(HX, 0.12)], [ALL, END, nudge(END, 0.02)], [TAIL, A, A],
];

const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A_, B_], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A_, stop: true });
  camKeys.push({ t: t1 - 1e-5, ...B_, ease: S_ });
});
const shotAt = (t) => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; return s; };
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 700);

// ------------------------------------------------------------------ light & grade: when the lamps go, everything goes
const GR0 = { bloom: 0.42, thr: 0.86, expo: 1.08, sat: 1.08, con: 1.06, vig: 0.32, lift: [0.01, 0.012, 0.018], gain: [1.02, 1.0, 0.98], fade: 0, fadeCol: [0, 0, 0] };
const gradeFor = (t) => { const L = lampAt(t), f = flashAt(t); return { ...GR0, expo: GR0.expo * (0.01 + 0.99 * L) * (1 + 0.5 * f * L), gain: lerp3(GR0.gain, [0.94, 1.0, 1.12], Math.min(1, f)) }; };

// ------------------------------------------------------------------ seek(t)

function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}

function seek(t) {
  const cs = rig.at(t), wide = t < CUT1 || t >= TAIL, sh = shotAt(t)[1], far = wide || WIDES.has(sh); if (t > THUD && t < THUD + 0.3) { const k = 0.012 * shake(t, THUD, { dur: 0.3, freq: 9 }); cs.eye = add3(cs.eye, [0, k, 0]); cs.look = add3(cs.look, [0, k, 0]); }
  CAM = cs.eye; pose(t); setCam(cs.eye, cs.look, cs.fov);
  HO.root.visible = !wide && sh !== LINE; WA.root.visible = HO.root.visible && sh !== END && sh !== HX;
  env.update(t, [[-1e6, 'hall'], [1e6, 'hall']], { focus: far ? [0, 1.8, -1.6] : cs.look, shadowSize: far ? 4.6 : 2.6, sunDir: [-0.45, 0.85, 0.75] });
  const f = flashAt(t); prac.begin();
  prac.put([0, 3.5, -1.3], '#ffd9a0', 1.7, 6, 1.4); for (const s of [-1, 1]) prac.put([s * 1.5, 4.3, -5.5], '#ffcf88', 1.3, 4.5, 1.5); prac.put([0.1, 3.4, 1.3], '#fff0dc', 0.6, 5, 1.4);
  prac.put([0, 4.3, -5.6], '#a8c4ff', 0.5 + 9 * f, 9, 1.2); if (!wide) prac.put([cs.eye[0] - 0.7, 2.2, cs.eye[2] - 0.5], '#ffe8d0', 0.35, 3.5, 1.4); if (t > POINT && t < S('who')) prac.put([0.5, 2.2, 2.0], '#bcd0ff', 2.4 * f, 4, 1.2);
  prac.end(); setRim(camera, [0.15, 0.6, -0.75], '#a9c4ff', 0.5 + 0.9 * f);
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

// captions: who is talking (a pill), then up to four words
const HOT = /^(will|cheers|nobody|one|you|who|witness|long|whole|watched|hand|white|hands|oh|butler|always|looked|time|don't)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', watson: 'Watson', i: 'I', "i'm": "I'm", lord: 'Lord' };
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
const PG = '#8ee86a'; void PG;
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], pym: ['LORD PYM', '#a4c6ff', 'rgba(10,20,50,0.9)', '#061028'], watson: ['WATSON', '#a8dc98', 'rgba(12,32,12,0.9)', '#0a200a'] };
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

// ---- the dare, the count, the question
const HOOK = [[-1, CUT1, ['You will see a murder.', 'You will miss the killer.'], '#ff5a4a', 'killer.', 0.07], [S('please') - 0.1, S('butler') - 0.15, ['6 suspects.', '12 white gloves.'], BR, 'gloves.', 0.07], [ALL, TAIL - 0.02, ['So who was it?', 'Say the number.'], BR, 'number.', 0.07]];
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
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), headOf(WA, 0), wpos(WA.parts.armR.hand), headOf(PY, 0), wpos(PY.parts.armR.hand), wpos(PY.parts.armL.hand), wpos(CUP.g, [0, 0.2, 0]), wpos(G[2].parts.armL.hand), wpos(BOT, [0, 0.07, 0]), ...G.map((c) => wpos(c.parts.armL.hand))];
    const d = Math.max(0.2, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(toScreen);
  };
  const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2));
  let m = 0; const on = (p) => p[0] > -0.1 * W && p[0] < 1.1 * W && p[1] > -0.1 * H && p[1] < 1.1 * H; // only what can be seen
  for (let i = 0; i < Math.min(a.length, b.length); i++) if ((on(a[i]) || on(b[i])) && Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
  return m < 400 ? m : 0;                                                       // the Colonel changing places in the dark is not a movement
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
  seek(t); drawHook(wrapT(t)); drawCaption(t);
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
const CASTL = [['holmes', HO], ['watson', WA], ['pym', PY], ...G.map((c, i) => ['guest ' + (i + 1), c])];
const faceBoxes = (t) => { const o = []; for (const [n, c] of CASTL) { if (!c.root.visible || (c === PY && t > THUD && t < TAIL)) continue; const hb = boxAt(headOf(c, 0.095), 0.12); if (hb) o.push([n, hb]); } return o; };
function textRects(t) {
  const R = []; seek(t);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(t); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  drawHook(wrapT(t), true).forEach((r) => R.push(['hook', r]));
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

// ---- the thumbnail: everybody who could have done it, and the only person who saw
const THUMB_T = +(q.get('thumbT') || S('this') + 0.45), PC = look([0, 1.965, 2.5], [0, 1.93, -3.2], 46, 0.02);   // the words stay inside the middle 3:4, which is all a profile grid shows
function thumb() {
  const t = THUMB_T, hold = rig.at; POSTER = true; rig.at = () => ({ ...PC, dist: 5 }); renderView(t, 1);
  g.globalCompositeOperation = 'copy'; g.drawImage(renderer.domElement, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,1)'; g.globalCompositeOperation = 'destination-over'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; seek(t); rig.at = hold;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.26); gr.addColorStop(0, 'rgba(6,8,14,0.92)'); gr.addColorStop(0.75, 'rgba(6,8,14,0.6)'); gr.addColorStop(1, 'rgba(6,8,14,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.26);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#06080c'; g.lineWidth = 24 * SCALE;
  for (const [s_, y, px, col] of [['YOU SAW IT.', 0.171, 156, '#ffd23e'], ['WHO DID IT?', 0.835, 150, '#ffffff']]) { g.font = font(800, px); g.strokeText(s_, W / 2, H * y); g.fillStyle = col; g.fillText(s_, W / 2, H * y); }
  g.restore(); POSTER = false; return out.toDataURL('image/jpeg', 0.95);
}
window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 8); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  thumb,
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end, c.who]),
  cues: { FA, FB, GONE, HIN, TIP, UNTIP, HOUT, GRAB, UP, SIP, GULP, HIC, FALL, THUD, CUT1, POINT, LEAN, JUMP, HANDSUP, TAIL, DUR, CUTS },
};
window.__dbg = { seek, pose, HO, WA, PY, G, CUP, wpos, headOf, T, TE, rig, camera, THREE, scene, faceCheck, faceBoxes, toScreen, wrapT };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
