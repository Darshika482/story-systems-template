// Beat Holmes, case 05 (The Night Train): the sleeper train to the coast. The carriage corridor (wood panels, brass
// lamps, doors 1 to 3, a glazed door at each end), the compartments, the dining car, the viaduct and the tunnel at
// night, and the platform at dawn. Primitives and canvas only.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, rng } from '../../src/toon.js';
import { geo, deg, joint } from '../../src/rig.js';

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

export const EMERALD = '#1fa860';
const brass = toon('#d2a640');
const darkWood = toon('#5a3420');

// ------------------------------------------------------------------ textures
export function panelTexture(a = '#8a5232', b = '#7a4628') {     // varnished panelling: tall panels with a darker frame
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = b; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2; i++) { x.fillStyle = a; x.fillRect(i * 128 + 14, 14, 100, 228); x.fillStyle = 'rgba(255,230,190,0.08)'; x.fillRect(i * 128 + 14, 14, 100, 8); x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect(i * 128 + 14, 234, 100, 8); }
  for (let i = 0; i < 30; i++) { x.fillStyle = 'rgba(60,30,10,0.08)'; x.fillRect((i * 53) % 256, 0, 2, 256); }
  return c;
}
export function carpetTexture(a = '#7a1e2a', b = '#6a1824') {
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  x.fillStyle = a; x.fillRect(0, 0, 128, 128);
  x.fillStyle = b; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(i * 32 + 16, j * 32 + 4); x.lineTo(i * 32 + 28, j * 32 + 16); x.lineTo(i * 32 + 16, j * 32 + 28); x.lineTo(i * 32 + 4, j * 32 + 16); x.fill(); }
  x.fillStyle = '#c8a050'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) x.fillRect(i * 32 + 15, j * 32 + 15, 2, 2);
  return c;
}
export function plushTexture(a, b) {     // seat plush: soft vertical stripes
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  x.fillStyle = a; x.fillRect(0, 0, 128, 128);
  x.fillStyle = b; for (let i = 0; i < 8; i++) x.fillRect(i * 16, 0, 6, 128);
  return c;
}
// The view out of a window at night: a dark sky, black hills, a few cottage lights. It scrolls past (offset.x).
function nightViewTexture(seed = 3) {
  const c = makeCanvas(1024, 256), x = c.getContext('2d'), r = rng(seed);
  const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0e1c3c'); gr.addColorStop(0.7, '#2a4470'); gr.addColorStop(1, '#16243e');
  x.fillStyle = gr; x.fillRect(0, 0, 1024, 256);
  x.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 60; i++) x.fillRect(r() * 1024, r() * 110, 2, 2);
  x.fillStyle = '#0a1220'; x.beginPath(); x.moveTo(0, 256);
  for (let i = 0; i <= 32; i++) x.lineTo(i * 32, 150 + 40 * Math.sin(i * 0.7) + 16 * Math.sin(i * 1.9)); x.lineTo(1024, 256); x.fill();
  x.fillStyle = '#ffd27a'; for (let i = 0; i < 9; i++) { const px = r() * 1024, py = 190 + r() * 40; x.fillRect(px, py, 5, 4); }
  x.fillStyle = '#1a2a1a'; for (let i = 0; i < 40; i++) { const px = r() * 1024; x.beginPath(); x.ellipse(px, 236, 10 + r() * 14, 18 + r() * 12, 0, 0, 7); x.fill(); }   // trackside bushes
  return c;
}
function stoneTexture(a = '#7a7468', b = '#6a645a') {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = b; x.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let col = 0; col < 5; col++) { x.fillStyle = (row + col) % 3 ? a : '#837d70'; x.fillRect(col * 52 - (row % 2) * 26 + 2, row * 32 + 2, 48, 28); }
  return c;
}
export function signTexture(text, bg = '#1e2a4a', fg = '#f4efe0', w = 512, h = 128, size = 70) {
  const c = makeCanvas(w, h), x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, w, h);
  x.strokeStyle = fg; x.lineWidth = 6; x.strokeRect(8, 8, w - 16, h - 16);
  x.fillStyle = fg; x.font = `800 ${size}px Poppins`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, w / 2, h / 2 + 4);
  return c;
}
function stripeTexture(a = '#f4efe0', b = '#c8343c') {     // the hat box: candy stripes
  const c = makeCanvas(256, 64), x = c.getContext('2d');
  x.fillStyle = a; x.fillRect(0, 0, 256, 64); x.fillStyle = b; for (let i = 0; i < 8; i++) x.fillRect(i * 32, 0, 14, 64);
  return c;
}

