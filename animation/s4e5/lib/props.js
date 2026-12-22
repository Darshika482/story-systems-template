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

// ---- episode 3: an umbrella, a hundred thousand pounds, and a clear night
export function buildUmbrella(parent) { // the hand holds the origin; the tip is up
  const g = group(parent), w = toon('#5a2e1a'), k = toon('#23242e', { side: THREE.DoubleSide }), hook = add(g, new THREE.TorusGeometry(0.045, 0.012, 10, 24, Math.PI), w, [0.045, -0.1, 0], { rot: [0, 0, Math.PI] }); hook.castShadow = false;
  add(g, geo.cyl(0.011, 0.011, 1.0, 10), w, [0, 0.4, 0]); add(g, geo.cyl(0.003, 0.009, 0.07, 8), toon('#c8c8d0'), [0, 0.935, 0]);
  const c = group(g, [0, 0.9, 0]), n = 8, pos = [], idx = [], R = 0.64; // eight panels, scalloped at the hem
  for (let i = 0; i <= n * 6; i++) { const a = i / (n * 6) * Math.PI * 2, sc = Math.abs(Math.sin(a * n / 2)); for (let j = 0; j <= 8; j++) { const u = j / 8, r = R * u * (1 - 0.07 * sc * u), y = -0.25 * u * u + 0.035 * sc * u * u; pos.push(r * Math.sin(a), y, r * Math.cos(a)); } }
  for (let i = 0; i < n * 6; i++) for (let j = 0; j < 8; j++) { const a = i * 9 + j; idx.push(a, a + 1, a + 9, a + 1, a + 10, a + 9); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0), 2)); bg.setIndex(idx); bg.computeVertexNormals(); add(c, bg, k);
  const strap = add(g, geo.cyl(0.05, 0.05, 0.02, 16), toon('#d8a23a'), [0, 0.42, 0]);
  return { g, open(u) { const q = Math.max(0, u); c.scale.set(0.085 + 0.915 * q, 2.7 - 1.7 * Math.min(q, 1), 0.085 + 0.915 * q); strap.visible = q < 0.05; } };
}
export function buildStand(parent, pos) { const g = group(parent, pos), b = toon('#8a4a24'); add(g, geo.cyl(0.13, 0.11, 0.5, 28), b, [0, 0.25, 0]); for (const y of [0.06, 0.44]) add(g, new THREE.TorusGeometry(0.128, 0.012, 8, 32), brass(), [0, y, 0], { rot: FLAT }); add(g, geo.cyl(0.115, 0.115, 0.01, 24), toon('#1a100a'), [0, 0.5, 0]); return g; }
function noteC() { const c = makeCanvas(256, 136), g = c.getContext('2d'); g.fillStyle = '#e4f0d4'; g.fillRect(0, 0, 256, 136); g.strokeStyle = '#3f7a48'; g.lineWidth = 9; g.strokeRect(11, 11, 234, 114); g.fillStyle = '#3f7a48'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 72px Poppins'; g.fillText('£100', 128, 74); return c; }
const h1 = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export function buildMoney(parent, n = 120) {
  const g = group(parent), t = canvasTexture(noteC()); t.anisotropy = 8; const m = noOutline(toon('#ffffff', { map: t })), geoN = new THREE.BufferGeometry(), N = [];
  { const A = new THREE.PlaneGeometry(0.155, 0.082), B = A.clone().rotateY(Math.PI); for (const k of ['position', 'normal', 'uv']) geoN.setAttribute(k, new THREE.Float32BufferAttribute([...A.attributes[k].array, ...B.attributes[k].array], k === 'uv' ? 2 : 3)); geoN.setIndex([...A.index.array, ...[...B.index.array].map((i) => i + 4)]); } // printed on both sides
  for (let i = 0; i < n; i++) { const o = new THREE.Mesh(geoN, m); o.castShadow = i % 3 === 0; o.receiveShadow = true; g.add(o); N.push(o); }
  const flutter = (o, x, y, z, a, i) => { o.position.set(x + 0.07 * Math.sin(a * 2.6 + i), y, z + 0.05 * Math.cos(a * 2.1 + i * 2)); o.rotation.set(0.9 * Math.sin(a * 3.1 + i) - 0.5, i * 1.7 + a * 0.9, 0.7 * Math.cos(a * 2.6 + i)); };
  return { g, one(t, from, to, T_) { N.forEach((o, i) => { o.visible = i === 0; }); const u = Math.min(1, Math.max(0, t / T_)), e = 1 - u, o = N[0]; flutter(o, to[0] + (from[0] - to[0]) * e, to[1] + (from[1] - to[1]) * e, to[2] + (from[2] - to[2]) * e, t * 1.25 + 0.4, 0); o.position.x -= 0.07 * Math.sin((T_ * 1.25 + 0.4) * 2.6) * u; if (u > 0.9) { const k = (u - 0.9) / 0.1; o.rotation.x += (-1.25 - o.rotation.x) * k; o.rotation.y += (0.5 - o.rotation.y) * k; o.rotation.z += (0.1 - o.rotation.z) * k; } },
    rain(t, c, floor = 0.012) { N.forEach((o, i) => { const born = i < 34 ? 0.02 + 0.2 * h1(i, 1) : 0.25 + 4.6 * h1(i, 1) ** 1.2, a = t - born; o.visible = a > 0; if (a <= 0) return; const r = 0.12 + 0.52 * Math.sqrt(h1(i, 2)), th = 6.283 * h1(i, 3), out_ = 1 + 0.5 * Math.min(a, 1.4), z = c[2] + r * out_ * Math.cos(th), x0 = c[0] + r * out_ * Math.sin(th), fx = c[0] + 0.08, x = z > c[2] - 0.3 && Math.abs(x0 - fx) < 0.3 ? fx + (x0 < fx ? -0.3 : 0.3) + (x0 - fx) * 0.5 : x0,  v = 0.62 + 0.3 * h1(i, 4), y = c[1] - 0.12 - v * a; if (y > floor + 0.03) flutter(o, x, y, z, a, i); else { o.position.set(x, floor + 0.0006 * i, z); o.rotation.set(-Math.PI / 2, 0, i * 1.7); } }); },
    hide() { N.forEach((o) => { o.visible = false; }); } };
}
export function skyC() { // not a cloud in it
  const c = makeCanvas(480, 600), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, '#0c1638'); gr.addColorStop(0.75, '#2c4a86'); gr.addColorStop(1, '#5a78b0'); g.fillStyle = gr; g.fillRect(0, 0, 480, 600);
  for (let i = 0; i < 70; i++) { const r = 1.2 + 2.6 * h1(i, 7) ** 3; g.fillStyle = `rgba(255,255,240,${0.55 + 0.45 * h1(i, 8)})`; g.beginPath(); g.arc(480 * h1(i, 5), 430 * h1(i, 6), r, 0, 7); g.fill(); }
  const m = g.createRadialGradient(345, 150, 30, 345, 150, 120); m.addColorStop(0, 'rgba(255,248,214,0.55)'); m.addColorStop(1, 'rgba(255,248,214,0)'); g.fillStyle = m; g.fillRect(200, 0, 280, 300); g.fillStyle = '#fff6d2'; g.beginPath(); g.arc(345, 150, 48, 0, 7); g.fill(); g.fillStyle = '#ece0b4'; for (const [x, y, r] of [[330, 138, 9], [360, 165, 12], [352, 130, 6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#0a0e1e'; let x = 0, i = 0; while (x < 480) { const w = 50 + 50 * h1(i, 9), h = 70 + 70 * h1(i, 10); g.fillRect(x, 600 - h, w + 1, h); g.fillRect(x + w * 0.6, 600 - h - 28, 14, 30); if (i % 2 === 0) { g.fillStyle = '#ffd98a'; g.fillRect(x + w * 0.25, 600 - h + 24, 10, 15); g.fillStyle = '#0a0e1e'; } x += w; i++; } return c;
}

// ---- episode 5: the clock is hollow
export function buildHollow(clock) { // clock: what buildTallClock returns. open(0) puts back the solid case
  const G = clock.g, solid = [G.children[1], G.children[5], G.children[6]], g = group(G), w = toon('#5a2e1a'), d = toon('#2a140c'), ins = noOutline(toon('#160c08'));
  for (const s of [-1, 1]) add(g, rbox(0.03, 1.36, 0.26, 0.006), w, [s * 0.215, 0.98, 0]); add(g, rbox(0.42, 1.36, 0.02, 0.004), ins, [0, 0.98, -0.12]); add(g, rbox(0.42, 0.02, 0.26, 0.004), d, [0, 0.33, 0]);
  const door = group(g, [-0.225, 0.98, 0.135]); add(door, rbox(0.45, 1.36, 0.024, 0.006), w, [0.225, 0, 0]); add(door, rbox(0.24, 0.9, 0.034, 0.006), toon('#1c120c'), [0.225, 0, 0]); add(door, geo.sphere(16), brass(), [0.41, 0, 0.026], { scale: [0.018, 0.018, 0.018] });
  return { g, door, open(u) { const on = u > 0.001; g.visible = on; for (const o of solid) o.visible = !on; door.rotation.y = -2.0 * u; } };
}
export function dawnC() {
  const c = makeCanvas(480, 600), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 600); gr.addColorStop(0, '#7fb4e8'); gr.addColorStop(0.5, '#ffd9a0'); gr.addColorStop(0.8, '#ffb25a'); gr.addColorStop(1, '#ff9a4a'); g.fillStyle = gr; g.fillRect(0, 0, 480, 600);
  const s = g.createRadialGradient(130, 440, 40, 130, 440, 260); s.addColorStop(0, 'rgba(255,250,214,0.95)'); s.addColorStop(1, 'rgba(255,240,180,0)'); g.fillStyle = s; g.fillRect(0, 0, 480, 600); g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(130, 440, 58, 0, 7); g.fill();
  g.fillStyle = '#6a4a58'; let x = 0, i = 0; while (x < 480) { const w = 50 + 50 * h1(i, 9), h = 70 + 70 * h1(i, 10); g.fillRect(x, 600 - h, w + 1, h); g.fillRect(x + w * 0.6, 600 - h - 28, 14, 30); x += w; i++; } return c;
}
