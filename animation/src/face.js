// Hand-drawn faces painted onto a curved shell that wraps the 3D head.
// Features are placed in degrees on the head: az (left -, right +), el (down -, up +).
import * as THREE from 'three';
import { makeCanvas } from './toon.js';

const SPAN = 170;          // horizontal degrees covered by the face canvas
const EL_TOP = 60, EL_BOT = -64;
const W = 1360, H = Math.round(W * (EL_TOP - EL_BOT) / SPAN);
const D = Math.PI / 180;

export const INK_CSS = '#2a1d17';

function sculptShell(g, { taper = 0.25, chin = 1.06, back = 1.06 }) {
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    let sx = 1, sy = 1, sz = 1;
    if (n.y < 0) { const t = n.y * n.y; sx = 1 - taper * t; sy = chin; sz = 1 - taper * t * (n.z < 0 ? 0.9 : 0.25); }
    if (n.z < 0) sz *= back;
    p.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
  }
}

export function createFace(head, shape) {
  const canvas = makeCanvas(W, H);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const geo = new THREE.SphereGeometry(1.006, 96, 64,
    Math.PI / 2 - (SPAN / 2) * D, SPAN * D, (90 - EL_TOP) * D, (EL_TOP - EL_BOT) * D);
  if (shape) sculptShell(geo, shape);
  const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  mat.userData.outlineParameters = { visible: false };
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 2;
  head.add(mesh);
  const ctx = canvas.getContext('2d');
  const P = {
    x: (az) => (az + SPAN / 2) / SPAN * W,
    y: (el) => (EL_TOP - el) / (EL_TOP - EL_BOT) * H,
    s: (deg) => deg / SPAN * W, // degrees -> px
  };
  return {
    mesh,
    draw(fn) { ctx.clearRect(0, 0, W, H); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; fn(ctx, P); tex.needsUpdate = true; },
  };
}

// ---------- drawing helpers (all coordinates in degrees) ----------
export function line(ctx, P, pts, width, color = INK_CSS) {
  ctx.strokeStyle = color; ctx.lineWidth = P.s(width);
  ctx.beginPath();
  pts.forEach(([a, e], i) => (i ? ctx.lineTo(P.x(a), P.y(e)) : ctx.moveTo(P.x(a), P.y(e))));
  ctx.stroke();
}
export function curve(ctx, P, [a0, e0], [ac, ec], [a1, e1], width, color = INK_CSS) {
  ctx.strokeStyle = color; ctx.lineWidth = P.s(width);
  ctx.beginPath(); ctx.moveTo(P.x(a0), P.y(e0)); ctx.quadraticCurveTo(P.x(ac), P.y(ec), P.x(a1), P.y(e1)); ctx.stroke();
}
export function ellipse(ctx, P, a, e, rw, rh, fill, rot = 0) {
  ctx.fillStyle = fill; ctx.beginPath();
  ctx.ellipse(P.x(a), P.y(e), P.s(rw), P.s(rh), rot, 0, Math.PI * 2); ctx.fill();
}
export function shape(ctx, P, pts, fill, stroke, width = 1) {
  ctx.beginPath();
  pts.forEach(([a, e], i) => (i ? ctx.lineTo(P.x(a), P.y(e)) : ctx.moveTo(P.x(a), P.y(e))));
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = P.s(width); ctx.stroke(); }
}
// Brow: centre az/el, half length, tilt in degrees of elevation change from inner to outer end.
export function brow(ctx, P, side, az, el, half, tilt, width, arch = 1.2, color = INK_CSS) {
  const inner = [side * (az - half), el - tilt / 2];
  const outer = [side * (az + half), el + tilt / 2];
  const mid = [side * az, el + arch];
  curve(ctx, P, inner, mid, outer, width, color);
}
