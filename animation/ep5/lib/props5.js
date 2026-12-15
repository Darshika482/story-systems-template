// Episode 5 props: a week of dust on the floor with one clean stripe through it (and paw prints by the brick),
// the dog's bed and bowl, the SUSPECTS corkboard with its mugshots, a stool, ripples, crumbs and a fake moustache.
// Primitives and canvas only.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas } from '../../src/toon.js';
import { geo, deg } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 24, 16);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const clampTex = (c) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.repeat.set(1, 1); return t; };
const INKC = '#2a1d17';
const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);

// ------------------------------------------------------------------ the dust: a flat layer over the floor, a clean stripe and paw prints cut out of it
// rect = [x0, z0, x1, z1] in world metres; stripe = [[x, z], ...]; paws = [[x, z, angle], ...]
export function buildDust(parent, rect, stripe, paws, { y = 0.024, ppm = 220, width = 0.3 } = {}) {
  const [x0, z0, x1, z1] = rect, w = x1 - x0, d = z1 - z0;
  const c = makeCanvas(Math.round(w * ppm), Math.round(d * ppm)), x = c.getContext('2d');
  const px = (X, Z) => [(X - x0) * ppm, (Z - z0) * ppm];
  const r = rng(7);
  x.fillStyle = 'rgba(150,142,128,0.78)'; x.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < 9000; i++) { x.fillStyle = r() < 0.5 ? 'rgba(90,82,72,0.35)' : 'rgba(190,182,168,0.35)'; const s = 1 + r() * 3; x.fillRect(r() * c.width, r() * c.height, s, s); }
  for (let i = 0; i < 40; i++) { x.fillStyle = 'rgba(110,100,90,0.25)'; x.beginPath(); x.ellipse(r() * c.width, r() * c.height, 6 + r() * 14, 4 + r() * 10, r() * 3, 0, 7); x.fill(); }   // dust bunnies
  // the cut-outs
  x.globalCompositeOperation = 'destination-out';
  x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#000'; x.lineWidth = width * ppm;
  x.beginPath(); stripe.forEach(([X, Z], i) => x[i ? 'lineTo' : 'moveTo'](...px(X, Z))); x.stroke();
  x.fillStyle = '#000';
  for (const [X, Z, a] of paws) {
    const [u, v] = px(X, Z); x.save(); x.translate(u, v); x.rotate(a);
    x.beginPath(); x.ellipse(0, 0, 0.026 * ppm, 0.022 * ppm, 0, 0, 7); x.fill();
    for (const [dx, dy] of [[-0.024, -0.03], [-0.008, -0.042], [0.008, -0.042], [0.024, -0.03]]) { x.beginPath(); x.ellipse(dx * ppm, dy * ppm, 0.008 * ppm, 0.011 * ppm, 0, 0, 7); x.fill(); }
    x.restore();
  }
  x.globalCompositeOperation = 'source-over';
  const m = new THREE.MeshBasicMaterial({ map: clampTex(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  m.userData.outlineParameters = { visible: false };
  const o = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m);
  o.rotation.x = -Math.PI / 2; o.position.set(x0 + w / 2, y, z0 + d / 2); o.renderOrder = 2; o.receiveShadow = false;
  parent.add(o);
  return o;
}

// ------------------------------------------------------------------ the dog's bed (an oval cushion with a soft rim) and bowl
export function buildDogBed(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.36, 0.38, 0.06, 40), toon('#6c8fb3'), [0, 0.03, 0], { scale: [1, 1, 0.82] });
  add(g, geo.torus(0.34, 0.075, Math.PI * 2), toon('#7ea3c8'), [0, 0.09, 0], { rot: [Math.PI / 2, 0, 0], scale: [1, 0.82, 1] });
  add(g, geo.cyl(0.3, 0.3, 0.03, 40), toon('#f0e6d2'), [0, 0.07, 0], { scale: [1, 1, 0.8] });       // the blanket
  return g;
}
export function buildBowl(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.1, 0.13, 0.07, 28), toon('#d23b32'), [0, 0.035, 0]);
  add(g, geo.cyl(0.085, 0.085, 0.01, 28), toon('#c9ced3'), [0, 0.072, 0]);   // licked clean
  const c = makeCanvas(128, 64), x = c.getContext('2d'); x.fillStyle = '#d23b32'; x.fillRect(0, 0, 128, 64); x.fillStyle = '#fff'; x.font = '800 40px Poppins'; x.textAlign = 'center'; x.fillText('DOG', 64, 46);
  add(g, new THREE.PlaneGeometry(0.1, 0.05), toon('#ffffff', { map: clampTex(c), outlineScale: 0.2 }), [0, 0.04, 0.122], { rot: [-0.14, 0, 0], cast: false });
  return g;
}
// crumbs: a handful of little biscuit bits, scattered by index
export function buildCrumbs(parent, n = 14) {
  const g = group(parent), r = rng(3), bits = [];
  for (let i = 0; i < n; i++) bits.push(add(g, SPH, toon(i % 3 ? '#c98f55' : '#e0b070'), [(r() - 0.5) * 0.4, 0.012, (r() - 0.5) * 0.3], { scale: [0.016 + r() * 0.01, 0.009, 0.014 + r() * 0.01], cast: false }));
  return { g, bits };
}

