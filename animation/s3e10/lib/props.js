// Round 10 props: the Christmas tree (candles, baubles, a star), Moriarty's perfect present (red paper, gold ribbon, a
// bow, a lid that comes off) and the horseshoe magnet on a spring inside it, Holmes's lumpy brown-paper parcel (string,
// scraps, too much paste), the gift tags, the knitted hat, the footstool, the fire irons, scissors and spoons that fly
// to the magnet, the paste pot, and snow for the window.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas } from '../../src/toon.js';
import { geo } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...pos); if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const SPH = geo.sphere(24);
const GLOW = (c, e, k = 1.4) => noOutline(toon(c, { emissive: e, emissiveIntensity: k }));
const METAL = toon('#9aa0a8'), METALD = toon('#5a6068');

// ---------------------------------------------------------------- the tree, in a tub, with candles
export function buildTree(parent, pos, h = 1.95) {
  const g = group(parent, pos);
  add(g, geo.cyl(0.24, 0.19, 0.34, 20), toon('#7a2a20'), [0, 0.17, 0]);
  add(g, geo.cyl(0.25, 0.25, 0.04, 20), toon('#c8a040'), [0, 0.33, 0]);
  add(g, geo.cyl(0.04, 0.05, 0.5, 10), toon('#4a2c1a'), [0, 0.5, 0]);
  const G1 = toon('#1f5a32'), G2 = toon('#2a6e3c');
  const tiers = [[0.62, 0.55, 0.42], [0.5, 0.5, 0.78], [0.38, 0.45, 1.1], [0.26, 0.4, 1.4], [0.15, 0.32, 1.66]];
  tiers.forEach(([r, hh, y], i) => add(g, new THREE.ConeGeometry(r, hh, 18, 1), i % 2 ? G2 : G1, [0, y + hh / 2, 0], { rot: [0, i * 0.4, 0] }));
  const cols = ['#d42a2a', '#f0c450', '#d42a2a', '#3a6ad0', '#f0c450', '#ffffff'];
  const candles = [];
  let k = 0;
  tiers.forEach(([r, hh, y], i) => {
    const n = 7 - i;
    for (let j = 0; j < n; j++) {
      const a = j / n * Math.PI * 2 + i * 0.7, rr = r * 0.82, yy = y + 0.06;
      add(g, SPH, toon(cols[(k++) % cols.length]), [rr * Math.sin(a), yy, rr * Math.cos(a)], { scale: [0.035, 0.035, 0.035] });
      if (j % 2 === 0 && i < 4) {
        const a2 = a + Math.PI / n, r2 = r * 0.62, y2 = y + hh * 0.45;
        add(g, geo.cyl(0.008, 0.008, 0.06, 8), toon('#f4ecd8'), [r2 * Math.sin(a2), y2, r2 * Math.cos(a2)]);
        candles.push(add(g, SPH, GLOW('#fff2b0', '#ffb030', 1.6), [r2 * Math.sin(a2), y2 + 0.045, r2 * Math.cos(a2)], { scale: [0.01, 0.018, 0.01], cast: false }));
      }
    }
  });
  // the star
  const st = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2, r = i % 2 ? 0.045 : 0.1; st[i ? 'lineTo' : 'moveTo'](r * Math.sin(a), r * Math.cos(a)); }
  add(g, new THREE.ExtrudeGeometry(st, { depth: 0.02, bevelEnabled: false }), GLOW('#ffe070', '#ffb020', 0.6), [0, 2.04 * h / 1.95, -0.01]);
  // tinsel: little gold beads in a spiral
  for (let i = 0; i < 60; i++) { const u = i / 60, y = 0.5 + u * 1.25, r = 0.6 * (1 - u * 0.85), a = u * Math.PI * 7; add(g, SPH, toon('#f0c450'), [r * Math.sin(a), y, r * Math.cos(a)], { scale: [0.014, 0.014, 0.014], cast: false }); }
  return { g, candles };
}

// ---------------------------------------------------------------- tags: "To Iris. From Holmes."
function tagC(lines, hand) {
  const c = makeCanvas(320, 200), g = c.getContext('2d');
  g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, 320, 200);
  g.strokeStyle = '#8a6a3a'; g.lineWidth = 6; g.strokeRect(8, 8, 304, 184);
  g.fillStyle = '#2a1a10'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'italic 700 40px Georgia';
  lines.forEach((l, i) => g.fillText(l, 160, 70 + i * 62));
  return c;
}
export function buildTag(parent, lines = ['To Iris.', 'From Holmes.'], w = 0.11) {
  const g = group(parent);
  add(g, new THREE.PlaneGeometry(w, w * 0.62), toon('#ffffff', { map: canvasTexture(tagC(lines)), side: THREE.DoubleSide }), [0, 0, 0], { cast: false });
  return g;
}

