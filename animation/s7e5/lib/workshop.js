// The Only Witness, case 5: a ventriloquist's dummy, and the workshop he was made in.
// The dummy: a wooden head with glass eyes, lids, brows and a jaw on a hinge, screwed onto a small body in a plum dinner jacket.
// The workshop: boards, a bench, a rack of arms, shelves of heads, and a pool of finished dummies on strings that can be hung wherever a
// shot wants them, looking wherever it likes. The stage: a red curtain and a stool, an hour earlier. And the clothes of five suspects.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon, makeCanvas, canvasTexture, rng } from '../../src/toon.js';
import { geo, joint } from '../../src/rig.js';

const PI = Math.PI, D = PI / 180, SPH = new THREE.SphereGeometry(1, 24, 16), FLAT = [-PI / 2, 0, 0];
const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
export function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) { const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale); o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o; }
export function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; }, plane = (w, h) => new THREE.PlaneGeometry(w, h);
const tex = (c, rx = 1, ry = 1) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };

// ---------------------------------------------------------------- a head turned on a lathe: everything on it is placed in degrees
const R = [0.1, 0.124, 0.108], taper = (y) => (y < 0 ? 1 - 0.2 * y * y : 1);
const surf = (az, el, k = 1) => { const a = az * D, e = el * D, y = Math.sin(e), q = taper(y); return [Math.sin(a) * Math.cos(e) * R[0] * q * k, y * R[1] * k, Math.cos(a) * Math.cos(e) * R[2] * q * k]; };
function egg(g, k = 1) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), q = taper(y); p.setXYZ(i, x * R[0] * q * k, y * R[1] * k, z * R[2] * q * k); } g.computeVertexNormals(); return g; }
const patch = (az, e0, e1, k) => egg(new THREE.SphereGeometry(1, 28, 20, PI / 2 - az * D, 2 * az * D, (90 - e0) * D, (e0 - e1) * D), k);
const arcT = (pts, k, r, n = 30) => geo.tube(pts.map(([a, e]) => surf(a, e, k)), r, n);
// paint for a whole head: X(az), Y(el) in degrees, front in the middle of the left half
function headC(W, draw) { const H = W / 2, c = makeCanvas(W, H), x = c.getContext('2d'); draw(x, { x: (az) => (90 + az) / 360 * W, y: (el) => (90 - el) / 180 * H, s: (d) => d / 360 * W, W, H }); return c; }
const blush = (x, P, az, el, r, col, k) => { const g = x.createRadialGradient(P.x(az), P.y(el), 0, P.x(az), P.y(el), P.s(r)); g.addColorStop(0, `rgba(${col},${k})`); g.addColorStop(0.55, `rgba(${col},${k * 0.6})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(P.x(az - r), P.y(el + r), P.s(2 * r), P.s(2 * r)); };
const scribe = (x, P, pts, w, col) => { x.strokeStyle = col; x.lineWidth = P.s(w); x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); pts.forEach(([a, e], i) => (i ? x.lineTo(P.x(a), P.y(e)) : x.moveTo(P.x(a), P.y(e)))); x.stroke(); };

// ---------------------------------------------------------------- the dummy himself
export const PK = 1.3;                                       // how much too big his head is
export function buildDummyHead(parent, skin = '#dfab86') {
  const g = group(parent, [0, 0.112, 0.004]); g.scale.setScalar(PK);
  const paint = headC(2048, (x, P) => {
    x.fillStyle = skin; x.fillRect(0, 0, P.W, P.H); const r = rng(5); for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(110,56,26,${0.03 + 0.05 * r()})`; x.lineWidth = 1 + 2 * r(); const a = P.W * r(); x.beginPath(); x.moveTo(a, 0); x.bezierCurveTo(a + 14 * (r() - 0.5), P.H * 0.3, a + 18 * (r() - 0.5), P.H * 0.7, a, P.H); x.stroke(); }
    for (const s of [-1, 1]) { blush(x, P, s * 37, -10, 15, '176,52,40', 0.5); blush(x, P, s * 20.5, 6, 15, '70,30,24', 0.42); blush(x, P, s * 13, -16, 9, '90,40,26', 0.22); } blush(x, P, 0, -8, 7, '150,60,44', 0.2); blush(x, P, 0, -56, 26, '90,40,26', 0.25);
    blush(x, P, -17, 41, 10, '255,246,230', 0.5); blush(x, P, 40, 1, 5, '255,246,230', 0.3); blush(x, P, -33, 1, 6, '255,246,230', 0.42);                                                  // varnish
    scribe(x, P, [[13, 62], [11, 50], [14.5, 43], [12.4, 36], [15.6, 30], [14.2, 26]], 0.75, 'rgba(48,22,14,0.85)'); scribe(x, P, [[14.5, 43], [19, 40], [21, 36]], 0.5, 'rgba(48,22,14,0.8)'); scribe(x, P, [[-46, -22], [-43, -30], [-46.5, -37], [-44, -46]], 0.55, 'rgba(48,22,14,0.7)');      // he is not new
    x.fillStyle = '#9a6a42'; x.beginPath(); [[-55, 20], [-50, 24], [-46, 19], [-48, 12], [-53, 9], [-58, 14]].forEach(([a, e], i) => (i ? x.lineTo(P.x(a), P.y(e)) : x.moveTo(P.x(a), P.y(e)))); x.closePath(); x.fill(); x.strokeStyle = 'rgba(60,28,16,0.7)'; x.lineWidth = 3; x.stroke();
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) scribe(x, P, [[s * (13 + 5 * i), -5.8 - (i % 3 ? 1.2 : 0.4)], [s * (12.4 + 5.6 * i), -8.6 - (i % 3 ? 1.2 : 0.2)]], 0.62, 'rgba(34,16,12,0.85)');          // lashes, painted on
  });
  const skull = toon('#ffffff', { map: tex(paint) }), wood = toon(skin), dark = noOutline(toon('#160809')), lip = noOutline(toon('#8e2424')), black = toon('#15121a'), seam = noOutline(toon('#2b130e')), ivory = noOutline(toon('#efe4cb', { emissive: '#6a5f4a', emissiveIntensity: 0.35 })), white = noOutline(toon('#f2eee4', { emissive: '#b9b2a4', emissiveIntensity: 0.4 }));
  add(g, egg(new THREE.SphereGeometry(1, 72, 54)), skull); for (const s of [-1, 1]) add(g, SPH, wood, surf(s * 89, 1, 1.01), { scale: [0.011, 0.027, 0.018] });
  add(g, geo.cyl(0.03, 0.03, 0.05, 20), toon('#8a5c38'), [0, -0.1, -0.012]);                  // short, so that it stays inside his collar when he looks up
  // hair: one coat of black enamel, a parting, and a wave on each side of it
  add(g, egg(new THREE.SphereGeometry(1, 56, 30, 0, 2 * PI, 0, 1.36), 1.045), black, [0, 0.002, -0.002], { rot: [-25 * D, 0, 0] });
  for (const s of [-1, 1]) { add(g, SPH, black, [s * 0.041, 0.106, 0.05], { rot: [0.5, 0, s * -0.42], scale: [0.045, 0.021, 0.034] }); add(g, SPH, black, [s * 0.094, 0.03, 0.022], { rot: [0.1, 0, s * 0.06], scale: [0.012, 0.045, 0.019] }); add(g, geo.tube([[s * 0.02, 0.128, 0.055], [s * 0.05, 0.123, 0.052], [s * 0.074, 0.1, 0.05]], 0.0022, 16), noOutline(toon('#5a5666', { emissive: '#4a4658', emissiveIntensity: 0.5 })), [0, 0, 0.004], { cast: false }); }
  // nose
  add(g, SPH, wood, surf(0, 5, 0.985), { rot: [-0.12, 0, 0], scale: [0.0098, 0.03, 0.0115] }); add(g, SPH, toon('#d59a78'), surf(0, -5, 1.04), { scale: [0.0128, 0.0118, 0.0145] });
  // the mouth: a dark slot, two rows short of a full set of teeth, and the jaw in front of it on its hinge
  add(g, patch(24, -19, -48, 1.003), dark, [0, 0, 0], { cast: false }); add(g, patch(18.5, -20.5, -27.2, 1.009), ivory, [0, 0, 0], { cast: false }); for (let a = -14; a <= 14; a += 7) add(g, arcT([[a, -20.6], [a, -24], [a, -27]], 1.0105, 0.0006, 6), seam, [0, 0, 0], { cast: false });
  add(g, arcT([[-25, -19.4], [-17, -20.4], [-7, -18.6], [0, -20], [7, -18.6], [17, -20.4], [25, -19.4]], 1.018, 0.0042, 40), lip, [0, 0, 0], { cast: false });
  for (const s of [-1, 1]) add(g, arcT([[s * 25.6, -17.5], [s * 25.8, -30], [s * 26.2, -45], [s * 27.5, -60], [s * 31, -76]], 1.012, 0.0026, 30), seam, [0, 0, 0], { cast: false });
  const J = group(g); add(J, patch(24.2, -23, -84, 1.022), noOutline(toon(skin, { side: THREE.DoubleSide }))); add(J, patch(22, -23, -70, 0.93), dark, [0, 0, 0], { cast: false }); add(J, arcT([[-24, -23.6], [-14, -24.6], [0, -25], [14, -24.6], [24, -23.6]], 1.026, 0.0052, 40), lip, [0, 0, 0], { cast: false }); add(J, arcT([[-9, -37.5], [0, -38.8], [9, -37.5]], 1.022, 0.0011, 16), seam, [0, 0, 0], { cast: false });
  // glass eyes, with lids on wires
  const r = 0.0226, EY = [-1, 1].map((s) => {
    const p = surf(s * 20.5, 6.5, 0.915), e = group(g, p); e.rotation.y = s * 0.1; add(e, geo.torus(r * 1.09, 0.0024), seam, [0, 0, 0.0095], { cast: false }); const b = group(e), cap = (k, a, m) => add(b, new THREE.SphereGeometry(r * k, 28, 12, 0, 2 * PI, 0, a), m, [0, 0, 0], { rot: [PI / 2, 0, 0], cast: false });
    add(b, new THREE.SphereGeometry(r, 28, 20), white, [0, 0, 0], { cast: false }); cap(1.008, 0.64, noOutline(toon('#17242b'))); cap(1.014, 0.55, noOutline(toon('#7f9ba3', { emissive: '#7f9ba3', emissiveIntensity: 0.4 }))); cap(1.02, 0.27, noOutline(toon('#050507')));
    const glint = noOutline(new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false })); add(e, SPH, glint, [-0.0075, 0.0085, r * 0.93], { scale: [0.0031, 0.0031, 0.0016], cast: false }); add(e, SPH, glint, [0.006, -0.006, r * 0.97], { scale: [0.0014, 0.0014, 0.001], cast: false });
    const lm = noOutline(toon('#c98f6e', { side: THREE.DoubleSide })), up = add(e, new THREE.SphereGeometry(r * 1.075, 28, 12, 0, 2 * PI, 0, PI / 2), lm, [0, 0, 0], { cast: false }), lo = add(e, new THREE.SphereGeometry(r * 1.07, 28, 12, 0, 2 * PI, 0, PI / 2), lm, [0, 0, 0], { rot: [(180 + 47) * D, 0, 0], cast: false }); void lo;
    const bw = group(g); add(bw, arcT([[s * 8, 21.5], [s * 15, 25.6], [s * 24, 26], [s * 34, 20]], 1.03, 0.0052, 26), black, [0, 0, 0], { cast: false }); return { s, b, up, bw };
  });
  return { g, J, set({ jaw = 0, eyes = [0, 0], lid = 0, brow = 0, tilt = 0 }) { J.rotation.x = 19 * D * jaw; for (const e of EY) { e.b.rotation.set(-eyes[1] * D, (eyes[0] - e.s * 5.7 + e.s * 2) * D, 0, 'YXZ'); e.up.rotation.x = (-56 + 92 * lid) * D; e.bw.position.y = 0.011 * brow; e.bw.rotation.z = e.s * tilt * D; } } };
}