// ------------------------------------------------------------------ a stool
export function buildStool(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.17, 0.17, 0.045, 28), toon('#c98f55'), [0, 0.47, 0]);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; add(g, geo.cyl(0.018, 0.022, 0.47, 8), toon('#8a5a3a'), [Math.sin(a) * 0.12, 0.235, Math.cos(a) * 0.12], { rot: [Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12] }); }
  return g;
}

// ------------------------------------------------------------------ mugshots, drawn
function mug(x, kind, X, Y, S) {
  x.save(); x.translate(X, Y); x.scale(S, S);
  x.lineJoin = 'round'; x.lineCap = 'round';
  const fs = (fill, lw = 6) => { x.fillStyle = fill; x.strokeStyle = INKC; x.lineWidth = lw; x.fill(); x.stroke(); };
  if (kind === 'vac') {
    x.beginPath(); x.ellipse(0, 40, 118, 64, 0, 0, 7); fs('#2b2f36');
    x.beginPath(); x.ellipse(0, 20, 104, 50, 0, 0, 7); fs('#3d434d');
    x.beginPath(); x.ellipse(0, 6, 30, 13, 0, 0, 7); fs('#c9ced3', 4);
    x.fillStyle = '#ff3b30'; x.beginPath(); x.arc(42, 34, 9, 0, 7); x.fill();
    for (const s of [-1, 1]) { x.fillStyle = '#11151a'; x.beginPath(); x.ellipse(s * 36, 70, 9, 12, 0, 0, 7); x.fill(); }
    x.strokeStyle = INKC; x.lineWidth = 6; x.beginPath(); x.moveTo(-58, 46); x.lineTo(-18, 56); x.moveTo(58, 46); x.lineTo(18, 56); x.stroke();   // a scowl
  }
  if (kind === 'holmes') {
    x.beginPath(); x.ellipse(0, 70, 70, 52, 0, Math.PI, 0); fs('#8a7556');
    x.beginPath(); x.ellipse(0, 10, 50, 62, 0, 0, 7); fs('#efc6a6');
    x.beginPath(); x.ellipse(0, -36, 62, 34, 0, Math.PI, 0); fs('#8a7556');                       // deerstalker
    x.beginPath(); x.moveTo(-60, -36); x.lineTo(-84, -20); x.lineTo(-48, -22); fs('#8a7556', 5); x.beginPath(); x.moveTo(60, -36); x.lineTo(84, -20); x.lineTo(48, -22); fs('#8a7556', 5);
    x.fillStyle = INKC; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 20, 8, 6, 8, 0, 0, 7); x.fill(); }
    x.strokeStyle = INKC; x.lineWidth = 5; x.beginPath(); x.moveTo(0, 14); x.lineTo(-6, 34); x.lineTo(4, 36); x.stroke();
    x.beginPath(); x.moveTo(-16, 50); x.quadraticCurveTo(0, 56, 16, 48); x.stroke();
  }
  if (kind === 'dog') {
    for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 30, -40); x.lineTo(s * 70, -96); x.lineTo(s * 74, -24); fs('#e39a4a'); }
    x.beginPath(); x.ellipse(0, 6, 72, 62, 0, 0, 7); fs('#e39a4a');
    x.beginPath(); x.ellipse(0, 40, 42, 32, 0, 0, 7); fs('#fbf4e8', 5);
    x.fillStyle = INKC; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 26, -4, 8, 10, 0, 0, 7); x.fill(); }
    x.beginPath(); x.ellipse(0, 26, 12, 9, 0, 0, 7); x.fill();
    x.fillStyle = '#f08a9a'; x.beginPath(); x.ellipse(8, 62, 12, 16, 0.2, 0, 7); x.fill();      // the tongue: no remorse
    x.fillStyle = '#d63c4e'; x.fillRect(-56, 66, 112, 12);
  }
  x.restore();
}

