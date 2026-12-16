// Beat Holmes, case 01 (The Melting Alibi): Ashby House and its grounds on the hottest day of the year, the
// library with the empty watch case, the pool, the front hedge, the kitchen, and the suspects' accessories.
// Primitives and canvas only.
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
const INKC = '#2a1d17';
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };

// ------------------------------------------------------------------ textures
function stripesTexture() {   // a mown lawn
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(4);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#86bf5e' : '#7ab352'; x.fillRect(0, i * 32, 256, 32); }
  for (let i = 0; i < 900; i++) { x.fillStyle = r() < 0.5 ? 'rgba(60,110,40,0.18)' : 'rgba(170,215,120,0.18)'; x.fillRect(r() * 256, r() * 256, 2, 5); }
  return c;
}
function gravelTexture() {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(8);
  x.fillStyle = '#d8c7a4'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 1600; i++) { x.fillStyle = ['#c4b28c', '#e6d8b8', '#b5a37e', '#efe4cb'][i % 4]; x.beginPath(); x.arc(r() * 256, r() * 256, 1 + r() * 2.2, 0, 7); x.fill(); }
  return c;
}
function stoneTexture(base = '#e8dcc2', mortar = '#cbbd9e', bw = 64, bh = 28) {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(12);
  x.fillStyle = mortar; x.fillRect(0, 0, 256, 256);
  for (let row = 0; row * bh < 256; row++) for (let col = -1; col * bw < 256; col++) {
    const ox = (row % 2) * bw / 2, l = 0.9 + r() * 0.12;
    const cc = new THREE.Color(base).multiplyScalar(l);
    x.fillStyle = '#' + cc.getHexString(); x.fillRect(col * bw + ox + 2, row * bh + 2, bw - 4, bh - 4);
  }
  return c;
}
function tileTexture(a = '#f1ece0', b = '#d9cfba', n = 8) {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), s = 256 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * s, j * s, s, s); }
  x.strokeStyle = 'rgba(0,0,0,0.08)'; x.lineWidth = 2;
  for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * s, 0); x.lineTo(i * s, 256); x.stroke(); x.beginPath(); x.moveTo(0, i * s); x.lineTo(256, i * s); x.stroke(); }
  return c;
}
function leafTexture(base = '#3f8a3a') {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(3);
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 700; i++) { x.fillStyle = ['#2f7230', '#4f9c45', '#5fae50', '#2a6429'][i % 4]; x.beginPath(); x.ellipse(r() * 256, r() * 256, 3 + r() * 4, 2 + r() * 2, r() * 3, 0, 7); x.fill(); }
  return c;
}
function booksTexture(seed = 5) {   // one shelf row of spines
  const c = makeCanvas(512, 128), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = '#3b2a1e'; x.fillRect(0, 0, 512, 128);
  const cols = ['#8c2f2f', '#2f4f7a', '#3d6b3d', '#c49a3a', '#6b3d6b', '#a8582e', '#2e2e3a', '#7a6a4a', '#b33c3c', '#3a5a5a'];
  let px = 0;
  while (px < 512) {
    const w = 12 + r() * 16, h = 80 + r() * 40, lean = r() < 0.06;
    x.save(); x.translate(px + w / 2, 128); if (lean) x.rotate(0.12);
    x.fillStyle = cols[Math.floor(r() * cols.length)]; x.fillRect(-w / 2, -h, w, h);
    x.fillStyle = 'rgba(255,220,140,0.55)'; x.fillRect(-w / 2 + 2, -h + 12, w - 4, 3); x.fillRect(-w / 2 + 2, -18, w - 4, 3);
    x.restore(); px += w + 1;
  }
  return c;
}
function wallpaperTexture(base = '#2f5a4a', fg = '#3a6b58') {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 256, 256);
  x.fillStyle = fg;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const cx = i * 64 + (j % 2) * 32 + 16, cy = j * 64 + 32; x.beginPath(); x.moveTo(cx, cy - 18); x.quadraticCurveTo(cx + 14, cy, cx, cy + 18); x.quadraticCurveTo(cx - 14, cy, cx, cy - 18); x.fill(); }
  return c;
}
export function signTex(text, { w = 512, h = 160, bg = '#d8342c', fg = '#ffffff', font = '800 92px Poppins', rot = 0 } = {}) {
  const c = makeCanvas(w, h), x = c.getContext('2d');
  x.fillStyle = bg; x.beginPath(); x.roundRect(6, 6, w - 12, h - 12, 18); x.fill();
  x.strokeStyle = fg; x.lineWidth = 6; x.beginPath(); x.roundRect(16, 16, w - 32, h - 32, 12); x.stroke();
  x.fillStyle = fg; x.font = font; x.textAlign = 'center'; x.textBaseline = 'middle'; x.save(); x.translate(w / 2, h / 2 + 4); x.rotate(rot); x.fillText(text, 0, 0); x.restore();
  return tex(c);
}

