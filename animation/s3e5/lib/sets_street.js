// Holmes vs. The Machine, round 5 (Four Lefts): a London crossroads at night in thick fog, a driverless cab and its
// horse, the wooden box Iris is shut in, the brass receiver Holmes listens on, a cat, the rain.
// World frame: the ground is y = 0 (the pavements); the roads are sunk 0.12. Two roads cross at the origin: one along x
// (|z| < ROAD), one along z (|x| < ROAD). Pavements run from ROAD to FRONT; the four corner blocks of houses stand beyond
// FRONT. Gas lamps stand on the pavement corners and along each arm. Primitives and canvas only.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, rng } from '../../src/toon.js';
import { geo } from '../../src/rig.js';
import { brickTexture, cobbleTexture } from '../../s2e7/lib/sets7.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
const SPH = new THREE.SphereGeometry(1, 20, 14);
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const tex = (c, rep = [1, 1]) => { const t = canvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; return t; };
const plane = (w, h) => new THREE.PlaneGeometry(w, h);
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };
const FLAT = [-Math.PI / 2, 0, 0];
export const GLOW = (c = '#fff0c8', e = '#ffd890', k = 0.9) => noOutline(toon(c, { emissive: e, emissiveIntensity: k }));
const iron = toon('#1e2226'), brass = toon('#c89a3c'), black = toon('#141414');

export const ROAD = 2.6, FRONT = 4.6, ARM = 34;

// ---------------------------------------------------------------- textures
function flagTexture() {
  const c = makeCanvas(256, 256), x = c.getContext('2d'), r = rng(12);
  x.fillStyle = '#4a4c50'; x.fillRect(0, 0, 256, 256);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const v = 70 + Math.floor(r() * 18); x.fillStyle = `rgb(${v},${v + 2},${v + 6})`; x.fillRect(i * 64 + 2, j * 64 + 2, 60, 60); }
  return c;
}
function cardTexture() {      // Moriarty's card, in a neat hand
  const c = makeCanvas(512, 320), x = c.getContext('2d');
  x.fillStyle = '#efe6d2'; x.fillRect(0, 0, 512, 320);
  x.strokeStyle = 'rgba(120,90,60,0.35)'; x.lineWidth = 3; x.strokeRect(14, 14, 484, 292);
  x.fillStyle = '#1a1420'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = 'italic 600 64px "DejaVu Serif", Georgia, serif'; x.fillText('So you do care.', 256, 130);
  x.font = 'italic 700 72px "DejaVu Serif", Georgia, serif'; x.fillText('— M', 330, 232);
  return c;
}
function woodTex(a = '#6a4a2e', b = '#5a3e26', seed = 3) {
  const c = makeCanvas(128, 128), x = c.getContext('2d'), r = rng(seed);
  x.fillStyle = a; x.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 14; i++) { x.fillStyle = b; x.fillRect(0, r() * 128, 128, 1 + r() * 2); }
  x.fillStyle = 'rgba(20,10,4,0.5)'; for (let i = 0; i < 4; i++) x.fillRect(0, i * 32, 128, 2);
  return c;
}

