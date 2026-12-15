// Episode 6 props: everything that falls out of the sky (a sock, a toaster and its toast, an armchair, twelve
// plates and their shards, a fridge with sausages, a grand piano), the catapult on the roof that throws them,
// craters and the shadows that grow before each landing. Primitives and canvas only.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, woodTexture } from '../../src/toon.js';
import { geo, deg } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);
const SPH = new THREE.SphereGeometry(1, 24, 16);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const clampTex = (c) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1); return t; };

// ------------------------------------------------------------------ a sock (cuff up = +y, toe = +z)
export function buildSock(parent) {
  const g = group(parent);
  const wool = toon('#8f99a6'), stripe = toon('#d94f4f'), white = toon('#f3efe6');
  add(g, geo.capsule(0.04, 0.11, 14), wool, [0, 0.08, 0]);
  add(g, geo.cyl(0.046, 0.046, 0.04, 18), white, [0, 0.17, 0]);
  add(g, geo.cyl(0.0435, 0.0435, 0.016, 18), stripe, [0, 0.13, 0]);
  add(g, SPH, wool, [0, 0.0, 0.05], { scale: [0.042, 0.04, 0.085] });
  add(g, SPH, stripe, [0, 0.0, 0.118], { scale: [0.036, 0.034, 0.03] });
  add(g, SPH, stripe, [0, -0.004, -0.012], { scale: [0.04, 0.04, 0.036] });
  return g;
}

// ------------------------------------------------------------------ a toaster (lever on +x) and two slices of toast
export function buildToaster(parent) {
  const g = group(parent);
  const chrome = toon('#d5dade'), dark = toon('#2b2f36'), red = toon('#d94f4f');
  add(g, rbox(0.3, 0.19, 0.17, 0.045), chrome, [0, 0.115, 0]);
  add(g, rbox(0.31, 0.03, 0.18, 0.012), dark, [0, 0.018, 0]);
  for (const z of [-0.04, 0.04]) add(g, rbox(0.2, 0.012, 0.03, 0.005), dark, [0, 0.207, z]);
  add(g, rbox(0.02, 0.05, 0.05, 0.008), dark, [0.158, 0.14, 0]);
  add(g, geo.cyl(0.016, 0.016, 0.012, 14), red, [0.158, 0.07, 0.04], { rot: [0, 0, Math.PI / 2] });
  const toasts = [0, 1].map(() => {
    const t = group(parent);
    add(t, rbox(0.12, 0.12, 0.022, 0.01), toon('#a9682f'), [0, 0, 0]);
    add(t, rbox(0.098, 0.098, 0.025, 0.008), toon('#e9c27a'), [0, 0, 0]);
    return t;
  });
  return { g, toasts, slotY: 0.2, slotZ: [-0.04, 0.04] };
}

// ------------------------------------------------------------------ an armchair (front = +z); the seat is at y = seat
export function buildArmchair(parent) {
  const g = group(parent);
  const fab = toon('#b5443a'), fab2 = toon('#9c3a32'), cush = toon('#e8c78a'), wood = toon('#5b3a1e');
  add(g, rbox(0.9, 0.24, 0.8, 0.06), fab, [0, 0.26, 0]);
  add(g, rbox(0.6, 0.12, 0.62, 0.05), cush, [0, 0.42, 0.06]);
  add(g, rbox(0.9, 0.9, 0.2, 0.08), fab, [0, 0.68, -0.34], { rot: [-0.12, 0, 0] });
  add(g, rbox(0.58, 0.5, 0.1, 0.05), cush, [0, 0.78, -0.235], { rot: [-0.12, 0, 0] });
  for (const s of [-1, 1]) {
    add(g, rbox(0.17, 0.42, 0.78, 0.07), fab2, [s * 0.385, 0.45, 0.02]);
    for (const z of [-0.3, 0.3]) add(g, geo.cyl(0.03, 0.022, 0.14, 12), wood, [s * 0.36, 0.07, z]);
  }
  return { g, seat: 0.48 };
}