// ---------------------------------------------------------------- the others: painted faces, on strings
const LOOKS = [
  { skin: '#d9a582', hair: '#3a2416', brow: '#2a1810', lip: '#8e2f2a', kind: 'tache' }, { skin: '#e4bca0', hair: '#5a2016', brow: '#4a2014', lip: '#a02432', kind: 'lady' }, { skin: '#cf9a76', hair: '#8a857c', brow: '#7d776c', lip: '#8a4034', kind: 'old' }, { skin: '#dcae88', hair: '#8a6430', brow: '#5a3e1c', lip: '#8e2f2a', kind: 'boy' }, { skin: '#a8774c', hair: null, brow: null, lip: null, kind: 'bare' },
];
function faceC({ skin, brow, lip, kind }) {
  return headC(768, (x, P) => {
    x.fillStyle = skin; x.fillRect(0, 0, P.W, P.H); for (const s of [-1, 1]) { blush(x, P, s * 20, 6, 15, '50,22,16', 0.5); if (kind !== 'bare') blush(x, P, s * 38, -11, 14, '180,46,38', 0.5); } blush(x, P, 0, -58, 28, '70,30,20', 0.4);
    const el = (a, e, rx, ry, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(P.x(a), P.y(e), P.s(rx), P.s(ry), 0, 0, 7); x.fill(); };
    for (const s of [-1, 1]) {
      if (kind === 'bare') { el(s * 20, 7, 9, 10, '#120a08'); continue; } el(s * 20, 7, 10, 11, '#241410'); el(s * 20, 7, 8.8, 9.6, '#e9e4d8'); el(s * 20, 6.6, 5, 5.6, '#1c2a30'); el(s * 20, 6.6, 2.5, 3, '#050507'); el(s * 20 - 2.2, 9.4, 1.5, 1.7, '#ffffff');
      const b = { tache: [[9, 22], [20, 27], [32, 22]], lady: [[10, 25], [20, 31], [32, 24]], old: [[8, 18], [20, 25], [34, 23]], boy: [[10, 25], [20, 27], [30, 24]] }[kind]; scribe(x, P, b.map(([a, e]) => [s * a, e]), kind === 'old' ? 5 : 3, brow); if (kind === 'lady') scribe(x, P, [[s * 11, 15], [s * 20, 20], [s * 32, 15]], 1.8, '#1a0e0c'); if (kind === 'boy') for (const [a, e] of [[30, -4], [36, -7], [27, -10], [33, -13]]) el(s * a, e, 1.1, 1.1, '#8a4a28');
    }
    el(0, -5, 5, 5, 'rgba(150,60,40,0.4)'); scribe(x, P, [[-25, -20], [-26, -46], [-30, -74]], 1.6, '#23110c'); scribe(x, P, [[25, -20], [26, -46], [30, -74]], 1.6, '#23110c'); scribe(x, P, [[-25, -22], [0, -24], [25, -22]], 2.4, '#1a0a08');
    if (lip) { scribe(x, P, [[-20, -20], [-8, -18.6], [0, -20], [8, -18.6], [20, -20]], 2.2, lip); scribe(x, P, [[-19, -26], [0, -28], [19, -26]], 2.6, lip); } if (kind === 'tache') scribe(x, P, [[-26, -16], [-12, -12], [0, -14], [12, -12], [26, -16]], 4, brow);
  });
}
const CLOTH = ['#2a1c30', '#4a1820', '#1c2a26', '#25304a', '#3a2c1c', '#1c1a22', '#4a3418'];
let KIT = null; const kit = () => (KIT ||= { T_: LOOKS.map((l) => ({ skin: toon('#ffffff', { map: tex(faceC(l)) }), hair: l.hair ? toon(l.hair) : null })), HG: egg(new THREE.SphereGeometry(1, 36, 26), 1), CAP: egg(new THREE.SphereGeometry(1, 30, 18, 0, 2 * PI, 0, 1.5), 1.05), NOSE: new THREE.SphereGeometry(1, 14, 10) });
function putHead(hd, l) { const { T_, HG, CAP, NOSE } = kit(); add(hd, HG, T_[l].skin); add(hd, NOSE, T_[l].skin, surf(0, -4, 1.04), { scale: [0.012, 0.012, 0.013] }); if (T_[l].hair) add(hd, CAP, T_[l].hair, [0, 0.002, -0.003], { rot: [-26 * D, 0, 0] }); if (l === 1) for (const s of [-1, 1]) add(hd, SPH, T_[l].hair, [s * 0.094, -0.02, -0.004], { scale: [0.026, 0.05, 0.034] }); }
export function buildHangers(scene, n = 14) {                 // a pool: { g, head, at([x, y of the head, z], yaw), look([pitch, yaw, roll]) }
  const mv = (g, p, r = [0, 0, 0], s = [1, 1, 1]) => { const q = g.clone(); q.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s))); return q; }, limb = (r, L) => { const c = geo.capsule(r, L, 10); c.translate(0, -L / 2, 0); return c; };
  const TOR = geo.lathe([[0.0, 0], [0.062, 0.004], [0.075, 0.07], [0.084, 0.16], [0.094, 0.24], [0.08, 0.285], [0.03, 0.31], [0, 0.312]], 22), str = noOutline(toon('#6e6250')), shirt = toon('#cfc8b8'), shoe = toon('#17120f'), wood = toon('#a8774c');
  return [...Array(n)].map((_, i) => {
    const l = i % LOOKS.length, g = group(scene), m = toon(CLOTH[(i * 3) % CLOTH.length]), m2 = toon(['#14141a', '#1c1510', '#191c26'][i % 3]), a = 0.1 + 0.05 * ((i * 7) % 3), hd = group(g, [0, 0, 0]);
    add(g, mergeGeometries([mv(TOR, [0, -0.43, 0], [0, 0, 0], [1, 1, 0.7]), mv(limb(0.024, 0.25), [-0.095, -0.165, 0], [0.1, 0, -a]), mv(limb(0.024, 0.25), [0.095, -0.165, 0], [-0.06, 0, a])]), m); add(g, mergeGeometries([mv(limb(0.031, 0.3), [-0.038, -0.41, 0], [0.05, 0, -0.04]), mv(limb(0.031, 0.3), [0.038, -0.41, 0], [-0.08, 0, 0.05])]), m2);
    add(g, mergeGeometries([mv(SPH, [-0.05, -0.745, 0.02], [0.7, 0, 0], [0.026, 0.02, 0.05]), mv(SPH, [0.053, -0.745, 0.0], [0.7, 0, 0], [0.026, 0.02, 0.05])]), shoe); add(g, SPH, shirt, [0, -0.2, 0.052], { scale: [0.028, 0.06, 0.012] }); add(g, mergeGeometries([mv(SPH, [-0.125 - 0.1 * a, -0.44, 0.02], [0, 0, 0], [0.018, 0.03, 0.014]), mv(SPH, [0.125 + 0.1 * a, -0.44, -0.012], [0, 0, 0], [0.018, 0.03, 0.014])]), wood);
    putHead(hd, l); add(g, geo.cyl(0.0022, 0.0022, 2.2, 6), str, [0, 1.2, -0.01], { cast: false }); add(g, geo.cyl(0.024, 0.026, 0.09, 12), wood, [0, -0.12, 0]);
    return { g, hd, i, at(p, yaw = 0, s = 0.94) { g.visible = true; g.position.set(...p); g.rotation.set(0, yaw * D, 0); g.scale.setScalar(s); }, look(r) { hd.rotation.set(r[0] * D, r[1] * D, r[2] * D, 'YXZ'); }, off() { g.visible = false; } };
  });
}

