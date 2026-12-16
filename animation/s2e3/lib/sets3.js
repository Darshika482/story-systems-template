// Beat Holmes, case 03 (The Snow Fox): the Pine Lodge on a snowy morning. The yard (lodge, woodpile, the cabin with
// the painting, two trails of footprints, one with a cane hole beside every other step), the lounge with its fire,
// the ski room, Mr. Vane's room, and the props the clues live on. Primitives and canvas only.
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

// ------------------------------------------------------------------ textures
function snowTexture() {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(3);
  x.fillStyle = '#f2f6fb'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) { x.fillStyle = 'rgba(170,195,225,0.16)'; x.beginPath(); x.ellipse(r() * 256, r() * 256, 18 + r() * 40, 5 + r() * 10, r() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 260; i++) { x.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.9)' : 'rgba(160,185,215,0.35)'; x.fillRect(r() * 256, r() * 256, 2, 2); }
  return c;
}
function logsTexture(a = '#9a6a3e', b = '#8a5c34', gap = '#4a3020') {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  for (let i = 0; i < 8; i++) {
    const gr = x.createLinearGradient(0, i * 32, 0, i * 32 + 32);
    gr.addColorStop(0, gap); gr.addColorStop(0.12, i % 2 ? a : b); gr.addColorStop(0.75, i % 2 ? a : b); gr.addColorStop(1, gap);
    x.fillStyle = gr; x.fillRect(0, i * 32, 256, 32);
    x.fillStyle = 'rgba(0,0,0,0.12)'; x.fillRect((i * 83) % 256, i * 32 + 12, 40, 2);
  }
  return c;
}
function boardsTexture(a = '#8a5a36', b = '#7e5030') {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  for (let i = 0; i < 8; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(0, i * 32, 256, 32); x.fillStyle = 'rgba(0,0,0,0.18)'; x.fillRect((i * 97) % 256, i * 32, 3, 32); x.fillRect(0, i * 32, 256, 2); }
  return c;
}
function stoneTexture(base = '#a9a394', mortar = '#6e695e', seed = 5) {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = mortar; x.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) for (let col = -1; col < 5; col++) {
    const ox = (row % 2) * 32, l = 0.84 + r() * 0.2, cc = new THREE.Color(base).multiplyScalar(l);
    x.fillStyle = '#' + cc.getHexString(); x.beginPath(); x.roundRect(col * 64 + ox + 3, row * 32 + 3, 58, 26, 8); x.fill();
  }
  return c;
}
function wallpaperTexture(base, fg) {
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = base; x.fillRect(0, 0, 256, 256); x.fillStyle = fg;
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {   // little pine trees
    const cx = i * 64 + (j % 2) * 32 + 16, cy = j * 64 + 30;
    x.beginPath(); x.moveTo(cx, cy - 16); x.lineTo(cx + 11, cy + 10); x.lineTo(cx - 11, cy + 10); x.fill(); x.fillRect(cx - 2, cy + 10, 4, 6);
  }
  return c;
}
function frostTexture() {   // a window on a snowy morning: bright, with frost creeping in from the corners
  const c = makeCanvas(256, 320), x = c.getContext('2d'), r = rng(9);
  const gr = x.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#cfe0f2'); gr.addColorStop(0.65, '#eef4fa'); gr.addColorStop(1, '#ffffff');
  x.fillStyle = gr; x.fillRect(0, 0, 256, 320);
  x.fillStyle = '#9fb4c8'; for (const [px, k] of [[30, 1], [90, 0.8], [200, 1.1], [240, 0.7]]) { x.beginPath(); x.moveTo(px, 230 - 70 * k); x.lineTo(px + 22 * k, 236); x.lineTo(px - 22 * k, 236); x.fill(); }
  x.strokeStyle = 'rgba(255,255,255,0.85)'; x.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    const corner = i % 4, cx = corner % 2 ? 256 : 0, cy = corner > 1 ? 320 : 0;
    const a = Math.atan2(160 - cy, 128 - cx) + (r() - 0.5) * 1.4, L = 20 + r() * 60;
    x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * L, cy + Math.sin(a) * L); x.stroke();
  }
  return c;
}
function foxTexture() {   // the Snow Fox: a white fox curled on blue snow, under a pale sky
  const c = makeCanvas(320, 256), x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#9ec4e0'); gr.addColorStop(0.55, '#dceaf5'); gr.addColorStop(0.56, '#b8cde2'); gr.addColorStop(1, '#8fa8c8');
  x.fillStyle = gr; x.fillRect(0, 0, 320, 256);
  x.fillStyle = '#5a7a6a'; for (const [px, h] of [[40, 90], [80, 70], [260, 100], [295, 75]]) { x.beginPath(); x.moveTo(px, 140 - h); x.lineTo(px + 26, 145); x.lineTo(px - 26, 145); x.fill(); }
  x.fillStyle = '#ffffff'; x.strokeStyle = '#5a6a80'; x.lineWidth = 4;
  x.beginPath(); x.ellipse(165, 178, 70, 36, 0, 0, 7); x.fill(); x.stroke();                     // body
  x.beginPath(); x.moveTo(100, 190); x.quadraticCurveTo(60, 150, 120, 140); x.quadraticCurveTo(95, 170, 140, 200); x.fill(); x.stroke();   // tail
  x.beginPath(); x.ellipse(222, 150, 30, 24, -0.3, 0, 7); x.fill(); x.stroke();                   // head
  for (const dx of [0, 22]) { x.beginPath(); x.moveTo(206 + dx, 136); x.lineTo(212 + dx, 108); x.lineTo(224 + dx, 132); x.fill(); x.stroke(); }
  x.beginPath(); x.moveTo(246, 150); x.lineTo(266, 160); x.lineTo(244, 164); x.fill(); x.stroke();   // snout
  x.fillStyle = '#2a2a3a'; x.beginPath(); x.arc(232, 146, 3.5, 0, 7); x.fill(); x.beginPath(); x.arc(265, 160, 3, 0, 7); x.fill();
  return c;
}
function cutTexture() {   // the empty frame: bare boards behind, a ragged margin of canvas left in the frame
  const c = makeCanvas(320, 256), x = c.getContext('2d'), r = rng(14);
  x.fillStyle = '#4a3624'; x.fillRect(0, 0, 320, 256);
  x.fillStyle = 'rgba(0,0,0,0.25)'; for (let i = 0; i < 6; i++) x.fillRect(0, i * 44, 320, 3);
  x.fillStyle = '#d8e4ef';
  const edge = (n, f) => { x.beginPath(); for (let i = 0; i <= n; i++) f(i / n, 8 + r() * 12); x.closePath(); x.fill(); };
  x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 20; i++) x.lineTo(i * 16, 8 + r() * 12); x.lineTo(320, 0); x.fill();
  x.beginPath(); x.moveTo(0, 256); for (let i = 0; i <= 20; i++) x.lineTo(i * 16, 248 - r() * 12); x.lineTo(320, 256); x.fill();
  x.beginPath(); x.moveTo(0, 0); for (let i = 0; i <= 16; i++) x.lineTo(8 + r() * 12, i * 16); x.lineTo(0, 256); x.fill();
  x.beginPath(); x.moveTo(320, 0); for (let i = 0; i <= 16; i++) x.lineTo(312 - r() * 12, i * 16); x.lineTo(320, 256); x.fill();
  void edge;
  return c;
}
function printTexture() {   // one boot print pressed into snow: a sole and a heel, shadowed blue
  const c = makeCanvas(64, 160), x = c.getContext('2d');
  x.filter = 'blur(3px)';
  x.fillStyle = 'rgba(84,110,156,0.8)';
  x.beginPath(); x.ellipse(32, 52, 21, 40, 0, 0, 7); x.fill();
  x.beginPath(); x.ellipse(32, 124, 17, 24, 0, 0, 7); x.fill();
  x.filter = 'none';
  x.fillStyle = 'rgba(70,96,140,0.35)'; for (let i = 0; i < 5; i++) x.fillRect(16, 24 + i * 12, 32, 4);
  return c;
}
function holeTexture() {   // the cane: a small round hole, dark in the middle
  const c = makeCanvas(64, 64), x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 2, 32, 32, 30);
  gr.addColorStop(0, 'rgba(24,36,70,1)'); gr.addColorStop(0.5, 'rgba(50,72,120,0.9)'); gr.addColorStop(1, 'rgba(110,140,180,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  return c;
}
function newsTexture() {
  const c = makeCanvas(256, 160), x = c.getContext('2d');
  x.fillStyle = '#ece6d6'; x.fillRect(0, 0, 256, 160);
  x.fillStyle = '#2a2622'; x.font = '800 28px Poppins'; x.fillText('THE MORNING POST', 12, 34);
  x.fillRect(12, 42, 232, 3);
  for (let col = 0; col < 3; col++) for (let i = 0; i < 9; i++) x.fillRect(12 + col * 80, 56 + i * 11, 68 - (i % 3) * 6, 4);
  return c;
}
function ticketTexture() {
  const c = makeCanvas(256, 112), x = c.getContext('2d');
  x.fillStyle = '#f3d9a0'; x.fillRect(0, 0, 256, 112);
  x.fillStyle = '#8a2a2a'; x.font = '800 30px Poppins'; x.fillText('RAIL', 16, 40); x.font = '600 22px Poppins'; x.fillStyle = '#3a2a20'; x.fillText('10:00 · FIRST', 16, 80);
  x.strokeStyle = '#8a2a2a'; x.lineWidth = 3; x.strokeRect(6, 6, 244, 100);
  return c;
}

