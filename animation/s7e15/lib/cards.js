// The Only Witness, case 15: the cards, and the clothes people wore to be shown them.
// A CARD is a thin stiff board with one word on it. The same picture is on the front and on the back, and neither of them is a mirror picture, so
// that whoever holds it and whoever looks at it read the same thing. It is not touched by the light of the place it is in: it looks the same everywhere.
// It hangs on its lower edge: set(90) is lying flat, set(0) is up.
import * as THREE from 'three';
import { toon, makeCanvas, rng } from '../../src/toon.js';
import { geo, joint } from '../../src/rig.js';
import { drape } from '../../witness/engine.js';
import { PI, SPH, rbox, add, group, noOutline, basic, merger } from '../../s7e10/lib/bowl.js';

const D = PI / 180, two = { side: THREE.DoubleSide }, NOC = { cast: false, receive: false }, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const INK = { red: '#c4232b', green: '#1d8a3c', blue: '#1f50c4', yellow: '#e8d000' }, LINE = '#1c1a18', CW = 0.42, CH = 0.24, CT = 0.0045, STOCK = '#e6dfcf';

// one word in tall narrow capitals. No fount was narrow enough for nine letters, so these are drawn: every stroke of a letter is the same weight, the
// round ones are round at both ends, and a long word gets narrower letters, never letters that touch. w, h: the letter; s: its uprights; b: its bars
const rr = (P, x, y, w, h, l, r = l) => { P.moveTo(x + l, y); P.lineTo(x + w - r, y); P.arcTo(x + w, y, x + w, y + r, r); P.lineTo(x + w, y + h - r); P.arcTo(x + w, y + h, x + w - r, y + h, r); P.lineTo(x + l, y + h); P.arcTo(x, y + h, x, y + h - l, l); P.lineTo(x, y + l); P.arcTo(x, y, x + l, y, l); P.closePath(); };
const poly = (P, pts) => { pts.forEach(([x, y], i) => (i ? P.lineTo(x, y) : P.moveTo(x, y))); P.closePath(); };
function glyph(x, ch, w, h, s, b) {                          // draws at 0, 0 (top left)
  const R = w * 0.5, f = (fn, rule = 'nonzero') => { const P = new Path2D(); fn(P); x.fill(P, rule); }, bar = (y, l = w, x0 = 0) => f((P) => P.rect(x0, y, l, b)), up = (x0) => f((P) => P.rect(x0, 0, s, h)), ring = () => f((P) => { rr(P, 0, 0, w, h, R); rr(P, s, b, w - 2 * s, h - 2 * b, Math.max(2, R - s)); }, 'evenodd');
  const without = (hole, fn) => { x.save(); const P = new Path2D(); P.rect(-9, -9, w + 18, h + 18); P.rect(...hole); x.clip(P, 'evenodd'); fn(); x.restore(); }, bowl = (y0, y1, k = 1) => f((P) => { const W = w * k, H = y1 - y0, r = Math.min(W * 0.5, H * 0.5); rr(P, 0, y0, W, H, 0, r); rr(P, s, y0 + b, W - 2 * s, H - 2 * b, 0, Math.max(2, r - s)); }, 'evenodd');
  const vee = (x0, W, flip, fat = 0.96) => { const u = s * fat, q = u * 0.5, yi = h * (W / 2 - u) / (W / 2 - q), Y = (y) => (flip ? h - y : y); f((P) => poly(P, [[x0, Y(0)], [x0 + u, Y(0)], [x0 + W / 2, Y(yi)], [x0 + W - u, Y(0)], [x0 + W, Y(0)], [x0 + W / 2 + q, Y(h)], [x0 + W / 2 - q, Y(h)]])); return yi; };
  switch (ch) {
    case 'I': up(0); break; case 'L': up(0); bar(h - b); break; case 'F': up(0); bar(0); bar(h * 0.5 - b * 0.5, w * 0.88); break; case 'E': up(0); bar(0); bar(h * 0.5 - b * 0.5, w * 0.9); bar(h - b); break;
    case 'O': ring(); break; case 'C': without([w * 0.5, h * 0.345, w, h * 0.31], ring); break; case 'G': without([w * 0.5, h * 0.335, w, h * 0.165], ring); bar(h * 0.5, w * 0.48, w * 0.52); break;
    case 'U': f((P) => { P.rect(0, 0, s, h - R); P.rect(w - s, 0, s, h - R); }); without([-9, -9, w + 18, h - R + 8.5], ring); break;
    case 'D': bowl(0, h); break; case 'B': bowl(0, h * 0.5 + b * 0.5, 0.96); bowl(h * 0.5 - b * 0.5, h); break; case 'R': bowl(0, h * 0.54 + b * 0.5); up(0); f((P) => poly(P, [[w * 0.42, h * 0.54], [w * 0.42 + s * 1.05, h * 0.54], [w * 1.02, h], [w * 1.02 - s * 1.08, h]])); break;
    case 'N': up(0); up(w - s); f((P) => poly(P, [[0, 0], [s * 1.06, 0], [w, h], [w - s * 1.06, h]])); break; case 'V': vee(0, w); break; case 'A': { const yi = vee(0, w, true), y = h * 0.7, B = b * 0.86, k = (w / 2 - s * 0.96) * (y + B * 0.5 - h + yi) / yi + s * 0.3; f((P) => P.rect(w / 2 - k, y, 2 * k, B)); break; }
    case 'W': { const W = (w + s * 0.86) / 2; vee(0, W, false, 0.86); vee(w - W, W, false, 0.86); break; } case 'Y': { const u = s * 0.98, y = h * 0.6, yi = y * (w / 2 - u) / (w / 2 - s / 2); f((P) => poly(P, [[0, 0], [u, 0], [w / 2, yi], [w - u, 0], [w, 0], [w / 2 + s / 2, y], [w / 2 + s / 2, h], [w / 2 - s / 2, h], [w / 2 - s / 2, y]])); break; }
    case 'S': { const q = (s + b) / 2, m = q / 2, r = Math.max(4, w / 2 - m); x.lineWidth = q; x.lineCap = 'butt'; x.beginPath(); x.moveTo(w - m, h * 0.325); x.lineTo(w - m, r + m); x.arc(w / 2, r + m, r, 0, -PI, true); x.lineTo(m, h * 0.27); x.bezierCurveTo(m, h * 0.46, w - m, h * 0.5, w - m, h * 0.71); x.lineTo(w - m, h - r - m); x.arc(w / 2, h - r - m, r, 0, PI, false); x.lineTo(m, h * 0.675); x.stroke(); break; }
  }
}
const NEAR = { AV: -0.3, VA: -0.3, FL: 0, YE: -0.06, OW: -0.04, CA: -0.05, VI: -0.02 }, wide = (c) => (c === 'W' ? 1.62 : c === 'A' || c === 'V' || c === 'Y' ? 1.14 : c === 'E' || c === 'F' || c === 'L' ? 0.88 : 1.0);
function cardC(word, ink) {
  const W = 1680, H = 960, c = makeCanvas(W, H), x = c.getContext('2d'), L = [...word], n = L.length, h = H * (n > 8 ? 0.56 : 0.6), room = W * (n > 8 ? 0.9 : 0.885); x.fillStyle = STOCK; x.fillRect(0, 0, W, H);
  const lay = (w) => { const s = clamp(w * (n > 8 ? 0.35 : 0.325), 30, h * 0.185), g = (n > 8 ? 0.12 : 0.13) * w + 12; let u = 0; const P = L.map((ch, i) => { const cw = ch === 'I' ? s : w * wide(ch), pr = L[i - 1]; if (i) u += g + w * (NEAR[pr + ch] || 0); const q = [ch, u, cw]; u += cw; return q; }); return { P, u, s }; };
  let a = 60, b = h * 0.6; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (lay(m).u > room) b = m; else a = m; } const o = lay(a);
  // the ink, and round every letter of every card the same thin dark line: yellow is a weak colour on cream, and nobody is to have an easier card than anybody else
  const lay_ = makeCanvas(W, H), q = lay_.getContext('2d'); q.fillStyle = q.strokeStyle = LINE; for (const [ch, u, cw] of o.P) { q.save(); q.translate((W - o.u) / 2 + u, (H - h) / 2); glyph(q, ch, cw, h, o.s, Math.min(o.s * 1.02, h * 0.15)); q.restore(); }
  for (let i = 0; i < 28; i++) x.drawImage(lay_, 4 * Math.cos(i / 14 * PI), 4 * Math.sin(i / 14 * PI)); q.globalCompositeOperation = 'source-in'; q.fillStyle = INK[ink]; q.fillRect(0, 0, W, H); x.drawImage(lay_, 0, 0); return c;
}
const SHAPE = (() => { const w = CW / 2, h = CH / 2, r = 0.016, s = new THREE.Shape(); s.moveTo(-w + r, -h); s.lineTo(w - r, -h); s.absarc(w - r, -h + r, r, -PI / 2, 0); s.lineTo(w, h - r); s.absarc(w - r, h - r, r, 0, PI / 2); s.lineTo(-w + r, h); s.absarc(-w + r, h - r, r, PI / 2, PI); s.lineTo(-w, -h + r); s.absarc(-w + r, -h + r, r, PI, 1.5 * PI); return s; })();
const TEX = {}, faceOf = (word, ink) => TEX[word + ink] ||= (() => { const t = new THREE.CanvasTexture(cardC(word, ink)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / CW, 1 / CH); t.offset.set(0.5, 0.5); t.anisotropy = 16; return t; })();
export function buildCard(parent, word, ink) {
  const g = group(parent), h = group(g), f = basic({ map: faceOf(word, ink) }), e = basic({ color: '#b3aa96' }), sg = new THREE.ShapeGeometry(SHAPE, 10);
  add(h, new THREE.ExtrudeGeometry(SHAPE, { depth: CT, bevelEnabled: false, curveSegments: 10 }), e, [0, CH / 2, -CT / 2], { cast: true, receive: false }); add(h, sg, f, [0, CH / 2, CT / 2 + 0.0004], NOC); add(h, sg, f, [0, CH / 2, -CT / 2 - 0.0004], { rot: [0, PI, 0], ...NOC });
  const tip = group(h, [0, CH, 0]); return { g, h, tip, set(a) { h.rotation.x = a * D; const k = clamp(Math.cos(a * D)); f.color.setScalar(0.42 + 0.58 * k ** 0.6); e.color.set('#b3aa96').multiplyScalar(0.5 + 0.5 * k); } };
}
// a whole pack of them. It stands on its long edge; y = 0 is the bottom. set(k): 1 is a pack as it comes, 0 is a pack that has been squared
export function buildPack(parent, n = 13) {
  const g = group(parent), c = makeCanvas(840, 480), x = c.getContext('2d'), r = rng(8), O = [], G = new THREE.ExtrudeGeometry(SHAPE, { depth: CT, bevelEnabled: false, curveSegments: 10 }), E = ['#c9c0ac', '#b3a994', '#d3cab7'].map((k) => toon(k)); x.fillStyle = STOCK; x.fillRect(0, 0, 840, 480); x.strokeStyle = '#4a4238'; x.lineWidth = 5; x.beginPath(); x.roundRect(34, 34, 772, 412, 22); x.stroke(); x.lineWidth = 2; x.beginPath(); x.roundRect(46, 46, 748, 388, 16); x.stroke();
  [INK.red, INK.green, INK.blue, INK.yellow].forEach((k, i) => { x.beginPath(); x.roundRect(150 + i * 144, 186, 108, 108, 12); x.strokeStyle = LINE; x.lineWidth = 4; x.stroke(); x.fillStyle = k; x.fill(); }); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / CW, 1 / CH); t.offset.set(0.5, 0.5); t.anisotropy = 16;
  for (let i = 0; i < n; i++) { const o = group(g, [0, 0, (i - (n - 1) / 2) * 0.00545]); add(o, G, E[(i * 2 + (i > 6)) % 3], [0, CH / 2, -CT / 2]); if (i === n - 1) add(o, new THREE.ShapeGeometry(SHAPE, 10), basic({ map: t, color: '#e6e3de' }), [0, CH / 2, CT / 2 + 0.0006], NOC); O.push([o, i === n - 1 ? 0.002 : 0.016 * r(), 0.014 * (r() - 0.5)]); }
  return { g, set(k) { for (const [o, a, b] of O) { o.position.y = a * k; o.position.x = b * k; } } };
}