// ---------------------------------------------------------------- the crossroads
export function buildCrossroads(parent) {
  const g = group(parent);
  // the cobbled roads, a little below the pavements
  add(g, plane(ARM * 2 + 20, ARM * 2 + 20), toon('#ffffff', { map: tex(cobbleTexture(), [44, 44]) }), [0, -0.12, 0], { rot: FLAT, cast: false });
  // four corner pavements and their kerbs; the house fronts above them
  const flags = toon('#ffffff', { map: tex(flagTexture(), [18, 18]) });
  const brickA = toon('#ffffff', { map: tex(brickTexture('#5e463e', '#40302c'), [14, 3]) });
  const brickB = toon('#ffffff', { map: tex(brickTexture('#4e4448', '#34303a'), [14, 3]) });
  const sill = toon('#b8b0a0'), dark = noOutline(toon('#10141c')), frame = toon('#d8d0c0'), door = toon('#22201e');
  const lit = GLOW('#ffd890', '#ffb850', 0.75), lit2 = GLOW('#ffe8b8', '#ffc870', 0.6);
  const r = rng(21);
  const WINDOWS = [], LAMPS = [];
  const D = ARM - ROAD;
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const c = [sx * (ROAD + D / 2), 0, sz * (ROAD + D / 2)];
    add(g, new THREE.BoxGeometry(D, 0.12, D), flags, [c[0], -0.06, c[2]], { cast: false });
    // the block of houses: a brick mass, its two fronts facing the two roads
    const H_ = 9 + r() * 2.5, BD = ARM - FRONT;
    add(g, new THREE.BoxGeometry(BD, H_, BD), (sx * sz > 0) ? brickA : brickB, [sx * (FRONT + BD / 2), H_ / 2, sz * (FRONT + BD / 2)], { cast: false });
    // windows and doors on both fronts, a few lit upstairs, the shops dark below
    for (const along of ['x', 'z']) {
      for (let u = FRONT + 1.3; u < ARM - 1; u += 2.3) {
        for (const [y, w, h] of [[1.25, 1.5, 1.7], [4.3, 1.0, 1.4], [7.0, 1.0, 1.4]]) {
          const isDoor = y < 2 && r() < 0.22;
          const on = y > 2 && r() < 0.3;
          const ww = isDoor ? 0.9 : w, hh = isDoor ? 2.1 : h, yy = isDoor ? 1.05 : y;
          let pos, rot;
          if (along === 'x') { pos = [sx * u, yy, sz * FRONT - sz * 0.02]; rot = [0, sz > 0 ? Math.PI : 0, 0]; }
          else { pos = [sx * FRONT - sx * 0.02, yy, sz * u]; rot = [0, sx > 0 ? -Math.PI / 2 : Math.PI / 2, 0]; }
          const m = add(g, plane(ww, hh), isDoor ? door : on ? (r() < 0.5 ? lit : lit2) : dark, pos, { rot, cast: false });
          if (on) WINDOWS.push(pos);
          // a sill under each window (in the plane of the front, so it reads in silhouette)
          if (!isDoor) {
            const sp = along === 'x' ? [pos[0], yy - hh / 2 - 0.04, pos[2] - sz * 0.05] : [pos[0] - sx * 0.05, yy - hh / 2 - 0.04, pos[2]];
            add(g, along === 'x' ? rbox(ww + 0.2, 0.08, 0.14, 0.01) : rbox(0.14, 0.08, ww + 0.2, 0.01), sill, sp, { cast: false });
            if (y < 2) {   // a shop front: a frame bar across
              const bp = along === 'x' ? [pos[0], yy + 0.25, pos[2] - sz * 0.03] : [pos[0] - sx * 0.03, yy + 0.25, pos[2]];
              add(g, along === 'x' ? rbox(ww, 0.05, 0.05, 0.01) : rbox(0.05, 0.05, ww, 0.01), frame, bp, { cast: false });
            }
          }
          m.userData.win = true;
        }
      }
    }
    // the corner lamp, on the pavement corner
    LAMPS.push(lamp(g, [sx * (ROAD + 0.55), 0, sz * (ROAD + 0.55)]));
  }
  // lamps down each arm, both sides, staggered
  for (const s of [-1, 1]) for (const d of [11, 22]) {
    LAMPS.push(lamp(g, [s * d, 0, (d === 11 ? 1 : -1) * (ROAD + 0.55)]));
    LAMPS.push(lamp(g, [(d === 11 ? -1 : 1) * (ROAD + 0.55), 0, s * d]));
  }
  // a few things on the pavements: a pillar box, railings, bollards
  const red = toon('#a8222a');
  const pb = group(g, [ROAD + 1.4, 0, -(ROAD + 2.2)]);
  add(pb, geo.cyl(0.24, 0.24, 1.3, 18), red, [0, 0.65, 0]);
  add(pb, SPH, red, [0, 1.3, 0], { scale: [0.26, 0.14, 0.26] });
  add(pb, rbox(0.26, 0.03, 0.05, 0.01), black, [0, 1.05, 0.23]);
  for (const [x, z] of [[-(ROAD + 0.3), ROAD + 1.6], [-(ROAD + 1.6), ROAD + 0.3], [ROAD + 0.3, ROAD + 1.6], [-(ROAD + 0.3), -(ROAD + 1.6)]]) add(g, geo.cyl(0.07, 0.09, 0.75, 10), iron, [x, 0.375, z]);
  return { g, LAMPS, WINDOWS };
}
function lamp(parent, p) {
  const lp = group(parent, p);
  add(lp, geo.cyl(0.05, 0.08, 3.0, 10), iron, [0, 1.5, 0]);
  add(lp, geo.cyl(0.1, 0.1, 0.12, 10), iron, [0, 0.06, 0]);
  add(lp, rbox(0.3, 0.04, 0.3, 0.01), iron, [0, 3.0, 0]);
  add(lp, geo.cyl(0.18, 0.12, 0.4, 4), GLOW('#fff2c8', '#ffcf70', 1.2), [0, 3.22, 0], { rot: [0, Math.PI / 4, 0], cast: false });
  add(lp, new THREE.ConeGeometry(0.24, 0.16, 4), iron, [0, 3.5, 0], { rot: [0, Math.PI / 4, 0] });
  return [p[0], 3.2, p[2]];
}

