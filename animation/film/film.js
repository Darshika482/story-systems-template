// WHAT IF SHERLOCK HOLMES FELL INTO YOUR BACKYARD? — one continuous take.
// Every frame is seek(t): a pure function of time. Rendered with sub-frame motion
// blur (several seeks across a 180° shutter, averaged in linear light) and captions.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { toon, setOutlineWidth, makeCanvas, canvasTexture, INK } from '../src/toon.js';
import { deg, mesh, geo, joint } from '../src/rig.js';
import { clamp, lerp, ramp, ez, pulse, ease, spring, keyed, makeTimeline, noise1, hash } from './lib/time.js';
import { CameraPath, screenTravel } from './lib/camera.js';
import { buildEnv, PRESETS } from './lib/env.js';
import { PuffPool, emit, splash, Ripples } from './lib/fx.js';
import { buildPerson, buildHolmesCast, buildWaxHolmes, buildYouCast, applyPose, poseBlend, walkParts, along, pathLen, tint, addCuffs } from './lib/cast.js';
import { buildNeighborhood, buildStation, buildTownHall, buildBakerStreet, buildLondon, buildPoliceCar, makeIcon, signTexture } from './lib/sets.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const yawTo = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;
const B0 = [300, 0, 0]; // 221B origin
const bk3 = (x, y, z) => [B0[0] + x, B0[1] + y, B0[2] + z];
const on = (t, a, b) => t >= a && t < b;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;   // a whole number of frames: the last one runs straight back into the first
const CUE = await (await fetch('./cues.json')).json();   // cough / key-press times shared with audio/score.py
await Promise.all(['700 100px Poppins', '600 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
PRESETS.smog = { ...PRESETS.london, fogN: 2.5, fogF: 24, sunI: 0.85, hemiI: 1.1, night: 0.3 };   // the yard behind 221B: thick, but you can see across it
PRESETS.interior = { ...PRESETS.dusk, top: new THREE.Color('#2a1a14'), hor: new THREE.Color('#5a3a28'), sun: new THREE.Color('#ffd2a0'), sunI: 0.55, hemiS: new THREE.Color('#ffd9b0'), hemiG: new THREE.Color('#4a2e22'), hemiI: 1.05, fog: new THREE.Color('#3a2a20'), fogN: 30, fogF: 120, night: 0.3, sunDisc: 0 };
const nb = buildNeighborhood(scene);
const st = buildStation(nb.W);
const th = buildTownHall(nb.W);
const bk = buildBakerStreet(scene);
const fxRoot = new THREE.Group(); scene.add(fxRoot);
const smoke = new PuffPool(fxRoot, 260, '#c9c9c4');
const darkSmoke = new PuffPool(fxRoot, 60, '#8f8c86');
const fogP = new PuffPool(fxRoot, 320, '#d9c891', { outlineScale: 0.5, opts: { emissive: '#6e6036', emissiveIntensity: 0.55 } });   // glows a little, so a puff on its dark side never turns into a brown ball
const water = new PuffPool(fxRoot, 60, '#d6f0ff', { outlineScale: 0.45 });
const ripples = new Ripples(fxRoot, 8);
const portal = new PuffPool(fxRoot, 40, '#9a9a94');
const soot = new PuffPool(fxRoot, 90, '#6e675a', { outlineScale: 0.5 });

// cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
const you = buildYouCast(); scene.add(you.root);
const wax = buildWaxHolmes(); scene.add(wax.root);
const NB_LOOKS = [
  { skin: '#f1c7a5', top: '#c2453c', pants: '#33415c', hair: '#2b1d14' },
  { skin: '#8d5a3b', top: '#e9c46a', pants: '#3b3f4a', hair: '#151110', hairStyle: 'curly' },
  { skin: '#e8b892', top: '#6a4c93', pants: '#2d3142', hair: '#b8860b', hairStyle: 'long', lipstick: true },
  { skin: '#c68a62', top: '#2a9d8f', pants: '#264653', hair: '#3b2416', hairStyle: 'bald', mustache: true, belly: 1.25 },
  { skin: '#f3d2b8', top: '#f4a261', pants: '#4a4e69', hair: '#7a3b1d', hairStyle: 'bun' },
  { skin: '#5e3b26', top: '#457b9d', pants: '#1d3557', hair: '#0f0b0a', glasses: true },
  { skin: '#eac0a0', top: '#8ab17d', pants: '#5c4d3c', hair: '#c9c3b6', mustache: true, belly: 1.15 },
  { skin: '#d9a07a', top: '#e76f51', pants: '#2b2d42', hair: '#4a2c1a', hairStyle: 'long' },
  { skin: '#f0c8a8', top: '#9b5de5', pants: '#3d405b', hair: '#1f1a17', hairStyle: 'curly', glasses: true },
];
const cuffMat = toon('#c9ced3');
const neighbors = NB_LOOKS.map((o, i) => { const p = buildPerson({ ...o, name: 'nb' + i, h: 0.96 + (i % 3) * 0.03 }); scene.add(p.root); p.cuffs = addCuffs(p, cuffMat); return p; });
// loot and tools for the 3 a.m. crowd
const tvProp = mesh(neighbors[1].parts.chest, new THREE.BoxGeometry(0.56, 0.4, 0.34), toon('#2c2f36'), { pos: [0, 0.33, 0.33] });
mesh(tvProp, new THREE.PlaneGeometry(0.46, 0.31), toon('#5d7a96'), { pos: [0, 0, 0.171] });
const shovel = joint(neighbors[0].parts.armR.hand, 'shovel', 0, -0.08, 0);
mesh(shovel, geo.cyl(0.016, 0.016, 1.05, 10), toon('#9a6a3a'), { pos: [0, 0, 0.2], rot: [Math.PI / 2, 0, 0] });
mesh(shovel, new THREE.BoxGeometry(0.2, 0.025, 0.26), toon('#9aa2aa'), { pos: [0, 0, 0.82] });
const lastN = buildPerson({ skin: '#f2c9a8', top: '#ffb4a2', pants: '#4a4e69', hair: '#8a5a3a', hairStyle: 'bun', glasses: true }); scene.add(lastN.root);
const officers = [0, 1, 2].map((i) => { const p = buildPerson({ style: 'uniform', top: '#1e2a4a', pants: '#1e2a4a', hat: 'police', skin: ['#e2b08c', '#a8714d', '#f0c8a8'][i], hair: '#2a1d14', mustache: i === 1 }); scene.add(p.root); return p; });
const dets = [
  buildPerson({ style: 'trench', coat: '#b99668', hat: 'fedora', top: '#3a3d45', pants: '#3a3d45', shoes: '#2a2420', mustache: true, skin: '#e2b08c', hair: '#3a2a20' }),
  buildPerson({ style: 'trench', coat: '#8f8a7a', hat: 'fedora', hatColor: '#3a3a40', top: '#2f3138', pants: '#2f3138', skin: '#c68a62', hair: '#151110' }),
];
dets.forEach((d) => scene.add(d.root));
{ const mudM = toon('#9a7246'); for (const s of ['legL', 'legR']) for (const [x, y, z, r] of [[0.03, -0.03, 0.12, 0.04], [-0.035, -0.05, 0.06, 0.036], [0.0, -0.02, 0.17, 0.03], [0.04, -0.055, -0.02, 0.032], [-0.03, 0.03, 0.0, 0.03]]) mesh(dets[0].parts[s].ankle, geo.sphere(14), mudM, { pos: [x, y, z], scale: [r, r * 0.6, r] }); }
const chief = buildPerson({ style: 'uniform', top: '#2a3550', pants: '#2a3550', belly: 1.4, hat: 'chief', hatColor: '#1a2238', mustache: true, hair: '#8a8a8a', skin: '#e9b48f' }); scene.add(chief.root);
chief.cuffs = addCuffs(chief, cuffMat);
const ALL = [holmes, you, wax, ...neighbors, lastN, ...officers, ...dets, chief];

// face shells are unlit: tint them with the light level
const faceMats = [];
for (const c of ALL) c.root.traverse((o) => { if (o.isMesh && o.material?.isMeshBasicMaterial && o.renderOrder === 2) faceMats.push(o.material); });

// props
const cars = [buildPoliceCar(nb.W, [-30, 0, -11.2], Math.PI / 2), buildPoliceCar(nb.W, [40, 0, -11.2], -Math.PI / 2), buildPoliceCar(nb.W, [-40, 0, -8.6], Math.PI / 2)];
const detCar = buildPoliceCar(nb.W, [40, 0, -8.3], -Math.PI / 2);
const mayorCar = buildPoliceCar(nb.W, [46, 0, -11.0], Math.PI / 2);

function screenCanvas(kind) {
  const c = makeCanvas(270, 540), g = c.getContext('2d');
  if (kind === 'home') { const gr = g.createLinearGradient(0, 0, 0, 540); gr.addColorStop(0, '#3a6ea5'); gr.addColorStop(1, '#ff8f6b'); g.fillStyle = gr; g.fillRect(0, 0, 270, 540); g.fillStyle = '#fff'; g.font = '700 64px Poppins'; g.textAlign = 'center'; g.fillText('9:41', 135, 150); }
  if (kind === 'podcast' || kind === 'arrested') {
    g.fillStyle = '#16161c'; g.fillRect(0, 0, 270, 540);
    g.fillStyle = '#b3122e'; g.fillRect(20, 60, 230, 230);
    g.fillStyle = '#e8b48f'; g.beginPath(); g.arc(135, 165, 62, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a1d17'; g.fillRect(88, 102, 94, 34); g.beginPath(); g.arc(112, 170, 7, 0, 7); g.arc(158, 170, 7, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = '800 34px Poppins'; g.textAlign = 'center'; g.fillText('TRUE CRIME', 135, 340); g.font = '600 26px Poppins'; g.fillText('with Dan', 135, 378);
    g.fillStyle = '#555'; g.fillRect(30, 430, 210, 8); g.fillStyle = '#fff'; g.fillRect(30, 430, 120, 8);
    if (kind === 'arrested') {
      g.strokeStyle = '#c9ced3'; g.lineWidth = 12; g.beginPath(); g.arc(100, 270, 26, 0, 7); g.stroke(); g.beginPath(); g.arc(170, 270, 26, 0, 7); g.stroke();
      g.save(); g.translate(135, 205); g.rotate(-0.25); g.strokeStyle = '#ff2a2a'; g.lineWidth = 10; g.strokeRect(-115, -38, 230, 76); g.fillStyle = '#ff2a2a'; g.font = '800 46px Poppins'; g.fillText('ARRESTED', 0, 16); g.restore();
    }
  }
  if (kind === 'rec') { g.fillStyle = '#20242a'; g.fillRect(0, 0, 270, 540); g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(60, 60, 18, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 34px Poppins'; g.fillText('REC', 90, 72); }
  return canvasTexture(c);
}
const SCREENS = { home: screenCanvas('home'), podcast: screenCanvas('podcast'), arrested: screenCanvas('arrested'), rec: screenCanvas('rec') };
// YOU's phone: add a screen on both faces of the phone box
const youScreen = new THREE.MeshBasicMaterial({ map: SCREENS.home });
youScreen.userData.outlineParameters = { visible: false };
// the phone hangs from the hand along the finger axis, so the screen's top is toward the wrist: turn it round
for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.136), youScreen); m.position.z = s * 0.0056; m.rotation.set(0, s < 0 ? Math.PI : 0, Math.PI); you.parts.phone.add(m); }
you.parts.phone.position.y = -0.12;   // held lower, so the thumb sits below the screen
// Holmes's phone (doorbell feed): screen = render target
const feedRT = new THREE.WebGLRenderTarget(Math.round(360 * SCALE), Math.round(640 * SCALE), { samples: 4 });
const feedCam = new THREE.PerspectiveCamera(40, 9 / 16, 0.05, 300);
const hPhone = new THREE.Group(); scene.add(hPhone);
mesh(hPhone, new THREE.BoxGeometry(0.082, 0.16, 0.01), toon('#1d1f24'));
const feedMat = new THREE.MeshBasicMaterial({ map: feedRT.texture });
feedMat.userData.outlineParameters = { visible: false };
const hScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.0729, 0.1296), feedMat); hScreen.position.z = 0.0056; hPhone.add(hScreen);
const _m4 = new THREE.Matrix4();
function placeHolmesPhone() {
  const h = wpos(holmes.parts.armR.hand, [0, -0.085, 0.02]);
  const e = headOf(holmes, 0.0);
  const Z = new THREE.Vector3(e[0] - h[0], 0, e[2] - h[2]).normalize();
  const Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3().crossVectors(Y, Z);
  hPhone.quaternion.setFromRotationMatrix(_m4.makeBasis(X, Y, Z));
  hPhone.position.set(h[0] + Z.x * 0.05, h[1] + 0.07, h[2] + Z.z * 0.05);   // in front of the fingers
  hPhone.updateMatrixWorld(true);
}
const hudC = makeCanvas(540, 960), hudG = hudC.getContext('2d');
// last neighbour's phone
const lnPhone = mesh(lastN.parts.armR.hand, new THREE.BoxGeometry(0.075, 0.15, 0.01), toon('#1d1f24'), { pos: [0, -0.09, 0.03] });
const lnScreen = new THREE.MeshBasicMaterial({ map: SCREENS.rec }); lnScreen.userData.outlineParameters = { visible: false };
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.136), lnScreen); m.position.z = 0.0056; m.rotation.z = Math.PI; lnPhone.add(m); const m2 = m.clone(); m2.position.z = -0.0056; m2.rotation.set(0, Math.PI, Math.PI); lnPhone.add(m2); }
// crossword newspaper in YOU's left hand
const xwC = makeCanvas(256, 300), xg = xwC.getContext('2d');
xg.fillStyle = '#f2eee4'; xg.fillRect(0, 0, 256, 300); xg.fillStyle = '#111'; xg.font = '800 30px Poppins'; xg.fillText('CROSSWORD', 30, 40);
for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) { xg.strokeRect(28 + i * 29, 60 + j * 29, 29, 29); if ((i * 5 + j * 3) % 7 === 0) xg.fillRect(28 + i * 29, 60 + j * 29, 29, 29); }
const paper = mesh(you.parts.armL.hand, new THREE.PlaneGeometry(0.28, 0.33), new THREE.MeshToonMaterial({ map: canvasTexture(xwC), side: THREE.DoubleSide }), { pos: [0.02, -0.14, 0.06], rot: [0, -Math.PI / 2, 0] });
// red gnome hat carried by YOU
const handHat = mesh(you.parts.armR.hand, new THREE.ConeGeometry(0.115, 0.36, 24), toon('#d23b32'), { pos: [0, -0.16, 0.05] });
// wedding ring
const ring = mesh(nb.W, geo.torus(0.05, 0.013), toon('#f2c94c', { emissive: '#7a5a10', emissiveIntensity: 0.3 }));
// icons
const icon = {};
for (const k of ['bubble', 'anchor', 'x3', 'x4', 'sparkle', 'sparkle2', 'rumble', 'rumble2', 'wave', 'bang', 'h1', 'h2', 'h3', 'h4']) icon[k] = makeIcon(fxRoot, k.startsWith('h') && k.length === 2 ? 'heart' : k.replace(/2$/, ''), 0.3);

// tent / phone glow lights
const tentLight = new THREE.PointLight(0x9fc4ff, 0, 4, 1.5); tentLight.position.set(0.2, 0.95, -2.0); scene.add(tentLight);
const gateLight = new THREE.PointLight(0xffd48a, 0, 14, 1.2); gateLight.position.set(6.5, 3.6, -5.6); scene.add(gateLight);
const porchLight = new THREE.PointLight(0xffd48a, 0, 12, 1.2); porchLight.position.set(0, 2.8, 7.3); scene.add(porchLight);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3();
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const rel = (c, p) => wpos(c.root, p);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
// world point -> character root space (given its pose pos/yaw)
const toLocal = (pos, yaw, w) => { const a = -deg(yaw), dx = w[0] - pos[0], dz = w[2] - pos[2]; return [dx * Math.cos(a) + dz * Math.sin(a), w[1] - pos[1], -dx * Math.sin(a) + dz * Math.cos(a)]; };

// pose sequence: segs = [[t0, fn(t) -> pose]], blended over `bl` seconds into each segment
function poseSeq(c, t, segs, bl = 0.3) {
  let i = 0;
  while (i < segs.length - 1 && t >= segs[i + 1][0]) i++;
  const P = segs[i][1](t);
  const b = segs[i][2] ?? bl;
  if (i > 0 && b > 0 && t < segs[i][0] + b) {
    const Pp = segs[i - 1][1](t);
    poseBlend(c, Pp, P, ease.sineInOut((t - segs[i][0]) / b));
  } else applyPose(c, P);
  return P;
}
// walk along a path between t0 and t1 (eases in and out)
// accel > 0: up to speed over that fraction of the time, then even, then slowing down (a brisk walk, not a long ease)
const trap = (u, a) => { const v = 1 / (1 - a); return u <= 0 ? 0 : u >= 1 ? 1 : u < a ? v * u * u / (2 * a) : u > 1 - a ? 1 - v * (1 - u) * (1 - u) / (2 * a) : v * (u - a / 2); };
function walk(path, t0, t1, kind = 'walk', extra = {}, y = 0, accel = 0) {
  const L = pathLen(path);
  return (t) => {
    const u = ramp(t, t0, t1);
    const s = accel ? trap(u, accel) : u - Math.sin(2 * Math.PI * u) / (2 * Math.PI);
    const d = s * L;
    const [x, z, yaw] = along(path, d);
    const step = kind === 'run' ? 1.8 : kind === 'sneak' ? 1.0 : 1.3;
    const amt = Math.min(1, Math.sin(Math.PI * u) * 2.2) * (t > t0 && t < t1 ? 1 : 0);
    const ex = typeof extra === 'function' ? extra(t) : extra;
    return { pos: [x, typeof y === 'function' ? y(t) : y, z], yaw, ...walkParts((d / step) * Math.PI * 2, kind, amt), expr: 'neutral', ...ex };
  };
}
const still = (P) => () => P;
// a cough: a quick inhale, then a sharp hunch peaking ~70 ms after the cue, a small aftershock, a settle
const alphaK = (x, tau) => (x > 0 ? (x / tau) * Math.exp(1 - x / tau) : 0);
function coughState(t, evs) {
  let k = 0, inh = 0, roll = 0;
  for (const [c, a] of evs) {
    const x = t - c;
    if (x < -0.25 || x > 1.0) continue;
    const b = a * (alphaK(x, 0.07) + 0.3 * alphaK(x - 0.14, 0.06));
    k += b; roll += b * (hash(c * 7.3) - 0.5) * 2;
    inh += a * Math.sin(Math.PI * clamp((x + 0.2) / 0.2, 0, 1));
  }
  return { k: Math.min(k, 1.25), inh: Math.min(inh, 1), roll };
}
// the body of a cough (legs give a little, the fist presses to the mouth, the other hand on the chest)
function coughBody(t, evs, kk = 1) {
  const c = coughState(t, evs), k = c.k * kk, inh = c.inh * kk, k1 = Math.min(k, 1);
  return {
    k, pelvis: [4 * k, 0, 0], chest: [6 + 24 * k - 7 * inh, 3 * c.roll, 4 * c.roll], neck: [5 * k - 4 * inh, 0, 0], head: [9 * k - 9 * inh, 0, 0],
    hipL: [-15 * k, 0, 0], hipR: [-15 * k, 0, 0], kneeL: 30 * k, kneeR: 30 * k, ankleL: -15 * k, ankleR: -15 * k, lift: -0.029 * k + 0.01 * inh,
    armR: { ik: [-0.085, 0.0, 0.215 - 0.03 * k1], space: 'headJ', pole: [-0.5, 0.9, 0.3] }, aimR: { finger: [1, 0.2, -0.3], palm: [0, -0.2, -1], space: 'headJ' },   // the hand laid across the mouth
    armL: { ik: [0.085, 0.37, 0.215], space: 'chest', pole: [0.9, 0.7, -0.3] }, aimL: { finger: [-1, 0.3, 0], palm: [0, 0, -1], space: 'chest' },
  };
}

