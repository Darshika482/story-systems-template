// The Only Witness: the staircase hall of a large house on a bad night. A wide flight of stone stairs with a green runner, a tall arched
// window at the top with a storm in it, wall lamps that go out when they are told to, portraits, a tall clock. Built to be used again.
// The props of case 1: a pedestal, a glass, a green bottle, and cards with numbers on. Everybody's costumes, and twelve white gloves.
// Axes: the stairs climb away from the camera, towards -z. The floor is y = 0.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, canvasTexture, rng } from '../../src/toon.js';
import { geo, joint } from '../../src/rig.js';
import { addGown, addTailcoat } from '../../s3e2/lib/sets_hall.js';
import { addHand } from '../../s3e18/lib/props.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const tex = (c, rx = 1, ry = 1) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
const FLAT = [-Math.PI / 2, 0, 0], PI = Math.PI;
const brass = toon('#d2a23c'), wood = toon('#4e2f1f'), woodL = toon('#6b4229'), stone = toon('#cdbfa8'), stoneD = toon('#b3a48c');

export const ST = { z0: -1.5, rise: 0.17, run: 0.3, n: 12, w: 2.95 };
export const tread = (i) => [i * ST.rise, ST.z0 - (i - 0.5) * ST.run];               // height and depth of the middle of step i
export const LAND = [ST.n * ST.rise, ST.z0 - ST.n * ST.run], WALL_Z = LAND[1] - 1.5, SIDE = 3.3, TOP = 6.6;

