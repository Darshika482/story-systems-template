// Beat Holmes, case 04 (The Quiet Dog): Willow House on a summer afternoon. The garden side of the house (the study
// window with its frame freshly painted green, the lawn where Rufus is tied), the back fence half painted, the tennis
// court, the study with the empty jewellery box, the kitchen with the jam. Primitives and canvas only.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, rng } from '../../src/toon.js';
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
const FLAT = [-Math.PI / 2, 0, 0];

export const PAINT = '#2f9a4a';          // the fresh green: bright, so it reads on a cuff at grid size
const paintM = toon(PAINT);
const whiteWood = toon('#f4f0e6');

// ------------------------------------------------------------------ textures
function grassTexture(a = '#6fa84a', b = '#5f9a40', seed = 2) {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = a; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.04)'; x.fillRect(0, i * 16, 256, 16); }   // mown stripes
  for (let i = 0; i < 500; i++) { x.fillStyle = r() < 0.5 ? b : 'rgba(150,200,100,0.5)'; x.fillRect(r() * 256, r() * 256, 2, 4); }
  return c;
}
function renderTexture() {     // painted brick: cream, the courses just showing
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = '#efe4cc'; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(150,120,80,0.16)'; x.lineWidth = 2;
  for (let row = 0; row < 16; row++) { x.beginPath(); x.moveTo(0, row * 16); x.lineTo(256, row * 16); x.stroke(); for (let col = 0; col < 5; col++) { const xx = col * 64 + (row % 2) * 32; x.beginPath(); x.moveTo(xx, row * 16); x.lineTo(xx, row * 16 + 16); x.stroke(); } }
  return c;
}
function tileTexture(a = '#a8432e', b = '#943a28') {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  for (let row = 0; row < 8; row++) for (let col = 0; col < 9; col++) { x.fillStyle = (row + col) % 3 ? a : b; x.beginPath(); x.roundRect(col * 32 - (row % 2) * 16, row * 32, 30, 30, [0, 0, 10, 10]); x.fill(); }
  return c;
}
function boardsTexture(a = '#8a5a36', b = '#7e5030') {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(0, i * 32, 256, 32); x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect((i * 97) % 256, i * 32, 3, 32); x.fillRect(0, i * 32, 256, 2); }
  return c;
}
function wallpaperTexture(base, fg) {     // little sprigs
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 256, 256); x.fillStyle = fg;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
    const cx = i * 64 + (j % 2) * 32 + 16, cy = j * 64 + 30;
    for (const a of [-0.6, 0, 0.6]) { x.beginPath(); x.ellipse(cx + Math.sin(a) * 9, cy - Math.cos(a) * 9, 4, 8, a, 0, 7); x.fill(); }
    x.fillRect(cx - 1, cy, 2, 12);
  }
  return c;
}
function kitchenTiles() {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = '#c8c2b4'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#f4f1e8' : '#e8f0ee'; x.fillRect(i * 32 + 2, j * 32 + 2, 28, 28); }
  return c;
}
function courtTexture() {     // a grass court seen from above, 1 px = 2.5 cm; lines in white
  const c = makeCanvas(512, 1024), x = c.getContext('2d');
  x.fillStyle = '#4f8f4a'; x.fillRect(0, 0, 512, 1024);
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; x.fillRect(0, i * 64, 512, 64); }
  x.strokeStyle = '#f6f6f0'; x.lineWidth = 6;
  x.strokeRect(40, 40, 432, 944); x.strokeRect(94, 40, 324, 944);
  x.beginPath(); x.moveTo(94, 290); x.lineTo(418, 290); x.moveTo(94, 734); x.lineTo(418, 734); x.moveTo(256, 290); x.lineTo(256, 734); x.stroke();
  return c;
}
function meshTexture() {      // chain-link fence
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  x.clearRect(0, 0, 128, 128); x.strokeStyle = 'rgba(40,60,50,0.85)'; x.lineWidth = 2;
  for (let i = -128; i < 256; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke(); x.beginPath(); x.moveTo(i + 128, 0); x.lineTo(i, 128); x.stroke(); }
  return c;
}
function signTexture(text, bg = '#ffffff', fg = '#c8302c') {
  const c = makeCanvas(256, 112), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 256, 112);
  x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(6, 6, 244, 100);
  x.fillStyle = fg; x.font = '800 44px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 60);
  return c;
}
// The sill, top view: fresh green, with one long dragged smear where someone climbed over it: the wet paint wiped
// down to the white wood, finger streaks of green either side.
function smearTexture() {     // the sill from above: fresh green, a white wipe to the bare wood, a green hand print in it
  const c = makeCanvas(512, 96), x = c.getContext('2d');
  x.fillStyle = PAINT; x.fillRect(0, 0, 512, 96);
  x.fillStyle = 'rgba(255,255,255,0.16)'; for (let i = 0; i < 6; i++) x.fillRect(0, 10 + i * 14, 512, 3);
  x.save(); x.translate(250, 48); x.rotate(-0.06);
  x.fillStyle = '#f6f2e8'; x.beginPath(); x.roundRect(-170, -38, 340, 76, 34); x.fill();
  x.fillStyle = '#1e6a32';
  x.beginPath(); x.ellipse(-10, 6, 30, 24, 0, 0, 7); x.fill();                                  // palm
  for (const [fx, fy, l] of [[-34, -22, 20], [-14, -30, 24], [8, -30, 24], [28, -24, 20]]) { x.beginPath(); x.ellipse(fx, fy, 7, l / 2 + 3, 0.1, 0, 7); x.fill(); }   // fingers
  x.beginPath(); x.ellipse(28, 18, 7, 14, -0.9, 0, 7); x.fill();                                 // thumb
  x.fillStyle = 'rgba(30,106,50,0.55)'; for (let i = 0; i < 4; i++) x.fillRect(-160, -20 + i * 12, 120, 5);   // dragged
  x.restore();
  return c;
}

