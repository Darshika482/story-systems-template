// Episode 7 props: a chain of dominoes, a marble, a skateboard, a rake, a garden hose and its tap, a rotary
// sprinkler, a stepladder, a seesaw, a bowling ball, a paddling pool, a deckchair, an envelope and the card
// inside it. Primitives and canvas only.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, woodTexture } from '../../src/toon.js';
import { geo, deg } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const clampTex = (c) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1); t.anisotropy = 4; return t; };
const INKC = '#2a1d17';

// ------------------------------------------------------------------ dominoes: each one's origin is its bottom
// front edge (the edge it tips over), so a fall is a rotation about x. Faces +z.
export const DOM = { w: 0.11, h: 0.22, d: 0.035 };
export function buildDominoes(parent, n) {
  const cols = ['#e8483a', '#f2c230', '#3a78c9', '#fbf8ee', '#2bb673'];
  const faces = cols.map((c) => {
    const cv = makeCanvas(64, 128), x = cv.getContext('2d');
    x.fillStyle = c; x.fillRect(0, 0, 64, 128);
    x.fillStyle = c === '#fbf8ee' ? INKC : '#ffffff'; x.fillRect(6, 62, 52, 4);
    for (const [px, py] of [[20, 22], [44, 44], [32, 33], [20, 88], [44, 106], [20, 106], [44, 88]]) { x.beginPath(); x.arc(px, py, 6, 0, 7); x.fill(); }
    return toon('#ffffff', { map: clampTex(cv) });
  });
  const g = rbox(DOM.w, DOM.h, DOM.d, 0.008); g.translate(0, DOM.h / 2, -DOM.d / 2);
  const out = [];
  for (let i = 0; i < n; i++) { const m = add(parent, g, faces[i % cols.length]); m.matrixAutoUpdate = false; out.push(m); }
  return out;
}

export function buildMarble(parent) {
  const g = group(parent);
  add(g, SPH, toon('#4cc9f0', { emissive: '#1b7fa8', emissiveIntensity: 0.25 }), [0, 0, 0], { scale: [0.04, 0.04, 0.04] });
  add(g, SPH, toon('#ffffff', { outline: false }), [-0.012, 0.016, 0.026], { scale: [0.009, 0.009, 0.006], cast: false });
  add(g, geo.torus(0.028, 0.006), toon('#ffd23f', { outline: false }), [0, 0, 0], { rot: [0.6, 0.3, 0], cast: false });
  return g;
}

// ------------------------------------------------------------------ skateboard (nose = +z), origin on the ground
export function buildSkateboard(parent) {
  const g = group(parent);
  const deck = rbox(0.22, 0.02, 0.8, 0.01);
  add(g, deck, toon('#7b3fc4'), [0, 0.1, 0]);
  add(g, rbox(0.2, 0.004, 0.62, 0.002), toon('#2a2c31', { outline: false }), [0, 0.112, 0], { cast: false });
  for (const z of [-0.27, 0.27]) {
    add(g, rbox(0.16, 0.03, 0.05, 0.008), toon('#c9ced3'), [0, 0.075, z]);
    for (const x of [-0.09, 0.09]) add(g, geo.cyl(0.032, 0.032, 0.035, 16), toon('#f2c230'), [x, 0.035, z], { rot: [0, 0, Math.PI / 2] });
  }
  return g;
}

// ------------------------------------------------------------------ rake: pivots about its head (origin), handle along +x
export function buildRake(parent) {
  const g = group(parent);
  const wood = toon('#c8925a'), steel = toon('#8a939c');
  add(g, geo.cyl(0.018, 0.018, 1.75, 10), wood, [0.9, 0.03, 0], { rot: [0, 0, Math.PI / 2] });
  add(g, rbox(0.06, 0.03, 0.42, 0.01), steel, [0, 0.03, 0]);
  for (let i = 0; i < 9; i++) add(g, new THREE.ConeGeometry(0.008, 0.08, 6), steel, [-0.005, 0.075, -0.19 + i * 0.0475]);
  return g;
}