// ------------------------------------------------------------------ twelve plates, and the pieces of eight of them
export function buildPlates(parent, n = 12, perPlate = 6) {
  const white = toon('#fbfaf6'), rim = toon('#4f86c6');
  const plates = [];
  for (let i = 0; i < n; i++) {
    const p = group(parent);
    add(p, geo.cyl(0.135, 0.085, 0.024, 28), white, [0, 0.012, 0]);
    add(p, geo.torus(0.126, 0.007), rim, [0, 0.024, 0], { rot: [Math.PI / 2, 0, 0] });
    p.matrixAutoUpdate = false; p.visible = false; plates.push(p);
  }
  const sg = new THREE.CylinderGeometry(0.075, 0.075, 0.014, 3);
  const shards = [];
  for (let i = 0; i < n * perPlate; i++) { const s = add(parent, sg, i % 3 ? white : rim, [0, 0, 0]); s.matrixAutoUpdate = false; s.visible = false; shards.push(s); }
  return { plates, shards, perPlate };
}

// ------------------------------------------------------------------ the fridge (front = +z, origin on the ground)
export function buildFridge(parent) {
  const g = group(parent);
  const W = 0.78, H = 1.75, D = 0.68, DH = H - 0.54;
  const shell = toon('#e6ecf1'), trim = toon('#aeb8c2');
  const inside = toon('#fff7d9', { emissive: '#ffe9a8', emissiveIntensity: 0.85, outline: false });
  add(g, box(W, H, 0.04), shell, [0, H / 2, -D / 2 + 0.02]);
  for (const s of [-1, 1]) add(g, box(0.04, H, D), shell, [s * (W / 2 - 0.02), H / 2, 0]);
  add(g, box(W, 0.05, D), shell, [0, H - 0.025, 0]);
  add(g, box(W, 0.08, D), shell, [0, 0.04, 0]);
  add(g, box(W - 0.08, DH - 0.08, 0.01), inside, [0, 0.08 + (DH - 0.08) / 2, -D / 2 + 0.046], { cast: false });
  for (const s of [-1, 1]) add(g, box(0.01, DH - 0.08, D - 0.06), inside, [s * (W / 2 - 0.046), 0.08 + (DH - 0.08) / 2, 0], { cast: false });
  add(g, box(W - 0.08, 0.03, D - 0.04), shell, [0, DH + 0.02, 0]);                       // the freezer floor
  for (const y of [0.45, 0.85]) add(g, box(W - 0.1, 0.014, D - 0.14), toon('#cfe8f5'), [0, y, -0.03]);
  // a few things on the shelves
  add(g, geo.cyl(0.045, 0.045, 0.2, 14), toon('#f4f4f0'), [-0.2, 0.56, -0.05]); add(g, geo.cyl(0.02, 0.03, 0.05, 12), toon('#3a78c9'), [-0.2, 0.685, -0.05]);   // milk
  add(g, rbox(0.16, 0.09, 0.12, 0.02), toon('#f2c230'), [0.18, 0.5, -0.05]);                                                                               // cheese
  add(g, SPH, toon('#6fbf4a'), [0.1, 0.92, -0.08], { scale: [0.07, 0.06, 0.07] }); add(g, SPH, toon('#d94f4f'), [-0.12, 0.9, -0.06], { scale: [0.045, 0.045, 0.045] });
  add(g, rbox(W, 0.5, 0.05, 0.02), shell, [0, H - 0.25, D / 2 + 0.025]);                 // the freezer door, shut
  add(g, rbox(0.03, 0.22, 0.03, 0.01), trim, [-W / 2 + 0.07, H - 0.3, D / 2 + 0.065]);
  const door = group(g, [W / 2, 0, D / 2 + 0.025]);                                       // hinged on the +x edge
  add(door, rbox(W, DH - 0.02, 0.05, 0.02), shell, [-W / 2, DH / 2, 0]);
  add(door, rbox(0.03, 0.42, 0.03, 0.01), trim, [-W + 0.07, DH - 0.32, 0.04]);
  // on the door: a photo of you and the dog, a child's drawing, magnets
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = '#fffdf6'; x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#9fd3f5'; x.fillRect(14, 14, 228, 170); x.fillStyle = '#8bc274'; x.fillRect(14, 130, 228, 54);
  x.fillStyle = '#2f4f9a'; x.beginPath(); x.roundRect(70, 92, 50, 70, 14); x.fill();               // you: blue hoodie
  x.fillStyle = '#e9b994'; x.beginPath(); x.arc(95, 70, 26, 0, 7); x.fill();
  x.fillStyle = '#8a4b2a'; x.beginPath(); x.arc(95, 58, 27, Math.PI, 0); x.fill();
  x.fillStyle = '#e39a4a'; x.beginPath(); x.ellipse(170, 136, 30, 24, 0, 0, 7); x.fill(); x.beginPath(); x.arc(186, 108, 20, 0, 7); x.fill();   // the dog
  x.beginPath(); x.moveTo(172, 96); x.lineTo(170, 76); x.lineTo(184, 90); x.fill(); x.beginPath(); x.moveTo(192, 90); x.lineTo(204, 76); x.lineTo(204, 98); x.fill();
  x.fillStyle = '#2a1d17'; x.beginPath(); x.arc(180, 106, 3, 0, 7); x.arc(193, 106, 3, 0, 7); x.arc(88, 70, 3, 0, 7); x.arc(103, 70, 3, 0, 7); x.fill();
  x.font = '700 34px Poppins'; x.textAlign = 'center'; x.fillText('HOME', 128, 232);
  add(door, new THREE.PlaneGeometry(0.26, 0.26), toon('#ffffff', { map: clampTex(c), outlineScale: 0.3 }), [-W / 2 + 0.06, DH - 0.38, 0.028], { rot: [0, 0, -0.06], cast: false });
  for (const [mx, my, col] of [[-0.1, 0.52, '#d94f4f'], [-0.5, 0.48, '#f2c230'], [-0.58, 0.95, '#3bd16f'], [-0.22, 0.34, '#4f86c6']]) add(door, geo.cyl(0.025, 0.025, 0.012, 14), toon(col), [mx, my, 0.032], { rot: [Math.PI / 2, 0, 0] });
  // a string of sausages (its own group: it leaves with the dog). Origin at one end; it trails toward -x and down.
  const saus = group(parent);
  const sm = toon('#c9544a');
  for (let i = 0; i < 5; i++) add(saus, geo.capsule(0.026, 0.07, 10), sm, [-0.05 - i * 0.115, -0.02 - 0.02 * Math.sin(i * 1.3), 0], { rot: [0, 0, Math.PI / 2 + 0.25 * Math.cos(i * 2.1)] });
  for (let i = 0; i < 4; i++) add(saus, SPH, toon('#f1e3b5'), [-0.108 - i * 0.115, -0.02, 0], { scale: [0.008, 0.008, 0.008], cast: false });
  return { g, door, saus, W, H, D };
}

