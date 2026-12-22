// Round 9 props: the parrot (a cartoon green parrot with a beak that talks, eyelids, wings that flap and a tail), its
// perch, Holmes's newspaper and the morning paper under the door, and the lower sash of the window.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, woodTexture } from '../../src/toon.js';
import { geo } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...pos); parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const SPH = geo.sphere(28);

// ---------------------------------------------------------------- the parrot (root at its feet, facing +z)
export function buildParrot() {
  const GR = toon('#3cae48'), GRD = toon('#2a8a38'), BEL = toon('#86d266'), YEL = toon('#f4d23c'), RED = toon('#e2402c');
  const BLU = toon('#2f62c8'), BK = toon('#ece2c8'), BKD = toon('#4a4038'), FT = toon('#8a8a90'), WH = toon('#ffffff'), PUP = toon('#121014');
  const root = new THREE.Group();
  const body = group(root, [0, 0.035, 0]);                 // pivots at the feet: leans, bobs, fluffs
  add(body, SPH, GR, [0, 0.1, -0.005], { scale: [0.068, 0.098, 0.064] });
  add(body, SPH, BEL, [0, 0.085, 0.025], { scale: [0.05, 0.075, 0.045] });
  // the tail, long, out the back and down
  const tail = group(body, [0, 0.04, -0.045]);
  add(tail, rbox(0.05, 0.17, 0.014, 0.006), GRD, [0, -0.07, -0.02], { rot: [-0.35, 0, 0] });
  add(tail, rbox(0.036, 0.06, 0.016, 0.006), BLU, [0, -0.15, -0.05], { rot: [-0.35, 0, 0] });
  // wings: hinged at the shoulder, hang down the sides; flap = spread out and up
  const wing = (s) => {
    const w = group(body, [s * 0.058, 0.15, -0.004]);
    const inner = group(w);
    add(inner, SPH, GRD, [s * 0.006, -0.06, -0.005], { scale: [0.018, 0.075, 0.05] });
    add(inner, SPH, RED, [s * 0.008, -0.025, 0.02], { scale: [0.012, 0.022, 0.02] });
    add(inner, SPH, BLU, [s * 0.006, -0.12, -0.02], { scale: [0.014, 0.04, 0.032] });
    return { w, inner };
  };
  const wL = wing(1), wR = wing(-1);
  // the head
  const neck = group(body, [0, 0.185, 0.008]);
  const head = group(neck, [0, 0.05, 0]); head.scale.setScalar(1.22);
  add(head, SPH, GR, [0, 0, 0], { scale: [0.06, 0.058, 0.062] });
  add(head, SPH, YEL, [0, -0.012, 0.03], { scale: [0.048, 0.04, 0.04] });
  add(head, SPH, RED, [0, 0.042, 0.03], { scale: [0.026, 0.014, 0.022] });
  const eye = (s) => {
    const e = group(head, [s * 0.027, 0.024, 0.045]);
    e.rotation.y = s * 0.12;
    add(e, SPH, WH, [0, 0, 0], { scale: [0.0175, 0.0195, 0.012] });
    const pup = add(e, SPH, PUP, [0, 0.003, 0.0075], { scale: [0.0135, 0.0152, 0.0085] });
    add(e, SPH, WH, [0.004, 0.007, 0.0152], { scale: [0.0035, 0.0035, 0.002], cast: false });
    const lid = group(e, [0, 0, 0]);
    add(lid, new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), GR, [0, 0, 0], { scale: [0.0215, 0.0235, 0.014] });
    return { e, pup, lid };
  };
  const eL = eye(1), eR = eye(-1);
  // the beak: a hooked upper bill, a lower bill that opens
  const upper = group(head, [0, 0.0, 0.056]); upper.scale.setScalar(0.85);
  add(upper, SPH, BK, [0, -0.006, 0.008], { scale: [0.019, 0.02, 0.02] });
  add(upper, SPH, BK, [0, -0.02, 0.018], { scale: [0.012, 0.018, 0.012], rot: [0.5, 0, 0] });
  add(upper, SPH, BKD, [0, -0.034, 0.018], { scale: [0.006, 0.008, 0.006], rot: [0.3, 0, 0] });
  const jaw = group(head, [0, -0.012, 0.05]);
  add(jaw, SPH, BKD, [0, -0.006, 0.008], { scale: [0.014, 0.01, 0.016] });
  const tongue = add(jaw, SPH, toon('#2a1a1c'), [0, -0.002, 0.004], { scale: [0.008, 0.004, 0.01], cast: false });
  void tongue;
  // feet on the perch
  for (const s of [-1, 1]) {
    add(root, geo.cyl(0.006, 0.006, 0.04, 8), FT, [s * 0.022, 0.02, 0.005]);
    for (const a of [-0.5, 0, 0.5]) add(root, geo.cyl(0.004, 0.004, 0.028, 6), FT, [s * 0.022 + Math.sin(a) * 0.01, 0.003, 0.014], { rot: [Math.PI / 2, 0, a] });
  }
  // drops of rain on its feathers, when it comes back
  const drops = [];
  const DROP = toon('#d8f0ff', { emissive: '#5a7a90', emissiveIntensity: 0.4 });
  for (const [x, y, z] of [[0.04, 0.17, 0.04], [-0.05, 0.13, 0.03], [0.02, 0.25, 0.05], [-0.03, 0.27, 0.03], [0.055, 0.09, 0.0]]) drops.push(add(body, SPH, DROP, [x, y, z], { scale: [0.006, 0.008, 0.006], cast: false }));
  drops.forEach((d) => { d.visible = false; });

  const S = { jaw: 0, flapL: 0, flapR: 0, bob: 0, lean: 0, tilt: 0, turn: 0, look: 0, blink: 0, lids: 0, fluff: 0, tail: 0, wet: 0, shake: 0 };
  function set(o) {
    Object.assign(S, o);
    body.rotation.set(0.12 + S.lean, S.shake * 0.4, S.shake * 0.25);
    body.position.y = 0.035 + S.bob;
    body.scale.set(1 + 0.12 * S.fluff, 1 + 0.06 * S.fluff, 1 + 0.12 * S.fluff);
    neck.rotation.set(-0.12 - S.lean * 0.8, S.turn, S.tilt);
    head.rotation.set(-0.15 * S.jaw, S.shake * 0.9, 0);
    jaw.rotation.x = 0.55 * S.jaw;
    upper.rotation.x = -0.12 * S.jaw;
    for (const [w, s, f] of [[wL, 1, S.flapL], [wR, -1, S.flapR]]) { w.w.rotation.set(-0.6 * f, 0, s * 1.5 * f); w.inner.rotation.z = s * 0.5 * f; }
    tail.rotation.x = S.tail;
    const closed = Math.max(S.blink, S.lids);
    for (const e of [eL, eR]) { e.lid.rotation.x = lerpN(-1.6, 1.55, closed); e.lid.visible = closed > 0.02; e.pup.position.x = 0.004 * S.look * (e === eL ? 1 : 1); }
    drops.forEach((d, i) => { d.visible = S.wet > 0.05; d.scale.setScalar(0.007 * S.wet * (0.8 + 0.1 * i)); });
  }
  set({});
  return { root, body, head, neck, jaw, wings: [wL, wR], tail, set, S };
}
const lerpN = (a, b, k) => a + (b - a) * k;

