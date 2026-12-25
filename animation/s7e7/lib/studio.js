// The Only Witness, case 7: a painter's studio at night, the gallery downstairs, and one winter in Arles.
// Pictures are really painted: flat colours first, then a few thousand strokes pulled along a field, the way a brush would go.
// The mirror is a hole in the wall with a second studio behind it, turned inside out (REF), so whatever stands in REF is a true reflection.
// Axes: the mirror wall is at z = MZ (towards -z), the door the killer came in by is in the wall at z = FZ. The gallery is at x = +40, Arles at x = -40.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, canvasTexture, rng } from '../../src/toon.js';
import { geo, joint } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16), PI = Math.PI, FLAT = [-PI / 2, 0, 0], plane = (w, h) => new THREE.PlaneGeometry(w, h);
export function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) { const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale); o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o; }
export function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; }, tex = (c, rx = 1, ry = 1) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
export const MZ = -1.9, FZ = 2.3, MIR = { x: 0.3, w: 0.9, y0: 0.35, y1: 2.05 }, EASEL = { pos: [-0.46, 0, -1.12], yaw: 0.3, y: 1.36 }, STOOL = [0.12, 0, -0.15], SEAT = 0.52, DAIS = 0.42;

// ---------------------------------------------------------------- painting
export function painted(W, H, draw, flow, { n = 7000, len = 24, w = 7, seed = 3, jitter = 16, after } = {}) {
  const a = makeCanvas(W, H), x = a.getContext('2d'); draw(x, W, H); const d = x.getImageData(0, 0, W, H).data, b = makeCanvas(W, H), y = b.getContext('2d'), r = rng(seed); y.drawImage(a, 0, 0); y.lineCap = 'round'; y.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const px = r() * W, py = r() * H, k = (Math.floor(py) * W + Math.floor(px)) * 4, j = (r() - 0.5) * 2 * jitter, s = i < n * 0.45 ? 1.8 : 1, q3 = (v) => Math.max(0, Math.min(255, Math.round(v))); y.strokeStyle = `rgba(${q3(d[k] + j)},${q3(d[k + 1] + j)},${q3(d[k + 2] + j * 0.8)},0.86)`; y.lineWidth = w * s * (0.55 + 0.8 * r());
    let qx = px, qy = py; y.beginPath(); y.moveTo(qx, qy); const turn = (r() - 0.5) * 0.5; for (let q = 0; q < 4; q++) { const an = flow(qx / W, qy / H) + turn; qx += Math.cos(an) * len * s / 4; qy += Math.sin(an) * len * s / 4; y.lineTo(qx, qy); } y.stroke();
  }
  if (after) after(y, W, H); return b;
}
const poly = (x, P, c) => { x.fillStyle = c; x.beginPath(); P.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); }, oval = (x, a, b, rx, ry, c, rot = 0) => { x.fillStyle = c; x.beginPath(); x.ellipse(a, b, rx, ry, rot, 0, 7); x.fill(); };
const line = (x, P, c, w) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(P[0][0], P[0][1]); if (P.length === 3) x.quadraticCurveTo(P[1][0], P[1][1], P[2][0], P[2][1]); else P.slice(1).forEach(([a, b]) => x.lineTo(a, b)); x.stroke(); };
// the last thing he painted: a man with a red tie, waxed moustache, and a patch on the LEFT of the picture. The bottom was never finished
export function killerC() {
  const W = 512, H = 640, S = -1, DK = ['#15110f', '#241d19', '#3a3029'], features = (x) => {
    for (let i = 0; i <= 20; i++) { const u = i / 10 - 1, k = 1 - u * u; line(x, [[256 + u * 101, 222 - 36 * k ** 0.6], [256 + u * 92, 170 - 34 * k], [256 + u * 58, 150 - 24 * k]], DK[[0, 1, 0, 2, 1][i % 5]], 13); }                                  // combed straight back
    for (const s of [-1, 1]) line(x, [[256 + s * 101, 222], [256 + s * 104, 262], [256 + s * 98, 286]], DK[0], 13);
    line(x, [[256 - S * 70, 236], [256 - S * 42, 214], [256 - S * 15, 236]], DK[0], 12); oval(x, 256 - S * 41, 262, 21, 11, '#efe6d4'); oval(x, 256 - S * 42, 261, 11, 11, '#17120f'); oval(x, 256 - S * 46, 257, 3.4, 3.4, '#fffaf0'); line(x, [[256 - S * 66, 260], [256 - S * 42, 244], [256 - S * 17, 260]], '#2a1912', 7); line(x, [[256 - S * 60, 280], [256 - S * 40, 285], [256 - S * 22, 280]], '#a06a4c', 5);
    line(x, [[250, 244], [236, 300], [258, 314]], '#8f5b40', 8); line(x, [[262, 250], [264, 280], [262, 296]], '#f0cbaa', 7); line(x, [[236, 372], [257, 366], [280, 372]], '#7a3a30', 8); line(x, [[242, 384], [257, 388], [274, 384]], '#b9785a', 5);
    for (const s of [-1, 1]) for (const [w, c, d] of [[23, DK[0], 0], [8, DK[2], -5]]) { x.strokeStyle = c; x.lineCap = 'round'; x.lineWidth = w; x.beginPath(); x.moveTo(256 + s * 5, 331 + d); x.bezierCurveTo(256 + s * 30, 330 + d, 256 + s * 44, 352 + d, 256 + s * 80, 340 + d); x.stroke(); x.lineWidth = w * 0.55; x.beginPath(); x.moveTo(256 + s * 78, 340 + d); x.bezierCurveTo(256 + s * 112, 330 + d, 256 + s * 122, 296 + d, 256 + s * 98, 294 + d); x.stroke(); }      // waxed
    line(x, [[256 + S * 104, 270], [256 + S * 40, 226], [256 - S * 80, 158]], '#0a0a0d', 9); oval(x, 256 + S * 41, 262, 36, 38, '#0a0a0d'); line(x, [[256 + S * 62, 244], [256 + S * 44, 234], [256 + S * 26, 240]], '#4a4a55', 5);
  };
  return painted(W, H, (x) => {
    const g = x.createRadialGradient(200, 220, 20, 256, 300, 420); g.addColorStop(0, '#8d7b4c'); g.addColorStop(0.5, '#544f36'); g.addColorStop(1, '#1f2320'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    poly(x, [[20, 640], [80, 486], [196, 440], [316, 440], [432, 486], [492, 640]], '#15161c'); poly(x, [[20, 640], [80, 486], [196, 440], [210, 640]], '#262833'); poly(x, [[200, 430], [312, 430], [262, 604]], '#e9dfc8'); poly(x, [[244, 450], [272, 450], [284, 562], [258, 606], [236, 562]], '#a01e28'); oval(x, 258, 456, 20, 16, '#7a141c');
    poly(x, [[206, 360], [308, 360], [310, 438], [258, 468], [202, 438]], '#b07a5a'); oval(x, 153, 280, 15, 28, '#c08c6c'); oval(x, 359, 280, 15, 28, '#93603f'); oval(x, 256, 272, 104, 128, '#dba987'); x.save(); x.beginPath(); x.ellipse(256, 272, 104, 128, 0, 0, 7); x.clip(); oval(x, 368, 300, 74, 160, '#a66f4e'); oval(x, 222, 232, 58, 46, '#ecc3a2'); oval(x, 256, 402, 60, 24, '#a87456'); x.restore();
    poly(x, [[152, 250], [150, 196], [184, 144], [256, 124], [330, 144], [364, 196], [360, 250], [340, 214], [300, 192], [256, 186], [212, 192], [172, 214]], '#1d1816');
  }, (u, v) => (v > 0.68 ? 1.2 + 0.5 * Math.sin(u * 7) : Math.abs(u - 0.5) < 0.22 && v > 0.27 && v < 0.64 ? 1.5 + (u - 0.5) * 2.4 : 0.5 + 1.6 * Math.sin(u * 5 + v * 4)), { n: 6400, len: 22, w: 7, seed: 11, jitter: 13, after: (x) => {
    features(x); const r = rng(4); for (let i = 0; i < 240; i++) line(x, [[r() * W, 594 + 60 * r()], [r() * W, 610 + 50 * r()]].map(([a, b], k, A) => (k ? [A[0][0] + 34 * (r() - 0.3), A[0][1] + 8] : [a, b])), '#c9bd9f', 10);
    line(x, [[40, 640], [90, 604], [140, 596]], '#4a4238', 3); line(x, [[472, 640], [430, 608], [380, 598]], '#4a4238', 3); line(x, [[262, 570], [340, 594], [508, 636]], '#b0202c', 26); line(x, [[270, 576], [350, 602], [508, 640]], '#d23a40', 9);          // the brush, on its way down
  } });
}
// after the self-portrait of January 1889: a fur cap, a green coat, and a bandage on the LEFT of the picture
export function vincentC() {
  const W = 512, H = 640;
  return painted(W, H, (x) => {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5fa4a0'); g.addColorStop(0.5, '#7fbf9a'); g.addColorStop(1, '#3f7f86'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    poly(x, [[10, 640], [70, 496], [196, 440], [320, 440], [444, 496], [502, 640]], '#2f6a44'); poly(x, [[200, 440], [312, 440], [262, 590]], '#1f4a34'); poly(x, [[222, 360], [296, 360], [300, 450], [258, 472], [214, 450]], '#c98f5a');
    oval(x, 256, 280, 92, 122, '#e8b070'); x.save(); x.beginPath(); x.ellipse(256, 280, 92, 122, 0, 0, 7); x.clip(); oval(x, 346, 300, 50, 140, '#c07c44'); oval(x, 232, 236, 46, 40, '#f4cf94'); x.restore();
    poly(x, [[182, 330], [200, 392], [256, 414], [314, 392], [332, 330], [300, 352], [256, 344], [212, 352]], '#c4581c'); poly(x, [[214, 338], [256, 326], [300, 338], [288, 354], [256, 346], [226, 354]], '#a84414');
    poly(x, [[150, 216], [184, 214], [196, 300], [214, 372], [262, 412], [250, 430], [186, 396], [152, 320]], '#f6f2e4'); oval(x, 166, 288, 24, 52, '#fffdf4');
    poly(x, [[138, 232], [136, 170], [170, 112], [256, 92], [344, 112], [378, 170], [374, 232], [320, 206], [256, 198], [190, 206]], '#1c2c4e'); oval(x, 256, 126, 80, 26, '#2c4270');
  }, (u, v) => { const dx = u - 0.5, dy = v - 0.44; return Math.hypot(dx, dy) > 0.27 && v < 0.7 ? Math.atan2(dy, dx) + PI / 2 : v > 0.7 ? 1.1 + (u - 0.5) * 1.6 : 1.5 + dx * 2.4; }, { n: 6400, len: 28, w: 7.5, seed: 8, jitter: 22, after: (x) => {
    for (const s of [-1, 1]) { line(x, [[256 + s * 60, 240], [256 + s * 36, 230], [256 + s * 14, 242]], '#8a3c10', 9); oval(x, 256 + s * 36, 268, 17, 10, '#eef0dc'); oval(x, 256 + s * 36, 268, 9, 10, '#1f4a44'); line(x, [[256 + s * 56, 262], [256 + s * 36, 254], [256 + s * 16, 264]], '#5a2c12', 4); }
    line(x, [[254, 262], [240, 312], [262, 320]], '#a85c2c', 7); line(x, [[234, 358], [256, 362], [280, 357]], '#7a2c14', 5); for (const y of [250, 278, 306, 334]) line(x, [[150, y], [166, y + 6], [188, y + 2]], '#c9cfc4', 4);
  } });
}
export function swirlC() {
  const W = 1024, H = 1024, C = [[0.2, 0.22, 0.15], [0.8, 0.3, 0.17], [0.52, 0.08, 0.1], [0.12, 0.62, 0.12], [0.9, 0.72, 0.13]];
  return painted(W, H, (x) => {
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#16336e'); g.addColorStop(0.55, '#2a62a4'); g.addColorStop(1, '#1b4a6a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (const [a, b, r] of C) for (const [k, c] of [[1.5, '#3a7cb4'], [1.1, '#7fb0a4'], [0.75, '#e2b43c'], [0.42, '#ffe07a'], [0.18, '#fff6c8']]) oval(x, a * W, b * H, r * k * W, r * k * H, c);
  }, (u, v) => { let ax = 1, ay = 0.35 * Math.sin(u * 8); for (const [a, b, r] of C) { const dx = u - a, dy = v - b, d = Math.hypot(dx, dy), k = Math.exp(-((d / (r * 1.7)) ** 2)) * 6; ax += -dy / (d + 1e-3) * k; ay += dx / (d + 1e-3) * k; } return Math.atan2(ay, ax); }, { n: 9000, len: 58, w: 11, seed: 21, jitter: 30 });
}

// ---------------------------------------------------------------- furniture
const GILT = () => toon('#8f6a2c');
export function frame(parent, w, h, m = GILT(), k = 0.05) { const g = group(parent); for (const s of [-1, 1]) { add(g, rbox(k, h + 2 * k, 0.045, 0.012), m, [s * (w / 2 + k / 2), 0, 0]); add(g, rbox(w + 2 * k, k, 0.045, 0.012), m, [0, s * (h / 2 + k / 2), 0]); } return g; }
export function picture(parent, C, w, h, framed) { const g = group(parent); add(g, rbox(w, h, 0.022, 0.004), toon('#b8ab8c'), [0, 0, -0.012]); add(g, plane(w * 0.995, h * 0.995), noOutline(toon('#ffffff', { map: tex(C) })), [0, 0, 0.003], { cast: false }); if (framed) frame(g, w, h, undefined, framed); return g; }
export function buildEasel(parent, pos, yaw) {                // the ledge is just under the picture
  const g = group(parent, pos, yaw), w = toon('#5a3a22'); for (const s of [-1, 1]) add(g, rbox(0.035, 1.95, 0.03, 0.006), w, [s * 0.2, 0.95, -0.05], { rot: [-0.1, 0, s * 0.11] }); add(g, rbox(0.035, 1.9, 0.03, 0.006), w, [0, 0.88, -0.3], { rot: [0.24, 0, 0] }); add(g, rbox(0.62, 0.035, 0.07, 0.008), w, [0, EASEL.y - 0.42, -0.005]); add(g, rbox(0.4, 0.03, 0.03, 0.006), w, [0, 0.42, -0.02]); add(g, rbox(0.05, 0.62, 0.03, 0.006), w, [0, EASEL.y + 0.2, -0.045]); return g;
}
function boards(rep) { const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(9); for (let i = 0; i < 6; i++) { x.fillStyle = ['#30241b', '#2a1f17', '#372a1f', '#2d221a'][Math.floor(r() * 4)]; x.fillRect(i * 43, 0, 42, 256); x.fillStyle = 'rgba(0,0,0,0.5)'; x.fillRect(i * 43 + 41, 0, 2, 256); for (let k = 0; k < 12; k++) { x.fillStyle = `rgba(0,0,0,${0.05 + 0.08 * r()})`; x.fillRect(i * 43 + 40 * r(), 256 * r(), 1.5, 60 * r()); } for (let k = 0; k < 2; k++) { x.fillStyle = ['#7a2a24', '#2f4a6a', '#8a7a3a', '#c9c0a8'][Math.floor(r() * 4)]; x.globalAlpha = 0.4; x.beginPath(); x.ellipse(i * 43 + 40 * r(), 256 * r(), 2 + 4 * r(), 2 + 4 * r(), 0, 0, 7); x.fill(); x.globalAlpha = 1; } } return tex(c, rep, rep); }
export function buildStudio(scene) {
  const R = group(scene), wm = toon('#2c322f', { outline: false }), wood = toon('#3a2618'), X = 2.5, TOP = 3.1, bx = (w, h, d, m, p) => add(R, new THREE.BoxGeometry(w, h, d), m, p, { cast: false });
  add(R, plane(X * 2, FZ - MZ), toon('#ffffff', { map: boards(3), outline: false }), [0, 0, (MZ + FZ) / 2], { rot: FLAT, cast: false });
  // walls are cut from one piece, so there is no seam: one with a hole for the glass, one with a doorway
  const V = (L) => L.map(([a, b]) => new THREE.Vector2(a, b)), slab = (P, L, hole, d, z) => { const q = new THREE.Shape(V(L)); if (hole) q.holes.push(new THREE.Path(V(hole))); return add(P, new THREE.ExtrudeGeometry(q, { depth: d, bevelEnabled: false }), wm, [0, 0, z], { cast: false }); };
  const { x, w, y0, y1 } = MIR, l = x - w / 2, r = x + w / 2; slab(R, [[-X, 0], [X, 0], [X, TOP], [-X, TOP]], [[l, y0], [l, y1], [r, y1], [r, y0]], 0.12, MZ - 0.12);
  const F = frame(R, w, y1 - y0, GILT(), 0.085); F.position.set(x, (y0 + y1) / 2, MZ + 0.02); for (const sx of [-1, 1]) for (const sy of [-1, 1]) add(F, SPH, GILT(), [sx * (w / 2 + 0.042), sy * ((y1 - y0) / 2 + 0.042), 0.02], { scale: [0.06, 0.06, 0.03] }); add(F, SPH, GILT(), [0, (y1 - y0) / 2 + 0.1, 0.02], { scale: [0.16, 0.07, 0.03] });
  const glass = add(R, plane(w, y1 - y0), noOutline(new THREE.MeshBasicMaterial({ color: '#0d1216', fog: false })), [x, (y0 + y1) / 2, MZ - 0.02], { cast: false }), sheen = add(R, plane(w, y1 - y0), noOutline(new THREE.MeshBasicMaterial({ color: '#8fb4d0', transparent: true, opacity: 0.055, fog: false, depthWrite: false })), [x, (y0 + y1) / 2, MZ - 0.005], { cast: false, receive: false });
  for (const s of [-1, 1]) add(R, plane(FZ - MZ, TOP), wm, [s * X, TOP / 2, (MZ + FZ) / 2], { rot: [0, -s * PI / 2, 0], cast: false }); bx(X * 2, 0.16, 0.03, wood, [0, 0.08, MZ + 0.015]);
  const far = (P) => { const g = group(P); slab(g, [[-X, 0], [-0.05, 0], [-0.05, 2.1], [0.95, 2.1], [0.95, 0], [X, 0], [X, TOP], [-X, TOP]], null, 0.1, FZ - 0.05); add(g, plane(1.6, 2.4), noOutline(new THREE.MeshBasicMaterial({ color: '#6a4522', fog: false })), [0.45, 1.15, FZ + 0.5], { rot: [0, PI, 0], cast: false }); const D = group(g, [0.93, 0, FZ - 0.04], -1.05); add(D, rbox(0.9, 2.06, 0.05, 0.01), wood, [-0.45, 1.03, 0]); return g; };
  far(R);
  // canvases with their faces to the wall, a table of brushes, a lamp
  const back = toon('#8d8064'), bar = toon('#4a3322'); [[-1.55, 0.9, 0.7, 0.18], [-1.95, 1.2, 0.9, 0.1], [-1.25, 0.6, 0.5, 0.26]].forEach(([px, h, wd, lean], i) => { const g = group(R, [px, 0, MZ + 0.2 + 0.09 * i]); g.rotation.x = -lean; add(g, rbox(wd, h, 0.03, 0.005), back, [0, h / 2, 0]); add(g, rbox(wd * 0.98, 0.04, 0.035, 0.005), bar, [0, h / 2, 0.012]); add(g, rbox(0.04, h * 0.98, 0.035, 0.005), bar, [0, h / 2, 0.012]); });
  const T = group(R, [-1.12, 0, -0.62]); add(T, rbox(0.5, 0.04, 0.4, 0.01), wood, [0, 0.82, 0]); for (const s of [-1, 1]) for (const z of [-0.15, 0.15]) add(T, rbox(0.035, 0.8, 0.035, 0.006), wood, [s * 0.2, 0.4, z]); add(T, geo.cyl(0.04, 0.035, 0.11, 20), toon('#6a7a7c'), [0.1, 0.895, -0.04]); const rr = rng(6); for (let i = 0; i < 7; i++) { const b = group(T, [0.1, 0.9, -0.04]); b.rotation.set((rr() - 0.5) * 0.5, 0, (rr() - 0.5) * 0.6); add(b, geo.cyl(0.004, 0.004, 0.24, 8), toon('#a8804a'), [0, 0.12, 0]); add(b, SPH, toon(['#a01e28', '#2f4a6a', '#d8c8a0', '#2a2a2a'][i % 4]), [0, 0.25, 0], { scale: [0.008, 0.022, 0.008] }); }
  const lamp = noOutline(new THREE.MeshBasicMaterial({ color: '#ffd9a0', fog: false })); add(T, geo.cyl(0.05, 0.06, 0.05, 20), toon('#6a5226'), [-0.1, 0.865, 0.02]); add(T, SPH, lamp, [-0.1, 0.98, 0.02], { scale: [0.05, 0.075, 0.05], cast: false });
  buildEasel(R, EASEL.pos, EASEL.yaw); const st = (P) => { const g = group(P, STOOL); add(g, geo.cyl(0.17, 0.17, 0.04, 28), wood, [0, SEAT - 0.03, 0]); for (let i = 0; i < 3; i++) { const a = i * 2.1; add(g, geo.cyl(0.018, 0.022, SEAT, 10), wood, [Math.sin(a) * 0.12, SEAT / 2 - 0.02, Math.cos(a) * 0.12], { rot: [Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12] }); } return g; };
  const stool = st(R), REF = group(scene, [0, 0, 2 * MZ]); REF.scale.z = -1;
  { const q = group(REF); add(q, plane(X * 2, FZ - MZ), toon('#1c1612', { outline: false }), [0, 0, (MZ + FZ) / 2], { rot: FLAT, cast: false }).material.side = THREE.DoubleSide; far(q); st(q); buildEasel(q, EASEL.pos, EASEL.yaw); add(q, rbox(0.62, 0.8, 0.03, 0.005), back, [EASEL.pos[0], EASEL.y, EASEL.pos[2]], { rot: [0, EASEL.yaw, 0] }); for (const s of [-1, 1]) add(q, plane(FZ - MZ, TOP), toon('#20262a', { outline: false }), [s * X, TOP / 2, (MZ + FZ) / 2], { rot: [0, -s * PI / 2, 0], cast: false }).material.side = THREE.DoubleSide; }
  return { R, REF, glass, sheen, stool };
}
// ---------------------------------------------------------------- the gallery downstairs
export function buildGallery(scene, pos) {
  const R = group(scene, pos), wall = toon('#3a1a1e', { outline: false }), wood = toon('#241711'), woodL = toon('#38241a'); add(R, plane(5.6, 7), toon('#ffffff', { map: boards(4), outline: false }), [0, 0, 0.7], { rot: FLAT, cast: false }); add(R, plane(5.6, 3.6), wall, [0, 1.8, -2.75], { cast: false }); for (const s of [-1, 1]) add(R, plane(7, 3.6), wall, [s * 2.4, 1.8, 0.7], { rot: [0, -s * PI / 2, 0], cast: false });
  add(R, rbox(4.8, DAIS, 1.35, 0.02), wood, [0, DAIS / 2, -2.07]); add(R, rbox(4.8, 0.035, 1.4, 0.01), woodL, [0, DAIS - 0.005, -2.06]); add(R, rbox(4.8, 0.14, 0.08, 0.02), wood, [0, 3.5, -2.72]); const mid = group(R);
  const land = (s, a, b, c) => painted(256, 200, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(0.6, b); g.addColorStop(1, c); x.fillStyle = g; x.fillRect(0, 0, W, H); const r = rng(s); for (let i = 0; i < 7; i++) oval(x, W * r(), H * (0.55 + 0.3 * r()), 20 + 40 * r(), 8 + 16 * r(), c); }, (u, v) => 0.2 * Math.sin(u * 9 + s), { n: 900, len: 20, w: 6, seed: s });
  [[-1.5, 2.55, 0.95, 0.72, land(3, '#2a3a4a', '#6a5a3a', '#1c1a14')], [0, 2.75, 0.8, 0.6, land(5, '#3a2a30', '#5a3a2a', '#14100e')], [1.5, 2.55, 0.95, 0.72, land(7, '#1c2a2c', '#3a4a3a', '#10140f')]].forEach(([x, y, w, h, C]) => { const Q = x ? R : mid, p = picture(Q, C, w, h, 0.07); p.position.set(x, y, -2.7); add(Q, rbox(0.34, 0.03, 0.05, 0.01), toon('#a67c34'), [x, y + h / 2 + 0.17, -2.55]); add(Q, rbox(0.3, 0.012, 0.03, 0.004), noOutline(new THREE.MeshBasicMaterial({ color: '#ffe2b0', fog: false })), [x, y + h / 2 + 0.152, -2.545], { cast: false }); });
  R.userData.mid = mid; return R;
}
// ---------------------------------------------------------------- Arles, for four seconds
export function buildArles(scene, pos) {
  const R = group(scene, pos); add(R, plane(5.4, 5.4), noOutline(new THREE.MeshBasicMaterial({ map: tex(swirlC()), fog: false })), [0, 1.9, -1.5], { cast: false, receive: false }); add(R, plane(6, 5), toon('#8a4a2c', { outline: false }), [0, 0, 0.6], { rot: FLAT, cast: false });
  const C = group(R, [-0.98, 0, -0.75], 0.5), y = toon('#d2a02c'), s = toon('#b9853a'); add(C, rbox(0.42, 0.05, 0.4, 0.02), s, [0, 0.46, 0]); for (const a of [-1, 1]) { add(C, rbox(0.04, 0.46, 0.04, 0.008), y, [a * 0.18, 0.23, 0.17]); add(C, rbox(0.04, 1.02, 0.04, 0.008), y, [a * 0.18, 0.51, -0.18]); } for (const h of [0.64, 0.79, 0.94]) add(C, rbox(0.34, 0.055, 0.022, 0.006), y, [0, h, -0.18]);
  const P = picture(R, vincentC(), 0.42, 0.525, 0.045); P.position.set(0.29, 1.58, -0.04); buildEasel(R, [0.29, 0.31, -0.06], 0); return { R, P };
}