// shared materials
const snowM = toon('#ffffff');
const snowGlass = noOutline(toon('#ffffff', { map: tex(frostTexture()), emissive: '#e8f0fa', emissiveIntensity: 0.55 }));
const PRINT = noOutline(toon('#ffffff', { map: tex(printTexture()), transparent: true })); PRINT.depthWrite = false;
const HOLE = noOutline(toon('#ffffff', { map: tex(holeTexture()), transparent: true })); HOLE.depthWrite = false;
const printG = plane(0.13, 0.31), holeG = plane(0.1, 0.1);
export const glowM = noOutline(toon('#ffc77a', { emissive: '#ffae4a', emissiveIntensity: 1.1 }));

// ------------------------------------------------------------------ the yard
function pine(g, x, z, k = 1) {
  const t = group(g, [x, 0, z]);
  add(t, geo.cyl(0.1 * k, 0.16 * k, 1.0 * k, 8), toon('#4a3424'), [0, 0.5 * k, 0]);
  const leaf = toon('#2e4a3a');
  [[1.3, 1.6, 0.9], [1.05, 1.35, 1.85], [0.75, 1.1, 2.7], [0.42, 0.8, 3.4]].forEach(([r, h, y]) => {
    add(t, geo.cyl(0.0, r * k, h * k, 12), leaf, [0, y * k + h * k / 2 - 0.2 * k, 0]);
    add(t, geo.cyl(0.0, r * k * 0.82, h * k * 0.42, 12), snowM, [0, y * k + h * k * 0.79 - 0.2 * k, 0]);
  });
  return t;
}
// A trail of boot prints along a path, out and back (the way back a pace to one side). With cane: a round hole beside
// every other step, always on the same side, as a stick in one hand leaves it.
function trail(parent, path, { cane = false, side = 1, back = 0.42 } = {}) {
  const holes = [], prints = [], g = group(parent);
  const leg = (pts, off) => {
    let i = 0, carry = 0;
    for (let s = 0; s < pts.length - 1; s++) {
      const [ax, az] = pts[s], [bx, bz] = pts[s + 1];
      const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, nx = dz, nz = -dx;
      for (let d = carry; d < L; d += 0.37) {
        const lr = i % 2 ? 1 : -1;
        const px = ax + dx * d + nx * (off + lr * 0.09), pz = az + dz * d + nz * (off + lr * 0.09);
        prints.push(add(g, printG, PRINT, [px, 0.012 + (i % 7) * 1e-4, pz], { rot: [-Math.PI / 2, 0, Math.atan2(-dx, -dz) + Math.PI], cast: false, receive: false }));
        if (cane && lr === side) {
          const hx = ax + dx * (d + 0.08) + nx * (off + side * 0.27), hz = az + dz * (d + 0.08) + nz * (off + side * 0.27);
          holes.push([hx, 0, hz]);
          add(g, holeG, HOLE, [hx, 0.014, hz], { rot: FLAT, cast: false, receive: false });
        }
        i++;
        carry = d + 0.37 - L;
      }
    }
  };
  leg(path, 0);
  leg(path.slice().reverse(), back);
  return { g, holes, prints };
}
// Prints laid one by one along a path (Holmes walking away): each with the distance at which it is made.
export function stepsAlong(parent, pts) {
  const out = []; let i = 0, carry = 0, run = 0;
  for (let s = 0; s < pts.length - 1; s++) {
    const [ax, az] = pts[s], [bx, bz] = pts[s + 1];
    const L = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / L, dz = (bz - az) / L, nx = dz, nz = -dx;
    for (let d = carry; d < L; d += 0.37) {
      const lr = i % 2 ? 1 : -1;
      const m = add(parent, printG, PRINT, [ax + dx * d + nx * lr * 0.09, 0.013, az + dz * d + nz * lr * 0.09], { rot: [-Math.PI / 2, 0, Math.atan2(-dx, -dz) + Math.PI], cast: false, receive: false });
      out.push({ m, d: run + d }); i++; carry = d + 0.37 - L;
    }
    run += L;
  }
  return out;
}

