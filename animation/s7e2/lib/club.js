// The Only Witness, case 2: a private card club, a little after midnight. The house usually wins.
// A long table with a green top under two low lamps, a bar full of bottles behind a raised floor, and the owner of the club, face down on
// his own table with a very good hand. Costumes: a card sharp, a banker, a bookmaker, a gambler, a singer, and a countess in a large hat.
// Axes: the bar is at the back, towards -z. The floor is y = 0, the raised floor in front of the bar is y = DAIS.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, canvasTexture, rng } from '../../src/toon.js';
import { geo, joint } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16), PI = Math.PI, FLAT = [-PI / 2, 0, 0];
export function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale); o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
export function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const tex = (c, rx = 1, ry = 1) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };

export const SEAT = 0.44, DAIS = 0.42, BACK_Z = -2.05, WALL_Z = -3.1, SIDE = 2.7, TOP = 3.7, TAB = { y: 0.77, z: -0.24, rx: 1.12, rz: 0.52 };

// ---------------------------------------------------------------- pictures
function damaskC() { const c = makeCanvas(128, 128), x = c.getContext('2d'); x.fillStyle = '#1c2b2a'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#233635'; for (const [cx, cy] of [[32, 32], [96, 96]]) { x.beginPath(); x.ellipse(cx, cy, 13, 24, 0, 0, 7); x.fill(); x.fillStyle = '#1c2b2a'; x.beginPath(); x.ellipse(cx, cy, 5, 12, 0, 0, 7); x.fill(); x.fillStyle = '#233635'; } return c; }
function floorC() {                                         // dark herringbone
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(5); x.fillStyle = '#2a1a12'; x.fillRect(0, 0, 256, 256);
  for (let i = -8; i < 16; i++) for (let j = -1; j < 9; j++) for (const s of [0, 1]) { x.save(); x.translate(i * 32 + (s ? 16 : 0), j * 32 + (s ? 16 : 0)); x.rotate(s ? PI / 4 : -PI / 4); x.fillStyle = ['#33201a', '#2e1c14', '#3a251a', '#291811'][Math.floor(r() * 4)]; x.fillRect(-21, -7, 42, 14); x.strokeStyle = 'rgba(8,4,2,0.5)'; x.lineWidth = 1; x.strokeRect(-21, -7, 42, 14); x.restore(); }
  return c;
}
function rugC() { const c = makeCanvas(256, 256), x = c.getContext('2d'); x.fillStyle = '#4a1219'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#7a5a2c'; x.lineWidth = 5; x.strokeRect(14, 14, 228, 228); x.lineWidth = 2; x.strokeRect(26, 26, 204, 204); x.fillStyle = '#5a1a20'; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) { x.beginPath(); x.ellipse(48 + i * 32, 48 + j * 32, 7, 11, 0, 0, 7); x.fill(); } return c; }
export function pip(x, kind, cx, cy, s, col) {              // spade, club, heart, diamond, drawn rather than typed
  x.save(); x.translate(cx, cy); x.scale(s, s); x.fillStyle = col; x.beginPath();
  if (kind === 'S') { x.moveTo(0, -1); x.bezierCurveTo(0.3, -0.5, 1, -0.1, 0.92, 0.32); x.bezierCurveTo(0.84, 0.72, 0.3, 0.72, 0.1, 0.4); x.lineTo(0.3, 1); x.lineTo(-0.3, 1); x.lineTo(-0.1, 0.4); x.bezierCurveTo(-0.3, 0.72, -0.84, 0.72, -0.92, 0.32); x.bezierCurveTo(-1, -0.1, -0.3, -0.5, 0, -1); }
  if (kind === 'C') { for (const [a, b] of [[0, -0.5], [-0.48, 0.18], [0.48, 0.18]]) { x.moveTo(a + 0.45, b); x.arc(a, b, 0.45, 0, 7); } x.moveTo(-0.1, 0); x.lineTo(-0.3, 1); x.lineTo(0.3, 1); x.lineTo(0.1, 0); }
  if (kind === 'H') { x.moveTo(0, 1); x.bezierCurveTo(-0.4, 0.45, -1.05, 0.1, -0.95, -0.42); x.bezierCurveTo(-0.85, -0.95, -0.2, -0.95, 0, -0.45); x.bezierCurveTo(0.2, -0.95, 0.85, -0.95, 0.95, -0.42); x.bezierCurveTo(1.05, 0.1, 0.4, 0.45, 0, 1); }
  if (kind === 'D') { x.moveTo(0, -1); x.lineTo(0.72, 0); x.lineTo(0, 1); x.lineTo(-0.72, 0); }
  x.fill(); x.restore();
}
function cardC(n, k) {
  const c = makeCanvas(128, 180), x = c.getContext('2d'), col = k === 'H' || k === 'D' ? '#9c2230' : '#14161c'; x.fillStyle = '#e9e2d2'; x.fillRect(0, 0, 128, 180); x.fillStyle = col; x.font = '700 40px Playfair'; x.textAlign = 'center'; x.fillText(n, 22, 42); pip(x, k, 22, 60, 11, col); x.save(); x.translate(128, 180); x.rotate(PI); x.fillText(n, 22, 42); pip(x, k, 22, 60, 11, col); x.restore();
  if (n === 'A') pip(x, k, 64, 92, 32, col); else for (const [a, b] of [[44, 42], [84, 42], [64, 66], [44, 90], [84, 90], [64, 114], [44, 138], [84, 138]]) pip(x, k, a, b, 11, col); return c;
}
function backC() { const c = makeCanvas(128, 180), x = c.getContext('2d'); x.fillStyle = '#e9e2d2'; x.fillRect(0, 0, 128, 180); x.fillStyle = '#5a1420'; x.fillRect(8, 8, 112, 164); x.strokeStyle = '#a8843c'; x.lineWidth = 2; for (let i = -10; i < 20; i++) { x.beginPath(); x.moveTo(8 + i * 14, 8); x.lineTo(8 + i * 14 + 164, 172); x.moveTo(120 - i * 14, 8); x.lineTo(120 - i * 14 - 164, 172); x.save(); x.beginPath(); x.rect(8, 8, 112, 164); x.clip(); x.beginPath(); x.moveTo(8 + i * 14, 8); x.lineTo(8 + i * 14 + 164, 172); x.moveTo(120 - i * 14, 8); x.lineTo(120 - i * 14 - 164, 172); x.stroke(); x.restore(); } return c; }

export function buildCard(parent, n, k, s = 1) {            // a card lying in the x-y plane, face towards +z
  const g = group(parent), f = toon('#ffffff', { map: tex(n ? cardC(n, k) : backC()) }), b = toon('#ffffff', { map: tex(backC()) }); add(g, new THREE.BoxGeometry(0.066 * s, 0.093 * s, 0.0015), toon('#d8d0bf')); add(g, plane(0.066 * s, 0.093 * s), noOutline(f), [0, 0, 0.0011], { cast: false }); const o = add(g, plane(0.066 * s, 0.093 * s), noOutline(b), [0, 0, -0.0011], { cast: false }); o.rotation.y = PI; return g;
}
export function buildTumbler(parent, k = 1) {               // set(level): 1 is a generous measure
  const g = group(parent), gl = noOutline(toon('#dfe8ee', { transparent: true, opacity: 0.3, side: THREE.DoubleSide })), rim = toon('#cfd8de'), wh = noOutline(toon('#b4691c', { emissive: '#7a3c08', emissiveIntensity: 0.55 })); gl.depthWrite = false;
  add(g, geo.cyl(0.0385, 0.034, 0.088, 28, true), gl, [0, 0.044, 0], { cast: false }); add(g, geo.cyl(0.034, 0.033, 0.012, 28), rim, [0, 0.006, 0]); add(g, geo.torus(0.0385, 0.0016), rim, [0, 0.088, 0], { rot: [PI / 2, 0, 0], cast: false }); const w = add(g, geo.cyl(0.0355, 0.0335, 1, 28), wh, [0, 0.03, 0], { cast: false }); g.scale.setScalar(k);
  return { g, set(u) { w.visible = u > 0.02; w.scale.y = 0.052 * u; w.position.y = 0.0125 + 0.026 * u; } };
}

// ---------------------------------------------------------------- the room
export function buildClub(scene) {
  const R = group(scene), wall = (rx, ry) => toon('#ffffff', { map: tex(damaskC(), rx, ry), outline: false }), wood = toon('#2e1c13'), woodL = toon('#432a1b'), brass = toon('#a67c34');
  add(R, plane(SIDE * 2, 9), toon('#ffffff', { map: tex(floorC(), 5, 8.4), outline: false }), [0, 0, 1.0], { rot: FLAT, cast: false }); add(R, plane(3.6, 3.6), toon('#ffffff', { map: tex(rugC()), outline: false }), [0, 0.006, 0.5], { rot: FLAT, cast: false });
  add(R, plane(SIDE * 2, TOP), wall(9, 6), [0, TOP / 2, WALL_Z], { cast: false }); add(R, plane(SIDE * 2, 9), toon('#17100c', { outline: false }), [0, TOP, 1.0], { rot: [PI / 2, 0, 0], cast: false });
  for (const s of [-1, 1]) {
    add(R, plane(9, TOP), wall(15, 6), [s * SIDE, TOP / 2, 1.0], { rot: [0, -s * PI / 2, 0], cast: false }); const w = group(R, [s * SIDE, 0, 1.0], -s * PI / 2);
    add(w, rbox(9, 1.15, 0.05, 0.01), wood, [0, 0.57, 0.02]); add(w, rbox(9, 0.06, 0.09, 0.01), woodL, [0, 1.17, 0.04]); for (let i = 0; i < 9; i++) add(w, rbox(0.8, 0.78, 0.03, 0.02), woodL, [-4 + i, 0.6, 0.045]); add(w, rbox(9, 0.13, 0.12, 0.02), wood, [0, TOP - 0.06, 0.05]);
    for (const z of [-1.7, 1.2]) { const p = group(w, [s * z, 1.95, 0.03]); add(p, rbox(0.62, 0.8, 0.04, 0.01), brass, [0, 0, 0]); add(p, rbox(0.52, 0.7, 0.05, 0.005), toon('#14100e'), [0, 0, 0.004]); add(p, SPH, noOutline(toon('#3a2c22')), [0, 0.06, 0.03], { scale: [0.1, 0.13, 0.006], cast: false }); add(p, SPH, noOutline(toon('#231a1c')), [0, -0.2, 0.03], { scale: [0.19, 0.15, 0.006], cast: false }); }     // former members
  }
  // the raised floor, a brass rail, and the bar behind it
  add(R, rbox(SIDE * 2, DAIS, 1.5, 0.02), wood, [0, DAIS / 2 - 0.005, WALL_Z + 0.75]); add(R, rbox(SIDE * 2, 0.035, 1.56, 0.01), woodL, [0, DAIS - 0.005, WALL_Z + 0.76]); add(R, geo.cyl(0.016, 0.016, SIDE * 2, 12), brass, [0, DAIS - 0.03, WALL_Z + 1.55], { rot: [0, 0, PI / 2] });
  const B = group(R, [0, DAIS, WALL_Z + 0.02]), glow = noOutline(new THREE.MeshBasicMaterial({ color: '#5a3212', fog: false })); add(B, rbox(3.7, 0.98, 0.34, 0.02), wood, [0, 0.49, 0.2]); add(B, rbox(3.8, 0.05, 0.44, 0.02), woodL, [0, 1.0, 0.22]);
  add(B, plane(3.3, 1.86), glow, [0, 1.98, 0.02], { cast: false }); for (const x of [-1.72, -0.58, 0.58, 1.72]) add(B, rbox(0.1, 2.0, 0.24, 0.015), wood, [x, 2.0, 0.1]); add(B, rbox(3.75, 0.13, 0.3, 0.02), woodL, [0, 3.02, 0.12]); for (const y of [1.06, 1.68, 2.3]) add(B, rbox(3.4, 0.03, 0.22, 0.004), woodL, [0, y, 0.12]);
  const r = rng(21), cols = ['#5e3410', '#1f4030', '#7a4a18', '#3c1016', '#8a6a34', '#24343a', '#4a2a10'], bot = geo.lathe([[0, 0], [0.036, 0.002], [0.038, 0.02], [0.038, 0.2], [0.03, 0.235], [0.0125, 0.265], [0.0125, 0.33], [0.016, 0.332], [0.016, 0.35], [0, 0.35]], 14), M = cols.map((k) => noOutline(toon(k, { emissive: k, emissiveIntensity: 0.5 })));
  for (const y of [1.075, 1.695, 2.315]) for (let x = -1.6; x < 1.62; x += 0.083 + 0.03 * r()) { if ([-0.58, 0.58].some((q) => Math.abs(x - q) < 0.09) || r() < 0.08) continue; const s = 0.82 + 0.5 * r(); add(B, bot, M[Math.floor(r() * M.length)], [x, y, 0.1 + 0.05 * r()], { scale: [0.9 + 0.35 * r(), s, 0.95], cast: false }); }
  return R;
}
// two green shades on a brass bar, hung low over the table; light(k) turns the glass up and down
export function buildLamps(parent, y = 2.5) {
  const g = group(parent, [0, y, TAB.z]), brass = toon('#a67c34'), glass = toon('#1d6b48', { emissive: '#1c7a4c', emissiveIntensity: 0.8, side: THREE.DoubleSide }), hot = noOutline(new THREE.MeshBasicMaterial({ color: '#ffe2ae', fog: false }));
  add(g, geo.cyl(0.013, 0.013, 1.3, 12), brass, [0, 0.2, 0], { rot: [0, 0, PI / 2] }); for (const x of [-0.3, 0.3]) add(g, geo.cyl(0.006, 0.006, 1.2, 8), brass, [x, 0.8, 0]);
  for (const x of [-0.56, 0.56]) { const l = group(g, [x, 0, 0]); add(l, geo.lathe([[0.045, 0.15], [0.07, 0.142], [0.14, 0.1], [0.2, 0.035], [0.215, 0.0]], 36), glass); add(l, geo.torus(0.215, 0.007), brass, [0, 0, 0], { rot: [PI / 2, 0, 0], cast: false }); add(l, geo.cyl(0.03, 0.045, 0.06, 16), brass, [0, 0.175, 0]); add(l, SPH, hot, [0, 0.035, 0], { scale: [0.045, 0.05, 0.045], cast: false }); }
  return { g, glass };
}
export function buildTable(parent) {
  const g = group(parent, [0, 0, TAB.z]), wood = toon('#3a2215'), dark = toon('#23140c'), baize = toon('#1b5a40'), brass = toon('#a67c34'), E = [1, 1, TAB.rz / TAB.rx];
  add(g, geo.cyl(TAB.rx, TAB.rx, 0.06, 72), wood, [0, TAB.y - 0.032, 0], { scale: E }); add(g, geo.cyl(TAB.rx - 0.1, TAB.rx - 0.1, 0.012, 72), baize, [0, TAB.y, 0], { scale: [1, 1, (TAB.rz - 0.1) / (TAB.rx - 0.1)] }); add(g, geo.cyl(TAB.rx - 0.04, TAB.rx - 0.14, 0.12, 72), dark, [0, TAB.y - 0.12, 0], { scale: E });
  for (let i = 0; i < 64; i++) { const a = i / 64 * PI * 2; add(g, SPH, brass, [TAB.rx * 1.002 * Math.cos(a), TAB.y - 0.032, TAB.rz * 1.004 * Math.sin(a)], { scale: [0.008, 0.008, 0.008], cast: false }); }
  for (const s of [-1, 1]) { add(g, geo.lathe([[0.05, 0.7], [0.085, 0.55], [0.06, 0.4], [0.1, 0.22], [0.07, 0.12], [0.22, 0.05], [0.24, 0]], 32), dark, [s * 0.55, 0, 0]); }
  // money, in stacks; and a game nobody is going to finish
  const r = rng(4), chip = (x, z, n, k) => { for (let i = 0; i < n; i++) { const o = add(g, geo.cyl(0.021, 0.021, 0.0072, 20), toon(k), [x + (r() - 0.5) * 0.004, TAB.y + 0.0105 + i * 0.0078, z + (r() - 0.5) * 0.004], { cast: i === n - 1 }); o.material.userData.outlineParameters = { thickness: 0.0008 }; } };
  for (const [x, z, n, k] of [[-0.62, -0.2, 9, '#5e1520'], [-0.56, -0.22, 6, '#d6cdb8'], [-0.6, -0.14, 4, '#1c2540'], [0.02, -0.26, 11, '#d6cdb8'], [0.08, -0.24, 7, '#5e1520'], [0.66, -0.2, 8, '#1c2540'], [0.6, -0.22, 12, '#a67c34'], [0.7, -0.13, 3, '#5e1520'], [0.3, 0.02, 5, '#a67c34'], [0.36, 0.04, 3, '#d6cdb8']]) chip(x, z, n, k);
  for (const [x, z, a, n, k] of [[-0.42, -0.24, 0.2, '', ''], [-0.385, -0.235, 0.05, '', ''], [0.24, -0.24, -0.1, '', ''], [0.275, -0.235, 0.12, '', ''], [0.47, -0.2, 0.3, '', '']]) { const c = buildCard(g, n, k, 1.25); c.position.set(x, TAB.y + 0.009, z); c.rotation.set(-PI / 2, 0, a); }
  return g;
}
export function buildChair(parent, pos, ry = 0, h = 1.02) {  // dark leather, brass studs
  const g = group(parent, pos, ry), l = toon('#3a1218'), w = toon('#2a1810'), brass = toon('#a67c34'); add(g, rbox(0.5, 0.1, 0.48, 0.04), l, [0, SEAT - 0.06, 0]); add(g, rbox(0.5, h - SEAT, 0.09, 0.04), l, [0, (h + SEAT) / 2, -0.25]); add(g, rbox(0.54, 0.05, 0.11, 0.02), w, [0, h, -0.25]); for (const s of [-1, 1]) for (const z of [-0.22, 0.2]) add(g, geo.cyl(0.024, 0.018, SEAT - 0.1, 12), w, [s * 0.21, (SEAT - 0.1) / 2, z]); for (let i = 0; i < 7; i++) add(g, SPH, brass, [-0.21 + i * 0.07, h - 0.045, -0.303], { scale: [0.008, 0.008, 0.005], cast: false }); return g;
}
export function buildDagger(parent, pos, rot) { const g = group(parent, pos); g.rotation.set(...rot); const b = toon('#b08a3c'), s = toon('#c9ced6'), k = toon('#1a1214'); add(g, geo.cyl(0.0085, 0.006, 0.05, 12), s, [0, 0.01, 0]); add(g, rbox(0.085, 0.013, 0.02, 0.005), b, [0, 0.036, 0]); add(g, geo.cyl(0.011, 0.0095, 0.085, 14), k, [0, 0.085, 0]); add(g, SPH, b, [0, 0.133, 0], { scale: [0.015, 0.015, 0.015] }); return g; }

// ---------------------------------------------------------------- costumes
export function lapSkirt(c, col) {                          // a gown for somebody who is sitting down
  const g = joint(c.parts.pelvis, 'lap', 0, 0, 0), m = toon(col); add(g, rbox(0.44, 0.2, 0.56, 0.09), m, [0, -0.015, 0.2]); add(g, rbox(0.46, 0.5, 0.17, 0.07), m, [0, -0.29, 0.42]); return g;
}
export function singer(c, col = '#0f4a4a') {                // long gloves, a high collar of stones, long hair to one side
  const ch = c.parts.chest, st = toon('#d9e6ea', { emissive: '#8fb4c4', emissiveIntensity: 0.35 }), m = toon(col); for (let k = 0; k < 2; k++) for (let i = 0; i < 17; i++) { const a = -1.35 + i * 2.7 / 16, r = 0.062 + 0.018 * k; add(ch, SPH, st, [r * Math.sin(a), 0.592 - 0.024 * k - 0.014 * Math.cos(a), 0.006 + r * Math.cos(a) * 0.92], { scale: [0.0068, 0.0068, 0.0068], cast: false }); }
  add(ch, geo.torus(0.171, 0.012), m, [0, 0.13, 0], { rot: [PI / 2, 0, 0], scale: [1, 0.72, 1] }); for (const s of [-1, 1]) add(c.parts.headJ, SPH, st, [s * 0.101, 0.045, 0.008], { scale: [0.0075, 0.017, 0.0075], cast: false }); return c;
}
export function undone(c, col = '#0f1016') {                // a bow tie that has had a long night
  const ch = c.parts.chest, m = toon(col); for (const s of [-1, 1]) { add(ch, geo.tube([[s * 0.03, 0.592, 0.058], [s * 0.034, 0.562, 0.088], [s * 0.027, 0.51, 0.124], [s * 0.031, 0.452, 0.14]], 0.0072, 16), m, [0, 0, 0], { scale: [1, 1, 1] }); add(ch, SPH, m, [s * 0.031, 0.446, 0.1405], { rot: [0.05, 0, s * 0.1], scale: [0.0135, 0.026, 0.005] }); } return c;
}
export function topHat(c, col = '#14141a', band = '#2c2f3a') { const j = joint(c.parts.headJ, 'topper', 0, 0.185, -0.004), m = toon(col); add(j, geo.cyl(0.166, 0.166, 0.014, 40), m, [0, 0, 0], { scale: [1, 1, 0.94] }); add(j, geo.cyl(0.122, 0.108, 0.23, 36), m, [0, 0.118, 0]); add(j, geo.cyl(0.111, 0.11, 0.04, 36), toon(band), [0, 0.03, 0]); return j; }
export function bowler(c, col = '#3a2a20', band = '#1c120c') { const j = joint(c.parts.headJ, 'bowler', 0, 0.172, -0.004), m = toon(col); add(j, geo.cyl(0.158, 0.152, 0.014, 40), m, [0, 0, 0], { scale: [1, 1, 1.05] }); add(j, SPH, m, [0, 0.015, 0], { scale: [0.119, 0.112, 0.122] }); add(j, geo.torus(0.158, 0.009), m, [0, 0.004, 0], { rot: [PI / 2, 0, 0], scale: [1, 1.05, 1] }); add(j, geo.cyl(0.121, 0.121, 0.03, 36), toon(band), [0, 0.022, 0], { scale: [1, 1, 1.03] }); return j; }
export function wideHat(c, col = '#17171d', band = '#5a1a22') { const j = joint(c.parts.headJ, 'widebrim', 0, 0.178, -0.004), m = toon(col); add(j, geo.cyl(0.212, 0.212, 0.012, 48), m, [0, 0, 0]); add(j, geo.torus(0.212, 0.008), m, [0, 0.005, 0], { rot: [PI / 2, 0, 0] }); add(j, geo.lathe([[0.112, 0], [0.108, 0.07], [0.094, 0.115], [0.05, 0.128], [0, 0.122]], 36), m); add(j, geo.cyl(0.1125, 0.1135, 0.026, 36), toon(band), [0, 0.018, 0]); return j; }
export function handlebar(c, col) {                         // waxed, and proud of it
  const h = c.parts.headJ, m = toon(col); for (const s of [-1, 1]) { add(h, SPH, m, [s * 0.026, 0.05, 0.111], { rot: [0, s * 0.3, -s * 0.18], scale: [0.036, 0.0145, 0.0145] }); add(h, geo.tube([[s * 0.05, 0.046, 0.105], [s * 0.088, 0.044, 0.095], [s * 0.112, 0.062, 0.084], [s * 0.106, 0.084, 0.084], [s * 0.09, 0.08, 0.09]], 0.0078, 20), m); }
}
export function walrus(c, col) { const h = c.parts.headJ, m = toon(col); for (const s of [-1, 1]) { add(h, SPH, m, [s * 0.027, 0.04, 0.11], { rot: [0.1, s * 0.3, -s * 0.5], scale: [0.042, 0.022, 0.02] }); add(h, SPH, m, [s * 0.058, 0.012, 0.096], { rot: [0.1, s * 0.6, -s * 1.15], scale: [0.034, 0.018, 0.017] }); } add(h, SPH, m, [0, 0.043, 0.116], { scale: [0.022, 0.02, 0.016] }); }

// ------------------------------------------------------------------ hair for close-ups: combed straight back, and a waved bob
const onSkull = (az, el, k = 1.05) => { const a = az * PI / 180, e = el * PI / 180; return [Math.sin(a) * Math.cos(e) * 0.098 * k, 0.095 + Math.sin(e) * 0.116 * k, Math.cos(a) * Math.cos(e) * 0.104 * k]; };
export function slick(c, col, o = {}) {
  const h = c.parts.headJ, m = toon(col); c.parts.hair.rotation.x = o.tilt ?? -0.2; const n = 13;
  for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * 2 - 1, x = u * 0.086, s = Math.sqrt(1 - (x / 0.1) ** 2), t0 = 47 + 24 * Math.abs(Math.abs(u) - 0.42) * (Math.abs(u) < 0.42 ? -0.55 : 0.75) + (Math.abs(u) < 0.42 ? 11 : 11), P = []; for (let k = 0; k <= 9; k++) { const th = (t0 + (196 - t0) * k / 9) * PI / 180, b = 0.985 + 0.095 * Math.sin(Math.min(1, k / 2) * PI / 2); P.push([x * (1 - 0.1 * k / 9), 0.095 + 0.116 * b * s * Math.sin(th), 0.104 * b * s * Math.cos(th)]); } add(h, geo.tube(P, 0.0112, 40), m); }
  for (const s of [-1, 1]) add(h, SPH, m, [s * 0.093, 0.095, 0.022], { rot: [0.1, 0, 0], scale: [0.01, 0.034, 0.014] });
}
export function waves(c, col, o = {}) {
  const h = c.parts.headJ, m = toon(col); c.parts.hair.rotation.x = o.tilt ?? -0.1;
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const az = 50 + k * 24, low = [-26, -36, -42, -44, -44, -42][k], P = []; for (let j = 0; j <= 12; j++) { const u = j / 12, el = 82 + (low - 82) * u, a = az * Math.min(1, 0.35 + u * 1.6) + 7.5 * Math.sin(u * PI * 3.1 + k * 0.5) * Math.min(1, u * 3); P.push(onSkull(s * a, el, 1.09 + 0.06 * Math.sin(u * PI) + (u > 0.8 ? (u - 0.8) * 0.35 : 0))); } add(h, geo.tube(P, 0.0185, 44), m); }
}
