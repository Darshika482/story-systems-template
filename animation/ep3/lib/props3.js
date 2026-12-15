// Episode 3 sets and props: the dog, the delivery scooters, the gym bag, gold coins, the violin, the chemistry
// set, pizza boxes with their reports, a candle, the 3 A.M. kitchen, the sepia "back home" bubbles,
// comment cards, icons, and the phone screens for the page. All built from primitives and canvas drawings.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, rng, canvasTexture, woodTexture, makeCanvas } from '../../src/toon.js';
import { geo, deg, joint } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 28, 20);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const clampTex = (c) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1); return t; };
function billboard(parent, w, h, c, order = 6) {
  const tex = clampTex(c);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  m.material.userData.outlineParameters = { visible: false };
  m.renderOrder = order; m.visible = false; parent.add(m);
  return { m, tex };
}
const INKC = '#2a1d17';

// ------------------------------------------------------------------ the dog (a corgi, sitting)
export function buildDog(parent) {
  const g = group(parent);
  const fur = toon('#e39a4a'), white = toon('#fbf4e8'), dark = toon('#2a1d17'), pink = toon('#f08a9a');
  const body = joint(g, 'body', 0, 0.2, 0);
  add(body, SPH, fur, [0, 0.02, -0.06], { scale: [0.15, 0.13, 0.24], rot: [deg(-28), 0, 0] });
  add(body, SPH, white, [0, 0.03, 0.09], { scale: [0.11, 0.12, 0.08] });
  for (const s of [-1, 1]) {
    add(body, geo.cyl(0.035, 0.03, 0.2, 12), fur, [s * 0.07, -0.1, 0.1]);                  // front legs
    add(body, SPH, white, [s * 0.07, -0.19, 0.125], { scale: [0.04, 0.025, 0.055] });
    add(body, SPH, fur, [s * 0.1, -0.12, -0.2], { scale: [0.07, 0.07, 0.1] });              // haunches
    add(body, SPH, white, [s * 0.1, -0.19, -0.1], { scale: [0.04, 0.025, 0.06] });
  }
  const tail = joint(body, 'tail', 0, 0.0, -0.3);
  add(tail, SPH, fur, [0, 0.04, -0.04], { scale: [0.05, 0.06, 0.07] });
  const head = joint(body, 'head', 0, 0.16, 0.12);
  add(head, SPH, fur, [0, 0.07, 0], { scale: [0.11, 0.1, 0.1] });
  add(head, SPH, white, [0, 0.03, 0.08], { scale: [0.065, 0.05, 0.07] });                 // muzzle
  add(head, SPH, dark, [0, 0.06, 0.15], { scale: [0.022, 0.017, 0.015] });                // nose
  const ears = [], eyes = [], glints = [];
  for (const s of [-1, 1]) {
    const e = joint(head, 'ear', s * 0.06, 0.14, -0.01);
    add(e, new THREE.ConeGeometry(0.045, 0.12, 14), fur, [0, 0.05, 0], { rot: [0, 0, s * -0.25] });
    add(e, new THREE.ConeGeometry(0.028, 0.08, 12), pink, [0, 0.045, 0.012], { rot: [0, 0, s * -0.25] });
    ears.push(e);
    eyes.push(add(head, SPH, dark, [s * 0.042, 0.1, 0.085], { scale: [0.016, 0.02, 0.012] }));          // eyes
    glints.push(add(head, SPH, white, [s * 0.042 - 0.005, 0.107, 0.095], { scale: [0.005, 0.006, 0.004] }));
  }
  const tongue = add(head, SPH, pink, [0, -0.005, 0.12], { scale: [0.022, 0.012, 0.03] });
  const mouth = add(head, SPH, dark, [0, 0.005, 0.105], { scale: [0.04, 0.03, 0.03], cast: false }); mouth.visible = false;   // open, for a bark
  add(body, geo.torus(0.085, 0.014), toon('#d63c4e'), [0, 0.13, 0.08], { rot: [deg(70), 0, 0] });   // collar
  // pose: tilt the head (deg), wag (0..1), pant (0..1); sleep closes the eyes, bark (0..1) throws the head up
  // with the mouth open, lie (0..1) sinks the body down onto its belly, pitch nods the head (deg)
  const set = (t, { tilt = 0, wag = 0.5, pant = 0.5, look = 0, sleep = 0, bark = 0, lie = 0, pitch = 0 } = {}) => {
    head.rotation.set(deg(-6 - 22 * bark + pitch), deg(look), deg(tilt));
    body.position.y = 0.2 - 0.13 * lie;
    tail.rotation.set(0, Math.sin(t * 22) * 0.6 * wag, 0);
    const shut = sleep > 0.5;
    for (const e of eyes) e.scale.y = shut ? 0.004 : 0.02;
    for (const e of glints) e.visible = !shut;
    mouth.visible = bark > 0.3; mouth.scale.y = 0.03 * bark;
    tongue.visible = !shut;
    tongue.scale.set(0.022, 0.012, 0.03 * (0.6 + 0.4 * pant * (0.5 + 0.5 * Math.sin(t * 14))));
    ears.forEach((e, i) => { e.rotation.z = (i ? -1 : 1) * (0.08 * Math.sin(t * 3 + i) + 0.35 * bark); });
  };
  return { g, body, head, tail, set };
}

// ------------------------------------------------------------------ scooter with a delivery box
export function buildScooter(parent, col = '#e8483a') {
  const g = group(parent);
  const paint = toon(col), black = toon('#22252b'), chrome = toon('#c9ced3');
  add(g, rbox(0.34, 0.1, 1.05, 0.04), paint, [0, 0.3, 0]);                                  // deck
  add(g, rbox(0.3, 0.4, 0.42, 0.08), paint, [0, 0.5, -0.32]);                               // rear body / seat base
  add(g, rbox(0.3, 0.08, 0.42, 0.03), black, [0, 0.72, -0.3]);                              // seat
  add(g, rbox(0.3, 0.55, 0.12, 0.05), paint, [0, 0.58, 0.42], { rot: [deg(-14), 0, 0] });   // leg shield
  add(g, geo.cyl(0.025, 0.025, 0.55, 10), chrome, [0, 0.86, 0.5], { rot: [deg(-18), 0, 0] }); // steering column
  add(g, geo.cyl(0.018, 0.018, 0.6, 10), black, [0, 1.12, 0.58], { rot: [0, 0, Math.PI / 2] }); // handlebar
  add(g, SPH, toon('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 0.4 }), [0, 1.04, 0.62], { scale: [0.06, 0.05, 0.03] });
  const wheels = [];
  for (const z of [0.42, -0.42]) {
    const w = joint(g, 'wheel', 0, 0.17, z);
    add(w, geo.torus(0.13, 0.05), black, [0, 0, 0], { rot: [0, Math.PI / 2, 0] });
    add(w, geo.cyl(0.07, 0.07, 0.06, 14), chrome, [0, 0, 0], { rot: [0, 0, Math.PI / 2] });
    wheels.push(w);
  }
  // delivery box on the back
  const c = makeCanvas(256, 256), x = c.getContext('2d');
  x.fillStyle = '#ffb703'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#e8483a'; x.font = '800 70px Poppins'; x.textAlign = 'center'; x.fillText('PIZZA', 128, 120); x.font = '700 40px Poppins'; x.fillStyle = '#2a1d17'; x.fillText('FAST!', 128, 185);
  add(g, rbox(0.48, 0.42, 0.42, 0.04), toon('#ffffff', { map: clampTex(c) }), [0, 1.0, -0.5]);
  return { g, wheels };
}
export function addHelmet(c, col = '#e8483a') {
  const h = joint(c.parts.headJ, 'helmet', 0, 0.1, -0.005);
  add(h, new THREE.SphereGeometry(0.135, 28, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), toon(col, { side: THREE.DoubleSide }), [0, 0.0, 0]);
  add(h, rbox(0.2, 0.02, 0.07, 0.01), toon('#22252b'), [0, -0.005, 0.12], { rot: [deg(10), 0, 0] });
  return h;
}

// ------------------------------------------------------------------ gym bag with its price tag still on
export function buildGymBag(parent) {
  const g = group(parent);
  const fab = toon('#2f7fd6'), dark = toon('#1f4f8f');
  add(g, geo.capsule(0.11, 0.3, 18), fab, [0, 0, 0], { rot: [0, 0, Math.PI / 2] });
  add(g, geo.cyl(0.112, 0.112, 0.03, 20), dark, [0.27, 0, 0], { rot: [0, 0, Math.PI / 2] });
  add(g, geo.cyl(0.112, 0.112, 0.03, 20), dark, [-0.27, 0, 0], { rot: [0, 0, Math.PI / 2] });
  add(g, rbox(0.5, 0.02, 0.02, 0.008), toon('#f2c94c'), [0, 0.105, 0.03]);                // zip
  add(g, geo.torus(0.13, 0.012, Math.PI), dark, [0, 0.1, 0], { scale: [1.2, 1, 1] });      // handle
  const tag = joint(g, 'tag', 0.27, 0.04, 0.09);
  add(tag, geo.cyl(0.002, 0.002, 0.08, 6), toon('#f4f4f1'), [0, -0.04, 0]);
  const c = makeCanvas(128, 192), x = c.getContext('2d');
  x.fillStyle = '#fff6d8'; x.fillRect(0, 0, 128, 192); x.fillStyle = '#e63946'; x.font = '800 44px Poppins'; x.textAlign = 'center'; x.fillText('NEW', 64, 80);
  x.fillStyle = '#2a1d17'; x.font = '700 30px Poppins'; x.fillText('£49.99', 64, 135); x.beginPath(); x.arc(64, 22, 9, 0, 7); x.fillStyle = '#c9ced3'; x.fill();
  const card = add(tag, new THREE.PlaneGeometry(0.075, 0.11), toon('#ffffff', { map: clampTex(c), side: THREE.DoubleSide, outlineScale: 0.4 }), [0, -0.12, 0]);
  return { g, tag, card };
}

// ------------------------------------------------------------------ gold coin
const coinTex = (() => { let t = null; return () => {
  if (t) return t;
  const c = makeCanvas(128, 128), x = c.getContext('2d');
  const gr = x.createRadialGradient(54, 50, 10, 64, 64, 64); gr.addColorStop(0, '#fff3b0'); gr.addColorStop(0.6, '#f2c230'); gr.addColorStop(1, '#c98f10');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128);
  x.strokeStyle = 'rgba(120,80,10,0.7)'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 52, 0, 7); x.stroke();
  x.fillStyle = 'rgba(140,90,10,0.75)'; x.beginPath(); x.ellipse(60, 66, 20, 26, 0, 0, 7); x.fill();      // a queen's head
  x.beginPath(); x.arc(64, 40, 12, Math.PI, 0); x.fill();
  t = clampTex(c); return t; }; })();
