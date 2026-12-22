// Beat Holmes, case 07 (The Broken Window): a street of shops at midnight under gas lamps. Mr. Vane's antique shop
// (the smashed window, the glass thrown out across the pavement, the pedestal with the open, empty ruby case, the back
// stairs), and Holmes's lit window two doors down with his room behind it. Primitives and canvas only.
//
// Frame: Vane's shop floor runs x -3..3, z 0..5. The front wall (window x 0.2..2.6, door x -2.1..-1.1) is at z = 0;
// the pavement is z 0..-3, the road beyond. The back stairs climb the back wall toward -x. Holmes's house is at
// x -10.4..-6.4, its window at x -8.4..-7.2, his room behind it (x -9.4..-6.6, z 0..2.8).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, rng } from '../../src/toon.js';
import { geo, deg, joint } from '../../src/rig.js';
import { wallClock, grandfather, regulator, buildPuddle } from '../../s2e6/lib/sets6.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 20, 14);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const tex = (c, rep = [1, 1]) => { const t = canvasTexture(c); t.wrapS = t.wrapT = rep[0] === 1 && rep[1] === 1 ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const FLAT = [-Math.PI / 2, 0, 0];
const toonG = (c, o) => { const m = toon(c, o); m.depthWrite = false; return m; };     // glass: never hides what is behind it

const brass = toon('#d8ac44');
const gold = toon('#f0c24a');
const darkWood = toon('#4a2a18');
const midWood = toon('#7a4a2a');
const ink = toon('#1a1410');
const iron = toon('#1e2622');
export const GLOW = (c = '#fff0c8', e = '#ffd890', k = 0.9) => noOutline(toon(c, { emissive: e, emissiveIntensity: k }));