// ------------------------------------------------------------------ eyes that can look a little up or down without the head: exprs[..].gaze = [across, up] in degrees
export function wandering(c, az = 18, el = 4) {
  const F = c.parts.face, d0 = F.draw.bind(F); F.draw = (fn) => d0((x, P) => { const q = c.exprs[c.expression]?.gaze; if (!q) return fn(x, P); const e0 = x.ellipse, near = (px, py) => Math.abs(Math.abs(px - P.x(0)) - (P.x(az) - P.x(0))) < P.s(5) && Math.abs(py - P.y(el)) < P.s(6.5); x.ellipse = (a, b, ...r) => (near(a, b) ? e0.call(x, a + P.s(q[0]), b - P.s(q[1]), ...r) : e0.call(x, a, b, ...r)); try { fn(x, P); } finally { delete x.ellipse; } }); return c;
}

// ------------------------------------------------------------------ 2. the boxer: a dressing gown the green of a billiard table after hours, a vest, and two rolls of bandage
const skull = (az, el, k = 1.06) => [Math.sin(az * D) * Math.cos(el * D) * 0.098 * k, 0.095 + Math.sin(el * D) * 0.116 * k, Math.cos(az * D) * Math.cos(el * D) * 0.104 * k];
export function boxerGown(c, col = '#1d3b2c', vest = '#c9c3b4', skin = '#cf9b7a') {
  const ch = c.parts.chest, B = c.belly_ ?? 1, m = toon(col, two), d = toon('#142a20', two), V = (y) => 0.075 * clamp((y - 0.13) / 0.42) ** 0.8;
  for (const o of ch.children) if (o.isMesh && o.geometry.type === 'TorusGeometry') o.visible = false;
  drape(ch, B, [0.12, 0.455], (y) => -V(y) - 0.02, (y) => V(y) + 0.02, 0.0035, toon(vest, two)); drape(ch, B, [0.44, 0.6], (y) => -V(y) - 0.012, (y) => V(y) + 0.012, 0.0088, toon(skin, two), 34, 18); add(ch, geo.tube([[-0.066, 0.47, 0.105], [-0.036, 0.448, 0.122], [0, 0.44, 0.127], [0.036, 0.448, 0.122], [0.066, 0.47, 0.105]], 0.0042, 20), toon('#aaa392'), [0, 0, 0], NOC);
  for (const s of [-1, 1]) { add(ch, geo.tube([[s * 0.022, 0.594, -0.084], [s * 0.088, 0.578, -0.012], [s * 0.1, 0.52, 0.086], [s * 0.078, 0.4, 0.142], [s * 0.034, 0.24, 0.155 * Math.sqrt(B)], [s * -0.012, 0.09, 0.142 * B]], 0.0285, 46), d); add(ch, SPH, m, [s * 0.172, 0.482, -0.002], { rot: [0, 0, s * -0.5], scale: [0.092, 0.068, 0.09] }); add(c.parts[s < 0 ? 'armR' : 'armL'].shoulder, SPH, m, [s * 0.006, -0.03, 0], { scale: [0.08, 0.1, 0.082] }); add(c.parts[s < 0 ? 'armR' : 'armL'].shoulder, geo.lathe([[0.058, -0.32], [0.066, -0.2], [0.076, -0.06], [0.05, 0.02]], 26), m); }
  add(ch, geo.torus(0.178, 0.02), d, [0, 0.05, 0], { rot: [PI / 2, 0, 0], scale: [B * 1.02, B * 0.72, 1.5] }); add(ch, SPH, d, [0.03, 0.05, 0.135 * B], { scale: [0.034, 0.028, 0.022] }); add(ch, geo.lathe([[0.25, -0.62], [0.225, -0.3], [0.182 * B, 0.02]], 34), m, [0, 0.03, 0], { scale: [1, 1, 0.76] });
  for (const q of ['armL', 'armR']) { add(c.parts[q].elbow, geo.lathe([[0.06, 0.045], [0.069, -0.05], [0.08, -0.16], [0.073, -0.16], [0.05, -0.04]], 28), m); add(c.parts[q].elbow, geo.torus(0.077, 0.0115), d, [0, -0.155, 0], { rot: [PI / 2, 0, 0] }); } return c;
}
export function bandage(c, col = '#cfc9ba') {                // round the wrist, round the palm, round the knuckles; the fingertips are his own
  const m = toon(col), e = toon('#a39c8b', { outline: false }); for (const s of ['L', 'R']) { const g = c.hands[s].g; g.children[0].material = g.children[1].material = m; for (let i = 2; i < 6; i++) g.children[i].children[0].material = m; for (let i = 0; i < 4; i++) add(g, new THREE.TorusGeometry(1, 0.05, 8, 28), e, [0, -0.02 - 0.0165 * i, 0], { rot: [PI / 2 + (i % 2 ? 0.12 : -0.1), 0, 0], scale: [0.0205, 0.0405 + 0.0012 * i, 0.03], cast: false }); add(c.parts['arm' + s].wrist, geo.cyl(0.0505, 0.0475, 0.085, 26), m, [0, 0.018, 0]); for (let i = 0; i < 3; i++) add(c.parts['arm' + s].wrist, geo.torus(0.0494, 0.0022), e, [0, -0.01 + 0.024 * i, 0], { rot: [PI / 2 + (i % 2 ? 0.1 : -0.1), 0, 0], cast: false }); } return c;
}