// ------------------------------------------------------------------ the SUSPECTS corkboard (faces +z), three slots; set(['vac','holmes',...]) redraws
export function buildBoard(parent, w = 1.3, h = 0.92) {
  const g = group(parent);
  const CW = 1040, CH = Math.round(CW * h / w);
  const SC = 2;                                         // drawn at twice the size: the camera ends the film a hand's width from a mugshot
  const c = makeCanvas(CW * SC, CH * SC), x = c.getContext('2d');
  const tex = clampTex(c); tex.anisotropy = 4;
  add(g, rbox(w + 0.06, h + 0.06, 0.04, 0.01), toon('#7a4d33'), [0, 0, -0.012]);
  add(g, new THREE.PlaneGeometry(w, h), toon('#ffffff', { map: tex, outlineScale: 0.3 }), [0, 0, 0.01], { cast: false });
  const SLOT = [-0.32, 0, 0.32];                       // slot centres along x, as a fraction of the width
  const NAME = { vac: 'MORIARTY', holmes: 'S. HOLMES', dog: 'THE DOG' };
  let last = '';
  const cork = (() => { const cc = makeCanvas(CW, CH), cx = cc.getContext('2d'), r = rng(11); cx.fillStyle = '#c89a62'; cx.fillRect(0, 0, CW, CH); for (let i = 0; i < 6000; i++) { cx.fillStyle = r() < 0.5 ? 'rgba(120,80,40,0.4)' : 'rgba(230,190,130,0.4)'; cx.fillRect(r() * CW, r() * CH, 2 + r() * 3, 2 + r() * 3); } return cc; })();
  const set = (slots, { string = false } = {}) => {
    const key = slots.map((k) => (k === null ? '#' : k)).join(',') + string;
    if (key === last) return; last = key;
    x.setTransform(SC, 0, 0, SC, 0, 0);
    x.drawImage(cork, 0, 0, CW, CH);
    x.fillStyle = '#2a1d17'; x.font = '800 74px Poppins'; x.textAlign = 'center'; x.fillText('SUSPECTS', CW / 2, 96);
    const pos = (i) => [CW / 2 + SLOT[i] * CW, CH * 0.56];
    if (string) { x.strokeStyle = '#c0262d'; x.lineWidth = 7; x.beginPath(); x.moveTo(...pos(0)); x.quadraticCurveTo(CW / 2, CH * 0.85, ...pos(2)); x.stroke(); }
    slots.forEach((k, i) => {
      if (!k) { if (k !== null) return; x.fillStyle = '#5a3a28'; x.beginPath(); x.arc(pos(i)[0], pos(i)[1] - 170, 6, 0, 7); x.fill(); return; }   // just the pin hole
      const [X, Y] = pos(i);
      x.save(); x.translate(X, Y); x.rotate((i - 1) * 0.05);
      x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 14; x.shadowOffsetY = 6;
      x.fillStyle = '#fbf8f1'; x.fillRect(-150, -170, 300, 370); x.shadowColor = 'transparent';
      x.fillStyle = '#9fb0bd'; x.fillRect(-130, -150, 260, 250);
      x.strokeStyle = 'rgba(255,255,255,0.55)'; x.lineWidth = 3; for (let k2 = 0; k2 < 6; k2++) { x.beginPath(); x.moveTo(-130, -140 + k2 * 42); x.lineTo(130, -140 + k2 * 42); x.stroke(); }   // the height lines
      mug(x, k, 0, -20, 1);
      x.fillStyle = '#2a1d17'; x.font = '800 40px Poppins'; x.fillText(NAME[k], 0, 160);
      x.fillStyle = '#d23b32'; x.beginPath(); x.arc(0, -168, 14, 0, 7); x.fill();
      x.restore();
    });
    tex.needsUpdate = true;
  };
  // the world position of a slot's photo centre (call after the board is placed)
  const photo = (i) => { g.updateMatrixWorld(true); return g.localToWorld(new THREE.Vector3(SLOT[i] * w, h * (0.5 - 0.56) + h * 20 / CH, 0.012)).toArray(); };
  set(['vac', '', '']);
  return { g, set, photo, w, h };
}