// ------------------------------------------------------------------ key places
const POND = [-2.7, 0, -0.5], TENT = [0.2, 0, -2.7], GRILL = [2.7, 0, -1.4], MUD = [-1.15, 0, 0.9];
const HC = [-1.25, -0.45];          // Holmes coughing spot
const Y1 = [0.35, 0.45];            // YOU first mark
const HS = [0.45, -1.05];           // Holmes outside the tent
const YS = [-0.35, 0.45];           // YOU facing Holmes
const TENT_SIT = [0.22, 0, -2.15];
const TENT_DOOR = [0.22, 0, -1.9];     // sitting on the threshold, feet outside
const TENT_SQUAT = [0.22, 0, -1.33];   // rocked forward onto the same feet
const BELL = [5.08, 1.32, -4.76];
// the keypad on the tent wall: key centres, its outward normal, the zip seam beside it
const KEYPAD = (() => {
  const L = nb.tent.lock; L.updateWorldMatrix(true, false);
  const w = (x, y, z) => L.localToWorld(new THREE.Vector3(x, y, z));
  const n = w(0, 0, 1).sub(w(0, 0, 0)).normalize();
  const key = {};
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].forEach((k, i) => { key[k] = w(-0.04 + (i % 3) * 0.04, 0.055 - Math.floor(i / 3) * 0.04, 0.03).toArray(); });
  return { c: w(0, 0, 0).toArray(), n: n.toArray(), key };
})();
const LOCK = KEYPAD.c;
const keyAt = (k, out = 0) => add3(KEYPAD.key[k], KEYPAD.n, out);
const STN = [30, 0, -22.5];
const stn = (x, y, z) => [STN[0] + x, STN[1] + y, STN[2] + z];
const GNOME_H = [-3.05, -3.7];
const DET_BEND = [-2.05, -3.75];
const FRI_HIDE = (CUE.fridayWhip[0] + CUE.fridayWhip[1]) / 2;   // the time jump to Friday hides inside the whip's blur
const YF = yawTo([-1.42, 0.38], [POND[0], POND[2]]);
const WAX_AT = [-1.356, 0, -0.243];
const HREAL = [-0.907, 1.4];
// world point from a character-local offset at a fixed spot (yaw in degrees; +x is the character's left)
const wrel = (p2, yaw, [x, y, z]) => { const a = (yaw * Math.PI) / 180; return [p2[0] + x * Math.cos(a) + z * Math.sin(a), y, p2[1] - x * Math.sin(a) + z * Math.cos(a)]; };
const YAW_YS = yawTo(YS, HS);

// ------------------------------------------------------------------ London: 221B's back door opens onto a yard built just like yours
const LT = [309.0, 0, -0.5];                                // the clean-air tent (door +z)
const CLEAN_EYE = [LT[0], 1.25, LT[2] + 4.6];               // the held frame into its door; the last crane goes straight up from here
const LOOP = [CLEAN_EYE[0] - 0.9, 0, CLEAN_EYE[2] - 6.2];   // the opening shot carried over London: shot 0 + LOOP is where the film ends
const ld = buildLondon(scene, { tent: LT });
const HB = [302.9, 2.4], YB = [303.75, 1.15];               // Holmes and YOU in the sitting room
const L_OUT = [304.1, 2.25];                                // just inside the back door (the doorway is z 1.75..2.75 at x 304.5..304.75)
const H_YARD = [307.4, 1.3], H_TENT = [LT[0] + 0.62, LT[2] + 1.55];
const Y_STOP = [307.45, 2.15], Y_SQ = [LT[0], LT[2] + 1.37];
const DOOR_OPEN = [106.1, 106.4];
const BUILD0 = 106.75;                                      // the yard starts popping up round Holmes as he steps out
const PLANTS0 = T('plants') + 0.1;
// YOU's legs are a little shorter: the same seated pose sits lower
const Y_SIT = (pos, yaw, x = {}) => ({ ...H_SIT(pos, yaw), lift: -0.8, armL: { ik: [0.16, 0.44, 0.31], pole: [0.9, 0.5, -0.3] }, armR: { ik: [-0.16, 0.44, 0.31], pole: [-0.9, 0.5, -0.3] }, ...x });
const Y_SEAT = [LT[0], 0, LT[2] + 0.35];
// Holmes conducts the yard into being with his pipe hand
// the pipe beats time with the score (score.py: 100 bpm from 2.4 s): it bottoms out on every other beat, with the bass
const CONDUCT = (t, k = 1, ph = (t - 2.4) * Math.PI / 0.6) => ({ armR: { ik: [-0.32 - 0.12 * Math.sin(ph) * k, 1.38 - 0.12 * Math.cos(ph) * k, 0.34], pole: [-0.9, 0.4, -0.4] }, wristR: [0, 0, 25 * Math.sin(ph) * k], armL: { ik: [0.32, 1.12, 0.22], pole: [0.9, 0.6, -0.4] }, chest: [-5, 0, 0], head: [-6, 0, 0], expr: 'smug' });

// standard arm sets
const H_ARMS = { armR: { ik: [-0.09, 1.28, 0.2], pole: [-0.8, 0.9, -0.5] }, wristR: [-10, -20, -10], armL: { ik: [0.25, 0.9, 0.07], pole: [0.5, 1.4, -0.8] }, wristL: [0, -70, 0] };
// on the floor: knees up, feet flat 0.68 m ahead of the seat, hands resting on the knees
const SIT_LEGS = { lift: -0.86, hipL: [-128, 0, 18], hipR: [-128, 0, -18], kneeL: 76, kneeR: 76, ankleL: 0, ankleR: 0 };
const KNEE_HANDS = { armL: { ik: [0.17, 0.47, 0.33], pole: [0.9, 0.5, -0.3] }, armR: { ik: [-0.17, 0.47, 0.33], pole: [-0.9, 0.5, -0.3] } };
const H_SIT = (pos, yaw, x = {}) => ({ pos, yaw, ...SIT_LEGS, chest: [6, 0, 0], ...KNEE_HANDS, ...x });
// on a lawn chair: the seat of the trousers on the 0.45 m seat, feet flat
const CHAIR_SIT = (pos, yaw, x = {}) => ({ pos, yaw, seat: 0.45, hipL: [-84, 0, 6], hipR: [-84, 0, -6], kneeL: 76, kneeR: 76, ankleL: 0, ankleR: 0, chest: [-6, 0, 0], armL: { sh: [-35, 0, 18], el: -45 }, armR: { sh: [-35, 0, -18], el: -45 }, ...x });
const SQUAT = (pos, yaw, x = {}) => ({ pos, yaw, lift: -0.46, hipL: [-75, 0, 22], hipR: [-75, 0, -22], kneeL: 120, kneeR: 120, ankleL: -42, ankleR: -42, chest: [18, 0, 0], neck: [-12, 0, 0], armL: { ik: [0.2, 0.58, 0.34], pole: [1, 0.6, 0.2] }, armR: { ik: [-0.2, 0.58, 0.34], pole: [-1, 0.6, 0.2] }, ...x });
const KNEEL = (pos, yaw, x = {}) => ({ pos, yaw, lift: -0.4, hipL: [-12, 0, 8], hipR: [-12, 0, -8], kneeL: 105, kneeR: 105, ankleL: 40, ankleR: 40, chest: [24, 0, 0], ...x });
// shuffling along the floor on the seat: the hands plant beside the hips, then the seat swings between them (nothing slides)
function scoot(from, to, t0, t1, yaw0, yaw1 = yaw0, x = {}, hops = 2, lift0 = SIT_LEGS.lift) {
  const at = (s) => [lerp(from[0], to[0], s / hops), 0, lerp(from[2], to[2], s / hops)];
  const yawAt = (s) => lerp(yaw0, yaw1, s / hops);
  const plant = (k, side) => { const m = at(k + 0.5); return wrel([m[0], m[2]], yawAt(k + 0.5), [side * 0.25, 0.07, -0.06]); };
  return (t) => {
    const u = clamp((t - t0) / (t1 - t0), 0, 1) * hops;
    const k = Math.min(Math.floor(u), hops - 1), f = u - k;
    const g = ease.sineInOut(clamp((f - 0.35) / 0.65, 0, 1)), h = ease.sineInOut(clamp(f / 0.35, 0, 1));
    const pos = at(k + g), yaw = yawAt(k + g), up = Math.sin(Math.PI * g);
    const hand = (side) => { const a = plant(Math.max(k - 1, 0), side), b = plant(k, side); return [lerp(a[0], b[0], h), a[1] + (k > 0 ? Math.sin(Math.PI * h) * 0.07 : 0), lerp(a[2], b[2], h)]; };
    return { ...H_SIT(pos, yaw), lift: lift0 + 0.05 * up, chest: [-2 + 8 * up, 0, 0], head: [6, 0, 0],
      armL: { ik: toLocal(pos, yaw, hand(1)), pole: [0.7, 0.4, -0.6] }, aimL: { finger: [0.2, 0, 1], palm: [0, -1, 0] },
      armR: { ik: toLocal(pos, yaw, hand(-1)), pole: [-0.7, 0.4, -0.6] }, aimR: { finger: [-0.2, 0, 1], palm: [0, -1, 0] }, expr: 'neutral', ...x };
  };
}
// on hands and knees (diagonal gait: left hand with right knee)
const CRAWL = (pos, yaw, ph = 0, amt = 0) => {
  const s = Math.sin(ph) * amt, c = Math.cos(ph) * amt;
  return { pos, yaw, lift: -0.47, pelvis: [0, -4 * s, 0], chest: [78, 3 * s, 0], neck: [-32, 0, 0], head: [-26, 0, 0],
    hipL: [-14 * s, 0, 6], hipR: [14 * s, 0, -6], kneeL: 92, kneeR: 92, ankleL: 70, ankleR: 70,
    armL: { ik: [0.17, 0.06 + 0.06 * Math.max(0, -c), 0.46 - 0.09 * s], pole: [0.5, 0.7, 0.1] }, aimL: { finger: [0, 0, 1], palm: [0, -1, 0] },
    armR: { ik: [-0.17, 0.06 + 0.06 * Math.max(0, c), 0.46 + 0.09 * s], pole: [-0.5, 0.7, 0.1] }, aimR: { finger: [0, 0, 1], palm: [0, -1, 0] } };
};
function crawl(path, t0, t1, x = {}) {
  const L = pathLen(path);
  return (t) => {
    const u = ramp(t, t0, t1), d = (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI)) * L;
    const [px, pz, yaw] = along(path, d);
    const amt = Math.min(1, Math.sin(Math.PI * u) * 2.2) * (t > t0 && t < t1 ? 1 : 0);
    return { ...CRAWL([px, 0, pz], yaw, (d / 0.36) * Math.PI * 2, amt), expr: 'neutral', ...x };
  };
}
// upright on both knees (the crawl's legs, the body straight)
const KNEEL_UP = (pos, yaw, x = {}) => ({ ...CRAWL(pos, yaw), chest: [8, 0, 0], neck: [0, 0, 0], head: [4, 0, 0], armL: { ik: [0.22, 0.42, 0.12], pole: [0.9, 0.5, -0.4] }, armR: { ik: [-0.22, 0.42, 0.12], pole: [-0.9, 0.5, -0.4] }, aimL: null, aimR: null, ...x });
const CUFFED = { armL: { ik: [0.07, 0.93, -0.2], pole: [0.6, 1.1, -0.2] }, armR: { ik: [-0.07, 0.93, -0.2], pole: [-0.6, 1.1, -0.2] } };

// ------------------------------------------------------------------ HOLMES
const H_EXIT = walk([HB, L_OUT, [305.3, 2.1]], 105.6, 106.75, 'walk', { expr: 'smug' }, 0, 0.2);
const FALL0 = 0.45, FALL1 = 2.4;
function holmesFall(t) {
  const u = ramp(t, FALL0, FALL1);
  const cy = lerp(24.5, 0.75, u * u);
  const pitch = lerp(-200, 0, ease.cubicOut(u)) + Math.sin(t * 7) * 8 * (1 - u);
  const a = deg(pitch);
  const fl = Math.sin(t * 18) * 25;
  return {
    pos: [POND[0] - Math.sin(deg(30)) * Math.sin(a), cy - Math.cos(a), POND[2] - Math.cos(deg(30)) * Math.sin(a)], yaw: 30, pitch,
    armL: { sh: [-150 + fl, 0, 40], el: -30 }, armR: { sh: [-150 - fl, 0, -40], el: -30 }, hipL: [-30 - fl * 0.6, 0, 10], hipR: [-10 + fl * 0.6, 0, -10], kneeL: 50, kneeR: 30, expr: 'surprised',
  };
}
const POND_SIT = (t) => ({ ...H_SIT([POND[0] + 0.1, -0.28, POND[2] + 0.2], 35), chest: [-8, 0, 0], armL: { sh: [25, 0, 30], el: -8 }, armR: { sh: [25, 0, -30], el: -8 }, head: [0, Math.sin(t * 2.2) * 35, 0], expr: 'surprised' });
function holmesCough(t) {
  const C = coughBody(t, CUE.holmesCough);
  return { pos: [HC[0], 0, HC[1]], yaw: yawTo(HC, Y1) - 15, ...C, expr: C.k > 0.3 ? 'cough' : t > T('air') ? 'worried' : 'surprised' };
}
// steepled fingers under the chin (they ride on the chest, so a small cough carries them along)
const STEEPLE = { armL: { ik: [0.042, 0.48, 0.19], space: 'chest', pole: [0.9, 1.0, -0.1] }, armR: { ik: [-0.042, 0.48, 0.19], space: 'chest', pole: [-0.9, 1.0, -0.1] }, aimL: { finger: [-0.25, 1, 0.12], palm: [-1, 0, 0], space: 'chest' }, aimR: { finger: [0.25, 1, 0.12], palm: [1, 0, 0], space: 'chest' } };
function holmesLondon(t) {
  const { k, inh } = coughState(t, CUE.holmesCough);
  return { pos: [HC[0], 0, HC[1]], yaw: yawTo(HC, Y1) - 15, ...STEEPLE, chest: [4 + 16 * k - 4 * inh, 0, 0], neck: [5 * k, 0, 0], head: [-6 + 8 * k, 0, 0], expr: k > 0.3 ? 'cough' : 'thinking' };
}
const MAG_EYE = { armL: { ik: [0.06, 1.53, 0.3], pole: [0.9, 1.0, -0.3] }, aimL: { finger: [0, 1, 0.3], palm: [0, 0, 1] } };
// at the lock: sitting sideways inside, the wall at his left; the magnifier comes out through the zip seam,
// looks over the smudged keys, then taps 1-8-9 with its rim
const LOCK_SIT = [0.62, 0, -2.3];
const v3 = { sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm: (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); }, lerp: (a, b, u) => a.map((x, i) => x + (b[i] - x) * u) };
const SEAM = (() => { const y = KEYPAD.c[1], r = 1.15 * Math.sqrt(1 - (y / 1.3) ** 2), a = deg(122); return [TENT[0] - Math.cos(a) * r, y, TENT[2] + Math.sin(a) * r]; })();
const SEAM_IN = [lerp(SEAM[0], TENT[0], 0.3), 0.55, lerp(SEAM[2], TENT[2], 0.3)];
const HT = CUE.holmesTaps;
const LENS_KEYS = [[59.25, '1', 0.07], [59.45, '1', 0.055], [59.6, '8', 0.055], [59.7, '8', 0.05], [59.82, '9', 0.055], [HT[0] - 0.06, '1', 0.035],
  [HT[0], '1', 0.012], [(HT[0] + HT[1]) / 2, '8', 0.035], [HT[1], '8', 0.012], [(HT[1] + HT[2]) / 2, '9', 0.035], [HT[2], '9', 0.012], [HT[2] + 0.08, '9', 0.05]];
