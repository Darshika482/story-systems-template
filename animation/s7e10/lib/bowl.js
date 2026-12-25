// The Only Witness, case 10: the witness, and the place it lives in.
// THE FISH: a round old goldfish with a veil for a tail. The body is one skin on a spine that swings, the fins are cloth, the mouth opens. It faces +z.
// THE BOWL: glass, water with a top to it, gravel, weed, a castle with a gate that is big enough. The middle of the bowl is 0,0,0.
// WATER LIGHT: the bright web that light makes when it has been through water. One small picture, worked out again for every frame.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { toon, makeCanvas, canvasTexture, rng } from '../../src/toon.js';
import { geo } from '../../src/rig.js';

export const PI = Math.PI, SPH = new THREE.SphereGeometry(1, 24, 16), LOW = new THREE.SphereGeometry(1, 10, 8), FLAT = [-PI / 2, 0, 0];
export const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3)), plane = (w, h) => new THREE.PlaneGeometry(w, h);
export function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale); o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
export function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
export const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
export const basic = (o) => noOutline(new THREE.MeshBasicMaterial({ fog: false, ...o }));
export const tex = (c, rx = 1, ry = 1) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); }, D = PI / 180;

// many small things as one thing: add(shape, colour, where), and mesh() at the end
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(), _t = new THREE.Vector3();
export function merger() {
  const L = [], base = new THREE.Matrix4();
  const M = {
    at(pos = [0, 0, 0], ry = 0, rx = 0, k = 1) { base.compose(_t.set(...pos), _q.setFromEuler(_e.set(rx, ry, 0, 'YXZ')), _s.set(k, k, k)); return M; },
    add(geom, col, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1] } = {}) {
      const g = geom.clone(); for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); const n = g.attributes.position.count; if (!g.index) g.setIndex([...Array(n).keys()]);
      const c = new THREE.Color(col), A = new Float32Array(n * 3); for (let i = 0; i < n; i++) { A[i * 3] = c.r; A[i * 3 + 1] = c.g; A[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(A, 3));
      _m.compose(_t.set(...pos), _q.setFromEuler(_e.set(...rot, 'XYZ')), _s.set(...scale)); g.applyMatrix4(_m); g.applyMatrix4(base); L.push(g); return M;
    },
    mesh(parent, o = {}, cast = true) { const mat = toon('#ffffff', o); mat.vertexColors = true; const m = new THREE.Mesh(mergeGeometries(L), mat); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; },
  }; return M;
}

// a piece of cloth that is worked out again for every frame. fn(u, v, state) says where each point of it is
function sheet(parent, nx, ny, mat, fn, s0) {
  const g = new THREE.BufferGeometry(), N = (nx + 1) * (ny + 1), P = new Float32Array(N * 3), UV = new Float32Array(N * 2), I = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const k = j * (nx + 1) + i; UV[k * 2] = i / nx; UV[k * 2 + 1] = j / ny; if (i < nx && j < ny) I.push(k, k + 1, k + nx + 1, k + 1, k + nx + 2, k + nx + 1); }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(UV, 2)); g.setIndex(I); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; parent.add(m);
  m.draw = (s) => { let k = 0; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const p = fn(i / nx, j / ny, s); P[k++] = p[0]; P[k++] = p[1]; P[k++] = p[2]; } g.attributes.position.needsUpdate = true; g.computeVertexNormals(); }; m.draw(s0); return m;
}

