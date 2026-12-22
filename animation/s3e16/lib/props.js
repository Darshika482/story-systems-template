// Round 16 props: a bank vault (box-lined walls, a round door, gold), a cartoon bomb with an alarm clock and three black
// wires, the long way round that wire three takes, what's under the dust sheet, a card, a pair of shears.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, rng, woodTexture, canvasTexture } from '../../src/toon.js';
import { geo } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...pos); if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const tex = (c, rep = [1, 1]) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
const FLAT = [-Math.PI / 2, 0, 0];
const tube = (pts, r, n = 60) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.4), n, r, 10);

function boxesC() {
  const c = makeCanvas(512, 512), g = c.getContext('2d'); g.fillStyle = '#4c5866'; g.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
    const X = x * 128 + 7, Y = y * 128 + 7; g.fillStyle = (x + y) % 2 ? '#8593a3' : '#7d8b9b'; g.fillRect(X, Y, 114, 114);
    g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 4; g.strokeRect(X + 9, Y + 9, 96, 96);
    g.fillStyle = '#d8b04a'; g.fillRect(X + 34, Y + 22, 46, 17); g.beginPath(); g.arc(X + 57, Y + 70, 12, 0, 7); g.fill(); g.fillStyle = '#2a2f38'; g.fillRect(X + 54, Y + 64, 6, 14);
  }
  return c;
}
function floorC() { const c = makeCanvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#6a7280'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#5f6775'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.strokeStyle = '#4c5461'; g.lineWidth = 4; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128); return c; }

export const BACKV = -2.5, VX = 2.5, VCEIL = 3.1, DOORV = [-0.5, 1.42, BACKV + 0.06];
export function buildVault(scene) {
  const R = group(scene), D = 9, bx = (w, h) => toon('#ffffff', { map: tex(boxesC(), [w / 1.25, h / 1.25]), outline: false }), st = toon('#9aa6b4'), sd = toon('#5c6876'), br = toon('#d0a040');
  add(R, new THREE.PlaneGeometry(VX * 2, D), toon('#ffffff', { map: tex(floorC(), [4, 7.2]), outline: false }), [0, 0, BACKV + D / 2], { rot: FLAT, cast: false });
  add(R, new THREE.PlaneGeometry(VX * 2, VCEIL), bx(VX * 2, VCEIL), [0, VCEIL / 2, BACKV], { cast: false });
  for (const s of [-1, 1]) add(R, new THREE.PlaneGeometry(D, VCEIL), bx(D, VCEIL), [s * VX, VCEIL / 2, BACKV + D / 2], { rot: [0, -s * Math.PI / 2, 0], cast: false });
  add(R, new THREE.PlaneGeometry(VX * 2, D), toon('#4a5462', { side: THREE.DoubleSide, outline: false }), [0, VCEIL, BACKV + D / 2], { rot: [Math.PI / 2, 0, 0], cast: false });
  add(R, rbox(VX * 2, 0.12, 0.05), sd, [0, 0.06, BACKV + 0.03]); add(R, rbox(VX * 2, 0.16, 0.08), sd, [0, VCEIL - 0.08, BACKV + 0.04]);
  // the door: a great round plug, bolts, a five-spoke wheel
  const d = group(R, DOORV), W90 = [Math.PI / 2, 0, 0];
  add(d, geo.cyl(1.2, 1.2, 0.08, 64), sd, [0, 0, 0], { rot: W90 }); add(d, geo.cyl(1.05, 1.08, 0.14, 64), st, [0, 0, 0.05], { rot: W90 }); add(d, geo.cyl(0.82, 0.82, 0.05, 64), toon('#b4bfca'), [0, 0, 0.13], { rot: W90 });
  for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; add(d, geo.sphere(14), br, [0.94 * Math.cos(a), 0.94 * Math.sin(a), 0.13], { scale: [0.04, 0.04, 0.025] }); }
  const wh = group(d, [0, 0, 0.24]); add(wh, new THREE.TorusGeometry(0.33, 0.026, 12, 48), br); add(wh, geo.cyl(0.07, 0.07, 0.12, 20), br, [0, 0, -0.03], { rot: W90 });
  for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + 0.3; add(wh, geo.cyl(0.017, 0.017, 0.42, 10), br, [0.21 * Math.cos(a), 0.21 * Math.sin(a), 0], { rot: [0, 0, a - Math.PI / 2] }); add(wh, geo.sphere(12), br, [0.43 * Math.cos(a), 0.43 * Math.sin(a), 0], { scale: [0.034, 0.034, 0.034] }); }
  for (const s of [-1, 1]) add(R, rbox(0.12, 0.3, 0.2), sd, [DOORV[0] - 1.22, DOORV[1] + s * 0.5, DOORV[2] + 0.06]);
  // gold, on a pallet
  const gd = toon('#f0c040', { emissive: '#6a4a00', emissiveIntensity: 0.25 }), gp = group(R, [-1.72, 0, -1.55]); gp.rotation.y = 0.25; add(gp, rbox(0.95, 0.1, 0.62), toon('#7a5a38'), [0, 0.05, 0]);
  const ing = new THREE.CylinderGeometry(0.062, 0.085, 0.085, 4, 1); ing.rotateY(Math.PI / 4);
  for (let y = 0; y < 5; y++) for (let x = 0; x < 6 - y; x++) for (let z = 0; z < 2; z++) add(gp, ing, gd, [(x - (5 - y) / 2) * 0.145, 0.145 + y * 0.088, (z - 0.5) * 0.28], { scale: [1, 1, 2.1] });
  // the lamp
  const lp = group(R, [0.05, 0, 0.15]); add(lp, geo.cyl(0.008, 0.008, 0.62, 6), sd, [0, VCEIL - 0.31, 0], { cast: false }); add(lp, new THREE.CylinderGeometry(0.05, 0.24, 0.15, 32, 1, true), toon('#2f5a4a', { side: THREE.DoubleSide }), [0, VCEIL - 0.66, 0], { cast: false });
  add(lp, geo.sphere(16), noOutline(toon('#fff4cc', { emissive: '#ffe090', emissiveIntensity: 1.2 })), [0, VCEIL - 0.73, 0], { scale: [0.06, 0.06, 0.06], cast: false });
  return { R, wheel: wh };
}

