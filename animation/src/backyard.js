// The suburban backyard set: grass, wooden fence, houses, hills, trees, sky.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, flat, rng, canvasTexture, grassTexture, woodTexture, sidingTexture, makeCanvas } from './toon.js';

const rbox = (w, h, d, r = 0.012) => new RoundedBoxGeometry(w, h, d, 2, r);
const sph = new THREE.SphereGeometry(1, 32, 24);

function add(parent, geometry, material, pos, { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scale);
  m.castShadow = cast; m.receiveShadow = receive;
  parent.add(m);
  return m;
}

// ---------------------------------------------------------------- sky
export function skyTexture(w, h, { sun = [0.1, 0.035], clouds = [[0.42, 0.05, 1.0], [0.88, 0.11, 0.8]] } = {}) {
  const c = makeCanvas(w, h); const g = c.getContext('2d'); const u = w / 1080;
  const grd = g.createLinearGradient(0, 0, 0, h * 0.6);
  grd.addColorStop(0, '#86c4ec'); grd.addColorStop(1, '#cfe9f7');
  g.fillStyle = grd; g.fillRect(0, 0, w, h);
  // sun with soft halo rings
  const [sx, sy] = [sun[0] * w, sun[1] * h];
  for (const [r, a] of [[260, 0.18], [200, 0.28], [150, 0.5]]) { g.fillStyle = `rgba(255,255,250,${a})`; g.beginPath(); g.arc(sx, sy, r * u, 0, Math.PI * 2); g.fill(); }
  g.fillStyle = '#f7c531'; g.beginPath(); g.arc(sx, sy, 105 * u, 0, Math.PI * 2); g.fill();
  // puffy outlined clouds
  for (const [cx, cy, s] of clouds) {
    const puffs = [[0, 0, 70], [70, -28, 82], [150, -8, 74], [210, 14, 54], [-60, 16, 52], [100, 22, 64]];
    const draw = (fill, grow, dy = 0) => {
      g.fillStyle = fill; g.beginPath();
      for (const [dx, dyy, r] of puffs) { g.moveTo(cx * w + dx * u * s + (r + grow) * u * s, cy * h + (dyy + dy) * u * s); g.arc(cx * w + dx * u * s, cy * h + (dyy + dy) * u * s, (r + grow) * u * s, 0, Math.PI * 2); }
      g.fill();
    };
    draw('rgba(90,110,130,0.55)', 4);
    draw('#e6eef4', 0);
    draw('#ffffff', -6, -8);
  }
  return canvasTexture(c, { repeat: [1, 1] });
}

// ---------------------------------------------------------------- fence
export function buildFence(parent, { z = -4.5, x0 = -14, x1 = 14, height = 1.85, seed = 5 } = {}) {
  const r = rng(seed);
  const woodMap = canvasTexture(woodTexture(3), { repeat: [1, 1] });
  const plankMat = toon('#ffffff', { map: woodMap });
  const railMat = toon('#e6c4a0', { map: woodMap });
  const postMat = toon('#f2d6b6', { map: woodMap });
  const g = new THREE.Group(); g.name = 'fence'; parent.add(g);
  const pw = 0.15, gap = 0.014;
  const plankGeo = rbox(pw, height, 0.025, 0.008);
  for (let x = x0; x < x1; x += pw + gap) {
    const h = height + (r() - 0.5) * 0.03;
    const m = add(g, plankGeo, plankMat, [x, h / 2, z]);
    m.scale.y = h / height;
  }
  const railGeo = rbox(x1 - x0, 0.09, 0.04, 0.01);
  for (const y of [0.42, height - 0.32]) add(g, railGeo, railMat, [(x0 + x1) / 2, y, z + 0.035]);
  const postGeo = rbox(0.11, height + 0.12, 0.11, 0.015);
  const capGeo = new THREE.ConeGeometry(0.09, 0.09, 4, 1); capGeo.rotateY(Math.PI / 4);
  for (let x = x0 + 1.2; x < x1; x += 2.6) {
    add(g, postGeo, postMat, [x, (height + 0.12) / 2, z + 0.06]);
    add(g, capGeo, postMat, [x, height + 0.12 + 0.045, z + 0.06]);
  }
  return g;
}

