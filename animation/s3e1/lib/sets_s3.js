// Holmes vs. The Machine, round 1 (The Stranger on the Train): an open carriage on the night train to Dover.
// Seat bays down both sides of a centre aisle, panelling, lamps, the night going by in every window.
// Props: Iris (a brass lens on Holmes's lapel), the fake watch, the Brighton ticket, the diamond ring, the cane.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas } from '../../src/toon.js';
import { geo, deg, joint } from '../../src/rig.js';
import { panelTexture, carpetTexture, plushTexture, signTexture, viewPane, ceilingLamp } from '../../s2e5/lib/sets5.js';
export { scrollViews, setLamps } from '../../s2e5/lib/sets5.js';
export { buildWatch } from '../../s2e6/lib/sets6.js';
export { buildCane } from '../../s2e3/lib/sets3.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const tex = (c, rep = [1, 1]) => { const t = canvasTexture(c); t.wrapS = t.wrapT = rep[0] === 1 && rep[1] === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const FLAT = [-Math.PI / 2, 0, 0];
const brass = toon('#d2a640'), darkWood = toon('#5a3420'), gold = toon('#e8b830');

// ------------------------------------------------------------------ the carriage
// World frame: the carriage runs along z from the end door (z = Z0, the way out) to the far end (z = Z1). The aisle
// is x in [-AISLE, AISLE]; bays of facing benches on both sides. A bay centred on z = b has a bench at z = b - SP
// facing +z and one at z = b + SP facing -z. Seats: x = +/-0.62 (aisle) and +/-1.02 (window).
export const BAYS = [-2.2, 0, 2.2, 4.4];
export const SP = 0.84, AISLE = 0.33, SEAT_Y = 0.5;
export function buildSaloon(parent) {
  const Z0 = -3.6, Z1 = 5.8, WD = 2.7, HH = 2.4, L = Z1 - Z0;
  const g = group(parent);
  const set = group(g);
  const panelM = toon('#ffffff', { map: tex(panelTexture('#8e5434', '#7a4628'), [L / 1.2, 1]) });
  const panelS = toon('#ffffff', { map: tex(panelTexture('#8e5434', '#7a4628'), [2, 1]) });
  add(set, plane(WD, L), noOutline(toon('#ffffff', { map: tex(carpetTexture('#2a3a5a', '#23324e'), [4, 14]) })), [0, 0.005, (Z0 + Z1) / 2], { rot: FLAT, cast: false });
  add(set, plane(0.62, L), noOutline(toon('#ffffff', { map: tex(carpetTexture(), [1, 14]) })), [0, 0.008, (Z0 + Z1) / 2], { rot: FLAT, cast: false });   // the aisle runner
  // a curved ceiling: a flat middle and two angled strips, cream, with brass ribs
  add(set, plane(1.6, L), noOutline(toon('#efe4c8')), [0, HH, (Z0 + Z1) / 2], { rot: [Math.PI / 2, 0, 0], cast: false });
  for (const s of [-1, 1]) add(set, plane(0.7, L), noOutline(toon('#e6d8b8')), [s * 1.08, HH - 0.12, (Z0 + Z1) / 2], { rot: [Math.PI / 2, s * deg(-20), 0], cast: false });
  // the side walls: panelling below and above, a window at every bay
  for (const s of [-1, 1]) {
    const x = s * WD / 2;
    add(set, rbox(0.1, 0.9, L, 0.01), panelM, [x + s * 0.05, 0.45, (Z0 + Z1) / 2]);
    add(set, rbox(0.1, HH - 1.75, L, 0.01), panelM, [x + s * 0.05, (HH + 1.75) / 2, (Z0 + Z1) / 2]);
    let z0 = Z0;
    for (const b of [...BAYS, Z1 + 0.75]) { const z1 = b - 0.75; if (z1 > z0) add(set, rbox(0.1, 0.85, Math.min(z1, Z1) - z0, 0.01), panelM, [x + s * 0.05, 1.325, (z0 + Math.min(z1, Z1)) / 2]); z0 = b + 0.75; }
    for (const b of BAYS) {
      add(set, rbox(0.06, 0.06, 1.54, 0.01), brass, [x - s * 0.02, 0.9, b]);
      add(set, rbox(0.06, 0.06, 1.54, 0.01), darkWood, [x - s * 0.02, 1.75, b]);
      viewPane(set, [x + s * 0.12, 1.325, b], -s * Math.PI / 2, 1.5, 0.85, 31 + b * 3 + s);
      add(set, rbox(0.3, 0.035, 0.5, 0.01), darkWood, [x - s * 0.15, 0.74, b]);        // a little table under the window
      // the luggage rack: brass rails and a net, over each bay
      add(set, rbox(0.34, 0.02, 1.7, 0.005), noOutline(toon('#a88a50', { transparent: true, opacity: 0.6 })), [x - s * 0.22, 1.9, b], { cast: false });
      for (const dx of [0.06, 0.38]) add(set, geo.cyl(0.012, 0.012, 1.7, 8), brass, [x - s * dx, 1.92, b], { rot: [Math.PI / 2, 0, 0] });
    }
  }
  // the benches: two per side per bay, plush seats and tall backs; the aisle end has a brass grab handle
  const plushM = toon('#ffffff', { map: tex(plushTexture('#2f5a4a', '#284e40'), [3, 2]) });
  for (const b of BAYS) for (const s of [-1, 1]) for (const f of [-1, 1]) {
    const bz = b + f * SP, x0 = s * (AISLE + (WD / 2 - AISLE) / 2);
    const w = WD / 2 - AISLE - 0.02;
    const be = group(set, [x0, 0, bz]);
    add(be, rbox(w, 0.38, 0.48, 0.03), darkWood, [0, 0.19, 0]);
    add(be, rbox(w, 0.12, 0.5, 0.05), plushM, [0, 0.44, 0]);
    add(be, rbox(w, 0.72, 0.13, 0.06), plushM, [0, 0.86, f * 0.25]);
    add(be, rbox(w + 0.02, 0.1, 0.16, 0.04), darkWood, [0, 1.26, f * 0.25]);
    add(be, geo.torus(0.04, 0.01), brass, [-s * (w / 2 - 0.02), 1.36, f * 0.25], { rot: [0, Math.PI / 2, 0] });
  }
  // the end door, glazed, a PRIVATE plate; the next carriage's lamp beyond
  const endWall = (z, rotY) => {
    const e = group(set, [0, 0, z], rotY);
    add(e, rbox(WD + 0.2, HH, 0.1, 0.01), panelS, [0, HH / 2, 0]);
    const dg = group(e, [0, 0, 0.06]);
    add(dg, rbox(0.72, 2.02, 0.04, 0.02), toon('#6a3a22'), [0, 1.01, 0]);
    add(dg, plane(0.44, 0.6), noOutline(toon('#1a2236', { emissive: '#2a3a5a', emissiveIntensity: 0.35 })), [0, 1.5, 0.022], { cast: false });
    add(dg, geo.torus(0.024, 0.008), brass, [0.26, 1.02, 0.04]);
    add(dg, plane(0.36, 0.075), noOutline(toon('#ffffff', { map: tex(signTexture('TO DOVER', '#2a1810', '#d2a640', 256, 64, 34)) })), [0, 1.9, 0.024], { cast: false });
    return e;
  };
  endWall(Z0, 0); endWall(Z1, Math.PI);
  const LAMPS = BAYS.map((b) => [0, HH - 0.12, b]);
  for (const b of BAYS) ceilingLamp(set, [0, HH, b]);
  return { g, set, Z0, Z1, WD, HH, LAMPS };
}

