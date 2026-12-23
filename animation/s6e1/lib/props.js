// Sherlock Meets Trump: the guest (a cartoon: a swoop of hair and a very long tie), the price tags, a room that turns to gold a little
// more at every cut, his portrait, and the front of the house in the rain with somebody else's name on it.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, canvasTexture } from '../../src/toon.js';
import { geo } from '../../src/rig.js';
import { sculpt } from '../../src/characters.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 28, 18);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true } = {}) { const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o; }
function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const tex = (c, rx = 1, ry = 1) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
const flat = (o) => noOutline(new THREE.MeshBasicMaterial({ fog: false, ...o }));

// ---------------------------------------------------------------- the guest
export function longTie(chest, col, len = 1, z = 0.142) {
  const s = new THREE.Shape(); const b = 0.47 - 0.62 * len; s.moveTo(-0.018, 0.46); s.lineTo(0.018, 0.46); s.lineTo(0.05, b + 0.06); s.lineTo(0, b); s.lineTo(-0.05, b + 0.06); s.closePath();
  const g = group(chest), m = toon(col); add(g, new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false }), m, [0, 0, z]); add(g, rbox(0.05, 0.045, 0.03, 0.012), m, [0, 0.475, z - 0.005]); return g;
}
export function dressGuest(c) {
  const h = c.parts.headJ, m = toon('#f6d06a'), m2 = toon('#e8b94a'), g = group(h);
  add(g, SPH, m, [0.0, 0.178, -0.012], { rot: [-0.1, 0, 0.06], scale: [0.107, 0.066, 0.108] });              // the top
  add(g, SPH, m, [0.004, 0.2, 0.062], { rot: [0.3, 0, 0.14], scale: [0.1, 0.044, 0.062] });                  // the quiff, swept over
  add(g, SPH, m, [0.056, 0.178, 0.092], { rot: [0.2, -0.3, -0.5], scale: [0.05, 0.024, 0.03] });
  for (const s of [-1, 1]) add(g, SPH, m2, [s * 0.092, 0.14, -0.024], { rot: [0.3, 0, 0], scale: [0.017, 0.042, 0.056] });
  add(g, SPH, m2, [0, 0.12, -0.088], { scale: [0.092, 0.085, 0.036] });
  longTie(c.parts.chest, '#d8232e', 1.0, 0.146);
  return g;
}

// ---------------------------------------------------------------- price tags
export function buildTag(parent, text, col = '#ffd23e') {
  const c = makeCanvas(320, 190), x = c.getContext('2d'); x.fillStyle = '#1a1410'; x.beginPath(); x.roundRect(2, 2, 316, 186, 34); x.fill(); x.fillStyle = col; x.beginPath(); x.roundRect(12, 12, 296, 166, 26); x.fill(); x.fillStyle = '#1a1410'; x.beginPath(); x.arc(160, 32, 9, 0, 7); x.fill();
  x.font = '800 104px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 160, 114);
  const g = group(parent); add(g, plane(0.2, 0.119), flat({ map: canvasTexture(c), transparent: true, color: '#f2ead8' }), [0, 0, 0.004], { cast: false }); return g;
}

