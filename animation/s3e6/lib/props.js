// Holmes vs. The Machine, round 6 (Two Irises): the things on the table at 221B the morning after round 5.
// A small round table; Moriarty's parcel, opened, with two lenses lying face up on red velvet; his card; a teapot with
// its lid off; the card from round 5. Each builder takes its parent and returns what the film moves.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, rng } from '../../src/toon.js';
import { geo } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 20, 14);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const FLAT = [-Math.PI / 2, 0, 0];

export const TABLE_H = 0.72;

function woodTex(a = '#6a4228', b = '#58351f', seed = 4) {
  const c = makeCanvas(128, 128), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = a; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 16; i++) { x.fillStyle = b; x.fillRect(0, r() * 128, 128, 1 + r() * 2); }
  return c;
}
export function cardTexture(line, sign = '— M') {      // a card in Moriarty's neat hand
  const c = makeCanvas(512, 320), x = c.getContext('2d');
  x.fillStyle = '#efe6d2'; x.fillRect(0, 0, 512, 320);
  x.strokeStyle = 'rgba(120,90,60,0.35)'; x.lineWidth = 3; x.strokeRect(14, 14, 484, 292);
  x.fillStyle = '#1a1420'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = `italic 600 ${line.length > 16 ? 52 : 64}px "DejaVu Serif", Georgia, serif`; x.fillText(line, 256, 130);
  x.font = 'italic 700 72px "DejaVu Serif", Georgia, serif'; x.fillText(sign, 330, 232);
  return c;
}
function paperTex() {
  const c = makeCanvas(128, 128), x = c.getContext('2d'), r = rng(8);
  x.fillStyle = '#8a5a32'; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 30; i++) { x.strokeStyle = `rgba(90,60,30,${0.08 + 0.1 * r()})`; x.lineWidth = 1; x.beginPath(); x.moveTo(r() * 128, r() * 128); x.lineTo(r() * 128, r() * 128); x.stroke(); }
  return c;
}

// ---------------------------------------------------------------- a small round table
export function buildTable(parent, pos) {
  const g = group(parent, pos);
  const wd = toon('#ffffff', { map: canvasTexture(woodTex()) }), wdD = toon('#3e2616');
  add(g, geo.cyl(0.44, 0.44, 0.04, 40), wd, [0, TABLE_H - 0.02, 0]);
  add(g, geo.cyl(0.4, 0.4, 0.06, 40), wdD, [0, TABLE_H - 0.07, 0]);
  add(g, geo.cyl(0.05, 0.07, TABLE_H - 0.1, 12), wdD, [0, (TABLE_H - 0.1) / 2 + 0.04, 0]);
  for (let i = 0; i < 3; i++) { const a = i * 2.094; add(g, rbox(0.06, 0.05, 0.36, 0.02), wdD, [0.16 * Math.sin(a), 0.04, 0.16 * Math.cos(a)], { rot: [0, a, 0] }); }
  return g;
}

// ---------------------------------------------------------------- the parcel: brown paper and string, red velvet, two lens beds
// Local frame: on the tabletop, +z toward Holmes's side is -z (he sits at -z). SLOT[0] is screen-left from the front (x < 0).
export const SLOT = [[-0.085, 0.072, 0.0], [0.085, 0.072, 0.0]];
export function buildParcel(parent, pos) {
  const g = group(parent, pos);
  const paper = toon('#ffffff', { map: canvasTexture(paperTex()) }), velvet = toon('#5e0e1a'), velvetD = toon('#38060e'), string = toon('#e8dcc0');
  const W = 0.36, D = 0.22, Hh = 0.07;
  // the box: four walls and a floor; velvet inside
  add(g, rbox(W, 0.012, D, 0.004), paper, [0, 0.006, 0]);
  for (const s of [-1, 1]) {
    add(g, rbox(W, Hh, 0.012, 0.004), paper, [0, Hh / 2, s * (D / 2 - 0.006)]);
    add(g, rbox(0.012, Hh, D, 0.004), paper, [s * (W / 2 - 0.006), Hh / 2, 0]);
  }
  add(g, rbox(W - 0.024, 0.05, D - 0.024, 0.01), velvet, [0, 0.04, 0]);
  for (const [x] of SLOT) add(g, geo.cyl(0.05, 0.05, 0.004, 28), velvetD, [x, 0.066, 0], { cast: false });
  // the paper and string it came in, pulled open on the table beside it
  add(g, plane(0.5, 0.36), noOutline(toon('#a8885a', { side: THREE.DoubleSide })), [0.02, 0.002, -0.02], { rot: [-Math.PI / 2, 0, 0.12], cast: false });
  add(g, geo.cyl(0.003, 0.003, 0.5, 6), string, [0.0, 0.004, 0.17], { rot: [0, 0, Math.PI / 2 + 0.2], cast: false });
  add(g, geo.cyl(0.003, 0.003, 0.3, 6), string, [-0.22, 0.004, 0.02], { rot: [Math.PI / 2, 0, 0.4], cast: false });
  // the lid, set down on its side behind the box
  const lid = null;    // set aside, out of shot
  return { g, lid };
}