// ------------------------------------------------------------------ the fish. Its body is 1 long, from the lips (z = 0.5) to the root of the tail (z = -0.5)
//              u     half height  half width  middle
const PROF = [[0, 0.036, 0.038, 0], [0.03, 0.084, 0.078, 0], [0.08, 0.137, 0.118, -0.002], [0.16, 0.2, 0.158, -0.004], [0.28, 0.274, 0.192, -0.012], [0.42, 0.324, 0.214, -0.026], [0.56, 0.326, 0.206, -0.03], [0.7, 0.264, 0.162, -0.018], [0.83, 0.17, 0.1, 0.004], [0.93, 0.108, 0.056, 0.016], [1, 0.092, 0.038, 0.02]];
const prof = (u, k) => {
  let i = 0; while (i < PROF.length - 2 && u > PROF[i + 1][0]) i++; const p = (j) => PROF[clamp(j, 0, PROF.length - 1)], a = p(i), b = p(i + 1), z = p(i - 1), n = p(i + 2), w = b[0] - a[0], q = (u - a[0]) / w, m0 = (b[k] - z[k]) / (b[0] - z[0] || 1) * w, m1 = (n[k] - a[k]) / (n[0] - a[0] || 1) * w, q2 = q * q, q3 = q2 * q;
  return (2 * q3 - 3 * q2 + 1) * a[k] + (q3 - 2 * q2 + q) * m0 + (3 * q2 - 2 * q3) * b[k] + (q3 - q2) * m1;
};
function skinC() {                                         // left to right: lips to tail. Top to bottom: back, side, belly, side, back
  const c = makeCanvas(1024, 512), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); for (const [k, col] of [[0, '#a92f0c'], [0.2, '#d8520f'], [0.42, '#f27a18'], [0.62, '#fb9c30'], [0.8, '#fdc878'], [1, '#ffeccb']]) g.addColorStop(k, col); x.fillStyle = g; x.fillRect(0, 0, 1024, 256);
  const h = x.createLinearGradient(0, 0, 1024, 0); h.addColorStop(0, 'rgba(255,196,110,0.55)'); h.addColorStop(0.17, 'rgba(255,186,90,0.2)'); h.addColorStop(0.3, 'rgba(255,180,80,0)'); h.addColorStop(0.86, 'rgba(200,60,10,0)'); h.addColorStop(1, 'rgba(200,60,10,0.45)'); x.fillStyle = h; x.fillRect(0, 0, 1024, 256);
  for (let i = 0, cx = 282; cx < 1000; i++, cx += 25) for (let j = 0; j < 12; j++) {                                      // scales: a dark edge towards the tail, a light in the middle of each
    const cy = 8 + j * 23 + (i % 2 ? 11.5 : 0), f = sm((cx - 270) / 60) * (1 - 0.75 * sm((cy - 168) / 80)) * (1 - 0.4 * sm((cx - 880) / 120)); if (cy > 262) continue;
    const l = x.createRadialGradient(cx - 1, cy - 2, 1, cx, cy, 16); l.addColorStop(0, `rgba(255,232,160,${0.5 * f})`); l.addColorStop(1, 'rgba(255,220,140,0)'); x.fillStyle = l; x.beginPath(); x.arc(cx, cy, 16, 0, 7); x.fill();
    x.strokeStyle = `rgba(126,34,6,${0.5 * f})`; x.lineWidth = 2.6; x.beginPath(); x.arc(cx - 3, cy, 16.5, -1.15, 1.15); x.stroke();
  }
  x.lineCap = 'round'; x.strokeStyle = 'rgba(140,40,6,0.62)'; x.lineWidth = 6; x.beginPath(); x.moveTo(246, 34); x.quadraticCurveTo(300, 120, 246, 214); x.stroke(); x.strokeStyle = 'rgba(255,222,150,0.6)'; x.lineWidth = 5; x.beginPath(); x.moveTo(238, 44); x.quadraticCurveTo(288, 120, 238, 204); x.stroke();      // the gill cover
  x.save(); x.translate(0, 512); x.scale(1, -1); x.drawImage(c, 0, 0, 1024, 256, 0, 0, 1024, 256); x.restore(); return c;
}
function finC(veil) {                                      // left: where it grows. Right: the edge, which is nearly nothing
  const c = makeCanvas(256, 256), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 256, 0); for (const [k, col] of veil ? [[0, 'rgba(236,96,20,1)'], [0.3, 'rgba(248,128,34,0.95)'], [0.68, 'rgba(255,170,84,0.8)'], [1, 'rgba(255,222,176,0.62)']] : [[0, 'rgba(232,98,22,1)'], [0.5, 'rgba(250,140,44,0.92)'], [1, 'rgba(255,206,142,0.72)']]) g.addColorStop(k, col); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 22; i++) { const y = 6 + i * 11.6; x.strokeStyle = i % 2 ? 'rgba(158,48,8,0.34)' : 'rgba(255,236,190,0.36)'; x.lineWidth = i % 2 ? 2.2 : 1.6; x.beginPath(); x.moveTo(0, 128 + (y - 128) * 0.86); x.quadraticCurveTo(128, y, 256, y + (y - 128) * 0.03); x.stroke(); } return c;
}
export function buildFish(parent) {
  const g = group(parent), NU = 47, NV = 34, P = [], UV = [], U_ = [], X0 = [], I = []; g.rotation.order = 'YXZ';
  for (let i = 0; i <= NU; i++) { const end = i === NU, u = end ? 1.014 : (i / (NU - 1)) ** 1.25, hy = end ? 0.0008 : prof(u, 1), hx = end ? 0.0005 : prof(u, 2), cy = prof(Math.min(1, u), 3); for (let j = 0; j <= NV; j++) { const a = j / NV * 2 * PI; P.push(hx * Math.sin(a), cy + hy * Math.cos(a), 0.5 - u); UV.push(Math.min(1, u), 1 - j / NV); U_.push(u); X0.push(hx * Math.sin(a)); if (i < NU && j < NV) { const k = i * (NV + 1) + j; I.push(k, k + 1, k + NV + 1, k + 1, k + NV + 2, k + NV + 1); } } }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); bg.setIndex(I); bg.computeVertexNormals();
  const skin = toon('#ffffff', { map: canvasTexture(skinC()), emissive: '#ff7a1c', emissiveIntensity: 0.1 }); skin.userData.outlineParameters = { visible: true, color: [0.22, 0.05, 0.01] };
  const body = new THREE.Mesh(bg, skin); body.frustumCulled = false; body.castShadow = false; g.add(body);
  const seam = () => { const n = bg.attributes.normal; for (let i = 0; i <= NU; i++) { const a = i * (NV + 1), b = a + NV, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), L = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / L, y / L, z / L); n.setXYZ(b, x / L, y / L, z / L); } };
  const dx = (u, q) => q.wag * 0.078 * sm((u - 0.2) / 0.8) * Math.sin(2 * PI * (0.72 * u - q.ph)) + q.bend * 0.34 * Math.max(0, u - 0.22) ** 2;
  const cloth = (veil) => { const m = noOutline(toon('#ffffff', { map: canvasTexture(finC(veil)), side: THREE.DoubleSide, transparent: true, emissive: '#ff7a24', emissiveIntensity: 0.16 })); m.depthWrite = true; return m; }, VEIL = cloth(true), FIN = cloth(false);
  const q0 = { ph: 0, wag: 1, bend: 0, fall: 1, d1: 0, sl: 0, veil: 1 };
  // the tail: two sails, each with a top and a bottom
  const tail = [-1, 1].map((s) => sheet(g, 12, 18, VEIL, (r, v, q) => {
    const a = v * 2 - 1, L = (0.46 + 0.5 * Math.abs(a) ** 1.3) * (a > 0 ? 0.9 : 1.14) * (1 + 0.028 * Math.sin(a * 21 + s)) * q.veil, th = a * 1.0 - 0.04, rr = L * r, w = q.wag * 0.135 * r ** 1.35 * Math.sin(2 * PI * (0.72 + 0.62 * r - q.ph) + a * 0.9 + s * 0.35);
    return [q.d1 + q.sl * rr * 0.5 + q.bend * 0.42 * rr * rr + s * (0.014 + 0.17 * r ** 1.15 * (1 - 0.35 * Math.abs(a))) + w, 0.02 + a * 0.072 * (1 - 0.3 * r) + rr * Math.sin(th) - 0.13 * r * r * q.fall, -0.485 - rr * Math.cos(th) * (1 - 0.16 * q.fall * r)];
  }, q0));
  const dorsal = sheet(g, 6, 14, FIN, (r, v, q) => { const u = 0.27 + 0.55 * v, h = 0.27 * Math.sin(PI * Math.min(1, 0.2 + 0.8 * v) ** 0.72) ** 0.7 * (1 - 0.45 * v) + 0.03, y = prof(u, 3) + prof(u, 1) * 0.97; return [dx(u, q) + 0.05 * r * r * q.wag * Math.sin(2 * PI * (0.7 * u - q.ph) - 0.8), y + h * r, 0.5 - u - 0.17 * r * (0.7 + v * 0.7)]; }, q0);
  // side fins: each on a hinge. And two underneath
  const fan = (len, wide) => (r, v, q) => { const a = (v * 2 - 1) * wide, L = len * (1 - 0.32 * Math.abs(v * 2 - 1.25)) * (1 + 0.02 * Math.sin(v * 19)); return [0.05 * r * r * Math.sin(2 * PI * (q.sc || 0) - 1.1 + v), L * r * Math.sin(a), -L * r * Math.cos(a)]; };
  const pec = [-1, 1].map((s) => { const h = group(g, [s * 0.172, -0.115, 0.245]); h.rotation.order = 'YXZ'; return [s, h, sheet(h, 6, 9, FIN, fan(0.28, 0.62), q0)]; });
  const pel = [-1, 1].map((s) => { const h = group(g, [s * 0.075, -0.315, 0.035]); h.rotation.order = 'YXZ'; return [s, h, sheet(h, 5, 7, FIN, fan(0.23, 0.5), q0)]; });
  // eyes: large, and in no hurry
  const iris = toon('#f0c25a', { emissive: '#c98a20', emissiveIntensity: 0.3 }), black = noOutline(toon('#0a0705')), lidM = toon('#e2701a', { emissive: '#ff7a1c', emissiveIntensity: 0.1 }), lite = basic({ color: '#fffdf4' }); for (const m of [iris, lidM]) m.userData.outlineParameters = { visible: true, color: [0.22, 0.05, 0.01] };
  for (const s of [-1, 1]) {
    const e = group(g, [s * 0.127, 0.036, 0.352]), d = new THREE.Vector3(s * 0.8, 0.06, 0.6).normalize(), at = (v, k) => v.clone().multiplyScalar(k).toArray(); add(e, SPH, iris, [0, 0, 0], { scale: [0.066, 0.066, 0.066], cast: false }); add(e, SPH, black, at(d, 0.027), { scale: [0.0495, 0.0495, 0.0495], cast: false });
    const hl = d.clone().add(new THREE.Vector3(-s * 0.1, 0.42, 0.28)).normalize(); add(e, SPH, lite, at(hl, 0.069), { scale: [0.0125, 0.0125, 0.0125], cast: false }); const h2 = d.clone().add(new THREE.Vector3(s * 0.12, -0.42, 0.05)).normalize(); add(e, SPH, lite, at(h2, 0.0715), { scale: [0.0055, 0.0055, 0.0055], cast: false });
    const cap = add(e, new THREE.SphereGeometry(0.0715, 28, 12, 0, 2 * PI, 0, 1.13), lidM, [0, 0, 0], { cast: false }); cap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0.9, 0).addScaledVector(d, -0.36).normalize());
    const ring = add(e, new THREE.TorusGeometry(0.0635, 0.0095, 10, 32), lidM, at(d, 0.004), { cast: false }); ring.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), d);
  }
  // the mouth
  const mo = group(g, [0, -0.008, 0.492]), lip = toon('#f59a44', { emissive: '#ff7a1c', emissiveIntensity: 0.12 }); lip.userData.outlineParameters = { visible: true, color: [0.25, 0.06, 0.02] }; const lips = add(mo, new THREE.TorusGeometry(0.031, 0.0145, 12, 28), lip, [0, 0, 0], { cast: false }), hole = add(mo, SPH, noOutline(toon('#3a0d08')), [0, 0, -0.004], { cast: false }), snout = add(mo, new THREE.CylinderGeometry(0.036, 0.062, 0.078, 24, 1, true), lip, [0, 0, -0.04], { rot: [PI / 2, 0, 0], cast: false });
  const st = { ph: 0, wag: 1, bend: 0, fall: 1, d1: 0, sl: 0, sc: 0, veil: 1 };
  const fish = {
    g, body,
    // pos: in the bowl. yaw: which way. nose: degrees up. ph: how many beats of the tail so far. wag: how hard. bend: into a turn. open: the mouth. sc: beats of the side fins. fall: how much the veil hangs. veil: its size
    set({ pos = [0, 0, 0], yaw = 0, nose = 0, roll = 0, size = 0.085, ph = 0, wag = 1, bend = 0, open = 0, sc = 0, fall = 1, spread = 1, veil = 0.84 } = {}) {
      g.position.set(...pos); g.rotation.set(-nose * D, yaw * D, roll * D); g.scale.setScalar(size); Object.assign(st, { ph, wag, bend, sc, fall, veil }); st.d1 = dx(1, st); st.sl = (st.d1 - dx(0.92, st)) / 0.08;
      const p = bg.attributes.position; for (let i = 0; i < U_.length; i++) p.setX(i, X0[i] + dx(U_[i], st)); p.needsUpdate = true; bg.computeVertexNormals(); seam(); tail.forEach((m) => m.draw(st)); dorsal.draw(st);
      for (const [s, h, m] of pec) { const b = Math.sin(2 * PI * sc + (s > 0 ? 0 : 0.5)); h.rotation.set((-20 + 16 * Math.cos(2 * PI * sc)) * D, -s * (46 + 24 * b) * spread * D, s * 16 * D); m.draw(st); } for (const [s, h, m] of pel) { h.rotation.set((-52 + 7 * Math.sin(2 * PI * sc * 0.6 + s)) * D, -s * 22 * D, 0); m.draw(st); }
      const o = clamp(open), k = clamp(open - 1); mo.position.z = 0.49 + 0.03 * o + 0.034 * k; mo.rotation.x = -(8 + 8 * o - 10 * k) * D; lips.scale.set(1 - 0.06 * o + 0.36 * k, 0.34 + 0.86 * o + 0.3 * k, 1 + 0.5 * o); hole.scale.set(0.026 + 0.013 * k, 0.004 + 0.03 * o + 0.01 * k, 0.012); snout.visible = k > 0.02; snout.scale.set(1 + 0.2 * k, 1, 1 + 0.12 * k);
    },
    mouth: () => g.localToWorld(new THREE.Vector3(0, 0, 0.55)).toArray(), eye: (s = 1) => g.localToWorld(new THREE.Vector3(s * 0.12, 0.036, 0.36)).toArray(), face: () => g.localToWorld(new THREE.Vector3(0, 0.0, 0.34)).toArray(),
  }; fish.set({}); return fish;
}
// where it swims: keys [t, [x,y,z], yaw, nose, open]. It goes through all of them without a corner, and it leans into the turns
export function swim(keys, o = {}) {
  const V = keys.map(([t, p, yaw = 0, nose = 0, open = 0]) => [t, ...p, yaw, nose, open]), n = V.length;
  const at = (t) => { if (t <= V[0][0]) return V[0].slice(1); if (t >= V[n - 1][0]) return V[n - 1].slice(1); let i = 0; while (i < n - 2 && t >= V[i + 1][0]) i++; const a = V[i], b = V[i + 1], z = V[Math.max(0, i - 1)], c = V[Math.min(n - 1, i + 2)], w = b[0] - a[0], q = (t - a[0]) / w, q2 = q * q, q3 = q2 * q; return a.slice(1).map((_, j) => { const k = j + 1, lim = (m) => { const s = (b[k] - a[k]) / w; return s === 0 ? 0 : clamp(m / s, 0, 2.6) * s; }, m0 = i ? lim((b[k] - z[k]) / (b[0] - z[0])) * w : 0, m1 = i < n - 2 ? lim((c[k] - a[k]) / (c[0] - a[0])) * w : 0; return (2 * q3 - 3 * q2 + 1) * a[k] + (q3 - 2 * q2 + q) * m0 + (3 * q2 - 2 * q3) * b[k] + (q3 - q2) * m1; }); };
  return (t) => { const a = at(t - 0.03), b = at(t + 0.03), c = at(t), sp = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / 0.06, dy = (b[3] - a[3]) / 0.06; return { pos: c.slice(0, 3), yaw: c[3], nose: c[4], open: clamp(c[5]), wag: clamp((o.wag ?? 0.42) + sp * (o.kw ?? 3.2), 0, 1.7), bend: clamp(-dy / 230, -1.5, 1.5), ph: t * (o.f ?? 1.5), sc: t * (o.fs ?? 1.7), roll: clamp(-dy / 26, -14, 14) }; };
}