// ---------------------------------------------------------------- everything he looks at turns to gold
function goldPaperC() {
  const c = makeCanvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#e8b030'; g.fillRect(0, 0, 256, 256); for (let x = 0; x < 256; x += 64) { g.fillStyle = '#dca024'; g.fillRect(x + 26, 0, 12, 256); }
  g.fillStyle = '#ffe08a'; g.font = '800 40px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let y = 0; y < 256; y += 128) for (let x = 0; x < 256; x += 128) { g.fillText('T', x + 32, y + 34); g.fillText('T', x + 96, y + 98); } return c;
}
export function buildGilding(R) {
  const STAGE = { a8822e: 1, '4a2a1a': 1, c89a3c: 1, e9e1cf: 2, '6a2a2a': 2, '7a3b2b': 3, '2f4f3a': 3, '5a3420': 4, '3e2416': 4, '4a2a1c': 4, '3a2016': 4 }, SKIP = new Set(['14100e', 'f4ecd8', '1a1410', 'd8ccb0', 'ffb23e', 'fff0c0', '9adfa8']), items = [];
  R.traverse((o) => {
    if (!o.isMesh || !o.material.isMeshToonMaterial) return; const hex = o.material.color.getHexString(), map = o.material.map, wall = !!map && Math.abs(o.rotation.x) < 1; if (SKIP.has(hex) || (map && !wall)) return;
    o.material = o.material.clone(); o.material.userData = { ...o.material.userData }; const c0 = o.material.color.clone(), L = c0.r * 0.3 + c0.g * 0.6 + c0.b * 0.1;
    let gm = null; if (wall) { gm = tex(goldPaperC(), map.repeat.x, map.repeat.y); }
    items.push({ m: o.material, c0, c1: new THREE.Color(wall ? '#ffffff' : L < 0.03 ? '#c98a18' : '#f4b830'), map, gm, stage: wall ? 5 : STAGE[hex] ?? 5 });
  });
  let cur = -1; return (stage) => { if (stage === cur) return; cur = stage; for (const i of items) { const on = stage >= i.stage; i.m.color.copy(on ? i.c1 : i.c0); if (i.gm) i.m.map = on ? i.gm : i.map; i.m.emissive.set(on ? '#7a4a00' : '#000000'); i.m.emissiveIntensity = on ? 0.4 : 0; } };
}
export function buildPortrait(parent, pos) {      // where the mirror was: him, pleased
  const c = makeCanvas(648, 408), x = c.getContext('2d'), gr = x.createRadialGradient(324, 180, 30, 324, 200, 380); gr.addColorStop(0, '#7ab0e8'); gr.addColorStop(1, '#2a4a8a'); x.fillStyle = gr; x.fillRect(0, 0, 648, 408);
  x.lineWidth = 7; x.strokeStyle = '#1a1410'; const S = (f, d) => { x.beginPath(); d(); x.fillStyle = f; x.fill(); x.stroke(); };
  S('#22305e', () => { x.moveTo(120, 420); x.quadraticCurveTo(140, 290, 270, 270); x.lineTo(378, 270); x.quadraticCurveTo(508, 290, 528, 420); }); S('#ffffff', () => { x.moveTo(276, 268); x.lineTo(324, 350); x.lineTo(372, 268); }); S('#d8232e', () => { x.moveTo(308, 282); x.lineTo(340, 282); x.lineTo(354, 420); x.lineTo(294, 420); x.closePath(); });
  S('#eda878', () => x.ellipse(324, 176, 84, 104, 0, 0, 7)); S('#f6d06a', () => { x.moveTo(232, 150); x.quadraticCurveTo(222, 40, 340, 44); x.quadraticCurveTo(440, 50, 416, 150); x.quadraticCurveTo(396, 96, 330, 108); x.quadraticCurveTo(262, 122, 232, 150); });
  x.fillStyle = '#1a1410'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(324 + s * 32, 172, 9, 6, 0, 0, 7); x.fill(); x.lineWidth = 10; x.strokeStyle = '#d8a040'; x.beginPath(); x.moveTo(324 + s * 14, 152); x.lineTo(324 + s * 52, 144); x.stroke(); } x.strokeStyle = '#1a1410'; x.lineWidth = 6; x.beginPath(); x.moveTo(296, 226); x.quadraticCurveTo(324, 246, 356, 222); x.stroke();
  const g = group(parent, pos), gold = toon('#f4b830', { emissive: '#7a4a00', emissiveIntensity: 0.4 }); add(g, plane(1.08, 0.68), flat({ map: canvasTexture(c), color: '#c8c0b0' }), [0, 0, 0.034], { cast: false }); for (const s of [-1, 1]) { add(g, rbox(1.26, 0.09, 0.08, 0.02), gold, [0, s * 0.38, 0.02]); add(g, rbox(0.09, 0.85, 0.08, 0.02), gold, [s * 0.585, 0, 0.02]); } return g;
}