export function buildCoin(parent) {
  const g = group(parent);
  const face = toon('#ffffff', { map: coinTex(), outlineScale: 0.5, emissive: '#5a3a00', emissiveIntensity: 0.25 });
  const edge = toon('#d9a520', { outlineScale: 0.5, emissive: '#5a3a00', emissiveIntensity: 0.25 });
  add(g, geo.cyl(0.024, 0.024, 0.005, 28), [edge, face, face], [0, 0, 0]);
  return g;
}

// ------------------------------------------------------------------ violin and bow
export function buildViolin(parent) {
  const v = group(parent), bow = group(parent);
  const wood = toon('#b5541f'), dark = toon('#2a1d17'), pale = toon('#e9d6a8');
  const body = new THREE.Shape();
  body.moveTo(0, -0.18); body.bezierCurveTo(0.11, -0.18, 0.11, -0.05, 0.065, -0.02); body.bezierCurveTo(0.09, 0.02, 0.09, 0.12, 0, 0.13);
  body.bezierCurveTo(-0.09, 0.12, -0.09, 0.02, -0.065, -0.02); body.bezierCurveTo(-0.11, -0.05, -0.11, -0.18, 0, -0.18);
  const bg = new THREE.ExtrudeGeometry(body, { depth: 0.05, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2, curveSegments: 18 });
  bg.translate(0, 0, -0.025);
  add(v, bg, wood, [0, 0, 0]);
  add(v, rbox(0.03, 0.26, 0.022, 0.006), dark, [0, 0.25, 0.03]);                          // neck + fingerboard
  add(v, SPH, wood, [0, 0.4, 0.02], { scale: [0.022, 0.03, 0.02] });                      // scroll
  add(v, rbox(0.04, 0.012, 0.025, 0.004), pale, [0, -0.05, 0.04]);                         // bridge
  for (const x of [-0.04, 0.04]) add(v, rbox(0.008, 0.07, 0.004, 0.002), dark, [x, -0.03, 0.035], { rot: [0, 0, x > 0 ? -0.2 : 0.2] });   // f-holes
  add(v, rbox(0.04, 0.06, 0.02, 0.008), dark, [0.03, -0.15, 0.04]);                        // chin rest
  add(bow, geo.cyl(0.004, 0.004, 0.62, 8), dark, [0, 0, 0]);
  add(bow, geo.cyl(0.002, 0.002, 0.58, 6), toon('#f4f1e6', { outline: false }), [0.014, 0, 0]);
  add(bow, rbox(0.016, 0.04, 0.02, 0.005), dark, [0.006, -0.29, 0]);
  return { v, bow };
}

// ------------------------------------------------------------------ chemistry set (flask on a stand, a burner)
export function buildChem(parent) {
  const g = group(parent);
  const glass = toon('#dff2ff', { transparent: true, opacity: 0.45, outlineScale: 0.5 });
  const liquid = toon('#a855f7', { emissive: '#7c2bd9', emissiveIntensity: 0.55, outlineScale: 0.4 });
  const metal = toon('#5b6270');
  add(g, geo.cyl(0.07, 0.08, 0.02, 20), metal, [0, 0.01, 0]);
  add(g, geo.cyl(0.008, 0.008, 0.36, 8), metal, [0.09, 0.18, 0]);
  add(g, geo.torus(0.06, 0.006), metal, [0, 0.16, 0], { rot: [Math.PI / 2, 0, 0] });
  add(g, geo.cyl(0.02, 0.026, 0.08, 14), toon('#3a3d45'), [0, 0.05, 0]);                  // burner
  const flame = add(g, new THREE.ConeGeometry(0.015, 0.05, 12), toon('#7fc8ff', { emissive: '#4aa8ff', emissiveIntensity: 1.5, outline: false }), [0, 0.115, 0], { cast: false });
  const flask = group(g, [0, 0.21, 0]);
  add(flask, SPH, glass, [0, 0, 0], { scale: [0.07, 0.07, 0.07] });
  add(flask, geo.cyl(0.018, 0.022, 0.12, 12, true), glass, [0, 0.1, 0]);
  const liq = add(flask, SPH, liquid, [0, -0.015, 0], { scale: [0.06, 0.05, 0.06] });
  // a test tube rack beside it
  for (let i = 0; i < 3; i++) {
    add(g, geo.cyl(0.012, 0.012, 0.12, 10), glass, [-0.14 - i * 0.04, 0.08, 0.02]);
    add(g, geo.cyl(0.0105, 0.0105, 0.05, 10), toon(['#4ade80', '#facc15', '#f472b6'][i], { outlineScale: 0.3 }), [-0.14 - i * 0.04, 0.045, 0.02]);
  }
  add(g, rbox(0.15, 0.02, 0.05, 0.005), toon('#8a5a3a'), [-0.18, 0.06, 0.02]);
  return { g, flask, flame, liq };
}

// ------------------------------------------------------------------ pizza box with a note inside
function noteCanvas(kind) {
  const c = makeCanvas(256, 200), x = c.getContext('2d');
  x.fillStyle = '#fffaf0'; x.fillRect(0, 0, 256, 200); x.strokeStyle = 'rgba(80,120,200,0.25)'; x.lineWidth = 2;
  for (let y = 46; y < 200; y += 26) { x.beginPath(); x.moveTo(0, y); x.lineTo(256, y); x.stroke(); }
  x.fillStyle = '#c0182b'; x.font = '800 30px Poppins'; x.textAlign = 'center';
  if (kind === 'report') {
    x.fillText('REPORT', 128, 36); x.fillStyle = '#2a1d17'; x.font = '600 21px Poppins'; x.textAlign = 'left';
    ['No. 14: cat stole', '   the fish. Again.', 'No. 22: lights on', '   at 3 A.M.'].forEach((l, i) => x.fillText(l, 14, 72 + i * 26));
  } else {
    x.fillText('PROOF', 128, 36);
    x.strokeStyle = '#2a1d17'; x.lineWidth = 9; x.lineCap = 'round';
    for (const r of [18, 38, 58]) { x.beginPath(); x.arc(70, 150, r, deg(-135), deg(-45)); x.stroke(); }
    x.fillStyle = '#2a1d17'; x.beginPath(); x.arc(70, 150, 8, 0, 7); x.fill();
    x.font = '700 22px Poppins'; x.textAlign = 'left'; x.fillText('Your Wi-Fi.', 118, 96); x.fillText('Since May.', 118, 126); x.fillStyle = '#c0182b'; x.fillText('- S.H.', 140, 168);
  }
  return c;
}
export function buildPizzaBox(parent, kind = 'report') {
  const g = group(parent);
  const card = toon('#e6c79a'), ink = toon('#c0392b');
  add(g, rbox(0.4, 0.04, 0.4, 0.008), card, [0, 0.02, 0]);
  add(g, geo.cyl(0.17, 0.17, 0.012, 28), toon('#e9a23b'), [0, 0.045, 0]);                 // pizza
  add(g, geo.cyl(0.15, 0.15, 0.006, 28), toon('#d6452f'), [0, 0.053, 0]);
  const r = rng(7);
  for (let i = 0; i < 7; i++) { const a = r() * 6.28, d = r() * 0.11; add(g, geo.cyl(0.022, 0.022, 0.006, 14), toon('#a83226'), [Math.cos(a) * d, 0.058, Math.sin(a) * d]); }
  const lid = joint(g, 'lid', 0, 0.04, -0.2);
  const lc = makeCanvas(256, 256), lx = lc.getContext('2d');
  lx.fillStyle = '#e6c79a'; lx.fillRect(0, 0, 256, 256); lx.strokeStyle = '#c0392b'; lx.lineWidth = 10; lx.beginPath(); lx.arc(128, 128, 80, 0, 7); lx.stroke();
  lx.fillStyle = '#c0392b'; lx.font = '800 46px Poppins'; lx.textAlign = 'center'; lx.fillText('PIZZA', 128, 145);
  add(lid, rbox(0.4, 0.012, 0.4, 0.005), [card, card, toon('#ffffff', { map: clampTex(lc) }), card, card, card], [0, 0.0, 0.2]);
  void ink;
  const note = group(g, [0, 0.065, 0.02]);
  add(note, new THREE.PlaneGeometry(0.22, 0.17), toon('#ffffff', { map: clampTex(noteCanvas(kind)), side: THREE.DoubleSide, outlineScale: 0.4 }), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0] });
  return { g, lid, note };
}

