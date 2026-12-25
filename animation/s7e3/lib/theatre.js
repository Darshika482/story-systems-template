// The Only Witness, case 3: a theatre after everybody has gone home. One light, and somebody standing in it.
// The stage: black boards, a red curtain nobody has drawn, six steps for six people. The stalls: rows of empty velvet, two of the seats taken.
// The dressing room: bricks on every side, one door, one bolt. And the wires: a room, a door and a weapon that are only there because a mime
// says they are, drawn in light. The stage is y = 0 and looks towards +z; the stalls are a metre lower; the dressing room is wherever it is put.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas, canvasTexture, rng } from '../../src/toon.js';
import { geo, joint } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16), PI = Math.PI, FLAT = [-PI / 2, 0, 0];
export function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale); o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
export function group(parent, pos = [0, 0, 0], ry = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = ry; if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const tex = (c, rx = 1, ry = 1) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8; return t; };

export const FRONT = 1.75, CURTAIN_Z = -3.3, PIT = -1.0, ROW0 = 3.55, SEATY = 0.45;
// six places on two flights of steps: [x, y, z]
export const STEPS = [[-0.5, 1.5, -2.55], [-0.78, 0.75, -1.75], [-0.86, 0, -0.95], [0.5, 1.5, -2.55], [0.78, 0.75, -1.75], [0.86, 0, -0.95]];

function boardsC(a, b, n = 8) { const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(9); x.fillStyle = a; x.fillRect(0, 0, 256, 256); const w = 256 / n; for (let i = 0; i < n; i++) { x.fillStyle = r() < 0.5 ? a : b; x.fillRect(i * w, 0, w, 256); x.fillStyle = 'rgba(0,0,0,0.55)'; x.fillRect(i * w, 0, 1.6, 256); const y = Math.floor(r() * 256); x.fillRect(i * w, y, w, 1.6); x.strokeStyle = 'rgba(255,255,255,0.03)'; for (let k = 0; k < 5; k++) { const q = i * w + r() * w; x.beginPath(); x.moveTo(q, 0); x.bezierCurveTo(q + 3, 80, q - 3, 170, q, 256); x.stroke(); } } return c; }
function bricksC(a = '#3a2622', b = '#432c26', m = '#1c1412') { const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(12); x.fillStyle = m; x.fillRect(0, 0, 256, 256); for (let j = 0; j < 8; j++) for (let i = -1; i < 5; i++) { x.fillStyle = r() < 0.5 ? a : r() < 0.6 ? b : '#33211e'; x.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } return c; }