// The Pine Lodge: its back wall at z = 0 faces +z across the yard. The cabin across the yard at (3.5, 12).
export function buildYard(parent) {
  const g = group(parent);
  add(g, plane(220, 220), noOutline(toon('#ffffff', { map: tex(snowTexture(), [60, 60]) })), [0, 0, 0], { rot: FLAT, cast: false });
  // gentle drifts
  for (const [x, z, sx, sz] of [[-7, 9, 3, 2], [8, 6, 2.5, 1.6], [-2, 15, 4, 2], [9, 16, 3, 2.2], [-11, 2, 2.4, 1.8]]) add(g, SPH, snowM, [x, -0.25, z], { scale: [sx, 0.5, sz], cast: false });
  // ---- the lodge
  const lodge = group(g, [0, 0, 0]);
  const W = 12, D = 7, Hh = 3.6;
  const logs = toon('#ffffff', { map: tex(logsTexture(), [6, 2.2]) });
  add(lodge, rbox(W, Hh, D, 0.05), logs, [0, Hh / 2, -D / 2]);
  const pitch = deg(34), half = D / 2 + 0.45, run = half / Math.cos(pitch), rise = Math.tan(pitch) * half;
  const roofM = toon('#5a3a2e');
  for (const s of [-1, 1]) {
    add(lodge, rbox(W + 0.8, 0.16, run, 0.03), roofM, [0, Hh + rise / 2, -D / 2 + s * half / 2], { rot: [s * pitch, 0, 0] });
    add(lodge, rbox(W + 0.9, 0.24, run * 0.98, 0.1), snowM, [0, Hh + rise / 2 + 0.19 / Math.cos(pitch), -D / 2 + s * half / 2], { rot: [s * pitch, 0, 0] });
  }
  const gable = new THREE.Shape(); gable.moveTo(-D / 2, 0); gable.lineTo(D / 2, 0); gable.lineTo(0, Math.tan(pitch) * D / 2); gable.closePath();
  for (const s of [-1, 1]) add(lodge, new THREE.ShapeGeometry(gable), logs, [s * (W / 2 - 0.01), Hh, -D / 2], { rot: [0, s * Math.PI / 2, 0] });
  const stone = toon('#ffffff', { map: tex(stoneTexture(), [1, 3]) });
  add(lodge, rbox(1.0, 3.2, 1.0, 0.04), stone, [-3.2, Hh + 1.6, -2.4]);
  add(lodge, rbox(1.12, 0.16, 1.12, 0.04), snowM, [-3.2, Hh + 3.25, -2.4]);
  const chimneyTop = [-3.2, Hh + 3.4, -2.4];
  // windows (warm, lived in) and two doors onto the yard
  const frame = toon('#efe6d2');
  for (const [x, y] of [[-3.6, 1.6], [3.2, 1.6], [-1.8, 4.5], [1.8, 4.5]]) {
    if (y > 4 && Math.abs(x) > 3) continue;
    const wg = group(lodge, [x, y, 0.03]);
    add(wg, rbox(1.2, 1.3, 0.1, 0.02), frame, [0, 0, 0]);
    add(wg, plane(1.0, 1.1), glowM, [0, 0, 0.06], { cast: false });
    add(wg, rbox(0.05, 1.1, 0.04, 0.01), frame, [0, 0, 0.08]); add(wg, rbox(1.0, 0.05, 0.04, 0.01), frame, [0, 0.1, 0.08]);
    add(wg, rbox(1.4, 0.12, 0.26, 0.04), snowM, [0, -0.7, 0.1]);
  }
  const doors = { back: [0.8, 0, 0.4], side: [-2.2, 0, 0.4] };
  for (const [x] of [doors.back, doors.side]) {
    add(lodge, rbox(1.1, 2.2, 0.1, 0.02), frame, [x, 1.1, 0.02]);
    add(lodge, rbox(0.95, 2.08, 0.08, 0.02), toon('#6a3a26'), [x, 1.04, 0.06]);
    add(lodge, SPH, toon('#d6a93c'), [x + 0.32, 1.0, 0.12], { scale: [0.04, 0.04, 0.04] });
    add(lodge, rbox(1.4, 0.14, 0.7, 0.05), toon('#8a8478'), [x, 0.07, 0.35]);
  }
  // ---- the woodpile: logs under a lean-to, snow on its roof
  const wp = group(g, [-3.5, 0, 6.6]);
  const bark = toon('#6a4a30'), endM = toon('#d8b888');
  for (let row = 0; row < 5; row++) for (let i = 0; i < 9 - (row % 2); i++) {
    const x = -1.0 + i * 0.25 + (row % 2) * 0.125, y = 0.13 + row * 0.22;
    add(wp, geo.cyl(0.11, 0.11, 0.9, 10), bark, [x, y, 0.1], { rot: [Math.PI / 2, 0, 0] });
    add(wp, geo.cyl(0.095, 0.095, 0.02, 10), endM, [x, y, -0.36], { rot: [Math.PI / 2, 0, 0], cast: false });
  }
  for (const s of [-1, 1]) for (const z of [-0.5, 0.7]) add(wp, rbox(0.1, 1.9, 0.1, 0.02), toon('#4a3424'), [s * 1.3, 0.95, z]);
  add(wp, rbox(2.9, 0.1, 1.6, 0.02), roofM, [0, 1.95, 0.1], { rot: [deg(-12), 0, 0] });
  add(wp, rbox(3.0, 0.2, 1.62, 0.08), snowM, [0, 2.08, 0.12], { rot: [deg(-12), 0, 0] });
  add(wp, geo.cyl(0.3, 0.32, 0.45, 14), bark, [1.9, 0.22, -0.6]);
  add(wp, geo.cyl(0.29, 0.29, 0.04, 14), endM, [1.9, 0.46, -0.6]);
  // ---- the cabin: a picture window in the front wall, the painting on the back wall inside
  const cab = group(g, [3.5, 0, 12]);
  const CW = 3.6, CD = 3.0, CH = 2.6, wx0 = -1.05, wx1 = 0.35, wy0 = 0.85, wy1 = 1.95;
  const clogs = toon('#ffffff', { map: tex(logsTexture('#8a5a34', '#7a4e2c'), [2, 1.6]) });
  const fz = -CD / 2;
  add(cab, rbox(wx0 + CW / 2, CH, 0.22, 0.02), clogs, [(-CW / 2 + wx0) / 2, CH / 2, fz]);
  add(cab, rbox(CW / 2 - wx1, CH, 0.22, 0.02), clogs, [(wx1 + CW / 2) / 2, CH / 2, fz]);
  add(cab, rbox(wx1 - wx0, wy0, 0.22, 0.02), clogs, [(wx0 + wx1) / 2, wy0 / 2, fz]);
  add(cab, rbox(wx1 - wx0, CH - wy1, 0.22, 0.02), clogs, [(wx0 + wx1) / 2, (wy1 + CH) / 2, fz]);
  add(cab, rbox(CW, CH, 0.22, 0.02), clogs, [0, CH / 2, CD / 2]);
  for (const s of [-1, 1]) add(cab, rbox(0.22, CH, CD, 0.02), clogs, [s * CW / 2, CH / 2, 0]);
  const inner = toon('#d9bf98', { emissive: '#3a2a18', emissiveIntensity: 0.35 });
  add(cab, plane(CW - 0.3, CH), inner, [0, CH / 2, CD / 2 - 0.12], { rot: [0, Math.PI, 0], cast: false });
  add(cab, plane(CW - 0.3, CD - 0.3), toon('#7a5434'), [0, 0.02, 0], { rot: FLAT, cast: false });
  const cpitch = deg(30), chalf = CD / 2 + 0.35, crun = chalf / Math.cos(cpitch), crise = Math.tan(cpitch) * chalf;
  for (const s of [-1, 1]) {
    add(cab, rbox(CW + 0.6, 0.12, crun, 0.03), roofM, [0, CH + crise / 2, s * chalf / 2], { rot: [s * cpitch, 0, 0] });
    add(cab, rbox(CW + 0.7, 0.22, crun * 0.98, 0.1), snowM, [0, CH + crise / 2 + 0.16, s * chalf / 2], { rot: [s * cpitch, 0, 0] });
  }
  const cg = new THREE.Shape(); cg.moveTo(-CD / 2, 0); cg.lineTo(CD / 2, 0); cg.lineTo(0, Math.tan(cpitch) * CD / 2); cg.closePath();
  for (const s of [-1, 1]) add(cab, new THREE.ShapeGeometry(cg), clogs, [s * (CW / 2 + 0.11), CH, 0], { rot: [0, s * Math.PI / 2, 0] });
  // the window frame, a mullion, snow on the sill
  const wcx = (wx0 + wx1) / 2, wcy = (wy0 + wy1) / 2;
  for (const [w, h, x, y] of [[wx1 - wx0 + 0.16, 0.08, wcx, wy1], [wx1 - wx0 + 0.16, 0.08, wcx, wy0], [0.08, wy1 - wy0, wx0, wcy], [0.08, wy1 - wy0, wx1, wcy]]) add(cab, rbox(w, h, 0.12, 0.01), frame, [x, y, fz - 0.1]);
  add(cab, rbox(wx1 - wx0 + 0.3, 0.14, 0.3, 0.06), snowM, [wcx, wy0 - 0.02, fz - 0.2]);
  // the door
  add(cab, rbox(0.85, 1.95, 0.08, 0.02), toon('#5a3020'), [1.15, 0.98, fz - 0.12]);
  add(cab, SPH, toon('#d6a93c'), [0.86, 0.98, fz - 0.18], { scale: [0.035, 0.035, 0.035] });
  add(cab, rbox(1.2, 0.12, 0.6, 0.05), snowM, [1.15, 0.05, fz - 0.4]);
  // the painting (and the frame it leaves behind), centred in the window seen from the yard
  const pf = group(cab, [wcx, 1.42, CD / 2 - 0.14], Math.PI);
  add(pf, rbox(1.0, 0.82, 0.05, 0.01), toon('#c9a03c'), [0, 0, 0]);
  add(pf, rbox(0.86, 0.68, 0.06, 0.01), toon('#9a7420'), [0, 0, 0.002]);
  const fox = add(pf, plane(0.8, 0.62), noOutline(toon('#ffffff', { map: tex(foxTexture()) })), [0, 0, 0.034], { cast: false });
  const cut = add(pf, plane(0.8, 0.62), noOutline(toon('#ffffff', { map: tex(cutTexture()) })), [0, 0, 0.034], { cast: false });
  cut.visible = false;
  add(pf, SPH, toon('#ffffff', { emissive: '#ffe8b0', emissiveIntensity: 0.6 }), [0, 0.52, 0.06], { scale: [0.18, 0.025, 0.04] });   // a picture light
  // ---- trees, a fence
  for (const [x, z, k] of [[-10, 12, 1.3], [-8.5, 16, 1.1], [8.5, 13, 1.2], [10.5, 9, 1.0], [0, 19, 1.4], [6, 19, 1.1], [-4, 20, 1.2], [12, 3, 1.1], [-13, 5, 1.2], [13, 17, 1.3]]) pine(g, x, z, k);
  for (let i = 0; i < 12; i++) { add(g, rbox(0.09, 0.9, 0.09, 0.01), toon('#5a4030'), [-12 + i * 2.2, 0.45, 18]); add(g, rbox(0.12, 0.08, 0.12, 0.04), snowM, [-12 + i * 2.2, 0.93, 18]); }
  // ---- the trails: to the woodpile (plain) and to the cabin (with the cane)
  const trailW = trail(g, [[doors.side[0], 0.6], [-3.0, 3.2], [-3.4, 5.55]], { back: -0.45 });
  const trailC = trail(g, [[doors.back[0], 0.6], [1.6, 4.0], [3.2, 7.5], [4.55, 10.05]], { cane: true, side: 1, back: -0.48 });
  return { g, chimneyTop, fox, cut, frameAt: pf, doors, holes: trailC.holes, trails: [trailW, trailC], CABIN: [3.5, 0, 12], WIN: [3.5 + wcx, wcy, 12 + fz] };
}