// ------------------------------------------------------------------ candle
export function buildCandle(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.07, 0.08, 0.02, 20), toon('#c9a03c'), [0, 0.01, 0]);
  add(g, geo.cyl(0.028, 0.03, 0.14, 16), toon('#fbf1d6'), [0, 0.09, 0]);
  const flame = add(g, SPH, toon('#ffd36a', { emissive: '#ff9a1a', emissiveIntensity: 2.2, outline: false }), [0, 0.19, 0], { scale: [0.016, 0.034, 0.016], cast: false });
  return { g, flame };
}

// ------------------------------------------------------------------ mail: a satchel and a bundle of letters
export function buildMailbag(parent) {
  const g = group(parent);
  add(g, rbox(0.3, 0.24, 0.1, 0.03), toon('#3a4f7a'), [0, 0, 0]);
  add(g, rbox(0.31, 0.11, 0.105, 0.02), toon('#2d3e63'), [0, 0.075, 0.003]);
  for (let i = 0; i < 4; i++) add(g, rbox(0.15, 0.1, 0.004, 0.003), toon(i % 2 ? '#fffaf0' : '#f2e6c8', { outlineScale: 0.4 }), [-0.05 + i * 0.03, 0.15, 0.01 - i * 0.01], { rot: [0, 0, 0.1 * i - 0.1] });
  return g;
}
export function buildLetters(parent) {
  const g = group(parent);
  for (let i = 0; i < 3; i++) add(g, rbox(0.16, 0.1, 0.006, 0.003), toon(['#fffaf0', '#f6d6d6', '#dbe8ff'][i], { outlineScale: 0.4 }), [0.005 * i, 0.004 * i, 0.006 * i]);
  return g;
}