// ---------------------------------------------------------------- the stage, and the dark in front of it
export function buildTheatre(scene) {
  const R = group(scene), black = toon('#121116'), edge = toon('#6a5426'), velvet = toon('#4c1119'), velD = toon('#34090f'), wood = toon('#1d130e'), brass = toon('#8c6a2c');
  add(R, plane(12, 7), toon('#ffffff', { map: tex(boardsC('#2a201b', '#241b17'), 7, 4), outline: false }), [0, 0, FRONT - 3.5], { rot: FLAT, cast: false }); add(R, rbox(12, 1.0, 0.1, 0.02), toon('#1a120e'), [0, -0.5, FRONT - 0.02]); add(R, rbox(12, 0.05, 0.16, 0.02), edge, [0, -0.012, FRONT - 0.02]);
  // the curtain: folds, each a little different from the last
  const r = rng(3), CU = group(R, [0, 0, CURTAIN_Z]); for (let i = 0; i < 38; i++) { const x = -5.2 + i * 0.28; add(CU, geo.cyl(0.15 + 0.03 * r(), 0.17 + 0.03 * r(), 7.4, 14), i % 2 ? velvet : velD, [x, 3.6, 0.05 * (i % 2) + 0.03 * r()], { cast: false }); }
  for (const s of [-1, 1]) for (const z of [-2.7, -1.2]) for (let i = 0; i < 5; i++) add(R, geo.cyl(0.14, 0.16, 7.4, 12), black, [s * (2.35 + i * 0.27), 3.6, z + 0.05 * (i % 2)], { cast: false });
  // footlights, not lit
  for (let i = -4; i <= 4; i++) { const g = group(R, [i * 0.52, 0, FRONT - 0.17]); add(g, new THREE.SphereGeometry(0.075, 20, 12, 0, PI, 0, PI / 2), toon('#5a4722', { side: THREE.DoubleSide }), [0, 0, 0.0], { rot: [0, 0, 0] }); }
  // two flights of black steps, edged with brass
  for (const s of [-1, 1]) { for (const [x, y, z, w, d] of [[0.8, 0.75, -1.8, 0.8, 0.86], [0.5, 1.5, -2.6, 0.8, 0.8]]) { add(R, rbox(w, y, d, 0.015), black, [s * x, y / 2, z]); add(R, rbox(w + 0.01, 0.022, d + 0.01, 0.008), edge, [s * x, y - 0.01, z], { cast: false }); } }
  add(R, rbox(0.3, 1.5, 0.8, 0.015), black, [0, 0.75, -2.62]);
  // the stalls
  add(R, plane(14, 12), toon('#140d0d', { outline: false }), [0, PIT, FRONT + 6], { rot: FLAT, cast: false });
  for (let j = 0; j < 6; j++) for (let i = -5; i <= 5; i++) { if (j === 0 && Math.abs(i) > 3) continue; const x = i * 0.64 + (j % 2 ? 0.32 : 0), g = group(R, [x, PIT + j * 0.14, ROW0 + j * 0.98]); seat(g, j === 0 && (i === -1 || i === 0) ? false : true, velvet, velD, wood, brass); }
  for (let j = 1; j < 6; j++) add(R, rbox(8, 0.14 * j, 0.98, 0.01), toon('#160e0e', { outline: false }), [0, PIT + 0.07 * j, ROW0 + j * 0.98 + 0.05], { cast: false });
  // the balcony, a long way back: a gilded rail and a few lamps somebody has forgotten to put out
  const B = group(R, [0, PIT + 3.1, ROW0 + 7.2]); add(B, rbox(14, 0.62, 0.3, 0.1), toon('#1e1210'), [0, 0, 0]); for (const y of [-0.27, 0.27]) add(B, rbox(14, 0.05, 0.36, 0.02), toon('#5a4320'), [0, y, 0]); add(B, plane(14, 6), toon('#0c0809', { outline: false }), [0, 2.4, 0.9], { rot: [0, PI, 0], cast: false }); add(B, plane(14, 4), toon('#0c0809', { outline: false }), [0, -2.2, 0.6], { rot: [0, PI, 0], cast: false });
  const hot = noOutline(new THREE.MeshBasicMaterial({ color: '#ffb766', fog: false })); for (let i = -3; i <= 3; i++) { const g = group(B, [i * 1.15 + 0.3, 0.02, -0.2]); add(g, geo.cyl(0.02, 0.03, 0.1, 10), brass, [0, -0.06, 0]); add(g, SPH, hot, [0, 0.03, 0], { scale: [0.03, 0.045, 0.03], cast: false }); }
  return R;
}
function seat(g, up, v, d, w, b) {                          // a theatre seat; empty ones fold themselves away
  add(g, rbox(0.54, 0.62, 0.1, 0.05), v, [0, 0.72, 0.24], { rot: [0.12, 0, 0] }); add(g, rbox(0.4, 0.44, 0.03, 0.03), d, [0, 0.74, 0.185], { rot: [0.12, 0, 0], cast: false }); if (up) add(g, rbox(0.48, 0.42, 0.09, 0.04), v, [0, 0.62, 0.1], { rot: [0.2, 0, 0] }); else add(g, rbox(0.48, 0.1, 0.44, 0.04), v, [0, SEATY - 0.055, 0.0]);
  for (const s of [-1, 1]) { add(g, rbox(0.05, 0.56, 0.4, 0.02), w, [s * 0.285, 0.3, 0.05]); add(g, rbox(0.07, 0.035, 0.36, 0.015), b, [s * 0.285, 0.6, 0.02]); }
}