// ---------------------------------------------------------------- pictures
function marbleC() {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(4);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { x.fillStyle = (i + j) % 2 ? '#4b5060' : '#dcd3c0'; x.fillRect(i * 128, j * 128, 128, 128); }
  for (let i = 0; i < 12; i++) { x.strokeStyle = i % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(60,50,40,0.14)'; x.lineWidth = 2; x.beginPath(); let px = r() * 256, py = r() * 256; x.moveTo(px, py); for (let k = 0; k < 4; k++) { px += (r() - 0.5) * 90; py += (r() - 0.5) * 90; x.lineTo(px, py); } x.stroke(); }
  return c;
}
function paperC() {                                         // a dusty blue damask
  const c = makeCanvas(128, 128), x = c.getContext('2d'); x.fillStyle = '#40546c'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#4a607a';
  for (const [cx, cy] of [[32, 32], [96, 96]]) { x.beginPath(); x.moveTo(cx, cy - 25); x.quadraticCurveTo(cx + 21, cy, cx, cy + 25); x.quadraticCurveTo(cx - 21, cy, cx, cy - 25); x.fill(); x.fillStyle = '#40546c'; x.beginPath(); x.ellipse(cx, cy, 4, 10, 0, 0, 7); x.fill(); x.fillStyle = '#4a607a'; }
  return c;
}
const WW = 2.3, WH = 3.7;                                   // the big window
function stormC(lit) {                                      // the park at night, and the same park for a tenth of a second at noon
  const c = makeCanvas(512, 824), x = c.getContext('2d'), r = rng(12), g = x.createLinearGradient(0, 0, 0, 824);
  if (lit) { g.addColorStop(0, '#8fa8e8'); g.addColorStop(0.6, '#e6eeff'); g.addColorStop(1, '#a8bdf0'); } else { g.addColorStop(0, '#0c1734'); g.addColorStop(0.65, '#2a4274'); g.addColorStop(1, '#16264a'); }
  x.fillStyle = g; x.fillRect(0, 0, 512, 824);
  for (let i = 0; i < 26; i++) { x.fillStyle = lit ? 'rgba(120,140,200,0.22)' : 'rgba(120,150,210,0.10)'; x.beginPath(); x.ellipse(r() * 512, r() * 430, 70 + r() * 90, 24 + r() * 26, 0, 0, 7); x.fill(); }
  if (lit) {                                                // one good fork
    x.lineCap = 'round'; const fork = (px, py, w, n) => { for (let k = 0; k < n; k++) { const nx = px + (r() - 0.5) * 74, ny = py + 40 + r() * 26; x.strokeStyle = 'rgba(255,255,255,0.45)'; x.lineWidth = w * 3; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); x.strokeStyle = '#ffffff'; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); px = nx; py = ny; if (w > 5 && k === 3) fork(px, py, w * 0.5, 4); } };
    fork(150, -10, 9, 10);
  }
  x.fillStyle = lit ? '#2a3560' : '#0a1328'; x.beginPath(); x.moveTo(0, 824); x.lineTo(0, 700); x.quadraticCurveTo(140, 640, 300, 690); x.quadraticCurveTo(420, 720, 512, 668); x.lineTo(512, 824); x.fill();
  x.strokeStyle = x.fillStyle; x.lineCap = 'round';         // a bare tree that has seen everything
  const br = (px, py, a, L, w) => { const nx = px + Math.cos(a) * L, ny = py + Math.sin(a) * L; x.lineWidth = w; x.beginPath(); x.moveTo(px, py); x.lineTo(nx, ny); x.stroke(); if (w > 2.5) { br(nx, ny, a - 0.32 - r() * 0.3, L * 0.76, w * 0.64); br(nx, ny, a + 0.3 + r() * 0.35, L * 0.72, w * 0.6); } };
  br(400, 740, -1.72, 130, 26); return c;
}
function rainC() { const c = makeCanvas(256, 512), x = c.getContext('2d'), r = rng(9); for (let i = 0; i < 64; i++) { const px = r() * 256, y = r() * 512, l = 24 + r() * 60; x.strokeStyle = `rgba(220,234,255,${0.2 + 0.3 * r()})`; x.lineWidth = 1.5 + r() * 1.5; x.beginPath(); x.moveTo(px, y); x.lineTo(px + 3, y + l); x.stroke(); } return c; }
function portraitC(i) {                                     // the family. None of them is pleased
  const c = makeCanvas(192, 240), x = c.getContext('2d'); x.fillStyle = ['#4a3424', '#2c3a30', '#3a2c3e', '#2a3644'][i % 4]; x.fillRect(0, 0, 192, 240);
  x.fillStyle = ['#8a2a2e', '#2a4a7a', '#4a3a2a', '#5a2a5a'][i % 4]; x.beginPath(); x.ellipse(96, 246, 78, 92, 0, 0, 7); x.fill(); x.fillStyle = '#e0b492'; x.beginPath(); x.ellipse(96, 104, 36, 46, 0, 0, 7); x.fill();
  x.fillStyle = ['#e8e4da', '#3a2a20', '#8a8680', '#5a3a20'][i % 4]; x.beginPath(); x.ellipse(96, 74, 40, 27, 0, PI, 0); x.fill(); if (i % 2 === 0) { x.beginPath(); x.ellipse(96, 128, 22, 8, 0, 0, 7); x.fill(); }
  x.fillStyle = '#241812'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(96 + s * 14, 102, 4, 6, 0, 0, 7); x.fill(); x.save(); x.translate(96 + s * 14, 90); x.rotate(s * -0.3); x.fillRect(-9, -3, 18, 5); x.restore(); } x.fillRect(86, 141, 20, 3); return c;
}