// ------------------------------------------------------------------ a grand piano (keyboard = +z, origin at its middle)
export function buildPiano(parent) {
  const g = group(parent);
  const inner = group(g, [0, -0.78, 0]);
  const W = 1.45, L = 1.75, BH = 0.32, LEG = 0.62;
  const black = toon('#1d1d22'), black2 = toon('#2c2c33'), gold = toon('#c9a24a'), ivory = toon('#fbf8ee'), red = toon('#8e2330');
  // the body, seen from above: straight on the bass side, an S curve on the treble side (shape y = -z)
  const outline = (k = 1, dz = 0) => { const s = new THREE.Shape(), hw = W / 2 * k, f = -L / 2 * k + dz, b = L / 2 * k + dz;
    s.moveTo(-hw, f); s.lineTo(hw, f); s.lineTo(hw, f + 0.55 * k); s.bezierCurveTo(hw, f + 1.0 * k, hw * 0.25, f + 0.95 * k, hw * 0.2, b - 0.25 * k); s.bezierCurveTo(hw * 0.15, b, -hw * 0.5, b + 0.02, -hw * 0.75, b - 0.1 * k); s.quadraticCurveTo(-hw, b - 0.2 * k, -hw, b - 0.45 * k); s.closePath(); return s; };
  const flatGeo = (shape, depth) => { const e = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 20 }); e.rotateX(-Math.PI / 2); return e; };
  add(inner, flatGeo(outline(), BH), black, [0, LEG, 0]);
  add(inner, flatGeo(outline(0.9, 0.05), 0.01), gold, [0, LEG + BH + 0.008, 0]);                        // the iron plate, strings
  for (let i = 0; i < 9; i++) add(inner, box(0.006, 0.006, 0.9 - i * 0.07), toon('#f2e3b0', { outline: false }), [-0.5 + i * 0.11, LEG + BH + 0.03, 0.2 + i * 0.035], { cast: false });
  // the lid: hinged along the bass side, propped open
  const lid = group(inner, [-W / 2, LEG + BH + 0.02, 0]);
  const lg = flatGeo(outline(1.0, 0), 0.025); lg.translate(W / 2, 0, 0);
  add(lid, lg, black2, [0, 0, 0]);
  lid.rotation.z = deg(38);
  add(inner, geo.cyl(0.012, 0.012, 0.7, 8), gold, [0.42, LEG + BH + 0.33, 0.3], { rot: [0, 0, deg(-18)] });   // the prop stick
  // keyboard: a shelf out of the front, white keys with black ones on top, cheeks, the fallboard
  add(inner, rbox(W, 0.1, 0.24, 0.02), black, [0, LEG + 0.07, L / 2 + 0.1]);
  add(inner, box(W - 0.16, 0.03, 0.17), ivory, [0, LEG + 0.135, L / 2 + 0.115]);
  for (let i = 0; i < 36; i++) { if ([2, 6].includes(i % 7)) continue; add(inner, box(0.02, 0.03, 0.1), black, [-(W - 0.16) / 2 + 0.036 * (i + 1), LEG + 0.155, L / 2 + 0.08], { cast: false }); }
  for (let i = 1; i < 36; i++) add(inner, box(0.003, 0.004, 0.17), toon('#b9b29c', { outline: false }), [-(W - 0.16) / 2 + 0.036 * i - 0.018, LEG + 0.151, L / 2 + 0.115], { cast: false });
  for (const s of [-1, 1]) add(inner, rbox(0.08, 0.16, 0.26, 0.02), black, [s * (W / 2 - 0.04), LEG + 0.13, L / 2 + 0.1]);
  add(inner, box(W - 0.16, 0.14, 0.02), black2, [0, LEG + 0.22, L / 2 + 0.01]);
  add(inner, box(0.5, 0.012, 0.012), gold, [0, LEG + 0.25, L / 2 + 0.022], { cast: false });
  // legs with brass castors, the pedal lyre
  for (const [x, z] of [[-W / 2 + 0.14, L / 2 - 0.12], [W / 2 - 0.14, L / 2 - 0.12], [-0.25, -L / 2 + 0.25]]) {
    add(inner, geo.cyl(0.07, 0.04, LEG - 0.05, 14), black, [x, LEG / 2 + 0.025, z]);
    add(inner, SPH, gold, [x, 0.035, z], { scale: [0.035, 0.035, 0.035] });
  }
  add(inner, rbox(0.08, LEG - 0.12, 0.05, 0.015), black, [0, LEG / 2 + 0.06, L / 2 - 0.3]);
  add(inner, rbox(0.3, 0.05, 0.1, 0.015), black, [0, 0.14, L / 2 - 0.28]);
  for (const x of [-0.08, 0, 0.08]) add(inner, rbox(0.03, 0.012, 0.09, 0.005), gold, [x, 0.12, L / 2 - 0.2]);
  add(inner, box(0.3, 0.004, 0.04), red, [0, LEG + 0.152, L / 2 + 0.03], { cast: false });              // the felt strip
  return { g, lid, W, L, H: LEG + BH, mid: 0.78 };
}