const grassM = noOutline(toon('#ffffff', { map: tex(grassTexture(), [40, 40]) }));
const leaf = toon('#3f7a3a'), leaf2 = toon('#4e8a44');

// ------------------------------------------------------------------ garden pieces
function tree(g, x, z, k = 1, col = leaf) {
  const t = group(g, [x, 0, z]);
  add(t, geo.cyl(0.14 * k, 0.2 * k, 2.2 * k, 10), toon('#5a4030'), [0, 1.1 * k, 0]);
  for (const [dx, dy, dz, r] of [[0, 2.9, 0, 1.3], [0.8, 2.5, 0.2, 0.9], [-0.7, 2.6, -0.2, 0.95], [0.1, 3.6, 0.1, 0.9]]) add(t, SPH, col, [dx * k, dy * k, dz * k], { scale: [r * k, r * 0.85 * k, r * k] });
  return t;
}
function bush(g, x, z, k = 1, flowers = null) {
  const b = group(g, [x, 0, z]);
  add(b, SPH, leaf2, [0, 0.35 * k, 0], { scale: [0.55 * k, 0.45 * k, 0.5 * k] });
  if (flowers) { const r = rng(Math.round(x * 13 + z * 7)); const fm = toon(flowers); for (let i = 0; i < 9; i++) { const a = r() * 6.28, e = r() * 1.2; add(b, SPH, fm, [Math.cos(a) * Math.cos(e) * 0.5 * k, 0.35 * k + Math.sin(e) * 0.42 * k, Math.sin(a) * Math.cos(e) * 0.47 * k], { scale: [0.07 * k, 0.07 * k, 0.07 * k], cast: false }); } }
  return b;
}
// A painter's ladder: two rails, rungs; leaning at `lean` from vertical.
export function buildLadder(parent, h = 2.4, lean = 14) {
  const g = group(parent);
  const lg = group(g, [0, 0, 0]); lg.rotation.x = deg(-lean);
  const wd = toon('#b88a50');
  for (const s of [-1, 1]) add(lg, rbox(0.05, h, 0.06, 0.01), wd, [s * 0.22, h / 2, 0]);
  for (let i = 1; i < h / 0.3; i++) add(lg, geo.cyl(0.018, 0.018, 0.44, 8), wd, [0, i * 0.3, 0], { rot: [0, 0, Math.PI / 2] });
  return g;
}
export function buildPaintTin(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.1, 0.1, 0.16, 18), toon('#c9ced3'), [0, 0.08, 0]);
  add(g, geo.cyl(0.092, 0.092, 0.005, 18), paintM, [0, 0.158, 0], { cast: false });
  add(g, plane(0.12, 0.08), noOutline(toon('#ffffff', { map: tex(signTexture('GREEN', PAINT, '#ffffff')) })), [0, 0.08, 0.101], { cast: false });
  add(g, geo.torus(0.1, 0.006, Math.PI), toon('#8a8e92'), [0, 0.16, 0], { rot: [0, 0, 0] });
  for (let i = 0; i < 4; i++) add(g, SPH, paintM, [Math.cos(i * 1.7) * 0.1, 0.13 - i * 0.025, Math.sin(i * 1.7) * 0.1], { scale: [0.012, 0.03, 0.012], cast: false });
  return g;
}
export function buildBrush(parent) {      // handle along -y from the grip; bristles at the far end, green
  const g = group(parent);
  add(g, geo.cyl(0.012, 0.014, 0.2, 10), toon('#b8844a'), [0, -0.1, 0]);
  add(g, rbox(0.07, 0.03, 0.022, 0.006), toon('#c9ced3'), [0, -0.215, 0]);
  add(g, rbox(0.066, 0.07, 0.02, 0.008), paintM, [0, -0.265, 0]);
  return g;
}