// ---------------------------------------------------------------- the street: the front of the house, in the rain
function brickC() {
  const c = makeCanvas(512, 512), g = c.getContext('2d'), r = (i) => { const v = Math.sin(i * 91.7) * 43758.5; return v - Math.floor(v); }; g.fillStyle = '#a89c8c'; g.fillRect(0, 0, 512, 512); let n = 0;
  for (let row = 0; row < 14; row++) for (let x = -(row % 2) * 42; x < 512; x += 85.33) { g.fillStyle = ['#9a5a44', '#8c4e3c', '#a4644a', '#824838'][Math.floor(r(++n % 97) * 4)]; g.fillRect(x + 3, row * 36.57 + 3, 79, 31); } return c;
}
export const DOORX = -0.62, WINX = 0.82;
export function buildFront(parent, pos) {
  const g = group(parent, pos), brick = toon('#ffffff', { map: tex(brickC(), 1.1, 1.1), outline: false }), stone = toon('#e6dcc8'), white = toon('#f4eee0'), iron = toon('#23262e');
  const sh = new THREE.Shape(); sh.moveTo(-9, 0); sh.lineTo(9, 0); sh.lineTo(9, 8); sh.lineTo(-9, 8); sh.closePath(); const hole = (x0, x1, y0, y1) => { const h = new THREE.Path(); h.moveTo(x0, y0); h.lineTo(x0, y1); h.lineTo(x1, y1); h.lineTo(x1, y0); h.closePath(); sh.holes.push(h); };
  hole(DOORX - 0.5, DOORX + 0.5, 0, 2.3); hole(WINX - 0.42, WINX + 0.42, 1.0, 2.25);
  add(g, new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: false }), brick, [0, 0, -0.2], { cast: false });
  add(g, plane(1.0, 0.18), stone, [DOORX, 0.01, -0.1], { rot: [-Math.PI / 2, 0, 0], cast: false });
  for (const s of [-1, 1]) { add(g, rbox(0.14, 2.42, 0.1, 0.02), white, [DOORX + s * 0.56, 1.2, 0.02]); add(g, rbox(0.09, 1.4, 0.08, 0.01), white, [WINX + s * 0.45, 1.62, 0.02]); } add(g, rbox(1.4, 0.16, 0.16, 0.02), white, [DOORX, 2.4, 0.04]); add(g, rbox(1.1, 0.1, 0.1, 0.01), white, [WINX, 2.3, 0.02]); add(g, rbox(1.16, 0.09, 0.26, 0.02), stone, [WINX, 0.95, 0.08]);
  // inside, by gold light
  const glow = flat({ color: '#e8a830' }); add(g, new THREE.BoxGeometry(1.4, 2.6, 1.6), flat({ color: '#c88a20', side: THREE.BackSide }), [DOORX, 1.3, -1.0], { cast: false }); add(g, new THREE.BoxGeometry(1.3, 1.7, 1.4), flat({ color: '#d89a28', side: THREE.BackSide }), [WINX + 0.1, 1.62, -0.92], { cast: false }); add(g, plane(0.2, 1.3), glow, [WINX, 1.6, -1.55], { cast: false });
  const door = group(g, [DOORX - 0.49, 0.02, -0.1]), dm = toon('#1c3a2e'), gold = toon('#f4b830', { emissive: '#7a4a00', emissiveIntensity: 0.4 }); add(door, rbox(0.98, 2.26, 0.06, 0.01), dm, [0.49, 1.13, 0]); for (const y of [0.55, 1.62]) for (const s of [-1, 1]) add(door, rbox(0.34, y > 1 ? 0.84 : 0.7, 0.03, 0.01), toon('#24493a'), [0.49 + s * 0.22, y, 0.025]);
  add(door, new THREE.TorusGeometry(0.055, 0.013, 10, 24), gold, [0.49, 1.36, 0.06]); add(door, SPH, gold, [0.86, 1.02, 0.07], { scale: [0.035, 0.035, 0.035] });
  const pc = makeCanvas(256, 110), px = pc.getContext('2d'); px.fillStyle = '#f0c050'; px.fillRect(0, 0, 256, 110); px.strokeStyle = '#6a4a10'; px.lineWidth = 8; px.strokeRect(6, 6, 244, 98); px.fillStyle = '#2a1a08'; px.font = '800 80px Poppins'; px.textAlign = 'center'; px.textBaseline = 'middle'; px.fillText('221B', 128, 60); add(door, plane(0.3, 0.129), flat({ map: canvasTexture(pc), color: '#d8d0c0' }), [0.49, 1.86, 0.045], { cast: false });
  // the sash: it goes up
  const sash = group(g, [WINX, 0, -0.06]), glass = flat({ color: '#f0c060' }); add(sash, plane(0.82, 0.6), glass, [0, 1.31, -0.01], { cast: false }); for (const y of [1.02, 1.62]) add(sash, rbox(0.84, 0.05, 0.05, 0.01), white, [0, y, 0]); for (const s of [-1, 0, 1]) add(sash, rbox(0.04, 0.62, 0.045, 0.01), white, [s * 0.4, 1.32, 0]);
  const top = group(g, [WINX, 0, -0.1]); add(top, plane(0.82, 0.6), glass, [0, 1.94, -0.01], { cast: false }); add(top, rbox(0.84, 0.05, 0.04, 0.01), white, [0, 1.65, 0]); add(top, rbox(0.04, 0.62, 0.04, 0.01), white, [0, 1.94, 0]);
  // the ground, a lamp, railings
  add(g, plane(18, 3.2), toon('#8a8f98', { outline: false }), [0, 0, 1.6], { rot: [-Math.PI / 2, 0, 0], cast: false }); add(g, rbox(18, 0.16, 0.22, 0.03), stone, [0, -0.04, 3.2]); add(g, plane(18, 10), toon('#5c626e', { outline: false }), [0, -0.1, 8.2], { rot: [-Math.PI / 2, 0, 0], cast: false });
  for (let i = -9; i < 9; i += 1) { const s = add(g, plane(0.03, 3.1), flat({ color: '#6e737c' }), [i + 0.3, 0.004, 1.6], { rot: [-Math.PI / 2, 0, 0], cast: false }); s.receiveShadow = false; }
  for (let x = -8.6; x < 8.6; x += 0.17) if (x < DOORX - 0.8 || x > WINX + 0.7) add(g, geo.cyl(0.013, 0.013, 0.95, 6), iron, [x, 0.48, 0.34], { cast: false }); for (const [a, b] of [[-8.6, DOORX - 0.8], [WINX + 0.7, 8.6]]) add(g, rbox(b - a, 0.045, 0.045, 0.01), iron, [(a + b) / 2, 0.95, 0.34]);
  for (const x of [-4.2, 3.6]) { const l = group(g, [x, 0, 2.6]); add(l, geo.cyl(0.05, 0.08, 3, 10), iron, [0, 1.5, 0]); add(l, geo.cyl(0.18, 0.12, 0.4, 6), noOutline(toon('#fff2c8', { emissive: '#ffcf70', emissiveIntensity: 1.0 })), [0, 3.2, 0], { cast: false }); add(l, new THREE.ConeGeometry(0.25, 0.18, 6), iron, [0, 3.48, 0]); }
  for (const [x, y] of [[-2.9, 1.6], [2.9, 1.6], [-2.9, 5], [2.9, 5]]) { add(g, plane(0.9, 1.4), flat({ color: '#3a4658' }), [x, y, 0.01], { cast: false }); for (const s of [-1, 1]) add(g, rbox(0.08, 1.5, 0.07, 0.01), white, [x + s * 0.47, y, 0.02]); add(g, rbox(1.2, 0.09, 0.2, 0.02), stone, [x, y - 0.75, 0.06]); }
  // the sign: five gold letters, thick ones
  const sign = group(g, [0.08, 3.12, 0.2]), mk = (fill, line) => { const c = makeCanvas(1280, 380), x = c.getContext('2d'); x.font = '800 340px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; if (line) { x.strokeStyle = line; x.lineWidth = 34; x.strokeText('TRUMP', 640, 206); } if (fill === 'g') { const q = x.createLinearGradient(0, 60, 0, 330); q.addColorStop(0, '#ffe88a'); q.addColorStop(0.5, '#f6bc30'); q.addColorStop(1, '#c88410'); fill = q; } x.fillStyle = fill; x.fillText('TRUMP', 640, 206); return canvasTexture(c); };
  const side = mk('#8a5a08', '#1a1206'), face = mk('g', '#1a1206'); for (let i = 0; i < 7; i++) add(sign, plane(2.7, 0.8), flat({ map: side, transparent: true, alphaTest: 0.5 }), [0, 0, i * 0.018], { cast: false }); add(sign, plane(2.7, 0.8), flat({ map: face, transparent: true, alphaTest: 0.4 }), [0, 0, 0.13], { cast: false });
  return { g, door, sash, sign };
}
export function buildRain(parent, n = 520) {
  const g = new THREE.BufferGeometry(), p = new Float32Array(n * 6), r = (i) => { const v = Math.sin(i * 127.1 + 3) * 43758.5; return v - Math.floor(v); }; g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const o = new THREE.LineSegments(g, flat({ color: '#e8f2ff' })); o.material = new THREE.LineBasicMaterial({ color: '#e4eefc', transparent: true, opacity: 0.5 }); o.material.userData.outlineParameters = { visible: false }; o.frustumCulled = false; parent.add(o);
  return { o, at(t, c) { for (let i = 0; i < n; i++) { const x = c[0] - 2.4 + 4.8 * r(i), z = c[2] + 0.3 + 3.6 * r(i + 700), u = (r(i + 1400) + t * (1.5 + 0.4 * r(i + 2100))) % 1, y = 4.6 * (1 - u); p.set([x, y, z, x + 0.012, y + 0.16, z], i * 6); } g.attributes.position.needsUpdate = true; } };
}
export function buildPrints(parent) {      // wet footprints from the door to where he stands
  const g = group(parent), m = flat({ color: '#2a1c18', transparent: true, opacity: 0.55 }); for (let i = 0; i < 9; i++) { const k = i / 8, x = -3.3 + 2.5 * k, z = 1.0 - 1.35 * k; for (const [dx, s] of [[0, 0.06], [-0.13, 0.04]]) add(g, new THREE.CircleGeometry(1, 18), m, [x + dx, 0.012, z + (i % 2 ? 0.09 : -0.09)], { rot: [-Math.PI / 2, 0, 0.4], scale: [s * 1.5, s, 1], cast: false }); } return g;
}

