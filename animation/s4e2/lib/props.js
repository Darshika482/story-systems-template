// The Same Night, props: a tall clock that tells the right time, a chandelier with intentions, a trapdoor, a teacup, a plant
// that doesn't survive the evening, a saucepan, and a pair of spectacles.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, canvasTexture } from '../../src/toon.js';
import { geo } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...pos); if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const FLAT = [-Math.PI / 2, 0, 0];
const brass = () => toon('#d8a23a');

export const FACE_Y = 1.98, FACE_R = 0.205;
function faceC() {
  const c = makeCanvas(512, 512), g = c.getContext('2d'); g.fillStyle = '#f6eedb'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#b8892e'; g.lineWidth = 12; g.beginPath(); g.arc(256, 256, 240, 0, 7); g.stroke();
  g.fillStyle = '#1a1410'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 58px Poppins'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 256 + 182 * Math.sin(a), 258 - 182 * Math.cos(a)); }
  for (let i = 0; i < 60; i++) { const a = i / 60 * Math.PI * 2, r = i % 5 ? 224 : 216; g.lineWidth = i % 5 ? 3 : 7; g.strokeStyle = '#1a1410'; g.beginPath(); g.moveTo(256 + r * Math.sin(a), 256 - r * Math.cos(a)); g.lineTo(256 + 232 * Math.sin(a), 256 - 232 * Math.cos(a)); g.stroke(); } return c;
}
export function buildTallClock(parent, pos) {
  const g = group(parent, pos), w = toon('#5a2e1a'), d = toon('#3e1e10');
  add(g, rbox(0.56, 0.34, 0.34), d, [0, 0.17, 0]); add(g, rbox(0.4, 1.36, 0.26), w, [0, 0.98, 0]); add(g, rbox(0.56, 0.62, 0.34, 0.03), w, [0, FACE_Y, 0]); add(g, rbox(0.62, 0.07, 0.38), d, [0, FACE_Y + 0.33, 0]); add(g, geo.sphere(20), brass(), [0, FACE_Y + 0.42, 0], { scale: [0.045, 0.055, 0.045] });
  add(g, rbox(0.24, 0.9, 0.02, 0.01), toon('#1c120c'), [0, 0.98, 0.128]);
  const pend = group(g, [0, 1.38, 0.145]); add(pend, rbox(0.012, 0.58, 0.008, 0.003), brass(), [0, -0.29, 0]); add(pend, geo.cyl(0.06, 0.06, 0.014, 28), brass(), [0, -0.6, 0.004], { rot: [Math.PI / 2, 0, 0] });
  const t = canvasTexture(faceC()); t.anisotropy = 8; add(g, new THREE.CircleGeometry(FACE_R, 48), noOutline(toon('#c9bfa8', { map: t })), [0, FACE_Y, 0.173], { cast: false }); add(g, new THREE.TorusGeometry(FACE_R + 0.008, 0.016, 12, 48), brass(), [0, FACE_Y, 0.172]);
  const hh = group(g, [0, FACE_Y, 0.18]), mh = group(g, [0, FACE_Y, 0.186]), sh = group(g, [0, FACE_Y, 0.192]); add(hh, rbox(0.02, 0.115, 0.004, 0.002), noOutline(toon('#1a1410')), [0, 0.05, 0], { cast: false }); add(mh, rbox(0.013, 0.17, 0.004, 0.002), noOutline(toon('#1a1410')), [0, 0.075, 0], { cast: false }); add(sh, rbox(0.006, 0.19, 0.003, 0.001), noOutline(toon('#d0302a')), [0, 0.07, 0], { cast: false }); add(g, geo.sphere(12), brass(), [0, FACE_Y, 0.196], { scale: [0.012, 0.012, 0.006] });
  return { g, set(sec, t_) { mh.rotation.z = -(sec % 3600) / 3600 * Math.PI * 2; hh.rotation.z = -(sec % 43200) / 43200 * Math.PI * 2; sh.rotation.z = -(Math.floor(sec) % 60) / 60 * Math.PI * 2; pend.rotation.z = 0.13 * Math.sin(Math.PI * t_); } };
}
export function buildChandelier(parent) {
  const g = group(parent), b = brass(), fl = []; add(g, geo.cyl(0.012, 0.012, 1.6, 8), b, [0, 0.98, 0]); for (let i = 0; i < 12; i++) add(g, new THREE.TorusGeometry(0.022, 0.006, 6, 14), b, [0, 0.24 + i * 0.06, 0], { rot: [0, i % 2 ? Math.PI / 2 : 0, 0], scale: [1, 1.5, 1] });
  add(g, geo.sphere(28), b, [0, 0.02, 0], { scale: [0.09, 0.12, 0.09] }); add(g, geo.sphere(20), b, [0, -0.13, 0], { scale: [0.04, 0.055, 0.04] }); add(g, new THREE.TorusGeometry(0.4, 0.018, 12, 56), b, [0, 0, 0], { rot: FLAT }); add(g, new THREE.TorusGeometry(0.22, 0.012, 12, 40), b, [0, 0.12, 0], { rot: FLAT });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2, s = Math.sin(a), c = Math.cos(a); const arm = add(g, geo.cyl(0.01, 0.01, 0.34, 8), b, [s * 0.23, 0, c * 0.23]); arm.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(s, 0, c)); add(g, geo.cyl(0.036, 0.024, 0.03, 16), b, [s * 0.4, 0.03, c * 0.4]); add(g, geo.cyl(0.015, 0.015, 0.1, 12), toon('#f6efdc'), [s * 0.4, 0.09, c * 0.4]); fl.push(add(g, geo.sphere(12), noOutline(toon('#fff0b0', { emissive: '#ffb640', emissiveIntensity: 1.2 })), [s * 0.4, 0.17, c * 0.4], { scale: [0.014, 0.028, 0.014], cast: false })); add(g, geo.sphere(10), noOutline(toon('#dff0ff', { transparent: true, opacity: 0.85 })), [s * 0.4, -0.055, c * 0.4], { scale: [0.012, 0.028, 0.012], cast: false }); add(g, geo.sphere(10), noOutline(toon('#dff0ff', { transparent: true, opacity: 0.85 })), [s * 0.22, 0.07, c * 0.22], { scale: [0.011, 0.026, 0.011], cast: false }); }
  return { g, fl };
}
export function buildTrap(parent, pos) { // a hole where the floor used to be, and the two halves of the floor that used to be there
  const g = group(parent, pos), k = 1.0; add(g, new THREE.PlaneGeometry(k, k), noOutline(new THREE.MeshBasicMaterial({ color: '#050308', fog: false })), [0, 0.022, 0], { rot: FLAT, cast: false }).receiveShadow = false; const e = toon('#3e2416'); for (const s of [-1, 1]) { add(g, rbox(0.04, 0.03, k + 0.06, 0.008), e, [s * k / 2, 0.02, 0]); add(g, rbox(k + 0.06, 0.03, 0.04, 0.008), e, [0, 0.02, s * k / 2]); }
  return { g, open(u) { g.visible = u > 0.01; g.scale.set(Math.max(u, 0.01), 1, 1); } };
}
export function buildCup(parent) { const g = group(parent), c = toon('#fdf8ee', { side: THREE.DoubleSide }), b = toon('#3a62b0'); add(g, geo.lathe([[0.0, 0], [0.02, 0], [0.024, 0.006], [0.036, 0.024], [0.043, 0.055]], 32), c); add(g, new THREE.TorusGeometry(0.042, 0.003, 8, 32), b, [0, 0.054, 0], { rot: FLAT }); add(g, new THREE.TorusGeometry(0.016, 0.0048, 8, 20), c, [0.05, 0.031, 0]); const tea = add(g, new THREE.CircleGeometry(0.038, 28), noOutline(toon('#8a4a1c')), [0, 0.044, 0], { rot: FLAT, cast: false }); return { g, tea }; }
export function buildSaucer(parent, pos) { const g = group(parent, pos); add(g, geo.cyl(0.066, 0.04, 0.01, 32), toon('#fdf8ee'), [0, 0.006, 0]); add(g, new THREE.TorusGeometry(0.063, 0.003, 8, 32), toon('#3a62b0'), [0, 0.011, 0], { rot: FLAT }); return g; }
export function buildStream(parent) { const m = add(parent, geo.cyl(0.007, 0.005, 1, 10), noOutline(toon('#a0581e')), [0, 0, 0], { cast: false }); m.visible = false; return m; }
export function buildPlant(parent, pos) { // wilt(0) thriving, wilt(1) not
  const g = group(parent, pos), pot = toon('#b8583a'); add(g, geo.cyl(0.15, 0.11, 0.26, 28), pot, [0, 0.45, 0]); add(g, geo.cyl(0.165, 0.165, 0.05, 28), pot, [0, 0.57, 0]); add(g, geo.cyl(0.14, 0.14, 0.01, 24), toon('#3a2418'), [0, 0.59, 0]); add(g, geo.cyl(0.17, 0.17, 0.03, 28), toon('#4a2a1a'), [0, 0.305, 0]); for (let i = 0; i < 3; i++) add(g, geo.cyl(0.013, 0.01, 0.3, 8), toon('#4a2a1a'), [0.11 * Math.sin(i * 2.1), 0.15, 0.11 * Math.cos(i * 2.1)]);
  const live = toon('#3f9a4a'), L = [], cL = new THREE.Color('#3f9a4a'), cD = new THREE.Color('#7a6638'); for (let i = 0; i < 11; i++) { const j = group(g, [0, 0.59, 0]); j.rotation.order = 'YXZ'; j.rotation.y = i * 2.4; const a = group(j); add(a, geo.capsule(0.008, 0.2), live, [0, 0.11, 0]); const b = group(a, [0, 0.21, 0]); add(b, geo.sphere(16), live, [0, 0.11, 0], { scale: [0.045, 0.135, 0.012] }); L.push([a, b, 0.22 + 0.5 * ((i * 0.37) % 1)]); }
  return { g, wilt(k, sh = 0) { L.forEach(([a, b, q], i) => { const u = Math.min(1, Math.max(0, k * 1.35 - i * 0.03)); a.rotation.x = q + (1.15 - q * 0.3) * u + sh * Math.sin(i * 2 + sh * 40); b.rotation.x = 0.35 + 1.5 * u; }); live.color.copy(cL).lerp(cD, k); } };
}
export function buildSaucepan(parent, pos) { const g = group(parent, pos), m = toon('#c8703a', { side: THREE.DoubleSide }); add(g, geo.cyl(0.142, 0.135, 0.13, 36), m, [0, 0.065, 0]); add(g, new THREE.TorusGeometry(0.137, 0.008, 8, 40), toon('#e09050'), [0, 0.004, 0], { rot: FLAT }); add(g, rbox(0.24, 0.022, 0.03, 0.01), toon('#2a2024'), [0.25, 0.05, 0]); return g; }
export function buildSpecs(parent) { const g = group(parent), m = toon('#2a2420', { outlineScale: 0.3 }); for (const s of [-1, 1]) add(g, new THREE.TorusGeometry(0.02, 0.003, 8, 24), m, [s * 0.026, 0, 0]); add(g, geo.cyl(0.0028, 0.0028, 0.014, 6), m, [0, 0.004, 0], { rot: [0, 0, Math.PI / 2] }); return g; }
export function buildTable(parent, pos, h, r) { const g = group(parent, pos), w = toon('#6a3a22'); add(g, geo.cyl(r, r, 0.035, 48), w, [0, h - 0.018, 0]); add(g, geo.cyl(r * 0.92, r * 0.92, 0.03, 48), toon('#4a2616'), [0, h - 0.045, 0]); add(g, geo.cyl(0.035, 0.05, h - 0.1, 16), toon('#4a2616'), [0, h / 2, 0]); add(g, geo.cyl(0.05, 0.22, 0.07, 28), toon('#4a2616'), [0, 0.035, 0]); return g; }
export function buildHatpin(parent) { // +z is the sharp end
  const g = group(parent), st = toon('#e8ecf4', { emissive: '#8090a0', emissiveIntensity: 0.3, outlineScale: 0.4 }); const a = add(g, geo.cyl(0.0014, 0.006, 0.3, 10), st, [0, 0, 0.13], { rot: [Math.PI / 2, 0, 0] }); a.castShadow = false; add(g, geo.sphere(18), toon('#f6f0ff'), [0, 0, -0.03], { scale: [0.021, 0.021, 0.021] }); return g;
}
