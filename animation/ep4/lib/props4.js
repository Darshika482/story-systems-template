// Episode 4 props: the robot vacuum and its dock, slippers, the TV remote, a flour bag, the laundry basket
// (with its MORIARTY label and a brick), a nail gun, the V.R. in nails, a chessboard, tea, the line-up
// height chart, chalk outlines of the missing things, a 3 A.M. stamp and icons. Primitives and canvas only.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas } from '../../src/toon.js';
import { geo, deg } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const clampTex = (c) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1); return t; };
const INKC = '#2a1d17';
// a flat decal lying on a surface (floor, table) or on a wall
function decal(parent, w, h, c, { pos = [0, 0, 0], rot = [-Math.PI / 2, 0, 0], opacity = 1 } = {}) {
  const m = new THREE.MeshBasicMaterial({ map: clampTex(c), transparent: true, depthWrite: false, opacity, polygonOffset: true, polygonOffsetFactor: -4 });
  m.userData.outlineParameters = { visible: false };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.position.set(...pos); o.rotation.set(...rot); o.renderOrder = 2; parent.add(o);
  return o;
}

// ------------------------------------------------------------------ the robot vacuum (front = +z) and its dock
export function buildVacuum(parent) {
  const g = group(parent);
  const body = toon('#2b2f36'), lid = toon('#3d434d'), trim = toon('#c9ced3');
  add(g, geo.cyl(0.17, 0.17, 0.07, 40), body, [0, 0.045, 0]);
  add(g, geo.cyl(0.155, 0.165, 0.02, 40), lid, [0, 0.088, 0]);
  add(g, geo.torus(0.171, 0.012, Math.PI * 1.1), trim, [0, 0.04, 0], { rot: [Math.PI / 2, 0, deg(-9)] });   // bumper round the front
  add(g, geo.cyl(0.045, 0.045, 0.012, 24), trim, [0, 0.1, -0.05]);                                          // the top button
  const ledM = toon('#3a1010', { emissive: '#ff3b30', emissiveIntensity: 1.4 });
  const led = add(g, SPH, ledM, [0, 0.1, 0.1], { scale: [0.014, 0.008, 0.014], cast: false });
  // two little "eye" sensors on the front, so it can look innocent
  const eyes = [-1, 1].map((s) => add(g, SPH, toon('#11151a'), [s * 0.05, 0.06, 0.165], { scale: [0.016, 0.02, 0.008], cast: false }));
  for (const s of [-1, 1]) add(g, geo.cyl(0.035, 0.035, 0.012, 12), toon('#1b1e23'), [s * 0.14, 0.012, 0.09], { rot: [0, 0, Math.PI / 2] });   // side brushes
  return { g, led, ledM, eyes };
}
export function buildDock(parent) {
  const g = group(parent);
  add(g, rbox(0.3, 0.14, 0.08, 0.02), toon('#e9eaec'), [0, 0.07, -0.04]);
  add(g, rbox(0.3, 0.012, 0.12, 0.005), toon('#c9ced3'), [0, 0.006, 0.04]);
  const lm = toon('#163a1b', { emissive: '#3bd16f', emissiveIntensity: 1.2 });
  add(g, SPH, lm, [0, 0.1, 0.002], { scale: [0.01, 0.01, 0.004], cast: false });
  return { g, lm };
}

// ------------------------------------------------------------------ a fluffy slipper (toe = +z)
export function buildSlipper(parent, col = '#f2a7b8') {
  const g = group(parent);
  const m = toon(col), lining = toon('#fff3f0');
  add(g, rbox(0.1, 0.025, 0.26, 0.012), toon('#d98798'), [0, 0.0125, 0]);
  add(g, SPH, m, [0, 0.045, 0.06], { scale: [0.055, 0.04, 0.08] });
  add(g, SPH, lining, [0, 0.07, -0.02], { scale: [0.04, 0.012, 0.03], cast: false });
  add(g, SPH, toon('#ffffff'), [0, 0.085, 0.07], { scale: [0.03, 0.022, 0.03] });   // the pom-pom
  return g;
}

// ------------------------------------------------------------------ TV remote (long axis = z)
export function buildRemote(parent) {
  const g = group(parent);
  add(g, rbox(0.05, 0.022, 0.17, 0.01), toon('#26292f'), [0, 0.011, 0]);
  add(g, geo.cyl(0.009, 0.009, 0.006, 12), toon('#e63946'), [0, 0.024, 0.06]);
  for (let i = 0; i < 6; i++) add(g, rbox(0.011, 0.005, 0.011, 0.002), toon('#9aa1ab'), [(i % 2 ? 0.01 : -0.01), 0.023, 0.025 - Math.floor(i / 2) * 0.022], { cast: false });
  return g;
}