// ---------------------------------------------------------------- one light. set(k, x, z)
const beamVS = 'varying vec3 vN, vV; varying float vY; void main(){ vY = uv.y; vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }';
const beamFS = 'uniform vec3 col; uniform float k; varying vec3 vN, vV; varying float vY; void main(){ float f = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); float a = k * f * mix(0.35, 1.0, vY) * smoothstep(0.0, 0.10, vY); gl_FragColor = vec4(col * a, a); }';
export function buildSpot(scene, { h = 5.4, r = 0.86, lean = [0.5, 1.4] } = {}) {
  const g = group(scene), m = noOutline(new THREE.ShaderMaterial({ uniforms: { col: { value: new THREE.Color('#dfe8ff') }, k: { value: 0.2 } }, vertexShader: beamVS, fragmentShader: beamFS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
  const c = new THREE.CylinderGeometry(0.07, r, 1, 56, 1, true); c.translate(0, 0.5, 0); const cone = add(g, c, m, [0, 0.01, 0], { cast: false, receive: false }); cone.renderOrder = 7; const top = new THREE.Vector3(lean[0], h, lean[1]), len = top.length(); cone.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), top.clone().normalize()); cone.scale.set(1, len, 1);
  const L = new THREE.SpotLight('#eef2ff', 0, 12, Math.atan(r * 0.93 / len) * 1.02, 0.12, 0.0); L.position.copy(top); L.castShadow = true; L.shadow.mapSize.set(1024, 1024); L.shadow.camera.near = 2; L.shadow.camera.far = 9; L.shadow.bias = -0.0006; L.shadow.normalBias = 0.012; g.add(L); g.add(L.target); L.target.position.set(0, 0, 0);
  return { g, L, cone, set(k, x = 0, z = 0, beam = 0.2, col = '#eef2ff') { g.position.set(x, 0, z); L.intensity = k; L.color.set(col); m.uniforms.k.value = beam; m.uniforms.col.value.set(col); cone.visible = beam > 0.002; L.visible = true; } };
}

// ---------------------------------------------------------------- things that are only there because he says so
// wire(points): a line of light that draws itself. set(u): 0 nothing, 1 all of it
export function wire(parent, pts, col = '#ffc764', w = 0.0085) {
  const g = group(parent), m = noOutline(new THREE.MeshBasicMaterial({ color: col, fog: false, transparent: true })), S = []; let tot = 0; const V = pts.map((p) => new THREE.Vector3(...p));
  for (let i = 1; i < V.length; i++) { const a = V[i - 1], b = V[i], l = a.distanceTo(b), o = add(g, geo.cyl(w, w, 1, 8), m, [0, 0, 0], { cast: false, receive: false }), dir = b.clone().sub(a).normalize(); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir); S.push([o, a, dir, l, tot]); tot += l; }
  const j = V.map((v) => add(g, SPH, m, [v.x, v.y, v.z], { scale: [w * 1.05, w * 1.05, w * 1.05], cast: false, receive: false }));
  g.visible = false; return { g, m, set(u, k = 1) { g.visible = u > 0.001 && k > 0.01; if (!g.visible) return; m.opacity = k; const d = u * tot; for (const [o, a, dir, l, s] of S) { const q = Math.max(0, Math.min(l, d - s)); o.visible = q > 1e-4; if (o.visible) { o.scale.y = q; o.position.copy(a).addScaledVector(dir, q / 2); } } j.forEach((o, i) => { o.visible = d >= (i ? S[i - 1][4] + S[i - 1][3] : 0) - 1e-4; }); } };
}
export const BOX = { x: 0.66, z0: -0.62, z1: 0.56, h: 2.12 };
export function buildWires(parent) {                        // the room, the door in it, the bolt on the door; then, in red, a mallet and a man
  const g = group(parent), { x, z0, z1, h } = BOX, y0 = 0.012, G = '#ffc25a', R = '#ff4a36';
  const room = [[[-x, y0, z1], [x, y0, z1], [x, h, z1], [-x, h, z1], [-x, y0, z1]], [[-x, y0, z0], [x, y0, z0], [x, h, z0], [-x, h, z0], [-x, y0, z0]], [[-x, y0, z1], [-x, y0, z0]], [[x, y0, z1], [x, y0, z0]], [[-x, h, z1], [-x, h, z0]], [[x, h, z1], [x, h, z0]]].map((p) => wire(g, p, G));
  const D = 0.41, door = [[[-D, y0, z1], [-D, 2.0, z1], [D, 2.0, z1], [D, y0, z1]], [[-D + 0.09, 0.2, z1], [-D + 0.09, 0.8, z1], [D - 0.09, 0.8, z1], [D - 0.09, 0.2, z1], [-D + 0.09, 0.2, z1]], [[-D + 0.09, 0.94, z1], [-D + 0.09, 1.88, z1], [D - 0.09, 1.88, z1], [D - 0.09, 0.94, z1], [-D + 0.09, 0.94, z1]]].map((p) => wire(g, p, G, 0.0075));
  const bolt = group(g, [0, 0, z1]), rod = wire(bolt, [[-0.2, 0, 0], [-0.2, -0.34, 0]], '#ffe2a0', 0.017), knob = wire(bolt, [[-0.2, -0.17, 0], [-0.2, -0.17, -0.09]], '#ffe2a0', 0.014), stay = [1.02, 1.2, 1.4].map((y) => wire(g, [[-0.25, y, z1], [-0.15, y, z1]], G, 0.0075));
  const mallet = wire(null, [[0, 0, 0], [0, 0.66, 0]], R, 0.012), head = [[[-0.14, 0.62, -0.055], [0.14, 0.62, -0.055], [0.14, 0.78, -0.055], [-0.14, 0.78, -0.055], [-0.14, 0.62, -0.055]], [[-0.14, 0.62, 0.055], [0.14, 0.62, 0.055], [0.14, 0.78, 0.055], [-0.14, 0.78, 0.055], [-0.14, 0.62, 0.055]], [[-0.14, 0.62, -0.055], [-0.14, 0.62, 0.055]], [[0.14, 0.62, -0.055], [0.14, 0.62, 0.055]], [[0.14, 0.78, -0.055], [0.14, 0.78, 0.055]], [[-0.14, 0.78, -0.055], [-0.14, 0.78, 0.055]]].map((p) => wire(null, p, R, 0.0095)), MA = group(parent); MA.add(mallet.g); head.forEach((q) => MA.add(q.g));
  // a man, lying down, in the way the police draw one: a single line round him, on the floor in front of the mime
  const o = [[0, 0.62], [0.075, 0.6], [0.1, 0.52], [0.07, 0.43], [0.06, 0.39], [0.19, 0.35], [0.34, 0.44], [0.46, 0.56], [0.52, 0.51], [0.42, 0.35], [0.27, 0.22], [0.17, 0.16], [0.16, -0.08], [0.19, -0.3], [0.3, -0.52], [0.36, -0.6], [0.27, -0.64], [0.17, -0.52], [0.03, -0.24], [-0.05, -0.46], [-0.05, -0.66], [-0.17, -0.67], [-0.17, -0.46], [-0.15, -0.1], [-0.17, 0.12], [-0.3, 0.0], [-0.33, -0.14], [-0.42, -0.13], [-0.42, 0.05], [-0.28, 0.24], [-0.17, 0.36], [-0.06, 0.39], [-0.07, 0.43], [-0.1, 0.52], [-0.075, 0.6], [0, 0.62]], C = new THREE.CatmullRomCurve3(o.map(([a, b]) => new THREE.Vector3(a, 0, -b)), true, 'catmullrom', 0.4).getPoints(90).map((p) => [p.x, p.y, p.z]), body = wire(g, C, R, 0.011); body.g.rotation.y = PI / 2; body.g.scale.set(0.92, 1, 0.92);
  return { g, MA, bolt, body, setRoom(u, k = 1) { room.forEach((q, i) => q.set(i < 2 ? Math.min(1, u * 1.5) : Math.max(0, Math.min(1, u * 2 - 1)), k)); }, setDoor(u, k = 1) { door[0].set(u, k); door[1].set(Math.max(0, u * 1.6 - 0.6), k * 0.4); door[2].set(Math.max(0, u * 1.6 - 0.6), k * 0.4); }, setBolt(u, k = 1, y = 0) { rod.set(u, k); knob.set(u, k); stay.forEach((q) => q.set(u, k)); bolt.position.y = y; }, setMallet(u, k = 1) { mallet.set(Math.min(1, u * 1.6), k); head.forEach((q) => q.set(Math.max(0, u * 1.8 - 0.8), k)); }, setBody(u, k = 1) { body.set(u, k); } };
}