// ---------------------------------------------------------------- houses
export function buildHouse(parent, { pos = [0, 0, -12], w = 7, h = 5, d = 6, siding = '#b1cbb8', roof = '#7a4a33', trim = '#f4f1ea', chimney = true, rot = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rot; parent.add(g);
  const sMap = canvasTexture(sidingTexture(siding), { repeat: [w / 2.2, h / 2.2] });
  add(g, rbox(w, h, d, 0.03), toon('#ffffff', { map: sMap }), [0, h / 2, 0]);
  // gable roof
  const ov = 0.35, rh = w * 0.36;
  const tri = new THREE.Shape(); tri.moveTo(-w / 2 - ov, 0); tri.lineTo(w / 2 + ov, 0); tri.lineTo(0, rh); tri.closePath();
  const roofGeo = new THREE.ExtrudeGeometry(tri, { depth: d + ov * 2, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
  roofGeo.translate(0, 0, -(d + ov * 2) / 2);
  add(g, roofGeo, toon(roof), [0, h, 0]);
  // gable face under the roof (same siding)
  const gable = new THREE.Shape(); gable.moveTo(-w / 2, 0); gable.lineTo(w / 2, 0); gable.lineTo(0, rh * 0.94); gable.closePath();
  add(g, new THREE.ExtrudeGeometry(gable, { depth: 0.05, bevelEnabled: false }), toon('#ffffff', { map: sMap }), [0, h, d / 2 - 0.02]);
  if (chimney) {
    add(g, rbox(0.7, 2.6, 0.7, 0.02), toon('#a54f3b'), [w * 0.26, h + rh * 0.55, -d * 0.15]);
    add(g, rbox(0.84, 0.16, 0.84, 0.02), toon('#8c3f2f'), [w * 0.26, h + rh * 0.55 + 1.32, -d * 0.15]);
  }
  const win = (x, y, ww = 1.0, wh = 1.3) => {
    add(g, rbox(ww + 0.2, wh + 0.2, 0.08, 0.02), toon(trim), [x, y, d / 2 + 0.02]);
    add(g, rbox(ww, wh, 0.04, 0.01), toon('#7fb3d8', { outline: false }), [x, y, d / 2 + 0.05]);
    add(g, rbox(0.06, wh, 0.05, 0.01), toon(trim), [x, y, d / 2 + 0.07]);
    add(g, rbox(ww, 0.06, 0.05, 0.01), toon(trim), [x, y, d / 2 + 0.07]);
    add(g, rbox(ww + 0.36, 0.1, 0.2, 0.02), toon(trim), [x, y - wh / 2 - 0.12, d / 2 + 0.1]);
  };
  win(-w * 0.25, h * 0.7); win(w * 0.25, h * 0.7);
  win(-w * 0.25, h * 0.24); win(w * 0.25, h * 0.24);
  win(0, h + rh * 0.35, 0.7, 0.8);
  return g;
}

// ---------------------------------------------------------------- nature
export function buildTree(parent, pos, { s = 1, leaf = '#97c47b' } = {}) {
  const g = new THREE.Group(); g.position.set(...pos); g.scale.setScalar(s); parent.add(g);
  add(g, new THREE.CylinderGeometry(0.16, 0.24, 4.2, 16), toon('#8b5d3c'), [0, 2.1, 0]);
  const lm = toon(leaf);
  for (const [x, y, z, r] of [[0, 4.6, 0, 1.6], [-1.1, 4.1, 0.2, 1.15], [1.15, 4.2, -0.1, 1.2], [0.2, 5.6, -0.2, 1.15], [-0.4, 3.7, 0.7, 0.9]])
    add(g, sph, lm, [x, y, z], { scale: [r, r * 0.92, r] });
  return g;
}

export function buildBush(parent, pos, { s = 1, color = '#4f9547' } = {}) {
  const g = new THREE.Group(); g.position.set(...pos); g.scale.setScalar(s); parent.add(g);
  const m = toon(color);
  for (const [x, y, z, r] of [[-0.32, 0.36, 0, 0.42], [0.3, 0.34, 0.05, 0.4], [0, 0.5, -0.05, 0.48]]) add(g, sph, m, [x, y, z], { scale: [r, r * 0.95, r] });
  return g;
}

export function buildGnome(parent, pos, rotY = 0.4) {
  const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g);
  add(g, new THREE.CylinderGeometry(0.075, 0.1, 0.16, 20), toon('#3d6fb6'), [0, 0.08, 0]);
  add(g, sph, toon('#f1c8a5'), [0, 0.2, 0.01], { scale: [0.055, 0.055, 0.055] });
  add(g, sph, toon('#f4f2ee'), [0, 0.165, 0.045], { scale: [0.05, 0.06, 0.03] });
  add(g, new THREE.ConeGeometry(0.065, 0.17, 20), toon('#d23b32'), [0, 0.3, 0]);
  return g;
}

// ---------------------------------------------------------------- whole set
export function buildBackyard(scene) {
  const set = new THREE.Group(); set.name = 'backyard'; scene.add(set);
  const grass = canvasTexture(grassTexture(7), { repeat: [34, 34], aniso: 16 });
  const ground = add(set, new THREE.PlaneGeometry(110, 110), toon('#ffffff', { map: grass, outline: false }), [0, 0, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  ground.receiveShadow = true;

  buildFence(set, { z: -4.6 });
  // neighbour yards beyond the fence
  const far = toon('#6aaa55', { outline: false });
  add(set, new THREE.PlaneGeometry(110, 60), far, [0, 0.01, -35], { rot: [-Math.PI / 2, 0, 0], cast: false });
  buildHouse(set, { pos: [-1.0, 0, -26], w: 7.6, h: 5.0, d: 6 });
  buildHouse(set, { pos: [10.5, 0, -24], w: 6.5, h: 4.4, d: 6, siding: '#e9cf76', roof: '#5f6672', chimney: false, rot: -0.12 });
  buildHouse(set, { pos: [-12, 0, -25], w: 6.5, h: 4.6, d: 6, siding: '#e2a59a', roof: '#6b4a3a', chimney: false, rot: 0.15 });
  buildTree(set, [5.4, 0, -12.0], { s: 1.05 });
  buildTree(set, [-6.4, 0, -14.0], { s: 0.95, leaf: '#8fbe72' });
  buildTree(set, [13, 0, -22], { s: 1.2 });
  // rolling hills
  const hill = toon('#8bc274', { outlineScale: 0.8 });
  for (const [x, z, sx, sy] of [[-30, -70, 40, 9], [12, -80, 45, 12], [45, -65, 30, 8]]) add(set, sph, hill, [x, 0, z], { scale: [sx, sy, 14], cast: false });
  // yard props
  buildBush(set, [-2.6, 0, -4.15], { s: 1.0 });
  buildBush(set, [3.4, 0, -4.2], { s: 0.85, color: '#55a04b' });
  buildGnome(set, [-3.5, 0, -3.9]);
  scene.fog = new THREE.Fog(0xcfe7f4, 28, 120);
  return set;
}