// ------------------------------------------------------------------ ripples: flat rings on the water; set(t) grows them
export function buildRipples(parent, n = 4) {
  const g = group(parent), rings = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.MeshBasicMaterial({ color: '#e8f6ff', transparent: true, depthWrite: false });
    m.userData.outlineParameters = { visible: false };
    const o = new THREE.Mesh(new THREE.RingGeometry(0.92, 1.0, 48), m); o.rotation.x = -Math.PI / 2; o.renderOrder = 3; g.add(o); rings.push(o);
  }
  const set = (t) => rings.forEach((o, i) => { const u = ((t * 0.55 + i / n) % 1); o.scale.setScalar(0.08 + u * 0.75); o.material.opacity = 0.75 * (1 - u); });
  return { g, set };
}

// ------------------------------------------------------------------ a fake moustache (on the face, front = +z)
export function buildMoustache(parent) {
  const g = group(parent);
  const m = toon('#2a1d17');
  for (const s of [-1, 1]) add(g, SPH, m, [s * 0.032, 0, 0], { scale: [0.04, 0.016, 0.016], rot: [0, 0, s * -0.35] });
  return g;
}

// ------------------------------------------------------------------ icons: a WOOF burst, a clock face and its hand (the hand turns about the icon's own z)
function iconTex5(kind) {
  const c = makeCanvas(256, 256), g = c.getContext('2d');
  g.lineJoin = 'round'; g.lineCap = 'round';
  const fs = (fill, lw = 10) => { g.fillStyle = fill; g.strokeStyle = INKC; g.lineWidth = lw; g.fill(); g.stroke(); };
  if (kind === 'woof') {
    g.beginPath(); for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 84 : 120; g.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r * 0.78); } g.closePath(); fs('#ffd23f');
    g.font = '800 70px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = INKC; g.strokeText('WOOF!', 128, 134); g.fillStyle = '#d23b32'; g.fillText('WOOF!', 128, 134);
  }
  if (kind === 'clock') {
    g.beginPath(); g.arc(128, 128, 108, 0, 7); fs('#fbf8f1', 14);
    g.fillStyle = INKC; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.arc(128 + Math.cos(a) * 84, 128 + Math.sin(a) * 84, i % 3 ? 5 : 9, 0, 7); g.fill(); }
  }
  if (kind === 'hand') { g.strokeStyle = INKC; g.lineWidth = 14; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(176, 128); g.stroke(); g.fillStyle = '#d23b32'; g.beginPath(); g.arc(128, 128, 12, 0, 7); g.fill(); }
  return clampTex(c);
}
export function makeIcon5(parent, kind, size = 0.35) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: iconTex5(kind), transparent: true, depthWrite: false, fog: false }));
  m.material.userData.outlineParameters = { visible: false };
  m.renderOrder = kind === 'hand' ? 6 : 5; m.visible = false; parent.add(m);
  return m;
}
// a photo card, back side out (in a hand)
export function buildCard(parent) {
  const g = group(parent);
  add(g, rbox(0.11, 0.135, 0.006, 0.003), toon('#fbf8f1'), [0, 0, 0], { cast: false });
  return g;
}