// ---------------------------------------------------------------- the horse: a calm dark bay, walking on its own
// Root at the ground under its middle, facing +z. pose(phase, amt, { head, snort, ears }) sets the legs, neck and tail.
export function buildHorse(parent) {
  const root = group(parent);
  const coat = toon('#6a4630'), dark_ = toon('#2a1c16'), hoofM = toon('#1a1614'), muzzle = toon('#4a3226');
  const body = group(root, [0, 0, 0]);
  add(body, SPH, coat, [0, 1.28, 0], { scale: [0.36, 0.4, 0.92] });
  add(body, SPH, coat, [0, 1.3, 0.58], { scale: [0.35, 0.42, 0.42] });
  add(body, SPH, coat, [0, 1.32, -0.6], { scale: [0.38, 0.42, 0.46] });
  // harness: a collar, a saddle pad and a girth, traces
  const leather = toon('#1e1612');
  add(body, rbox(0.62, 0.06, 0.34, 0.02), leather, [0, 1.68, 0.18]);
  add(body, geo.torus(0.39, 0.028), leather, [0, 1.28, 0.2], { scale: [0.97, 1.08, 1] });
  // legs: [x, z, front?]
  const legs = [];
  for (const [x, z, front] of [[0.19, 0.6, true], [-0.19, 0.6, true], [0.2, -0.64, false], [-0.2, -0.64, false]]) {
    const hip = group(body, [x, 1.04, z]);
    add(hip, SPH, coat, [0, -0.06, 0], { scale: [0.13, 0.2, 0.16] });
    add(hip, geo.cyl(0.085, 0.065, 0.5, 10), coat, [0, -0.27, 0]);
    const knee = group(hip, [0, -0.52, 0]);
    add(knee, SPH, coat, [0, 0, 0], { scale: [0.07, 0.07, 0.07] });
    add(knee, geo.cyl(0.05, 0.045, 0.42, 10), coat, [0, -0.21, 0]);
    add(knee, geo.cyl(0.055, 0.062, 0.1, 10), hoofM, [0, -0.47, 0.01]);
    add(knee, geo.cyl(0.07, 0.07, 0.05, 10), dark_, [0, -0.39, 0]);       // the fetlock hair
    legs.push({ hip, knee, front });
  }
  // the neck and the head
  const neck = group(body, [0, 1.42, 0.78]);
  const nk = group(neck); nk.rotation.x = 0.72;
  add(nk, geo.cyl(0.16, 0.24, 0.8, 14), coat, [0, 0.36, 0]);
  for (let i = 0; i < 7; i++) add(nk, rbox(0.06, 0.12, 0.1, 0.02), dark_, [0, 0.1 + i * 0.1, -0.15 - 0.02 * Math.sin(i)], { cast: false });   // the mane
  const head = group(nk, [0, 0.76, 0.02]); head.rotation.x = -0.2;
  add(head, SPH, coat, [0, 0.05, 0.14], { scale: [0.14, 0.15, 0.3] });
  add(head, SPH, muzzle, [0, -0.02, 0.4], { scale: [0.115, 0.12, 0.14] });
  for (const s of [-1, 1]) {
    add(head, SPH, toon('#0a0808'), [s * 0.05, -0.02, 0.53], { scale: [0.02, 0.025, 0.012], cast: false });                // nostrils
    add(head, SPH, toon('#100c0a'), [s * 0.12, 0.1, 0.16], { scale: [0.03, 0.035, 0.035], cast: false });                  // eyes
    add(head, SPH, toon('#ffffff'), [s * 0.142, 0.115, 0.175], { scale: [0.008, 0.008, 0.008], cast: false });
    add(head, new THREE.ConeGeometry(0.045, 0.16, 8), coat, [s * 0.075, 0.2, -0.04], { rot: [-0.3, 0, s * 0.25] });      // ears
    add(head, rbox(0.012, 0.09, 0.1, 0.004), leather, [s * 0.15, 0.08, 0.2], { cast: false });                              // blinkers
  }
  add(head, rbox(0.06, 0.05, 0.12, 0.02), dark_, [0, 0.2, 0.12], { cast: false });            // the forelock
  add(head, geo.torus(0.13, 0.012), leather, [0, 0.02, 0.36], { rot: [0, Math.PI / 2, 0], scale: [1, 1, 1.1] });   // the noseband
  // the tail
  const tail = group(body, [0, 1.42, -1.02]);
  add(tail, geo.cyl(0.05, 0.09, 0.7, 10), dark_, [0, -0.33, -0.08], { rot: [0.25, 0, 0] });
  // a puff of breath at the nostrils, for the snort
  const puffs = [];
  const puffM = noOutline(toon('#dfe6ee', { transparent: true, opacity: 0.55 }));
  for (let i = 0; i < 6; i++) { const p = add(head, SPH, puffM, [0, -0.05, 0.6], { cast: false, receive: false }); p.visible = false; puffs.push(p); }
  const nose = () => { head.updateMatrixWorld(true); return head.localToWorld(new THREE.Vector3(0, -0.02, 0.55)).toArray(); };
  return {
    root, body, head, neck, nk, nose,
    pose(phase, amt = 1, { headUp = 0, snort = -1 } = {}) {
      // a four-beat walk: left hind, left fore, right hind, right fore
      const off = [0.25, 0.75, 0.0, 0.5];
      legs.forEach((L, i) => {
        const a = 2 * Math.PI * (phase + off[i]);
        L.hip.rotation.x = -amt * 0.36 * Math.sin(a);
        L.knee.rotation.x = amt * (L.front ? 0.7 : 0.55) * Math.max(0, Math.cos(a)) ** 1.5 * (L.front ? 1 : -0.7);
      });
      body.position.y = -0.025 * amt * Math.abs(Math.sin(2 * Math.PI * phase * 2));
      neck.rotation.x = 0.06 * amt * Math.sin(4 * Math.PI * phase) - 0.25 * headUp;
      tail.rotation.x = 0.1 * Math.sin(phase * 5.1) * amt;
      tail.rotation.z = 0.08 * Math.sin(phase * 3.3);
      // the snort: the head tosses, a puff blows out
      const s = snort >= 0 && snort < 1.2 ? snort : -1;
      head.rotation.z = s >= 0 ? 0.12 * Math.sin(s * 14) * Math.exp(-s * 3) : 0;
      puffs.forEach((p, i) => {
        const u = s - i * 0.04;
        p.visible = u > 0 && u < 0.9;
        if (!p.visible) return;
        const k = u / 0.9;
        p.position.set(Math.sin(i * 2.4) * 0.05 * k, -0.08 - 0.12 * k, 0.6 + 0.5 * k + i * 0.03);
        p.scale.setScalar(0.03 + 0.09 * k);
        p.material.opacity = 0.5 * (1 - k);
      });
    },
  };
}