// ------------------------------------------------------------------ the catapult (throws toward -z) on its plank deck
// arm.rotation.x: REST (loaded, the long end down behind it) .. FIRED (over the top, toward the yard).
export const ARM_REST = 0.5, ARM_FIRED = -2.0;
export function buildCatapult(parent) {
  const g = group(parent);
  const wt = canvasTexture(woodTexture(5), { repeat: [1, 1] });
  const wood = toon('#ffffff', { map: wt }), wood2 = toon('#d9b48a', { map: wt }), rope = toon('#e8d9a8'), iron = toon('#4a4f58');
  add(g, rbox(1.5, 0.05, 1.9, 0.015), wood2, [0, 0.025, 0.25]);                                  // the deck, across the ridge
  for (const s of [-1, 1]) {
    add(g, rbox(0.08, 0.08, 1.5, 0.015), wood, [s * 0.27, 0.09, 0.25]);
    add(g, rbox(0.08, 0.62, 0.08, 0.015), wood, [s * 0.27, 0.4, -0.15]);
    add(g, rbox(0.06, 0.66, 0.06, 0.012), wood, [s * 0.27, 0.36, 0.1], { rot: [deg(-42), 0, 0] });
    add(g, geo.torus(0.05, 0.014), rope, [s * 0.27, 0.68, -0.15], { rot: [0, Math.PI / 2, 0] });
  }
  add(g, rbox(0.62, 0.07, 0.07, 0.015), wood, [0, 0.09, -0.42]); add(g, rbox(0.62, 0.07, 0.07, 0.015), wood, [0, 0.09, 0.95]);
  add(g, geo.cyl(0.03, 0.03, 0.66, 14), iron, [0, 0.68, -0.15], { rot: [0, 0, Math.PI / 2] });   // the axle
  const arm = group(g, [0, 0.68, -0.15]);
  add(arm, rbox(0.07, 0.07, 1.55, 0.015), wood, [0, 0, 0.45]);                                  // long end toward +z
  add(arm, geo.lathe([[0.001, -0.1], [0.12, -0.085], [0.19, -0.02], [0.21, 0.06], [0.2, 0.065], [0.17, 0.0], [0.1, -0.06], [0.001, -0.07]], 28), wood2, [0, 0.11, 1.18]);   // the bowl
  add(arm, rbox(0.26, 0.22, 0.2, 0.03), toon('#b5523b'), [0, -0.06, -0.3]);                     // counterweight: bricks
  add(arm, geo.torus(0.085, 0.014), rope, [0, -0.06, -0.3], { rot: [0, Math.PI / 2, 0], scale: [1.35, 1.7, 1] });
  arm.rotation.x = ARM_REST;
  const cup = new THREE.Object3D(); cup.position.set(0, 0.12, 1.18); arm.add(cup);              // where the load sits
  return { g, arm, cup };
}

