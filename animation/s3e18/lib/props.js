// Round 18 props: a hallway at Baker Street, built twice (once for real, once the other way round, behind the glass),
// a tall gilt mirror with nothing in it, a street sign that can read either way, and hands that can play rock, paper, scissors.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, canvasTexture } from '../../src/toon.js';
import { geo } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...pos); if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const tex = (c, rep = [1, 1]) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
const FLAT = [-Math.PI / 2, 0, 0];

export const HW = 0.55, HB = 0.32, HT = 2.18, DEP = 3.0, RXW = 1.75, CEILH = 2.95; // the hole; how deep, wide and high the hall is
export const SIGN = [0.1, 2.2, DEP - 0.03], SW = 1.02, SH = 0.42;
function paperC() { const c = makeCanvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#1f5a5c'; g.fillRect(0, 0, 256, 256); g.fillStyle = 'rgba(0,0,0,0.1)'; for (let x = 0; x < 4; x++) g.fillRect(x * 64, 0, 32, 256); for (const [X, Y] of [[64, 64], [192, 192]]) { g.fillStyle = 'rgba(226,190,110,0.5)'; for (let k = 0; k < 5; k++) { g.save(); g.translate(X, Y + 18); g.rotate((k - 2) * 0.5); g.beginPath(); g.ellipse(0, -26, 7, 22, 0, 0, 7); g.fill(); g.restore(); } g.beginPath(); g.arc(X, Y + 20, 7, 0, 7); g.fill(); } return c; }
function boardsC() { const c = makeCanvas(256, 256), g = c.getContext('2d'); g.fillStyle = '#7a4e30'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { g.fillStyle = ['#84563a', '#744a2e', '#7f5236', '#6e462a'][i]; g.fillRect(i * 64 + 2, 0, 60, 256); g.fillStyle = 'rgba(30,14,6,0.5)'; g.fillRect(i * 64, (i * 97) % 256, 64, 3); } return c; }
// the hall itself, everything on the near side of the mirror wall (z from 0 to DEP)
export function buildHall(parent) {
  const R = group(parent), wood = toon('#4a2a1c'), rail = toon('#5e3826'), brass = toon('#d8a840');
  add(R, new THREE.PlaneGeometry(RXW * 2, DEP), toon('#ffffff', { map: tex(boardsC(), [4.4, 3.8]), outline: false }), [0, 0, DEP / 2], { rot: FLAT, cast: false });
  add(R, rbox(1.3, 0.014, 2.2, 0.006), toon('#8e2434'), [0, 0.008, 1.45], { cast: false }); add(R, rbox(1.12, 0.016, 2.02, 0.006), noOutline(toon('#a83444')), [0, 0.009, 1.45], { cast: false });
  add(R, new THREE.PlaneGeometry(RXW * 2, DEP), toon('#d8d0bc', { outline: false }), [0, CEILH, DEP / 2], { rot: [Math.PI / 2, 0, 0], cast: false });
  const wp = (w) => toon('#ffffff', { map: tex(paperC(), [w / 0.62, CEILH / 0.62]), outline: false });
  for (const s of [-1, 1]) { add(R, new THREE.PlaneGeometry(DEP, CEILH), wp(DEP), [s * RXW, CEILH / 2, DEP / 2], { rot: [0, -s * Math.PI / 2, 0], cast: false }); add(R, rbox(0.03, 0.9, DEP), wood, [s * (RXW - 0.015), 0.45, DEP / 2], { cast: false }); add(R, rbox(0.05, 0.05, DEP), rail, [s * (RXW - 0.025), 0.92, DEP / 2], { cast: false }); }
  add(R, new THREE.PlaneGeometry(RXW * 2, CEILH), wp(RXW * 2), [0, CEILH / 2, DEP], { rot: [0, Math.PI, 0], cast: false });
  add(R, rbox(RXW * 2, 0.9, 0.03), wood, [0, 0.45, DEP - 0.015], { cast: false }); add(R, rbox(RXW * 2, 0.05, 0.05), rail, [0, 0.92, DEP - 0.025], { cast: false }); add(R, rbox(RXW * 2, 0.1, 0.06), toon('#efe6d0'), [0, CEILH - 0.05, DEP - 0.03], { cast: false });
  for (let i = -4; i <= 4; i++) add(R, rbox(0.3, 0.6, 0.012, 0.004), rail, [i * 0.39, 0.46, DEP - 0.034], { cast: false });
  // a coat stand with a coat, an umbrella, and a bowler nobody has claimed
  const cs = group(R, [-1.08, 0, DEP - 0.5]); add(cs, geo.cyl(0.02, 0.028, 1.75, 14), rail, [0, 0.88, 0]); add(cs, geo.cyl(0.2, 0.22, 0.04, 28), rail, [0, 0.02, 0]); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.6; add(cs, geo.cyl(0.011, 0.011, 0.2, 8), rail, [0.08 * Math.cos(a), 1.66, 0.08 * Math.sin(a)], { rot: [Math.sin(a) * 0.9, 0, -Math.cos(a) * 0.9] }); }
  add(cs, geo.sphere(24), toon('#23232b'), [0, 1.79, 0], { scale: [0.105, 0.085, 0.12] }); add(cs, geo.cyl(0.155, 0.155, 0.014, 32), toon('#23232b'), [0, 1.765, 0]);
  add(cs, geo.cyl(0.07, 0.19, 0.95, 20), toon('#3a4a78'), [-0.1, 1.12, -0.08]);
  // sconces
  const L = []; for (const x of [-0.68, 1.05]) { const s = group(R, [x, 1.72, DEP - 0.06]); add(s, rbox(0.07, 0.18, 0.03), brass); add(s, geo.cyl(0.012, 0.012, 0.1, 8), brass, [0, 0, -0.05], { rot: [Math.PI / 2, 0, 0] }); add(s, geo.sphere(20), noOutline(toon('#fff0c4', { emissive: '#ffcf78', emissiveIntensity: 1 })), [0, 0.09, -0.11], { scale: [0.062, 0.08, 0.062], cast: false }); L.push([x, 1.85, DEP - 0.42]); }
  return { R, L };
}
export function buildMirrorWall(parent) {
  const R = group(parent), sh = new THREE.Shape(); sh.moveTo(-RXW, 0); sh.lineTo(RXW, 0); sh.lineTo(RXW, CEILH); sh.lineTo(-RXW, CEILH); sh.closePath(); const h = new THREE.Path(); h.moveTo(-HW, HB); h.lineTo(-HW, HT); h.lineTo(HW, HT); h.lineTo(HW, HB); h.closePath(); sh.holes.push(h);
  add(R, new THREE.ShapeGeometry(sh), toon('#ffffff', { map: tex(paperC(), [1 / 0.62, 1 / 0.62]), outline: false }), [0, 0, 0], { cast: false });
  const wood = toon('#4a2a1c'), rail = toon('#5e3826'); for (const s of [-1, 1]) { const w = RXW - HW - 0.1, x = s * (HW + 0.1 + w / 2); add(R, rbox(w, 0.9, 0.03), wood, [x, 0.45, 0.015], { cast: false }); add(R, rbox(w, 0.05, 0.05), rail, [x, 0.92, 0.025], { cast: false }); }
  add(R, rbox(HW * 2 + 0.2, HB, 0.03), wood, [0, HB / 2 - 0.05, 0.015], { cast: false });
  const g = toon('#e0ac3c'), g2 = toon('#b8842a'), T_ = 0.11, mh = (HB + HT) / 2, hh = HT - HB;
  for (const s of [-1, 1]) { add(R, rbox(T_, hh + 2 * T_, 0.09, 0.03), g, [s * (HW + T_ / 2), mh, 0.03]); add(R, rbox(0.022, hh, 0.1, 0.008), g2, [s * (HW + 0.011), mh, 0.035]); }
  for (const [y, s] of [[HT, 1], [HB, -1]]) { add(R, rbox(HW * 2 + 2 * T_, T_, 0.09, 0.03), g, [0, y + s * T_ / 2, 0.03]); add(R, rbox(HW * 2, 0.022, 0.1, 0.008), g2, [0, y + s * 0.011, 0.035]); }
  add(R, geo.sphere(24), g, [0, HT + 0.17, 0.04], { scale: [0.16, 0.1, 0.05] }); for (const s of [-1, 1]) add(R, geo.sphere(20), g, [s * 0.19, HT + 0.14, 0.04], { scale: [0.1, 0.055, 0.04], rot: [0, 0, -s * 0.3] });
  for (const sx of [-1, 1]) for (const sy of [HB - 0.05, HT + 0.05]) add(R, geo.sphere(20), g, [sx * (HW + 0.055), sy, 0.05], { scale: [0.085, 0.085, 0.05] });
  // the glass, when there is any: the leading edge, and the faintest blue
  const bar = add(R, rbox(0.026, hh, 0.02, 0.006), toon('#dfe8ee'), [0, mh, -0.02], { cast: false }); const tint = add(R, new THREE.PlaneGeometry(1, hh), noOutline(toon('#bfe0f4', { transparent: true, opacity: 0.075, depthWrite: false })), [0, mh, -0.03], { cast: false }); tint.receiveShadow = false;
  return { R, bar, glass(x0) { const w = HW - x0; bar.visible = x0 > -HW + 0.001 && w > 0.001; tint.visible = w > 0.001; bar.position.x = x0; tint.scale.x = Math.max(w, 0.001); tint.position.x = x0 + w / 2; } };
}
function drawSign(g, W, H) { g.fillStyle = '#f4f0e4'; g.fillRect(0, 0, W, H); g.fillStyle = '#17306e'; g.fillRect(12, 12, W - 24, H - 24); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 122px Poppins'; g.fillText('BAKER', W / 2, H * 0.31); g.fillText('STREET', W / 2, H * 0.71); }
// readable from the left up to k (0..1), the wrong way round after that
export function buildSign(parent, pos, ry) {
  const W = 680, H = 280, a = makeCanvas(W, H); drawSign(a.getContext('2d'), W, H); const c = makeCanvas(W, H), x = c.getContext('2d'), t = tex(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const g = group(parent, pos); g.rotation.y = ry; add(g, rbox(SW + 0.03, SH + 0.03, 0.02, 0.008), toon('#f4f0e4'), [0, 0, -0.012]); add(g, new THREE.PlaneGeometry(SW, SH), noOutline(toon('#ffffff', { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.04 })), [0, 0, 0.002], { cast: false });
  let last = -1; return { g, set(k) { k = Math.round(Math.min(1, Math.max(0, k)) * W) / W; if (k === last) return; last = k; x.save(); x.clearRect(0, 0, W, H); x.drawImage(a, 0, 0); if (k < 1) { x.beginPath(); x.rect(k * W, 0, W, H); x.clip(); x.translate(W, 0); x.scale(-1, 1); x.drawImage(a, 0, 0); } x.restore(); t.needsUpdate = true; } };
}
export function buildConsole(parent, pos) { const g = group(parent, pos), w = toon('#5a3220'); add(g, rbox(0.46, 0.04, 0.32), w, [0, 0.84, 0]); add(g, rbox(0.4, 0.09, 0.27), toon('#4a2818'), [0, 0.775, 0]); add(g, geo.sphere(12), toon('#d8a840'), [0, 0.775, 0.145], { scale: [0.015, 0.015, 0.015] }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, geo.cyl(0.018, 0.012, 0.74, 10), w, [sx * 0.18, 0.37, sz * 0.11]); return g; }

// a hand with four two-joint fingers and a thumb. shape({ c: [4 curls 0..1], s: spread, th: thumb tucked 0..1 }).
export function addHand(hand, skin, K = 1.24) {
  hand.children.slice().forEach((o) => { if (o.isMesh) o.visible = false; });
  const g = group(hand); g.scale.setScalar(K); add(g, geo.sphere(24), skin, [0, -0.048, 0], { scale: [0.0195, 0.05, 0.041] }); add(g, geo.sphere(20), skin, [0, -0.012, 0], { scale: [0.018, 0.022, 0.025] });
  const J = [], len = [0.027, 0.031, 0.029, 0.023];
  for (let i = 0; i < 4; i++) { const u = i / 3 * 2 - 1, L = len[i], j = group(g, [0, -0.08 + 0.01 * u * u, -u * 0.0305]); add(j, geo.capsule(0.0101, L), skin, [0, -L / 2 - 0.002, 0]); const m = group(j, [0, -L - 0.006, 0]); add(m, geo.capsule(0.0097, L * 0.85), skin, [0, -L / 2 - 0.002, 0]); J.push([j, m, u]); }
  const th = group(g, [0.004, -0.028, 0.034]), ts = add(th, geo.capsule(0.0115, 0.034), skin, [0, -0.024, 0]); void ts;
  return { g, shape({ c = [0, 0, 0, 0], s = 0.4, th: k = 0 }) { J.forEach(([j, m, u], i) => { const q = c[i]; j.rotation.set(u * 0.36 * s * (1 - q), 0, 0.1 + 1.45 * q); m.rotation.z = 0.12 + 1.65 * q; }); th.rotation.set(-0.55 - 0.35 * s + 0.95 * k, 0, 0.25 + 0.75 * k); } };
}
export const ROCK = { c: [1, 1, 1, 1], s: 0, th: 1 }, PAPER = { c: [0, 0, 0, 0], s: 0.7, th: 0 }, SCISS = { c: [0, 0, 1, 1], s: 1.5, th: 1 }, EASY = { c: [0.12, 0.16, 0.2, 0.24], s: 0.25, th: 0.2 };
export const mixHand = (a, b, k) => ({ c: a.c.map((x, i) => x + (b.c[i] - x) * k), s: a.s + (b.s - a.s) * k, th: a.th + (b.th - a.th) * k });