const VIEWS = [];      // every scrolling night-view texture, so film.js can move them all together
function viewMat(seed) { const t = tex(nightViewTexture(seed), [1, 1]); t.wrapS = THREE.RepeatWrapping; VIEWS.push(t); return noOutline(toon('#ffffff', { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.55 })); }
export function scrollViews(t, speed = 0.09, dark = false) { for (const v of VIEWS) { v.offset.x = (t * speed) % 1; } VIEW_DIM.forEach((m) => { m.visible = dark; }); }
const VIEW_DIM = [];   // black cards in front of the views for the tunnel
export function viewPane(g, pos, rotY, w, h, seed) {
  const p = group(g, pos, rotY);
  add(p, plane(w, h), viewMat(seed), [0, 0, 0], { cast: false, receive: false });
  const blk = add(p, plane(w, h), noOutline(toon('#050608')), [0, 0, 0.004], { cast: false, receive: false }); blk.visible = false; VIEW_DIM.push(blk);
  return p;
}

// ------------------------------------------------------------------ lamps
// A brass ceiling lamp with a frosted globe. Lamps register their globe material so film.js can switch them off.
const LAMP_MATS = [];
export function setLamps(on) { for (const m of LAMP_MATS) { m.emissiveIntensity = on ? 1.6 : 0; m.color.set(on ? '#fff2d0' : '#3a3630'); } }
export function ceilingLamp(g, pos) {
  const l = group(g, pos);
  add(l, geo.cyl(0.07, 0.09, 0.03, 18), brass, [0, -0.015, 0]);
  const m = noOutline(toon('#fff2d0', { emissive: '#ffd890', emissiveIntensity: 1.6 })); LAMP_MATS.push(m);
  add(l, SPH, m, [0, -0.08, 0], { scale: [0.085, 0.06, 0.085], cast: false });
  return l;
}

// ------------------------------------------------------------------ the corridor
// Local frame: the corridor runs along +z from the near end door (z = 0, to the next carriage) to the far end door
// (z = L). The outer wall with the windows is at x = -WD/2; the compartment wall with doors 1, 2, 3 at x = +WD/2.
export function buildCorridor(parent, at) {
  const L = 12, WD = 1.2, HH = 2.3;
  const g = group(parent, at);
  const set = group(g);                 // everything that sways
  const panelM = toon('#ffffff', { map: tex(panelTexture(), [L / 1.2, 1]) });
  const panelS = toon('#ffffff', { map: tex(panelTexture(), [1, 1]) });
  add(set, plane(WD, L), noOutline(toon('#ffffff', { map: tex(carpetTexture(), [2, 20]) })), [0, 0.005, L / 2], { rot: FLAT, cast: false });
  add(set, plane(WD + 0.2, L), noOutline(toon('#efe4c8')), [0, HH, L / 2], { rot: [Math.PI / 2, 0, 0], cast: false });
  // the outer wall: panelling below, windows, panelling above
  const win = [1.4, 3.9, 6.4, 8.9];
  const ox = -WD / 2;
  add(set, rbox(0.1, 0.92, L, 0.01), panelM, [ox - 0.05, 0.46, L / 2]);
  add(set, rbox(0.1, HH - 1.72, L, 0.01), panelM, [ox - 0.05, (HH + 1.72) / 2, L / 2]);
  let z0 = 0;
  for (const wz of [...win, L + 1.0]) { const z1 = wz - 0.8; if (z1 > z0) add(set, rbox(0.1, 0.8, Math.min(z1, L) - z0, 0.01), panelM, [ox - 0.05, 1.32, (z0 + Math.min(z1, L)) / 2]); z0 = wz + 0.8; }
  for (const wz of win) {
    add(set, rbox(0.06, 0.06, 1.64, 0.01), brass, [ox + 0.02, 0.92, wz]);
    add(set, rbox(0.06, 0.06, 1.64, 0.01), darkWood, [ox + 0.02, 1.72, wz]);
    viewPane(set, [ox - 0.12, 1.32, wz], Math.PI / 2, 1.6, 0.8, 3 + wz);
  }
  add(set, geo.cyl(0.015, 0.015, L - 0.4, 8), brass, [ox + 0.07, 1.02, L / 2], { rot: [Math.PI / 2, 0, 0] });   // the hand rail
  // the compartment wall: panelling, and three sliding doors with glass
  const ix = WD / 2;
  const DOORS = [3.0, 5.6, 8.2];
  add(set, rbox(0.1, HH, L, 0.01), panelM, [ix + 0.05, HH / 2, L / 2]);
  const doors = DOORS.map((dz, i) => {
    const d = group(set, [ix - 0.005, 0, dz]);
    add(d, rbox(0.02, 2.06, 0.82, 0.01), toon('#2a1810'), [0.0, 1.03, 0]);                  // the dark opening behind
    const leaf = group(d);
    add(leaf, rbox(0.05, 2.0, 0.76, 0.02), panelS, [-0.03, 1.0, 0]);
    add(leaf, plane(0.5, 0.62), noOutline(toon('#f4dca8', { emissive: '#e8b868', emissiveIntensity: 0.5 })), [-0.06, 1.5, 0], { rot: [0, -Math.PI / 2, 0], cast: false });   // the glass, a lit blind behind
    add(leaf, rbox(0.03, 0.66, 0.04, 0.01), brass, [-0.06, 1.5, -0.27]); add(leaf, rbox(0.03, 0.66, 0.04, 0.01), brass, [-0.06, 1.5, 0.27]);
    add(leaf, rbox(0.04, 0.12, 0.03, 0.01), brass, [-0.07, 1.0, -0.3]);
    add(leaf, plane(0.16, 0.16), noOutline(toon('#ffffff', { map: tex(signTexture(String(i + 1), '#d2a640', '#2a1810', 128, 128, 90)) })), [-0.06, 1.95, 0], { rot: [0, -Math.PI / 2, 0], cast: false });
    return { g: d, leaf, z: dz };
  });
  // the end walls, each with a glazed door; the far one shows the next carriage's lamp, the near one Holmes's carriage
  const endWall = (z, rotY) => {
    const e = group(set, [0, 0, z], rotY);
    add(e, rbox(WD + 0.2, HH, 0.1, 0.01), panelS, [0, HH / 2, 0]);
    const dg = group(e, [0, 0, 0.06]);
    add(dg, rbox(0.72, 2.02, 0.04, 0.02), toon('#6a3a22'), [0, 1.01, 0]);
    add(dg, plane(0.44, 0.6), noOutline(toon('#1a2236', { emissive: '#2a3a5a', emissiveIntensity: 0.3 })), [0, 1.5, 0.022], { cast: false });
    add(dg, geo.torus(0.024, 0.008), brass, [0.26, 1.02, 0.04]);
    add(dg, plane(0.3, 0.075), noOutline(toon('#ffffff', { map: tex(signTexture('PRIVATE', '#2a1810', '#d2a640', 256, 64, 40)) })), [0, 1.9, 0.024], { cast: false });
    return e;
  };
  endWall(0, 0); endWall(L, Math.PI);
  const LAMPS = [1.5, 4.3, 7.0, 9.7, 11.5];
  for (const lz of LAMPS) ceilingLamp(set, [0, HH, lz]);
  return { g, set, L, WD, HH, doors, DOORS, LAMPS };
}