// ------------------------------------------------------------------ light that has been through water
export function buildWaterLight(n = 116) {
  const c = makeCanvas(n, n), x = c.getContext('2d'), im = x.createImageData(n, n), t_ = new THREE.CanvasTexture(c); t_.colorSpace = THREE.SRGBColorSpace; t_.wrapS = t_.wrapT = THREE.RepeatWrapping; let last = null;
  return { canvas: c, tex: t_, update(t) {
    const f = Math.round(t * 30); if (f === last) return; last = f; const T = f / 30 * 0.62 + 31, K = 4;
    for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k += 4) {
      const px = i / n * 2 * PI - 250, py = j / n * 2 * PI - 250; let ix = px, iy = py, s = 1;
      for (let m = 0; m < K; m++) { const tt = T * (1 - 3.5 / (m + 1)), a = px + Math.cos(tt - ix) + Math.sin(tt + iy), b = py + Math.sin(tt - iy) + Math.cos(tt + ix); ix = a; iy = b; s += 1 / Math.hypot(px * 0.005 / (Math.sin(ix + tt) || 1e-6), py * 0.005 / (Math.cos(iy + tt) || 1e-6)); }
      const v = clamp(Math.abs(1.17 - (s / K) ** 1.4) ** 8) * 255; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255;
    } x.putImageData(im, 0, 0); t_.needsUpdate = true;
  } };
}