// ---------------------------------------------------------------- the hall
export function buildHall(scene) {
  const R = group(scene), paper = (rx, ry) => toon('#ffffff', { map: tex(paperC(), rx, ry), outline: false });
  add(R, plane(SIDE * 2, 12), toon('#ffffff', { map: tex(marbleC(), 5.5, 10), outline: false }), [0, 0, -0.6], { rot: FLAT, cast: false });
  add(R, plane(SIDE * 2, TOP), paper(9, 9), [0, TOP / 2, WALL_Z], { cast: false });
  for (const s of [-1, 1]) {
    add(R, plane(12, TOP), paper(16, 9), [s * SIDE, TOP / 2, -0.6], { rot: [0, -s * PI / 2, 0], cast: false });
    const D = 12, w = group(R, [s * SIDE, 0, -0.6], -s * PI / 2); add(w, rbox(D, 1.05, 0.05, 0.01), wood, [0, 0.52, 0.02]); add(w, rbox(D, 0.06, 0.09, 0.01), woodL, [0, 1.08, 0.04]); add(w, rbox(D, 0.16, 0.08, 0.01), woodL, [0, 0.08, 0.04]);
    for (let i = 0; i < 12; i++) add(w, rbox(0.74, 0.66, 0.03, 0.02), woodL, [-5.5 + i, 0.58, 0.045]);
  }
  add(R, plane(SIDE * 2, 12), toon('#cfc4ac', { outline: false }), [0, TOP, -0.6], { rot: [PI / 2, 0, 0], cast: false });

  // the stairs: stone, a runner with gold edges, a brass rod in every corner
  const green = toon('#1f5b49'), gold = toon('#d9b04c'), CW = 2.1;
  for (let i = 1; i <= ST.n; i++) {
    const [y, z] = tread(i); add(R, rbox(ST.w, 0.05, ST.run + 0.03, 0.012), stone, [0, y - 0.025, z + 0.012]); add(R, rbox(ST.w - 0.04, ST.rise, 0.05, 0.004), stoneD, [0, y - ST.rise / 2 - 0.02, z + ST.run / 2 - 0.03]);
    add(R, rbox(CW, 0.014, ST.run + 0.05, 0.005), green, [0, y + 0.004, z + 0.018], { cast: false }); add(R, rbox(CW, ST.rise, 0.014, 0.004), green, [0, y - ST.rise / 2, z + ST.run / 2 + 0.032], { cast: false });
    for (const s of [-1, 1]) { add(R, rbox(0.07, 0.016, ST.run + 0.054, 0.004), noOutline(gold), [s * (CW / 2 - 0.09), y + 0.0055, z + 0.02], { cast: false }); add(R, rbox(0.07, ST.rise, 0.016, 0.004), noOutline(gold), [s * (CW / 2 - 0.09), y - ST.rise / 2, z + ST.run / 2 + 0.034], { cast: false }); }
    if (i > 1) add(R, geo.cyl(0.009, 0.009, CW + 0.12, 8), brass, [0, y - ST.rise + 0.016, z + ST.run / 2 + 0.05], { rot: [0, 0, PI / 2], cast: false });
  }
  add(R, rbox(SIDE * 2, 0.08, 1.56, 0.01), stone, [0, LAND[0] - 0.04, LAND[1] - 0.74]); add(R, plane(SIDE * 2, LAND[0]), paper(9, 3), [0, LAND[0] / 2, LAND[1] - 0.05], { cast: false }); add(R, rbox(CW, 0.012, 1.5, 0.004), green, [0, LAND[0] + 0.006, LAND[1] - 0.72], { cast: false });
  // a banister up each side, and along the gallery at the top
  const spin = geo.lathe([[0.016, 0], [0.026, 0.03], [0.014, 0.08], [0.028, 0.24], [0.016, 0.42], [0.012, 0.6], [0.024, 0.66], [0.016, 0.7]], 12), slope = Math.atan2(ST.rise, ST.run), L = Math.hypot(ST.n * ST.rise, ST.n * ST.run);
  const newel = (x, y, z) => { add(R, rbox(0.15, 1.02, 0.15, 0.02), woodL, [x, y + 0.51, z]); add(R, rbox(0.19, 0.05, 0.19, 0.015), wood, [x, y + 1.02, z]); add(R, SPH, brass, [x, y + 1.12, z], { scale: [0.075, 0.075, 0.075] }); };
  for (const s of [-1, 1]) {
    const x = s * (ST.w / 2 - 0.09); for (let i = 1; i <= ST.n; i++) { const [y, z] = tread(i); for (const dz of [0.075, -0.075]) add(R, spin, stone, [x, y, z + dz]); }
    add(R, rbox(0.1, 0.07, L, 0.03), woodL, [x, LAND[0] / 2 + ST.rise / 2 + 0.72, ST.z0 - ST.n * ST.run / 2], { rot: [slope, 0, 0] }); newel(x, 0, ST.z0 + 0.12); newel(x, LAND[0], LAND[1] - 0.1);
    const n = 9, x1 = s * SIDE; for (let i = 1; i < n; i++) add(R, spin, stone, [x + (x1 - x) * i / n, LAND[0], LAND[1] - 0.1]); add(R, rbox(Math.abs(x1 - x), 0.07, 0.1, 0.03), woodL, [(x + x1) / 2, LAND[0] + 0.74, LAND[1] - 0.1]);
  }

  // the window at the top, with the storm in it
  const W = group(R, [0, LAND[0] + 0.55, WALL_Z]), sh = new THREE.Shape(), r = WW / 2, h0 = WH - r; sh.moveTo(-r, 0); sh.lineTo(r, 0); sh.lineTo(r, h0); sh.absarc(0, h0, r, 0, PI, false); sh.lineTo(-r, 0);
  const wg = new THREE.ShapeGeometry(sh, 24), uv = wg.attributes.uv, P = wg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (P.getX(i) + r) / WW, P.getY(i) / WH);
  const basic = (o) => noOutline(new THREE.MeshBasicMaterial({ fog: false, ...o }));
  add(W, wg, basic({ map: tex(stormC(false)) }), [0, 0, 0.02], { cast: false }); const flash = add(W, wg, basic({ map: tex(stormC(true)), transparent: true, opacity: 0, depthWrite: false }), [0, 0, 0.026], { cast: false });
  const rainT = tex(rainC(), 2, 1.6), rain = add(W, wg, basic({ map: rainT, transparent: true, depthWrite: false }), [0, 0, 0.032], { cast: false }); void rain;
  const lead = toon('#e4d9c2'); for (const x of [-r / 3, r / 3]) add(W, rbox(0.045, h0 + r * 0.92, 0.05, 0.01), lead, [x, (h0 + r * 0.92) / 2, 0.05]); for (const y of [0.62, 1.24, 1.86, h0]) add(W, rbox(WW, 0.045, 0.05, 0.01), lead, [0, y, 0.05]);
  add(W, new THREE.TorusGeometry(r + 0.05, 0.075, 12, 48, PI), stone, [0, h0, 0.05]); for (const s of [-1, 1]) add(W, rbox(0.15, h0, 0.15, 0.02), stone, [s * (r + 0.05), h0 / 2, 0.05]); add(W, rbox(WW + 0.5, 0.1, 0.28, 0.02), stone, [0, -0.05, 0.12]);
  const cur = toon('#8a6a2c'), cur2 = toon('#745824'); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) add(W, geo.capsule(0.07, h0 + 0.9), i % 2 ? cur : cur2, [s * (r + 0.13 + i * 0.105), (h0 + 0.9) / 2 - 0.4, 0.17 + 0.02 * (i % 2)]);
  // lamps: brass arms and glass globes that share one light, so they all go out together
  const lampM = noOutline(toon('#fff2cc', { emissive: '#ffc868', emissiveIntensity: 1.15 })), LAMPS = [];
  const sconce = (p, ry) => { const g = group(R, p, ry); add(g, rbox(0.1, 0.24, 0.03, 0.02), brass, [0, 0, 0.015]); for (const s of [-1, 1]) { add(g, geo.tube([[0, -0.03, 0.03], [s * 0.05, -0.08, 0.09], [s * 0.13, -0.05, 0.11], [s * 0.14, 0.03, 0.11]], 0.011, 16), brass); add(g, geo.cyl(0.036, 0.022, 0.03, 16), brass, [s * 0.14, 0.04, 0.11]); add(g, SPH, lampM, [s * 0.14, 0.115, 0.11], { scale: [0.062, 0.07, 0.062], cast: false }); } LAMPS.push([p[0] + Math.sin(ry) * 0.3, p[1] + 0.1, p[2] + Math.cos(ry) * 0.3]); };
  for (const s of [-1, 1]) { sconce([s * 2.05, LAND[0] + 2.1, WALL_Z], 0); for (const z of [-0.9, 1.5]) sconce([s * SIDE, 2.35, z], -s * PI / 2); }
  // the family, on both sides
  const pic = (i, p, ry, w, hh) => { const g = group(R, p, ry); add(g, rbox(w + 0.14, hh + 0.14, 0.05, 0.02), brass, [0, 0, 0.02]); add(g, plane(w, hh), toon('#ffffff', { map: tex(portraitC(i)), outline: false }), [0, 0, 0.048], { cast: false }); };
  [[-1, 0.3], [-1, -2.2], [1, 0.3], [1, -2.2], [-1, 2.6], [1, 2.6]].forEach(([s, z], i) => pic(i, [s * SIDE, 2.15, z], -s * PI / 2, 0.72, 0.9));

  let last = -1;
  return { R, LAMPS, rainT,
    // k: how bright the lamps are (0 out, 1 on); f: how much lightning there is in the window
    light(k, f) { flash.material.opacity = Math.min(1, f); const q = Math.round(k * 100); if (q !== last) { last = q; lampM.emissiveIntensity = 1.15 * k; lampM.color.setRGB(0.22 + 0.78 * k, 0.2 + 0.72 * k, 0.2 + 0.5 * k); } } };
}

