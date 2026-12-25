// The Only Witness, case 16: the gentleman in the dark. He stands at his door with his back to us, very politely, and he has something behind it.
// No face, no number, nothing that says which door. All he ever does is listen, and then close his hand.
import * as THREE from 'three';
import { toon } from '../../src/toon.js';
import { geo } from '../../src/rig.js';
import { rbox, add, group, skin } from './goat.js';
import { basic, noLine, plane, paint, lathe, soft } from './doors.js';

const PI = Math.PI, D = PI / 180, SPH = new THREE.SphereGeometry(1, 20, 14), NOC = { cast: false }, GLOWC = { cast: false, receive: false }, V3 = THREE.Vector3, mix = (a, b, k) => a + (b - a) * k, mix3 = (a, b, k) => a.map((v, i) => mix(v, b[i], k));
const thin = (m, k = 0.0011) => { m.userData.outlineParameters.thickness = k; return m; };

// ------------------------------------------------------------------ a leather glove with a hand in it. Fingers along +y, palm towards +z, thumb on the +x side
function buildGlove(parent) {
  const g = group(parent), L = thin(toon('#5a3020')), Ld = thin(toon('#3d2016'));
  add(g, skin([[0, -0.05, 0.0], [0, -0.02, 0], [0, 0.02, 0], [0, 0.055, 0.001], [0, 0.088, 0.0], [0, 0.104, -0.002]], [0.031, 0.0285, 0.035, 0.0445, 0.0455, 0.036], [0.026, 0.0225, 0.0215, 0.0205, 0.0175, 0.008], { n: 26, m: 26 }), L); add(g, SPH, L, [0.026, 0.036, 0.0145], { scale: [0.0185, 0.034, 0.0155], rot: [0, 0, -0.32] }); add(g, SPH, L, [-0.027, 0.034, 0.011], { scale: [0.0155, 0.034, 0.013], rot: [0, 0, 0.12] });
  add(g, skin([[0, -0.112, 0], [0, -0.111, 0], [0, -0.1, 0], [0, -0.06, 0], [0, -0.045, 0], [0, -0.044, 0]], [0.001, 0.0405, 0.0425, 0.037, 0.0345, 0.001], [0.001, 0.0355, 0.0375, 0.0325, 0.0295, 0.001], { n: 10, m: 26 }), Ld); add(g, rbox(0.071, 0.012, 0.061, 0.006), Ld, [0, -0.034, 0]); add(g, SPH, toon('#a87f3a'), [0.006, -0.034, 0.032], { scale: [0.0062, 0.0062, 0.003] });
  const F = [0, 1, 2, 3].map((i) => {
    const len = [[0.043, 0.027, 0.023], [0.047, 0.03, 0.024], [0.044, 0.028, 0.023], [0.036, 0.022, 0.021]][i], r = [0.0116, 0.0119, 0.0114, 0.0101][i], j1 = group(g, [0.0325 - 0.0212 * i, [0.089, 0.0925, 0.09, 0.0835][i], 0.001]), j2 = group(j1, [0, len[0], 0]), j3 = group(j2, [0, len[1], 0]);
    [[j1, len[0], 1.06, 0.98], [j2, len[1], 1.0, 0.92], [j3, len[2], 0.93, 0.74]].forEach(([j, l, a, b]) => { add(j, geo.capsule(r * (a + b) / 2, l), L, [0, l / 2, 0], { scale: [1, 1, 0.98] }); }); add(j3, SPH, L, [0, len[2] * 0.96, 0.0], { scale: [r * 0.86, r * 0.95, r * 0.86] }); return { j1, j2, j3, i };
  });
  const Tm = [add(g, geo.capsule(0.0132, 0.04), L), add(g, geo.capsule(0.0122, 0.03), L), add(g, SPH, L, [0, 0, 0], { scale: [0.0122, 0.0128, 0.012] })], up = new V3(0, 1, 0), limb = (o, a, b) => { const p = new V3(...a), q = new V3(...b), d = q.clone().sub(p); o.position.copy(p).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(up, d.normalize()); };
  return { g, set(k, th) { F.forEach(({ j1, j2, j3, i }) => { const q = k[i]; j1.rotation.x = mix(-6, 27, q) * D; j2.rotation.x = mix(34, 92, q) * D; j3.rotation.x = mix(24, 74, q) * D; j1.rotation.z = (1.5 - i) * mix(-3.4, -0.6, q) * D; }); const B = [0.034, 0.03, 0.012], M = mix3([0.0665, 0.066, 0.014], [0.063, 0.063, 0.021], th), T = mix3([0.0735, 0.0935, 0.029], [0.057, 0.094, 0.048], th); limb(Tm[0], B, M); limb(Tm[1], M, T); Tm[2].position.set(...T); } };
}
function buildBlade(parent) {                               // handle along x, the point towards -x, flat side to +z
  const g = group(parent), h = toon('#6b4a2c'), br = toon('#b8904a'), f = (P, c, z) => { const s = new THREE.Shape(); P.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); return add(g, new THREE.ExtrudeGeometry(s, { depth: 0.003, bevelEnabled: false }), c, [0, 0, z], NOC); };
  add(g, lathe([[0, -0.06], [0.011, -0.058], [0.0145, -0.03], [0.0128, 0.005], [0.0152, 0.036], [0.0128, 0.052], [0, 0.055]], 20), h, [0, 0, 0], { rot: [0, 0, -PI / 2], scale: [1, 1, 0.86] }); add(g, SPH, br, [0.057, 0, 0], { scale: [0.0085, 0.0145, 0.0125] }); add(g, rbox(0.011, 0.056, 0.018, 0.005), br, [-0.0635, 0, 0]); add(g, rbox(0.014, 0.03, 0.014, 0.003), br, [-0.074, 0, 0]);
  const N = 14, top = [], bot = [], mid = []; for (let i = 0; i <= N; i++) { const u = i / N, x = -0.078 - 0.205 * u; top.push([x, 0.0155 * (1 - 0.16 * u) * (u > 0.72 ? 1 - ((u - 0.72) / 0.28) ** 1.7 : 1)]); bot.push([x, -0.0155 * (1 + 0.12 * Math.sin(u * 3)) * (u > 0.6 ? 1 - ((u - 0.6) / 0.4) ** 2.2 : 1)]); mid.push([x, 0.0035 * (1 - u)]); }
  f([...top, ...mid.slice().reverse()], toon('#8f97a4'), -0.0015); f([...mid, ...bot.slice().reverse()], noLine(toon('#e9ecf0')), -0.0013); return g;
}

