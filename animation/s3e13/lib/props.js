// Round 13 props: Iris's lie-detecting bell, the tea table, Moriarty's tray (two cups, one biscuit), a fern that wilts.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../src/toon.js';
import { geo } from '../../src/rig.js';
import { buildPlant } from '../../film/lib/sets.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const FLAT = [-Math.PI / 2, 0, 0];

export function buildTeaTable(parent, pos, h, r) {
  const g = group(parent, pos), wd = toon('#6a3e26'), wdD = toon('#46291a');
  add(g, geo.cyl(r, r, 0.035, 48), wd, [0, h - 0.018, 0]);
  add(g, geo.torus(r, 0.012), wdD, [0, h - 0.018, 0], { rot: FLAT });
  add(g, geo.cyl(0.04, 0.06, h - 0.06, 14), wdD, [0, (h - 0.06) / 2 + 0.03, 0]);
  add(g, geo.cyl(0.2, 0.24, 0.035, 28), wdD, [0, 0.018, 0]);
  return g;
}

// the bell: a wooden box with a brass dial, a dome on a post, a hammer on a spring arm, a red lamp. Origin: the foot.
export function buildBell(parent, pos, s = 1) {
  const g = group(parent, pos); g.scale.setScalar(s);
  const wd = toon('#7a4428'), brass = toon('#e0ae42'), br2 = toon('#9a7028'), steel = toon('#c8ccd4');
  add(g, rbox(0.16, 0.07, 0.11, 0.012), wd, [0, 0.035, 0]);
  add(g, rbox(0.172, 0.012, 0.122, 0.005), br2, [0, 0.006, 0]);
  add(g, geo.cyl(0.024, 0.024, 0.008, 24), toon('#f6eeda'), [-0.036, 0.037, 0.055], { rot: [Math.PI / 2, 0, 0], cast: false });
  add(g, geo.torus(0.024, 0.0035), brass, [-0.036, 0.037, 0.059], { cast: false });
  const needle = group(g, [-0.036, 0.031, 0.061]); add(needle, rbox(0.003, 0.02, 0.002, 0.0008), toon('#b8282e'), [0, 0.009, 0], { cast: false });
  for (const x of [0.02, 0.045]) add(g, geo.sphere(14), brass, [x, 0.03, 0.057], { scale: [0.007, 0.007, 0.005], cast: false });
  const dome = group(g, [-0.018, 0.088, 0]);                               // the dome swings on its post
  add(g, geo.cyl(0.007, 0.009, 0.04, 10), br2, [-0.018, 0.085, 0]);
  const pts = [[0.056, 0], [0.055, 0.012], [0.049, 0.03], [0.036, 0.045], [0.018, 0.053], [0.0, 0.055]].map(([a, b]) => new THREE.Vector2(a, b));
  add(dome, new THREE.LatheGeometry(pts, 36), toon('#e0ae42', { side: THREE.DoubleSide }), [0, 0, 0]);
  add(dome, geo.torus(0.056, 0.004), br2, [0, 0.001, 0], { rot: FLAT });
  add(dome, geo.sphere(14), br2, [0, 0.06, 0], { scale: [0.009, 0.009, 0.009] });
  const ham = group(g, [0.06, 0.07, 0]);
  add(ham, geo.cyl(0.003, 0.003, 0.05, 6), steel, [0, 0.025, 0]);
  add(ham, geo.sphere(14), steel, [-0.004, 0.052, 0], { scale: [0.011, 0.011, 0.011] });
  const lampM = noOutline(toon('#7a1a20', { emissive: '#ff2030', emissiveIntensity: 0 }));
  const lamp = group(g, [0.052, 0.07, 0.03]);
  add(lamp, geo.cyl(0.014, 0.016, 0.01, 16), br2, [0, 0.004, 0]);
  add(lamp, geo.sphere(18), lampM, [0, 0.02, 0], { scale: [0.014, 0.017, 0.014], cast: false });
  const off = new THREE.Color('#7a1a20'), on = new THREE.Color('#ff5a5a');
  // a: seconds since it was struck (negative: silent)
  return { g, dome, at(a) {
    const k = a >= 0 ? Math.exp(-a * 3.2) : 0, r = a >= 0 && a < 0.75 ? Math.sin(a * 62) : 0;
    dome.rotation.set(0.05 * k * Math.sin(a * 41), 0, 0.17 * k * Math.sin(a * 57));
    ham.rotation.z = a >= 0 && a < 0.75 ? 0.1 + 0.28 * Math.max(0, r) : -0.28;
    needle.rotation.z = 0.95 - 1.9 * (a >= 0 ? Math.exp(-a * 1.5) : 0) + 0.12 * k * Math.sin(a * 48);
    const l = a >= 0 && a < 1.0 ? (0.65 + 0.35 * Math.sin(a * 40)) * (1 - Math.max(0, a - 0.7) / 0.3) : 0;
    lampM.emissiveIntensity = 1.6 * l; lampM.color.copy(off).lerp(on, l); return l;
  } };
}

