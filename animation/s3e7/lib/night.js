// Holmes vs. The Machine, round 7 (Morse): 221B at three in the morning. The view out of the window at night (the
// terrace across Baker Street, every window dark but one), the lamp in that window that blinks, a little table by
// Holmes's chair, and the brass stand Iris sits on.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon, canvasTexture, makeCanvas, rng } from '../../src/toon.js';
import { geo } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true, receive = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = receive; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...pos); g.rotation.y = rotY; parent.add(g); return g; }
const noOutline = (m) => { m.userData.outlineParameters = { visible: false }; return m; };

// the window's pane is 1.2 x 1.5; the lit window across the road sits at LAMP_UV (0..1 across, 0..1 up)
export const LAMP_UV = [0.62, 0.56];
function nightC() {
  const c = makeCanvas(256, 320), g = c.getContext('2d'), r = rng(31);
  const gr = g.createLinearGradient(0, 0, 0, 320); gr.addColorStop(0, '#0c1422'); gr.addColorStop(1, '#141a26');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 320);
  g.fillStyle = '#1a1c24'; g.fillRect(0, 60, 256, 260);                    // the terrace opposite
  g.fillStyle = '#22252e'; for (let x = 0; x < 256; x += 64) g.fillRect(x, 60, 2, 260);
  for (let y = 84; y < 320; y += 78) for (let x = 14; x < 256; x += 60) {
    g.fillStyle = '#2c2e36'; g.fillRect(x - 4, y - 4, 38, 58);
    g.fillStyle = '#0e1016'; g.fillRect(x, y, 30, 50);
  }
  // chimney pots against the sky; a gas lamp's glow far below
  g.fillStyle = '#10141c'; for (let x = 20; x < 256; x += 70) g.fillRect(x, 40, 14, 22);
  const lg = g.createRadialGradient(40, 300, 2, 40, 300, 60); lg.addColorStop(0, 'rgba(255,190,110,0.5)'); lg.addColorStop(1, 'rgba(255,190,110,0)');
  g.fillStyle = lg; g.fillRect(0, 230, 120, 90);
  return c;
}
// the plane goes just in front of the day view the room already has (pane centre `at`, facing +z)
export function buildNightView(parent, at) {
  const g = group(parent, at);
  add(g, new THREE.PlaneGeometry(1.2, 1.5), noOutline(new THREE.MeshBasicMaterial({ map: canvasTexture(nightC()), fog: false })), [0, 0, 0], { cast: false });
  // the window opposite: a dark frame, and the lamp behind its glass
  const p = [(LAMP_UV[0] - 0.5) * 1.2, (LAMP_UV[1] - 0.5) * 1.5, 0.001];
  const lampM = noOutline(new THREE.MeshBasicMaterial({ color: '#ffb860', transparent: true, opacity: 1, fog: false }));
  const lamp = add(g, new THREE.PlaneGeometry(0.15, 0.24), lampM, p, { cast: false });
  const haloM = noOutline(new THREE.MeshBasicMaterial({ color: '#ffa850', transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  const halo = add(g, new THREE.CircleGeometry(0.2, 32), haloM, [p[0], p[1], 0.002], { cast: false });
  add(g, new THREE.PlaneGeometry(0.012, 0.24), noOutline(new THREE.MeshBasicMaterial({ color: '#0a0c10', fog: false })), [p[0], p[1], 0.003], { cast: false });
  add(g, new THREE.PlaneGeometry(0.15, 0.012), noOutline(new THREE.MeshBasicMaterial({ color: '#0a0c10', fog: false })), [p[0], p[1], 0.003], { cast: false });
  return {
    g,
    // k: 0 dark .. 1 lit
    set(k) { lampM.color.set('#3a2c20').lerp(new THREE.Color('#ffc070'), k); haloM.opacity = 0.5 * k; halo.visible = k > 0.01; },
    world() { lamp.updateMatrixWorld(true); return lamp.getWorldPosition(new THREE.Vector3()).toArray(); },
  };
}

// a small round wine table with a book and a cold cup of tea on it (Iris's stand goes on it too)
export function buildSideTable(parent, pos, h = 0.62) {
  const g = group(parent, pos);
  const wd = toon('#5a3420'), wdD = toon('#3e2416');
  add(g, geo.cyl(0.24, 0.24, 0.035, 32), wd, [0, h - 0.018, 0]);
  add(g, geo.cyl(0.035, 0.05, h - 0.05, 12), wdD, [0, (h - 0.05) / 2 + 0.02, 0]);
  add(g, geo.cyl(0.16, 0.18, 0.03, 24), wdD, [0, 0.015, 0]);
  // a book under her, a cold cup of tea
  add(g, rbox(0.16, 0.03, 0.22, 0.006), toon('#4a1c1c'), [-0.1, h + 0.015, 0.1], { rot: [0, 0.4, 0] });
  add(g, geo.cyl(0.04, 0.032, 0.06, 18), toon('#e8eef2'), [-0.12, h + 0.06, -0.12]);
  add(g, geo.cyl(0.07, 0.07, 0.006, 20), toon('#e8eef2'), [-0.12, h + 0.003, -0.12]);
  return { g, top: h };
}
