// The Only Witness, case 2: a birthday party that has gone very well for the footman and very badly for Sir Toby.
// A sunny room in mint and white with a raised bay window, a crimson sofa, bunting, balloons, presents, two feet, and the largest cake in
// England, which gets smaller. Costumes for a footman, a cook, a vicar and two gentlemen with moustaches.
// Axes: the bay window is at the back, towards -z. The floor is y = 0, the platform in the bay is y = DAIS.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, canvasTexture, rng } from '../../src/toon.js';
import { geo, joint } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16), PI = Math.PI, FLAT = [-PI / 2, 0, 0];
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale); o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const tex = (c, rx = 1, ry = 1) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };

export const SEAT = 0.44, DAIS = 0.42, SOFA_Z = -1.1, BACK_Z = -2.05, WALL_Z = -3.1, SIDE = 2.7, TOP = 3.7;

// ---------------------------------------------------------------- pictures
function stripeC() { const c = makeCanvas(128, 64), x = c.getContext('2d'); x.fillStyle = '#a5d9cb'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#c3e9de'; x.fillRect(0, 0, 58, 64); x.fillStyle = '#8cc9b9'; x.fillRect(60, 0, 3, 64); x.fillRect(123, 0, 3, 64); return c; }
function floorC() {                                         // honey-coloured herringbone
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(5); x.fillStyle = '#c98f56'; x.fillRect(0, 0, 256, 256);
  for (let i = -8; i < 16; i++) for (let j = -1; j < 9; j++) for (const s of [0, 1]) { x.save(); x.translate(i * 32 + (s ? 16 : 0), j * 32 + (s ? 16 : 0)); x.rotate(s ? PI / 4 : -PI / 4); x.fillStyle = ['#cf965c', '#c48a50', '#d69e64', '#bd8349'][Math.floor(r() * 4)]; x.fillRect(-21, -7, 42, 14); x.strokeStyle = 'rgba(90,50,20,0.35)'; x.lineWidth = 1; x.strokeRect(-21, -7, 42, 14); x.restore(); }
  return c;
}
function gardenC() {                                        // the nicest day of the year
  const c = makeCanvas(768, 640), x = c.getContext('2d'), r = rng(8), g = x.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#7cc4f2'); g.addColorStop(0.62, '#d8f1fb'); x.fillStyle = g; x.fillRect(0, 0, 768, 640);
  x.fillStyle = '#ffffff'; for (const [cx, cy, k] of [[150, 120, 1], [560, 80, 1.25], [380, 200, 0.7]]) for (let i = 0; i < 6; i++) { x.beginPath(); x.ellipse(cx + (i - 2.5) * 26 * k, cy - (i % 2) * 14 * k, 30 * k, 21 * k, 0, 0, 7); x.fill(); }
  x.fillStyle = '#9cd07c'; x.beginPath(); x.moveTo(0, 640); x.lineTo(0, 430); x.quadraticCurveTo(200, 370, 420, 420); x.quadraticCurveTo(620, 460, 768, 400); x.lineTo(768, 640); x.fill();
  for (let i = 0; i < 13; i++) { const px = 30 + i * 60, h = 44 + r() * 50; x.fillStyle = ['#4f9a56', '#5fae62', '#468c50'][i % 3]; x.beginPath(); x.ellipse(px, 424 - h * 0.35, 36, h * 0.75, 0, 0, 7); x.fill(); }
  x.fillStyle = '#b6df92'; x.fillRect(0, 500, 768, 140); return c;
}
function flagC(ch, col) { const c = makeCanvas(96, 112), x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 96, 112); x.fillStyle = '#fffdf6'; x.font = '800 62px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(ch, 48, 40); return c; }
function wishC() {                                          // piped on by somebody who cared
  const c = makeCanvas(512, 224), x = c.getContext('2d'); x.fillStyle = '#fff7ec'; x.fillRect(0, 0, 512, 224); x.fillStyle = '#c4294a'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '800 62px Poppins'; x.fillText('Happy birthday', 256, 72); x.font = '800 82px Poppins'; x.fillText('Sir Toby', 256, 156); return c;
}
function crumbC() { const c = makeCanvas(128, 96), x = c.getContext('2d'), r = rng(3); x.fillStyle = '#f2cb82'; x.fillRect(0, 0, 128, 96); for (let i = 0; i < 90; i++) { x.fillStyle = r() < 0.5 ? '#e4b567' : '#fadfa6'; x.beginPath(); x.arc(r() * 128, r() * 96, 1.5 + r() * 2.6, 0, 7); x.fill(); } x.fillStyle = '#fff4e4'; x.fillRect(0, 44, 128, 10); x.fillStyle = '#d8405c'; x.fillRect(0, 49, 128, 5); return c; }

// ---------------------------------------------------------------- the room
export function buildRoom(scene) {
  const R = group(scene), wall = (rx, ry) => toon('#ffffff', { map: tex(stripeC(), rx, ry), outline: false }), white = toon('#f8f5ec'), whiteD = toon('#e6e1d3'), gold = toon('#e0b244');
  add(R, plane(SIDE * 2, 9), toon('#ffffff', { map: tex(floorC(), 5, 8.4), outline: false }), [0, 0, 1.0], { rot: FLAT, cast: false });
  add(R, plane(SIDE * 2, TOP), wall(9, 1), [0, TOP / 2, WALL_Z], { cast: false }); add(R, plane(SIDE * 2, 9), toon('#fbf8f0', { outline: false }), [0, TOP, 1.0], { rot: [PI / 2, 0, 0], cast: false });
  for (const s of [-1, 1]) {
    add(R, plane(9, TOP), wall(15, 1), [s * SIDE, TOP / 2, 1.0], { rot: [0, -s * PI / 2, 0], cast: false }); const w = group(R, [s * SIDE, 0, 1.0], -s * PI / 2);
    add(w, rbox(9, 0.95, 0.05, 0.01), white, [0, 0.47, 0.02]); add(w, rbox(9, 0.06, 0.09, 0.01), whiteD, [0, 0.97, 0.04]); for (let i = 0; i < 9; i++) add(w, rbox(0.78, 0.6, 0.03, 0.02), whiteD, [-4 + i, 0.5, 0.045]); add(w, rbox(9, 0.13, 0.12, 0.02), white, [0, TOP - 0.06, 0.05]);
  }
  add(R, rbox(SIDE * 2, 0.13, 0.12, 0.02), white, [0, TOP - 0.06, WALL_Z + 0.05]);
  // the platform in the bay: two steps up, white, with a crimson carpet
  add(R, rbox(SIDE * 2, DAIS, 1.5, 0.02), white, [0, DAIS / 2 - 0.005, WALL_Z + 0.75]); add(R, rbox(SIDE * 2, 0.03, 1.56, 0.01), whiteD, [0, DAIS - 0.005, WALL_Z + 0.76]); add(R, rbox(3.3, 0.012, 1.4, 0.004), toon('#c23a52'), [0, DAIS + 0.016, WALL_Z + 0.74], { cast: false });
  // the window: three tall lights, and a garden that has not heard
  const W = group(R, [0, DAIS + 0.62, WALL_Z]), WW = 2.9, WH = 2.24; add(W, plane(WW, WH), noOutline(new THREE.MeshBasicMaterial({ map: tex(gardenC()), fog: false })), [0, WH / 2, 0.02], { cast: false });
  for (const x of [-WW / 2, -WW / 6, WW / 6, WW / 2]) add(W, rbox(0.09, WH, 0.09, 0.015), white, [x, WH / 2, 0.05]); for (const y of [0, WH * 0.62, WH]) add(W, rbox(WW + 0.09, 0.075, 0.09, 0.015), white, [0, y, 0.05]); add(W, rbox(WW + 0.4, 0.07, 0.24, 0.02), white, [0, -0.05, 0.1]);
  const pk = toon('#f08aa4'), pk2 = toon('#e47592'); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) add(W, geo.capsule(0.065, WH + 0.5), i % 2 ? pk : pk2, [s * (WW / 2 + 0.03 + i * 0.1), WH / 2 - 0.06, 0.15 + 0.02 * (i % 2)]); add(W, geo.cyl(0.022, 0.022, WW + 1.3, 12), gold, [0, WH + 0.24, 0.16], { rot: [0, 0, PI / 2] });
  // a rug, some presents nobody is going to open
  add(R, geo.cyl(1.35, 1.35, 0.012, 64), toon('#f3dfae', { outline: false }), [0, 0.006, 0.2], { cast: false }); add(R, geo.cyl(1.18, 1.18, 0.014, 64), toon('#e8879a', { outline: false }), [0, 0.008, 0.2], { cast: false }); add(R, geo.cyl(1.06, 1.06, 0.016, 64), toon('#f3dfae', { outline: false }), [0, 0.01, 0.2], { cast: false });
  const gift = (p, s, a, b, ry = 0) => { const g = group(R, p, ry); add(g, rbox(...s, 0.012), toon(a), [0, s[1] / 2, 0]); for (const k of [0, 1]) add(g, rbox(k ? 0.05 : s[0] + 0.006, s[1] + 0.006, k ? s[2] + 0.006 : 0.05, 0.004), toon(b), [0, s[1] / 2, 0], { cast: false }); for (const k of [-1, 1]) add(g, SPH, toon(b), [k * 0.045, s[1] + 0.028, 0], { rot: [0, 0, k * 0.5], scale: [0.055, 0.03, 0.03] }); };
  gift([-1.62, 0, -0.95], [0.5, 0.36, 0.42], '#f4c43c', '#d43a4e', 0.25); gift([-1.58, 0.36, -0.98], [0.32, 0.24, 0.3], '#4a9ee0', '#fffaf0', -0.2); gift([1.66, 0, -0.9], [0.44, 0.5, 0.42], '#e4506a', '#fff3c8', -0.3); gift([1.6, 0.5, -0.92], [0.28, 0.18, 0.28], '#5cb870', '#f4c43c', 0.3);
  return R;
}
export function buildSofa(parent) {                         // crimson, with a carved gold rail along the back
  const g = group(parent, [0, 0, SOFA_Z]), v = toon('#c22c48'), vd = toon('#a8233d'), gd = toon('#e0b244'), W = 2.06;
  add(g, rbox(W, 0.24, 0.62, 0.05), vd, [0, 0.24, 0]); for (let i = -1; i <= 1; i++) add(g, rbox(W / 3 - 0.02, 0.13, 0.6, 0.055), v, [i * W / 3, SEAT - 0.06, 0.03]);
  add(g, rbox(W, 0.62, 0.15, 0.07), v, [0, 0.72, -0.31]); add(g, rbox(W + 0.02, 0.05, 0.12, 0.024), gd, [0, 1.05, -0.31]); for (let i = 0; i < 7; i++) add(g, SPH, gd, [-0.84 + i * 0.28, 0.8 + 0.05 * (i % 2), -0.232], { scale: [0.017, 0.017, 0.01], cast: false });
  for (const s of [-1, 1]) { add(g, rbox(0.17, 0.4, 0.66, 0.07), v, [s * (W / 2 + 0.05), 0.46, 0]); add(g, geo.cyl(0.095, 0.095, 0.7, 28), v, [s * (W / 2 + 0.07), 0.69, 0], { rot: [PI / 2, 0, 0] }); add(g, geo.cyl(0.05, 0.05, 0.712, 24), gd, [s * (W / 2 + 0.07), 0.69, 0], { rot: [PI / 2, 0, 0] }); for (const z of [-0.26, 0.26]) add(g, geo.cyl(0.035, 0.024, 0.13, 14), gd, [s * (W / 2 - 0.08), 0.065, z]); }
  return g;
}
export function buildFeet(parent, pos) {                    // all that can be seen of the birthday boy
  const g = group(parent, pos), tr = toon('#46506e'), sk = [toon('#f4e2b8'), toon('#d8404e')], sh = toon('#2a1c18'), sole = toon('#c89a62'), F = [];
  for (const s of [-1, 1]) {
    const f = group(g, [s * 0.1, 0, 0]); f.rotation.z = -s * 0.16; add(f, geo.cyl(0.072, 0.08, 0.3, 24), tr, [0, -0.12, 0]); add(f, geo.torus(0.073, 0.012), tr, [0, 0.03, 0], { rot: [PI / 2, 0, 0] });
    for (let i = 0; i < 5; i++) add(f, geo.cyl(0.049, 0.05, 0.034, 20), sk[i % 2], [0, 0.045 + i * 0.033, 0], { cast: false });
    const b = group(f, [0, 0.235, 0.0]); b.rotation.y = s * 0.55; add(b, SPH, sh, [0, 0.012, 0.055], { scale: [0.056, 0.045, 0.135] }); add(b, SPH, sole, [0, 0.046, 0.06], { scale: [0.052, 0.013, 0.13] }); add(b, rbox(0.075, 0.035, 0.06, 0.012), sh, [0, 0.052, -0.045]); F.push(f);
  }
  return { g, F };
}
export function buildBunting(parent) {                      // HAPPY BIRTHDAY SIR TOBY, on two strings
  const g = group(parent), cols = ['#e2475c', '#f2b632', '#3f8fd0', '#4fae72'], cord = toon('#fff8e8'), tri = new THREE.Shape(); tri.moveTo(-0.082, 0); tri.lineTo(0.082, 0); tri.lineTo(0, -0.2); tri.closePath();
  const tg = new THREE.ShapeGeometry(tri), uv = tg.attributes.uv, P = tg.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, P.getX(i) / 0.164 + 0.5, 1 + P.getY(i) / 0.2);
  const FL = []; const row = (txt, y, w, z, sag) => { const n = txt.length, pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([(u - 0.5) * w * 1.16, y + 0.07 - sag * (1 - (2 * u - 1) ** 2), z]); } add(g, geo.tube(pts, 0.006, 40), cord, [0, 0, 0], { cast: false });
    [...txt].forEach((ch, i) => { const u = (i + 0.5) / n, q = ((u - 0.5) * w / (w * 1.16)) * 2, yy = y + 0.065 - sag * (1 - q * q), m = toon('#ffffff', { map: tex(flagC(ch === ' ' ? '' : ch, cols[(i + (y > 3 ? 0 : 2)) % 4])), side: THREE.DoubleSide }); const o = add(g, tg, m, [(u - 0.5) * w, yy, z + 0.008], { cast: false }); FL.push(o); }); };
  row('HAPPY BIRTHDAY', 3.34, 2.5, WALL_Z + 0.42, 0.16); row('SIR TOBY', 2.98, 1.46, WALL_Z + 0.46, 0.12); return { g, FL };
}
export function buildBalloon(parent, col, len = 0.7) {      // origin where the string is tied
  const g = group(parent), m = toon(col), b = group(g, [0, len, 0]); add(b, SPH, m, [0, 0.13, 0], { scale: [0.115, 0.14, 0.115] }); add(b, geo.cone ? geo.cone(0.018, 0.03) : new THREE.ConeGeometry(0.018, 0.03, 12), m, [0, -0.018, 0]); add(b, SPH, noOutline(toon('#ffffff', { transparent: true, opacity: 0.6 })), [-0.045, 0.19, 0.088], { rot: [0, 0, 0.5], scale: [0.018, 0.034, 0.01], cast: false });
  add(g, geo.cyl(0.0028, 0.0028, len, 6), toon('#fff8e8', { outline: false }), [0, len / 2, 0], { cast: false }); return g;
}