// A patch of untouched snow off to one side, and a boot that presses one print into it.
export function buildPress(parent, at) {
  const g = group(parent, at);
  const boot = group(g, [0, 0, 0]);
  const lea = toon('#3a2a22');
  add(boot, rbox(0.12, 0.07, 0.3, 0.03), toon('#1e1a18'), [0, 0.035, 0.02]);
  add(boot, rbox(0.115, 0.3, 0.13, 0.04), lea, [0, 0.2, -0.06]);
  add(boot, rbox(0.115, 0.1, 0.2, 0.04), lea, [0, 0.09, 0.06]);
  add(boot, geo.cyl(0.07, 0.07, 0.5, 14), toon('#3d4250'), [0, 0.6, -0.06]);     // the trouser leg
  const print = add(g, printG, PRINT.clone(), [0, 0.012, 0.0], { rot: FLAT, cast: false, receive: false });
  print.material.opacity = 0;
  return { g, boot, print };
}

// ------------------------------------------------------------------ rooms
function room(parent, at, { w = 6, d = 5, h = 3.0, wall, floor, skirting = '#4a3020' } = {}) {
  const g = group(parent, at);
  add(g, plane(w, d), noOutline(floor), [0, 0.005, d / 2], { rot: FLAT, cast: false });
  add(g, rbox(w, h, 0.15, 0.01), wall, [0, h / 2, d + 0.075]);
  for (const s of [-1, 1]) add(g, rbox(0.15, h, d, 0.01), wall, [s * (w / 2 + 0.075), h / 2, d / 2]);
  add(g, rbox(w, 0.14, 0.04, 0.01), toon(skirting), [0, 0.07, d - 0.01]);
  for (const s of [-1, 1]) add(g, rbox(0.04, 0.14, d, 0.01), toon(skirting), [s * (w / 2 - 0.01), 0.07, d / 2]);
  add(g, plane(w + 0.3, d + 0.3), toon('#6a4a30'), [0, h, d / 2], { rot: [Math.PI / 2, 0, 0], cast: false });
  return g;
}
function windowOn(g, pos, rotY = Math.PI, w = 1.0, h = 1.25, curtain = '#7a2a2a') {
  const wg = group(g, pos, rotY);
  const fr = toon('#efe6d2');
  add(wg, rbox(w + 0.14, h + 0.14, 0.1, 0.02), fr, [0, 0, 0]);
  add(wg, plane(w, h), snowGlass, [0, 0, 0.055], { cast: false });
  add(wg, rbox(0.04, h, 0.04, 0.01), fr, [0, 0, 0.07]); add(wg, rbox(w, 0.04, 0.04, 0.01), fr, [0, 0.12, 0.07]);
  add(wg, rbox(w + 0.3, 0.06, 0.2, 0.01), fr, [0, -h / 2 - 0.06, 0.08]);
  for (const s of [-1, 1]) add(wg, rbox(0.28, h + 0.5, 0.05, 0.02), toon(curtain), [s * (w / 2 + 0.22), 0.05, 0.12]);
  return wg;
}
function rug(g, pos, w, d, a, b) {
  const c = makeCanvas(256, 180), x = c.getContext('2d');
  x.fillStyle = a; x.fillRect(0, 0, 256, 180); x.strokeStyle = b; x.lineWidth = 10; x.strokeRect(14, 14, 228, 152);
  x.fillStyle = b; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(128, 50 + i * 0); x.lineTo(168, 90); x.lineTo(128, 130); x.lineTo(88, 90); x.closePath(); x.fill(); }
  return add(g, plane(w, d), noOutline(toon('#ffffff', { map: tex(c) })), [pos[0], 0.011, pos[1]], { rot: FLAT, cast: false });
}