function lensAt(t) {
  let i = 0;
  while (i < LENS_KEYS.length - 2 && t >= LENS_KEYS[i + 1][0]) i++;
  const [ta, ka, oa] = LENS_KEYS[i], [tb, kb, ob] = LENS_KEYS[i + 1];
  return v3.lerp(keyAt(ka, oa), keyAt(kb, ob), ease.sineInOut(clamp((t - ta) / (tb - ta), 0, 1)));
}
function holmesAtLock(t) {
  const P = { ...H_SIT(LOCK_SIT, -90), head: [10, 55, 0], expr: 'deducing' };
  const out = ez(t, 58.85, 59.25) * (1 - ez(t, CUE.unlock + 0.02, CUE.unlock + 0.2));
  if (out <= 0) return P;
  const L = lensAt(t), n = KEYPAD.n;
  const d = v3.sub(L, SEAM), f = v3.nrm(add3(d, n, -v3.dot(d, n)));   // from the seam towards the lens, in the keypad's plane
  const W = v3.lerp(SEAM_IN, add3(add3(L, f, -0.2), v3.cross(f, n), -0.02), out);
  return { ...P, armL: { ik: toLocal(LOCK_SIT, -90, W), pole: [0.9, 0.1, -0.6] }, aimL: { finger: toLocal([0, 0, 0], -90, f), palm: toLocal([0, 0, 0], -90, n) } };
}
const holmesSegs = [
  [-1, holmesFall],
  [2.4, POND_SIT, 0.08],
  [3.55, walk([[POND[0] + 0.1, POND[2] + 0.1], [HC[0], HC[1]]], 3.55, 4.25, 'walk', { expr: 'surprised' }, (t) => lerp(-0.28, 0, ez(t, 3.55, 4.0))), 0.25],
  [4.25, holmesCough, 0.2],
  [T('london') - 0.1, holmesLondon, 0.4],
  [T('grill') + 0.1, (t) => ({ pos: [HC[0], 0, HC[1]], yaw: yawTo(HC, [GRILL[0], GRILL[2]]) - 20, ...H_ARMS, expr: 'neutral', head: [0, 0, 0] }), 0.4],
  // into the tent: turn round at the door, squat, sit back onto the threshold, shuffle in (the dome is too low to walk under)
  [12.95, walk([HC, [-0.5, -0.9], [0.22, -1.2]], 12.95, 14.35, 'walk', { ...H_ARMS, expr: 'neutral' }), 0.3],
  [14.35, still({ pos: [0.22, 0, -1.22], yaw: 0, ...H_ARMS, chest: [4, 0, 0], expr: 'neutral' }), 0.3],
  [14.65, still(SQUAT(TENT_SQUAT, 0, { expr: 'neutral' })), 0.3],
  [14.95, scoot(TENT_DOOR, TENT_SIT, 15.25, 15.75, 0), 0.3],
  [T('fog'), (t) => ({ ...H_SIT(TENT_SIT, 0), armR: { ik: [-0.05, 0.71, 0.2], pole: [-0.9, 0.2, -0.4] }, aimR: { finger: [0.3, 1, 0.2], palm: [0, 0, -1] }, head: [-6, 0, 0], expr: 'smug' }), 0.35],
  // and out again the same way, forwards (once YOU has crossed the frame)
  [17.3, scoot(TENT_SIT, TENT_DOOR, 17.3, 17.75, 0, 0, { expr: 'neutral' }), 0.3],
  [17.75, still(SQUAT(TENT_SQUAT, 0, { expr: 'neutral' })), 0.3],
  [18.05, still({ pos: [0.24, 0, -1.24], yaw: 20, ...H_ARMS, expr: 'neutral' }), 0.3],
  [18.3, walk([[0.24, -1.24], HS], 18.3, 18.7, 'walk', { ...H_ARMS, expr: 'neutral' }), 0.15],
  [18.7, (t) => ({ pos: [HS[0], 0, HS[1]], yaw: yawTo(HS, YS), ...H_ARMS, ...MAG_EYE, chest: [6, 0, 0], head: [6 + Math.sin(t * 1.3) * 4, Math.sin(t * 0.9) * 8, 0], expr: 'deducing' }), 0.4],
  [T('mud'), (t) => ({ pos: [HS[0], 0, HS[1]], yaw: yawTo(HS, YS), ...H_ARMS, ...MAG_EYE, chest: [14, 0, 0], head: [22, 0, 0], expr: 'deducing' }), 0.5],
  [T('rub'), (t) => ({ pos: [HS[0], 0, HS[1]], yaw: yawTo(HS, [MUD[0], MUD[2]]), ...H_ARMS, ...MAG_EYE, chest: [8, 0, 0], head: [10, 0, 0], expr: 'deducing' }), 0.5],
  [T('twitch'), (t) => ({ pos: [HS[0], 0, HS[1]], yaw: yawTo(HS, YS), ...H_ARMS, armR: { sh: [-8 + noise1(t * 14, 1) * 6, 0, -12], el: -20 + noise1(t * 17, 2) * 10 }, wristR: [noise1(t * 22, 3) * 30, noise1(t * 19, 4) * 25, noise1(t * 25, 5) * 25], head: [noise1(t * 9, 6) * 3, noise1(t * 7, 7) * 6, 0], expr: t > T('hungry') ? 'wild' : 'neutral' }), 0.3],
  [T('crossword') + 0.3, (t) => ({ pos: [HS[0], 0, HS[1]], yaw: yawTo(HS, YS) - 10, chest: [-10, 0, 0], head: [-8, 40, 0], armR: { ik: [0.12, 1.2, 0.2], pole: [-0.5, 0.6, 0.8] }, armL: { ik: [-0.12, 1.17, 0.22], pole: [0.5, 0.6, 0.8] }, expr: 'bored' }), 0.45],
  [T('podcast') + 0.2, (t) => ({ pos: [HS[0], 0, HS[1]], yaw: yawTo(HS, YS) + 8, chest: [16, 0, 0], head: [10, -12, 8], armL: { ik: [0.08, 0.95, -0.18], pole: [0.6, 1.1, -0.2] }, armR: { ik: [-0.08, 0.95, -0.18], pole: [-0.6, 1.1, -0.2] }, expr: 'deducing' }), 0.45],
  [T('solves'), (t) => ({ pos: [HS[0], 0, HS[1]], yaw: yawTo(HS, YS) + 8, chest: [4, 0, 0], head: [-4, 0, 0], armL: { ik: [0.08, 0.95, -0.18], pole: [0.6, 1.1, -0.2] }, armR: { ik: [-0.16, 1.8, 0.2], pole: [-0.9, 1.2, -0.2] }, aimR: { finger: [0, 1, 0.1], palm: [-1, 0, 0] }, expr: 'smug' }), 0.2],
  [T('host'), (t) => ({ pos: [HS[0], 0, HS[1]], yaw: yawTo(HS, YS) + 8, chest: [10, 0, 0], head: [6, 0, 0], armL: { ik: [0.08, 0.95, -0.18], pole: [0.6, 1.1, -0.2] }, armR: { ik: [-0.1, 1.35, 0.55], pole: [-0.9, 1.0, -0.2] }, aimR: { finger: [0, 0.2, 1], palm: [-1, 0, 0] }, expr: 'smug' }), 0.2],
  // 3 a.m.: down on his knees at the door and in on all fours
  [TE('host') + 0.05, walk([HS, [0.22, -1.12]], TE('host') + 0.05, TE('host') + 0.45, 'walk', H_ARMS), 0.2],
  [TE('host') + 0.45, still(KNEEL_UP([0.22, 0, -1.22], 180, { expr: 'wild' })), 0.35],
  [TE('host') + 0.8, still({ ...CRAWL([0.22, 0, -1.25], 180), expr: 'wild' }), 0.3],
  [TE('host') + 1.1, crawl([[0.22, -1.25], [0.22, -2.3]], TE('host') + 1.1, TE('host') + 2.15, { expr: 'wild' }), 0.05],
  [TE('host') + 2.15, (t) => ({ ...H_SIT([0.22, 0, -2.15], 180), armR: { ik: [-0.2, 0.85, 0.42], pole: [-0.9, 0.2, -0.3] }, aimR: { finger: [0, 1, 0.05], palm: [0, 0, -1] }, head: [14, 0, 0], expr: 'wild' }), 0.4],
  [T('morning') + 0.2, (t) => ({ ...H_SIT(TENT_SIT, 0), chest: [18, 0, 0], armR: { ik: [-0.02, 0.7, 0.28], pole: [-0.9, 0.2, 0.2] }, head: [12, 0, -8], expr: 'bored' }), 0],
  // out of the tent in the cardigan
  [T('night1') - 0.75, scoot(TENT_SIT, TENT_DOOR, T('night1') - 0.75, T('night1') - 0.25, 0, 0, { expr: 'smug' }), 0.3],
  [T('night1') - 0.25, still(SQUAT(TENT_SQUAT, 0, { expr: 'smug' })), 0.3],
  [T('night1') + 0.05, (t) => ({ pos: [0.35, 0, -1.25], yaw: 25, armL: { ik: [0.1, 1.2, 0.15] }, armR: { ik: [-0.1, 1.22, 0.15] }, chest: [-4, 0, 0], head: [-6, 15, 0], expr: 'smug' }), 0.4],
  [T('night1') + 0.9, (t) => ({ pos: [0.35, 0, -1.25], yaw: 25, armL: { ik: [0.1, 1.2 + Math.sin(t * 6) * 0.04, 0.15] }, armR: { ik: [-0.1, 1.22 + Math.cos(t * 6) * 0.04, 0.15] }, chest: [-4, 0, 0], head: [-6, 15, 0], expr: 'smug' }), 0.3],
  [T('hat') - 0.3, walk([[0.35, -1.25], [2.55, -0.72]], T('hat') - 0.3, T('hat') + 0.4, 'walk', { expr: 'smug' }), 0.25],
  [T('hat') + 0.4, (t) => ({ pos: [2.55, 0, -0.72], yaw: yawTo([2.55, -0.72], [GRILL[0], GRILL[2]]), chest: [lerp(0, 52, ez(t, T('hat') + 0.4, T('hat') + 0.8)) * (1 - ez(t, T('station') - 0.4, T('station') - 0.05)), 0, 0], head: [20, 0, 0], armL: { sh: [-30, 0, 30], el: -40 }, armR: { sh: [-30, 0, -30], el: -40 }, expr: 'smug' }), 0.3],
  [T('station') - 0.05, walk([[2.55, -0.72], [3.9, -3.4], [4.3, -4.9], [5.2, -5.8]], T('station') - 0.05, T('station') + 0.75, 'sneak', { expr: 'smug' }), 0.2],
  [T('station') + 0.75, walk([[26.2, -15.6], [28.9, -17.2]], T('station') + 0.75, T('station') + 1.35, 'sneak', { expr: 'smug' }), 0],
  [T('station') + 1.35, (t) => { const u = ez(t, T('station') + 1.35, T('cold') + 0.2); return { pos: [lerp(28.9, 29.2, u), lerp(0, 1.1, Math.sin(Math.PI * u)), lerp(-17.2, -18.9, u)], yaw: 180, pitch: lerp(0, 50, Math.sin(Math.PI * u)), armL: { sh: [-160, 0, 20], el: -10 }, armR: { sh: [-160, 0, -20], el: -10 }, hipL: [20, 0, 0], hipR: [30, 0, 0], kneeL: 50, kneeR: 40, expr: 'smug' }; }, 0.15],
  [T('cold') + 0.2, walk([[29.2, -18.9], [29.4, -26.15]], T('cold') + 0.2, T('cold') + 0.95, 'run', { expr: 'wild' }), 0.1],
  [T('cold') + 0.95, (t) => { const k = Math.floor((t - T('cold')) / 0.45); const pin = [[-0.35, 1.8, 0.62], [0.35, 1.55, 0.6], [-0.2, 1.3, 0.62], [0.3, 1.95, 0.58]][k % 4]; return { pos: stn(-0.6, 0, -3.65), yaw: 180, armR: { ik: pin, pole: [-0.9, 1.0, -0.2] }, aimR: { finger: [0, 0.3, 1], palm: [-1, 0, 0] }, ...MAG_EYE, chest: [6, 0, 0], head: [-6, Math.sin(t * 5) * 10, 0], expr: 'wild' }; }, 0.25],
  [T('chief') - 0.1, (t) => ({ pos: stn(-0.6, 0, -3.65), yaw: yawTo([STN[0] - 0.6, STN[2] - 3.65], [STN[0] + 1.5, STN[2] - 0.15]), armR: { ik: [-0.1, 1.45, 0.62], pole: [-0.9, 1.0, -0.2] }, aimR: { finger: [0, 0.15, 1], palm: [-1, 0, 0] }, armL: { ik: [0.1, 1.15, 0.15] }, chest: [4, 0, 0], expr: 'smug' }), 0.3],
  // inside the locked tent; the magnifier comes out through the zip
  [T('lock') + 0.1, holmesAtLock, 0],
  // the door rolls up; he shuffles round to face out, rocks onto his feet and strolls out, magnifier up
  [60.42, scoot(LOCK_SIT, [0.26, 0, -1.9], 60.42, 60.95, -90, 0, { armL: { ik: [0.12, 0.62, 0.3], pole: [0.9, 0.4, -0.3] }, aimL: { finger: [0, 1, 0.3], palm: [0, 0, 1] }, expr: 'smug' }), 0.15],
  [60.95, still(SQUAT([0.26, 0, -1.33], 0, { armL: { ik: [0.15, 0.85, 0.35], pole: [0.9, 0.6, -0.2] }, aimL: { finger: [0, 1, 0.3], palm: [0, 0, 1] }, expr: 'smug' })), 0.28],
  [61.23, still({ pos: [0.3, 0, -1.25], yaw: 0, ...H_ARMS, ...MAG_EYE, expr: 'smug' }), 0.27],
  [61.5, walk([[0.3, -1.25], [0.4, -0.95]], 61.5, 61.9, 'walk', { ...H_ARMS, ...MAG_EYE, expr: 'smug' }), 0.15],
  [T('real') - 0.2, (t) => ({ pos: [HREAL[0], 0, HREAL[1]], yaw: YF + 15, armR: { ik: [-0.05, 1.6, 0.22], pole: [-0.9, 0.8, -0.3] }, wristR: [0, 0, 0], armL: { ik: [0.22, 0.92, 0.0] }, chest: [-3, 0, 0], head: [-4, 0, 0], expr: 'smug' }), 0],
  [T('needfog') + 0.2, walk([HREAL, [2.0, -0.55], [3.9, -3.6], [4.3, -4.95], [5.6, -5.85], [11, -5.95]], T('needfog') + 0.2, T('needfog') + 9.0, 'walk', { armR: { ik: [-0.05, 1.6, 0.22], pole: [-0.9, 0.8, -0.3] }, expr: 'smug' }), 0.4],
  [T('films') - 0.6, (t) => ({ pos: [-2.45, 0, -2.55], yaw: 160 + Math.sin(t * 0.8) * 15, chest: [30, 0, 0], head: [20, 0, 0], ...H_ARMS, armL: { ik: [0.12, 0.95, 0.45], pole: [0.9, 1.0, -0.3] }, aimL: { finger: [0, -0.2, 1], palm: [0, 1, 0] }, expr: 'deducing' }), 0],
  [T('gnome'), walk([[-2.45, -2.55], GNOME_H], T('gnome'), T('gnome', 0.2), 'walk', { expr: 'neutral' }), 0.2],
  [T('gnome', 0.2), (t) => ({ ...SQUAT([GNOME_H[0], 0, GNOME_H[1]], 90), head: [-8, 0, 0], expr: 'gnome' }), 0.5],
  [T('shoes'), (t) => ({ ...SQUAT([GNOME_H[0], 0, GNOME_H[1]], 90), head: [16, 0, 0], expr: 'wild' }), 0.35],
  [T('tells'), (t) => ({ ...SQUAT([GNOME_H[0], 0, GNOME_H[1]], 90), chest: [34, 0, 0], head: [-10, 0, -10], armR: { ik: [-0.12, 1.08, 0.3], pole: [-0.9, 0.6, 0.2] }, aimR: { finger: [0.4, 1, 0.3], palm: [1, 0, 0] }, expr: 'smug' }), 0.35],
  [T('makes'), (t) => ({ ...SQUAT([GNOME_H[0], 0, GNOME_H[1]], 90), head: [-8, 0, 0], expr: 'gnome' }), 0.4],
  [T('night2') - 0.6, (t) => ({ ...CHAIR_SIT([0.45, 0, 1.82], 180), armR: { ik: [-0.12, 0.95, 0.32], pole: [-0.9, 0.4, -0.3] }, expr: 'neutral' }), 0],
  [T('takehim'), (t) => { const u = ez(t, T('takehim'), TE('takeyou') + 0.4); return { pos: [0.45, u * 1.3, 1.82 - u * 0.3], yaw: 180 + u * 60, lift: lerp(-0.405, 0, ez(t, T('takehim'), T('takehim') + 0.5)), hipL: [lerp(-84, -10, ez(t, T('takehim'), T('takehim') + 0.5)), 0, 6], hipR: [lerp(-84, -14, ez(t, T('takehim'), T('takehim') + 0.5)), 0, -6], kneeL: lerp(76, 20, ez(t, T('takehim'), T('takehim') + 0.5)), kneeR: lerp(76, 30, ez(t, T('takehim'), T('takehim') + 0.5)), armR: { ik: [-0.08, 1.98, 0.1], pole: [-0.9, 1, 0] }, armL: { sh: [-20, 0, 30], el: -20 }, expr: 'smug' }; }, 0.25],
  [T('hisair') - 0.4, (t) => ({ pos: [HB[0], 0, HB[1]], yaw: yawTo(HB, YB), armL: { ik: [0.042, 1.47, 0.19], pole: [0.9, 1.0, -0.1] }, armR: { ik: [-0.042, 1.47, 0.19], pole: [-0.9, 1.0, -0.1] }, aimL: { finger: [-0.25, 1, 0.12], palm: [-1, 0, 0] }, aimR: { finger: [0.25, 1, 0.12], palm: [1, 0, 0] }, expr: 'thinking' }), 0],
  // he can't watch YOU choke: out through the back door, flung open
  [105.6, H_EXIT, 0.3],
  [105.95, (t) => { const P = H_EXIT(t); return { ...P, armL: { ik: toLocal(P.pos, P.yaw, [304.66, 1.02, lerp(1.84, 2.05, ez(t, DOOR_OPEN[0], DOOR_OPEN[1]))]), pole: [0.9, 0.2, -0.3] } }; }, 0.15],
  [106.35, H_EXIT, 0.25],
  [106.75, walk([[305.3, 2.1], H_YARD], 106.75, 107.75, 'walk', (t) => CONDUCT(t), 0, 0.2), 0.3],
  [107.75, walk([H_YARD, H_TENT], 107.75, 109.55, 'walk', (t) => CONDUCT(t, 0.8), 0, 0.3), 0.2],
  [109.55, (t) => ({ pos: [H_TENT[0], 0, H_TENT[1]], yaw: yawTo(H_TENT, [LT[0], LT[2] + 0.5]), ...CONDUCT(t) }), 0.3],
  [PLANTS0 + 0.9, (t) => ({ pos: [H_TENT[0], 0, H_TENT[1]], yaw: yawTo(H_TENT, [LT[0] - 0.2, LT[2] + 1.6]), ...H_ARMS, head: [4, 28, 0], expr: 'smug' }), 0.45],
  [T('comesback') - 0.2, (t) => ({ pos: [H_TENT[0], 0, H_TENT[1]], yaw: yawTo(H_TENT, [LT[0] - 0.2, LT[2] + 1.6]), ...H_ARMS, chest: [-8, 0, 0], neck: [-16, 0, 0], head: [-34, 12, 0], expr: 'surprised' }), 0.55],
];

