// Holmes vs. The Machine, round 3 (Hacked): the London docks at night, in fog.
// World frame: the quay is z >= 0 (cobbles), the river z < 0 (its surface at WATER_Y, its bed at BED_Y). Holmes walks
// along the quay at z = PATH_Z toward +x. Warehouses along the back (z ~ 8), a wooden dockside crane at the edge with a
// crate on a chain over the path, barrels, bollards, gas lamps.
// Props: the crate (whole, and its planks for the smash), the chain, a barrel that rolls, the spider bug (black brass,
// a red eye, an engraved M), Iris held in the hand with the spider on her back, glowing footprints, dust, a splash.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, rng } from '../../src/toon.js';
import { geo, deg } from '../../src/rig.js';
import { brickTexture, cobbleTexture, signTexture } from '../../s2e7/lib/sets7.js';
export { addIris } from '../../s3e1/lib/sets_s3.js';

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
const GLOW = (c = '#fff0c8', e = '#ffd890', k = 0.9) => noOutline(toon(c, { emissive: e, emissiveIntensity: k }));
const iron = toon('#1e2226'), brass = toon('#c89a3c'), rope = toon('#a08458');

export const PATH_Z = 1.9, WATER_Y = -0.62, BED_Y = -3.3;
// the crate hangs over the spot one step to Holmes's left (toward the water) when he stops under the crane at x = 0
export const CRATE_X = 0, CRATE_Z = 1.25, CRATE_S = 0.8, CRATE_Y = 3.05;
export const HOOK_W = [CRATE_X, 3.95, CRATE_Z];