// ------------------------------------------------------------------ flour bag (open at the top)
export function buildFlour(parent) {
  const g = group(parent);
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = '#f3ead6'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#2f6db5'; x.fillRect(0, 70, 256, 110);
  x.fillStyle = '#ffffff'; x.font = '800 62px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('FLOUR', 128, 126);
  x.fillStyle = '#e9b949'; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(40 + i * 44, 214, 8, 18, 0.4, 0, 7); x.fill(); }
  const paper = toon('#ffffff', { map: clampTex(c) });
  add(g, rbox(0.16, 0.22, 0.1, 0.012), paper, [0, 0.11, 0]);
  const top = add(g, rbox(0.15, 0.01, 0.09, 0.004), toon('#ffffff'), [0, 0.215, 0], { cast: false });   // the flour inside
  return { g, top };
}

// ------------------------------------------------------------------ laundry basket, upside down: the jail (open side down)
export function buildBasket(parent) {
  const g = group(parent);
  const W = 0.52, D = 0.4, Hh = 0.3;
  // plastic with a grid of slots (alpha cut-outs)
  const c = makeCanvas(256, 160), x = c.getContext('2d');
  x.fillStyle = '#3fa7d6'; x.fillRect(0, 0, 256, 160);
  x.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 9; i++) for (let j = 0; j < 4; j++) { x.beginPath(); x.roundRect(14 + i * 27, 22 + j * 32, 14, 22, 6); x.fill(); }
  x.globalCompositeOperation = 'source-over';
  const tex = clampTex(c);
  const wall = toon('#ffffff', { map: tex, alphaTest: 0.5, side: THREE.DoubleSide });
  for (const [w, pos, ry] of [[W, [0, Hh / 2, D / 2], 0], [W, [0, Hh / 2, -D / 2], 0], [D, [W / 2, Hh / 2, 0], Math.PI / 2], [D, [-W / 2, Hh / 2, 0], Math.PI / 2]])
    add(g, new THREE.PlaneGeometry(w, Hh), wall, pos, { rot: [0, ry, 0] });
  add(g, rbox(W + 0.03, 0.025, D + 0.03, 0.01), toon('#2f8fbf'), [0, Hh, 0]);                // the basket's bottom, now its roof
  add(g, rbox(W + 0.03, 0.03, D + 0.03, 0.01), toon('#2f8fbf'), [0, 0.015, 0]);              // the rim, on the floor
  // the label: MORIARTY, in marker on a strip of masking tape
  const lc = makeCanvas(320, 96), lx = lc.getContext('2d');
  lx.fillStyle = '#f1e3b5'; lx.fillRect(0, 0, 320, 96);
  lx.fillStyle = '#1b1b1b'; lx.font = '800 54px Poppins'; lx.textAlign = 'center'; lx.textBaseline = 'middle';
  lx.save(); lx.translate(160, 50); lx.rotate(-0.04); lx.fillText('MORIARTY', 0, 0); lx.restore();
  const label = add(g, new THREE.PlaneGeometry(0.3, 0.09), toon('#ffffff', { map: clampTex(lc), outlineScale: 0.3 }), [0, Hh * 0.62, D / 2 + 0.004], { cast: false });
  const brick = add(g, rbox(0.21, 0.065, 0.1, 0.01), toon('#b5523b'), [0.06, Hh + 0.045, 0], { rot: [0, 0.3, 0] });
  return { g, label, brick, W, D, Hh };
}

// ------------------------------------------------------------------ nail gun (barrel = +z)
export function buildNailGun(parent) {
  const g = group(parent);
  const orange = toon('#f28c28'), dark = toon('#2b2d33');
  add(g, rbox(0.07, 0.09, 0.26, 0.02), orange, [0, 0.08, 0.06]);
  add(g, rbox(0.05, 0.13, 0.06, 0.02), dark, [0, 0.0, -0.03], { rot: [deg(-15), 0, 0] });     // the grip (the hand holds here)
  add(g, rbox(0.03, 0.03, 0.2, 0.01), dark, [0, 0.02, 0.1]);                                    // magazine
  add(g, geo.cyl(0.018, 0.022, 0.05, 12), dark, [0, 0.08, 0.21], { rot: [Math.PI / 2, 0, 0] });
  return g;
}