// ------------------------------------------------------------------ outside tap on a wall (faces -z)
export function buildTap(parent) {
  const g = group(parent);
  const brass = toon('#c9a24a');
  add(g, geo.cyl(0.03, 0.03, 0.06, 14), brass, [0, 0, -0.03], { rot: [Math.PI / 2, 0, 0] });
  add(g, geo.cyl(0.018, 0.022, 0.08, 12), brass, [0, -0.04, -0.07]);
  const handle = group(g, [0, 0.05, -0.05]);
  add(handle, geo.cyl(0.008, 0.008, 0.05, 8), brass, [0, 0.02, 0]);
  add(handle, rbox(0.1, 0.018, 0.018, 0.006), toon('#d63c4e'), [0, 0.045, 0]);
  return { g, handle };
}

// ------------------------------------------------------------------ a garden hose along a ground path, with a bulge
export function buildHose(parent, pts) {
  const g = group(parent);
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  add(g, new THREE.TubeGeometry(curve, 160, 0.022, 10, false), toon('#2bb673'), [0, 0, 0]);
  const bulge = add(g, SPH, toon('#2bb673'), [0, 0, 0], { scale: [0.045, 0.045, 0.045] });
  return { g, curve, bulge };
}

// ------------------------------------------------------------------ rotary sprinkler: arms spin about y
export function buildSprinkler(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.12, 0.14, 0.04, 20), toon('#3a78c9'), [0, 0.02, 0]);
  add(g, geo.cyl(0.02, 0.02, 0.18, 10), toon('#c9ced3'), [0, 0.12, 0]);
  const arms = group(g, [0, 0.21, 0]);
  add(arms, geo.cyl(0.025, 0.025, 0.04, 12), toon('#f2c230'), [0, 0, 0]);
  for (const s of [-1, 1]) {
    add(arms, geo.cyl(0.012, 0.012, 0.36, 8), toon('#f2c230'), [s * 0.18, 0.0, 0], { rot: [0, 0, Math.PI / 2] });
    add(arms, geo.cyl(0.016, 0.012, 0.05, 8), toon('#e8483a'), [s * 0.36, 0.0, 0.02 * s], { rot: [Math.PI / 2, 0, 0] });
  }
  return { g, arms, R: 0.37 };
}

// ------------------------------------------------------------------ stepladder (A-frame). Origin at the foot it tips over
// (the -x feet); it topples about z toward -x. Height H.
export function buildLadder(parent) {
  const g = group(parent);
  const al = toon('#c9ced3'), al2 = toon('#9aa3ab'), top = toon('#e8483a');
  const H = 1.7, W = 0.42, spread = 0.32;
  const legL = 1.72, ang = Math.atan2(spread, H);
  const inner = group(g, [spread, 0, 0]);
  const sideG = (sx) => { const s = group(inner, [sx * spread, 0, 0]); s.rotation.z = sx * ang; for (const z of [-W / 2, W / 2]) add(s, rbox(0.035, legL, 0.025, 0.006), al, [0, legL / 2, z]); if (sx > 0) for (let i = 1; i < 6; i++) add(s, rbox(0.05, 0.02, W, 0.005), al2, [0, i * legL / 6, 0]); return s; };
  sideG(1); sideG(-1);
  add(inner, rbox(0.2, 0.05, W + 0.06, 0.015), top, [0, H + 0.02, 0]);
  return { g, H, base: spread * 2 };
}

// ------------------------------------------------------------------ seesaw: plank along x, tilt = rotation about z
export function buildSeesaw(parent) {
  const g = group(parent);
  const wt = canvasTexture(woodTexture(6), { repeat: [1, 1] });
  add(g, new THREE.ConeGeometry(0.16, 0.32, 4), toon('#e8483a'), [0, 0.16, 0], { rot: [0, Math.PI / 4, 0] });
  const plank = group(g, [0, 0.34, 0]);
  add(plank, rbox(2.1, 0.05, 0.28, 0.015), toon('#ffffff', { map: wt }), [0, 0.03, 0]);
  for (const s of [-1, 1]) {
    add(plank, rbox(0.04, 0.16, 0.24, 0.01), toon('#f2c230'), [s * 0.78, 0.13, 0]);
    add(plank, geo.cyl(0.015, 0.015, 0.3, 8), toon('#2a2c31'), [s * 0.78, 0.22, 0], { rot: [Math.PI / 2, 0, 0] });
  }
  return { g, plank, half: 1.05, hub: 0.34 };
}