// ------------------------------------------------------------------ a compartment
// Local frame: x along the train (-1..1), the corridor door in the wall at z = 0, the outer window in the wall at
// z = D. Two benches face each other across the floor: the "left" one at x = +0.72 (faces -x), the "right" one at
// x = -0.72 (faces +x). Luggage racks above each bench.
export function buildCompartment(parent, at, { plush = ['#2f5a4a', '#284e40'], label = '1' } = {}) {
  const W = 2.0, D = 2.1, HH = 2.3;
  const g = group(parent, at);
  const panelS = toon('#ffffff', { map: tex(panelTexture('#8e5636', '#7c482a'), [2, 1]) });
  add(g, plane(W, D), noOutline(toon('#ffffff', { map: tex(carpetTexture('#3a2a4a', '#32243f'), [3, 3]) })), [0, 0.005, D / 2], { rot: FLAT, cast: false });
  add(g, plane(W, D), noOutline(toon('#efe4c8')), [0, HH, D / 2], { rot: [Math.PI / 2, 0, 0], cast: false });
  for (const s of [-1, 1]) add(g, rbox(0.1, HH, D, 0.01), panelS, [s * (W / 2 + 0.05), HH / 2, D / 2]);
  // the door wall, a sliding door with its blind
  add(g, rbox(W, HH, 0.1, 0.01), panelS, [0, HH / 2, -0.05]);
  add(g, rbox(0.76, 2.0, 0.04, 0.02), panelS, [0.45, 1.0, 0.01]);
  add(g, plane(0.5, 0.62), noOutline(toon('#e9d8b0')), [0.45, 1.5, 0.035], { cast: false });
  add(g, plane(0.16, 0.16), noOutline(toon('#ffffff', { map: tex(signTexture(label, '#d2a640', '#2a1810', 128, 128, 90)) })), [0.45, 1.95, 0.035], { cast: false });
  // the window wall: the window, its blind half down, a fold-down table
  const wall = group(g, [0, 0, D]);
  add(wall, rbox(W, 0.95, 0.1, 0.01), panelS, [0, 0.475, 0.05]);
  add(wall, rbox(W, HH - 1.85, 0.1, 0.01), panelS, [0, (HH + 1.85) / 2, 0.05]);
  for (const s of [-1, 1]) add(wall, rbox(0.3, 0.9, 0.1, 0.01), panelS, [s * 0.85, 1.4, 0.05]);
  viewPane(wall, [0, 1.4, 0.14], Math.PI, 1.4, 0.9, 7 + +label);
  const blind = add(wall, rbox(1.42, 0.36, 0.015, 0.005), toon('#c8a868'), [0, 1.67, 0.0]);
  add(wall, geo.cyl(0.02, 0.02, 1.46, 10), brass, [0, 1.86, 0.0], { rot: [0, 0, Math.PI / 2] });
  add(wall, rbox(0.7, 0.04, 0.3, 0.01), darkWood, [0, 0.8, -0.15]);
  // the benches
  const plushM = toon('#ffffff', { map: tex(plushTexture(...plush), [3, 2]) });
  for (const s of [-1, 1]) {
    const b = group(g, [s * 0.72, 0, D / 2 + 0.05]);
    add(b, rbox(0.55, 0.42, 1.75, 0.03), darkWood, [0, 0.21, 0]);
    add(b, rbox(0.56, 0.12, 1.75, 0.05), plushM, [0, 0.47, 0]);
    add(b, rbox(0.14, 0.62, 1.75, 0.06), plushM, [s * 0.26, 0.82, 0]);
    add(b, rbox(0.1, 0.12, 1.75, 0.04), plushM, [s * 0.26, 1.18, 0]);
    // the luggage rack: brass rails and a net
    add(b, rbox(0.36, 0.02, 1.7, 0.005), noOutline(toon('#a88a50', { transparent: true, opacity: 0.6 })), [s * 0.12, 1.78, 0], { cast: false });
    for (const dx of [-0.06, 0.3]) add(b, geo.cyl(0.012, 0.012, 1.7, 8), brass, [s * dx, 1.8, 0], { rot: [Math.PI / 2, 0, 0] });
    // a picture above the seat back
    add(b, rbox(0.02, 0.3, 0.5, 0.01), brass, [s * 0.31, 1.5, 0]);
    add(b, plane(0.46, 0.26), noOutline(toon('#6a8aa8')), [s * 0.3, 1.5, 0], { rot: [0, -s * Math.PI / 2, 0], cast: false });
  }
  ceilingLamp(g, [0, HH, D / 2]);
  return { g, W, D, HH, blind, SEAT_Y: 0.53, BENCH_X: 0.72, RACK: (s, z) => [s * 0.78, 1.8, z] };
}