// ------------------------------------------------------------------ YOU
// setting the code: bent over the keypad, a fingertip on 1, 8, 9 at their cues
const YOU_LOCK = (() => { const c = KEYPAD.c, n = KEYPAD.n, h = Math.hypot(n[0], n[2]), nx = n[0] / h, nz = n[2] / h; return [c[0] + nx * 0.42 + nz * 0.22, 0, c[2] + nz * 0.42 - nx * 0.22]; })();   // a step to the right: the camera looks past his shoulder
const YOU_LOCK_YAW = yawTo([YOU_LOCK[0], YOU_LOCK[2]], [LOCK[0], LOCK[2]]);
const YOU_TIP = 0.12;   // wrist to fingertip (measured)
function youAtLock(t) {
  const taps = CUE.youTaps, code = ['1', '8', '9'];
  let i = taps.findIndex((c) => t < c + 0.15); if (i < 0) i = 2;
  const mv = ez(t, i > 0 ? taps[i - 1] + 0.15 : taps[0] - 0.7, taps[i] - 0.12);
  const press = Math.exp(-(((t - taps[i]) / 0.06) ** 2));
  const n = KEYPAD.n, f = v3.nrm(add3([-n[0], -n[1], -n[2]], [0, -1, 0], 0.35));
  let tip = add3(v3.lerp(keyAt(code[Math.max(i - 1, 0)], 0.05), keyAt(code[i], 0.05), mv), n, -0.045 * press);
  const back = ez(t, taps[2] + 0.15, taps[2] + 0.4);
  const W = v3.lerp(add3(tip, f, -YOU_TIP), add3(YOU_LOCK, [0, 1.0, 0]), back);
  const p = YOU_LOCK, y = YOU_LOCK_YAW;
  return { pos: p, yaw: y, lift: -0.1, hipL: [-38, 0, 6], hipR: [-30, 0, -6], kneeL: 46, kneeR: 40, ankleL: -10, ankleR: -10, chest: [30 * (1 - back), 0, 0], head: [12, 0, 0],
    armR: { ik: toLocal(p, y, W), pole: [-0.9, 0.6, -0.2] }, aimR: { finger: toLocal([0, 0, 0], y, f), palm: toLocal([0, 0, 0], y, [0, -1, 0]) },
    armL: { ik: [0.17, 0.95, 0.12], pole: [0.9, 0.6, -0.3] }, expr: 'happy' };
}
const youSegs = [
  [-1, (t) => ({ pos: [2.7, -5, 3.7], yaw: 180 })],
  [3.55, walk([[2.7, 3.7], [1.6, 1.6], Y1], 3.55, 6.35, 'walk', { armR: { ik: [-0.12, 1.18, 0.24], pole: [-0.7, 1.0, -0.6] }, wristR: [-20, -60, 10], expr: 'confused' }), 0],
  [6.35, (t) => ({ pos: [Y1[0], 0, Y1[1]], yaw: yawTo(Y1, HC), armR: { ik: [-0.135, 1.13, 0.2], pole: [-0.7, 1.0, -0.6] }, wristR: [-20, -60, 10], head: [0, 0, 0], expr: t > T('london') ? 'worried' : 'confused' }), 0.3],
  [T('grill') - 0.2, walk([Y1, [2.85, -0.62]], T('grill') - 0.2, T('grill', 0.18), 'walk', { expr: 'neutral' }), 0.3],
  [T('grill', 0.18), (t) => ({ pos: [2.85, 0, -0.62], yaw: yawTo([2.85, -0.62], [GRILL[0], GRILL[2]]), chest: [16, 0, 0], head: [14, 0, 0], armL: { ik: [0.14, 1.02 + Math.sin(t * 9) * 0.04, 0.5], pole: [0.9, 0.9, -0.4] }, armR: { ik: [-0.14, 1.02 + Math.cos(t * 9) * 0.04, 0.5], pole: [-0.9, 0.9, -0.4] }, expr: 'neutral' }), 0.3],
  [T('grill', 0.45), walk([[2.85, -0.62], [2.2, -0.95], [1.75, -1.3]], T('grill', 0.45), T('grill', 0.7), 'walk', { armL: { ik: [0.08, 1.0, 0.4] }, armR: { ik: [-0.08, 1.0, 0.4] }, expr: 'neutral' }), 0.3],
  [T('grill', 0.7), (t) => ({ pos: [1.75, 0, -1.3], yaw: -30, armL: { ik: [0.2, 0.98, 0.02], pole: [1, 1, 0.3] }, armR: { ik: [-0.2, 0.98, 0.02], pole: [-1, 1, 0.3] }, aimL: { finger: [0, -1, 0.4], palm: [-1, 0, 0] }, aimR: { finger: [0, -1, 0.4], palm: [1, 0, 0] }, chest: [-4, 0, 0], expr: 'happy' }), 0.4],
  [T('fog') + 0.6, walk([[1.75, -1.3], [0.6, -0.2], YS], T('fog') + 0.6, T('read') + 0.4, 'walk', { expr: 'neutral' }), 0.3],
  [T('read') + 0.4, (t) => ({ pos: [YS[0], 0, YS[1]], yaw: yawTo(YS, HS), armR: { ik: [-0.135, 1.13, 0.2], pole: [-0.7, 1.0, -0.6] }, wristR: [-20, -60, 10], expr: t > T('sailor') + 0.3 ? 'confused' : 'neutral' }), 0.3],
  [T('mud'), (t) => ({ pos: [YS[0], 0, YS[1]], yaw: yawTo(YS, HS), armR: { ik: [-0.135, 1.13, 0.2], pole: [-0.7, 1.0, -0.6] }, wristR: [-20, -60, 10], head: [28, 0, 0], chest: [6, 0, 0], expr: 'worried' }), 0.4],
  [T('rub'), walk([YS, [MUD[0], MUD[2]]], T('rub'), T('rub') + 0.55, 'walk', { expr: 'worried' }), 0.3],
  [T('rub') + 0.55, (t) => { const s = Math.sin((t - T('rub')) * 14); return { pos: [MUD[0], 0, MUD[2]], yaw: yawTo([MUD[0], MUD[2]], HS), hipL: [-25 * Math.max(0, s), 0, 0], kneeL: 50 * Math.max(0, s), hipR: [-25 * Math.max(0, -s), 0, 0], kneeR: 50 * Math.max(0, -s), armL: { sh: [-20, 0, 30], el: -30 }, armR: { sh: [-20, 0, -30], el: -30 }, head: [25, 0, 0], expr: 'worried' }; }, 0.2],
  [T('four') - 0.1, (t) => ({ pos: [MUD[0], 0, MUD[2]], yaw: yawTo([MUD[0], MUD[2]], HS), armL: { sh: [-10, 0, 25], el: -20 }, armR: { sh: [-10, 0, -25], el: -20 }, head: [-4, 0, 4], expr: 'nervous' }), 0.3],
  [T('twitch') - 0.3, walk([[MUD[0], MUD[2]], YS], T('twitch') - 0.3, T('twitch') + 0.5, 'walk', { expr: 'neutral' }), 0.3],
  [T('twitch') + 0.5, (t) => ({ pos: [YS[0], 0, YS[1]], yaw: yawTo(YS, HS), armR: { ik: [-0.2, 0.9, 0.05] }, armL: { ik: [0.2, 0.9, 0.05] }, expr: 'worried' }), 0.3],
  [T('crossword') - 0.2, (t) => ({ pos: [YS[0], 0, YS[1]], yaw: yawTo(YS, HS), armL: { ik: [0.06, 1.28, 0.5], pole: [0.9, 0.8, -0.3] }, aimL: { finger: [0, 1, 0.2], palm: [0, 0, 1] }, armR: { ik: [-0.2, 0.9, 0.05] }, expr: t > T('refuse') ? 'worried' : 'happy' }), 0.35],
  [T('podcast') - 0.1, (t) => ({ pos: [YS[0], 0, YS[1]], yaw: yawTo(YS, HS), armR: { ik: [-0.22, 1.42, 0.4], pole: [-0.9, 0.8, -0.3] }, aimR: { finger: [0, 1, 0.15], palm: [0.2, 0, 1] }, armL: { ik: [0.2, 0.9, 0.05] }, head: [12, 0, 0], expr: t > T('host') ? 'shocked' : 'happy' }), 0.35],
  [TE('host') + 0.05, walk([YS, [-1.4, 2.6], [-1.6, 7.5]], TE('host') + 0.05, TE('host') + 1.0, 'walk', { expr: 'neutral' }), 0.2],
  [TE('host') + 1.0, (t) => ({ pos: [0, -5, 9], yaw: 0 }), 0],
  [T('unplug') - 0.6, (t) => ({ pos: [4.55, 0, -5.25], yaw: 42, armR: { ik: toLocal([4.55, 0, -5.25], 42, [BELL[0] - 0.02, BELL[1], BELL[2] - 0.04 - 0.25 * ez(t, T('unplug', 0.6), T('unplug', 0.85), ease.backOut)]), pole: [-0.9, 0.6, -0.3] }, armL: { sh: [-10, 0, 20], el: -20 }, chest: [-6 * ez(t, T('unplug', 0.6), T('unplug', 0.85)), 0, 0], expr: t > T('nomore') ? 'happy' : 'neutral' }), 0],
  [TE('unplug') + 0.05, walk([[4.55, -5.25], [5.4, -5.75], [12, -5.85]], TE('unplug') + 0.05, TE('nomore') + 0.6, 'run', { armR: { ik: [-0.12, 1.25, 0.3], pole: [-0.9, 0.8, -0.3] }, expr: 'happy' }), 0.3],
  [TE('nomore') + 0.6, (t) => ({ pos: [0, -5, 9], yaw: 0 }), 0],
  [T('lock') - 0.5, youAtLock, 0],
  [CUE.youTaps[2] + 0.35, walk([[YOU_LOCK[0], YOU_LOCK[2]], [1.15, -0.55]], CUE.youTaps[2] + 0.35, CUE.youTaps[2] + 1.05, 'walk', { expr: 'happy' }), 0.3],
  [CUE.youTaps[2] + 1.05, (t) => ({ pos: [1.15, 0, -0.55], yaw: 230, armR: { ik: [0.07, 1.1, 0.19], pole: [-0.5, 0.9, 0.6] }, armL: { ik: [-0.07, 1.13, 0.17], pole: [0.5, 0.9, 0.6] }, expr: 'happy' }), 0.4],   // arms folded: it's locked
  [CUE.unlock + 0.05, (t) => ({ pos: [1.15, 0, -0.55], yaw: 230, chest: [-6, 0, 0], armR: { ik: [-0.2, 1.3, 0.3], pole: [-0.9, 0.6, -0.3] }, armL: { ik: [0.2, 1.3, 0.3], pole: [0.9, 0.6, -0.3] }, expr: 'shocked' }), 0.25],
  [FRI_HIDE, (t) => ({ pos: [0, -5, 9], yaw: 0 }), 0],
  [FRI_HIDE + 0.02, walk([[1.6, 2.8], [-0.6, 0.9], [-1.42, 0.38]], FRI_HIDE + 0.02, T('friday', 0.75), 'run', { expr: 'shocked' }), 0],
  [T('friday', 0.75), (t) => ({ ...KNEEL([-1.42, 0, 0.38], yawTo([-1.42, 0.38], [POND[0], POND[2]])), armL: { ik: [0.2, 0.55, 0.6], pole: [0.9, 0.5, -0.2] }, armR: { ik: [-0.2, 0.55, 0.6], pole: [-0.9, 0.5, -0.2] }, expr: 'shocked' }), 0.35],
  [T('wax') - 0.25, (t) => ({ pos: [-1.42, 0, 0.38], yaw: YF, armR: { ik: [-0.36, 1.34, 0.28], pole: [-0.9, 0.6, -0.4] }, armL: { ik: [-0.12, 1.22, 0.38], pole: [0.9, 0.6, -0.3] }, head: [4, -12, 0], expr: 'shocked' }), 0.55],
  [T('real') + 0.2, (t) => ({ pos: [-1.42, 0, 0.38], yaw: YF + 10, chest: [0, 25, 0], head: [-6, 55, 0], armL: { sh: [-10, 0, 20] }, armR: { sh: [-25, 0, -30], el: -30 }, expr: 'shocked' }), 0.4],
  [T('needfog'), (t) => ({ pos: [-1.42, 0, 0.38], yaw: yawTo([-1.42, 0.38], (() => { const p = holmes.root.position; return [p.x, p.z]; })()), armL: { sh: [-10, 0, 20] }, armR: { sh: [-10, 0, -20] }, expr: 'confused' }), 0.5],
  [T('saturday'), (t) => ({ pos: [-0.7, 0, -1.4], yaw: -60, expr: 'nervous' }), 0],
  [T('police', 0.2), (t) => ({ pos: [-0.7, 0, -1.4], yaw: yawTo([-0.7, -1.4], [4.3, -4.8]), armR: { ik: [-0.15, 1.05, 0.25], pole: [-0.9, 0.6, -0.3] }, wristR: [0, 0, 0], expr: 'nervous' }), 0.4],
  [T('gnome', 0.04), walk([[-0.7, -1.4], [-1.75, -3.0], [-2.35, -3.95]], T('gnome', 0.04), T('gnome', 0.3), 'run', { armR: { ik: [-0.15, 1.15, 0.3] }, expr: 'nervous' }), 0.25],
  [T('gnome', 0.3), (t) => { const p = [-2.35, 0, -3.95], y = yawTo([-2.35, -3.95], GNOME_H); return { pos: p, yaw: y, armR: { ik: toLocal(p, y, [GNOME_H[0] + 0.02, lerp(1.75, 1.32, ez(t, T('gnome', 0.34), T('gnome', 0.52))), GNOME_H[1] + 0.02]), pole: [-0.9, 0.8, -0.3] }, expr: 'nervous' }; }, 0.25],
  [T('gnome', 0.6), walk([[-2.35, -3.95], [-1.7, -2.85], [-1.25, -2.15]], T('gnome', 0.6), T('gnome', 0.6) + 0.8, 'walk', { expr: 'nervous' }), 0.3],
  [T('gnome', 0.6) + 0.8, (t) => ({ pos: [-1.25, 0, -2.15], yaw: yawTo([-1.25, -2.15], [-2.65, -3.7]), armL: { ik: [0.15, 1.08, 0.22] }, armR: { ik: [-0.15, 1.08, 0.22] }, aimL: { finger: [0, 1, 0], palm: [0, 0, 1] }, aimR: { finger: [0, 1, 0], palm: [0, 0, 1] }, expr: 'nervous' }), 0.35],
  [T('night2') - 0.6, (t) => ({ ...CHAIR_SIT([1.35, 0, 1.82], 180, { hipL: [-80, 0, 6], hipR: [-80, 0, -6] }), expr: 'neutral' }), 0],
  [T('takeyou') - 0.2, (t) => { const u = ez(t, T('takeyou') - 0.2, TE('takeyou') + 0.5); const fl = Math.sin(t * 16) * 30; return { pos: [1.35, u * 1.4, 1.82 - u * 0.4], yaw: 180 - u * 50, lift: lerp(-0.345, 0, ez(t, T('takeyou') - 0.2, T('takeyou') + 0.3)), armL: { sh: [-140 + fl, 0, 30], el: -20 }, armR: { sh: [-140 - fl, 0, -30], el: -20 }, hipL: [-20 + fl * 0.3, 0, 0], hipR: [-10 - fl * 0.3, 0, 0], kneeL: 40, kneeR: 30, expr: 'shocked' }; }, 0.15],
  [T('hisair') - 0.4, (t) => { const C = coughBody(t, CUE.youCough); return { pos: [YB[0], 0, YB[1]], yaw: yawTo(YB, HB) + 20, ...C, expr: C.k > 0.3 ? 'cough' : 'worried' }; }, 0],
  [106.2, (t) => { const C = coughBody(t, CUE.youCough, 0.5); return { pos: [YB[0], 0, YB[1]], yaw: lerp(yawTo(YB, HB) + 20, yawTo(YB, [304.6, 2.25]), ez(t, 106.2, 106.7)), ...C, head: [-4, 0, 0], expr: 'shocked' }; }, 0.3],
  [107.2, walk([YB, [304.0, 2.25], [305.3, 2.3], Y_STOP], 107.2, 108.75, 'run', { expr: 'happy' }, 0, 0.2), 0.3],   // out for air
  // a backyard, just like yours
  [108.75, (t) => ({ pos: [Y_STOP[0], 0, Y_STOP[1]], yaw: 100 + Math.sin((t - 108.75) * 1.6) * 10, head: [-6, Math.sin((t - 108.95) * 2.4) * 34, 0], armL: { sh: [-18, 0, 38], el: -28 }, armR: { sh: [-18, 0, -38], el: -28 }, expr: t < 109.1 ? 'shocked' : 'happy' }), 0.35],
  [109.6, walk([Y_STOP, Y_SQ], 109.6, 110.75, 'walk', { expr: 'happy' }, 0, 0.2), 0.3],
  [110.75, (t) => SQUAT([Y_SQ[0], 0, Y_SQ[1]], 0, { lift: -0.43, expr: 'happy' }), 0.3],
  [111.0, scoot([LT[0], 0, LT[2] + 0.8], Y_SEAT, 111.05, 111.55, 0, 0, { expr: 'happy' }, 2, -0.8), 0.3],
  // that's the clean air: a long breath in
  [111.6, (t) => { const b = ez(t, 111.75, 112.55, ease.sineInOut) * (1 - ez(t, 112.75, 113.2)); return Y_SIT(Y_SEAT, 0, { chest: [-2 - 9 * b, 0, 0], neck: [-4 * b, 0, 0], head: [-6 - 10 * b, 0, 0], expr: t > 111.75 ? 'bliss' : 'happy' }); }, 0.3],
  [T('comesback') - 0.05, (t) => Y_SIT(Y_SEAT, 0, { chest: [-4, 0, 0], neck: [-8, 0, 0], head: [-26, 0, 0], expr: 'confused' }), 0.5],
];