// ---------------------------------------------------------------- the workshop
function planksC(a, b, line, n = 7) { const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(9); x.fillStyle = a; x.fillRect(0, 0, 256, 256); const w = 256 / n; for (let i = 0; i < n; i++) { x.fillStyle = r() < 0.5 ? a : b; x.fillRect(i * w, 0, w, 256); x.fillStyle = line; x.fillRect(i * w, 0, 2, 256); x.strokeStyle = 'rgba(0,0,0,0.12)'; for (let k = 0; k < 6; k++) { const q = i * w + r() * w; x.beginPath(); x.moveTo(q, 0); x.bezierCurveTo(q + 4, 80, q - 4, 170, q, 256); x.stroke(); } } return c; }
export const BK = -2.7, FR = 2.9, TOPY = 3.3;
export function buildWorkshop(scene) {
  const G = group(scene), wall = () => toon('#ffffff', { map: tex(planksC('#2b211b', '#251c17', 'rgba(8,5,4,0.8)'), 5, 2), outline: false }), wood = toon('#3a271a'), woodL = toon('#5a3d27'), iron = toon('#565c66'), brass = toon('#a67c34'), skin = toon('#b58458');
  add(G, plane(7, 7), toon('#ffffff', { map: tex(planksC('#33261c', '#2b2018', 'rgba(8,5,4,0.7)'), 5, 5), outline: false }), [0, 0, 0.1], { rot: FLAT, cast: false }); add(G, plane(7, TOPY + 0.4), wall(), [0, TOPY / 2, BK], { cast: false }); add(G, plane(7, TOPY + 0.4), wall(), [0, TOPY / 2, FR], { rot: [0, PI, 0], cast: false }); for (const s of [-1, 1]) add(G, plane(7, TOPY + 0.4), wall(), [s * 2.6, TOPY / 2, 0.1], { rot: [0, -s * PI / 2, 0], cast: false });
  for (const z of [-2.0, -1.45, 1.75, 2.3]) add(G, rbox(5.2, 0.13, 0.13, 0.02), wood, [0, TOPY - 0.2, z]);
  // the bench, its lamp, its tools; and a rack of arms, waiting for somebody
  const B = group(G, [0, 0, BK + 0.36]); add(B, rbox(3.4, 0.08, 0.66, 0.015), woodL, [0, 0.92, 0]); add(B, rbox(3.3, 0.14, 0.56, 0.01), wood, [0, 0.81, 0]); for (const x of [-1.5, -0.5, 0.5, 1.5]) add(B, rbox(0.09, 0.78, 0.5, 0.01), wood, [x, 0.39, 0]);
  const RK = group(G, [0, 1.72, BK + 0.05]); add(RK, rbox(3.2, 0.07, 0.06, 0.01), woodL, [0, 0, 0]); for (let i = 0; i < 12; i++) { const x = -1.45 + i * 0.264, a = group(RK, [x, -0.05, 0.05]); a.rotation.z = 0.05 * Math.sin(i * 2.3); add(a, geo.capsule(0.022, 0.2, 10), skin, [0, -0.13, 0]); add(a, geo.capsule(0.018, 0.17, 10), skin, [0, -0.35, 0.012], { rot: [-0.14, 0, 0] }); add(a, SPH, skin, [0, -0.485, 0.036], { scale: [0.021, 0.035, 0.012] }); add(a, SPH, brass, [0, -0.245, 0.006], { scale: [0.011, 0.011, 0.011] }); }
  const r = rng(4); for (let i = 0; i < 9; i++) { const x = -0.95 + i * 0.12 + 0.03 * r(); add(B, geo.cyl(0.011, 0.013, 0.1, 10), toon(r() < 0.5 ? '#7a4a24' : '#93693a'), [x, 1.0, -0.2], { rot: [0.2 * (r() - 0.5), 0, 0.3 * (r() - 0.5)] }); add(B, geo.cyl(0.004, 0.005, 0.1, 8), iron, [x, 1.09, -0.2]); }
  const eyes = group(B, [0.62, 0.965, 0.08]); add(eyes, rbox(0.3, 0.03, 0.2, 0.008), wood); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { const e = group(eyes, [-0.11 + i * 0.055, 0.03, -0.055 + j * 0.055]); add(e, SPH, noOutline(toon('#eeeae0')), [0, 0, 0], { scale: [0.018, 0.018, 0.018], cast: false }); add(e, SPH, noOutline(toon('#1c2a30')), [0.002 * (i - 2), 0.004, 0.0125], { scale: [0.0085, 0.0085, 0.007], cast: false }); }          // spares
  const HB = group(B, [-0.72, 1.12, 0.04]); add(HB, egg(new THREE.SphereGeometry(1, 36, 26), 1.05), toon('#b98a5e')); add(HB, geo.cyl(0.03, 0.05, 0.12, 14), toon('#8a5c38'), [0, -0.17, 0]); for (const s of [-1, 1]) add(HB, SPH, noOutline(toon('#120a08')), surf(s * 20, 7, 1.02), { scale: [0.017, 0.02, 0.01], cast: false }); HB.rotation.y = 0.5;     // not finished
  return { G, B, RK, HB };
}
export function buildShelves(parent, pos, ry) {              // a wall of heads on pegs, all of them finished, none of them wanted
  const g = group(parent, pos, ry), w = toon('#4a3220'), peg = toon('#8a5c38'), jar = toon('#3c4a44'), tin = toon('#6a5a3a'), out = []; for (const y of [0.98, 1.36, 1.8, 2.24, 2.68]) add(g, rbox(2.9, 0.035, 0.27, 0.006), w, [0, y, 0]); for (const x of [-1.44, -0.48, 0.48, 1.44]) add(g, rbox(0.04, 2.6, 0.27, 0.006), w, [x, 1.4, 0]);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = -1.28 + i * 0.32 + (Math.floor(i / 3) - 1) * 0.0, y = [1.36, 1.8, 2.24][r]; add(g, geo.cyl(0.026, 0.042, 0.09, 12), peg, [x, y + 0.055, 0]); const h = group(g, [x, y + 0.2, 0.01]); putHead(h, (i * 3 + r * 2 + (i > 4 ? 1 : 0)) % LOOKS.length); h.scale.setScalar(0.98); out.push(h); }
  const r = rng(8); for (let i = 0; i < 11; i++) { const q = r(); add(g, geo.cyl(0.035 + 0.02 * q, 0.035 + 0.02 * q, 0.1 + 0.1 * r(), 16), q < 0.5 ? jar : tin, [-1.3 + i * 0.26, 1.06, 0.02]); } return { g, heads: out };
}
export function buildArmchair(parent, pos, ry = 0) {         // a wing chair, oxblood, older than the man in it
  const g = group(parent, pos, ry), l = toon('#4a1a1c'), d = toon('#36110f'), w = toon('#22140c'), brass = toon('#a67c34'); add(g, rbox(0.66, 0.17, 0.6, 0.05), l, [0, 0.36, 0.02]); add(g, rbox(0.66, 0.12, 0.58, 0.02), d, [0, 0.23, 0]); add(g, rbox(0.7, 0.92, 0.15, 0.07), l, [0, 0.84, -0.32], { rot: [-0.09, 0, 0] });
  for (const s of [-1, 1]) { add(g, rbox(0.14, 0.32, 0.62, 0.06), l, [s * 0.38, 0.46, 0.0]); add(g, geo.cyl(0.07, 0.07, 0.64, 18), l, [s * 0.39, 0.6, 0.0], { rot: [PI / 2, 0, 0] }); add(g, rbox(0.1, 0.62, 0.26, 0.05), l, [s * 0.36, 0.95, -0.21], { rot: [-0.09, s * 0.12, 0] }); for (const z of [-0.26, 0.26]) add(g, geo.cyl(0.028, 0.02, 0.17, 12), w, [s * 0.29, 0.085, z]); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; add(g, SPH, brass, [s * 0.39 + 0.056 * Math.cos(a), 0.6 + 0.056 * Math.sin(a), 0.322], { scale: [0.007, 0.007, 0.004], cast: false }); } }
  return g;
}
export function buildLampFloor(parent, pos) {                // brass pole, parchment shade
  const g = group(parent, pos), brass = toon('#8c6a2c'), sh = toon('#c9a468', { emissive: '#d08a3a', emissiveIntensity: 0.75, side: THREE.DoubleSide }); add(g, geo.cyl(0.013, 0.013, 1.5, 12), brass, [0, 0.75, 0]); add(g, geo.cyl(0.13, 0.15, 0.03, 28), brass, [0, 0.015, 0]); add(g, geo.cyl(0.1, 0.19, 0.24, 28, true), sh, [0, 1.58, 0], { cast: false }); return { g, sh };
}
export function buildLamp(parent, pos = [0, 0, 0]) {         // an oil lamp you can carry: set(0..1) is the wick
  const g = group(parent, pos), brass = toon('#a67c34'), gl = noOutline(toon('#ffe9c4', { transparent: true, opacity: 0.17, side: THREE.DoubleSide, emissive: '#ffb858', emissiveIntensity: 0.12 })), fl = noOutline(new THREE.MeshBasicMaterial({ color: '#ffe2a4', fog: false })); gl.depthWrite = false;
  add(g, geo.lathe([[0, 0], [0.056, 0.002], [0.058, 0.014], [0.03, 0.024], [0.048, 0.05], [0.05, 0.075], [0.03, 0.095], [0.026, 0.108], [0, 0.11]], 28), brass); add(g, geo.torus(0.028, 0.006), brass, [0.066, 0.05, 0], { cast: false }); const c = add(g, geo.lathe([[0.026, 0.105], [0.044, 0.135], [0.043, 0.16], [0.025, 0.2], [0.022, 0.245]], 26), gl, [0, 0, 0], { cast: false }), f = add(g, SPH, fl, [0, 0.142, 0], { scale: [0.0105, 0.026, 0.0105], cast: false }); void c;
  return { g, set(k) { f.visible = k > 0.03; f.scale.set(0.0105 * (0.6 + 0.4 * k), 0.026 * (0.25 + 0.75 * k) + 1e-4, 0.0105); gl.emissiveIntensity = 0.12 * k; } };
}