// ------------------------------------------------------------------ the garden side of Willow House
// The house's garden wall at z = 0 faces +z. The study window, ground floor, at x = SX. Rufus's stake on the lawn
// below it. The back fence off to the left at x = -9..-4, z = 9; the tennis court is its own set.
export function buildGarden(parent) {
  const g = group(parent);
  add(g, plane(240, 240), grassM, [0, 0, 0], { rot: FLAT, cast: false });
  const W = 14, D = 8, H1 = 3.0, H2 = 5.8;
  const house = group(g);
  const wallM = toon('#ffffff', { map: tex(renderTexture(), [5, 2.4]) });
  // the wall is built around the study window's opening so the open sash shows a dark room behind
  const SX = 1.6, sw = 1.0, sy0 = 0.85, sy1 = 2.25;
  const parts = [[-W / 2, SX - sw / 2, 0, H2], [SX + sw / 2, W / 2, 0, H2], [SX - sw / 2, SX + sw / 2, 0, sy0], [SX - sw / 2, SX + sw / 2, sy1, H2]];
  for (const [x0, x1, y0, y1] of parts) add(house, rbox(x1 - x0, y1 - y0, 0.3, 0.01), wallM, [(x0 + x1) / 2, (y0 + y1) / 2, -0.15]);
  add(house, rbox(W, H2, D - 0.3, 0.02), wallM, [0, H2 / 2, -D / 2 - 0.15]);
  add(house, plane(sw, sy1 - sy0), noOutline(toon('#2a2420')), [SX, (sy0 + sy1) / 2, -0.27], { cast: false });   // the dark study behind
  add(house, rbox(W + 0.1, 0.12, 0.34, 0.02), toon('#e2d6bc'), [0, H1, -0.1]);                                  // string course
  // roof: red tiles, a chimney
  const pitch = deg(38), half = D / 2 + 0.4, run = half / Math.cos(pitch), rise = Math.tan(pitch) * half;
  const roofM = toon('#ffffff', { map: tex(tileTexture(), [6, 3]) });
  for (const s of [-1, 1]) add(house, rbox(W + 0.7, 0.14, run, 0.03), roofM, [0, H2 + rise / 2, -D / 2 + s * half / 2], { rot: [s * pitch, 0, 0] });
  const gable = new THREE.Shape(); gable.moveTo(-D / 2, 0); gable.lineTo(D / 2, 0); gable.lineTo(0, Math.tan(pitch) * D / 2); gable.closePath();
  for (const s of [-1, 1]) add(house, new THREE.ShapeGeometry(gable), wallM, [s * (W / 2 - 0.01), H2, -D / 2], { rot: [0, s * Math.PI / 2, 0] });
  add(house, rbox(0.8, 2.0, 0.8, 0.03), toon('#b0583e'), [4.2, H2 + 2.0, -2.5]);
  // other windows: white frames, glass catching the sky, little shutters
  const glassM = noOutline(toon('#a8c8e0', { emissive: '#8ab0d0', emissiveIntensity: 0.25 }));
  const winAt = (x, y, w = 1.0, h = 1.3) => {
    const wg = group(house, [x, y, 0.0]);
    add(wg, rbox(w + 0.14, h + 0.14, 0.1, 0.02), whiteWood, [0, 0, 0.02]);
    add(wg, plane(w, h), glassM, [0, 0, 0.075], { cast: false });
    add(wg, rbox(0.04, h, 0.04, 0.01), whiteWood, [0, 0, 0.09]); add(wg, rbox(w, 0.04, 0.04, 0.01), whiteWood, [0, 0, 0.09]);
    add(wg, rbox(w + 0.3, 0.07, 0.18, 0.01), whiteWood, [0, -h / 2 - 0.06, 0.09]);
    for (const s of [-1, 1]) add(wg, rbox(0.4, h + 0.1, 0.05, 0.02), toon('#5a7a9a'), [s * (w / 2 + 0.3), 0, 0.04]);
  };
  for (const [x, y] of [[-4.6, 1.55], [4.8, 1.55], [-4.6, 4.4], [-1.2, 4.4], [1.6, 4.4], [4.8, 4.4]]) winAt(x, y);
  // the back door, a step, a lamp
  add(house, rbox(1.2, 2.3, 0.1, 0.02), whiteWood, [-1.7, 1.15, 0.0]);
  add(house, rbox(1.0, 2.15, 0.08, 0.02), toon('#2f6a8a'), [-1.7, 1.08, 0.04]);
  add(house, SPH, toon('#d6a93c'), [-1.35, 1.05, 0.1], { scale: [0.04, 0.04, 0.04] });
  add(house, rbox(1.6, 0.14, 0.6, 0.03), toon('#b8b0a0'), [-1.7, 0.07, 0.3]);
  // climbing roses on the wall
  for (let i = 0; i < 6; i++) bush(house, -6.2 + (i % 2) * 0.4, 0.2, 0.9 + (i % 3) * 0.1, '#d84a6a').position.y = i * 0.55;
  // ---- the study window: green frame (wet), the lower sash pushed up, the smeared sill, the WET PAINT sign
  const sg = group(house, [SX, 0, 0]);
  const fr = (w, h, x, y) => add(sg, rbox(w, h, 0.12, 0.01), paintM, [x, y, 0.03]);
  fr(sw + 0.16, 0.08, 0, sy1); fr(0.08, sy1 - sy0, -sw / 2, (sy0 + sy1) / 2); fr(0.08, sy1 - sy0, sw / 2, (sy0 + sy1) / 2);
  const sash = group(sg, [0, 0, 0]);       // the lower sash: closed at y0, raised later
  add(sash, rbox(sw - 0.04, 0.06, 0.06, 0.01), paintM, [0, sy0 + 0.04, 0.0]);
  add(sash, rbox(sw - 0.04, 0.06, 0.06, 0.01), paintM, [0, sy0 + 0.66, 0.0]);
  for (const s of [-1, 1]) add(sash, rbox(0.06, 0.66, 0.06, 0.01), paintM, [s * (sw / 2 - 0.05), sy0 + 0.35, 0.0]);
  add(sash, plane(sw - 0.12, 0.58), noOutline(toon('#a8c8e0', { emissive: '#8ab0d0', emissiveIntensity: 0.2, transparent: true, opacity: 0.5 })), [0, sy0 + 0.35, 0.0], { cast: false });
  const upper = group(sg, [0, 0, -0.07]);  // the upper sash, fixed, behind
  add(upper, rbox(sw - 0.04, 0.06, 0.05, 0.01), paintM, [0, sy1 - 0.05, 0]);
  add(upper, rbox(sw - 0.04, 0.06, 0.05, 0.01), paintM, [0, sy0 + 0.68, 0]);
  add(upper, plane(sw - 0.12, 0.6), noOutline(toon('#a8c8e0', { emissive: '#8ab0d0', emissiveIntensity: 0.2, transparent: true, opacity: 0.45 })), [0, sy0 + 1.0, 0], { cast: false });
  // the sill, deep enough to see the smear from above
  const SILL = [SX, sy0 - 0.04, 0.14];
  add(sg, rbox(sw + 0.34, 0.08, 0.32, 0.01), paintM, [0, sy0 - 0.04, 0.12]);
  const smear = add(sg, plane(sw + 0.3, 0.28), noOutline(toon('#ffffff', { map: tex(smearTexture()) })), [0, sy0 + 0.002, 0.12], { rot: FLAT, cast: false });
  smear.visible = false;
  const sign = group(sg, [-0.38, sy0, 0.22]); sign.rotation.x = deg(-14);
  add(sign, rbox(0.4, 0.18, 0.02, 0.005), whiteWood, [0, 0.09, 0]);
  add(sign, plane(0.38, 0.166), noOutline(toon('#ffffff', { map: tex(signTexture('WET PAINT')) })), [0, 0.09, 0.011], { cast: false });
  // a flower border either side of the study window, a lawn edge
  for (const x of [-5.5, -3.2, -0.2, 3.4, 5.2]) bush(g, x, 0.55, 0.75, x % 2 ? '#f0d050' : '#e86a8a');
  // Rufus's stake on the lawn below the window, and a water bowl
  const STAKE = [SX + 0.55, 0, 1.75];
  add(g, geo.cyl(0.025, 0.02, 0.35, 8), toon('#6a4a30'), [STAKE[0], 0.17, STAKE[2]]);
  add(g, geo.torus(0.035, 0.008), toon('#8a8e92'), [STAKE[0], 0.32, STAKE[2]], { rot: [Math.PI / 2, 0, 0] });
  const bowl = group(g, [SX - 0.6, 0, 1.6]);
  add(bowl, geo.cyl(0.12, 0.09, 0.07, 18), toon('#c8302c'), [0, 0.035, 0]);
  add(bowl, geo.cyl(0.1, 0.1, 0.005, 18), noOutline(toon('#a8c8e0', { emissive: '#8ab0d0', emissiveIntensity: 0.3 })), [0, 0.066, 0], { cast: false });
  // the path, trees, the garden hedge
  for (let i = 0; i < 10; i++) add(g, geo.cyl(0.34, 0.34, 0.03, 14), toon('#c8bca4'), [-1.7 + Math.sin(i * 0.5) * 0.3, 0.012, 1.0 + i * 0.9], { scale: [1, 1, 0.8], cast: false });
  for (const [x, z, k] of [[-11, 6, 1.3], [10, 5, 1.2], [12, 14, 1.4], [-13, 15, 1.5], [3, 24, 1.6], [-6, 26, 1.4], [14, -2, 1.1], [-14, -1, 1.2]]) tree(g, x, z, k);
  for (let i = 0; i < 14; i++) add(g, SPH, leaf, [-16 + i * 2.5, 0.7, 20], { scale: [1.4, 0.9, 0.8] });
  // ---- the back fence: palings along x at z = FZ, painted green from the left up to FX1, white beyond
  const FZ = 10, FX0 = -11, FX1 = -6.9, FX2 = -3;
  const fence = group(g);
  const pal = [];
  for (let x = FX0; x <= FX2 + 1e-6; x += 0.16) {
    const m = add(fence, rbox(0.11, 1.1, 0.03, 0.01), x < FX1 ? paintM : whiteWood, [x, 0.55, FZ]);
    add(fence, new THREE.ConeGeometry(0.06, 0.08, 4), x < FX1 ? paintM : whiteWood, [x, 1.14, FZ], { rot: [0, Math.PI / 4, 0] });
    pal.push(m);
  }
  for (const y of [0.25, 0.85]) add(fence, rbox(FX2 - FX0, 0.07, 0.04, 0.01), toon('#d8d2c4'), [(FX0 + FX2) / 2, y, FZ + 0.035]);
  for (const x of [-10.2, -9.1, -8.2]) bush(g, x, FZ + 1.2, 1.1, null);
  return { g, house, SX, sy0, sy1, sash, smear, sign, SILL, STAKE, bowl, FZ, FX1, WIN: [SX, (sy0 + sy1) / 2, 0] };
}