export const TRAY = [0.54, 0.25], CUPX = 0.18;
export function buildTray(parent) {
  const g = group(parent), sv = toon('#c2c8d0'), sv2 = toon('#8a919c'), china = toon('#f8f4ec');
  add(g, rbox(TRAY[0], 0.012, TRAY[1], 0.005), sv, [0, 0.006, 0]);
  for (const s of [-1, 1]) {
    add(g, rbox(TRAY[0], 0.022, 0.01, 0.004), sv2, [0, 0.013, s * TRAY[1] / 2]); add(g, rbox(0.01, 0.022, TRAY[1], 0.004), sv2, [s * TRAY[0] / 2, 0.013, 0]);
    add(g, geo.torus(0.032, 0.006), sv2, [s * (TRAY[0] / 2 + 0.012), 0.02, 0], { rot: FLAT });
  }
  add(g, geo.cyl(0.062, 0.045, 0.01, 32), china, [0, 0.017, 0]); add(g, geo.torus(0.06, 0.0035), toon('#d8a03a'), [0, 0.0225, 0], { rot: FLAT, cast: false });
  return g;
}
// a jam biscuit, round, crimped, a heart of jam; origin at its centre
export function buildBiscuit(parent) {
  const g = group(parent), dough = toon('#e2ac5e'), edge = toon('#c48a3e');
  add(g, geo.cyl(0.036, 0.036, 0.012, 32), dough);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; add(g, geo.sphere(10), edge, [0.036 * Math.cos(a), 0, 0.036 * Math.sin(a)], { scale: [0.0078, 0.0068, 0.0078], cast: false }); }
  add(g, geo.cyl(0.016, 0.016, 0.004, 24), noOutline(toon('#c8202e')), [0, 0.0065, 0], { cast: false });
  return g;
}
export function buildStand(parent, pos, h) {
  const g = group(parent, pos), w = toon('#5a3420');
  add(g, geo.cyl(0.17, 0.17, 0.03, 28), w, [0, h - 0.015, 0]); add(g, geo.cyl(0.025, 0.035, h - 0.05, 10), w, [0, h / 2, 0]); add(g, geo.cyl(0.12, 0.15, 0.03, 24), w, [0, 0.015, 0]);
  return g;
}
export function buildFern(parent, pos, s = 1) {
  const g = buildPlant(parent, pos, 'fern', s, 2), L = [], mats = new Map(), dead = new THREE.Color('#7a5a30');
  for (const j of g.children) if (!j.isMesh && j.children[0] && !j.children[0].isMesh) L.push([j.children[0], j.children[0].rotation.x]);
  L.forEach(([k]) => k.traverse((o) => { if (o.isMesh && !mats.has(o.material)) mats.set(o.material, o.material.color.clone()); }));
  // k: 0 alive .. 1 flat on its face
  return { g, wilt(k) {
    L.forEach(([j, a], i) => { const u = Math.min(1, Math.max(0, k * 1.5 - 0.5 * ((i * 7) % L.length) / L.length)), e = u * u * (3 - 2 * u); j.rotation.x = a + (2.35 + 0.1 * (i % 3) - a) * e + 0.12 * Math.sin(u * Math.PI * 3) * (1 - u); });
    mats.forEach((c, m) => m.color.copy(c).lerp(dead, k * 0.85));
  } };
}
