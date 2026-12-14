// Episode 2 sets: your house with real openings (back door, windows, the doorway to the kitchen)
// and its rooms, the fridge, the bedroom, the scammer's flat, and the small props.
// Units are metres, Y up. The house stands where episode 1's house stood: its yard facade at z = 8.1.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, flat, rng, canvasTexture, woodTexture, sidingTexture, makeCanvas } from '../../src/toon.js';
import { geo, deg } from '../../src/rig.js';
import { buildPlant } from '../../film/lib/sets.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 28, 20);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const lit = (hex, k = 1) => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), fog: false }); m.userData.outlineParameters = { visible: false }; return m; };

// UVs from world position (per face direction), so a texture keeps one scale across wall pieces
function worldUV(g, S = 1) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), nx = Math.abs(n.getX(i)), ny = Math.abs(n.getY(i));
    if (nx > 0.5) uv.setXY(i, z / S, y / S); else if (ny > 0.5) uv.setXY(i, x / S, z / S); else uv.setXY(i, x / S, y / S);
  }
  uv.needsUpdate = true;
  return g;
}
// a straight wall along `axis` ('x' or 'z') at the other coordinate c, from a0 to a1, with rectangular holes
// mats: [face toward -normal, face toward +normal, edges]
function wall(parent, axis, c, a0, a1, th, h, holes, mats, y0 = 0) {
  const pieces = [];
  let x = a0;
  for (const o of holes.slice().sort((p, q) => p.c - q.c)) {
    const h0 = o.c - o.w / 2, h1 = o.c + o.w / 2;
    if (h0 > x + 1e-3) pieces.push([x, h0, 0, h]);
    if (o.y0 > 1e-3) pieces.push([h0, h1, 0, o.y0]);
    if (o.y1 < h - 1e-3) pieces.push([h0, h1, o.y1, h]);
    x = h1;
  }
  if (a1 > x + 1e-3) pieces.push([x, a1, 0, h]);
  const [mNeg, mPos, mEdge] = mats;
  const out = [];
  for (const [p0, p1, q0, q1] of pieces) {
    const L = p1 - p0, Hh = q1 - q0, mid = (p0 + p1) / 2, my = y0 + (q0 + q1) / 2;
    let g;
    if (axis === 'x') { g = new THREE.BoxGeometry(L, Hh, th); g.translate(mid, my, c); }
    else { g = new THREE.BoxGeometry(th, Hh, L); g.translate(c, my, mid); }
    worldUV(g, 1);
    // BoxGeometry groups: +x, -x, +y, -y, +z, -z
    const m = axis === 'x' ? [mEdge, mEdge, mEdge, mEdge, mPos, mNeg] : [mPos, mNeg, mEdge, mEdge, mEdge, mEdge];
    out.push(add(parent, g, m));
  }
  return out;
}
const tex = (c, rep = 1) => canvasTexture(c, { repeat: [rep, rep] });
function paint(base, seed = 1, { stripes = false, dots = false } = {}) {
  const c = makeCanvas(256, 256), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.035)'; g.beginPath(); g.arc(r() * 256, r() * 256, 20 + r() * 50, 0, 7); g.fill(); }
  if (stripes) for (let x = 0; x < 256; x += 32) { g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(x, 0, 14, 256); }
  if (dots) for (let y = 16; y < 256; y += 32) for (let x = (y / 32) % 2 ? 16 : 0; x < 256; x += 32) { g.fillStyle = 'rgba(255,255,255,0.16)'; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill(); }
  return c;
}
function tiles(a, b, n = 8) {
  const c = makeCanvas(256, 256), g = c.getContext('2d'), s = 256 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 2; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 256); g.moveTo(0, i * s); g.lineTo(256, i * s); g.stroke(); }
  return c;
}
function planks(base = '#b07a4e', seed = 2) {
  const c = makeCanvas(256, 256), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    const off = r() * 256;
    g.fillStyle = `rgba(${r() < 0.5 ? '255,230,200' : '60,30,10'},${0.05 + r() * 0.07})`; g.fillRect(0, y, 256, 32);
    g.fillStyle = 'rgba(50,25,10,0.45)'; g.fillRect(0, y + 30, 256, 2); g.fillRect(off, y, 2, 32);
    for (let k = 0; k < 4; k++) { g.strokeStyle = 'rgba(80,45,20,0.18)'; g.lineWidth = 1.5; g.beginPath(); const yy = y + 6 + r() * 20; g.moveTo(0, yy); for (let x = 0; x <= 256; x += 32) g.lineTo(x, yy + Math.sin(x * 0.05 + k) * 2); g.stroke(); }
  }
  return c;
}
// a framed picture for a wall
function art(kind, w = 256, h = 200) {
  const c = makeCanvas(w, h), g = c.getContext('2d');
  if (kind === 'hills') { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fc6ea'); gr.addColorStop(1, '#f6dfb4'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#6aa85a'; g.beginPath(); g.moveTo(0, h); g.quadraticCurveTo(w * 0.3, h * 0.35, w * 0.6, h * 0.75); g.quadraticCurveTo(w * 0.8, h * 0.5, w, h * 0.7); g.lineTo(w, h); g.fill(); g.fillStyle = '#f7c531'; g.beginPath(); g.arc(w * 0.75, h * 0.28, 22, 0, 7); g.fill(); }
  if (kind === 'family') { g.fillStyle = '#f3e6cf'; g.fillRect(0, 0, w, h); for (const [x, s, col] of [[0.32, 1, '#c2453c'], [0.62, 0.8, '#283d68']]) { g.fillStyle = '#e9b994'; g.beginPath(); g.arc(w * x, h * 0.42, 26 * s, 0, 7); g.fill(); g.fillStyle = col; g.fillRect(w * x - 34 * s, h * 0.6, 68 * s, h * 0.4); g.fillStyle = '#2a1d17'; g.beginPath(); g.arc(w * x - 8 * s, h * 0.41, 3, 0, 7); g.arc(w * x + 8 * s, h * 0.41, 3, 0, 7); g.fill(); } g.font = '700 22px Poppins'; g.fillStyle = '#9a4a3a'; g.textAlign = 'center'; g.fillText('MOM ♥', w / 2, 28); }
  if (kind === 'hustle') { g.fillStyle = '#16161c'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd23f'; g.font = '800 46px Poppins'; g.textAlign = 'center'; g.fillText('HUSTLE', w / 2, h * 0.45); g.font = '600 20px Poppins'; g.fillStyle = '#ffffff'; g.fillText('50 CALLS A DAY', w / 2, h * 0.7); }
  if (kind === 'chart') { g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a1d17'; g.lineWidth = 3; g.beginPath(); g.moveTo(20, h - 20); g.lineTo(20, 20); g.moveTo(20, h - 20); g.lineTo(w - 20, h - 20); g.stroke(); g.strokeStyle = '#d23b32'; g.lineWidth = 6; g.beginPath(); g.moveTo(30, 40); g.lineTo(90, 80); g.lineTo(140, 70); g.lineTo(w - 30, h - 30); g.stroke(); }
  return c;
}

// ------------------------------------------------------------------ props
export function buildKeys(parent) {
  const g = group(parent);
  const metal = toon('#d8c48a'), steel = toon('#c3c9cf');
  add(g, geo.torus(0.022, 0.0035), steel, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  for (const [a, m] of [[0.5, metal], [-0.4, steel]]) {
    const k = group(g, [0, 0, 0], 0); k.rotation.z = a;
    add(k, geo.cyl(0.013, 0.013, 0.004, 18), m, [0, -0.034, 0], { rot: [Math.PI / 2, 0, 0] });
    add(k, new THREE.BoxGeometry(0.011, 0.05, 0.003), m, [0, -0.07, 0]);
    for (let i = 0; i < 3; i++) add(k, new THREE.BoxGeometry(0.006, 0.006, 0.003), m, [0.007, -0.06 - i * 0.011, 0]);
  }
  add(g, rbox(0.03, 0.04, 0.012, 0.005), toon('#e23b4a'), [0, -0.03, 0.008], { rot: [0, 0, -0.2] });
  return g;
}
export function buildNoodleBox(parent) {
  const g = group(parent);
  const c = makeCanvas(256, 128), x = c.getContext('2d');
  x.fillStyle = '#f6f2e8'; x.fillRect(0, 0, 256, 128);
  x.strokeStyle = '#c0392b'; x.lineWidth = 6; x.strokeRect(6, 6, 244, 116);
  x.fillStyle = '#c0392b'; x.beginPath(); x.moveTo(98, 92); x.lineTo(128, 30); x.lineTo(158, 92); x.closePath(); x.fill(); x.fillRect(108, 70, 40, 34);
  x.font = '800 18px Poppins'; x.textAlign = 'center'; x.fillText('NOODLES', 128, 118);
  const m = toon('#ffffff', { map: canvasTexture(c) });
  const body = new THREE.CylinderGeometry(0.085, 0.06, 0.11, 4, 1, true); body.rotateY(Math.PI / 4);
  add(g, body, toon('#ffffff', { map: canvasTexture(c), side: THREE.DoubleSide }), [0, 0.055, 0], { scale: [1.15, 1, 0.9] });
  add(g, new THREE.BoxGeometry(0.084, 0.004, 0.076), toon('#e8e2d4'), [0, 0.002, 0]);
  for (const [px, pz, rx, rz] of [[0, 0.05, -0.9, 0], [0, -0.05, 0.9, 0], [0.06, 0, 0, 0.9], [-0.06, 0, 0, -0.9]]) add(g, new THREE.BoxGeometry(pz ? 0.13 : 0.004, 0.004, pz ? 0.004 : 0.1), m, [px, 0.115, pz], { rot: [rx * 0.5, 0, rz * 0.5] });
  add(g, geo.torus(0.05, 0.002, Math.PI), toon('#9aa2aa'), [0, 0.11, 0], { rot: [0, Math.PI / 2, 0] });
  return g;
}
export function buildNotepad(parent) {
  const g = group(parent);
  const c = makeCanvas(300, 420);
  add(g, rbox(0.15, 0.012, 0.2, 0.004), toon('#c9a86a'), [0, 0, 0]);
  const page = new THREE.MeshToonMaterial({ map: canvasTexture(c) }); page.userData.outlineParameters = { visible: false };
  add(g, new THREE.PlaneGeometry(0.138, 0.185), page, [0, 0.0065, 0.004], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(g, geo.cyl(0.006, 0.006, 0.15, 8), toon('#3a3d45'), [0, 0.008, -0.098], { rot: [0, 0, Math.PI / 2] });
  return { g, canvas: c, page };
}
export function drawList(c, lines, { strike = [], dates = null, fresh = 0 } = {}) {
  const g = c.getContext('2d');
  g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, 300, 420);
  g.strokeStyle = 'rgba(80,120,200,0.35)'; g.lineWidth = 2; for (let y = 70; y < 420; y += 42) { g.beginPath(); g.moveTo(0, y); g.lineTo(300, y); g.stroke(); }
  g.strokeStyle = 'rgba(220,80,80,0.45)'; g.beginPath(); g.moveTo(40, 0); g.lineTo(40, 420); g.stroke();
  g.fillStyle = '#23305e'; g.font = '700 30px Poppins'; g.fillText(dates || 'TO DO', 50, 50);
  lines.forEach((l, i) => {
    const y = 105 + i * 42;
    g.fillStyle = l.hot ? '#c0392b' : '#23305e'; g.font = `${l.hot ? 800 : 600} 28px Poppins`;
    const txt = fresh && i === lines.length - 1 ? l.t.slice(0, Math.ceil(l.t.length * fresh)) : l.t;
    g.fillText(txt, 50, y);
    if (strike.includes(i)) { g.strokeStyle = '#23305e'; g.lineWidth = 3; g.beginPath(); g.moveTo(46, y - 10); g.lineTo(60 + g.measureText(l.t).width, y - 10); g.stroke(); }
    if (l.circle) { g.strokeStyle = '#c0392b'; g.lineWidth = 4; g.beginPath(); g.ellipse(50 + g.measureText(l.t).width / 2, y - 10, g.measureText(l.t).width / 2 + 16, 24, -0.05, 0, 7); g.stroke(); }
  });
}
export function buildPhone(parent, { w = 0.074, h = 0.15 } = {}) {
  const g = group(parent);
  add(g, rbox(w, h, 0.009, 0.008), toon('#1d1f24'), [0, 0, 0]);
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1), fog: false }); m.userData.outlineParameters = { visible: false };
  const s = add(g, new THREE.PlaneGeometry(w * 0.9, h * 0.9), m, [0, 0, 0.0052], { cast: false, receive: false });
  return { g, screen: s, mat: m, w: w * 0.9, h: h * 0.9 };
}
export function buildTentBag(parent) {
  const g = group(parent);
  const m = toon('#e8833a'), d = toon('#2f6f8f');
  add(g, geo.capsule(0.15, 0.5, 18), m, [0, 0, 0], { rot: [0, 0, Math.PI / 2] });
  for (const x of [-0.2, 0.2]) add(g, geo.torus(0.153, 0.012), d, [x, 0, 0], { rot: [0, Math.PI / 2, 0] });
  add(g, geo.torus(0.2, 0.014, Math.PI), d, [0, 0.1, 0], { scale: [1.1, 1, 1] });
  return g;
}
export function buildHeadset(parent, R = [0.098, 0.116, 0.104]) {
  const g = group(parent);
  const m = toon('#24262c'), pad = toon('#3c4048');
  add(g, geo.torus(R[0] * 1.12, 0.009, Math.PI), m, [0, 0.095, 0], { scale: [1, 1.12, 1] });
  for (const s of [-1, 1]) add(g, geo.cyl(0.038, 0.038, 0.03, 18), pad, [s * R[0] * 1.12, 0.09, 0], { rot: [0, 0, Math.PI / 2] });
  add(g, geo.tube([[-R[0] * 1.15, 0.08, 0.01], [-0.09, 0.03, 0.07], [-0.04, 0.0, 0.11]], 0.005), m, [0, 0, 0]);
  add(g, SPH, toon('#111'), [-0.035, 0.0, 0.112], { scale: [0.012, 0.012, 0.012] });
  return g;
}

// ------------------------------------------------------------------ the house
// Rooms (inner faces): living room x -4.34..-0.06, z 8.26..12.44 | kitchen x -4.34..-0.06, z 12.56..14.94
// bedroom x 0.06..4.34, z 8.26..12.44. Back door at x -2.0 on the yard facade; the kitchen doorway
// straight behind it at z 12.5, so the yard looks through both doors to the fridge.
export const HOUSE = { x0: -4.5, x1: 4.5, z0: 8.1, z1: 15.1, wt: 0.16, H: 2.75, door: { x: -2.0, w: 1.0, h: 2.12 }, kdoor: { x: -2.0, w: 0.92, h: 2.12, z: 12.5 }, bwin: { x: 2.25, w: 1.25, y0: 0.88, y1: 2.08 }, lwin: { x: -3.65, w: 1.0, y0: 0.95, y1: 2.0 } };
export function buildHome(W) {
  const Hs = HOUSE, g = group(W);
  const sid = toon('#ffffff', { map: canvasTexture(sidingTexture('#c9d9e8'), { repeat: [1 / 2.2, 1 / 2.2] }) });
  const trim = toon('#f4f1ea');
  const cream = toon('#ffffff', { map: tex(paint('#efe2c8', 3, { stripes: true }), 0.6) });
  const mint = toon('#ffffff', { map: tex(paint('#cfe6d8', 5), 0.6) });
  const blue = toon('#ffffff', { map: tex(paint('#b8c6e6', 7, { dots: true }), 0.6) });
  const edge = toon('#e8e0d2');
  const T = Hs.wt, z0 = Hs.z0, z1 = Hs.z1, x0 = Hs.x0, x1 = Hs.x1, HH = Hs.H;
  // yard facade (outer face toward -z): back door, living window, bedroom window
  const D = Hs.door, BW = Hs.bwin, LW = Hs.lwin;
  wall(g, 'x', z0 + T / 2, x0, 0, T, HH, [{ c: D.x, w: D.w, y0: 0, y1: D.h }, { c: LW.x, w: LW.w, y0: LW.y0, y1: LW.y1 }], [sid, cream, edge]);
  wall(g, 'x', z0 + T / 2, 0, x1, T, HH, [{ c: BW.x, w: BW.w, y0: BW.y0, y1: BW.y1 }], [sid, blue, edge]);
  // back facade and the side walls
  wall(g, 'x', z1 - T / 2, x0, 0, T, HH, [{ c: -3.4, w: 0.9, y0: 1.15, y1: 1.95 }], [mint, sid, edge]);
  wall(g, 'x', z1 - T / 2, 0, x1, T, HH, [], [blue, sid, edge]);
  wall(g, 'z', x0 + T / 2, z0, 12.5, T, HH, [], [sid, cream, edge]);
  wall(g, 'z', x0 + T / 2, 12.5, z1, T, HH, [], [sid, mint, edge]);
  wall(g, 'z', x1 - T / 2, z0, z1, T, HH, [], [blue, sid, edge]);
  // inner walls: living | kitchen (the doorway), living | bedroom, bedroom | back room
  const KD = Hs.kdoor;
  wall(g, 'x', KD.z, x0 + T, 0, 0.12, HH, [{ c: KD.x, w: KD.w, y0: 0, y1: KD.h }], [cream, mint, edge]);
  wall(g, 'z', 0, z0 + T, z1 - T, 0.12, HH, [], [cream, blue, edge]);
  wall(g, 'x', 12.5, 0.06, x1 - T, 0.12, HH, [], [blue, blue, edge]);
  // floors and ceiling
  const wood = toon('#ffffff', { map: tex(planks('#b9855a', 2), 1 / 1.6), outline: false });
  const woodB = toon('#ffffff', { map: tex(planks('#9c7b62', 4), 1 / 1.6), outline: false });
  const tile = toon('#ffffff', { map: tex(tiles('#e9e4da', '#c9d7cf', 8), 1 / 2), outline: false });
  const fl = (x, z, w, d, m) => { const pg = new THREE.PlaneGeometry(w, d); pg.rotateX(-Math.PI / 2); pg.translate(x, 0.012, z); worldUV(pg, 1); return add(g, pg, m, [0, 0, 0], { cast: false }); };
  fl(-2.2, 10.38, 4.3, 4.3, wood); fl(-2.2, 13.75, 4.3, 2.5, tile); fl(2.2, 10.38, 4.3, 4.3, woodB); fl(2.2, 13.75, 4.3, 2.5, woodB);
  const ceil = new THREE.PlaneGeometry(x1 - x0, z1 - z0); ceil.rotateX(Math.PI / 2); ceil.translate(0, HH, (z0 + z1) / 2);
  add(g, ceil, toon('#f3efe6', { outline: false }), [0, 0, 0], { cast: true });
  // roof: a gable over the yard facade, a slab under it so the sun can't leak in at the eaves
  add(g, new THREE.BoxGeometry(x1 - x0 + 0.1, 0.14, z1 - z0 + 0.1), toon('#e8e0d2'), [0, HH + 0.07, (z0 + z1) / 2]);
  const ov = 0.35, rh = 2.3, w = x1 - x0, d = z1 - z0;
  const tri = new THREE.Shape(); tri.moveTo(-w / 2 - ov, 0); tri.lineTo(w / 2 + ov, 0); tri.lineTo(0, rh); tri.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(tri, { depth: d + ov * 2, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
  roofGeo.translate(0, 0, -(d + ov * 2) / 2);
  add(g, roofGeo, toon('#5b4636'), [0, HH + 0.14, (z0 + z1) / 2]);
  const gable = new THREE.Shape(); gable.moveTo(-w / 2, 0); gable.lineTo(w / 2, 0); gable.lineTo(0, rh * 0.94); gable.closePath();
  const gg = new THREE.ExtrudeGeometry(gable, { depth: 0.05, bevelEnabled: false });
  add(g, gg, sid, [0, HH + 0.14, z0 - 0.02]);
  add(g, geo.cyl(0.32, 0.32, 0.06, 28), trim, [0, HH + 0.95, z0 - 0.03], { rot: [Math.PI / 2, 0, 0] });
  add(g, geo.cyl(0.25, 0.25, 0.07, 28), toon('#7fb3d8', { outline: false }), [0, HH + 0.95, z0 - 0.03], { rot: [Math.PI / 2, 0, 0] });
  add(g, rbox(0.7, 2.2, 0.7, 0.02), toon('#a54f3b'), [2.6, HH + 1.6, 13.4]);
  // door and window trims on the yard face
  const frame = (x, y0, y1, ww, z, out = -1) => {
    add(g, rbox(0.1, y1 - y0 + 0.1, T + 0.06, 0.015), trim, [x - ww / 2 - 0.05, (y0 + y1) / 2 + 0.02, z]);
    add(g, rbox(0.1, y1 - y0 + 0.1, T + 0.06, 0.015), trim, [x + ww / 2 + 0.05, (y0 + y1) / 2 + 0.02, z]);
    add(g, rbox(ww + 0.3, 0.1, T + 0.06, 0.015), trim, [x, y1 + 0.05, z]);
    if (y0 > 0.1) add(g, rbox(ww + 0.36, 0.06, T + 0.16, 0.015), trim, [x, y0 - 0.03, z + out * 0.04]);
  };
  frame(D.x, 0, D.h, D.w, z0 + T / 2); frame(LW.x, LW.y0, LW.y1, LW.w, z0 + T / 2); frame(BW.x, BW.y0, BW.y1, BW.w, z0 + T / 2);
  frame(KD.x, 0, KD.h, KD.w, KD.z);
  // living-room window: a cross of glazing bars (its shadow falls on the floor)
  add(g, new THREE.BoxGeometry(0.04, LW.y1 - LW.y0, 0.04), trim, [LW.x, (LW.y0 + LW.y1) / 2, z0 + T / 2]);
  add(g, new THREE.BoxGeometry(LW.w, 0.04, 0.04), trim, [LW.x, (LW.y0 + LW.y1) / 2, z0 + T / 2]);
  // back door: hinged on its left jamb (seen from the yard), opens into the living room
  const door = group(g, [D.x + D.w / 2 - 0.02, 0, z0 + T]);
  add(door, rbox(D.w - 0.04, D.h - 0.02, 0.05, 0.015), toon('#7a4d33'), [-(D.w - 0.04) / 2, D.h / 2, 0.03]);
  for (const y of [0.55, 1.45]) add(door, rbox(D.w - 0.3, 0.6, 0.02, 0.01), toon('#6c432c'), [-(D.w - 0.04) / 2, y, 0.06]);
  add(door, SPH, toon('#d8b04a'), [-(D.w - 0.04) + 0.09, 1.02, 0.09], { scale: [0.035, 0.035, 0.035] });
  add(g, rbox(1.2, 0.05, 0.7, 0.01), toon('#9a7b5a'), [D.x, 0.025, z0 - 0.4]);   // doormat
  // patio: pavers from the back door into the yard, and the back step YOU sits on
  const pav = toon('#ffffff', { map: tex(tiles('#cfc6b6', '#bdb3a2', 6), 1 / 1.8), outline: false });
  const pg = new THREE.PlaneGeometry(6.4, 2.6); pg.rotateX(-Math.PI / 2); pg.translate(-1.4, 0.02, 6.75); worldUV(pg, 1);
  add(g, pg, pav, [0, 0, 0], { cast: false });
  add(g, rbox(1.6, 0.2, 0.45, 0.03), toon('#c8b49a'), [D.x, 0.1, z0 - 0.24]);
  // outdoor wall lamp by the back door
  add(g, rbox(0.14, 0.24, 0.1, 0.02), toon('#2b2d33'), [D.x + 0.85, 2.15, z0 - 0.06]);
  const porchBulb = add(g, SPH, lit('#ffe7b0', 1.6), [D.x + 0.85, 2.13, z0 - 0.13], { scale: [0.05, 0.07, 0.04], cast: false });

  // ---- living room
  const LR = group(g);
  const sofaM = toon('#d0694c'), sofaD = toon('#b85a40');
  const sofa = group(LR, [-3.85, 0, 10.5], Math.PI / 2);   // against the left wall, facing +x
  add(sofa, rbox(2.0, 0.42, 0.85, 0.06), sofaD, [0, 0.21, 0]);
  add(sofa, rbox(2.0, 0.55, 0.2, 0.08), sofaM, [0, 0.66, -0.34]);
  for (const s of [-1, 1]) add(sofa, rbox(0.2, 0.62, 0.85, 0.08), sofaM, [s * 0.95, 0.4, 0]);
  const cushions = [-0.45, 0.45].map((x) => add(sofa, rbox(0.86, 0.16, 0.66, 0.06), sofaM, [x, 0.5, 0.06]));
  const pillows = [[-0.7, '#f4d35e'], [0.72, '#4f8fbf']].map(([x, c]) => add(sofa, rbox(0.36, 0.34, 0.12, 0.06), toon(c), [x, 0.72, -0.2], { rot: [-0.2, 0, x * 0.2] }));
  add(LR, rbox(1.0, 0.38, 0.55, 0.03), toon('#8a5a3a'), [-2.85, 0.19, 10.5]);   // coffee table
  add(LR, rbox(0.25, 0.1, 0.18, 0.02), toon('#3b6fa0'), [-2.95, 0.43, 10.35]);   // a book
  add(LR, geo.cyl(0.05, 0.04, 0.1, 16), toon('#f2f2ee'), [-2.7, 0.43, 10.6]);   // mug
  const rug = new THREE.CircleGeometry(1.25, 48); rug.rotateX(-Math.PI / 2);
  add(LR, rug, toon('#ffffff', { map: tex(paint('#d9a25a', 9, { stripes: true }), 1), outline: false }), [-2.85, 0.018, 10.5], { scale: [1.2, 1, 0.9], cast: false });
  add(LR, rbox(1.3, 0.75, 0.06, 0.02), toon('#1f2228'), [-0.13, 1.3, 10.5], { rot: [0, -Math.PI / 2, 0] });   // TV
  add(LR, rbox(1.2, 0.5, 0.4, 0.02), toon('#6b4a35'), [-0.3, 0.25, 10.5]);
  const lamp = group(LR, [-4.0, 0, 12.05]);
  add(lamp, geo.cyl(0.15, 0.17, 0.04, 20), toon('#2b2d33'), [0, 0.02, 0]);
  add(lamp, geo.cyl(0.015, 0.015, 1.5, 8), toon('#2b2d33'), [0, 0.77, 0]);
  add(lamp, geo.cyl(0.16, 0.24, 0.3, 24, true), toon('#f3dfb8', { side: THREE.DoubleSide, emissive: '#ffcf8a', emissiveIntensity: 0.25 }), [0, 1.6, 0]);
  for (const [x, z, kind] of [[-4.33, 9.6, 'hills'], [-4.33, 11.4, 'family']]) {
    const p = group(LR, [x + 0.02, 1.65, z], Math.PI / 2);
    add(p, rbox(0.56, 0.46, 0.03, 0.01), toon('#5a3a28'), [0, 0, 0]);
    add(p, new THREE.PlaneGeometry(0.48, 0.38), toon('#ffffff', { map: canvasTexture(art(kind)), outline: false }), [0, 0, 0.017], { cast: false });
  }
  buildPlant(LR, [-0.45, 0, 8.6], 'monstera', 1.6, 3);
  buildPlant(LR, [-4.05, 0, 8.6], 'fern', 1.4, 5);
  // the doorway's threshold strip
  add(LR, new THREE.BoxGeometry(KD.w, 0.01, 0.14), toon('#8a6a48'), [KD.x, 0.018, KD.z]);

  // ---- kitchen
  const KT = group(g);
  const cab = toon('#5f8f8a'), top = toon('#e9e4da'), cabD = toon('#4f7d78');
  // counters along the back wall either side of the fridge, and along the left wall
  for (const [x, w] of [[-3.45, 1.7], [-0.75, 1.3]]) {
    add(KT, rbox(w, 0.86, 0.62, 0.02), cab, [x, 0.43, 14.6]);
    add(KT, rbox(w + 0.04, 0.05, 0.66, 0.01), top, [x, 0.885, 14.6]);
    add(KT, rbox(w, 0.7, 0.36, 0.02), cabD, [x, 2.0, 14.75]);
    for (let i = 0; i < Math.round(w / 0.45); i++) add(KT, rbox(0.03, 0.12, 0.03, 0.01), toon('#c9ced3'), [x - w / 2 + 0.22 + i * 0.45, 0.72, 14.27]);
  }
  add(KT, rbox(0.5, 0.02, 0.4, 0.01), toon('#c9ced3'), [-3.4, 0.91, 14.6]);   // sink
  add(KT, geo.tube([[-3.4, 0.9, 14.82], [-3.4, 1.18, 14.82], [-3.4, 1.2, 14.65]], 0.016), toon('#c9ced3'), [0, 0, 0]);
  for (const [x, z] of [[-0.95, 14.5], [-0.55, 14.5], [-0.95, 14.75], [-0.55, 14.75]]) add(KT, geo.torus(0.09, 0.012), toon('#2b2d33'), [x, 0.915, z], { rot: [Math.PI / 2, 0, 0] });   // hob rings
  add(KT, rbox(0.25, 0.25, 0.25, 0.04), toon('#d23b32'), [-0.8, 1.04, 14.62]);   // a kettle-ish pot
  add(KT, geo.cyl(0.12, 0.12, 0.32, 20), toon('#3f6f8f'), [-3.9, 1.06, 14.6]);
  const tiles2 = toon('#ffffff', { map: tex(tiles('#f2efe8', '#dfe9e4', 6), 1 / 0.9), outline: false });
  const bs = new THREE.PlaneGeometry(4.2, 0.7); bs.translate(-2.2, 1.27, 14.93); worldUV(bs, 1);
  add(KT, bs, tiles2, [0, 0, 0], { cast: false });
  // ceiling lamp
  add(KT, geo.cyl(0.006, 0.006, 0.45, 6), toon('#2b2d33'), [-2.2, HH - 0.23, 13.6]);
  add(KT, new THREE.ConeGeometry(0.22, 0.2, 24, 1, true), toon('#2f6f8f', { side: THREE.DoubleSide }), [-2.2, HH - 0.52, 13.6]);
  const kBulb = add(KT, SPH, lit('#fff1cc', 2.0), [-2.2, HH - 0.6, 13.6], { scale: [0.06, 0.06, 0.06], cast: false });
  // the fridge: on the back wall, centred on the doorway axis, door hinged on the +x side (seen from the room, its left)
  const fridge = buildFridge(KT, [-2.0, 0, 14.92], Math.PI);

  // ---- bedroom
  const BR = group(g);
  const bed = group(BR, [0.06, 0, 9.95]);   // head against the inner wall (x = 0), the bed runs along +x
  add(bed, rbox(0.08, 1.05, 1.5, 0.03), toon('#6b4a35'), [0.04, 0.525, 0]);   // headboard
  add(bed, rbox(2.05, 0.3, 1.45, 0.03), toon('#6b4a35'), [1.08, 0.2, 0]);
  add(bed, rbox(2.0, 0.2, 1.4, 0.08), toon('#f2efe8'), [1.08, 0.45, 0]);   // mattress (top at 0.55)
  const pillow = add(bed, rbox(0.42, 0.14, 0.72, 0.07), toon('#ffffff'), [0.33, 0.6, 0]);
  const blanket = add(bed, rbox(1.45, 0.12, 1.46, 0.06), toon('#ffffff', { map: tex(paint('#5b74b8', 11, { stripes: true }), 0.8) }), [1.33, 0.59, 0]);
  const stand = group(BR, [0.36, 0, 8.72]);
  add(stand, rbox(0.5, 0.52, 0.4, 0.02), toon('#8a5a3a'), [0, 0.26, 0]);
  add(stand, rbox(0.04, 0.03, 0.02, 0.005), toon('#c9ced3'), [0, 0.38, 0.205]);
  const bLamp = group(stand, [-0.12, 0.52, 0.02]);
  add(bLamp, geo.cyl(0.06, 0.08, 0.04, 18), toon('#e9c46a'), [0, 0.02, 0]);
  add(bLamp, geo.cyl(0.012, 0.012, 0.22, 8), toon('#e9c46a'), [0, 0.13, 0]);
  const bShade = add(bLamp, geo.cyl(0.09, 0.13, 0.16, 24, true), toon('#f6e7c6', { side: THREE.DoubleSide, emissive: '#ffcf8a', emissiveIntensity: 0 }), [0, 0.3, 0]);
  const clockC = makeCanvas(160, 80);
  const clockMat = new THREE.MeshBasicMaterial({ map: canvasTexture(clockC), fog: false }); clockMat.userData.outlineParameters = { visible: false };
  add(stand, rbox(0.16, 0.08, 0.06, 0.015), toon('#2b2d33'), [0.12, 0.56, 0.02]);
  add(stand, new THREE.PlaneGeometry(0.14, 0.065), clockMat, [0.12, 0.56, 0.051], { cast: false });
  const chair = group(BR, [0.95, 0, 11.45], Math.PI);   // Holmes's bedside chair, facing the bed (-z)
  add(chair, rbox(0.5, 0.06, 0.48, 0.02), toon('#7a4d33'), [0, 0.45, 0]);
  add(chair, rbox(0.5, 0.55, 0.05, 0.02), toon('#7a4d33'), [0, 0.75, -0.23]);
  for (const sx of [-0.21, 0.21]) for (const sz of [-0.19, 0.19]) add(chair, geo.cyl(0.018, 0.018, 0.45, 8), toon('#5a3a28'), [sx, 0.225, sz]);
  add(BR, rbox(0.65, 2.0, 1.3, 0.02), toon('#a98a6a'), [4.0, 1.0, 11.6]);   // wardrobe
  add(BR, rbox(0.02, 1.8, 0.01, 0.005), toon('#5a3a28'), [3.67, 1.0, 11.6]);
  const rug2 = new THREE.PlaneGeometry(1.6, 1.1); rug2.rotateX(-Math.PI / 2);
  add(BR, rug2, toon('#ffffff', { map: tex(paint('#c97b8f', 13, { dots: true }), 1), outline: false }), [2.6, 0.018, 9.9], { cast: false });
  // curtains either side of the window
  const curt = toon('#f2e6c8', { side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    const cg = new THREE.PlaneGeometry(0.42, 1.5, 12, 1);
    const p = cg.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * 0.025);
    cg.computeVertexNormals();
    add(BR, cg, curt, [BW.x + s * (BW.w / 2 + 0.2), 1.48, z0 + T + 0.05], { cast: true });
  }
  add(BR, geo.cyl(0.012, 0.012, BW.w + 1.0, 8), toon('#5a3a28'), [BW.x, 2.25, z0 + T + 0.06], { rot: [0, 0, Math.PI / 2] });
  const hat = add(BR, rbox(0.3, 0.03, 0.3, 0.01), toon('#5a3a28'), [3.9, 2.02, 11.6]);
  void hat;
  return { g, door, fridge, sofa, cushions, pillows, bed, pillow, blanket, stand, bShade, chair, clock: { canvas: clockC, mat: clockMat }, kBulb, porchBulb };
}

// The fridge: an open box you can see into, a door on a hinge, shelves, a light, the keys and the noodles.
// Local frame: front faces +z, the hinge on the -x side, floor at y = 0. Placed with its back at `pos`.
export function buildFridge(parent, pos, rotY) {
  const g = group(parent, pos, rotY);
  const W = 0.8, H = 1.86, D = 0.72, t = 0.05, TOP = H - 0.08;
  const outer = toon('#eef1f3'), inner = toon('#ffffff', { emissive: '#dff1ff', emissiveIntensity: 0 });
  const body = group(g, [0, 0, 0.02]);
  add(body, new THREE.BoxGeometry(W, H, t), outer, [0, H / 2, t / 2]);   // back
  for (const s of [-1, 1]) add(body, new THREE.BoxGeometry(t, H, D), outer, [s * (W / 2 - t / 2), H / 2, D / 2]);
  add(body, new THREE.BoxGeometry(W, H - TOP, D), outer, [0, (H + TOP) / 2, D / 2]);
  add(body, new THREE.BoxGeometry(W, 0.1, D), outer, [0, 0.05, D / 2]);
  // inner liner (it glows a little when the light is on), shelves (the freezer is a drawer below: the top stays open)
  add(body, new THREE.BoxGeometry(W - 2 * t, TOP - 0.1, 0.01), inner, [0, 0.1 + (TOP - 0.1) / 2, t + 0.006]);
  for (const s of [-1, 1]) add(body, new THREE.BoxGeometry(0.01, TOP - 0.1, D - t), inner, [s * (W / 2 - t - 0.006), 0.1 + (TOP - 0.1) / 2, t + (D - t) / 2]);
  add(body, new THREE.BoxGeometry(W - 2 * t, 0.01, D - t), inner, [0, TOP - 0.006, t + (D - t) / 2]);
  const shelfM = toon('#d9eef8');
  for (const y of [0.45, 0.82, 1.2]) add(body, new THREE.BoxGeometry(W - 2 * t - 0.02, 0.015, D - t - 0.06), shelfM, [0, y, t + (D - t) / 2 - 0.02]);
  add(body, rbox(0.2, 0.025, 0.02, 0.008), toon('#9aa2aa'), [0, TOP - 0.1, D - 0.11]);
  add(body, rbox(W - 2 * t - 0.04, 0.18, D - t - 0.1, 0.02), toon('#cfe8d8'), [0, 0.2, t + (D - t) / 2 - 0.03]);   // crisper
  // contents
  add(body, rbox(0.09, 0.2, 0.09, 0.01), toon('#f4f4f1'), [0.24, 0.56, 0.3]);   // milk
  add(body, rbox(0.09, 0.05, 0.09, 0.01), toon('#3f6f8f'), [0.24, 0.68, 0.3]);
  add(body, geo.cyl(0.05, 0.05, 0.12, 16), toon('#e76f51'), [-0.25, 0.53, 0.25]);   // a jar
  add(body, SPH, toon('#d23b32'), [-0.05, 0.5, 0.48], { scale: [0.045, 0.045, 0.045] });   // an apple
  add(body, geo.cyl(0.03, 0.03, 0.22, 12), toon('#6a994e'), [0.24, 1.32, 0.2]);   // a bottle
  add(body, rbox(0.16, 0.08, 0.12, 0.02), toon('#f4d35e'), [-0.22, 1.25, 0.16]);   // cheese
  const keysAt = [-0.12, 1.222, 0.56];   // keys on the top shelf, right by the front edge
  const noodleAt = [0.15, 1.215, 0.46];
  // the light, in the ceiling of the cabinet
  const bulb = add(body, SPH, lit('#eaf6ff', 0.4), [0, TOP - 0.03, 0.5], { scale: [0.05, 0.025, 0.05], cast: false });
  // door: pivot at the front-left corner (local -x)
  const door = group(g, [-W / 2, 0, D + 0.02]);
  add(door, new THREE.BoxGeometry(W, H - 0.04, 0.06), outer, [W / 2, (H - 0.04) / 2 + 0.02, 0.03]);
  add(door, rbox(0.03, 0.5, 0.04, 0.01), toon('#c9ced3'), [W - 0.08, 1.15, 0.08]);   // handle
  for (const y of [0.35, 0.75, 1.15, 1.5]) add(door, new THREE.BoxGeometry(W - 0.12, 0.07, 0.08), toon('#d9eef8'), [W / 2, y, -0.04]);
  add(door, geo.cyl(0.03, 0.03, 0.2, 12), toon('#f4d35e'), [0.25, 0.47, -0.05]);
  add(door, geo.cyl(0.035, 0.035, 0.24, 12), toon('#2a9d8f'), [0.5, 0.5, -0.05]);
  add(door, geo.cyl(0.03, 0.03, 0.14, 12), toon('#e76f51'), [0.35, 1.25, -0.05]);
  const magnet = makeCanvas(128, 128), mx = magnet.getContext('2d'); mx.fillStyle = '#fbf8ef'; mx.fillRect(0, 0, 128, 128); mx.fillStyle = '#c0392b'; mx.font = '700 22px Poppins'; mx.fillText('BUY:', 10, 30); mx.fillStyle = '#23305e'; mx.fillText('milk', 10, 62); mx.fillText('eggs', 10, 92);
  add(door, new THREE.PlaneGeometry(0.14, 0.14), toon('#ffffff', { map: canvasTexture(magnet), outline: false }), [0.3, 1.45, 0.061], { rot: [0, 0, 0.06], cast: false });
  const setDoor = (a) => { door.rotation.y = -a; };
  return { g, body, door, setDoor, bulb, inner, keysAt, noodleAt, W, H, D };
}

// ------------------------------------------------------------------ the scammer's flat
// A small closed room at `at`: desk and monitors on the north wall (-z), his sofa under a wall clock
// on the south wall, a window with blinds on the west wall, a bulb on a cord.
export function buildScamRoom(parent, at = [200, 0, 0]) {
  const g = group(parent, at);
  const X = 2.4, Z = 2.2, HH = 2.6, T = 0.14;
  const wallM = toon('#ffffff', { map: tex(paint('#8a8496', 21, { stripes: true }), 0.6) });
  const outM = toon('#9a948a'), edge = toon('#6f6a78');
  wall(g, 'x', -Z - T / 2, -X - T, X + T, T, HH, [], [outM, wallM, edge]);
  wall(g, 'x', Z + T / 2, -X - T, X + T, T, HH, [], [wallM, outM, edge]);
  wall(g, 'z', -X - T / 2, -Z, Z, T, HH, [{ c: -0.6, w: 1.3, y0: 0.9, y1: 2.05 }], [outM, wallM, edge]);
  wall(g, 'z', X + T / 2, -Z, Z, T, HH, [], [wallM, outM, edge]);
  const fl = new THREE.PlaneGeometry(2 * X + 0.4, 2 * Z + 0.4); fl.rotateX(-Math.PI / 2); worldUV(fl, 1);
  add(g, fl, toon('#ffffff', { map: tex(planks('#6e5a4a', 6), 1 / 1.6), outline: false }), [0, 0.01, 0], { cast: false });
  add(g, new THREE.BoxGeometry(2 * X + 0.5, 0.12, 2 * Z + 0.5), toon('#7a7480'), [0, HH + 0.06, 0]);
  add(g, rbox(0.9, 2.02, 0.05, 0.02), toon('#5a4a3a'), [X - 0.02, 1.02, 1.2], { rot: [0, Math.PI / 2, 0] });   // shut door
  // the outside beyond the window: a bright wall of the next building, and grass, so the window reads as day
  add(g, new THREE.PlaneGeometry(10, 8), toon('#d9c7a0'), [-X - 4.5, 2.5, 0], { rot: [0, Math.PI / 2, 0], cast: false });
  // blinds: slats you can tilt; they cut the sun into stripes
  const slats = [];
  for (let i = 0; i < 14; i++) { const s = add(g, new THREE.BoxGeometry(0.075, 0.006, 1.3), toon('#efe9dc'), [-X - 0.05, 0.95 + i * 0.078, -0.6]); slats.push(s); }
  add(g, new THREE.BoxGeometry(0.08, 0.06, 1.36), toon('#efe9dc'), [-X, 2.08, -0.6]);
  // desk + monitors
  const desk = group(g, [0, 0, -Z + 0.45]);
  add(desk, rbox(1.8, 0.05, 0.8, 0.01), toon('#3a3d45'), [0, 0.75, 0]);
  for (const sx of [-0.85, 0.85]) for (const sz of [-0.35, 0.35]) add(desk, new THREE.BoxGeometry(0.05, 0.75, 0.05), toon('#2b2d33'), [sx, 0.375, sz]);
  const screens = [];
  for (const [x, a] of [[-0.38, 0.22], [0.38, -0.22]]) {
    const m = group(desk, [x, 0.78, -0.18], a);
    add(m, geo.cyl(0.02, 0.02, 0.22, 8), toon('#2b2d33'), [0, 0.11, -0.05]);
    add(m, rbox(0.2, 0.02, 0.14, 0.01), toon('#2b2d33'), [0, 0.01, -0.05]);
    add(m, rbox(0.66, 0.42, 0.04, 0.015), toon('#1d1f24'), [0, 0.42, 0]);
    const c = makeCanvas(330, 210);
    const mat = new THREE.MeshBasicMaterial({ map: canvasTexture(c), fog: false }); mat.userData.outlineParameters = { visible: false };
    const scr = add(m, new THREE.PlaneGeometry(0.6, 0.37), mat, [0, 0.42, 0.021], { cast: false });
    screens.push({ g: m, c, mat, scr });
  }
  add(desk, rbox(0.5, 0.025, 0.16, 0.01), toon('#24262c'), [0, 0.79, 0.12]);   // keyboard
  for (const [x, c] of [[0.7, '#3aa655'], [0.62, '#d23b32'], [-0.75, '#3aa655']]) add(desk, geo.cyl(0.03, 0.03, 0.12, 12), toon(c), [x, 0.84, 0.2]);   // cans
  add(desk, rbox(0.45, 0.05, 0.45, 0.01), toon('#e9c46a'), [-0.6, 0.805, 0.2], { rot: [0, 0.3, 0] });   // pizza box
  // office chair (turns)
  const chair = group(g, [0, 0, -Z + 1.25]);
  const seat = group(chair, [0, 0, 0]);
  add(seat, rbox(0.52, 0.08, 0.5, 0.03), toon('#2b2d33'), [0, 0.47, 0]);
  add(seat, rbox(0.5, 0.62, 0.07, 0.04), toon('#2b2d33'), [0, 0.86, 0.26], { rot: [0.12, 0, 0] });
  add(chair, geo.cyl(0.03, 0.03, 0.4, 10), toon('#c9ced3'), [0, 0.24, 0]);
  for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; add(chair, new THREE.BoxGeometry(0.04, 0.03, 0.3), toon('#2b2d33'), [Math.sin(a) * 0.14, 0.05, Math.cos(a) * 0.14], { rot: [0, a, 0] }); }
  // his sofa on the south wall, under the clock
  const sofaM = toon('#5d6a8a'), sofaD = toon('#4d5878');
  const sofa = group(g, [0.3, 0, Z - 0.45], Math.PI);
  add(sofa, rbox(1.9, 0.42, 0.8, 0.06), sofaD, [0, 0.21, 0]);
  add(sofa, rbox(1.9, 0.5, 0.2, 0.08), sofaM, [0, 0.64, -0.31]);
  for (const s of [-1, 1]) add(sofa, rbox(0.2, 0.58, 0.8, 0.08), sofaM, [s * 0.9, 0.38, 0]);
  const cushions = [-0.42, 0.42].map((x) => add(sofa, rbox(0.82, 0.15, 0.6, 0.06), sofaM, [x, 0.49, 0.06]));
  // wall clock (hands turn about the wall normal)
  const clk = group(g, [0.3, 1.95, Z - 0.02], Math.PI);
  const cc = makeCanvas(256, 256), cx = cc.getContext('2d');
  cx.fillStyle = '#fbf8ef'; cx.beginPath(); cx.arc(128, 128, 124, 0, 7); cx.fill(); cx.strokeStyle = '#2a1d17'; cx.lineWidth = 10; cx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; cx.lineWidth = i % 3 ? 4 : 9; cx.beginPath(); cx.moveTo(128 + Math.sin(a) * 100, 128 - Math.cos(a) * 100); cx.lineTo(128 + Math.sin(a) * 115, 128 - Math.cos(a) * 115); cx.stroke(); }
  add(clk, geo.cyl(0.24, 0.24, 0.04, 40), toon('#2b2d33'), [0, 0, 0.02], { rot: [Math.PI / 2, 0, 0] });
  add(clk, new THREE.CircleGeometry(0.22, 40), new THREE.MeshToonMaterial({ map: canvasTexture(cc) }), [0, 0, 0.041], { cast: false });
  const hand = (len, w) => { const p = group(clk, [0, 0, 0.05]); add(p, new THREE.BoxGeometry(w, len, 0.008), toon('#2a1d17'), [0, len / 2 - 0.02, 0]); return p; };
  const hMin = hand(0.18, 0.016), hHour = hand(0.12, 0.024);
  // posters
  for (const [x, z, ry, kind] of [[-1.3, -Z + 0.01, 0, 'hustle'], [X - 0.01, -0.9, -Math.PI / 2, 'chart']]) {
    const p = group(g, [x, 1.7, z], ry);
    add(p, new THREE.PlaneGeometry(0.7, 0.55), toon('#ffffff', { map: canvasTexture(art(kind, 256, 200)), outline: false }), [0, 0, 0.01], { cast: false });
  }
  // the bulb on its cord
  const cord = group(g, [0.2, HH, 0.1]);
  add(cord, geo.cyl(0.005, 0.005, 0.7, 6), toon('#1d1f24'), [0, -0.35, 0]);
  const bulb = add(cord, SPH, lit('#ffe2a8', 1.5), [0, -0.75, 0], { scale: [0.055, 0.075, 0.055], cast: false });
  return { g, at, screens, chair, seat, sofa, cushions, clock: { hMin, hHour }, slats, bulb, cord, desk, X, Z };
}

// ------------------------------------------------------------------ icons
export function iconTexture2(kind) {
  const c = makeCanvas(256, 256), g = c.getContext('2d');
  const ink = '#2a1d17';
  g.lineJoin = 'round'; g.lineCap = 'round';
  const fillStroke = (fill, lw = 10) => { g.fillStyle = fill; g.strokeStyle = ink; g.lineWidth = lw; g.fill(); g.stroke(); };
  const keyGlyph = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); g.rotate(-0.6); g.beginPath(); g.arc(0, 0, 26, 0, 7); g.moveTo(26, -7); g.lineTo(98, -7); g.lineTo(98, 7); g.lineTo(88, 7); g.lineTo(88, 22); g.lineTo(76, 22); g.lineTo(76, 7); g.lineTo(64, 7); g.lineTo(64, 18); g.lineTo(54, 18); g.lineTo(54, 7); g.lineTo(26, 7); fillStroke('#f2c94c', 7); g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fillStyle = '#fff'; g.fill(); g.stroke(); g.restore(); };
  const bubble = () => { g.beginPath(); g.ellipse(128, 108, 112, 88, 0, 0, Math.PI * 2); fillStroke('#ffffff', 9); for (const [x, y, r] of [[70, 212, 14], [44, 240, 8]]) { g.beginPath(); g.arc(x, y, r, 0, 7); fillStroke('#ffffff', 7); } };
  if (kind === 'kbubble') { bubble(); keyGlyph(92, 128, 1.15); }
  if (kind === 'fbubble') { bubble(); g.beginPath(); g.roundRect(70, 40, 70, 130, 10); fillStroke('#eef1f3', 7); g.beginPath(); g.moveTo(70, 85); g.lineTo(140, 85); g.stroke(); keyGlyph(150, 120, 0.8); }
  if (kind === 'q' || kind === 'bang') { g.font = '800 200px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.strokeStyle = ink; const s = kind === 'q' ? '?' : '!'; g.strokeText(s, 128, 138); g.fillStyle = kind === 'q' ? '#ffd166' : '#ef476f'; g.fillText(s, 128, 138); }
  if (kind === 'bulb') { g.beginPath(); g.arc(128, 100, 70, Math.PI * 0.8, Math.PI * 2.2); g.lineTo(158, 190); g.lineTo(98, 190); g.closePath(); fillStroke('#ffe066', 10); g.beginPath(); g.roundRect(96, 190, 64, 34, 8); fillStroke('#9aa2aa', 9); g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.arc(128, 100, 44, Math.PI * 1.1, Math.PI * 1.45); g.stroke(); }
  if (kind === 'cal') { g.beginPath(); g.roundRect(40, 50, 176, 170, 16); fillStroke('#ffffff', 10); g.beginPath(); g.roundRect(40, 50, 176, 50, 16); fillStroke('#ef476f', 10); g.font = '800 90px Poppins'; g.textAlign = 'center'; g.fillStyle = ink; g.fillText('9', 128, 196); }
  if (kind === 'alarm') { g.beginPath(); g.arc(128, 140, 80, 0, 7); fillStroke('#ffd166', 12); for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 66, 66, 26, 0, 7); fillStroke('#ef476f', 9); } g.strokeStyle = ink; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 140); g.lineTo(128, 92); g.moveTo(128, 140); g.lineTo(162, 158); g.stroke(); }
  if (kind === 'mail') { g.beginPath(); g.roundRect(30, 62, 196, 136, 14); fillStroke('#ffffff', 10); g.beginPath(); g.moveTo(34, 70); g.lineTo(128, 140); g.lineTo(222, 70); g.stroke(); g.beginPath(); g.arc(210, 66, 30, 0, 7); fillStroke('#ef476f', 8); g.fillStyle = '#fff'; g.font = '800 40px Poppins'; g.textAlign = 'center'; g.fillText('9', 210, 80); }
  if (kind === 'zzz') { g.font = '800 120px Poppins'; g.textAlign = 'center'; g.lineWidth = 16; g.strokeStyle = ink; g.strokeText('Z', 128, 170); g.fillStyle = '#bfe0ff'; g.fillText('Z', 128, 170); }
  if (kind === 'stink') { g.strokeStyle = ink; g.lineWidth = 20; for (const x of [70, 128, 186]) { g.beginPath(); g.moveTo(x, 230); g.bezierCurveTo(x - 40, 180, x + 40, 130, x, 80); g.bezierCurveTo(x - 30, 50, x + 10, 30, x, 20); g.stroke(); } g.strokeStyle = '#8bc34a'; g.lineWidth = 10; for (const x of [70, 128, 186]) { g.beginPath(); g.moveTo(x, 230); g.bezierCurveTo(x - 40, 180, x + 40, 130, x, 80); g.bezierCurveTo(x - 30, 50, x + 10, 30, x, 20); g.stroke(); } }
  if (kind === 'heart') { g.beginPath(); g.moveTo(128, 210); g.bezierCurveTo(10, 130, 40, 30, 128, 80); g.bezierCurveTo(216, 30, 246, 130, 128, 210); g.closePath(); fillStroke('#ef476f', 10); }
  if (kind === 'ring') { g.strokeStyle = ink; for (const [r, w] of [[40, 22], [80, 20], [120, 18]]) { g.lineWidth = w + 8; g.beginPath(); g.arc(128, 128, r, -0.6, 0.6); g.stroke(); g.beginPath(); g.arc(128, 128, r, Math.PI - 0.6, Math.PI + 0.6); g.stroke(); } g.strokeStyle = '#ffffff'; for (const [r, w] of [[40, 22], [80, 20], [120, 18]]) { g.lineWidth = w - 6; g.beginPath(); g.arc(128, 128, r, -0.6, 0.6); g.stroke(); g.beginPath(); g.arc(128, 128, r, Math.PI - 0.6, Math.PI + 0.6); g.stroke(); } }
  if (kind === 'clock') { g.beginPath(); g.arc(128, 128, 100, 0, 7); fillStroke('#ffffff', 12); g.strokeStyle = ink; g.lineWidth = 12; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 60); g.moveTo(128, 128); g.lineTo(176, 150); g.stroke(); }
  if (kind === 'sun') { g.strokeStyle = ink; g.lineWidth = 12; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.moveTo(128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80); g.lineTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116); g.stroke(); } g.beginPath(); g.arc(128, 128, 60, 0, 7); fillStroke('#ffd166', 10); }
  if (kind === 'tear') { g.beginPath(); g.moveTo(128, 30); g.bezierCurveTo(200, 140, 200, 220, 128, 222); g.bezierCurveTo(56, 220, 56, 140, 128, 30); fillStroke('#7fc8f8', 10); }
  if (kind === 'x') { g.strokeStyle = ink; g.lineWidth = 50; g.beginPath(); g.moveTo(50, 50); g.lineTo(206, 206); g.moveTo(206, 50); g.lineTo(50, 206); g.stroke(); g.strokeStyle = '#ef476f'; g.lineWidth = 30; g.stroke(); }
  if (kind === 'poof') { for (const [x, y, r] of [[90, 140, 50], [150, 120, 60], [120, 80, 46], [180, 170, 40], [70, 190, 34]]) { g.beginPath(); g.arc(x, y, r, 0, 7); fillStroke('#f2f2ee', 9); } }
  return canvasTexture(c);
}
export function makeIcon2(parent, kind, size = 0.35) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: iconTexture2(kind), transparent: true, depthWrite: false, fog: false }));
  m.material.userData.outlineParameters = { visible: false };
  m.renderOrder = 5; m.visible = false; parent.add(m);
  return m;
}

