// Holmes vs. The Machine, round 2 (Watch the Coin): a Victorian music hall. A raised stage behind a gilt proscenium,
// red curtains drawn back, footlights along the front; rows of red plush stalls; flock wallpaper and gas sconces.
// Props: the magician's coin, an empty watch chain, a purse with a cut cord, a gold watch (round 1's), the cane.
// People's costumes: the magician's tailcoat, top hat and white gloves; the assistant's red gown and feather.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas } from '../../src/toon.js';
import { geo, deg, joint } from '../../src/rig.js';
import { carpetTexture, plushTexture } from '../../s2e5/lib/sets5.js';
export { buildWatch } from '../../s2e6/lib/sets6.js';
export { buildCane } from '../../s2e3/lib/sets3.js';
export { addIris, addMoustache } from '../../s3e1/lib/sets_s3.js';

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
export const gold = toon('#e8b830'), gilt = toon('#d9a83a'), darkWood = toon('#4a2a1a');

// ------------------------------------------------------------------ textures
function curtainTexture(a = '#a8121e', b = '#5a0610') {      // velvet folds: soft vertical light and shade
  const c = makeCanvas(256, 64), x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 256, 0);
  for (let i = 0; i <= 8; i++) { gr.addColorStop(i / 8, i % 2 ? b : a); }
  x.fillStyle = gr; x.fillRect(0, 0, 256, 64);
  return c;
}
function flockTexture(a = '#5a1420', b = '#741c2a') {        // flock wallpaper: a damask diamond on deep red
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  x.fillStyle = a; x.fillRect(0, 0, 128, 128);
  x.fillStyle = b;
  for (const [cx, cy] of [[32, 32], [96, 96], [96, 32], [32, 96]]) {
    x.beginPath(); x.moveTo(cx, cy - 22); x.quadraticCurveTo(cx + 18, cy, cx, cy + 22); x.quadraticCurveTo(cx - 18, cy, cx, cy - 22); x.fill();
  }
  x.fillStyle = 'rgba(220,170,80,0.25)'; for (const [cx, cy] of [[64, 64], [0, 0], [128, 0], [0, 128], [128, 128]]) { x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.fill(); }
  return c;
}
function boardsTexture() {                                   // stage boards
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = '#7a5434'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? '#7f5838' : '#73502f'; x.fillRect(i * 32, 0, 32, 256); x.fillStyle = 'rgba(30,15,5,0.5)'; x.fillRect(i * 32, 0, 2, 256); }
  for (let i = 0; i < 12; i++) { x.fillStyle = 'rgba(30,15,5,0.4)'; x.fillRect(((i * 71) % 8) * 32, (i * 97) % 256, 32, 2); }
  return c;
}
function backdropTexture() {                                 // a painted night: deep blue, gold stars, a crescent moon
  const c = makeCanvas(512, 256), x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#0c1230'); gr.addColorStop(1, '#25204a');
  x.fillStyle = gr; x.fillRect(0, 0, 512, 256);
  const h = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  x.fillStyle = '#f2cf6a';
  for (let i = 0; i < 70; i++) { const px = h(i, 1) * 512, py = h(i, 2) * 200, r = 1 + 2.5 * h(i, 3); x.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, rr = k % 2 ? r * 0.45 : r * 1.6; x.lineTo(px + rr * Math.sin(a), py - rr * Math.cos(a)); } x.fill(); }
  x.beginPath(); x.arc(400, 70, 34, 0, 7); x.fill(); x.fillStyle = '#121838'; x.beginPath(); x.arc(414, 62, 30, 0, 7); x.fill();
  return c;
}