// ------------------------------------------------------------------ the bowl
export const R = 0.2, LEVEL = 0.1, FOOT = 0.178, LIP = 0.156, BED = -0.12;
const VS = 'varying vec3 vN, vV, vP; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vP = position; vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }';
const rimGlass = (a, b, k0, k1, p, o = {}) => noOutline(new THREE.ShaderMaterial({ uniforms: { a: { value: new THREE.Color(a) }, b: { value: new THREE.Color(b) }, k: { value: new THREE.Vector3(k0, k1, p) } }, vertexShader: VS, fragmentShader: 'uniform vec3 a, b, k; varying vec3 vN, vV; void main(){ float f = 1.0 - abs(dot(normalize(vN), normalize(vV))); gl_FragColor = vec4(mix(a, b, smoothstep(0.62, 0.95, f)), k.x + k.y * pow(f, k.z)); }', transparent: true, depthWrite: false, ...o }));
function backC(kind) {                                     // the far side of the bowl: the room behind it, upside down, the way water does it
  const c = makeCanvas(512, 512), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512), P = kind === 'court' ? ['#6b7a52', '#33584a', '#173a31', '#0a1a16'] : ['#b09a44', '#55703a', '#1f4632', '#0b1d17']; P.forEach((p, i) => g.addColorStop([0, 0.28, 0.66, 1][i], p)); x.fillStyle = g; x.fillRect(0, 0, 512, 512);
  x.filter = 'blur(15px)'; const box = (col, ...r) => { x.fillStyle = col; x.fillRect(...r); };
  if (kind === 'court') { box('rgba(255,206,120,0.62)', 92, 210, 44, 220); box('rgba(255,206,120,0.5)', 376, 210, 44, 220); box('rgba(18,10,6,0.5)', 176, 120, 160, 150); box('rgba(150,30,26,0.42)', 226, 250, 60, 90); }
  else { x.filter = 'blur(34px)'; box('rgba(255,214,112,0.75)', 176, 60, 160, 190); box('rgba(20,40,26,0.5)', 30, 260, 110, 200); box('rgba(20,40,26,0.5)', 372, 260, 110, 200); }
  x.filter = 'none'; return c;
}
const stoneC = () => { const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(8); x.fillStyle = '#6f6757'; x.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = -1; i < 6; i++) { const v = Math.floor(120 + 44 * r()); x.fillStyle = `rgb(${v},${v - 9},${v - 30})`; x.beginPath(); x.roundRect(i * 48 + (j % 2 ? 24 : 0) + 2, j * 32 + 2, 44, 28, 5); x.fill(); } for (let i = 0; i < 120; i++) { x.fillStyle = `rgba(${r() > 0.5 ? '40,60,30' : '30,24,16'},0.16)`; x.beginPath(); x.arc(r() * 256, r() * 256, 3 + 9 * r(), 0, 7); x.fill(); } return c; };
const bubC = () => { const c = makeCanvas(96, 96), x = c.getContext('2d'), g = x.createRadialGradient(48, 48, 10, 48, 48, 44); g.addColorStop(0, 'rgba(225,255,235,0.05)'); g.addColorStop(0.72, 'rgba(225,255,235,0.14)'); g.addColorStop(0.9, 'rgba(240,255,240,0.85)'); g.addColorStop(1, 'rgba(240,255,240,0)'); x.fillStyle = g; x.fillRect(0, 0, 96, 96); x.fillStyle = 'rgba(255,255,255,0.95)'; x.beginPath(); x.ellipse(34, 30, 8, 5, -0.7, 0, 7); x.fill(); x.fillStyle = 'rgba(255,240,200,0.5)'; x.beginPath(); x.ellipse(62, 66, 6, 3.4, -0.7, 0, 7); x.fill(); return c; };
export const CASTLE = [0.071, BED + 0.004, -0.062], CYAW = -40, GATE = [0, 0.029, 0.031];
export const inCastle = (l) => { const a = CYAW * D; return [CASTLE[0] + l[0] * Math.cos(a) + l[2] * Math.sin(a), CASTLE[1] + l[1], CASTLE[2] - l[0] * Math.sin(a) + l[2] * Math.cos(a)]; };
export function buildBowl(scene, WL) {
  const g = group(scene), ry = Math.acos(LEVEL / 0.19), ang = Math.acos(-(FOOT - 0.004) / R), a0 = Math.acos(LIP / R), prf = []; prf.push([0.0005, -FOOT], [0.074, -FOOT]); for (let i = 0; i <= 30; i++) { const a = ang + (a0 - ang) * i / 30; prf.push([R * Math.sin(a), R * Math.cos(a)]); } const out = group(g), ins = group(g);
  // seen from outside: the far wall, a dark foot to it, then glass
  const maps = { court: tex(backC('court'), 2, 1), library: tex(backC('library'), 2, 1) }, backM = basic({ map: maps.court, side: THREE.BackSide }), back = add(out, new THREE.SphereGeometry(0.1905, 56, 30, 0, 2 * PI, ry, PI - ry), backM, [0, 0, 0], { cast: false, receive: false }); back.renderOrder = 0;
  const wet = add(out, new THREE.SphereGeometry(0.1925, 56, 30, 0, 2 * PI, ry, PI - ry), rimGlass('#0c2a20', '#04100c', 0.0, 0.92, 3.4), [0, 0, 0], { cast: false, receive: false }); wet.renderOrder = 8; const glass = add(out, geo.lathe(prf, 64), rimGlass('#cfe6d8', '#f3f0da', 0.02, 0.62, 4.2), [0, 0, 0], { cast: false, receive: false }); glass.renderOrder = 10;
  const lipM = toon('#9db5a8', { emissive: '#8fae9c', emissiveIntensity: 0.12 }); add(out, geo.torus(R * Math.sin(a0), 0.0052), lipM, [0, LIP, 0], { rot: [PI / 2, 0, 0], cast: false }); add(out, geo.torus(0.078, 0.006), lipM, [0, -FOOT + 0.004, 0], { rot: [PI / 2, 0, 0], cast: false });
  const refl = [], hi = (o) => { const m = basic({ color: '#fff4d6', transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false }); m.userData.o = o; refl.push(m); return m; }, patch = (p, dp, t, dt, o) => { const m = add(out, new THREE.SphereGeometry(R * 1.004, 12, 12, p * D, dp * D, t * D, dt * D), hi(o), [0, 0, 0], { cast: false, receive: false }); m.renderOrder = 12; }; for (const [p, t] of [[33, 60], [45, 60], [33, 74], [45, 74]]) patch(p, 10.5, t, 12.5, 0.2); patch(141, 5, 72, 48, 0.12); patch(149, 2.2, 78, 36, 0.09);
  // the top of the water, from above and from below
  const srfM = noOutline(new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, rp: { value: new THREE.Vector4(0, 0, -1, 0) }, al: { value: 0.5 }, tint: { value: new THREE.Color('#ffe9a8') } }, vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', transparent: true, depthWrite: false, side: THREE.DoubleSide,
    fragmentShader: `uniform float t, al; uniform vec4 rp; uniform vec3 tint; varying vec3 vP;
      void main(){ vec2 p = vP.xy * 30.0; float n = sin(p.x * 1.3 + t * 1.7 + 1.4 * sin(p.y * 1.1 - t * 1.2)) + sin(p.y * 1.7 - t * 1.5 + 1.6 * sin(p.x * 0.9 + t)) + 0.6 * sin((p.x + p.y) * 2.3 + t * 2.6);
        float q = length(vP.xy - rp.xy), w = 0.0; if (rp.z >= 0.0) { float f = rp.z * 0.17; w = rp.w * sin((q - f) * 260.0) * exp(-pow((q - f) / 0.02, 2.0)) * exp(-rp.z * 1.7) + 0.8 * rp.w * exp(-pow((q - f) / 0.006, 2.0)) * exp(-rp.z * 1.7); }
        n = 0.5 + 0.19 * n + 0.55 * w; vec3 c = mix(vec3(0.035, 0.11, 0.075), vec3(0.30, 0.42, 0.20), smoothstep(0.2, 0.95, n)); c += tint * pow(clamp(n, 0.0, 1.15), 8.0) * 1.1; gl_FragColor = vec4(c, al * (0.55 + 0.45 * smoothstep(0.3, 0.9, n))); }` }));
  const srf = add(g, new THREE.CircleGeometry(0.1645, 56), srfM, [0, LEVEL, 0], { rot: FLAT, cast: false, receive: false }); srf.renderOrder = 6; const men = add(out, geo.torus(0.1645, 0.0013), basic({ color: '#e9f2cf', transparent: true, opacity: 0.6 }), [0, LEVEL, 0], { rot: [PI / 2, 0, 0], cast: false }); men.renderOrder = 9;
  // the bed: gravel, a castle, weed
  const bed = group(g), r = rng(41), M = merger(), cols = ['#b08a58', '#8a6a44', '#cdae7c', '#6a5238', '#9a9384', '#a5763f', '#d8c59c']; for (let i = 0; i < 250; i++) { const a = r() * 2 * PI, q = 0.15 * Math.sqrt(r()), s = 0.0052 + 0.0062 * r() ** 2; M.add(LOW, cols[Math.floor(r() * cols.length)], [q * Math.cos(a), BED + 0.004 * Math.sin(q * 40 + a * 2) + 0.004 * r(), q * Math.sin(a)], { rot: [r() * 3, r() * 3, 0], scale: [s * 1.25, s * 0.8, s] }); } M.mesh(bed, {}, false);
  add(bed, geo.lathe([[0.0005, -0.172], [0.08, -0.17], [0.128, -0.143], [0.149, BED + 0.002], [0.1, BED + 0.0005], [0.0005, BED + 0.001]], 40), toon('#5e4830'), [0, 0, 0], { cast: false });
  const web = add(bed, new THREE.CircleGeometry(0.148, 40), basic({ map: WL.tex, color: '#cfe08a', transparent: true, opacity: 0.4, blending: THREE.AdditiveBlending, depthWrite: false }), [0, BED + 0.0125, 0], { rot: FLAT, cast: false, receive: false }); web.renderOrder = 1;
  const st = toon('#ffffff', { map: tex(stoneC(), 1.4, 0.8), emissive: '#6a6a40', emissiveIntensity: 0.08 }), st2 = toon('#ffffff', { map: tex(stoneC(), 2, 1.3), emissive: '#6a6a40', emissiveIntensity: 0.08 }), pale = toon('#a89d84'), cs = group(bed, CASTLE, CYAW * D), teeth = (rad, y, n, s) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; add(cs2, rbox(s, s * 1.15, s * 0.8, 0.001), pale, [rad * Math.sin(a), y, rad * Math.cos(a)], { rot: [0, a, 0], cast: false }); } }; let cs2;
  add(cs, rbox(0.074, 0.07, 0.056, 0.002), st, [0, 0.03, 0], { cast: false }); for (let i = 0; i < 4; i++) add(cs, rbox(0.0125, 0.011, 0.012, 0.001), pale, [-0.0305 + i * 0.0203, 0.0705, 0.0225], { cast: false }); add(cs, rbox(0.08, 0.006, 0.062, 0.002), pale, [0, 0.0635, 0], { cast: false });
  for (const [x, z, rad, h] of [[-0.041, -0.012, 0.0185, 0.094], [0.042, -0.014, 0.022, 0.116]]) { cs2 = group(cs, [x, 0, z]); add(cs2, geo.cyl(rad, rad * 1.08, h, 28), st2, [0, h / 2 - 0.006, 0], { cast: false }); add(cs2, geo.cyl(rad * 1.2, rad * 1.02, 0.009, 28), pale, [0, h - 0.004, 0], { cast: false }); teeth(rad * 1.08, h + 0.0055, 8, 0.0092); for (const [y, a] of [[h * 0.72, 0.25]]) add(cs2, rbox(0.0052, 0.015, 0.004, 0.002), basic({ color: '#0b120e' }), [rad * 0.985 * Math.sin(a), y, rad * 0.985 * Math.cos(a)], { rot: [0, a, 0], cast: false }); }
  { const s = new THREE.Shape(), w = 0.0238, h = 0.03; s.moveTo(-w, -0.006); s.lineTo(-w, h); s.absarc(0, h, w, PI, 0, true); s.lineTo(w, -0.006); s.closePath(); add(cs, new THREE.ShapeGeometry(s, 24), basic({ color: '#060d0a' }), [0, 0, 0.0286], { cast: false, receive: false }); const A = []; for (let i = 0; i <= 18; i++) { const a = PI - PI * i / 18; A.push([(w + 0.003) * Math.cos(a), h + (w + 0.003) * Math.sin(a), 0]); } A.unshift([-w - 0.003, -0.006, 0]); A.push([w + 0.003, -0.006, 0]); add(cs, geo.tube(A, 0.0038, 60), pale, [0, 0, 0.0285], { cast: false }); }
  const green = ['#3f7d3c', '#2f6a3a', '#5a9444'].map((c) => noOutline(toon(c, { side: THREE.DoubleSide, emissive: c, emissiveIntensity: 0.16 }))), weed = [[-0.1, -0.05, 0.19, 0.013, 0], [-0.084, -0.082, 0.165, 0.011, 1], [-0.112, -0.026, 0.13, 0.012, 2], [-0.066, -0.106, 0.2, 0.012, 0], [-0.1, -0.075, 0.115, 0.014, 2], [0.13, -0.045, 0.12, 0.011, 1], [0.104, -0.09, 0.17, 0.011, 0], [-0.118, 0.012, 0.1, 0.012, 1]].map(([x, z, h, w, c], i) => sheet(bed, 2, 12, green[c], (a, v, q) => { const s = v * v, k = 0.03 * s * Math.sin(q.t * 0.9 + i * 1.7) + 0.012 * v * Math.sin(q.t * 1.7 + v * 5 + i), wd = w * (1 - v) ** 0.55 * (0.6 + 0.4 * Math.sin(v * 9)) * (a * 2 - 1), tw = i + v * 2.2; return [x + k + wd * Math.cos(tw), BED + h * v * (1 - 0.05 * s), z + 0.4 * k + wd * Math.sin(tw)]; }, { t: 0 }));
  // bubbles: some that are always going up, a string of them when something leaves in a hurry, and one that is perfect
  const bT = canvasTexture(bubC()), bM = () => basic({ map: bT, transparent: true, depthWrite: false, side: THREE.DoubleSide }), mk = () => { const m = add(g, plane(1, 1), bM(), [0, 0, 0], { cast: false, receive: false }); m.renderOrder = 7; m.visible = false; return m; }, always = Array.from({ length: 12 }, mk), burst = Array.from({ length: 16 }, mk), one = mk(), h1 = rng(77), seeds = Array.from({ length: 28 }, () => [h1(), h1(), h1(), h1()]);
  const fish = buildFish(g);
  return {
    g, fish, srfM, out, castle: cs, bed,
    // place: whose room is behind it. inside: we are in the water. rush: [when, from, to] for the string of bubbles. rip: [age, x, z, strength]. solo: { p, r } the perfect one
    set({ t, pos, ry: y = 0, place = 'court', inside = false, f, rush, rip, solo, calm = false }) {
      g.position.set(...pos); g.rotation.y = y * D; out.visible = !inside; void ins; srfM.depthWrite = inside; for (const m of refl) m.opacity = m.userData.o * (place === 'library' ? 0.4 : 1); backM.map = maps[place]; WL.update(t); fish.set(f); srfM.uniforms.t.value = t; srfM.uniforms.al.value = inside ? 0.97 : 0.5; srfM.uniforms.rp.value.set(rip ? rip[1] : 0, rip ? -rip[2] : 0, rip ? rip[0] : -1, rip ? rip[3] ?? 1 : 0); weed.forEach((m) => m.draw({ t }));
      always.forEach((m, i) => { const [a, b, c, d] = seeds[i], u = ((t * (0.3 + 0.12 * a) + b * 7) % 1 + 1) % 1, col = i % 3, p = [[-0.092, -0.06], [0.112, -0.02], [-0.03, -0.12]][col], s = 0.0045 + 0.006 * c; m.visible = !calm && u > 0.02 && u < 0.97; m.position.set(p[0] + 0.008 * Math.sin(t * 3 + d * 9) + 0.012 * (a - 0.5), BED + 0.01 + (LEVEL - BED - 0.012) * u, p[1] + 0.012 * (d - 0.5)); m.scale.setScalar(s * (0.7 + 0.5 * u)); });
      burst.forEach((m, i) => { m.visible = false; if (!rush) return; const [a, b, c, d] = seeds[i + 12], u = i / 16, age = t - rush[0] - 0.2 * u; if (age < 0 || age > 0.9) return; m.visible = true; m.position.set(rush[1][0] + (rush[2][0] - rush[1][0]) * u + 0.016 * (a - 0.5), Math.min(LEVEL - 0.004, rush[1][1] + (rush[2][1] - rush[1][1]) * u + 0.012 * (b - 0.5) + 0.13 * age), rush[1][2] + (rush[2][2] - rush[1][2]) * u + 0.016 * (d - 0.5)); m.scale.setScalar((0.006 + 0.011 * c) * Math.min(1, age * 12)); m.visible = m.position.y < LEVEL - 0.006; });
      one.visible = !!solo; if (solo) { one.position.set(...solo.p); one.scale.set(solo.r * 2 * (1 + (solo.sq || 0)), solo.r * 2 * (1 - (solo.sq || 0)), 1); }
    },
  };
}
