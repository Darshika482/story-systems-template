// Tiny posable rig built from rounded primitives.
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

export function joint(parent, name, x = 0, y = 0, z = 0) {
  const g = new THREE.Group();
  g.name = name; g.position.set(x, y, z);
  parent.add(g);
  return g;
}

export function mesh(parent, geometry, material, { pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], shadow = true } = {}) {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...pos); m.rotation.set(...rot); m.scale.set(...scale);
  m.castShadow = shadow; m.receiveShadow = false;
  parent.add(m);
  return m;
}

export const geo = {
  sphere: (seg = 40) => new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)),
  capsule: (r, len, seg = 20) => new THREE.CapsuleGeometry(r, len, 10, seg),
  cyl: (rt, rb, h, seg = 28, open = false) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open),
  torus: (r, t, arc = Math.PI * 2) => new THREE.TorusGeometry(r, t, 14, 40, arc),
  lathe: (pts, seg = 48, phiStart = 0, phiLen = Math.PI * 2) =>
    new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg, phiStart, phiLen),
  tube: (pts, r, seg = 40) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), seg, r, 12, false),
};

// A limb segment hanging down from a joint: capsule centred at -len/2.
export function limb(parent, r0, r1, len, material) {
  // tapered capsule: lathe profile from r0 (top) to r1 (bottom) with round caps
  const pts = [];
  const n = 8;
  for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI / 2; pts.push([r0 * Math.sin(a), r0 * Math.cos(a)]); }
  for (let i = 0; i <= n; i++) { const a = Math.PI / 2 + (i / n) * Math.PI / 2; pts.push([r1 * Math.sin(a), -len + r1 * Math.cos(a)]); }
  // lathe wants bottom->top ordering
  const g = geo.lathe(pts.reverse().map(([r, y]) => [Math.max(r, 0.0001), y]), 28);
  return mesh(parent, g, material);
}

// Two-bone IK. shoulder/elbow are joints whose child segment points down local -Y.
// target and pole are in the shoulder's PARENT space.
const _d = V(), _p = V(), _u = V(), _e = V(), _f = V(), _q = new THREE.Quaternion(), _down = V(0, -1, 0);
export function solveIK(shoulder, elbow, L1, L2, target, pole) {
  const s = shoulder.position;
  _d.copy(target).sub(s);
  const dist = Math.min(Math.max(_d.length(), Math.abs(L1 - L2) + 1e-3), L1 + L2 - 1e-3);
  _d.normalize();
  _p.copy(pole).sub(s); _p.addScaledVector(_d, -_p.dot(_d)).normalize();
  const a = Math.acos(THREE.MathUtils.clamp((L1 * L1 + dist * dist - L2 * L2) / (2 * L1 * dist), -1, 1));
  _u.copy(_d).multiplyScalar(Math.cos(a)).addScaledVector(_p, Math.sin(a)).normalize();
  shoulder.quaternion.setFromUnitVectors(_down, _u);
  _e.copy(s).addScaledVector(_u, L1);
  _f.copy(_d).multiplyScalar(dist).add(s).sub(_e).normalize();
  _q.copy(shoulder.quaternion).invert();
  _f.applyQuaternion(_q);
  elbow.quaternion.setFromUnitVectors(_down, _f);
}

export function deg(d) { return d * Math.PI / 180; }