// ------------------------------------------------------------------ the hall
// World frame: the audience faces +z. The stage's front edge is at z = STAGE_Z0, its floor at y = STAGE_Y; the
// stalls run back from z = -1 in rows (ROWS: z of each row's seats), seats at SEATS_X across; a side aisle at
// x = AISLE_X (the audience's right, -x).
export const STAGE_Y = 0.75, STAGE_Z0 = 0.4, PROS_Z = 1.05;
export const ROWS = [-1.0, -1.95, -2.9, -3.85, -4.8];
export const SEATS_X = [-2.17, -1.55, -0.93, -0.31, 0.31, 0.93, 1.55, 2.17];
export const AISLE_X = -2.72;
export const SEAT_H = 0.47;
export function buildHall(parent) {
  const g = group(parent);
  const WX = 3.8, Z_BACK = -6.2, Z_STAGE_BACK = 4.8, HH = 5.6;
  // the floor: red carpet; the walls: flock below a dark dado; a dark ceiling
  add(g, plane(2 * WX, STAGE_Z0 - Z_BACK), noOutline(toon('#ffffff', { map: tex(carpetTexture('#6a1420', '#5a101a'), [8, 8]) })), [0, 0.003, (STAGE_Z0 + Z_BACK) / 2], { rot: FLAT, cast: false });
  const flock = toon('#ffffff', { map: tex(flockTexture(), [10, 4]) });
  for (const s of [-1, 1]) {
    add(g, rbox(0.1, HH, Z_STAGE_BACK - Z_BACK, 0.01), flock, [s * (WX + 0.05), HH / 2, (Z_STAGE_BACK + Z_BACK) / 2], { cast: false });
    add(g, rbox(0.12, 1.0, STAGE_Z0 - Z_BACK, 0.01), darkWood, [s * WX, 0.5, (STAGE_Z0 + Z_BACK) / 2], { cast: false });
    add(g, rbox(0.14, 0.06, STAGE_Z0 - Z_BACK, 0.01), gilt, [s * (WX - 0.01), 1.02, (STAGE_Z0 + Z_BACK) / 2], { cast: false });
  }
  add(g, rbox(2 * WX, HH, 0.1, 0.01), flock, [0, HH / 2, Z_BACK - 0.05], { cast: false });
  add(g, plane(2 * WX, Z_STAGE_BACK - Z_BACK), noOutline(toon('#1a0c10')), [0, HH, (Z_STAGE_BACK + Z_BACK) / 2], { rot: [Math.PI / 2, 0, 0], cast: false });
  // gas sconces on the side walls: a brass arm and a glowing glass globe
  const SCONCES = [];
  const globeM = noOutline(toon('#fff0c8', { emissive: '#ffcf80', emissiveIntensity: 1.4 }));
  for (const s of [-1, 1]) for (const z of [-0.6, -3.4]) {
    const p = [s * (WX - 0.12), 2.2, z];
    add(g, rbox(0.04, 0.22, 0.04, 0.01), gilt, [s * (WX - 0.03), 2.05, z]);
    add(g, geo.cyl(0.012, 0.012, 0.14, 8), gilt, [s * (WX - 0.08), 2.12, z], { rot: [0, 0, Math.PI / 2] });
    add(g, SPH, globeM, p, { scale: [0.075, 0.09, 0.075], cast: false });
    SCONCES.push(p);
  }
  // the stage: a raised platform, boards on top, a dark front face with gilt trim
  const st = group(g);
  add(st, rbox(2 * WX, STAGE_Y, Z_STAGE_BACK - STAGE_Z0, 0.02), darkWood, [0, STAGE_Y / 2, (Z_STAGE_BACK + STAGE_Z0) / 2], { cast: false });
  add(st, plane(2 * WX - 0.1, Z_STAGE_BACK - STAGE_Z0), noOutline(toon('#ffffff', { map: tex(boardsTexture(), [6, 4]) })), [0, STAGE_Y + 0.003, (Z_STAGE_BACK + STAGE_Z0) / 2], { rot: FLAT, cast: false });
  add(st, rbox(2 * WX, 0.06, 0.06, 0.01), gilt, [0, STAGE_Y - 0.02, STAGE_Z0 + 0.01]);
  add(st, rbox(2 * WX, 0.05, 0.05, 0.01), gilt, [0, 0.08, STAGE_Z0 + 0.01]);
  // the footlights: a row of hooded lamps along the lip of the stage
  const FOOT = [];
  const bulbM = noOutline(toon('#fff6d8', { emissive: '#ffd890', emissiveIntensity: 1.8 }));
  const hoodM = toon('#2a2220', { side: THREE.DoubleSide });
  for (let x = -3.2; x <= 3.21; x += 0.4) {
    add(st, new THREE.CylinderGeometry(0.07, 0.07, 0.16, 16, 1, true, Math.PI, Math.PI), hoodM, [x, STAGE_Y + 0.05, STAGE_Z0 + 0.12], { rot: [0, 0, Math.PI / 2], cast: false });
    add(st, SPH, bulbM, [x, STAGE_Y + 0.045, STAGE_Z0 + 0.15], { scale: [0.035, 0.035, 0.035], cast: false });
    FOOT.push([x, STAGE_Y + 0.05, STAGE_Z0 + 0.15]);
  }
  // the proscenium: gilt pillars and a beam, a fringed red valance, the curtains drawn back in swags
  const PW = 3.3, PH = 4.4;
  for (const s of [-1, 1]) {
    add(st, rbox(0.5, PH, 0.3, 0.04), gilt, [s * (PW + 0.25), STAGE_Y + PH / 2, PROS_Z]);
    add(st, rbox(0.3, PH - 0.2, 0.32, 0.04), toon('#b88a2a'), [s * (PW + 0.25), STAGE_Y + PH / 2, PROS_Z + 0.01]);
    add(st, rbox(0.7, 0.24, 0.4, 0.04), gilt, [s * (PW + 0.25), STAGE_Y + 0.12, PROS_Z]);
  }
  add(st, rbox(2 * PW + 1.0, 0.5, 0.34, 0.04), gilt, [0, STAGE_Y + PH + 0.1, PROS_Z]);
  const velvet = toon('#ffffff', { map: tex(curtainTexture(), [6, 1]), side: THREE.DoubleSide });
  const velvetS = toon('#ffffff', { map: tex(curtainTexture(), [3, 1]), side: THREE.DoubleSide });
  // the valance: a pelmet of scallops along the top
  add(st, rbox(2 * PW, 0.5, 0.06, 0.02), velvet, [0, STAGE_Y + PH - 0.3, PROS_Z + 0.2]);
  for (let x = -PW + 0.3; x < PW; x += 0.6) add(st, SPH, velvet, [x, STAGE_Y + PH - 0.55, PROS_Z + 0.2], { scale: [0.3, 0.13, 0.04] });
  for (let x = -PW + 0.15; x < PW; x += 0.3) add(st, geo.cyl(0.012, 0.004, 0.09, 6), gold, [x, STAGE_Y + PH - 0.7, PROS_Z + 0.22], { cast: false });
  // the curtains: tall gathered panels at each side, tied back with gold rope
  for (const s of [-1, 1]) {
    const cg = group(st, [s * (PW - 0.45), STAGE_Y, PROS_Z + 0.12]);
    const prof = [];
    for (let i = 0; i <= 10; i++) { const y = i / 10 * (PH - 0.5); const tie = Math.exp(-(((y - 1.6) / 0.6) ** 2)); prof.push(new THREE.Vector2(0.5 - 0.32 * tie + 0.12 * (y > 1.6 ? (y - 1.6) / (PH - 2.1) : 0), y)); }
    add(cg, new THREE.LatheGeometry(prof, 28, deg(s < 0 ? 90 : -90), Math.PI), velvetS, [0, 0, 0], { scale: [1, 1, 0.35] });
    add(cg, geo.torus(0.2, 0.03), gold, [0, 1.6, 0], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.35, 1] });
    add(cg, SPH, gold, [s * -0.2, 1.5, 0.05], { scale: [0.05, 0.09, 0.05] });
  }
  // the backdrop: a painted night sky; wings either side
  add(st, plane(2 * PW + 0.6, PH), noOutline(toon('#ffffff', { map: tex(backdropTexture()), emissive: '#1a1e40', emissiveIntensity: 0.25 })), [0, STAGE_Y + PH / 2, Z_STAGE_BACK - 0.2], { rot: [0, Math.PI, 0], cast: false });
  add(st, plane(2 * PW + 0.6, PH), noOutline(toon('#ffffff', { map: tex(backdropTexture()), emissive: '#1a1e40', emissiveIntensity: 0.25 })), [0, STAGE_Y + PH / 2, Z_STAGE_BACK - 0.21], { cast: false });
  for (const s of [-1, 1]) add(st, rbox(0.06, PH, 0.9, 0.01), toon('#1c1420'), [s * (PW - 0.1), STAGE_Y + PH / 2, 2.6], { cast: false });
  // the magician's table: a little round table with a red cloth, a top hat on it
  const tb = group(st, [-1.0, STAGE_Y, 2.0]);
  add(tb, geo.cyl(0.02, 0.02, 0.8, 8), darkWood, [0, 0.4, 0]);
  add(tb, geo.cyl(0.22, 0.24, 0.04, 24), darkWood, [0, 0.8, 0]);
  add(tb, new THREE.CylinderGeometry(0.25, 0.32, 0.35, 28, 1, true), toon('#a8121e', { side: THREE.DoubleSide }), [0, 0.65, 0]);
  add(tb, geo.cyl(0.08, 0.08, 0.2, 24), toon('#141418'), [0, 0.92, 0]);
  add(tb, geo.cyl(0.13, 0.13, 0.012, 24), toon('#141418'), [0, 0.825, 0]);
  // the stalls: rows of red plush seats on dark wooden frames
  const plush = toon('#ffffff', { map: tex(plushTexture('#9a1824', '#881420'), [2, 2]) });
  for (const z of ROWS) for (const x of SEATS_X) seat(g, [x, 0, z], plush);
  // a balcony front at the back, gilt, dark above
  add(g, rbox(2 * WX, 0.55, 0.2, 0.03), gilt, [0, 3.2, -5.4]);
  add(g, rbox(2 * WX, 0.4, 0.15, 0.03), toon('#6a1420'), [0, 3.15, -5.3]);
  return { g, SCONCES, FOOT, PW, PH };
}
function seat(parent, pos, plush) {
  const s = group(parent, pos);
  add(s, rbox(0.5, 0.1, 0.46, 0.04), plush, [0, SEAT_H - 0.05, 0.02]);
  add(s, rbox(0.5, 0.56, 0.08, 0.04), plush, [0, SEAT_H + 0.3, -0.24], { rot: [deg(-8), 0, 0] });
  add(s, rbox(0.52, 0.04, 0.1, 0.01), gilt, [0, SEAT_H + 0.6, -0.27], { cast: false });
  for (const dx of [-0.27, 0.27]) {
    add(s, rbox(0.04, SEAT_H + 0.16, 0.5, 0.01), darkWood, [dx, (SEAT_H + 0.16) / 2, -0.02]);
    add(s, rbox(0.06, 0.04, 0.42, 0.01), darkWood, [dx, SEAT_H + 0.18, 0.02]);
  }
  return s;
}