// ---------------------------------------------------------------- the dressing room: four brick walls and somebody on the floor
export const RM = { w: 1.55, z: -1.5, h: 2.7, door: [0.62, 0, -1.5] };
export function buildDressing(scene, at) {
  const R = group(scene, at), br = (rx, ry) => toon('#ffffff', { map: tex(bricksC(), rx, ry), outline: false }), wood = toon('#2c1c14'), woodL = toon('#3c281c'), iron = toon('#5c6470'), ironL = toon('#8d96a4'), { w, z, h } = RM;
  add(R, plane(6, 6), toon('#ffffff', { map: tex(boardsC('#2f241d', '#291f19', 10), 4, 4), outline: false }), [0, 0, z + 3], { rot: FLAT, cast: false }); add(R, plane(2 * w, h), br(2.4, 2.1), [0, h / 2, z], { cast: false }); for (const s of [-1, 1]) add(R, plane(6, h), br(4.6, 2.1), [s * w, h / 2, z + 3], { rot: [0, -s * PI / 2, 0], cast: false }); add(R, plane(6, 6), toon('#0f0b0a', { outline: false }), [0, h, z + 3], { rot: [PI / 2, 0, 0], cast: false });
  // the door: planks, two iron straps, and a bolt as long as an arm, shot home
  const D = group(R, RM.door); add(D, rbox(1.0, 2.14, 0.08, 0.01), wood, [0, 1.07, 0.02]); for (let i = 0; i < 5; i++) add(D, rbox(0.158, 2.0, 0.05, 0.008), i % 2 ? woodL : toon('#352319'), [-0.33 + i * 0.165, 1.02, 0.065]); for (const y of [0.45, 1.68]) add(D, rbox(0.84, 0.07, 0.02, 0.005), iron, [0, y, 0.097]);
  const B = group(D, [-0.24, 1.2, 0.12]); add(B, geo.cyl(0.021, 0.021, 0.62, 18), ironL, [0, 0, 0.012], { rot: [0, 0, PI / 2] }); for (const x of [-0.27, -0.06, 0.16]) add(B, rbox(0.05, 0.085, 0.05, 0.01), iron, [x, 0, 0]); add(B, geo.cyl(0.013, 0.013, 0.11, 14), ironL, [0.05, -0.05, 0.02]); add(B, SPH, ironL, [0.05, -0.11, 0.02], { scale: [0.022, 0.022, 0.022] }); add(D, rbox(0.12, 0.2, 0.08, 0.01), iron, [-0.57, 1.2, 0.09]);
  // a mirror with bulbs round it, a table, a wig on a stand
  const T = group(R, [-0.78, 0, z + 0.26]); add(T, rbox(1.1, 0.05, 0.46, 0.01), woodL, [0, 0.78, 0]); for (const x of [-0.5, 0.5]) add(T, rbox(0.05, 0.76, 0.4, 0.01), wood, [x, 0.38, 0]); add(T, rbox(0.86, 0.9, 0.04, 0.02), woodL, [0, 1.36, -0.21]); add(T, rbox(0.7, 0.74, 0.02, 0.01), toon('#26303a', { emissive: '#18222c', emissiveIntensity: 0.6 }), [0, 1.36, -0.19]);
  const hot = noOutline(new THREE.MeshBasicMaterial({ color: '#ffd9a0', fog: false })); for (const [x, y] of [[-0.39, 1.05], [-0.39, 1.36], [-0.39, 1.67], [0.39, 1.05], [0.39, 1.36], [0.39, 1.67]]) add(T, SPH, hot, [x, y, -0.17], { scale: [0.03, 0.03, 0.03], cast: false });
  add(T, geo.cyl(0.035, 0.035, 0.07, 18), toon('#e8e4da'), [0.24, 0.84, 0.06]); add(T, geo.cyl(0.05, 0.05, 0.04, 20), toon('#e8e4da'), [-0.2, 0.825, 0.05]); add(T, SPH, noOutline(toon('#f4f1ea')), [-0.2, 0.845, 0.05], { scale: [0.043, 0.01, 0.043], cast: false });      // white paint, open
  const M = buildMallet(R); M.position.set(0.86, 0.075, 0.36); M.rotation.set(PI / 2, 0, 1.15);
  return R;
}
export function buildMallet(parent) { const g = group(parent), w = toon('#7a5433'), d = toon('#4e341f'), iron = toon('#5c6470'); add(g, geo.cyl(0.017, 0.02, 0.8, 14), w, [0, 0.36, 0]); add(g, geo.cyl(0.075, 0.075, 0.28, 24), d, [0, 0.78, 0], { rot: [0, 0, PI / 2] }); for (const x of [-0.11, 0.11]) add(g, geo.cyl(0.0775, 0.0775, 0.022, 24), iron, [x, 0.78, 0], { rot: [0, 0, PI / 2] }); return g; }
// a hand in white greasepaint, flat on the back of a dark coat
export function handprint(parent, pos, rot, k = 1, right = true) {
  const c = makeCanvas(256, 320), x = c.getContext('2d'); x.fillStyle = 'rgba(206,204,200,0.5)'; const s = right ? 1 : -1; x.translate(128, 0); x.scale(s, 1);
  x.beginPath(); x.ellipse(0, 214, 56, 60, 0, 0, 7); x.fill(); const F = [[-46, 160, -0.2, 92, 15], [-17, 146, -0.05, 112, 16], [14, 146, 0.05, 106, 16], [43, 162, 0.18, 82, 14], [-66, 214, -0.95, 74, 17]]; for (const [a, b, r, l, w] of F) { x.save(); x.translate(a, b); x.rotate(r); x.beginPath(); x.roundRect(-w, -l, 2 * w, l + 34, w); x.fill(); x.restore(); }
  x.globalCompositeOperation = 'destination-out'; const q = rng(8); for (let i = 0; i < 150; i++) { x.globalAlpha = 0.3 + 0.5 * q(); x.beginPath(); x.arc((q() - 0.5) * 200, 40 + q() * 250, 1 + 3.2 * q(), 0, 7); x.fill(); } x.globalAlpha = 0.5; for (const [a, b, r] of [[-30, 92, -0.12], [0, 78, 0], [30, 92, 0.12]]) { x.save(); x.translate(a, b); x.rotate(r); x.fillRect(-20, 0, 40, 4); x.restore(); }
  const m = noOutline(new THREE.MeshBasicMaterial({ map: canvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })), o = add(parent, plane(0.17 * k, 0.2125 * k), m, pos, { rot, cast: false, receive: false }); o.renderOrder = 5; return o;
}