// ------------------------------------------------------------------ V.R. in nail heads, for a wall (a decal facing +z)
export function buildVR(parent, w = 1.1) {
  const c = makeCanvas(512, 300), x = c.getContext('2d');
  // the letters as dot paths
  const pts = [];
  const line = (a, b, n) => { for (let i = 0; i <= n; i++) pts.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };
  line([40, 40], [120, 250], 9); line([120, 250], [200, 40], 9);              // V
  pts.push([228, 248]);                                                        // .
  line([290, 250], [290, 40], 9);                                              // R
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + Math.PI * i / 8; pts.push([300 + Math.cos(a) * 62 + 10, 100 + Math.sin(a) * 58]); }
  line([310, 158], [400, 250], 6);
  pts.push([450, 248]);                                                        // .
  for (const [px, py] of pts) {
    x.fillStyle = 'rgba(40,30,20,0.35)'; x.beginPath(); x.arc(px + 3, py + 4, 11, 0, 7); x.fill();
    const gr = x.createRadialGradient(px - 3, py - 3, 1, px, py, 10); gr.addColorStop(0, '#f4f6f8'); gr.addColorStop(1, '#6b7078');
    x.fillStyle = gr; x.beginPath(); x.arc(px, py, 10, 0, 7); x.fill();
  }
  return decal(parent, w, w * 300 / 512, c, { rot: [0, 0, 0] });
}