// ---------------------------------------------------------------- the perch: a turned wooden stand with a crossbar
export const PERCH_H = 1.3;
export function buildPerch(parent, pos) {
  const g = group(parent, pos);
  const W_ = toon('#6a4026'), WD = toon('#4a2c1a'), BR = toon('#b8822e');
  add(g, geo.cyl(0.18, 0.2, 0.04, 28), WD, [0, 0.02, 0]);
  add(g, geo.cyl(0.022, 0.028, PERCH_H - 0.04, 16), W_, [0, PERCH_H / 2, 0]);
  add(g, geo.cyl(0.04, 0.04, 0.03, 16), BR, [0, 0.62, 0]);
  add(g, geo.cyl(0.014, 0.014, 0.42, 14), W_, [0, PERCH_H, 0], { rot: [0, 0, Math.PI / 2] });
  for (const s of [-1, 1]) add(g, SPH, BR, [s * 0.21, PERCH_H, 0], { scale: [0.022, 0.022, 0.022] });
  add(g, geo.cyl(0.05, 0.035, 0.04, 16, false), BR, [0.15, PERCH_H + 0.03, 0]);          // a seed cup
  return g;
}

// ---------------------------------------------------------------- newspapers
function paperC(head, sub, mast) {
  const c = makeCanvas(600, 800), g = c.getContext('2d');
  g.fillStyle = '#ece4cf'; g.fillRect(0, 0, 600, 800);
  g.fillStyle = '#1e1a16'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = '900 46px Georgia'; g.fillText(mast, 300, 52);
  g.fillRect(30, 86, 540, 4); g.fillRect(30, 96, 540, 1.5);
  g.font = '700 16px Georgia'; g.fillText('LONDON  ·  ONE PENNY', 300, 112);
  if (head) {
    g.font = '900 64px Georgia';
    head.forEach((l, i) => g.fillText(l, 300, 190 + i * 72));
    g.font = 'italic 700 28px Georgia'; g.fillText(sub, 300, 190 + head.length * 72 + 10);
  }
  // columns of grey text
  const y0 = head ? 190 + head.length * 72 + 50 : 150;
  for (let col = 0; col < 3; col++) for (let y = y0; y < 770; y += 14) {
    const w = 160 - (Math.sin(y * 0.7 + col * 3) > 0.85 ? 70 : 0);
    g.fillStyle = 'rgba(40,34,28,0.42)'; g.fillRect(36 + col * 184, y, w, 6);
  }
  return c;
}
export function buildPaper(parent, { head = null, sub = '', mast = 'THE BAKER STREET GAZETTE', w = 0.42, h = 0.56 } = {}) {
  const g = group(parent);
  const m = toon('#ffffff', { map: canvasTexture(paperC(head, sub, mast)), side: THREE.DoubleSide });
  const sheet = add(g, new THREE.PlaneGeometry(w, h), m, [0, 0, 0], { cast: true });
  return { g, sheet };
}

// ---------------------------------------------------------------- the lower sash of the window, which slides up
export function buildSash(parent, pos, w = 1.2, h = 0.75) {
  const g = group(parent, pos);
  const F = toon('#efe6d2');
  add(g, rbox(w, 0.06, 0.05, 0.01), F, [0, -h / 2 + 0.03, 0]);      // the bottom rail he pushes
  add(g, rbox(w, 0.04, 0.05, 0.01), F, [0, h / 2 - 0.02, 0]);
  for (const s of [-1, 1]) add(g, rbox(0.04, h, 0.05, 0.01), F, [s * (w / 2 - 0.02), 0, 0]);
  add(g, rbox(0.03, h, 0.04, 0.01), F, [0, 0, 0]);
  const glass = add(g, new THREE.PlaneGeometry(w - 0.06, h - 0.08), noOutline(new THREE.MeshBasicMaterial({ color: '#cfe0ea', transparent: true, opacity: 0.12, depthWrite: false })), [0, 0, 0.002], { cast: false });
  add(g, SPH, toon('#b8822e'), [0, -h / 2 + 0.03, 0.035], { scale: [0.03, 0.012, 0.012] });   // the lift handle
  return { g, glass };
}
export { woodTexture };