// ---------------------------------------------------------------- a teapot with its lid off, steam, and a fizz
export function buildTeapot(parent, pos) {
  const g = group(parent, pos);
  const china = toon('#e8eef2'), blue = toon('#3a5a9a');
  add(g, SPH, china, [0, 0.085, 0], { scale: [0.105, 0.085, 0.105] });
  add(g, geo.cyl(0.06, 0.07, 0.02, 24), china, [0, 0.01, 0]);
  add(g, geo.torus(0.104, 0.006), blue, [0, 0.085, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  add(g, geo.torus(0.055, 0.008), china, [0, 0.162, 0], { rot: [Math.PI / 2, 0, 0] });      // the open rim
  add(g, new THREE.CircleGeometry(0.05, 20), noOutline(toon('#5a3018')), [0, 0.158, 0], { rot: FLAT, cast: false });   // the tea
  const spout = add(g, geo.cyl(0.012, 0.022, 0.13, 10), china, [0.12, 0.11, 0], { rot: [0, 0, -0.85] });
  add(g, geo.torus(0.045, 0.01, Math.PI * 1.3), china, [-0.11, 0.1, 0], { rot: [0, 0, 1.4] });   // the handle
  // the lid, beside it on the table
  const lid = group(g, [0.05, 0, 0.17]);
  add(lid, geo.cyl(0.05, 0.055, 0.012, 20), china, [0, 0.006, 0]);
  add(lid, SPH, china, [0, 0.02, 0], { scale: [0.013, 0.013, 0.013] });
  // steam: a few soft puffs; bubbles: a fizz on the surface
  const steamM = noOutline(toon('#9aa0a8', { transparent: true, opacity: 0.3, depthWrite: false }));
  const steam = []; for (let i = 0; i < 9; i++) { const p = add(g, SPH, steamM.clone(), [0, 0.2, 0], { cast: false, receive: false }); p.visible = false; steam.push(p); }
  const bubM = noOutline(toon('#e8d8b8'));
  const bubbles = []; for (let i = 0; i < 10; i++) { const b = add(g, SPH, bubM, [0, 0.16, 0], { cast: false, receive: false }); b.visible = false; bubbles.push(b); }
  const r = rng(21), seeds = Array.from({ length: 20 }, () => [r(), r(), r()]);
  return {
    g, spout, mouth: [0, 0.165, 0],
    // a little steam always; a burst at `burst` (seconds since the plop); the fizz
    at(t, burst = -1) {
      steam.forEach((p, i) => {
        const [a, b, c] = seeds[i];
        const base = (t * 0.35 + a) % 1;
        const big = burst >= 0 && burst < 1.6 ? burst / 1.6 : -1;
        const u = big >= 0 ? Math.min(1, big * (0.8 + 0.4 * b)) : base;
        p.visible = big >= 0 || i < 2;
        p.position.set((b - 0.5) * 0.06 * (1 + 2 * u), 0.17 + (big >= 0 ? 0.5 : 0.18) * u, (c - 0.5) * 0.06 * (1 + 2 * u));
        p.scale.setScalar((big >= 0 ? 0.04 : 0.018) * (0.5 + u));
        p.material.opacity = (big >= 0 ? 0.45 : 0.1) * Math.sin(Math.PI * u);
      });
      bubbles.forEach((q, i) => {
        const [a, b] = seeds[10 + i];
        const on = burst >= 0 && burst < 2.2;
        q.visible = on;
        if (!on) return;
        const ph = (burst * (2 + 2 * a) + b) % 1;
        q.position.set(Math.cos(i * 2.4) * 0.03 * (0.3 + b), 0.16 + 0.01 * ph, Math.sin(i * 2.4) * 0.03 * (0.3 + b));
        q.scale.setScalar(0.006 * (0.6 + a) * Math.sin(Math.PI * ph) * (1 - burst / 2.2));
      });
    },
  };
}

// ---------------------------------------------------------------- a card (0.16 x 0.1), face up when lying flat
export function buildCard(parent, line, sign) {
  const g = new THREE.Group(); parent.add(g);
  add(g, plane(0.16, 0.1), noOutline(toon('#ffffff', { map: canvasTexture(cardTexture(line, sign)) })), [0, 0, 0], { cast: false });
  add(g, plane(0.16, 0.1), toon('#e4dac4'), [0, 0, -0.001], { rot: [0, Math.PI, 0], cast: false });
  return g;
}

// ---------------------------------------------------------------- Iris's glow through his coat pocket
export function buildPocketGlow(parent) {
  const m = noOutline(new THREE.MeshBasicMaterial({ color: '#6ff4ff', transparent: true, opacity: 0.0, depthWrite: false }));
  const o = add(parent, new THREE.CircleGeometry(0.035, 24), m, [0, 0, 0], { cast: false, receive: false });
  return { o, m };
}
