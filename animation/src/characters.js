// Character builders for the series: YOU (modern everyman) and SHERLOCK HOLMES.
// Every character faces +Z with feet on y = 0. Units are metres.
import * as THREE from 'three';
import { toon, flat, canvasTexture, tweedTexture } from './toon.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { joint, mesh, geo, limb, solveIK, deg } from './rig.js';
import { createFace, line, curve, ellipse, shape, brow, INK_CSS } from './face.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

// ---------------------------------------------------------------- shared parts
export function buildLeg(parent, side, o) {
  const hip = joint(parent, `hip${side}`, side * o.hipX, 0, 0);
  limb(hip, o.thighR[0], o.thighR[1], o.thigh, o.legMat);
  const knee = joint(hip, `knee${side}`, 0, -o.thigh, 0);
  limb(knee, o.shinR[0], o.shinR[1], o.shin, o.legMat);
  const ankle = joint(knee, `ankle${side}`, 0, -o.shin, 0);
  o.foot(ankle, side);
  return { hip, knee, ankle };
}

export function buildArm(parent, side, o) {
  const shoulder = joint(parent, `shoulder${side}`, side * o.shoulderX, o.shoulderY, 0);
  limb(shoulder, o.upperR[0], o.upperR[1], o.upper, o.sleeveMat);
  const elbow = joint(shoulder, `elbow${side}`, 0, -o.upper, 0);
  limb(elbow, o.foreR[0], o.foreR[1], o.fore, o.sleeveMat);
  if (o.cuffMat) mesh(elbow, geo.cyl(o.foreR[1] + 0.006, o.foreR[1] + 0.004, 0.04), o.cuffMat, { pos: [0, -o.fore + 0.015, 0] });
  const wrist = joint(elbow, `wrist${side}`, 0, -o.fore, 0);
  const hand = joint(wrist, `hand${side}`);
  // mitten hand: thin palm (x), fingers, thumb towards +z
  mesh(hand, geo.sphere(), o.skinMat, { pos: [0, -0.045, 0], scale: [0.019, 0.048, 0.038] });
  mesh(hand, geo.sphere(), o.skinMat, { pos: [0, -0.092, 0.004], scale: [0.017, 0.036, 0.034] });
  mesh(hand, geo.capsule(0.0105, 0.034), o.skinMat, { pos: [side * -0.004, -0.048, 0.04], rot: [deg(35), 0, 0] });
  return { shoulder, elbow, wrist, hand, L1: o.upper, L2: o.fore };
}

// Sphere sculpted into a head: tapered jaw, longer chin, fuller back of skull.
export function sculpt(g, { taper = 0.25, chin = 1.06, back = 1.06 } = {}) {
  const p = g.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = v.clone().normalize();
    let sx = 1, sy = 1, sz = 1;
    if (n.y < 0) { const t = n.y * n.y; sx = 1 - taper * t; sy = chin; sz = 1 - taper * t * (n.z < 0 ? 0.9 : 0.25); }
    if (n.z < 0) sz *= back;
    p.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
  }
  g.computeVertexNormals();
  return g;
}
export function headGeo(shape) {
  let g = new THREE.SphereGeometry(1, 72, 54);
  g.deleteAttribute('uv'); g.deleteAttribute('normal');
  g = mergeVertices(g);
  return sculpt(g, shape);
}

export function placeOnHead(head, R, az, el, out = 1) {
  const a = deg(az), e = deg(el);
  return V(Math.sin(a) * Math.cos(e) * R[0] * out, Math.sin(e) * R[1] * out, Math.cos(a) * Math.cos(e) * R[2] * out);
}

// Generic character object with pose helpers.
export function finish(root, parts, drawFace, exprs) {
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _pq = new THREE.Quaternion(), _rq = new THREE.Quaternion();
  const api = {
    root, parts, exprs,
    aimHand(side, finger, palm) {
      const a = side < 0 ? parts.armR : parts.armL;
      const Y = finger.clone().normalize().negate();
      const X = palm.clone().addScaledVector(Y, -palm.dot(Y)).normalize();
      const Z = new THREE.Vector3().crossVectors(X, Y);
      _q.setFromRotationMatrix(_m.makeBasis(X, Y, Z));
      root.updateMatrixWorld(true);
      a.wrist.parent.getWorldQuaternion(_pq); root.getWorldQuaternion(_rq);
      a.wrist.quaternion.copy(_pq.invert().multiply(_rq).multiply(_q));
    },
    expression: 'neutral',
    setExpression(name) { api.expression = name; parts.face.draw((ctx, P) => drawFace(ctx, P, exprs[name] || exprs.neutral)); },
    // target / pole in character-root space
    reach(side, target, pole) {
      const a = side < 0 ? parts.armR : parts.armL;
      root.updateMatrixWorld(true);
      const par = a.shoulder.parent;
      const toLocal = (v) => par.worldToLocal(root.localToWorld(v.clone()));
      solveIK(a.shoulder, a.elbow, a.L1, a.L2, toLocal(target), toLocal(pole));
    },
  };
  return api;
}