// ---------------------------------------------------------------- the largest cake in England
const TIERS = [[0.3, 0.215], [0.222, 0.19], [0.15, 0.17]];   // radius, height, from the tray up
function tier(parent, i, a0, da) {                          // a slab of cake from angle a0 over da (0 = right, anticlockwise from above)
  const [R, H] = TIERS[i], g = group(parent), full = da > 6.28, ice = toon(['#fff7ec', '#ffc4d2', '#fff7ec'][i]), pipe = toon(['#ff9db6', '#fffaf2', '#ff9db6'][i]), ch = toon('#d01f3c'), n = Math.max(14, Math.round(80 * da / 6.283));
  add(g, new THREE.CylinderGeometry(R, R, H, n, 1, true, a0 + PI / 2, da), ice, [0, H / 2, 0]); add(g, new THREE.CircleGeometry(R, n, a0, da), ice, [0, H, 0], { rot: FLAT });
  if (!full) { const cm = toon('#ffffff', { map: tex(crumbC()), side: THREE.DoubleSide }); for (const a of [a0, a0 + da]) { const m = add(g, new THREE.PlaneGeometry(R, H), cm, [R / 2 * Math.cos(a), H / 2, -R / 2 * Math.sin(a)]); m.rotation.y = a; } }
  const N = Math.round(R * 62); for (let k = 0; k < N; k++) { const a = (k + 0.5) / N * PI * 2, u = ((a - a0) % (PI * 2) + PI * 2) % (PI * 2); if (!full && (u < 0.1 || u > da - 0.1)) continue; const x = Math.cos(a), z = -Math.sin(a), s = 0.022;
    add(g, SPH, pipe, [x * R * 1.01, 0.014, z * R * 1.01], { scale: [s, s * 0.85, s], cast: false }); add(g, SPH, pipe, [x * R * 0.92, H + 0.007, z * R * 0.92], { scale: [s, s * 0.8, s], cast: false }); if (k % 3 === 0) add(g, SPH, ch, [x * R * 0.92, H + 0.034, z * R * 0.92], { scale: [0.0155, 0.0155, 0.0155], cast: false });
    if (k % 2 === 0) add(g, SPH, pipe, [x * R * 1.005, H * 0.8 - 0.012 * (k % 4), z * R * 1.005], { scale: [0.016, 0.026, 0.01], cast: false }); }
  return g;
}
// eaten(k): 0 whole · 1 a bite out of the top · 2 the top tier gone · 3 most of the middle gone · 4 half the bottom · 5 crumbs
export function buildBigCake(parent) {
  const g = group(parent), si = toon('#e4eaf0'), H0 = TIERS[0][1], H1 = H0 + TIERS[1][1];
  add(g, geo.cyl(0.385, 0.35, 0.02, 56), si, [0, -0.012, 0]); add(g, geo.torus(0.385, 0.011), si, [0, -0.002, 0], { rot: [PI / 2, 0, 0] }); for (const s of [-1, 1]) add(g, geo.torus(0.045, 0.011), si, [s * 0.415, 0.0, 0], { rot: [PI / 2, 0, 0] });
  const L = [0, 1, 2].map((i) => { const h = group(g, [0, [0, H0, H1][i], 0]); return h; });
  const T = { b: tier(L[0], 0, 0, PI * 2), b2: tier(L[0], 0, 2.35, 2.9), m: tier(L[1], 1, 0, PI * 2), m2: tier(L[1], 1, 1.95, 3.5), t: tier(L[2], 2, 0, PI * 2), t2: tier(L[2], 2, 1.0, 4.9) };
  const wish = add(L[0], new THREE.CylinderGeometry(TIERS[0][0] + 0.003, TIERS[0][0] + 0.003, 0.15, 40, 1, true, -0.62, 1.24), noOutline(toon('#ffffff', { map: tex(wishC()) })), [0, 0.1, 0], { cast: false });
  const top = group(L[2], [0, TIERS[2][1], 0]), cols = ['#3f8fd0', '#f2b632', '#4fae72', '#e2475c', '#9a5fc0'], fl = noOutline(toon('#ffd45c', { emissive: '#ff9a1a', emissiveIntensity: 1.1 })), F = [];
  for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + 0.3, p = [0.07 * Math.cos(a), 0, 0.07 * Math.sin(a)]; add(top, geo.cyl(0.0075, 0.0075, 0.085, 10), toon(cols[i]), [p[0], 0.04, p[2]], { cast: false }); F.push(add(top, SPH, fl, [p[0], 0.103, p[2]], { scale: [0.009, 0.019, 0.009], cast: false })); }
  const crumbs = group(g), r = rng(7); for (let i = 0; i < 46; i++) { const a = r() * PI * 2, d = 0.05 + 0.29 * Math.sqrt(r()), s = 0.006 + 0.01 * r(); add(crumbs, SPH, toon(['#f2cb82', '#fff7ec', '#ff9db6', '#e4b567'][i % 4]), [d * Math.cos(a), s * 0.7, d * Math.sin(a)], { scale: [s * 1.3, s, s], cast: false }); } add(crumbs, SPH, toon('#d01f3c'), [0.09, 0.016, 0.12], { scale: [0.0155, 0.0155, 0.0155] });
  const HT = [H1 + TIERS[2][1], H1 + TIERS[2][1], H1, H1, H0, 0.02];
  return { g, F, height: (k) => HT[k], eaten(k, t = 0) {
    T.t.visible = k === 0; T.t2.visible = k === 1; top.visible = k === 0; T.m.visible = k <= 2; T.m2.visible = k === 3; T.b.visible = k <= 3; T.b2.visible = k === 4; wish.visible = k <= 3; crumbs.visible = k === 5; F.forEach((f, i) => { f.scale.set(0.009, 0.019 * (1 + 0.16 * Math.sin(t * 2 * PI * 3 + i * 2)), 0.009); });
  } };
}
export function buildIcing(c) {                             // set(k): 0 clean · 1 a corner of the mouth · 2 cheeks and nose · 3 everywhere · 4 a perfect moustache as well
  const h = c.parts.headJ, w = toon('#fffaf2', { outlineScale: 0.7 }), p = toon('#ff9db6', { outlineScale: 0.7 }), G = [0, 1, 2, 3].map(() => group(h)), b = (g, m, a, y, s, k = 1) => add(g, SPH, m, [0.103 * Math.sin(a), y, 0.108 * Math.cos(a)], { rot: [0, a, 0.2 * k], scale: [s * 1.25, s, s * 0.6], cast: false });
  b(G[0], w, 0.36, 0.03, 0.013); b(G[0], p, 0.46, 0.043, 0.008); b(G[1], w, 0.62, 0.066, 0.019); b(G[1], p, -0.5, 0.05, 0.016); b(G[1], w, 0.02, 0.094, 0.012); b(G[2], w, -0.72, 0.09, 0.02); b(G[2], p, 0.86, 0.1, 0.017); b(G[2], w, 0.1, -0.002, 0.021); b(G[2], p, -0.2, 0.008, 0.014); b(G[2], w, -0.35, 0.175, 0.016); add(G[2], SPH, toon('#d01f3c'), [0.036, 0.247, 0.05], { scale: [0.017, 0.017, 0.017] });
  for (const s of [-1, 1]) { add(G[3], SPH, w, [s * 0.026, 0.05, 0.113], { rot: [0, s * 0.3, -s * 0.28], scale: [0.034, 0.015, 0.014] }); add(G[3], SPH, w, [s * 0.062, 0.058, 0.1], { rot: [0, s * 0.6, s * 0.6], scale: [0.024, 0.011, 0.011] }); }
  return (k) => G.forEach((g, i) => { g.visible = k > i; });
}