// ---------------------------------------------------------------- the pedestal, the glass, the bottle
export const PED = 1.06;                                    // the top of the tray
export function buildPedestal(parent, pos) {
  const g = group(parent, pos), m = toon('#e8dfcd'); add(g, rbox(0.36, 0.1, 0.36, 0.015), m, [0, 0.05, 0]); add(g, rbox(0.3, 0.05, 0.3, 0.015), m, [0, 0.12, 0]);
  add(g, geo.lathe([[0.125, 0.14], [0.1, 0.18], [0.086, 0.3], [0.08, 0.86], [0.1, 0.92], [0.12, 0.95]], 32), m); add(g, rbox(0.31, 0.055, 0.31, 0.015), m, [0, 0.98, 0]);
  add(g, geo.cyl(0.155, 0.14, 0.014, 40), toon('#d9e0e8'), [0, 1.02, 0]); add(g, geo.torus(0.155, 0.008), toon('#eef2f6'), [0, 1.028, 0], { rot: [PI / 2, 0, 0], cast: false }); add(g, geo.cyl(0.1, 0.1, 0.004, 32), toon('#c4ccd6'), [0, 1.029, 0], { cast: false });
  return g;
}
export function buildGoblet(parent) {                       // origin at the foot; the drink can change its mind about its colour
  const g = group(parent), gl = toon('#e8f4fa', { transparent: true, opacity: 0.42, outlineScale: 0.7, side: THREE.DoubleSide }), st = toon('#d6e6ee');
  add(g, geo.cyl(0.036, 0.04, 0.007, 28), st, [0, 0.004, 0]); add(g, geo.cyl(0.006, 0.008, 0.085, 12), st, [0, 0.048, 0]);
  const liq = toon('#f3c33c', { outline: false, emissive: '#f3c33c', emissiveIntensity: 0.25 }), L = group(g, [0, 0.09, 0]); add(L, geo.lathe([[0.0, 0.0], [0.018, 0.004], [0.032, 0.022], [0.04, 0.052], [0.042, 0.075], [0.0, 0.075]], 28), liq, [0, 0, 0], { cast: false });
  add(g, geo.lathe([[0.0, 0.088], [0.02, 0.09], [0.036, 0.11], [0.044, 0.142], [0.045, 0.2]], 28), gl, [0, 0, 0], { cast: false }); add(g, geo.torus(0.045, 0.0026), st, [0, 0.2, 0], { rot: [PI / 2, 0, 0], cast: false });
  const A = new THREE.Color('#f3c33c'), B = new THREE.Color('#58e04a');
  return { g, L, set(k, full = 1) { liq.color.copy(A).lerp(B, k); liq.emissive.copy(liq.color); liq.emissiveIntensity = 0.25 + 0.75 * k; L.visible = full > 0.03; L.scale.set(1, Math.max(full, 0.03), 1); } };
}
export function buildBottle(parent) {                       // origin at the grip; the mouth is at +y
  const g = group(parent), m = toon('#2fb457', { emissive: '#1f8a3e', emissiveIntensity: 0.45 }), c = makeCanvas(128, 128), x = c.getContext('2d'); x.fillStyle = '#f6efd8'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#1a1410';
  x.beginPath(); x.ellipse(64, 54, 34, 32, 0, 0, 7); x.fill(); x.fillRect(46, 72, 36, 26); x.fillStyle = '#f6efd8'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(64 + s * 13, 54, 8, 10, 0, 0, 7); x.fill(); } for (const k of [-9, 0, 9]) x.fillRect(62 + k, 84, 4, 14);
  add(g, geo.lathe([[0.0, -0.05], [0.026, -0.048], [0.029, -0.03], [0.029, 0.012], [0.022, 0.028], [0.01, 0.038], [0.009, 0.062], [0.013, 0.064], [0.013, 0.072], [0.0, 0.072]], 24), m);
  add(g, new THREE.CylinderGeometry(0.0296, 0.0296, 0.036, 24, 1, true, -0.75, 1.5), noOutline(toon('#ffffff', { map: tex(c) })), [0, -0.012, 0], { cast: false }); return g;
}
export function buildDrops(parent, n = 5) { const m = noOutline(toon('#58e04a', { emissive: '#58e04a', emissiveIntensity: 0.8 })), D = [...Array(n)].map(() => add(parent, SPH, m, [0, -9, 0], { scale: [0.0075, 0.013, 0.0075], cast: false })); return D; }
export function buildPuff(parent, col = '#7af060', n = 7) {  // a small green cloud with bad intentions
  const g = group(parent), m = noOutline(toon(col, { transparent: true, opacity: 0.5, emissive: col, emissiveIntensity: 0.4 })), B = [...Array(n)].map(() => add(g, SPH, m, [0, 0, 0], { cast: false }));
  return { g, at(p, u) { g.visible = u > 0 && u < 1; if (!g.visible) return; g.position.set(...p); m.opacity = 0.55 * (1 - u) ** 0.8; B.forEach((b, i) => { const a = i * 2.4, k = 0.3 + 0.7 * ((i * 0.37) % 1), s = (0.012 + 0.02 * k) * (0.5 + 1.1 * u); b.position.set(Math.cos(a) * 0.035 * u * (1 + k), 0.02 + 0.17 * u * k, Math.sin(a) * 0.03 * u); b.scale.setScalar(s); }); } };
}

