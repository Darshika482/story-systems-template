// Round 12 props: a ballroom on New Year's Eve (midnight-blue damask, gilt pilasters, tall windows, chandeliers, a great
// clock over the dance floor, a punch table), the three guests' masks (feathers, a lion, a fox), the purple scarf, a fan,
// champagne glasses, a handkerchief, Holmes's top pocket with Iris in it, and the confetti.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas } from '../../src/toon.js';
import { geo, joint } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const SPH = geo.sphere(24), SPL = geo.sphere(12);
const GLOW = (c, e, k = 1.0) => noOutline(toon(c, { emissive: e, emissiveIntensity: k }));
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
function tex(c, rep = [1, 1]) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const rnd = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
const D2R = Math.PI / 180;

export const RX = 7, ZN = -8, ZS = 8.5, HH = 6.2;
export const CLOCK = [0, 3.75, ZN + 0.16], CLOCK_R = 1.0;

// ---------------------------------------------------------------- textures
function damaskC(a = '#1c2c5c', b = '#263a74') {
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  x.fillStyle = a; x.fillRect(0, 0, 128, 128); x.fillStyle = b;
  for (const [cx, cy] of [[32, 32], [96, 96]]) {
    x.beginPath(); x.moveTo(cx, cy - 26); x.quadraticCurveTo(cx + 20, cy, cx, cy + 26); x.quadraticCurveTo(cx - 20, cy, cx, cy - 26); x.fill();
    x.fillStyle = a; x.beginPath(); x.ellipse(cx, cy, 4, 10, 0, 0, 7); x.fill(); x.fillStyle = b;
  }
  return c;
}
function parquetC() {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
    const v = (i + j) % 2;
    for (let k = 0; k < 4; k++) {
      x.fillStyle = ['#a9713c', '#b57c45', '#9f6935', '#b07640'][(k + i * 3 + j) % 4];
      if (v) x.fillRect(i * 64 + k * 16, j * 64, 15, 63); else x.fillRect(i * 64, j * 64 + k * 16, 63, 15);
    }
  }
  return c;
}
function windowC() {                                        // night over the rooftops, a few stars, snow on the sill
  const c = makeCanvas(128, 256), x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0a1230'); gr.addColorStop(1, '#2c3f74'); x.fillStyle = gr; x.fillRect(0, 0, 128, 256);
  x.fillStyle = '#dfe8ff'; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc(rnd(i, 1) * 128, rnd(i, 2) * 170, 0.7 + rnd(i, 3), 0, 7); x.fill(); }
  x.fillStyle = '#0c1024'; for (let i = 0; i < 6; i++) x.fillRect(i * 24 - 6, 190 + 26 * rnd(i, 5), 22, 90);
  x.fillStyle = '#ffd27a'; for (let i = 0; i < 9; i++) x.fillRect(8 + rnd(i, 7) * 110, 218 + rnd(i, 8) * 30, 3, 4);
  x.strokeStyle = '#efe6d2'; x.lineWidth = 5; x.beginPath(); x.moveTo(64, 0); x.lineTo(64, 256); for (const y of [64, 128, 192]) { x.moveTo(0, y); x.lineTo(128, y); } x.stroke();
  return c;
}
function clockC() {
  const S = 768, c = makeCanvas(S, S), x = c.getContext('2d'), m = S / 2;
  x.fillStyle = '#fbf4e0'; x.beginPath(); x.arc(m, m, m, 0, 7); x.fill();
  x.strokeStyle = '#2a2018'; x.lineWidth = 5; x.beginPath(); x.arc(m, m, m * 0.93, 0, 7); x.stroke(); x.beginPath(); x.arc(m, m, m * 0.86, 0, 7); x.stroke();
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30; x.lineWidth = i % 5 ? 4 : 13; x.beginPath(); x.moveTo(m + Math.sin(a) * m * 0.86, m - Math.cos(a) * m * 0.86); x.lineTo(m + Math.sin(a) * m * 0.93, m - Math.cos(a) * m * 0.93); x.stroke(); }
  x.fillStyle = '#2a2018'; x.font = '700 92px Georgia, "Times New Roman", serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((n, i) => { const a = i * Math.PI / 6; x.save(); x.translate(m + Math.sin(a) * m * 0.69, m - Math.cos(a) * m * 0.69); x.fillText(n, 0, 0); x.restore(); });
  return c;
}