// ------------------------------------------------------------------ 3. the countess: silver hair that has been up since the century turned, and a pair of glasses on a stick
export function updo(c, col = '#cdd1db') {
  const h = c.parts.headJ, m = toon(col), n = toon('#c0c4cf'); c.parts.hair.rotation.x = -0.12; const top = [0, 0.232, -0.052];
  for (let i = -5; i <= 5; i++) { const a = i * 17, el = 47 - 0.9 * Math.abs(i) * 5, P = [skull(a, el, 1.045), skull(a * 0.96, el + 16, 1.15), skull(a * 0.8, 72 - Math.abs(i) * 2, 1.17), [top[0] + 0.03 * Math.sin(a * D), top[1] - 0.012, top[2] + 0.02 * Math.cos(a * D)]]; add(h, geo.tube(P, 0.0165, 26), i % 2 ? n : m); }
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) add(h, geo.tube([skull(s * (78 + 20 * k), 22 - 9 * k, 1.05), skull(s * (100 + 18 * k), 34, 1.15), skull(s * (130 + 12 * k), 58, 1.16), [0, top[1] - 0.02, top[2] - 0.012]], 0.0165, 26), k % 2 ? n : m);
  add(h, SPH, m, top, { scale: [0.057, 0.043, 0.055] }); add(h, new THREE.TorusGeometry(0.037, 0.0165, 12, 34), n, [0, top[1] + 0.024, top[2]], { rot: [PI / 2 - 0.12, 0, 0] }); add(h, SPH, m, [0, top[1] + 0.04, top[2]], { scale: [0.026, 0.018, 0.026] });
  const st = noOutline(toon('#e9edf6', { emissive: '#8f98ac', emissiveIntensity: 0.5 })); for (const s of [-1, 1]) add(h, SPH, st, [s * 0.103, 0.046, 0.006], { scale: [0.0085, 0.0115, 0.0085], cast: false }); return c;
}
export function ballGown(c, col = '#15131b', skin = '#e3bfa6') {   // black silk, bare shoulders, and a little less warmth than the room
  const ch = c.parts.chest, B = c.belly_ ?? 1, sk = toon(skin, two), m = toon(col, two), tr = toon('#2f2a3a', two); for (const o of ch.children) if (o.isMesh && o.geometry.type === 'TorusGeometry') o.visible = false;
  add(ch, geo.lathe([[0.1935, 0.425], [0.1925, 0.47], [0.1745, 0.531], [0.1125, 0.576], [0.0635, 0.602]], 40), sk, [0, 0, 0], { scale: [1, 1, 0.68], cast: false }); for (const s of [-1, 1]) { const a = c.parts[s < 0 ? 'armR' : 'armL']; for (const j of [a.shoulder, a.elbow]) for (const o of j.children) if (o.isMesh) o.material = sk; add(ch, geo.tube([[s * 0.185, 0.43, 0.02], [s * 0.15, 0.435, 0.106], [s * 0.075, 0.425, 0.135], [0, 0.402, 0.139]], 0.0165, 26), tr); add(a.shoulder, geo.torus(0.0625, 0.0165), tr, [s * 0.004, -0.075, 0], { rot: [PI / 2, s * 0.24, 0], scale: [1, 1, 1.5] }); }
  add(ch, geo.lathe([[0.26, -0.7], [0.225, -0.34], [0.176 * B, -0.06], [0.166 * B, 0.03]], 36), m, [0, 0.02, 0], { scale: [1, 1, 0.8] }); return c;
}
// origin: between the two glasses; they look along +z; the stick goes down and out, on the side of her right hand
export function lorgnette(parent, col = '#c99f4e') {
  const g = group(parent), m = toon(col, { emissive: '#6e4a16', emissiveIntensity: 0.4 }), gl = basic({ color: '#dcebf0', transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }); for (const s of [-1, 1]) { add(g, new THREE.TorusGeometry(0.029, 0.0036, 12, 40), m, [s * 0.0345, 0, 0], NOC); add(g, new THREE.CircleGeometry(0.028, 30), gl, [s * 0.0345, 0, 0], NOC); }
  add(g, geo.tube([[-0.007, 0.004, 0], [0, 0.0085, 0.001], [0.007, 0.004, 0]], 0.003, 10), m, [0, 0, 0], NOC); add(g, geo.tube([[-0.062, -0.006, 0], [-0.078, -0.022, 0.002], [-0.09, -0.052, 0.004], [-0.1, -0.12, 0.006]], 0.0044, 26), m, [0, 0, 0], NOC); add(g, new THREE.TorusGeometry(0.0095, 0.0026, 8, 20), m, [-0.102, -0.131, 0.006], NOC);
  return { g, grip: [-0.096, -0.088, 0.005], ring: [-0.102, -0.14, 0.006] };
}
export function chain(parent, n = 44, col = '#c99f4e') {      // from her neck to wherever the glasses are: set(points on the way)
  const g = group(parent), m = noOutline(toon(col, { emissive: '#6e4a16', emissiveIntensity: 0.4 })), O = [...Array(n)].map(() => add(g, SPH, m, [0, 0, 0], { scale: [0.0033, 0.0033, 0.0033], ...NOC })); O.forEach((o) => { o.frustumCulled = false; });
  return { g, set(P) { const k = new THREE.CatmullRomCurve3(P.map((p) => new THREE.Vector3(...p))); O.forEach((o, i) => k.getPoint(i / (n - 1), o.position)); } };
}