// ---------------------------------------------------------------- costumes
const onHead = (az, el, k = 1) => { const a = az * PI / 180, e = el * PI / 180; return [0.098 * k * Math.sin(a) * Math.cos(e), 0.095 + 0.116 * k * Math.sin(e), 0.104 * k * Math.cos(a) * Math.cos(e)]; };
export function dressMime(c) {                              // black, white, and one black line through each eye
  const ch = c.parts.chest, h = c.parts.headJ, bk = noOutline(toon('#101014')), v = toon('#2b2b33'); for (const s of [-1, 1]) { for (const [e0, e1] of [[33, 20.5], [-1.5, -19]]) { const P = []; for (let i = 0; i <= 6; i++) { const e = e0 + (e1 - e0) * i / 6; P.push(onHead(s * 20.5, e, 1.017)); } const o = add(h, geo.tube(P, 0.0034, 10), bk, [0, 0, 0], { cast: false }); void o; } }
  add(ch, geo.torus(0.068, 0.02), v, [0, 0.592, 0.0], { rot: [PI / 2 - 0.12, 0, 0] }); for (const s of [-1, 1]) add(ch, geo.tube([[s * 0.078, 0.02, 0.119], [s * 0.084, 0.2, 0.127], [s * 0.086, 0.4, 0.124], [s * 0.09, 0.52, 0.084], [s * 0.094, 0.565, 0.015]], 0.0095, 24), toon('#8d8a92'), [0, 0, 0], { cast: false }); return c;
}
export function cape(c, out = '#15141b', inn = '#4c1119') { // a cape with a stiff collar
  const ch = c.parts.chest, prof = [[0.36, -0.86], [0.31, -0.3], [0.268, 0.1], [0.248, 0.36], [0.2, 0.52], [0.13, 0.585]].map(([r, y]) => new THREE.Vector2(r, y)), col = [[0.1, 0.56], [0.145, 0.62], [0.172, 0.69]].map(([r, y]) => new THREE.Vector2(r, y));
  for (const [hex, k, side] of [[out, 1, THREE.FrontSide], [inn, 0.985, THREE.BackSide]]) { add(ch, new THREE.LatheGeometry(prof.map((p) => new THREE.Vector2(p.x * k, p.y)), 40, 66 * PI / 180, 228 * PI / 180), toon(hex, { side }), [0, 0, -0.02], { scale: [1, 1, 0.8] }); add(ch, new THREE.LatheGeometry(col.map((p) => new THREE.Vector2(p.x * k, p.y)), 40, 74 * PI / 180, 212 * PI / 180), toon(hex, { side }), [0, 0, -0.01], { scale: [1, 1, 0.86] }); } add(ch, geo.torus(0.02, 0.005), toon('#a67c34'), [0, 0.56, 0.125]); return c;
}
export function goateePointed(c, col = '#17151b') { const h = c.parts.headJ, m = toon(col); add(h, SPH, m, [0, -0.02, 0.094], { rot: [0.25, 0, 0], scale: [0.018, 0.034, 0.016] }); for (const s of [-1, 1]) add(h, SPH, m, [s * 0.024, 0.05, 0.111], { rot: [0, s * 0.3, s * 0.3], scale: [0.03, 0.0062, 0.008] }); }
export function flatCap(c, col = '#4a4438') { const j = joint(c.parts.headJ, 'cap', 0, 0.172, 0.004), m = toon(col); j.rotation.x = 0.1; add(j, SPH, m, [0, 0.012, -0.004], { scale: [0.128, 0.05, 0.135] }); add(j, SPH, m, [0, -0.012, 0.115], { rot: [0.22, 0, 0], scale: [0.082, 0.012, 0.058] }); return j; }
export function rope(c, col = '#9a8458') { const g = group(c.parts.chest, [0.02, 0.28, 0]); g.rotation.set(0, 0, 0.62); const m = toon(col); for (let i = 0; i < 4; i++) add(g, geo.torus(0.27 + 0.006 * i, 0.0115), m, [0.018 * i - 0.03, 0, 0], { rot: [0, PI / 2, 0], scale: [0.72, 1.24, 1] }); return g; }
export function scarf(c, col = '#6a1a24') { const ch = c.parts.chest, m = toon(col); add(ch, geo.torus(0.076, 0.026), m, [0, 0.585, 0.006], { rot: [PI / 2 - 0.2, 0, 0] }); add(ch, geo.tube([[0.03, 0.575, 0.085], [0.055, 0.5, 0.135], [0.06, 0.36, 0.152], [0.058, 0.2, 0.148]], 0.024, 20), m, [0, 0, 0], { scale: [1, 1, 1] }); }
export function notebook(parent) { const g = group(parent); add(g, rbox(0.1, 0.14, 0.014, 0.004), toon('#1c1c22'), [0, 0, 0]); add(g, rbox(0.09, 0.13, 0.012, 0.002), toon('#d8d0bf'), [0, 0, 0.004], { cast: false }); return g; }
export function skull(parent) {                             // alas
  const g = group(parent), b = toon('#d9d2be'), k = noOutline(toon('#17141a')); add(g, SPH, b, [0, 0.075, -0.006], { scale: [0.07, 0.072, 0.08] }); add(g, SPH, b, [0, 0.02, 0.034], { scale: [0.047, 0.04, 0.04] }); for (const s of [-1, 1]) { add(g, SPH, k, [s * 0.027, 0.062, 0.066], { scale: [0.018, 0.02, 0.012], cast: false }); } add(g, SPH, k, [0, 0.035, 0.074], { scale: [0.008, 0.012, 0.006], cast: false }); for (let i = -2; i <= 2; i++) add(g, rbox(0.0125, 0.018, 0.008, 0.003), toon('#eae4d2'), [i * 0.0135, -0.004, 0.068 - 0.002 * i * i], { cast: false }); return g;
}
export function ruff(c) { const ch = c.parts.chest, w = toon('#e6e0d2'); for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2; add(ch, SPH, w, [0.092 * Math.sin(a), 0.583 + 0.008 * (i % 2), 0.008 + 0.092 * Math.cos(a)], { rot: [0, a, 0.0], scale: [0.016, 0.022, 0.032] }); } }
export function doublet(c, col = '#1c1a26', slash = '#6a5426') { const ch = c.parts.chest, m = toon(slash); for (const s of [-1, 0, 1]) add(ch, geo.tube([[s * 0.05, 0.53, 0.1 - Math.abs(s) * 0.004], [s * 0.06, 0.36, 0.136], [s * 0.05, 0.16, 0.13], [s * 0.04, 0.04, 0.122]], 0.0052, 18), m, [0, 0, 0], { cast: false }); add(ch, geo.torus(0.17, 0.014), m, [0, 0.05, 0], { rot: [PI / 2, 0, 0], scale: [1, 0.72, 1] }); for (const s of ['L', 'R']) { const j = c.parts['arm' + s].shoulder; add(j, SPH, toon(col), [0, -0.05, 0], { scale: [0.085, 0.095, 0.085] }); } }