// ---------------------------------------------------------------- the ballroom
export function buildBallroom(parent) {
  const g = group(parent);
  const gilt = toon('#dca83a'), gilt2 = toon('#b8862a'), cream = toon('#efe4cc');
  add(g, plane(2 * RX, ZS - ZN), noOutline(toon('#ffffff', { map: tex(parquetC(), [10, 12]) })), [0, 0, (ZS + ZN) / 2], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(g, plane(2 * RX, ZS - ZN), noOutline(toon('#e9dcc0')), [0, HH, (ZS + ZN) / 2], { rot: [Math.PI / 2, 0, 0], cast: false, receive: false });
  const wallM = (rep) => noOutline(toon('#ffffff', { map: tex(damaskC(), rep) }));
  const wM = noOutline(toon('#ffffff', { map: tex(windowC()), emissive: '#22305c', emissiveIntensity: 0.35 }));
  const drape = toon('#8e1a2c'), drape2 = toon('#a82438');
  const sconces = [];
  function wall(len, pos, ry, slots, winAt) {
    const w = group(g, pos, ry);                            // local: the wall's face looks along +z
    add(w, plane(len, HH), wallM([len / 1.1, HH / 1.1]), [0, HH / 2, 0], { cast: false });
    add(w, rbox(len, 0.9, 0.06, 0.01), cream, [0, 0.45, 0.03], { cast: false });
    add(w, rbox(len, 0.05, 0.1, 0.01), gilt, [0, 0.93, 0.05], { cast: false });
    add(w, rbox(len, 0.12, 0.09, 0.01), cream, [0, 0.06, 0.05], { cast: false });
    add(w, rbox(len, 0.3, 0.2, 0.03), cream, [0, HH - 0.15, 0.08], { cast: false });
    add(w, rbox(len, 0.06, 0.24, 0.01), gilt, [0, HH - 0.34, 0.1], { cast: false });
    for (const x of slots) {
      add(w, rbox(0.34, HH - 0.4, 0.12, 0.02), cream, [x, (HH - 0.4) / 2, 0.06], { cast: false });
      add(w, rbox(0.46, 0.2, 0.2, 0.03), gilt, [x, HH - 0.5, 0.1], { cast: false });
      add(w, rbox(0.44, 0.16, 0.18, 0.03), gilt2, [x, 0.08, 0.09], { cast: false });
      add(w, geo.cyl(0.012, 0.012, 0.16, 6), gilt, [x, 2.35, 0.2], { rot: [Math.PI / 2, 0, 0], cast: false });
      for (const s of [-1, 1]) { add(w, geo.cyl(0.014, 0.014, 0.14, 8), cream, [x + s * 0.08, 2.44, 0.27], { cast: false }); add(w, SPL, GLOW('#fff2c8', '#ffd080', 1.5), [x + s * 0.08, 2.54, 0.27], { scale: [0.02, 0.036, 0.02], cast: false }); }
      add(w, rbox(0.2, 0.02, 0.03, 0.008), gilt, [x, 2.36, 0.27], { cast: false });
      w.updateMatrixWorld(true); sconces.push(w.localToWorld(new THREE.Vector3(x, 2.5, 0.4)).toArray());
    }
    for (const x of winAt) {
      add(w, plane(1.0, 2.7), wM, [x, 2.55, 0.02], { cast: false });
      for (const s of [-1, 1]) add(w, rbox(0.08, 2.86, 0.1, 0.01), cream, [x + s * 0.53, 2.55, 0.05], { cast: false });
      add(w, rbox(1.2, 0.1, 0.18, 0.01), cream, [x, 1.15, 0.08], { cast: false }); add(w, rbox(1.14, 0.08, 0.1, 0.01), cream, [x, 3.94, 0.05], { cast: false });
      for (const s of [-1, 1]) for (let k = 0; k < 3; k++) add(w, geo.cyl(0.065, 0.085, 3.1, 10), k % 2 ? drape2 : drape, [x + s * (0.6 + 0.09 * k), 2.5, 0.12], { cast: false });
      add(w, rbox(1.75, 0.34, 0.24, 0.05), drape, [x, 4.12, 0.12], { cast: false }); add(w, rbox(1.79, 0.05, 0.27, 0.01), gilt, [x, 3.95, 0.12], { cast: false });
    }
  }
  wall(2 * RX, [0, 0, ZN], 0, [-6.2, -3.75, -1.55, 1.55, 3.75, 6.2], [-4.98, -2.65, 2.65, 4.98]);
  wall(2 * RX, [0, 0, ZS], Math.PI, [-6.2, -3.75, -1.3, 1.3, 3.75, 6.2], [-4.98, -2.52, 0, 2.52, 4.98]);
  wall(ZS - ZN, [-RX, 0, (ZS + ZN) / 2], Math.PI / 2, [-6.4, -3.9, -1.4, 1.1, 3.6, 6.1], [-5.15, -0.15, 4.85]);
  wall(ZS - ZN, [RX, 0, (ZS + ZN) / 2], -Math.PI / 2, [-6.4, -3.9, -1.4, 1.1, 3.6, 6.1], [-5.15, -0.15, 4.85]);
  // the great clock
  const ck = group(g, CLOCK);
  add(ck, geo.cyl(CLOCK_R * 1.13, CLOCK_R * 1.13, 0.1, 64), gilt2, [0, 0, -0.03], { rot: [Math.PI / 2, 0, 0] });
  add(ck, geo.torus(CLOCK_R * 1.06, 0.075), gilt, [0, 0, 0.03]);
  add(ck, new THREE.CircleGeometry(CLOCK_R, 64), GLOW('#ffffff', '#6a5a34', 0.55), [0, 0, 0.03], { cast: false }).material.map = tex(clockC());
  for (let i = 0; i < 12; i++) add(ck, SPL, gilt, [Math.sin(i * Math.PI / 6) * CLOCK_R * 1.17, Math.cos(i * Math.PI / 6) * CLOCK_R * 1.17, 0], { scale: [0.06, 0.06, 0.05] });
  add(ck, SPH, gilt, [0, CLOCK_R * 1.28, 0], { scale: [0.24, 0.2, 0.08] });
  const ink = toon('#1a1410');
  const hand = (len, w, z) => { const h = group(ck, [0, 0, z]); add(h, rbox(w, len, 0.015, 0.006), ink, [0, len / 2 - 0.08, 0], { cast: false }); add(h, new THREE.ConeGeometry(w * 1.3, w * 3.2, 4), ink, [0, len - 0.08 + w * 1.2, 0], { scale: [1, 1, 0.25], cast: false }); return h; };
  const hourH = hand(CLOCK_R * 0.5, 0.055, 0.06), minH = hand(CLOCK_R * 0.76, 0.038, 0.08);
  add(ck, SPH, gilt, [0, 0, 0.09], { scale: [0.055, 0.055, 0.03] });
  // chandeliers: two tiers of candles on gilt rings
  const chand = [];
  for (const z of [-3.6, 3.2]) {
    const c = group(g, [0, 4.75, z]); chand.push([0, 4.4, z]);
    add(c, geo.cyl(0.02, 0.02, 1.5, 8), gilt, [0, 0.75, 0], { cast: false });
    add(c, SPH, gilt, [0, 0, 0], { scale: [0.12, 0.2, 0.12], cast: false });
    for (const [r, y, n] of [[0.95, -0.18, 14], [0.5, 0.18, 8]]) {
      add(c, geo.torus(r, 0.025), gilt, [0, y, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
      for (let i = 0; i < n; i++) { const a = i / n * 2 * Math.PI; add(c, geo.cyl(0.018, 0.018, 0.14, 6), cream, [r * Math.cos(a), y + 0.09, r * Math.sin(a)], { cast: false }); add(c, SPL, GLOW('#fff4d0', '#ffd080', 1.7), [r * Math.cos(a), y + 0.2, r * Math.sin(a)], { scale: [0.024, 0.045, 0.024], cast: false }); }
      for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI; add(c, geo.cyl(0.01, 0.01, 2 * r, 5), gilt, [0, y, 0], { rot: [Math.PI / 2, 0, a], cast: false }); }
    }
  }
  // the punch table
  const pt = group(g, [-1.15, 0, -0.5]);
  add(pt, geo.cyl(0.42, 0.5, 0.86, 28), toon('#f4efe4'), [0, 0.43, 0]);
  add(pt, geo.cyl(0.45, 0.45, 0.03, 28), toon('#ffffff'), [0, 0.875, 0]);
  add(pt, new THREE.SphereGeometry(0.2, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toon('#cfe4ee', { side: THREE.DoubleSide }), [0, 1.1, 0]);
  add(pt, geo.cyl(0.185, 0.185, 0.01, 28), toon('#c0304a'), [0, 1.07, 0]);
  for (let i = 0; i < 5; i++) { const a = 0.5 + i * 0.75; const u = buildPunch(pt); u.position.set(0.33 * Math.cos(a), 0.89, 0.33 * Math.sin(a)); }
  return {
    g, sconces, chand,
    // minutes past eleven o'clock (58 = 11:58, 60 = midnight)
    time(m, h = m) { minH.rotation.z = -m * 6 * D2R; hourH.rotation.z = -(330 + h * 0.5) * D2R; },
  };
}
export function buildPunch(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.03, 0.024, 0.06, 16), toon('#d8b0bc'), [0, 0.032, 0]);
  add(g, geo.cyl(0.031, 0.029, 0.02, 16), toon('#c0304a'), [0, 0.052, 0], { cast: false });
  add(g, geo.torus(0.015, 0.0035), toon('#e8eef2'), [0.036, 0.034, 0], { cast: false });
  return g;
}
// a champagne coupe: origin at the stem, where fingers hold it
export function buildCoupe(parent) {
  const g = group(parent), glass = toon('#dfeaf0');
  add(g, geo.cyl(0.005, 0.005, 0.09, 8), glass, [0, 0, 0]);
  add(g, geo.cyl(0.028, 0.03, 0.005, 18), glass, [0, -0.045, 0]);
  add(g, geo.cyl(0.048, 0.014, 0.038, 20), toon('#f2cf6a'), [0, 0.062, 0]);
  add(g, geo.torus(0.048, 0.003), glass, [0, 0.081, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  return g;
}

// ---------------------------------------------------------------- masks
// a painted half mask: a curved patch over the brow and eyes, with real eye holes. draw(x, P) paints extra marks.
function maskPatch(c, { col, edge = '#e8c050', lower = -13, upper = 30, half = 62, wing = 6, draw, R = [0.098, 0.116, 0.104] }) {
  const W = 620, H = 440, A = 66, T = 40, B = -24;
  const cv = makeCanvas(W, H), x = cv.getContext('2d');
  const P = { x: (az) => (az + A) / (2 * A) * W, y: (el) => (T - el) / (T - B) * H, s: (d) => d / (2 * A) * W };
  const path = () => {
    x.beginPath(); x.moveTo(P.x(0), P.y(upper - 5));
    x.quadraticCurveTo(P.x(26), P.y(upper + 4), P.x(half), P.y(upper - 6 + wing)); x.quadraticCurveTo(P.x(half + 1), P.y(4), P.x(40), P.y(lower - 1));
    x.quadraticCurveTo(P.x(20), P.y(lower - 5), P.x(8), P.y(lower + 8)); x.quadraticCurveTo(P.x(0), P.y(lower + 12), P.x(-8), P.y(lower + 8));
    x.quadraticCurveTo(P.x(-20), P.y(lower - 5), P.x(-40), P.y(lower - 1)); x.quadraticCurveTo(P.x(-half - 1), P.y(4), P.x(-half), P.y(upper - 6 + wing)); x.quadraticCurveTo(P.x(-26), P.y(upper + 4), P.x(0), P.y(upper - 5)); x.closePath();
  };
  path(); x.fillStyle = col; x.fill(); x.save(); path(); x.clip(); if (draw) draw(x, P); x.restore();
  path(); x.lineWidth = P.s(3.4); x.strokeStyle = edge; x.stroke(); x.lineWidth = P.s(0.9); x.strokeStyle = '#2a1d17'; x.stroke();
  for (const s of [-1, 1]) {
    x.beginPath(); x.ellipse(P.x(s * 18), P.y(4), P.s(9.5), P.s(7.4), 0, 0, 7); x.lineWidth = P.s(2.4); x.strokeStyle = '#2a1d17'; x.stroke();
    x.globalCompositeOperation = 'destination-out'; x.fill(); x.globalCompositeOperation = 'source-over';
  }
  const t = tex(cv); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const g_ = new THREE.SphereGeometry(1, 48, 24, Math.PI / 2 - A * D2R, 2 * A * D2R, (90 - T) * D2R, (T - B) * D2R);
  const piv = joint(c.parts.headJ, 'mask', 0, 0.16, 0);     // the pivot it lifts about
  const m = noOutline(toon('#ffffff', { map: t, side: THREE.DoubleSide })); m.alphaTest = 0.5;
  add(piv, g_, m, [0, 0.095 - 0.16, 0], { scale: [R[0] * 1.09, R[1] * 1.05, R[2] * 1.12], cast: false });
  return piv;                                               // children: use head-joint coordinates less 0.16 in y
}
export function addPlainMask(c, col, edge) { return maskPatch(c, { col, edge }); }
export function addFeatherMask(c) {
  const p = maskPatch(c, { col: '#157a6a', edge: '#f0cc58', wing: 10, draw(x, P) { x.fillStyle = '#1f9c88'; for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(P.x(s * (34 + i * 8)), P.y(16 - i * 2), P.s(3), P.s(8), s * 0.6, 0, 7); x.fill(); } } });
  const fe = [['#1f9c88', -0.9], ['#f0cc58', -0.62], ['#157a6a', -0.34], ['#e84a78', -0.08], ['#1f9c88', 0.2]];
  const f = group(p, [0.055, 0.045, 0.085]);
  fe.forEach(([col, a], i) => { const h = group(f, [0, 0, -0.006 * i]); h.rotation.z = a; add(h, SPH, toon(col), [0, 0.1, 0], { scale: [0.021, 0.105 - 0.008 * Math.abs(i - 2), 0.007] }); });
  add(f, SPH, toon('#e84a78'), [0, 0, 0.012], { scale: [0.017, 0.017, 0.012] });
  return p;
}
export function addLionMask(c) {
  const p = maskPatch(c, { col: '#e0a238', edge: '#a8641e', wing: 4, draw(x, P) { x.fillStyle = '#f4cd78'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(P.x(s * 18), P.y(4), P.s(15), P.s(12), 0, 0, 7); x.fill(); } x.strokeStyle = '#a8641e'; x.lineWidth = P.s(1.8); for (const a of [-6, 0, 6]) { x.beginPath(); x.moveTo(P.x(a), P.y(26)); x.lineTo(P.x(a * 0.7), P.y(15)); x.stroke(); } } });
  const m1 = toon('#a4561a'), m2 = toon('#c4742a'), pale = toon('#f7dca0');
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 20; i++) {
    const a = (i + ring * 0.5) / 20 * Math.PI * 2; if (Math.sin(a) < -0.86) continue;
    const r = 0.128 + 0.018 * ring, h = 0.115 + 0.02 * (i % 3);
    const k = group(p, [r * Math.cos(a), -0.055 + r * 1.06 * Math.sin(a), 0.028 - 0.045 * ring]); k.rotation.z = a - Math.PI / 2;
    add(k, new THREE.ConeGeometry(0.034, h, 8), (i + ring) % 2 ? m1 : m2, [0, h / 2 - 0.03, 0], { scale: [1, 1, 0.7], cast: false });
  }
  for (const s of [-1, 1]) { add(p, SPH, m2, [s * 0.082, 0.085, 0.045], { scale: [0.034, 0.034, 0.018] }); add(p, SPH, pale, [s * 0.082, 0.083, 0.058], { scale: [0.019, 0.019, 0.01], cast: false }); }
  add(p, SPH, toon('#e0a238'), [0, -0.068, 0.115], { scale: [0.02, 0.038, 0.022] });
  for (const s of [-1, 1]) add(p, SPH, pale, [s * 0.017, -0.098, 0.121], { scale: [0.022, 0.015, 0.018] });
  add(p, SPH, toon('#3a2018'), [0, -0.086, 0.139], { scale: [0.015, 0.01, 0.009] });
  return p;
}
export function addFoxMask(c) {
  const p = maskPatch(c, { col: '#e2682a', edge: '#fff0dc', wing: 8, draw(x, P) { x.fillStyle = '#fff0dc'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(P.x(s * 6), P.y(-14)); x.quadraticCurveTo(P.x(s * 30), P.y(-6), P.x(s * 62), P.y(8)); x.lineTo(P.x(s * 50), P.y(-24)); x.lineTo(P.x(s * 6), P.y(-24)); x.fill(); } } });
  const or = toon('#e2682a'), dk = toon('#3a2018'), cr = toon('#fff0dc');
  for (const s of [-1, 1]) {
    const e = group(p, [s * 0.058, 0.03, 0.03]); e.rotation.set(0.05, 0, s * -0.3);
    add(e, new THREE.ConeGeometry(0.036, 0.115, 4), or, [0, 0.05, 0], { scale: [1, 1, 0.55], rot: [0, Math.PI / 4, 0] });
    add(e, new THREE.ConeGeometry(0.02, 0.07, 4), dk, [0, 0.043, 0.012], { scale: [1, 1, 0.5], rot: [0, Math.PI / 4, 0], cast: false });
  }
  // the hood: fur from the brow over the crown, so the ears have something to grow on
  add(p, new THREE.SphereGeometry(1, 36, 18, 0, Math.PI * 2, 0, 1.25), toon('#e2682a', { side: THREE.DoubleSide }), [0, -0.063, -0.004], { rot: [-0.32, 0, 0], scale: [0.11, 0.126, 0.119] });
  const sn = group(p, [0, -0.072, 0.1]); sn.rotation.x = 0.2;
  add(sn, new THREE.ConeGeometry(0.032, 0.1, 16), or, [0, 0.004, 0.04], { rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.8] });
  add(sn, new THREE.ConeGeometry(0.026, 0.085, 16), cr, [0, -0.007, 0.036], { rot: [Math.PI / 2, 0, 0], scale: [1, 1, 0.7], cast: false });
  add(sn, SPH, dk, [0, 0.003, 0.092], { scale: [0.011, 0.01, 0.01] });
  return p;
}
export function addRedNose(c, k = 1) { return add(c.parts.headJ, SPH, toon('#e8604e', { outlineScale: 0.4 }), [0, 0.072, 0.108], { scale: [0.017 * k, 0.02 * k, 0.018 * k] }); }
export function addCheeks(c, col = '#e0705a') { for (const s of [-1, 1]) add(c.parts.headJ, SPH, noOutline(toon(col, { transparent: true, opacity: 0.6 })), [s * 0.052, 0.052, 0.076], { rot: [0.1, s * 0.6, 0], scale: [0.02, 0.014, 0.006], cast: false }); }