// ------------------------------------------------------------------ the tennis court
export function buildCourt(parent, at) {
  const g = group(parent, at);
  add(g, plane(60, 60), grassM, [0, -0.002, 0], { rot: FLAT, cast: false });
  add(g, plane(12.8, 25.6), noOutline(toon('#ffffff', { map: tex(courtTexture()) })), [0, 0.004, 0], { rot: FLAT, cast: false });
  // the net across x at z = 0, posts
  const net = makeCanvas(256, 64), nx = net.getContext('2d'); nx.clearRect(0, 0, 256, 64); nx.strokeStyle = 'rgba(30,30,30,0.9)'; nx.lineWidth = 2;
  for (let i = 0; i < 256; i += 8) { nx.beginPath(); nx.moveTo(i, 0); nx.lineTo(i, 64); nx.stroke(); } for (let j = 0; j < 64; j += 8) { nx.beginPath(); nx.moveTo(0, j); nx.lineTo(256, j); nx.stroke(); }
  const nm = noOutline(toon('#ffffff', { map: tex(net, [4, 1]), transparent: true, side: THREE.DoubleSide, alphaTest: 0.3 }));
  add(g, plane(11.4, 0.92), nm, [0, 0.46, 0], { cast: false });
  add(g, rbox(11.4, 0.06, 0.04, 0.01), toon('#f6f6f0'), [0, 0.94, 0]);
  for (const s of [-1, 1]) add(g, geo.cyl(0.04, 0.04, 1.07, 10), toon('#2a4a3a'), [s * 5.75, 0.53, 0]);
  // the wire fence behind the far baseline and down the sides
  const fm = noOutline(toon('#ffffff', { map: tex(meshTexture(), [10, 2]), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }));
  for (const [x, z, w, r] of [[0, -16, 18, 0], [0, 16, 18, 0], [-9, 0, 32, Math.PI / 2], [9, 0, 32, Math.PI / 2]]) {
    add(g, plane(w, 3), fm, [x, 1.5, z], { rot: [0, r, 0], cast: false });
    for (let i = 0; i <= w / 3; i++) { const u = -w / 2 + i * 3; add(g, geo.cyl(0.035, 0.035, 3.1, 8), toon('#2a4a3a'), r ? [x, 1.55, z + u] : [x + u, 1.55, z]); }
  }
  // a bench at the side, a towel, balls
  const b = group(g, [7.6, 0, 3.0], -Math.PI / 2);
  add(b, rbox(1.6, 0.06, 0.4, 0.01), toon('#ffffff'), [0, 0.45, 0]);
  for (const s of [-1, 1]) add(b, rbox(0.06, 0.45, 0.36, 0.01), toon('#e8e2d0'), [s * 0.7, 0.225, 0]);
  add(b, rbox(0.5, 0.04, 0.3, 0.02), toon('#c83a3a'), [-0.3, 0.5, 0]);
  const ballM = toon('#f2f0e8');
  for (const [x, z] of [[1.2, 5.2], [-2.0, 8.0], [3.4, 9.5], [6.8, 3.6]]) add(g, SPH, ballM, [x, 0.035, z], { scale: [0.035, 0.035, 0.035] });
  for (const [x, z, k] of [[-14, -8, 1.4], [14, -10, 1.3], [-15, 10, 1.5], [15, 12, 1.2], [0, -22, 1.6], [-8, -21, 1.3], [8, -20, 1.4]]) tree(g, x, z, k);
  return { g };
}