// ---------------------------------------------------------------- the cab: two big wheels, an open front, an empty perch
// Root at the ground under the axle, facing +z (the horse goes ahead, its root at z = HITCH).
export const HITCH = 2.25;
export function buildCab(parent) {
  const g = group(parent);
  const body = group(g);
  const paint = toon('#1c2430'), trim = toon('#8a6a2c'), wheelM = toon('#5a2a1e'), seat = toon('#5a1e22');
  // the compartment over the axle: back, sides, a rounded roof, the floor; open at the front
  add(body, rbox(1.2, 1.3, 0.08, 0.02), paint, [0, 1.55, -0.5]);
  for (const s of [-1, 1]) {
    add(body, rbox(0.08, 1.3, 1.0, 0.02), paint, [s * 0.6, 1.55, -0.02]);
    add(body, rbox(0.05, 0.42, 0.34, 0.01), noOutline(toon('#2a3646')), [s * 0.64, 1.78, -0.1], { cast: false });   // side windows
  }
  add(body, rbox(1.32, 0.1, 1.2, 0.05), paint, [0, 2.24, -0.02]);
  add(body, rbox(1.2, 0.06, 1.05, 0.01), paint, [0, 0.9, 0.02]);
  add(body, rbox(1.08, 0.12, 0.42, 0.04), seat, [0, 1.25, -0.25]);
  add(body, rbox(1.08, 0.5, 0.08, 0.04), seat, [0, 1.52, -0.44]);
  // the low folding doors at the front, swung open, and the footboard reaching forward, where the box sits
  for (const s of [-1, 1]) add(body, rbox(0.06, 0.46, 0.5, 0.01), paint, [s * 0.62, 1.15, 0.72], { rot: [0, s * 0.5, 0] });
  add(body, rbox(1.1, 0.06, 0.6, 0.02), paint, [0, 1.0, 0.78]);
  add(body, rbox(1.1, 0.03, 0.04, 0.01), trim, [0, 1.04, 1.07]);
  for (const s of [-1, 1]) add(body, rbox(0.03, 0.5, 0.03, 0.01), trim, [s * 0.56, 1.28, 0.5]);
  // the driver's perch, high at the back, and nobody on it; the reins hang loose
  add(body, rbox(0.5, 0.08, 0.36, 0.02), seat, [0, 2.55, -0.72]);
  add(body, rbox(0.06, 0.5, 0.06, 0.01), paint, [0, 2.28, -0.65]);
  for (const s of [-1, 1]) add(body, geo.cyl(0.008, 0.008, 1.8, 6), toon('#2a1c14'), [s * 0.12, 2.1, 0.2], { rot: [1.2, 0, 0], cast: false });
  // two lamps on the front corners, lit
  const lampsW = [];
  for (const s of [-1, 1]) {
    add(body, rbox(0.1, 0.16, 0.1, 0.02), black, [s * 0.66, 1.62, 0.5]);
    add(body, rbox(0.07, 0.1, 0.02, 0.01), GLOW('#f0d8a0', '#e0a050', 0.55), [s * 0.66, 1.62, 0.555], { cast: false });
    lampsW.push([s * 0.66, 1.62, 0.6]);
  }
  // the shafts, forward to the horse
  for (const s of [-1, 1]) add(g, geo.cyl(0.03, 0.03, HITCH + 0.4, 8), trim, [s * 0.52, 1.05, 0.55 + (HITCH + 0.4) / 2 - 0.2], { rot: [Math.PI / 2 - 0.04, 0, 0] });
  // the wheels: rim, hub, twelve spokes
  const wheels = [];
  for (const s of [-1, 1]) {
    const w = group(g, [s * 0.86, 0.75, 0]);
    const spin = group(w);
    add(spin, geo.torus(0.72, 0.035), wheelM, [0, 0, 0], { rot: [0, Math.PI / 2, 0] });
    add(spin, geo.cyl(0.08, 0.08, 0.16, 12), wheelM, [0, 0, 0], { rot: [0, 0, Math.PI / 2] });
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; add(spin, geo.cyl(0.015, 0.015, 0.7, 6), wheelM, [0, 0.36 * Math.cos(a), 0.36 * Math.sin(a)], { rot: [a, 0, 0] }); }
    wheels.push(spin);
  }
  add(g, geo.cyl(0.035, 0.035, 1.8, 8), iron, [0, 0.75, 0], { rot: [0, 0, Math.PI / 2] });
  return { g, body, wheels, lampsW, BOX_LOCAL: [-0.34, 1.03, 0.86] };
}