// the scarf: the very same purple as the snowman's
export function addScarf(c) {
  const j = joint(c.parts.chest, 'scarf', 0, 0, 0);
  const a = toon('#5c3470'), b = toon('#7a4690');
  add(j, geo.torus(0.088, 0.036), a, [0, 1.525 - 0.93, 0.008], { rot: [Math.PI / 2 - 0.12, 0, 0], scale: [1, 0.92, 1] });
  add(j, geo.torus(0.08, 0.03), b, [0, 1.565 - 0.93, 0.004], { rot: [Math.PI / 2 + 0.05, 0, 0], scale: [1, 0.92, 1] });
  const t = group(j, [0.055, 1.5 - 0.93, 0.115]); t.rotation.set(-0.08, 0, 0.1);
  add(t, rbox(0.085, 0.34, 0.03, 0.013), a, [0, -0.17, 0]);
  for (const y of [-0.24, -0.29]) add(t, rbox(0.087, 0.016, 0.032, 0.006), toon('#b890cc'), [0, y, 0], { cast: false });
  for (let i = 0; i < 5; i++) add(t, geo.cyl(0.005, 0.004, 0.045, 5), b, [-0.034 + i * 0.017, -0.36, 0], { cast: false });
  const t2 = group(j, [-0.03, 1.5 - 0.93, 0.11]); t2.rotation.set(-0.08, 0, -0.16); add(t2, rbox(0.075, 0.2, 0.028, 0.012), b, [0, -0.1, 0]);
  return j;
}