const woodM = () => toon('#ffffff', { map: tex(woodTexture(5, '#a87848'), [1, 1]) });
export function buildCrate(parent, pos, w, h, d, ry = 0, label = null) {
  const g = group(parent, pos), m = woodM(), k = toon('#7a5430'); g.rotation.y = ry; add(g, rbox(w - 0.03, h - 0.02, d - 0.03, 0.01), m, [0, h / 2, 0]);
  for (const y of [0.045, h - 0.045]) add(g, rbox(w, 0.085, d, 0.012), k, [0, y, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, rbox(0.075, h, 0.075, 0.01), k, [sx * (w / 2 - 0.036), h / 2, sz * (d / 2 - 0.036)]);
  if (label) { const c = makeCanvas(512, 160), x = c.getContext('2d'); x.fillStyle = '#a87848'; x.fillRect(0, 0, 512, 160); x.fillStyle = '#7a1a1a'; x.font = '800 92px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(label, 256, 86); add(g, new THREE.PlaneGeometry(w * 0.72, w * 0.225), noOutline(toon('#ffffff', { map: tex(c) })), [0, h / 2, d / 2 - 0.012], { cast: false }); }
  return g;
}
const stick = (parent, pos, rot, L = 0.3, r = 0.034) => { const g = group(parent, pos); g.rotation.set(...rot); add(g, geo.cyl(r, r, L, 18), toon('#d8342c')); for (const s of [-1, 1]) add(g, geo.cyl(r * 0.86, r * 0.86, 0.012, 18), toon('#f0d8b0'), [0, s * L / 2, 0]); add(g, geo.cyl(r * 1.03, r * 1.03, 0.035, 18), toon('#b02420'), [0, 0, 0]); return g; };

// the bomb. Origin on the crate top, facing +z. Terminals at x = -0.12, 0, 0.12.
export const TERM = [-0.12, 0, 0.12], CLK_Y = 0.3, CLK_R = 0.115;
export function buildBomb(parent, pos) {
  const g = group(parent, pos), br = toon('#d0a040'), bk = toon('#17161c'), dk = toon('#3a2a22');
  add(g, rbox(0.46, 0.035, 0.28, 0.012), dk, [0, 0.018, 0]);
  for (let i = 0; i < 5; i++) stick(g, [-0.02, 0.07 + (i % 2) * 0.058, -0.1 + i * 0.034], [0, 0, Math.PI / 2], 0.36);
  for (const x of [-0.12, 0.09]) add(g, rbox(0.022, 0.155, 0.2, 0.01), bk, [x, 0.1, -0.035]);
  // the alarm clock
  const c = group(g, [0, CLK_Y, -0.02]), W90 = [Math.PI / 2, 0, 0];
  add(c, geo.cyl(CLK_R, CLK_R, 0.085, 48), toon('#c03a34'), [0, 0, 0], { rot: W90 }); add(c, new THREE.TorusGeometry(CLK_R, 0.011, 12, 48), br, [0, 0, 0.044]);
  const fc = makeCanvas(512, 512), x = fc.getContext('2d'); x.fillStyle = '#fbf4e2'; x.fillRect(0, 0, 512, 512); x.fillStyle = '#1a1614'; x.font = '800 70px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2 - Math.PI / 2; x.fillText(String(i), 256 + 190 * Math.cos(a), 260 + 190 * Math.sin(a)); }
  add(c, new THREE.CircleGeometry(CLK_R * 0.95, 48), noOutline(toon('#ffffff', { map: tex(fc) })), [0, 0, 0.0445], { cast: false });
  const hand = (L, w, col, z) => { const h = group(c, [0, 0, z]); add(h, rbox(w, L, 0.004, 0.002), noOutline(toon(col)), [0, L / 2 - 0.008, 0], { cast: false }); return h; };
  const hh = hand(0.052, 0.012, '#1a1614', 0.048), mh = hand(0.08, 0.009, '#1a1614', 0.052), sh = hand(0.085, 0.004, '#d0201c', 0.056); add(c, geo.sphere(12), br, [0, 0, 0.056], { scale: [0.009, 0.009, 0.006], cast: false });
  const bells = [-1, 1].map((s) => { const b = group(c, [s * 0.068, CLK_R + 0.018, 0]); b.rotation.z = -s * 0.5; add(b, new THREE.SphereGeometry(0.05, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), br); add(b, geo.sphere(10), br, [0, 0.052, 0], { scale: [0.01, 0.01, 0.01] }); return b; });
  add(c, geo.cyl(0.005, 0.005, 0.05, 8), bk, [0, CLK_R + 0.02, 0]); add(c, geo.sphere(12), br, [0, CLK_R + 0.05, 0], { scale: [0.015, 0.015, 0.015] });
  for (const s of [-1, 1]) add(c, geo.cyl(0.009, 0.012, 0.06, 10), br, [s * 0.07, -CLK_R - 0.012, 0], { rot: [0, 0, s * 0.45] });
  const key = group(c, [0.128, 0.02, -0.01]); key.rotation.y = -Math.PI / 2; add(key, geo.cyl(0.006, 0.006, 0.03, 8), br, [0, 0, 0], { rot: W90 }); add(key, rbox(0.055, 0.03, 0.007, 0.003), br, [0, 0, -0.018]);
  // the terminal strip, wires one and two, and the numbers
  add(g, rbox(0.36, 0.05, 0.035, 0.01), br, [0, 0.055, 0.125]);
  for (const tx of TERM) add(g, geo.cyl(0.013, 0.013, 0.02, 12), toon('#8a8f98'), [tx, 0.085, 0.125]);
  const W = [[[-0.06, 0.24, 0.05], [-0.09, 0.2, 0.13], [-0.13, 0.14, 0.15], [TERM[0], 0.088, 0.125]], [[0, 0.19, 0.05], [0.004, 0.17, 0.13], [-0.004, 0.13, 0.15], [TERM[1], 0.088, 0.125]], [[0.06, 0.24, 0.05], [0.09, 0.2, 0.13], [0.13, 0.14, 0.15], [TERM[2], 0.088, 0.125]]];
  const wires = W.map((p) => add(g, tube(p, 0.0085, 30), bk));
  return { g, c, bells, key, wires, set(min, sec) { mh.rotation.z = -min / 60 * Math.PI * 2; hh.rotation.z = -min / 720 * Math.PI * 2; sh.rotation.z = -sec / 60 * Math.PI * 2; } };
}
// where wire three goes after its terminal (world space)
export function buildLongWire(parent, pts) { return add(parent, tube(pts, 0.0095, 160), toon('#17161c')); }

// under the sheet
export function buildPile(parent, pos) {
  const g = group(parent, pos), under = group(g);
  buildCrate(under, [0, 0, 0], 1.0, 0.5, 0.66, 0, 'BOOM'); buildCrate(under, [-0.02, 0.5, -0.05], 0.74, 0.34, 0.5, 0.08);
  const r = rng(8);
  for (let row = 0; row < 4; row++) for (let i = 0; i < 9 - row * 2; i++) stick(under, [(i - (8 - row * 2) / 2) * 0.079, 0.88 + row * 0.066, 0.0 + 0.02 * r()], [Math.PI / 2 - 0.04 + 0.08 * r(), 0, 0.06 * (r() - 0.5)], 0.42, 0.036);
  for (let i = 0; i < 11; i++) stick(under, [-0.42 + i * 0.084, 0.16, 0.39 + 0.02 * r()], [0.1 + 0.1 * r(), 0, 0.14 * (r() - 0.5)], 0.32, 0.037);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) stick(under, [s * (0.56 + 0.01 * i), 0.16, 0.25 - i * 0.1], [0, 0, s * 0.12], 0.32, 0.036);
  // the sheet: a draped box
  const N = 44, G = new THREE.SphereGeometry(1, 64, 40), P = G.attributes.position;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i); const e = 0.42, q = (v) => Math.sign(v) * Math.abs(v) ** e; const a = Math.atan2(z, x); x = q(x); z = q(z); let Y = y > 0 ? 0.62 + 0.6 * y ** 0.8 : 0.62 * (1 + Math.max(-1, y * 1.5));
    const low = 1 - Math.min(1, Y / 1.1), fold = 0.045 * low * Math.sin(a * 17) + 0.03 * low * Math.sin(a * 7 + 1); const t = 1 - 0.36 * Math.max(0, (Y - 0.45) / 0.8);
    P.setXYZ(i, x * (0.66 * t + fold + 0.05 * low), Y, z * (0.57 * t + fold + 0.05 * low));
  }
  G.computeVertexNormals(); void N;
  const sheet = add(g, G, toon('#ded8c8', { side: THREE.DoubleSide }));
  return { g, under, sheet };
}
export function cardC(lines, big) {
  const c = makeCanvas(640, 420), g = c.getContext('2d'); g.fillStyle = '#f6efdc'; g.fillRect(0, 0, 640, 420); g.strokeStyle = '#5a2a7a'; g.lineWidth = 10; g.strokeRect(20, 20, 600, 380);
  g.fillStyle = '#1c1620'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${big ? 78 : 50}px Poppins`; const lh = big ? 96 : 66; lines.forEach((l, i) => g.fillText(l, 320, 195 + (i - (lines.length - 1) / 2) * lh));
  g.fillStyle = '#5a2a7a'; g.font = '800 54px Poppins'; g.fillText('M', 560, 350); return c;
}
export function buildCard(parent) {
  const g = group(parent), mk = (c, ry) => { const m = add(g, new THREE.PlaneGeometry(0.27, 0.177), noOutline(toon('#ffffff', { map: tex(c) })), [0, 0, ry ? -0.001 : 0.001]); m.rotation.y = ry; return m; };
  mk(cardC(['CUT THE', 'RED WIRE.'], true), 0); mk(cardC(['Red is not next to blue.', 'Blue is not on the right.'], false), Math.PI);
  return { g };
}
// garden-ish shears: two blades on a pivot at the origin, points toward -y
export function buildShears(parent) {
  const g = group(parent), sv = toon('#c8d0da'), rd = toon('#2a6a4a'), H = [-1, 1].map((s) => { const h = group(g); add(h, rbox(0.018, 0.13, 0.007, 0.003), sv, [s * 0.006, -0.065, s * 0.003]); add(h, new THREE.TorusGeometry(0.026, 0.008, 10, 24), rd, [s * -0.022, 0.058, 0]); add(h, geo.cyl(0.006, 0.006, 0.04, 8), sv, [s * -0.006, 0.02, 0], { rot: [0, 0, s * 0.3] }); return h; });
  add(g, geo.sphere(10), toon('#8a9098'), [0, 0, 0.006], { scale: [0.009, 0.009, 0.006] });
  return { g, open(k) { H[0].rotation.z = -0.42 * k; H[1].rotation.z = 0.42 * k; } };
}