// ------------------------------------------------------------------ rooms
function room(parent, at, { w = 6, d = 5, h = 3.0, wall, floor, skirting = '#4a3020' } = {}) {
  const g = group(parent, at);
  add(g, plane(w, d), noOutline(floor), [0, 0.005, d / 2], { rot: FLAT, cast: false });
  add(g, rbox(w, h, 0.15, 0.01), wall, [0, h / 2, d + 0.075]);
  for (const s of [-1, 1]) add(g, rbox(0.15, h, d, 0.01), wall, [s * (w / 2 + 0.075), h / 2, d / 2]);
  add(g, rbox(w, 0.14, 0.04, 0.01), toon(skirting), [0, 0.07, d - 0.01]);
  for (const s of [-1, 1]) add(g, rbox(0.04, 0.14, d, 0.01), toon(skirting), [s * (w / 2 - 0.01), 0.07, d / 2]);
  add(g, plane(w + 0.3, d + 0.3), toon('#f2ece0'), [0, h, d / 2], { rot: [Math.PI / 2, 0, 0], cast: false });
  return g;
}
const gardenView = () => {     // what a window shows: sky, a hedge, lawn in sun
  const c = makeCanvas(256, 320), x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#8ec4ea'); gr.addColorStop(0.5, '#d8ecf6'); gr.addColorStop(0.52, '#5e9a48'); gr.addColorStop(1, '#7cb456');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 320);
  x.fillStyle = '#3f7a3a'; for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(i * 32, 168, 26, Math.PI, 0); x.fill(); }
  return c;
};
const viewM = noOutline(toon('#ffffff', { map: tex(gardenView()), emissive: '#ffffff', emissiveIntensity: 0.35 }));