// a lady's folding fan, held by its rivet, opening upwards
export function buildFan(parent) {
  const g = group(parent);
  const n = 11, a0 = -1.05, a1 = 1.05;
  for (let i = 0; i < n; i++) {
    const a = a0 + (a1 - a0) * i / (n - 1), h = group(g, [0, 0, 0.0015 * (i % 2)]); h.rotation.z = -a;
    add(h, geo.cyl(0.0025, 0.002, 0.12, 5), toon('#f0cc58'), [0, 0.06, 0], { cast: false });
    add(h, rbox(0.036, 0.11, 0.004, 0.002), toon(i % 2 ? '#e84a78' : '#f27a9c'), [0, 0.155, 0]);
  }
  return g;
}
// a handkerchief, pinched at the top (the origin), hanging in folds
export function buildHanky(parent) {
  const g_ = new THREE.PlaneGeometry(0.21, 0.23, 14, 10), p = g_.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = Math.min(1, Math.max(0, (0.115 - p.getY(i)) / 0.23)), x = p.getX(i) * (0.2 + 0.8 * Math.pow(v, 0.7)); p.setXYZ(i, x, -0.22 * v + 0.012 * Math.cos(x * 40) * v, 0.022 * Math.sin(x * 62) * (0.3 + v)); }
  g_.computeVertexNormals();
  const g = group(parent); add(g, g_, toon('#fbfbf6', { side: THREE.DoubleSide }), [0, 0, 0]); return g;
}