// The lounge: log walls, a stone fireplace with a fire, the armchair facing the room, the window onto the yard.
export function buildLounge(parent, at) {
  const W = 6, D = 5.2;
  const g = room(parent, at, { w: W, d: D, h: 3.0, wall: toon('#ffffff', { map: tex(logsTexture('#b07a46', '#a26e3e', '#6a4428'), [3, 2]) }), floor: toon('#ffffff', { map: tex(boardsTexture(), [3, 3]) }) });
  const stone = toon('#ffffff', { map: tex(stoneTexture('#b0a898', '#6e695e', 8), [1.2, 2]) });
  const FX = -1.0;
  add(g, rbox(1.9, 3.0, 0.55, 0.03), stone, [FX, 1.5, D - 0.27]);
  add(g, rbox(1.05, 0.85, 0.2, 0.02), toon('#1e1612'), [FX, 0.52, D - 0.48]);
  add(g, rbox(2.1, 0.12, 0.7, 0.02), toon('#8a8478'), [FX, 0.06, D - 0.62]);
  add(g, rbox(2.1, 0.1, 0.32, 0.02), toon('#6a4428'), [FX, 1.3, D - 0.6]);
  // the fire: logs and flickering flames
  const fire = group(g, [FX, 0.12, D - 0.48]);
  for (const r of [-0.3, 0.3]) add(fire, geo.cyl(0.06, 0.06, 0.7, 10), toon('#4a3020'), [0, 0.06, 0], { rot: [0, r, Math.PI / 2] });
  const flames = [];
  const fm = [noOutline(toon('#ff8a1a', { emissive: '#ff6a00', emissiveIntensity: 2.2 })), noOutline(toon('#ffd04a', { emissive: '#ffb020', emissiveIntensity: 2.6 }))];
  for (const [x, k, m] of [[-0.18, 0.8, 0], [0.0, 1.1, 0], [0.18, 0.85, 0], [-0.07, 0.6, 1], [0.08, 0.66, 1]]) {
    const f = add(fire, geo.cyl(0.0, 0.07 * k, 0.32 * k, 10), fm[m], [x, 0.12 + 0.16 * k, m ? -0.02 : 0], { cast: false });
    flames.push({ f, k, x });
  }
  // mantel things: a clock, two candlesticks, antlers above
  add(g, rbox(0.24, 0.26, 0.12, 0.03), toon('#5a3a26'), [FX, 1.48, D - 0.62]);
  add(g, geo.cyl(0.08, 0.08, 0.01, 20), toon('#f4efe2'), [FX, 1.5, D - 0.69], { rot: [Math.PI / 2, 0, 0], cast: false });
  for (const s of [-1, 1]) add(g, geo.cyl(0.02, 0.035, 0.22, 10), toon('#c9a03c'), [FX + s * 0.7, 1.46, D - 0.62]);
  const ant = toon('#e9dcc0');
  for (const s of [-1, 1]) { add(g, geo.cyl(0.018, 0.026, 0.45, 8), ant, [FX + s * 0.2, 2.35, D - 0.56], { rot: [0, 0, s * -0.9] }); add(g, geo.cyl(0.014, 0.02, 0.2, 8), ant, [FX + s * 0.3, 2.5, D - 0.56], { rot: [0, 0, s * -0.2] }); }
  add(g, rbox(0.26, 0.3, 0.06, 0.03), toon('#5a3a26'), [FX, 2.2, D - 0.55]);
  // the window onto the yard
  const WX = 1.65;
  windowOn(g, [WX, 1.55, D - 0.01], Math.PI, 1.1, 1.3);
  // the armchair, facing the room
  const ch = group(g, [-0.15, 0, 2.55], 0);
  const fab = toon('#7a2a30'), fab2 = toon('#6a2228');
  add(ch, rbox(0.8, 0.3, 0.75, 0.08), fab, [0, 0.3, 0]);
  add(ch, rbox(0.62, 0.14, 0.6, 0.06), fab2, [0, 0.47, -0.04]);
  add(ch, rbox(0.8, 0.8, 0.2, 0.08), fab, [0, 0.75, 0.3]);
  for (const s of [-1, 1]) add(ch, rbox(0.14, 0.32, 0.72, 0.06), fab, [s * 0.36, 0.6, 0.0]);
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) add(ch, geo.cyl(0.03, 0.025, 0.15, 8), toon('#3a2418'), [sx * 0.32, 0.075, sz * 0.3]);
  rug(g, [-0.2, 2.1], 2.2, 1.5, '#d2b688', '#8a3a2a');
  // a side table with tea
  const st = group(g, [-0.95, 0, 2.4]);
  add(st, geo.cyl(0.24, 0.24, 0.04, 20), toon('#6a4428'), [0, 0.58, 0]);
  add(st, geo.cyl(0.03, 0.04, 0.56, 10), toon('#5a3a22'), [0, 0.29, 0]);
  add(st, geo.cyl(0.04, 0.03, 0.06, 14), toon('#ffffff'), [0.04, 0.63, 0.02]);
  add(st, geo.cyl(0.07, 0.07, 0.008, 16), toon('#ffffff'), [0.04, 0.604, 0.02]);
  // a coat rack by the wall, a hunting print
  const art = makeCanvas(256, 180), ax = art.getContext('2d'); ax.fillStyle = '#c8d8e4'; ax.fillRect(0, 0, 256, 180); ax.fillStyle = '#4a6a5a'; ax.beginPath(); ax.moveTo(0, 180); ax.lineTo(90, 60); ax.lineTo(150, 130); ax.lineTo(200, 80); ax.lineTo(256, 180); ax.fill(); ax.fillStyle = '#ffffff'; ax.beginPath(); ax.moveTo(70, 86); ax.lineTo(90, 60); ax.lineTo(110, 84); ax.fill();
  const af = group(g, [-W / 2 + 0.01, 1.75, 1.8], Math.PI / 2);
  add(af, rbox(0.8, 0.6, 0.04, 0.01), toon('#c9a03c'), [0, 0, 0]); add(af, plane(0.72, 0.52), toon('#ffffff', { map: tex(art) }), [0, 0, 0.022], { cast: false });
  return { g, W, D, fire: { g: fire, set(t) { flames.forEach(({ f, k, x }, i) => { const s = 1 + 0.18 * Math.sin(t * (9 + i * 2.3) + i) + 0.1 * Math.sin(t * 23 + i * 4); f.scale.set(1, s, 1); f.position.y = 0.12 + 0.16 * k * s; f.position.x = x + 0.012 * Math.sin(t * 13 + i); }); } }, FIRE: [at[0] + FX, 0.45, at[2] + D - 0.5], WIN: [at[0] + WX, 1.55, at[2] + D - 0.05], CHAIR: [at[0] - 0.15, 0, at[2] + 2.55] };
}

