// Holmes vs. The Machine, round 4 (Two Sherlocks): the sitting room at 221B, on a wet morning.
// World frame: the floor is y = 0. The back wall is z = BACK (the fireplace on its left half, Iris on a little brass stand
// on the mantelpiece; the window, streaming with rain, over the desk on its right half). The door to the landing is in
// the left wall (x = -ROOM_X). The camera side (z > 0) is open.
// Props: the M file and its papers, Iris on her swivel stand, the desk drawer, the door, mud and shine for the boots,
// rain on a wet coat.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, rng, woodTexture } from '../../src/toon.js';
import { geo, deg } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const tex = (c, rep = [1, 1]) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const FLAT = [-Math.PI / 2, 0, 0];
const GLOW = (c = '#fff0c8', e = '#ffd890', k = 0.9) => noOutline(toon(c, { emissive: e, emissiveIntensity: k }));
const brass = toon('#c89a3c'), dark = toon('#2a1c14'), cream = toon('#e9e1cf');

export const ROOM_X = 3.6, BACK = -2.6, CEIL = 3.1;
export const DOOR_Z0 = 0.55, DOOR_Z1 = 1.5, DOOR_H = 2.15;
export const FIRE_X = -0.9, MANTEL_Y = 1.36;
export const IRIS_S = 1.9;
export const IRIS_P = [FIRE_X + 0.05, MANTEL_Y + 0.045 + 0.155 * IRIS_S, BACK + 0.32];          // the lens on her stand
export const DESK = [1.8, 0, BACK + 0.55];                                     // the desk's centre at the floor
export const DRAWER_Z = DESK[2] + 0.33;

// ---------------------------------------------------------------- textures
function wallpaperC() {
  const c = makeCanvas(256, 256), g = c.getContext('2d');
  g.fillStyle = '#3d5a4a'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 64) { g.fillStyle = '#365142'; g.fillRect(x + 28, 0, 8, 256); }
  g.fillStyle = 'rgba(200,180,120,0.22)';
  for (let y = 0; y < 256; y += 64) for (let x = 0; x < 256; x += 64) {
    const cx = x + 32 + ((y / 64) % 2) * 0, cy = y + 32;
    g.beginPath(); g.ellipse(cx, cy, 9, 15, 0, 0, Math.PI * 2); g.fill();
    for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 11, cy + 6, 5, 9, s * 0.6, 0, Math.PI * 2); g.fill(); }
  }
  return c;
}
function rugC() {
  const c = makeCanvas(512, 384), g = c.getContext('2d'), r = rng(5);
  g.fillStyle = '#7a2626'; g.fillRect(0, 0, 512, 384);
  g.strokeStyle = '#d8b26a'; g.lineWidth = 10; g.strokeRect(18, 18, 476, 348);
  g.strokeStyle = '#2a3a5a'; g.lineWidth = 22; g.strokeRect(40, 40, 432, 304);
  g.fillStyle = '#8e3030';
  for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(70 + r() * 372, 70 + r() * 244, 6 + r() * 10, 0, 7); g.fill(); }
  g.fillStyle = '#d8b26a';
  g.beginPath(); g.moveTo(256, 120); g.lineTo(330, 192); g.lineTo(256, 264); g.lineTo(182, 192); g.closePath(); g.fill();
  g.fillStyle = '#2a3a5a'; g.beginPath(); g.moveTo(256, 148); g.lineTo(302, 192); g.lineTo(256, 236); g.lineTo(210, 192); g.closePath(); g.fill();
  return c;
}
function rainC() {
  const c = makeCanvas(256, 512), g = c.getContext('2d'), r = rng(9);
  g.clearRect(0, 0, 256, 512);
  for (let i = 0; i < 70; i++) {
    const x = r() * 256, y = r() * 512, l = 20 + r() * 60;
    g.strokeStyle = `rgba(235,245,255,${0.25 + 0.35 * r()})`; g.lineWidth = 1.5 + r() * 1.5;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + l); g.stroke();
    g.fillStyle = 'rgba(240,248,255,0.55)'; g.beginPath(); g.arc(x + 2, y + l, 2.5, 0, 7); g.fill();
  }
  return c;
}
function streetC() {
  // the view out: the terrace across Baker Street in grey rain
  const c = makeCanvas(256, 320), g = c.getContext('2d');
  const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#9aa6b4'); gr.addColorStop(1, '#6e7884');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  g.fillStyle = '#5c5650'; g.fillRect(0, 70, 256, 250);
  for (let y = 90; y < 320; y += 80) for (let x = 14; x < 256; x += 60) {
    g.fillStyle = '#d8d0c0'; g.fillRect(x - 4, y - 4, 38, 58);
    g.fillStyle = (x + y) % 3 ? '#3a4048' : '#e8c47a'; g.fillRect(x, y, 30, 50);
  }
  g.fillStyle = 'rgba(160,172,186,0.45)'; g.fillRect(0, 0, 256, 320);
  return c;
}
function folderC() {
  const c = makeCanvas(256, 192), g = c.getContext('2d');
  g.fillStyle = '#d8b878'; g.fillRect(0, 0, 256, 192);
  g.strokeStyle = 'rgba(120,80,30,0.4)'; g.lineWidth = 3; g.strokeRect(10, 10, 236, 172);
  g.fillStyle = '#b8282e'; g.font = '700 120px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('M', 128, 100);
  g.strokeStyle = '#b8282e'; g.lineWidth = 6; g.beginPath(); g.arc(128, 100, 74, 0, 7); g.stroke();
  return c;
}
function paperC(seed) {
  const c = makeCanvas(128, 160), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#f4efe2'; g.fillRect(0, 0, 128, 160);
  g.fillStyle = 'rgba(40,40,50,0.55)';
  for (let y = 18; y < 150; y += 11) g.fillRect(12, y, 50 + r() * 54, 3);
  if (seed % 3 === 0) { g.strokeStyle = 'rgba(30,30,40,0.6)'; g.strokeRect(70, 20, 44, 50); g.fillRect(74, 24, 36, 42); }
  return c;
}

