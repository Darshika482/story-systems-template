// Three Watsons: a first-class compartment on a night train, taken apart so that any wall can step out of the way of the camera; the
// luggage (with a gap in it), the case, the bump, three moustaches, and a note.
// Axes: Holmes's bench is at -z and faces +z. The three men sit at +z and face him. The window is at -x, the door at +x.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, canvasTexture } from '../../src/toon.js';
import { geo } from '../../src/rig.js';
import { panelTexture, carpetTexture, plushTexture, ceilingLamp } from '../../s2e5/lib/sets5.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const tex = (c, rx, ry) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const FLAT = [-Math.PI / 2, 0, 0];

function nightC() {      // the country going by at night: stars, hills, a farmhouse with its light on
  const c = makeCanvas(2048, 512), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#0c1838'); g.addColorStop(0.65, '#2c4a86'); g.addColorStop(1, '#1a2c50'); x.fillStyle = g; x.fillRect(0, 0, 2048, 512);
  const r = (i) => { const v = Math.sin(i * 127.1) * 43758.5; return v - Math.floor(v); }; x.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 90; i++) x.fillRect(r(i) * 2048, r(i + 200) * 230, 4, 4);
  const hill = (col, y, a, k) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, 512); for (let i = 0; i <= 128; i++) x.lineTo(i * 16, y + a * Math.sin(i / 128 * Math.PI * 2 * k) + a * 0.5 * Math.sin(i / 128 * Math.PI * 2 * (k * 2 + 1) + 1)); x.lineTo(2048, 512); x.fill(); };
  hill('#1a2e5a', 300, 34, 3); hill('#0e1c3a', 370, 26, 5); for (const [px, py] of [[300, 404], [328, 404], [980, 420], [1500, 396], [1524, 396]]) { x.fillStyle = '#ffd27a'; x.fillRect(px, py, 14, 14); } x.fillStyle = '#081226'; for (let i = 0; i < 26; i++) { const px = r(i + 60) * 2048; for (const o of [-2048, 0, 2048]) { x.beginPath(); x.ellipse(px + o, 490, 34 + 30 * r(i), 50 + 40 * r(i + 9), 0, 0, 7); x.fill(); } }
  return tex(c, 0.62, 1);
}

export const W = 2.3, L = 2.6, HH = 2.42, RY = 1.8, SEAT = 0.47;            // width (x), length (z), height; the rack; the seat
const brass = toon('#d2a640'), dark = toon('#4a2a1a');