for (const [nm, sg] of [['holmes', holmesSegs], ['you', youSegs]]) sg.forEach((k, i) => { if (i && k[0] < sg[i - 1][0]) console.error(`${nm} pose keys out of order at ${k[0]}`); });
// ------------------------------------------------------------------ the wax dummy
const waxSegs = [
  [-1, (t) => ({ pos: [POND[0] + 0.05, 0.12 + Math.sin(t * 2.4) * 0.015, POND[2] - 0.95], yaw: 8, pitch: 90, armL: { sh: [-170, 0, 30], el: -10 }, armR: { sh: [-170, 0, -30], el: -10 }, expr: 'thinking' })],
  [T('wax') - 0.25, (t) => ({ pos: WAX_AT, yaw: YF, pitch: -4, armL: { sh: [0, 0, 8], el: -6 }, armR: { sh: [0, 0, -8], el: -6 }, head: [14, 0, 12], expr: 'thinking' }), 0.55],
  [T('real') + 0.35, (t) => ({ pos: [WAX_AT[0], 0.1, WAX_AT[2]], yaw: YF, pitch: -90, armL: { sh: [0, 0, 30] }, armR: { sh: [0, 0, -30] }, head: [0, 0, 20], expr: 'thinking' }), 0.35],
];

// ------------------------------------------------------------------ extras
function extrasPose(t) {
  // neighbours: 3 a.m. mischief, then the morning line-up
  const night = on(t, T('street') - 0.6, T('morning') + 0.3), line = on(t, T('morning') - 0.2, T('nomore') + 0.6);
  neighbors.forEach((n, i) => {
    n.root.visible = night && i < 2 || line;
    if (i === 0) shovel.visible = night && !line;
    if (i === 1) tvProp.visible = night && !line;
    if (!n.root.visible) { n.cuffs.set(false); return; }
    if (line) {
      const x = -4.2 + i * 1.2;
      applyPose(n, { pos: [x, 0, -14.7], yaw: 180 + (i % 2 ? -8 : 8), ...CUFFED, head: [18, (i % 3 - 1) * 10, 0], expr: ['sad', 'angry', 'sad', 'nervous', 'sad', 'angry', 'sad', 'sad', 'angry'][i] });
      n.cuffs.set(true);
    } else if (i === 0) {
      const dig = Math.sin(t * 6);
      applyPose(n, { pos: [1.0, 0, -16.9], yaw: 200, chest: [38 + dig * 10, 0, 0], armL: { ik: [0.06, 0.82 + dig * 0.06, 0.42], pole: [0.9, 0.8, -0.3] }, armR: { ik: [-0.04, 0.98 + dig * 0.06, 0.3], pole: [-0.9, 0.8, -0.3] }, aimR: { finger: [0, -0.3, 1], palm: [-1, 0, 0] }, expr: 'sly' }); n.cuffs.set(false);
    } else {
      applyPose(n, { ...walk([[9, -14.4], [-1, -14.4]], T('street') - 0.6, T('morning') + 0.3, 'sneak', { armL: { ik: [0.25, 1.22, 0.3], pole: [0.9, 0.8, -0.3] }, armR: { ik: [-0.25, 1.22, 0.3], pole: [-0.9, 0.8, -0.3] }, expr: 'sly' })(t) }); n.cuffs.set(false);
    }
  });
  // officers
  const o = officers;
  const lineup = on(t, T('morning') - 0.2, T('nomore') + 0.6), station = on(t, T('station') + 0.5, T('lock') + 0.3);
  o.forEach((p) => { p.root.visible = lineup || station; });
  if (lineup) {
    applyPose(o[0], { pos: [-5.6, 0, -13.2], yaw: 150, armL: { ik: [0.12, 1.2, 0.18] }, armR: { ik: [-0.12, 1.18, 0.2] }, expr: 'angry' });
    applyPose(o[1], { pos: [7.0, 0, -13.1], yaw: -150, armR: { ik: [-0.1, 1.2, 0.35] }, armL: { ik: [0.1, 1.15, 0.3] }, head: [20, 0, 0], expr: 'bored' });
    applyPose(o[2], walk([[-3.5, -13.4], [5.5, -13.4]], T('morning'), TE('nomore'), 'walk', { expr: 'angry' })(t));
  } else if (station) {
    applyPose(o[0], { pos: stn(-2.8, 0, -1.8), yaw: 150, armL: { ik: [0.1, 1.55, 0.25] }, armR: { ik: [-0.1, 1.55, 0.25] }, expr: 'shocked' });
    const cuff = t > T('chief', 0.5);
    applyPose(o[1], { pos: stn(1.5 + (cuff ? 0 : 1.6), 0, cuff ? -0.95 : -1.6), yaw: cuff ? 0 : -60, armL: { ik: [0.12, 1.0, 0.35] }, armR: { ik: [-0.12, 1.0, 0.35] }, chest: [cuff ? 20 : 0, 0, 0], expr: cuff ? 'angry' : 'shocked' });
    applyPose(o[2], { pos: stn(-3.6, 0, 1.0), yaw: -140, armL: { ik: [0.15, 1.5, 0.15] }, armR: { ik: [-0.15, 1.5, 0.15] }, expr: 'shocked' });
  }
  // chief at his desk
  chief.root.visible = station;
  if (station) {
    const caught = t > T('chief', 0.5);
    applyPose(chief, { ...CHAIR_SIT(stn(1.5, 0, -0.18), 0, { seat: null, lift: -0.5, kneeL: 84, kneeR: 84 }), ...(caught ? CUFFED : { armL: { ik: [0.18, 0.95, 0.45] }, armR: { ik: [-0.18, 0.95, 0.45] } }), chest: [caught ? 8 : 0, 0, 0], head: [caught ? 4 : -4, 0, 0], expr: t > T('chief') ? (caught ? 'sad' : 'shocked') : 'bored' });
    chief.cuffs.set(caught);
  } else chief.cuffs.set(false);
  // last neighbour filming over the side fence
  lastN.root.visible = on(t, T('films') - 1.2, TE('marriage') + 0.5);
  if (lastN.root.visible) applyPose(lastN, { pos: [-7.5, 0.22, -1.3], yaw: 95, armR: { ik: [-0.02, 1.86, 0.42], pole: [-0.9, 0.8, -0.3] }, aimR: { finger: [0, 1, 0.1], palm: [0, 0, 1] }, armL: { ik: [0.12, 1.64, 0.3] }, head: [10, 0, 0], expr: 'sly' });
  // detectives
  const dvis = on(t, T('police') - 0.4, TE('marriage') + 1.0);
  dets.forEach((d) => { d.root.visible = dvis; });
  if (dvis) {
    const D1 = poseSeq(dets[0], t, D1_SEGS);
    void D1;
    poseSeq(dets[1], t, [
      [-1, still({ pos: [4.75, 0, -5.1], yaw: -10, armL: { ik: [0.1, 1.2, 0.3] }, armR: { ik: [-0.1, 1.2, 0.32] }, head: [10, 0, 0], expr: 'bored' })],
      [T('police', 0.8), walk([[4.75, -5.1], [3.9, -3.9], [2.6, -3.2]], T('police', 0.8), T('gnome', 0.9), 'walk', { expr: 'bored' }), 0.2],
      [T('gnome', 0.9), still({ pos: [2.6, 0, -3.2], yaw: yawTo([2.6, -3.2], GNOME_H), armL: { ik: [0.12, 1.2, 0.18] }, armR: { ik: [-0.12, 1.18, 0.2] }, expr: 'bored' }), 0.3],
      [T('makes') - 0.1, walk([[2.6, -3.2], [3.8, -4.0], [4.6, -5.3], [8.4, -6.3]], T('makes') - 0.1, T('marriage') + 0.6, 'run', { expr: 'shocked' }), 0.3],
      [T('marriage') + 0.6, still({ pos: [8.6, 0, -6.4], yaw: 100, expr: 'bored' })],
    ]);
  }
}
const D1_SEGS_SRC = () => [
      [-1, still({ pos: [4.0, 0, -5.0], yaw: 0, armL: { ik: [0.15, 1.0, 0.1] }, expr: 'angry' })],
      [T('police', 0.7), walk([[4.0, -5.0], [2.4, -4.0], [1.4, -4.25], [-0.95, -4.2], DET_BEND], T('police', 0.7), T('bends') + 0.4, 'walk', { expr: 'angry' }), 0.2],
      [T('bends') + 0.4, (tt) => ({ pos: [DET_BEND[0], 0, DET_BEND[1]], yaw: -90, chest: [40 * ez(tt, T('bends') + 0.4, T('bends') + 1.1), 0, 0], pelvis: [12 * ez(tt, T('bends') + 0.4, T('bends') + 1.1), 0, 0], neck: [-30, 0, 0], head: [-14, 0, 0], armL: { ik: [0.18, 0.62, 0.36] }, armR: { ik: [-0.18, 0.62, 0.36] }, expr: 'sly' }), 0.3],
      [T('tells') + 0.3, (tt) => ({ pos: [DET_BEND[0], 0, DET_BEND[1]], yaw: -96, chest: [lerp(38, 20, ez(tt, T('tells') + 0.3, T('tells') + 0.9)), 0, 0], pelvis: [lerp(12, 4, ez(tt, T('tells') + 0.3, T('tells') + 0.9)), 0, 0], neck: [-18, 0, 0], head: [-6, 22, 0], armL: { ik: [0.18, 0.62, 0.36] }, armR: { ik: [-0.18, 0.62, 0.36] }, expr: 'nervous' }), 0.3],
      [T('makes'), walk([DET_BEND, [-0.95, -4.2], [1.4, -4.25], [2.4, -4.0], [4.3, -5.2], [6.4, -6.3]], T('makes'), T('marriage') + 0.9, 'run', { expr: 'nervous' }), 0.3],
      [T('marriage') + 0.9, still({ pos: [6.4, 0, -6.3], yaw: yawTo([6.4, -6.3], [5.6, -6.95]), head: [20, 0, 0], expr: 'sad' }), 0.4],
];
const D1_SEGS = D1_SEGS_SRC();
let ringStart = null;
function ringFrom() {
  if (ringStart) return ringStart;
  poseSeq(dets[0], T('marriage') - 0.05, D1_SEGS);
  ringStart = wpos(dets[0].parts.armL.hand, [0, -0.06, 0]);
  return ringStart;
}
ringFrom(); // resolve once at load, before any frame is posed
// where the mouth is at each cough (posed once, at load): the puffs of that cough keep coming from there
const mouthCache = new Map();
function mouthAt(c, segs, tc) {
  const key = c.root.name + tc;
  if (!mouthCache.has(key)) {
    poseSeq(c, tc + 0.07, segs);
    const p = wpos(c.parts.headJ, [0, 0.03, 0.17]);
    const d = (o) => { const q = wpos(c.parts.headJ, o); return [q[0] - p[0], q[1] - p[1], q[2] - p[2]]; };
    const f = d([0, 0.03, 1.25]); f[1] = Math.max(f[1], -0.15);   // out, not down at the feet, even when he doubles over
    const fl = Math.hypot(...f);
    mouthCache.set(key, { p, f: f.map((x) => x / fl), s: d([1, 0.03, 0.25]), u: [0, 1, 0] });
  }
  return mouthCache.get(key);
}
for (const [tc] of CUE.holmesCough) mouthAt(holmes, holmesSegs, tc);
for (const [tc] of CUE.youCough) mouthAt(you, youSegs, tc);

// ------------------------------------------------------------------ camera
const hHead = () => headOf(holmes, 0.05);
const yHead = () => headOf(you, 0.05);
const phoneW = () => wpos(you.parts.phone);
const hPhoneScreen = () => wpos(hScreen);
const detFeet = () => { const a = wpos(dets[0].parts.legL.ankle), b = wpos(dets[0].parts.legR.ankle); return [(a[0] + b[0]) / 2, 0.06, (a[2] + b[2]) / 2]; };
const hPhoneNormal = () => { const a = wpos(hScreen, [0, 0, 0]), b = wpos(hScreen, [0, 0, 1]); return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; };
const H_REST = (() => { applyPose(holmes, { pos: [HC[0], 0, HC[1]], yaw: yawTo(HC, Y1) - 15, chest: [7, 0, 0] }); return headOf(holmes, 0.05); })();
const H_COUGH = (() => { const a = deg(yawTo(HC, Y1) - 15); return add3(H_REST, [Math.sin(a) * 0.12, -0.13, Math.cos(a) * 0.12]); })();   // between upright and doubled over
const SWAP = T('street') + 0.25;   // through the phone screen into the doorbell feed
const LOCK_EYE = (() => { const n = KEYPAD.n, h = Math.hypot(n[0], n[2]), nx = n[0] / h, nz = n[2] / h; return [LOCK[0] + nx * 0.55 - nz * 0.33, LOCK[1] + 0.3, LOCK[2] + nz * 0.55 + nx * 0.33]; })();
const feedPose = { eye: [BELL[0], BELL[1], BELL[2] - 0.05], look: [2.6, 0.75, -14.5] };