// ---------------------------------------------------------------- Holmes's top pocket, with Iris in it
export function addPocketIris(h) {
  const base = joint(h.parts.chest, 'pocket', 0.1, 0.4, 0.186); base.rotation.set(-0.2, 0.36, 0);
  const cloth = toon('#6e6558'), hem = toon('#5a5248'), brass = toon('#b88a34'), br2 = toon('#8a6424');
  add(base, rbox(0.136, 0.13, 0.012, 0.006), cloth, [0, -0.05, 0.036]);
  add(base, rbox(0.142, 0.024, 0.016, 0.007), hem, [0, 0.012, 0.037]);
  for (const s of [-1, 1]) add(base, rbox(0.01, 0.13, 0.05, 0.004), cloth, [s * 0.066, -0.05, 0.01], { cast: false });
  const lift = group(base, [0, 0, 0.004]), sw = group(lift), tilt = group(sw), j = group(tilt); j.scale.setScalar(1.75);
  add(j, geo.cyl(0.03, 0.03, 0.014, 32), brass, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  add(j, geo.torus(0.03, 0.005), br2, [0, 0, 0.007]);
  add(j, new THREE.CircleGeometry(0.0255, 32), noOutline(toon('#0c1418')), [0, 0, 0.0075], { cast: false });
  const glowM = noOutline(new THREE.MeshBasicMaterial({ color: '#6ff4ff' })), baseC = new THREE.Color('#6ff4ff');
  const ring = add(j, new THREE.RingGeometry(0.008, 0.017, 36), glowM, [0, 0, 0.0085], { cast: false });
  const dot = add(j, new THREE.CircleGeometry(0.004, 16), noOutline(new THREE.MeshBasicMaterial({ color: '#ffffff' })), [0.006, 0.006, 0.009], { cast: false });
  for (let i = 0; i < 4; i++) add(j, SPL, brass, [0.034 * Math.cos(i * Math.PI / 2 + 0.78), 0.034 * Math.sin(i * Math.PI / 2 + 0.78), 0.004], { scale: [0.004, 0.004, 0.004], cast: false });
  return {
    j, base, sw,
    up(k) { lift.position.y = -0.07 + 0.122 * k; lift.position.z = 0.004 + 0.012 * Math.max(0, k); j.visible = k > 0.03; },
    at(k = 0.5, glow = 1) { ring.scale.setScalar(0.55 + 0.75 * k); glowM.color.copy(baseC).multiplyScalar(0.55 + 0.6 * glow); dot.visible = glow > 0.2; },
    aim(y, p) { sw.rotation.y = y; tilt.rotation.x = p; },
  };
}

// ---------------------------------------------------------------- confetti: falls from the ceiling from midnight, then lies on the floor
const CONF = ['#ffd23f', '#ff4a6a', '#5ef0ff', '#ffffff', '#9a6cff', '#6ae08a'];
export function buildConfetti(parent, n, box, T0, spread) {
  const m = noOutline(new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }));
  const im = new THREE.InstancedMesh(plane(0.045, 0.028), m, n); im.frustumCulled = false; parent.add(im);
  const c = new THREE.Color(); for (let i = 0; i < n; i++) im.setColorAt(i, c.set(CONF[i % CONF.length]));
  const o = new THREE.Object3D();
  return {
    im,
    at(w) {
      for (let i = 0; i < n; i++) {
        // a third of it goes off all at once, from party poppers; the rest drifts down for a while
        const pop = i % 3 === 0, t0 = pop ? T0 + 0.3 * rnd(i, 1) : T0 + spread * Math.pow(rnd(i, 1), 1.4), a = w - t0, top = pop ? 2.2 + 3.6 * rnd(i, 8) : HH - 0.2;
        if (a < 0) { o.position.set(0, -50, 0); o.scale.setScalar(0); } else {
          const v = 0.95 + 0.6 * rnd(i, 2), yy = top - v * a, on = yy <= 0.012, y = Math.max(yy, 0.008 + 0.004 * rnd(i, 9)), fl = Math.min(a, top / v);
          o.position.set(box[0] + (box[1] - box[0]) * rnd(i, 3) + 0.14 * Math.sin(fl * 2.1 + i), y, box[2] + (box[3] - box[2]) * rnd(i, 4) + 0.14 * Math.cos(fl * 1.7 + i * 2));
          if (on) o.rotation.set(-Math.PI / 2, 0, i); else o.rotation.set(fl * (3 + 3 * rnd(i, 5)) + i, fl * (2 + 3 * rnd(i, 6)), i);
          o.scale.setScalar(Math.min(1, a * 8));
        }
        o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
    },
    // the rewind: a cloud of it rushing up past the camera. a = seconds since
    rise(a, c) {
      im.visible = a >= 0; if (!im.visible) return;
      for (let i = 0; i < n; i++) {
        const v = 2.2 + 3.2 * rnd(i, 1), y = c[1] - 2.2 * rnd(i, 7) - 0.4 + v * a - 1.2 * Math.max(0, rnd(i, 6) - 0.3);
        o.position.set(c[0] + 2.6 * (rnd(i, 2) - 0.5) + 0.15 * Math.sin(a * 5 + i), y, c[2] + 2.2 * (rnd(i, 3) - 0.5));
        o.rotation.set(a * 8 + i, a * 6 * rnd(i, 5), i); o.scale.setScalar(1.1); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
    },
    // a sneeze's worth, blown from a mouth: a = seconds since, dir = where he faces
    burst(a, from, dir) {
      im.visible = a >= 0 && a < 2.5; if (!im.visible) return;
      for (let i = 0; i < n; i++) {
        const sp = 1.2 + 2.6 * rnd(i, 1), k = (1 - Math.exp(-3 * a)) / 3 * sp, th = (rnd(i, 2) - 0.5) * 1.5, ph = (rnd(i, 3) - 0.25) * 1.0;
        const dx = dir[0] * Math.cos(th) - dir[2] * Math.sin(th), dz = dir[0] * Math.sin(th) + dir[2] * Math.cos(th);
        o.position.set(from[0] + dx * k, from[1] + Math.sin(ph) * k + 0.35 * a * a, from[2] + dz * k);
        o.rotation.set(a * 9 + i, a * 7 * rnd(i, 5), i); o.scale.setScalar(Math.min(1, a * 12)); o.updateMatrix(); im.setMatrixAt(i, o.matrix);
      }
      im.instanceMatrix.needsUpdate = true;
    },
  };
}