// ------------------------------------------------------------------ Holmes's hair: one head of it, the same with the hat and without
// [degrees round from the nose, degrees up]: forehead, temple, sideburn, over the ear, nape
const LINE = [[0, 39], [22, 42], [42, 43], [58, 31], [68, 8], [76, -3], [84, -2], [91, 13], [106, 13], [118, -10], [140, -25], [180, -28]];
function lineAt(a) {
  a = Math.abs(a); let i = 0; while (i < LINE.length - 2 && a > LINE[i + 1][0]) i++;
  const [a0, e0] = LINE[i], [a1, e1] = LINE[i + 1], k = (a - a0) / (a1 - a0); return e0 + (e1 - e0) * k * k * (3 - 2 * k);
}
export function holmesHair(headJ) {
  for (const c of headJ.children) if (c.isMesh && ((c.position.y === 0.104 && c.position.z === -0.006) || (c.position.y === 0.118 && c.position.z === 0.022))) c.visible = false;
  const NA = 144, NV = 30, P = [], I = [], D = Math.PI / 180;
  for (let j = 0; j <= NV + 1; j++) for (let i = 0; i < NA; i++) {
    const a = -180 + 360 * i / NA, k = Math.min(1, j / NV), e = (90 - (90 - lineAt(a)) * k) * D;
    const r = j > NV ? 0.97 : 1.03 + 0.05 * Math.sqrt(Math.max(0, 1 - k ** 5));                     // full on top, a clean edge, tucked in
    P.push(Math.sin(a * D) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a * D) * Math.cos(e) * r);
  }
  for (let j = 0; j <= NV; j++) for (let i = 0; i < NA; i++) { const n = (i + 1) % NA, a = j * NA + i, b = j * NA + n, c = a + NA, d = b + NA; if (j) I.push(a, c, b); I.push(b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I);
  sculpt(g, { taper: 0.34, chin: 1.1, back: 1.07 });
  const m = new THREE.Mesh(g, toon('#2c2522')); m.position.set(0, 0.1, 0); m.scale.set(0.09, 0.13, 0.103); m.castShadow = m.receiveShadow = true; headJ.add(m); return m;
}