// ---------------------------------------------------------------- the numbers
export function buildCard(c, n, z, y = 0.3, s = 0.25) {      // hung round the neck on a ribbon
  const cv = makeCanvas(256, 256), x = cv.getContext('2d'); x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 256, 256); x.strokeStyle = '#1a1410'; x.lineWidth = 12; x.strokeRect(12, 12, 232, 232); x.fillStyle = '#1a1410'; x.font = '800 220px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), 128, 142);
  const g = joint(c.parts.chest, 'card', 0, y, z), m = toon('#fffaf0'); add(g, rbox(s, s, 0.012, 0.006), m); add(g, plane(s * 0.97, s * 0.97), noOutline(toon('#ffffff', { map: tex(cv), emissive: '#ffffff', emissiveIntensity: 0.12 })), [0, 0, 0.0075], { cast: false });
  for (const k of [-1, 1]) { const a = new THREE.Vector3(k * s * 0.42, s * 0.48, 0), b = new THREE.Vector3(k * 0.075, 0.58 - y, 0.05 - z), d = b.clone().sub(a), r = add(g, geo.cyl(0.006, 0.006, d.length(), 6), toon('#c83038'), a.clone().add(b).multiplyScalar(0.5).toArray(), { cast: false }); r.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); }
  return g;
}