// ------------------------------------------------------------------ the 3 A.M. kitchen
// A kitchen-diner set at `at`: back wall with a window (the sky beyond it changes with the time of day),
// counters, a wall clock, a table (with acid burns that appear), two chairs, a pendant lamp.
export function buildKitchen(parent, at = [100, 0, 0]) {
  const g = group(parent, at);
  const X = 2.3, Z = 1.8, HH = 2.75;
  const wall = toon('#f4dcc2'), wall2 = toon('#cfe6d8'), trim = toon('#fbf6ec');
  const wood = toon('#ffffff', { map: canvasTexture(woodTexture(6, '#c48a58'), { repeat: [2, 2] }) });
  // floor: checker tiles
  const fc = makeCanvas(256, 256), fx = fc.getContext('2d');
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { fx.fillStyle = (i + j) % 2 ? '#e9e1d2' : '#c95f4a'; fx.fillRect(i * 32, j * 32, 32, 32); }
  add(g, new THREE.PlaneGeometry(2 * X, 2 * Z), toon('#ffffff', { map: canvasTexture(fc, { repeat: [3, 2.4] }), outline: false }), [0, 0.001, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // back wall with a window hole
  const WX0 = 0.25, WX1 = 1.55, WY0 = 1.05, WY1 = 2.15;
  const pieces = [[-X, WX0, 0, HH], [WX1, X, 0, HH], [WX0, WX1, 0, WY0], [WX0, WX1, WY1, HH]];
  for (const [a, b, y0, y1] of pieces) add(g, new THREE.BoxGeometry(b - a, y1 - y0, 0.12), wall, [(a + b) / 2, (y0 + y1) / 2, -Z]);
  // window frame + mullion
  for (const [w, h, x, y] of [[WX1 - WX0 + 0.08, 0.06, (WX0 + WX1) / 2, WY0], [WX1 - WX0 + 0.08, 0.06, (WX0 + WX1) / 2, WY1], [0.06, WY1 - WY0, WX0, (WY0 + WY1) / 2], [0.06, WY1 - WY0, WX1, (WY0 + WY1) / 2], [0.04, WY1 - WY0, (WX0 + WX1) / 2, (WY0 + WY1) / 2]])
    add(g, new THREE.BoxGeometry(w, h, 0.16), trim, [x, y, -Z]);
  add(g, rbox(WX1 - WX0 + 0.2, 0.05, 0.2, 0.01), trim, [(WX0 + WX1) / 2, WY0 - 0.02, -Z + 0.08]);
  // the sky beyond the window (basic material, colour keyed by the film), a moon and the far rooftops
  const sky = new THREE.MeshBasicMaterial({ color: new THREE.Color('#9fd3f2'), fog: false }); sky.userData.outlineParameters = { visible: false };
  add(g, new THREE.PlaneGeometry(3.5, 2.6), sky, [(WX0 + WX1) / 2, 1.6, -Z - 0.9], { cast: false });
  const moonM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff6d0'), fog: false, transparent: true, opacity: 0 }); moonM.userData.outlineParameters = { visible: false };
  const moon = add(g, new THREE.CircleGeometry(0.12, 28), moonM, [1.25, 1.92, -Z - 0.85], { cast: false });
  const roofM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#6f8aa6'), fog: false }); roofM.userData.outlineParameters = { visible: false };
  for (const [x, w, h] of [[0.1, 0.7, 1.25], [0.75, 0.5, 1.4], [1.3, 0.8, 1.2], [1.9, 0.5, 1.5]]) add(g, new THREE.PlaneGeometry(w, h), roofM, [x, h / 2, -Z - 0.8], { cast: false });
  // side walls
  add(g, new THREE.BoxGeometry(0.12, HH, 2 * Z), wall2, [-X, HH / 2, 0]);
  add(g, new THREE.BoxGeometry(0.12, HH, 2 * Z), wall2, [X, HH / 2, 0]);
  add(g, new THREE.BoxGeometry(2 * X + 0.2, 0.1, 2 * Z + 0.2), toon('#fbf6ec', { outline: false }), [0, HH + 0.05, 0]);   // ceiling
  // counters along the back wall (left of the window and under it), upper cabinets on the left
  const cab = toon('#5f9ea0'), top = toon('#f2efe8');
  add(g, rbox(2.4, 0.86, 0.6, 0.02), cab, [-1.05, 0.43, -Z + 0.36]);
  add(g, rbox(2.5, 0.05, 0.64, 0.01), top, [-1.05, 0.885, -Z + 0.36]);
  add(g, rbox(1.95, 0.86, 0.6, 0.02), cab, [1.3, 0.43, -Z + 0.36]);
  add(g, rbox(2.0, 0.05, 0.64, 0.01), top, [1.3, 0.885, -Z + 0.36]);
  for (let i = 0; i < 4; i++) add(g, rbox(0.012, 0.6, 0.01, 0.004), toon('#3f7f81'), [-2.0 + i * 0.6, 0.45, -Z + 0.665]);
  add(g, rbox(1.6, 0.6, 0.35, 0.02), cab, [-1.35, 1.95, -Z + 0.2]);
  add(g, rbox(0.5, 0.02, 0.4, 0.01), toon('#c9ced3'), [-0.55, 0.9, -Z + 0.36]);           // sink
  add(g, geo.tube([[-0.55, 0.9, -Z + 0.12], [-0.55, 1.18, -Z + 0.12], [-0.55, 1.2, -Z + 0.3]], 0.016), toon('#c9ced3'), [0, 0, 0]);
  add(g, rbox(0.26, 0.24, 0.26, 0.04), toon('#d23b32'), [-1.6, 1.03, -Z + 0.38]);          // a red pot
  add(g, geo.cyl(0.1, 0.1, 0.3, 18), toon('#f2c94c'), [-1.95, 1.06, -Z + 0.35]);
  // a plant on the sill
  add(g, geo.cyl(0.07, 0.06, 0.12, 14), toon('#c06a4a'), [1.2, WY0 + 0.07, -Z + 0.08]);
  for (const [dx, dy, r] of [[0, 0.14, 0.07], [0.05, 0.2, 0.05], [-0.05, 0.19, 0.055]]) add(g, SPH, toon('#5fae5a'), [1.2 + dx, WY0 + dy, -Z + 0.08], { scale: [r, r, r] });
  // the wall clock
  const clock = group(g, [-0.75, 2.05, -Z + 0.07]);
  add(clock, geo.cyl(0.2, 0.2, 0.04, 32), toon('#2a1d17'), [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  const cc = makeCanvas(256, 256), cx = cc.getContext('2d');
  cx.fillStyle = '#fffaf0'; cx.beginPath(); cx.arc(128, 128, 128, 0, 7); cx.fill(); cx.fillStyle = '#2a1d17'; cx.font = '700 36px Poppins'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; cx.fillText(String(i), 128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); }
  add(clock, new THREE.CircleGeometry(0.175, 32), toon('#ffffff', { map: clampTex(cc), outline: false }), [0, 0, 0.021], { cast: false });
  const hHour = joint(clock, 'hour', 0, 0, 0.03), hMin = joint(clock, 'min', 0, 0, 0.034);
  add(hHour, rbox(0.018, 0.1, 0.006, 0.003), toon('#2a1d17'), [0, 0.045, 0]);
  add(hMin, rbox(0.012, 0.15, 0.006, 0.003), toon('#2a1d17'), [0, 0.07, 0]);
  // table, with acid burns that appear on its top, and two chairs
  const TB = [0, 0, 0.15], TOPY = 0.76;
  const table = group(g, TB);
  add(table, rbox(1.4, 0.06, 0.85, 0.02), wood, [0, TOPY - 0.03, 0]);
  for (const sx of [-0.62, 0.62]) for (const sz of [-0.36, 0.36]) add(table, geo.cyl(0.03, 0.025, TOPY - 0.06, 10), toon('#7a4d33'), [sx, (TOPY - 0.06) / 2, sz]);
  const burns = [];
  const bc = makeCanvas(128, 128), bx = bc.getContext('2d');
  const gr = bx.createRadialGradient(64, 64, 6, 64, 64, 62); gr.addColorStop(0, 'rgba(30,12,30,0.95)'); gr.addColorStop(0.55, 'rgba(70,20,70,0.85)'); gr.addColorStop(0.8, 'rgba(120,60,20,0.5)'); gr.addColorStop(1, 'rgba(120,60,20,0)');
  bx.fillStyle = gr; bx.beginPath(); for (let i = 0; i <= 24; i++) { const a = i / 24 * Math.PI * 2, r = 46 + 14 * Math.sin(i * 2.7) * Math.cos(i * 1.3); i ? bx.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r) : bx.moveTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } bx.fill();
  const btex = clampTex(bc);
  for (const [x, z, s] of [[0.32, 0.05, 0.16], [0.18, -0.16, 0.1], [0.45, -0.18, 0.12], [0.08, 0.14, 0.08]]) {
    const m = new THREE.MeshBasicMaterial({ map: btex, transparent: true, opacity: 0, depthWrite: false }); m.userData.outlineParameters = { visible: false };
    burns.push(add(table, new THREE.PlaneGeometry(s * 2, s * 2), m, [x, TOPY + 0.002, z], { rot: [-Math.PI / 2, 0, 0], cast: false }));
  }
  const chair = (pos, yaw) => {
    const c = group(g, pos, yaw);
    add(c, rbox(0.46, 0.05, 0.44, 0.015), toon('#e07a5f'), [0, 0.46, 0]);
    add(c, rbox(0.46, 0.5, 0.05, 0.015), toon('#e07a5f'), [0, 0.74, -0.2]);
    for (const sx of [-0.2, 0.2]) for (const sz of [-0.18, 0.18]) add(c, geo.cyl(0.018, 0.016, 0.46, 8), toon('#7a4d33'), [sx, 0.23, sz]);
    return c;
  };
  const chairYou = chair([TB[0] - 0.2, 0, TB[2] - 0.72], 0);
  chair([TB[0] + 0.75, 0, TB[2] + 0.72], Math.PI);
  // pendant lamp over the table
  add(g, geo.cyl(0.006, 0.006, 0.9, 6), toon('#2b2d33'), [0, HH - 0.45, TB[2]]);
  const shade = add(g, new THREE.ConeGeometry(0.26, 0.24, 28, 1, true), toon('#f2c94c', { side: THREE.DoubleSide, emissive: '#ffcf8a', emissiveIntensity: 0 }), [0, HH - 0.98, TB[2]]);
  const bulb = add(g, SPH, toon('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 0 }), [0, HH - 1.06, TB[2]], { scale: [0.05, 0.05, 0.05], cast: false });
  // a framed print on the side wall
  const pc = makeCanvas(256, 200), px = pc.getContext('2d');
  px.fillStyle = '#ffd6a5'; px.fillRect(0, 0, 256, 200); px.fillStyle = '#e07a5f'; px.beginPath(); px.arc(128, 120, 60, 0, 7); px.fill(); px.fillStyle = '#2a1d17'; px.font = '800 30px Poppins'; px.textAlign = 'center'; px.fillText('HOME', 128, 40);
  add(g, rbox(0.06, 0.62, 0.78, 0.01), toon('#ffffff', { map: clampTex(pc) }), [-X + 0.08, 1.75, 0.4], { rot: [0, Math.PI / 2, 0] });
  const W = (x, y, z) => [at[0] + x, at[1] + y, at[2] + z];
  return { g, sky, moon, moonM, roofM, clock: { hHour, hMin, pos: W(-0.75, 2.05, -Z + 0.07) }, table, TB: W(...TB), TOPY, burns, chairYou, shade, bulb, W, win: { x0: WX0, x1: WX1, y0: WY0, y1: WY1, z: -Z } };
}

// ------------------------------------------------------------------ "back home": sepia bubbles from Victorian London
// A round, parchment-coloured thought bubble with a little trail toward the speaker; draw(t, kind) paints it.
// kinds: 'watson' (Watson writing up a case), 'rent' (221B, the rent), 'kids' (the street kids, a shilling),
// 'strand' (the magazine), 'boswell' (the two of them by the fire).
export function makeBackHome(parent, size = 0.55) {
  const W = 512, c = makeCanvas(W, W), g = c.getContext('2d');
  const { m, tex } = billboard(parent, size, size, c, 6);
  const SEP = '#5b3a1e', SEP2 = '#8a6236', PAPER = '#f3e3bf', PAPER2 = '#e2c991';
  let last = '';
  const holmes = (x, y, s, { pipe = true, flip = false, sit = false } = {}) => {
    g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.fillStyle = SEP;
    // body: a caped coat
    g.beginPath(); g.moveTo(-34, 10); g.quadraticCurveTo(-48, sit ? 60 : 110, -40, sit ? 70 : 150); g.lineTo(40, sit ? 70 : 150); g.quadraticCurveTo(48, sit ? 60 : 110, 34, 10); g.closePath(); g.fill();
    g.fillStyle = PAPER2; g.beginPath(); g.ellipse(0, -20, 22, 27, 0, 0, 7); g.fill();          // face
    g.fillStyle = SEP; g.beginPath(); g.ellipse(0, -44, 30, 14, 0, Math.PI, 0); g.fill();       // deerstalker
    g.beginPath(); g.moveTo(-30, -44); g.lineTo(-44, -38); g.lineTo(-26, -36); g.fill(); g.beginPath(); g.moveTo(30, -44); g.lineTo(44, -38); g.lineTo(26, -36); g.fill();
    g.beginPath(); g.ellipse(14, -10, 4, 2, 0, 0, 7); g.fill();                                   // nose hint
    g.fillRect(-12, -24, 6, 3); g.fillRect(6, -24, 6, 3);                                         // eyes
    if (pipe) { g.strokeStyle = SEP; g.lineWidth = 4; g.beginPath(); g.moveTo(6, -6); g.quadraticCurveTo(22, 4, 30, -2); g.stroke(); g.fillRect(26, -12, 9, 12); }
    g.restore();
  };
  const watson = (x, y, s, { book = true, sit = false, flip = false } = {}) => {
    g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); g.fillStyle = SEP;
    g.beginPath(); g.moveTo(-38, 12); g.quadraticCurveTo(-50, sit ? 60 : 100, -42, sit ? 70 : 150); g.lineTo(42, sit ? 70 : 150); g.quadraticCurveTo(50, sit ? 60 : 100, 38, 12); g.closePath(); g.fill();
    g.fillStyle = PAPER2; g.beginPath(); g.ellipse(0, -18, 24, 26, 0, 0, 7); g.fill();
    g.fillStyle = SEP; g.beginPath(); g.ellipse(0, -40, 22, 16, 0, Math.PI, 0); g.fill(); g.fillRect(-32, -42, 64, 6);   // bowler
    g.beginPath(); g.ellipse(-8, -6, 11, 5, 0.2, 0, 7); g.ellipse(8, -6, 11, 5, -0.2, 0, 7); g.fill();                   // moustache
    g.fillRect(-11, -22, 6, 3); g.fillRect(5, -22, 6, 3);
    if (book) { g.fillStyle = '#fffaf0'; g.fillRect(14, 30, 34, 26); g.strokeStyle = SEP; g.lineWidth = 3; g.strokeRect(14, 30, 34, 26); for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(18, 37 + i * 7); g.lineTo(44, 37 + i * 7); g.stroke(); } }
    g.restore();
  };
  const ribbon = (txt) => {
    g.fillStyle = SEP; g.beginPath(); g.roundRect(256 - 130, 420, 260, 50, 25); g.fill();
    g.fillStyle = PAPER; g.font = '700 28px Poppins'; g.textAlign = 'center'; g.fillText(txt, 256, 455);
  };
  const draw = (t, kind) => {
    const key = kind + Math.round(t * 15);
    if (key === last) return; last = key;
    g.clearRect(0, 0, W, W);
    const cx = 256, cy = 236, R = 200;
    // trail of little bubbles toward the speaker (bottom left), then the bubble
    for (const [x, y, r] of [[96, 452, 18], [62, 490, 11]]) { g.fillStyle = PAPER; g.strokeStyle = SEP; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }
    g.fillStyle = 'rgba(60,35,15,0.25)'; g.beginPath(); g.arc(cx + 6, cy + 10, R + 16, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(cx, cy, R, 0, 7); g.clip();
    const gr = g.createRadialGradient(cx, cy - 20, 40, cx, cy, R); gr.addColorStop(0, '#fbf0d4'); gr.addColorStop(0.75, PAPER); gr.addColorStop(1, '#d8b878');
    g.fillStyle = gr; g.fillRect(0, 0, W, W);
    const bob = Math.sin(t * 2.2) * 3;
    if (kind === 'watson') {
      // gaslit street: a lamp post, Holmes striding ahead, Watson behind writing as he walks
      g.fillStyle = SEP2; g.fillRect(0, 330, W, 120); g.fillStyle = SEP; g.fillRect(380, 120, 8, 230); g.beginPath(); g.moveTo(370, 120); g.lineTo(398, 120); g.lineTo(392, 96); g.lineTo(376, 96); g.fill();
      g.fillStyle = 'rgba(255,220,140,0.6)'; g.beginPath(); g.arc(384, 108, 26, 0, 7); g.fill();
      holmes(300, 190 + bob, 1.05);
      watson(170, 200 - bob, 1.0, { book: true });
      g.strokeStyle = SEP; g.lineWidth = 4; for (let i = 0; i < 3; i++) { const u = ((t * 1.4 + i / 3) % 1); g.globalAlpha = 1 - u; g.beginPath(); g.moveTo(120 - u * 40, 330 - i * 12); g.lineTo(100 - u * 40, 330 - i * 12); g.stroke(); } g.globalAlpha = 1;
    }
    if (kind === 'rent') {
      // 221B: a Georgian front door, rent paid in a stack of coins, Mrs Hudson amazed
      g.fillStyle = SEP2; g.fillRect(70, 60, 372, 320); g.fillStyle = SEP; for (let y = 60; y < 380; y += 26) g.fillRect(70, y, 372, 3);
      g.fillStyle = '#3a2412'; g.fillRect(196, 150, 120, 230); g.fillStyle = PAPER; g.beginPath(); g.arc(256, 150, 60, Math.PI, 0); g.fill(); g.fillStyle = '#3a2412'; g.beginPath(); g.arc(256, 150, 52, Math.PI, 0); g.fill();
      g.fillStyle = PAPER; g.font = '800 40px Poppins'; g.textAlign = 'center'; g.fillText('221B', 256, 215);
      g.fillStyle = '#d9a520'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(120, 360 - i * 14, 36, 11, 0, 0, 7); g.fill(); g.strokeStyle = SEP; g.lineWidth = 3; g.stroke(); }
      g.fillStyle = SEP; g.font = '800 64px Poppins'; g.fillText('£££', 380 + bob, 330);
    }
    if (kind === 'kids') {
      // the Baker Street Irregulars: three urchins in caps, a shilling flipping up
      g.fillStyle = SEP2; g.fillRect(0, 340, W, 120);
      [[150, 1.0], [256, 1.1], [362, 0.95]].forEach(([x, s], i) => {
        g.save(); g.translate(x, 250 + Math.sin(t * 3 + i) * 4); g.scale(s, s); g.fillStyle = SEP;
        g.beginPath(); g.moveTo(-30, 10); g.lineTo(-36, 110); g.lineTo(36, 110); g.lineTo(30, 10); g.fill();
        g.fillStyle = PAPER2; g.beginPath(); g.arc(0, -16, 24, 0, 7); g.fill();
        g.fillStyle = SEP; g.beginPath(); g.ellipse(0, -36, 28, 12, 0, Math.PI, 0); g.fill(); g.fillRect(-4, -38, 34, 6);
        g.fillRect(-11, -20, 6, 4); g.fillRect(5, -20, 6, 4); g.beginPath(); g.arc(0, -4, 7, 0, Math.PI); g.fill();
        g.restore();
      });
      const u = (t * 1.2) % 1, cyc = 120 - Math.sin(u * Math.PI) * 60;
      g.save(); g.translate(256, cyc); g.scale(Math.cos(t * 9), 1); g.fillStyle = '#c9ced3'; g.strokeStyle = SEP; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill(); g.stroke(); g.fillStyle = SEP; g.font = '800 26px Poppins'; g.textAlign = 'center'; g.fillText('1s', 0, 9); g.restore();
    }
    if (kind === 'strand') {
      // the magazine cover, held up: THE STRAND, a street scene, "SHERLOCK HOLMES"
      g.save(); g.translate(256, 240 + bob); g.rotate(-0.06);
      g.fillStyle = '#d9c497'; g.fillRect(-120, -165, 240, 330); g.strokeStyle = SEP; g.lineWidth = 6; g.strokeRect(-120, -165, 240, 330);
      g.fillStyle = SEP; g.font = '800 22px Poppins'; g.textAlign = 'center'; g.fillText('THE', 0, -132); g.font = '800 44px Poppins'; g.fillText('STRAND', 0, -92); g.font = '700 18px Poppins'; g.fillText('MAGAZINE', 0, -68);
      g.fillStyle = SEP2; g.fillRect(-96, -52, 192, 140);
      holmes(0, 12, 0.62);
      g.fillStyle = SEP; g.font = '800 20px Poppins'; g.fillText('SHERLOCK', 0, 118); g.fillText('HOLMES', 0, 142);
      g.restore();
      for (let i = 0; i < 6; i++) { const a = t * 0.8 + i; g.fillStyle = 'rgba(91,58,30,0.5)'; g.font = '700 26px Poppins'; g.fillText('✶', 256 + Math.cos(a) * 170, 240 + Math.sin(a) * 160); }
    }
    if (kind === 'boswell') {
      // 221B by the fire: two armchairs, the two of them; a heart of smoke from the pipe
      g.fillStyle = SEP2; g.fillRect(0, 330, W, 130);
      g.fillStyle = SEP; g.fillRect(206, 170, 100, 170); g.fillStyle = '#3a2412'; g.fillRect(222, 230, 68, 110);
      g.fillStyle = 'rgba(255,190,90,0.8)'; g.beginPath(); g.moveTo(236, 330); g.quadraticCurveTo(256, 250 + 10 * Math.sin(t * 8), 276, 330); g.fill();
      for (const [x, f] of [[120, false], [392, true]]) { g.fillStyle = SEP; g.beginPath(); g.roundRect(x - 60, 230, 120, 140, 30); g.fill(); }
      holmes(392, 236, 0.85, { sit: true, flip: true });
      watson(120, 240, 0.85, { sit: true, book: true });
      const u = (t * 0.6) % 1;
      g.globalAlpha = 1 - u; g.fillStyle = 'rgba(120,80,50,0.8)'; g.save(); g.translate(360, 180 - u * 90); g.scale(0.6 + u * 0.6, 0.6 + u * 0.6);
      g.beginPath(); g.moveTo(0, 20); g.bezierCurveTo(-30, 0, -20, -25, 0, -10); g.bezierCurveTo(20, -25, 30, 0, 0, 20); g.fill(); g.restore(); g.globalAlpha = 1;
    }
    if (kind === 'rule') {
      // a wall of suspects, crossed out one by one; one question mark left standing
      g.fillStyle = SEP2; g.fillRect(0, 330, W, 130);
      const faces = [[120, 150], [256, 130], [392, 150], [150, 290], [362, 290]];
      faces.forEach(([x, y], i) => {
        g.fillStyle = PAPER2; g.strokeStyle = SEP; g.lineWidth = 5; g.fillRect(x - 46, y - 56, 92, 112); g.strokeRect(x - 46, y - 56, 92, 112);
        g.fillStyle = SEP; g.beginPath(); g.arc(x, y - 12, 22, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + 44, 36, 26, 0, Math.PI, 0); g.fill();
        const k = Math.min(1, Math.max(0, t * 1.6 - i * 0.55));
        if (k > 0) { g.strokeStyle = '#9b2a1a'; g.lineWidth = 9; g.beginPath(); g.moveTo(x - 40, y - 50); g.lineTo(x - 40 + 80 * k, y - 50 + 100 * k); g.stroke();
          if (k > 0.5) { const k2 = (k - 0.5) * 2; g.beginPath(); g.moveTo(x + 40, y - 50); g.lineTo(x + 40 - 80 * k2, y - 50 + 100 * k2); g.stroke(); } }
      });
      g.fillStyle = SEP; g.font = '800 120px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', 256, 300 + bob);
      g.textBaseline = 'alphabetic';
    }
    if (kind === 'spider') {
      // Moriarty in his chair at the centre of a web over London's rooftops
      g.fillStyle = SEP2; for (let i = 0; i < 9; i++) { const x = i * 60 - 10, h = 50 + (i * 37) % 60; g.fillRect(x, 420 - h, 52, h); g.fillRect(x + 12, 400 - h, 8, 22); }
      g.strokeStyle = 'rgba(91,58,30,0.75)'; g.lineWidth = 3;
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.beginPath(); g.moveTo(256, 220); g.lineTo(256 + Math.cos(a) * 240, 220 + Math.sin(a) * 240); g.stroke(); }
      for (let r = 40; r < 230; r += 38) { g.beginPath(); for (let i = 0; i <= 12; i++) { const a = i * Math.PI / 6, rr = r + (i % 2) * 6; g[i ? 'lineTo' : 'moveTo'](256 + Math.cos(a) * rr, 220 + Math.sin(a) * rr); } g.stroke(); }
      g.save(); g.translate(256, 225 + bob * 0.5); g.fillStyle = SEP;
      g.beginPath(); g.roundRect(-62, -40, 124, 120, 26); g.fill();                     // the chair
      g.fillStyle = '#3a2412'; g.beginPath(); g.moveTo(-34, -8); g.lineTo(-40, 70); g.lineTo(40, 70); g.lineTo(34, -8); g.fill();
      g.fillStyle = PAPER2; g.beginPath(); g.ellipse(0, -30, 21, 26, 0, 0, 7); g.fill();    // a high, domed forehead
      g.fillStyle = SEP; g.fillRect(-11, -32, 7, 3); g.fillRect(4, -32, 7, 3);
      g.beginPath(); g.moveTo(-8, -16); g.quadraticCurveTo(0, -12, 8, -16); g.lineWidth = 3; g.strokeStyle = SEP; g.stroke();
      g.restore();
    }
    if (kind === 'vr') {
      // 221B's wall: V.R. in bullet holes; Holmes slumped in his armchair, bored
      g.fillStyle = SEP2; g.fillRect(0, 0, W, 330); g.fillStyle = SEP; for (let x = 0; x < W; x += 64) g.fillRect(x, 0, 3, 330);
      const dots = [];
      const ln = (a, b, n) => { for (let i = 0; i <= n; i++) dots.push([a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); };
      ln([120, 80], [175, 220], 6); ln([175, 220], [230, 80], 6); dots.push([250, 218]);
      ln([290, 220], [290, 80], 6); for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + Math.PI * i / 6; dots.push([296 + Math.cos(a) * 46, 120 + Math.sin(a) * 40]); } ln([300, 160], [350, 220], 4); dots.push([372, 218]);
      const shown = Math.floor(Math.min(1, t * 0.9) * dots.length);
      dots.slice(0, Math.max(shown, dots.length)).forEach(([x, y]) => { g.fillStyle = '#1e1208'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = 'rgba(243,227,191,0.5)'; g.beginPath(); g.arc(x - 2, y - 2, 2, 0, 7); g.fill(); });
      g.fillStyle = SEP; g.beginPath(); g.roundRect(150, 280, 220, 160, 40); g.fill();
      holmes(260, 300, 0.8, { sit: true, pipe: false });
      for (let i = 0; i < 3; i++) { const u = (t * 0.7 + i / 3) % 1; g.globalAlpha = 1 - u; g.fillStyle = 'rgba(91,58,30,0.6)'; g.beginPath(); g.arc(380 + u * 30, 160 - u * 60, 10 + u * 16, 0, 7); g.fill(); }
      g.globalAlpha = 1;
    }
    if (kind === 'nightdog') {
      // a stable at night under the moon: a horse at its half-door, a dog curled up asleep, a man with a lantern going by
      g.fillStyle = 'rgba(40,25,10,0.35)'; g.fillRect(0, 0, W, W);
      g.fillStyle = PAPER; g.beginPath(); g.arc(380, 100, 34, 0, 7); g.fill(); g.fillStyle = 'rgba(243,227,191,0.6)'; g.beginPath(); g.arc(394, 92, 30, 0, 7); g.fill();
      g.fillStyle = SEP; g.fillRect(40, 150, 250, 230); g.beginPath(); g.moveTo(30, 150); g.lineTo(165, 90); g.lineTo(300, 150); g.fill();
      g.fillStyle = '#3a2412'; g.fillRect(120, 200, 100, 70); g.fillStyle = SEP2; g.fillRect(120, 270, 100, 110);
      g.fillStyle = PAPER2; g.beginPath(); g.ellipse(168, 228, 22, 34, -0.35, 0, 7); g.fill(); g.beginPath(); g.ellipse(150, 252, 14, 12, 0, 0, 7); g.fill();   // the horse's head over the door
      g.fillStyle = SEP2; g.fillRect(0, 380, W, 80);
      g.fillStyle = PAPER2; g.beginPath(); g.ellipse(250, 370, 40, 18, 0, 0, 7); g.fill(); g.beginPath(); g.arc(222, 362, 15, 0, 7); g.fill();          // the dog, curled up
      g.fillStyle = SEP; g.font = '800 26px Poppins'; g.textAlign = 'center'; g.fillText('z', 236 + bob, 330); g.font = '800 20px Poppins'; g.fillText('z', 252 + bob, 310);
      const u = (t * 0.3) % 1, mx = 470 - u * 260;
      g.fillStyle = SEP; g.beginPath(); g.moveTo(mx - 18, 280); g.lineTo(mx - 22, 378); g.lineTo(mx + 22, 378); g.lineTo(mx + 18, 280); g.fill(); g.beginPath(); g.arc(mx, 262, 16, 0, 7); g.fill();   // a man walking past
      g.fillStyle = 'rgba(255,215,130,0.85)'; g.beginPath(); g.arc(mx - 32, 330, 10, 0, 7); g.fill();
    }
    if (kind === 'falls') {
      // the Reichenbach Falls: a cliff path, a torrent, two figures locked together at the edge
      g.fillStyle = SEP2; g.beginPath(); g.moveTo(0, 0); g.lineTo(200, 0); g.lineTo(230, 460); g.lineTo(0, 460); g.fill();
      g.fillStyle = 'rgba(243,227,191,0.9)'; g.fillRect(250, 0, 160, 460);
      g.strokeStyle = 'rgba(138,98,54,0.55)'; g.lineWidth = 4; for (let i = 0; i < 9; i++) { const y = ((t * 220 + i * 60) % 520) - 40; g.beginPath(); g.moveTo(262 + i * 16, y); g.lineTo(262 + i * 16, y + 40); g.stroke(); }
      g.fillStyle = SEP; g.beginPath(); g.moveTo(410, 0); g.lineTo(W, 0); g.lineTo(W, 460); g.lineTo(400, 460); g.fill();
      g.fillStyle = SEP; g.fillRect(0, 250, 250, 26);
      g.save(); g.translate(200, 250); g.rotate(Math.sin(t * 3) * 0.08);
      holmes(-30, -110, 0.75, { pipe: false });
      g.fillStyle = SEP; g.beginPath(); g.moveTo(10, -100); g.lineTo(0, 0); g.lineTo(56, 0); g.lineTo(50, -100); g.fill(); g.fillStyle = PAPER2; g.beginPath(); g.ellipse(30, -128, 17, 22, 0, 0, 7); g.fill();   // Moriarty
      g.restore();
      for (let i = 0; i < 6; i++) { const a = t * 2 + i; g.fillStyle = 'rgba(243,227,191,0.8)'; g.beginPath(); g.arc(330 + Math.cos(a) * 60, 430 + Math.sin(a * 1.3) * 16, 12, 0, 7); g.fill(); }
    }
    if (kind === 'moving') {
      // someone up there is moving out: a little man on a cloud, heaving the furniture over the edge
      const rock = Math.sin(t * 5) * 0.12;
      g.save(); g.translate(256, 118); g.rotate(rock * 0.5);
      g.fillStyle = SEP; g.beginPath(); g.ellipse(0, -52, 17, 20, 0, 0, 7); g.fill(); g.fillRect(-18, -34, 36, 46);
      g.strokeStyle = SEP; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(-14, -26); g.lineTo(-34, -70); g.moveTo(14, -26); g.lineTo(34, -70); g.stroke();
      g.fillStyle = SEP2; g.fillRect(-44, -104, 88, 36); g.strokeStyle = SEP; g.lineWidth = 4; g.strokeRect(-44, -104, 88, 36); g.beginPath(); g.moveTo(0, -104); g.lineTo(0, -68); g.stroke();
      g.restore();
      g.fillStyle = 'rgba(251,244,226,0.98)'; g.strokeStyle = SEP; g.lineWidth = 5;
      for (const [x, y, r] of [[120, 160, 62], [200, 140, 70], [300, 142, 74], [392, 162, 60], [256, 176, 118]]) { g.beginPath(); g.ellipse(x, y, r, r * 0.55, 0, 0, 7); g.fill(); }
      g.strokeStyle = 'rgba(91,58,30,0.5)'; g.lineWidth = 4; g.beginPath(); g.ellipse(256, 196, 150, 30, 0, 0.15, Math.PI - 0.15); g.stroke();
      const things = [
        () => { g.fillRect(-26, -8, 52, 26); g.fillRect(-26, -34, 12, 30); g.fillRect(14, -34, 12, 30); g.fillRect(-26, -40, 52, 12); },            // an armchair
        () => { g.beginPath(); g.moveTo(-20, 0); g.lineTo(20, 0); g.lineTo(10, -30); g.lineTo(-10, -30); g.fill(); g.fillRect(-3, 0, 6, 34); g.fillRect(-14, 32, 28, 6); },   // a lamp
        () => { g.fillRect(-24, -18, 48, 36); g.fillStyle = PAPER; g.fillRect(-4, -18, 8, 36); },                                                 // a box
        () => { g.fillRect(-9, -26, 18, 36); g.beginPath(); g.ellipse(6, 14, 20, 10, 0, 0, 7); g.fill(); },                                       // a sock
      ];
      things.forEach((fn, i) => {
        const y = 228 + ((t * 150 + i * 62) % 230), x = 130 + i * 84;
        g.save(); g.translate(x, y); g.rotate(t * (1.5 + i * 0.4) + i); g.fillStyle = SEP; fn(); g.restore();
        g.strokeStyle = 'rgba(138,98,54,0.55)'; g.lineWidth = 4; for (const dx of [-14, 0, 14]) { g.beginPath(); g.moveTo(x + dx, y - 62); g.lineTo(x + dx, y - 40); g.stroke(); }
      });
    }
    if (kind === 'bookseller') {
      // Baker Street: a bent old bookseller with a pile of books; he straightens up into Holmes, and Watson faints
      g.fillStyle = SEP2; g.fillRect(0, 330, W, 130);
      const reveal = Math.min(1, Math.max(0, (t - 1.6) * 1.5)), faint = Math.min(1, Math.max(0, (t - 3.3) * 2.2));
      g.save(); g.translate(170, 230); g.rotate((1 - reveal) * 0.45);
      if (reveal < 0.5) {
        g.fillStyle = SEP; g.beginPath(); g.moveTo(-34, 0); g.lineTo(-40, 110); g.lineTo(40, 110); g.lineTo(34, 0); g.fill();
        g.fillStyle = PAPER2; g.beginPath(); g.ellipse(0, -26, 22, 26, 0, 0, 7); g.fill();
        g.fillStyle = PAPER; g.beginPath(); g.ellipse(0, -2, 20, 16, 0, 0, Math.PI); g.fill();      // a white beard
        g.fillStyle = SEP; g.fillRect(-26, -54, 52, 10);
      } else holmes(0, -10, 0.9);
      g.restore();
      for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#3a2412' : SEP; g.fillRect(90 + i * 4, 300 - i * 20, 70, 18); }
      g.save(); g.translate(360, 330); g.rotate(faint * 1.45); watson(0, -100, 0.95, { book: false }); g.restore();
      if (faint > 0.9) { g.fillStyle = SEP; g.font = '800 30px Poppins'; g.textAlign = 'center'; g.fillText('*', 430, 240 + bob); g.fillText('*', 460, 214 - bob); }
    }
    // aged edges
    const v = g.createRadialGradient(cx, cy, R * 0.6, cx, cy, R); v.addColorStop(0, 'rgba(90,55,20,0)'); v.addColorStop(1, 'rgba(90,55,20,0.35)');
    g.fillStyle = v; g.fillRect(0, 0, W, W);
    g.restore();
    g.strokeStyle = SEP; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, R + 3, 0, 7); g.stroke();
    g.strokeStyle = PAPER2; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, R - 10, 0, 7); g.stroke();
    ribbon(kind === 'moving' ? 'MOVING DAY' : kind === 'strand' ? 'LONDON, 1891' : kind === 'boswell' || kind === 'vr' ? 'BAKER ST.' : kind === 'spider' ? 'MORIARTY' : kind === 'falls' ? 'REICHENBACH' : kind === 'bookseller' ? 'LONDON, 1894' : kind === 'nightdog' ? 'SILVER BLAZE' : 'BACK HOME');
    tex.needsUpdate = true;
  };
  return { m, draw };
}