// ---------------------------------------------------------------- the box, with Iris inside; the card under its lid
export const BOX = [0.42, 0.24, 0.3];          // outside size; the box's origin is its bottom centre
export function buildBox(parent) {
  const g = group(parent);
  const wood = toon('#ffffff', { map: tex(woodTex(), [1, 1]) });
  const inner = toon('#1c130c');
  const [w, h, d] = BOX, t_ = 0.018;
  add(g, rbox(w, t_, d, 0.004), wood, [0, t_ / 2, 0]);
  for (const s of [-1, 1]) {
    add(g, rbox(t_, h, d, 0.004), wood, [s * (w / 2 - t_ / 2), h / 2, 0]);
    add(g, rbox(w, h, t_, 0.004), wood, [0, h / 2, s * (d / 2 - t_ / 2)]);
  }
  // the inside faces, dark (so the inside reads as a dark box whatever the street lighting)
  add(g, plane(w - 2 * t_, d - 2 * t_), noOutline(inner), [0, t_ + 0.001, 0], { rot: FLAT, cast: false });
  for (const s of [-1, 1]) {
    add(g, plane(d - 2 * t_, h - t_), noOutline(inner), [s * (w / 2 - t_ - 0.001), h / 2 + t_ / 2, 0], { rot: [0, -s * Math.PI / 2, 0], cast: false });
    add(g, plane(w - 2 * t_, h - t_), noOutline(inner), [0, h / 2 + t_ / 2, s * (d / 2 - t_ - 0.001)], { rot: [0, s > 0 ? Math.PI : 0, 0], cast: false });
  }
  // two rope handles
  for (const s of [-1, 1]) add(g, geo.torus(0.035, 0.007, Math.PI), toon('#a08458'), [s * (w / 2 + 0.004), h * 0.66, 0], { rot: [0, Math.PI / 2, 0] });
  // the lid: two boards with a crack between them; the light comes through the crack. The card is taped under it.
  const lid = group(g, [0, h, 0]);
  const bw = (w - 0.012) / 2;
  for (const s of [-1, 1]) add(lid, rbox(bw, t_, d + 0.01, 0.004), wood, [s * (bw / 2 + 0.006), t_ / 2, 0]);
  const crack = add(lid, plane(0.012, d - 0.03), noOutline(new THREE.MeshBasicMaterial({ color: '#fff2d0' })), [0, t_ * 0.6, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  const crackUp = add(lid, plane(0.012, d - 0.03), noOutline(new THREE.MeshBasicMaterial({ color: '#2a1c12' })), [0, t_ * 0.9, 0], { rot: FLAT, cast: false });
  const card = add(lid, plane(0.2, 0.125), noOutline(toon('#ffffff', { map: canvasTexture(cardTexture()) })), [0.02, -0.002, 0], { rot: [Math.PI / 2, 0, 0], cast: false });
  // Iris inside: her lens lying face up on a scrap of cloth
  add(g, rbox(0.2, 0.012, 0.16, 0.004), toon('#4a3a5a'), [0.04, t_ + 0.006, 0.02], { cast: false });
  const lens = buildLens(g);
  lens.j.position.set(0.04, t_ + 0.03, 0.02); lens.j.rotation.set(-Math.PI / 2, 0, 0.4);
  return { g, lid, crack, crackUp, card, lens };
}
export function buildLens(parent) {
  const j = new THREE.Group(); parent.add(j);
  const sb = toon('#8a6a2c'), sb2 = toon('#6e5222');
  add(j, geo.cyl(0.03, 0.03, 0.014, 28), sb, [0, 0, 0], { rot: [Math.PI / 2, 0, 0] });
  add(j, geo.torus(0.03, 0.005), sb2, [0, 0, 0.007]);
  add(j, new THREE.CircleGeometry(0.024, 28), noOutline(toon('#0c1418')), [0, 0, 0.0075], { cast: false });
  const glowM = noOutline(new THREE.MeshBasicMaterial({ color: '#6ff4ff' }));
  const ring = add(j, new THREE.RingGeometry(0.008, 0.017, 32), glowM, [0, 0, 0.0085], { cast: false });
  const dot = add(j, new THREE.CircleGeometry(0.004, 16), noOutline(new THREE.MeshBasicMaterial({ color: '#ffffff' })), [0.006, 0.006, 0.009], { cast: false });
  for (let i = 0; i < 4; i++) add(j, SPH, sb, [0.034 * Math.cos(i * Math.PI / 2 + 0.78), 0.034 * Math.sin(i * Math.PI / 2 + 0.78), 0.004], { scale: [0.004, 0.004, 0.004], cast: false });
  j.scale.setScalar(1.25);
  const base = new THREE.Color('#6ff4ff'), low = new THREE.Color('#ff5a4a');
  return {
    j,
    // k: ring size 0..1; glow 0 (dark) .. 1; warn 0..1 shifts toward red
    at(k = 0.5, glow = 1, warn = 0) {
      ring.scale.setScalar(0.55 + 0.75 * k); ring.visible = glow > 0.02;
      glowM.color.copy(base).lerp(low, warn).multiplyScalar(0.2 + 0.85 * glow); dot.visible = glow > 0.25;
    },
    world(v = new THREE.Vector3()) { j.updateMatrixWorld(true); return j.localToWorld(v.set(0, 0, 0.01)).toArray(); },
  };
}

// ---------------------------------------------------------------- the brass receiver Holmes holds to his ear
export function buildReceiver(parent) {
  const g = group(parent);
  add(g, geo.cyl(0.026, 0.02, 0.09, 14), brass, [0, 0, 0]);
  add(g, geo.cyl(0.034, 0.034, 0.012, 16), brass, [0, 0.05, 0]);
  add(g, new THREE.CircleGeometry(0.026, 16), noOutline(toon('#2a2016')), [0, 0.0565, 0], { rot: [-Math.PI / 2, 0, 0], cast: false });
  add(g, SPH, GLOW('#6ff4ff', '#6ff4ff', 1.2), [0, -0.02, 0.022], { scale: [0.006, 0.006, 0.006], cast: false });
  return g;
}

// ---------------------------------------------------------------- a black cat, for the second corner
export function buildCat(parent) {
  const g = group(parent);
  const fur = toon('#18161a');
  add(g, SPH, fur, [0, 0.2, 0], { scale: [0.09, 0.09, 0.2] });
  const head = group(g, [0, 0.27, 0.2]);
  add(head, SPH, fur, [0, 0, 0], { scale: [0.08, 0.07, 0.075] });
  for (const s of [-1, 1]) {
    add(head, new THREE.ConeGeometry(0.03, 0.06, 6), fur, [s * 0.045, 0.06, -0.01]);
    add(head, SPH, GLOW('#d8f070', '#c8e040', 1.0), [s * 0.03, 0.01, 0.065], { scale: [0.014, 0.012, 0.008], cast: false });
  }
  const tail = group(g, [0, 0.24, -0.19]);
  add(tail, geo.cyl(0.015, 0.02, 0.28, 8), fur, [0, 0.12, -0.04], { rot: [-0.4, 0, 0] });
  const legs = [];
  for (const [x, z] of [[0.05, 0.12], [-0.05, 0.12], [0.05, -0.12], [-0.05, -0.12]]) { const l = group(g, [x, 0.17, z]); add(l, geo.cyl(0.018, 0.016, 0.17, 6), fur, [0, -0.085, 0]); legs.push(l); }
  return { g, pose(ph) { legs.forEach((l, i) => { l.rotation.x = 0.9 * Math.sin(ph * 2 * Math.PI + (i < 2 ? 0 : Math.PI)); }); tail.rotation.x = -0.5; } };
}

// ---------------------------------------------------------------- rain: thin streaks round a point, cycling down
export function buildRain(parent, n = 260) {
  const m = noOutline(new THREE.MeshBasicMaterial({ color: '#b8c8dc', transparent: true, opacity: 0.45, depthWrite: false }));
  const gm = new THREE.BoxGeometry(0.006, 0.34, 0.006);
  const mesh = new THREE.InstancedMesh(gm, m, n); mesh.frustumCulled = false; mesh.castShadow = false; mesh.receiveShadow = false;
  parent.add(mesh);
  const r = rng(77), P = [];
  for (let i = 0; i < n; i++) P.push([r() * 2 - 1, r(), r() * 2 - 1, 0.8 + r() * 0.4]);
  const M = new THREE.Matrix4();
  return {
    mesh,
    at(t, c, k = 1, R = 4) {
      mesh.visible = k > 0.01;
      if (!mesh.visible) return;
      const cnt = Math.floor(n * k);
      for (let i = 0; i < n; i++) {
        const [x, y0, z, sp] = P[i];
        const y = 5 * (((y0 - t * 1.6 * sp) % 1) + 1) % 5;
        M.makeTranslation(c[0] + x * R, c[1] - 1.2 + y, c[2] + z * R);
        if (i >= cnt) M.makeScale(0, 0, 0);
        mesh.setMatrixAt(i, M);
      }
      mesh.instanceMatrix.needsUpdate = true;
    },
  };
}