// ------------------------------------------------------------------ the dining car (the hook)
// Local frame: Holmes's seat at z ~ 2.0 facing -z; the table between him and the camera; the window on his right
// (x = -W/2), panelling and a mirror behind him.
export function buildDiner(parent, at) {
  const W = 2.6, D = 2.8, HH = 2.4;
  const g = group(parent, at);
  const panelS = toon('#ffffff', { map: tex(panelTexture('#7a4228', '#6a3820'), [3, 1]) });
  add(g, plane(W, D + 1), noOutline(toon('#ffffff', { map: tex(carpetTexture('#2a3a5a', '#23324e'), [4, 4]) })), [0, 0.005, D / 2 - 0.5], { rot: FLAT, cast: false });
  add(g, rbox(W, HH, 0.1, 0.01), panelS, [0, HH / 2, D + 0.05]);
  add(g, rbox(0.1, HH, D + 1, 0.01), panelS, [W / 2 + 0.05, HH / 2, D / 2 - 0.5]);
  // the window wall at x = -W/2: panelling round a wide window on the night
  const ww = group(g, [-W / 2, 0, 0]);
  add(ww, rbox(0.1, 0.95, D + 1, 0.01), panelS, [-0.05, 0.475, D / 2 - 0.5]);
  add(ww, rbox(0.1, HH - 1.95, D + 1, 0.01), panelS, [-0.05, (HH + 1.95) / 2, D / 2 - 0.5]);
  add(ww, rbox(0.1, 1.0, 0.5, 0.01), panelS, [-0.05, 1.45, D - 0.0]);
  add(ww, rbox(0.1, 1.0, 0.8, 0.01), panelS, [-0.05, 1.45, -0.1]);
  viewPane(ww, [-0.14, 1.45, 1.3], Math.PI / 2, 2.0, 1.0, 21);
  // a mirror behind Holmes, brass sconces
  add(g, rbox(0.9, 0.6, 0.03, 0.01), brass, [-0.2, 1.65, D - 0.01]);
  add(g, plane(0.82, 0.52), noOutline(toon('#8aa0b4', { emissive: '#6a7a8a', emissiveIntensity: 0.2 })), [-0.2, 1.65, D - 0.03], { rot: [0, Math.PI, 0], cast: false });
  // the table: white cloth, a little lamp with a red shade, the tea
  const tb = group(g, [-0.65, 0, 1.35]);
  add(tb, rbox(1.1, 0.05, 0.8, 0.01), toon('#f7f3ea'), [0, 0.74, 0]);
  add(tb, rbox(1.12, 0.2, 0.82, 0.01), toon('#f7f3ea'), [0, 0.64, 0]);
  add(tb, geo.cyl(0.04, 0.06, 0.66, 12), darkWood, [0, 0.33, 0]);
  const lamp = group(tb, [-0.38, 0.765, 0.18]);
  add(lamp, geo.cyl(0.012, 0.035, 0.22, 10), brass, [0, 0.11, 0]);
  add(lamp, geo.cyl(0.06, 0.11, 0.12, 18, true), noOutline(toon('#c83a2a', { emissive: '#ff6a3a', emissiveIntensity: 0.6, side: THREE.DoubleSide })), [0, 0.26, 0]);
  // the seat he sits on, and the empty one facing it (near the camera, out of shot)
  for (const z of [2.1]) {
    const s = group(g, [-0.65, 0, z]);
    add(s, rbox(1.1, 0.45, 0.5, 0.03), darkWood, [0, 0.225, 0]);
    add(s, rbox(1.1, 0.12, 0.5, 0.05), toon('#2a4a7a'), [0, 0.5, 0]);
    add(s, rbox(1.1, 0.7, 0.12, 0.05), toon('#2a4a7a'), [0, 0.85, z > 1 ? 0.24 : -0.24]);
  }
  ceilingLamp(g, [-0.6, HH, 1.35]);
  return { g, W, D, HH, TABLE: [at[0] - 0.65, at[1] + 0.765, at[2] + 1.35], SEAT: [at[0] - 0.65, 0, at[2] + 2.05] };
}