// ------------------------------------------------------------------ comment cards (hater, and Holmes's reply)
export function makeCard(parent, { user, text, reply = false, w = 0.95 }) {
  const CW = 640, CH = 200, c = makeCanvas(CW, CH), g = c.getContext('2d');
  const { m } = billboard(parent, w, w * CH / CW, c, 7);
  g.fillStyle = 'rgba(30,20,20,0.25)'; g.beginPath(); g.roundRect(8, 14, CW - 16, CH - 20, 36); g.fill();
  g.fillStyle = reply ? '#fff3c4' : '#ffffff'; g.strokeStyle = reply ? '#e0a800' : '#d9dde3'; g.lineWidth = 6;
  g.beginPath(); g.roundRect(4, 4, CW - 16, CH - 22, 36); g.fill(); g.stroke();
  // avatar
  g.fillStyle = reply ? '#8a7b6a' : '#9fb4cf'; g.beginPath(); g.arc(70, 90, 44, 0, 7); g.fill();
  if (reply) { g.fillStyle = '#5d5448'; g.beginPath(); g.ellipse(70, 74, 40, 18, 0, Math.PI, 0); g.fill(); g.fillStyle = '#efc6a6'; g.beginPath(); g.arc(70, 98, 24, 0, 7); g.fill(); }
  else { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(70, 78, 16, 0, 7); g.fill(); g.beginPath(); g.ellipse(70, 122, 28, 18, 0, Math.PI, 0); g.fill(); }
  g.textAlign = 'left'; g.fillStyle = '#6b7280'; g.font = '600 30px Poppins'; g.fillText(user, 134, 66);
  g.fillStyle = '#111827'; g.font = `700 ${text.length > 22 ? 34 : 40}px Poppins`; g.fillText(text, 134, 120);
  if (reply) { g.fillStyle = '#c0182b'; g.font = '700 26px Poppins'; g.fillText('replying to the hater', 134, 158); }
  return m;
}