// The study: sprig paper, bookshelves, the desk with the open, empty jewellery box, and the window onto the lawn:
// its frame the same fresh green, the lower sash pushed up, the smear on the sill. The window in the back wall.
export function buildStudy(parent, at) {
  const W = 5.0, D = 4.4, Hh = 2.9;
  const g = room(parent, at, { w: W, d: D, h: Hh, wall: toon('#ffffff', { map: tex(wallpaperTexture('#e8dcc0', '#b8a070'), [4, 2]) }), floor: toon('#ffffff', { map: tex(boardsTexture(), [3, 3]) }) });
  // the window, back wall, x = WX: same layout as the outside, seen from in
  const WX = 0.9, sw = 1.0, y0 = 0.85, y1 = 2.25, z = D - 0.02;
  const wg = group(g, [WX, 0, z], Math.PI);
  add(wg, plane(sw, y1 - y0), viewM, [0, (y0 + y1) / 2, 0.012], { cast: false });
  const fr = (w, h, x, y) => add(wg, rbox(w, h, 0.12, 0.01), paintM, [x, y, 0.0]);
  fr(sw + 0.16, 0.08, 0, y1); fr(0.08, y1 - y0, -sw / 2, (y0 + y1) / 2); fr(0.08, y1 - y0, sw / 2, (y0 + y1) / 2);
  add(wg, rbox(sw - 0.04, 0.06, 0.05, 0.01), paintM, [0, y0 + 0.68, 0.03]);                              // upper sash rail
  add(wg, plane(sw - 0.12, 0.6), noOutline(toon('#cfe4f2', { transparent: true, opacity: 0.3 })), [0, y0 + 1.0, 0.03], { cast: false });
  const sashIn = group(wg, [0, 0.62, 0.07]);                                                              // the lower sash, pushed up
  add(sashIn, rbox(sw - 0.04, 0.06, 0.05, 0.01), paintM, [0, y0 + 0.04, 0]);
  add(sashIn, rbox(sw - 0.04, 0.06, 0.05, 0.01), paintM, [0, y0 + 0.66, 0]);
  add(wg, rbox(sw + 0.34, 0.08, 0.36, 0.01), paintM, [0, y0 - 0.04, 0.06]);
  const smear = add(wg, plane(sw + 0.3, 0.32), noOutline(toon('#ffffff', { map: tex(smearTexture()) })), [0, y0 + 0.002, 0.06], { rot: FLAT, cast: false });
  for (const s of [-1, 1]) add(wg, rbox(0.34, y1 - y0 + 0.5, 0.05, 0.02), toon('#6a2a3a'), [s * (sw / 2 + 0.3), (y0 + y1) / 2 + 0.1, 0.1]);
  // the desk under the window, the open jewellery box, a lamp, papers
  const desk = group(g, [WX - 1.6, 0, D - 0.75]);
  add(desk, rbox(1.5, 0.06, 0.75, 0.02), toon('#6a4028'), [0, 0.76, 0]);
  for (const s of [-1, 1]) add(desk, rbox(0.42, 0.72, 0.7, 0.02), toon('#5a3420'), [s * 0.52, 0.37, 0]);
  const box = group(desk, [-0.15, 0.79, -0.2]); box.scale.setScalar(1.6); box.rotation.y = 0.35;
  add(box, rbox(0.3, 0.1, 0.2, 0.02), toon('#2a5a8a'), [0, 0.05, 0]);
  add(box, plane(0.26, 0.16), noOutline(toon('#b8283a')), [0, 0.102, 0], { rot: FLAT, cast: false });         // red velvet, empty
  add(box, rbox(0.1, 0.02, 0.06, 0.01), toon('#5a1020'), [0, 0.105, 0]);                                       // the empty pad
  const lid = group(box, [0, 0.1, 0.1]); lid.rotation.x = deg(-105);
  add(lid, rbox(0.3, 0.03, 0.2, 0.02), toon('#2a5a8a'), [0, 0.015, -0.1]);
  add(lid, plane(0.26, 0.16), noOutline(toon('#f0e6d0')), [0, -0.002, -0.1], { rot: [Math.PI / 2, 0, 0], cast: false });
  add(desk, geo.cyl(0.02, 0.06, 0.3, 12), toon('#c9a03c'), [0.55, 0.94, 0.15]);
  add(desk, geo.cyl(0.08, 0.13, 0.14, 16, true), toon('#2f6a4a', { side: THREE.DoubleSide }), [0.55, 1.12, 0.15]);
  add(desk, plane(0.25, 0.32), toon('#f4f0e6'), [-0.45, 0.795, 0.12], { rot: [-Math.PI / 2, 0, 0.3], cast: false });
  // bookshelves on the left wall, a portrait on the right
  const sh = group(g, [-W / 2 + 0.22, 0, 2.2], Math.PI / 2);
  add(sh, rbox(1.8, 2.3, 0.36, 0.02), toon('#5a3a22'), [0, 1.15, 0]);
  const r = rng(4), cols = ['#7a2a2a', '#2f4f6a', '#3f6a4a', '#c9a03c', '#5a3a5a', '#d8cfc0'];
  for (let row = 0; row < 4; row++) { let x = -0.8; while (x < 0.78) { const w = 0.05 + r() * 0.05, h = 0.3 + r() * 0.14; add(sh, rbox(w, h, 0.26, 0.005), toon(cols[Math.floor(r() * cols.length)]), [x + w / 2, 0.2 + row * 0.55 + h / 2, -0.03], { cast: false }); x += w + 0.008; } }
  const pf = group(g, [W / 2 - 0.01, 1.7, 2.0], -Math.PI / 2);
  add(pf, rbox(0.6, 0.75, 0.04, 0.01), toon('#c9a03c'), [0, 0, 0]);
  const pc = makeCanvas(160, 200), px = pc.getContext('2d'); px.fillStyle = '#3a4a3a'; px.fillRect(0, 0, 160, 200); px.fillStyle = '#e8c0a0'; px.beginPath(); px.ellipse(80, 80, 30, 38, 0, 0, 7); px.fill(); px.fillStyle = '#2a2a3a'; px.fillRect(30, 130, 100, 70); px.fillStyle = '#f4f0e6'; for (let i = 0; i < 7; i++) { px.beginPath(); px.arc(56 + i * 8, 124 + Math.sin(i / 6 * Math.PI) * 8, 4, 0, 7); px.fill(); }   // a lady in pearls
  add(pf, plane(0.52, 0.66), noOutline(toon('#ffffff', { map: tex(pc) })), [0, 0, 0.022], { cast: false });
  // the door, locked: a key in it from the corridor side is not ours; a rug
  add(g, rbox(1.0, 2.1, 0.08, 0.02), toon('#5a3420'), [-1.4, 1.05, 0.06]);
  const rugC = makeCanvas(256, 180), rx = rugC.getContext('2d'); rx.fillStyle = '#7a2a2a'; rx.fillRect(0, 0, 256, 180); rx.strokeStyle = '#d8c090'; rx.lineWidth = 10; rx.strokeRect(14, 14, 228, 152);
  add(g, plane(2.4, 1.6), noOutline(toon('#ffffff', { map: tex(rugC) })), [0.2, 0.011, 2.0], { rot: FLAT, cast: false });
  return { g, W, D, WX, smear, BOX: [at[0] + WX - 0.05, 0.84, at[2] + D - 0.93], WINDOW: [at[0] + WX, 1.5, at[2] + z] };
}

