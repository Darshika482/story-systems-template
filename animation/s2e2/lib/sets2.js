// Beat Holmes, case 02 (The Long Candle): the Crane Inn on a stormy night. The inn from outside, the flooded
// bridge, the bar with the forced cash box, the upstairs corridor, two guest rooms, the cellar, the candles, and
// the suspects' accessories. Primitives and canvas only.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, woodTexture, rng } from '../../src/toon.js';
import { geo, deg, joint } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const tex = (c, rep = [1, 1]) => { const t = canvasTexture(c); t.wrapS = t.wrapT = rep[0] === 1 && rep[1] === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const INKC = '#2a1d17';

// ------------------------------------------------------------------ textures
function grassTexture() {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(4);
  x.fillStyle = '#3d5a3a'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1400; i++) { x.fillStyle = ['#34502f', '#476a40', '#2e4a2c', '#527548'][i % 4]; x.fillRect(r() * 256, r() * 256, 2, 6); }
  return c;
}
function mudTexture() {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(8);
  x.fillStyle = '#6a5a48'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { x.fillStyle = ['#5a4c3c', '#7a6a56', '#4e4234', '#8a7a64'][i % 4]; x.beginPath(); x.arc(r() * 256, r() * 256, 1 + r() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(150,170,200,0.35)'; x.beginPath(); x.ellipse(r() * 256, r() * 256, 10 + r() * 22, 4 + r() * 8, 0, 0, 7); x.fill(); }   // puddles
  return c;
}
function stoneTexture(base = '#d9d2c2', mortar = '#a8a090', bw = 64, bh = 28, seed = 12) {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = mortar; x.fillRect(0, 0, 256, 256);
  for (let row = 0; row * bh < 256; row++) for (let col = -1; col * bw < 256; col++) {
    const ox = (row % 2) * bw / 2, l = 0.86 + r() * 0.18;
    const cc = new THREE.Color(base).multiplyScalar(l);
    x.fillStyle = '#' + cc.getHexString(); x.fillRect(col * bw + ox + 2, row * bh + 2, bw - 4, bh - 4);
  }
  return c;
}
function boardsTexture(a = '#7a5236', b = '#6e4a30') {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(0, i * 32, 256, 32); x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect((i * 97) % 256, i * 32, 3, 32); x.fillRect(0, i * 32, 256, 2); }
  return c;
}
function wallpaperTexture(base, fg, kind = 'leaf') {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  x.fillStyle = fg; x.strokeStyle = fg;
  if (kind === 'stripe') { for (let i = 0; i < 8; i++) x.fillRect(i * 32 + 4, 0, 10, 256); return c; }
  if (kind === 'dot') { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.beginPath(); x.arc(i * 32 + (j % 2) * 16 + 8, j * 32 + 16, 4, 0, 7); x.fill(); } return c; }
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = i * 64 + (j % 2) * 32 + 16, cy = j * 64 + 32; x.beginPath(); x.moveTo(cx, cy - 18); x.quadraticCurveTo(cx + 14, cy, cx, cy + 18); x.quadraticCurveTo(cx - 14, cy, cx, cy - 18); x.fill(); }
  return c;
}
function waterTexture() {   // flood water: brown with streaks of foam, scrolled along v
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(21);
  x.fillStyle = '#6b5a42'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { x.fillStyle = r() < 0.5 ? 'rgba(120,104,78,0.8)' : 'rgba(84,70,52,0.8)'; x.fillRect(r() * 256, r() * 256, 3 + r() * 10, 26 + r() * 60); }
  for (let i = 0; i < 70; i++) { x.fillStyle = 'rgba(230,224,206,0.75)'; x.fillRect(r() * 256, r() * 256, 2 + r() * 3, 10 + r() * 34); }
  return c;
}
function cardsTexture() {   // a game of patience: seven columns of overlapping cards
  const c = makeCanvas(512, 384), x = c.getContext('2d'), r = rng(7);
  x.fillStyle = '#2f6a46'; x.fillRect(0, 0, 512, 384);
  const card = (cx, cy, faceUp) => {
    x.fillStyle = '#1a1410'; x.fillRect(cx - 1, cy - 1, 54, 74);
    if (!faceUp) { x.fillStyle = '#9b2f2f'; x.fillRect(cx, cy, 52, 72); x.strokeStyle = '#f1e7d2'; x.lineWidth = 2; x.strokeRect(cx + 5, cy + 5, 42, 62); return; }
    x.fillStyle = '#fbf8ee'; x.fillRect(cx, cy, 52, 72);
    const red = r() < 0.5; x.fillStyle = red ? '#c8342c' : '#1a1410'; x.font = '700 20px Poppins';
    x.fillText(['A', '2', '7', '9', 'J', 'Q', 'K', '4'][Math.floor(r() * 8)], cx + 5, cy + 20);
    x.beginPath(); if (red) { x.moveTo(cx + 26, cy + 30); x.lineTo(cx + 36, cy + 44); x.lineTo(cx + 26, cy + 58); x.lineTo(cx + 16, cy + 44); } else x.arc(cx + 26, cy + 44, 9, 0, 7); x.fill();
  };
  for (let i = 0; i < 7; i++) { const cx = 24 + i * 68; for (let k = 0; k <= i; k++) card(cx, 110 + k * 22, k === i); }
  card(24, 14, false); card(92, 14, true); for (let i = 0; i < 4; i++) { x.strokeStyle = 'rgba(255,255,255,0.4)'; x.lineWidth = 2; x.strokeRect(228 + i * 68, 14, 52, 72); }
  return c;
}
function letterTexture() {
  const c = makeCanvas(256, 340), x = c.getContext('2d'), r = rng(3);
  x.fillStyle = '#fbf6e6'; x.fillRect(0, 0, 256, 340);
  x.strokeStyle = '#2a3a6a'; x.lineWidth = 2.4;
  for (let row = 0; row < 11; row++) {
    const y = 40 + row * 26; let px = row === 0 ? 24 : 24, end = row === 10 ? 120 : 226 - r() * 30;
    x.beginPath(); x.moveTo(px, y);
    while (px < end) { px += 3; x.lineTo(px, y - 5 * Math.abs(Math.sin(px * 0.7 + row)) * (0.4 + r() * 0.6)); }
    x.stroke();
  }
  return c;
}
export function signTex(text, { w = 512, h = 160, bg = '#d8342c', fg = '#ffffff', font = '800 92px Poppins', rot = 0 } = {}) {
  const c = makeCanvas(w, h), x = c.getContext('2d');
  x.fillStyle = bg; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 18); x.fill();
  x.strokeStyle = fg; x.lineWidth = 6; x.beginPath(); x.roundRect(16, 16, w - 32, h - 32, 12); x.stroke();
  x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(w / 2, h / 2 + 4); x.rotate(rot); x.fillText(text, 0, 0); x.restore();
  return tex(c);
}
function innSignTexture() {
  const c = makeCanvas(512, 384), x = c.getContext('2d');
  x.fillStyle = '#1e3a5a'; x.fillRect(0, 0, 512, 384);
  x.strokeStyle = '#d6a93c'; x.lineWidth = 10; x.strokeRect(14, 14, 484, 356);
  // a crane, standing on one leg
  x.strokeStyle = '#f1ebdc'; x.fillStyle = '#f1ebdc'; x.lineCap = 'round';
  x.beginPath(); x.ellipse(256, 170, 70, 34, -0.25, 0, 7); x.fill();
  x.lineWidth = 12; x.beginPath(); x.moveTo(305, 150); x.quadraticCurveTo(345, 110, 330, 70); x.stroke();
  x.beginPath(); x.arc(330, 66, 14, 0, 7); x.fill();
  x.lineWidth = 6; x.beginPath(); x.moveTo(342, 66); x.lineTo(388, 76); x.stroke();
  x.lineWidth = 6; x.beginPath(); x.moveTo(250, 200); x.lineTo(256, 270); x.stroke();
  x.fillStyle = '#c8342c'; x.beginPath(); x.arc(328, 58, 6, 0, 7); x.fill();
  x.fillStyle = '#f1ebdc'; x.font = '800 62px Poppins'; x.textAlign = 'center'; x.fillText('THE CRANE INN', 256, 340);
  return tex(c);
}