const camKey0 = { t: 0, eye: [0.9, 17.5, 6.2], look: [-2.7, 24.6, -0.5], fov: 58 };
const camKeys = [
  // 0 · the fall
  camKey0,
  { t: 0.9, eye: [0.8, 15.0, 5.6], look: () => wpos(holmes.parts.chest), fov: 54, mode: 'flow' },
  { t: 1.9, eye: [1.0, 5.0, 4.6], look: () => wpos(holmes.parts.chest), fov: 50, mode: 'flow' },
  { t: 2.45, eye: [1.35, 1.55, 3.8], look: [-2.5, 0.5, -0.5], fov: 47, mode: 'flow' },
  { t: 3.5, eye: [1.05, 1.45, 3.0], look: [-2.2, 0.7, -0.5], fov: 45 },
  // 1 · the cough, YOU walks past the lens
  { t: 4.6, eye: [1.0, 1.5, 2.85], look: [-1.1, 1.15, -0.4], fov: 46 },
  { t: 6.3, eye: [0.25, 1.62, 1.85], look: H_COUGH, fov: 41, mode: 'flow' },   // a fixed aim: the cough moves him in the frame
  { t: 8.0, eye: [-0.4, 1.7, 1.3], look: H_COUGH, fov: 41 },
  // 2 · London in a thought bubble
  { t: 9.6, eye: [-0.3, 1.72, 1.35], look: add3(H_REST, [0.18, 0.4, 0]), fov: 40 },
  { t: 11.15, eye: [-0.25, 1.72, 1.4], look: add3(H_REST, [0.2, 0.4, 0]), fov: 41 },
  // 3 · the grill, the duct, the tent
  { t: 11.95, eye: [2.35, 1.8, -3.85], look: [2.75, 1.08, -0.85], fov: 44, ease: ease.expoInOut },
  { t: 12.9, eye: [3.3, 1.8, -3.4], look: [2.6, 1.0, -0.8], fov: 43, mode: 'flow', lookMode: 'stop' },
  { t: T('grill', 0.45), eye: [4.5, 1.9, -1.3], look: [2.4, 1.0, -1.2], fov: 44, mode: 'flow' },
  { t: 14.0, eye: [3.6, 1.95, 1.2], look: [1.6, 0.8, -2.0], fov: 44, mode: 'flow' },
  { t: 15.0, eye: [1.5, 1.75, 0.9], look: [0.4, 0.95, -2.3], fov: 44, mode: 'flow', lookMode: 'stop' },
  // 4 · "That's the fog." — a held, centred frame
  { t: T('fog') + 0.1, eye: [0.2, 1.32, 1.85], look: [0.2, 0.8, -2.6], fov: 40 },
  { t: T('read') - 0.2, eye: [0.25, 1.36, 1.7], look: [0.2, 0.8, -2.6], fov: 39 },
  // 5 · reading YOU over Holmes's shoulder
  { t: T('read') + 0.5, eye: [1.0, 1.55, 1.25], look: () => hHead(), fov: 40, mode: 'flow', lookMode: 'stop' },
  { t: T('read') + 1.15, eye: [1.85, 1.7, -0.75], look: () => hHead(), fov: 38, mode: 'flow', lookMode: 'stop' },
  { t: T('read') + 1.6, eye: [1.4, 1.74, -1.85], look: () => add3(yHead(), [0, -0.1, 0]), fov: 34 },
  { t: T('sailor') + 0.7, eye: [1.3, 1.72, -1.75], look: () => add3(yHead(), [0, 0.12, 0]), fov: 36, mode: 'flow' },
  { t: T('mud') + 0.9, eye: [0.55, 0.48, 0.22], look: () => add3(rel(you, [0, 0, 0.05]), [0, 0.16, 0]), fov: 44 },
  { t: T('rub') + 0.95, eye: [-0.78, 0.55, -1.4], look: () => add3(rel(you, [0, 0, 0]), [0, 0.72, 0]), fov: 46, mode: 'flow' },   // low, in front: the whole of him scrubbing his shoes in the mud   // low and in front: the shoes in the mud, the whole of him scrubbing, then crane up to his face
  { t: T('four') + 0.7, eye: [0.1, 1.55, -0.9], look: () => add3(yHead(), [0, 0.25, 0]), fov: 40 },
  // 6 · twitching fingers, the hungry brain, crossword, podcast
  { t: T('twitch') + 0.6, eye: [-1.55, 1.45, -1.3], look: [0.36, 1.2, -1.0], fov: 42 },
  { t: T('hungry') + 0.5, eye: () => rel(holmes, [-0.3, 1.78, 1.0]), look: () => hHead(), fov: 34 },
  { t: T('crossword') + 0.6, eye: wrel(YS, YAW_YS, [0.42, 1.62, -0.75]), look: () => add3(hHead(), [0, -0.15, 0]), fov: 36 },
  { t: T('refuse') + 0.5, eye: wrel(YS, YAW_YS, [0.36, 1.6, -0.6]), look: () => add3(hHead(), [0, -0.15, 0]), fov: 35 },
  { t: T('podcast') + 0.45, eye: wrel(YS, YAW_YS, [0.0, 2.35, -0.9]), look: () => add3(hHead(), [0, -0.2, 0]), fov: 38, mode: 'flow' },
  { t: T('podcast') + 1.25, eye: wrel(YS, YAW_YS, [-0.44, 1.64, -0.62]), look: () => add3(hHead(), [0, -0.3, 0]), fov: 36 },
  { t: T('solves') + 0.5, eye: wrel(YS, YAW_YS, [-0.42, 1.6, -0.5]), look: () => add3(hHead(), [0, -0.3, 0]), fov: 35, mode: 'flow' },
  { t: T('host') + 0.55, eye: wrel(YS, YAW_YS, [-0.34, 1.56, -0.12]), look: [0.02, 1.54, 0.16], fov: 30 },   // where the phone is: tracking it would jerk when YOU lowers it
  // 7 · 3 a.m. — into Holmes's phone, out through the doorbell camera
  { t: T('3am') + 0.3, eye: [1.4, 2.6, 2.4], look: [0.25, 0.9, -2.4], fov: 44 },
  { t: T('3am') + 1.7, eye: () => rel(holmes, [-0.14, 1.3, -1.25]), look: (t) => v3.lerp(headOf(holmes, -0.05), hPhoneScreen(), ez(t, TE('host') + 1.95, TE('host') + 2.35)), fov: 42, mode: 'flow' },   // follow him in, then settle on the phone
  { t: T('street') - 0.45, eye: () => rel(holmes, [-0.34, 1.02, -0.3]), look: () => hPhoneScreen(), fov: 44, mode: 'flow' },
  { t: SWAP, eye: () => add3(hPhoneScreen(), hPhoneNormal(), 0.1122), look: () => hPhoneScreen(), fov: 60 },
  { t: SWAP + 0.001, eye: feedPose.eye, look: feedPose.look, fov: 40, ease: (u) => (u > 0 ? 1 : 0) },
  { t: SWAP + 0.35, eye: feedPose.eye, look: feedPose.look, fov: 40 },
  { t: T('morning') - 0.2, eye: [5.9, 2.3, -8.2], look: [6.8, 1.2, -19], fov: 44, mode: 'flow' },
  { t: T('morning') + 1.6, eye: [2.6, 5.4, -5.2], look: [1.0, 0.9, -14.6], fov: 48, mode: 'flow' },
  { t: TE('morning') + 0.2, eye: [3.6, 4.8, -5.7], look: [2.2, 0.9, -14.6], fov: 47 },
  // 8 · unplugging the doorbell camera, Holmes seen through the gate
  { t: T('unplug') + 0.6, eye: [6.6, 1.55, -7.6], look: [4.8, 1.35, -5.0], fov: 40 },
  { t: TE('nomore') - 0.1, eye: [5.1, 3.4, -6.4], look: [0.6, 0.7, -2.2], fov: 40 },
  // 9 · the granny disguise, the hat of smoke, the station
  { t: T('night1') + 1.3, eye: [1.6, 1.45, 0.3], look: () => hHead(), fov: 40 },
  { t: T('hat') + 0.25, eye: [2.3, 1.6, 1.25], look: () => hHead(), fov: 42, mode: 'flow', lookMode: 'stop' },
  { t: T('hat') + 0.95, eye: [4.3, 1.75, 0.75], look: [2.65, 1.15, -1.1], fov: 40 },
  { t: T('station') + 0.6, eye: [4.3, 1.5, -3.6], look: [5.1, 1.4, -5.85], fov: 42 },   // fixed: Holmes jumps to the station mid-whip
  { t: T('station') + 1.2, eye: [27.2, 1.9, -12.4], look: [29.0, 1.6, -18.0], fov: 44, ease: ease.expoInOut },
  { t: T('cold') + 0.05, eye: [28.9, 1.8, -16.0], look: [29.2, 1.6, -19.5], fov: 46, mode: 'flow' },
  { t: T('cold') + 0.45, eye: [29.2, 1.85, -18.2], look: [29.3, 1.5, -24], fov: 48, mode: 'flow' },
  { t: T('cold') + 1.1, eye: [28.6, 2.0, -20.0], look: stn(-0.9, 1.75, -4.2), fov: 48, mode: 'flow' },
  { t: TE('cold') - 0.3, eye: stn(0.7, 1.95, 1.5), look: stn(-0.5, 1.55, -2.6), fov: 50, mode: 'flow' },
  { t: T('chief') + 0.6, eye: stn(1.3, 1.38, 2.2), look: () => headOf(chief, -0.05), fov: 40 },
  { t: TE('chief') + 0.25, eye: stn(1.28, 1.38, 2.1), look: () => headOf(chief, -0.05), fov: 39 },
  // 10 · whip home to the code lock
  // from the door side: YOU's finger comes in from the right, then the magnifier out of the zip on the left
  { t: T('lock') + 0.45, eye: LOCK_EYE, look: LOCK, fov: 34, ease: ease.expoInOut },
  { t: CUE.unlock, eye: add3(LOCK_EYE, KEYPAD.n, -0.12), look: add3(LOCK, [-0.015, -0.005, 0.01]), fov: 33 },
  { t: CUE.unlock + 0.9, eye: [-0.15, 1.5, 2.55], look: [0.78, 0.95, -1.0], fov: 44, ease: ease.cubicInOut },   // pull back: Holmes shuffles out of the tent, YOU on the right
  { t: CUE.fridayWhip[0], eye: [-0.2, 1.51, 2.6], look: [0.76, 0.98, -0.98], fov: 44 },
  // 11 · Friday: the pond, the wax dummy, the real Holmes
  { t: T('friday', 0.45), eye: [-1.3, 4.3, 1.6], look: [-2.6, 0.1, -0.5], fov: 44, ease: ease.expoInOut },
  { t: TE('friday'), eye: [-1.6, 3.6, 1.8], look: [-2.2, 0.2, -0.1], fov: 42, mode: 'flow' },
  { t: T('broke') + 0.7, eye: [-3.1, 1.2, -0.9], look: () => yHead(), fov: 40 },
  { t: T('wax') + 0.8, eye: [-3.15, 1.45, -1.17], look: [-1.39, 1.55, 0.07], fov: 40 },
  { t: T('faked') + 0.7, eye: [-3.05, 1.45, -1.05], look: [-1.39, 1.55, 0.07], fov: 39 },
  { t: T('real') + 1.1, eye: [-3.55, 1.6, -0.55], look: () => add3(hHead(), [0, -0.25, 0]), fov: 40 },
  { t: T('needfog') + 1.2, eye: [-1.5, 2.1, 3.0], look: () => hHead(), fov: 42, mode: 'flow', lookMode: 'stop' },
  // 12 · Saturday from the air: no crime, no mayor
  { t: T('saturday') + 0.2, eye: [9, 8.5, 2.2], look: [20, 1.0, -15], fov: 48, mode: 'flow', lookMode: 'stop' },
  { t: T('saturday', 0.6), eye: [26.9, 3.0, -6.5], look: [27.0, 2.5, -18.0], fov: 42 },
  { t: TE('saturday') + 0.02, eye: [26.95, 2.95, -6.9], look: [27.0, 2.5, -18.0], fov: 41 },
  { t: T('mayor') + 0.2, eye: [48, 2.5, -12.9], look: [48, 2.8, -20.8], fov: 48, ease: ease.expoInOut },
  { t: T('films') - 0.05, eye: [48, 2.5, -13.2], look: [48, 2.78, -20.8], fov: 47 },
  // 13 · the last neighbour, the detectives, the gnome
  { t: T('films') + 1.1, eye: [-8.1, 2.45, -1.15], look: [-2.6, 1.3, -2.4], fov: 42, ease: ease.expoInOut, via: [-4, 9, -14] },   // arc in over the street, never across the yard
  { t: T('police') + 0.2, eye: [-8.05, 2.42, -1.2], look: [-2.6, 1.3, -2.4], fov: 41 },
  { t: T('police') + 1.5, eye: [4.35, 1.65, -0.3], look: [4.45, 1.25, -6.0], fov: 42, lookMode: 'stop', ease: ease.cubicInOut, via: [-1.5, 3.6, 1.2] },   // up and over YOU, not past his ear
  { t: T('police', 0.95), eye: [4.3, 1.6, -0.55], look: [4.4, 1.2, -6.0], fov: 41 },
  { t: T('gnome') + 0.9, eye: [-1.55, 1.45, -1.25], look: [-2.85, 0.85, -3.6], fov: 40 },
  { t: T('gnome', 0.9), eye: [-2.45, 1.1, -1.3], look: [-2.75, 0.8, -3.7], fov: 40 },
  { t: T('bends') + 1.0, eye: [-2.55, 1.15, -0.6], look: [-2.58, 0.88, -3.72], fov: 40 },
  { t: T('move') + 0.9, eye: [-2.56, 1.1, -0.95], look: [-2.6, 0.86, -3.72], fov: 39 },
  { t: T('shoes') + 0.5, eye: () => add3(detFeet(), [-0.3, 0.3, 0.72]), look: () => add3(detFeet(), [-0.05, 0.02, 0]), fov: 40 },
  { t: T('shoes') + 1.0, eye: () => add3(detFeet(), [-0.27, 0.28, 0.62]), look: () => add3(detFeet(), [-0.05, 0.02, 0]), fov: 39 },
  { t: T('shoes') + 1.5, eye: [-2.7, 0.75, -2.45], look: () => hHead(), fov: 38, ease: ease.expoInOut },
  { t: T('tells') + 0.7, eye: [-2.48, 1.2, -0.8], look: [-2.5, 0.98, -3.72], fov: 40 },
  { t: T('makes') + 0.35, eye: [-2.3, 1.35, -1.5], look: () => headOf(dets[0], 0), fov: 42, mode: 'flow', lookMode: 'stop' },
  { t: T('makes') + 1.05, eye: [2.6, 1.9, -2.7], look: () => headOf(dets[0], -0.2), fov: 44, mode: 'flow', lookMode: 'stop' },
  { t: T('marriage') + 0.2, eye: [4.2, 1.5, -3.4], look: () => ring.position.toArray(), fov: 38, mode: 'flow', lookMode: 'stop' },
  // through the open gate: the ring rolls away into the drain, the detective watches it go, the police car behind
  { t: TE('marriage') + 0.05, eye: [3.7, 1.0, -4.2], look: [6.1, 0.8, -6.7], fov: 48 },
  { t: TE('marriage') + 0.4, eye: [3.68, 0.98, -4.25], look: [6.1, 0.78, -6.7], fov: 47 },
  // 14 · night, the fog comes for them
  { t: T('night2') + 0.45, eye: [0.95, 1.45, -1.25], look: [0.9, 0.95, 1.82], fov: 46 },
  { t: T('night2') + 1.45, eye: [0.95, 1.5, -0.95], look: [0.9, 0.95, 1.82], fov: 45 },
  { t: T('everywhere') + 0.35, eye: [3.5, 2.7, 1.2], look: [0.9, 1.0, 1.4], fov: 46, mode: 'flow' },   // crane round their right side
  { t: TE('everywhere') + 0.1, eye: [0.9, 1.9, 4.6], look: [0.9, 1.0, -5.5], fov: 46, mode: 'flow', lookMode: 'stop' },
  { t: TE('notgrill') - 0.2, eye: [3.25, 1.45, 1.0], look: [2.7, 0.85, -1.2], fov: 40 },
  { t: T('takehim'), eye: [2.2, 1.5, 0.25], look: [0.2, 1.15, 0.0], fov: 40, mode: 'flow' },   // pan round level, never through the grass
  { t: T('takehim') + 0.7, eye: [1.4, 1.6, 0.0], look: () => hHead(), fov: 42, mode: 'flow' },
  { t: TE('takeyou') + 0.05, eye: [1.1, 2.2, 0.7], look: [1.0, 2.9, 1.7], fov: 46 },
  // 15 · 221B Baker Street: YOU can't breathe, Holmes storms out the back door, the camera follows YOU through it
  { t: TE('takeyou') + 0.06, eye: [302.55, 1.58, 4.7], look: [303.75, 1.3, 1.15], fov: 40, ease: (u) => (u > 0 ? 1 : 0) },
  { t: T('hisair') + 1.0, eye: [302.65, 1.58, 4.45], look: [303.78, 1.3, 1.2], fov: 40, mode: 'flow', lookMode: 'stop' },
  { t: 106.6, eye: [302.95, 1.64, 3.95], look: [304.6, 1.2, 2.2], fov: 42, mode: 'flow' },
  { t: 107.2, eye: [303.55, 1.72, 2.85], look: [306.9, 0.95, 1.6], fov: 44, mode: 'flow', lookMode: 'stop' },   // the pan settles on the yard, then the tilt down takes over
  { t: 107.65, eye: [304.62, 1.8, 2.3], look: [307.8, 0.75, 1.1], fov: 46, mode: 'flow' },
  // 16 · out and up over the yard he built: just like yours (YOU comes out under the lens)
  { t: 108.05, eye: [305.45, 2.75, 2.35], look: [309.2, 0.45, 0.9], fov: 48, mode: 'flow' },
  { t: 109.0, eye: [305.45, 4.5, 2.3], look: [310.6, 0.0, 0.55], fov: 52, mode: 'flow' },
  { t: T('plants') - 0.1, eye: [305.6, 4.4, 2.25], look: [310.5, 0.05, 0.45], fov: 52, mode: 'flow' },
  { t: 110.9, eye: [307.7, 1.95, 4.3], look: [LT[0] + 0.1, 0.5, LT[2] + 0.6], fov: 46, mode: 'flow' },
  // 17 · "That's the clean air." — the fog shot again, the other way round
  { t: 111.65, eye: CLEAN_EYE, look: [LT[0] + 0.14, 0.6, LT[2] + 0.3], fov: 44 },
  { t: T('comesback') - 0.25, eye: add3(CLEAN_EYE, [0, 0.02, -0.25]), look: [LT[0] + 0.14, 0.61, LT[2] + 0.3], fov: 44 },
  // 18 · straight up through the smoke into the sky, where the fog is coming back: the film's first frame
  { t: DUR, eye: add3(camKey0.eye, LOOP), look: add3(camKey0.look, LOOP), fov: camKey0.fov, ease: ease.cubicInOut },
];
const camPath = new CameraPath(camKeys, {
  hand: [[0, 0.012], [T('fog'), 0.004], [T('read'), 0.012], [T('street') - 0.8, 0.012], [SWAP - 0.25, 0], [SWAP + 0.6, 0], [SWAP + 1.0, 0.012], [T('move'), 0.002], [T('shoes'), 0.012], [T('backyard'), 0.004], [T('cleanair'), 0.004], [DUR - 1.6, 0.012]],
  loop: DUR,   // the operator's float at the end runs into the one at the start
  shakes: [[FALL1 + 0.02, 0.05, 0.6], [T('grill') + 0.3, 0.008], [T('grill', 0.6), 0.03, 0.5], [T('station') + 1.2, 0.02], [T('lock') + 0.45, 0.015], [T('films') + 1.1, 0.012], [T('marriage', 0.95), 0.02, 0.35]],
});
const camera = new THREE.PerspectiveCamera(50, W / H, 0.03, 600);

// time of day
const ENV_KEYS = [
  [0, 'day'], [TE('host') + 0.05, 'day'], [TE('host') + 0.35, 'dusk'], [T('3am') + 0.15, 'night'],
  [T('morning') - 0.1, 'night'], [T('morning') + 0.9, 'dawn'], [T('unplug'), 'day'],
  [TE('nomore') + 0.05, 'day'], [TE('nomore') + 0.6, 'night'],
  [TE('chief') + 0.3, 'night'], [T('lock') + 0.35, 'day'],
  [FRI_HIDE - 0.3, 'day'], [FRI_HIDE + 0.3, 'overcast'],
  [TE('own'), 'overcast'], [T('saturday') + 0.2, 'day'],
  [TE('marriage') + 0.4, 'day'], [T('night2') - 0.1, 'night'],
  [TE('takeyou') + 0.05, 'night'], [TE('takeyou') + 0.06, 'interior'], [107.1, 'interior'], [107.8, 'smog'],
  [T('comesback') + 0.1, 'smog'], [DUR - 1.0, 'day'], [DUR + 1, 'day'],   // up out of the smoke: the opening's sky
];

// ---- the yard pops up in a wave from Holmes's pipe; the plants fill the tent one by one
const yardPops = [];
{
  const from = [305.6, 2.1];
  const at = (o, p, t0, mode) => {
    const s0 = o.scale.clone(), y0 = o.position.y;
    yardPops.push({ o, t0, set: mode === 'up' ? (k) => { o.scale.set(s0.x, s0.y * k, s0.z); o.position.y = y0 * k; } : mode === 'long' ? (k) => o.scale.set(s0.x * k, s0.y, s0.z) : (k) => o.scale.copy(s0).multiplyScalar(k) });
  };
  const dist = (p) => Math.hypot(p[0] - from[0], p[2] - from[1]);
  for (const f of ld.fences) for (const m of f.children) {
    const w = m.getWorldPosition(new THREE.Vector3()).toArray();
    const long = m.geometry.parameters?.width > 1 || (m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox)).max.x > 0.5;
    at(m, w, BUILD0 + 0.1 + dist(w) * 0.085, long ? 'long' : 'up');
  }
  for (const p of ld.pops) at(p.o, p.at, BUILD0 + 0.25 + dist(p.at) * 0.085, 'all');
  ld.plants.forEach((p, i) => at(p.o, p.at, i < 9 ? PLANTS0 + i * 0.075 : 111.55 + (i - 9) * 0.09, 'all'));
}