// ------------------------------------------------------------------ icons
export function iconTexture3(kind) {
  const c = makeCanvas(256, 256), g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  const fs = (fill, lw = 10) => { g.fillStyle = fill; g.strokeStyle = INKC; g.lineWidth = lw; g.fill(); g.stroke(); };
  if (kind === 'note') { g.beginPath(); g.ellipse(84, 186, 36, 28, -0.4, 0, 7); fs('#ffd166'); g.beginPath(); g.ellipse(184, 160, 36, 28, -0.4, 0, 7); fs('#ffd166'); g.strokeStyle = INKC; g.lineWidth = 16; g.beginPath(); g.moveTo(116, 178); g.lineTo(116, 50); g.lineTo(216, 26); g.lineTo(216, 152); g.stroke(); }
  if (kind === 'dumbbell') { g.beginPath(); g.roundRect(60, 116, 136, 24, 10); fs('#c9ced3'); for (const x of [36, 196]) { g.beginPath(); g.roundRect(x, 70, 26, 116, 10); fs('#5b6270'); } for (const x of [14, 222]) { g.beginPath(); g.roundRect(x, 92, 20, 72, 8); fs('#5b6270'); } g.strokeStyle = 'rgba(80,80,80,0.6)'; g.lineWidth = 3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(60 + i * 30, 100); g.lineTo(80 + i * 26, 150); g.stroke(); } }
  if (kind === 'mar') { g.beginPath(); g.roundRect(40, 50, 176, 170, 16); fs('#ffffff'); g.beginPath(); g.roundRect(40, 50, 176, 54, 16); fs('#ef476f'); g.fillStyle = '#fff'; g.font = '800 40px Poppins'; g.textAlign = 'center'; g.fillText('MAR', 128, 92); g.fillStyle = INKC; g.font = '800 84px Poppins'; g.fillText('1', 128, 192); }
  if (kind === 'sparkle') { const star = (x, y, r, col) => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.3 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); fs(col, 7); }; star(110, 120, 80, '#fff3a6'); star(200, 60, 36, '#ffffff'); star(196, 200, 28, '#ffe066'); }
  if (kind === 'pound') { g.beginPath(); g.arc(128, 128, 100, 0, 7); fs('#f2c230', 12); g.fillStyle = INKC; g.font = '800 140px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('£', 128, 136); }
  if (kind === 'wifi') { g.strokeStyle = INKC; for (const [r, w] of [[40, 30], [80, 30], [120, 30]]) { g.lineWidth = w + 10; g.beginPath(); g.arc(128, 210, r, deg(-135), deg(-45)); g.stroke(); } g.strokeStyle = '#4cc9f0'; for (const [r, w] of [[40, 30], [80, 30], [120, 30]]) { g.lineWidth = w - 4; g.beginPath(); g.arc(128, 210, r, deg(-135), deg(-45)); g.stroke(); } g.beginPath(); g.arc(128, 214, 16, 0, 7); fs('#4cc9f0', 8); }
  if (kind === 'like') { g.beginPath(); g.roundRect(28, 40, 200, 150, 40); fs('#ef476f'); g.beginPath(); g.moveTo(80, 190); g.lineTo(60, 236); g.lineTo(120, 190); fs('#ef476f'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(128, 158); g.bezierCurveTo(70, 120, 84, 70, 128, 96); g.bezierCurveTo(172, 70, 186, 120, 128, 158); g.fill(); }
  if (kind === 'follow') { g.beginPath(); g.roundRect(20, 60, 216, 120, 40); fs('#4361ee'); g.fillStyle = '#fff'; g.font = '800 64px Poppins'; g.textAlign = 'center'; g.fillText('+1', 128, 142); }
  if (kind === 'eye') { g.beginPath(); g.ellipse(128, 128, 110, 64, 0, 0, 7); fs('#ffffff'); g.beginPath(); g.arc(128, 128, 40, 0, 7); fs('#4cc9f0'); g.fillStyle = INKC; g.beginPath(); g.arc(128, 128, 18, 0, 7); g.fill(); }
  if (kind === 'qmark') { g.font = '800 200px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.strokeStyle = INKC; g.strokeText('?', 128, 138); g.fillStyle = '#ffd166'; g.fillText('?', 128, 138); }
  if (kind === 'bone') { g.beginPath(); g.roundRect(64, 108, 128, 40, 18); fs('#fffaf0'); for (const [x, y] of [[60, 104], [60, 152], [196, 104], [196, 152]]) { g.beginPath(); g.arc(x, y, 24, 0, 7); fs('#fffaf0'); } }
  if (kind === 'coffee') { g.beginPath(); g.roundRect(60, 80, 110, 130, 18); fs('#ffffff'); g.beginPath(); g.arc(178, 140, 30, -1.4, 1.4); g.strokeStyle = INKC; g.lineWidth = 14; g.stroke(); g.fillStyle = '#8a5a3a'; g.fillRect(70, 92, 90, 20); }
  if (kind === 'check') { g.beginPath(); g.arc(128, 128, 104, 0, 7); fs('#2bb673', 12); g.strokeStyle = '#fff'; g.lineWidth = 28; g.beginPath(); g.moveTo(76, 132); g.lineTo(114, 170); g.lineTo(184, 92); g.stroke(); }
  return clampTex(c);
}
export function makeIcon3(parent, kind, size = 0.35) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: iconTexture3(kind), transparent: true, depthWrite: false, fog: false }));
  m.material.userData.outlineParameters = { visible: false };
  m.renderOrder = 5; m.visible = false; parent.add(m);
  return m;
}