// The ski room: pine planks, a waxing bench with a pair of skis, more skis racked on the wall, a log basket.
export function buildSkiRoom(parent, at) {
  const W = 4.6, D = 4.0;
  const g = room(parent, at, { w: W, d: D, h: 2.8, wall: toon('#ffffff', { map: tex(boardsTexture('#d2a872', '#c89c66'), [1, 3]) }), floor: toon('#ffffff', { map: tex(boardsTexture('#7a5232', '#6e4a2c'), [3, 3]) }) });
  windowOn(g, [-1.3, 1.6, D - 0.01], Math.PI, 0.9, 1.0, '#2f4f6a');
  // the bench, a pair of skis on it, the wax iron
  const BZ = D - 0.55;
  add(g, rbox(2.4, 0.08, 0.55, 0.02), toon('#8a5a34'), [0.5, 0.86, BZ]);
  for (const s of [-1, 1]) add(g, rbox(0.08, 0.82, 0.5, 0.02), toon('#6a4428'), [0.5 + s * 1.1, 0.41, BZ]);
  const skiM = toon('#d8343c'), skiM2 = toon('#2f4f7a');
  for (const [dz, m] of [[-0.08, skiM], [0.08, skiM]]) {
    add(g, rbox(1.9, 0.025, 0.08, 0.01), m, [0.5, 0.915, BZ + dz]);
    add(g, rbox(0.22, 0.025, 0.08, 0.01), m, [-0.52, 0.95, BZ + dz], { rot: [0, 0, deg(-22)] });
  }
  const iron = group(g, [1.15, 0.9, BZ - 0.15]);
  add(iron, rbox(0.22, 0.05, 0.12, 0.02), toon('#9aa0a8'), [0, 0.025, 0]);
  add(iron, rbox(0.16, 0.05, 0.03, 0.01), toon('#2a2a30'), [-0.01, 0.1, 0]);
  for (const s of [-1, 1]) add(iron, rbox(0.03, 0.06, 0.03, 0.01), toon('#2a2a30'), [s * 0.06, 0.07, 0]);
  add(g, rbox(0.1, 0.12, 0.06, 0.02), toon('#e8d050'), [0.0, 0.96, BZ - 0.18]);   // a block of wax
  // the rack: three pairs upright against the wall (no poles in here)
  for (let i = 0; i < 3; i++) for (const dx of [-0.05, 0.05]) {
    const m = [skiM2, toon('#2a8a6a'), toon('#e8e2d0')][i];
    add(g, rbox(0.08, 1.75, 0.025, 0.01), m, [1.3 + i * 0.32 + dx, 0.95, D - 0.08 - 0.03 * i], { rot: [deg(-6), 0, 0] });
  }
  add(g, rbox(1.2, 0.06, 0.12, 0.01), toon('#6a4428'), [1.6, 1.7, D - 0.08]);
  // the log basket by the door: full
  const lb = group(g, [-1.25, 0, 2.75]);
  add(lb, geo.cyl(0.3, 0.26, 0.4, 16, true), toon('#a07848', { side: THREE.DoubleSide }), [0, 0.2, 0]);
  add(lb, geo.cyl(0.26, 0.26, 0.02, 16), toon('#7a5a34'), [0, 0.02, 0]);
  for (let i = 0; i < 7; i++) add(lb, geo.cyl(0.06, 0.06, 0.62, 8), toon('#6a4a30'), [(i % 4 - 1.5) * 0.12, 0.36 + Math.floor(i / 4) * 0.1, (i % 2) * 0.06 - 0.03], { rot: [Math.PI / 2, 0, 0.1 * (i - 3)] });
  // a door mat
  add(g, plane(0.8, 0.55), noOutline(toon('#c2b48a')), [-0.25, 0.012, 2.45], { rot: FLAT, cast: false });
  return { g, W, D, BZ };
}

