// Round 14 props: Iris's cake (whole, and what was left of it), its stand, crumbs, a fork, a desk lamp, a candle, and a
// very small deerstalker.
import * as THREE from 'three';
import { toon, makeCanvas, rng } from '../../src/toon.js';
import { geo } from '../../src/rig.js';

function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...pos); if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const FLAT = [-Math.PI / 2, 0, 0];
function tex(c) { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export const CAKE_R = 0.155, CAKE_H = 0.115, STAND_H = 0.075;
function topC() {
  const c = makeCanvas(1024, 1024), g = c.getContext('2d');
  g.fillStyle = '#fff6ea'; g.fillRect(0, 0, 1024, 1024);
  g.strokeStyle = '#ffdfe2'; g.lineWidth = 26; g.beginPath(); g.arc(512, 512, 400, 0, 7); g.stroke();
  g.font = '800 330px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = '#8a1a34'; g.lineWidth = 34; g.strokeText('IRIS', 512, 540); g.fillStyle = '#e8375c'; g.fillText('IRIS', 512, 540);
  return c;
}
function cutC() {
  const c = makeCanvas(256, 192), g = c.getContext('2d'), r = rng(4);
  g.fillStyle = '#f2c878'; g.fillRect(0, 0, 256, 192);
  for (let i = 0; i < 150; i++) { g.fillStyle = r() > 0.5 ? 'rgba(200,140,60,0.5)' : 'rgba(255,232,170,0.6)'; g.beginPath(); g.arc(r() * 256, r() * 192, 1.5 + r() * 3.5, 0, 7); g.fill(); }
  g.fillStyle = '#c8203c'; g.fillRect(0, 88, 256, 13); g.fillStyle = '#fffaf0'; g.fillRect(0, 101, 256, 12);
  g.fillStyle = '#fff6ea'; g.fillRect(0, 0, 256, 16); g.fillRect(236, 0, 20, 192);
  return c;
}
// a piece of the cake from angle a0 over da (0 = right, counter-clockwise seen from above), origin at its foot
function piece(parent, a0, da, tt, cut) {
  const g = group(parent), R = CAKE_R, H = CAKE_H, full = da > 6.28, ice = toon('#fff2e4'), pink = toon('#f7a8b8'), cherry = toon('#c81e34'), n = Math.max(12, Math.round(72 * da / 6.283));
  add(g, new THREE.CylinderGeometry(R, R, H, n, 1, true, a0 + Math.PI / 2, da), ice, [0, H / 2, 0]);
  add(g, new THREE.CircleGeometry(R, n, a0, da), toon('#ffffff', { map: tt }), [0, H, 0], { rot: FLAT });
  if (!full) for (const [a, s] of [[a0, 1], [a0 + da, -1]]) {
    const p = new THREE.PlaneGeometry(R, H), m = add(g, p, toon('#ffffff', { map: cut, side: THREE.DoubleSide }), [R / 2 * Math.cos(a), H / 2, -R / 2 * Math.sin(a)]); m.rotation.y = a; void s;
  }
  const N = 16;
  for (let i = 0; i < N; i++) {
    const a = (i + 0.5) / N * Math.PI * 2, u = ((a - a0) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2); if (!full && (u < 0.12 || u > da - 0.12)) continue;
    const x = Math.cos(a), z = -Math.sin(a);
    add(g, geo.sphere(16), pink, [x * R * 0.99, 0.012, z * R * 0.99], { scale: [0.022, 0.016, 0.022] });
    add(g, geo.sphere(16), ice, [x * R * 0.88, H + 0.006, z * R * 0.88], { scale: [0.021, 0.015, 0.021] });
    if (i % 2 === 0) add(g, geo.sphere(16), cherry, [x * R * 0.88, H + 0.025, z * R * 0.88], { scale: [0.013, 0.013, 0.013] });
  }
  return g;
}
export function buildCake(parent, pos) {
  const g = group(parent, pos), gl = toon('#eef2f4'), gl2 = toon('#c4ced4');
  add(g, geo.cyl(0.07, 0.09, 0.014, 28), gl, [0, 0.007, 0]); add(g, geo.cyl(0.022, 0.03, STAND_H - 0.02, 16), gl2, [0, STAND_H / 2, 0]);
  add(g, geo.cyl(0.195, 0.185, 0.014, 48), gl, [0, STAND_H - 0.007, 0]);
  const tt = tex(topC()), cut = tex(cutC()), top = group(g, [0, STAND_H, 0]);
  const whole = piece(top, 0, Math.PI * 2, tt, cut), left = piece(top, 1.62, 3.02, tt, cut), cr = group(g), r = rng(12);
  for (let i = 0; i < 34; i++) {
    const a = -1.45 + r() * 2.9, d = 0.03 + r() * 0.24, on = d < 0.18, s = 0.004 + 0.007 * r();
    add(cr, geo.sphere(8), toon(['#f2c878', '#d8a050', '#fff2e4', '#e8b060'][i % 4]), [d * Math.cos(a), (on ? STAND_H : 0) + s * 0.6, -d * Math.sin(a)], { scale: [s * 1.3, s, s], cast: false });
  }
  add(cr, geo.sphere(14), toon('#c81e34'), [0.13, STAND_H + 0.012, 0.03], { scale: [0.013, 0.013, 0.013] });
  return { g, set(isWhole) { whole.visible = isWhole; left.visible = cr.visible = !isWhole; } };
}
// a fork, held by the middle of its handle, pointing down -y
export function buildFork(parent) {
  const g = group(parent), m = toon('#d4d8e0');
  add(g, geo.cyl(0.0045, 0.0055, 0.12, 8), m, [0, -0.01, 0]); add(g, geo.sphere(12), m, [0, -0.083, 0], { scale: [0.0135, 0.018, 0.005] });
  for (let i = 0; i < 3; i++) add(g, geo.cyl(0.0024, 0.0018, 0.045, 6), m, [(i - 1) * 0.0085, -0.115, 0]);
  const bite = group(g, [0, -0.13, 0]); add(bite, geo.sphere(14), toon('#f2c878'), [0, 0, 0], { scale: [0.022, 0.018, 0.019] }); add(bite, geo.sphere(14), toon('#fff2e4'), [0, 0.012, 0], { scale: [0.021, 0.009, 0.018] });
  return { g, bite };
}
// a brass desk lamp with a bent neck; the shade faces +z of its head
export function buildLamp(parent, pos, ry) {
  const g = group(parent, pos), b = toon('#c8983a'), bd = toon('#8a6424'), gr = toon('#1f6a48', { side: THREE.DoubleSide }); g.rotation.y = ry;
  add(g, geo.cyl(0.065, 0.075, 0.02, 28), bd, [0, 0.01, 0]); add(g, geo.cyl(0.008, 0.01, 0.3, 10), b, [0, 0.16, -0.01], { rot: [-0.06, 0, 0] });
  const h = group(g, [0, 0.33, 0.0]); h.rotation.x = -0.06;
  add(h, geo.cyl(0.008, 0.008, 0.07, 8), b, [0, 0, 0.02], { rot: [Math.PI / 2, 0, 0] });
  add(h, new THREE.CylinderGeometry(0.028, 0.085, 0.1, 32, 1, true), gr, [0, 0, 0.09], { rot: [-Math.PI / 2, 0, 0] });
  const bulbM = noOutline(toon('#fff6d8', { emissive: '#ffe6a0', emissiveIntensity: 0 })); add(h, geo.sphere(16), bulbM, [0, 0, 0.1], { scale: [0.034, 0.034, 0.034], cast: false });
  return { g, on(k) { bulbM.emissiveIntensity = 1.1 * k; }, bulb: () => { h.updateWorldMatrix(true, false); return h.localToWorld(new THREE.Vector3(0, 0, 0.16)).toArray(); } };
}
export function buildCandle(parent, pos) {
  const g = group(parent, pos), b = toon('#c8983a');
  add(g, geo.cyl(0.055, 0.06, 0.012, 24), b, [0, 0.006, 0]); add(g, geo.cyl(0.018, 0.02, 0.03, 14), b, [0, 0.025, 0]); add(g, geo.cyl(0.013, 0.014, 0.09, 14), toon('#f6eeda'), [0, 0.08, 0]);
  const f = add(g, geo.sphere(14), noOutline(toon('#ffd070', { emissive: '#ffb040', emissiveIntensity: 1.6 })), [0, 0.146, 0], { scale: [0.009, 0.022, 0.009], cast: false });
  return { g, f };
}
// Holmes's own hat, copied, very small, for the detective
export function tinyHat(hatJ, parent) { const h = hatJ.clone(true); parent.add(h); h.visible = true; return h; }
export function addCream(headJ, at) { const g = group(headJ, at), m = toon('#fffaf0', { outlineScale: 0.3 }); add(g, geo.sphere(12), m, [0, 0, 0], { scale: [0.0095, 0.0075, 0.005], cast: false }); add(g, geo.sphere(12), m, [0.007, 0.005, -0.001], { scale: [0.005, 0.0045, 0.0035], cast: false }); return g; }