// ------------------------------------------------------------------ Iris: a brass lens on Holmes's left lapel
// A bezel, a dark glass, a glowing cyan iris that dilates. irisAt(k, glow) drives it.
export function addIris(holmes) {
  const j = joint(holmes.parts.chest, 'iris', 0.085, 0.47, 0.15);
  j.rotation.set(deg(-8), deg(18), 0);
  add(j, geo.cyl(0.03, 0.03, 0.014, 28), brass, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  add(j, geo.torus(0.03, 0.005), toon('#a07a28'), [0, 0, 0.007]);
  add(j, new THREE.CircleGeometry(0.024, 28), noOutline(toon('#0c1418')), [0, 0, 0.0075], { cast: false });
  const glowM = noOutline(new THREE.MeshBasicMaterial({ color: '#6ff4ff' }));
  const ring = add(j, new THREE.RingGeometry(0.008, 0.017, 32), glowM, [0, 0, 0.0085], { cast: false });
  const dot = add(j, new THREE.CircleGeometry(0.004, 16), noOutline(new THREE.MeshBasicMaterial({ color: '#ffffff' })), [0.006, 0.006, 0.009], { cast: false });
  for (let i = 0; i < 4; i++) add(j, SPH, brass, [0.034 * Math.cos(i * Math.PI / 2 + 0.78), 0.034 * Math.sin(i * Math.PI / 2 + 0.78), 0.004], { scale: [0.004, 0.004, 0.004], cast: false });   // rivets
  const base = new THREE.Color('#6ff4ff'), hot = new THREE.Color('#ff4a5a');
  return {
    j, glowM,
    at(k = 0.5, glow = 1, alarm = 0) { ring.scale.setScalar(0.7 + 0.5 * k); glowM.color.copy(base).lerp(hot, alarm).multiplyScalar(0.55 + 0.6 * glow); dot.visible = glow > 0.2; },
    world(v = new THREE.Vector3()) { j.updateMatrixWorld(true); return j.localToWorld(v.set(0, 0, 0.01)).toArray(); },
  };
}

// ------------------------------------------------------------------ the stranger's things
// a little finger on the left hand, a woman's diamond ring stuck halfway down it at the knuckle
export function addPinkyRing(c) {
  const hand = c.parts.armL.hand;
  const skin = c.skinMats?.[0] || toon('#e8b898');
  const j = joint(hand, 'pinky', 0.0, -0.06, -0.026);
  j.rotation.set(deg(-14), 0, 0);
  add(j, geo.capsule(0.0085, 0.04), skin, [0, -0.03, 0]);
  const ring = group(j, [0, -0.012, 0]);
  add(ring, geo.torus(0.0105, 0.0028), gold, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  add(ring, new THREE.OctahedronGeometry(0.0075), noOutline(toon('#eaf8ff', { emissive: '#bfe8ff', emissiveIntensity: 0.6 })), [0.011, 0, 0], { scale: [1, 0.8, 1] });
  return { j, ring };
}
// the same ring loose, for the roll across the floor and Holmes's fingers
export function buildLooseRing(parent) {
  const g = group(parent);
  add(g, geo.torus(0.0105, 0.0028), gold, [0, 0, 0]);
  add(g, new THREE.OctahedronGeometry(0.0075), noOutline(toon('#eaf8ff', { emissive: '#bfe8ff', emissiveIntensity: 0.8 })), [0, 0.0135, 0], { scale: [1, 0.8, 1] });
  return g;
}
// a third-class ticket, "BRIGHTON", poking out of the breast pocket of his coat
function ticketTexture() {
  const c = makeCanvas(256, 128), x = c.getContext('2d');
  x.fillStyle = '#f2d878'; x.fillRect(0, 0, 256, 128);
  x.strokeStyle = '#6a4a20'; x.lineWidth = 4; x.strokeRect(6, 6, 244, 116);
  x.fillStyle = '#3a2410'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '600 20px Poppins'; x.fillText('L.B. & S.C. RAILWAY', 128, 26);
  x.font = '800 44px Poppins'; x.fillText('BRIGHTON', 128, 70);
  x.font = '600 18px Poppins'; x.fillText('THIRD CLASS  ·  SINGLE', 128, 104);
  return c;
}
export function addTicket(c) {
  const j = joint(c.parts.chest, 'ticket', 0.075, 0.42, 0.16);
  j.rotation.set(0, deg(10), deg(-6));
  add(j, rbox(0.075, 0.04, 0.003, 0.002), noOutline(toon('#ffffff', { map: tex(ticketTexture()) })), [0, 0.0, 0], { cast: false });
  add(j, plane(0.072, 0.038), noOutline(toon('#ffffff', { map: tex(ticketTexture()) })), [0, 0, 0.0018], { cast: false });
  add(j, rbox(0.085, 0.045, 0.012, 0.004), toon('#4a4e56'), [0, -0.03, -0.002]);   // the pocket's lip
  return j;
}
// a fat "gold" watch for his hand: the same hunter as case 06, a bit brassy
export function addMoustache(c, col = '#5a4a40') {
  const j = joint(c.parts.headJ, 'tache', 0, 0, 0);
  for (const s of [-1, 1]) add(j, SPH, toon(col), [s * 0.03, 0.03, 0.145], { rot: [0, 0, s * 0.35], scale: [0.03, 0.009, 0.012] });
  return j;
}