// Mr. Vane's room: pine-tree paper, the bed with an open suitcase and folded shirts, a train ticket, the window.
export function buildVaneRoom(parent, at) {
  const W = 4.2, D = 3.8;
  const g = room(parent, at, { w: W, d: D, h: 2.8, wall: toon('#ffffff', { map: tex(wallpaperTexture('#d9e2d0', '#a8bca0'), [4, 2]) }), floor: toon('#ffffff', { map: tex(boardsTexture(), [3, 3]) }) });
  windowOn(g, [-0.7, 1.55, D - 0.01], Math.PI, 0.95, 1.2, '#3a4a6a');
  const bed = group(g, [1.25, 0, 2.55]);
  add(bed, rbox(1.3, 0.35, 2.0, 0.04), toon('#5a3a26'), [0, 0.25, 0]);
  add(bed, rbox(1.26, 0.18, 1.96, 0.08), toon('#f1ebdc'), [0, 0.5, 0]);
  add(bed, rbox(1.3, 0.1, 1.3, 0.05), toon('#2f4f6a'), [0, 0.61, -0.35]);
  add(bed, rbox(0.85, 0.14, 0.35, 0.07), toon('#ffffff'), [0, 0.66, 0.75]);
  add(bed, rbox(1.4, 1.1, 0.08, 0.03), toon('#5a3a26'), [0, 0.55, 1.04]);
  // the suitcase, open, lid up toward the wall
  const sc = group(bed, [-0.05, 0.66, -0.2]);
  const leather = toon('#8a5a2e');
  add(sc, rbox(0.7, 0.16, 0.48, 0.03), leather, [0, 0.08, 0]);
  add(sc, rbox(0.62, 0.1, 0.4, 0.02), toon('#e8dcc4'), [0, 0.13, 0]);
  for (const [i, c] of ['#f4f4f0', '#b8cde0', '#f4f4f0'].entries()) add(sc, rbox(0.26, 0.05, 0.18, 0.02), toon(c), [-0.15 + (i % 2) * 0.3, 0.19 + Math.floor(i / 2) * 0.05, -0.08 + (i % 2) * 0.12]);
  const lid = group(sc, [0, 0.16, 0.24]); lid.rotation.x = deg(-100);
  add(lid, rbox(0.7, 0.06, 0.48, 0.03), leather, [0, 0.03, -0.24]);
  for (const s of [-1, 1]) add(sc, rbox(0.05, 0.05, 0.05, 0.01), toon('#d6a93c'), [s * 0.22, 0.17, -0.25]);
  // the ticket on the blanket
  add(bed, plane(0.22, 0.1), noOutline(toon('#ffffff', { map: tex(ticketTexture()) })), [-0.4, 0.672, 0.15], { rot: [-Math.PI / 2, 0, 0.4], cast: false });
  // a chest of drawers with a mirror
  const ch = group(g, [-1.6, 0, 2.6], Math.PI / 2);
  add(ch, rbox(0.9, 0.85, 0.45, 0.02), toon('#6a4428'), [0, 0.425, 0]);
  for (let i = 0; i < 3; i++) add(ch, rbox(0.8, 0.22, 0.02, 0.01), toon('#7a5234'), [0, 0.15 + i * 0.26, -0.23]);
  add(ch, rbox(0.5, 0.6, 0.04, 0.02), toon('#c9a03c'), [0, 1.2, 0.18]);
  add(ch, plane(0.42, 0.52), noOutline(toon('#c8d8e8', { emissive: '#8aa0b8', emissiveIntensity: 0.3 })), [0, 1.2, 0.155], { rot: [0, Math.PI, 0], cast: false });
  rug(g, [-0.3, 1.6], 1.8, 1.2, '#7a5a3a', '#e9e2cf');
  return { g, W, D };
}