// the storm through every window: one shared pane, lit by the lightning (film.js drives emissiveIntensity)
export const stormPane = noOutline(toon('#1d2a44', { emissive: '#9fb8ff', emissiveIntensity: 0.05 }));

// ------------------------------------------------------------------ the inn, outside, at night
// The Crane Inn on its hill at the origin: front face at z = 4, facing -z. A path runs up to the door from -z.
export function buildInn(parent) {
  const g = group(parent);
  add(g, plane(260, 260), noOutline(toon('#ffffff', { map: tex(grassTexture(), [80, 80]) })), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(g, plane(2.2, 30), noOutline(toon('#ffffff', { map: tex(mudTexture(), [1, 12]) })), [0, 0.012, -11], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const W = 10, Hh = 5.2, D = 6, z0 = 4;
  const wall = toon('#ffffff', { map: tex(stoneTexture('#cfc8b6', '#8f887a'), [5, 3]) });
  add(g, rbox(W, Hh, D, 0.05), wall, [0, Hh / 2, z0 + D / 2]);
  // the roof: two slopes and gable ends
  const roofM = toon('#3a3f4a');
  const pitch = deg(38), half = D / 2 + 0.4, run = half / Math.cos(pitch);
  for (const s of [-1, 1]) add(g, rbox(W + 0.6, 0.18, run, 0.03), roofM, [0, Hh + Math.tan(pitch) * half / 2, z0 + D / 2 + s * half / 2], { rot: [s * pitch, 0, 0] });
  const gable = new THREE.Shape(); gable.moveTo(-D / 2, 0); gable.lineTo(D / 2, 0); gable.lineTo(0, Math.tan(pitch) * D / 2); gable.closePath();
  for (const s of [-1, 1]) add(g, new THREE.ShapeGeometry(gable), wall, [s * (W / 2 - 0.01), Hh, z0 + D / 2], { rot: [0, s * Math.PI / 2, 0] });
  add(g, rbox(0.9, 2.0, 0.9, 0.03), wall, [W / 2 - 1.4, Hh + 2.2, z0 + D / 2 + 1.2]);
  add(g, rbox(1.0, 0.14, 1.0, 0.02), toon('#8f887a'), [W / 2 - 1.4, Hh + 3.25, z0 + D / 2 + 1.2]);
  // windows: two rows of four on the front; one upstairs still glows with a candle
  const frame = toon('#f1ebdc');
  const glowM = noOutline(toon('#ffc870', { emissive: '#ffb050', emissiveIntensity: 1.3 }));
  const wins = [];
  for (const [row, y] of [[0, 1.6], [1, 3.8]]) for (const x of [-3.6, -1.9, 1.9, 3.6]) {
    if (row === 0 && Math.abs(x) < 2) continue;
    const wg = group(g, [x, y, z0 - 0.03]);
    add(wg, rbox(1.0, 1.3, 0.1, 0.02), frame, [0, 0, 0]);
    const lit = row === 1 && x === -1.9;
    add(wg, plane(0.82, 1.12), lit ? glowM : stormPane, [0, 0, -0.06], { rot: [0, Math.PI, 0], cast: false });
    add(wg, rbox(0.05, 1.12, 0.04, 0.01), frame, [0, 0, -0.07]); add(wg, rbox(0.82, 0.05, 0.04, 0.01), frame, [0, 0.1, -0.07]);
    add(wg, rbox(1.12, 0.1, 0.2, 0.02), frame, [0, -0.7, -0.08]);
    wins.push(wg);
  }
  // the door, a little porch roof, an unlit lantern
  add(g, rbox(1.3, 2.3, 0.14, 0.02), toon('#5a2a22'), [0, 1.15, z0 - 0.04]);
  add(g, rbox(1.5, 2.45, 0.1, 0.02), frame, [0, 1.2, z0 - 0.01]);
  add(g, rbox(1.9, 0.1, 0.9, 0.02), roofM, [0, 2.65, z0 - 0.4], { rot: [deg(-14), 0, 0] });
  for (const s of [-1, 1]) add(g, rbox(0.08, 0.6, 0.08, 0.01), frame, [s * 0.85, 2.3, z0 - 0.75]);
  add(g, rbox(0.18, 0.28, 0.18, 0.02), toon('#2a2c31'), [-1.0, 2.0, z0 - 0.15]);
  // the sign: an iron bracket off the wall, the board swinging on two chains
  const iron = toon('#24262c');
  const br = group(g, [2.5, 3.0, z0]);
  add(br, rbox(0.06, 0.06, 1.3, 0.01), iron, [0, 0, -0.65]);
  add(br, rbox(0.04, 0.04, 0.9, 0.01), iron, [0, -0.32, -0.36], { rot: [deg(40), 0, 0] });
  const sign = joint(br, 'sign', 0, -0.02, -0.75);
  for (const s of [-1, 1]) add(sign, geo.cyl(0.008, 0.008, 0.22, 6), iron, [0, -0.11, s * 0.36]);
  const board = group(sign, [0, -0.62, 0]);
  add(board, rbox(0.06, 0.8, 1.06, 0.02), toon('#5a3a26'), [0, 0, 0]);
  const st = innSignTexture();
  for (const s of [-1, 1]) add(board, plane(0.96, 0.72), toon('#ffffff', { map: st }), [s * 0.032, 0, 0], { rot: [0, s * Math.PI / 2, 0], cast: false });
  // a low stone wall, dark trees, a fence along the path
  const stoneW = toon('#ffffff', { map: tex(stoneTexture('#8a8476', '#5a564c'), [6, 1]) });
  for (const s of [-1, 1]) add(g, rbox(9, 0.8, 0.4, 0.04), stoneW, [s * 6.2, 0.4, -1.2]);
  const leafM = toon('#2a3e2c'), trunk = toon('#3a2e24');
  for (const [x, z, k] of [[-9, 6, 1.4], [9.5, 7, 1.3], [-12, -3, 1.1], [12, -4, 1.2], [-7, 14, 1.6], [6, 15, 1.5]]) {
    const t = group(g, [x, 0, z]);
    add(t, geo.cyl(0.14 * k, 0.2 * k, 2.4 * k, 10), trunk, [0, 1.2 * k, 0]);
    for (const [dx, dy, dz, r] of [[0, 2.9, 0, 1.3], [0.7, 2.5, 0.2, 0.9], [-0.6, 2.6, -0.2, 0.95], [0.1, 3.6, 0.1, 0.9]]) add(t, SPH, leafM, [dx * k, dy * k, dz * k], { scale: [r * k, r * k * 0.9, r * k] });
  }
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) add(g, rbox(0.1, 0.9, 0.1, 0.01), toon('#5a4a3a'), [s * 1.4, 0.45, -3 - i * 2.2]);
  return { g, sign, glowM, z0 };
}

// ------------------------------------------------------------------ the bridge, under the flood
export function buildBridge(parent, at) {
  const g = group(parent, at);
  const bank = toon('#ffffff', { map: tex(grassTexture(), [10, 10]) });
  for (const s of [-1, 1]) add(g, rbox(40, 1.2, 14, 0.1), bank, [0, 0.2, s * 10], { cast: false });
  const wt = tex(waterTexture(), [6, 3]);
  const water = add(g, plane(40, 7), noOutline(toon('#ffffff', { map: wt })), [0, 0.52, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const stone = toon('#ffffff', { map: tex(stoneTexture('#9a9384', '#6a645a'), [4, 1]) });
  // the road over the bridge, under the water; the parapets stick out of it
  for (const s of [-1, 1]) {
    add(g, rbox(0.35, 0.55, 9, 0.03), stone, [s * 1.4, 0.62, 0]);
    add(g, rbox(0.45, 0.08, 9.2, 0.02), toon('#b8b0a0'), [s * 1.4, 0.92, 0]);
  }
  // foam where the water piles against the parapets
  const foam = noOutline(toon('#efe9da'));
  const foams = [];
  for (let i = 0; i < 18; i++) { const z = -4 + (i % 9); const s = i < 9 ? -1 : 1; foams.push(add(g, SPH, foam, [s * 1.4 - 0.25, 0.55, z], { scale: [0.12, 0.04, 0.4], cast: false })); }
  // a lamp post on the far bank, dark
  const post = group(g, [2.4, 0.8, 5.2]);
  add(post, geo.cyl(0.05, 0.07, 2.6, 10), toon('#24262c'), [0, 1.3, 0]);
  add(post, rbox(0.3, 0.4, 0.3, 0.03), toon('#2a2c31'), [0, 2.75, 0]);
  return { g, waterT: wt, foams };
}

// ------------------------------------------------------------------ rooms
function room(parent, at, { w = 6.4, d = 5.2, h = 3.0, wall, floor, skirting = '#3b2a1e' } = {}) {
  const g = group(parent, at);
  add(g, plane(w, d), noOutline(floor), [0, 0.005, d / 2], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(g, rbox(w, h, 0.15, 0.01), wall, [0, h / 2, d + 0.075]);
  for (const s of [-1, 1]) add(g, rbox(0.15, h, d, 0.01), wall, [s * (w / 2 + 0.075), h / 2, d / 2]);
  add(g, rbox(w, 0.14, 0.04, 0.01), toon(skirting), [0, 0.07, d - 0.01]);
  for (const s of [-1, 1]) add(g, rbox(0.04, 0.14, d, 0.01), toon(skirting), [s * (w / 2 - 0.01), 0.07, d / 2]);
  return g;
}
function windowOn(g, pos, rotY = Math.PI, w = 0.9, h = 1.2) {
  const wg = group(g, pos, rotY);
  const fr = toon('#e9e2cf');
  add(wg, rbox(w + 0.14, h + 0.14, 0.1, 0.02), fr, [0, 0, 0]);
  add(wg, plane(w, h), stormPane, [0, 0, 0.055], { cast: false });
  add(wg, rbox(0.04, h, 0.04, 0.01), fr, [0, 0, 0.07]); add(wg, rbox(w, 0.04, 0.04, 0.01), fr, [0, 0.12, 0.07]);
  add(wg, rbox(w + 0.3, 0.06, 0.2, 0.01), fr, [0, -h / 2 - 0.06, 0.08]);
  for (const s of [-1, 1]) add(wg, rbox(0.26, h + 0.5, 0.05, 0.02), toon('#6a2a3a'), [s * (w / 2 + 0.2), 0.05, 0.12]);
  return wg;
}
function frameOn(g, pos, rotY, w, h, draw) {
  const c = makeCanvas(256, Math.round(256 * h / w)), x = c.getContext('2d'); draw(x, c.width, c.height);
  const f = group(g, pos, rotY);
  add(f, rbox(w + 0.08, h + 0.08, 0.04, 0.01), toon('#b8913c'), [0, 0, 0]);
  add(f, plane(w, h), toon('#ffffff', { map: tex(c) }), [0, 0, 0.022], { cast: false });
}
function doorOn(g, pos, rotY, label) {
  const d = group(g, pos, rotY);
  add(d, rbox(1.05, 2.2, 0.08, 0.02), toon('#e9e2cf'), [0, 1.1, 0]);
  add(d, rbox(0.9, 2.08, 0.06, 0.02), toon('#6a3a2a'), [0, 1.04, 0.03]);
  for (const y of [0.55, 1.45]) add(d, rbox(0.62, 0.62, 0.02, 0.01), toon('#5a3022'), [0, y, 0.065]);
  add(d, SPH, toon('#d6a93c'), [0.34, 1.02, 0.08], { scale: [0.035, 0.035, 0.035] });
  if (label) add(d, plane(label.length > 2 ? 0.46 : 0.2, 0.16), toon('#ffffff', { map: signTex(label, { w: label.length > 2 ? 384 : 160, h: 128, bg: '#d6a93c', fg: '#2a1d17', font: '800 70px Poppins' }) }), [0, 1.75, 0.075], { cast: false });
  return d;
}

// The bar at `at`: dark red walls, the counter across the room, bottles behind, two pendant lamps, the
// sideboard with the cash box (lid prised up, a screwdriver beside it), and a window on the storm.
export function buildBar(parent, at) {
  const W = 6.4, D = 5.0;
  const g = room(parent, at, { w: W, d: D, h: 3.0, wall: toon('#ffffff', { map: tex(wallpaperTexture('#6a2a2a', '#7a3434', 'stripe'), [5, 2]) }), floor: toon('#ffffff', { map: tex(boardsTexture(), [4, 4]) }) });
  const wood = toon('#ffffff', { map: canvasTexture(woodTexture(6, '#6a4028'), { repeat: [2, 1] }) }), dark = toon('#3a2418');
  // panelling below the dado rail
  add(g, rbox(W, 1.0, 0.04, 0.01), dark, [0, 0.5, D - 0.02]);
  for (const s of [-1, 1]) add(g, rbox(0.04, 1.0, D, 0.01), dark, [s * (W / 2 - 0.02), 0.5, D / 2]);
  // the counter
  const bar = group(g, [0, 0, 1.9]);
  add(bar, rbox(3.8, 1.0, 0.6, 0.03), wood, [0, 0.5, 0]);
  add(bar, rbox(3.95, 0.07, 0.72, 0.02), dark, [0, 1.035, 0]);
  add(bar, rbox(3.8, 0.05, 0.05, 0.01), toon('#d6a93c'), [0, 0.12, -0.33]);
  for (const x of [-1.3, -1.0]) { add(bar, geo.cyl(0.025, 0.03, 0.34, 12), toon('#d6a93c'), [x, 1.24, 0.12]); add(bar, geo.cyl(0.03, 0.03, 0.12, 12), toon('#f1ebdc'), [x, 1.42, 0.12]); }
  for (const x of [-1.2, 0, 1.2]) { const st = group(g, [x, 0, 1.25]); add(st, geo.cyl(0.2, 0.2, 0.06, 20), toon('#7a2a2a'), [0, 0.72, 0]); add(st, geo.cyl(0.03, 0.04, 0.7, 10), dark, [0, 0.36, 0]); add(st, geo.torus(0.16, 0.012), toon('#d6a93c'), [0, 0.26, 0], { rot: [Math.PI / 2, 0, 0] }); }
  // shelves of bottles on the back wall
  const bottleCols = ['#3d6b3d', '#7a3a2a', '#c49a3a', '#2f4f7a', '#e9e2cf', '#5a2a4a'];
  const r = rng(11);
  for (const y of [1.45, 1.95, 2.45]) {
    add(g, rbox(3.6, 0.05, 0.3, 0.01), dark, [-0.6, y, D - 0.17]);
    for (let x = -2.25; x < 1.1; x += 0.17 + r() * 0.06) {
      const h = 0.22 + r() * 0.1, m = toon(bottleCols[Math.floor(r() * bottleCols.length)]);
      add(g, geo.cyl(0.04, 0.045, h, 12), m, [x, y + 0.025 + h / 2, D - 0.17]);
      add(g, geo.cyl(0.014, 0.02, 0.09, 8), m, [x, y + 0.025 + h + 0.045, D - 0.17]);
    }
  }
  // the sideboard and the cash box
  const sb = group(g, [0.4, 0, D - 0.45]);
  add(sb, rbox(3.4, 0.95, 0.6, 0.03), wood, [0, 0.475, 0]);
  add(sb, rbox(3.5, 0.06, 0.66, 0.02), dark, [0, 0.98, 0]);
  const box = group(g, [1.15, 1.01, D - 0.5], deg(-14));
  const green = toon('#4f7a5e'), steel = toon('#b8bcc2');
  add(box, rbox(0.36, 0.14, 0.26, 0.015), green, [0, 0.07, 0]);
  add(box, plane(0.33, 0.23), noOutline(toon('#151a18')), [0, 0.141, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(box, rbox(0.06, 0.04, 0.02, 0.005), steel, [0, 0.09, -0.135]);
  const lid = joint(box, 'lid', 0, 0.14, 0.13);
  add(lid, rbox(0.37, 0.025, 0.27, 0.01), green, [0, 0, -0.135]);
  add(lid, rbox(0.1, 0.03, 0.03, 0.006), steel, [0, -0.01, -0.27]);   // the hasp, bent
  lid.rotation.set(deg(-64), 0, deg(9));
  add(box, SPH, toon('#c9ced3'), [-0.1, 0.03, -0.17], { scale: [0.012, 0.012, 0.012] });                 // a scratch of bright metal at the lock
  const sd = group(g, [0.84, 1.02, D - 0.66], deg(28));
  add(sd, geo.cyl(0.022, 0.022, 0.12, 12), toon('#d8342c'), [0, 0.022, 0], { rot: [0, 0, Math.PI / 2] });
  add(sd, geo.cyl(0.006, 0.006, 0.16, 8), steel, [0.14, 0.022, 0], { rot: [0, 0, Math.PI / 2] });
  // two coins left behind on the sideboard
  for (const [x, z] of [[0.92, D - 0.36], [1.45, D - 0.62]]) add(g, geo.cyl(0.018, 0.018, 0.004, 16), toon('#e0b84a'), [x, 1.012, z]);
  // the lamps over the counter (their bulbs go dark when the power goes)
  const bulbM = noOutline(toon('#fff0c8', { emissive: '#ffd890', emissiveIntensity: 1.4 }));
  const bulbs = [];
  for (const x of [-1.0, 1.0]) {
    add(g, geo.cyl(0.006, 0.006, 0.9, 6), toon('#1a1410'), [x, 2.65, 1.9]);
    add(g, geo.lathe([[0.001, 0.2], [0.05, 0.2], [0.09, 0.12], [0.2, 0.0], [0.19, -0.01], [0.001, 0.12]], 28), toon('#2f4f3a', { side: THREE.DoubleSide }), [x, 2.0, 1.9]);
    bulbs.push(add(g, SPH, bulbM, [x, 2.0, 1.9], { scale: [0.06, 0.06, 0.06], cast: false }));
  }
  windowOn(g, [-W / 2 + 0.02, 1.7, 3.3], Math.PI / 2);
  frameOn(g, [2.4, 2.1, D - 0.02], Math.PI, 0.6, 0.45, (x, w, h) => { x.fillStyle = '#4a5a6a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e9e2cf'; x.beginPath(); x.ellipse(w * 0.5, h * 0.5, w * 0.2, h * 0.12, -0.3, 0, 7); x.fill(); x.strokeStyle = '#e9e2cf'; x.lineWidth = 6; x.beginPath(); x.moveTo(w * 0.6, h * 0.45); x.lineTo(w * 0.72, h * 0.2); x.stroke(); });
  return { g, bulbM, bulbs, box, W, D, BAR_Z: 1.9, BAR_TOP: 1.07, BOX: [1.15, 1.01, D - 0.5] };
}

// The corridor upstairs at `at`: a long runner, doors on the right wall (ROOM 2, ROOM 3), CELLAR at the far end,
// pictures and a window on the storm on the left wall.
export function buildCorridor(parent, at) {
  const L = 8, Wd = 2.0, Hh = 2.8;
  const g = group(parent, at);
  const wall = toon('#ffffff', { map: tex(wallpaperTexture('#3a4a6a', '#45577a', 'dot'), [6, 2]) });
  add(g, plane(Wd, L), noOutline(toon('#ffffff', { map: tex(boardsTexture('#5a3a26', '#523422'), [1, 4]) })), [0, 0.005, L / 2], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(g, plane(0.9, L - 0.4), noOutline(toon('#7a2a2a')), [0, 0.01, L / 2], { rot: [-Math.PI / 2, 0, 0], cast: false });
  for (const s of [-1, 1]) add(g, rbox(0.15, Hh, L, 0.01), wall, [s * (Wd / 2 + 0.075), Hh / 2, L / 2]);
  add(g, rbox(Wd + 0.3, Hh, 0.15, 0.01), wall, [0, Hh / 2, L + 0.075]);
  for (const s of [-1, 1]) add(g, rbox(0.04, 0.14, L, 0.01), toon('#3b2a1e'), [s * (Wd / 2 - 0.01), 0.07, L / 2]);
  // the top of the stairs: a banister at the near end
  const ban = toon('#5a3a26');
  add(g, rbox(0.06, 0.06, 1.2, 0.01), ban, [-0.6, 0.95, 0.4]);
  for (let i = 0; i < 6; i++) add(g, geo.cyl(0.018, 0.018, 0.9, 8), ban, [-0.6, 0.47, -0.15 + i * 0.22]);
  const doors = {
    2: doorOn(g, [Wd / 2 - 0.01, 0, 2.0], -Math.PI / 2, '2'),
    3: doorOn(g, [Wd / 2 - 0.01, 0, 4.6], -Math.PI / 2, '3'),
    cellar: doorOn(g, [0, 0, L - 0.01], Math.PI, 'CELLAR'),
  };
  windowOn(g, [-Wd / 2 + 0.02, 1.55, 5.6], Math.PI / 2, 0.8, 1.1);
  frameOn(g, [-Wd / 2 + 0.01, 1.7, 2.6], Math.PI / 2, 0.5, 0.62, (x, w, h) => { x.fillStyle = '#5a4a3a'; x.fillRect(0, 0, w, h); x.fillStyle = '#e2b08c'; x.beginPath(); x.ellipse(w / 2, h * 0.42, w * 0.2, h * 0.2, 0, 0, 7); x.fill(); x.fillStyle = '#2a2a3a'; x.beginPath(); x.ellipse(w / 2, h, w * 0.4, h * 0.3, 0, Math.PI, 0); x.fill(); });
  frameOn(g, [-Wd / 2 + 0.01, 1.7, 4.0], Math.PI / 2, 0.6, 0.45, (x, w, h) => { x.fillStyle = '#7a9aaa'; x.fillRect(0, 0, w, h); x.fillStyle = '#4a6a3a'; x.fillRect(0, h * 0.6, w, h * 0.4); x.fillStyle = '#e9e2cf'; x.fillRect(w * 0.4, h * 0.35, w * 0.2, h * 0.3); });
  // a little table with a vase
  add(g, rbox(0.4, 0.8, 0.35, 0.02), ban, [-Wd / 2 + 0.25, 0.4, 3.3]);
  add(g, geo.lathe([[0.001, 0], [0.06, 0.01], [0.08, 0.1], [0.04, 0.22], [0.05, 0.26], [0.001, 0.26]], 20), toon('#2f4f7a'), [-Wd / 2 + 0.25, 0.81, 3.3]);
  return { g, doors, L, Wd };
}

// A guest room at `at`: floorboards, wallpaper, a window on the storm (back wall), the bed on the right, a door
// on the left wall. Furniture is added per guest.
export function buildBedroom(parent, at, { paper = ['#6a7a5a', '#7a8a68', 'leaf'], seed = 1 } = {}) {
  const W = 4.2, D = 3.8;
  const g = room(parent, at, { w: W, d: D, h: 2.8, wall: toon('#ffffff', { map: tex(wallpaperTexture(...paper), [4, 2]) }), floor: toon('#ffffff', { map: tex(boardsTexture(), [3, 3]) }) });
  windowOn(g, [-0.6, 1.55, D - 0.01], Math.PI);
  // the bed
  const bed = group(g, [1.35, 0, 2.6]);
  add(bed, rbox(1.2, 0.35, 2.0, 0.04), toon('#5a3a26'), [0, 0.25, 0]);
  add(bed, rbox(1.16, 0.18, 1.96, 0.08), toon('#f1ebdc'), [0, 0.5, 0]);
  add(bed, rbox(1.2, 0.1, 1.4, 0.05), toon(seed === 1 ? '#3d5a7a' : '#a8586a'), [0, 0.61, -0.3]);
  add(bed, rbox(0.8, 0.14, 0.35, 0.07), toon('#ffffff'), [0, 0.66, 0.75]);
  add(bed, rbox(1.3, 1.1, 0.08, 0.03), toon('#5a3a26'), [0, 0.55, 1.04]);
  doorOn(g, [-W / 2 + 0.01, 0, 0.9], Math.PI / 2, null);
  const rug = makeCanvas(256, 160), rx = rug.getContext('2d'); rx.fillStyle = seed === 1 ? '#7a5a2a' : '#4a5a7a'; rx.fillRect(0, 0, 256, 160); rx.strokeStyle = '#e9e2cf'; rx.lineWidth = 8; rx.strokeRect(14, 14, 228, 132);
  add(g, plane(1.8, 1.1), noOutline(toon('#ffffff', { map: tex(rug) })), [-0.4, 0.01, 1.5], { rot: [-Math.PI / 2, 0, 0], cast: false });
  frameOn(g, [W / 2 - 0.01, 1.75, 1.4], -Math.PI / 2, 0.5, 0.4, (x, w, h) => { x.fillStyle = '#a8c4d4'; x.fillRect(0, 0, w, h); x.fillStyle = '#5a7a4a'; x.beginPath(); x.moveTo(0, h); x.lineTo(w * 0.4, h * 0.4); x.lineTo(w * 0.7, h * 0.7); x.lineTo(w, h * 0.5); x.lineTo(w, h); x.fill(); });
  return { g, W, D };
}
export function buildTable(parent, pos, { w = 0.9, d = 0.6, h = 0.74, col = '#6a4028' } = {}) {
  const t = group(parent, pos);
  const m = toon(col);
  add(t, rbox(w, 0.05, d, 0.015), m, [0, h - 0.025, 0]);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(t, rbox(0.05, h - 0.05, 0.05, 0.01), m, [sx * (w / 2 - 0.05), (h - 0.05) / 2, sz * (d / 2 - 0.05)]);
  return t;
}
export function buildDesk(parent, pos) {
  const t = group(parent, pos);
  const m = toon('#7a4a2e'), dk = toon('#5a3420');
  add(t, rbox(1.0, 0.05, 0.6, 0.015), m, [0, 0.735, 0]);
  for (const s of [-1, 1]) add(t, rbox(0.3, 0.7, 0.56, 0.02), dk, [s * 0.34, 0.35, 0]);
  for (const y of [0.2, 0.45]) for (const s of [-1, 1]) { add(t, rbox(0.26, 0.2, 0.02, 0.01), m, [s * 0.34, y, -0.285]); add(t, SPH, toon('#d6a93c'), [s * 0.34, y, -0.3], { scale: [0.015, 0.015, 0.015] }); }
  return t;
}
export function buildChair(parent, pos, rotY = 0) {
  const c = group(parent, pos, rotY);
  const m = toon('#5a3a26');
  add(c, rbox(0.44, 0.05, 0.42, 0.01), m, [0, 0.45, 0]);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(c, rbox(0.04, 0.45, 0.04, 0.01), m, [sx * 0.19, 0.225, sz * 0.18]);
  for (const s of [-1, 1]) add(c, rbox(0.04, 0.5, 0.04, 0.01), m, [s * 0.19, 0.72, 0.19]);
  add(c, rbox(0.42, 0.14, 0.03, 0.01), m, [0, 0.88, 0.19]);
  return { g: c, seat: 0.475 };
}
export function buildCards(parent, pos, rotY = 0) {
  return add(parent, plane(0.62, 0.46), noOutline(toon('#ffffff', { map: tex(cardsTexture()) })), pos, { rot: [-Math.PI / 2, 0, rotY], cast: false });
}
export function buildBoots(parent, pos, rotY = 0) {   // muddy: brown leather caked with pale, dry mud
  const b = group(parent, pos, rotY);
  const lea = toon('#4a3424'), mud = toon('#b8a68a');
  for (const s of [-1, 1]) {
    const k = group(b, [s * 0.09, 0, 0], s * 0.15);
    add(k, rbox(0.1, 0.06, 0.28, 0.03), lea, [0, 0.03, 0.03]);
    add(k, rbox(0.09, 0.26, 0.11, 0.03), lea, [0, 0.16, -0.05]);
    add(k, rbox(0.11, 0.05, 0.3, 0.02), mud, [0, 0.025, 0.03]);
    for (let i = 0; i < 4; i++) add(k, SPH, mud, [(i % 2 - 0.5) * 0.05, 0.07 + i * 0.03, -0.0 + i * 0.02], { scale: [0.03, 0.02, 0.025] });
  }
  return b;
}
export function buildSampleCase(parent, pos, rotY = 0) {
  const c = group(parent, pos, rotY);
  add(c, rbox(0.6, 0.42, 0.22, 0.04), toon('#7a4a2a'), [0, 0.21, 0]);
  add(c, rbox(0.62, 0.03, 0.24, 0.01), toon('#5a3420'), [0, 0.3, 0]);
  for (const s of [-1, 1]) add(c, rbox(0.05, 0.05, 0.24, 0.01), toon('#d6a93c'), [s * 0.2, 0.32, 0]);
  add(c, geo.torus(0.06, 0.012, Math.PI), toon('#3a2418'), [0, 0.43, 0]);
  return c;
}
export function buildLetters(parent, pos, rotY = 0) {
  const l = group(parent, pos, rotY);
  const t = tex(letterTexture());
  add(l, plane(0.21, 0.28), noOutline(toon('#ffffff', { map: t })), [0, 0.002, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(l, plane(0.21, 0.28), noOutline(toon('#f6efdc')), [0.18, 0.001, -0.04], { rot: [-Math.PI / 2, 0, 0.3], cast: false });
  add(l, rbox(0.12, 0.004, 0.08, 0.002), toon('#efe6d0'), [0.2, 0.004, 0.14], { rot: [0, 0.4, 0] });        // an envelope
  return l;
}
export function buildTeacup(parent, pos) {
  const c = group(parent, pos);
  const china = toon('#fbf8ee');
  add(c, geo.cyl(0.07, 0.06, 0.012, 24), china, [0, 0.006, 0]);
  add(c, geo.lathe([[0.001, 0], [0.03, 0.002], [0.05, 0.03], [0.052, 0.06], [0.048, 0.06], [0.001, 0.05]], 24), china, [0, 0.012, 0]);
  add(c, plane(0.09, 0.09), noOutline(toon('#a86a3a')), [0, 0.06, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(c, geo.torus(0.018, 0.005), china, [0.055, 0.045, 0], { rot: [0, 0, 0] });
  return c;
}
export function buildInkwell(parent, pos) {
  const c = group(parent, pos);
  add(c, geo.cyl(0.035, 0.04, 0.05, 16), toon('#1e2a4a'), [0, 0.025, 0]);
  add(c, geo.cyl(0.015, 0.015, 0.015, 12), toon('#d6a93c'), [0, 0.057, 0]);
  return c;
}
export function buildBooks(parent, pos, rotY = 0) {
  const c = group(parent, pos, rotY);
  const cols = ['#8c2f2f', '#2f4f7a', '#3d6b3d'];
  cols.forEach((col, i) => add(c, rbox(0.22, 0.045, 0.16, 0.008), toon(col), [0.01 * i, 0.0225 + i * 0.045, 0], { rot: [0, 0.1 * i, 0] }));
  return c;
}

// The cellar at `at`: stone walls, flagstones, barrels, crates, the fuse box (door open) on the left wall.
export function buildCellar(parent, at) {
  const W = 4.6, D = 4.0;
  const g = room(parent, at, { w: W, d: D, h: 2.6, wall: toon('#ffffff', { map: tex(stoneTexture('#8a8070', '#5a5248', 48, 26, 5), [4, 2]) }), floor: toon('#ffffff', { map: tex(stoneTexture('#6a6458', '#4a4640', 80, 80, 9), [3, 3]) }), skirting: '#4a4640' });
  const barrelG = geo.lathe([[0.001, 0], [0.26, 0], [0.31, 0.2], [0.33, 0.4], [0.31, 0.6], [0.26, 0.8], [0.001, 0.8]], 28);
  const staves = toon('#7a5236'), hoop = toon('#3a3a3e');
  const barrel = (p, s = 1) => { const b = group(g, p); b.scale.setScalar(s); add(b, barrelG, staves, [0, 0, 0]); for (const y of [0.12, 0.68]) add(b, geo.torus(0.3, 0.012), hoop, [0, y, 0], { rot: [Math.PI / 2, 0, 0] }); add(b, geo.torus(0.33, 0.012), hoop, [0, 0.4, 0], { rot: [Math.PI / 2, 0, 0] }); return b; };
  barrel([1.6, 0, 3.2]); barrel([0.95, 0, 3.4]); barrel([1.9, 0, 2.5], 0.95);
  // a stack of crates by the fuse box, standing in for a table: the candle goes on top
  add(g, rbox(0.5, 0.42, 0.45, 0.02), toon('#a8885a'), [-1.15, 0.21, 1.55], { rot: [0, 0.1, 0] });
  add(g, rbox(0.46, 0.42, 0.42, 0.02), toon('#9a7a4e'), [-1.15, 0.63, 1.55], { rot: [0, -0.12, 0] });
  add(g, rbox(0.36, 0.3, 0.34, 0.02), toon('#a8885a'), [-1.13, 0.99, 1.55], { rot: [0, 0.2, 0] });
  for (const [x, z, r] of [[-1.6, 3.4, 0.2], [-1.2, 3.45, -0.1]]) add(g, rbox(0.5, 0.42, 0.5, 0.02), toon('#a8885a'), [x, 0.21, z], { rot: [0, r, 0] });
  add(g, rbox(0.46, 0.38, 0.46, 0.02), toon('#a8885a'), [-1.45, 0.61, 3.4], { rot: [0, 0.3, 0] });
  // pipes along the back wall
  for (const y of [2.1, 2.25]) add(g, geo.cyl(0.04, 0.04, W, 10), toon('#8a7a5a'), [0, y, D - 0.12], { rot: [0, 0, Math.PI / 2] });
  // the fuse box, door swung open, two rows of fuses, a big lever
  const fb = group(g, [-W / 2 + 0.02, 1.45, 1.55], Math.PI / 2);
  const grey = toon('#7a8088'), dk = toon('#2a2c31');
  add(fb, rbox(0.55, 0.7, 0.16, 0.02), grey, [0, 0, 0.08]);
  add(fb, plane(0.47, 0.6), noOutline(toon('#22252a')), [0, 0, 0.162], { cast: false });
  for (const y of [0.14, -0.08]) for (let i = 0; i < 5; i++) add(fb, rbox(0.05, 0.1, 0.04, 0.01), toon(i === 2 && y < 0 ? '#c8342c' : '#e9e2cf'), [-0.16 + i * 0.08, y, 0.18]);
  const doorJ = joint(fb, 'door', 0.275, 0, 0.17);
  add(doorJ, rbox(0.55, 0.7, 0.025, 0.01), grey, [-0.275, 0, 0]);
  doorJ.rotation.y = deg(-115);
  const lever = joint(fb, 'lever', 0.33, 0.0, 0.1);
  add(lever, rbox(0.03, 0.22, 0.03, 0.008), dk, [0, 0.1, 0]); add(lever, SPH, toon('#c8342c'), [0, 0.21, 0], { scale: [0.03, 0.03, 0.03] });
  lever.rotation.z = deg(-30);
  add(g, geo.cyl(0.015, 0.015, 1.2, 8), dk, [-W / 2 + 0.06, 2.1, 1.55]);   // the cable up from the box
  // a wine rack on the right wall
  const rack = group(g, [W / 2 - 0.25, 0, 1.3], -Math.PI / 2);
  add(rack, rbox(1.2, 1.4, 0.35, 0.02), toon('#5a3a26'), [0, 0.7, 0]);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) add(rack, geo.cyl(0.035, 0.035, 0.3, 10), toon('#2f4a2f'), [-0.42 + i * 0.28, 0.2 + j * 0.32, -0.04], { rot: [Math.PI / 2, 0, 0] });
  return { g, W, D, BARREL: [-1.13, 1.14, 1.55], FUSE: [-W / 2 + 0.02, 1.45, 1.55] };
}

// ------------------------------------------------------------------ candles
// A chamberstick: a brass dish with a finger ring, the candle (len metres of wax), drips and a pool when it has
// burned down, the wick and a flame. set(t, lit, seed) flickers the flame; flameAt() is its world position.
export function buildCandle(parent, len = 0.2) {
  const g = group(parent);
  const brass = toon('#a8842e');
  add(g, geo.cyl(0.075, 0.085, 0.018, 24), brass, [0, 0.009, 0]);
  add(g, geo.cyl(0.03, 0.035, 0.03, 16), brass, [0, 0.03, 0]);
  add(g, geo.torus(0.025, 0.007), brass, [0.09, 0.02, 0], { rot: [Math.PI / 2, 0, 0] });
  const wax = toon('#fbf1d6');
  const stub = len < 0.1;
  add(g, geo.cyl(0.022, 0.024, len, 18), wax, [0, 0.045 + len / 2, 0]);
  if (stub) {
    add(g, geo.cyl(0.055, 0.06, 0.01, 20), wax, [0.0, 0.024, 0.005]);              // the pool in the dish
    for (const [a, h] of [[0.3, 0.03], [1.9, 0.022], [3.6, 0.026], [5.0, 0.02]]) add(g, SPH, wax, [Math.cos(a) * 0.023, 0.045 + len - h, Math.sin(a) * 0.023], { scale: [0.009, h, 0.009] });
    add(g, geo.cyl(0.026, 0.022, 0.012, 18), wax, [0, 0.045 + len, 0]);           // a soft, melted lip
  }
  add(g, geo.cyl(0.002, 0.002, 0.018, 6), toon(stub ? '#1a1410' : '#2a1d17'), [0, 0.045 + len + 0.009, 0]);
  const flame = group(g, [0, 0.045 + len + 0.022, 0]);
  const outer = add(flame, SPH, noOutline(toon('#ffb84a', { emissive: '#ff9a1a', emissiveIntensity: 2.4 })), [0, 0.01, 0], { scale: [0.012, 0.026, 0.012], cast: false });
  add(flame, SPH, noOutline(toon('#fff6d0', { emissive: '#fff0b0', emissiveIntensity: 3 })), [0, 0.004, 0], { scale: [0.006, 0.013, 0.006], cast: false });
  const top = 0.045 + len + 0.03;
  return {
    g, flame, top,
    set(t, lit = 1, seed = 0) {
      flame.visible = lit > 0.01;
      const f = 1 + 0.12 * Math.sin(t * 13.1 + seed) + 0.07 * Math.sin(t * 29.3 + seed * 2.1);
      flame.scale.set(lit, lit * f, lit);
      flame.rotation.z = 0.08 * Math.sin(t * 7.3 + seed);
      return f;
    },
    flameAt(v = new THREE.Vector3()) { flame.updateMatrixWorld(true); return flame.localToWorld(v.set(0, 0.012, 0)).toArray(); },
  };
}
export function buildMatch(parent) {
  const g = group(parent);
  add(g, rbox(0.004, 0.06, 0.004, 0.001), toon('#e9d8b0'), [0, 0.03, 0]);
  add(g, SPH, toon('#7a2a2a'), [0, 0.062, 0], { scale: [0.004, 0.006, 0.004] });
  const flame = add(g, SPH, noOutline(toon('#ffb84a', { emissive: '#ff9a1a', emissiveIntensity: 2.6 })), [0, 0.078, 0], { scale: [0.01, 0.02, 0.01], cast: false });
  return { g, flame };
}

// ------------------------------------------------------------------ accessories
export function addSoot(c) {          // black smudges on both hands and a smear on one cheek
  const m = toon('#2a2622');
  for (const s of ['L', 'R']) {
    const h = c.parts['arm' + s].hand ?? c.parts['arm' + s].wrist;
    add(h, SPH, m, [0, -0.05, 0.004], { scale: [0.04, 0.052, 0.03] });
    add(h, SPH, m, [0, -0.1, 0.0], { scale: [0.034, 0.04, 0.026] });
  }
  add(c.parts.headJ, SPH, noOutline(toon('#4a4440')), [0.055, 0.06, 0.088], { scale: [0.026, 0.012, 0.01], rot: [0, 0.5, 0.3] });
}
export function addBigKey(c) {        // a big brass key on a ring at the left hip
  const j = joint(c.parts.pelvis, 'bigkey', 0.165, 0.06, 0.08);
  const brass = toon('#d6a93c');
  add(j, geo.torus(0.03, 0.006), toon('#9a9ea4'), [0, -0.02, 0], { rot: [0, Math.PI / 2, 0] });
  const k = group(j, [0, -0.05, 0]);
  add(k, geo.torus(0.028, 0.009), brass, [0, -0.02, 0], { rot: [0, Math.PI / 2, 0] });
  add(k, rbox(0.014, 0.16, 0.014, 0.004), brass, [0, -0.13, 0]);
  for (const [y, d] of [[-0.19, 0.04], [-0.165, 0.03]]) add(k, rbox(0.012, 0.016, d, 0.003), brass, [0, y, d / 2]);
  return j;
}
export function addShawl(c, col = '#c8b8d8') {
  const j = joint(c.parts.chest, 'shawl', 0, 0, 0);
  add(j, geo.torus(0.155, 0.04), toon(col), [0, 0.47, 0], { rot: [Math.PI / 2 + 0.25, 0, 0], scale: [1, 0.72, 1] });
  add(j, rbox(0.12, 0.05, 0.03, 0.02), toon(col), [0, 0.36, 0.13], { rot: [0.3, 0, 0] });
  return j;
}
export function addPen(c, side = 'R') {
  const h = c.parts['arm' + side].hand ?? c.parts['arm' + side].wrist;
  const j = joint(h, 'pen', 0, -0.08, 0.02);
  add(j, geo.cyl(0.006, 0.004, 0.15, 8), toon('#1e2a4a'), [0, 0, 0], { rot: [deg(60), 0, 0] });
  add(j, geo.cyl(0.0035, 0.001, 0.02, 6), toon('#d6a93c'), [0, -0.068, 0.04], { rot: [deg(60), 0, 0] });
  return j;
}
// An oil lamp (Mrs. Crane's: not a candle, so it never muddles the clue): brass base, glass chimney, a flame.
export function buildLamp(parent) {
  const g = group(parent);
  const brass = toon('#c9a03c');
  add(g, geo.lathe([[0.001, 0], [0.07, 0.0], [0.075, 0.02], [0.05, 0.05], [0.07, 0.09], [0.075, 0.13], [0.04, 0.16], [0.001, 0.16]], 24), brass, [0, 0, 0]);
  add(g, geo.torus(0.05, 0.008), brass, [0.085, 0.07, 0], { rot: [Math.PI / 2, 0, 0] });
  add(g, geo.lathe([[0.03, 0.16], [0.05, 0.2], [0.052, 0.25], [0.03, 0.3], [0.028, 0.36]], 24, 0, Math.PI * 2), noOutline(toon('#f4f8ff', { transparent: true, opacity: 0.35, side: THREE.DoubleSide })), [0, 0, 0], { cast: false });
  const flame = group(g, [0, 0.215, 0]);
  add(flame, SPH, noOutline(toon('#ffb84a', { emissive: '#ff9a1a', emissiveIntensity: 2.6 })), [0, 0, 0], { scale: [0.016, 0.03, 0.016], cast: false });
  return { g, flame, flameAt(v = new THREE.Vector3()) { flame.updateMatrixWorld(true); return flame.localToWorld(v.set(0, 0, 0)).toArray(); } };
}