// ------------------------------------------------------------------ the rest of him
export function buildGuest(parent, at = [0.13, 0, 0.36]) {
  const R = group(parent, at), cloth = toon('#1b181d'), cl2 = toon('#141116'), shoe = toon('#1d1310');
  // the coat, from behind: skirts, a long vent, a half belt with two buttons
  add(R, skin([[0, 0.4, 0.0], [0, 0.44, 0], [0, 0.7, 0], [0, 0.98, 0], [0, 1.16, 0], [0, 1.36, 0.01], [0, 1.48, 0.0], [0, 1.6, -0.02]], [0.226, 0.232, 0.212, 0.182, 0.196, 0.222, 0.212, 0.09], [0.165, 0.17, 0.158, 0.134, 0.138, 0.15, 0.13, 0.08], { n: 60, m: 72, fn: (u, a) => 1 + 0.05 * Math.max(0, 1 - u * 2.1) * Math.sin(a * 11 + 1.2) }), cloth);
  add(R, rbox(0.25, 0.046, 0.03, 0.012), cl2, [0, 1.11, 0.128]); for (const s of [-1, 1]) add(R, SPH, toon('#4a3a2c'), [s * 0.1, 1.11, 0.143], { scale: [0.0105, 0.0105, 0.005] });
  for (const s of [-1, 1]) { add(R, skin([[s * 0.078, 0.055, 0.0], [s * 0.08, 0.1, 0.0], [s * 0.084, 0.3, 0.002], [s * 0.086, 0.6, 0]], [0.058, 0.0595, 0.066, 0.078], [0.07, 0.069, 0.074, 0.084], { n: 16, m: 24, fn: (u, a) => (Math.abs(Math.cos(a)) < 0.12 && Math.sin(a) < 0 ? 1.05 : 1) }), cl2);
    const sh = group(R, [s * 0.082, 0, 0.0], -s * 0.13); add(sh, skin([[0, 0.05, 0.08], [0, 0.052, 0.07], [0, 0.056, 0.03], [0, 0.052, -0.05], [0, 0.044, -0.13], [0, 0.036, -0.18], [0, 0.032, -0.197]], [0.0006, 0.0325, 0.037, 0.039, 0.0455, 0.034, 0.0006], [0.0006, 0.033, 0.04, 0.036, 0.026, 0.018, 0.0006], { n: 26, m: 24 }), shoe); add(sh, rbox(0.07, 0.024, 0.066, 0.008), toon('#120b09'), [0, 0.013, 0.04]); add(sh, rbox(0.082, 0.011, 0.14, 0.005), toon('#120b09'), [0, 0.0065, -0.11]); }
  // sleeves. The left one is busy with the door; the right one is behind him
  add(R, skin([[-0.2, 1.45, 0.0], [-0.252, 1.3, -0.01], [-0.272, 1.12, -0.05], [-0.2, 1.05, -0.16], [-0.16, 1.05, -0.2]], [0.075, 0.074, 0.062, 0.052, 0.05], [0.075, 0.074, 0.062, 0.052, 0.05], { n: 30, m: 24 }), cloth);
  const W = [0.128, 0.875, 0.232]; add(R, skin([[0.196, 1.45, 0.0], [0.26, 1.3, 0.015], [0.3, 1.11, 0.075], [0.262, 0.97, 0.165], [0.196, 0.904, 0.219], [0.176, 0.895, 0.226], [0.1755, 0.8948, 0.2262]], [0.078, 0.077, 0.068, 0.058, 0.0525, 0.049, 0.001], [0.078, 0.077, 0.066, 0.056, 0.0485, 0.046, 0.001], { n: 40, m: 28, fn: (u) => 1 + 0.02 * Math.sin(u * 46) }), cloth);
  const HG = group(R, W); HG.rotation.set(0.1, 0.2, 101 * D); const glove = buildGlove(HG), kn = buildBlade(HG); kn.position.set(0.0, 0.1035, 0.0265);
  // what he does to the light on the floor
  const SHT = soft(paint(128, 256, (x) => { for (let i = 0; i < 256; i++) { const v = i / 255, g = x.createLinearGradient(0, 0, 128, 0), a = 0.93 * (1 - v) ** 1.3, e = 0.12 + 0.24 * v; g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(e, `rgba(0,0,0,${a})`); g.addColorStop(1 - e, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, i, 128, 1.2); } }));
  for (const s of [-1, 1]) { const pg = plane(1, 1, 1, 10), P = pg.attributes.position; for (let i = 0; i < P.count; i++) { const v = 0.5 - P.getY(i), u = P.getX(i); P.setXYZ(i, u * mix(0.1, 0.3, v) + s * 0.17 * v, -1.15 * v, 0); } add(R, pg, basic({ map: SHT, color: '#ffffff', transparent: true, depthWrite: false }), [s * 0.082, 0.0055, 0.03], { rot: [-PI / 2, 0, 0], ...GLOWC }).renderOrder = 3; }
  return { R, glove, kn, HG };
}
