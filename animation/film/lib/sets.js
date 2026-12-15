// Every set of the one-take: yard, street, town, police station (with interior),
// town hall, 221B Baker Street, and the London yard behind it. Units are metres, Y up.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, flat, rng, canvasTexture, grassTexture, woodTexture, makeCanvas } from '../../src/toon.js';
import { buildFence, buildHouse, buildTree, buildBush, buildGnome } from '../../src/backyard.js';
import { joint, mesh, geo, deg } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 28, 20);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }

// text / sign canvases
export function signTexture(text, { w = 1024, h = 256, bg = '#1e3a7a', fg = '#ffffff', font = '700 150px Poppins', border = '#0d1a3a', sub = null } = {}) {
  const c = makeCanvas(w, h), g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (border) { g.strokeStyle = border; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); }
  g.fillStyle = fg; g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle';
  // shrink the type until the line fits inside the sign
  const fit = (w * 0.9) / g.measureText(text).width;
  if (fit < 1) g.font = font.replace(/(\d+)px/, (m, px) => `${Math.floor(px * fit)}px`);
  g.fillText(text, w / 2, sub ? h * 0.42 : h / 2 + 6);
  if (sub) { g.font = '600 64px Poppins'; const k = Math.min(1, (w * 0.88) / g.measureText(sub).width); g.font = `600 ${Math.floor(64 * k)}px Poppins`; g.fillText(sub, w / 2, h * 0.8); }
  return canvasTexture(c);
}

// ------------------------------------------------------------------ props
export function buildGrill(parent, pos) {
  const g = group(parent, pos);
  const black = toon('#26282c'), steel = toon('#b9bec4');
  const bowl = add(g, new THREE.SphereGeometry(0.34, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), black, [0, 0.78, 0]);
  bowl.material.side = THREE.DoubleSide;
  const lid = joint(g, 'lid', 0, 0.78, 0);
  add(lid, new THREE.SphereGeometry(0.345, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2.2), black, [0, 0, 0]).material.side = THREE.DoubleSide;
  add(lid, geo.cyl(0.03, 0.03, 0.06), steel, [0, 0.33, 0]);
  add(lid, geo.cyl(0.05, 0.05, 0.035), black, [0.1, 0.31, 0.12]);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; add(g, geo.cyl(0.018, 0.018, 0.68), steel, [Math.sin(a) * 0.22, 0.34, Math.cos(a) * 0.22], { rot: [Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25] }); }
  add(g, geo.cyl(0.26, 0.26, 0.012, 32), steel, [0, 0.8, 0]); // grate
  const coals = add(g, SPH, toon('#3a2a24', { emissive: '#ff5a1a', emissiveIntensity: 0 }), [0, 0.72, 0], { scale: [0.24, 0.05, 0.24] });
  return { g, lid, coals };
}