// ------------------------------------------------------------------ 4. the cook: grey, starched, and nobody has ever argued with her about salt
export function kitchenDress(c, dress, skin = '#dda98a', white = '#d3cec1') {
  const ch = c.parts.chest, B = c.belly_ ?? 1, h = c.parts.headJ, w = toon(white, two), s2 = toon('#a7a396', two), sk = toon(skin);
  for (const s of [-1, 1]) { const a = c.parts[s < 0 ? 'armR' : 'armL']; for (const o of a.elbow.children) if (o.isMesh) o.material = sk; add(a.shoulder, geo.torus(0.062, 0.0165), toon('#7d808a'), [0, -0.262, 0], { rot: [PI / 2, 0, 0], scale: [1, 1, 1.5] }); add(a.elbow, SPH, sk, [0, -0.09, 0], { scale: [0.054, 0.1, 0.054] }); add(a.elbow, geo.torus(0.0555, 0.0145), toon('#7d808a'), [0, -0.036, 0], { rot: [PI / 2, 0, 0], scale: [1, 1, 1.4] }); add(ch, geo.tube([[s * 0.1, 0.4, 0.128], [s * 0.106, 0.5, 0.092], [s * 0.09, 0.572, 0.0], [s * 0.055, 0.55, -0.1]], 0.0175, 30), w, [0, 0, 0], { scale: [1, 1, 1] }); }
  drape(ch, B, [0.05, 0.42], () => -0.122, () => 0.122, 0.0085, w, 24, 10); drape(ch, B, [-0.07, 0.06], () => -0.2, () => 0.2, 0.0085, w, 10, 14); for (const [P, a] of [[[[0.174, 0.05], [0.1815, 0.24], [0.1915, 0.4], [0.1885, 0.432]], 34], [[[0.286, -0.58], [0.2455, -0.3], [0.2055, -0.05], [0.1735, 0.06]], 56]]) add(dress, geo.lathe(P, 34, -a * D, 2 * a * D), w, [0, 0, 0], { scale: [1.012, 1, 0.755] }); for (const s of [-1, 1]) add(dress, geo.tube([[s * 0.1, 0.42, 0.1195], [s * 0.1, 0.48, 0.106], [s * 0.092, 0.53, 0.074], [s * 0.076, 0.565, 0.03]], 0.0135, 22), w);      // the apron, over the dress
  add(ch, geo.torus(0.171, 0.0125), s2, [0, 0.058, 0], { rot: [PI / 2, 0, 0], scale: [B * 1.015, B * 0.69, 1.7] }); add(ch, geo.torus(0.0665, 0.0165), w, [0, 0.59, 0.004], { rot: [PI / 2 - 0.2, 0, 0], scale: [1, 1, 1.1] }); add(ch, SPH, toon('#5b6f8c'), [0, 0.556, 0.082], { scale: [0.0145, 0.0175, 0.009] });
  const j = joint(h, 'cap', 0, 0.168, -0.022); j.rotation.x = -0.2; add(j, SPH, w, [0, 0.034, -0.012], { scale: [0.128, 0.084, 0.128] }); const M = merger(); for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI; M.add(SPH, white, [0.119 * Math.sin(a), 0.001 + 0.004 * (i % 2), 0.121 * Math.cos(a)], { rot: [0, a, 0], scale: [0.0165, 0.02, 0.0125] }); } M.mesh(j); add(j, geo.torus(0.116, 0.0085), toon('#6b7488'), [0, 0.021, 0], { rot: [PI / 2, 0, 0], scale: [1, 1.02, 1.5], cast: false }); return c;
}
export function spoon(parent) { const g = group(parent), m = toon('#a9763f'), d = toon('#7a4e26'); add(g, geo.cyl(0.0085, 0.0075, 0.3, 14), m, [0, 0.06, 0]); add(g, SPH, m, [0, 0.245, 0.002], { scale: [0.031, 0.045, 0.012] }); add(g, SPH, d, [0, 0.248, 0.0095], { scale: [0.022, 0.034, 0.0065], cast: false }); return g; }