// ------------------------------------------------------------------ props
// the coin: a fat gold sovereign
export function buildCoin(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.03, 0.03, 0.005, 28), noOutline(toon('#f2c040', { emissive: '#a07010', emissiveIntensity: 0.35 })), [0, 0, 0]);
  add(g, geo.torus(0.028, 0.002), toon('#c89020'), [0, 0.0027, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  add(g, geo.torus(0.028, 0.002), toon('#c89020'), [0, -0.0027, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  return g;
}
// an empty watch chain across a waistcoat: from the middle button to the pocket, and a loose end with nothing on it
export function addEmptyChain(c) {
  const j = joint(c.parts.chest, 'chain', 0, 0, 0);
  const m = toon('#e8b830');
  const P = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  const y0 = 0.93;
  add(j, new THREE.TubeGeometry(P([[0.0, 1.2 - y0, 0.122], [0.04, 1.15 - y0, 0.13], [0.09, 1.16 - y0, 0.122]]), 20, 0.0024, 6), m, [0, 0, 0], { cast: false });
  // the loose end: hangs from the button, a clip and nothing else
  const end = add(j, new THREE.TubeGeometry(P([[0.0, 1.2 - y0, 0.124], [-0.02, 1.14 - y0, 0.135], [-0.028, 1.08 - y0, 0.14], [-0.03, 1.04 - y0, 0.14]]), 20, 0.0024, 6), m, [0, 0, 0], { cast: false });
  add(j, geo.torus(0.009, 0.0026), m, [-0.03, 1.03 - y0, 0.14], { cast: false });
  add(j, SPH, m, [0.0, 1.2 - y0, 0.125], { scale: [0.008, 0.008, 0.006], cast: false });
  return { j, end };
}
// a velvet purse on her lap: a pouch with a gathered neck, and its drawstring cut clean: one short end on the purse, the
// other still round her wrist
export function buildPurse(parent) {
  const g = group(parent);
  const vel = toon('#2e5a46'), cord = toon('#d8b860');
  add(g, SPH, vel, [0, 0.045, 0], { scale: [0.085, 0.055, 0.05] });
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; add(g, SPH, vel, [0.026 * Math.cos(a), 0.135, 0.026 * Math.sin(a)], { scale: [0.012, 0.022, 0.012], cast: false }); }
  add(g, geo.cyl(0.022, 0.03, 0.04, 16), vel, [0, 0.11, 0]);
  add(g, geo.torus(0.024, 0.004), cord, [0, 0.11, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  add(g, geo.torus(0.04, 0.003), cord, [0, 0.03, 0], { rot: [Math.PI / 2, 0, 0], scale: [1.6, 1.1, 1], cast: false });
  // the cut end: a short tail of cord, frayed
  const tail = new THREE.CatmullRomCurve3([[0.02, 0.11, 0.02], [0.05, 0.12, 0.05], [0.07, 0.1, 0.075]].map((p) => new THREE.Vector3(...p)));
  add(g, new THREE.TubeGeometry(tail, 12, 0.0035, 6), cord, [0, 0, 0], { cast: false });
  for (let i = 0; i < 4; i++) add(g, geo.cyl(0.0012, 0.0006, 0.018, 4), cord, [0.072 + 0.004 * (i - 1.5), 0.093, 0.08], { rot: [deg(20 + i * 12), 0, deg(-30 + i * 20)], cast: false });
  return g;
}
export function buildCordEnd(parent) {       // the other half of the cut drawstring, dangling from her wrist
  const g = group(parent);
  const cord = toon('#d8b860');
  const c = new THREE.CatmullRomCurve3([[0, 0, 0], [0.01, -0.04, 0.01], [0.0, -0.09, 0.02], [-0.006, -0.12, 0.024]].map((p) => new THREE.Vector3(...p)));
  add(g, new THREE.TubeGeometry(c, 16, 0.0035, 6), cord, [0, 0, 0], { cast: false });
  for (let i = 0; i < 4; i++) add(g, geo.cyl(0.0012, 0.0006, 0.016, 4), cord, [-0.006 + 0.003 * (i - 1.5), -0.13, 0.024], { rot: [deg(-10 + i * 8), 0, deg(-25 + i * 16)], cast: false });
  return g;
}

// ------------------------------------------------------------------ costumes
// gloves: every skin mesh below the wrist turns white
export function addGloves(c, col = '#f6f4ee') {
  const m = toon(col);
  for (const s of ['armL', 'armR']) c.parts[s].wrist.traverse((o) => { if (o.isMesh && c.skinMats.includes(o.material)) o.material = m; });
  return m;
}
// the Great Bellamy: tailcoat tails behind, a white shirt front and bow tie, a tall silk hat
export function addTailcoat(c) {
  const j = joint(c.parts.chest, 'tails', 0, 0, 0);
  const black = toon('#15151b', { side: THREE.DoubleSide });
  const prof = [[0.17, 0.12], [0.165, 0.0], [0.17, -0.2], [0.18, -0.42]].map(([r, y]) => new THREE.Vector2(r, y));
  add(j, new THREE.LatheGeometry(prof, 24, deg(130), deg(100)), black, [0, 0.02, -0.01], { scale: [1, 1, 0.72] });
  // the shirt front, a white bow tie, two lapels of silk
  add(j, SPH, toon('#f6f4ee'), [0, 1.36 - 0.93, 0.112], { scale: [0.06, 0.12, 0.024] });
  for (const s of [-1, 1]) add(j, SPH, toon('#f6f4ee'), [s * 0.022, 1.49 - 0.93, 0.13], { rot: [0, 0, s * 0.5], scale: [0.026, 0.015, 0.012] });
  add(j, SPH, toon('#f6f4ee'), [0, 1.49 - 0.93, 0.135], { scale: [0.011, 0.011, 0.01] });
  for (const s of [-1, 1]) add(j, SPH, toon('#2a2a34'), [s * 0.075, 1.38 - 0.93, 0.112], { rot: [0.08, 0, s * -0.35], scale: [0.03, 0.14, 0.018] });
  for (let i = 0; i < 3; i++) add(j, SPH, toon('#2a2a2a'), [0, 1.38 - i * 0.06 - 0.93, 0.136], { scale: [0.006, 0.006, 0.004], cast: false });
  return j;
}
export function addTopHat(c, col = '#141418') {
  const j = joint(c.parts.headJ, 'tophat', 0, 0.19, -0.004);
  const m = toon(col);
  add(j, geo.cyl(0.098, 0.092, 0.2, 32), m, [0, 0.1, 0]);
  add(j, geo.cyl(0.16, 0.16, 0.012, 40), m, [0, 0.0, 0], { scale: [1, 1, 1.1] });
  add(j, geo.cyl(0.094, 0.094, 0.035, 32), toon('#3a1a20'), [0, 0.025, 0]);
  j.rotation.x = deg(-4);
  return j;
}
// the assistant: a red gown to the floor, a feather in her hair
export function addGown(c, col = '#c41e2c') {
  const j = joint(c.parts.chest, 'gown', 0, 0, 0);
  const m = toon(col, { side: THREE.DoubleSide });
  const prof = [[0.3, -0.88], [0.28, -0.6], [0.24, -0.3], [0.2, -0.05], [0.168, 0.06], [0.176, 0.24], [0.186, 0.4], [0.17, 0.48], [0.13, 0.53]].map(([r, y]) => new THREE.Vector2(r, y));
  add(j, new THREE.LatheGeometry(prof, 48), m, [0, 0, 0], { scale: [1, 1, 0.74] });
  add(j, geo.torus(0.3, 0.016), toon('#f0d070'), [0, -0.88, 0], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.74, 1], cast: false });
  add(j, geo.torus(0.165, 0.012), toon('#f0d070'), [0, 0.06, 0], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.74, 1], cast: false });
  return j;
}
export function addPlume(c, col = '#f4f0ea', band = '#c41e2c') {
  const j = joint(c.parts.headJ, 'plume', 0.06, 0.21, -0.02);
  add(j, SPH, toon(col), [0.01, 0.09, 0], { scale: [0.024, 0.11, 0.012], rot: [0, 0, -0.3] });
  add(j, SPH, toon(col), [-0.015, 0.07, 0], { scale: [0.018, 0.08, 0.01], rot: [0, 0, 0.25] });
  add(j, SPH, toon(band), [0, 0, 0], { scale: [0.024, 0.024, 0.024] });
  return j;
}