// ------------------------------------------------------------------ a crater: bare earth and a ring of clods
export function buildCrater(parent, r = 0.4) {
  const g = group(parent);
  add(g, new THREE.CircleGeometry(r, 28), toon('#5a3d24', { outline: false }), [0, 0.022, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(g, new THREE.CircleGeometry(r * 0.62, 24), toon('#46301c', { outline: false }), [0, 0.026, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const clod = toon('#6f4c2d'), turf = toon('#6fae58');
  for (let i = 0; i < 11; i++) { const a = i * 0.571 * Math.PI + 0.3, rr = r * (0.95 + 0.18 * Math.sin(i * 5.1)), s = r * (0.13 + 0.07 * Math.abs(Math.sin(i * 3.7))); add(g, SPH, i % 3 ? clod : turf, [Math.cos(a) * rr, s * 0.35, Math.sin(a) * rr], { scale: [s * 1.25, s * 0.7, s] }); }
  return g;
}

// ------------------------------------------------------------------ the shadow that grows before something lands
export function buildShadows(parent, n = 18) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.MeshBasicMaterial({ color: '#10160c', transparent: true, opacity: 0.3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
    m.userData.outlineParameters = { visible: false };
    const o = new THREE.Mesh(new THREE.CircleGeometry(1, 28), m); o.rotation.x = -Math.PI / 2; o.renderOrder = 2; o.visible = false; parent.add(o); out.push(o);
  }
  return out;
}