// ------------------------------------------------------------------ the grounds
export function buildGrounds(parent) {
  const g = group(parent);
  add(g, plane(220, 220), noOutline(toon('#ffffff', { map: tex(stripesTexture(), [70, 70]) })), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(g, plane(3.2, 20), noOutline(toon('#ffffff', { map: tex(gravelTexture(), [2, 12]) })), [0, 0.012, 1.8], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // terrace in front of the house
  add(g, plane(16, 2.6), noOutline(toon('#ffffff', { map: tex(tileTexture('#e9dcc0', '#dccca8', 8), [8, 1.3]) })), [0, 0.014, 10.6], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // the boundary wall either side of the gate
  const stone = toon('#ffffff', { map: tex(stoneTexture('#dcc9a6', '#bfae8a'), [6, 1]) });
  for (const s of [-1, 1]) {
    add(g, rbox(12, 1.0, 0.45, 0.04), stone, [s * 8.2, 0.5, -8]);
    add(g, rbox(12.2, 0.12, 0.55, 0.03), toon('#efe3c8'), [s * 8.2, 1.06, -8]);
  }
  // trees and shrubs around the lawn
  const leafM = toon('#ffffff', { map: tex(leafTexture('#4a9440'), [2, 2]) });
  const trunk = toon('#7a5a3e');
  for (const [x, z, s] of [[-12, 6, 1.3], [12.5, 7, 1.2], [-13, -2, 1.0], [13, -3, 1.1], [-6, 20, 1.4], [7, 20, 1.3]]) {
    const t = group(g, [x, 0, z]);
    add(t, geo.cyl(0.14 * s, 0.2 * s, 2.2 * s, 10), trunk, [0, 1.1 * s, 0]);
    for (const [dx, dy, dz, r] of [[0, 2.8, 0, 1.3], [0.7, 2.4, 0.2, 0.9], [-0.6, 2.5, -0.2, 0.95], [0.1, 3.5, 0.1, 0.9]]) add(t, SPH, leafM, [dx * s, dy * s, dz * s], { scale: [r * s, r * s * 0.9, r * s] });
  }
  for (const [x, z] of [[-3, 10.2], [3, 10.2], [-7.5, 10.2], [7.5, 10.2]]) {   // urns with box balls on the terrace
    add(g, geo.lathe([[0.001, 0], [0.22, 0.02], [0.16, 0.12], [0.26, 0.42], [0.3, 0.5], [0.001, 0.5]], 24), toon('#efe7d6'), [x, 0, z]);
    add(g, SPH, leafM, [x, 0.78, z], { scale: [0.36, 0.34, 0.36] });
  }
  return { g, leafM };
}

// The house: a broad two-storey front with a pillared porch, facing -z. Its front face is at z = z0.
export function buildManor(parent, { z0 = 12, w = 18, h = 6.6, d = 8 } = {}) {
  const g = group(parent, [0, 0, z0 + d / 2]);
  const wall = toon('#ffffff', { map: tex(stoneTexture('#f1e6cc', '#dccfb0', 96, 40), [w / 3, h / 2]) });
  const trim = toon('#fbf6ea'), roofM = toon('#4b4a55'), glassM = toon('#8fc0dd'), frame = toon('#fbf6ea');
  add(g, rbox(w, h, d, 0.04), wall, [0, h / 2, 0]);
  add(g, rbox(w + 0.3, 0.3, d + 0.3, 0.04), trim, [0, h + 0.1, 0]);                                     // cornice
  add(g, rbox(w + 0.2, 0.22, d + 0.2, 0.03), trim, [0, 3.35, 0]);                                       // string course
  // hipped roof
  const roofGeo = new THREE.CylinderGeometry(0.001, 1, 1, 4, 1); roofGeo.rotateY(Math.PI / 4);
  add(g, roofGeo, roofM, [0, h + 0.25 + 1.35, 0], { scale: [w * 0.72, 2.7, d * 0.75] });
  for (const x of [-w * 0.32, w * 0.32]) { add(g, rbox(0.9, 2.4, 0.9, 0.02), wall, [x, h + 1.6, 0.8]); add(g, rbox(1.05, 0.16, 1.05, 0.02), trim, [x, h + 2.85, 0.8]); }
  // windows: two storeys of tall sash windows
  const fz = -d / 2;
  const win = (x, y, ww = 1.1, wh = 1.9) => {
    add(g, rbox(ww + 0.24, wh + 0.24, 0.1, 0.02), frame, [x, y, fz - 0.03]);
    add(g, rbox(ww, wh, 0.04, 0.01), glassM, [x, y, fz - 0.07]);
    add(g, rbox(0.06, wh, 0.05, 0.01), frame, [x, y, fz - 0.09]);
    for (const k of [-1, 0, 1]) add(g, rbox(ww, 0.05, 0.05, 0.01), frame, [x, y + k * wh / 3, fz - 0.09]);
    add(g, rbox(ww + 0.5, 0.14, 0.25, 0.02), trim, [x, y - wh / 2 - 0.12, fz - 0.1]);
    add(g, rbox(ww + 0.4, 0.2, 0.2, 0.02), trim, [x, y + wh / 2 + 0.2, fz - 0.08]);
  };
  for (const x of [-7.2, -4.8, 4.8, 7.2]) { win(x, 1.75); win(x, 4.9); }
  for (const x of [-2.1, 2.1]) win(x, 4.9);
  win(0, 4.9, 1.3, 1.9);
  // the porch: steps, four columns, a pediment
  const P = group(g, [0, 0, fz]);
  for (let i = 0; i < 3; i++) add(P, rbox(5.4 - i * 0.3, 0.16, 1.6 - i * 0.35, 0.02), toon('#e9e0cc'), [0, 0.08 + i * 0.16, -0.8 + i * 0.17]);
  for (const x of [-2.1, -0.9, 0.9, 2.1]) {
    add(P, geo.cyl(0.17, 0.2, 3.1, 20), trim, [x, 0.48 + 1.55, -1.25]);
    add(P, rbox(0.5, 0.14, 0.5, 0.02), trim, [x, 3.62, -1.25]);
    add(P, rbox(0.5, 0.14, 0.5, 0.02), trim, [x, 0.55, -1.25]);
  }
  add(P, rbox(5.0, 0.34, 1.4, 0.03), trim, [0, 3.85, -0.75]);
  const ped = new THREE.Shape(); ped.moveTo(-2.7, 0); ped.lineTo(2.7, 0); ped.lineTo(0, 1.0); ped.closePath();
  const pg = new THREE.ExtrudeGeometry(ped, { depth: 1.4, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 1 }); pg.translate(0, 0, -1.45);
  add(P, pg, trim, [0, 4.02, 0]);
  // the front door
  add(P, rbox(1.5, 2.6, 0.12, 0.02), trim, [0, 1.78, -0.02]);
  add(P, rbox(1.2, 2.35, 0.08, 0.02), toon('#2f4a3a'), [0, 1.66, -0.08]);
  add(P, SPH, toon('#d8b04a'), [0, 1.6, -0.14], { scale: [0.05, 0.05, 0.03] });
  add(P, new THREE.CircleGeometry(0.6, 24, 0, Math.PI), toon('#8fc0dd'), [0, 2.95, -0.09], { rot: [0, Math.PI, 0] });
  return { g, front: z0 };
}

// The gate: two stone pillars with balls on top, a pair of iron gates, a chain and a padlock. At z, facing -z.
export function buildGate(parent, z = -8) {
  const g = group(parent, [0, 0, z]);
  const stone = toon('#ffffff', { map: tex(stoneTexture('#dcc9a6', '#bfae8a', 64, 32), [1, 3]) });
  for (const s of [-1, 1]) {
    add(g, rbox(0.7, 2.3, 0.7, 0.03), stone, [s * 1.95, 1.15, 0]);
    add(g, rbox(0.86, 0.16, 0.86, 0.03), toon('#efe3c8'), [s * 1.95, 2.38, 0]);
    add(g, SPH, toon('#efe3c8'), [s * 1.95, 2.72, 0], { scale: [0.26, 0.26, 0.26] });
  }
  const iron = toon('#24262b');
  const leaves = [];
  for (const s of [-1, 1]) {
    const leaf = group(g, [s * 1.58, 0, 0]);
    const L = 1.56;
    for (let i = 0; i < 9; i++) {
      const x = -s * (0.08 + i * (L - 0.16) / 8), hgt = 1.6 + 0.3 * Math.sin(Math.PI * (L - Math.abs(x)) / L * 0.5 + (s > 0 ? 0 : 0)) + (i / 8) * 0.25;
      add(leaf, geo.cyl(0.016, 0.016, hgt, 8), iron, [x, 0.12 + hgt / 2, 0]);
      add(leaf, geo.cone ? geo.cone : new THREE.ConeGeometry(0.035, 0.1, 8), iron, [x, 0.17 + hgt, 0]);
    }
    for (const y of [0.3, 1.2]) add(leaf, rbox(L, 0.05, 0.04, 0.01), iron, [-s * L / 2, y, 0]);
    leaves.push(leaf);
  }
  // the chain round both centre bars, and a padlock hanging from it
  const chain = group(g, [0, 0.98, -0.06]);
  const linkM = toon('#9aa0a8');
  for (let i = 0; i < 14; i++) {
    const a = (i / 13) * Math.PI, x = Math.cos(a) * 0.16, y = -Math.sin(a) * 0.09;
    add(chain, geo.torus(0.028, 0.008), linkM, [x, y, 0], { rot: [0, i % 2 ? Math.PI / 2 : 0, a] });
  }
  const lock = group(chain, [0, -0.17, -0.01]);
  add(lock, geo.torus(0.04, 0.011, Math.PI), toon('#b8bec6'), [0, 0.04, 0]);
  add(lock, rbox(0.12, 0.1, 0.05, 0.015), toon('#d6a93c'), [0, -0.02, 0]);
  add(lock, geo.cyl(0.011, 0.011, 0.01, 12), toon('#2a1d17'), [0, -0.03, -0.027], { rot: [Math.PI / 2, 0, 0] });
  return { g, leaves, chain, lock };
}

// A dial thermometer on a little plaque, a glass tube with a red column. set(v): v in degrees C.
export function buildThermometer(parent) {
  const g = group(parent);
  const c = makeCanvas(160, 512), x = c.getContext('2d');
  x.fillStyle = '#fbf6ea'; x.beginPath(); x.roundRect(4, 4, 152, 504, 40); x.fill();
  x.strokeStyle = '#c8a86a'; x.lineWidth = 8; x.stroke();
  x.fillStyle = INKC; x.font = '700 26px Poppins'; x.textAlign = 'right';
  for (let v = 0; v <= 50; v += 10) { const y = 430 - v * 7.2; x.fillRect(96, y - 2, 22, 4); x.fillText(String(v), 88, y + 9); }
  for (let v = 0; v <= 50; v += 2) { const y = 430 - v * 7.2; x.fillRect(100, y - 1, 12, 2); }
  x.font = '800 30px Poppins'; x.textAlign = 'center'; x.fillText('°C', 80, 490);
  add(g, rbox(0.2, 0.62, 0.03, 0.02), toon('#ffffff', { map: tex(c) }), [0, 0, 0]);
  const tube = noOutline(toon('#ffffff', { transparent: true, opacity: 0.35 }));
  add(g, geo.cyl(0.014, 0.014, 0.46, 12), tube, [0.03, 0.02, 0.03]);
  add(g, SPH, toon('#d8342c'), [0.03, -0.24, 0.03], { scale: [0.026, 0.026, 0.026] });
  const col = add(g, geo.cyl(0.008, 0.008, 1, 10), toon('#e0362c', { emissive: '#7a0a05', emissiveIntensity: 0.3 }), [0.03, 0, 0.03]);
  // its scale: 0 °C at the plaque's local y = 430 px, 7.2 px a degree, the plaque 512 px over 0.62 m
  const yOf = (v) => 0.31 - (430 - v * 7.2) / 512 * 0.62;
  const set = (v) => { const y0 = -0.235, y1 = yOf(v); col.scale.y = Math.max(y1 - y0, 0.001); col.position.y = (y0 + y1) / 2; };
  set(20);
  return { g, set };
}

// A sunflower in a terracotta pot; set(droop) bends the stem over and hangs the head.
export function buildSunflower(parent) {
  const g = group(parent);
  add(g, geo.lathe([[0.001, 0], [0.16, 0], [0.2, 0.34], [0.22, 0.36], [0.22, 0.4], [0.001, 0.4]], 24), toon('#c66a3e'), [0, 0, 0]);
  add(g, new THREE.CircleGeometry(0.19, 20), toon('#6a4a30', { outline: false }), [0, 0.39, 0], { rot: [-Math.PI / 2, 0, 0] });
  const stemM = toon('#5f9a3c');
  const s1 = joint(g, 'stem1', 0, 0.38, 0);
  add(s1, geo.cyl(0.018, 0.022, 0.45, 8), stemM, [0, 0.22, 0]);
  const s2 = joint(s1, 'stem2', 0, 0.45, 0);
  add(s2, geo.cyl(0.016, 0.018, 0.4, 8), stemM, [0, 0.2, 0]);
  for (const s of [-1, 1]) add(s1, SPH, stemM, [s * 0.08, 0.25, 0], { scale: [0.09, 0.012, 0.04], rot: [0, 0, s * 0.5] });
  const head = joint(s2, 'head', 0, 0.42, 0);
  const petals = toon('#f6c12c');
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; add(head, SPH, petals, [Math.cos(a) * 0.12, Math.sin(a) * 0.12, 0], { scale: [0.07, 0.028, 0.012], rot: [0, 0, a] }); }
  add(head, geo.cyl(0.085, 0.085, 0.04, 20), toon('#5a3a1e'), [0, 0, 0.01], { rot: [Math.PI / 2, 0, 0] });
  const set = (droop) => { s1.rotation.x = deg(-12 * droop); s2.rotation.x = deg(-55 * droop); head.rotation.x = deg(-35 * droop); };
  set(0.6);
  return { g, set };
}

// The pool: a rectangle of water with a stone edge, a striped parasol, a side table and the lemonade.
export function buildPool(parent, { L = 6, Wd = 3 } = {}) {
  const g = group(parent);
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(9);
  const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5cc8e8'); gr.addColorStop(1, '#2f9fcf');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
  x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 3;
  for (let i = 0; i < 26; i++) { const cx = r() * 256, cy = r() * 256; x.beginPath(); x.moveTo(cx - 18, cy); x.bezierCurveTo(cx - 6, cy - 7, cx + 6, cy + 7, cx + 18, cy); x.stroke(); }
  const waterT = tex(c, [2, 1]);
  const water = add(g, plane(L, Wd), noOutline(toon('#ffffff', { map: waterT, emissive: '#1d6f9a', emissiveIntensity: 0.15 })), [0, 0.04, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const edge = toon('#ffffff', { map: tex(tileTexture('#f3efe6', '#e6dfd0', 4), [6, 1]) });
  add(g, rbox(L + 0.8, 0.1, 0.4, 0.02), edge, [0, 0.05, Wd / 2 + 0.2]);
  add(g, rbox(L + 0.8, 0.1, 0.4, 0.02), edge, [0, 0.05, -Wd / 2 - 0.2]);
  for (const s of [-1, 1]) add(g, rbox(0.4, 0.1, Wd, 0.02), edge, [s * (L / 2 + 0.2), 0.05, 0]);
  // a float ring on the water
  add(g, geo.torus(0.3, 0.09), toon('#ef476f'), [1.4, 0.07, 0.3], { rot: [Math.PI / 2, 0, 0] });
  add(g, geo.torus(0.3, 0.092, Math.PI / 3), toon('#ffffff'), [1.4, 0.071, 0.3], { rot: [Math.PI / 2, 0, 0.4] });
  return { g, water, waterT };
}
export function buildParasol(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.025, 0.025, 2.4, 10), toon('#f2efe6'), [0, 1.2, 0]);
  add(g, geo.cyl(0.25, 0.3, 0.08, 20), toon('#5a5a60'), [0, 0.04, 0]);
  const c = makeCanvas(512, 64), x = c.getContext('2d');
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#ffffff' : '#e8483a'; x.fillRect(i * 64, 0, 64, 64); }
  const canopy = new THREE.ConeGeometry(1.35, 0.5, 8, 1, true);
  add(g, canopy, toon('#ffffff', { map: tex(c), side: THREE.DoubleSide }), [0, 2.35, 0]);
  return g;
}
export function buildSideTable(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.26, 0.26, 0.04, 24), toon('#f2efe6'), [0, 0.55, 0]);
  add(g, geo.cyl(0.025, 0.025, 0.55, 10), toon('#c9ced3'), [0, 0.275, 0]);
  add(g, geo.cyl(0.16, 0.18, 0.03, 20), toon('#c9ced3'), [0, 0.015, 0]);
  return g;
}
// A tall glass of lemonade, packed with big square ice cubes. Origin at its base. melt (0..1) shrinks the ice.
export function buildLemonade(parent) {
  const g = group(parent);
  const glassM = noOutline(toon('#e8f6ff', { transparent: true, opacity: 0.32, depthWrite: false }));
  const H = 0.17, R = 0.042;
  add(g, geo.cyl(R, R * 0.9, H, 24, true), glassM, [0, H / 2, 0], { cast: false });
  add(g, geo.cyl(R * 0.9, R * 0.9, 0.008, 24), glassM, [0, 0.004, 0], { cast: false });
  const lem = add(g, geo.cyl(R * 0.93, R * 0.84, H * 0.78, 24), toon('#fbe37a', { transparent: true, opacity: 0.82, emissive: '#c8a020', emissiveIntensity: 0.15 }), [0, H * 0.4, 0], { cast: false });
  lem.userData.outlineParameters = { visible: false };
  const iceM = toon('#f4fbff', { transparent: true, opacity: 0.9, emissive: '#bfe6ff', emissiveIntensity: 0.25 });
  const cubes = [];
  for (const [x, y, z, a] of [[-0.012, 0.13, 0.01, 0.3], [0.016, 0.145, -0.012, -0.4], [0.004, 0.105, 0.016, 0.9], [0.012, 0.085, -0.01, 0.2], [-0.014, 0.07, -0.004, -0.6], [0.0, 0.158, 0.012, 0.5]]) {
    cubes.push(add(g, rbox(0.03, 0.03, 0.03, 0.004), iceM, [x, y, z], { rot: [a * 0.6, a, a * 0.3] }));
  }
  // a lemon slice on the rim and a straw
  add(g, geo.cyl(0.026, 0.026, 0.006, 20), toon('#f6d23a'), [R * 0.95, H - 0.01, 0], { rot: [0, 0, Math.PI / 2 - 0.3] });
  add(g, geo.cyl(0.004, 0.004, 0.22, 8), toon('#e8483a'), [-0.012, H * 0.62, 0.006], { rot: [0.12, 0, 0.18] });
  // condensation beads on the glass
  const bead = noOutline(toon('#ffffff', { transparent: true, opacity: 0.7 }));
  const r = rng(6);
  for (let i = 0; i < 14; i++) { const a = (r() - 0.5) * 2.4 - Math.PI / 2, y = 0.03 + r() * 0.12; add(g, SPH, bead, [Math.cos(a) * (R + 0.002), y, -Math.sin(a) * (R + 0.002)], { scale: [0.004, 0.006, 0.003], cast: false }); }
  return { g, cubes };
}

