// Round 17 props: a museum at night (arch, columns, gilt frames, a rope), an empty pedestal, a crown, an easel with a
// photograph on it, and hands with fingers you can count.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, rng, canvasTexture } from '../../src/toon.js';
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

export const BACKM = -3.0, MX = 3.0, MCEIL = 3.6, ARCH = [0.98, 0, BACKM];
const AW = 0.62, AH = 1.75;                                                  // half-width, springing height
function floorC() { const c = makeCanvas(256, 256), g = c.getContext('2d'), r = rng(3); g.fillStyle = '#e8e2d6'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#4a5a6a'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); g.lineWidth = 2; for (let i = 0; i < 12; i++) { g.strokeStyle = 'rgba(150,150,160,0.35)'; g.beginPath(); let x = r() * 256, y = r() * 256; g.moveTo(x, y); for (let k = 0; k < 4; k++) { x += (r() - 0.5) * 70; y += (r() - 0.5) * 70; g.lineTo(x, y); } g.stroke(); } return c; }
function wallC() { const c = makeCanvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#6e2430'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(255,200,170,0.09)'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const X = x * 64 + 32 + (y % 2) * 32, Y = y * 64 + 32; g.beginPath(); g.ellipse(X % 256, Y, 11, 19, 0, 0, 7); g.fill(); } return c; }
function portraitC(k) {
  const c = makeCanvas(300, 380), g = c.getContext('2d'), P = [['#2e4a3e', '#c49a78', '#2a2024'], ['#3a3a5a', '#e0b898', '#7a3a2a'], ['#5a4a2a', '#b88a68', '#d8d4c8']][k % 3];
  g.fillStyle = P[0]; g.fillRect(0, 0, 300, 380); g.fillStyle = 'rgba(255,240,200,0.12)'; g.beginPath(); g.ellipse(150, 160, 120, 150, 0, 0, 7); g.fill();
  g.fillStyle = P[2]; g.beginPath(); g.ellipse(150, 380, 128, 130, 0, 0, 7); g.fill(); g.fillStyle = '#efe8da'; g.beginPath(); g.ellipse(150, 268, 58, 26, 0, 0, 7); g.fill();
  g.fillStyle = P[1]; g.fillRect(130, 210, 40, 50); g.beginPath(); g.ellipse(150, 165, 52, 66, 0, 0, 7); g.fill(); g.fillStyle = P[2]; g.beginPath(); g.ellipse(150, 118, 58, 36, 0, Math.PI, 0); g.fill();
  g.fillStyle = '#1a1414'; for (const s of [-1, 1]) { g.beginPath(); g.arc(150 + s * 19, 162, 5, 0, 7); g.fill(); } g.strokeStyle = '#1a1414'; g.lineWidth = 4; g.beginPath(); if (k % 3 === 1) g.arc(150, 188, 13, 0.2, 2.9); else { g.moveTo(136, 197); g.lineTo(164, 197); } g.stroke(); if (k % 3 === 2) { g.fillStyle = P[2]; g.beginPath(); g.ellipse(150, 186, 26, 7, 0, 0, 7); g.fill(); }
  return c;
}
export function buildMuseum(scene) {
  const R = group(scene), D = 9.5, cream = toon('#e6dcc6'), crd = toon('#c8bca2'), gilt = toon('#d8a840'), dark = toon('#3a1a20');
  add(R, new THREE.PlaneGeometry(MX * 2, D), toon('#ffffff', { map: tex(floorC(), [5, 7.9]), outline: false }), [0, 0, BACKM + D / 2], { rot: FLAT, cast: false });
  const wall = (w, h) => toon('#ffffff', { map: tex(wallC(), [w / 1.3, h / 1.3]), outline: false });
  for (const s of [-1, 1]) add(R, new THREE.PlaneGeometry(D, MCEIL), wall(D, MCEIL), [s * MX, MCEIL / 2, BACKM + D / 2], { rot: [0, -s * Math.PI / 2, 0], cast: false });
  // the back wall, with an arch in it
  const sh = new THREE.Shape(); const x = ARCH[0]; sh.moveTo(-MX, 0); sh.lineTo(x - AW, 0); sh.lineTo(x - AW, AH); sh.absarc(x, AH, AW, Math.PI, 0, true); sh.lineTo(x + AW, 0); sh.lineTo(MX, 0); sh.lineTo(MX, MCEIL); sh.lineTo(-MX, MCEIL); sh.closePath();
  add(R, new THREE.ShapeGeometry(sh, 32), toon('#ffffff', { map: tex(wallC(), [1 / 1.3, 1 / 1.3]), outline: false }), [0, 0, BACKM], { cast: false });
  const tr = new THREE.Shape(); tr.moveTo(x - AW - 0.13, 0); tr.lineTo(x - AW - 0.13, AH); tr.absarc(x, AH, AW + 0.13, Math.PI, 0, true); tr.lineTo(x + AW + 0.13, 0); tr.lineTo(x + AW, 0); tr.lineTo(x + AW, AH); tr.absarc(x, AH, AW, 0, Math.PI, false); tr.lineTo(x - AW, 0); tr.closePath();
  add(R, new THREE.ExtrudeGeometry(tr, { depth: 0.1, bevelEnabled: false, curveSegments: 32 }), cream, [0, 0, BACKM - 0.02]);
  // through the arch: a blue room with a tall window
  add(R, new THREE.PlaneGeometry(4, 4), noOutline(toon('#22304e')), [x, 2, BACKM - 1.9], { cast: false }); add(R, new THREE.PlaneGeometry(4, 2), noOutline(toon('#38425c')), [x, 0.001, BACKM - 0.95], { rot: FLAT, cast: false });
  add(R, new THREE.PlaneGeometry(0.8, 1.5), noOutline(toon('#9fc0f0', { emissive: '#6f98d8', emissiveIntensity: 0.6 })), [x + 0.15, 1.75, BACKM - 1.88], { cast: false }); for (const d of [0]) add(R, rbox(0.03, 1.5, 0.02), noOutline(toon('#22304e')), [x + 0.15 + d, 1.75, BACKM - 1.86], { cast: false }); for (const y of [1.4, 1.75, 2.1]) add(R, rbox(0.8, 0.03, 0.02), noOutline(toon('#22304e')), [x + 0.15, y, BACKM - 1.86], { cast: false });
  for (const [a, b] of [[-MX, x - AW - 0.13], [x + AW + 0.13, MX]]) { add(R, rbox(b - a, 0.26, 0.05), dark, [(a + b) / 2, 0.13, BACKM + 0.03]); add(R, rbox(b - a, 0.05, 0.06), gilt, [(a + b) / 2, 0.28, BACKM + 0.03]); }
  add(R, rbox(MX * 2, 0.22, 0.16), cream, [0, MCEIL - 0.11, BACKM + 0.08]); add(R, rbox(MX * 2, 0.05, 0.2), gilt, [0, MCEIL - 0.26, BACKM + 0.09]);
  add(R, new THREE.PlaneGeometry(MX * 2, D), toon('#4a3a3c', { side: THREE.DoubleSide, outline: false }), [0, MCEIL, BACKM + D / 2], { rot: [Math.PI / 2, 0, 0], cast: false });
  // columns
  for (const cx of [-2.35, 2.35]) { const c = group(R, [cx, 0, BACKM + 0.45]); add(c, rbox(0.52, 0.16, 0.52), cream, [0, 0.08, 0]); add(c, geo.cyl(0.19, 0.22, MCEIL - 0.5, 32), cream, [0, MCEIL / 2, 0]); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; add(c, geo.cyl(0.015, 0.017, MCEIL - 0.6, 6), crd, [0.2 * Math.cos(a), MCEIL / 2, 0.2 * Math.sin(a)], { cast: false }); } add(c, rbox(0.5, 0.18, 0.5), cream, [0, MCEIL - 0.3, 0]); }
  // gilt frames, a little lamp over each
  const LAMPS = [];
  [[-1.45, 1.95, 0.74, 0.94, 0], [-0.4, 2.1, 0.62, 0.8, 1]].forEach(([px, py, w, h, k]) => {
    const f = group(R, [px, py, BACKM + 0.04]); add(f, rbox(w + 0.16, h + 0.16, 0.07, 0.03), gilt); add(f, rbox(w + 0.03, h + 0.03, 0.08, 0.01), dark); add(f, new THREE.PlaneGeometry(w, h), noOutline(toon('#ffffff', { map: tex(portraitC(k)) })), [0, 0, 0.043], { cast: false });
    add(f, geo.cyl(0.02, 0.02, w * 0.6, 12), gilt, [0, h / 2 + 0.17, 0.14], { rot: [0, 0, Math.PI / 2] }); add(f, geo.cyl(0.012, 0.012, w * 0.5, 12), noOutline(toon('#fff2c8', { emissive: '#ffd880', emissiveIntensity: 1 })), [0, h / 2 + 0.15, 0.145], { rot: [0, 0, Math.PI / 2], cast: false }); LAMPS.push([px, py + h / 2 + 0.05, BACKM + 0.4]);
  });
  // the rope
  const brs = toon('#d0a040'), posts = [[-0.98, -0.72], [-0.2, -1.42], [1.72, -1.05]]; for (const [a, b] of posts) { const p = group(R, [a, 0, b]); add(p, geo.cyl(0.13, 0.15, 0.03, 28), brs, [0, 0.015, 0]); add(p, geo.cyl(0.018, 0.018, 0.86, 12), brs, [0, 0.45, 0]); add(p, geo.sphere(16), brs, [0, 0.91, 0], { scale: [0.04, 0.04, 0.04] }); }
  const rope = (a, b) => { const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, 0.84 - 0.26 * 4 * u * (1 - u), a[1] + (b[1] - a[1]) * u)); } add(R, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.024, 10), toon('#b81e30')); };
  rope(posts[1], posts[2]);
  return { R, LAMPS };
}
export function buildPlinth(parent, pos, r, h, square = false) {
  const g = group(parent, pos), c = toon('#ece4d2'), d = toon('#cfc3a8');
  if (square) { add(g, rbox(r * 2.3, 0.08, r * 2.3), d, [0, 0.04, 0]); add(g, rbox(r * 1.9, h - 0.1, r * 1.9), c, [0, h / 2, 0]); add(g, rbox(r * 2.2, 0.07, r * 2.2), d, [0, h - 0.035, 0]); }
  else { add(g, geo.cyl(r * 1.25, r * 1.3, 0.08, 40), d, [0, 0.04, 0]); add(g, geo.cyl(r * 0.92, r, h - 0.1, 40), c, [0, h / 2, 0]); add(g, geo.cyl(r * 1.15, r * 1.08, 0.07, 40), d, [0, h - 0.035, 0]); }
  return g;
}
export function buildCushion(parent, pos) { const g = group(parent, pos); add(g, rbox(0.27, 0.085, 0.27, 0.042), toon('#4a2a86'), [0, 0.043, 0]); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, geo.sphere(12), toon('#e0b040'), [sx * 0.125, 0.04, sz * 0.125], { scale: [0.018, 0.018, 0.018] }); add(g, new THREE.TorusGeometry(0.075, 0.004, 8, 32), noOutline(toon('#33195f')), [0, 0.0865, 0], { rot: FLAT, cast: false }); return g; }
export function buildLabel(parent, pos) { const c = makeCanvas(512, 160), x = c.getContext('2d'); x.fillStyle = '#d8a840'; x.fillRect(0, 0, 512, 160); x.fillStyle = '#2a1a08'; x.font = '800 74px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('THE CROWN', 256, 86); return add(parent, new THREE.PlaneGeometry(0.25, 0.078), noOutline(toon('#ffffff', { map: tex(c) })), pos, { cast: false }); }
export function buildCrown(parent) {
  const g = group(parent), au = toon('#f4c030', { emissive: '#7a5200', emissiveIntensity: 0.25 }), R = 0.086, sh = new THREE.Shape(), n = 8, W = 2 * Math.PI * R; void sh; void W;
  add(g, new THREE.CylinderGeometry(R * 1.02, R, 0.045, 40, 1, true), toon('#f4c030', { side: THREE.DoubleSide, emissive: '#7a5200', emissiveIntensity: 0.25 }), [0, 0.022, 0]); add(g, new THREE.TorusGeometry(R, 0.008, 10, 40), au, [0, 0.004, 0], { rot: FLAT }); add(g, new THREE.TorusGeometry(R * 1.02, 0.006, 10, 40), au, [0, 0.045, 0], { rot: FLAT });
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), tall = i % 2 === 0; const p = add(g, new THREE.ConeGeometry(0.024, tall ? 0.085 : 0.058, 4), au, [s * R * 1.05, 0.045 + (tall ? 0.04 : 0.027), c * R * 1.05], { rot: [0, a, 0] }); void p; add(g, geo.sphere(12), toon(tall ? '#e02840' : '#fff6e0'), [s * R * 1.06, 0.05 + (tall ? 0.085 : 0.058), c * R * 1.06], { scale: [0.0115, 0.0115, 0.0115] }); add(g, geo.sphere(12), toon(tall ? '#2a7ae0' : '#30b060'), [s * R * 1.04, 0.024, c * R * 1.04], { scale: [0.011, 0.011, 0.007], rot: [0, a, 0] }); }
  add(g, geo.sphere(20), toon('#7a1a30'), [0, 0.04, 0], { scale: [R * 0.92, 0.05, R * 0.92] });
  return g;
}
export function buildEasel(parent, pos, ry, texture) {
  const g = group(parent, pos), w = toon('#7a5030'); g.rotation.y = ry; const leg = (x0, x1, z0, z1) => { const a = new THREE.Vector3(x0, 0, z0), b = new THREE.Vector3(x1, 1.95, z1), d = b.clone().sub(a), m = add(g, geo.cyl(0.018, 0.022, d.length(), 8), w, a.clone().add(b).multiplyScalar(0.5).toArray()); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  leg(-0.36, -0.05, 0.05, -0.12); leg(0.36, 0.05, 0.05, -0.12); leg(0, 0, -0.55, -0.14); add(g, rbox(0.84, 0.045, 0.09, 0.01), w, [0, 0.72, 0.06]);
  const p = group(g, [0, 1.24, 0.05]); p.rotation.x = -0.09; add(p, rbox(0.78, 1.0, 0.02, 0.005), toon('#fbf8f0')); add(p, new THREE.PlaneGeometry(0.7, 0.92), noOutline(toon('#ffffff', texture ? { map: texture } : {})), [0, 0.0, 0.0115], { cast: false });
  return g;
}
export function buildCam(parent, pos, ry) { const g = group(parent, pos); g.rotation.y = ry; const b = toon('#2a2c34'), br = toon('#d0a040'); add(g, rbox(0.2, 0.16, 0.18, 0.02), b); add(g, geo.cyl(0.05, 0.055, 0.1, 24), br, [0, 0, 0.13], { rot: [Math.PI / 2, 0, 0] }); add(g, geo.cyl(0.04, 0.04, 0.01, 24), toon('#7ab0d8'), [0, 0, 0.18], { rot: [Math.PI / 2, 0, 0] }); return g; }

// fingers: hides the mitten, fits a palm, n fingers and a thumb. Local frame of the hand: fingers -y, palm's normal x, thumb +z.
export function addFingers(hand, side, n, skin, K = 1.22) {
  hand.children.slice().forEach((o) => { if (o.isMesh) o.visible = false; });
  const g = group(hand); g.scale.setScalar(K); const m = skin, tips = [], joints = [];
  const wz = n === 5 ? 0.047 : 0.04; add(g, geo.sphere(24), m, [0, -0.048, 0], { scale: [0.0185, 0.05, wz] }); add(g, geo.sphere(20), m, [0, -0.012, 0], { scale: [0.017, 0.022, 0.024] });
  const fr = n === 5 ? 0.0088 : 0.0098, len = [0.046, 0.056, 0.06, 0.055, 0.042];
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : i / (n - 1) * 2 - 1, L = n === 5 ? len[i] : [0.05, 0.059, 0.056, 0.043][i], j = group(g, [0, -0.079 + 0.012 * u * u, -u * (wz - 0.009)]); j.userData.u = u;
    add(j, geo.capsule(fr, L), m, [0, -L / 2 - 0.004, 0]); const tip = group(j, [0, -L - 0.012, 0]); tips.push(tip); joints.push(j);
  }
  const th = group(g, [0, -0.03, wz - 0.006]); th.rotation.x = -0.75; add(th, geo.capsule(0.0108, 0.036), m, [0, -0.024, 0]); const tt = group(th, [0, -0.056, 0]);
  void side;
  return { g, tips: [tt, ...tips], spread(k) { for (const j of joints) j.rotation.x = j.userData.u * 0.38 * k; th.rotation.x = -0.35 - 0.6 * k; } };
}