export function buildBowlingBall(parent) {
  const g = group(parent);
  add(g, SPH, toon('#2c2c5a'), [0, 0, 0], { scale: [0.11, 0.11, 0.11] });
  for (const [a, b] of [[0.35, 0.2], [0.55, -0.05], [0.15, -0.1]]) add(g, SPH, toon('#0e0e1a', { outline: false }), [Math.sin(b) * 0.1, Math.sin(a) * 0.1, Math.cos(a) * Math.cos(b) * 0.1], { scale: [0.016, 0.016, 0.012], cast: false });
  return { g, r: 0.11 };
}

// ------------------------------------------------------------------ paddling pool: inflatable rings and the water
export function buildPool(parent, R = 0.75) {
  const g = group(parent);
  const cols = ['#4cc9f0', '#ffffff', '#ef476f'];
  for (let i = 0; i < 3; i++) add(g, geo.torus(R, 0.07), toon(cols[i]), [0, 0.07 + i * 0.12, 0], { rot: [Math.PI / 2, 0, 0] });
  add(g, new THREE.CircleGeometry(R + 0.02, 40), toon('#e9f6fb', { outline: false }), [0, 0.012, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const water = add(g, new THREE.CircleGeometry(R - 0.02, 40), toon('#5ab8e8', { outline: false, emissive: '#2d7fb0', emissiveIntensity: 0.15 }), [0, 0.26, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const duck = group(g, [0.25, 0.28, 0.1]);
  add(duck, SPH, toon('#ffd23f'), [0, 0.03, 0], { scale: [0.07, 0.05, 0.09] });
  add(duck, SPH, toon('#ffd23f'), [0, 0.09, 0.05], { scale: [0.045, 0.045, 0.045] });
  add(duck, SPH, toon('#f08a3a'), [0, 0.085, 0.095], { scale: [0.022, 0.012, 0.025] });
  return { g, water, duck, R };
}

// ------------------------------------------------------------------ deckchair (front = +z); the sling's lowest point is ~0.3 up
export function buildDeckchair(parent) {
  const g = group(parent);
  const wt = canvasTexture(woodTexture(3, '#d9a86a'), { repeat: [1, 1] });
  const wood = toon('#ffffff', { map: wt });
  const sc = makeCanvas(128, 256), x = sc.getContext('2d');
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#e8483a'; x.fillRect(i * 16, 0, 16, 256); }
  const cloth = toon('#ffffff', { map: clampTex(sc), side: THREE.DoubleSide });
  const W = 0.6;
  for (const s of [-1, 1]) {
    add(g, rbox(0.04, 1.1, 0.03, 0.01), wood, [s * W / 2, 0.45, -0.18], { rot: [deg(-38), 0, 0] });
    add(g, rbox(0.04, 0.9, 0.03, 0.01), wood, [s * (W / 2 + 0.04), 0.33, 0.12], { rot: [deg(32), 0, 0] });
    add(g, rbox(0.04, 0.03, 0.5, 0.01), wood, [s * (W / 2 + 0.04), 0.42, 0.05]);
  }
  const sling = new THREE.PlaneGeometry(W - 0.04, 1.05, 1, 12);
  const pa = sling.attributes.position;
  for (let i = 0; i < pa.count; i++) { const v = pa.getY(i) / 1.05 + 0.5; pa.setZ(i, -0.12 * Math.sin(Math.PI * v)); }
  sling.computeVertexNormals();
  add(g, sling, cloth, [0, 0.62, -0.2], { rot: [deg(-40), 0, 0] });
  return { g, seat: 0.3 };
}

// ------------------------------------------------------------------ the envelope, and the card in it
export const CARD_LINES = ['TOUCHES IT.', 'CATCHES THE MARBLE.', 'TURNS THE TAP', 'THE WRONG WAY.', 'RUNS LEFT.', 'GETS WET.'];
export const CARD_TICK_ROWS = [0, 1, 3, 4, 5];               // the row each tick goes on (lines 2-3 are one item)
export function buildCard(parent) {
  const g = group(parent);
  const cw = 512, ch = 600, c = makeCanvas(cw, ch), x = c.getContext('2d');
  const tex = clampTex(c);
  const fc = makeCanvas(512, 160), fx = fc.getContext('2d');
  const ftex = clampTex(fc);
  const paper = '#fbf3df';
  const draw = (ticks, back = false) => {
    x.fillStyle = paper; x.fillRect(0, 0, cw, ch);
    x.strokeStyle = 'rgba(70,110,170,0.35)'; x.lineWidth = 2;
    for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(30, 130 + i * 74); x.lineTo(cw - 30, 130 + i * 74); x.stroke(); }
    x.fillStyle = '#7a1f2b'; x.font = '800 44px Poppins'; x.textAlign = 'left'; x.textBaseline = 'alphabetic';
    x.fillText('WHAT YOU WILL DO', 34, 72);
    x.fillStyle = '#1e2a4a'; x.font = '700 40px Poppins';
    CARD_LINES.forEach((l, i) => { x.save(); x.translate(76, 118 + i * 74); x.rotate(-0.012); x.fillText(l, 0, 0); x.restore(); });
    x.strokeStyle = '#d63c4e'; x.lineWidth = 10; x.lineCap = 'round'; x.lineJoin = 'round';
    CARD_TICK_ROWS.slice(0, ticks).forEach((r) => { const y = 104 + r * 74; x.beginPath(); x.moveTo(28, y); x.lineTo(42, y + 14); x.lineTo(64, y - 18); x.stroke(); });
    tex.needsUpdate = true;
  };
  const drawFold = (tick) => {
    fx.fillStyle = paper; fx.fillRect(0, 0, 512, 160);
    fx.strokeStyle = 'rgba(0,0,0,0.12)'; fx.lineWidth = 3; fx.beginPath(); fx.moveTo(0, 2); fx.lineTo(512, 2); fx.stroke();
    fx.fillStyle = '#1e2a4a'; fx.font = '700 40px Poppins'; fx.textBaseline = 'alphabetic';
    fx.save(); fx.translate(76, 92); fx.rotate(-0.012); fx.fillText('ASKS FOR A REMATCH.', 0, 0); fx.restore();
    if (tick) { fx.strokeStyle = '#d63c4e'; fx.lineWidth = 10; fx.lineCap = 'round'; fx.lineJoin = 'round'; fx.beginPath(); fx.moveTo(28, 78); fx.lineTo(42, 92); fx.lineTo(64, 60); fx.stroke(); }
    ftex.needsUpdate = true;
  };
  const W = 0.2, H = W * ch / cw, FH = W * 160 / 512;
  const front = toon('#ffffff', { map: tex, side: THREE.FrontSide, outlineScale: 0.4 });
  const backM = toon(paper, { outlineScale: 0.4 });
  // the card hangs from its top edge: origin at the top middle, the face toward +z
  add(g, new THREE.PlaneGeometry(W, H), front, [0, -H / 2, 0.0005], { cast: false });
  add(g, new THREE.PlaneGeometry(W, H), backM, [0, -H / 2, -0.0005], { rot: [0, Math.PI, 0], cast: false });
  const fold = group(g, [0, -H, 0]);                        // the strip at the bottom, folded up behind
  add(fold, new THREE.PlaneGeometry(W, FH), toon('#ffffff', { map: ftex, outlineScale: 0.4 }), [0, -FH / 2, 0.0005], { cast: false });
  add(fold, new THREE.PlaneGeometry(W, FH), backM, [0, -FH / 2, -0.0005], { rot: [0, Math.PI, 0], cast: false });
  let last = '';
  const set = (ticks, foldOpen, foldTick) => { const k = ticks + '|' + foldTick; if (k !== last) { draw(ticks); drawFold(foldTick); last = k; } fold.rotation.x = Math.PI * 0.98 * (1 - foldOpen); };
  set(0, 0, false);
  return { g, set, W, H: H + FH };
}
export function buildEnvelope(parent) {
  const g = group(parent);
  const m = toon('#f4e6c4'), m2 = toon('#e6d3a6');
  add(g, rbox(0.23, 0.15, 0.008, 0.003), m, [0, 0, 0]);
  const flap = group(g, [0, 0.075, 0.005]);
  const tri = new THREE.Shape(); tri.moveTo(-0.115, 0); tri.lineTo(0.115, 0); tri.lineTo(0, -0.08); tri.closePath();
  add(flap, new THREE.ShapeGeometry(tri), toon('#e6d3a6', { side: THREE.DoubleSide }), [0, 0, 0], { cast: false });
  add(g, geo.cyl(0.018, 0.018, 0.006, 16), toon('#b5233a'), [0, 0.0, 0.008], { rot: [Math.PI / 2, 0, 0] });   // the wax seal
  const seal = g.children[g.children.length - 1];
  return { g, flap, seal, m2 };
}