// ------------------------------------------------------------------ Mom, on video
// A round call bubble that pops out of Holmes's phone: your mom in her kitchen, waving, laughing, blowing kisses.
// draw(t, mood) repaints it; moods: 'wave', 'laugh', 'kiss', 'bye'.
export function makeMomBubble(parent, size = 0.5) {
  const W = 512, c = makeCanvas(W, W), g = c.getContext('2d');
  const tex = canvasTexture(c); tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.repeat.set(1, 1);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  m.material.userData.outlineParameters = { visible: false };
  m.renderOrder = 6; m.visible = false; parent.add(m);
  const INKC = '#2a1d17', skin = '#f0c4a2', hairC = '#b9b4b0', hairD = '#8f8984', card = '#c77dba';
  let last = '';
  const draw = (t, mood) => {
    const blink = (t % 2.7) < 0.12 && mood !== 'laugh';
    const key = mood + Math.round(t * 30);
    if (key === last) return; last = key;
    g.clearRect(0, 0, W, W);
    const cx = 256, cy = 236, R = 200;
    // the bubble: a soft shadow, a white rim, a pink ring, and its tail toward the phone (bottom left)
    g.fillStyle = 'rgba(40,20,30,0.25)'; g.beginPath(); g.arc(cx + 6, cy + 10, R + 22, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx - 120, cy + 150); g.lineTo(cx - 175, cy + 262); g.lineTo(cx - 40, cy + 190); g.closePath(); g.fill();
    g.beginPath(); g.arc(cx, cy, R + 18, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    // her kitchen: a warm wall, a window with a plant
    const gr = g.createLinearGradient(0, cy - R, 0, cy + R); gr.addColorStop(0, '#ffe2c4'); gr.addColorStop(1, '#ffc6a8'); g.fillStyle = gr; g.fillRect(0, 0, W, W);
    g.fillStyle = '#bfe3f2'; g.fillRect(cx + 70, cy - 150, 110, 120); g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.strokeRect(cx + 70, cy - 150, 110, 120);
    g.fillStyle = '#6bbf73'; for (const [dx, dy, r] of [[110, -40, 22], [130, -55, 20], [150, -38, 18]]) { g.beginPath(); g.arc(cx + dx, cy + dy, r, 0, 7); g.fill(); }
    g.fillStyle = '#e07a5f'; g.fillRect(cx + 108, cy - 32, 44, 30);
    // her: shoulders in a cardigan, head with a bun, round glasses
    const bob = Math.sin(t * 3.1) * 4 + (mood === 'laugh' ? Math.abs(Math.sin(t * 11)) * -8 : 0);
    const hx = cx - 10, hy = cy + 10 + bob, tilt = mood === 'laugh' ? -0.12 : mood === 'kiss' ? 0.1 : Math.sin(t * 1.7) * 0.05;
    g.fillStyle = card; g.beginPath(); g.ellipse(hx, cy + 205, 150, 110, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#f7f0d8'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(hx, cy + 130 + i * 28, 6, 0, 7); g.fill(); }
    g.save(); g.translate(hx, hy); g.rotate(tilt);
    g.fillStyle = hairD; g.beginPath(); g.arc(0, -112, 40, 0, 7); g.fill();                       // bun
    g.fillStyle = hairC; g.beginPath(); g.ellipse(0, -30, 92, 96, 0, Math.PI, 0); g.fill(); g.fillRect(-92, -32, 184, 46);
    g.fillStyle = skin; g.beginPath(); g.ellipse(0, 0, 78, 88, 0, 0, 7); g.fill();
    g.fillStyle = hairC; g.beginPath(); g.ellipse(-34, -62, 52, 30, 0.35, 0, 7); g.fill(); g.beginPath(); g.ellipse(36, -64, 50, 28, -0.35, 0, 7); g.fill();
    g.fillStyle = 'rgba(239,90,111,0.45)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(s * 46, 28, 17, 11, 0, 0, 7); g.fill(); }
    g.strokeStyle = INKC; g.fillStyle = INKC; g.lineWidth = 7; g.lineCap = 'round';
    for (const s of [-1, 1]) {
      if (mood === 'laugh' || mood === 'kiss' || blink) { g.beginPath(); g.arc(s * 30, mood === 'laugh' ? 6 : 0, 11, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      else { g.beginPath(); g.arc(s * 30, 0, 9, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(s * 30 - 3, -3, 3, 0, 7); g.fill(); g.fillStyle = INKC; }
      g.lineWidth = 5; g.beginPath(); g.arc(s * 30, 2, 22, 0, 7); g.stroke(); g.lineWidth = 7;        // glasses
      g.beginPath(); g.arc(s * 30, -36, 15, Math.PI * 1.15, Math.PI * 1.85); g.stroke();             // brows
    }
    g.lineWidth = 5; g.beginPath(); g.moveTo(-8, 2); g.lineTo(8, 2); g.stroke();
    if (mood === 'laugh') { g.fillStyle = '#8a3a30'; g.beginPath(); g.arc(0, 38, 26, 0, Math.PI); g.fill(); g.fillStyle = '#ff8c8c'; g.beginPath(); g.ellipse(0, 56, 12, 6, 0, 0, 7); g.fill(); }
    else if (mood === 'kiss') { g.fillStyle = '#d64f6a'; g.beginPath(); g.ellipse(8, 44, 11, 9, 0, 0, 7); g.fill(); }
    else { const talk = mood === 'bye' ? 0.5 : 0.5 + 0.5 * Math.abs(Math.sin(t * 13)); g.fillStyle = '#8a3a30'; g.beginPath(); g.ellipse(0, 40, 22, 6 + 12 * talk, 0, 0, Math.PI); g.fill(); g.lineWidth = 6; g.beginPath(); g.arc(0, 30, 26, 0.25, Math.PI - 0.25); g.stroke(); }
    g.restore();
    // her hand: waving, on her cheek when she laughs, at her lips for the kiss
    const hand = (x, y, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = skin; g.strokeStyle = 'rgba(120,60,40,0.5)'; g.lineWidth = 3;
      for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(-21 + i * 14, -40, 7, 20, 0, 0, 7); g.fill(); g.stroke(); }
      g.beginPath(); g.ellipse(-34, -6, 8, 17, -0.9, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.ellipse(0, -8, 30, 30, 0, 0, 7); g.fill(); g.restore(); };
    if (mood === 'wave' || mood === 'bye') hand(cx + 118, cy + 40, Math.sin(t * (mood === 'bye' ? 9 : 7)) * 0.45);
    else if (mood === 'laugh') hand(hx + 92, hy + 30, -0.5);
    else if (mood === 'kiss') hand(hx + 70 - 30 * Math.min(1, (t * 2) % 2), hy + 70, 0.3);
    g.restore();
    // the ring, and her name tag
    g.strokeStyle = '#ef476f'; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, R + 4, 0, 7); g.stroke();
    g.fillStyle = '#ef476f'; g.beginPath(); g.roundRect(cx - 78, cy + R - 30, 156, 54, 27); g.fill();
    g.fillStyle = '#ffffff'; g.font = '700 34px Poppins'; g.textAlign = 'center'; g.fillText('MOM ♥', cx, cy + R + 9);
    tex.needsUpdate = true;
  };
  return { m, draw };
}

// ------------------------------------------------------------------ phone screens
// Canvases are 360 x 720; `draw` repaints one for the state at time t (only when it changed).
export function screenPainter() {
  const c = makeCanvas(360, 720), g = c.getContext('2d');
  const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1);
  let last = '';
  const head = (cx, cy, s, skin, hair, mood) => {
    g.fillStyle = hair; g.beginPath(); g.arc(cx, cy - 8 * s, 70 * s, Math.PI, 0); g.fill(); g.fillRect(cx - 70 * s, cy - 8 * s, 140 * s, 90 * s);
    g.fillStyle = skin; g.beginPath(); g.ellipse(cx, cy + 10 * s, 56 * s, 64 * s, 0, 0, 7); g.fill();
    g.fillStyle = '#2a1d17';
    if (mood === 'shock') { for (const s2 of [-1, 1]) { g.beginPath(); g.arc(cx + s2 * 20 * s, cy, 9 * s, 0, 7); g.fill(); } g.beginPath(); g.ellipse(cx, cy + 38 * s, 12 * s, 16 * s, 0, 0, 7); g.fill(); }
    else if (mood === 'laugh') { g.lineWidth = 5 * s; g.strokeStyle = '#2a1d17'; for (const s2 of [-1, 1]) { g.beginPath(); g.arc(cx + s2 * 20 * s, cy + 4 * s, 9 * s, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); } g.fillStyle = '#7a3329'; g.beginPath(); g.arc(cx, cy + 28 * s, 22 * s, 0, Math.PI); g.fill(); }
    else { for (const s2 of [-1, 1]) { g.beginPath(); g.arc(cx + s2 * 20 * s, cy, 7 * s, 0, 7); g.fill(); } g.lineWidth = 5 * s; g.strokeStyle = '#2a1d17'; g.beginPath(); g.arc(cx, cy + 22 * s, 18 * s, 0.2, Math.PI - 0.2); g.stroke(); }
    g.fillStyle = 'rgba(239,71,111,0.35)'; for (const s2 of [-1, 1]) { g.beginPath(); g.arc(cx + s2 * 36 * s, cy + 22 * s, 10 * s, 0, 7); g.fill(); }
  };
  const status = (dark = true) => { g.fillStyle = dark ? '#ffffff' : '#111'; g.font = '600 22px Poppins'; g.textAlign = 'left'; g.fillText('9:41', 26, 38); g.textAlign = 'right'; g.fillText('▮▮▮ 87%', 334, 38); g.textAlign = 'center'; };
  const button = (x, y, col, glyph) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 34px Poppins'; g.fillText(glyph, x, y + 12); };
  const draw = (kind, p = {}) => {
    const key = kind + JSON.stringify(p);
    if (key === last) return t;
    last = key;
    g.textAlign = 'center';
    if (kind === 'white') { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 360, 720); }
    if (kind === 'home') { const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, '#3a6ea5'); gr.addColorStop(1, '#ff8f6b'); g.fillStyle = gr; g.fillRect(0, 0, 360, 720); g.fillStyle = '#fff'; g.font = '700 80px Poppins'; g.fillText('9:41', 180, 200); g.font = '600 24px Poppins'; g.fillText('Sunday', 180, 240); }
    if (kind === 'nonotif') { const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, '#2b3a55'); gr.addColorStop(1, '#5a6f8f'); g.fillStyle = gr; g.fillRect(0, 0, 360, 720); status(); g.fillStyle = '#fff'; g.font = '700 80px Poppins'; g.fillText('9:41', 180, 190); g.font = '600 24px Poppins'; g.fillText('Sunday', 180, 228); g.fillStyle = 'rgba(255,255,255,0.18)'; g.beginPath(); g.roundRect(30, 300, 300, 90, 20); g.fill(); g.fillStyle = '#fff'; g.font = '600 24px Poppins'; g.fillText('No new notifications', 180, 355); }
    if (kind === 'calling' || kind === 'video') {
      const who = p.who || 'MOM';
      g.fillStyle = kind === 'video' ? '#f3d8c4' : '#1f2a3a'; g.fillRect(0, 0, 360, 720);
      if (kind === 'video') { const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, '#f6c9a8'); gr.addColorStop(1, '#e89f8a'); g.fillStyle = gr; g.fillRect(0, 0, 360, 720); head(180, 330, 1.9, p.skin || '#e9b994', p.hair || '#8a5a3a', p.mood); if (p.glasses !== false && who === 'MOM') { g.strokeStyle = '#2a1d17'; g.lineWidth = 6; for (const s2 of [-1, 1]) { g.beginPath(); g.arc(180 + s2 * 38, 330, 24, 0, 7); g.stroke(); } } }
      else { g.fillStyle = '#e9b994'; g.beginPath(); g.arc(180, 250, 80, 0, 7); g.fill(); head(180, 250, 1.0, p.skin || '#e9b994', p.hair || '#8a5a3a'); }
      status(); g.fillStyle = kind === 'video' ? '#2a1d17' : '#fff'; g.font = '700 44px Poppins'; g.fillText(who + (p.heart ? ' ♥' : ''), 180, kind === 'video' ? 110 : 420);
      g.font = '600 26px Poppins'; g.fillText(p.sub || (kind === 'video' ? '' : 'calling...'), 180, kind === 'video' ? 150 : 465);
      button(110, 640, '#ef476f', '✕'); if (kind === 'calling' && p.answer) button(250, 640, '#2bb673', '✓');
    }
    if (kind === 'bank') {
      g.fillStyle = '#7a0f1a'; g.fillRect(0, 0, 360, 720); status();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(180, 200, 70, 0, 7); g.fill(); g.fillStyle = '#c0182b'; g.font = '800 70px Poppins'; g.fillText('!', 180, 225);
      g.fillStyle = '#fff'; g.font = '800 40px Poppins'; g.fillText('"BANK"', 180, 340); g.font = '600 26px Poppins'; g.fillText(p.sub || 'calling...', 180, 385);
      if (p.blocked) { g.fillStyle = '#ffd23f'; g.beginPath(); g.roundRect(30, 430, 300, 70, 14); g.fill(); g.fillStyle = '#7a0f1a'; g.font = '800 26px Poppins'; g.fillText('ACCOUNT BLOCKED', 180, 475); }
      button(110, 640, '#ef476f', '✕'); button(250, 640, '#2bb673', '✓');
    }
    if (kind === 'otp') {
      g.fillStyle = '#7a0f1a'; g.fillRect(0, 0, 360, 720); status();
      g.fillStyle = '#fff'; g.font = '800 36px Poppins'; g.fillText('"BANK"  ' + (p.timer || '00:59'), 180, 120);
      g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(26, 200, 308, 190, 22); g.fill();
      g.fillStyle = '#555'; g.font = '600 22px Poppins'; g.textAlign = 'left'; g.fillText('Messages · now', 50, 240); g.fillStyle = '#111'; g.font = '700 26px Poppins'; g.fillText('Your OTP is', 50, 290);
      g.font = '800 52px Poppins'; g.fillStyle = '#c0182b'; g.fillText('481 902', 50, 352); g.textAlign = 'center';
      g.fillStyle = '#ffd23f'; g.font = '800 30px Poppins'; g.fillText('ACT NOW!!!', 180, 470);
      g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(40, 500, 280, 14); g.fillStyle = '#ffd23f'; g.fillRect(40, 500, 280 * (p.bar ?? 1), 14);
      button(180, 640, '#ef476f', '✕');
    }
    if (kind === 'oncall') {
      g.fillStyle = '#1f2a3a'; g.fillRect(0, 0, 360, 720); status();
      g.fillStyle = '#fff'; g.font = '800 40px Poppins'; g.fillText(p.who || '"BANK"', 180, 160); g.font = '600 30px Poppins'; g.fillText(p.timer || '00:00', 180, 210);
      g.strokeStyle = '#7fc8f8'; g.lineWidth = 6; g.beginPath(); for (let x = 30; x <= 330; x += 6) { const y = 330 + Math.sin(x * 0.11 + (p.ph || 0)) * 30 * Math.sin(x * 0.02 + (p.ph || 0) * 0.3); x === 30 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
      button(180, 640, '#ef476f', '✕');
    }
    t.needsUpdate = true;
    return t;
  };
  return { canvas: c, texture: t, draw };
}