// ---------------------------------------------------------------- Moriarty's present: perfect. Root at the floor of the box.
export const BOX = [0.26, 0.2, 0.26];
export function buildPresent(parent) {
  const root = group(parent);
  const P = toon('#c41e2a'), R = toon('#f0c450'), RD = toon('#d0a030');
  const [w, h, d] = BOX;
  const base = group(root);
  add(base, rbox(w, h - 0.04, d, 0.008), P, [0, (h - 0.04) / 2, 0]);
  add(base, rbox(0.04, h - 0.039, d + 0.003, 0.004), R, [0, (h - 0.04) / 2, 0]);
  add(base, rbox(w + 0.003, h - 0.039, 0.04, 0.004), R, [0, (h - 0.04) / 2, 0]);
  add(base, new THREE.PlaneGeometry(w - 0.01, d - 0.01), toon('#1a1010'), [0, h - 0.041, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // the lid: pivot at its centre
  const lid = group(root, [0, h - 0.02, 0]);
  add(lid, rbox(w + 0.012, 0.045, d + 0.012, 0.008), P, [0, 0, 0]);
  add(lid, rbox(0.042, 0.047, d + 0.015, 0.004), R, [0, 0, 0]);
  add(lid, rbox(w + 0.015, 0.047, 0.042, 0.004), R, [0, 0, 0]);
  // the bow: two loops, two tails, a knot
  for (const s of [-1, 1]) {
    add(lid, geo.torus(0.045, 0.012, Math.PI * 2), R, [s * 0.045, 0.05, 0], { rot: [0, s * 0.5, s * 0.5], scale: [1, 0.8, 0.6] });
    add(lid, rbox(0.03, 0.006, 0.08, 0.002), RD, [s * 0.03, 0.027, 0.05], { rot: [0, s * 0.5, 0] });
  }
  add(lid, SPH, R, [0, 0.035, 0], { scale: [0.022, 0.02, 0.022] });
  const tag = buildTag(lid); tag.position.set(0.075, 0.026, d / 2 + 0.01); tag.rotation.set(-0.5, 0.25, 0.05);
  // the magnet on its spring, inside
  const mag = group(root, [0, 0.02, 0]);
  const coil = [];
  for (let i = 0; i < 6; i++) coil.push(add(mag, geo.torus(0.04, 0.006, Math.PI * 2), METAL, [0, 0.0, 0], { rot: [Math.PI / 2, 0, 0] }));
  const horse = group(mag, [0, 0, 0]);
  const MR = toon('#d62a22');
  add(horse, new THREE.TorusGeometry(0.075, 0.028, 12, 24, Math.PI), MR, [0, 0.0, 0], { rot: [0, 0, 0] });
  for (const s of [-1, 1]) {
    add(horse, geo.cyl(0.028, 0.028, 0.08, 14), MR, [s * 0.075, -0.04, 0]);
    add(horse, geo.cyl(0.029, 0.029, 0.04, 14), METAL, [s * 0.075, -0.1, 0]);
  }
  const card = buildTag(root, ['Merry Christmas.', '— M.'], 0.12); card.visible = false;
  return {
    root, base, lid, tag, mag, horse, coil, card,
    // pop: 0 shut .. 1 sprung all the way up; wob: the boing
    spring(pop, wob = 0) {
      const top = 0.02 + pop * 0.36;
      coil.forEach((c, i) => { c.position.y = top * (i + 0.5) / coil.length; c.visible = pop > 0.02; });
      horse.position.set(0, top + 0.12, 0);
      horse.rotation.set(0, 0, 0.35 * wob);
      horse.visible = pop > 0.02;
    },
  };
}

// ---------------------------------------------------------------- Holmes's parcel: brown paper, string, scraps, lumps
export function buildLumpy(parent) {
  const root = group(parent);
  const BP = toon('#b48a5a'), BPD = toon('#9a7446'), STR = toon('#e8dcc0');
  const body = group(root);
  add(body, rbox(0.27, 0.15, 0.22, 0.04), BP, [0, 0.075, 0], { rot: [0, 0.08, 0.04] });
  add(body, SPH, BP, [0.06, 0.14, 0.02], { scale: [0.11, 0.07, 0.09] });
  add(body, SPH, BPD, [-0.08, 0.13, -0.03], { scale: [0.08, 0.06, 0.07] });
  // crumpled corners and loose flaps
  for (const [p, r] of [[[0.13, 0.1, 0.1], [0.4, 0.5, 0.9]], [[-0.14, 0.08, 0.09], [0.9, -0.3, 0.4]], [[0.0, 0.19, -0.08], [1.2, 0.2, 0.1]], [[-0.1, 0.17, 0.08], [0.3, 1.0, -0.5]]])
    add(body, new THREE.PlaneGeometry(0.07, 0.05), toon('#c49a68', { side: THREE.DoubleSide }), p, { rot: r });
  // too much string, in every direction
  for (const [r, s] of [[[0, 0, 0.1], 1], [[0, 1.2, -0.08], 0.95], [[0.2, 0.6, 0.3], 0.9], [[0.1, -0.5, -0.2], 1.05]])
    add(body, geo.torus(0.13 * s, 0.004, Math.PI * 2), STR, [0, 0.09, 0], { rot: [Math.PI / 2 + r[0], r[1], r[2]], scale: [1, 0.85, 1] });
  add(body, SPH, STR, [0.02, 0.2, 0.0], { scale: [0.028, 0.02, 0.028] });          // the knot (a big one)
  for (const s of [-1, 1]) add(body, geo.cyl(0.003, 0.003, 0.1, 5), STR, [0.02 + s * 0.03, 0.2, 0.04], { rot: [0.9, 0, s * 0.8] });
  const tag = buildTag(body); tag.position.set(-0.06, 0.12, 0.125); tag.rotation.set(-0.2, -0.3, -0.18);
  return { root, body, tag };
}
// what's left of it once opened: a heap of torn paper and string
export function buildTorn(parent) {
  const g = group(parent);
  const BP = toon('#b48a5a', { side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const a = i * 0.9; add(g, new THREE.PlaneGeometry(0.11, 0.08), BP, [0.1 * Math.sin(a), 0.02 + 0.012 * (i % 3), 0.08 * Math.cos(a * 1.3)], { rot: [-1.2 + 0.4 * Math.sin(i), a, 0.3 * Math.cos(i)] }); }
  add(g, geo.torus(0.06, 0.004, Math.PI * 2), toon('#e8dcc0'), [0.02, 0.03, 0.0], { rot: [1.3, 0.3, 0] });
  return g;
}

// ---------------------------------------------------------------- the knitted hat: red, a white band, a bobble. Root at the brim.
export function buildHat(parent) {
  const g = group(parent);
  const RW = toon('#d23a30'), WH = toon('#f4f0e8');
  add(g, SPH, RW, [0, 0.0, 0], { scale: [0.06, 0.075, 0.058] });
  add(g, SPH, RW, [0.012, 0.03, 0.006], { scale: [0.05, 0.06, 0.05] });                   // a lump
  add(g, geo.torus(0.058, 0.013, Math.PI * 2), WH, [0, 0.0, 0], { rot: [Math.PI / 2, 0, 0.1], scale: [1, 0.96, 1] });
  for (const [y, r] of [[0.03, 0.056], [0.052, 0.046]]) add(g, geo.torus(r, 0.004, Math.PI * 2), toon('#a8261f'), [0, y, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  const bob = add(g, SPH, WH, [0.01, 0.085, 0], { scale: [0.028, 0.028, 0.028] });
  return { g, bob };
}

// ---------------------------------------------------------------- the footstool by the hearth
export const STOOL_H = 0.4;
export function buildStool(parent, pos) {
  const g = group(parent, pos);
  add(g, rbox(0.66, 0.12, 0.42, 0.05), toon('#7a1c22'), [0, STOOL_H - 0.06, 0]);
  add(g, rbox(0.62, 0.06, 0.38, 0.01), toon('#4a2c1a'), [0, STOOL_H - 0.14, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, geo.cyl(0.022, 0.016, STOOL_H - 0.14, 8), toon('#4a2c1a'), [sx * 0.27, (STOOL_H - 0.14) / 2, sz * 0.16]);
  for (let i = 0; i < 5; i++) add(g, SPH, toon('#c8a040'), [-0.24 + i * 0.12, STOOL_H - 0.005, 0], { scale: [0.012, 0.006, 0.012], cast: false });
  return g;
}

// ---------------------------------------------------------------- things the magnet wants. Each root is the point that sticks.
export function buildPoker() {
  const g = group(null);
  add(g, geo.cyl(0.008, 0.008, 0.62, 8), METALD, [0, 0.31, 0]);
  add(g, geo.torus(0.03, 0.006, Math.PI * 2), toon('#c8a040'), [0, 0.65, 0]);
  add(g, geo.cyl(0.012, 0.004, 0.05, 8), METALD, [0.02, 0.03, 0], { rot: [0, 0, 0.9] });
  return g;
}
export function buildTongs() {
  const g = group(null);
  for (const s of [-1, 1]) add(g, rbox(0.012, 0.58, 0.008, 0.003), METALD, [s * 0.018, 0.29, 0], { rot: [0, 0, s * 0.05] });
  add(g, geo.torus(0.025, 0.006, Math.PI * 2), toon('#c8a040'), [0, 0.6, 0]);
  return g;
}
export function buildShovel() {
  const g = group(null);
  add(g, rbox(0.1, 0.12, 0.012, 0.004), METALD, [0, 0.06, 0]);
  add(g, geo.cyl(0.007, 0.007, 0.5, 8), METALD, [0, 0.36, 0]);
  add(g, SPH, toon('#c8a040'), [0, 0.62, 0], { scale: [0.022, 0.022, 0.022] });
  return g;
}
export function buildIronStand(parent, pos) {
  const g = group(parent, pos);
  add(g, geo.cyl(0.1, 0.12, 0.03, 16), METALD, [0, 0.015, 0]);
  add(g, geo.cyl(0.01, 0.01, 0.7, 8), METALD, [0, 0.36, 0]);
  add(g, geo.torus(0.06, 0.006, Math.PI * 2), METALD, [0, 0.66, 0], { rot: [Math.PI / 2, 0, 0] });
  return g;
}
export function buildScissors() {
  const g = group(null);
  for (const s of [-1, 1]) {
    add(g, rbox(0.012, 0.11, 0.004, 0.002), METAL, [s * 0.006, 0.055, 0], { rot: [0, 0, s * 0.12] });
    add(g, geo.torus(0.018, 0.005, Math.PI * 2), toon('#2a2a2a'), [s * 0.022, -0.02, 0]);
  }
  return g;
}
export function buildSpoon() {
  const g = group(null);
  add(g, SPH, METAL, [0, 0.0, 0], { scale: [0.016, 0.004, 0.024] });
  add(g, rbox(0.008, 0.003, 0.1, 0.0015), METAL, [0, 0.0, 0.06]);
  return g;
}

// ---------------------------------------------------------------- Holmes's wrapping things: paste pot, brush, a ball of string, brown paper
export function buildWrapKit(parent) {
  const g = group(parent);
  const pot = group(g, [0.14, 0, -0.08]);
  add(pot, geo.cyl(0.035, 0.032, 0.06, 16), toon('#e8e2d0'), [0, 0.03, 0]);
  add(pot, geo.cyl(0.03, 0.03, 0.004, 16), toon('#f8f4e8'), [0, 0.058, 0], { cast: false });
  add(pot, geo.cyl(0.005, 0.005, 0.12, 6), toon('#6a4026'), [0.01, 0.09, 0], { rot: [0, 0, -0.35] });
  add(g, SPH, toon('#e8dcc0'), [-0.15, 0.03, -0.1], { scale: [0.035, 0.03, 0.035] });
  const sheet = add(g, new THREE.PlaneGeometry(0.38, 0.32), toon('#b48a5a', { side: THREE.DoubleSide }), [0, 0.004, 0.04], { rot: [-Math.PI / 2, 0, 0.25], cast: false });
  return { g, sheet };
}
// scraps of paper stuck to his fingers
export function buildScraps(parent, n = 3, seed = 1) {
  const g = group(parent);
  const m = toon('#b48a5a', { side: THREE.DoubleSide });
  for (let i = 0; i < n; i++) { const a = seed * 3.1 + i * 2.3; add(g, new THREE.PlaneGeometry(0.065 + 0.02 * Math.sin(a), 0.05), m, [0.025 * Math.sin(a), -0.04 - 0.02 * i, 0.03 * Math.cos(a)], { rot: [a, a * 0.7, a * 0.3], cast: false }); }
  return g;
}

// ---------------------------------------------------------------- snow on the window
export function snowC() {
  const c = makeCanvas(256, 512), g = c.getContext('2d');
  g.clearRect(0, 0, 256, 512);
  let s = 7;
  const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 260; i++) { const x = r() * 256, y = r() * 512, rr = 1 + r() * 2.6; g.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * r()})`; g.beginPath(); g.arc(x, y, rr, 0, Math.PI * 2); g.fill(); }
  return c;
}