export function buildTent(parent, pos, rotY = 0) {
  const g = group(parent, pos, rotY);
  const R = 1.15, H = 1.3;
  const body = toon('#e8833a', { side: THREE.DoubleSide });
  const fly = toon('#2f6f8f');
  // dome with a door cut-out facing +z (phi gap) below a closed crown: the door is an arch, not a slot to the top
  const DOOR_TOP = deg(20);
  const shell = new THREE.SphereGeometry(R, 40, 20, deg(122), deg(296), DOOR_TOP, Math.PI / 2 - DOOR_TOP);
  shell.scale(1, H / R, 1);
  const dome = add(g, shell, body, [0, 0, 0]);
  const crown = new THREE.SphereGeometry(R, 40, 4, 0, Math.PI * 2, 0, DOOR_TOP);
  crown.scale(1, H / R, 1);
  add(g, crown, body, [0, 0, 0]);
  // poles (arches)
  for (const a of [45, -45]) add(g, new THREE.TorusGeometry(R * 1.005, 0.018, 8, 48, Math.PI), fly, [0, 0, 0], { rot: [0, deg(a), 0], scale: [1, H / R, 1] });
  // door flap rolled on top of the opening
  const door = joint(g, 'door', 0, 0, 0);
  const flapGeo = new THREE.SphereGeometry(R * 1.002, 20, 12, deg(58), deg(64), deg(20), deg(70));
  flapGeo.scale(1, H / R, 1);
  const flap = add(door, flapGeo, toon('#d4702d', { side: THREE.DoubleSide }), [0, 0, 0]);
  const roll = add(g, geo.cyl(0.07, 0.07, 0.9, 16), toon('#d4702d'), [0, H * 0.93, R * 0.34], { rot: [0, 0, Math.PI / 2] });
  // vent on the top
  add(g, geo.cyl(0.14, 0.18, 0.06, 20), fly, [0, H * 0.99, -0.15]);
  // mud-proof floor + inside dark
  add(g, new THREE.CircleGeometry(R * 0.98, 40), toon('#7a4a2a'), [0, 0.01, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // code lock keypad (appears later) on the tent wall beside the zip, tilted to lie on the dome
  const LPHI = deg(131), LY = 0.72, lr = R * Math.sqrt(1 - (LY / H) ** 2);
  const ln = new THREE.Vector3(-Math.cos(LPHI) * lr / (R * R), LY / (H * H), Math.sin(LPHI) * lr / (R * R)).normalize();   // dome normal there
  const lock = joint(g, 'lock', -Math.cos(LPHI) * lr + ln.x * 0.03, LY + ln.y * 0.03, Math.sin(LPHI) * lr + ln.z * 0.03);
  lock.rotation.set(-Math.asin(ln.y), Math.atan2(ln.x, ln.z), 0, 'YXZ');
  add(lock, rbox(0.14, 0.2, 0.04, 0.012), toon('#2b2d33'), [0, 0, 0]);
  const keys = [];
  const keyTex = (n, lit) => { const c = makeCanvas(64, 64), x = c.getContext('2d'); x.fillStyle = lit ? '#e9e2c6' : '#d6d8dc'; x.fillRect(0, 0, 64, 64); if (lit) { x.fillStyle = 'rgba(120,90,60,0.55)'; x.beginPath(); x.ellipse(36, 36, 20, 16, 0.5, 0, Math.PI * 2); x.fill(); } x.fillStyle = '#222'; x.font = '700 40px Poppins'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(n, 32, 34); return canvasTexture(c); };
  const KEY_ORDER = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
  KEY_ORDER.forEach((n, i) => {
    const smudge = ['1', '8', '9'].includes(n);
    const k = add(lock, rbox(0.032, 0.032, 0.012, 0.005), new THREE.MeshToonMaterial({ map: keyTex(n, smudge) }), [-0.04 + (i % 3) * 0.04, 0.055 - Math.floor(i / 3) * 0.04, 0.024], { cast: false });
    k.material.userData.outlineParameters = { visible: true, thickness: 0.002, color: [0.1, 0.075, 0.06] };
    k.material.userData.outlineScale = 0.4;
    keys.push({ n, k, smudge });
  });
  const led = add(lock, SPH, toon('#ff3030', { emissive: '#ff2020', emissiveIntensity: 1 }), [0.0, 0.088, 0.024], { scale: [0.008, 0.008, 0.006], cast: false });
  lock.visible = false;
  // closed door panel (zipped) shown when locked; it rolls up from the bottom when unzipped
  const doorGeo = (open) => { const gg = new THREE.SphereGeometry(R * 1.001, 20, 12, deg(58), deg(64), DOOR_TOP, deg(70) * (1 - open)); gg.scale(1, H / R, 1); return gg; };
  const closed = add(g, doorGeo(0), toon('#e07a35', { side: THREE.DoubleSide }), [0, 0, 0]);
  closed.visible = false;
  flap.visible = false;
  let doorOpen = 0;
  const setDoor = (open) => {
    open = Math.min(Math.max(open, 0), 1);
    closed.visible = open < 0.985;
    if (Math.abs(open - doorOpen) > 1e-4 && closed.visible) { closed.geometry.dispose(); closed.geometry = doorGeo(open); }
    doorOpen = open;
  };
  return { g, dome, door, flap, roll, lock, keys, led, closed, setDoor, R, H };
}

export function buildPoliceCar(parent, pos, rotY = 0) {
  const g = group(parent, pos, rotY);
  const white = toon('#f3f4f6'), black = toon('#1d2027'), glass = toon('#8fb7d6');
  add(g, rbox(1.9, 0.62, 4.3, 0.18), white, [0, 0.62, 0]);
  add(g, rbox(1.88, 0.3, 4.32, 0.1), black, [0, 0.42, 0]);
  add(g, rbox(1.62, 0.58, 2.2, 0.22), white, [0, 1.12, -0.25]);
  add(g, rbox(1.66, 0.4, 2.0, 0.12), glass, [0, 1.14, -0.25], { cast: false });
  for (const [x, z] of [[-0.86, 1.35], [0.86, 1.35], [-0.86, -1.35], [0.86, -1.35]]) add(g, geo.cyl(0.34, 0.34, 0.26, 24), black, [x, 0.34, z], { rot: [0, 0, Math.PI / 2] });
  const red = toon('#a01818', { emissive: '#ff2a2a', emissiveIntensity: 0 });
  const blue = toon('#1828a0', { emissive: '#2a52ff', emissiveIntensity: 0 });
  add(g, rbox(0.55, 0.14, 0.28, 0.05), red, [-0.3, 1.47, -0.25]);
  add(g, rbox(0.55, 0.14, 0.28, 0.05), blue, [0.3, 1.47, -0.25]);
  const tex = signTexture('POLICE', { w: 1024, h: 200, bg: '#f3f4f6', fg: '#1d2a5a', border: null, font: '800 150px Poppins' });
  for (const s of [-1, 1]) add(g, new THREE.PlaneGeometry(1.8, 0.35), new THREE.MeshBasicMaterial({ map: tex, transparent: true }), [s * 0.956, 0.66, 0.1], { rot: [0, s * Math.PI / 2, 0], cast: false });
  return { g, red, blue };
}

// ------------------------------------------------------------------ the yard and street
export function buildNeighborhood(scene) {
  const W = group(scene); W.name = 'world';
  const grass = canvasTexture(grassTexture(7), { repeat: [44, 44], aniso: 16 });
  add(W, new THREE.PlaneGeometry(160, 160), toon('#ffffff', { map: grass, outline: false }), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });

  // street (x along), asphalt + sidewalks + curbs
  const asphalt = toon('#5f646b', { outline: false });
  add(W, new THREE.PlaneGeometry(160, 6.6), asphalt, [0, 0.012, -10.0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const walk = toon('#c9c3b6', { outline: false });
  add(W, new THREE.PlaneGeometry(160, 1.6), walk, [0, 0.03, -5.85], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(W, new THREE.PlaneGeometry(160, 1.8), walk, [0, 0.03, -14.2], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const curb = toon('#b3ad9f');
  add(W, rbox(160, 0.12, 0.18, 0.03), curb, [0, 0.06, -6.66]);
  add(W, rbox(160, 0.12, 0.18, 0.03), curb, [0, 0.06, -13.3]);
  for (let x = -60; x < 60; x += 6) add(W, new THREE.PlaneGeometry(2.4, 0.16), flat('#f2e9c8'), [x, 0.02, -10.0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  // storm drain by our gate
  const drain = group(W, [5.6, 0.031, -6.95]);
  add(drain, new THREE.PlaneGeometry(0.9, 0.42), toon('#1b1c1f', { outline: false }), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  for (let i = 0; i < 6; i++) add(drain, rbox(0.06, 0.02, 0.4, 0.008), toon('#3a3c40'), [-0.37 + i * 0.148, 0.01, 0]);

  // our fence with a gate, side fences
  buildFence(W, { z: -4.6, x0: -7.0, x1: 3.55 });
  buildFence(W, { z: -4.6, x0: 5.05, x1: 7.1 });
  const sideL = group(W, [-7.05, 0, 2.0], Math.PI / 2); buildFence(sideL, { z: 0, x0: -6.6, x1: 6.6, seed: 9 });
  const sideR = group(W, [7.05, 0, 2.0], -Math.PI / 2); buildFence(sideR, { z: 0, x0: -6.6, x1: 6.6, seed: 13 });
  const gate = group(W, [3.55, 0, -4.6]);
  const wood = canvasTexture(woodTexture(4), { repeat: [1, 1] });
  const plank = toon('#ffffff', { map: wood });
  for (let i = 0; i < 9; i++) add(gate, rbox(0.15, 1.75, 0.03, 0.008), plank, [0.09 + i * 0.164, 0.9, 0]);
  add(gate, rbox(1.45, 0.09, 0.04, 0.01), toon('#e6c4a0', { map: wood }), [0.74, 0.45, 0.03]);
  add(gate, rbox(1.45, 0.09, 0.04, 0.01), toon('#e6c4a0', { map: wood }), [0.74, 1.45, 0.03]);
  // gate post with the doorbell camera (faces the street, -z)
  add(W, rbox(0.14, 2.0, 0.14, 0.02), toon('#f2d6b6', { map: wood }), [5.08, 1.0, -4.62]);
  const bell = group(W, [5.08, 1.32, -4.71]);
  add(bell, rbox(0.07, 0.14, 0.04, 0.012), toon('#2a2c31'), [0, 0, 0]);
  add(bell, geo.cyl(0.018, 0.018, 0.012, 20), toon('#111'), [0, 0.03, -0.024], { rot: [Math.PI / 2, 0, 0] });
  const bellLed = add(bell, SPH, toon('#3a0d0d', { emissive: '#ff2a2a', emissiveIntensity: 0 }), [0, -0.035, -0.022], { scale: [0.008, 0.008, 0.006], cast: false });
  const bellCable = add(bell, geo.tube([[0, -0.07, 0.01], [0.02, -0.2, 0.03], [0.0, -0.4, 0.02], [0.03, -0.7, 0.02]], 0.006), toon('#222'), [0, 0, 0]);

  // our house behind the yard (front faces the yard)
  const house = buildHouse(W, { pos: [0, 0, 11.6], w: 9, h: 5.2, d: 7, siding: '#c9d9e8', roof: '#5b4636', rot: Math.PI });
  const porch = group(W, [0, 0, 7.9]);
  add(porch, rbox(3.2, 0.36, 1.3, 0.03), toon('#c8b49a'), [0, 0.18, -0.4]);
  add(porch, rbox(1.1, 2.1, 0.08, 0.03), toon('#7a4d33'), [0, 1.2, 0.18]);
  add(porch, SPH, toon('#d8b04a'), [0.42, 1.2, 0.1], { scale: [0.04, 0.04, 0.04] });

  // our yard props
  const pond = group(W, [-2.7, 0, -0.5]);
  add(pond, new THREE.CircleGeometry(1.05, 48), toon('#3e8fc2', { outline: false }), [0, 0.045, 0], { rot: [-Math.PI / 2, 0, 0], scale: [1.15, 1, 1], cast: false });
  add(pond, new THREE.CircleGeometry(0.75, 48), toon('#5aa9d8', { outline: false }), [0.1, 0.05, 0.1], { rot: [-Math.PI / 2, 0, 0], scale: [1.2, 1, 1], cast: false });
  const r = rng(21);
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2; const s = 0.13 + r() * 0.06; add(pond, SPH, toon(i % 3 ? '#9c9a92' : '#b6b3aa'), [Math.cos(a) * 1.25, 0.06, Math.sin(a) * 1.1], { scale: [s * 1.3, s * 0.65, s] }); }
  const mud = add(W, new THREE.CircleGeometry(0.55, 32), toon('#8a6440', { outline: false }), [-1.15, 0.035, 0.9], { rot: [-Math.PI / 2, 0, 0], scale: [1.3, 0.8, 1], cast: false });
  const grill = buildGrill(W, [2.7, 0, -1.4]);
  const tent = buildTent(W, [0.2, 0, -2.7]);
  // flexible aluminium duct from the grill lid, pushed in through the tent wall
  const duct = add(W, geo.tube([[2.6, 1.12, -1.45], [2.3, 1.35, -1.7], [1.7, 1.1, -2.2], [1.25, 0.87, -2.5], [0.97, 0.8, -2.62]], 0.06, 56), toon('#c9ced3'), [0, 0, 0]);
  const gnome = buildGnome(W, [-3.6, 0, -3.85], 0.45);
  buildBush(W, [-5.9, 0, -4.0], { s: 1.0 });
  buildBush(W, [6.0, 0, -3.9], { s: 0.9, color: '#55a04b' });
  buildBush(W, [-6.2, 0, 6.2], { s: 1.1 });
  buildTree(W, [-5.4, 0, 4.2], { s: 0.85 });
  const chairs = group(W, [0.9, 0, 1.8]);
  for (const x of [-0.45, 0.45]) {
    const c = group(chairs, [x, 0, 0], Math.PI);
    add(c, rbox(0.55, 0.06, 0.5, 0.02), toon('#2f7d6d'), [0, 0.42, 0]);
    add(c, rbox(0.55, 0.6, 0.06, 0.02), toon('#2f7d6d'), [0, 0.75, -0.24], { rot: [-0.25, 0, 0] });
    for (const sx of [-0.24, 0.24]) for (const sz of [-0.2, 0.2]) add(c, geo.cyl(0.015, 0.015, 0.42), toon('#c9ced3'), [sx, 0.21, sz]);
  }
  chairs.visible = false;

  // street lamps
  const lamps = [];
  for (const [x, z] of [[-9, -5.4], [9, -5.4], [-3, -14.6], [15, -14.6], [24, -14.6], [-21, -5.4]]) {
    const l = group(W, [x, 0, z]);
    add(l, geo.cyl(0.06, 0.08, 4.2, 12), toon('#3c4148'), [0, 2.1, 0]);
    add(l, geo.cyl(0.035, 0.035, 0.9, 10), toon('#3c4148'), [0, 4.15, z > -10 ? -0.4 : 0.4], { rot: [Math.PI / 2, 0, 0] });
    const head = add(l, SPH, toon('#fff3c4', { emissive: '#ffd27a', emissiveIntensity: 0 }), [0, 4.05, z > -10 ? -0.82 : 0.82], { scale: [0.2, 0.12, 0.2] });
    lamps.push(head);
  }

  // houses across the street (fronts face +z, the yard)
  const nb = [];
  const looks = [['#e9cf76', '#5f6672'], ['#e2a59a', '#6b4a3a'], ['#a9c7b4', '#7a4a33'], ['#c6b8e3', '#4f4a68'], ['#f1e3c6', '#6c5a48'], ['#9fc3dc', '#57606b'], ['#e8b679', '#5c4033']];
  [-60, -48, -36, -24, -12, 0, 12].forEach((x, i) => {
    const hs = buildHouse(W, { pos: [x, 0, -22.3], w: 7.2, h: 4.6 + (i % 3) * 0.3, d: 6, siding: looks[i][0], roof: looks[i][1], chimney: i % 2 === 0 });
    nb.push(hs);
    add(W, rbox(1.1, 2.0, 0.1, 0.02), toon('#7b4f3a'), [x + 1.6, 1.0, -19.25]);
    buildBush(W, [x - 2.6, 0, -18.6], { s: 0.7 });
  });
  buildTree(W, [-18, 0, -16.2], { s: 1.0 });
  buildTree(W, [6, 0, -16.4], { s: 1.15, leaf: '#8fbe72' });
  buildTree(W, [62, 0, -16.2], { s: 1.05 });
  buildTree(W, [-30, 0, -16.2], { s: 0.95 });
  // houses on our side, beyond the side fences
  buildHouse(W, { pos: [-15.5, 0, 4], w: 7, h: 4.6, d: 7, siding: '#f0d0a8', roof: '#6b4a3a', rot: Math.PI / 2 });
  buildHouse(W, { pos: [16, 0, 4], w: 7, h: 4.4, d: 7, siding: '#b8d7c4', roof: '#55606b', rot: -Math.PI / 2, chimney: false });
  // hills far away
  const hill = toon('#8bc274', { outlineScale: 0.8 });
  for (const [x, z, sx, sy] of [[-40, -90, 50, 12], [20, -100, 55, 15], [70, -85, 35, 10], [-80, 40, 40, 10], [80, 50, 40, 12]]) add(W, SPH, hill, [x, 0, z], { scale: [sx, sy, 16], cast: false });

  // windows that glow at night: one emissive card per neighbour window
  const winGlow = toon('#ffe39a', { emissive: '#ffc95a', emissiveIntensity: 0, outline: false });
  for (const x of [-60, -48, -36, -24, -12, 0, 12]) for (const [dx, y] of [[-1.8, 3.3], [1.8, 3.3], [-1.8, 1.1], [1.8, 1.1]]) add(W, new THREE.PlaneGeometry(1.0, 1.3), winGlow, [x + dx, y, -19.24], { cast: false });

  return { W, gate, bell, bellLed, bellCable, house, pond, mud, grill, tent, duct, gnome, chairs, lamps, winGlow, drain };
}

// ------------------------------------------------------------------ police station
export function buildStation(parent) {
  const S = group(parent, [30, 0, -22.5]);
  const brick = toon('#b56a50'), trim = toon('#efe6d6');
  const w = 10, d = 9, h = 4.6;
  // shell: back, sides, roof, front with a window hole (x -2..+0.4, y 1.0..2.6)
  add(S, rbox(w, h, 0.25), brick, [0, h / 2, -d / 2]);
  add(S, rbox(0.25, h, d), brick, [-w / 2, h / 2, 0]);
  add(S, rbox(0.25, h, d), brick, [w / 2, h / 2, 0]);
  add(S, rbox(w + 0.6, 0.3, d + 0.6), toon('#5a5f66'), [0, h + 0.15, 0]);
  const fz = d / 2;
  add(S, rbox(3.0, h, 0.25), brick, [-3.5, h / 2, fz]);          // x -5..-2
  add(S, rbox(4.6, h, 0.25), brick, [2.7, h / 2, fz]);           // x 0.4..5
  add(S, rbox(2.4, 1.0, 0.25), brick, [-0.8, 0.5, fz]);          // under window
  add(S, rbox(2.4, h - 2.6, 0.25), brick, [-0.8, 2.6 + (h - 2.6) / 2, fz]); // above window
  add(S, rbox(2.6, 0.12, 0.4), trim, [-0.8, 0.98, fz + 0.1]);
  // door
  add(S, rbox(1.3, 2.3, 0.1), toon('#2a3a5e'), [2.8, 1.15, fz + 0.14]);
  add(S, SPH, toon('#d8b04a'), [3.25, 1.15, fz + 0.22], { scale: [0.05, 0.05, 0.05] });
  // sign + blue lamp + crime counter
  add(S, new THREE.PlaneGeometry(4.6, 0.9), new THREE.MeshToonMaterial({ map: signTexture('POLICE') }), [0, 3.75, fz + 0.14], { cast: false });
  const blueLamp = add(S, rbox(0.4, 0.5, 0.4, 0.05), toon('#2c4fd0', { emissive: '#3a6bff', emissiveIntensity: 0.2 }), [2.8, 2.7, fz + 0.35]);
  const crime = add(S, new THREE.PlaneGeometry(1.8, 1.1), new THREE.MeshBasicMaterial({ map: signTexture('CRIME: 0', { w: 512, h: 320, bg: '#111', fg: '#6dff7a', font: '700 110px Poppins', border: '#444', sub: 'SINCE SATURDAY' }) }), [-3.6, 2.0, fz + 0.14], { cast: false });
  // interior
  const I = group(S, [0, 0, 0]);
  add(I, new THREE.PlaneGeometry(w - 0.3, d - 0.3), toon('#a07850', { outline: false }), [0, 0.01, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(I, new THREE.PlaneGeometry(w - 0.3, d - 0.3), toon('#e8e1cf', { outline: false, side: THREE.DoubleSide }), [0, h - 0.02, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  add(I, new THREE.PlaneGeometry(w - 0.3, h), toon('#d9ccb0', { outline: false }), [0, h / 2, -d / 2 + 0.14], { cast: false });
  // case board with photos + strings
  const board = group(I, [-1.0, 1.9, -d / 2 + 0.2]);
  add(board, rbox(3.6, 1.8, 0.06), toon('#b88a5a'), [0, 0, 0]);
  const photos = [];
  const pr = rng(5);
  const pins = [[-1.4, 0.55], [-0.6, 0.6], [0.3, 0.5], [1.3, 0.6], [-1.3, -0.1], [-0.3, 0.0], [0.7, -0.1], [1.4, -0.2], [-0.9, -0.6], [0.2, -0.65], [1.1, -0.65]];
  for (const [x, y] of pins) {
    const c = makeCanvas(96, 120), g = c.getContext('2d');
    g.fillStyle = '#f5f2ea'; g.fillRect(0, 0, 96, 120); g.fillStyle = `hsl(${Math.floor(pr() * 360)},30%,60%)`; g.fillRect(8, 8, 80, 80);
    g.fillStyle = '#e9c3a0'; g.beginPath(); g.arc(48, 46, 20, 0, Math.PI * 2); g.fill(); g.fillStyle = '#333'; g.fillRect(14, 96, 68, 6);
    photos.push(add(board, new THREE.PlaneGeometry(0.34, 0.42), new THREE.MeshToonMaterial({ map: canvasTexture(c) }), [x, y, 0.04], { cast: false }));
  }
  // the chief's photo at the centre of the web
  const cc = makeCanvas(96, 120), cg = cc.getContext('2d');
  cg.fillStyle = '#f5f2ea'; cg.fillRect(0, 0, 96, 120); cg.fillStyle = '#7f95b8'; cg.fillRect(8, 8, 80, 80);
  cg.fillStyle = '#d9a37f'; cg.beginPath(); cg.arc(48, 50, 22, 0, Math.PI * 2); cg.fill(); cg.fillStyle = '#1e2a4a'; cg.fillRect(24, 18, 48, 16); cg.fillStyle = '#333'; cg.font = '700 15px Poppins'; cg.fillText('CHIEF', 26, 110);
  const chiefPhoto = add(board, new THREE.PlaneGeometry(0.4, 0.5), new THREE.MeshToonMaterial({ map: canvasTexture(cc) }), [0.1, 0.25, 0.05], { cast: false });
  const strings = [];
  const red = toon('#d42a2a', { outlineScale: 0.3 });
  for (const [x, y] of pins) {
    const L = Math.hypot(x - 0.1, y - 0.25);
    const s = add(board, geo.cyl(0.008, 0.008, 1, 6), red, [0, 0, 0.07], { cast: false });
    s.userData = { from: [x, y], to: [0.1, 0.25], L };
    strings.push(s);
  }
  // cabinets
  const cabinets = [];
  for (let i = 0; i < 4; i++) {
    const cab = group(I, [2.2 + i * 0.7, 0, -d / 2 + 0.55]);
    add(cab, rbox(0.62, 1.5, 0.6), toon('#8a939c'), [0, 0.75, 0]);
    const drawers = [];
    for (let j = 0; j < 3; j++) { const dr = group(cab, [0, 0.3 + j * 0.45, 0.26]); add(dr, rbox(0.55, 0.38, 0.1), toon('#9aa3ad'), [0, 0, 0.0]); add(dr, rbox(0.18, 0.04, 0.04), toon('#555'), [0, 0.08, 0.07]); drawers.push(dr); }
    cabinets.push({ cab, drawers });
  }
  // chief's desk
  const desk = group(I, [1.5, 0, 0.6]);
  add(desk, rbox(1.8, 0.08, 0.9), toon('#7a5236'), [0, 0.78, 0]);
  add(desk, rbox(0.5, 0.74, 0.8), toon('#6a452d'), [-0.6, 0.37, 0]);
  add(desk, rbox(0.5, 0.74, 0.8), toon('#6a452d'), [0.6, 0.37, 0]);
  add(desk, new THREE.PlaneGeometry(0.8, 0.22), new THREE.MeshToonMaterial({ map: signTexture('CHIEF', { w: 512, h: 140, bg: '#c9a95a', fg: '#2a2010', font: '800 100px Poppins', border: '#8a6a2a' }) }), [0, 0.92, 0.46], { rot: [-0.3, 0, 0], cast: false });
  // folders that fly from the drawers to a SOLVED pile
  const folders = [];
  for (let i = 0; i < 14; i++) folders.push(add(I, rbox(0.32, 0.03, 0.24, 0.006), toon(i % 3 ? '#e9c46a' : '#f4a261'), [0, -5, 0]));
  const solved = add(I, new THREE.PlaneGeometry(0.7, 0.25), new THREE.MeshBasicMaterial({ map: signTexture('SOLVED', { w: 512, h: 180, bg: '#ffffff', fg: '#2a9d3a', font: '800 120px Poppins', border: '#2a9d3a' }), transparent: true }), [-2.2, 1.25, 0.8], { cast: false });
  const pileBase = [-2.2, 0.8, 0.8];
  add(I, rbox(0.9, 0.78, 0.6), toon('#7a5236'), [-2.2, 0.39, 0.8]);
  const lamp = new THREE.PointLight(0xffe2b0, 0, 12, 1.2); lamp.position.set(0, 3.8, 0); I.add(lamp);
  return { S, I, w, d, h, fz, window: [S.position.x - 0.8, 1.8, S.position.z + fz], board, strings, chiefPhoto, cabinets, folders, pileBase, solved, crime, blueLamp, lamp, desk };
}

// ------------------------------------------------------------------ town hall
export function buildTownHall(parent) {
  const T = group(parent, [48, 0, -24.5]);
  const stone = toon('#e9e1cf'), roof = toon('#8a8f99');
  add(T, rbox(12, 6, 6), stone, [0, 3, -1.0]);
  add(T, rbox(13, 0.4, 7.2), stone, [0, 0.2, 0]);
  add(T, rbox(12.4, 0.4, 6.8), stone, [0, 0.55, 0.1]);
  for (let i = 0; i < 6; i++) add(T, geo.cyl(0.28, 0.32, 5.2, 20), stone, [-5 + i * 2, 3.3, 2.4]);
  const tri = new THREE.Shape(); tri.moveTo(-6.6, 0); tri.lineTo(6.6, 0); tri.lineTo(0, 2.2); tri.closePath();
  const pg = new THREE.ExtrudeGeometry(tri, { depth: 7.2, bevelEnabled: false }); pg.translate(0, 0, -3.6);
  add(T, pg, roof, [0, 6.0, 0]);
  add(T, rbox(13.4, 0.35, 7.4), stone, [0, 6.0, 0]);
  add(T, new THREE.PlaneGeometry(4.0, 0.62), new THREE.MeshToonMaterial({ map: signTexture('TOWN HALL', { bg: '#e9e1cf', fg: '#5a4a32', border: null }) }), [0, 5.45, 3.0], { cast: false });
  // podium, mic, banner
  const pod = group(T, [0, 0.75, 4.4]);
  add(pod, rbox(0.9, 1.15, 0.6), toon('#6a452d'), [0, 0.58, 0]);
  add(pod, geo.cyl(0.012, 0.012, 0.4), toon('#333'), [0, 1.3, 0.1], { rot: [0.4, 0, 0] });
  add(pod, SPH, toon('#222'), [0, 1.5, 0.18], { scale: [0.04, 0.05, 0.04] });
  add(pod, new THREE.PlaneGeometry(0.8, 0.3), new THREE.MeshToonMaterial({ map: signTexture('MAYOR', { w: 512, h: 180, bg: '#1e3a7a', fg: '#f4d35e', font: '800 120px Poppins' }) }), [0, 0.8, 0.31], { cast: false });
  add(T, new THREE.PlaneGeometry(3.4, 0.68), new THREE.MeshToonMaterial({ map: signTexture('RE-ELECT THE MAYOR!', { bg: '#c8102e', fg: '#ffffff', font: '800 110px Poppins' }), side: THREE.DoubleSide }), [0, 3.55, 2.75], { cast: false });
  return { T, pod };
}

// ------------------------------------------------------------------ 221B Baker Street
function wallpaper() {
  const c = makeCanvas(256, 256), g = c.getContext('2d');
  g.fillStyle = '#6f2f2f'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = 'rgba(235,190,120,0.35)'; g.lineWidth = 3;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(i * 64 + 32, 0); for (let y = 0; y <= 256; y += 16) g.lineTo(i * 64 + 32 + Math.sin(y / 20) * 10, y); g.stroke(); }
  g.fillStyle = 'rgba(235,190,120,0.35)';
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(i * 64 + (j % 2) * 32, j * 64 + 32, 6, 0, Math.PI * 2); g.fill(); }
  return canvasTexture(c, { repeat: [5, 2] });
}

// the outline of a wall with a doorway notched out of its foot (no holes: earcut stays simple)
function wallWithDoor(w, h, d0, d1, dh) {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0); sh.lineTo(d0, 0); sh.lineTo(d0, dh); sh.lineTo(d1, dh); sh.lineTo(d1, 0);
  sh.lineTo(w / 2, 0); sh.lineTo(w / 2, h); sh.lineTo(-w / 2, h); sh.closePath();
  return new THREE.ShapeGeometry(sh);
}

export function buildBakerStreet(parent) {
  const B = group(parent, [300, 0, 0]);
  const wpMat = toon('#ffffff', { map: wallpaper(), outline: false });
  add(B, new THREE.PlaneGeometry(9, 7), toon('#5a3b28', { map: canvasTexture(woodTexture(8, '#6a4630'), { repeat: [6, 2] }), outline: false }), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(B, new THREE.PlaneGeometry(5, 3.2), toon('#7a2e2e', { outline: false }), [0.2, 0.01, 0.4], { rot: [-Math.PI / 2, 0, 0], cast: false }); // rug
  add(B, new THREE.PlaneGeometry(9, 3.6), wpMat, [0, 1.8, -3.5], { cast: false });
  add(B, new THREE.PlaneGeometry(7, 3.6), wpMat, [-4.5, 1.8, 0], { rot: [0, Math.PI / 2, 0], cast: false });
  // right wall: the back door out to the yard is cut into it (z 1.75..2.75, 2.15 high)
  const wpDoor = wallpaper(); wpDoor.repeat.set(5 / 7, 2 / 3.6);
  add(B, wallWithDoor(7, 3.6, 1.75, 2.75, 2.15), toon('#ffffff', { map: wpDoor, outline: false }), [4.5, 0, 0], { rot: [0, -Math.PI / 2, 0], cast: false });
  add(B, new THREE.PlaneGeometry(9, 10.5), toon('#d8c8a8', { outline: false, side: THREE.DoubleSide }), [0, 3.6, 1.75], { rot: [Math.PI / 2, 0, 0], cast: false });   // runs on over the camera's head, under the house
  add(B, rbox(9, 0.2, 0.08), toon('#3a2618'), [0, 0.1, -3.46]);
  // fireplace on the back wall
  const fp = group(B, [-1.6, 0, -3.35]);
  add(fp, rbox(2.0, 1.3, 0.4), toon('#e9e1cf'), [0, 0.65, 0]);
  add(fp, rbox(1.1, 0.8, 0.42), toon('#1a1210'), [0, 0.45, 0.02]);
  add(fp, rbox(2.3, 0.1, 0.5), toon('#e9e1cf'), [0, 1.35, 0.02]);
  const fire = [];
  for (let i = 0; i < 5; i++) fire.push(add(fp, SPH, toon('#ffb23e', { emissive: '#ff7a1a', emissiveIntensity: 1.1, outlineScale: 0.5 }), [-0.3 + i * 0.15, 0.25, 0.1], { scale: [0.1, 0.16, 0.08], cast: false }));
  // "V.R." in bullet holes above the mantel
  const vr = makeCanvas(256, 128), vg = vr.getContext('2d');
  vg.fillStyle = '#1a1210';
  const dots = [[20, 20], [30, 45], [40, 70], [50, 95], [60, 70], [70, 45], [80, 20], [120, 20], [120, 45], [120, 70], [120, 95], [135, 20], [150, 25], [155, 45], [140, 55], [150, 75], [160, 95], [180, 95]];
  for (const [x, y] of dots) { vg.beginPath(); vg.arc(x + 20, y + 10, 5, 0, Math.PI * 2); vg.fill(); }
  add(fp, new THREE.PlaneGeometry(1.0, 0.5), new THREE.MeshBasicMaterial({ map: canvasTexture(vr), transparent: true }), [0, 2.0, -0.18], { cast: false });
  // window with fog outside (right wall)
  const win = group(B, [4.45, 1.8, -0.8], -Math.PI / 2);
  add(win, rbox(1.6, 2.0, 0.08), toon('#3a2618'), [0, 0, 0]);
  const fogPane = add(win, new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshBasicMaterial({ color: '#d8c890', fog: false }), [0, 0, 0.05], { cast: false });
  add(win, rbox(0.06, 1.8, 0.06), toon('#3a2618'), [0, 0, 0.08]);
  add(win, rbox(1.4, 0.06, 0.06), toon('#3a2618'), [0, 0, 0.08]);
  // the doorway: painted reveals through the thickness of the wall, and the door itself (hinged on its far side, opens out)
  const trim = toon('#e9e1cf');
  add(B, new THREE.BoxGeometry(0.27, 2.15, 0.04), trim, [4.625, 1.075, 1.73]);
  add(B, new THREE.BoxGeometry(0.27, 2.15, 0.04), trim, [4.625, 1.075, 2.77]);
  add(B, new THREE.BoxGeometry(0.27, 0.04, 1.08), trim, [4.625, 2.17, 2.25]);
  const door = group(B, [4.7, 0, 2.735]);
  const doorM = toon('#2f4f3a');
  add(door, rbox(0.05, 2.12, 0.95, 0.01), doorM, [0, 1.07, -0.48]);
  for (const sx of [-1, 1]) {
    for (const [y, h] of [[0.55, 0.7], [1.5, 0.85]]) add(door, rbox(0.012, h, 0.66, 0.004), toon('#284536'), [sx * 0.028, y, -0.48]);
    add(door, SPH, toon('#c9a03c'), [sx * 0.045, 1.0, -0.86], { scale: [0.03, 0.03, 0.03] });
  }
  // armchairs + violin
  const chair = (x, z, ry, col) => {
    const c = group(B, [x, 0, z], ry);
    add(c, rbox(0.9, 0.45, 0.85, 0.08), toon(col), [0, 0.32, 0]);
    add(c, rbox(0.9, 0.9, 0.22, 0.08), toon(col), [0, 0.85, -0.36]);
    for (const s of [-1, 1]) add(c, rbox(0.18, 0.35, 0.8, 0.06), toon(col), [s * 0.43, 0.62, 0]);
    return c;
  };
  chair(-3.2, -1.4, 0.7, '#7a3b2b');
  const chairR = chair(-0.2, -2.4, 0.1, '#2f4f3a');
  const violin = group(chairR, [0.1, 0.58, 0.05], 0);
  add(violin, SPH, toon('#a4521f'), [0, 0, 0], { scale: [0.14, 0.03, 0.22] });
  add(violin, rbox(0.04, 0.02, 0.3), toon('#2a1a10'), [0, 0.02, 0.32]);
  // the table, with chemistry on it
  const table = group(B, [1.2, 0, 0.2]);
  add(table, geo.cyl(0.85, 0.85, 0.07, 40), toon('#6a4630'), [0, 0.82, 0]);
  add(table, geo.cyl(0.09, 0.14, 0.8, 16), toon('#5a3b28'), [0, 0.41, 0]);
  add(table, geo.cyl(0.4, 0.4, 0.05, 24), toon('#5a3b28'), [0, 0.03, 0]);
  for (const [x, z, h, c] of [[-0.3, -0.2, 0.22, '#7fbf9a'], [-0.1, -0.35, 0.16, '#d98c5f'], [0.25, -0.15, 0.26, '#9db6d9']]) {
    add(table, geo.cyl(0.035, 0.05, h, 16), toon(c), [x, 0.86 + h / 2, z]);
  }
  add(table, rbox(0.3, 0.05, 0.22, 0.01), toon('#8a2f2a'), [0.2, 0.88, 0.3], { rot: [0, 0.4, 0] });
  const lampL = new THREE.PointLight(0xffc27a, 0, 9, 1.3); lampL.position.set(-1.6, 1.0, -2.6); B.add(lampL);
  const lampT = new THREE.PointLight(0xffd8a0, 0, 7, 1.2); lampT.position.set(1.4, 2.6, 1.4); B.add(lampT);
  // gas lamp on the wall
  add(B, SPH, toon('#fff0c0', { emissive: '#ffc060', emissiveIntensity: 1 }), [3.0, 2.3, -3.4], { scale: [0.12, 0.16, 0.12], cast: false });
  return { B, fire, table, door, lampL, lampT, fogPane, origin: [300, 0, 0] };
}

// ---------------------------------------------------------------- London: the yard behind 221B, built just like yours
function brickCanvas(base, seed = 3, { windows = null, lit = 0.25 } = {}) {
  // 8 bricks x 16 courses per tile; optional painted sash windows for the far terraces
  const c = makeCanvas(256, 256), g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = '#a89a80'; g.fillRect(0, 0, 256, 256);
  const col = new THREE.Color(base);
  for (let row = 0; row < 16; row++) {
    const off = (row % 2) * 16;
    for (let x = -32; x < 256 + 32; x += 32) {
      const k = 0.82 + r() * 0.3;
      g.fillStyle = '#' + col.clone().multiplyScalar(k).getHexString();
      g.fillRect(x + off + 1.5, row * 16 + 1.5, 29, 13);
    }
  }
  if (windows) for (const [x, y, w, h] of windows) {
    g.fillStyle = '#efe6d2'; g.fillRect(x - 4, y - 4, w + 8, h + 8);
    g.fillStyle = r() < lit ? '#f2c873' : '#39424c'; g.fillRect(x, y, w, h);
    g.fillStyle = '#efe6d2'; g.fillRect(x, y + h / 2 - 2, w, 4); g.fillRect(x + w / 2 - 2, y, 4, h);
  }
  return c;
}

const PLANT_GREENS = ['#3f8f4a', '#2f7a3f', '#5aa452', '#4b9a5c', '#6fae4e'];
const POT_COLS = ['#c2673f', '#b85c3a', '#e2dccd', '#3f6f8f', '#c9a03c'];
// a potted houseplant, origin at the foot of the pot
export function buildPlant(parent, pos, kind, s = 1, seed = 1) {
  const g = group(parent, pos, seed * 1.7); g.scale.setScalar(s);
  const r = rng(seed + 17);
  const pot = toon(POT_COLS[seed % POT_COLS.length]);
  add(g, geo.cyl(0.105, 0.075, 0.19, 18), pot, [0, 0.095, 0]);
  add(g, geo.cyl(0.12, 0.12, 0.04, 18), pot, [0, 0.19, 0]);
  add(g, geo.cyl(0.098, 0.098, 0.012, 18), toon('#4a3626'), [0, 0.206, 0], { cast: false });
  const leaf = toon(PLANT_GREENS[(seed * 3) % PLANT_GREENS.length]);
  const leaf2 = toon(PLANT_GREENS[(seed * 3 + 2) % PLANT_GREENS.length]);
  const stemM = toon('#4f7a3a');
  const blade = (a, tilt, len, w, m, y0 = 0.2) => {   // a leaf from the soil, swung out by `tilt` (rad from vertical)
    const j = group(g, [0, y0, 0], a);
    const k = new THREE.Group(); k.rotation.x = tilt; j.add(k);
    add(k, SPH, m, [0, len / 2, 0], { scale: [w, len / 2, w * 0.28] });
  };
  if (kind === 'fern') {
    for (let i = 0; i < 11; i++) blade(i / 11 * Math.PI * 2 + r() * 0.3, 0.75 + r() * 0.5, 0.34 + r() * 0.1, 0.045, i % 2 ? leaf : leaf2);
    for (let i = 0; i < 5; i++) blade(i / 5 * Math.PI * 2 + 0.4, 0.25 + r() * 0.2, 0.3, 0.04, leaf);
  } else if (kind === 'snake') {
    for (let i = 0; i < 7; i++) blade(i / 7 * Math.PI * 2, 0.08 + r() * 0.16, 0.45 + r() * 0.25, 0.04, i % 2 ? toon('#4f8a3c') : toon('#7aa64a'));
  } else if (kind === 'monstera') {
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2 + r() * 0.4, len = 0.32 + r() * 0.12, tilt = 0.45 + r() * 0.35;
      const j = group(g, [0, 0.2, 0], a); const k = new THREE.Group(); k.rotation.x = tilt; j.add(k);
      add(k, geo.cyl(0.008, 0.01, len, 6), stemM, [0, len / 2, 0]);
      add(k, SPH, i % 2 ? leaf : leaf2, [0, len + 0.05, 0.05], { scale: [0.13, 0.11, 0.018], rot: [-0.9, 0, 0] });
    }
  } else if (kind === 'palm') {
    add(g, geo.cyl(0.018, 0.024, 0.32, 8), stemM, [0, 0.36, 0]);
    for (let i = 0; i < 7; i++) { const j = group(g, [0, 0.5, 0], i / 7 * Math.PI * 2 + r() * 0.3); const k = new THREE.Group(); k.rotation.x = 1.0 + r() * 0.35; j.add(k); add(k, SPH, i % 2 ? leaf : leaf2, [0, 0.2, 0], { scale: [0.05, 0.22, 0.012] }); }
  } else {
    for (const [x, y, z, rr] of [[0, 0.36, 0, 0.17], [0.1, 0.3, 0.06, 0.12], [-0.1, 0.31, -0.04, 0.13], [0.02, 0.46, -0.05, 0.11]]) add(g, SPH, rr > 0.15 ? leaf : leaf2, [x, y, z], { scale: [rr, rr * 0.9, rr] });
  }
  return g;
}

export function buildLondon(parent, { tent: TP = [309, 0, -0.5], pond: PP = [312.6, 0, 1.4], grillAt: GP = [314.3, 0, -1.6], chairsAt: CP = [311.4, 0, 2.7] } = {}) {
  const L = group(parent, [0, 0, 0]); L.name = 'london';
  const X0 = 304.75, X1 = 315.6, Z1 = 5.5;   // the yard: from the back wall of 221B to the far fence, side fences at z = ±5.5
  // ground: lawn in the yard, sooty dirt beyond
  add(L, new THREE.PlaneGeometry(60, 110), toon('#5f5a49', { outline: false }), [X0 + 30, -0.004, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  const grass = canvasTexture(grassTexture(5), { repeat: [3.2, 3.2], aniso: 16 });
  add(L, new THREE.PlaneGeometry(X1 - X0, Z1 * 2), toon('#ffffff', { map: grass, outline: false }), [(X0 + X1) / 2, 0.002, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });

  // the back of 221B: brick, with the room's window and the back door (z 1.75..2.75)
  const bc = brickCanvas('#8f7552', 4);
  const brickMap = (w, h) => canvasTexture(bc, { repeat: [w / 2.4, h / 1.6] });
  const fMap = canvasTexture(bc, { repeat: [1 / 2.4, 1 / 1.6] });
  add(L, wallWithDoor(14, 10.5, -2.75, -1.75, 2.15), toon('#ffffff', { map: fMap }), [X0, 0, 0], { rot: [0, Math.PI / 2, 0] });
  add(L, rbox(8.7, 6.8, 14, 0.02), toon('#ffffff', { map: brickMap(14, 6.8) }), [X0 - 4.37, 7.1, 0]);   // the house above the sitting room
  const trimL = toon('#efe6d2');
  for (const z of [1.68, 2.82]) add(L, rbox(0.1, 2.3, 0.13, 0.015), trimL, [X0 + 0.04, 1.15, z]);
  add(L, rbox(0.12, 0.14, 1.3, 0.015), trimL, [X0 + 0.05, 2.24, 2.25]);
  add(L, rbox(0.55, 0.14, 1.4, 0.02), toon('#a8a298'), [X0 + 0.27, 0.07, 2.25]);   // stone step
  const sash = (y, z, lit) => {
    add(L, rbox(0.1, 1.75, 1.15, 0.015), trimL, [X0 + 0.04, y, z]);
    add(L, new THREE.PlaneGeometry(0.95, 1.55), new THREE.MeshBasicMaterial({ color: lit ? '#f4cf86' : '#3c4650' }), [X0 + 0.1, y, z], { rot: [0, Math.PI / 2, 0], cast: false });
    add(L, rbox(0.05, 0.05, 0.95, 0.01), trimL, [X0 + 0.12, y, z]);
    add(L, rbox(0.05, 1.55, 0.05, 0.01), trimL, [X0 + 0.12, y, z]);
    add(L, rbox(0.22, 0.08, 1.3, 0.015), trimL, [X0 + 0.1, y - 0.86, z]);
  };
  sash(1.8, -0.8, true);   // the sitting room
  for (const [y, z, lit] of [[5.2, -4.2, false], [5.2, -0.8, true], [5.2, 2.6, false], [8.3, -4.2, false], [8.3, -0.8, false], [8.3, 2.6, true]]) sash(y, z, lit);
  add(L, geo.cyl(0.05, 0.05, 10.4, 10), toon('#3a3d42'), [X0 + 0.12, 5.2, 4.9]);   // drainpipe
  add(L, rbox(0.5, 0.35, 14.2, 0.02), toon('#e2d8c2'), [X0 - 0.05, 10.55, 0]);   // cornice

  // chimney pots: where the soot comes from
  const chimneys = [];
  const stack = (x, y, z, n, col = '#7a5a40') => {
    add(L, rbox(0.75, 1.5, 0.5 + n * 0.36, 0.02), toon(col), [x, y + 0.75, z]);
    add(L, rbox(0.85, 0.12, 0.6 + n * 0.36, 0.02), toon('#5e4632'), [x, y + 1.52, z]);
    for (let i = 0; i < n; i++) { const pz = z + (i - (n - 1) / 2) * 0.36; add(L, geo.cyl(0.09, 0.11, 0.42, 10), toon('#b8643e'), [x, y + 1.79, pz]); chimneys.push([x, y + 2.05, pz]); }
  };
  stack(X0 - 1.2, 10.5, -4.6, 4); stack(X0 - 1.2, 10.5, 4.2, 3);

  // the terraces all round: neighbours' backs, soot-dark, lost in the fog
  const looks = ['#8a5a44', '#7d6a50', '#94704c', '#6f5545', '#9a7a58'];
  const terrace = (xFace, dir, z0, z1, seed) => {
    const r = rng(seed); let z = z0;
    while (z < z1) {
      const w = 4.6 + r() * 1.6, h = 9.2 + r() * 2.8, d = 8;
      const wins = []; for (let fl = 0; fl < 3; fl++) for (let c = 0; c < 2; c++) wins.push([40 + c * 120, 30 + fl * 78, 44, 52]);
      const tex = canvasTexture(brickCanvas(looks[Math.floor(r() * looks.length)], seed + z, { windows: wins }), { repeat: [1, 1] });
      const cx = xFace - dir * d / 2, cz = z + w / 2;
      const m = add(L, rbox(d, h, w, 0.02), toon('#ffffff', { map: tex }), [cx, h / 2, cz], { cast: false });
      m.rotation.y = dir > 0 ? Math.PI / 2 : -Math.PI / 2; m.scale.set(1, 1, 1); m.geometry = rbox(w, h, d, 0.02);
      add(L, rbox(d + 0.3, 0.3, w + 0.05, 0.02), toon('#4a4038'), [cx, h + 0.15, cz], { cast: false });
      if (r() < 0.8) stack(cx + dir * (r() - 0.5) * 2, h, cz + (r() - 0.5) * 1.5, 2 + Math.floor(r() * 3), looks[Math.floor(r() * looks.length)]);
      z += w + 0.05;
    }
  };
  terrace(X0, 1, -42, -7.05, 31); terrace(X0, 1, 7.05, 42, 37);     // our side of the street, either side of 221B
  terrace(X1 + 7.5, -1, -42, 42, 41);                              // the backs across the yards
  // side walls between the gardens (the yards next door)
  for (const z of [-Z1 - 7.5, Z1 + 7.5]) add(L, rbox(X1 + 7.4 - X0, 1.9, 0.25, 0.02), toon('#ffffff', { map: brickMap(10, 1.9) }), [(X0 + X1 + 7.4) / 2, 0.95, z]);

  // the yard, just like yours: fences, tent, grill, pond, gnome, chairs, bushes (each pops in on its own)
  const pops = [];
  const fenceF = group(L, [X1, 0, 0], -Math.PI / 2); buildFence(fenceF, { z: 0, x0: -Z1, x1: Z1, seed: 6 });
  const fenceN = group(L, [0, 0, -Z1]); buildFence(fenceN, { z: 0, x0: X0 + 0.05, x1: X1, seed: 7 });
  const fenceS = group(L, [0, 0, Z1], Math.PI); buildFence(fenceS, { z: 0, x0: -X1, x1: -X0 - 0.05, seed: 8 });
  const fences = [fenceF, fenceN, fenceS].map((f) => f.children[0]);
  const tent = buildTent(L, TP, 0);
  tent.roll.visible = true;
  const grill = buildGrill(L, GP);
  const pond = group(L, PP);
  add(pond, new THREE.CircleGeometry(1.0, 48), toon('#5f7f86', { outline: false }), [0, 0.045, 0], { rot: [-Math.PI / 2, 0, 0], scale: [1.15, 1, 1], cast: false });
  add(pond, new THREE.CircleGeometry(0.7, 48), toon('#7a9aa0', { outline: false }), [0.1, 0.05, 0.1], { rot: [-Math.PI / 2, 0, 0], scale: [1.2, 1, 1], cast: false });
  const r = rng(23);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const ss = 0.12 + r() * 0.06; add(pond, SPH, toon(i % 3 ? '#8c8a82' : '#a6a39a'), [Math.cos(a) * 1.2, 0.06, Math.sin(a) * 1.05], { scale: [ss * 1.3, ss * 0.65, ss] }); }
  const gnome = buildGnome(L, [PP[0] + 1.3, 0, PP[2] + 1.2], -0.6);
  const chairs = group(L, CP);
  for (const x of [-0.45, 0.45]) {
    const c = group(chairs, [x, 0, 0], Math.PI);
    add(c, rbox(0.55, 0.06, 0.5, 0.02), toon('#2f7d6d'), [0, 0.42, 0]);
    add(c, rbox(0.55, 0.6, 0.06, 0.02), toon('#2f7d6d'), [0, 0.75, -0.24], { rot: [-0.25, 0, 0] });
    for (const sx of [-0.24, 0.24]) for (const sz of [-0.2, 0.2]) add(c, geo.cyl(0.015, 0.015, 0.42), toon('#c9ced3'), [sx, 0.21, sz]);
  }
  const bushes = [buildBush(L, [X0 + 0.9, 0, -Z1 + 0.75], { s: 0.9 }), buildBush(L, [X1 - 0.8, 0, -Z1 + 0.8], { s: 1.0, color: '#55a04b' }), buildBush(L, [X1 - 0.75, 0, Z1 - 0.7], { s: 0.85 })];
  pops.push({ o: pond, at: PP }, { o: tent.g, at: TP }, { o: grill.g, at: GP }, { o: gnome, at: [PP[0] + 1.3, 0, PP[2] + 1.2] }, { o: chairs, at: CP });
  bushes.forEach((b) => pops.push({ o: b, at: b.position.toArray() }));

  // houseplants for the tent: clean air, the Victorian way. Tent-local [x, z, kind, scale]
  const PL = [[-0.5, -0.68, 'palm', 1.15], [0.05, -0.86, 'snake', 1.1], [0.55, -0.66, 'monstera', 1.1], [-0.86, -0.3, 'fern', 1.0], [0.88, -0.28, 'fern', 1.0],
    [-0.92, 0.2, 'monstera', 0.9], [0.92, 0.22, 'snake', 0.95], [-0.72, 0.62, 'fern', 0.85], [0.74, 0.6, 'bush', 0.9], [-0.52, 0.93, 'snake', 0.7], [0.52, 0.93, 'fern', 0.72],
    [-0.95, 1.45, 'monstera', 1.0], [1.3, 1.0, 'palm', 0.95], [-1.4, 0.9, 'fern', 1.05]];
  const plants = PL.map(([x, z, k, sc], i) => ({ o: buildPlant(L, [TP[0] + x, 0, TP[2] + z], k, sc, i + 3), at: [TP[0] + x, 0, TP[2] + z] }));
  const tentLight = new THREE.PointLight(0xe9ffe6, 0, 3.2, 1.4); tentLight.position.set(TP[0], 1.05, TP[2] - 0.15); L.add(tentLight);
  return { L, fences, pops, tent, grill, pond, plants, chimneys, tentLight, X0, X1, Z1 };
}

export function iconTexture(kind) {
  const c = makeCanvas(256, 256), g = c.getContext('2d');
  const ink = '#2a1d17';
  g.lineJoin = 'round'; g.lineCap = 'round';
  const outline = (fill, path) => { g.fillStyle = fill; g.strokeStyle = ink; g.lineWidth = 10; path(); g.fill(); g.stroke(); };
  if (kind === 'heart') outline('#ef476f', () => { g.beginPath(); g.moveTo(128, 210); g.bezierCurveTo(10, 130, 40, 30, 128, 80); g.bezierCurveTo(216, 30, 246, 130, 128, 210); g.closePath(); });
  if (kind === 'anchor') {
    g.strokeStyle = ink; g.lineWidth = 34; g.beginPath(); g.moveTo(128, 50); g.lineTo(128, 210); g.moveTo(60, 160); g.quadraticCurveTo(128, 250, 196, 160); g.moveTo(80, 90); g.lineTo(176, 90); g.stroke();
    g.strokeStyle = '#2f6f8f'; g.lineWidth = 18; g.stroke(); g.beginPath(); g.arc(128, 42, 22, 0, Math.PI * 2); g.strokeStyle = ink; g.lineWidth = 30; g.stroke(); g.strokeStyle = '#2f6f8f'; g.lineWidth = 14; g.stroke();
  }
  if (kind === 'sparkle') outline('#fff6c8', () => { g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, r = i % 2 ? 36 : 110; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } g.closePath(); });
  if (kind === 'rumble') { g.strokeStyle = ink; g.lineWidth = 12; for (const y of [70, 128, 186]) { g.beginPath(); g.moveTo(30, y); for (let x = 30; x <= 226; x += 28) g.lineTo(x + 14, y + (((x / 28) | 0) % 2 ? -16 : 16)); g.stroke(); } }
  if (kind === 'wave') { g.strokeStyle = '#ffffff'; g.lineWidth = 16; for (const r of [40, 80, 120]) { g.beginPath(); g.arc(30, 128, r, -0.7, 0.7); g.stroke(); } }
  if (kind === 'bubble') { // thought bubble with a smoky London
    g.fillStyle = '#fff'; g.strokeStyle = ink; g.lineWidth = 8;
    g.beginPath(); g.ellipse(128, 110, 118, 96, 0, 0, Math.PI * 2); g.fill(); g.stroke();
    g.save(); g.beginPath(); g.ellipse(128, 110, 110, 88, 0, 0, Math.PI * 2); g.clip();
    const grd = g.createLinearGradient(0, 20, 0, 200); grd.addColorStop(0, '#8c7f5a'); grd.addColorStop(1, '#cbb98a'); g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#3b3428';
    g.fillRect(150, 60, 26, 130); g.beginPath(); g.moveTo(150, 60); g.lineTo(163, 30); g.lineTo(176, 60); g.fill(); // Big Ben
    g.fillStyle = '#f2e6b8'; g.beginPath(); g.arc(163, 80, 8, 0, Math.PI * 2); g.fill(); g.fillStyle = '#3b3428';
    g.beginPath(); g.arc(80, 140, 34, Math.PI, 0); g.fill(); g.fillRect(46, 140, 68, 60); g.fillRect(76, 90, 8, 18); // St Paul's
    for (const [x, w, h] of [[10, 30, 70], [120, 24, 60], [190, 40, 80], [220, 30, 50]]) g.fillRect(x, 200 - h, w, h);
    for (const [x, y, r] of [[60, 60, 26], [110, 50, 30], [200, 70, 28], [40, 100, 22]]) { g.fillStyle = 'rgba(70,64,50,0.55)'; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }
  if (kind === 'x3' || kind === 'x4') { g.font = '800 150px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.strokeStyle = ink; g.strokeText(kind === 'x3' ? '×3' : '×4', 128, 138); g.fillStyle = '#ffffff'; g.fillText(kind === 'x3' ? '×3' : '×4', 128, 138); }
  if (kind === 'q') { g.font = '800 200px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.strokeStyle = ink; g.strokeText('?', 128, 138); g.fillStyle = '#ffd166'; g.fillText('?', 128, 138); }
  if (kind === 'bang') { g.font = '800 200px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 22; g.strokeStyle = ink; g.strokeText('!', 128, 138); g.fillStyle = '#ef476f'; g.fillText('!', 128, 138); }
  if (kind === 'ring') { g.strokeStyle = ink; g.lineWidth = 34; g.beginPath(); g.arc(128, 140, 70, 0, Math.PI * 2); g.stroke(); g.strokeStyle = '#f2c94c'; g.lineWidth = 20; g.stroke(); g.fillStyle = '#bfe9ff'; g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(128, 50); g.lineTo(100, 78); g.lineTo(128, 96); g.lineTo(156, 78); g.closePath(); g.fill(); g.stroke(); }
  return canvasTexture(c);
}

export function makeIcon(parent, kind, size = 0.35) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: iconTexture(kind), transparent: true, depthWrite: false, fog: false }));
  m.material.userData.outlineParameters = { visible: false };
  m.renderOrder = 5; m.visible = false; parent.add(m);
  return m;
}