// ---------------------------------------------------------------- costumes
const HR = [0.098, 0.116, 0.104], on = (u, k = 1) => [u[0] * HR[0] * k, 0.095 + u[1] * HR[1] * k, u[2] * HR[2] * k], dir = (az, el) => [Math.sin(az * PI / 180) * Math.cos(el * PI / 180), Math.sin(el * PI / 180), Math.cos(az * PI / 180) * Math.cos(el * PI / 180)];
export function eyepatch(c, side) {                          // side: +1 is the wearer's own left eye, -1 the right
  const h = c.parts.headJ, m = toon('#0b0b0e'), p = dir(side * 19, 4), q = dir(-side * 62, 52), dot = p[0] * q[0] + p[1] * q[1] + p[2] * q[2], n = q.map((v, i) => v - p[i] * dot), L = Math.hypot(...n), e = n.map((v) => v / L), P = [];
  for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * PI, u = p.map((v, j) => v * Math.cos(a) + e[j] * Math.sin(a)); P.push(on(u, 1.02 + 0.1 * Math.max(0, Math.sin(a * 0.5)) ** 2)); } add(h, geo.tube(P, 0.0055, 80), m, [0, 0, 0], { cast: false });
  const o = on(p, 1.0); add(h, SPH, m, o, { rot: [-0.05, side * 0.33, 0], scale: [0.0275, 0.03, 0.012] });
}
export function tufts(c, col, { gap = 15, low = -62, k = 1.02, s = 1 } = {}) { const h = c.parts.headJ, m = toon(col); for (let az = -84; az <= 84; az += 12) for (const el of [-26, -40, -53, low]) { if (Math.abs(az) < gap && el > -34) continue; if (Math.abs(az) > 70 && el < -45) continue; const p = on(dir(az, el), k); add(h, SPH, m, p, { rot: [0.3, az * PI / 180, 0], scale: [0.017 * s, 0.024 * s, 0.013 * s] }); } }
export function dressVincent(c) {                            // the fur cap, the beard, and the bandage over his own LEFT ear
  const h = c.parts.headJ, w = toon('#f6f2e6'), b = toon('#1c2c4e'), P = []; tufts(c, '#b8521c', { low: -60 }); for (const s of [-1, 1]) add(h, SPH, toon('#a84414'), [s * 0.022, 0.05, 0.106], { rot: [0.1, s * 0.3, -s * 0.35], scale: [0.026, 0.0105, 0.012] });
  for (let i = 0; i <= 16; i++) { const a = (-104 + 164 * i / 16) * PI / 180; P.push([0.112 * Math.cos(a), 0.092 + 0.13 * Math.sin(a), 0.018 + 0.012 * Math.sin(a)]); } add(h, geo.tube(P, 0.019, 50), w); add(h, SPH, w, [0.103, 0.088, 0.0], { scale: [0.022, 0.056, 0.046] });
  add(h, SPH, b, [0, 0.195, -0.006], { scale: [0.116, 0.072, 0.12] }); for (let i = 0; i < 24; i++) { const a = i / 24 * 2 * PI; add(h, SPH, i % 2 ? b : toon('#24365c'), [0.108 * Math.sin(a), 0.168 + 0.012 * Math.cos(a), 0.113 * Math.cos(a) - 0.004], { scale: [0.027, 0.03, 0.025] }); }
}
export function beret(c, col) { const h = c.parts.headJ, m = toon(col); add(h, SPH, m, [0.018, 0.2, -0.014], { rot: [-0.12, 0, -0.16], scale: [0.138, 0.038, 0.136] }); add(h, geo.torus(0.1, 0.014), m, [0, 0.176, -0.006], { rot: [PI / 2, 0, 0], scale: [1, 1.05, 1] }); add(h, SPH, m, [0.024, 0.243, -0.018], { scale: [0.008, 0.014, 0.008] }); }
export function brush(hand) { const g = group(hand, [0.04, -0.1, 0.0]); add(g, geo.cyl(0.0045, 0.006, 0.26, 10), toon('#a8804a'), [0, 0, 0]); add(g, geo.cyl(0.0065, 0.0065, 0.03, 10), toon('#b9bcc2'), [0, 0.14, 0]); add(g, SPH, toon('#c02430', { emissive: '#5a0a10', emissiveIntensity: 0.5 }), [0, 0.17, 0], { scale: [0.0085, 0.026, 0.0085] }); return g; }
export function smear(hand) { for (const [x, y, z, a, b] of [[0.052, -0.03, 0.012, 0.012, 0.03], [0.05, -0.062, -0.012, 0.009, 0.02], [0.046, 0.004, 0.002, 0.01, 0.014]]) add(hand, SPH, toon('#b0202c'), [x, y, z], { scale: [0.004, b, a], cast: false }); }