// ------------------------------------------------------------------ textures
function planksTexture(a = '#6a4a34', b = '#5e4030') {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(7);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(0, i * 32, 256, 32); x.fillStyle = 'rgba(30,15,5,0.35)'; x.fillRect(0, i * 32, 256, 2); x.fillRect(r() * 256, i * 32, 2, 32); }
  return c;
}
function wallpaperTexture(a = '#5a2e2e', b = '#673838') {     // deep red damask stripes
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  x.fillStyle = a; x.fillRect(0, 0, 128, 128);
  x.fillStyle = b; for (let i = 0; i < 4; i++) x.fillRect(i * 32 + 4, 0, 14, 128);
  x.fillStyle = 'rgba(220,180,90,0.3)'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.arc(i * 32 + 26, j * 32 + 14, 2.5, 0, 7); x.fill(); }
  return c;
}
function greenPaper() {     // Holmes's room: a dull green
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  x.fillStyle = '#3e5444'; x.fillRect(0, 0, 128, 128);
  x.fillStyle = '#46604e'; for (let i = 0; i < 4; i++) x.fillRect(i * 32 + 6, 0, 10, 128);
  return c;
}
export function brickTexture(a = '#6a4a42', b = '#4a3632') {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(6);
  x.fillStyle = b; x.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 16; j++) for (let i = 0; i < 5; i++) { x.fillStyle = r() < 0.5 ? a : '#5e423c'; x.fillRect(i * 56 + (j % 2) * 28 - 26, j * 16 + 2, 52, 12); }
  return c;
}
export function cobbleTexture() {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(2);
  x.fillStyle = '#262a30'; x.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { x.fillStyle = r() < 0.5 ? '#3a4048' : '#343a42'; x.beginPath(); x.ellipse(i * 26 + (j % 2) * 13 + 6, j * 26 + 12, 11, 10, 0, 0, 7); x.fill(); }
  return c;
}
function flagTexture() {      // pavement flagstones
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(3);
  x.fillStyle = '#3a3e44'; x.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = ['#53585e', '#4e5359', '#585d63'][Math.floor(r() * 3)]; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
  return c;
}
export function signTexture(text, bg, fg, w = 1024, h = 160, size = 92) {
  const c = makeCanvas(w, h), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  if (bg !== 'rgba(0,0,0,0)') { x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(10, 10, w - 20, h - 20); }
  x.fillStyle = fg; x.font = `800 ${size}px Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 4);
  return c;
}
function farSideTexture() {     // the far side of the street: dark shop fronts, a few lit windows
  const c = makeCanvas(1024, 512), x = c.getContext('2d'), r = rng(12);
  x.fillStyle = '#121828'; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 6; i++) {
    const x0 = i * 172, col = ['#2a2a34', '#30303a', '#262c38', '#2e2a30', '#2a3038', '#322a2e'][i];
    x.fillStyle = col; x.fillRect(x0, 60 + r() * 40, 168, 460);
    for (let k = 0; k < 6; k++) { x.fillStyle = r() < 0.2 ? '#e8b868' : '#161a24'; x.fillRect(x0 + 18 + (k % 3) * 50, 140 + Math.floor(k / 3) * 110, 30, 50); }
    x.fillStyle = '#0e1018'; x.fillRect(x0 + 10, 380, 148, 132);
  }
  return c;
}
// the smashed pane: a jagged hole in the middle, cracks running out to the frame. Alpha: glass faint, cracks bright.
function brokenTexture(seed = 4) {
  const W = 512, c = makeCanvas(W, W), x = c.getContext('2d'), r = rng(seed);
  x.clearRect(0, 0, W, W);
  x.fillStyle = 'rgba(200,225,240,0.22)'; x.fillRect(0, 0, W, W);
  const cx = W * 0.52, cy = W * 0.5;
  const hole = [];
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, rr = W * (0.2 + 0.2 * r()) * (i % 2 ? 1 : 0.7); hole.push([cx + Math.cos(a) * rr * 1.25, cy + Math.sin(a) * rr]); }
  x.globalCompositeOperation = 'destination-out';
  x.beginPath(); hole.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.fill();
  x.globalCompositeOperation = 'source-over';
  x.strokeStyle = 'rgba(240,250,255,0.95)'; x.lineWidth = 4;
  x.beginPath(); hole.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.stroke();
  x.lineWidth = 3;
  for (let i = 0; i < 12; i++) {
    const [px, py] = hole[i % hole.length]; const a = Math.atan2(py - cy, px - cx) + (r() - 0.5) * 0.5;
    x.beginPath(); x.moveTo(px, py);
    let qx = px, qy = py;
    for (let k = 0; k < 4; k++) { qx += Math.cos(a + (r() - 0.5) * 0.6) * W * 0.09; qy += Math.sin(a + (r() - 0.5) * 0.6) * W * 0.09; x.lineTo(qx, qy); }
    x.stroke();
  }
  return c;
}

// ------------------------------------------------------------------ the street
export function buildStreet(parent) {
  const g = group(parent);
  const brick = toon('#ffffff', { map: tex(brickTexture(), [4, 3]) });
  // Vane's shop front: brick piers, the window base, the fascia and sign, the upstairs
  add(g, rbox(1.0, 3.6, 0.3, 0.01), brick, [-2.6, 1.8, -0.16]);
  add(g, rbox(1.3, 3.6, 0.3, 0.01), brick, [-0.45, 1.8, -0.16]);
  add(g, rbox(0.5, 3.6, 0.3, 0.01), brick, [2.85, 1.8, -0.16]);
  add(g, rbox(2.4, 0.6, 0.3, 0.01), toon('#4a2228'), [1.4, 0.3, -0.16]);
  add(g, rbox(6.4, 0.6, 0.4, 0.02), toon('#4a2228'), [0, 3.0, -0.2]);
  add(g, plane(4.4, 0.46), noOutline(toon('#ffffff', { map: tex(signTexture('VANE · ANTIQUES', '#4a2228', '#e8c060')) })), [0.4, 3.0, -0.41], { rot: [0, Math.PI, 0], cast: false });
  add(g, rbox(1.0, 0.9, 0.3, 0.01), brick, [-1.6, 2.75, -0.16]);
  const upper = toon('#ffffff', { map: tex(brickTexture(), [8, 2]) });
  add(g, rbox(20.8, 2.8, 0.3, 0.01), upper, [-0.4, 4.7, -0.16]);
  // upstairs windows: Miss Wren's lit, the others dark
  for (const [x, lit] of [[-1.6, false], [1.4, true], [-8.0, false], [-4.8, false], [5.2, false], [7.2, true]]) {
    add(g, rbox(0.9, 1.2, 0.06, 0.01), lit ? GLOW('#ffd890', '#ffb850', 0.7) : noOutline(toon('#141a26')), [x, 4.6, -0.32], { cast: false });
    add(g, rbox(1.04, 0.08, 0.12, 0.01), toon('#d8d0c0'), [x, 3.97, -0.34]);
  }
  // the neighbours: a closed tailor (dark), Holmes's house, and a dark shop on the right
  add(g, rbox(3.2, 3.4, 0.3, 0.01), toon('#3a3238'), [-4.8, 1.7, -0.16]);
  add(g, rbox(2.2, 1.6, 0.05, 0.01), noOutline(toon('#161c28')), [-4.8, 1.4, -0.33], { cast: false });
  add(g, plane(2.6, 0.34), noOutline(toon('#ffffff', { map: tex(signTexture('J. CRANE · TAILOR', '#2a2430', '#b8a888')) })), [-4.8, 2.75, -0.32], { rot: [0, Math.PI, 0], cast: false });
  add(g, rbox(6.0, 3.4, 0.3, 0.01), toon('#2e3440'), [6.2, 1.7, -0.16]);
  add(g, rbox(2.2, 1.6, 0.05, 0.01), noOutline(toon('#141a26')), [5.4, 1.4, -0.33], { cast: false });
  // Holmes's house front (x -10.4..-6.4): the window x -8.4..-7.2, y 0.9..2.3; a black door at x -10.1..-9.5
  const hb = toon('#ffffff', { map: tex(brickTexture('#5a4a44', '#3e3230'), [2, 2]) });
  add(g, rbox(2.0, 3.4, 0.3, 0.01), hb, [-9.4, 1.7, -0.16]);
  add(g, rbox(0.8, 3.4, 0.3, 0.01), hb, [-6.8, 1.7, -0.16]);
  add(g, rbox(1.2, 0.9, 0.3, 0.01), hb, [-7.8, 0.45, -0.16]);
  add(g, rbox(1.2, 1.1, 0.3, 0.01), hb, [-7.8, 2.85, -0.16]);
  add(g, rbox(0.7, 2.1, 0.06, 0.01), toon('#16181c'), [-9.8, 1.05, -0.33]);
  add(g, SPH, brass, [-9.6, 1.05, -0.38], { scale: [0.03, 0.03, 0.03] });
  for (const y of [0.9, 2.3]) add(g, rbox(1.3, 0.07, 0.16, 0.01), toon('#8a8478'), [-7.8, y, -0.06]);
  for (const x of [-8.4, -7.2]) add(g, rbox(0.06, 1.4, 0.1, 0.01), toon('#d8d0c0'), [x, 1.6, -0.04]);
  add(g, rbox(1.2, 0.05, 0.08, 0.01), toon('#d8d0c0'), [-7.8, 2.05, -0.04]);     // the sash bar, above head height
  add(g, plane(1.2, 1.4), noOutline(toonG('#d8e8f0', { transparent: true, opacity: 0.12, side: THREE.DoubleSide})), [-7.8, 1.6, -0.02], { cast: false, receive: false });
  // the pavement (flagstones), the kerb, the cobbled road, the far side
  add(g, plane(40, 3.0), toon('#ffffff', { map: tex(flagTexture(), [20, 1.5]) }), [0, 0, -1.5], { rot: FLAT, cast: false });
  add(g, rbox(40, 0.4, 3.0, 0.01), toon('#3a3e44'), [0, -0.2, -1.5], { cast: false });
  add(g, rbox(40, 0.16, 0.2, 0.01), toon('#5a5e64'), [0, -0.04, -3.05]);
  add(g, plane(40, 10), toon('#ffffff', { map: tex(cobbleTexture(), [20, 5]) }), [0, -0.12, -8.1], { rot: FLAT, cast: false });
  add(g, plane(40, 10), noOutline(toon('#ffffff', { map: tex(farSideTexture(), [2, 1]) })), [0, 4.5, -13.2], { cast: false, receive: false });
  for (const [x, z, w, d] of [[-3.0, -2.4, 0.7, 0.3], [4.8, -2.2, 0.5, 0.25], [-6.2, -1.3, 0.6, 0.3]]) { const p = buildPuddle(g, w, d); p.position.set(x, 0.0, z); }
  // gas lamps
  const LAMPS = [];
  for (const x of [-5.6, 3.8, -11.5]) {
    const lp = group(g, [x, 0, -2.7]);
    add(lp, geo.cyl(0.05, 0.08, 3.0, 10), iron, [0, 1.5, 0]);
    add(lp, geo.cyl(0.1, 0.1, 0.12, 10), iron, [0, 0.06, 0]);
    add(lp, rbox(0.3, 0.04, 0.3, 0.01), iron, [0, 3.0, 0]);
    add(lp, geo.cyl(0.18, 0.12, 0.4, 4), GLOW('#fff2c8', '#ffcf70', 1.2), [0, 3.22, 0], { rot: [0, Math.PI / 4, 0], cast: false });
    add(lp, new THREE.ConeGeometry(0.24, 0.16, 4), iron, [0, 3.5, 0], { rot: [0, Math.PI / 4, 0] });
    LAMPS.push([x, 3.1, -2.7]);
  }
  return { g, LAMPS };
}

// ------------------------------------------------------------------ Holmes's room, behind his window
export function buildHolmesRoom(parent) {
  const g = group(parent, [-8.0, 0, 0]);
  const paper = toon('#ffffff', { map: tex(greenPaper(), [3, 2]) });
  add(g, plane(2.8, 2.8), toon('#ffffff', { map: tex(planksTexture(), [2, 2]) }), [0, 0.001, 1.4], { rot: FLAT, cast: false });
  add(g, plane(2.8, 2.8), toon('#d8ccb0'), [0, 2.9, 1.4], { rot: [Math.PI / 2, 0, 0], cast: false, receive: false });
  add(g, plane(2.8, 2.9), paper, [0, 1.45, 2.8], { rot: [0, Math.PI, 0], cast: false });
  add(g, plane(2.8, 2.9), paper, [-1.4, 1.45, 1.4], { rot: [0, Math.PI / 2, 0], cast: false });
  add(g, plane(2.8, 2.9), paper, [1.4, 1.45, 1.4], { rot: [0, -Math.PI / 2, 0], cast: false });
  // a bookcase on the back wall, a chair, a violin case, a coat stand with his coat and hat
  const bc = group(g, [0.55, 0, 2.62]);
  add(bc, rbox(1.2, 2.0, 0.34, 0.02), darkWood, [0, 1.0, 0]);
  const r = rng(31);
  for (let s = 0; s < 4; s++) { add(bc, rbox(1.12, 0.03, 0.3, 0.005), midWood, [0, 0.35 + s * 0.45, -0.02]); for (let b = 0; b < 12; b++) { const h = 0.24 + r() * 0.12; add(bc, rbox(0.075, h, 0.24, 0.006), toon(['#6a2a2a', '#2a4a3a', '#3a3a5a', '#7a5a2a', '#4a2a3a'][Math.floor(r() * 5)]), [-0.5 + b * 0.09, 0.37 + s * 0.45 + h / 2, -0.04], { cast: false }); } }
  const chair = group(g, [0.75, 0, 1.4], deg(-30));
  add(chair, rbox(0.62, 0.42, 0.6, 0.08), toon('#6a2a2a'), [0, 0.3, 0]);
  add(chair, rbox(0.62, 0.7, 0.16, 0.08), toon('#6a2a2a'), [0, 0.75, 0.24]);
  for (const s of [-1, 1]) add(chair, rbox(0.12, 0.3, 0.6, 0.05), toon('#5a2222'), [s * 0.31, 0.56, 0]);
  const stand = group(g, [-0.95, 0, 2.3]);
  add(stand, geo.cyl(0.025, 0.025, 1.8, 8), darkWood, [0, 0.9, 0]);
  add(stand, geo.cyl(0.22, 0.22, 0.03, 16), darkWood, [0, 0.015, 0]);
  for (const a of [0, 2.1, 4.2]) add(stand, geo.cyl(0.012, 0.012, 0.2, 6), darkWood, [Math.sin(a) * 0.07, 1.74, Math.cos(a) * 0.07], { rot: [Math.cos(a) * 0.9, 0, -Math.sin(a) * 0.9] });
  // the coat hanging (a long cone of cloth) and the hat on top
  const coatOnStand = group(stand, [0, 0, 0]);
  add(coatOnStand, geo.cyl(0.12, 0.26, 1.15, 20), toon('#8a6a4a'), [0, 1.12, 0.05]);
  add(coatOnStand, geo.cyl(0.14, 0.3, 0.42, 20), toon('#7a5c40'), [0, 1.52, 0.05]);
  const hatOnStand = group(stand, [0, 1.84, 0]);
  add(hatOnStand, SPH, toon('#8a6e52'), [0, 0.05, 0], { scale: [0.12, 0.09, 0.14] });
  add(hatOnStand, SPH, toon('#7a5e44'), [0, 0.0, 0], { scale: [0.17, 0.02, 0.19] });
  // the candle on the sill inside the window (the sill is at y 0.9)
  add(g, rbox(1.3, 0.05, 0.3, 0.01), midWood, [0.2, 0.9, 0.12]);
  const candle = buildCandle(g); candle.position.set(0.55, 0.925, 0.14);
  // a lamp on the back wall
  add(g, SPH, GLOW('#fff0c8', '#ffd080', 1.0), [-0.6, 1.9, 2.74], { scale: [0.08, 0.1, 0.05], cast: false });
  return { g, coatOnStand, hatOnStand, STAND: [-8.95, 0, 2.3], CANDLE: [-7.45, 1.1, 0.14], LAMP: [-8.6, 1.9, 2.5] };
}

// ------------------------------------------------------------------ Vane's antique shop
export function buildAntique(parent) {
  const g = group(parent);
  const r = rng(77);
  const paper = toon('#ffffff', { map: tex(wallpaperTexture(), [6, 3]) });
  const wain = toon('#3a2418');
  add(g, plane(6, 5), toon('#ffffff', { map: tex(planksTexture(), [3, 3]) }), [0, 0, 2.5], { rot: FLAT, cast: false });
  add(g, plane(6, 5), toon('#c8b898'), [0, 3.2, 2.5], { rot: [Math.PI / 2, 0, 0], cast: false, receive: false });
  add(g, plane(6, 3.2), paper, [0, 1.6, 5.0], { rot: [0, Math.PI, 0], cast: false });
  add(g, plane(5, 3.2), paper, [3.0, 1.6, 2.5], { rot: [0, -Math.PI / 2, 0], cast: false });
  add(g, plane(5, 3.2), paper, [-3.0, 1.6, 2.5], { rot: [0, Math.PI / 2, 0], cast: false });
  for (const [x, z, w, ry] of [[0, 4.98, 6, Math.PI], [2.98, 2.5, 5, -Math.PI / 2], [-2.98, 2.5, 5, Math.PI / 2]]) add(g, rbox(w, 0.9, 0.04, 0.01), wain, [x, 0.45, z], { rot: [0, ry, 0] });
  // the front wall from inside, around the window and door
  const fw = toon('#ffffff', { map: tex(wallpaperTexture(), [2, 3]) });
  add(g, plane(0.9, 3.2), fw, [-2.55, 1.6, 0.0], { cast: false });
  add(g, plane(1.3, 3.2), fw, [-0.45, 1.6, 0.0], { cast: false });
  add(g, plane(0.4, 3.2), fw, [2.8, 1.6, 0.0], { cast: false });
  add(g, plane(2.4, 0.6), fw, [1.4, 0.3, 0.0], { cast: false });
  add(g, plane(2.4, 0.6), fw, [1.4, 2.9, 0.0], { cast: false });
  add(g, plane(1.0, 0.9), fw, [-1.6, 2.75, 0.0], { cast: false });
  // the window frame and the display sill
  for (const y of [0.6, 2.6]) add(g, rbox(2.5, 0.08, 0.14, 0.01), darkWood, [1.4, y, 0]);
  for (const x of [0.2, 2.6]) add(g, rbox(0.08, 2.0, 0.14, 0.01), darkWood, [x, 1.6, 0]);
  add(g, rbox(2.4, 0.05, 0.5, 0.01), midWood, [1.4, 0.6, 0.3]);
  // the panes: whole until the crash, smashed after (film.js swaps them)
  const paneWhole = add(g, plane(2.4, 2.0), noOutline(toonG('#cfe0ea', { transparent: true, opacity: 0.2, side: THREE.DoubleSide})), [1.4, 1.6, 0.0], { cast: false, receive: false });
  const paneBroken = add(g, plane(2.4, 2.0), noOutline(toonG('#ffffff', { map: tex(brokenTexture()), transparent: true, side: THREE.DoubleSide})), [1.4, 1.6, 0.0], { cast: false, receive: false });
  paneBroken.visible = false;
  // a couple of things on the display sill: a vase and a brass candlestick
  vase(g, [0.6, 0.625, 0.35], '#2a5a7a', 0.9); vase(g, [2.2, 0.625, 0.4], '#8a3a2a', 0.7);
  add(g, geo.cyl(0.02, 0.05, 0.32, 12), brass, [1.0, 0.785, 0.42]);
  // the front door: glazed, with a bell
  const door = group(g, [-2.1, 0, 0]);
  add(door, rbox(1.0, 2.3, 0.06, 0.02), toon('#4a2228'), [0.5, 1.15, 0]);
  add(door, plane(0.7, 0.8), noOutline(toonG('#cfe0ea', { transparent: true, opacity: 0.2, side: THREE.DoubleSide})), [0.5, 1.7, 0.035], { cast: false });
  add(door, SPH, brass, [0.88, 1.05, 0.06], { scale: [0.03, 0.03, 0.03] });
  add(door, SPH, brass, [0.88, 1.05, -0.06], { scale: [0.03, 0.03, 0.03] });
  // the back stairs: up the back wall toward -x, a banister on the open side
  const stairs = group(g, [0, 0, 0]);
  const tread = toon('#5a3a26');
  for (let i = 0; i < 11; i++) {
    const x = -0.9 - i * 0.2, h = (i + 1) * 0.2;
    add(stairs, rbox(0.21, h, 0.7, 0.01), tread, [x, h / 2, 4.65]);
    add(stairs, rbox(0.23, 0.025, 0.72, 0.006), toon('#3a2418'), [x, h, 4.65]);
  }
  for (let i = 0; i < 11; i += 2) add(stairs, geo.cyl(0.018, 0.018, 0.9, 8), darkWood, [-0.9 - i * 0.2, (i + 1) * 0.2 + 0.45, 4.31]);
  const railPts = [[-0.8, 1.05, 4.31], [-3.0, 3.25, 4.31]].map((p) => new THREE.Vector3(...p));
  const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.LineCurve3(...railPts), 4, 0.028, 8), darkWood); rail.castShadow = true; stairs.add(rail);
  add(stairs, geo.cyl(0.045, 0.045, 1.1, 10), darkWood, [-0.8, 0.55, 4.31]);
  add(stairs, SPH, darkWood, [-0.8, 1.13, 4.31], { scale: [0.06, 0.06, 0.06] });
  // the pedestal and the ruby's case (open, the velvet bed empty)
  const ped = group(g, [0.9, 0, 3.0]);
  add(ped, rbox(0.42, 0.06, 0.42, 0.01), darkWood, [0, 0.03, 0]);
  add(ped, geo.cyl(0.13, 0.16, 0.9, 16), toon('#d8ccb4'), [0, 0.5, 0]);
  add(ped, rbox(0.46, 0.06, 0.46, 0.01), darkWood, [0, 0.98, 0]);
  const rc = buildRubyCase(ped); rc.g.position.set(0, 1.01, 0);
  // a little card: "the Vane ruby"
  add(ped, plane(0.16, 0.08), noOutline(toon('#ffffff', { map: tex(signTexture('THE VANE RUBY', '#f4ecd8', '#3a2418', 512, 200, 60)) })), [0, 1.04, 0.235], { rot: [-0.5, 0, 0], cast: false });
  // the counter on the +x side at the back, an oil lamp on it
  const cg = group(g, [2.2, 0, 4.1]);
  add(cg, rbox(1.4, 0.9, 0.5, 0.02), darkWood, [0, 0.45, 0]);
  add(cg, rbox(1.44, 0.04, 0.54, 0.01), midWood, [0, 0.92, 0]);
  const lamp = group(cg, [-0.4, 0.94, 0]);
  add(lamp, geo.cyl(0.07, 0.09, 0.1, 16), brass, [0, 0.05, 0]);
  add(lamp, SPH, GLOW('#fff4d8', '#ffc870', 1.3), [0, 0.2, 0], { scale: [0.06, 0.1, 0.06], cast: false });
  add(lamp, geo.cyl(0.05, 0.07, 0.2, 16, true), noOutline(toon('#fff4e0', { transparent: true, opacity: 0.35, side: THREE.DoubleSide })), [0, 0.2, 0], { cast: false });
  // a suit of armour by the +x wall
  armour(g, [2.55, 0, 2.1], -Math.PI / 2);
  // shelves of vases and plates on the +x wall, front half
  const sh = group(g, [2.82, 0, 0.9]);
  for (const y of [1.2, 1.7, 2.2]) add(sh, rbox(0.3, 0.04, 1.4, 0.01), darkWood, [0, y, 0]);
  for (const y of [1.2, 1.7, 2.2]) for (let i = 0; i < 4; i++) vase(sh, [0, y + 0.02, -0.5 + i * 0.33], ['#2a5a7a', '#c8b060', '#6a8a5a', '#8a3a2a', '#e8e0d0'][Math.floor(r() * 5)], 0.6 + r() * 0.5);
  // clocks: a grandfather by the door, a regulator, wall clocks (all at midnight); paintings
  CLOCK_SET.grand = grandfather(g, [-2.75, 0, 1.5], Math.PI / 2, { ph: 0.4 });
  regulator(g, [-2.99, 1.7, 2.8], Math.PI / 2, { ph: 1.1 });
  for (const [x, y, rr] of [[1.6, 2.4, 0.17], [0.2, 2.55, 0.14], [2.5, 2.2, 0.13]]) wallClock(g, [x, y, 4.995], Math.PI, rr, { rim: r() < 0.5 ? brass : darkWood });
  for (const [x, y, w, h, col] of [[0.9, 1.75, 0.7, 0.5, '#4a6a5a'], [2.3, 1.55, 0.5, 0.6, '#7a5a3a']]) {
    add(g, rbox(w + 0.08, h + 0.08, 0.04, 0.01), gold, [x, y, 4.97]);
    add(g, plane(w, h), toon(col), [x, y, 4.945], { rot: [0, Math.PI, 0], cast: false });
  }
  add(g, plane(2.2, 1.4), noOutline(toon('#5a2a2a')), [0.9, 0.004, 2.8], { rot: FLAT, cast: false });   // a rug
  // a few shards inside, on the display sill (the rest went out onto the pavement)
  const LAMP = [1.8, 1.3, 4.1];
  return { g, door, paneWhole, paneBroken, rubyCase: rc, LAMP, CASE: [0.9, 1.01, 3.0] };
}
export const CLOCK_SET = {};
function vase(parent, pos, col, s = 1) {
  const pts = [[0.0, 0], [0.05, 0.005], [0.07, 0.06], [0.06, 0.14], [0.03, 0.2], [0.035, 0.24]].map(([x, y]) => new THREE.Vector2(x * s, y * s));
  return add(parent, new THREE.LatheGeometry(pts, 20), toon(col), pos);
}
function armour(parent, pos, ry) {
  const g = group(parent, pos, ry);
  const steel = toon('#a8b0b8'), dark = toon('#5a6068');
  add(g, rbox(0.4, 0.06, 0.3, 0.01), darkWood, [0, 0.03, 0]);
  for (const s of [-1, 1]) { add(g, geo.cyl(0.055, 0.045, 0.8, 12), steel, [s * 0.09, 0.48, 0]); add(g, SPH, steel, [s * 0.09, 0.5, 0.02], { scale: [0.06, 0.06, 0.06] }); add(g, rbox(0.1, 0.06, 0.18, 0.02), dark, [s * 0.09, 0.09, 0.03]); }
  add(g, geo.cyl(0.17, 0.15, 0.22, 16), steel, [0, 0.98, 0]);
  add(g, geo.cyl(0.15, 0.19, 0.42, 16), steel, [0, 1.28, 0], { scale: [1, 1, 0.75] });
  for (const s of [-1, 1]) { add(g, SPH, steel, [s * 0.22, 1.46, 0], { scale: [0.09, 0.07, 0.09] }); add(g, geo.cyl(0.045, 0.04, 0.55, 12), steel, [s * 0.24, 1.15, 0]); }
  add(g, SPH, steel, [0, 1.66, 0], { scale: [0.11, 0.13, 0.12] });
  add(g, rbox(0.14, 0.02, 0.02, 0.005), noOutline(toon('#101214')), [0, 1.67, 0.115], { cast: false });
  add(g, geo.cyl(0.012, 0.012, 1.7, 8), dark, [0.3, 0.9, 0.05]);
  add(g, new THREE.ConeGeometry(0.03, 0.14, 8), steel, [0.3, 1.8, 0.05]);
  return g;
}
// the ruby's case: a black base, a red velvet cushion with an empty hollow, a glass lid standing open
export function buildRubyCase(parent) {
  const g = group(parent);
  add(g, rbox(0.3, 0.05, 0.22, 0.01), toon('#1a1214'), [0, 0.025, 0]);
  add(g, rbox(0.26, 0.04, 0.18, 0.015), toon('#a8202c'), [0, 0.065, 0]);
  add(g, SPH, noOutline(toon('#5a0a14')), [0, 0.086, 0], { scale: [0.035, 0.008, 0.035], cast: false });
  const glassM = noOutline(toonG('#e6f4fa', { transparent: true, opacity: 0.22, side: THREE.DoubleSide}));
  for (const s of [-1, 1]) { add(g, rbox(0.3, 0.12, 0.006, 0.002), glassM, [0, 0.11, s * 0.108], { cast: false, receive: false }); add(g, rbox(0.006, 0.12, 0.22, 0.002), glassM, [s * 0.148, 0.11, 0], { cast: false, receive: false }); }
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(g, rbox(0.012, 0.12, 0.012, 0.003), brass, [x * 0.148, 0.11, z * 0.108]);
  const hinge = group(g, [0, 0.17, -0.11]);
  const lid = group(hinge, [0, 0, 0.11]);
  add(lid, rbox(0.3, 0.006, 0.22, 0.002), glassM, [0, 0, 0], { cast: false, receive: false });
  for (const s of [-1, 1]) { add(lid, rbox(0.31, 0.012, 0.012, 0.003), brass, [0, 0, s * 0.11]); add(lid, rbox(0.012, 0.012, 0.22, 0.003), brass, [s * 0.154, 0, 0]); }
  return { g, open(k) { hinge.rotation.x = -k * deg(95); } };
}

// ------------------------------------------------------------------ the glass: shards thrown out of the window
// Each shard starts in the window plane and lands where it lies for the rest of the film: most out on the pavement,
// a few on the display sill inside. at(t, t0) moves them: before t0 they are hidden (the pane is whole).
export function buildShards(parent, { n = 150, inside = 6, seed = 11 } = {}) {
  const r = rng(seed);
  const mat = noOutline(toon('#e4f6ff', { emissive: '#a8dcff', emissiveIntensity: 0.55, transparent: true, opacity: 0.88, side: THREE.DoubleSide }));
  const glint = noOutline(toon('#ffffff', { emissive: '#ffffff', emissiveIntensity: 1.0 }));
  const S = [];
  for (let i = 0; i < n + inside; i++) {
    const out = i < n;
    const s = out ? 0.045 + r() * 0.1 : 0.04 + r() * 0.04;
    const geom = new THREE.BufferGeometry();
    const a = r() * 6.28;
    const v = [0, 0, 0, Math.cos(a) * s, Math.sin(a) * s, 0, Math.cos(a + 1.2 + r()) * s * 0.8, Math.sin(a + 1.2 + r()) * s * 0.8, 0];
    geom.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geom.computeVertexNormals();
    const m = new THREE.Mesh(geom, mat); m.castShadow = false; m.receiveShadow = false; m.matrixAutoUpdate = false;
    parent.add(m);
    if (i % 3 === 0) { const gl = new THREE.Mesh(SPH, glint); gl.scale.setScalar(0.006 + s * 0.05); gl.position.set(v[3] * 0.5, v[4] * 0.5, 0.002); m.add(gl); }
    const p0 = [0.35 + r() * 2.1, 0.75 + r() * 1.7, 0];
    let p1;
    if (out) {
      const u = Math.pow(r(), 1.4), spread = 0.2 + u * 1.2;
      const z = -0.12 - u * 2.1;
      const x = 1.4 + (p0[0] - 1.4) * (0.9 + u * 0.6) + (r() - 0.5) * spread;
      p1 = [x, 0.004 + r() * 0.002, z];
    } else p1 = [0.4 + r() * 2.0, 0.63, 0.1 + r() * 0.35];
    S.push({ m, p0, p1, spin: [(r() - 0.5) * 20, (r() - 0.5) * 20, (r() - 0.5) * 20], rz: r() * 6.28, delay: r() * 0.12, dur: out ? 0.35 + 0.35 * r() + Math.abs(p1[2]) * 0.12 : 0.3, arc: out ? 0.15 + r() * 0.3 : 0.05 });
  }
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1);
  return {
    S,
    at(t, t0) {
      for (const sh of S) {
        if (t < t0) { sh.m.visible = false; continue; }
        sh.m.visible = true;
        const u = Math.min(1, Math.max(0, (t - t0 - sh.delay) / sh.dur));
        const k = 1 - (1 - u) * (1 - u);
        const x = sh.p0[0] + (sh.p1[0] - sh.p0[0]) * k, z = sh.p0[2] + (sh.p1[2] - sh.p0[2]) * k;
        const y = sh.p0[1] + (sh.p1[1] - sh.p0[1]) * u * u + sh.arc * 4 * u * (1 - u);
        if (u < 1) _e.set(sh.spin[0] * u, sh.spin[1] * u, sh.spin[2] * u + sh.rz);
        else _e.set(-Math.PI / 2, 0, sh.rz);
        _q.setFromEuler(_e);
        sh.m.matrix.compose(_v.set(x, y, z), _q, _s);
        sh.m.matrixWorldNeedsUpdate = true;
      }
    },
  };
}

// ------------------------------------------------------------------ props
export function buildCandle(parent) {       // a brass chamberstick with a white candle and a flame
  const g = group(parent);
  add(g, geo.cyl(0.06, 0.065, 0.012, 20), brass, [0, 0.006, 0]);
  add(g, geo.cyl(0.018, 0.022, 0.05, 12), brass, [0, 0.03, 0]);
  add(g, geo.torus(0.022, 0.005, Math.PI), brass, [0.065, 0.02, 0], { rot: [Math.PI / 2, 0, Math.PI / 2] });
  add(g, geo.cyl(0.014, 0.014, 0.12, 12), toon('#f4f0e4'), [0, 0.115, 0]);
  const flame = add(g, SPH, GLOW('#fff6c8', '#ffc040', 2.0), [0, 0.195, 0], { scale: [0.011, 0.024, 0.011], cast: false });
  g.userData.flame = flame;
  return g;
}
export function buildLantern(parent) {      // a watchman's bull's-eye lantern: a drum, a glowing lens, a ring handle
  const g = group(parent);
  add(g, geo.cyl(0.06, 0.06, 0.14, 16), toon('#3a3a36'), [0, -0.1, 0]);
  add(g, new THREE.ConeGeometry(0.065, 0.06, 16), toon('#3a3a36'), [0, -0.0, 0]);
  add(g, geo.torus(0.03, 0.006, Math.PI), toon('#2a2a26'), [0, 0.03, 0]);
  add(g, geo.cyl(0.045, 0.045, 0.02, 16), GLOW('#fff4c8', '#ffc860', 1.8), [0, -0.1, 0.065], { rot: [Math.PI / 2, 0, 0], cast: false });
  return g;
}
export function buildRattle(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.012, 0.012, 0.12, 8), midWood, [0, -0.06, 0]);
  add(g, rbox(0.03, 0.12, 0.1, 0.01), midWood, [0, -0.15, 0.04]);
  return g;
}

// ------------------------------------------------------------------ costumes
// Miss Wren: a long white nightgown to the ankles, a plum shawl, curlers in her hair
export function addNightgown(c, col = '#f4f0ea') {
  const j = joint(c.parts.chest, 'gown', 0, 0, 0);
  const prof = [[0.25, 0.1], [0.235, 0.3], [0.21, 0.6], [0.185, 0.88], [0.176, 1.04], [0.186, 1.2], [0.192, 1.34], [0.176, 1.44], [0.105, 1.51], [0.07, 1.54]].map(([r, y]) => new THREE.Vector2(r, y - 0.93));
  add(j, new THREE.LatheGeometry(prof, 48), toon(col, { side: THREE.DoubleSide }), [0, 0, 0], { scale: [1, 1, 0.72] });
  add(j, geo.torus(0.25, 0.014), toon('#e0d8d0'), [0, 0.1 - 0.93, 0], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.72, 1] });
  for (let i = 0; i < 3; i++) add(j, SPH, toon('#e8c8d0'), [0, 1.42 - i * 0.07 - 0.93, 0.128], { scale: [0.01, 0.01, 0.006], cast: false });
  return j;
}
export function addShawl(c, col = '#7a4a6a') {
  const j = joint(c.parts.chest, 'shawl', 0, 0, 0);
  const prof = [[0.215, 1.18], [0.21, 1.28], [0.205, 1.38], [0.18, 1.46], [0.11, 1.52], [0.08, 1.545]].map(([r, y]) => new THREE.Vector2(r, y - 0.93));
  add(j, new THREE.LatheGeometry(prof, 40, deg(25), deg(310)), toon(col, { side: THREE.DoubleSide }), [0, 0, 0], { scale: [1, 1, 0.74] });
  add(j, SPH, toon(col), [0.02, 1.3 - 0.93, 0.15], { scale: [0.03, 0.03, 0.02] });
  return j;
}
export function addCurlers(c, col = '#e89ab0') {
  const j = joint(c.parts.headJ, 'curlers', 0, 0, 0);
  const m = toon(col);
  for (const [x, y, z] of [[-0.07, 0.19, 0.04], [0, 0.215, 0.03], [0.07, 0.19, 0.04], [-0.1, 0.15, -0.03], [0.1, 0.15, -0.03], [-0.045, 0.2, -0.06], [0.045, 0.2, -0.06], [0, 0.16, -0.11], [-0.08, 0.1, -0.09], [0.08, 0.1, -0.09]]) add(j, geo.cyl(0.02, 0.02, 0.055, 12), m, [x, y, z], { rot: [0, Math.atan2(x, z), Math.PI / 2] });
  return j;
}
// Mr. Coyle: a short shoulder cape over his coat, a domed watchman's helmet
export function addCape(c, col = '#262a34') {
  const j = joint(c.parts.chest, 'cape', 0, 0, 0);
  const prof = [[0.28, 1.08], [0.265, 1.2], [0.24, 1.32], [0.2, 1.43], [0.12, 1.51], [0.085, 1.545]].map(([r, y]) => new THREE.Vector2(r, y - 0.93));
  add(j, new THREE.LatheGeometry(prof, 48), toon(col, { side: THREE.DoubleSide }), [0, 0, 0], { scale: [1, 1, 0.78] });
  for (let i = 0; i < 3; i++) add(j, SPH, brass, [0, 1.46 - i * 0.12 - 0.93, 0.155 + i * 0.03], { scale: [0.012, 0.012, 0.008], cast: false });
  return j;
}
export function addWatchHelmet(c, col = '#1e222a') {
  const j = joint(c.parts.headJ, 'helmet', 0, 0.16, -0.005);
  add(j, new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, 1.6), toon(col), [0, -0.02, 0], { scale: [0.122, 0.15, 0.13] });
  add(j, geo.cyl(0.15, 0.15, 0.012, 28), toon(col), [0, -0.025, 0], { scale: [1, 1, 1.08] });
  add(j, SPH, brass, [0, 0.03, 0.125], { scale: [0.025, 0.03, 0.008] });
  add(j, SPH, toon(col), [0, 0.125, 0], { scale: [0.02, 0.015, 0.02] });
  return j;
}
// Mr. Vane: laced boots (a shaft above each shoe, with the laces across the front)
export function addBoots(c, col = '#1a1410', lace = '#c8a878') {
  const m = toon(col), lm = toon(lace);
  for (const s of ['legL', 'legR']) {
    const j = joint(c.parts[s].ankle, 'boot', 0, 0, 0);
    add(j, geo.cyl(0.056, 0.052, 0.16, 16), m, [0, 0.05, 0.0]);
    add(j, SPH, m, [0, -0.02, 0.05], { scale: [0.055, 0.045, 0.1] });
    for (let i = 0; i < 4; i++) add(j, rbox(0.05, 0.008, 0.008, 0.003), lm, [0, -0.0 + i * 0.035, 0.058 - (i === 0 ? 0.0 : 0.002)], { rot: [0, 0, (i % 2 ? 1 : -1) * 0.35], cast: false });
  }
}
// Holmes's dressing gown: recolour the bathrobe the cast already carries
export function holmesGown(h, col = '#6a1e2a', trim = '#d8b060') {
  const robe = h.parts.chest.children.find((o) => o.name === 'robe');
  robe.traverse((o) => { if (!o.isMesh) return; const hx = o.material.color.getHexString(); o.material = o.material.clone(); o.material.color.set(hx === 'f08fb4' ? col : trim); });
  // his own hair, which the hat usually hides
  const hair = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28, 0, Math.PI * 2, 0, 1.62), toon('#2a1e18', { side: THREE.DoubleSide }));
  hair.position.set(0, 0.112, -0.01); hair.rotation.x = deg(-40); hair.scale.set(0.09 * 1.1, 0.13 * 1.05, 0.103 * 1.1);
  h.parts.headJ.add(hair);
  return { robe, hair };
}
