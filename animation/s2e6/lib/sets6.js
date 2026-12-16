// Beat Holmes, case 06 (The Clock Shop): Thorne's clock shop in the rain. The shop (walls of clocks, cuckoo clocks,
// grandfather clocks, the long counter against the back wall with the glass watch case on it and the key nail high
// above it), the front window and the bolted door, the back door to a wet yard, the street outside, the rain.
// Primitives and canvas only.
//
// Shop frame: the floor runs x -3..3, z 0..5. The front wall (window, door) is at z = 0, the street beyond it at
// z < 0. The back wall is at z = 5; the counter stands against it (z 4.6..5.0, top at 0.95). The nail is at
// NAIL = [0, 2.0, 4.97]. The back door to the yard is in the x = -3 wall at z 3.4..4.3; the yard is x < -3.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, rng } from '../../src/toon.js';
import { geo, deg, joint } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 20, 14);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const tex = (c, rep = [1, 1]) => { const t = canvasTexture(c); t.wrapS = t.wrapT = rep[0] === 1 && rep[1] === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const FLAT = [-Math.PI / 2, 0, 0];

const brass = toon('#d8ac44');
const gold = toon('#f0c24a');
const darkWood = toon('#4a2a18');
const midWood = toon('#7a4a2a');
const ink = toon('#1a1410');
export const NAIL = [0, 2.0, 4.97];
export const WATER = noOutline(toon('#e8f6ff', { emissive: '#c8e4f8', emissiveIntensity: 0.6, transparent: true, opacity: 0.92 }));
export const PUDDLE = noOutline(toon('#5a6a7a', { transparent: true, opacity: 0.55 }));

// ------------------------------------------------------------------ textures
function planksTexture(a = '#8a5a34', b = '#7a4c2a') {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(4);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(0, i * 32, 256, 32); x.fillStyle = 'rgba(30,15,5,0.35)'; x.fillRect(0, i * 32, 256, 2); x.fillRect(r() * 256, i * 32, 2, 32); }
  for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(40,20,8,0.08)'; x.fillRect(r() * 256, r() * 256, 30 + r() * 40, 1); }
  return c;
}
function wallpaperTexture(a = '#2f4a3e', b = '#38584a') {     // deep green stripes with a small gold fleck
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  x.fillStyle = a; x.fillRect(0, 0, 128, 128);
  x.fillStyle = b; for (let i = 0; i < 4; i++) x.fillRect(i * 32 + 4, 0, 14, 128);
  x.fillStyle = 'rgba(220,180,90,0.35)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 32 + 24, j * 32 + 14, 3, 3);
  return c;
}
function brickTexture(a = '#7a4a3a', b = '#5a3a2e') {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(6);
  x.fillStyle = b; x.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 5; i++) { x.fillStyle = r() < 0.5 ? a : '#6e4434'; x.fillRect(i * 56 + (j % 2) * 28 - 26, j * 16 + 2, 52, 12); }
  return c;
}
function cobbleTexture() {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(2);
  x.fillStyle = '#3e4246'; x.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { x.fillStyle = r() < 0.5 ? '#585e64' : '#4e5358'; x.beginPath(); x.ellipse(i * 26 + (j % 2) * 13 + 6, j * 26 + 12, 11, 10, 0, 0, 7); x.fill(); }
  x.fillStyle = 'rgba(200,220,240,0.12)'; for (let i = 0; i < 40; i++) x.fillRect(r() * 256, r() * 256, 6, 2);   // wet glints
  return c;
}
function faceTexture(roman = true) {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = '#f6eedc'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill();
  x.strokeStyle = '#2a2018'; x.lineWidth = 4; x.beginPath(); x.arc(128, 128, 112, 0, 7); x.stroke();
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r0 = i % 5 ? 104 : 96; x.lineWidth = i % 5 ? 2 : 5; x.beginPath(); x.moveTo(128 + Math.sin(a) * r0, 128 - Math.cos(a) * r0); x.lineTo(128 + Math.sin(a) * 110, 128 - Math.cos(a) * 110); x.stroke(); }
  x.fillStyle = '#2a2018'; x.font = '700 26px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const R = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; x.fillText(roman ? R[i] : String(i || 12), 128 + Math.sin(a) * 76, 128 - Math.cos(a) * 76); }
  return c;
}
function signTexture(text, bg, fg, w = 1024, h = 160, size = 96) {
  const c = makeCanvas(w, h), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20);
  x.fillStyle = fg; x.font = `800 ${size}px Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 4);
  return c;
}
function streetBackTexture() {     // the far side of the street: shop fronts in grey rain
  const c = makeCanvas(1024, 512), x = c.getContext('2d'), r = rng(12);
  x.fillStyle = '#8a929a'; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 6; i++) {
    const x0 = i * 172, col = ['#6a5a52', '#7a6a5a', '#5a6270', '#6e5e4e', '#646a72', '#7a625a'][i];
    x.fillStyle = col; x.fillRect(x0, 60 + r() * 40, 168, 460);
    x.fillStyle = '#ffd890'; for (let k = 0; k < 6; k++) x.fillRect(x0 + 18 + (k % 3) * 50, 140 + Math.floor(k / 3) * 110, 30, 50);
    x.fillStyle = '#2a2a2e'; x.fillRect(x0 + 10, 380, 148, 132);
    x.fillStyle = '#ffe0a8'; x.fillRect(x0 + 20, 392, 128, 60);
  }
  x.fillStyle = 'rgba(200,210,220,0.35)'; x.fillRect(0, 0, 1024, 512);    // the rain haze
  return c;
}

// ------------------------------------------------------------------ clocks
const FACE = { roman: null, arab: null };
function faceMat(roman) { const k = roman ? 'roman' : 'arab'; FACE[k] = FACE[k] || tex(faceTexture(roman)); return toon('#ffffff', { map: FACE[k] }); }
const handM = ink;
export const CLOCKS = [];        // { h, m, ofs }  hands, minutes offset from true time
export const PENDS = [];         // { p, amp, rate, ph }
export const CUCKOOS = [];       // { door, bird }
export const HAMMERS = [];       // { j, ph }  little bell hammers that strike at noon
function hands(g, r, ofs = 0, z = 0.012) {
  const h = group(g, [0, 0, z]), m = group(g, [0, 0, z + 0.006]);
  add(h, rbox(r * 0.09, r * 0.55, 0.006, 0.003), handM, [0, r * 0.24, 0], { cast: false });
  add(m, rbox(r * 0.06, r * 0.82, 0.006, 0.003), handM, [0, r * 0.36, 0], { cast: false });
  add(g, geo.cyl(r * 0.07, r * 0.07, 0.02, 10), brass, [0, 0, z + 0.01], { rot: [Math.PI / 2, 0, 0], cast: false });
  CLOCKS.push({ h, m, ofs });
}
function face(g, r, pos, roman = true, rim = brass, ofs = 0) {
  const f = group(g, pos);
  add(f, geo.cyl(r * 1.08, r * 1.08, 0.04, 28), rim, [0, 0, -0.01], { rot: [Math.PI / 2, 0, 0] });
  add(f, new THREE.CircleGeometry(r, 32), faceMat(roman), [0, 0, 0.012], { cast: false });
  hands(f, r, ofs, 0.014);
  return f;
}
// a round wall clock; the face looks down local +z
export function wallClock(parent, pos, rotY, r = 0.18, { rim = brass, roman = true, ofs = 0 } = {}) {
  const g = group(parent, pos, rotY);
  face(g, r, [0, 0, 0.02], roman, rim, ofs);
  return g;
}
// a regulator: a tall wooden case, the face at the top, a brass pendulum swinging behind the glass
export function regulator(parent, pos, rotY, { wood = midWood, ofs = 0, ph = 0 } = {}) {
  const g = group(parent, pos, rotY);
  add(g, rbox(0.34, 0.95, 0.12, 0.02), wood, [0, 0, 0.06]);
  add(g, rbox(0.38, 0.06, 0.14, 0.01), darkWood, [0, 0.5, 0.07]);
  add(g, rbox(0.38, 0.06, 0.14, 0.01), darkWood, [0, -0.5, 0.07]);
  face(g, 0.13, [0, 0.27, 0.125], true, brass, ofs);
  add(g, plane(0.26, 0.5), noOutline(toon('#1a1210')), [0, -0.15, 0.121], { cast: false });
  const p = group(g, [0, 0.12, 0.124]);
  add(p, rbox(0.012, 0.42, 0.004, 0.002), brass, [0, -0.21, 0], { cast: false });
  add(p, geo.cyl(0.05, 0.05, 0.01, 20), brass, [0, -0.42, 0.002], { rot: [Math.PI / 2, 0, 0], cast: false });
  PENDS.push({ p, amp: deg(7), rate: 2 * Math.PI / 1.0, ph });
  return g;
}
// a grandfather clock standing on the floor
export function grandfather(parent, pos, rotY, { wood = darkWood, ofs = 0, ph = 0 } = {}) {
  const g = group(parent, pos, rotY);
  add(g, rbox(0.56, 0.3, 0.4, 0.02), wood, [0, 0.15, 0.2]);
  add(g, rbox(0.46, 1.2, 0.32, 0.02), wood, [0, 0.9, 0.2]);
  add(g, rbox(0.56, 0.6, 0.4, 0.02), wood, [0, 1.8, 0.2]);
  add(g, rbox(0.62, 0.1, 0.44, 0.02), wood, [0, 2.14, 0.2]);
  add(g, SPH, brass, [0, 2.25, 0.2], { scale: [0.05, 0.05, 0.05] });
  face(g, 0.2, [0, 1.8, 0.405], true, brass, ofs);
  add(g, plane(0.32, 1.0), noOutline(toon('#140e0c')), [0, 0.92, 0.362], { cast: false });
  const p = group(g, [0, 1.38, 0.366]);
  add(p, rbox(0.014, 0.8, 0.004, 0.002), brass, [0, -0.4, 0], { cast: false });
  add(p, geo.cyl(0.08, 0.08, 0.012, 24), gold, [0, -0.8, 0.002], { rot: [Math.PI / 2, 0, 0], cast: false });
  PENDS.push({ p, amp: deg(5), rate: 2 * Math.PI / 2.0, ph });
  return g;
}
// a cuckoo clock: a little carved house, a door over the face, a bird that pops out, two pine-cone weights
function cuckoo(parent, pos, rotY, { wood = '#6a3a20', ofs = 0, ph = 0, s = 1 } = {}) {
  const g = group(parent, pos, rotY); g.scale.setScalar(s);
  const w = toon(wood);
  add(g, rbox(0.3, 0.32, 0.14, 0.02), w, [0, 0, 0.07]);
  for (const sd of [-1, 1]) add(g, rbox(0.24, 0.03, 0.2, 0.01), toon('#3a2010'), [sd * 0.09, 0.2, 0.09], { rot: [0, 0, -sd * 0.62] });
  add(g, SPH, toon('#3a6a2a'), [0, 0.3, 0.12], { scale: [0.05, 0.04, 0.02] });            // carved leaves
  add(g, SPH, toon('#3a6a2a'), [-0.12, -0.14, 0.13], { scale: [0.04, 0.03, 0.02] });
  face(g, 0.08, [0, -0.04, 0.145], false, toon('#e8d8b0'), ofs);
  add(g, rbox(0.09, 0.08, 0.01, 0.005), noOutline(toon('#120a06')), [0, 0.11, 0.142], { cast: false });   // the doorway
  const door = group(g, [-0.045, 0.11, 0.15]);
  add(door, rbox(0.09, 0.08, 0.012, 0.004), toon('#8a5a30'), [0.045, 0, 0]);
  const bird = group(g, [0, 0.11, 0.08]);
  add(bird, SPH, toon('#c8a060'), [0, 0, 0], { scale: [0.028, 0.026, 0.04] });
  add(bird, SPH, toon('#c8a060'), [0, 0.02, 0.03], { scale: [0.02, 0.02, 0.02] });
  add(bird, new THREE.ConeGeometry(0.008, 0.025, 8), toon('#e8a020'), [0, 0.02, 0.055], { rot: [Math.PI / 2, 0, 0] });
  add(bird, SPH, noOutline(toon('#1a1410')), [0.012, 0.028, 0.044], { scale: [0.004, 0.004, 0.004], cast: false });
  add(bird, SPH, noOutline(toon('#1a1410')), [-0.012, 0.028, 0.044], { scale: [0.004, 0.004, 0.004], cast: false });
  bird.visible = false;
  for (const sd of [-1, 1]) {
    add(g, geo.cyl(0.003, 0.003, 0.36, 6), brass, [sd * 0.06, -0.34, 0.07], { cast: false });
    add(g, geo.cyl(0.022, 0.016, 0.1, 10), toon('#5a3a1a'), [sd * 0.06, -0.56, 0.07]);
  }
  const p = group(g, [0, -0.16, 0.1]);
  add(p, rbox(0.006, 0.16, 0.003, 0.001), brass, [0, -0.08, 0], { cast: false });
  add(p, SPH, toon('#6a3a20'), [0, -0.17, 0], { scale: [0.03, 0.035, 0.008], cast: false });
  PENDS.push({ p, amp: deg(10), rate: 2 * Math.PI / 0.7, ph });
  CUCKOOS.push({ door, bird, ph });
  return g;
}
// a bracket clock on a shelf: a small box with a handle and a bell behind it, struck by a hammer at noon
function bracket(parent, pos, rotY, { wood = midWood, ofs = 0, ph = 0 } = {}) {
  const g = group(parent, pos, rotY);
  add(g, rbox(0.24, 0.3, 0.14, 0.03), wood, [0, 0.15, 0]);
  add(g, geo.torus(0.04, 0.007, Math.PI), brass, [0, 0.31, 0]);
  face(g, 0.08, [0, 0.17, 0.072], true, brass, ofs);
  add(g, SPH, gold, [0.16, 0.24, 0], { scale: [0.05, 0.035, 0.05] });     // the bell
  const j = group(g, [0.16, 0.12, 0.0]);
  add(j, rbox(0.008, 0.1, 0.008, 0.003), brass, [0, 0.05, 0]);
  add(j, SPH, brass, [0, 0.1, 0], { scale: [0.015, 0.015, 0.015] });
  HAMMERS.push({ j, ph });
  return g;
}

// ------------------------------------------------------------------ the shop
export function buildShop(parent, at) {
  const g = group(parent, at);
  const r = rng(21);
  const paper = toon('#ffffff', { map: tex(wallpaperTexture(), [6, 3]) });
  const wain = toon('#5a3420');
  // floor, ceiling, walls
  add(g, plane(6, 5), toon('#ffffff', { map: tex(planksTexture(), [3, 3]) }), [0, 0, 2.5], { rot: FLAT, cast: false });
  add(g, plane(6, 5), toon('#e8dcc0'), [0, 3.2, 2.5], { rot: [Math.PI / 2, 0, 0], cast: false, receive: false });
  add(g, plane(6, 3.2), paper, [0, 1.6, 5.0], { rot: [0, Math.PI, 0], cast: false });
  add(g, plane(5, 3.2), paper, [3.0, 1.6, 2.5], { rot: [0, -Math.PI / 2, 0], cast: false });
  // the -x wall with the back door gap (z 3.4..4.3)
  add(g, plane(3.4, 3.2), paper, [-3.0, 1.6, 1.7], { rot: [0, Math.PI / 2, 0], cast: false });
  add(g, plane(0.7, 3.2), paper, [-3.0, 1.6, 4.65], { rot: [0, Math.PI / 2, 0], cast: false });
  add(g, plane(0.9, 0.9), paper, [-3.0, 2.75, 3.85], { rot: [0, Math.PI / 2, 0], cast: false });
  for (const [x, z, w, ry] of [[0, 4.98, 6, Math.PI], [2.98, 2.5, 5, -Math.PI / 2]]) add(g, rbox(w, 0.9, 0.04, 0.01), wain, [x, 0.45, z], { rot: [0, ry, 0] });
  add(g, rbox(0.04, 0.9, 3.4, 0.01), wain, [-2.98, 0.45, 1.7]); add(g, rbox(0.04, 0.9, 0.7, 0.01), wain, [-2.98, 0.45, 4.65]);
  for (const [x, z, w, ry] of [[0, 4.97, 6, Math.PI], [2.97, 2.5, 5, -Math.PI / 2]]) add(g, rbox(w, 0.06, 0.05, 0.01), darkWood, [x, 0.92, z], { rot: [0, ry, 0] });
  // the back door: frame, door swung open into the shop against the wall, the yard beyond
  const df = group(g, [-3.0, 0, 3.85]);
  for (const s of [-1, 1]) add(df, rbox(0.12, 2.3, 0.08, 0.01), darkWood, [0.0, 1.15, s * 0.47], { rot: [0, Math.PI / 2, 0] });
  add(df, rbox(0.12, 0.1, 1.04, 0.01), darkWood, [0, 2.3, 0]);
  const backDoor = group(g, [-2.97, 0, 3.4]);
  add(backDoor, rbox(0.05, 2.25, 0.9, 0.02), toon('#3a5a4a'), [0, 1.125, 0.45]);
  add(backDoor, SPH, brass, [0.05, 1.0, 0.8], { scale: [0.025, 0.025, 0.025] });
  // the front wall: the window (x 0.2..2.6) and the door (x -2.1..-1.1)
  const fw = toon('#ffffff', { map: tex(wallpaperTexture(), [2, 3]) });
  add(g, plane(0.9, 3.2), fw, [-2.55, 1.6, 0.0], { cast: false });
  add(g, plane(1.3, 3.2), fw, [-0.45, 1.6, 0.0], { cast: false });
  add(g, plane(0.4, 3.2), fw, [2.8, 1.6, 0.0], { cast: false });
  add(g, plane(2.4, 0.6), fw, [1.4, 0.3, 0.0], { cast: false });
  add(g, plane(2.4, 0.6), fw, [1.4, 2.9, 0.0], { cast: false });
  add(g, plane(1.0, 0.9), fw, [-1.6, 2.75, 0.0], { cast: false });
  // window frame and glass (from both sides), a sill of clocks in the window
  for (const y of [0.6, 2.6]) add(g, rbox(2.5, 0.08, 0.14, 0.01), darkWood, [1.4, y, 0]);
  for (const x of [0.2, 1.4, 2.6]) add(g, rbox(0.08, 2.0, 0.14, 0.01), darkWood, [x, 1.6, 0]);
  const glass = noOutline(toon('#cfe0ea', { transparent: true, opacity: 0.18, side: THREE.DoubleSide }));
  add(g, plane(2.4, 2.0), glass, [1.4, 1.6, 0.0], { cast: false, receive: false });
  add(g, rbox(2.4, 0.05, 0.5, 0.01), midWood, [1.4, 0.6, 0.3]);
  // the front door: glazed top, the bolt, the bell
  const door = group(g, [-2.1, 0, 0]);
  add(door, rbox(1.0, 2.3, 0.06, 0.02), toon('#2f4a3e'), [0.5, 1.15, 0]);
  add(door, plane(0.7, 0.8), glass, [0.5, 1.7, 0.035], { cast: false });
  add(door, plane(0.7, 0.8), noOutline(toon('#8a9aa6')), [0.5, 1.7, -0.035], { rot: [0, Math.PI, 0], cast: false });
  add(door, SPH, brass, [0.88, 1.05, 0.06], { scale: [0.03, 0.03, 0.03] });
  const bolt = group(g, [-1.25, 1.3, 0.06]);
  add(bolt, rbox(0.06, 0.08, 0.03, 0.01), brass, [0.13, 0, 0]);       // the keeper on the frame
  const boltBar = group(bolt, [0, 0, 0.01]);
  add(boltBar, rbox(0.2, 0.025, 0.025, 0.008), brass, [0, 0, 0]);
  add(boltBar, rbox(0.02, 0.05, 0.02, 0.006), brass, [-0.04, 0.03, 0]);
  const bellJ = group(g, [-1.6, 2.38, 0.12]);
  add(bellJ, rbox(0.02, 0.1, 0.02, 0.005), brass, [0, 0.05, 0]);
  const doorBell = group(bellJ, [0, 0, 0]);
  add(doorBell, SPH, gold, [0, -0.04, 0], { scale: [0.05, 0.045, 0.05] });
  // the counter against the back wall: dark wood, a glass top over velvet trays of pocket watches
  const cg = group(g, [0, 0, 4.8]);
  add(cg, rbox(3.2, 0.82, 0.4, 0.02), darkWood, [0, 0.41, 0]);
  add(cg, rbox(3.24, 0.04, 0.44, 0.01), midWood, [0, 0.84, 0]);
  add(cg, rbox(3.1, 0.1, 0.36, 0.01), noOutline(toon('#5a1a2a')), [0, 0.9, 0], { cast: false });
  for (let i = 0; i < 12; i++) { const x = -1.45 + i * 0.26; if (Math.abs(x) < 0.4) continue; add(cg, geo.cyl(0.035, 0.035, 0.012, 16), i % 3 ? brass : toon('#c8c8cc'), [x, 0.96, -0.05 + (i % 2) * 0.08], { cast: false }); }
  add(cg, rbox(3.2, 0.012, 0.4, 0.004), noOutline(toon('#dceef6', { transparent: true, opacity: 0.25 })), [0, 0.975, 0], { cast: false, receive: false });
  for (const s of [-1, 1]) add(cg, rbox(0.04, 0.12, 0.4, 0.006), darkWood, [s * 1.6, 0.92, 0]);
  add(cg, rbox(3.2, 0.03, 0.04, 0.006), darkWood, [0, 0.985, -0.2]);
  // the nail, high above the counter
  add(g, geo.cyl(0.006, 0.006, 0.06, 6), toon('#5a5a60'), [NAIL[0], NAIL[1], NAIL[2] - 0.0], { rot: [Math.PI / 2, 0, 0] });
  add(g, geo.cyl(0.014, 0.014, 0.008, 10), toon('#5a5a60'), [NAIL[0], NAIL[1], NAIL[2] - 0.03], { rot: [Math.PI / 2, 0, 0] });
  // ---- the clocks. Back wall: around and above the nail (never in front of it)
  const BW = Math.PI;
  for (const [x, y, rr] of [[-0.75, 2.2, 0.2], [0.75, 2.25, 0.18], [-0.35, 2.75, 0.14], [0.4, 2.78, 0.15], [-1.3, 2.65, 0.16], [1.3, 2.7, 0.2], [-2.0, 2.3, 0.17], [2.0, 2.3, 0.16], [-2.55, 2.75, 0.13], [2.55, 2.72, 0.13], [0, 2.85, 0.1]]) wallClock(g, [x, y, 4.995], BW, rr, { rim: r() < 0.5 ? brass : darkWood, roman: r() < 0.6, ofs: Math.round((r() - 0.5) * 2) });
  regulator(g, [-1.75, 1.55, 4.99], BW, { ofs: 0, ph: 0.3 }); regulator(g, [1.75, 1.55, 4.99], BW, { wood: darkWood, ofs: 1, ph: 1.4 });
  for (const [x, y] of [[-2.5, 1.5], [2.5, 1.5]]) wallClock(g, [x, y, 4.995], BW, 0.15, { rim: darkWood, roman: false });
  // a shelf of bracket clocks along the back above the wainscot, beside the counter
  // +x wall (screen-left looking +z): the cuckoo clocks near the back, wall clocks toward the front
  const LW = -Math.PI / 2;
  for (const [z, y, s] of [[3.6, 1.95, 1.0], [4.2, 1.75, 1.1], [3.0, 1.65, 0.9], [4.55, 2.35, 0.85], [3.3, 2.5, 0.95], [3.95, 2.55, 0.9], [2.7, 2.35, 0.85]]) cuckoo(g, [2.99, y, z], LW, { ph: r() * 6, s, wood: r() < 0.5 ? '#6a3a20' : '#7a4a28' });
  for (const [z, y, rr] of [[0.6, 2.2, 0.18], [1.2, 2.6, 0.15], [1.7, 2.1, 0.2], [0.9, 1.5, 0.14], [2.2, 2.75, 0.13]]) wallClock(g, [2.995, y, z], LW, rr, { rim: r() < 0.5 ? brass : darkWood, roman: r() < 0.5 });
  grandfather(g, [2.75, 0, 1.6], LW, { ph: 0.5 }); grandfather(g, [2.75, 0, 2.3], LW, { wood: midWood, ph: 1.7, ofs: -1 });
  // -x wall: regulators and wall clocks, a grandfather by the front, a shelf of bracket clocks
  const RW = Math.PI / 2;
  for (const [z, y, rr] of [[0.6, 2.4, 0.16], [1.4, 2.65, 0.2], [2.3, 2.3, 0.18], [2.9, 2.75, 0.13], [4.65, 2.5, 0.14], [3.85, 2.9, 0.1]]) wallClock(g, [-2.995, y, z], RW, rr, { rim: r() < 0.5 ? brass : darkWood, roman: r() < 0.5 });
  regulator(g, [-2.99, 1.6, 1.0], RW, { ph: 2.2 }); regulator(g, [-2.99, 1.6, 2.0], RW, { wood: darkWood, ph: 0.9, ofs: -1 });
  grandfather(g, [-2.75, 0, 2.75], RW, { ph: 1.1 });
  const shelf = group(g, [-2.85, 1.2, 0.95]);
  add(shelf, rbox(0.3, 0.04, 1.3, 0.01), darkWood, [0, 0, 0.0]);
  for (const [z, ph] of [[-0.45, 0.2], [0.0, 1.2], [0.45, 2.1]]) bracket(shelf, [0, 0.02, z], RW, { ph });
  // the window sill: a row of bracket clocks facing the street
  for (const [x, ph] of [[0.55, 0.4], [1.05, 1.5], [1.75, 2.6], [2.25, 3.1]]) bracket(g, [x, 0.625, 0.3], Math.PI, { ph, wood: r() < 0.5 ? midWood : darkWood });
  // two pendant lamps
  const LAMPS = [];
  for (const x of [-1.2, 1.2]) {
    const l = group(g, [x, 3.2, 2.6]);
    add(l, geo.cyl(0.006, 0.006, 0.5, 6), ink, [0, -0.25, 0], { cast: false });
    add(l, geo.cyl(0.03, 0.22, 0.16, 20, true), toon('#2f4a3e', { side: THREE.DoubleSide }), [0, -0.55, 0]);
    add(l, SPH, noOutline(toon('#fff4d0', { emissive: '#ffe0a0', emissiveIntensity: 1.6 })), [0, -0.6, 0], { scale: [0.06, 0.06, 0.06], cast: false });
    LAMPS.push([at[0] + x, at[1] + 2.55, at[2] + 2.6]);
  }
  // a stool-less floor: a mat by the door, an umbrella stand
  add(g, plane(1.0, 0.6), noOutline(toon('#7a3a2a')), [-1.6, 0.005, 0.6], { rot: FLAT, cast: false });
  const stand = group(g, [-2.6, 0, 0.35]);
  add(stand, geo.cyl(0.13, 0.11, 0.55, 16, true), toon('#3a3a42', { side: THREE.DoubleSide }), [0, 0.275, 0]);
  return { g, LAMPS, door, bolt: boltBar, backDoor, doorBell, cuckoos: CUCKOOS };
}

// the glass case on the counter: a box with a hinged glass lid, a velvet bed, the gold watch, a lock at the front
export function buildCase(parent) {
  const g = group(parent);
  add(g, rbox(0.46, 0.06, 0.3, 0.01), darkWood, [0, 0.03, 0]);
  add(g, rbox(0.42, 0.02, 0.26, 0.005), noOutline(toon('#2a1a5a')), [0, 0.065, 0], { cast: false });
  add(g, SPH, noOutline(toon('#1e1244')), [0, 0.072, 0.0], { scale: [0.07, 0.01, 0.07], cast: false });   // the hollow the watch sits in
  const glassM = noOutline(toon('#e6f4fa', { transparent: true, opacity: 0.22, side: THREE.DoubleSide }));
  const frame = brass;
  for (const s of [-1, 1]) { add(g, rbox(0.46, 0.14, 0.008, 0.003), glassM, [0, 0.13, s * 0.146], { cast: false, receive: false }); add(g, rbox(0.008, 0.14, 0.3, 0.003), glassM, [s * 0.226, 0.13, 0], { cast: false, receive: false }); }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(g, rbox(0.014, 0.14, 0.014, 0.004), frame, [x * 0.226, 0.13, z * 0.146]);
  const lidHinge = group(g, [0, 0.2, -0.15]);
  const lid = group(lidHinge, [0, 0, 0.15]);
  add(lid, rbox(0.46, 0.008, 0.3, 0.003), glassM, [0, 0, 0], { cast: false, receive: false });
  for (const s of [-1, 1]) { add(lid, rbox(0.47, 0.016, 0.014, 0.004), frame, [0, 0, s * 0.15]); add(lid, rbox(0.014, 0.016, 0.3, 0.004), frame, [s * 0.232, 0, 0]); }
  add(g, rbox(0.05, 0.04, 0.012, 0.005), frame, [0, 0.18, 0.152]);     // the lock plate
  return { g, lidHinge, keyAt: [0, 0.18, 0.16], bedAt: [0, 0.08, 0], open(k) { lidHinge.rotation.x = -k * deg(80); } };
}
export function buildWatch(parent) {      // a gold hunter: a fat disc, a crown, a ring, a bit of chain
  const g = group(parent);
  add(g, geo.cyl(0.04, 0.04, 0.014, 28), gold, [0, 0, 0]);
  add(g, new THREE.CircleGeometry(0.032, 28), faceMat(true), [0, 0.0075, 0], { rot: FLAT, cast: false });
  add(g, geo.cyl(0.007, 0.007, 0.012, 10), gold, [0, 0, -0.046], { rot: [Math.PI / 2, 0, 0] });
  add(g, geo.torus(0.012, 0.003), gold, [0, 0, -0.06], { rot: [0, 0, 0] });
  for (let i = 0; i < 6; i++) add(g, geo.torus(0.006, 0.0018), gold, [0.01 * Math.sin(i), 0, -0.075 - i * 0.011], { rot: [0, i % 2 ? Math.PI / 2 : 0, 0], cast: false });
  return g;
}
// raindrops on glass: a scatter of flat beads (fresh: a little line of them, where a wet sleeve dripped)
export function buildDrops(parent, pts) {
  const g = group(parent);
  const bead = toon('#a8d4f0', { emissive: '#6aa8d8', emissiveIntensity: 0.25, transparent: true, opacity: 0.9 });
  const glint = noOutline(toon('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.8 }));
  for (const [x, z, s] of pts) { add(g, SPH, bead, [x, 0, z], { scale: [0.011 * s, 0.005, 0.011 * s], cast: false, receive: false }); add(g, SPH, glint, [x - 0.003 * s, 0.004, z - 0.003 * s], { scale: [0.0025 * s, 0.002, 0.0025 * s], cast: false, receive: false }); }
  return g;
}
export function buildPuddle(parent, w = 0.5, d = 0.35) {
  const g = group(parent);
  add(g, new THREE.CircleGeometry(1, 24), PUDDLE, [0, 0.004, 0], { rot: FLAT, scale: [w, d, 1], cast: false, receive: false });
  return g;
}
// the umbrella: a black canopy on a cane with a crook handle. open(k): 0 furled, 1 open. The handle is at the origin,
// the canopy up the local +y axis.
export function buildUmbrella(parent, col = '#16161a') {
  const g = group(parent);
  add(g, geo.cyl(0.008, 0.008, 0.85, 8), toon('#2a2a2e'), [0, 0.42, 0]);
  add(g, geo.torus(0.035, 0.009, Math.PI), toon('#5a3a22'), [0.035, 0, 0], { rot: [0, 0, Math.PI] });
  add(g, geo.cyl(0.01, 0.01, 0.08, 8), toon('#5a3a22'), [0, 0.04, 0]);
  const canopy = group(g, [0, 0.86, 0]);
  const cm = toon(col, { side: THREE.DoubleSide });
  const cone = add(canopy, new THREE.ConeGeometry(1, 1, 8, 1, true), cm, [0, -0.5, 0]);
  add(canopy, geo.cyl(0.006, 0.006, 0.08, 6), toon('#2a2a2e'), [0, 0.04, 0]);
  return { g, open(k) { const R = 0.08 + 0.52 * k, Hh = 0.62 - 0.36 * k; cone.scale.set(R, Hh, R); cone.position.y = -Hh / 2 + 0.02; } };
}
export function buildPipe(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.006, 0.006, 0.12, 8), toon('#2a1a10'), [0, 0, 0.06], { rot: [Math.PI / 2, 0, 0] });
  add(g, geo.cyl(0.02, 0.017, 0.045, 12), toon('#5a3418'), [0, 0.02, 0.12]);
  return g;
}

// ------------------------------------------------------------------ outside: the street and the yard
export function buildStreet(parent, at) {
  const g = group(parent, at);
  // the shop front: brick, a painted fascia, the sign
  const brick = toon('#ffffff', { map: tex(brickTexture(), [4, 3]) });
  add(g, rbox(1.0, 3.6, 0.3, 0.01), brick, [-2.6, 1.8, -0.16]);
  add(g, rbox(1.3, 3.6, 0.3, 0.01), brick, [-0.45, 1.8, -0.16]);
  add(g, rbox(0.5, 3.6, 0.3, 0.01), brick, [2.85, 1.8, -0.16]);
  add(g, rbox(2.4, 0.6, 0.3, 0.01), toon('#2f4a3e'), [1.4, 0.3, -0.16]);
  add(g, rbox(6.4, 0.6, 0.4, 0.02), toon('#2f4a3e'), [0, 3.0, -0.2]);
  add(g, plane(4.4, 0.46), noOutline(toon('#ffffff', { map: tex(signTexture('THORNE · CLOCKS', '#2f4a3e', '#e8c060')) })), [0.4, 3.0, -0.41], { rot: [0, Math.PI, 0], cast: false });
  add(g, rbox(6.4, 2.6, 0.3, 0.01), brick, [0, 4.6, -0.16]);
  add(g, rbox(1.0, 0.9, 0.3, 0.01), brick, [-1.6, 2.75, -0.16]);
  // the window seen from outside: the glass with the reversed lettering is the shop's own glass; a gold line
  add(g, plane(2.3, 0.22), noOutline(toon('#ffffff', { map: tex(signTexture('THORNE · CLOCKS', 'rgba(0,0,0,0)', '#e8c060', 1024, 110, 72)), transparent: true })), [1.4, 2.3, -0.02], { rot: [0, Math.PI, 0], cast: false });
  // pavement, kerb, the cobbled road, the far side of the street
  add(g, rbox(40, 0.12, 3.0, 0.01), toon('#6a6e74'), [0, -0.06, -1.5]);
  add(g, rbox(40, 0.16, 0.2, 0.01), toon('#8a8e94'), [0, -0.04, -3.05]);
  add(g, plane(40, 10), toon('#ffffff', { map: tex(cobbleTexture(), [20, 5]) }), [0, -0.12, -8.1], { rot: FLAT, cast: false });
  add(g, plane(40, 9), noOutline(toon('#ffffff', { map: tex(streetBackTexture(), [2, 1]) })), [0, 4.2, -13.2], { cast: false, receive: false });
  // neighbouring shop fronts on our side
  for (const [x, col] of [[-6.2, '#6a5a52'], [6.2, '#5a6270']]) { add(g, rbox(6.0, 5.9, 0.3, 0.01), toon(col), [x, 2.95, -0.16]); add(g, rbox(2.2, 1.6, 0.05, 0.01), noOutline(toon('#ffe0a8', { emissive: '#ffcf80', emissiveIntensity: 0.4 })), [x, 1.5, -0.33], { cast: false }); }
  // a lamp post
  const lp = group(g, [3.6, 0, -2.7]);
  add(lp, geo.cyl(0.05, 0.07, 3.2, 10), toon('#1e2a24'), [0, 1.6, 0]);
  add(lp, rbox(0.28, 0.36, 0.28, 0.04), noOutline(toon('#fff0c8', { emissive: '#ffd890', emissiveIntensity: 0.7 })), [0, 3.3, 0]);
  // puddles
  for (const [x, z, w, d] of [[1.0, -1.6, 0.6, 0.3], [-2.8, -2.2, 0.8, 0.35], [4.6, -1.1, 0.5, 0.25], [-5.0, -1.4, 0.7, 0.3]]) { const p = buildPuddle(g, w, d); p.position.set(x, 0.0, z); }
  return { g };
}
// the yard behind the shop (x < -3): wet flagstones, a high brick wall, a water butt, a drainpipe
export function buildYard(parent, at) {
  const g = group(parent, at);
  add(g, plane(4, 4), toon('#ffffff', { map: tex(cobbleTexture(), [3, 3]) }), [-5.0, 0.0, 3.8], { rot: FLAT, cast: false });
  const brick = toon('#ffffff', { map: tex(brickTexture('#6a3e30', '#4e3026'), [3, 2]) });
  add(g, rbox(0.3, 2.6, 4.2, 0.01), brick, [-6.9, 1.3, 3.8]);
  add(g, rbox(4.0, 2.6, 0.3, 0.01), brick, [-5.0, 1.3, 5.75]);
  add(g, rbox(4.0, 2.6, 0.3, 0.01), brick, [-5.0, 1.3, 1.85]);
  const butt = group(g, [-6.3, 0, 5.1]);
  add(butt, geo.cyl(0.32, 0.28, 0.85, 18), toon('#3a4a3a'), [0, 0.425, 0]);
  add(butt, geo.torus(0.31, 0.02), toon('#2a2a2a'), [0, 0.7, 0], { rot: [Math.PI / 2, 0, 0] });
  add(g, geo.cyl(0.04, 0.04, 2.6, 8), toon('#2a3030'), [-6.7, 1.3, 5.5]);
  for (const [x, z, w, d] of [[-4.6, 3.4, 0.7, 0.4], [-5.6, 4.6, 0.5, 0.3], [-4.0, 4.4, 0.4, 0.25]]) { const p = buildPuddle(g, w, d); p.position.set(x, 0.0, z); }
  return { g };
}
// the rain: a block of thin bright streaks, two stacked copies that fall and wrap. place(center) moves the block.
export function buildRain(parent, { w = 8, d = 6, h = 6, n = 900, seed = 5, clip = [] } = {}) {
  const r = rng(seed);
  const pos = [], idx = [];
  const L = 0.2, T = 0.0035;
  for (let i = 0; i < n; i++) {
    const x = (r() - 0.5) * w, y = r() * h, z = (r() - 0.5) * d, b = pos.length / 3;
    pos.push(x - T, y, z, x + T, y, z, x + T, y + L, z, x - T, y + L, z);
    idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geom.setIndex(idx);
  const m = new THREE.MeshBasicMaterial({ color: '#e4eef6', transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false, clippingPlanes: clip.map(([n, c]) => new THREE.Plane(new THREE.Vector3(...n), c)) });
  const g = group(parent);
  const a = new THREE.Mesh(geom, m), b = new THREE.Mesh(geom, m);
  for (const o of [a, b]) { o.userData.outlineParameters = { visible: false }; o.frustumCulled = false; g.add(o); }
  return {
    g, h,
    at(center, t, speed = 7) {
      const off = (t * speed) % h;
      g.position.set(center[0], center[1] - h / 2, center[2]);
      a.position.y = -off; b.position.y = h - off;
    },
  };
}

// ------------------------------------------------------------------ accessories
export function addHatDove(c, col = '#6a3a5a') {     // a small round hat with a flower
  const j = joint(c.parts.headJ, 'cloche', 0, 0.15, -0.005);
  add(j, new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, 1.5), toon(col), [0, -0.03, 0], { scale: [0.125, 0.1, 0.13] });
  add(j, geo.cyl(0.15, 0.15, 0.012, 28), toon(col), [0, -0.035, 0.0]);
  add(j, SPH, toon('#e8c84a'), [0.09, 0.01, 0.07], { scale: [0.03, 0.03, 0.02] });
  add(j, SPH, toon('#d8584a'), [0.1, 0.0, 0.05], { scale: [0.022, 0.022, 0.018] });
  return j;
}
export function addCaptainCap(c, col = '#1a2440') {      // a peaked cap with a gold badge
  const j = joint(c.parts.headJ, 'capt', 0, 0.17, 0);
  add(j, geo.cyl(0.125, 0.11, 0.07, 28), toon(col), [0, 0.01, 0]);
  add(j, geo.cyl(0.13, 0.13, 0.02, 28), toon('#f4f0e6'), [0, 0.045, 0]);
  add(j, SPH, toon('#111318'), [0, -0.025, 0.085], { rot: [deg(15), 0, 0], scale: [0.1, 0.012, 0.07] });
  add(j, SPH, gold, [0, 0.015, 0.115], { scale: [0.026, 0.02, 0.008] });
  return j;
}
export function addWhiskers(c, col = '#b8b2aa') {       // grey side whiskers down both cheeks
  const j = joint(c.parts.headJ, 'whisk', 0, 0, 0);
  for (const s of [-1, 1]) add(j, SPH, toon(col), [s * 0.088, -0.035, 0.035], { scale: [0.022, 0.05, 0.035] });
  return j;
}
export function addLoupeChain(c) {     // a gold chain across the waistcoat to a loupe in the pocket
  const j = joint(c.parts.chest, 'chain', 0, 0, 0);
  for (let i = 0; i < 9; i++) { const u = i / 8; add(j, SPH, gold, [-0.07 + u * 0.14, 0.2 - 0.04 * Math.sin(u * Math.PI), 0.125], { scale: [0.006, 0.006, 0.006], cast: false }); }
  add(j, geo.cyl(0.018, 0.018, 0.02, 12), gold, [0.075, 0.19, 0.125], { rot: [Math.PI / 2, 0, 0] });
  return j;
}
export function addApronT(c, col = '#5a4a3a') {    // a leather work apron, for Mr. Thorne
  const j = joint(c.parts.chest, 'apron', 0, 0, 0);
  add(j, rbox(0.26, 0.42, 0.02, 0.01), toon(col), [0, 0.12, 0.125]);
  add(j, rbox(0.06, 0.04, 0.01, 0.005), brass, [0.07, 0.18, 0.14]);
  return j;
}
// soaked: a dark sheen on the shoulders and a few bright beads of water; the drips are animated in film.js
export function addSoaked(c, col) {
  const j = joint(c.parts.chest, 'soak', 0, 0, 0);
  const m = toon(col);
  for (const s of [-1, 1]) add(j, SPH, m, [s * 0.12, 0.47, 0.0], { scale: [0.085, 0.05, 0.1], cast: false });
  const r = rng(c.root.name.length + 3);
  for (let i = 0; i < 10; i++) { const a = (r() - 0.5) * 2.6; add(j, SPH, WATER, [Math.sin(a) * 0.175, 0.15 + r() * 0.35, Math.cos(a) * 0.12], { scale: [0.009, 0.012, 0.006], cast: false }); }
  return j;
}