// ------------------------------------------------------------------ the train, outside
// A coach: maroon sides, a cream band with lit windows, a grey roof, bogies. Length along x, centred, floor at y 0.
export function buildCoach(parent, { len = 7.2, lit = true } = {}) {
  const g = group(parent);
  const body = toon('#6a1e26'), cream = toon('#efe2c4');
  add(g, rbox(len, 1.1, 2.6, 0.06), body, [0, 0.85, 0]);
  add(g, rbox(len, 0.9, 2.62, 0.04), cream, [0, 1.85, 0]);
  add(g, rbox(len, 0.3, 2.6, 0.06), body, [0, 2.45, 0]);
  add(g, rbox(len + 0.1, 0.3, 2.5, 0.12), toon('#5a5c60'), [0, 2.7, 0]);
  const winM = lit ? noOutline(toon('#ffd88a', { emissive: '#ffc060', emissiveIntensity: 1.4 })) : noOutline(toon('#2a3448'));
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) add(g, plane(0.6, 0.55), winM, [-len / 2 + 0.6 + i * (len - 1.2) / 6, 1.87, s * 1.315], { rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false });
  for (const s of [-1, 1]) {
    const b = group(g, [s * (len / 2 - 1.2), 0, 0]);
    add(b, rbox(1.6, 0.25, 2.0, 0.04), toon('#1e1e22'), [0, 0.32, 0]);
    for (const dx of [-0.5, 0.5]) for (const dz of [-0.72, 0.72]) add(b, geo.cyl(0.24, 0.24, 0.08, 18), toon('#2a2a2e'), [dx, 0.24, dz], { rot: [Math.PI / 2, 0, 0] });
  }
  for (const s of [-1, 1]) add(g, rbox(0.3, 2.0, 1.8, 0.05), toon('#2a2a2e'), [s * (len / 2 + 0.1), 1.3, 0]);   // the gangway ends
  return g;
}
export function buildLoco(parent) {      // a dark green tank engine, running chimney-first toward +x
  const g = group(parent);
  const green = toon('#1f3a2c'), black = toon('#18181a'), red = toon('#a8282a');
  add(g, geo.cyl(0.75, 0.75, 4.2, 28), green, [0.4, 1.75, 0], { rot: [0, 0, Math.PI / 2] });
  add(g, geo.cyl(0.66, 0.66, 0.1, 28), black, [2.52, 1.75, 0], { rot: [0, 0, Math.PI / 2] });
  add(g, geo.cyl(0.2, 0.24, 0.6, 18), black, [2.0, 2.75, 0]);                                 // chimney
  add(g, geo.cyl(0.24, 0.24, 0.12, 18), black, [2.0, 3.05, 0]);
  add(g, SPH, brass, [0.6, 2.55, 0], { scale: [0.26, 0.3, 0.26] });                            // dome
  add(g, rbox(1.6, 2.2, 2.5, 0.06), green, [-2.2, 1.95, 0]);                                   // cab
  add(g, rbox(1.8, 0.14, 2.7, 0.05), black, [-2.2, 3.1, 0]);
  for (const s of [-1, 1]) add(g, plane(0.6, 0.6), noOutline(toon('#ffc870', { emissive: '#ff9a40', emissiveIntensity: 1.2 })), [-2.2, 2.3, s * 1.26], { rot: [0, s > 0 ? 0 : Math.PI, 0], cast: false });   // the firebox glow
  add(g, rbox(5.6, 0.3, 2.4, 0.04), black, [0, 0.75, 0]);
  add(g, rbox(0.12, 0.45, 2.5, 0.03), red, [2.75, 0.75, 0]);
  for (const s of [-1, 1]) add(g, SPH, noOutline(toon('#fff4c8', { emissive: '#ffe8a0', emissiveIntensity: 2.0 })), [2.84, 1.05, s * 0.85], { scale: [0.09, 0.09, 0.09], cast: false });   // the lamps
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) add(g, geo.cyl(0.55, 0.55, 0.1, 24), red, [1.4 - i * 1.25, 0.6, s * 1.15], { rot: [Math.PI / 2, 0, 0] });
  return g;
}