// ------------------------------------------------------------------ textures
function planksTexture(a = '#7a5a3a', b = '#6a4c30', seed = 4) {
  const c = makeCanvas(128, 128), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = a; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 4; i++) { x.fillStyle = r() < 0.5 ? a : b; x.fillRect(0, i * 32, 128, 30); x.fillStyle = 'rgba(30,18,8,0.6)'; x.fillRect(0, i * 32 + 30, 128, 2); }
  for (let i = 0; i < 10; i++) { x.fillStyle = 'rgba(30,18,8,0.25)'; x.fillRect(r() * 128, r() * 128, 20 + r() * 30, 1); }
  return c;
}
function stoneTexture() {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(9);
  x.fillStyle = '#23272c'; x.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { x.fillStyle = ['#3a3e42', '#34383d', '#40433f'][Math.floor(r() * 3)]; x.fillRect(i * 64 + (j % 2) * 32 - 30, j * 32 + 2, 60, 28); }
  x.fillStyle = 'rgba(40,70,50,0.35)'; x.fillRect(0, 200, 256, 56);       // weed at the waterline
  return c;
}
function waterTexture() {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(3);
  x.fillStyle = '#0c1824'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 90; i++) { x.fillStyle = `rgba(${90 + r() * 60},${120 + r() * 60},${150 + r() * 60},${0.1 + r() * 0.18})`; x.fillRect(r() * 256, r() * 256, 10 + r() * 40, 1.5); }
  return c;
}
function mudTexture() {
  const c = makeCanvas(128, 128), x = c.getContext('2d'), r = rng(8);
  x.fillStyle = '#1e2a26'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${40 + r() * 30},${55 + r() * 30},${45 + r() * 20},0.5)`; x.beginPath(); x.ellipse(r() * 128, r() * 128, 2 + r() * 6, 1 + r() * 3, r() * 3, 0, 7); x.fill(); }
  return c;
}
function farBankTexture() {     // across the river: warehouses, masts, a few lit windows, in the fog
  const c = makeCanvas(1024, 384), x = c.getContext('2d'), r = rng(21);
  x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, 1024, 384);
  for (let i = 0; i < 9; i++) {
    const x0 = i * 116 + r() * 20, h = 120 + r() * 140;
    x.fillStyle = ['#1a2232', '#1e2636', '#182030'][i % 3]; x.fillRect(x0, 384 - h, 112, h);
    if (i % 3 === 0) { x.beginPath(); x.moveTo(x0, 384 - h); x.lineTo(x0 + 56, 384 - h - 40); x.lineTo(x0 + 112, 384 - h); x.fill(); }
    for (let k = 0; k < 8; k++) { x.fillStyle = r() < 0.18 ? '#e0a860' : '#121826'; x.fillRect(x0 + 12 + (k % 4) * 24, 384 - h + 24 + Math.floor(k / 4) * 40, 12, 18); }
  }
  x.strokeStyle = '#1a2232'; x.lineWidth = 4;
  for (const mx of [180, 610, 820]) { x.beginPath(); x.moveTo(mx, 384); x.lineTo(mx, 60); x.stroke(); x.beginPath(); x.moveTo(mx - 50, 120); x.lineTo(mx + 50, 120); x.stroke(); }
  return c;
}
function footTexture() {        // a boot print, glowing
  const c = makeCanvas(64, 128), x = c.getContext('2d');
  x.fillStyle = 'rgba(0,0,0,0)'; x.clearRect(0, 0, 64, 128);
  x.shadowColor = '#7ff8ff'; x.shadowBlur = 10; x.fillStyle = '#bffcff';
  x.beginPath(); x.ellipse(32, 40, 20, 30, 0, 0, 7); x.fill();
  x.beginPath(); x.ellipse(32, 98, 15, 18, 0, 0, 7); x.fill();
  return c;
}
function puffTexture() {
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(200,190,170,0.9)'); gr.addColorStop(0.5, 'rgba(170,160,145,0.45)'); gr.addColorStop(1, 'rgba(150,140,130,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  return c;
}
function mTexture() {           // the engraved M on the spider's back
  const c = makeCanvas(64, 64), x = c.getContext('2d');
  x.fillStyle = '#2a2a2e'; x.fillRect(0, 0, 64, 64);
  x.fillStyle = '#c8a050'; x.font = '800 50px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', 32, 35);
  return c;
}

// ------------------------------------------------------------------ the docks
export function buildDocks(parent) {
  const g = group(parent);
  // the quay: cobbles, a stone kerb along the edge, the quay wall down to the river bed
  add(g, plane(44, 16), toon('#ffffff', { map: tex(cobbleTexture(), [22, 8]) }), [0, 0, 8], { rot: FLAT, cast: false });
  add(g, rbox(44, 0.16, 0.36, 0.02), toon('#4a4e52'), [0, 0.02, 0.18]);
  add(g, plane(44, 3.4), toon('#ffffff', { map: tex(stoneTexture(), [11, 1]) }), [0, (BED_Y + 0.05) / 2, 0.0], { rot: [0, Math.PI, 0], cast: false });
  add(g, plane(44, 3.4), toon('#ffffff', { map: tex(stoneTexture(), [11, 1]) }), [0, (BED_Y + 0.05) / 2, 0.001], { cast: false });
  // wet patches on the cobbles: a few dark glossy puddles
  for (const [x, z, w, d] of [[-5.2, 2.6, 0.9, 0.4], [-1.6, 3.0, 0.7, 0.3], [2.4, 1.4, 0.8, 0.3], [-8.4, 1.6, 0.6, 0.3]]) {
    add(g, new THREE.CircleGeometry(0.5, 24), noOutline(toon('#1a2a3a', { emissive: '#2a4a6a', emissiveIntensity: 0.25 })), [x, 0.006, z], { rot: FLAT, scale: [w, d, 1], cast: false });
  }
  // the river: a dark surface (seen from both sides), the mud below, the far bank in the fog
  const water = add(g, plane(60, 40), noOutline(toon('#ffffff', { map: tex(waterTexture(), [12, 8]), transparent: true, opacity: 0.92, side: THREE.DoubleSide })), [0, WATER_Y, -20], { rot: FLAT, cast: false });
  add(g, plane(60, 40), toon('#ffffff', { map: tex(mudTexture(), [20, 14]) }), [0, BED_Y, -20], { rot: FLAT, cast: false });
  add(g, plane(70, 14), noOutline(toon('#ffffff', { map: tex(farBankTexture(), [1, 1]), transparent: true, alphaTest: 0.1 })), [0, 4.5, -36], { cast: false, receive: false });
  // on the river bed: an old anchor, a bottle, stones
  const bed = group(g, [0, BED_Y, 0]);
  add(bed, geo.torus(0.22, 0.04), iron, [-0.9, 0.05, -2.0], { rot: [Math.PI / 2, 0, 0.3] });
  add(bed, geo.cyl(0.03, 0.03, 0.7, 10), iron, [-0.75, 0.04, -1.7], { rot: [Math.PI / 2, 0, 0.9] });
  add(bed, geo.cyl(0.05, 0.05, 0.24, 12), noOutline(toon('#2a5a3a', { transparent: true, opacity: 0.8 })), [0.7, 0.05, -1.4], { rot: [0, 0, Math.PI / 2 - 0.2] });
  for (let i = 0; i < 9; i++) if (i < 5 || i > 7) add(bed, SPH, toon('#2a3430'), [-1.6 + i * 0.4, 0.02, -1.2 - (i * 0.37) % 1.4], { scale: [0.12, 0.06, 0.1] });
  // warehouses along the back
  const brick = toon('#ffffff', { map: tex(brickTexture('#5a3e38', '#3a2a28'), [10, 3]) });
  add(g, rbox(44, 7, 0.6, 0.01), brick, [0, 3.5, 8.6]);
  for (const x of [-12, -6, 0, 6, 12]) {
    add(g, rbox(2.4, 3.0, 0.1, 0.01), toon('#3a2a1e'), [x, 1.5, 8.26]);                               // the loading doors
    for (const dx of [-0.6, 0.6]) add(g, rbox(0.06, 3.0, 0.12, 0.01), toon('#2a1e14'), [x + dx, 1.5, 8.22]);
    for (const dx of [-1.8, 1.8]) add(g, rbox(0.8, 1.0, 0.06, 0.01), (x + dx) % 4 === 0.2 ? GLOW('#ffcf80', '#ffb050', 0.6) : noOutline(toon('#141a24')), [x + dx, 4.6, 8.28], { cast: false });
  }
  add(g, plane(4.4, 0.6), noOutline(toon('#ffffff', { map: tex(signTexture('WEST INDIA WHARF', '#2a1e18', '#d8c088')) })), [0, 3.6, 8.25], { rot: [0, Math.PI, 0], cast: false });
  // bollards along the edge, a rope coil, barrels and crates stacked
  for (const x of [-8.6, -4.2, 3.6, 7.8]) {
    add(g, geo.cyl(0.13, 0.16, 0.5, 16), iron, [x, 0.25, 0.42]);
    add(g, geo.cyl(0.19, 0.19, 0.08, 16), iron, [x, 0.52, 0.42]);
  }
  add(g, geo.torus(0.22, 0.05), rope, [-4.2, 0.06, 0.95], { rot: FLAT });
  add(g, geo.torus(0.14, 0.05), rope, [-4.2, 0.13, 0.95], { rot: FLAT });
  const BARREL_G = buildBarrelGeom();
  for (const [x, z, y] of [[-2.6, 3.8, 0], [-2.0, 3.9, 0], [-2.3, 3.85, 0.62], [-6.6, 4.4, 0], [5.2, 3.4, 0]]) placeBarrel(g, BARREL_G, [x, y, z]);
  const planks = toon('#ffffff', { map: tex(planksTexture(), [1, 1]) });
  for (const [x, z, y, s] of [[3.4, 4.6, 0, 0.9], [4.3, 4.5, 0, 0.9], [3.8, 4.6, 0.9, 0.9], [-9.6, 3.6, 0, 1.0], [8.6, 2.8, 0, 0.8]]) add(g, rbox(s, s, s, 0.02), planks, [x, y + s / 2, z], { rot: [0, (x * 0.7) % 0.4, 0] });
  // gas lamps
  const LAMPS = [];
  for (const [x, z] of [[-6.2, 0.7], [3.0, 0.7], [-1.4, 6.6], [-12.2, 0.7], [8.6, 6.6]]) {
    const lp = group(g, [x, 0, z]);
    add(lp, geo.cyl(0.05, 0.08, 3.0, 10), iron, [0, 1.5, 0]);
    add(lp, geo.cyl(0.1, 0.1, 0.12, 10), iron, [0, 0.06, 0]);
    add(lp, rbox(0.3, 0.04, 0.3, 0.01), iron, [0, 3.0, 0]);
    add(lp, geo.cyl(0.18, 0.12, 0.4, 4), GLOW('#fff2c8', '#ffcf70', 1.2), [0, 3.22, 0], { rot: [0, Math.PI / 4, 0], cast: false });
    add(lp, new THREE.ConeGeometry(0.24, 0.16, 4), iron, [0, 3.5, 0], { rot: [0, Math.PI / 4, 0] });
    LAMPS.push([x, 3.15, z]);
  }
  return { g, LAMPS, water };
}
function buildBarrelGeom() {
  const pts = []; for (let i = 0; i <= 10; i++) { const u = i / 10; pts.push(new THREE.Vector2(0.24 + 0.05 * Math.sin(u * Math.PI), u * 0.62)); }
  return new THREE.LatheGeometry(pts, 20);
}
const barrelWood = toon('#7a5634'), hoop = toon('#2a2a2a');
function placeBarrel(parent, G, pos) {
  const b = group(parent, pos);
  add(b, G, barrelWood);
  for (const y of [0.1, 0.52]) add(b, geo.torus(0.27, 0.012), hoop, [0, y, 0], { rot: FLAT });
  add(b, new THREE.CircleGeometry(0.24, 20), toon('#6a4a2c'), [0, 0.62, 0], { rot: FLAT });
  add(b, new THREE.CircleGeometry(0.24, 20), toon('#6a4a2c'), [0, 0.0, 0], { rot: [Math.PI / 2, 0, 0] });
  return b;
}
export function buildBarrel(parent) {            // a loose barrel, on its side, its axis along local x, centred
  const outer = group(parent);
  const b = placeBarrel(outer, buildBarrelGeom(), [0, 0, 0]);
  b.rotation.z = Math.PI / 2; b.position.set(0.31, 0, 0);
  return outer;
}

// ------------------------------------------------------------------ the crane: a wooden post, braces, a jib over the path
export function buildCrane(parent) {
  const g = group(parent);
  const wood = toon('#5a4030'), dark = toon('#3a2a20');
  const base = [1.35, 0, 0.5], top = [1.35, 4.45, 0.5];
  add(g, rbox(0.9, 0.25, 0.9, 0.02), toon('#4a4e52'), [base[0], 0.12, base[2]]);
  add(g, rbox(0.3, 4.45, 0.3, 0.02), wood, [base[0], 2.22, base[2]]);
  // the jib: from the post top out over the path to the pulley
  const tip = [HOOK_W[0] - 0.05, 4.25, HOOK_W[2]];
  const beam = (a, b, w, m) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const L = d.length(); const o = add(g, rbox(w, L, w, 0.01), m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; };
  beam(top, tip, 0.2, wood);
  beam([1.35, 2.6, 0.5], [0.4, 4.3, 0.95], 0.14, dark);                       // the strut under the jib
  beam([1.35, 0.4, 0.5], [2.1, 0.0, 0.5], 0.12, dark); beam([1.35, 0.4, 0.5], [1.35, 0.0, -0.2 + 0.4], 0.12, dark);
  // the winch drum on the post, its handle; the pulley at the tip
  add(g, geo.cyl(0.16, 0.16, 0.36, 18), toon('#6a4a34'), [1.35, 1.1, 0.78], { rot: [0, 0, Math.PI / 2] });
  add(g, geo.cyl(0.02, 0.02, 0.3, 8), iron, [1.6, 1.1, 0.9], { rot: [0, 0, 0.6] });
  add(g, geo.cyl(0.11, 0.11, 0.06, 18), iron, [tip[0], tip[1] - 0.12, tip[2]], { rot: [Math.PI / 2, 0, 0] });
  // the rope from the drum up the post and along the jib
  beam([1.35, 1.26, 0.78], [1.35, 4.5, 0.62], 0.025, rope);
  beam([1.35, 4.5, 0.62], [tip[0], tip[1] - 0.02, tip[2]], 0.025, rope);
  return { g, TIP: [tip[0], tip[1] - 0.12, tip[2]] };
}

// the crate: a slatted wooden box with X braces; and its pieces, for the smash
export function buildCrate(parent) {
  const g = new THREE.Group(); parent.add(g);
  const s = CRATE_S, slat = toon('#ffffff', { map: tex(planksTexture('#9a7448', '#8a6640', 5), [1, 1]) }), brace = toon('#6a4a2c');
  add(g, rbox(s, s, s, 0.02), slat);
  for (const [r, n] of [[[0, 0, 0], [0, 0, 1]], [[0, Math.PI / 2, 0], [1, 0, 0]], [[0, Math.PI, 0], [0, 0, -1]], [[0, -Math.PI / 2, 0], [-1, 0, 0]]]) {
    const f = group(g); f.rotation.set(...r);
    for (const a of [deg(45), deg(-45)]) add(f, rbox(0.07, s * 1.3, 0.03, 0.01), brace, [0, 0, s / 2 + 0.012], { rot: [0, 0, a] });
    for (const y of [-s / 2 + 0.04, s / 2 - 0.04]) add(f, rbox(s, 0.07, 0.03, 0.01), brace, [0, y, s / 2 + 0.014]);
  }
  add(g, plane(0.5, 0.2), noOutline(toon('#ffffff', { map: tex(signTexture('FRAGILE', 'rgba(0,0,0,0)', '#2a1a10', 512, 160, 96)), transparent: true })), [0, 0.18, s / 2 + 0.03], { cast: false });
  add(g, geo.torus(0.05, 0.012), iron, [0, s / 2 + 0.06, 0], { rot: [0, 0, 0] });
  return g;
}
export function buildPlanks(parent, n = 14) {
  const out = [];
  const m = toon('#ffffff', { map: tex(planksTexture('#9a7448', '#8a6640', 5), [1, 0.25]) });
  for (let i = 0; i < n; i++) {
    const o = new THREE.Mesh(new RoundedBoxGeometry(0.12 + 0.06 * (i % 3), 0.035, 0.5 + 0.3 * ((i * 7) % 3) / 2, 1, 0.01), m);
    o.castShadow = true; o.matrixAutoUpdate = false; o.visible = false; parent.add(o); out.push(o);
  }
  return out;
}
// the chain: a run of links, drawn as a dark bar; placed along any two points
export function buildChain(parent) {
  const g = new THREE.Group(); parent.add(g);
  const m = toon('#2a2c30');
  for (let i = 0; i < 12; i++) add(g, geo.torus(0.02, 0.006), m, [0, i / 12 + 0.04, 0], { rot: [0, (i % 2) * Math.PI / 2, 0], scale: [1, 1.8, 1] });
  return g;     // 1 unit long along +y; scale y to length
}

// ------------------------------------------------------------------ the spider: black brass, eight legs, a red eye, an M
export function buildSpider(parent) {
  const g = new THREE.Group(); parent.add(g);
  const body = toon('#18181c'), leg = toon('#22222a');
  add(g, SPH, body, [0, 0.0, -0.006], { scale: [0.016, 0.009, 0.02] });
  add(g, SPH, body, [0, 0.0, 0.016], { scale: [0.009, 0.007, 0.009] });
  add(g, plane(0.016, 0.016), noOutline(toon('#ffffff', { map: tex(mTexture()), emissive: '#3a2a10', emissiveIntensity: 0.4 })), [0, 0.0098, -0.006], { rot: FLAT, cast: false });
  const eyeM = noOutline(new THREE.MeshBasicMaterial({ color: '#ff2a2a' }));
  const eye = add(g, SPH, eyeM, [0, 0.003, 0.0245], { scale: [0.0035, 0.0035, 0.0025], cast: false });
  for (let i = 0; i < 8; i++) {
    const side = i < 4 ? 1 : -1, k = i % 4, a = deg(-50 + k * 33);
    const hip = group(g, [side * 0.008, 0, 0.012 - k * 0.008]);
    hip.rotation.y = side > 0 ? a : Math.PI - a;
    add(hip, geo.cyl(0.0016, 0.0016, 0.018, 6), leg, [0.008, 0.004, 0], { rot: [0, 0, deg(-70)] });
    add(hip, geo.cyl(0.0014, 0.0012, 0.022, 6), leg, [0.022, -0.002, 0], { rot: [0, 0, deg(35)] });
  }
  const base = new THREE.Color('#ff2a2a');
  return { g, eye, eyeM, at(k = 1) { eyeM.color.copy(base).multiplyScalar(0.15 + 0.85 * k); eye.scale.set(0.0035, 0.0035 * Math.max(0.08, Math.min(1, k * 1.4)), 0.0025); } };
}

// ------------------------------------------------------------------ Iris, unpinned: the lens in the hand, the spider on her back
export function buildHeldLens(parent) {
  const j = new THREE.Group(); parent.add(j);
  add(j, geo.cyl(0.03, 0.03, 0.014, 28), brass, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  add(j, geo.torus(0.03, 0.005), toon('#a07a28'), [0, 0, 0.007]);
  add(j, new THREE.CircleGeometry(0.024, 28), noOutline(toon('#0c1418')), [0, 0, 0.0075], { cast: false });
  const glowM = noOutline(new THREE.MeshBasicMaterial({ color: '#6ff4ff' }));
  const ring = add(j, new THREE.RingGeometry(0.008, 0.017, 32), glowM, [0, 0, 0.0085], { cast: false });
  add(j, new THREE.CircleGeometry(0.028, 28), toon('#8a6a28'), [0, 0, -0.0075], { rot: [0, Math.PI, 0], cast: false });
  add(j, geo.cyl(0.004, 0.004, 0.02, 8), toon('#b8b8b8'), [0, 0.012, -0.009], { rot: [0, 0, Math.PI / 2] });    // the pin
  const sp = buildSpider(j);
  sp.g.position.set(0, 0, -0.016); sp.g.rotation.set(-Math.PI / 2, 0, 0); sp.g.scale.setScalar(1.15);
  const base = new THREE.Color('#6ff4ff'), hot = new THREE.Color('#ff3a3a');
  return { j, glowM, spider: sp, at(k = 0.5, glow = 1, alarm = 0) { ring.scale.setScalar(0.7 + 0.5 * k); glowM.color.copy(base).lerp(hot, alarm).multiplyScalar(0.3 + 0.8 * glow); } };
}

// ------------------------------------------------------------------ the glowing footprints: two trails along the quay
export function buildFootprints(parent, trails) {
  const m0 = new THREE.MeshBasicMaterial({ map: tex(footTexture()), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: '#5ef0ff' });
  const out = [];
  for (const tr of trails) for (const p of tr) {
    const m = m0.clone(); m.userData.outlineParameters = { visible: false };
    const o = new THREE.Mesh(plane(0.13, 0.27), m);
    o.position.set(p.x, 0.012, p.z); o.rotation.set(-Math.PI / 2, 0, p.yaw); o.renderOrder = 2;
    parent.add(o); out.push({ o, m, t: p.t, x: p.x });
  }
  return out;
}

// ------------------------------------------------------------------ dust and spray: soft sprites
export function buildPuffs(parent, n = 18) {
  const t_ = tex(puffTexture());
  const out = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.SpriteMaterial({ map: t_, transparent: true, depthWrite: false, opacity: 0 });
    const s = new THREE.Sprite(m); s.visible = false; parent.add(s); out.push(s);
  }
  return out;
}
export function buildSplash(parent) {
  const g = new THREE.Group(); parent.add(g);
  const m = noOutline(new THREE.MeshBasicMaterial({ color: '#b8d8e8', transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
  const rings = [0, 1].map(() => add(g, new THREE.RingGeometry(0.8, 1.0, 40), m, [0, 0.01, 0], { rot: FLAT, cast: false }));
  const drops = [];
  for (let i = 0; i < 9; i++) drops.push(add(g, SPH, m, [0, 0, 0], { scale: [0.02, 0.03, 0.02], cast: false }));
  return { g, m, rings, drops };
}