// ---------------------------------------------------------------- the room
export function buildRoom(scene) {
  const R = group(scene);
  const wp = toon('#ffffff', { map: tex(wallpaperC(), [5, 2.2]), outline: false });
  const W2 = ROOM_X * 2, D = 9.3;
  add(R, plane(W2 + 0.4, D), toon('#ffffff', { map: tex(woodTexture(8, '#5a3b26'), [6, 5]), outline: false }), [0, 0, BACK + D / 2], { rot: FLAT, cast: false });
  add(R, plane(4.4, 3.0), toon('#ffffff', { map: tex(rugC()), outline: false }), [-0.1, 0.006, 0.25], { rot: FLAT, cast: false });
  add(R, plane(W2, CEIL), wp, [0, CEIL / 2, BACK], { cast: false });
  add(R, plane(D, CEIL), wp, [ROOM_X, CEIL / 2, BACK + D / 2], { rot: [0, -Math.PI / 2, 0], cast: false });
  // the left wall, with the doorway cut in it
  const sh = new THREE.Shape();
  const zA = -(DOOR_Z0 - BACK) + D / 2, zB = -(DOOR_Z1 - BACK) + D / 2;     // in the wall's own x (it faces +x, so its x runs to -z)
  sh.moveTo(-D / 2, 0); sh.lineTo(zB, 0); sh.lineTo(zB, DOOR_H); sh.lineTo(zA, DOOR_H); sh.lineTo(zA, 0); sh.lineTo(D / 2, 0); sh.lineTo(D / 2, CEIL); sh.lineTo(-D / 2, CEIL); sh.closePath();
  const wpL = tex(wallpaperC(), [1 / 1.48, 1 / 1.41]);   // ShapeGeometry UVs are in metres
  add(R, new THREE.ShapeGeometry(sh), toon('#ffffff', { map: wpL, outline: false }), [-ROOM_X, 0, BACK + D / 2], { rot: [0, Math.PI / 2, 0], cast: false });
  add(R, plane(W2 + 0.4, D), toon('#d8ccb0', { outline: false, side: THREE.DoubleSide }), [0, CEIL, BACK + D / 2], { rot: [Math.PI / 2, 0, 0], cast: false });
  add(R, plane(W2, CEIL), toon('#ffffff', { map: tex(wallpaperC(), [5, 2.2]), outline: false }), [0, CEIL / 2, BACK + D], { rot: [0, Math.PI, 0], cast: false });
  // skirting and a picture rail
  for (const [p, r, w] of [[[0, 0.07, BACK + 0.02], 0, W2], [[ROOM_X - 0.02, 0.07, BACK + D / 2], -Math.PI / 2, D]]) {
    const s = add(R, rbox(w, 0.14, 0.04, 0.01), dark, p); s.rotation.y = r;
    const pr = add(R, rbox(w, 0.04, 0.03, 0.01), dark, [p[0], 2.45, p[2]]); pr.rotation.y = r;
  }
  for (const [z0, z1] of [[BACK, DOOR_Z0 - 0.06], [DOOR_Z1 + 0.06, BACK + D]]) {
    add(R, rbox(0.04, 0.14, z1 - z0, 0.01), dark, [-ROOM_X + 0.02, 0.07, (z0 + z1) / 2]);
    add(R, rbox(0.03, 0.04, z1 - z0, 0.01), dark, [-ROOM_X + 0.02, 2.45, (z0 + z1) / 2]);
  }

  // ---- the fireplace and the mantelpiece
  const fp = group(R, [FIRE_X, 0, BACK + 0.2]);
  add(fp, rbox(1.9, 1.3, 0.4), cream, [0, 0.65, 0]);
  add(fp, rbox(1.0, 0.82, 0.42), toon('#14100e'), [0, 0.43, 0.02]);
  add(fp, rbox(2.2, 0.09, 0.56), cream, [0, MANTEL_Y, 0.05]);
  add(fp, rbox(1.2, 0.05, 0.3), toon('#3a3430'), [0, 0.03, 0.36]);           // the hearth
  const fire = [];
  for (let i = 0; i < 6; i++) fire.push(add(fp, SPH, noOutline(toon('#ffb23e', { emissive: '#ff7a1a', emissiveIntensity: 1.2 })), [-0.3 + i * 0.12, 0.2, 0.12], { scale: [0.08, 0.14, 0.06], cast: false }));
  for (let i = 0; i < 3; i++) add(fp, geo.cyl(0.04, 0.04, 0.5, 10), toon('#3a2418'), [0, 0.1, 0.1 - i * 0.05], { rot: [0, 0.4 * i - 0.4, Math.PI / 2] });
  // mantel things: a clock, two candlesticks, a pipe rack, a letter knifed to the mantel
  const clock = group(fp, [-0.7, MANTEL_Y + 0.045, 0.12]);
  add(clock, rbox(0.26, 0.3, 0.12, 0.03), toon('#4a2a1a'), [0, 0.15, 0]);
  add(clock, geo.cyl(0.085, 0.085, 0.01, 28), toon('#f4ecd8'), [0, 0.17, 0.061], { rot: [Math.PI / 2, 0, 0], cast: false });
  const hand1 = add(clock, rbox(0.008, 0.07, 0.004, 0.002), toon('#1a1410'), [0, 0.17, 0.068], { cast: false });
  const hand2 = add(clock, rbox(0.006, 0.05, 0.004, 0.002), toon('#1a1410'), [0, 0.17, 0.069], { cast: false });
  for (const x of [0.55, 0.82]) {
    add(fp, geo.cyl(0.03, 0.05, 0.2, 14), brass, [x, MANTEL_Y + 0.145, 0.12]);
    add(fp, geo.cyl(0.018, 0.018, 0.14, 12), toon('#f2ead8'), [x, MANTEL_Y + 0.31, 0.12]);
  }
  add(fp, rbox(0.14, 0.2, 0.006, 0.002), toon('#efe6d0'), [0.3, MANTEL_Y + 0.17, -0.12], { rot: [0, 0, 0.12] });   // the letter
  add(fp, geo.cyl(0.006, 0.006, 0.22, 8), toon('#b8b8c0'), [0.3, MANTEL_Y + 0.22, -0.1], { rot: [Math.PI / 2, 0, 0] });
  // a mirror over the mantel
  add(fp, rbox(1.2, 0.8, 0.04, 0.02), toon('#a8822e'), [0, 2.05, -0.16]);
  add(fp, plane(1.08, 0.68), noOutline(toon('#8ea0a8', { emissive: '#30404a', emissiveIntensity: 0.4 })), [0, 2.05, -0.135], { cast: false });

  // ---- the window over the desk, and rain on it
  const win = group(R, [DESK[0], 1.82, BACK + 0.01]);
  add(win, plane(1.2, 1.5), noOutline(new THREE.MeshBasicMaterial({ map: tex(streetC()), color: '#9aa0a8', fog: false })), [0, 0, 0.005], { cast: false });
  const rainT = tex(rainC(), [1, 1]);
  const rain = add(win, plane(1.2, 1.5), noOutline(new THREE.MeshBasicMaterial({ map: rainT, transparent: true, depthWrite: false, fog: false })), [0, 0, 0.012], { cast: false });
  add(win, rbox(1.36, 1.66, 0.06, 0.02), toon('#efe6d2'), [0, 0, -0.02]);
  add(win, rbox(0.05, 1.5, 0.05), toon('#efe6d2'), [0, 0, 0.03]);
  add(win, rbox(1.2, 0.05, 0.05), toon('#efe6d2'), [0, 0, 0.03]);
  add(win, rbox(1.5, 0.06, 0.16, 0.02), toon('#efe6d2'), [0, -0.83, 0.07]);      // the sill
  for (const s of [-1, 1]) add(win, rbox(0.34, 2.1, 0.05, 0.02), toon('#6a2a2a'), [s * 0.82, 0.05, 0.08]);   // curtains
  const daylight = add(win, plane(1.2, 1.5), noOutline(new THREE.MeshBasicMaterial({ color: '#cfd8e2', transparent: true, opacity: 0.0, fog: false })), [0, 0, 0.002], { cast: false });

  // ---- the desk, its drawer
  const desk = group(R, DESK);
  const wood = toon('#5a3420'), woodD = toon('#3e2416');
  add(desk, rbox(1.35, 0.06, 0.68, 0.015), wood, [0, 0.76, 0]);
  for (const sx of [-1, 1]) add(desk, rbox(0.4, 0.72, 0.62, 0.02), woodD, [sx * 0.46, 0.37, 0]);
  add(desk, rbox(0.5, 0.06, 0.6, 0.01), woodD, [0, 0.66, -0.02]);
  for (const sx of [-1, 1]) for (const y of [0.22, 0.5]) add(desk, rbox(0.34, 0.2, 0.02, 0.01), wood, [sx * 0.46, y, 0.31]);
  const drawer = group(desk, [0, 0.62, 0]);
  add(drawer, rbox(0.46, 0.1, 0.02, 0.008), wood, [0, 0, 0.31]);
  add(drawer, SPH, brass, [0, 0, 0.33], { scale: [0.02, 0.02, 0.02] });
  add(drawer, rbox(0.44, 0.02, 0.5, 0.005), woodD, [0, -0.045, 0.07]);
  for (const sx of [-1, 1]) add(drawer, rbox(0.02, 0.08, 0.5, 0.005), woodD, [sx * 0.22, -0.01, 0.07]);
  // desk things: a lamp, papers, an ink stand, a jack-knife, a magnifier
  add(desk, rbox(0.3, 0.01, 0.22, 0.004), toon('#efe6d0'), [-0.35, 0.795, 0.05], { rot: [0, 0.2, 0] });
  add(desk, rbox(0.28, 0.01, 0.2, 0.004), toon('#e8dec6'), [-0.32, 0.805, 0.02], { rot: [0, -0.1, 0] });
  add(desk, rbox(0.14, 0.05, 0.08, 0.01), brass, [0.1, 0.815, -0.18]);
  const lampD = group(desk, [0.48, 0.79, -0.15]);
  add(lampD, geo.cyl(0.06, 0.08, 0.03, 16), brass, [0, 0.015, 0]);
  add(lampD, geo.cyl(0.012, 0.012, 0.34, 8), brass, [0, 0.2, 0]);
  add(lampD, geo.cyl(0.07, 0.12, 0.14, 20), GLOW('#9adfa8', '#5ab070', 0.6), [0, 0.38, 0]);

  // ---- armchairs, a side table, a bookcase, a coat stand by the door
  const chair = (x, z, ry, col) => {
    const c = group(R, [x, 0, z], ry);
    add(c, rbox(0.86, 0.42, 0.8, 0.08), toon(col), [0, 0.3, 0]);
    add(c, rbox(0.86, 0.92, 0.22, 0.08), toon(col), [0, 0.84, -0.33]);
    for (const s of [-1, 1]) add(c, rbox(0.17, 0.34, 0.76, 0.06), toon(col), [s * 0.43, 0.6, 0]);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(c, geo.cyl(0.03, 0.025, 0.1, 8), dark, [sx * 0.36, 0.05, sz * 0.32]);
    return c;
  };
  chair(-2.35, -1.55, 0.75, '#7a3b2b');
  chair(0.55, -1.85, -0.55, '#2f4f3a');
  const st = group(R, [-1.75, 0, -1.95]);
  add(st, geo.cyl(0.26, 0.26, 0.04, 24), wood, [0, 0.62, 0]); add(st, geo.cyl(0.04, 0.06, 0.6, 12), woodD, [0, 0.31, 0]);
  add(st, geo.cyl(0.035, 0.03, 0.12, 14), toon('#7fbf9a'), [0.05, 0.7, 0]); add(st, geo.cyl(0.03, 0.04, 0.16, 14), toon('#d98c5f'), [-0.08, 0.72, 0.05]);
  const bk = group(R, [-ROOM_X + 0.22, 0, -1.6], Math.PI / 2);
  add(bk, rbox(1.3, 2.1, 0.4, 0.02), woodD, [0, 1.05, 0]);
  const r = rng(3), cols = ['#7a2a2a', '#2a4a6a', '#3a5a3a', '#6a5a2a', '#4a2a4a', '#8a6a3a'];
  for (let sh_ = 0; sh_ < 4; sh_++) {
    add(bk, rbox(1.2, 0.03, 0.36, 0.005), wood, [0, 0.25 + sh_ * 0.48, 0.02]);
    let x = -0.56;
    while (x < 0.54) { const w = 0.04 + r() * 0.04, h = 0.26 + r() * 0.12; add(bk, rbox(w, h, 0.26, 0.006), toon(cols[Math.floor(r() * cols.length)]), [x + w / 2, 0.27 + sh_ * 0.48 + h / 2, 0.04]); x += w + 0.006; }
  }
  const cs = group(R, [-ROOM_X + 0.3, 0, DOOR_Z1 + 0.45]);
  add(cs, geo.cyl(0.025, 0.03, 1.8, 10), woodD, [0, 0.9, 0]);
  add(cs, geo.cyl(0.22, 0.22, 0.03, 16), woodD, [0, 0.02, 0]);
  for (let i = 0; i < 4; i++) add(cs, geo.cyl(0.012, 0.012, 0.16, 6), woodD, [0.07 * Math.cos(i * 1.57), 1.72, 0.07 * Math.sin(i * 1.57)], { rot: [0.9 * Math.sin(i * 1.57), 0, -0.9 * Math.cos(i * 1.57)] });
  add(cs, rbox(0.06, 0.6, 0.2, 0.03), toon('#3a5a7a'), [0.09, 1.38, 0]);      // a scarf
  // gas lamps on the walls
  const LAMPS = [];
  for (const p of [[-2.6, 2.05, BACK + 0.1], [0.6, 2.05, BACK + 0.1], [ROOM_X - 0.1, 2.05, 0.6]]) {
    add(R, SPH, GLOW('#fff0c0', '#ffc060', 1.0), p, { scale: [0.09, 0.12, 0.09], cast: false });
    add(R, geo.cyl(0.015, 0.015, 0.2, 6), brass, [p[0], p[1] - 0.15, p[2]]);
    LAMPS.push(p);
  }

  // ---- the doorway: reveals, the door (hinged at its back edge, swings into the room), the landing beyond
  const trim = cream;
  add(R, rbox(0.24, DOOR_H, 0.05, 0.01), trim, [-ROOM_X - 0.1, DOOR_H / 2, DOOR_Z0 - 0.02]);
  add(R, rbox(0.24, DOOR_H, 0.05, 0.01), trim, [-ROOM_X - 0.1, DOOR_H / 2, DOOR_Z1 + 0.02]);
  add(R, rbox(0.24, 0.05, DOOR_Z1 - DOOR_Z0 + 0.1, 0.01), trim, [-ROOM_X - 0.1, DOOR_H + 0.02, (DOOR_Z0 + DOOR_Z1) / 2]);
  const door = group(R, [-ROOM_X + 0.03, 0, DOOR_Z0 + 0.02]);
  const dm = toon('#4a2a1c');
  add(door, rbox(0.05, DOOR_H - 0.04, DOOR_Z1 - DOOR_Z0 - 0.04, 0.01), dm, [0, (DOOR_H - 0.02) / 2, (DOOR_Z1 - DOOR_Z0) / 2]);
  for (const sx of [-1, 1]) for (const [y, h] of [[0.55, 0.7], [1.5, 0.8]]) add(door, rbox(0.012, h, 0.62, 0.004), toon('#3a2016'), [sx * 0.028, y, (DOOR_Z1 - DOOR_Z0) / 2]);
  for (const sx of [-1, 1]) add(door, SPH, brass, [sx * 0.05, 1.0, DOOR_Z1 - DOOR_Z0 - 0.12], { scale: [0.028, 0.028, 0.028] });
  const land = group(R, [-ROOM_X - 0.9, 0, (DOOR_Z0 + DOOR_Z1) / 2]);
  add(land, plane(1.8, 2.6), toon('#4a3222', { outline: false }), [0, 0.001, 0], { rot: FLAT, cast: false });
  add(land, plane(2.6, 2.6), toon('#7a6a50', { outline: false }), [-0.9, 1.3, 0], { rot: [0, Math.PI / 2, 0], cast: false });
  for (const s of [-1, 1]) add(land, plane(1.8, 2.6), toon('#6a5a44', { outline: false, side: THREE.DoubleSide }), [0, 1.3, s * 1.3], { cast: false });
  add(land, plane(1.8, 2.6), toon('#5a4a38', { outline: false, side: THREE.DoubleSide }), [0, 2.6, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  add(land, rbox(0.06, 0.9, 1.6, 0.02), woodD, [-0.6, 0.45, -0.6]);       // the banister
  add(land, SPH, GLOW('#fff0c0', '#ffc060', 0.9), [-0.85, 2.0, 0.9], { scale: [0.07, 0.1, 0.07], cast: false });
  return { R, fire, door, drawer, rain, rainT, clock: [hand1, hand2], LAMPS, daylight };
}

// ---------------------------------------------------------------- Iris on her little brass stand: a swivel, a tilt, the lens
export function buildIrisStand(parent) {
  const g = new THREE.Group(); parent.add(g); g.position.set(IRIS_P[0], MANTEL_Y + 0.045, IRIS_P[2]); g.scale.setScalar(IRIS_S);
  const sb = toon('#8a6a2c'), sb2 = toon('#6e5222');
  add(g, geo.cyl(0.05, 0.06, 0.018, 24), sb2, [0, 0.009, 0]);
  add(g, geo.cyl(0.007, 0.009, 0.085, 10), sb, [0, 0.06, 0]);
  const sw = new THREE.Group(); sw.position.set(0, 0.155, 0); g.add(sw);       // the swivel
  add(sw, geo.torus(0.042, 0.0035, Math.PI), sb, [0, 0, -0.004], { rot: [0, 0, Math.PI] });
  const tilt = new THREE.Group(); sw.add(tilt);
  const j = new THREE.Group(); tilt.add(j); j.scale.setScalar(1.15);
  add(j, geo.cyl(0.03, 0.03, 0.014, 28), sb, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  add(j, geo.torus(0.03, 0.005), sb2, [0, 0, 0.007]);
  add(j, new THREE.CircleGeometry(0.024, 28), noOutline(toon('#0c1418')), [0, 0, 0.0075], { cast: false });
  const glowM = noOutline(new THREE.MeshBasicMaterial({ color: '#6ff4ff' }));
  const ring = add(j, new THREE.RingGeometry(0.008, 0.017, 32), glowM, [0, 0, 0.0085], { cast: false });
  const dot = add(j, new THREE.CircleGeometry(0.004, 16), noOutline(new THREE.MeshBasicMaterial({ color: '#ffffff' })), [0.006, 0.006, 0.009], { cast: false });
  add(j, new THREE.CircleGeometry(0.028, 28), sb2, [0, 0, -0.0075], { rot: [0, Math.PI, 0], cast: false });
  for (let i = 0; i < 4; i++) add(j, SPH, sb, [0.034 * Math.cos(i * Math.PI / 2 + 0.78), 0.034 * Math.sin(i * Math.PI / 2 + 0.78), 0.004], { scale: [0.004, 0.004, 0.004], cast: false });
  const base = new THREE.Color('#6ff4ff');
  return {
    g, sw, tilt, j, glowM,
    // k: the ring's size (0 narrow .. 1 wide), glow: brightness
    at(k = 0.5, glow = 1) { ring.scale.setScalar(0.55 + 0.75 * k); glowM.color.copy(base).multiplyScalar(0.55 + 0.6 * glow); dot.visible = glow > 0.2; },
    aim(yawRad, pitchRad) { sw.rotation.y = yawRad; tilt.rotation.x = pitchRad; },
    world(v = new THREE.Vector3()) { j.updateMatrixWorld(true); return j.localToWorld(v.set(0, 0, 0.01)).toArray(); },
  };
}

// ---------------------------------------------------------------- the M file, and its papers
export function buildFile(parent) {
  const g = new THREE.Group(); parent.add(g);
  add(g, rbox(0.3, 0.03, 0.23, 0.006), toon('#c9a868'), [0, 0, 0]);
  add(g, plane(0.28, 0.21), noOutline(toon('#ffffff', { map: tex(folderC()) })), [0, 0.016, 0], { rot: FLAT, cast: false });
  return g;
}
export function buildPapers(parent, n) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const m = toon('#ffffff', { map: tex(paperC(i + 1)), side: THREE.DoubleSide, outline: false });
    const o = add(parent, plane(0.16, 0.2), m, [0, 0, 0], { cast: true });
    o.visible = false; out.push(o);
  }
  return out;
}

// ---------------------------------------------------------------- boots: mud from the docks on one pair, a shine on another
const feetOf = (c) => { const f = []; for (const s of ['legL', 'legR']) c.parts[s].ankle.traverse((o) => { if (o.name === 'foot') f.push(o); }); return f; };
export function addMud(c, { heavy = 1 } = {}) {
  const mud = toon('#8a6a3e'), mud2 = toon('#a8865a'), r = rng(c.root.id + 7);
  for (const f of feetOf(c)) {
    for (let i = 0; i < 9 * heavy; i++) {
      const a = r() * Math.PI * 2, zz = -0.06 + r() * 0.22;
      add(f, SPH, r() < 0.6 ? mud : mud2, [0.046 * Math.cos(a) * 1.05, -0.034 + 0.032 * Math.sin(a) * 0.9, zz], { scale: [0.02 + r() * 0.016, 0.014 + r() * 0.012, 0.03 + r() * 0.024], cast: false });
    }
    add(f, SPH, mud, [0, -0.06, 0.05], { scale: [0.052, 0.018, 0.14], cast: false });     // caked round the sole
  }
  // splashes up the trouser legs
  for (const s of ['legL', 'legR']) {
    const sh = c.parts[s].ankle.parent;
    for (let i = 0; i < 9 * heavy; i++) { const a = r() * Math.PI * 2; add(sh, SPH, r() < 0.5 ? mud : mud2, [0.05 * Math.cos(a), 0.03 + r() * 0.16, 0.05 * Math.sin(a)], { scale: [0.016, 0.024, 0.016], cast: false }); }
  }
}
export function addShine(c) {
  for (const f of feetOf(c)) {
    f.children.forEach((m) => { if (m.isMesh && m.material.color.getHexString() === '26221f') { m.material = m.material.clone(); m.material.color.set('#100d0c'); } });
    add(f, SPH, noOutline(new THREE.MeshBasicMaterial({ color: '#ffffff' })), [0.012, -0.0, 0.1], { rot: [0.5, 0.2, 0], scale: [0.007, 0.004, 0.03], cast: false });
    add(f, SPH, noOutline(new THREE.MeshBasicMaterial({ color: '#e8eef8' })), [-0.014, -0.004, 0.04], { rot: [0.2, -0.3, 0], scale: [0.005, 0.003, 0.018], cast: false });
  }
}
// rain: beads on the hat and the shoulders of a wet coat
export function addWet(c) {
  const m = noOutline(toon('#cfe8ff', { emissive: '#9ac0e0', emissiveIntensity: 0.35, transparent: true, opacity: 0.8 })), r = rng(c.root.id + 3);
  for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, y = 0.02 + r() * 0.09; add(c.parts.hat, SPH, m, [0.09 * Math.cos(a) * (1 - y * 3), y, 0.1 * Math.sin(a) * (1 - y * 3)], { scale: [0.006, 0.006, 0.006], cast: false }); }
  for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, y = 0.16 + r() * 0.4; add(c.parts.chest, SPH, m, [0.29 * Math.cos(a) * (1 - (y - 0.16) * 0.35), y, 0.22 * Math.sin(a) * (1 - (y - 0.16) * 0.35)], { scale: [0.007, 0.009, 0.007], cast: false }); }
}