// ---------------------------------------------------------------- costumes
const gloveM = () => toon('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.1 });
export function whiteGloves(c, K = 1.32) {                  // both hands, with real fingers and a cuff
  const m = gloveM(); c.hands = {}; for (const s of ['L', 'R']) { const a = c.parts['arm' + s]; c.hands[s] = addHand(a.hand, m, K); add(a.wrist, geo.cyl(0.058, 0.05, 0.12, 20), m, [0, 0.022, 0]); } return c;
}
export function bareHands(c, skin, K = 1.24) { const m = toon(skin); c.hands = {}; for (const s of ['L', 'R']) c.hands[s] = addHand(c.parts['arm' + s].hand, m, K); return c; }
export function dressPym(c) {                               // white whiskers, gold lapels, a sash, a man who has just had an idea
  const h = c.parts.headJ, ch = c.parts.chest, w = toon('#f4f0e6'), gd = toon('#e2b440'); for (const s of [-1, 1]) { add(h, SPH, w, [s * 0.088, 0.055, 0.02], { rot: [0.1, 0, s * 0.2], scale: [0.022, 0.056, 0.036] }); add(h, SPH, w, [s * 0.078, 0.015, 0.05], { rot: [0.2, 0, s * 0.5], scale: [0.024, 0.036, 0.03] }); add(h, SPH, noOutline(toon('#f08a72', { transparent: true, opacity: 0.55 })), [s * 0.056, 0.058, 0.0885], { scale: [0.018, 0.012, 0.006], cast: false }); add(ch, SPH, gd, [s * 0.062, 0.47, 0.105], { rot: [0.12, 0, s * -0.32], scale: [0.027, 0.115, 0.018] }); }
  add(h, SPH, toon('#ee9a80', { outlineScale: 0.4 }), [0, 0.074, 0.107], { scale: [0.0185, 0.0195, 0.017] }); add(h, geo.torus(0.029, 0.0036), gd, [0.032, 0.1, 0.104], { rot: [0, 0.24, 0], cast: false });
  add(ch, geo.torus(0.232, 0.024), toon('#c8a23c'), [0, 0.21, 0], { rot: [PI / 2, 0, 0], scale: [1, 0.72, 1.7] });
}
export function dressButler(c) { addTailcoat(c); }
export function dressColonel(c) {                           // scarlet, brass buttons, epaulettes, a moustache with a rank of its own
  const h = c.parts.headJ, ch = c.parts.chest, gd = toon('#ecc03e'), w = toon('#f4f1ea');
  for (const s of [-1, 1]) {
    const e = group(ch, [s * 0.198, 0.522, 0]); add(e, SPH, gd, [0, 0, 0], { scale: [0.074, 0.021, 0.066] }); for (let i = 0; i < 9; i++) { const a = -1.5 + i * 0.375; add(e, geo.capsule(0.0068, 0.032), gd, [s * 0.064 * Math.cos(a), -0.028, 0.058 * Math.sin(a)], { cast: false }); }
    add(h, SPH, w, [s * 0.034, 0.048, 0.106], { rot: [0, s * 0.35, -s * 0.42], scale: [0.043, 0.019, 0.017] }); add(h, SPH, w, [s * 0.075, 0.053, 0.084], { rot: [0, s * 0.7, s * 0.55], scale: [0.026, 0.0125, 0.0125] });
    add(h, SPH, w, [s * 0.034, 0.128, 0.0985], { rot: [0, s * 0.3, s * 0.18], scale: [0.0215, 0.0085, 0.0085] }); for (let i = 0; i < 5; i++) add(ch, SPH, gd, [s * (0.046 + 0.005 * i), 0.45 - i * 0.075, 0.121 + [0, 0.012, 0.028, 0.04, 0.045][i]], { scale: [0.0125, 0.0125, 0.007], cast: false });
  }
  add(h, SPH, toon('#e88a72', { outlineScale: 0.4 }), [0, 0.074, 0.108], { scale: [0.0185, 0.02, 0.018] }); add(ch, geo.torus(0.079, 0.026), gd, [0, 0.583, 0.008], { rot: [PI / 2 - 0.25, 0, 0] });
  ['#2a4a9a', '#2a8a5a', '#8a3a9a'].forEach((k, i) => { add(ch, rbox(0.026, 0.036, 0.008, 0.003), toon(k), [0.088 + i * 0.03, 0.4, 0.13 - i * 0.012]); add(ch, SPH, gd, [0.088 + i * 0.03, 0.367, 0.136 - i * 0.012], { scale: [0.0155, 0.0155, 0.007] }); });
}
export function ladyHat(c, col, band, plume) {              // a hat you can see from the road
  const j = joint(c.parts.headJ, 'ladyhat', 0, 0.185, -0.012), m = toon(col); j.rotation.set(-0.12, 0, 0.12); add(j, geo.cyl(0.23, 0.235, 0.014, 48), m, [0, 0, 0], { scale: [1, 1, 0.92] }); add(j, geo.cyl(0.092, 0.108, 0.1, 32), m, [0, 0.055, 0]); add(j, geo.cyl(0.11, 0.111, 0.034, 32), toon(band), [0, 0.024, 0]);
  const p = toon(plume); for (const [x, y, z, r, k] of [[0.1, 0.13, 0.02, -0.55, 1], [0.13, 0.09, -0.02, -0.95, 0.9], [0.065, 0.16, -0.03, -0.2, 0.95]]) add(j, SPH, p, [x, y, z], { rot: [0, 0, r], scale: [0.032 * k, 0.115 * k, 0.02] }); return j;
}
export function topKnot(c, col) {                          // hair that has been told to stay up there
  const m = toon(col), h = c.parts.headJ; add(h, SPH, m, [0, 0.262, -0.012], { scale: [0.052, 0.048, 0.05] }); add(h, geo.torus(0.03, 0.0085), toon('#f0c450'), [0, 0.222, -0.012], { rot: [PI / 2, 0, 0], cast: false });
  for (const s of [-1, 1]) { add(h, SPH, m, [s * 0.098, 0.115, 0.022], { rot: [0, 0, s * -0.1], scale: [0.02, 0.046, 0.024] }); add(h, SPH, m, [s * 0.1, 0.062, 0.03], { scale: [0.015, 0.02, 0.016] }); add(h, SPH, m, [s * 0.046, 0.182, 0.066], { rot: [0, 0, s * -0.55], scale: [0.05, 0.022, 0.028] }); }
}
export function buildSweat(c) {                             // one drop at a time, down the side of a red face; and a few that jump
  const h = c.parts.headJ, m = noOutline(toon('#d8f2ff', { emissive: '#9fd8ff', emissiveIntensity: 0.5 })), D = [-1, 1, 1].map((s, i) => ({ s, i, o: add(h, SPH, m, [0, 0, 0], { cast: false }) }));
  return (t, k) => D.forEach(({ s, i, o }) => { const u = ((t * 0.62 + i * 0.37) % 1 + 1) % 1; o.visible = k > 0.02; const a = 0.62 + 0.16 * i, y = 0.17 - 0.105 * u * u; o.position.set(s * 0.101 * Math.sin(a + 0.25 * u), y, 0.101 * Math.cos(a + 0.25 * u) + 0.004); const q = k * Math.min(1, u * 6) * Math.min(1, (1 - u) * 6); o.scale.set(0.0105 * q + 1e-4, 0.0165 * q + 1e-4, 0.0085 * q + 1e-4); });
}
export function dressLady(c, col) { const g = addGown(c, col); return g; }
export function pearls(c, col = '#fbf8ee') { const m = toon(col); for (let i = 0; i < 13; i++) { const a = (i / 12 - 0.5) * 2.5; add(c.parts.chest, SPH, m, [0.088 * Math.sin(a), 0.545 - 0.055 * Math.cos(a), 0.05 + 0.078 * Math.cos(a)], { scale: [0.0125, 0.0125, 0.0125], cast: false }); } }
export function goatee(c, col) { const m = toon(col), h = c.parts.headJ; add(h, SPH, m, [0, -0.018, 0.092], { rot: [0.25, 0, 0], scale: [0.021, 0.032, 0.018] }); for (const s of [-1, 1]) add(h, SPH, m, [s * 0.019, 0.047, 0.108], { rot: [0, s * 0.3, -s * 0.3], scale: [0.022, 0.0075, 0.008] }); }
export function bowTie(c, col) { const m = toon(col), ch = c.parts.chest; for (const s of [-1, 1]) add(ch, SPH, m, [s * 0.03, 0.535, 0.118], { rot: [0, 0, s * 0.35], scale: [0.032, 0.02, 0.012] }); add(ch, SPH, m, [0, 0.535, 0.124], { scale: [0.0125, 0.0125, 0.0125] }); }