// ---------------------------------------------------------------- costumes
export function dressFootman(c) {                           // sky blue and gold: the one person here who is dressed for a party
  const ch = c.parts.chest, h = c.parts.headJ, gd = toon('#f0c04a'), w = toon('#fffaf0'), bl = toon('#4aa8e0', { side: THREE.DoubleSide }), prof = [[0.172, 0.1], [0.168, 0], [0.176, -0.2], [0.19, -0.44]].map(([r, y]) => new THREE.Vector2(r, y));
  add(ch, new THREE.LatheGeometry(prof, 28, 125 * PI / 180, 110 * PI / 180), bl, [0, 0.02, -0.01], { scale: [1, 1, 0.74] }); add(ch, SPH, w, [0, 0.44, 0.113], { scale: [0.052, 0.12, 0.024] });
  for (let i = 0; i < 3; i++) add(ch, SPH, w, [0, 0.53 - i * 0.036, 0.136 - 0.002 * i], { scale: [0.036 - 0.004 * i, 0.021, 0.017] });
  for (const s of [-1, 1]) { add(ch, geo.tube([[s * 0.058, 0.55, 0.108], [s * 0.066, 0.42, 0.13], [s * 0.05, 0.26, 0.128], [s * 0.034, 0.1, 0.118]], 0.0095, 24), gd, [0, 0, 0], { cast: false }); for (let i = 0; i < 4; i++) add(ch, SPH, gd, [s * (0.094 - 0.006 * i), 0.44 - i * 0.085, 0.112 + 0.004 * i], { scale: [0.0125, 0.0125, 0.008], cast: false }); add(ch, SPH, gd, [s * 0.19, 0.518, 0], { scale: [0.058, 0.018, 0.052] }); }
  for (const [a, y] of [[-0.62, 0.108], [-0.45, 0.1], [-0.56, 0.088], [0.62, 0.108], [0.45, 0.1], [0.56, 0.088]]) add(h, SPH, noOutline(toon('#d08a5c')), [0.1 * Math.sin(a), y, 0.104 * Math.cos(a)], { scale: [0.0042, 0.0042, 0.003], cast: false });
}
export function dressCook(c) {                              // a white apron with a bib, sleeves rolled, flour
  const ch = c.parts.chest, w = toon('#fffdf6', { side: THREE.DoubleSide }); add(ch, new THREE.CylinderGeometry(0.178, 0.186, 0.27, 28, 1, true, -0.85, 1.7), w, [0, 0.31, 0], { scale: [1.02, 1, 0.76] }); for (const s of [-1, 1]) add(ch, geo.tube([[s * 0.118, 0.43, 0.112], [s * 0.125, 0.53, 0.06], [s * 0.1, 0.55, -0.02]], 0.0125, 14), w, [0, 0, 0], { cast: false });
  add(ch, geo.torus(0.171, 0.016), w, [0, 0.13, 0], { rot: [PI / 2, 0, 0], scale: [1, 0.74, 1] });
}
export function lapSkirt(c, col, apron) {                   // a skirt for somebody who is sitting down
  const g = joint(c.parts.pelvis, 'lap', 0, 0, 0), m = toon(col); add(g, rbox(0.44, 0.2, 0.56, 0.09), m, [0, -0.015, 0.2]); add(g, rbox(0.46, 0.5, 0.17, 0.07), m, [0, -0.29, 0.42]); if (apron) { const w = toon('#fffdf6'); add(g, rbox(0.3, 0.205, 0.52, 0.09), w, [0, -0.008, 0.215]); add(g, rbox(0.3, 0.34, 0.176, 0.07), w, [0, -0.19, 0.425]); } return g;
}
export function topHat(c, col = '#1c1c26', band = '#b8324a') { const j = joint(c.parts.headJ, 'topper', 0, 0.185, -0.004), m = toon(col); add(j, geo.cyl(0.166, 0.166, 0.014, 40), m, [0, 0, 0], { scale: [1, 1, 0.94] }); add(j, geo.cyl(0.122, 0.108, 0.23, 36), m, [0, 0.118, 0]); add(j, geo.cyl(0.111, 0.11, 0.04, 36), toon(band), [0, 0.03, 0]); return j; }
export function bowler(c, col = '#5a3a26', band = '#2c1c12') { const j = joint(c.parts.headJ, 'bowler', 0, 0.172, -0.004), m = toon(col); add(j, geo.cyl(0.158, 0.152, 0.014, 40), m, [0, 0, 0], { scale: [1, 1, 1.05] }); add(j, SPH, m, [0, 0.015, 0], { scale: [0.119, 0.112, 0.122] }); add(j, geo.torus(0.158, 0.009), m, [0, 0.004, 0], { rot: [PI / 2, 0, 0], scale: [1, 1.05, 1] }); add(j, geo.cyl(0.121, 0.121, 0.03, 36), toon(band), [0, 0.022, 0]); return j; }
export function vicarHat(c) { const j = joint(c.parts.headJ, 'parson', 0, 0.178, -0.004), m = toon('#23232c'); add(j, geo.cyl(0.215, 0.215, 0.014, 44), m, [0, 0, 0]); add(j, geo.torus(0.215, 0.01), m, [0, 0.006, 0], { rot: [PI / 2, 0, 0] }); add(j, SPH, m, [0, 0.01, 0], { scale: [0.116, 0.085, 0.118] }); add(j, geo.cyl(0.118, 0.118, 0.022, 36), toon('#4a4a58'), [0, 0.016, 0]); return j; }
export function dressVicar(c) { const ch = c.parts.chest; add(ch, geo.torus(0.062, 0.021), toon('#fffdf6'), [0, 0.592, 0.008], { rot: [PI / 2 - 0.2, 0, 0] }); for (let i = 0; i < 6; i++) add(ch, SPH, toon('#4a4a58'), [0, 0.48 - i * 0.07, 0.126 + 0.004 * Math.min(i, 3)], { scale: [0.0085, 0.0085, 0.006], cast: false }); }
export function handlebar(c, col) {                         // waxed, and proud of it
  const h = c.parts.headJ, m = toon(col); for (const s of [-1, 1]) { add(h, SPH, m, [s * 0.026, 0.05, 0.111], { rot: [0, s * 0.3, -s * 0.18], scale: [0.036, 0.0145, 0.0145] }); add(h, geo.tube([[s * 0.05, 0.046, 0.105], [s * 0.088, 0.044, 0.095], [s * 0.112, 0.062, 0.084], [s * 0.106, 0.084, 0.084], [s * 0.09, 0.08, 0.09]], 0.0078, 20), m); }
}
export function walrus(c, col) { const h = c.parts.headJ, m = toon(col); for (const s of [-1, 1]) { add(h, SPH, m, [s * 0.027, 0.04, 0.11], { rot: [0.1, s * 0.3, -s * 0.5], scale: [0.042, 0.022, 0.02] }); add(h, SPH, m, [s * 0.058, 0.012, 0.096], { rot: [0.1, s * 0.6, -s * 1.15], scale: [0.034, 0.018, 0.017] }); } add(h, SPH, m, [0, 0.043, 0.116], { scale: [0.022, 0.02, 0.016] }); }
export function sideWhiskers(c, col) { const h = c.parts.headJ, m = toon(col); for (const s of [-1, 1]) add(h, SPH, m, [s * 0.09, 0.07, 0.03], { rot: [0.1, 0, s * 0.15], scale: [0.016, 0.05, 0.03] }); }
