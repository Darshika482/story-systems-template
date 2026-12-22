// Round 8 props: the crate Moriarty sent, the brass clockwork body inside it (no head: a socket for Iris's lens, a
// winding key in its back, real fingers), the card on its chest, and Holmes's cup of tea.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, woodTexture } from '../../src/toon.js';
import { geo } from '../../src/rig.js';
import { buildPerson } from '../../film/lib/cast.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };

// ---------------------------------------------------------------- the crate: open slatted sides, a back, a roof, a lid
export const CRATE = { w: 0.74, d: 0.56, h: 1.8, base: 0.06 };
function lidC() {
  const c = makeCanvas(256, 620), g = c.getContext('2d');
  g.fillStyle = '#b08850'; g.fillRect(0, 0, 256, 620);
  for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? 'rgba(90,60,30,0.10)' : 'rgba(255,240,210,0.06)'; g.fillRect(i * 52, 0, 50, 620); g.fillStyle = 'rgba(60,40,20,0.35)'; g.fillRect(i * 52 + 50, 0, 2, 620); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.strokeStyle = 'rgba(150,20,24,0.85)'; g.lineWidth = 8; g.beginPath(); g.arc(128, 220, 78, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(150,20,24,0.88)'; g.font = '900 120px Georgia'; g.fillText('M', 128, 228);
  g.fillStyle = 'rgba(30,20,12,0.75)'; g.font = '700 26px Georgia'; g.fillText('221B BAKER ST.', 128, 380);
  g.font = '700 22px Georgia'; g.fillText('THIS WAY UP', 128, 430);
  g.font = '700 20px Georgia'; g.fillText('WIND BEFORE USE', 128, 520);
  return c;
}
export function buildCrate(parent, pos) {
  const g = group(parent, pos);
  const { w, d, h, base } = CRATE;
  const wood = toon('#9a7444'), woodD = toon('#6e5030');
  add(g, rbox(w, base, d, 0.008), woodD, [0, base / 2, 0]);
  add(g, rbox(w, h, 0.03, 0.006), toon('#ffffff', { map: canvasTexture(woodTexture(6, '#8a6438')) }), [0, h / 2, -d / 2 + 0.015]);
  add(g, rbox(w, 0.05, d, 0.008), wood, [0, h - 0.025, 0]);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(g, rbox(0.05, h, 0.05, 0.006), woodD, [sx * (w / 2 - 0.025), h / 2, sz * (d / 2 - 0.025)]);
  for (const sx of [-1, 1]) for (const y of [0.32, 0.92]) add(g, rbox(0.025, 0.09, d - 0.04, 0.006), wood, [sx * (w / 2 - 0.02), y, 0]);
  // straw in the bottom
  for (let i = 0; i < 14; i++) add(g, geo.cyl(0.004, 0.004, 0.16, 5), toon('#d8b860'), [Math.sin(i * 2.3) * 0.28, base + 0.01, Math.cos(i * 1.7) * 0.2], { rot: [Math.PI / 2, i * 0.9, 0.3 * Math.sin(i)], cast: false });
  // the lid: hinged in code (slides off to the left, topples forward onto the floor)
  const lidP = group(g, [0, 0, d / 2 + 0.018]);
  const lidM = toon('#ffffff', { map: canvasTexture(lidC()) });
  const lid = add(lidP, rbox(w, h, 0.03, 0.006), woodD, [0, h / 2, 0]);
  add(lidP, new THREE.PlaneGeometry(w - 0.02, h - 0.02), lidM, [0, h / 2, 0.016], { cast: false });
  for (const y of [0.25, h - 0.25]) add(lidP, rbox(w - 0.04, 0.07, 0.015, 0.004), woodD, [0, y, -0.02]);
  void lid;
  return {
    g, lidP,
    // u: 0 on .. 1 slid aside; f: 0 upright .. 1 flat on the floor (it falls toward the camera)
    setLid(u, f) {
      lidP.position.set(-0.78 * u, 0, d / 2 + 0.018 + 0.06 * u);
      lidP.rotation.set(f * Math.PI / 2, 0, 0);
      lidP.position.y = 0.015 * f;
    },
  };
}

// ---------------------------------------------------------------- the card on its chest
export function buildCard(parent) {
  const c = makeCanvas(400, 260), g = c.getContext('2d');
  g.fillStyle = '#f4ecd8'; g.fillRect(0, 0, 400, 260);
  g.strokeStyle = '#8a1a1e'; g.lineWidth = 6; g.strokeRect(10, 10, 380, 240);
  g.fillStyle = '#1e1612'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = 'italic 700 52px Georgia'; g.fillText('She deserves', 200, 88); g.fillText('hands.', 200, 148);
  g.fillStyle = '#8a1a1e'; g.font = 'italic 900 46px Georgia'; g.fillText('M.', 300, 208);
  const grp = new THREE.Group(); parent.add(grp);
  const card = add(grp, new THREE.PlaneGeometry(0.2, 0.13), toon('#ffffff', { map: canvasTexture(c), side: THREE.DoubleSide }), [0, -0.075, 0.003], { cast: false });
  add(grp, geo.cyl(0.0015, 0.0015, 0.08, 5), toon('#6a2a20'), [-0.05, -0.0, 0], { rot: [0, 0, 0.6], cast: false });
  add(grp, geo.cyl(0.0015, 0.0015, 0.08, 5), toon('#6a2a20'), [0.05, -0.0, 0], { rot: [0, 0, -0.6], cast: false });
  return { g: grp, card };
}

// ---------------------------------------------------------------- a cup of tea on a saucer
export function buildCup(parent) {
  const g = new THREE.Group(); parent.add(g);
  const china = toon('#eef2f4'), rim = toon('#3a6a8a');
  add(g, geo.cyl(0.07, 0.07, 0.008, 24), china, [0, 0, 0]);
  add(g, geo.cyl(0.042, 0.03, 0.055, 20), china, [0, 0.032, 0]);
  add(g, geo.torus(0.042, 0.004), rim, [0, 0.059, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  add(g, new THREE.CircleGeometry(0.038, 20), noOutline(toon('#7a4a24')), [0, 0.05, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(g, geo.torus(0.016, 0.004, Math.PI), china, [0.048, 0.034, 0], { rot: [0, 0, -Math.PI / 2] });
  return g;
}

// ---------------------------------------------------------------- the clockwork body
// A buildPerson in brass, h = 0.85 (a little smaller than Holmes), its head taken away: a brass socket ring where the
// head would be. A winding key in its back (keyJ spins about its own z), four fingers and a thumb on each hand.
export function buildBody(h = 0.85) {
  const B = '#b8822e', BD = '#7a4c1c', ST = '#4e525a';
  const c = buildPerson({ name: 'clockwork', h, skin: B, top: B, top2: BD, pants: BD, shoes: '#3a2a1a', hair: BD, hairStyle: 'bald', style: 'shirt', belly: 0.92 });
  const p = c.parts;
  // no head: hide everything on the head joint, then fit a socket
  [...p.headJ.children].forEach((o) => { o.visible = false; });
  const brass = toon(B), brassD = toon(BD), steel = toon(ST), gold = toon('#f0c450');
  const socket = new THREE.Group(); socket.position.set(0, 0.06, 0.03); p.headJ.add(socket);
  add(socket, geo.torus(0.062, 0.012), brassD, [0, 0, 0]);
  add(socket, new THREE.SphereGeometry(0.06, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), brassD, [0, 0, -0.006], { rot: [-Math.PI / 2, 0, 0] });
  for (let i = 0; i < 6; i++) add(socket, geo.sphere(10), steel, [0.062 * Math.cos(i * Math.PI / 3), 0.062 * Math.sin(i * Math.PI / 3), 0.01], { scale: [0.008, 0.008, 0.008], cast: false });
  add(p.neck, geo.cyl(0.036, 0.04, 0.1, 16), steel, [0, 0.03, 0]);
  // chest: a gear and rivets, a little door with a dial
  const y0 = 0.93;
  const gearG = new THREE.Group(); gearG.position.set(0, 1.27 - y0, 0.118); p.chest.add(gearG);
  add(gearG, geo.cyl(0.045, 0.045, 0.01, 12), gold, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  for (let i = 0; i < 10; i++) add(gearG, new THREE.BoxGeometry(0.014, 0.016, 0.01), gold, [0.05 * Math.cos(i * Math.PI / 5), 0.05 * Math.sin(i * Math.PI / 5), 0], { rot: [0, 0, i * Math.PI / 5], cast: false });
  add(gearG, geo.cyl(0.012, 0.012, 0.016, 10), steel, [0, 0, 0.004], { rot: [Math.PI / 2, 0, 0] });
  for (const [x, y] of [[-0.11, 1.4], [0.11, 1.4], [-0.12, 1.1], [0.12, 1.1], [-0.12, 0.98], [0.12, 0.98]]) add(p.chest, geo.sphere(8), steel, [x, y - y0, 0.11], { scale: [0.009, 0.009, 0.009], cast: false });
  add(p.chest, geo.torus(0.165, 0.008), brassD, [0, 1.2 - y0, 0], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.66, 1] });
  // the key, in its back
  const keyJ = new THREE.Group(); keyJ.position.set(0, 1.17 - y0, -0.112); p.chest.add(keyJ);
  add(keyJ, geo.cyl(0.011, 0.011, 0.07, 10), gold, [0, 0, -0.035], { rot: [Math.PI / 2, 0, 0] });
  const bow = new THREE.Group(); bow.position.set(0, 0, -0.075); keyJ.add(bow);
  for (const s of [-1, 1]) add(bow, geo.torus(0.034, 0.009), gold, [s * 0.04, 0, 0], { scale: [1, 0.8, 1] });
  add(bow, geo.sphere(10), gold, [0, 0, 0], { scale: [0.016, 0.016, 0.016] });
  // knees and elbows: steel caps
  for (const s of ['L', 'R']) {
    add(p['leg' + s].knee, geo.sphere(14), steel, [0, 0, 0.03], { scale: [0.06, 0.06, 0.05] });
    add(p['arm' + s].elbow, geo.sphere(14), steel, [0, 0, 0], { scale: [0.05, 0.05, 0.05] });
  }
  // hands: hide the mittens; a palm, four fingers (joints that curl about x), a thumb
  const fingers = {};
  for (const s of ['L', 'R']) {
    const hand = p['arm' + s].hand;
    [...hand.children].forEach((o) => { if (o.isMesh) o.visible = false; });
    add(hand, geo.sphere(16), brass, [0, -0.04, 0], { scale: [0.02, 0.045, 0.038] });
    fingers[s] = [];
    for (let i = 0; i < 4; i++) {
      const f = new THREE.Group(); f.position.set(0, -0.078, -0.026 + i * 0.017); hand.add(f);
      add(f, geo.capsule(0.0075, 0.04 - Math.abs(i - 1.5) * 0.006), brass, [0, -0.025, 0]);
      add(f, geo.sphere(8), steel, [0, 0, 0], { scale: [0.0085, 0.0085, 0.0085], cast: false });
      fingers[s].push(f);
    }
    add(hand, geo.capsule(0.008, 0.03), brass, [(s === 'L' ? -1 : 1) * 0.004, -0.04, 0.04], { rot: [0.6, 0, 0] });
  }
  c.mats = { brass, brassD };
  return {
    c, socket, keyJ, gearG, fingers,
    // curls: per finger, radians (index first); used for the wiggle and the pointing finger
    setFingers(s, curls) { fingers[s].forEach((f, i) => { f.rotation.z = (s === 'L' ? -1 : 1) * (curls[i] ?? 0); }); },
  };
}