// ---------------------------------------------------------------- YOU
export function buildYou() {
  const skin = toon('#e9b994');
  const navy = toon('#283d68');
  const navyDark = toon('#1d2d50');
  const jog = toon('#8f939b');
  const jogDark = toon('#777b84');
  const white = toon('#f4f4f1');
  const sole = toon('#c3c6cc');
  const hairMat = toon('#6a4329');
  const phoneMat = toon('#1d1f24');

  const root = new THREE.Group(); root.name = 'you';
  const pelvis = joint(root, 'pelvis', 0, 0.93, 0);
  mesh(pelvis, geo.sphere(), jog, { pos: [0, -0.035, 0], scale: [0.148, 0.1, 0.092] });

  const sneaker = (ankle, side) => {
    const f = joint(ankle, 'foot');
    mesh(f, geo.sphere(), white, { pos: [0, -0.03, 0.045], scale: [0.054, 0.045, 0.128] });
    mesh(f, geo.sphere(), sole, { pos: [0, -0.063, 0.045], scale: [0.06, 0.02, 0.138] });
    mesh(f, geo.cyl(0.05, 0.05, 0.045), jogDark, { pos: [0, 0.03, 0] });
  };
  const legOpts = { hipX: 0.085, thigh: 0.43, shin: 0.42, thighR: [0.074, 0.062], shinR: [0.062, 0.05], legMat: jog, foot: sneaker };
  const legR = buildLeg(pelvis, -1, legOpts);
  const legL = buildLeg(pelvis, 1, legOpts);

  const chest = joint(pelvis, 'chest', 0, 0, 0);
  // hoodie body (lathe, then flattened front-to-back)
  const prof = [[0.152, 0.855], [0.170, 0.89], [0.173, 0.98], [0.168, 1.08], [0.178, 1.2], [0.196, 1.32], [0.2, 1.4], [0.182, 1.46], [0.125, 1.505], [0.072, 1.535]]
    .map(([r, y]) => [r, y - 0.93]);
  mesh(chest, geo.lathe(prof, 56), navy, { scale: [1, 1, 0.64] });
  mesh(chest, geo.torus(0.155, 0.02), navyDark, { pos: [0, 0.875 - 0.93, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 0.64, 1] });
  mesh(chest, geo.sphere(), toon('#2b416f', { outlineScale: 0.6 }), { pos: [0, 0.995 - 0.93, 0.099], scale: [0.125, 0.058, 0.014] }); // kangaroo pocket
  mesh(chest, geo.sphere(), navy, { pos: [0, 1.47 - 0.93, -0.088], scale: [0.15, 0.1, 0.075] }); // hood
  mesh(chest, geo.torus(0.072, 0.026), navy, { pos: [0, 1.52 - 0.93, 0.012], rot: [deg(72), 0, 0] });
  for (const s of [-1, 1]) {
    mesh(chest, geo.capsule(0.0065, 0.1), white, { pos: [s * 0.03, 1.415 - 0.93, 0.128], rot: [deg(-8), 0, s * deg(4)] });
  }

  const armOpts = { shoulderX: 0.188, shoulderY: 1.43 - 0.93, upper: 0.29, fore: 0.255, upperR: [0.064, 0.056], foreR: [0.054, 0.047], sleeveMat: navy, cuffMat: navyDark, skinMat: skin };
  const armR = buildArm(chest, -1, armOpts);
  const armL = buildArm(chest, 1, armOpts);

  const neck = joint(chest, 'neck', 0, 1.52 - 0.93, 0);
  mesh(neck, geo.cyl(0.045, 0.048, 0.12), skin, { pos: [0, 0.04, 0] });
  const headJ = joint(neck, 'head', 0, 0.075, 0);
  const R = [0.098, 0.118, 0.106];
  const YOU_HEAD = { taper: 0.26, chin: 1.04, back: 1.05 };
  const head = mesh(headJ, headGeo(YOU_HEAD), skin, { pos: [0, 0.095, 0], scale: R });
  const face = createFace(head, YOU_HEAD);
  for (const s of [-1, 1]) mesh(headJ, geo.sphere(), skin, { pos: [s * 0.094, 0.088, -0.006], scale: [0.017, 0.03, 0.013] });
  mesh(headJ, geo.sphere(), toon('#e9b994', { outlineScale: 0.38 }), { pos: [0, 0.076, 0.104], rot: [deg(-18), 0, 0], scale: [0.0125, 0.02, 0.016] });

  // hair: tilted cap + messy tufts
  const hair = joint(headJ, 'hair', 0, 0.095, 0);
  mesh(hair, new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, 1.9), hairMat, { pos: [0, 0.008, -0.004], rot: [deg(-46), 0, 0], scale: [0.107, 0.124, 0.114] }).material.side = THREE.DoubleSide;
  const tufts = [
    // az, el, len, flow(x,y,z), width
    [-34, 36, 0.06, [-0.5, -0.2, 0.8], 0.028], [-14, 40, 0.065, [-0.2, -0.35, 0.9], 0.03], [6, 41, 0.066, [0.15, -0.3, 0.9], 0.03],
    [24, 38, 0.062, [0.5, -0.25, 0.8], 0.028], [42, 30, 0.05, [0.8, -0.3, 0.4], 0.024], [-48, 26, 0.05, [-0.85, -0.3, 0.3], 0.024],
    [-20, 62, 0.06, [-0.3, 0.6, 0.6], 0.03], [12, 66, 0.06, [0.3, 0.7, 0.5], 0.03], [-4, 80, 0.055, [0, 0.9, -0.3], 0.03],
    [60, 40, 0.05, [0.9, 0.1, -0.2], 0.026], [-62, 42, 0.05, [-0.9, 0.1, -0.2], 0.026], [150, 50, 0.05, [0.2, 0.4, -0.9], 0.028],
    [-150, 48, 0.05, [-0.2, 0.4, -0.9], 0.028], [180, 30, 0.05, [0, 0.0, -1], 0.03],
  ];
  const tuftGroup = joint(hair, 'tufts');
  for (const [az, el, len, flow, w] of tufts) {
    const p = placeOnHead(null, [0.107, 0.124, 0.114], az, el, 0.93);
    const m = mesh(tuftGroup, geo.sphere(24), hairMat, { pos: [p.x, p.y, p.z], scale: [w, len, w * 0.8] });
    m.quaternion.setFromUnitVectors(UP, V(...flow).normalize());
  }
  const messy = joint(hair, 'messy'); messy.visible = false;
  for (const [az, el, flow] of [[-30, 70, [-0.6, 0.8, 0.1]], [30, 72, [0.7, 0.7, 0]], [0, 88, [0.1, 1, 0.2]], [70, 55, [1, 0.5, 0]]]) {
    const p = placeOnHead(null, [0.107, 0.124, 0.114], az, el, 0.95);
    const m = mesh(messy, geo.sphere(24), hairMat, { pos: [p.x, p.y, p.z], scale: [0.022, 0.06, 0.02] });
    m.quaternion.setFromUnitVectors(UP, V(...flow).normalize());
  }

  // phone, held in the right hand
  const phone = mesh(armR.hand, new THREE.BoxGeometry(0.075, 0.15, 0.01), phoneMat, { pos: [0.02, -0.085, 0.03], rot: [0, deg(-80), 0] });

  const parts = { pelvis, chest, neck, headJ, head, face, hair, messy, armR, armL, legR, legL, phone };

  const EXPR = {
    neutral: { eye: [4.2, 5.6], brow: [16, 1, 0, 0], mouth: 'smile' },
    confused: { eye: [4.2, 5.6], brow: [19, -6, 13, 5], mouth: 'squiggle', tilt: 9 },
    shocked: { eye: [5.2, 7.2], brow: [23, -2, 23, -2], mouth: 'open', sclera: true },
    nervous: { eye: [4.0, 5.4], brow: [19, -7, 19, -7], mouth: 'grin', sweat: true },
    exhausted: { eye: [4.2, 5.6], lid: 0.55, brow: [13, -5, 13, -5], mouth: 'flat', circles: true, messy: true },
    cough: { closed: true, brow: [14, -8, 14, -8], mouth: 'open' },
    happy: { eye: [4.2, 5.6], brow: [20, 2, 20, 2], mouth: 'grin' },
    worried: { eye: [4.2, 5.6], brow: [20, -9, 20, -9], mouth: 'flat' },
    bliss: { closed: true, brow: [21, 3, 21, 3], mouth: 'grin' },
  };
  const draw = (ctx, P, x) => {
    const brown = '#3a2518';
    for (const s of [-1, 1]) {
      const az = s * 19, el = 4;
      if (x.circles) curve(ctx, P, [az - 5, el - 6.5], [az, el - 10], [az + 5, el - 6.5], 2.2, 'rgba(110,70,95,0.55)');
      if (x.blush) ellipse(ctx, P, s * 25, -13, 6, 3.4, `rgba(240,110,130,${x.blush})`);
      if (x.happyEyes) { curve(ctx, P, [az - 5, el - 1.5], [az, el + 4.2], [az + 5, el - 1.5], 2.0); const bE = x.brow[0], bT = x.brow[1]; brow(ctx, P, s, 19, bE, 8, bT, 2.3, 1.4, brown); continue; }
      if (x.closed) { curve(ctx, P, [az - 5, el], [az, el - 3.5], [az + 5, el], 1.8); const bEl0 = x.brow[0], bT0 = x.brow[1]; brow(ctx, P, s, 19, bEl0, 8, bT0, 2.3, 1.4, brown); continue; }
      if (x.sclera) ellipse(ctx, P, az, el, x.eye[0] + 2.2, x.eye[1] + 2.2, '#ffffff');
      ellipse(ctx, P, az, el, x.eye[0], x.eye[1], INK_CSS);
      ellipse(ctx, P, az - 1.3, el + 2, 1.1, 1.3, '#ffffff');
      if (x.sparkle) { // big shiny anime eyes: second highlight + tiny star
        ellipse(ctx, P, az + 1.6, el - 2.2, 0.75, 0.75, '#ffffff');
        const sx = az - 1.8, sy = el + 2.6, r = 2.9, q = 0.7;
        shape(ctx, P, [[sx, sy + r], [sx + q, sy + q], [sx + r, sy], [sx + q, sy - q], [sx, sy - r], [sx - q, sy - q], [sx - r, sy], [sx - q, sy + q]], '#ffffff');
      }
      if (x.lid) { // heavy lids
        const top = el + x.eye[1] + 0.3, cut = el + x.eye[1] - x.eye[1] * 2 * x.lid;
        shape(ctx, P, [[az - x.eye[0] - 1.2, top], [az + x.eye[0] + 1.2, top], [az + x.eye[0] + 1.2, cut], [az - x.eye[0] - 1.2, cut]], '#e9b994');
        line(ctx, P, [[az - x.eye[0] - 0.8, cut], [az + x.eye[0] + 0.8, cut]], 1.4);
      }
      // brows: [el, tilt] for viewer-left then viewer-right; 0 tilt pair means default
      const bEl = s < 0 ? x.brow[0] : (x.brow[2] || x.brow[0]);
      const bTilt = s < 0 ? x.brow[1] : (x.brow[2] ? x.brow[3] : x.brow[1]);
      brow(ctx, P, s, 19, bEl, 8, bTilt, 2.3, 1.4, brown);
    }
    const m = -29;
    if (x.mouth === 'smile') curve(ctx, P, [-9, m + 1], [0, m - 3.5], [9, m + 1], 1.6);
    if (x.mouth === 'flat') { line(ctx, P, [[-6, m], [6, m - 0.5]], 1.6); }
    if (x.mouth === 'squiggle') { ctx.strokeStyle = INK_CSS; ctx.lineWidth = P.s(1.6); ctx.beginPath(); ctx.moveTo(P.x(-7), P.y(m)); ctx.bezierCurveTo(P.x(-3), P.y(m + 2.2), P.x(2), P.y(m - 2.2), P.x(8), P.y(m + 1.2)); ctx.stroke(); }
    if (x.mouth === 'open') { ellipse(ctx, P, 0, m - 2, 5.2, 6.4, INK_CSS); ellipse(ctx, P, 0, m - 2, 4.0, 5.2, '#7a3329'); ellipse(ctx, P, 0, m - 5, 2.8, 2.0, '#c4605a'); }
    if (x.mouth === 'grin') {
      shape(ctx, P, [[-13, m + 2.5], [13, m + 2.5], [10, m - 4.5], [-10, m - 4.5]], '#ffffff', INK_CSS, 1.5);
      line(ctx, P, [[-12, m - 1], [12, m - 1]], 0.9);
      for (const a of [-6.5, -2, 2.5, 7]) line(ctx, P, [[a, m + 2.4], [a, m - 4.4]], 0.8);
    }
    if (x.mouth === 'beam') { // open happy smile, tongue showing
      ctx.fillStyle = INK_CSS; ctx.beginPath(); ctx.moveTo(P.x(-11), P.y(m + 2));
      ctx.quadraticCurveTo(P.x(0), P.y(m - 16), P.x(11), P.y(m + 2)); ctx.closePath(); ctx.fill();
      ellipse(ctx, P, 0, m - 4.8, 4.4, 2.4, '#d9686a');
    }
    if (x.mouth === 'cat') { // little :3 mouth
      ctx.strokeStyle = INK_CSS; ctx.lineWidth = P.s(1.5); ctx.lineCap = 'round'; ctx.beginPath();
      ctx.moveTo(P.x(-7), P.y(m)); ctx.quadraticCurveTo(P.x(-3.5), P.y(m - 4.5), P.x(0), P.y(m - 0.5));
      ctx.quadraticCurveTo(P.x(3.5), P.y(m - 4.5), P.x(7), P.y(m)); ctx.stroke();
    }
    if (x.mouth === 'pout') ellipse(ctx, P, 0, m - 1, 2.2, 2.4, INK_CSS);
    if (x.mouth === 'yawn') { ellipse(ctx, P, 0, m - 3, 6.2, 9.0, INK_CSS); ellipse(ctx, P, 0, m - 3, 4.9, 7.6, '#7a3329'); ellipse(ctx, P, 0, m - 8, 3.4, 2.6, '#c4605a'); }
    if (x.sweat) {
      ctx.fillStyle = '#9fd3f0'; ctx.strokeStyle = INK_CSS; ctx.lineWidth = P.s(0.9);
      const ax = 40, ey = 16; ctx.beginPath();
      ctx.moveTo(P.x(ax), P.y(ey + 6)); ctx.quadraticCurveTo(P.x(ax + 4), P.y(ey - 2), P.x(ax), P.y(ey - 3));
      ctx.quadraticCurveTo(P.x(ax - 4), P.y(ey - 2), P.x(ax), P.y(ey + 6)); ctx.fill(); ctx.stroke();
    }
    messy.visible = !!x.messy;
    headJ.rotation.z = deg(x.tilt || 0);
  };

  const api = finish(root, parts, draw, EXPR);
  api.height = 1.81;
  api.neutralPose = () => {
    api.reach(-1, V(-0.135, 1.13, 0.2), V(-0.7, 1.0, -0.6));
    armR.wrist.rotation.set(deg(-20), deg(-60), deg(10));
    api.reach(1, V(0.25, 0.84, 0.03), V(0.5, 1.3, -0.8));
    armL.wrist.rotation.set(0, deg(10), deg(-6));
    phone.visible = true;
  };
  api.neutralPose();
  api.setExpression('neutral');
  return api;
}