// ------------------------------------------------------------------ chessboard with a few pieces (top at y = 0.03)
export function buildChess(parent) {
  const g = group(parent);
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = (i + j) % 2 ? '#6b4226' : '#f0d9b5'; x.fillRect(i * 32, j * 32, 32, 32); }
  add(g, rbox(0.34, 0.03, 0.34, 0.006), toon('#4a2c18'), [0, 0.015, 0]);
  add(g, new THREE.PlaneGeometry(0.3, 0.3), toon('#ffffff', { map: clampTex(c), outline: false }), [0, 0.031, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const W = toon('#f6f1e4'), B = toon('#2a2522');
  const piece = (m, kind) => {
    const p = group(g);
    add(p, geo.cyl(0.013, 0.016, 0.01, 14), m, [0, 0.005, 0]);
    if (kind === 'pawn') { add(p, geo.cyl(0.007, 0.011, 0.025, 12), m, [0, 0.022, 0]); add(p, SPH, m, [0, 0.04, 0], { scale: [0.01, 0.01, 0.01] }); }
    else { add(p, geo.cyl(0.008, 0.012, 0.045, 12), m, [0, 0.032, 0]); add(p, SPH, m, [0, 0.06, 0], { scale: [0.012, 0.014, 0.012] }); add(p, geo.cyl(0.004, 0.004, 0.016, 6), m, [0, 0.074, 0]); }
    return p;
  };
  const sq = (i, j) => [-0.13125 + i * 0.0375, 0.031, -0.13125 + j * 0.0375];
  const pieces = [];
  for (const [m, kind, i, j] of [[W, 'king', 4, 7], [W, 'pawn', 3, 6], [W, 'pawn', 5, 5], [W, 'pawn', 6, 6], [B, 'king', 4, 0], [B, 'pawn', 3, 2], [B, 'pawn', 4, 3], [B, 'pawn', 6, 1], [B, 'king', 2, 1]]) {
    const p = piece(m, kind); p.position.set(...sq(i, j)); pieces.push(p);
  }
  pieces[8].visible = false;
  const pawn = piece(W, 'pawn'); pawn.position.set(...sq(4, 5));   // the one Holmes slides
  return { g, pawn, sq };
}

// ------------------------------------------------------------------ a teacup on a saucer
export function buildCup(parent, col = '#ffffff') {
  const g = group(parent);
  add(g, geo.cyl(0.05, 0.045, 0.008, 20), toon(col), [0, 0.004, 0]);
  add(g, geo.cyl(0.035, 0.026, 0.05, 20), toon(col), [0, 0.033, 0]);
  add(g, geo.cyl(0.031, 0.031, 0.002, 20), toon('#a8642c', { outline: false }), [0, 0.057, 0], { cast: false });
  add(g, geo.torus(0.014, 0.004, Math.PI * 1.4), toon(col), [0.038, 0.035, 0], { rot: [0, 0, -deg(70)] });
  return g;
}

// ------------------------------------------------------------------ line-up height chart (a board propped against a wall, facing +z)
export function buildHeightChart(parent, w = 3.0, h = 2.2) {
  const g = group(parent);
  const c = makeCanvas(1024, 768), x = c.getContext('2d');
  x.fillStyle = '#3a3f4a'; x.fillRect(0, 0, 1024, 768);
  for (let cm = 0; cm <= 220; cm += 10) {
    const y = 768 - cm / 220 * 768;
    x.fillStyle = cm % 50 ? 'rgba(255,255,255,0.45)' : '#ffffff';
    x.fillRect(0, y - (cm % 50 ? 1.5 : 3), 1024, cm % 50 ? 3 : 6);
    if (cm % 50 === 0 && cm > 0) { x.font = '700 34px Poppins'; x.fillText(`${cm}`, 18, y - 12); x.fillText(`${cm}`, 940, y - 12); }
  }
  x.fillStyle = '#ffd23f'; x.font = '800 54px Poppins'; x.textAlign = 'center'; x.fillText('SUSPECTS', 512, 70);
  add(g, rbox(w, h, 0.03, 0.01), toon('#ffffff', { map: clampTex(c) }), [0, h / 2, 0]);
  return g;
}

// ------------------------------------------------------------------ chalk outlines of the missing things (flat on the floor)
export function chalkOutline(parent, kind, size = 0.4) {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.strokeStyle = '#ffffff'; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round';
  x.setLineDash([22, 9]);
  x.beginPath();
  if (kind === 'slipper') { x.ellipse(128, 128, 48, 104, 0, 0, 7); }
  if (kind === 'remote') { x.roundRect(98, 20, 60, 216, 18); }
  if (kind === 'gnome') {
    x.moveTo(128, 18); x.lineTo(168, 96); x.quadraticCurveTo(200, 120, 178, 150); x.lineTo(190, 238); x.lineTo(66, 238); x.lineTo(78, 150); x.quadraticCurveTo(56, 120, 88, 96); x.closePath();
  }
  x.stroke();
  x.setLineDash([]);
  x.fillStyle = '#ffffff'; x.font = '800 30px Poppins'; x.textAlign = 'center';
  if (kind === 'gnome') { x.beginPath(); x.arc(128, 160, 20, 0, 7); x.lineWidth = 6; x.stroke(); }
  return decal(parent, size, size, c, { opacity: 0.85 });
}
// a flat patch of pale, flattened grass where the gnome stood
export function grassPatch(parent, size = 0.36) {
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(214,200,120,0.95)'); gr.addColorStop(0.7, 'rgba(190,190,110,0.7)'); gr.addColorStop(1, 'rgba(160,180,100,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  return decal(parent, size, size, c);
}

// ------------------------------------------------------------------ icons for this episode
export function iconTexture4(kind) {
  const c = makeCanvas(256, 256), g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  const fs = (fill, lw = 10) => { g.fillStyle = fill; g.strokeStyle = INKC; g.lineWidth = lw; g.fill(); g.stroke(); };
  if (kind === 'alibi') {
    g.save(); g.translate(128, 128); g.rotate(-0.18);
    g.strokeStyle = '#2bb673'; g.lineWidth = 14; g.beginPath(); g.roundRect(-118, -54, 236, 108, 16); g.stroke();
    g.fillStyle = '#2bb673'; g.font = '800 66px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ALIBI', 0, 4); g.restore();
  }
  if (kind === 'parcel') { g.beginPath(); g.roundRect(46, 70, 164, 130, 10); fs('#c98f55'); g.fillStyle = '#e9d6a8'; g.fillRect(118, 70, 20, 130); g.strokeStyle = INKC; g.lineWidth = 6; g.strokeRect(118, 70, 20, 130); }
  if (kind === 'paper') { g.beginPath(); g.roundRect(48, 52, 160, 156, 10); fs('#f4f1ea'); g.fillStyle = INKC; g.font = '800 30px Poppins'; g.textAlign = 'center'; g.fillText('NEWS', 128, 98); for (let i = 0; i < 4; i++) g.fillRect(70, 120 + i * 20, i % 2 ? 80 : 116, 8); }
  if (kind === 'paw') { g.beginPath(); g.ellipse(128, 160, 52, 44, 0, 0, 7); fs('#f2a24a'); for (const [x, y] of [[72, 96], [108, 70], [148, 70], [184, 96]]) { g.beginPath(); g.ellipse(x, y, 20, 26, 0, 0, 7); fs('#f2a24a'); } }
  if (kind === 'king') { g.beginPath(); g.moveTo(80, 210); g.lineTo(176, 210); g.lineTo(160, 120); g.lineTo(96, 120); g.closePath(); fs('#f6f1e4'); g.beginPath(); g.arc(128, 100, 30, 0, 7); fs('#f6f1e4'); g.fillStyle = INKC; g.fillRect(122, 40, 12, 40); g.fillRect(108, 52, 40, 12); }
  if (kind === 'moon') { g.beginPath(); g.arc(128, 128, 90, 0.6, 5.7); g.arc(160, 110, 70, 5.4, 0.9, true); g.closePath(); fs('#ffe27a'); }
  return clampTex(c);
}
export function makeIcon4(parent, kind, size = 0.35) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: iconTexture4(kind), transparent: true, depthWrite: false, fog: false }));
  m.material.userData.outlineParameters = { visible: false };
  m.renderOrder = 5; m.visible = false; parent.add(m);
  return m;
}