// The kitchen: tiles, a range with the copper jam pan, jars of red jam on the table, a dresser, a window.
export function buildKitchen(parent, at) {
  const W = 5.0, D = 4.2, Hh = 2.8;
  const g = room(parent, at, { w: W, d: D, h: Hh, wall: toon('#ffffff', { map: tex(kitchenTiles(), [6, 3]) }), floor: toon('#ffffff', { map: tex(boardsTexture('#b88a5a', '#a87a4a'), [3, 3]) }) });
  // the window over the sink, sunny
  const wg = group(g, [-1.2, 0, D - 0.02], Math.PI);
  add(wg, plane(1.0, 1.1), viewM, [0, 1.6, -0.02], { cast: false });
  for (const [w, h, x, y] of [[1.14, 0.07, 0, 2.15], [1.14, 0.07, 0, 1.05], [0.07, 1.1, -0.53, 1.6], [0.07, 1.1, 0.53, 1.6], [0.04, 1.1, 0, 1.6]]) add(wg, rbox(w, h, 0.08, 0.01), whiteWood, [x, y, 0.0]);
  add(wg, rbox(1.3, 0.06, 0.24, 0.01), whiteWood, [0, 1.02, 0.1]);
  for (const s of [-1, 1]) add(wg, rbox(0.3, 1.2, 0.04, 0.02), toon('#e8c8c8'), [s * 0.7, 1.65, 0.1]);
  add(g, rbox(1.5, 0.85, 0.6, 0.02), toon('#e8e2d0'), [-1.2, 0.425, D - 0.32]);          // sink counter
  add(g, rbox(0.7, 0.1, 0.42, 0.02), toon('#f4f4f0'), [-1.2, 0.86, D - 0.32]);
  // the range: black iron, a copper pan of jam bubbling
  const RX = 1.1;
  add(g, rbox(1.3, 0.9, 0.65, 0.03), toon('#2a2a2e'), [RX, 0.45, D - 0.34]);
  add(g, rbox(1.36, 0.06, 0.7, 0.02), toon('#3a3a40'), [RX, 0.92, D - 0.34]);
  for (const s of [-1, 1]) add(g, rbox(0.42, 0.36, 0.02, 0.02), toon('#1a1a1e'), [RX + s * 0.32, 0.46, D - 0.67]);
  add(g, rbox(0.9, 0.12, 0.3, 0.02), toon('#b05a34'), [RX, 2.2, D - 0.18]);                 // copper hood rail
  const pan = group(g, [RX - 0.2, 0.95, D - 0.36]);
  add(pan, geo.cyl(0.2, 0.17, 0.16, 22, true), toon('#c8743e', { side: THREE.DoubleSide }), [0, 0.08, 0]);
  add(pan, geo.cyl(0.17, 0.17, 0.01, 22), toon('#c8743e'), [0, 0.005, 0]);
  const jam = add(pan, geo.cyl(0.19, 0.19, 0.01, 22), noOutline(toon('#b8182a', { emissive: '#5a0a12', emissiveIntensity: 0.4 })), [0, 0.12, 0], { cast: false });
  add(pan, geo.cyl(0.015, 0.015, 0.3, 8), toon('#c8743e'), [0.33, 0.12, 0], { rot: [0, 0, Math.PI / 2] });
  const bubbles = [];
  for (let i = 0; i < 6; i++) bubbles.push(add(pan, SPH, noOutline(toon('#d8283a', { emissive: '#6a0a14', emissiveIntensity: 0.4 })), [0, 0.125, 0], { scale: [0.02, 0.02, 0.02], cast: false }));
  // the table with jars of jam
  const tb = group(g, [0.1, 0, 2.6]);
  add(tb, rbox(1.4, 0.06, 0.8, 0.02), toon('#c8a070'), [0, 0.78, 0]);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(tb, rbox(0.06, 0.76, 0.06, 0.01), toon('#a8804a'), [sx * 0.62, 0.38, sz * 0.32]);
  const jarM = noOutline(toon('#c8202e', { emissive: '#4a0a10', emissiveIntensity: 0.3 })), capM = toon('#f4f0e6');
  for (let i = 0; i < 7; i++) { const x = -0.5 + (i % 4) * 0.18, z = -0.1 + Math.floor(i / 4) * 0.2; add(tb, geo.cyl(0.055, 0.055, 0.14, 14), jarM, [x, 0.88, z]); add(tb, geo.cyl(0.062, 0.062, 0.03, 14), capM, [x, 0.965, z]); }
  add(tb, geo.cyl(0.18, 0.14, 0.1, 18), toon('#f4f0e6'), [0.45, 0.86, 0.05]);
  // the dresser on the right wall with plates
  const dr = group(g, [W / 2 - 0.25, 0, 2.0], -Math.PI / 2);
  add(dr, rbox(1.6, 0.9, 0.48, 0.02), toon('#6a8aa8'), [0, 0.45, 0]);
  add(dr, rbox(1.6, 1.2, 0.24, 0.02), toon('#6a8aa8'), [0, 1.5, 0.1]);
  for (let i = 0; i < 5; i++) add(dr, geo.cyl(0.13, 0.13, 0.015, 20), toon('#f4f0e6'), [-0.6 + i * 0.3, 1.45, -0.03], { rot: [Math.PI / 2 - 0.2, 0, 0] });
  for (let i = 0; i < 6; i++) add(dr, geo.cyl(0.05, 0.04, 0.08, 12), toon(['#e8b030', '#f4f0e6', '#c8302c'][i % 3]), [-0.65 + i * 0.26, 1.98, 0.0]);
  return { g, W, D, pan, jam, bubbles };
}