// ---------------------------------------------------------------- SHERLOCK HOLMES
export function buildHolmes() {
  const skin = toon('#efc6a6');
  const tweedTex = canvasTexture(tweedTexture(11, '#857b6e'), { repeat: [6, 6] });
  const tweed = toon('#ffffff', { map: tweedTex });
  const tweedIn = toon('#ffffff', { side: THREE.DoubleSide, map: tweedTex });
  const tweedHatTex = canvasTexture(tweedTexture(12, '#857b6e'), { repeat: [3, 3] });
  const tweedHat = toon('#ffffff', { map: tweedHatTex });
  const suit = toon('#3a3d45');
  const shoe = toon('#26221f');
  const shoeSole = toon('#151312');
  const white = toon('#f6f4ee');
  const black = toon('#1b1b1e');
  const hairMat = toon('#2c2522');
  const briar = toon('#4b2c1b');
  const brass = toon('#c9a03c');
  const glass = toon('#cfe8f4', { transparent: true, opacity: 0.45, outline: false });

  const root = new THREE.Group(); root.name = 'holmes';
  const pelvis = joint(root, 'pelvis', 0, 0.99, 0);
  mesh(pelvis, geo.sphere(), suit, { scale: [0.145, 0.1, 0.1] });
  const oxford = (ankle) => {
    const f = joint(ankle, 'foot');
    mesh(f, geo.sphere(), shoe, { pos: [0, -0.032, 0.05], scale: [0.046, 0.038, 0.132] });
    mesh(f, geo.sphere(), shoeSole, { pos: [0, -0.062, 0.05], scale: [0.05, 0.014, 0.138] });
  };
  const legOpts = { hipX: 0.085, thigh: 0.46, shin: 0.45, thighR: [0.064, 0.054], shinR: [0.052, 0.045], legMat: suit, foot: oxford };
  const legR = buildLeg(pelvis, -1, legOpts);
  const legL = buildLeg(pelvis, 1, legOpts);

  const chest = joint(pelvis, 'chest');
  const y0 = 0.99;
  // long Inverness coat (open at the bottom so the legs show)
  const coat = [[0.238, 0.4], [0.215, 0.55], [0.19, 0.75], [0.168, 0.95], [0.165, 1.08], [0.176, 1.25], [0.182, 1.38], [0.16, 1.47], [0.1, 1.54], [0.066, 1.575]].map(([r, y]) => [r, y - y0]);
  mesh(chest, geo.lathe(coat, 64), tweedIn, { scale: [1, 1, 0.72] });
  for (let i = 0; i < 4; i++) mesh(chest, geo.sphere(16), black, { pos: [0, 1.05 - i * 0.13 - y0, 0.167 * 0.72 + 0.004 + i * 0.004], scale: [0.011, 0.011, 0.006] });
  // shoulder cape, open a little at the front
  const cape = [[0.3, 1.12], [0.292, 1.18], [0.272, 1.28], [0.242, 1.4], [0.18, 1.5], [0.1, 1.56], [0.074, 1.6]].map(([r, y]) => [r, y - y0]);
  mesh(chest, geo.lathe(cape, 72, deg(16), deg(328)), tweedIn, { scale: [1, 1, 0.78] });
  // collars & tie
  mesh(chest, geo.torus(0.068, 0.022), tweed, { pos: [0, 1.585 - y0, -0.004], rot: [deg(80), 0, 0], scale: [1, 0.85, 1] });
  mesh(chest, geo.torus(0.05, 0.011, Math.PI), white, { pos: [0, 1.6 - y0, 0.012], rot: [deg(-12), 0, Math.PI], scale: [1, 1.0, 1] });
  mesh(chest, geo.sphere(16), black, { pos: [0, 1.566 - y0, 0.06], scale: [0.016, 0.024, 0.01] });

  const armOpts = { shoulderX: 0.172, shoulderY: 1.47 - y0, upper: 0.31, fore: 0.27, upperR: [0.056, 0.05], foreR: [0.049, 0.044], sleeveMat: tweed, cuffMat: white, skinMat: skin };
  const armR = buildArm(chest, -1, armOpts);
  const armL = buildArm(chest, 1, armOpts);

  const neck = joint(chest, 'neck', 0, 1.56 - y0, 0);
  mesh(neck, geo.cyl(0.04, 0.043, 0.12), skin, { pos: [0, 0.04, 0] });
  const headJ = joint(neck, 'head', 0, 0.07, 0);
  const R = [0.09, 0.13, 0.103];
  const HOLMES_HEAD = { taper: 0.34, chin: 1.1, back: 1.07 };
  const head = mesh(headJ, headGeo(HOLMES_HEAD), skin, { pos: [0, 0.1, 0], scale: R });
  const face = createFace(head, HOLMES_HEAD);
  for (const s of [-1, 1]) mesh(headJ, geo.sphere(), skin, { pos: [s * 0.088, 0.093, -0.01], scale: [0.016, 0.03, 0.012] });
  // hawk nose: bridge + hooked tip
  const noseMat = toon('#efc6a6', { outlineScale: 0.38 });
  mesh(headJ, geo.sphere(), noseMat, { pos: [0, 0.097, 0.1], rot: [deg(-20), 0, 0], scale: [0.0105, 0.036, 0.016] });
  mesh(headJ, geo.sphere(), noseMat, { pos: [0, 0.07, 0.113], rot: [deg(22), 0, 0], scale: [0.011, 0.016, 0.015] });
  // slicked hair, mostly under the hat
  mesh(headJ, new THREE.SphereGeometry(1, 48, 32, 0, Math.PI * 2, 0, 1.58), hairMat, { pos: [0, 0.104, -0.006], rot: [deg(-40), 0, 0], scale: [0.094, 0.135, 0.113] }).material.side = THREE.DoubleSide;
  for (const s of [-1, 1]) mesh(headJ, geo.sphere(), hairMat, { pos: [s * 0.082, 0.118, 0.022], scale: [0.01, 0.026, 0.016] });

  // deerstalker
  const hat = joint(headJ, 'hat', 0, 0.172, -0.004);
  hat.rotation.x = deg(-8);
  mesh(hat, new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), tweedHat, { scale: [0.087, 0.088, 0.1] });
  mesh(hat, geo.sphere(), tweedHat, { pos: [0, -0.006, 0.104], rot: [deg(22), 0, 0], scale: [0.074, 0.009, 0.066] });
  mesh(hat, geo.sphere(), tweedHat, { pos: [0, -0.006, -0.106], rot: [deg(-22), 0, 0], scale: [0.074, 0.009, 0.066] });
  for (const s of [-1, 1]) mesh(hat, geo.sphere(), tweedHat, { pos: [s * 0.066, 0.058, 0], rot: [0, 0, s * deg(48)], scale: [0.009, 0.036, 0.04] });
  const bowMat = toon('#5d5448');
  mesh(hat, geo.sphere(16), bowMat, { pos: [0, 0.09, 0], scale: [0.008, 0.007, 0.008] });
  for (const s of [-1, 1]) mesh(hat, geo.sphere(16), bowMat, { pos: [s * 0.012, 0.092, 0], rot: [0, 0, s * deg(60)], scale: [0.006, 0.013, 0.005] });

  // props
  const pipe = joint(armR.hand, 'pipe', 0.0, -0.07, 0.04);
  mesh(pipe, geo.tube([[0, 0, 0], [0, 0.01, 0.04], [0, 0.0, 0.09], [0, -0.03, 0.12]], 0.006), briar);
  mesh(pipe, geo.cyl(0.018, 0.014, 0.042), briar, { pos: [0, -0.012, 0.128] });
  mesh(pipe, geo.cyl(0.013, 0.013, 0.002), black, { pos: [0, 0.01, 0.128] });
  pipe.rotation.set(deg(10), deg(90), 0);
  const glassG = joint(armL.hand, 'magnifier', 0.0, -0.075, 0.02);
  mesh(glassG, geo.cyl(0.009, 0.011, 0.11), briar, { pos: [0, -0.02, 0] });
  mesh(glassG, geo.torus(0.045, 0.006), brass, { pos: [0, -0.125, 0], rot: [0, Math.PI / 2, 0] });
  mesh(glassG, geo.cyl(0.044, 0.044, 0.004, 40), glass, { pos: [0, -0.125, 0], rot: [0, 0, Math.PI / 2], shadow: false });

  const parts = { pelvis, chest, neck, headJ, head, face, hat, armR, armL, legR, legL, pipe, magnifier: glassG };

  const EXPR = {
    neutral: { eye: [4.0, 3.4], brow: [[18, 3], [18, 3]], mouth: 'line' },
    deducing: { eye: [4.0, 2.2], brow: [[15, 5], [23, 1]], mouth: 'smirk', tilt: -4 },
    surprised: { eye: [4.0, 5.0], brow: [[24, -1], [24, -1]], mouth: 'o', lidUp: true },
    bored: { eye: [4.0, 3.4], lid: 0.5, brow: [[16, 0], [16, 0]], mouth: 'flat' },
    thinking: { closed: true, brow: [[17, 5], [17, 5]], mouth: 'line' },
    cough: { closed: true, brow: [[13, -7], [13, -7]], mouth: 'o' },
    wild: { eye: [4.6, 5.2], brow: [[25, -3], [25, -3]], mouth: 'smirk', lidUp: true },
    smug: { eye: [4.0, 2.4], brow: [[19, 5], [23, 0]], mouth: 'smirk', tilt: 5 },
    gnome: { eye: [4.0, 4.4], brow: [[21, 2], [21, 2]], mouth: 'smirk' },
    happy: { happyEyes: true, brow: [[21, 3], [21, 3]], mouth: 'smile', blush: 0.45 },
    laugh: { happyEyes: true, brow: [[23, 1], [23, 1]], mouth: 'laugh', blush: 0.6, tilt: -5 },
    shy: { eye: [4.0, 3.2], brow: [[22, -5], [22, -5]], mouth: 'smile', blush: 0.85, tilt: 7 },
  };
  const draw = (ctx, P, x) => {
    const ink = INK_CSS;
    for (const s of [-1, 1]) {
      const az = s * 17, el = 5;
      // gaunt cheek line
      curve(ctx, P, [s * 24, -12], [s * 26, -16], [s * 24.5, -21], 0.8, 'rgba(120,70,45,0.28)');
      if (x.blush) ellipse(ctx, P, s * 21, -11, 5.5, 3.2, `rgba(240,105,125,${x.blush})`);
      if (x.happyEyes) {
        curve(ctx, P, [az - 5, el - 1], [az, el + 3.8], [az + 5, el - 1], 1.7, ink);
      } else if (x.closed || x.shut === s) {      // shut: one eye only (-1 or 1)
        curve(ctx, P, [az - 5, el + 0.5], [az, el - 3.5], [az + 5, el + 0.5], 1.5, ink);
      } else {
        ellipse(ctx, P, az, el, x.eye[0], x.eye[1], ink);
        ellipse(ctx, P, az - 1.1, el + 0.9, 0.9, 0.9, '#ffffff');
        if (x.lid) {
          const cut = el + x.eye[1] * (1 - 2 * x.lid);
          shape(ctx, P, [[az - 5, el + x.eye[1] + 1], [az + 5, el + x.eye[1] + 1], [az + 5, cut], [az - 5, cut]], '#efc6a6');
          line(ctx, P, [[az - 5.2, cut], [az + 5.2, cut]], 1.3, ink);
        } else {
          // upper lid crease, sharper toward the outer corner
          const lift = x.lidUp ? 2.2 : 0;
          curve(ctx, P, [az - s * 5.5, el + 2 + lift], [az, el + 4.6 + lift], [az + s * 6.5, el + 1 + lift], 1.2, ink);
        }
      }
      const [bEl, bTilt] = s < 0 ? x.brow[0] : x.brow[1];
      brow(ctx, P, s, 17, bEl, 7.5, bTilt, 1.9, 1.3, '#2b2421');
    }
    const m = -32;
    if (x.mouth === 'line') curve(ctx, P, [-7, m + 0.5], [0, m - 1], [7, m + 0.5], 1.3);
    if (x.mouth === 'flat') line(ctx, P, [[-6, m], [6, m]], 1.3);
    if (x.mouth === 'smirk') curve(ctx, P, [-7, m - 0.5], [1, m - 2.2], [8, m + 2.4], 1.4);
    if (x.mouth === 'o') { ellipse(ctx, P, 0, m - 1, 2.6, 3.2, ink); ellipse(ctx, P, 0, m - 1, 1.7, 2.3, '#6e2e25'); }
    if (x.mouth === 'talk') {     // speech: x.open 0..1 (lip sync), x.side shifts it toward a smirk
      const o = x.open ?? 0.5, sx = x.side ?? 0;
      if (o < 0.12) curve(ctx, P, [-6.5 + sx, m + 0.3], [sx, m - 0.8], [6.5 + sx, m + 0.3 - sx * 0.3], 1.3);
      else {
        const w = 3.4 + 1.8 * o, h = 0.9 + 4.4 * o;
        ellipse(ctx, P, sx, m - 1 - h * 0.25, w, h, ink); ellipse(ctx, P, sx, m - 1 - h * 0.25, w - 1, h - 0.9, '#6e2e25');
        if (o > 0.45) shape(ctx, P, [[sx - w + 1.6, m - 1 + h * 0.55], [sx + w - 1.6, m - 1 + h * 0.55], [sx + w - 2.0, m - 1 + h * 0.2], [sx - w + 2.0, m - 1 + h * 0.2]], '#ffffff');
        if (o > 0.3) ellipse(ctx, P, sx, m - 1 - h * 0.85, w * 0.5, h * 0.22, '#c4605a');
      }
    }
    if (x.mouth === 'smile') curve(ctx, P, [-9, m + 1.5], [0, m - 4.5], [9, m + 1.5], 1.5);
    if (x.mouth === 'laugh') {
      shape(ctx, P, [[-8.5, m + 1.5], [8.5, m + 1.5], [6, m - 4], [0, m - 6.5], [-6, m - 4]], '#6e2e25', ink, 1.3);
      shape(ctx, P, [[-6.5, m + 1], [6.5, m + 1], [5.5, m - 0.6], [-5.5, m - 0.6]], '#ffffff');
      ellipse(ctx, P, 0, m - 4.6, 3, 1.3, '#e0707a');
    }
    curve(ctx, P, [-4, m - 6], [0, m - 7], [4, m - 6], 0.8, 'rgba(80,45,30,0.4)'); // chin crease
    headJ.rotation.z = deg(x.tilt || 0);
  };

  const api = finish(root, parts, draw, EXPR);
  api.height = 1.93;
  api.neutralPose = () => {
    api.reach(-1, V(-0.09, 1.28, 0.2), V(-0.8, 0.9, -0.5));
    armR.wrist.rotation.set(deg(-10), deg(-20), deg(-10));
    api.reach(1, V(0.25, 0.9, 0.07), V(0.5, 1.4, -0.8));
    armL.wrist.rotation.set(deg(0), deg(-70), deg(0));
    pipe.visible = true; glassG.visible = true;
  };
  api.thinkingPose = () => {
    api.reach(-1, V(-0.042, 1.47, 0.19), V(-0.9, 1.0, -0.1));
    api.reach(1, V(0.042, 1.47, 0.19), V(0.9, 1.0, -0.1));
    api.aimHand(-1, V(0.25, 1, 0.12), V(1, 0, 0));
    api.aimHand(1, V(-0.25, 1, 0.12), V(-1, 0, 0));
    pipe.visible = false; glassG.visible = false;
  };
  api.neutralPose();
  api.setExpression('neutral');
  return api;
}
