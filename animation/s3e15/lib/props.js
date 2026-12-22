// Round 15 props: an armchair that isn't (upholstered eyelids, a seam for a mouth, shoes), and the little mantel clock.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../src/toon.js';
import { geo } from '../../src/rig.js';

const rbox = (w, h, d, r = 0.02) => new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2 - 1e-3, h / 2 - 1e-3, d / 2 - 1e-3));
function add(parent, g, m, pos = [0, 0, 0], { rot = [0, 0, 0], scale = [1, 1, 1], cast = true } = {}) {
  const o = new THREE.Mesh(g, m); o.position.set(...pos); o.rotation.set(...rot); o.scale.set(...scale);
  o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o;
}
function group(parent, pos = [0, 0, 0]) { const g = new THREE.Group(); g.position.set(...pos); if (parent) parent.add(g); return g; }

export const TOP_Y = 1.72, EYE_Y = 1.54, EYE_X = 0.115;
export function buildFakeChair(parent) {
  const g = group(parent), b = group(g), col = '#8a5a34', m = toon(col), dk = toon('#6a4224'), pipe = toon('#c8983a');
  add(b, rbox(0.88, 0.4, 0.8, 0.09), m, [0, 0.31, 0]); add(b, rbox(0.6, 0.1, 0.62, 0.05), dk, [0, 0.5, 0.05]);
  add(b, rbox(0.86, TOP_Y - 0.36, 0.24, 0.1), m, [0, (TOP_Y + 0.36) / 2, -0.33]);
  for (const s of [-1, 1]) { add(b, rbox(0.18, 0.34, 0.78, 0.08), m, [s * 0.44, 0.61, 0]); add(b, rbox(0.12, 0.62, 0.34, 0.06), m, [s * 0.42, 1.2, -0.2]); add(b, geo.sphere(14), pipe, [s * 0.44, 0.64, 0.395], { scale: [0.03, 0.03, 0.012] }); }
  // tufted buttons: two rows that are buttons, and one pair that isn't
  for (const y of [1.0, 1.22]) for (const x of [-0.2, 0, 0.2]) add(b, geo.sphere(12), dk, [x, y, -0.206], { scale: [0.017, 0.017, 0.01], cast: false });
  const eyes = [], wh = toon('#fdf8ec'), bl = toon('#17110e');
  for (const s of [-1, 1]) {
    const e = group(b, [s * EYE_X, EYE_Y, -0.212]);
    const ball = add(e, geo.sphere(24), wh, [0, 0, 0], { scale: [0.056, 0.056, 0.03], cast: false }), pu = group(e, [0, 0, 0.026]);
    add(pu, geo.sphere(16), bl, [0, 0, 0], { scale: [0.022, 0.024, 0.008], cast: false }); add(pu, geo.sphere(10), wh, [0.007, 0.009, 0.007], { scale: [0.006, 0.006, 0.003], cast: false });
    const lid = add(e, geo.sphere(24), m, [0, 0, 0.002], { scale: [0.061, 0.061, 0.037], cast: false }), slit = add(e, rbox(0.075, 0.006, 0.006, 0.002), dk, [0, -0.012, 0.037], { cast: false });
    const br = add(e, rbox(0.1, 0.016, 0.014, 0.006), dk, [0, 0.082, 0.004], { cast: false });
    eyes.push({ ball, pu, lid, slit, br, s });
  }
  const mouth = add(b, rbox(0.15, 0.012, 0.01, 0.004), dk, [0, 1.43, -0.206], { cast: false });
  const shoes = [-1, 1].map((s) => { const sh = group(g, [s * 0.17, 0, 0.42]); sh.rotation.y = s * 0.2; add(sh, geo.sphere(18), toon('#14141a'), [0, 0.042, 0.03], { scale: [0.055, 0.045, 0.115] }); add(sh, geo.cyl(0.042, 0.046, 0.1, 14), toon('#e8e2d4'), [0, 0.1, -0.05]); return sh; });
  const legs = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) legs.push(add(b, geo.cyl(0.03, 0.025, 0.12, 8), dk, [sx * 0.36, 0.06, sz * 0.32]));
  return { g, b, set({ open = 0, look = [0, 0], step = 0, lift = 0, wide = 0, flat = false }) {
    for (const e of eyes) {
      const k = 1 + 0.18 * wide; e.ball.visible = e.pu.visible = open > 0.04; e.ball.scale.set(0.056 * k, 0.056 * k, 0.03);
      e.lid.position.y = 0.09 * open * k; e.lid.scale.set(0.061 * (1 - 0.1 * open), 0.061 * (1 - 0.75 * open), 0.037); e.slit.visible = open < 0.3;
      e.pu.position.set(0.024 * look[0], 0.02 * look[1], 0.026); e.pu.scale.setScalar(1 - 0.25 * wide); e.br.position.y = 0.078 + 0.03 * open + 0.012 * wide; e.br.visible = open > 0.1; e.br.rotation.z = -0.22 * e.s * wide;
      if (flat) e.ball.visible = e.pu.visible = false;
    }
    mouth.scale.x = 1 - 0.45 * wide; b.position.y = 0.03 * lift; b.rotation.z = 0.05 * step; b.rotation.y = 0.05 * step;
    shoes[0].position.y = 0.03 * Math.max(0, step); shoes[1].position.y = 0.03 * Math.max(0, -step); shoes[0].position.z = 0.42 + 0.06 * Math.max(0, step); shoes[1].position.z = 0.42 + 0.06 * Math.max(0, -step);
  } };
}