// The line at night: a stone viaduct across a valley running along x, a hillside with the tunnel mouth at x = TX.
export function buildNightLine(parent, at) {
  const g = group(parent, at);
  const stone = toon('#ffffff', { map: tex(stoneTexture('#6a6a72', '#5a5a64'), [4, 2]) });
  const VY = 0, FLOOR = -16, TX = 46;
  add(g, plane(600, 400), noOutline(toon('#1a2a24')), [0, FLOOR, 0], { rot: FLAT, cast: false });
  // the viaduct: a deck, parapets, piers and arches
  add(g, rbox(TX + 70, 0.8, 4.0, 0.04), stone, [(TX - 70) / 2, VY - 0.4, 0]);
  for (const s of [-1, 1]) add(g, rbox(TX + 70, 0.5, 0.3, 0.03), stone, [(TX - 70) / 2, VY + 0.25, s * 1.95]);
  for (let x = -66; x < TX - 6; x += 8) {
    add(g, rbox(1.6, -FLOOR - 0.8, 3.6, 0.04), stone, [x, (FLOOR + VY - 0.8) / 2, 0]);
    add(g, geo.torus(3.2, 0.6, Math.PI), stone, [x + 4, VY - 4.0, 0], { rot: [0, 0, 0], scale: [1, 1, 3.0] });
  }
  // rails
  for (const s of [-0.72, 0.72]) add(g, rbox(TX + 120, 0.08, 0.08, 0.01), toon('#9a9ea4'), [(TX - 70) / 2 + 25, VY + 0.04, s]);
  // the hill, with the tunnel mouth
  const hill = toon('#18261e');
  add(g, SPH, hill, [TX + 30, -6, 0], { scale: [34, 26, 40], cast: false });
  add(g, SPH, toon('#1e2e24'), [TX + 10, -14, -26], { scale: [30, 18, 16], cast: false });
  const portal = group(g, [TX, VY, 0]);
  add(portal, rbox(2.0, 6.5, 9.0, 0.05), stone, [0, 3.0, 0]);
  add(portal, new THREE.CircleGeometry(2.1, 32, 0, Math.PI), noOutline(toon('#020203')), [-1.02, 3.2, 0], { rot: [0, -Math.PI / 2, 0], cast: false });
  add(portal, plane(4.2, 3.2), noOutline(toon('#020203')), [-1.02, 1.6, 0], { rot: [0, -Math.PI / 2, 0], cast: false });
  add(portal, geo.torus(2.2, 0.22, Math.PI), stone, [-1.05, 3.2, 0], { rot: [0, Math.PI / 2, 0] });
  // far hills and trees on the valley floor
  const r = rng(9);
  for (let i = 0; i < 40; i++) { const tx = -90 + r() * 150, tz = (r() < 0.5 ? -1 : 1) * (10 + r() * 60); add(g, SPH, toon(r() < 0.5 ? '#16261c' : '#1c2e22'), [tx, FLOOR + 2.5, tz], { scale: [2.2, 3.4, 2.2], cast: false }); }
  for (let i = 0; i < 6; i++) add(g, SPH, toon('#121c26'), [-120 + i * 60, -20, -140], { scale: [60, 40, 30], cast: false });
  // the moon
  add(g, new THREE.CircleGeometry(9, 40), noOutline(toon('#fff6dc', { emissive: '#fff0c8', emissiveIntensity: 1.4 })), [-30, 60, -180], { cast: false, receive: false });
  return { g, TX, VY };
}

// ------------------------------------------------------------------ the platform at dawn
// Local frame: the platform edge runs along x at z = 0; the platform top at y = 0 extends to z = 5; the track bed
// in front at z < 0, rail tops at y = -0.85, so a coach's floor sits about level with the platform.
export function buildPlatform(parent, at) {
  const g = group(parent, at);
  const flags = toon('#ffffff', { map: tex(stoneTexture('#b8b0a0', '#a8a090'), [12, 2]) });
  add(g, rbox(60, 1.0, 5.0, 0.02), flags, [0, -0.5, 2.5]);
  add(g, rbox(60, 0.04, 0.35, 0.01), toon('#e8d27a'), [0, 0.01, 0.2]);                // the edge line
  add(g, plane(80, 8), noOutline(toon('#4a443c')), [0, -1.0, -3.0], { rot: FLAT, cast: false });
  for (const s of [-2.2, -0.8]) add(g, rbox(80, 0.1, 0.08, 0.01), toon('#9a9ea4'), [0, -0.9, s]);
  add(g, plane(120, 80), noOutline(toon('#7a8a6a')), [0, -1.05, 30], { rot: FLAT, cast: false });
  // the back wall and the canopy on iron posts
  add(g, rbox(60, 3.2, 0.3, 0.02), toon('#ffffff', { map: tex(stoneTexture('#c8b898', '#b8a888'), [10, 1]) }), [0, 1.6, 5.15]);
  const iron = toon('#2a4a3a');
  for (let x = -24; x <= 24; x += 6) { add(g, geo.cyl(0.07, 0.07, 3.6, 10), iron, [x, 1.8, 2.6]); add(g, rbox(0.12, 0.12, 2.6, 0.02), iron, [x, 3.5, 3.9]); }
  add(g, rbox(54, 0.12, 4.2, 0.03), toon('#8a3a2a'), [0, 3.7, 3.4], { rot: [-0.12, 0, 0] });
  // the station name, a bench, a lamp post, crates
  add(g, rbox(2.6, 0.62, 0.08, 0.02), iron, [-2.0, 2.6, 5.0]);
  add(g, plane(2.4, 0.5), noOutline(toon('#ffffff', { map: tex(signTexture('GULLHAVEN', '#f4efe0', '#1e2a4a', 512, 112, 68)) })), [-2.0, 2.6, 4.955], { rot: [0, Math.PI, 0], cast: false });
  const bench = group(g, [3.2, 0, 4.4]);
  add(bench, rbox(1.6, 0.06, 0.45, 0.02), toon('#8a5a36'), [0, 0.45, 0]); add(bench, rbox(1.6, 0.4, 0.06, 0.02), toon('#8a5a36'), [0, 0.7, 0.2]);
  for (const s of [-0.7, 0.7]) add(bench, rbox(0.06, 0.45, 0.4, 0.01), iron, [s, 0.22, 0]);
  const lp = group(g, [-6, 0, 1.2]);
  add(lp, geo.cyl(0.05, 0.07, 3.0, 10), iron, [0, 1.5, 0]);
  add(lp, rbox(0.3, 0.4, 0.3, 0.04), noOutline(toon('#fff0c8', { emissive: '#ffd890', emissiveIntensity: 0.6 })), [0, 3.15, 0]);
  for (const [x, z, s] of [[7.0, 4.2, 0.6], [7.7, 4.4, 0.5], [7.3, 3.7, 0.45]]) add(g, rbox(s, s, s, 0.02), toon('#a87a48'), [x, s / 2, z]);
  return { g };
}

