// Round 11 props: Baker Street outside 221B in fresh snow (the house front with the sitting-room window and the front
// door, the pavements, the road, the terrace across the way, gas lamps, falling snow), the snowman (top hat, scarf, coal
// eyes and brows, a carrot, a coal mouth, twig arms) with Moriarty inside it, the breath puffs, a cup of tea on its
// saucer, and a stack of books for Iris to sit on at the window.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, makeCanvas } from '../../src/toon.js';
import { geo } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...pos); if (parent) parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const SPH = geo.sphere(24);
const GLOW = (c, e, k = 1.0) => noOutline(toon(c, { emissive: e, emissiveIntensity: k }));
const FLAT = [-Math.PI / 2, 0, 0];
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
function tex(c, rep = [1, 1]) { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// ---------------------------------------------------------------- textures
function brickC(a = '#6a4a3e', b = '#4a342c') {
  // one metre of London stock brick, a little sooty: 13 courses
  const c = makeCanvas(256, 256), g = c.getContext('2d'), r = rng(5);
  g.fillStyle = '#8a8070'; g.fillRect(0, 0, 256, 256);
  const ch = 256 / 13;
  for (let row = 0; row < 13; row++) for (let x = -(row % 2) * 28; x < 256; x += 56) {
    const k = r(); g.fillStyle = k < 0.5 ? a : k < 0.85 ? b : '#7a5a48';
    g.fillRect(x + 2, row * ch + 2, 52, ch - 3);
  }
  return c;
}
function snowGroundC(tracks = false) {
  const c = makeCanvas(256, 256), g = c.getContext('2d'), r = rng(tracks ? 3 : 11);
  g.fillStyle = '#e6ecf4'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${170 + r() * 40},${185 + r() * 40},${210 + r() * 30},0.18)`; g.beginPath(); g.arc(r() * 256, r() * 256, 4 + r() * 16, 0, 7); g.fill(); }
  if (tracks) { g.fillStyle = 'rgba(120,130,150,0.35)'; for (const x of [52, 92, 164, 204]) g.fillRect(x, 0, 14, 256); }
  return c;
}
function puffC() {
  const c = makeCanvas(128, 128), g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.45, 'rgba(250,252,255,0.6)'); gr.addColorStop(1, 'rgba(240,246,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  return c;
}
function flakeC() {
  const c = makeCanvas(32, 32), g = c.getContext('2d');
  const gr = g.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return c;
}
function plateC() {
  const c = makeCanvas(256, 128), g = c.getContext('2d');
  g.fillStyle = '#c9a24a'; g.fillRect(0, 0, 256, 128);
  g.strokeStyle = '#7a5a1a'; g.lineWidth = 8; g.strokeRect(8, 8, 240, 112);
  g.fillStyle = '#2a1a08'; g.font = '700 84px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('221B', 128, 70);
  return c;
}

// ---------------------------------------------------------------- the street
// World: the sitting room's floor is y = 0 and its back wall z = back; the street is a floor below, at y = gy, out past
// the back wall (z < back). win: the sitting-room window [x0, x1, y0, y1]; door: the front door [x0, x1].
export function buildStreet(parent, { back, gy, win, door }) {
  const g = group(parent);
  const brick = toon('#ffffff', { map: tex(brickC(), [1, 1]) });
  const brick2 = toon('#ffffff', { map: tex(brickC('#5a4a44', '#3e3230'), [1, 1]) });
  const stone = toon('#d8d0c0'), snow = toon('#eef3fa'), iron = toon('#22262c'), dark = noOutline(toon('#0c0e12'));
  const lit = GLOW('#ffd890', '#ffb850', 0.7), lit2 = GLOW('#ffe8b8', '#ffc870', 0.55);
  const TOP = gy + 9.5;
  // the house front: brick, with two holes (the sitting-room window and the front door), 0.24 thick
  const sh = new THREE.Shape(); sh.moveTo(-12, gy); sh.lineTo(12, gy); sh.lineTo(12, TOP); sh.lineTo(-12, TOP); sh.lineTo(-12, gy);
  const hole = (x0, x1, y0, y1) => { const h = new THREE.Path(); h.moveTo(x0, y0); h.lineTo(x0, y1); h.lineTo(x1, y1); h.lineTo(x1, y0); h.lineTo(x0, y0); sh.holes.push(h); };
  hole(win[0], win[1], win[2], win[3]);
  hole(door[0], door[1], gy, gy + 2.3);
  const front = add(g, new THREE.ExtrudeGeometry(sh, { depth: 0.24, bevelEnabled: false }), brick, [0, 0, back - 0.26], { cast: false });
  front.userData.front = true;
  // trim round the window: a white frame, a stone sill with snow on it, a lintel
  const wx = (win[0] + win[1]) / 2, ww = win[1] - win[0], wh = win[3] - win[2], wy = (win[2] + win[3]) / 2, FZ = back - 0.27;
  for (const s of [-1, 1]) add(g, rbox(0.1, wh + 0.1, 0.06, 0.01), toon('#efe6d2'), [wx + s * (ww / 2 + 0.03), wy, FZ]);
  add(g, rbox(ww + 0.16, 0.1, 0.06, 0.01), toon('#efe6d2'), [wx, win[3] + 0.03, FZ]);
  add(g, rbox(ww + 0.4, 0.1, 0.22, 0.02), stone, [wx, win[2] - 0.06, FZ - 0.06]);
  add(g, rbox(ww + 0.36, 0.05, 0.18, 0.02), snow, [wx, win[2] + 0.01, FZ - 0.07]);
  add(g, rbox(ww + 0.3, 0.16, 0.06, 0.01), stone, [wx, win[3] + 0.16, FZ]);
  // the other windows on this front: lit or dark planes, framed, with sills of snow
  const fakeWin = (x, y, w, h, m) => {
    add(g, plane(w, h), m, [x, y, FZ - 0.005], { rot: [0, Math.PI, 0], cast: false });
    for (const s of [-1, 1]) add(g, rbox(0.08, h + 0.08, 0.05, 0.01), toon('#efe6d2'), [x + s * (w / 2 + 0.02), y, FZ - 0.01]);
    add(g, rbox(w + 0.12, 0.08, 0.05, 0.01), toon('#efe6d2'), [x, y + h / 2 + 0.02, FZ - 0.01]);
    add(g, rbox(0.04, h, 0.04, 0.01), toon('#efe6d2'), [x, y, FZ - 0.02]);
    add(g, rbox(w + 0.3, 0.08, 0.18, 0.02), stone, [x, y - h / 2 - 0.05, FZ - 0.06]);
    add(g, rbox(w + 0.26, 0.04, 0.15, 0.02), snow, [x, y - h / 2 + 0.01, FZ - 0.07]);
  };
  fakeWin(-2.6, 1.85, 1.1, 1.5, dark); fakeWin(4.4, 1.85, 1.1, 1.5, lit2);
  fakeWin(-2.6, 4.9, 1.0, 1.3, lit); fakeWin(wx, 4.9, 1.0, 1.3, dark); fakeWin(4.4, 4.9, 1.0, 1.3, dark);
  fakeWin(-4.8, 4.9, 1.0, 1.3, dark); fakeWin(-4.8, 1.85, 1.1, 1.5, lit);
  fakeWin(wx + 0.1, gy + 1.5, 1.2, 1.5, lit2); fakeWin(-3.0, gy + 1.5, 1.2, 1.5, dark); fakeWin(4.4, gy + 1.5, 1.2, 1.5, dark);
  // the front door: black, a brass knocker and the plate; a fanlight; the hall behind it, warm
  const dx = (door[0] + door[1]) / 2, dw = door[1] - door[0];
  const hinge = group(g, [door[0], gy, back - 0.12]);
  const dm = toon('#16181c');
  add(hinge, rbox(dw - 0.02, 2.28, 0.06, 0.01), dm, [dw / 2, 1.14, 0]);
  for (const y of [0.55, 1.5]) for (const s of [-1, 1]) add(hinge, rbox(dw * 0.36, 0.7, 0.02, 0.01), toon('#202328'), [dw / 2 + s * dw * 0.21, y, -0.035]);
  add(hinge, geo.torus(0.05, 0.012), toon('#c9a24a'), [dw / 2, 1.5, -0.06]);
  add(hinge, SPH, toon('#c9a24a'), [dw - 0.14, 1.05, -0.06], { scale: [0.03, 0.03, 0.03] });
  add(g, plane(0.36, 0.18), noOutline(new THREE.MeshBasicMaterial({ map: tex(plateC()) })), [dx, gy + 2.62, FZ - 0.01], { rot: [0, Math.PI, 0], cast: false });
  add(g, new THREE.CircleGeometry(dw / 2, 24, 0, Math.PI), lit2, [dx, gy + 2.32, FZ - 0.004], { rot: [0, Math.PI, 0], cast: false });
  add(g, rbox(dw + 0.3, 0.12, 0.08, 0.01), stone, [dx, gy + 2.3, FZ - 0.01]);
  for (const s of [-1, 1]) add(g, rbox(0.14, 2.45, 0.08, 0.01), stone, [dx + s * (dw / 2 + 0.08), gy + 1.22, FZ - 0.01]);
  const hall = group(g, [dx, gy, back + 0.8]);
  const hm = toon('#6a4a30', { side: THREE.BackSide });
  add(hall, new THREE.BoxGeometry(dw + 0.6, 2.6, 2.0), hm, [0, 1.3, 0], { cast: false });
  add(hall, plane(dw + 0.6, 2.0), toon('#4a3020'), [0, 0.005, 0], { rot: FLAT, cast: false });
  // the pavement this side, the kerb, the road, the far pavement, the far terrace
  const NEAR = back - 3.2, FAR = back - 9.6, FARF = back - 14.4;
  add(g, plane(30, back - 0.26 - NEAR), toon('#ffffff', { map: tex(snowGroundC(), [8, 1]) }), [0, gy, (back - 0.26 + NEAR) / 2], { rot: FLAT, cast: false });
  add(g, plane(30, NEAR - FAR), toon('#ffffff', { map: tex(snowGroundC(true), [8, 1.6]) }), [0, gy - 0.12, (NEAR + FAR) / 2], { rot: FLAT, cast: false });
  add(g, plane(30, FAR - FARF), toon('#ffffff', { map: tex(snowGroundC(), [8, 1]) }), [0, gy, (FAR + FARF) / 2], { rot: FLAT, cast: false });
  for (const z of [NEAR, FAR]) { add(g, rbox(30, 0.14, 0.2, 0.03), stone, [0, gy - 0.06, z]); add(g, rbox(30, 0.06, 0.4, 0.03), snow, [0, gy + 0.0, z + (z === NEAR ? 0.15 : -0.15)]); }
  const far = add(g, new THREE.BoxGeometry(30, 10, 0.4), brick2, [0, gy + 5, FARF - 0.2], { cast: false });
  far.material.map.repeat.set(30, 10);
  const r = rng(31);
  for (let x = -11; x < 12; x += 2.2) for (const [y, h] of [[1.5, 1.6], [4.6, 1.3], [7.4, 1.2]]) {
    const on = r() < 0.4;
    add(g, plane(1.0, h), on ? (r() < 0.5 ? lit : lit2) : dark, [x, gy + y, FARF + 0.005], { cast: false });
    add(g, rbox(1.2, 0.08, 0.16, 0.02), stone, [x, gy + y - h / 2 - 0.05, FARF + 0.06]);
    add(g, rbox(1.16, 0.04, 0.13, 0.02), snow, [x, gy + y - h / 2 + 0.0, FARF + 0.07]);
  }
  // railings along this side, with snow on their rail; gas lamps
  for (let x = -11.5; x < 12; x += 0.16) if (x < door[0] - 0.25 || x > door[1] + 0.25) add(g, geo.cyl(0.012, 0.012, 0.9, 6), iron, [x, gy + 0.45, back - 0.75], { cast: false });
  for (const [x0, x1] of [[-11.5, door[0] - 0.25], [door[1] + 0.25, 11.5]]) {
    add(g, rbox(x1 - x0, 0.04, 0.04, 0.01), iron, [(x0 + x1) / 2, gy + 0.9, back - 0.75]);
    add(g, rbox(x1 - x0, 0.04, 0.07, 0.02), snow, [(x0 + x1) / 2, gy + 0.93, back - 0.75]);
  }
  const LAMPS = [];
  for (const [x, z] of [[3.9, NEAR + 0.4], [-4.6, NEAR + 0.4], [-1.2, FAR - 0.4], [6.2, FAR - 0.4]]) {
    const lp = group(g, [x, gy, z]);
    add(lp, geo.cyl(0.05, 0.08, 3.0, 10), iron, [0, 1.5, 0]);
    add(lp, geo.cyl(0.1, 0.1, 0.12, 10), iron, [0, 0.06, 0]);
    add(lp, rbox(0.3, 0.04, 0.3, 0.01), iron, [0, 3.0, 0]);
    add(lp, geo.cyl(0.18, 0.12, 0.4, 4), GLOW('#fff2c8', '#ffcf70', 1.1), [0, 3.22, 0], { rot: [0, Math.PI / 4, 0], cast: false });
    add(lp, new THREE.ConeGeometry(0.24, 0.16, 4), iron, [0, 3.5, 0], { rot: [0, Math.PI / 4, 0] });
    add(lp, new THREE.ConeGeometry(0.2, 0.08, 4), snow, [0, 3.6, 0], { rot: [0, Math.PI / 4, 0] });
    LAMPS.push([x, gy + 3.2, z]);
  }
  // little drifts against the house and the kerbs
  for (let i = 0; i < 16; i++) { const x = -11 + i * 1.5 + r() * 0.6; if (x > door[0] - 0.4 && x < door[1] + 0.4) continue; add(g, SPH, snow, [x, gy, back - 0.4], { scale: [0.5 + r() * 0.4, 0.14 + r() * 0.08, 0.22], cast: false }); }
  return { g, hinge, LAMPS, NEAR, FAR, FARF };
}

// falling snow: flakes in a box, a pure function of t
export function buildSnowfall(parent, box, n = 1600) {
  const [x0, x1, y0, y1, z0, z1] = box;
  const r = rng(77), base = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { base[i * 4] = x0 + r() * (x1 - x0); base[i * 4 + 1] = r(); base[i * 4 + 2] = z0 + r() * (z1 - z0); base[i * 4 + 3] = 0.6 + r() * 0.6; }
  const pos = new Float32Array(n * 3), geom = new THREE.BufferGeometry(); geom.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ map: tex(flakeC()), size: 0.05, transparent: true, depthWrite: false, color: '#ffffff' });
  noOutline(m);
  const pts = new THREE.Points(geom, m); pts.frustumCulled = false; parent.add(pts);
  return {
    pts,
    at(t) {
      for (let i = 0; i < n; i++) {
        const sp = base[i * 4 + 3], u = (base[i * 4 + 1] - t * 0.09 * sp) % 1, uu = u < 0 ? u + 1 : u;
        pos[i * 3] = base[i * 4] + 0.25 * Math.sin(t * 0.8 * sp + i);
        pos[i * 3 + 1] = y0 + uu * (y1 - y0);
        pos[i * 3 + 2] = base[i * 4 + 2] + 0.15 * Math.cos(t * 0.6 * sp + i * 1.3);
      }
      geom.attributes.position.needsUpdate = true;
    },
  };
}

// ---------------------------------------------------------------- the snowman (with a man in it). Root on the ground,
// facing +z. head: turns (yaw/pitch); brows: [L, R] coal brows that can scowl; mouth: the coal smile, opens to talk.
export function buildSnowman(parent) {
  const root = group(parent);
  const snow = toon('#f4f7fb'), coal = toon('#16161a'), carrot = toon('#e8782a'), twig = toon('#5a3a22');
  const scarfM = toon('#4a2a5a'), scarf2 = toon('#6a3c7e');
  const body = group(root);
  add(body, SPH, snow, [0, 0.42, 0], { scale: [0.47, 0.42, 0.47] });
  const mid = group(body, [0, 0.98, 0]);
  add(mid, SPH, snow, [0, 0, 0], { scale: [0.35, 0.33, 0.35] });
  for (const y of [0.16, 0.02, -0.13]) add(mid, SPH, coal, [0, y, 0.34 - Math.abs(y) * 0.35], { scale: [0.03, 0.03, 0.022] });
  // twig arms, from the sides of the middle
  const arms = [];
  for (const s of [-1, 1]) {
    const a = group(mid, [s * 0.3, 0.08, 0]); a.rotation.z = s * -0.55;
    add(a, geo.cyl(0.014, 0.01, 0.6, 6), twig, [s * 0.3, 0, 0], { rot: [0, 0, Math.PI / 2] });
    for (const [u, d] of [[0.42, 0.5], [0.52, -0.6]]) add(a, geo.cyl(0.009, 0.006, 0.16, 5), twig, [s * u, 0.04 * Math.sign(d), 0], { rot: [0, 0, s * d + Math.PI / 2] });
    arms.push(a);
  }
  // the scarf
  add(mid, geo.torus(0.24, 0.055), scarfM, [0, 0.28, 0], { rot: [Math.PI / 2, 0, 0] });
  const tail = group(mid, [0.12, 0.26, 0.2]);
  add(tail, rbox(0.11, 0.34, 0.035, 0.015), scarf2, [0, -0.16, 0], { rot: [0.1, 0, 0.12] });
  // the head
  const head = group(body, [0, 1.47, 0]);
  add(head, SPH, snow, [0, 0, 0], { scale: [0.24, 0.23, 0.24] });
  const eyes = [];
  for (const s of [-1, 1]) eyes.push(add(head, SPH, coal, [s * 0.075, 0.05, 0.21], { scale: [0.028, 0.03, 0.02] }));
  const brows = [];
  for (const s of [-1, 1]) { const b = group(head, [s * 0.075, 0.105, 0.2]); add(b, rbox(0.075, 0.018, 0.02, 0.008), coal, [0, 0, 0]); b.rotation.x = -0.2; brows.push(b); }
  add(head, new THREE.ConeGeometry(0.03, 0.2, 12), carrot, [0, 0.0, 0.31], { rot: [Math.PI / 2, 0, 0] });
  const mouth = group(head, [0, -0.085, 0.205]);
  const dots = [];
  for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; dots.push(add(mouth, SPH, coal, [u * 0.07, 0.02 * u * u, 0], { scale: [0.016, 0.016, 0.014] })); }
  // the top hat
  const hat = group(head, [0, 0.2, -0.01]); hat.rotation.set(-0.08, 0, 0.1);
  add(hat, geo.cyl(0.13, 0.13, 0.26, 24), coal, [0, 0.13, 0]);
  add(hat, geo.cyl(0.22, 0.22, 0.015, 28), coal, [0, 0.005, 0]);
  add(hat, geo.cyl(0.132, 0.132, 0.04, 24), toon('#5a2a6a'), [0, 0.04, 0]);
  add(hat, geo.cyl(0.135, 0.135, 0.025, 24), snow, [0, 0.27, 0]);
  return {
    root, body, mid, head, brows, mouth, hat, arms, eyes,
    // talk: 0..1 open; scowl: 0..1
    face(talk = 0, scowl = 0) {
      dots.forEach((d, i) => { const u = (i - 2) / 2; d.position.set(u * (0.07 + 0.01 * talk), 0.02 * u * u * (1 - 2.2 * talk) - 0.02 * talk * (1 - u * u), 0); });
      brows.forEach((b, i) => { const s = i ? 1 : -1; b.rotation.z = s * -0.45 * scowl; b.position.y = 0.105 - 0.015 * scowl; });
    },
  };
}

// breath: soft white puffs that grow, rise and fade
export function buildPuffs(parent, n = 10) {
  const t_ = tex(puffC());
  return Array.from({ length: n }, () => {
    const m = new THREE.SpriteMaterial({ map: t_, transparent: true, depthWrite: false, opacity: 0, color: '#ffffff' });
    const s = new THREE.Sprite(m); s.visible = false; parent.add(s); return s;
  });
}

// a cup of tea on its saucer; origin at the bottom of the saucer
export function buildCup(parent) {
  const g = group(parent);
  const china = toon('#f6f2ea'), blue = toon('#3a5a9a');
  add(g, geo.cyl(0.075, 0.06, 0.012, 24), china, [0, 0.006, 0]);
  add(g, geo.cyl(0.076, 0.076, 0.004, 24), blue, [0, 0.012, 0]);
  const cup = group(g, [0, 0.012, 0]);
  add(cup, geo.cyl(0.045, 0.032, 0.06, 20), china, [0, 0.03, 0]);
  add(cup, geo.cyl(0.0455, 0.0455, 0.008, 20), blue, [0, 0.05, 0]);
  add(cup, new THREE.CircleGeometry(0.041, 20), toon('#8a5a2a'), [0, 0.052, 0], { rot: FLAT, cast: false });
  add(cup, geo.torus(0.018, 0.005), china, [0.05, 0.03, 0], { rot: [0, 0, Math.PI / 2] });
  return { g, cup };
}

export function buildBooks(parent, pos) {
  const g = group(parent, pos);
  const cols = ['#6a2a2a', '#2a4a3a', '#3a3a5a'];
  let y = 0;
  cols.forEach((c, i) => { const h = 0.05 + i * 0.005; add(g, rbox(0.26 - i * 0.02, h, 0.19 - i * 0.01, 0.006), toon(c), [0.01 * i, y + h / 2, 0], { rot: [0, 0.12 * (i - 1), 0] }); y += h; });
  return { g, top: y };
}