// A long hedge, squared off with a fresh top, and a pile of clippings. Along x from 0 to len, depth 0.8.
export function buildHedge(parent, len = 7, { done = 1 } = {}) {
  const g = group(parent);
  const leafM = toon('#ffffff', { map: tex(leafTexture('#3f8a3a'), [len / 1.2, 1]) });
  add(g, rbox(len, 1.35, 0.85, 0.08), leafM, [len / 2, 0.675, 0]);
  // a few unruly tufts at the far end only (it is nearly finished)
  const r = rng(14);
  for (let i = 0; i < 6; i++) add(g, SPH, leafM, [len - 0.4 - r() * 0.6, 1.36 + r() * 0.08, (r() - 0.5) * 0.6], { scale: [0.16, 0.12, 0.14] });
  const pile = group(g, [1.4, 0, -0.95]);
  for (let i = 0; i < 26; i++) add(pile, SPH, leafM, [(r() - 0.5) * 0.9, 0.05 + r() * 0.16, (r() - 0.5) * 0.45], { scale: [0.1 + r() * 0.06, 0.05 + r() * 0.04, 0.08 + r() * 0.05], rot: [r(), r(), r()] });
  // a wheelbarrow beside it
  const wb = group(g, [5.4, 0, -1.25], 0.4);
  add(wb, rbox(0.7, 0.28, 0.55, 0.04), toon('#2f7d6d'), [0, 0.42, 0], { rot: [0.0, 0, 0.08] });
  add(wb, geo.torus(0.13, 0.04), toon('#22252b'), [0.45, 0.17, 0], { rot: [0, 0, 0] });
  for (const s of [-1, 1]) add(wb, geo.cyl(0.02, 0.02, 0.8, 8), toon('#8a6a44'), [-0.35, 0.45, s * 0.22], { rot: [0, 0, Math.PI / 2 + 0.25] });
  for (let i = 0; i < 9; i++) add(wb, SPH, leafM, [(r() - 0.5) * 0.5, 0.58, (r() - 0.5) * 0.35], { scale: [0.1, 0.06, 0.09] });
  return { g, leafM };
}
// Garden shears: origin at the hinge, blades along +y.
export function buildShears(parent) {
  const g = group(parent);
  const blade = toon('#c9ced3'), handle = toon('#e8483a');
  const a = joint(g, 'bladeA'), b = joint(g, 'bladeB');
  for (const [j, s] of [[a, 1], [b, -1]]) {
    add(j, rbox(0.022, 0.3, 0.006, 0.003), blade, [0, 0.15, s * 0.004]);
    add(j, geo.cyl(0.014, 0.014, 0.24, 8), handle, [0, -0.12, s * 0.004]);
  }
  add(g, geo.cyl(0.012, 0.012, 0.02, 10), toon('#5a5a60'), [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  const set = (open) => { a.rotation.z = deg(10 * open); b.rotation.z = -deg(10 * open); };
  set(0.3);
  return { g, set };
}

// ------------------------------------------------------------------ rooms (open-topped boxes, seen from -z)
function room(parent, at, { w = 6.4, d = 5.2, h = 3.3, wall, floor, skirting = '#3b2a1e' } = {}) {
  const g = group(parent, at);
  add(g, plane(w, d), noOutline(floor), [0, 0.005, d / 2], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(g, rbox(w, h, 0.15, 0.01), wall, [0, h / 2, d + 0.075]);
  for (const s of [-1, 1]) add(g, rbox(0.15, h, d, 0.01), wall, [s * (w / 2 + 0.075), h / 2, d / 2]);
  add(g, rbox(w, 0.14, 0.04, 0.01), toon(skirting), [0, 0.07, d - 0.01]);
  for (const s of [-1, 1]) add(g, rbox(0.04, 0.14, d, 0.01), toon(skirting), [s * (w / 2 - 0.01), 0.07, d / 2]);
  return g;
}

// The library at `at`: shelves of books on the back and right walls, a tall window, a rug, an armchair, the
// glass case with its lid up and an empty velvet stand, the MISSING tag, and a door in the left wall.
export function buildLibrary(parent, at) {
  const W = 6.4, D = 5.2, Hh = 3.3;
  const floorT = tex((() => { const c = makeCanvas(256, 256), x = c.getContext('2d'); for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#8a5a38' : '#7d5032'; x.fillRect(0, i * 32, 256, 32); x.fillStyle = 'rgba(0,0,0,0.15)'; x.fillRect((i * 97) % 256, i * 32, 3, 32); } return c; })(), [4, 4]);
  const g = room(parent, at, { w: W, d: D, h: Hh, wall: toon('#ffffff', { map: tex(wallpaperTexture('#2f5a4a', '#3a6b58'), [4, 2]) }), floor: toon('#ffffff', { map: floorT }) });
  const wood = toon('#5a3a26'), woodL = toon('#6e4a30');
  // shelves: back wall, left of the window; and the right wall
  const shelfUnit = (p, rotY, w, seed) => {
    const s = group(g, p, rotY);
    add(s, rbox(w, 2.9, 0.4, 0.02), wood, [0, 1.45, 0]);
    for (let i = 0; i < 5; i++) {
      add(s, plane(w - 0.12, 0.46), toon('#ffffff', { map: tex(booksTexture(seed + i)) }), [0, 0.42 + i * 0.52, 0.205]);
      add(s, rbox(w - 0.06, 0.04, 0.38, 0.01), woodL, [0, 0.18 + i * 0.52, 0.03]);
    }
    add(s, rbox(w + 0.1, 0.12, 0.46, 0.02), woodL, [0, 2.92, 0.02]);
  };
  shelfUnit([-1.75, 0, D - 0.2], Math.PI, 2.6, 1);
  shelfUnit([W / 2 - 0.2, 0, 2.6], -Math.PI / 2, 3.6, 20);
  // the tall window on the back wall, right of centre, with sunlight
  const win = group(g, [1.6, 0, D - 0.06]);
  add(win, rbox(1.5, 2.3, 0.12, 0.02), toon('#fbf6ea'), [0, 1.6, 0]);
  add(win, rbox(1.3, 2.1, 0.04, 0.01), noOutline(toon('#cfe9fb', { emissive: '#fff3d0', emissiveIntensity: 0.9 })), [0, 1.6, -0.05]);
  add(win, rbox(0.05, 2.1, 0.05, 0.01), toon('#fbf6ea'), [0, 1.6, -0.08]);
  add(win, rbox(1.3, 0.05, 0.05, 0.01), toon('#fbf6ea'), [0, 1.9, -0.08]);
  for (const s of [-1, 1]) add(win, rbox(0.34, 2.6, 0.08, 0.04), toon('#8c2f2f'), [s * 0.88, 1.6, -0.1]);
  // a portrait over the door side
  const pc = makeCanvas(256, 320), px = pc.getContext('2d');
  px.fillStyle = '#3a2a1e'; px.fillRect(0, 0, 256, 320); px.fillStyle = '#5a4a3a'; px.fillRect(20, 20, 216, 280);
  px.fillStyle = '#e2b08c'; px.beginPath(); px.ellipse(128, 130, 50, 62, 0, 0, 7); px.fill();
  px.fillStyle = '#d9d4cf'; px.beginPath(); px.ellipse(128, 85, 58, 36, 0, Math.PI, 0); px.fill();
  px.fillStyle = '#4a2a5a'; px.beginPath(); px.ellipse(128, 300, 100, 90, 0, Math.PI, 0); px.fill();
  add(g, rbox(0.9, 1.1, 0.06, 0.02), toon('#c9a040'), [0.2, 2.0, D - 0.04]);
  add(g, plane(0.76, 0.96), toon('#ffffff', { map: tex(pc) }), [0.2, 2.0, D - 0.075], { rot: [0, Math.PI, 0] });
  // the door in the left wall
  const door = group(g, [-W / 2, 0, 1.4]);
  add(door, rbox(0.2, 2.45, 1.25, 0.02), toon('#fbf6ea'), [0.02, 1.22, 0]);
  add(door, rbox(0.06, 2.25, 1.05, 0.01), noOutline(toon('#1a1410')), [0.1, 1.12, 0]);
  // a rug
  const rc = makeCanvas(256, 256), rx = rc.getContext('2d');
  rx.fillStyle = '#7a2a2a'; rx.fillRect(0, 0, 256, 256); rx.strokeStyle = '#d6a93c'; rx.lineWidth = 10; rx.strokeRect(18, 18, 220, 220); rx.lineWidth = 4; rx.strokeRect(40, 40, 176, 176);
  rx.fillStyle = '#d6a93c'; rx.beginPath(); rx.moveTo(128, 80); rx.lineTo(176, 128); rx.lineTo(128, 176); rx.lineTo(80, 128); rx.closePath(); rx.fill();
  add(g, plane(3.4, 2.6), noOutline(toon('#ffffff', { map: tex(rc) })), [0.2, 0.012, 2.4], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // an armchair and a lamp, back left
  const ch = group(g, [-2.1, 0, 3.4], 0.5);
  add(ch, rbox(0.85, 0.45, 0.8, 0.08), toon('#2f4f7a'), [0, 0.3, 0]);
  add(ch, rbox(0.85, 0.75, 0.2, 0.08), toon('#2f4f7a'), [0, 0.75, 0.32]);
  for (const s of [-1, 1]) add(ch, rbox(0.16, 0.55, 0.8, 0.07), toon('#2a466c'), [s * 0.42, 0.5, 0]);
  // the case: a wooden plinth with a glass box; the lid is a hinged glass top (back edge)
  const caseG = group(g, [0.15, 0, 2.2]);
  add(caseG, rbox(0.7, 0.95, 0.55, 0.03), wood, [0, 0.475, 0]);
  add(caseG, rbox(0.78, 0.07, 0.63, 0.02), woodL, [0, 0.97, 0]);
  const glassM = noOutline(toon('#e8f6ff', { transparent: true, opacity: 0.22, depthWrite: false }));
  const edgeM = toon('#c9a040');
  const bx = 0.62, by = 0.42, bz = 0.52;
  for (const s of [-1, 1]) add(caseG, plane(bz, by), glassM, [s * bx / 2, 1.0 + by / 2, 0], { rot: [0, Math.PI / 2, 0], cast: false });
  for (const s of [-1, 1]) add(caseG, plane(bx, by), glassM, [0, 1.0 + by / 2, s * bz / 2], { cast: false });
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(caseG, geo.cyl(0.008, 0.008, by, 6), edgeM, [sx * bx / 2, 1.0 + by / 2, sz * bz / 2]);
  const lid = joint(caseG, 'lid', 0, 1.0 + by, bz / 2);
  add(lid, plane(bx, bz), glassM, [0, 0, -bz / 2], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(lid, rbox(bx + 0.02, 0.015, 0.015, 0.004), edgeM, [0, 0, -bz]);
  for (const s of [-1, 1]) add(lid, rbox(0.015, 0.015, bz, 0.004), edgeM, [s * bx / 2, 0, -bz / 2]);
  lid.rotation.x = deg(-62);
  // the velvet stand, empty, with the shape of where the watch was
  add(caseG, rbox(0.3, 0.14, 0.24, 0.05), toon('#8c1f2f'), [0, 1.08, 0], { rot: [deg(-12), 0, 0] });
  add(caseG, geo.torus(0.05, 0.006), noOutline(toon('#6a1622')), [0, 1.16, -0.012], { rot: [deg(-12) + Math.PI / 2, 0, 0] });
  // the MISSING tag, hanging from the case on a string
  const tag = group(caseG, [0.25, 0.86, -0.32]);
  add(tag, plane(0.34, 0.11), toon('#ffffff', { map: signTex('MISSING', { rot: -0.08 }), side: THREE.DoubleSide }), [0, 0, 0], { rot: [0, Math.PI, deg(-8)], cast: false });
  add(tag, geo.cyl(0.002, 0.002, 0.14, 4), toon('#e9e2cf'), [-0.05, 0.11, 0], { rot: [0, 0, 0.4] });
  return { g, lid, caseG, door, W, D };
}

// The kitchen at `at`: tiles, a range of ovens glowing on the back wall, a long island with bread, copper pans.
export function buildKitchen(parent, at) {
  const W = 6.4, D = 5.2;
  const g = room(parent, at, { w: W, d: D, h: 3.3, wall: toon('#ffffff', { map: tex(tileTexture('#f6f4ee', '#eceae2', 10), [6, 3]) }), floor: toon('#ffffff', { map: tex(tileTexture('#2f3a48', '#e9e4d8', 4), [6, 5]) }), skirting: '#c9c3b6' });
  const steel = toon('#c9ced3'), dark = toon('#2a2c31');
  // a run of ovens on the back wall, their windows glowing
  const glow = toon('#ff9a3c', { emissive: '#ff6a1a', emissiveIntensity: 1.1 });
  for (const x of [-1.6, -0.4, 0.8]) {
    const o = group(g, [x, 0, D - 0.4]);
    add(o, rbox(1.1, 0.95, 0.7, 0.03), steel, [0, 0.475, 0]);
    add(o, rbox(0.8, 0.42, 0.04, 0.02), dark, [0, 0.5, -0.35]);
    add(o, rbox(0.66, 0.3, 0.03, 0.01), glow, [0, 0.5, -0.37]);
    add(o, geo.cyl(0.015, 0.015, 0.7, 8), steel, [0, 0.8, -0.4], { rot: [0, 0, Math.PI / 2] });
    for (const k of [-0.3, -0.1, 0.1, 0.3]) add(o, geo.cyl(0.03, 0.03, 0.03, 12), dark, [k, 0.88, -0.36], { rot: [Math.PI / 2, 0, 0] });
    add(o, rbox(1.12, 0.05, 0.72, 0.01), toon('#3a3d45'), [0, 0.96, 0]);
  }
  // an extractor hood and a shelf of copper pans
  add(g, rbox(3.8, 0.6, 0.8, 0.04), steel, [-0.4, 2.5, D - 0.45]);
  add(g, rbox(2.2, 0.05, 0.3, 0.01), toon('#5a3a26'), [2.1, 1.9, D - 0.2]);
  for (const [x, r] of [[1.4, 0.14], [1.85, 0.12], [2.3, 0.16], [2.78, 0.11]]) { add(g, geo.cyl(r, r, 0.05, 20), toon('#c87a42'), [x, 1.6 - r, D - 0.12], { rot: [Math.PI / 2, 0, 0] }); add(g, geo.cyl(0.012, 0.012, 0.28, 6), toon('#c87a42'), [x, 1.7 - r * 2 - 0.12, D - 0.12]); }
  // the island: butcher-block top with trays of bread, flour, a rolling pin
  const isl = group(g, [0, 0, 2.0]);
  add(isl, rbox(2.6, 0.88, 0.9, 0.03), toon('#e9e4d8'), [0, 0.44, 0]);
  add(isl, rbox(2.7, 0.07, 1.0, 0.02), toon('#ffffff', { map: canvasTexture(woodTexture(6, '#c9965c'), { repeat: [2, 1] }) }), [0, 0.915, 0]);
  const bread = toon('#d89a4e'), crust = toon('#b8742e');
  for (const [x, z] of [[-0.9, 0.05], [-0.55, 0.05], [-0.2, 0.05]]) {
    add(isl, rbox(0.36, 0.02, 0.5, 0.01), steel, [x + 0.0, 0.96, z]);
    for (const dz of [-0.14, 0.1]) { add(isl, SPH, bread, [x, 1.0, z + dz], { scale: [0.12, 0.06, 0.08] }); for (const k of [-1, 0, 1]) add(isl, rbox(0.012, 0.01, 0.08, 0.004), crust, [x + k * 0.05, 1.055, z + dz], { rot: [0, 0.4, 0] }); }
  }
  add(isl, SPH, toon('#f4f1ea', { outline: false }), [0.65, 0.95, 0.1], { scale: [0.3, 0.02, 0.22] });     // spilled flour
  add(isl, geo.cyl(0.035, 0.035, 0.42, 14), toon('#c9965c'), [0.7, 0.99, 0.05], { rot: [0, 0.3, Math.PI / 2] });
  add(isl, geo.cyl(0.1, 0.09, 0.16, 20), toon('#e9e4d8'), [1.05, 1.03, -0.15]);
  // a little fan on the counter, losing the fight
  const fan = group(g, [-2.6, 0, 3.6]);
  add(fan, rbox(0.7, 0.9, 0.6, 0.03), toon('#e9e4d8'), [0, 0.45, 0]);
  return { g, glow, W, D };
}

// ------------------------------------------------------------------ accessories
export function addSunglassesUp(c) {          // pushed up into the hair
  const j = joint(c.parts.headJ, 'shades', 0, 0.2, 0.05);
  const lens = toon('#1e2a3a'), fr = toon('#e8483a');
  for (const s of [-1, 1]) add(j, SPH, lens, [s * 0.04, 0, 0.012], { scale: [0.034, 0.026, 0.01] });
  add(j, rbox(0.17, 0.012, 0.012, 0.004), fr, [0, 0.012, 0.012]);
  j.rotation.x = deg(-28);
  return j;
}
export function addStrawHat(c) {
  const j = joint(c.parts.headJ, 'straw', 0, 0.19, -0.005);
  const straw = toon('#e9cf8c');
  add(j, geo.cyl(0.28, 0.28, 0.012, 36), straw, [0, -0.02, 0]);
  add(j, geo.cyl(0.11, 0.12, 0.11, 28), straw, [0, 0.035, 0]);
  add(j, geo.cyl(0.121, 0.121, 0.03, 28), toon('#5f9a3c'), [0, -0.004, 0]);
  j.rotation.x = deg(-8);
  return j;
}
export function addChefHat(c) {
  const j = joint(c.parts.headJ, 'chef', 0, 0.18, -0.006);
  const w = toon('#ffffff');
  add(j, geo.cyl(0.11, 0.105, 0.08, 28), w, [0, 0.02, 0]);
  for (const [x, z] of [[0, 0], [0.06, 0.03], [-0.06, 0.03], [0.05, -0.05], [-0.05, -0.05], [0, 0.07]]) add(j, SPH, w, [x, 0.13, z], { scale: [0.08, 0.075, 0.08] });
  return j;
}
export function addPearls(c) {
  const j = joint(c.parts.neck, 'pearls', 0, -0.01, 0.012);
  const m = toon('#fbf8ee');
  for (let i = 0; i < 18; i++) { const a = (i / 17) * Math.PI; add(j, SPH, m, [Math.cos(a) * 0.075, -Math.sin(a) * 0.04 - 0.01, 0.045 + Math.sin(a) * 0.02], { scale: [0.012, 0.012, 0.012] }); }
  return j;
}
export function addApron(c, col = '#c8b48a') {
  const j = joint(c.parts.chest, 'apron', 0, 0, 0);
  add(j, rbox(0.3, 0.55, 0.02, 0.02), toon(col), [0, 0.02, 0.13], { rot: [deg(-4), 0, 0] });
  add(j, rbox(0.16, 0.1, 0.022, 0.01), toon('#a8956a'), [0, -0.08, 0.145]);
  return j;
}
// a ring of keys hanging at the right hip
export function addKeys(c) {
  const j = joint(c.parts.pelvis, 'keys', -0.17, 0.1, 0.07);
  const steel = toon('#c9ced3'), brass = toon('#d6a93c');
  add(j, geo.torus(0.035, 0.006), steel, [0, -0.04, 0], { rot: [0, Math.PI / 2, 0] });
  for (let i = 0; i < 5; i++) {
    const a = -0.6 + i * 0.3, k = group(j, [0, -0.07, 0]);
    k.rotation.x = a;
    add(k, rbox(0.008, 0.08, 0.018, 0.003), i % 2 ? brass : steel, [0, -0.045, 0]);
    add(k, geo.cyl(0.016, 0.016, 0.006, 12), i % 2 ? brass : steel, [0, 0, 0], { rot: [0, 0, Math.PI / 2] });
  }
  return j;
}
export function addPlaster(c, side = 'R') {      // wrapped round a hand: seen from any side
  const j = joint(c.parts['arm' + side].hand ?? c.parts['arm' + side].wrist, 'plaster', 0, -0.055, 0);
  add(j, rbox(0.085, 0.034, 0.07, 0.012), toon('#f4cfa6'), [0, 0, 0], { rot: [0, 0, 0.25] });
  for (const s of [-1, 1]) add(j, rbox(0.03, 0.026, 0.074, 0.008), toon('#ffffff'), [0, 0, 0], { rot: [0, 0, 0.25] });
  return j;
}
export function addCloth(c) {      // a tea towel over the shoulder
  const j = joint(c.parts.chest, 'cloth', 0.13, 0.5, 0.0);
  add(j, rbox(0.1, 0.32, 0.015, 0.01), toon('#e9e4d8'), [0, -0.1, 0.1], { rot: [0.2, 0, 0.1] });
  add(j, rbox(0.1, 0.03, 0.017, 0.005), toon('#d8342c'), [0, -0.18, 0.1], { rot: [0.2, 0, 0.1] });
  return j;
}