// ------------------------------------------------------------------ v2: the haul in her sleeve
// a pearl necklace off its owner: a loose U of pearls, held at its clasp (the origin), hanging down -y
export function buildPearlStrand(parent) {
  const g = group(parent);
  const m = toon('#fbf8ee', { emissive: '#3a3830', emissiveIntensity: 0.2 });
  for (let i = 0; i < 20; i++) { const a = (i / 19) * Math.PI; add(g, SPH, m, [0.06 * Math.cos(a), -0.11 * Math.sin(a), 0.01 * Math.sin(2 * a)], { scale: [0.013, 0.013, 0.013], cast: false }); }
  add(g, SPH, gold, [0.06, 0, 0], { scale: [0.008, 0.008, 0.008], cast: false });
  return g;
}
// a silver cigarette case, flat
export function buildCase(parent) {
  const g = group(parent);
  add(g, rbox(0.085, 0.012, 0.06, 0.005), toon('#c8ccd4', { emissive: '#40444c', emissiveIntensity: 0.3 }), [0, 0, 0]);
  add(g, rbox(0.06, 0.002, 0.04, 0.001), toon('#9aa0aa'), [0, 0.007, 0], { cast: false });
  return g;
}
// a white dove: body, head, beak, two wings on hinges (returned so they can flap)
export function buildDove(parent) {
  const g = group(parent);
  const w = toon('#fafaf6');
  add(g, SPH, w, [0, 0, 0], { scale: [0.045, 0.04, 0.075] });
  add(g, SPH, w, [0, 0.04, 0.06], { scale: [0.028, 0.028, 0.028] });
  add(g, geo.cyl(0.0, 0.007, 0.022, 8), toon('#f0a040'), [0, 0.038, 0.09], { rot: [Math.PI / 2, 0, 0], cast: false });
  for (const s of [-1, 1]) add(g, SPH, toon('#1a1a1a'), [s * 0.016, 0.048, 0.074], { scale: [0.004, 0.004, 0.004], cast: false });
  add(g, SPH, w, [0, 0.005, -0.08], { scale: [0.03, 0.01, 0.05], rot: [0.2, 0, 0] });
  const wings = [-1, 1].map((s) => { const h = group(g, [s * 0.035, 0.02, 0]); add(h, SPH, w, [s * 0.07, 0, -0.01], { scale: [0.075, 0.008, 0.045] }); return h; });
  g.userData.wings = wings;
  return g;
}
// a length of cord (unit length along +y; scale it)
export function buildCord(parent, col = '#d8b860') {
  const g = group(parent);
  add(g, geo.cyl(0.0035, 0.0035, 1, 6), toon(col), [0, 0.5, 0], { cast: false });
  return g;
}