// ------------------------------------------------------------------ props
export function buildHatBox(parent) {    // round, striped, with a lid that hinges open at the back
  const g = group(parent);
  const side = toon('#ffffff', { map: tex(stripeTexture(), [3, 1]) });
  add(g, geo.cyl(0.19, 0.19, 0.2, 28, true), toon('#ffffff', { map: tex(stripeTexture(), [3, 1]), side: THREE.DoubleSide }), [0, 0.1, 0]);
  add(g, geo.cyl(0.19, 0.19, 0.01, 28), toon('#f4efe0'), [0, 0.005, 0]);
  add(g, geo.cyl(0.18, 0.18, 0.005, 28), noOutline(toon('#5a2a6a')), [0, 0.02, 0], { cast: false });     // the purple lining
  const lidHinge = group(g, [0, 0.2, -0.19]);
  const lid = group(lidHinge, [0, 0, 0.19]);
  add(lid, geo.cyl(0.2, 0.2, 0.05, 28), side, [0, 0.02, 0]);
  add(lid, geo.cyl(0.2, 0.2, 0.01, 28), toon('#f4efe0'), [0, 0.048, 0]);
  add(lid, geo.torus(0.06, 0.008), toon('#c8343c'), [0, 0.06, 0], { rot: [Math.PI / 2, 0, 0] });
  return { g, lidHinge, open(k) { lidHinge.rotation.x = -k * deg(105); } };
}
export function buildBrooch(parent) {
  const g = group(parent);
  add(g, geo.torus(0.032, 0.008), brass, [0, 0, 0]);
  add(g, SPH, noOutline(toon(EMERALD, { emissive: '#2adc7a', emissiveIntensity: 0.6 })), [0, 0, 0.004], { scale: [0.028, 0.034, 0.018], cast: false });
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(g, SPH, toon('#f4f4f0'), [Math.cos(a) * 0.042, Math.sin(a) * 0.042, 0], { scale: [0.007, 0.007, 0.007] }); }
  return g;
}
export function buildJewelRoll(parent) {   // a velvet jewellery roll laid open on the seat: rings and a string of beads
  const g = group(parent);
  add(g, rbox(0.42, 0.015, 0.26, 0.005), toon('#7a2a5a'), [0, 0.008, 0]);
  add(g, geo.cyl(0.03, 0.03, 0.26, 12), toon('#7a2a5a'), [-0.22, 0.03, 0], { rot: [Math.PI / 2, 0, 0] });
  const gold = toon('#e2b84a');
  for (let i = 0; i < 4; i++) { add(g, geo.torus(0.022, 0.006), gold, [-0.1 + i * 0.08, 0.02, -0.05], { rot: [Math.PI / 2 - 0.3, 0, 0] }); add(g, SPH, noOutline(toon(['#d83a4a', '#3a6ad8', '#f4f4f0', '#d8a83a'][i])), [-0.1 + i * 0.08, 0.035, -0.028], { scale: [0.012, 0.012, 0.012], cast: false }); }
  for (let i = 0; i < 12; i++) add(g, SPH, toon('#f4f0e6'), [-0.14 + i * 0.025, 0.022, 0.06 + 0.02 * Math.sin(i * 0.8)], { scale: [0.01, 0.01, 0.01] });
  return g;
}
export function buildDoctorBag(parent) {
  const g = group(parent);
  const leather = toon('#1e1a1a');
  add(g, rbox(0.42, 0.24, 0.2, 0.05), leather, [0, 0.12, 0]);
  add(g, geo.cyl(0.1, 0.1, 0.42, 16, false), leather, [0, 0.24, 0], { rot: [0, 0, Math.PI / 2], scale: [1, 0.6, 1] });
  add(g, rbox(0.44, 0.02, 0.05, 0.005), brass, [0, 0.27, 0]);
  add(g, rbox(0.05, 0.04, 0.03, 0.005), brass, [0, 0.27, 0.03]);
  add(g, geo.torus(0.07, 0.012, Math.PI), leather, [0, 0.31, 0]);
  return g;
}
// The porter's hand lantern: a brass frame round a glass chimney, a flame inside, a handle on top. Hung from the
// hand: the handle is at the origin, the lantern below it.
export function buildLantern(parent) {
  const g = group(parent);
  add(g, geo.torus(0.05, 0.008, Math.PI), brass, [0, -0.04, 0]);
  add(g, geo.cyl(0.07, 0.06, 0.04, 16), brass, [0, -0.07, 0]);
  add(g, geo.cyl(0.055, 0.055, 0.16, 16, true), noOutline(toon('#fff4d8', { emissive: '#ffcf70', emissiveIntensity: 1.6, transparent: true, opacity: 0.85, side: THREE.DoubleSide })), [0, -0.17, 0], { cast: false });
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; add(g, rbox(0.012, 0.17, 0.012, 0.003), brass, [Math.cos(a) * 0.06, -0.17, Math.sin(a) * 0.06]); }
  const flame = group(g, [0, -0.18, 0]);
  add(flame, SPH, noOutline(toon('#ffb84a', { emissive: '#ff9a1a', emissiveIntensity: 3 })), [0, 0, 0], { scale: [0.018, 0.035, 0.018], cast: false });
  add(g, geo.cyl(0.075, 0.075, 0.03, 16), brass, [0, -0.265, 0]);
  return { g, flame, flameAt(v = new THREE.Vector3()) { flame.updateMatrixWorld(true); return flame.localToWorld(v.set(0, 0, 0)).toArray(); } };
}
export function buildKey(parent) {
  const g = group(parent);
  add(g, geo.torus(0.022, 0.006), brass, [0, 0, 0]);
  add(g, rbox(0.01, 0.09, 0.01, 0.003), brass, [0, -0.065, 0]);
  add(g, rbox(0.01, 0.014, 0.024, 0.003), brass, [0, -0.1, 0.012]);
  return g;
}
export { buildNewspaperFlat };
function buildNewspaperFlat(parent) {
  const g = group(parent);
  const c = makeCanvas(256, 180), x = c.getContext('2d');
  x.fillStyle = '#efe8d6'; x.fillRect(0, 0, 256, 180); x.fillStyle = '#2a2622'; x.font = '800 30px Poppins'; x.fillText('THE COURIER', 14, 36);
  for (let i = 0; i < 9; i++) x.fillRect(14 + (i % 3) * 80, 56 + Math.floor(i / 3) * 40, 70, 6);
  add(g, rbox(0.36, 0.012, 0.26, 0.004), toon('#ffffff', { map: tex(c) }), [0, 0, 0]);
  return g;
}