// ------------------------------------------------------------------ 5. the vicar
export function clerical(c) { const ch = c.parts.chest; add(ch, new THREE.CylinderGeometry(0.0545, 0.0585, 0.036, 34, 1, true), toon('#e4e0d5', two), [0, 0.6065, 0.003]); add(ch, new THREE.CylinderGeometry(0.061, 0.068, 0.022, 34, 1, true), toon('#0e0e12', two), [0, 0.583, 0.003]); return c; }

// ------------------------------------------------------------------ the professor: a gown over a brown suit
export function academic(c, col = '#22222b') {
  const ch = c.parts.chest, B = c.belly_ ?? 1, m = toon(col, two), f = toon('#34343f', two), P = [[0.215 * B, -0.1], [0.208 * B, 0.1], [0.214, 0.3], [0.224, 0.42], [0.2, 0.515], [0.137, 0.572], [0.086, 0.602]], a0 = 33; add(ch, geo.lathe(P, 44, a0 * D, (360 - 2 * a0) * D), m, [0, 0, -0.004], { scale: [1, 1, 0.8] });
  for (const s of [-1, 1]) { add(ch, geo.tube(P.map(([r, y]) => [s * r * Math.sin(a0 * D), y, r * Math.cos(a0 * D) * 0.8 - 0.004]), 0.0125, 36), f); const a = c.parts[s < 0 ? 'armR' : 'armL']; add(a.shoulder, geo.lathe([[0.075, -0.3], [0.085, -0.18], [0.085, -0.04], [0.05, 0.05]], 26), m); add(a.elbow, geo.lathe([[0.066, 0.05], [0.082, -0.05], [0.128, -0.19], [0.121, -0.19], [0.06, -0.03]], 30), m); } return c;
}
export function mane(c, col = '#dcd8ce') {                   // white, and all of it going somewhere else
  const h = c.parts.headJ, m = toon(col); c.parts.hair.rotation.x = -0.2; for (const s of [-1, 1]) for (const [az, el, r] of [[62, 34, 0.034], [84, 24, 0.038], [100, 4, 0.036], [118, 24, 0.044], [140, 2, 0.044], [44, 50, 0.032], [160, 26, 0.046]]) add(h, SPH, m, skull(s * az, el, 1.1), { rot: [0.3, 0, s * 0.4], scale: [r * 0.72, r, r * 0.86] });
  for (const s of [-1, 1]) { add(h, SPH, m, [s * 0.03, 0.038, 0.101], { rot: [0.1, s * 0.3, -s * 0.36], scale: [0.036, 0.015, 0.0135] }); add(h, SPH, m, [s * 0.031, 0.128, 0.099], { rot: [0, s * 0.3, -s * 0.12], scale: [0.0225, 0.0085, 0.009] }); } return c;
}
export function chalkStick(parent) { const g = group(parent); add(g, geo.cyl(0.0062, 0.0068, 0.062, 14), toon('#eeece2', { emissive: '#8a8a80', emissiveIntensity: 0.3 })); return g; }