// ---------------------------------------------------------------- an hour earlier: the same two, with a red curtain and an audience
export function buildStage(scene, at) {
  const G = group(scene, at), vel = toon('#5e1119'), velD = toon('#3e0a11'), gold = toon('#a67c34'), r = rng(3); for (let i = 0; i < 26; i++) add(G, geo.cyl(0.12 + 0.03 * r(), 0.14 + 0.03 * r(), 4.6, 14), i % 2 ? vel : velD, [-2.5 + i * 0.2, 2.1, -1.25 + 0.05 * (i % 2) + 0.03 * r()], { cast: false });
  add(G, plane(6, 4), toon('#ffffff', { map: tex(planksC('#3a2a1e', '#322419', 'rgba(8,5,4,0.7)'), 5, 3), outline: false }), [0, 0, 0.6], { rot: FLAT, cast: false }); for (let i = 0; i < 17; i++) add(G, new THREE.TorusGeometry(0.17, 0.018, 8, 18, PI), gold, [-2.56 + i * 0.32, 2.72, -1.02], { rot: [0, 0, PI], cast: false }); add(G, rbox(5.6, 0.34, 0.08, 0.02), vel, [0, 2.86, -1.05]);
  const st = toon('#2a1a10'); add(G, geo.cyl(0.2, 0.2, 0.05, 28), st, [0, 0.445, -0.36]); for (const [x, z] of [[-0.12, -0.24], [0.12, -0.24], [-0.12, -0.48], [0.12, -0.48]]) add(G, geo.cyl(0.018, 0.022, 0.44, 10), st, [x, 0.22, z]);
  for (let i = -3; i <= 3; i++) add(G, new THREE.SphereGeometry(0.055, 18, 10, 0, PI, 0, PI / 2), toon('#5a4722', { side: THREE.DoubleSide }), [i * 0.36, 0, 0.36], { rot: [0, PI, 0] });
  const AU = [[-0.4, 0.6, 0.8, 0.115], [-0.13, 0.53, 0.7, 0.11], [0.13, 0.57, 0.78, 0.112], [0.38, 0.62, 0.82, 0.118]].map(([x, y, z, q]) => { const a = group(G, [x, y, z]), m = noOutline(toon('#07070a')); add(a, SPH, m, [0, 0, 0], { scale: [q * 0.78, q, q * 0.85], cast: false }); add(a, SPH, m, [0, -q * 2.0, 0], { scale: [q * 1.75, q * 1.1, q], cast: false }); return a; });
  return { G, AU };
}