// ------------------------------------------------------------------ props & accessories
export function buildRacket(parent) {     // grip at the origin, head along +y
  const g = group(parent);
  add(g, geo.cyl(0.016, 0.018, 0.26, 10), toon('#d8c8a8'), [0, 0.13, 0]);
  add(g, geo.cyl(0.02, 0.02, 0.12, 10), toon('#f4f0e6'), [0, 0.05, 0]);
  add(g, geo.torus(0.12, 0.012), toon('#8a5a30'), [0, 0.4, 0], { scale: [0.82, 1.1, 1] });
  const sc = makeCanvas(64, 64), sx = sc.getContext('2d'); sx.clearRect(0, 0, 64, 64); sx.strokeStyle = 'rgba(240,236,220,0.95)'; sx.lineWidth = 2; for (let i = 4; i < 64; i += 7) { sx.beginPath(); sx.moveTo(i, 0); sx.lineTo(i, 64); sx.stroke(); sx.beginPath(); sx.moveTo(0, i); sx.lineTo(64, i); sx.stroke(); }
  add(g, new THREE.CircleGeometry(0.115, 24), noOutline(toon('#ffffff', { map: tex(sc), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })), [0, 0.4, 0], { scale: [0.82, 1.1, 1], cast: false });
  return g;
}
export function buildSpoon(parent) {      // a wooden spoon, the bowl red with jam
  const g = group(parent);
  add(g, geo.cyl(0.01, 0.012, 0.3, 8), toon('#c8a070'), [0, -0.15, 0]);
  add(g, SPH, toon('#c8a070'), [0, -0.32, 0], { scale: [0.035, 0.05, 0.016] });
  add(g, SPH, noOutline(toon('#c8202e')), [0, -0.33, 0.008], { scale: [0.03, 0.04, 0.012] });
  return g;
}
const accent = (c, part, name) => joint(c.parts[part], name, 0, 0, 0);
export function addFlatCap(c, col = '#e8e2d0') {
  const j = joint(c.parts.headJ, 'flatcap', 0, 0.17, 0.0);
  add(j, new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, 1.4), toon(col), [0, -0.02, -0.01], { scale: [0.12, 0.07, 0.125] });
  add(j, SPH, toon(col), [0, -0.035, 0.1], { scale: [0.1, 0.012, 0.07], rot: [deg(10), 0, 0] });
  return j;
}
// The painter: green spattered on the overalls and the boots, and both hands green to the wrist.
export function addPaint(c) {
  const r = rng(8);
  const j = accent(c, 'chest', 'spatter');
  for (let i = 0; i < 16; i++) { const a = (r() - 0.5) * 2.4, y = 0.0 + r() * 0.5; add(j, SPH, paintM, [Math.sin(a) * 0.17, y, Math.cos(a) * 0.115], { scale: [0.02 + r() * 0.015, 0.02 + r() * 0.02, 0.008], rot: [0, a, 0], cast: false }); }
  for (const leg of ['legL', 'legR']) {
    const k = joint(c.parts[leg].knee ?? c.parts[leg].hip ?? c.parts.pelvis, 'spatter' + leg, 0, 0, 0);
    for (let i = 0; i < 5; i++) add(k, SPH, paintM, [(r() - 0.5) * 0.06, -0.05 - r() * 0.3, 0.05], { scale: [0.018, 0.022, 0.008], cast: false });
  }
  for (const arm of ['armL', 'armR']) {
    const h = joint(c.parts[arm].hand, 'green' + arm, 0, 0, 0);
    add(h, SPH, paintM, [0, -0.06, 0.006], { scale: [0.024, 0.07, 0.044], cast: false });
    add(h, SPH, paintM, [0, -0.01, 0.0], { scale: [0.046, 0.022, 0.046], cast: false });
  }
  return j;
}
// Toby: one smear of green on the right cuff of his white shirt, where it caught the sill.
export function addCuffSmear(c, side = 'armR') {
  const e = c.parts[side].elbow, L = c.parts[side].L2;
  const j = joint(e, 'smear', 0, -L + 0.05, 0);
  for (const [a, y, s] of [[0.3, 0.0, 1], [1.0, 0.012, 0.85], [-0.4, -0.01, 0.8], [1.6, 0.005, 0.7], [-1.1, 0.008, 0.7]]) add(j, SPH, paintM, [Math.sin(a) * 0.052, y, Math.cos(a) * 0.052], { scale: [0.045 * s, 0.034 * s, 0.016], rot: [0, a, 0], cast: false });
  return j;
}
export function addWhiteCuffs(c, col = '#ffffff') {
  for (const side of ['armL', 'armR']) { const e = c.parts[side].elbow, L = c.parts[side].L2; add(joint(e, 'cuff' + side, 0, -L + 0.02, 0), geo.cyl(0.05, 0.05, 0.05, 14), toon(col), [0, 0, 0]); }
}
export function addCollarBow(c, col = '#2f4f6a') {      // a sweater tied round the shoulders
  const j = joint(c.parts.chest, 'sweater', 0, 0, 0);
  add(j, geo.torus(0.15, 0.035), toon(col), [0, 0.5, 0.0], { rot: [Math.PI / 2 + 0.3, 0, 0], scale: [1.05, 0.75, 1] });
  for (const s of [-1, 1]) add(j, rbox(0.06, 0.2, 0.04, 0.02), toon(col), [s * 0.05, 0.38, 0.14], { rot: [0.2, 0, s * 0.35] });
  return j;
}
export function addCap(c, col = '#f4f0e6') { return addFlatCap(c, col); }
export function addLace(c) {      // a white lace collar, for Mrs. Willow
  const j = joint(c.parts.chest, 'lace', 0, 0, 0);
  add(j, geo.torus(0.085, 0.025), toon('#f8f4ec'), [0, 0.57, 0.01], { rot: [deg(74), 0, 0] });
  return j;
}
