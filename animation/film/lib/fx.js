// Cartoon effects as pure functions of t: opaque outlined smoke puffs that grow and
// shrink, water droplets, ripple rings. Pools of meshes are re-laid every seek.
import * as THREE from 'three';
import { toon, flat } from '../../src/toon.js';
import { hash, clamp } from './time.js';

const SPH = new THREE.SphereGeometry(1, 20, 14);

export class PuffPool {
  constructor(parent, size, color, { outlineScale = 0.7, shadow = false, opts = {} } = {}) {
    this.mat = toon(color, { outlineScale, ...opts });
    this.meshes = [];
    for (let i = 0; i < size; i++) {
      const m = new THREE.Mesh(SPH, this.mat);
      m.visible = false; m.castShadow = shadow; m.frustumCulled = true;
      parent.add(m); this.meshes.push(m);
    }
    this.n = 0;
  }
  begin() { this.n = 0; }
  put(x, y, z, s, sy = s) {
    if (this.n >= this.meshes.length || s <= 0.002) return;
    const m = this.meshes[this.n++];
    m.visible = true; m.position.set(x, y, z); m.scale.set(s, sy, s);
  }
  end() { for (let i = this.n; i < this.meshes.length; i++) this.meshes[i].visible = false; }
  // shrink any puff the lens would sit inside, so a camera move never fills the frame with one flat colour.
  // A puff may be at most (distance - margin) * slope in radius; slope < 0.19 keeps it narrower than a portrait frame.
  avoid(eye, margin = 0.25, slope = 1) {
    for (let i = 0; i < this.n; i++) {
      const m = this.meshes[i], r = Math.max(m.scale.x, m.scale.y);
      const d = Math.hypot(m.position.x - eye[0], m.position.y - eye[1], m.position.z - eye[2]);
      const rMax = Math.max(0, d - margin) * slope;
      if (r > rMax) { const k = rMax / r; if (k < 0.05) m.visible = false; else m.scale.multiplyScalar(k); }
    }
  }
}

// A continuous emitter. origin(ts) gives the spawn point at spawn time ts.
// Puffs rise along vel, drift with a little curl, grow to size then shrink away.
export function emit(pool, t, { t0, t1 = Infinity, rate = 6, life = 2.5, origin, vel = [0, 0.6, 0], spread = 0.15, size = 0.2, grow = 1.0, seed = 1, wobble = 0.15, gate = 1 }) {
  if (gate <= 0) return;
  const kMax = Math.floor((Math.min(t, t1) - t0) * rate);
  const kMin = Math.max(0, Math.ceil((t - life - t0) * rate));
  for (let k = kMin; k <= kMax; k++) {
    const ts = t0 + k / rate, age = t - ts;
    if (age < 0 || age > life) continue;
    const u = age / life;
    const o = typeof origin === 'function' ? origin(ts) : origin;
    const h1 = hash(k * 1.37 + seed), h2 = hash(k * 2.11 + seed * 3.3), h3 = hash(k * 0.73 + seed * 7.1);
    const x = o[0] + vel[0] * age + (h1 - 0.5) * spread * (1 + u * 2) + Math.sin(age * 2.1 + k) * wobble * u;
    const y = o[1] + vel[1] * age + (h3 - 0.5) * spread * 0.5;
    const z = o[2] + vel[2] * age + (h2 - 0.5) * spread * (1 + u * 2) + Math.cos(age * 1.7 + k) * wobble * u;
    const env = Math.sin(Math.min(u * 1.25, 1) * Math.PI * 0.5) * (1 - Math.pow(u, 3));
    const s = size * (0.6 + 0.6 * h1) * (0.5 + grow * u) * env * gate;
    pool.put(x, y, z, s);
  }
}

// Ballistic droplets from a point at time t0.
export function splash(pool, t, { t0, at, n = 18, speed = 3.2, up = 4.5, g = 9.8, size = 0.06, life = 1.1, seed = 3 }) {
  const age = t - t0;
  if (age < 0 || age > life) return;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + hash(i + seed) * 0.6;
    const sp = speed * (0.4 + 0.8 * hash(i * 3.1 + seed));
    const vu = up * (0.5 + 0.7 * hash(i * 5.7 + seed));
    const y = at[1] + vu * age - 0.5 * g * age * age;
    if (y < at[1] - 0.05) continue;
    pool.put(at[0] + Math.cos(a) * sp * age, y, at[2] + Math.sin(a) * sp * age, size * (1 - age / life * 0.5));
  }
}

// Expanding flat rings on water.
export class Ripples {
  constructor(parent, n = 6) {
    this.rings = [];
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), flat('#eaf6ff', { transparent: true, opacity: 0.8 }));
      m.rotation.x = -Math.PI / 2; m.visible = false; m.renderOrder = 1;
      m.material.depthWrite = false;
      parent.add(m); this.rings.push(m);
    }
    this.n = 0;
  }
  begin() { this.n = 0; }
  ring(t, t0, at, { maxR = 1.0, life = 1.2 } = {}) {
    const age = t - t0;
    if (age < 0 || age > life || this.n >= this.rings.length) return;
    const m = this.rings[this.n++];
    const u = age / life, r = 0.05 + maxR * Math.sqrt(u);
    m.visible = true; m.position.set(at[0], at[1], at[2]); m.scale.set(r, r, 1);
    m.material.opacity = 0.85 * (1 - u);
  }
  end() { for (let i = this.n; i < this.rings.length; i++) this.rings[i].visible = false; }
}

export { clamp };