// ---------------------------------------------------------------- what the five are wearing
export function shawl(c, col = '#15131a') {                 // black lace over the hair, for a widow of about four hours
  const h = c.parts.headJ, m = toon(col, { side: THREE.DoubleSide }); add(h, new THREE.SphereGeometry(1, 44, 26, 0, 2 * PI, 0, 1.72), m, [0, 0.105, -0.016], { rot: [-46 * D, 0, 0], scale: [0.121, 0.135, 0.128] }); for (const s of [-1, 1]) add(h, geo.tube([[s * 0.112, 0.12, -0.01], [s * 0.124, 0.04, -0.016], [s * 0.13, -0.05, 0.004], [s * 0.115, -0.14, 0.05]], 0.03, 26), m); return c;
}
export function pipe(c) {                                    // at the corner of his mouth, at his own left
  const g = group(c.parts.headJ, [0.021, 0.0415, 0.101]), m = toon('#2a1710'), b = toon('#5a2e1a'); g.rotation.set(0.52, 0.42, 0); add(g, geo.cyl(0.0042, 0.0062, 0.075, 12), m, [0, 0, 0.034], { rot: [PI / 2, 0, 0] }); add(g, geo.cyl(0.0175, 0.015, 0.045, 18), b, [0, 0.012, 0.082]); add(g, geo.cyl(0.0125, 0.0125, 0.004, 16), noOutline(toon('#ff7a2a', { emissive: '#ff5a14', emissiveIntensity: 1.0 })), [0, 0.0335, 0.082], { cast: false }); return g;
}
export function chops(c, col) { const h = c.parts.headJ, m = toon(col); for (const s of [-1, 1]) { add(h, SPH, m, [s * 0.089, 0.062, 0.022], { rot: [0.1, 0, s * -0.1], scale: [0.018, 0.046, 0.026] }); add(h, SPH, m, [s * 0.077, 0.022, 0.044], { rot: [0.2, 0, s * -0.45], scale: [0.017, 0.028, 0.024] }); } return c; }
export function brassButtons(c) { const ch = c.parts.chest, gd = toon('#c79a3c'); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) add(ch, SPH, gd, [s * 0.052, 0.47 - i * 0.075, 0.121 + 0.004 * i], { scale: [0.0125, 0.0125, 0.007] }); add(ch, geo.torus(0.078, 0.022), toon('#141a2c'), [0, 0.583, 0.008], { rot: [PI / 2 - 0.25, 0, 0] }); for (const s of [-1, 1]) { add(ch, rbox(0.1, 0.014, 0.075, 0.006), gd, [s * 0.165, 0.548, 0], { rot: [0, 0, s * -0.4] }); } return c; }
export function peaked(c) {                                  // a cap with a white crown, small, and pushed back so that you can see his face
  const j = joint(c.parts.headJ, 'peaked', 0, 0.183, -0.03); j.rotation.x = -0.3; j.scale.setScalar(0.94); add(j, geo.cyl(0.124, 0.108, 0.036, 36), toon('#d8d4c8'), [0, 0.034, 0]); add(j, geo.cyl(0.109, 0.108, 0.036, 36), toon('#141a2c'), [0, 0.0, 0]); add(j, SPH, toon('#0d0f16'), [0, -0.014, 0.088], { rot: [0.34, 0, 0], scale: [0.082, 0.009, 0.046] }); add(j, SPH, toon('#c79a3c'), [0, 0.006, 0.109], { scale: [0.0155, 0.017, 0.006] }); return j;
}
export function bob(c, col) { const h = c.parts.headJ, m = toon(col); for (const s of [-1, 1]) { add(h, SPH, m, [s * 0.104, 0.045, 0.012], { rot: [0, 0, s * 0.1], scale: [0.03, 0.105, 0.062] }); add(h, SPH, m, [s * 0.092, -0.035, 0.012], { rot: [0, 0, s * -0.25], scale: [0.034, 0.05, 0.05] }); add(h, SPH, m, [s * 0.09, 0.047, 0.042], { rot: [0, 0, s * -0.12], scale: [0.021, 0.056, 0.033] }); add(h, SPH, m, [s * 0.075, 0.042, 0.056], { rot: [0, 0, s * -0.35], scale: [0.014, 0.034, 0.022] }); add(h, SPH, toon('#fbf8ee'), [s * 0.095, 0.02, 0.078], { scale: [0.011, 0.011, 0.011] }); } return c; }