export function buildCompartment(parent) {
  const g = group(parent), panel = (rx) => toon('#ffffff', { map: tex(panelTexture('#8e5636', '#7c482a'), rx, 1) });
  const plush = toon('#ffffff', { map: tex(plushTexture('#24605a', '#1c504b'), 3, 2) });
  add(g, plane(W, L), noOutline(toon('#ffffff', { map: tex(carpetTexture('#6a2030', '#5a1a28'), 4, 4) })), [0, 0.004, 0], { rot: FLAT, cast: false });
  const roof = add(g, plane(W, L), noOutline(toon('#e8dcc0')), [0, HH, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  const lamp = ceilingLamp(g, [0, HH, 0]);
  // the two ends: a wall, a bench, a mirror or a picture, a luggage rack
  const end = (s) => {
    const e = group(g, [0, 0, s * L / 2], s < 0 ? 0 : Math.PI);           // inside is +z in its own frame
    add(e, rbox(W, HH, 0.08, 0.01), panel(3), [0, HH / 2, -0.04]);
    add(e, rbox(W, 0.05, 0.03, 0.01), brass, [0, 1.42, 0.01]);
    add(e, rbox(W - 0.04, 0.3, 0.54, 0.02), dark, [0, 0.17, 0.3]); add(e, rbox(W - 0.02, 0.17, 0.6, 0.06), plush, [0, 0.4, 0.31]);
    add(e, rbox(W - 0.02, 0.78, 0.14, 0.06), plush, [0, 0.86, 0.08]);
    for (let i = -2; i <= 2; i++) add(e, SPH, brass, [i * 0.44, 1.02, 0.152], { scale: [0.016, 0.016, 0.01], cast: false });
    const r = group(e, [0, RY, 0]);                                          // the rack: a net shelf between brass rails
    add(r, rbox(W - 0.06, 0.016, 0.38, 0.005), toon('#8a6a38'), [0, 0, 0.21]);
    for (const [y, z] of [[0.0, 0.41], [0.07, 0.41], [0.0, 0.02]]) add(r, geo.cyl(0.011, 0.011, W - 0.04, 10), brass, [0, y, z], { rot: [0, 0, Math.PI / 2] });
    for (const x of [-0.98, -0.33, 0.33, 0.98]) add(r, rbox(0.025, 0.14, 0.03, 0.008), brass, [x, 0.0, 0.41]);
    return { e, r };
  };
  const back = end(-1), front = end(1);
  // luggage. Over Holmes's head there is a gap, exactly one case wide
  const leather = (c) => toon(c), strap = toon('#3a2014');
  const bag = (r, x, w, h, col) => { const b = group(r, [x, 0.01 + h / 2, 0.21]); add(b, rbox(w, h, 0.34, 0.03), leather(col)); for (const k of [-0.28, 0.28]) add(b, rbox(0.035, h + 0.008, 0.35, 0.008), strap, [k * w, 0, 0]); add(b, rbox(0.12, 0.03, 0.02, 0.01), brass, [0, 0.02, 0.18]); return b; };
  bag(back.r, -0.71, 0.74, 0.26, '#7a3a2a'); bag(back.r, -0.66, 0.5, 0.16, '#3a5a6a').position.y = 0.35;
  bag(back.r, 0.62, 0.52, 0.3, '#4a5a34');
  { const hb = group(back.r, [0.66, 0.31, 0.21]); add(hb, geo.cyl(0.15, 0.15, 0.17, 28), toon('#e8d8b8'), [0, 0.09, 0]); add(hb, geo.cyl(0.158, 0.158, 0.04, 28), toon('#b03a48'), [0, 0.18, 0]); }
  bag(front.r, -0.6, 0.6, 0.24, '#5a3a5a'); bag(front.r, 0.3, 0.7, 0.2, '#8a6a3a');
  // the window side
  const win = group(g, [-W / 2, 0, 0], Math.PI / 2);                         // inside is +z in its own frame; x runs along the train
  add(win, rbox(L, 0.98, 0.08, 0.01), panel(3), [0, 0.49, -0.04]); add(win, rbox(L, HH - 1.86, 0.08, 0.01), panel(3), [0, (HH + 1.86) / 2, -0.04]);
  for (const s of [-1, 1]) { add(win, rbox((L - 1.3) / 2, 0.9, 0.08, 0.01), panel(1), [s * (1.3 + (L - 1.3) / 2) / 2, 1.42, -0.04]); add(win, rbox(0.17, 1.02, 0.05, 0.03), toon('#9a2a34'), [s * 0.62, 1.4, 0.03]); }
  const sky = add(win, plane(1.34, 0.92), noOutline(new THREE.MeshBasicMaterial({ map: nightC(), fog: false })), [0, 1.42, -0.06], { cast: false }); add(win, rbox(1.36, 0.04, 0.05, 0.01), brass, [0, 0.99, 0.01]); add(win, geo.cyl(0.016, 0.016, 1.5, 10), brass, [0, 1.9, 0.05], { rot: [0, 0, Math.PI / 2] }); add(win, rbox(0.03, 0.9, 0.03, 0.01), dark, [0, 1.42, -0.02]);
  add(win, rbox(0.52, 0.035, 0.3, 0.01), dark, [0, 0.76, 0.14]);
  // the door side, with a corridor beyond it
  const DW = 0.8, side = group(g, [W / 2, 0, 0], -Math.PI / 2);
  for (const s of [-1, 1]) add(side, rbox((L - DW) / 2, HH, 0.08, 0.01), panel(1), [s * (DW + (L - DW) / 2) / 2, HH / 2, -0.04]);
  add(side, rbox(DW, HH - 2.04, 0.08, 0.01), panel(1), [0, (HH + 2.04) / 2, -0.04]);
  for (const s of [-1, 1]) add(side, rbox(0.05, 2.06, 0.11, 0.01), brass, [s * (DW / 2 + 0.01), 1.03, -0.03]);
  const door = group(side, [0, 0, -0.06]); add(door, rbox(DW, 2.04, 0.035, 0.01), dark, [0, 1.02, 0]); add(door, rbox(DW - 0.2, 0.86, 0.04, 0.01), noOutline(toon('#e9d8b0')), [0, 1.42, 0.0], { cast: false }); add(door, SPH, brass, [-0.32, 0.98, 0.03], { scale: [0.025, 0.025, 0.02] });
  add(side, plane(3.4, HH), panel(4), [0, HH / 2, -0.95], { cast: false }); add(side, plane(3.4, 0.9), noOutline(toon('#5a2030')), [0, 0.003, -0.5], { rot: FLAT, cast: false });
  // the outside of the carriage, for the shot with the wall off
  const shell = group(g), red = toon('#6a1e26'), iron = toon('#22222a');
  add(shell, rbox(W + 0.2, 0.16, L + 0.5, 0.03), toon('#efe2c4'), [0, HH + 0.1, 0]); add(shell, rbox(W + 0.3, 0.2, L + 0.7, 0.08), toon('#5a5c68'), [0, HH + 0.27, 0]); add(shell, rbox(W + 0.2, 0.3, L + 0.5, 0.02), red, [0, -0.16, 0]); add(shell, rbox(W + 0.1, 0.14, L + 0.5, 0.02), iron, [0, -0.36, 0]);
  for (const s of [-1, 1]) add(shell, rbox(W + 0.2, HH + 0.2, 0.2, 0.02), red, [0, HH / 2, s * (L / 2 + 0.18)]);
  for (const z of [-0.72, 0.72]) { const w = group(shell, [W / 2 - 0.1, -0.62, z]); add(w, geo.cyl(0.33, 0.33, 0.1, 32), iron, [0, 0, 0], { rot: [0, 0, Math.PI / 2] }); add(w, geo.cyl(0.24, 0.24, 0.12, 32), toon('#8a3038'), [0.01, 0, 0], { rot: [0, 0, Math.PI / 2] }); add(w, geo.cyl(0.06, 0.06, 0.16, 16), brass, [0.02, 0, 0], { rot: [0, 0, Math.PI / 2] }); }
  add(shell, rbox(0.1, 0.08, 9, 0.01), toon('#9a9ea8'), [W / 2 - 0.1, -0.99, 0]); add(shell, rbox(3.4, 0.4, 9, 0.02), toon('#2a2c3a'), [0, -1.24, 0]);
  return { g, shell, roof, lamp, back: back.e, front: front.e, win, side, view(u, k) { sky.material.map.offset.x = u; sky.material.color.setScalar(k); }, open(k) { door.position.x = -k * DW * 0.98; } };
}

export const CASE = [0.48, 0.33, 0.16];
export function buildCase(parent) {      // the case: brown leather, brass corners, and one of them has taken a knock
  const g = group(parent), [w, h, d] = CASE; add(g, rbox(w, h, d, 0.03), toon('#b8712c')); add(g, rbox(w + 0.004, 0.014, d + 0.004, 0.004), toon('#6a3a14'), [0, h * 0.18, 0]);
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) add(g, rbox(0.065, 0.065, 0.04, 0.012), brass, [x * (w / 2 - 0.026), y * (h / 2 - 0.026), z * (d / 2 - 0.014)], { rot: x > 0 && y > 0 ? [0, 0, 0.5] : [0, 0, 0] });
  for (const x of [-0.13, 0.13]) add(g, rbox(0.05, 0.06, 0.02, 0.008), brass, [x, h * 0.18, d / 2 + 0.004]);
  add(g, new THREE.TorusGeometry(0.06, 0.012, 10, 24, Math.PI), toon('#5a3014'), [0, h / 2 - 0.004, 0]);
  return g;
}
export function buildBump(headJ) {       // on the very top, straight through the hat, with a plaster on it
  const g = group(headJ, [0, 0.232, -0.012]); add(g, SPH, toon('#f08a7a'), [0, 0.03, 0], { scale: [0.052, 0.062, 0.052] }); const p = toon('#f6e8cc');
  for (const a of [0.7, -0.7]) { const r = group(g, [0, 0.045, 0]); r.rotation.y = a; add(r, new THREE.TorusGeometry(0.05, 0.011, 8, 24, Math.PI), p, [0, 0, 0], { scale: [1, 1, 1.4] }); }
  return g;
}
export function buildStars(parent) {     // little stars that go round
  const g = group(parent), sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + Math.PI / 2, r = i % 2 ? 0.014 : 0.032; if (i) sh.lineTo(r * Math.cos(a), r * Math.sin(a)); else sh.moveTo(r * Math.cos(a), r * Math.sin(a)); }
  const m = noOutline(new THREE.MeshBasicMaterial({ color: '#ffd84a', side: THREE.DoubleSide })), ge = new THREE.ShapeGeometry(sh), s = [0, 1, 2, 3].map(() => add(g, ge, m, [0, 0, 0], { cast: false }));
  return { g, at(c, t) { s.forEach((o, i) => { const a = t * 2.6 + i * Math.PI / 2; o.position.set(c[0] + 0.19 * Math.cos(a), c[1] + 0.02 * Math.sin(a * 2), c[2] + 0.19 * Math.sin(a)); o.rotation.z = t * 2 + i; }); } };
}
export function buildTache(parent, kind, col) {
  const g = group(parent), m = toon(col);
  for (const s of [-1, 1]) {
    if (kind === 'thin') { add(g, SPH, m, [s * 0.021, 0, 0], { rot: [0, s * 0.3, -s * 0.12], scale: [0.026, 0.007, 0.008] }); add(g, SPH, m, [s * 0.048, 0.006, -0.01], { rot: [0, 0, s * 0.8], scale: [0.013, 0.005, 0.005] }); }
    if (kind === 'fake') { add(g, SPH, m, [s * 0.025, 0, 0], { rot: [0, s * 0.3, -s * 0.25], scale: [0.034, 0.016, 0.013] }); add(g, SPH, m, [s * 0.06, 0.004, -0.012], { rot: [0, s * 0.4, s * 0.9], scale: [0.024, 0.01, 0.01] }); add(g, SPH, m, [s * 0.071, 0.022, -0.018], { scale: [0.009, 0.009, 0.009] }); }
    if (kind === 'bush') add(g, SPH, m, [s * 0.021, -0.003, 0], { rot: [0, s * 0.3, -s * 0.35], scale: [0.031, 0.015, 0.013] });
  }
  return g;
}
export function addMedals(c) { ['#e0b848', '#c8ccd4', '#c07a3a'].forEach((k, i) => { add(c.parts.chest, rbox(0.022, 0.035, 0.006, 0.003), toon(['#2a4a9a', '#c83a3a', '#2a8a5a'][i]), [0.055 + i * 0.03, 0.42, 0.122 - i * 0.007]); add(c.parts.chest, SPH, toon(k), [0.055 + i * 0.03, 0.39, 0.128 - i * 0.007], { scale: [0.014, 0.014, 0.006] }); }); }
export function buildNote(parent, at) {
  const g = group(parent, at), c = makeCanvas(900, 760), x = c.getContext('2d'); x.fillStyle = '#f6efd8'; x.fillRect(0, 0, 900, 760); x.strokeStyle = 'rgba(90,120,170,0.28)'; x.lineWidth = 4; for (let i = 1; i < 7; i++) { x.beginPath(); x.moveTo(40, i * 106 + 36); x.lineTo(860, i * 106 + 36); x.stroke(); }
  x.fillStyle = '#1c2a5a'; x.font = 'italic 700 92px Poppins'; x.textBaseline = 'alphabetic'; ['Give the case', 'to Watson.', 'Nobody else.'].forEach((s, i) => x.fillText(s, 80, 210 + i * 138)); x.font = 'italic 700 84px Poppins'; x.fillText('S. H.', 620, 680);
  const t = canvasTexture(c); t.anisotropy = 8; add(g, plane(6, 6), noOutline(new THREE.MeshBasicMaterial({ color: '#2a1216', fog: false })), [0, 0, -0.3], { cast: false });
  const p = group(g); add(p, plane(0.94, 0.794), noOutline(new THREE.MeshBasicMaterial({ map: t, color: '#a89c84', fog: false })), [0, 0, 0], { cast: false }); add(p, plane(0.96, 0.814), noOutline(new THREE.MeshBasicMaterial({ color: '#0c0608', fog: false, transparent: true, opacity: 0.5 })), [0.02, -0.025, -0.02], { cast: false });
  return p;
}
