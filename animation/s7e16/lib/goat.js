// The Only Witness, case 16: two goats. They carry the film, so they are built with some care, and they are never funny on purpose.
// A goat stands on the origin and looks along +z. Everything it does is one call: goat.pose({...}). Angles in degrees; neck and head are
// absolute (measured from the floor, not from the part before), so a goat can sit up straight and still look you in the eye.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, canvasTexture, rng } from '../../src/toon.js';
import { geo } from '../../src/rig.js';
import { painted } from '../../s7e7/lib/studio.js';

const PI = Math.PI, D = PI / 180, V3 = THREE.Vector3, V = (a) => new V3(...a), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, k) => a + (b - a) * k;
export const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 28, 20);
export function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) { const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale); o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o; }
export function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const thin = (m, k = 0.0008) => { m.userData.outlineParameters.thickness = k; return m; }, noLine = (m) => { m.userData.outlineParameters = { visible: false }; return m; };

// ------------------------------------------------------------------ a body part: rings of width RX and height RY along the points P. u runs round, v runs along
const cr = (L, u) => { const n = L.length - 1, x = clamp(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, a = L[Math.max(0, i - 1)], b = L[i], c = L[i + 1], d = L[Math.min(n, i + 2)]; return 0.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); };
export function skin(P, RX, RY = RX, { n = 40, m = 28, side = [1, 0, 0], fn } = {}) {
  const X = [0, 1, 2].map((k) => P.map((p) => p[k])), at = (u) => new V3(cr(X[0], u), cr(X[1], u), cr(X[2], u));
  const ring = (u) => { const c = at(u), T = at(Math.min(1, u + 0.004)).sub(at(Math.max(0, u - 0.004))).normalize(), S = V(side); S.addScaledVector(T, -S.dot(T)).normalize(); return { c, T, S, N: new V3().crossVectors(T, S).normalize(), rx: Math.max(1e-4, cr(RX, u)), ry: Math.max(1e-4, cr(RY, u)) }; };
  const pos = [], uv = [], idx = [], pt = (R, u, a) => { const k = fn ? fn(u, a) : 1; return R.c.clone().addScaledVector(R.S, Math.cos(a) * R.rx * k).addScaledVector(R.N, Math.sin(a) * R.ry * k); };
  for (let i = 0; i <= n; i++) { const R = ring(i / n); for (let j = 0; j <= m; j++) { const p = pt(R, i / n, j / m * 2 * PI); pos.push(p.x, p.y, p.z); uv.push(j / m, i / n); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + 1, c = a + m + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; for (let i = 0; i <= n; i++) { const a = i * (m + 1), b = a + m, v = new V3(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); }
  g.userData.at = (u, a) => { const R = ring(u); return { p: pt(R, u, a), n: R.S.clone().multiplyScalar(Math.cos(a) / R.rx).addScaledVector(R.N, Math.sin(a) / R.ry).normalize(), t: R.T }; }; return g;
}
// hair in locks: each one [root, direction, length, width, curl, which way is flat]. All of them in one mesh
export function locks(L, { seg = 5, k = 6 } = {}) {
  const pos = [], idx = []; let q = 0;
  for (const [p0, d0, len, w, curl = new V3(), nn] of L) {
    const d = d0.clone().normalize(), ref = nn || (Math.abs(d.x) > 0.8 ? new V3(0, 1, 0) : new V3(1, 0, 0));
    for (let i = 0; i <= seg; i++) { const s = i / seg, c = p0.clone().addScaledVector(d, len * s).addScaledVector(curl, len * s * s), T = d.clone().addScaledVector(curl, 2 * s).normalize(), S = new V3().crossVectors(ref, T).normalize(), N = new V3().crossVectors(T, S), r = i === seg ? 1e-4 : w * Math.pow(1 - s, 0.72) * (0.62 + 0.38 * Math.sin(Math.min(1, s * 3) * PI / 2)); for (let j = 0; j < k; j++) { const a = j / k * 2 * PI, v = c.clone().addScaledVector(S, Math.cos(a) * r).addScaledVector(N, Math.sin(a) * r * 0.5); pos.push(v.x, v.y, v.z); } }
    for (let i = 0; i < seg; i++) for (let j = 0; j < k; j++) { const a = q + i * k + j, b = q + i * k + (j + 1) % k, c = a + k, e = b + k; idx.push(a, b, c, b, e, c); } q += (seg + 1) * k;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Array(pos.length / 3 * 2).fill(0.5), 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

// ------------------------------------------------------------------ two coats
export const CREAM = { fur: '#e2d9c6', hi: '#f3ecdc', lo: '#c3b394', dark: '#a98f68', nose: '#b58d7c', lid: '#cdb39a', ear: '#bd9482', horn: ['#94866f', '#5b4d3d'], hoof: '#4a3f35', legs: '#d8ccb2', beard: '#f0e8d6', seed: 5, stripe: false };
export const BROWN = { fur: '#6e4529', hi: '#8d6040', lo: '#4a2d1b', dark: '#1a1411', nose: '#3b2b26', lid: '#2a1b13', ear: '#6b4a3c', horn: ['#5d5246', '#332a24'], hoof: '#26201c', legs: '#1b1512', beard: '#1d1613', seed: 9, stripe: true };
const tx = (c) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const hair = (H, draw, flow, n = 2600, o = {}) => toon('#ffffff', { map: tx(painted(512, H, draw, flow, { n, len: 30, w: 3.0, seed: 7, jitter: 13, ...o })) });
const blob = (x, a, b, rx, ry, c, k = 1) => { x.save(); x.translate(a, b); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, c); g.addColorStop(1, c + '00'); x.globalAlpha = k; x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); };
// on every canvas: x is round the part (0 = left side, a quarter = the top, three quarters = underneath), y runs from the far end (top) to the near end (bottom)
const bodyC = (C) => (x, W, H) => { x.fillStyle = C.fur; x.fillRect(0, 0, W, H); for (const q of [0.75]) blob(x, W * q, H / 2, W * 0.24, H * 0.7, C.lo, 0.9); blob(x, W * 0.08, H * 0.5, W * 0.12, H * 0.5, C.hi, 0.55); blob(x, W * 0.42, H * 0.5, W * 0.12, H * 0.5, C.hi, 0.55); if (C.stripe) { x.fillStyle = C.dark; x.fillRect(W * 0.215, 0, W * 0.07, H); blob(x, W * 0.75, H / 2, W * 0.2, H * 0.6, C.dark, 1); blob(x, W * 0.5, H, W * 0.5, H * 0.16, C.dark, 0.7); } };
const neckC = (C) => (x, W, H) => { x.fillStyle = C.fur; x.fillRect(0, 0, W, H); blob(x, W * 0.75, H * 0.5, W * 0.2, H * 0.6, C.stripe ? C.dark : C.hi, 0.85); if (C.stripe) { x.fillStyle = C.dark; x.fillRect(W * 0.2, 0, W * 0.1, H); } };
const headC = (C) => (x, W, H) => { x.fillStyle = C.fur; x.fillRect(0, 0, W, H); if (C.stripe) { const p = (q, w0, w1, c) => { x.fillStyle = c; x.beginPath(); x.moveTo(W * q - w0, H); x.lineTo(W * q + w0, H); x.lineTo(W * q + w1, 0); x.lineTo(W * q - w1, 0); x.fill(); }; p(0.25, 44, 40, C.dark); for (const s of [-1, 1]) { x.strokeStyle = '#a07a55'; x.lineWidth = 24; x.beginPath(); x.moveTo(W * 0.25 + s * 62, H * 0.8); x.quadraticCurveTo(W * 0.25 + s * 72, H * 0.4, W * 0.25 + s * 62, 0); x.stroke(); } blob(x, W * 0.5, H * 0.3, 66, H * 0.4, C.dark, 0.9); blob(x, 0, H * 0.3, 66, H * 0.4, C.dark, 0.9); blob(x, W, H * 0.3, 66, H * 0.4, C.dark, 0.9); x.fillStyle = '#8f735c'; x.fillRect(0, 0, W, H * 0.13); } else { blob(x, W * 0.25, H * 0.5, 60, H * 0.5, C.hi, 0.9); for (const q of [0.02, 0.48, 1.02]) blob(x, W * q, H * 0.62, 60, 60, C.lo, 0.6); const g = x.createLinearGradient(0, 0, 0, H * 0.24); g.addColorStop(0, '#c49f8b'); g.addColorStop(0.5, '#cdb096'); g.addColorStop(1, '#cdb09600'); x.fillStyle = g; x.fillRect(0, 0, W, H * 0.24); } };
const legC = (C, from) => (x, W, H) => { x.fillStyle = C.fur; x.fillRect(0, 0, W, H); const g = x.createLinearGradient(0, H * (1 - from), 0, 0); g.addColorStop(0, C.legs + '00'); g.addColorStop(0.5, C.legs); x.fillStyle = g; x.fillRect(0, 0, W, H); };
// the eye: amber, and a pupil that lies on its side
const EYEC = (() => { const c = makeCanvas(1024, 512), x = c.getContext('2d'), r = rng(12), X = 256, Y = 256, R = 172; x.fillStyle = '#1a100a'; x.fillRect(0, 0, 1024, 512); const g = x.createRadialGradient(X, Y, 20, X, Y, R); g.addColorStop(0, '#f2b945'); g.addColorStop(0.55, '#dd962c'); g.addColorStop(0.86, '#a7611c'); g.addColorStop(1, '#3d1f0c'); x.fillStyle = g; x.beginPath(); x.arc(X, Y, R, 0, 7); x.fill(); for (let i = 0; i < 150; i++) { const a = r() * 2 * PI, q = 60 + 40 * r(), e = 120 + 44 * r(); x.strokeStyle = r() < 0.5 ? 'rgba(90,44,10,0.32)' : 'rgba(255,214,120,0.34)'; x.lineWidth = 1.5 + 2 * r(); x.beginPath(); x.moveTo(X + q * Math.cos(a), Y + q * Math.sin(a)); x.lineTo(X + e * Math.cos(a), Y + e * Math.sin(a)); x.stroke(); } x.fillStyle = '#0c0705'; x.beginPath(); x.roundRect(X - 98, Y - 33, 196, 66, 22); x.fill(); return c; })();

// ------------------------------------------------------------------ the shape of the head
const S = [[-0.062, 0.03, -0.02, 0.01], [-0.045, 0.055, -0.045, 0.037], [-0.015, 0.071, -0.058, 0.0515], [0.022, 0.07, -0.06, 0.0555], [0.058, 0.059, -0.056, 0.0465], [0.1, 0.0435, -0.049, 0.0395], [0.14, 0.0315, -0.044, 0.0345], [0.18, 0.0215, -0.0405, 0.0325], [0.21, 0.015, -0.039, 0.0335], [0.236, 0.005, -0.0365, 0.0318], [0.253, -0.007, -0.0315, 0.0225], [0.261, -0.016, -0.025, 0.006]];
const J = [[-0.012, -0.002, -0.02, 0.012], [0.015, 0.004, -0.034, 0.031], [0.06, 0.002, -0.041, 0.0345], [0.11, -0.002, -0.04, 0.0315], [0.155, -0.004, -0.0355, 0.0275], [0.195, -0.004, -0.031, 0.0262], [0.222, -0.0045, -0.0275, 0.023], [0.238, -0.008, -0.021, 0.0125], [0.243, -0.012, -0.017, 0.003]];
const skullG = () => skin(S.map(([z, a, b]) => [0, (a + b) / 2, z]), S.map((s) => s[3]), S.map((s) => (s[1] - s[2]) / 2), { n: 48, m: 34, fn: (u, a) => 1 - 0.055 * Math.max(0, Math.sin(a)) ** 2 * Math.abs(Math.cos(a)) * 4 });
const jawG = () => skin(J.map(([z, a, b]) => [0, (a + b) / 2, z]), J.map((s) => s[3]), J.map((s) => (s[1] - s[2]) / 2), { n: 34, m: 26 }), hornG = (s) => skin([[s * 0.02, 0.046, -0.01], [s * 0.0235, 0.07, -0.011], [s * 0.031, 0.104, -0.022], [s * 0.042, 0.132, -0.045], [s * 0.055, 0.148, -0.076], [s * 0.067, 0.151, -0.106], [s * 0.073, 0.146, -0.122]], [0.0148, 0.0145, 0.013, 0.0108, 0.008, 0.0047, 0.0008], [0.0185, 0.018, 0.016, 0.013, 0.0094, 0.0054, 0.0008], { n: 70, m: 18, fn: (u) => 1 + 0.045 * (u < 0.8 ? 1 : 0) * Math.max(0, Math.sin(u * 2 * PI * 12)) }), earG = (s) => skin([[0, 0, 0], [s * 0.03, 0.002, 0.002], [s * 0.075, 0, 0.004], [s * 0.115, -0.006, 0.004], [s * 0.145, -0.014, 0.002], [s * 0.156, -0.018, 0.0]], [0.011, 0.02, 0.0295, 0.026, 0.0135, 0.0006], [0.011, 0.0125, 0.0095, 0.007, 0.0045, 0.0004], { n: 24, m: 18, side: [0, 1, 0] });
// the family crest: the same head, looking down its nose, in gilt
export function crest(parent, m) {
  const g = group(parent), k = group(g), h = group(k, [0, 0.05, 0]); k.scale.set(1.22, 1.22, 0.42); h.rotation.x = 0.86; add(h, skullG(), m); add(h, jawG(), m, [0, -0.036, 0]); for (const s of [-1, 1]) { add(k, earG(s), m, [s * 0.044, 0.052, -0.02], { rot: [0, 0, s * -0.16], scale: [0.86, 1, 1] }); add(k, skin([[s * 0.018, 0.075, 0], [s * 0.028, 0.12, 0.012], [s * 0.056, 0.152, 0.014], [s * 0.094, 0.158, 0.008], [s * 0.122, 0.138, 0]], [0.0175, 0.0165, 0.013, 0.0085, 0.001], [0.0175, 0.0165, 0.013, 0.0085, 0.001], { n: 36, m: 14, side: [0, 0, 1], fn: (u) => 1 + 0.06 * Math.max(0, Math.sin(u * 60)) }), m); add(h, SPH, m, [s * 0.041, 0.034, 0.04], { scale: [0.017, 0.015, 0.02] }); }
  const L = []; for (let i = 0; i < 9; i++) { const a = i / 8 * 2 - 1; L.push([new V3(a * 0.016, -0.135, 0.09), new V3(a * 0.2, -1, 0), 0.085 - 0.03 * Math.abs(a), 0.0085, new V3(), new V3(0, 0, 1)]); } add(k, locks(L), m); return g;
}

// ------------------------------------------------------------------ the goat
const Q = (yaw, pitch, roll = 0) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch * D, yaw * D, roll * D, 'YXZ'));
const orient = (o, dir, fwd) => { const y = dir.clone().multiplyScalar(-1).normalize(), x = new V3().crossVectors(y, fwd).normalize(), z = new V3().crossVectors(x, y); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); };
export const FEET = { FL: [0.088, 0, 0.27], FR: [-0.088, 0, 0.3], HL: [0.088, 0, -0.42], HR: [-0.088, 0, -0.38] };
export function buildGoat(parent, C = CREAM, { napkin = false } = {}) {
  const root = group(parent), body = group(root), neck = group(body, [0, 0.05, 0.3]), head = group(neck, [0, 0.0, 0.355]), r = rng(C.seed), R = (a, b) => a + (b - a) * r(), fur = toon(C.fur), lk = thin(toon(C.fur), 0.0009), lkH = thin(toon(C.hi), 0.0009), lkD = thin(toon(C.stripe ? C.dark : C.lo), 0.0009);
  // the barrel
  const BG = skin([[0, 0.02, -0.475], [0, 0.017, -0.455], [0, 0.006, -0.4], [0, -0.018, -0.28], [0, -0.038, -0.12], [0, -0.044, 0.05], [0, -0.026, 0.2], [0, -0.002, 0.31], [0, 0.018, 0.385], [0, 0.03, 0.42], [0, 0.032, 0.432]], [0.008, 0.055, 0.104, 0.138, 0.156, 0.164, 0.154, 0.128, 0.088, 0.044, 0.006], [0.008, 0.075, 0.142, 0.186, 0.211, 0.222, 0.208, 0.182, 0.136, 0.072, 0.008], { n: 46, m: 34 });
  add(body, BG, hair(512, bodyC(C), (u) => (u < 0.25 || u > 0.75 ? PI - 0.5 : 0.5), 3400));
  const L1 = [], L2 = [], L3 = [], LS = [], dn = (n, x, y, z, k = 0.4) => n.clone().multiplyScalar(k).add(new V3(x, y, z));
  for (let i = 0; i < 230; i++) { const u = 0.13 + 0.76 * ((i + r()) / 230), s = i % 2 ? 1 : -1, w = r() ** 1.5, a = -PI / 2 + s * (0.04 + 0.95 * w), q = BG.userData.at(u, a); (C.stripe ? L3 : w > 0.45 ? LS : L1).push([q.p.addScaledVector(q.n, -0.014), dn(q.n, 0, -0.95, R(-0.42, -0.22), 0.16), R(0.055, 0.08) * (1 - 0.25 * w), R(0.0085, 0.0125), new V3(0, -0.1, -0.3), q.n]); }
  for (let i = 0; i < 90; i++) { const u = 0.1 + 0.8 * r(), s = i % 2 ? 1 : -1, a = (s > 0 ? 0 : PI) + s * R(-0.5, 0.95), q = BG.userData.at(u, a); LS.push([q.p.addScaledVector(q.n, -0.008), dn(q.n, 0, -0.8, -0.5, 0.16), R(0.045, 0.07), R(0.009, 0.013), new V3(0, -0.1, -0.2), q.n]); }
  for (let i = 0; i < 30; i++) { const u = 0.86 + 0.11 * r(), a = -PI / 2 + R(-1.5, 1.5), q = BG.userData.at(u, a); (C.stripe ? L3 : L2).push([q.p.addScaledVector(q.n, -0.014), dn(q.n, 0, -1, 0.05, 0.42), R(0.07, 0.11), R(0.012, 0.018), new V3(0, -0.25, -0.1), q.n]); }
  for (let i = 0; i < 26; i++) { const u = 0.06 + 0.86 * (i / 25), q = BG.userData.at(u, PI / 2 + R(-0.14, 0.14)); (C.stripe ? L3 : L1).push([q.p.addScaledVector(q.n, -0.01), dn(q.n, R(-0.2, 0.2), 0, -1, 0.42), R(0.035, 0.05), 0.011, new V3(0, -0.1, 0), q.n]); }
  for (let i = 0; i < 18; i++) { const q = BG.userData.at(R(0.02, 0.1), R(0, 2 * PI)); L1.push([q.p.addScaledVector(q.n, -0.01), dn(q.n, 0, -1, -0.2, 0.5), R(0.05, 0.07), 0.013, new V3(0, -0.2, 0), q.n]); }
  add(body, locks(L1), lk); add(body, locks(LS), noLine(toon(C.fur))); if (L2.length) add(body, locks(L2), lkH); if (L3.length) add(body, locks(L3), lkD);
  // the neck
  const NG = skin([-0.13, -0.08, 0.02, 0.13, 0.24, 0.33, 0.385, 0.412].map((z, i) => [0, [0, 0, 0, 0, 0, 0.002, 0.004, 0.004][i], z]), [0.06, 0.12, 0.112, 0.085, 0.066, 0.057, 0.044, 0.008], [0.08, 0.152, 0.139, 0.106, 0.083, 0.071, 0.054, 0.008], { n: 30, m: 26 });
  add(neck, NG, hair(256, neckC(C), () => PI / 2, 1500)); { const A = [], B = []; for (let i = 0; i < 40; i++) { const u = R(0.2, 0.84), a = -PI / 2 + R(-1.25, 1.25), q = NG.userData.at(u, a); (C.stripe ? B : A).push([q.p.addScaledVector(q.n, -0.012), dn(q.n, 0, -0.45, -0.85, 0.24), R(0.055, 0.085), R(0.01, 0.015), new V3(0, -0.12, -0.15), q.n]); } for (let i = 0; i < 24; i++) { const u = R(0.16, 0.9), q = NG.userData.at(u, PI / 2 + R(-0.4, 0.4)); (C.stripe ? B : A).push([q.p.addScaledVector(q.n, -0.01), dn(q.n, R(-0.3, 0.3), 0.1, -1, 0.34), R(0.035, 0.055), 0.011, new V3(0, -0.1, 0), q.n]); } add(neck, locks(A.length ? A : B), A.length ? lkH : lkD); const Z = []; for (let i = 0; i < 74; i++) { const a = i / 74 * 2 * PI, q = NG.userData.at(R(0.2, 0.36), a); Z.push([q.p.addScaledVector(q.n, -0.008), dn(q.n, 0, -0.25 * Math.sin(a), -1, 0.12), R(0.075, 0.11), R(0.013, 0.018), new V3(0, -0.12, -0.1), q.n]); } add(neck, locks(Z), noLine(toon(C.fur))); }

  // the head: a long narrow wedge. Its own axes: +z is the nose, +y the top
  const HG = skullG();
  add(head, HG, hair(512, headC(C), () => PI / 2, 2400, { len: 24, w: 2.6 }));
  const soft = noLine(toon(C.stripe ? '#241a15' : C.hi)), dark = noLine(toon('#1c1210')), nose = thin(toon(C.nose), 0.0008);
  // brows, cheekbones, lips
  for (const s of [-1, 1]) {  add(head, SPH, noLine(toon(C.stripe ? '#8f735c' : '#cbab95')), [s * 0.0145, -0.0245, 0.2335], { scale: [0.0185, 0.0135, 0.0225] }); }
  // the nose, two nostrils like commas, and the line down to the lip
  add(head, SPH, nose, [0, -0.004, 0.2492], { rot: [0.5, 0, 0], scale: [0.0205, 0.0135, 0.0095] }); add(head, geo.tube([[0, -0.012, 0.258], [0, -0.022, 0.2595], [0, -0.034, 0.2545]], 0.0011, 8), dark, [0, 0, 0], { cast: false });
  for (const s of [-1, 1]) add(head, geo.tube([[0, -0.0335, 0.2548], [s * 0.012, -0.0372, 0.2505], [s * 0.0255, -0.0388, 0.232], [s * 0.0325, -0.0402, 0.2], [s * 0.0342, -0.0412, 0.155], [s * 0.0372, -0.04, 0.118]], 0.0011, 30), dark, [0, 0, 0], { cast: false });
  for (const s of [-1, 1]) add(head, skin([[s * 0.0048, -0.0105, 0.2582], [s * 0.0085, -0.0085, 0.2578], [s * 0.0122, -0.0055, 0.2555], [s * 0.0152, -0.0022, 0.2525], [s * 0.0166, 0.0008, 0.2495]], [0.0004, 0.0022, 0.0034, 0.0026, 0.0004], [0.0004, 0.0018, 0.0026, 0.002, 0.0004], { n: 16, m: 10, side: [0, 1, 0] }), dark, [0, 0, 0], { cast: false });
  // the lower jaw, and the beard that hangs from it
  let beard; const jaw = group(head, [0, -0.036, 0.0]);   add(jaw, jawG(), thin(toon(C.stripe ? '#6d5442' : C.fur), 0.0011));
  { const B = [], bm = thin(toon(C.beard), 0.0009); for (let i = 0; i < 17; i++) { const a = i / 16 * 2 - 1, k = 1 - a * a; B.push([new V3(a * 0.019, -0.002 - 0.006 * k, R(-0.02, 0.022)), new V3(a * 0.22, -1, R(-0.18, 0.05)), R(0.08, 0.095) + 0.05 * k, R(0.0085, 0.0115), new V3(-a * 0.12, 0, -0.1), new V3(0, 0, 1)]); } beard = group(jaw, [0, -0.022, 0.178]); add(beard, locks(B, { seg: 7 }), bm); }
  // eyes
  const eyes = []; for (const s of [-1, 1]) {
    const e = group(head, [s * 0.0385, 0.0245, 0.041], s * 40 * D), k = 0.0208, ball = add(e, SPH, noLine(toon('#ffffff', { map: tx(EYEC), emissive: '#6a3a0c', emissiveIntensity: 0.25 })), [0, 0, 0], { scale: [k, k, k], cast: false });
    add(e, SPH, noLine(new THREE.MeshBasicMaterial({ color: '#fff6e0' })), [s * -0.0055 - 0.002, 0.0085, 0.0187], { scale: [0.0025, 0.0025, 0.0012], cast: false });
    { const bm = noLine(toon(C.stripe ? C.dark : C.fur)); add(e, SPH, bm, [s * -0.004, 0.0158, -0.0015], { rot: [0.62, 0, s * 0.16], scale: [0.0265, 0.0078, 0.0195] }); add(e, SPH, bm, [s * 0.002, -0.0185, -0.001], { rot: [-0.4, 0, 0], scale: [0.0225, 0.009, 0.0165] }); } const lm = thin(toon(C.lid, { side: THREE.DoubleSide }), 0.0008), up = group(e), lo = group(e); add(up, new THREE.SphereGeometry(k * 1.1, 30, 14, 0, 2 * PI, 0, PI / 2), lm, [0, 0, 0], { cast: false }); add(up, geo.torus(k * 1.1, 0.0012), dark, [0, 0, 0], { rot: [PI / 2, 0, 0], cast: false }); add(lo, new THREE.SphereGeometry(k * 1.08, 30, 14, 0, 2 * PI, PI / 2, PI / 2), lm, [0, 0, 0], { cast: false }); add(lo, geo.torus(k * 1.08, 0.0009), dark, [0, 0, 0], { rot: [PI / 2, 0, 0], cast: false });
    eyes.push({ s, e, ball, up, lo });
  }
  // ears: they stick out sideways and hang a little
  const ears = []; for (const s of [-1, 1]) {
    const j = group(head, [s * 0.041, 0.041, -0.02]), out = earG(s), inn = skin([[s * 0.022, 0.0, 0.0125], [s * 0.05, 0, 0.0125], [s * 0.08, -0.001, 0.0115], [s * 0.112, -0.006, 0.009], [s * 0.138, -0.012, 0.005]], [0.0008, 0.0145, 0.0195, 0.0155, 0.0008], [0.0004, 0.0024, 0.003, 0.0024, 0.0004], { n: 18, m: 12, side: [0, 1, 0] });
    add(j, out, thin(toon(C.stripe ? C.dark : C.fur), 0.0011)); add(j, inn, noLine(toon(C.ear)), [0, 0, 0], { cast: false }); const F = []; for (let i = 0; i < 5; i++) F.push([new V3(s * (0.01 + 0.012 * i), -0.004 + 0.004 * (i % 2), 0.011), new V3(s, -0.25, 0.1), 0.034, 0.005, new V3(0, -0.15, 0), new V3(0, 0, 1)]); add(j, locks(F), noLine(toon(C.hi)), [0, 0, 0], { cast: false }); ears.push({ s, j });
  }
  // horns with rings, and a fringe between them
  const hc = (() => { const c = makeCanvas(64, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, C.horn[0]); g.addColorStop(1, C.horn[1]); x.fillStyle = g; x.fillRect(0, 0, 64, 256); for (let i = 0; i < 15; i++) { x.fillStyle = 'rgba(20,12,6,0.28)'; x.fillRect(0, 252 - i * 13, 64, 4); x.fillStyle = 'rgba(255,236,200,0.14)'; x.fillRect(0, 246 - i * 13, 64, 4); } return tx(c); })();
  for (const s of [-1, 1]) add(head, hornG(s), toon('#ffffff', { map: hc }));
  { const F = []; for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 2; F.push([new V3(a * 0.026, 0.064 - 0.006 * a * a, 0.0 + R(-0.012, 0.008)), new V3(a * 0.35, 0.18, 1), R(0.045, 0.066) * (1 - 0.25 * Math.abs(a)), R(0.0085, 0.0115), new V3(a * 0.1, -0.62, 0.0), new V3(0, 1, 0.2)]); } add(head, locks(F, { seg: 6 }), C.stripe ? lkD : lkH); }

  // legs: two bones and a hoof, set from the hoof up
  const A = { F: 0.286, f: 0.198, H: 0.35, h: 0.234 }, m1 = hair(256, legC(C, 0.55), () => PI / 2, 900), m2 = toon(C.legs), hm = thin(toon(C.hoof), 0.0011);
  const FU = skin([[0, 0.05, 0], [0, 0, 0], [0, -0.08, 0.002], [0, -0.16, 0.002], [0, -0.235, 0.002], [0, -0.292, 0.002], [0, -0.316, 0.002]], [0.015, 0.045, 0.043, 0.0345, 0.0265, 0.0262, 0.01], [0.02, 0.062, 0.056, 0.043, 0.031, 0.0295, 0.01], { n: 26, m: 20 }), FL = skin([[0, 0.014, 0.002], [0, 0, 0.003], [0, -0.03, 0.0], [0, -0.095, -0.002], [0, -0.155, -0.002], [0, -0.197, 0], [0, -0.22, 0.002]], [0.01, 0.0262, 0.0212, 0.0165, 0.0165, 0.0205, 0.009], [0.01, 0.0285, 0.024, 0.0185, 0.019, 0.0235, 0.01], { n: 26, m: 18 });
  const HU = skin([[0, 0.1, -0.01], [0, 0.04, 0.0], [0, -0.06, 0.022], [0, -0.16, 0.022], [0, -0.26, 0.006], [0, -0.34, -0.002], [0, -0.376, -0.006]], [0.02, 0.066, 0.064, 0.045, 0.028, 0.0235, 0.009], [0.03, 0.112, 0.107, 0.071, 0.041, 0.0315, 0.012], { n: 28, m: 22 }), HL = skin([[0, 0.016, -0.004], [0, 0, -0.004], [0, -0.04, 0], [0, -0.12, 0], [0, -0.19, 0], [0, -0.23, 0], [0, -0.255, 0.002]], [0.01, 0.0238, 0.0195, 0.0168, 0.0168, 0.0205, 0.009], [0.012, 0.035, 0.0255, 0.0195, 0.0195, 0.0238, 0.01], { n: 26, m: 18 });
  const fr = (G, n, z, len) => { const L = []; for (let i = 0; i < n; i++) { const q = G.userData.at(R(0.16, 0.6), -PI / 2 + R(-1.0, 1.0)); L.push([q.p.addScaledVector(q.n, -0.01), dn(q.n, 0, -1, z, 0.25), R(len * 0.7, len), 0.011, new V3(0, -0.1, 0), q.n]); } return locks(L); };
  const legs = {}; for (const k of ['FL', 'FR', 'HL', 'HR']) { const f = k[0] === 'F', s = k[1] === 'L' ? 1 : -1, U = group(root), Lo = group(root), H = group(root); add(U, f ? FU : HU, m1); add(U, fr(f ? FU : HU, f ? 8 : 16, -0.2, f ? 0.04 : 0.06), lk); add(Lo, f ? FL : HL, m2); add(H, skin([[0, 0.006, -0.002], [0, -0.012, 0.002], [0, -0.034, 0.011], [0, -0.05, 0.018], [0, -0.058, 0.02]], [0.012, 0.0205, 0.0185, 0.0215, 0.012], [0.012, 0.0225, 0.0205, 0.0245, 0.014], { n: 12, m: 16 }), m2); for (const q of [-1, 1]) add(H, geo.cyl(0.0158, 0.0215, 0.04, 18), hm, [q * 0.0128, -0.068, 0.0235], { rot: [-0.2, q * 0.1, 0], scale: [0.62, 1, 1.32] }); legs[k] = { f, s, U, Lo, H, hip: f ? [s * 0.086, -0.035, 0.27] : [s * 0.082, 0.0, -0.33], a: f ? A.F : A.H, b: f ? A.f : A.h }; }
  // a short tail that stands up
  const tail = group(body, [0, 0.085, -0.445]); { const T = []; for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 2; T.push([new V3(a * 0.014, R(-0.01, 0.012), 0), new V3(a * 0.4, 0.78, -0.7), R(0.095, 0.125) * (1 - 0.3 * Math.abs(a)), R(0.0105, 0.014), new V3(a * 0.12, -0.22, -0.18), new V3(0, 0.6, 0.6)]); } add(tail, locks(T, { seg: 6 }), C.stripe ? lkD : lkH); }
  // dinner dress
  const cloth = napkin ? buildNapkin(neck) : null, collar = group(neck, [0, -0.002, 0.2]); { const lt = toon('#4a1d16'), br = toon('#c79a48'); add(collar, new THREE.TorusGeometry(1, 0.14, 10, 40), lt, [0, 0, 0], { scale: [0.075, 0.0955, 0.07] }); add(collar, geo.torus(0.014, 0.0032), br, [0, -0.108, 0], { rot: [0, PI / 2, 0] }); } collar.visible = !napkin;

  const G = { root, body, neck, head, jaw, eyes, ears, tail, legs, cloth, collar, C };
  G.pose = ({ pos = [0, 0, 0], yaw = 0, y = 0.6, z = 0, lean = 0, pitch = 0, sway = 0, neck: np = [54, 0], head: hp = [30, 0, 0], jaw: [js, jo] = [0, 0], lid = 0.3, eye = [0, 0], ear = [0, 0], wag = 0, feet = FEET, hoof = {}, hind = true, bib = 0 } = {}) => {
    root.position.set(...pos); root.rotation.set(0, yaw * D, 0); body.position.set(lean, y, z); const qb = Q(sway, -pitch), qn = Q(np[1], -np[0]), qh = Q(hp[1], hp[0], hp[2] || 0); body.quaternion.copy(qb); neck.quaternion.copy(qb.clone().invert().multiply(qn)); head.quaternion.copy(qn.clone().invert().multiply(qh));
    jaw.position.set(js, -0.036 - jo * 0.4, 0); jaw.rotation.set(jo * 5.2, js * 1.2, js * 3);
    for (const o of eyes) { o.ball.rotation.set(0, 0, 0); o.ball.quaternion.setFromEuler(new THREE.Euler(eye[1] * D, eye[0] * D, -o.s * hp[0] * D * 0.64, 'YXZ')); o.up.rotation.x = mix(-46, 34, lid) * D; o.lo.rotation.x = mix(38, 26, lid) * D; o.up.rotation.z = o.s * -0.1; }
    for (const o of ears) { const e = ear[o.s > 0 ? 0 : 1]; o.j.rotation.set(-0.2, o.s * (-0.12 - 0.5 * e), o.s * (-0.3 + 0.5 * e)); }
    tail.rotation.set(0, 0, wag * D); beard.rotation.set(-hp[0] * D * 0.82, 0, -(hp[2] || 0) * D + js * 4);
    const M = new THREE.Matrix4().compose(body.position, qb, new V3(1, 1, 1)); for (const k in legs) {
      const l = legs[k], vis = l.f || hind; l.U.visible = l.Lo.visible = l.H.visible = vis; if (!vis) continue; const h = V(l.hip).applyMatrix4(M), ft = feet[k] || FEET[k], hf = hoof[k] || 0, e = new V3(ft[0], ft[1] + 0.088 * Math.cos(hf * D), ft[2] - 0.012 - 0.088 * Math.sin(hf * D)), d = e.clone().sub(h), len = Math.min(d.length(), l.a + l.b - 0.002), u = d.clone().normalize(), pole = new V3(0, 0, l.f ? 1 : -1); pole.addScaledVector(u, -pole.dot(u)).normalize();
      const ca = clamp((l.a * l.a + len * len - l.b * l.b) / (2 * l.a * len), -1, 1), sa = Math.sqrt(1 - ca * ca), du = u.clone().multiplyScalar(ca).addScaledVector(pole, sa), kn = h.clone().addScaledVector(du, l.a), end = h.clone().addScaledVector(u, len), dl = end.clone().sub(kn).normalize(), fw = new V3(0, 0, 1);
      l.U.position.copy(h); orient(l.U, du, fw); l.Lo.position.copy(kn); orient(l.Lo, dl, fw); l.H.position.copy(end); l.H.rotation.set(hf * D, 0, 0);
    }
    if (cloth) cloth.set(np[0] - bib); return G;
  };
  G.dress = (dinner) => { if (cloth) cloth.g.visible = dinner; collar.visible = !dinner; }; G.ring = () => { root.updateMatrixWorld(true); return collar.localToWorld(new V3(0, -0.12, 0)).toArray(); };
  G.face = () => { root.updateMatrixWorld(true); return head.localToWorld(new V3(0, 0, 0.1)).toArray(); };
  const coat = new Map(); root.traverse((o) => { const m = o.material; if (m && m.color && !m.isMeshBasicMaterial) coat.set(m, m.color.clone()); }); G.tone = (k) => coat.forEach((c, m) => m.color.copy(c).multiplyScalar(k));      // white fur between two lamps wants a smaller stop
  G.pose(); return G;
}
// a napkin, tied at the back. The bib hangs straight down whatever the neck is doing
export function buildNapkin(neck) {
  const g = group(neck, [0, -0.002, 0.185]), m = toon('#eef0f4', { side: THREE.DoubleSide, emissive: '#7f92b4', emissiveIntensity: 0.3 }), mb = toon('#ffffff', { side: THREE.DoubleSide, emissive: '#7f92b4', emissiveIntensity: 0.26, map: (() => { const c = makeCanvas(256, 256), x = c.getContext('2d'); x.fillStyle = '#eef0f4'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#7a1f2a'; x.lineWidth = 7; x.strokeRect(17, -40, 222, 279); x.lineWidth = 3; x.strokeRect(29, -40, 198, 266); return tx(c); })() }), ring = add(g, new THREE.TorusGeometry(1, 0.17, 12, 44), m, [0, 0, 0], { scale: [0.0755, 0.0965, 0.085] }); void ring;
  for (const s of [-1, 1]) add(g, skin([[0, 0.094, -0.004], [s * 0.03, 0.122, -0.014], [s * 0.06, 0.142, -0.03], [s * 0.078, 0.139, -0.05]], [0.004, 0.017, 0.021, 0.002], [0.003, 0.007, 0.0065, 0.001], { n: 14, m: 12, side: [0, 1, 0] }), m); add(g, SPH, m, [0, 0.097, -0.004], { scale: [0.015, 0.012, 0.014] });
  const b = group(g, [0, -0.078, 0]), nx = 22, ny = 18, G = new THREE.PlaneGeometry(1, 1, nx, ny), P = G.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) * 2, v = 0.5 - P.getY(i), w = 0.083 + 0.062 * Math.sin(Math.min(1, v * 1.5) * PI / 2) - 0.12 * Math.max(0, v - 0.55) ** 1.35, x = u * w, fold = 0.0085 * Math.sin(u * 9 + 0.6) * (0.25 + v); P.setXYZ(i, x, -v * (0.255 - 0.05 * u * u) + 0.035 * u * u * (1 - v), 0.02 + 0.036 * Math.sin(Math.min(1, v * 1.6) * PI / 2) - 0.075 * u * u * (1 - 0.35 * v) + fold); } G.computeVertexNormals(); add(b, G, mb);
  return { g, b, set(np) { b.rotation.x = np * D; } };
}
// what a goat does when nobody asks anything of it
export const chew = (t, k = 1, f = 1.35) => { const p = t * f * 2 * PI; return [0.0135 * Math.sin(p) * k, 0.012 * Math.max(0, Math.sin(p + 0.9)) ** 1.2 * k]; };