// ------------------------------------------------------------------ phone screens for the page (360 x 720)
export function pageScreen() {
  const c = makeCanvas(360, 720), g = c.getContext('2d');
  const tex = clampTex(c);
  let last = '';
  const status = (dark) => { g.fillStyle = dark ? '#ffffff' : '#111'; g.font = '600 22px Poppins'; g.textAlign = 'left'; g.fillText('9:41', 26, 38); g.textAlign = 'right'; g.fillText('▮▮▮ 87%', 334, 38); g.textAlign = 'center'; };
  const avatar = (x, y, r) => {
    const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, '#ff8f6b'); gr.addColorStop(1, '#ff4f9a');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r + 5, 0, 7); g.fill(); g.fillStyle = '#ffd6a5'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
    g.fillStyle = '#7d7468'; g.beginPath(); g.ellipse(x, y - r * 0.22, r * 0.7, r * 0.42, 0, Math.PI, 0); g.fill();     // deerstalker
    g.fillStyle = '#efc6a6'; g.beginPath(); g.arc(x, y + r * 0.2, r * 0.42, 0, 7); g.fill();
    g.fillStyle = '#2a1d17'; g.beginPath(); g.arc(x - r * 0.14, y + r * 0.16, r * 0.05, 0, 7); g.arc(x + r * 0.14, y + r * 0.16, r * 0.05, 0, 7); g.fill();
  };
  const fmt = (n) => n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e5 ? 0 : 1) + 'K' : String(Math.round(n));
  const draw = (kind, p = {}) => {
    const key = kind + JSON.stringify(p);
    if (key === last) return; last = key;
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    if (kind === 'white') { g.fillStyle = '#ffffff'; g.fillRect(0, 0, 360, 720); }
    if (kind === 'create') {
      const gr = g.createLinearGradient(0, 0, 0, 720); gr.addColorStop(0, '#ffb36b'); gr.addColorStop(1, '#ff5e9a'); g.fillStyle = gr; g.fillRect(0, 0, 360, 720); status(true);
      g.fillStyle = '#fff'; g.font = '800 36px Poppins'; g.fillText('New page', 180, 110);
      avatar(180, 230, 70);
      g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.roundRect(30, 340, 300, 64, 16); g.fill(); g.beginPath(); g.roundRect(30, 420, 300, 64, 16); g.fill();
      g.fillStyle = '#111'; g.font = '700 25px Poppins'; g.textAlign = 'left';
      const name = 'Holmes Sweet Holmes', handle = '@holmes.sweet.holmes', k = p.typed ?? 1;
      g.fillText(name.slice(0, Math.round(name.length * Math.min(1, k * 2))), 46, 382); g.fillStyle = '#555'; g.font = '600 22px Poppins'; g.fillText(handle.slice(0, Math.round(handle.length * Math.max(0, Math.min(1, k * 2 - 1)))), 46, 461);
      g.textAlign = 'center'; const press = p.press || 0;
      g.fillStyle = press > 0.5 ? '#2bb673' : '#111827'; g.beginPath(); g.roundRect(60 + 6 * press, 540 + 4 * press, 240 - 12 * press, 76 - 8 * press, 38); g.fill();
      g.fillStyle = '#fff'; g.font = '800 30px Poppins'; g.fillText(press > 0.5 ? 'CREATED ✓' : 'CREATE', 180, 590);
    }
    if (kind === 'profile') {
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, 360, 720); status(false);
      g.fillStyle = '#111'; g.font = '700 22px Poppins'; g.fillText('holmes.sweet.holmes', 180, 84);
      avatar(80, 170, 48);
      const n = p.followers ?? 0;
      g.font = '800 34px Poppins'; g.fillText(fmt(n), 230, 168); g.font = '600 18px Poppins'; g.fillStyle = '#555'; g.fillText('followers', 230, 192);
      g.fillStyle = '#111'; g.font = '700 22px Poppins'; g.textAlign = 'left'; g.fillText('Holmes Sweet Holmes', 30, 260); g.font = '500 17px Poppins'; g.fillStyle = '#444';
      g.fillText('he lives in a tent in your backyard.', 30, 288); g.fillText('he is not leaving.', 30, 310); g.textAlign = 'center';
      if (p.boom) { g.fillStyle = '#ef476f'; g.beginPath(); g.roundRect(196, 206, 130, 34, 17); g.fill(); g.fillStyle = '#fff'; g.font = '800 18px Poppins'; g.fillText('▲ TRENDING', 261, 229); }
      const cols = ['#ffd6a5', '#caffbf', '#9bf6ff', '#bdb2ff', '#ffc6ff', '#fdffb6'];
      for (let i = 0; i < 9; i++) { g.fillStyle = cols[i % 6]; g.fillRect(4 + (i % 3) * 119, 340 + Math.floor(i / 3) * 119, 115, 115); g.fillStyle = 'rgba(0,0,0,0.2)'; g.font = '700 16px Poppins'; g.fillText('CASE ' + (9 - i), 4 + (i % 3) * 119 + 57, 340 + Math.floor(i / 3) * 119 + 64); }
    }
    if (kind === 'post') {
      // the case write-up; `scroll` 0 = the comments (scrolled past), 1 = what you wrote
      g.fillStyle = '#ffffff'; g.fillRect(0, 0, 360, 720); status(false);
      const s = p.scroll ?? 1, y0 = 70 + 420 * (1 - s);
      g.save(); g.translate(0, y0);
      avatar(50, 30, 22); g.textAlign = 'left'; g.fillStyle = '#111'; g.font = '700 20px Poppins'; g.fillText('holmes.sweet.holmes', 84, 38);
      g.fillStyle = '#c0182b'; g.font = '800 30px Poppins'; g.fillText('Case No. 1', 24, 100);
      g.fillStyle = '#222'; g.font = '500 22px Poppins';
      ['He reads the mailman.', 'Then the dog.', 'Then me.', '', 'He says I haven\'t been', 'to the gym since March.', '', 'He is right.'].forEach((l, i) => g.fillText(l, 24, 140 + i * 32));
      if (p.glow) { g.fillStyle = 'rgba(255,214,102,0.35)'; g.fillRect(16, 112, 328, 268); }
      g.restore();
      // the comments, above it as he scrolls past them
      g.save(); g.translate(0, y0 - 420);
      g.fillStyle = '#f3f4f6'; g.fillRect(0, 0, 360, 410); g.fillStyle = '#111'; g.font = '800 22px Poppins'; g.textAlign = 'left'; g.fillText('12.4K comments', 24, 40);
      for (let i = 0; i < 5; i++) { g.fillStyle = '#9fb4cf'; g.beginPath(); g.arc(44, 90 + i * 66, 18, 0, 7); g.fill(); g.fillStyle = '#d1d5db'; g.fillRect(74, 78 + i * 66, 200 - (i % 3) * 30, 12); g.fillRect(74, 98 + i * 66, 140 + (i % 2) * 40, 12); }
      g.restore(); g.textAlign = 'center';
    }
    if (kind === 'type') {
      // a notes screen: the first line being typed
      g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 360, 720); status(false);
      g.fillStyle = '#e8a33d'; g.font = '700 22px Poppins'; g.textAlign = 'left'; g.fillText('‹ Notes', 20, 80);
      g.fillStyle = '#111'; g.font = '800 28px Poppins'; g.fillText('Case No. 2', 24, 140);
      const full = ['If Sherlock Holmes', 'lives in your', 'backyard,'], k = p.k ?? 1;
      let n = Math.round(full.join('').length * k);
      g.font = '600 30px Poppins'; let y = 200, cx = 24;
      for (const line of full) { const part = line.slice(0, Math.max(0, n)); n -= line.length; g.fillText(part, 24, y); cx = 24 + g.measureText(part).width; if (n <= 0) break; y += 42; }
      if (Math.floor((p.blink ?? 0) * 2) % 2 === 0) { g.fillStyle = '#e8a33d'; g.fillRect(cx + 3, y - 28, 3, 34); }
      g.textAlign = 'center';
    }
    tex.needsUpdate = true;
  };
  return { canvas: c, texture: tex, draw };
}