// ------------------------------------------------------------------ props
// Boots, wet: snow still packed on the toes and the welts, a dark puddle spreading out from under them.
export function buildWetBoots(parent, pos, rotY = 0, { col = '#3a2a22', snow = 1, puddle = 0.42 } = {}) {
  const b = group(parent, pos, rotY);
  const lea = toon(col), sole = toon('#1e1a18');
  for (const s of [-1, 1]) {
    const k = group(b, [s * 0.1, 0, 0], s * 0.12);
    add(k, rbox(0.11, 0.06, 0.29, 0.03), sole, [0, 0.03, 0.03]);
    add(k, rbox(0.1, 0.3, 0.12, 0.04), lea, [0, 0.19, -0.05]);
    add(k, rbox(0.1, 0.09, 0.18, 0.04), lea, [0, 0.09, 0.07]);
    add(k, geo.torus(0.05, 0.012), toon('#d8cfc0'), [0, 0.34, -0.05], { rot: [Math.PI / 2, 0, 0] });   // wool cuff
    if (snow) for (const [x, y, z, r] of [[0, 0.11, 0.13, 0.05], [0.03, 0.08, 0.16, 0.035], [-0.03, 0.06, 0.08, 0.04], [0.04, 0.03, -0.08, 0.03], [-0.04, 0.03, 0.14, 0.03]]) add(k, SPH, snowM, [x, y, z], { scale: [r * snow, r * 0.75 * snow, r * snow] });
  }
  let pd = null;
  if (puddle) {
    const c = makeCanvas(128, 128), x = c.getContext('2d'), gr = x.createRadialGradient(64, 64, 8, 64, 64, 62);
    gr.addColorStop(0, 'rgba(34,44,62,0.85)'); gr.addColorStop(0.7, 'rgba(34,44,62,0.7)'); gr.addColorStop(1, 'rgba(40,52,70,0)');
    x.fillStyle = gr; x.beginPath(); x.ellipse(64, 64, 62, 52, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.35)'; x.beginPath(); x.ellipse(50, 46, 16, 5, -0.4, 0, 7); x.fill();
    const m = noOutline(toon('#ffffff', { map: tex(c), transparent: true })); m.depthWrite = false;
    pd = add(b, plane(puddle * 1.3, puddle), m, [0, 0.014, 0.05], { rot: FLAT, cast: false, receive: false });
  }
  return { g: b, puddle: pd };
}
// A walking cane: dark wood, a crook handle, a rubber tip. Or a gentleman's stick: black, a silver knob.
export function buildCane(parent, { silver = false } = {}) {
  const g = group(parent);
  const wood = toon(silver ? '#1a1a1e' : '#5a3a22');
  add(g, geo.cyl(0.013, 0.011, 0.86, 10), wood, [0, 0.43, 0]);
  if (silver) add(g, SPH, toon('#d8dce4'), [0, 0.88, 0], { scale: [0.03, 0.035, 0.03] });
  else add(g, geo.torus(0.05, 0.013, Math.PI), wood, [0.05, 0.86, 0]);
  add(g, geo.cyl(0.015, 0.015, 0.04, 10), toon(silver ? '#d8dce4' : '#1e1a18'), [0, 0.02, 0]);
  return g;
}
export function buildNewspaper(parent) {
  const g = group(parent);
  add(g, rbox(0.34, 0.06, 0.24, 0.01), toon('#e2dccb'), [0, 0, 0]);
  add(g, plane(0.32, 0.22), noOutline(toon('#ffffff', { map: tex(newsTexture()) })), [0, 0.031, 0], { rot: FLAT, cast: false });
  return g;
}
export function buildCup(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.045, 0.036, 0.09, 16), toon('#f4efe6'), [0, 0, 0]);
  add(g, geo.cyl(0.04, 0.04, 0.005, 16), toon('#5a3422'), [0, 0.04, 0], { cast: false });
  add(g, geo.torus(0.022, 0.007, Math.PI * 1.3), toon('#f4efe6'), [0.05, 0.0, 0], { rot: [0, 0, -Math.PI * 0.65] });
  return g;
}
export function buildScraper(parent) {   // a ski wax scraper: a flat plastic blade
  const g = group(parent);
  add(g, rbox(0.11, 0.07, 0.008, 0.004), noOutline(toon('#5ab0e0', { transparent: true, opacity: 0.85 })), [0, 0, 0]);
  return g;
}
// Accessories
export function addLapRug(c, col = '#3a5a4a') {   // a tartan rug over the knees of a seated person
  const j = joint(c.parts.pelvis, 'laprug', 0, 0, 0);
  const m = toon(col);
  add(j, rbox(0.4, 0.05, 0.44, 0.03), m, [0, 0.07, 0.2]);
  add(j, rbox(0.4, 0.42, 0.04, 0.02), m, [0, -0.15, 0.43]);
  return j;
}
export function addScarf(c, col = '#e8e2d0') {
  const j = joint(c.parts.chest, 'scarf', 0, 0, 0);
  add(j, geo.torus(0.13, 0.04), toon(col), [0, 0.46, 0], { rot: [Math.PI / 2 + 0.25, 0, 0], scale: [1, 0.78, 1] });
  add(j, rbox(0.08, 0.26, 0.03, 0.02), toon(col), [0.06, 0.32, 0.13], { rot: [0.25, 0, 0.1] });
  return j;
}
export function addBeanie(c, col = '#2f4f7a') {
  const j = joint(c.parts.headJ, 'beanie', 0, 0.12, -0.01);
  add(j, new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, 1.55), toon(col), [0, 0, 0], { scale: [0.13, 0.12, 0.13], rot: [deg(-14), 0, 0] });
  add(j, geo.torus(0.122, 0.022), toon('#e8e2d0'), [0, 0.0, 0.0], { rot: [Math.PI / 2 - 0.24, 0, 0] });
  add(j, SPH, toon('#e8e2d0'), [0, 0.13, -0.02], { scale: [0.04, 0.04, 0.04] });
  return j;
}
export function addPocketSquare(c) {
  const j = joint(c.parts.chest, 'square', 0, 0, 0);
  add(j, rbox(0.05, 0.03, 0.012, 0.005), toon('#c8343c'), [0.09, 0.34, 0.14], { rot: [0.2, 0, 0.1] });
  return j;
}