// ------------------------------------------------------------------ seek(t)
function vis(obj, v) { obj.visible = v; }
let lastScreen = null;
function seek(t) {
  const inBaker = t >= TE('takeyou') + 0.055;
  vis(nb.W, !inBaker); vis(bk.B, t >= TE('takeyou') - 0.5); vis(ld.L, t >= TE('takeyou') - 0.5);
  // in London the sky dome and its clouds sit over the yard as they sat over yours: the last frame is the first one
  env.dome.position.set(inBaker ? LOOP[0] : 0, 0, inBaker ? LOOP[2] : 0); env.clouds.position.copy(env.dome.position);
  vis(st.I, on(t, T('station') + 0.4, T('lock') + 0.3));

  // ---- characters
  holmes.root.visible = !on(t, FRI_HIDE, T('real') - 0.25) && t >= FALL0 - 0.05;
  const HP = poseSeq(holmes, t, holmesSegs);
  holmes.disguise(on(t, T('night1') - 0.8, T('lock') + 0.1) ? 'granny' : on(t, T('gnome', 0.53), T('night2') - 0.6) ? 'gnome' : 'none');
  tint(holmes.skinMats, '#f08a8a', ez(t, T('pink'), TE('pink')) * (1 - ez(t, T('fog') - 0.5, T('fog') + 0.5)) * 0.62);
  holmes.parts.pipe.visible = on(t, T('grill'), T('twitch') - 0.3) || on(t, T('podcast'), T('host')) || on(t, T('real') - 0.3, T('films') - 0.7) || on(t, T('night2') - 0.6, T('hisair') - 0.4) || t > 106.7;
  holmes.parts.magnifier.visible = on(t, 18.1, T('twitch')) || on(t, T('cold') + 0.1, 61.9) || on(t, T('films') - 0.6, T('gnome', 0.1));
  hPhone.visible = on(t, TE('host') + 2.2, T('morning') + 0.2);
  if (on(t, TE('host'), T('morning') + 0.2)) placeHolmesPhone();   // placed while hidden too: the camera aims at it

  you.root.visible = !(t < 3.5 || on(t, TE('host') + 0.95, T('unplug') - 0.6) || on(t, TE('nomore') + 0.6, T('lock') - 0.5) || on(t, FRI_HIDE, FRI_HIDE + 0.02));
  poseSeq(you, t, youSegs);
  you.parts.phone.visible = t < T('grill') - 0.2 || on(t, T('read') + 0.4, T('rub')) || on(t, T('podcast') - 0.4, TE('host') + 0.5);
  youScreen.map = t > T('host') ? SCREENS.arrested : t > T('podcast') - 0.4 ? SCREENS.podcast : SCREENS.home;
  you.sailorHat.visible = on(t, T('sailor') + 0.2, T('twitch') - 0.3);
  you.sailorHat.scale.setScalar(Math.max(spring(t, T('sailor') + 0.2), 0.001));
  you.shoeMat.color.set('#f4f4f1').lerp(new THREE.Color('#6b4a2c'), ez(t, T('rub') + 0.7, TE('rub') + 0.3) * 0.85);
  paper.visible = on(t, T('crossword') - 0.2, T('podcast') - 0.2);
  handHat.visible = on(t, T('police', 0.2), T('gnome', 0.53));
  tint(you.skinMats, '#9fb58a', t >= T('hisair') - 0.4 ? 0.55 * (1 - ez(t, 111.75, 112.5)) : 0);   // green in his air, fine again in the plants' air

  wax.root.visible = on(t, FRI_HIDE, T('saturday'));
  if (wax.root.visible) poseSeq(wax, t, waxSegs);
  wax.flame.visible = t > T('wax') + 0.35;
  wax.flame.scale.set(0.016, 0.03 * (1 + 0.2 * Math.sin(t * 30)), 0.016);


  extrasPose(t);

  // ---- 221B and the yard behind it
  if (inBaker) {
    bk.door.rotation.y = -deg(104) * ez(t, DOOR_OPEN[0], DOOR_OPEN[1], ease.cubicOut);
    for (const p of yardPops) { const s = spring(t, p.t0, { freq: 2.6, damp: 0.42 }); p.o.visible = t >= p.t0; if (p.o.visible) p.set(Math.max(s, 0.001)); }
    ld.tentLight.intensity = 1.0 * ez(t, PLANTS0, PLANTS0 + 0.6);
  }

  // ---- props
  const tentUp = spring(t, T('grill', 0.55), { freq: 2.2, damp: 0.38 });
  const deflate = ez(t, T('needfog') + 0.4, TE('own') + 0.6, ease.cubicIn);
  nb.tent.g.visible = t > T('grill', 0.55);
  nb.tent.g.scale.set(Math.max(tentUp, 0.01) * (1 + deflate * 0.15), Math.max(tentUp, 0.01) * (1 - deflate * 0.82), Math.max(tentUp, 0.01) * (1 + deflate * 0.15));
  const locked = on(t, T('lock') - 0.5, CUE.doorRoll[1] + 0.05);
  const doorUp = locked ? ez(t, CUE.doorRoll[0], CUE.doorRoll[1]) : 1;
  nb.tent.setDoor(doorUp);   // the zipped panel rolls up into the roll
  nb.tent.roll.visible = deflate < 0.5 && doorUp > 0.04;
  nb.tent.roll.scale.set(lerp(0.45, 1, doorUp), 1, lerp(0.45, 1, doorUp));
  nb.tent.lock.visible = on(t, T('lock') - 0.5, FRI_HIDE);
  nb.tent.led.material.emissive.set(t > CUE.unlock ? '#30ff50' : '#ff2020');
  nb.tent.led.material.color.set(t > CUE.unlock ? '#30c040' : '#ff3030');
  for (const k of nb.tent.keys) k.k.material.emissive?.set(k.smudge && on(t, T('smudge') + 0.3, TE('smudge')) ? '#7a5a30' : '#000000');
  const ductGrow = ez(t, T('grill', 0.45), T('grill', 0.78));
  nb.duct.visible = ductGrow > 0.01 && deflate < 0.6;
  nb.duct.geometry.setDrawRange(0, Math.floor(nb.duct.geometry.index.count * ductGrow / 6) * 6);
  nb.grill.lid.rotation.x = -deg(105) * (ez(t, T('grill', 0.2), T('grill', 0.3)) * (1 - ez(t, T('grill', 0.42), T('grill', 0.5))) + ez(t, T('hat'), T('hat') + 0.3) * (1 - ez(t, T('station') - 0.3, T('station'))));
  const coal = on(t, T('grill', 0.22), T('lock') + 0.1) ? 1 : 0;
  nb.grill.coals.material.emissiveIntensity = coal * (0.8 + 0.3 * Math.sin(t * 7));
  nb.chairs.visible = t > T('night2') - 0.6;
  // gate opens for the detectives (and stays open after the unplug)
  const gateOpen = Math.max(ez(t, T('police') + 0.2, T('police') + 0.8), ez(t, T('station') - 0.3, T('station') + 0.2) * (1 - ez(t, T('lock') - 0.6, T('lock') - 0.5)), ez(t, T('needfog') + 2.0, T('needfog') + 2.6) * (1 - ez(t, T('films') - 1, T('films') - 0.9)), ez(t, T('everywhere') - 0.3, T('everywhere') + 0.6));
  nb.gate.rotation.y = deg(82) * gateOpen;
  // doorbell camera: recording light, then yanked off by YOU
  const rec = on(t, T('3am'), T('unplug', 0.75));
  nb.bellLed.material.emissiveIntensity = rec ? (Math.sin(t * 8) > -0.3 ? 2 : 0.2) : 0;
  if (t > T('unplug', 0.75) && t < TE('nomore') + 0.6) {
    you.root.updateMatrixWorld(true);
    const hp = wpos(you.parts.armR.hand, [0, -0.08, 0.03]);
    nb.bell.position.set(...hp); nb.bellCable.visible = false;
  } else if (t >= TE('nomore') + 0.6) { nb.bell.position.set(0, -10, 0); }
  else { nb.bell.position.set(BELL[0], BELL[1], BELL[2] + 0.05); nb.bellCable.visible = true; }
  // cars
  const arrive = ez(t, T('morning') - 0.3, T('morning') + 1.0, ease.cubicOut);
  const carsOn = on(t, T('morning') - 0.3, T('nomore') + 0.8);
  const carTo = [[-2.6, -11.2], [5.4, -11.2], [12.0, -8.7]], carFrom = [[-30, -11.2], [40, -11.2], [-40, -8.7]];
  cars.forEach((c, i) => { c.g.visible = carsOn; c.g.position.set(lerp(carFrom[i][0], carTo[i][0], arrive), 0, carTo[i][1]); });
  const flash = (c, k) => { c.red.emissiveIntensity = k * (Math.sin(t * 14) > 0 ? 2.2 : 0); c.blue.emissiveIntensity = k * (Math.sin(t * 14) > 0 ? 0 : 2.2); };
  cars.forEach((c) => flash(c, carsOn ? 1 : 0));
  detCar.g.visible = on(t, T('films') - 0.5, TE('marriage') + 2);
  detCar.g.position.set(lerp(40, 3.0, ez(t, T('films') - 0.5, T('police') + 0.2, ease.cubicOut)), 0, -8.3);
  flash(detCar, 1);
  mayorCar.g.visible = on(t, T('saturday'), T('films'));
  mayorCar.g.position.set(lerp(46, 75, ez(t, T('mayor') - 0.3, T('films'), ease.cubicIn)), 0, -11.0);
  flash(mayorCar, 1);
  // station
  st.crime.visible = t > T('saturday') - 1;
  st.blueLamp.material.emissiveIntensity = 0.3 + env.state.night * 1.5;
  st.lamp.intensity = on(t, T('station') + 0.3, T('lock')) ? 6 : 0;
  st.strings.forEach((s, i) => {
    const t0 = T('cold') + 0.4 + i * 0.13, grow = ez(t, t0, t0 + 0.35), toChief = ez(t, T('chief') - 0.1, T('chief') + 0.5);
    const from = s.userData.from, to = s.userData.to;
    const tgt = [lerp(from[0], to[0], grow), lerp(from[1], to[1], grow)];
    const len = Math.hypot(tgt[0] - from[0], tgt[1] - from[1]);
    s.visible = grow > 0.02;
    s.position.set((from[0] + tgt[0]) / 2, (from[1] + tgt[1]) / 2, 0.07);
    s.scale.set(1, Math.max(len, 0.001), 1);
    s.rotation.set(0, 0, Math.atan2(tgt[1] - from[1], tgt[0] - from[0]) - Math.PI / 2);
    void toChief;
  });
  st.chiefPhoto.scale.setScalar(1 + 0.25 * pulse(t, T('chief'), T('chief') + 0.2, T('chief') + 0.6, T('chief') + 1.0));
  st.cabinets.forEach((c, i) => c.drawers.forEach((d, j) => { const t0 = T('cold') + 0.1 + (i * 3 + j) * 0.07; d.position.z = 0.26 + 0.4 * ez(t, t0, t0 + 0.2, ease.backOut); }));
  st.folders.forEach((f, i) => {
    const t0 = T('cold') + 0.2 + i * 0.12, u = ramp(t, t0, t0 + 0.55);
    const src = stn(2.2 + (i % 4) * 0.7, 1.0 + (i % 3) * 0.4, -3.6), dst = [st.pileBase[0] + STN[0], st.pileBase[1] + 0.03 * (i + 1), st.pileBase[2] + STN[2]];
    f.visible = t > t0;
    f.position.set(lerp(src[0], dst[0], u) - STN[0], lerp(src[1], dst[1], u) + Math.sin(Math.PI * u) * 1.2 - STN[1], lerp(src[2], dst[2], u) - STN[2]);
    f.rotation.set(0, u * 6 * (1 - u), (1 - u) * Math.sin(i) * 2);
  });
  st.solved.visible = t > T('cold') + 1.2;
  st.solved.scale.setScalar(Math.max(spring(t, T('cold') + 1.2), 0.001));
  // ring: slips off the detective's hand, rolls to the drain, drops in
  const r0 = T('marriage') - 0.05, r1 = r0 + 0.25, r2 = TE('marriage') + 0.05;
  ring.visible = on(t, r0, r2 + 0.3);
  {
    const startP = ringFrom(), land = [startP[0] + 0.15, 0.064, startP[2] - 0.3], drain = [5.6, 0.064, -6.95];
    if (t < r0) ring.position.set(...startP);
    else if (t < r1) { const u = ramp(t, r0, r1); ring.position.set(lerp(startP[0], land[0], u), lerp(startP[1], land[1], u * u), lerp(startP[2], land[2], u)); ring.rotation.set(t * 9, t * 5, 0); }
    else if (t < r2) { const u = ez(t, r1, r2, ease.sineOut); ring.position.set(lerp(land[0], drain[0], u), land[1], lerp(land[2], drain[2], u)); ring.rotation.set(0, Math.atan2(drain[0] - land[0], drain[2] - land[2]) + Math.PI / 2, -u * 25); }
    else { const u = ramp(t, r2, r2 + 0.25); ring.position.set(drain[0], land[1] - u * 0.5, drain[2]); }
  }

  // ---- fx
  for (const p of [smoke, darkSmoke, fogP, water, portal, soot]) p.begin();
  ripples.begin();
  // the London-fog swirl Holmes falls out of
  // (the same swirl gathers again over London at the end, offset by LOOP, so the last frame is the first)
  const swirl = (tt, O, gather) => {
    if (tt < 2.2) for (let i = 0; i < 26; i++) { const g = gather(i), a = i / 26 * Math.PI * 2 + tt * 1.4, r = (1.6 + Math.sin(i * 1.7) * 0.4) * (1 + 1.8 * (1 - g)); const k = 1 - ez(tt, 1.0, 2.2); portal.put(O[0] + POND[0] + Math.cos(a) * r, 24.8 + Math.sin(i * 2.3) * 0.35 - 3.5 * (1 - g), O[2] + POND[2] + Math.sin(a) * r, (0.55 + 0.2 * hash(i)) * k * g); }
    if (tt < 1.2) for (let i = 0; i < 10; i++) { const g = gather(i + 26), a = i / 10 * Math.PI * 2 - tt, r = 0.8 * (1 + 2.5 * (1 - g)); portal.put(O[0] + POND[0] + Math.cos(a) * r, 25.0 - 3.0 * (1 - g), O[2] + POND[2] + Math.sin(a) * r, 0.45 * (1 - ez(tt, 0.6, 1.2)) * g); }
  };
  swirl(t, [0, 0, 0], () => 1);
  if (t > DUR - 3) swirl(t - DUR, LOOP, (i) => ez(t, DUR - 2.6 + 0.9 * hash(i * 3.7 + 1), DUR - 0.4, ease.cubicOut));
  splash(water, t, { t0: FALL1, at: [POND[0], 0.1, POND[2]], n: 34, speed: 2.4, up: 4.6, size: 0.045, life: 1.1 });
  for (let i = 0; i < 4; i++) ripples.ring(t, FALL1 + i * 0.18, [POND[0], 0.06, POND[2]], { maxR: 1.2, life: 1.4 });
  for (let i = 0; i < 3; i++) ripples.ring(t, 3.6 + i * 0.25, [POND[0] + 0.6, 0.06, POND[2]], { maxR: 0.5, life: 0.8 });
  for (let i = 0; i < 4; i++) ripples.ring(t, T('friday') - 0.2 + i * 0.9, [POND[0], 0.06, POND[2] - 0.4], { maxR: 0.9, life: 1.6 });
  emit(water, t, { t0: 2.6, t1: 4.4, rate: 7, life: 0.5, origin: () => wpos(holmes.parts.chest, [0, -0.1, 0]), vel: [0, -2.2, 0], spread: 0.35, size: 0.03, seed: 4 });
  // grill smoke, duct, tent vent
  emit(smoke, t, { t0: T('grill', 0.25), t1: T('fog') + 1.5, rate: 7, life: 1.6, origin: [GRILL[0], 1.05, GRILL[2]], vel: [0, 0.75, 0], size: 0.13, seed: 1 });
  emit(smoke, t, { t0: T('grill', 0.85), t1: T('lock') - 0.5, rate: 5, life: 2.4, origin: [TENT[0], 1.42, TENT[2] - 0.15], vel: [0.05, 0.55, 0], size: 0.16, seed: 2 });
  emit(smoke, t, { t0: T('grill', 0.85), t1: T('read'), rate: 6, life: 2.0, origin: [TENT[0], 0.32, -1.6], vel: [0, 0.1, 0.32], spread: 0.7, size: 0.13, seed: 3 });
  emit(smoke, t, { t0: T('fog') - 0.4, t1: T('read') - 0.2, rate: 4, life: 1.4, origin: () => wpos(holmes.parts.pipe, [0, -0.01, 0.13]), vel: [0, 0.4, 0.1], size: 0.06, seed: 5 });
  // hat filled with smoke, leaking as he sneaks
  emit(darkSmoke, t, { t0: T('hat') + 0.3, t1: T('station') - 0.1, rate: 12, life: 0.8, origin: [GRILL[0], 1.05, GRILL[2]], vel: [-0.1, 0.9, 0.3], size: 0.13, seed: 6 });
  emit(smoke, t, { t0: T('station') - 0.2, t1: TE('chief') + 0.5, rate: 6, life: 1.0, origin: () => headOf(holmes, 0.17), vel: [0, 0.35, 0], spread: 0.3, size: 0.08, seed: 7 });
  // pipe: his own fog
  emit(smoke, t, { t0: T('real') - 0.2, t1: T('films') - 0.6, rate: 7, life: 2.2, origin: () => wpos(holmes.parts.pipe, [0, -0.01, 0.13]), vel: [0, 0.35, 0], spread: 0.25, size: 0.08, grow: 1.6, seed: 8 });
  // the yellow London fog
  const fogK = ez(t, T('everywhere') - 0.7, T('everywhere') + 0.8);
  if (t > T('everywhere') - 1.5 && t < TE('takeyou') + 0.1) {
    emit(fogP, t, { t0: T('everywhere') - 1.5, rate: 18, life: 4.0, origin: (ts) => [-14 + hash(ts * 9) * 28, 0.4 + hash(ts * 5) * 1.4, -9 - hash(ts * 3) * 7], vel: [0.6, 0.1, 1.2], spread: 1.2, size: 1.2, grow: 1.4, seed: 9 });
    emit(fogP, t, { t0: T('everywhere'), rate: 10, life: 3.4, origin: (ts) => [3.6 + hash(ts * 7) * 1.4, 0.3 + hash(ts * 4) * 0.8, -5.2], vel: [-0.6, 0.12, 1.9], spread: 0.6, size: 0.42, grow: 1.6, seed: 10 });
    // and it creeps up out of the lawn itself, all over the yard
    emit(fogP, t, { t0: T('everywhere') - 0.6, rate: 24, life: 3.5, origin: (ts) => [-6 + hash(ts * 11) * 14, 0.12 + hash(ts * 13) * 0.4, -4.2 + hash(ts * 17) * 7], vel: [0.15, 0.06, 0.35], spread: 0.5, size: 0.55, grow: 1.2, seed: 14 });
    emit(fogP, t, { t0: T('takehim') - 0.3, rate: 22, life: 2.0, origin: (ts) => { const a = ts * 7; return [0.9 + Math.cos(a) * 0.85, 0.3 + (ts - T('takehim')) * 0.9, 1.9 + Math.sin(a) * 0.85]; }, vel: [0, 0.9, 0], spread: 0.4, size: 0.32, grow: 1.4, seed: 11 });
  }
  if (on(t, TE('takeyou'), T('builds') + 0.6)) emit(fogP, t, { t0: TE('takeyou'), t1: T('hisair') + 0.6, rate: 16, life: 1.8, origin: (ts) => bk3(1.6 + hash(ts * 3) * 2.6, 0.4 + hash(ts * 5) * 1.6, -1.2 + hash(ts * 7) * 1.6), vel: [0.9, 0.2, -0.3], spread: 0.5, size: 0.22, grow: 1.3, seed: 12 });
  // London: soot from the chimney pots, Holmes's pipe
  if (inBaker && t > 106.0) {
    ld.chimneys.slice(0, 7).forEach((c, i) => emit(soot, t, { t0: 100 + i * 0.37, rate: 1.6, life: 4.5, origin: c, vel: [0.35, 0.55, 0.12], spread: 0.35, size: 0.32, grow: 2.2, seed: 30 + i }));
    emit(smoke, t, { t0: 106.9, rate: 5, life: 2.0, origin: () => wpos(holmes.parts.pipe, [0, -0.01, 0.13]), vel: [0.05, 0.38, 0.05], spread: 0.22, size: 0.07, grow: 1.7, seed: 12 });
    // the smoke lid over the yard the crane rises through
    // (the lens goes up through a gap in it, so no puff ever fills the frame)
    if (t > T('comesback') - 1) for (let i = 0; i < 110; i++) {
      const x = (hash(i * 3.1) - 0.5) * 24 + (t - 110) * 0.25, z = (hash(i * 7.7) - 0.5) * 24, r = 0.55 + hash(i * 2.9) * 0.7;
      if (Math.hypot(x, z - 0.1) < r + 3.4) continue;
      fogP.put(CLEAN_EYE[0] + x, 7.6 + hash(i * 5.3) * 2.6, CLEAN_EYE[2] + z, r);
    }
  }
  // cough puffs: a little burst of London out of the mouth, round the fist, on every cough
  const coughPuffs = (c, segs, evs, pool) => { for (const [tc, a] of evs) {
    const x = t - tc; if (x < 0.04 || x > 0.8) continue;
    const m = mouthAt(c, segs, tc);
    // the hand is over the mouth: the puffs squeeze out round its edges and fan sideways, clear of his face
    for (let i = 0; i < 5; i++) {
      const age = x - 0.04 - i * 0.025; if (age <= 0) continue;
      const h1 = hash(tc * 13.1 + i), h2 = hash(tc * 17.3 + i * 3), h3 = hash(tc * 19.7 + i * 5);
      const side = (i % 2 ? 1 : -1) * (0.9 + 0.8 * h1);
      const d = (0.12 + 0.22 * a) * (1 - Math.exp(-age * 7)), sy = (h2 - 0.4) * 0.7;
      const P = [0, 1, 2].map((j) => m.p[j] + d * (0.55 * m.f[j] + side * m.s[j] + sy * m.u[j]) + (j === 1 ? 0.1 * age : 0));
      pool.put(...P, (0.018 + 0.045 * age) * (0.7 + 0.6 * h3) * (0.5 + 0.5 * a) * (1 - ez(age, 0.3, 0.62)));
    }
  } };
  if (t < 11.5) coughPuffs(holmes, holmesSegs, CUE.holmesCough, darkSmoke);
  if (on(t, T('hisair') - 0.5, T('builds'))) coughPuffs(you, youSegs, CUE.youCough, fogP);
  for (const p of [smoke, darkSmoke, fogP, water, portal, soot]) p.end();
  ripples.end();
  // (puffs are kept off the lens after the camera is placed, below)

  // ---- icons (billboards)
  const iconAt = (m, pos, show, t0, s = 1, damp = 0.35) => {
    m.visible = show; if (!show) return;
    m.position.set(...pos);
    m.scale.setScalar(Math.max(spring(t, t0, { freq: 3, damp }), 0.001) * s);
  };
  const yh = you.root.visible ? headOf(you, 0.2) : [0, -10, 0];
  const hh = headOf(holmes, 0.2);
  iconAt(icon.bubble, add3(hh, [0.3, 0.42, 0.05]), on(t, T('london') - 0.05, TE('london') + 0.25), T('london') - 0.05, 1.75 * (1 - ez(t, TE('london'), TE('london') + 0.25)) + 0.001, 0.6);
  iconAt(icon.anchor, add3(yh, [-0.42, 0.28, 0]), on(t, T('sailor') + 0.1, T('twitch') - 0.4), T('sailor') + 0.1, 1.0);
  for (let i = 0; i < 4; i++) {
    const show = i < 3 ? on(t, T('sailor', 0.55) + i * 0.12, T('mud')) || on(t, T('four') - 0.05, T('twitch') - 0.4) : on(t, T('four', 0.6), T('twitch') - 0.4);
    const t0 = t < T('mud') ? T('sailor', 0.55) + i * 0.12 : (i < 3 ? T('four') - 0.05 + i * 0.06 : T('four', 0.6));
    iconAt(icon['h' + (i + 1)], add3(yh, [-0.08 + i * 0.2, 0.42 + (i % 2) * 0.06, 0.02]), show, t0, 0.75);
  }
  iconAt(icon.x3, add3(yh, [0.55, 0.25, 0]), on(t, T('sailor', 0.8), T('mud')), T('sailor', 0.8), 0.8);
  iconAt(icon.x4, add3(yh, [0.68, 0.25, 0]), on(t, T('four', 0.62), T('twitch') - 0.4), T('four', 0.62), 0.8);
  const shoeL = wpos(you.parts.legL.ankle, [0.06, -0.02, 0.12]), shoeR = wpos(you.parts.legR.ankle, [-0.06, 0.02, 0.12]);
  iconAt(icon.sparkle, shoeL, on(t, T('mud') + 0.3, T('rub')), T('mud') + 0.3, 0.45 + 0.1 * Math.sin(t * 9));
  iconAt(icon.sparkle2, shoeR, on(t, T('mud') + 0.5, T('rub')), T('mud') + 0.5, 0.4 + 0.1 * Math.cos(t * 9));
  iconAt(icon.rumble, add3(hh, [-0.2 + noise1(t * 20, 1) * 0.02, 0.12, 0]), on(t, T('hungry') + 0.1, T('crossword')), T('hungry') + 0.1, 0.7);
  iconAt(icon.rumble2, add3(hh, [0.2 + noise1(t * 20, 2) * 0.02, 0.12, 0]), on(t, T('hungry') + 0.2, T('crossword')), T('hungry') + 0.2, 0.7);
  iconAt(icon.wave, add3(phoneW(), [0.12, 0.08, 0.05]), on(t, T('podcast') + 0.4, T('host') + 0.1), T('podcast') + 0.4, 0.55 + 0.08 * Math.sin(t * 10));
  { const b2 = on(t, T('shoes') + 1.35, T('tells') + 0.2), bt = b2 ? T('shoes') + 1.35 : T('solves') + 0.1; iconAt(icon.bang, add3(hh, [0, 0.25, 0]), on(t, T('solves') + 0.1, T('host')) || b2, bt, b2 ? 0.7 : 0.9); }

  // ---- lights by time of day
  const pr = env.update(t, ENV_KEYS, { fogOverride: fogK > 0 && !inBaker ? { preset: PRESETS.london, k: fogK } : null });
  const night = env.state.night;
  nb.winGlow.emissiveIntensity = night * 1.1;
  for (const l of nb.lamps) l.material.emissiveIntensity = night * 1.4;
  gateLight.intensity = night * 9; porchLight.intensity = night * 5;
  tentLight.intensity = hPhone.visible ? 3.2 : 0;
  bk.lampL.intensity = inBaker ? 9 : 0; bk.lampT.intensity = inBaker ? 6 * (1 - ez(t, 107.2, 107.9)) + 2 : 0;
  bk.fire.forEach((f, i) => { f.scale.set(0.1, 0.16 * (1 + 0.3 * Math.sin(t * 12 + i * 2)), 0.08); });
  const faceTint = new THREE.Color('#ffffff').lerp(new THREE.Color('#7d8cbc'), night * 0.55 * (inBaker ? 0.3 : 1));
  for (const m of faceMats) m.color.copy(faceTint);
  void pr;

  // ---- camera
  const cs = camPath.apply(camera, t);
  for (const p of [smoke, darkSmoke, portal]) p.avoid(cs.eye, 0.3);
  fogP.avoid(cs.eye, 0.6, inBaker ? 1 : 0.15);
  camera.near = 0.03;
  if (window.__camOverride) { const o = window.__camOverride; camera.position.set(...o.eye); camera.up.set(0, 1, 0); camera.lookAt(...o.look); camera.fov = o.fov; }   // staging aid only
  camera.updateProjectionMatrix();
  // icons face the camera
  for (const k of Object.keys(icon)) icon[k].quaternion.copy(camera.quaternion);
  const look = new THREE.Vector3(...cs.look);
  const dist = camera.position.distanceTo(look);
  env.update(t, ENV_KEYS, { focus: cs.look, shadowSize: clamp(dist * 0.85, 3.5, 32), fogOverride: fogK > 0 && !inBaker ? { preset: PRESETS.london, k: fogK } : null });
  // doorbell feed camera
  feedCam.position.set(...feedPose.eye); feedCam.lookAt(...feedPose.look); feedCam.updateMatrixWorld(true);
  return cs;
}