// ---------------------------------------------------------------- the back stairs: narrow, papered in green, with a lamp at the top
export function buildStair(scene, at) {
  const G = group(scene, at), c = makeCanvas(256, 256), x = c.getContext('2d'), wd = toon('#2e1d14'), wl = toon('#4a3020'); x.fillStyle = '#1b2f2a'; x.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { x.fillStyle = '#172723'; x.fillRect(i * 64, 0, 32, 256); for (let j = 0; j < 4; j++) { const cx = i * 64 + 16, cy = j * 64 + (i % 2 ? 32 : 0) + 16; x.strokeStyle = 'rgba(166,142,84,0.26)'; x.lineWidth = 2.4; x.beginPath(); x.ellipse(cx, cy, 7, 13, 0, 0, 7); x.stroke(); x.beginPath(); x.moveTo(cx - 11, cy + 15); x.quadraticCurveTo(cx, cy + 5, cx + 11, cy + 15); x.moveTo(cx, cy - 18); x.lineTo(cx, cy + 20); x.stroke(); } }
  const paper = (w, h) => toon('#ffffff', { map: tex(c, w * 1.7, h * 1.7), outline: false }); add(G, plane(3.4, 3.8), paper(3.4, 3.8), [0, 1.9, -1.75], { cast: false }); for (const s of [-1, 1]) { add(G, plane(5, 3.8), paper(5, 3.8), [s * 1.12, 1.9, 0], { rot: [0, -s * PI / 2, 0], cast: false }); add(G, geo.cyl(0.03, 0.03, 3.4, 14), wl, [s * 0.98, 1.55, -0.3], { rot: [PI / 2 - 0.32, 0, 0] }); }
  for (let i = 0; i < 7; i++) add(G, rbox(2.2, 0.19, 0.36, 0.01), i % 2 ? wd : toon('#33211a'), [0, 0.095 + i * 0.19, 0.55 - i * 0.33]);
  const tr = group(G, [0, 0, 0.66]); add(tr, rbox(0.44, 0.66, 0.34, 0.03), toon('#3a1518'), [0, 0.335, 0]); for (const s of [-1, 1]) add(tr, rbox(0.03, 0.67, 0.35, 0.008), toon('#a67c34'), [s * 0.15, 0.336, 0]); add(tr, rbox(0.46, 0.03, 0.36, 0.01), toon('#4a1c1f'), [0, 0.665, 0]);
  return { G, tr };
}