// ------------------------------------------------------------------ accessories
export function addFeather(c, col = '#e8c0d8') {        // a tall feather in the hair
  const j = joint(c.parts.headJ, 'feather', -0.07, 0.2, -0.03);
  add(j, SPH, toon(col), [0, 0.08, 0], { scale: [0.022, 0.1, 0.01], rot: [0, 0, 0.35] });
  add(j, SPH, toon('#d6a93c'), [0, 0, 0], { scale: [0.022, 0.022, 0.022] });
  return j;
}
export function addRings(c) {             // rings on every finger: a little band of gold and stones at each hand
  for (const s of ['L', 'R']) {
    const h = c.parts['arm' + s].hand ?? c.parts['arm' + s].wrist;
    for (let i = 0; i < 3; i++) add(h, SPH, noOutline(toon(['#e2b84a', '#d83a4a', '#3a6ad8'][i])), [(i - 1) * 0.018, -0.075, 0.024], { scale: [0.011, 0.011, 0.011], cast: false });
  }
}
export function addCardigan(c, col = '#7a6a4a') {        // buttons down the front of a shirt-style top
  const j = joint(c.parts.chest, 'buttons', 0, 0, 0);
  for (let i = 0; i < 4; i++) add(j, SPH, toon('#3a2a1a'), [0, 0.42 - i * 0.1, 0.122 + (i > 1 ? 0.01 : 0)], { scale: [0.012, 0.012, 0.006] });
  return j;
}
export function addPorterBadge(c) {
  const j = joint(c.parts.chest, 'badge', 0, 0, 0);
  for (let i = 0; i < 4; i++) add(j, SPH, brass, [0.05, 0.42 - i * 0.09, 0.122], { scale: [0.012, 0.012, 0.006] });
  for (let i = 0; i < 4; i++) add(j, SPH, brass, [-0.05, 0.42 - i * 0.09, 0.122], { scale: [0.012, 0.012, 0.006] });
  return j;
}
export { VIEWS };