// ------------------------------------------------------------------ render
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const effect = new OutlineEffect(renderer, { defaultThickness: 0.003, defaultColor: INK, defaultKeepAlive: true });
setOutlineWidth(scene, 3.0 * SCALE, H);
const sampleRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 });
const accRT = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType });
const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const quadAdd = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { tex: { value: sampleRT.texture }, w: { value: 1 } }, vertexShader: vs, fragmentShader: 'uniform sampler2D tex; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tex, vUv).rgb * w, 1.0); }', blending: THREE.AdditiveBlending, depthTest: false, depthWrite: false, transparent: true }));
const quadOut = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { tex: { value: accRT.texture } }, vertexShader: vs, fragmentShader: 'uniform sampler2D tex; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tex, vUv).rgb, 1.0);\n#include <colorspace_fragment>\n}', depthTest: false, depthWrite: false }));

const out = makeCanvas(W, H); out.style.width = '100%';
document.body.appendChild(out);
const g = out.getContext('2d');

// captions: lowercase, one or two words at a time, revealed word by word
const FUNC = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'your', 'his', "he's", 'he', 'you', 'and', 'so', 'but', 'by', 'it', 'is', 'with', 'for', "that's", "there's", 'then', 'no', 'her', 'from', 'into', 'off', 'one', 'a.m.,', 'every', 'just', 'now', 'its', "it's", 'like', 'where', 'he', 'until', 'over', 'him']);
const groups = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ ...w, w: w.w.toLowerCase() }));
  for (let i = 0; i < ws.length; i++) {
    const grp = [ws[i]];
    const bare = ws[i].w.replace(/[^a-z0-9'.]/g, '');
    if ((FUNC.has(bare) || /^\d/.test(bare)) && i + 1 < ws.length && !/[,]$/.test(ws[i].w)) grp.push(ws[++i]);
    groups.push({ words: grp, t0: grp[0].t, chunkEnd: c.end });
  }
}
groups.forEach((gr, i) => { const nx = groups[i + 1]; gr.t1 = nx ? Math.min(nx.t0, gr.chunkEnd + 0.35) : gr.chunkEnd + 0.6; });
const clean = (w) => (w.endsWith('...') ? w.replace(/[^a-z0-9'.]/g, '') : w.replace(/[^a-z0-9'.]/g, '').replace(/\.$/, '').replace(/^3$/, '3'));
function drawCaption(t) {
  const gr = groups.find((x) => t >= x.t0 && t < x.t1);
  if (!gr) return;
  const text = gr.words.filter((w) => t >= w.t - 0.02).map((w) => clean(w.w)).join(' ');
  if (!text) return;
  const pop = 1 + 0.12 * Math.exp(-(t - gr.t0) * 18);
  const fs = Math.round(108 * SCALE * pop);
  g.save();
  g.font = `700 ${fs}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const y = H * 0.665;
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 20 * SCALE; g.shadowOffsetY = 7 * SCALE;
  g.strokeStyle = 'rgba(16,12,10,0.92)'; g.lineWidth = 17 * SCALE; g.strokeText(text, W / 2, y);
  g.shadowColor = 'transparent'; g.fillStyle = '#ffffff'; g.fillText(text, W / 2, y);
  g.restore();
}
function drawHUD(t) {
  // doorbell-camera HUD: stays on through the screen hand-off, then fades
  const k = ez(t, SWAP, SWAP + 0.12) * (1 - ez(t, SWAP + 0.45, SWAP + 1.0));
  if (k <= 0) return;
  g.save(); g.globalAlpha = k;
  const grd = g.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.62); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,0.85)');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(160,255,190,0.08)'; for (let y = 0; y < H; y += 6 * SCALE) g.fillRect(0, y, W, 2 * SCALE);
  g.font = `700 ${46 * SCALE}px Poppins`; g.fillStyle = '#ffffff'; g.textAlign = 'left';
  g.fillText('FRONT GATE', 60 * SCALE, 120 * SCALE); g.fillText('03:00:12 AM', 60 * SCALE, 180 * SCALE);
  g.fillStyle = Math.sin(t * 8) > -0.3 ? '#ff2a2a' : 'rgba(0,0,0,0)'; g.beginPath(); g.arc(W - 170 * SCALE, 105 * SCALE, 16 * SCALE, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.fillText('REC', W - 140 * SCALE, 120 * SCALE);
  g.restore();
}
function drawFogWash(t) {
  const k = Math.max(ez(t, T('takeyou') + 0.15, TE('takeyou') + 0.05), 0) * (t < TE('takeyou') + 0.06 ? 1 : 1 - ez(t, TE('takeyou') + 0.06, T('hisair') + 0.5));
  if (k <= 0) return;
  g.save(); g.globalAlpha = k; g.fillStyle = '#d9c891'; g.fillRect(0, 0, W, H); g.restore();
}
function drawVignette() {
  const grd = g.createRadialGradient(W / 2, H * 0.45, H * 0.35, W / 2, H * 0.5, H * 0.75);
  grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(10,8,20,0.28)');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
}

// how many sub-frame samples a frame needs: on-screen travel across the shutter
const SHUTTER = 0.5 / FPS;
const _p = new THREE.Vector3();
function travel(t) {
  const pts = (tt) => {
    seek(tt);
    const ps = [camPath.at(tt).look];
    for (const c of [holmes, you]) if (c.root.visible) { ps.push(headOf(c, 0)); ps.push(wpos(c.parts.armR.hand)); ps.push(wpos(c.parts.legL.ankle)); }
    return ps.map((p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; });
  };
  const ta = sideOf(t, t - SHUTTER / 2), tb = sideOf(t, t + SHUTTER / 2);
  const a = pts(ta), b = pts(tb);
  let m = screenTravel(camPath, camera, ta, tb, W, H);
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
  return m;
}

// hard hand-offs (through the phone screen, into the fog): never blur across them
const CUTS = [SWAP + 0.0005, TE('takeyou') + 0.0555];
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
function renderAt(t, n) {
  renderer.setRenderTarget(accRT); renderer.setClearColor(0x000000, 1); renderer.clear();
  for (let i = 0; i < n; i++) {
    const ts = n === 1 ? t : sideOf(t, t + ((i + 0.5) / n - 0.5) * SHUTTER);
    seek(ts);
    if (hPhone.visible) { hPhone.visible = false; renderer.setRenderTarget(feedRT); renderer.autoClear = true; effect.render(scene, feedCam); hPhone.visible = true; }
    renderer.setRenderTarget(sampleRT); renderer.autoClear = true; effect.render(scene, camera);
    renderer.setRenderTarget(accRT); renderer.autoClear = false;
    quadAdd.material.uniforms.w.value = 1 / n; quadAdd.render(renderer);
  }
  renderer.autoClear = true;
  renderer.setRenderTarget(null); quadOut.render(renderer);
  g.drawImage(renderer.domElement, 0, 0, W, H);
  drawVignette(); drawHUD(t); drawFogWash(t); drawCaption(t);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 10); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  // staging aid: where things are at time t
  scan(step = 1 / 30) { const res = []; for (let t = 0; t < DUR; t += step) { seek(t); const c = camPath.at(t); const d = [c.look[0] - c.eye[0], c.look[1] - c.eye[1], c.look[2] - c.eye[2]]; const n = Math.hypot(...d); res.push([+t.toFixed(3), +(Math.asin(d[1] / n) * 180 / Math.PI).toFixed(1), +Math.atan2(d[0], d[2]).toFixed(3), c.eye.map((x) => +x.toFixed(2))]); } return res; },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); const c = camPath.at(t); const near = []; for (const [nm, P] of Object.entries({ smoke, darkSmoke, fogP, portal })) for (const m of P.meshes) if (m.visible) near.push([nm, +camera.position.distanceTo(m.position).toFixed(2), +m.scale.x.toFixed(2)]); near.sort((x, y) => x[1] / x[2] - y[1] / y[2]); return { near: near.slice(0, 4), hHead: r(hHead()), phone: r(phoneW()), holmes: r(wpos(holmes.root)), you: r(wpos(you.root)), d1: r(wpos(dets[0].root)), d2: r(wpos(dets[1].root)), ring: r(ring.position.toArray()), eye: r(c.eye), look: r(c.look) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
};
window.__dbg = { seek, holmes, you, wax, dets, nb, wpos, headOf, T, TE, camPath, camera, yardPops, applyPose, H_SIT, SQUAT, KNEEL, CRAWL, KEYPAD, SEAM, YOU_LOCK, YOU_LOCK_YAW, THREE };
if (q.has('t')) { renderAt(+q.get('t'), 1); }
window.__ready = true;
