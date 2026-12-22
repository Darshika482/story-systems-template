// The extended cast (extras built on the series rig), a pose system that sets every
// joint from a plain object (so a frame is a pure function of t), pose blending,
// walk cycles, and Holmes's disguises.
import * as THREE from 'three';
import { toon, canvasTexture, tweedTexture } from '../../src/toon.js';
import { joint, mesh, geo, deg } from '../../src/rig.js';
import { buildLeg, buildArm, headGeo, finish, placeOnHead, buildHolmes, buildYou } from '../../src/characters.js';
import { createFace, line, curve, ellipse, shape, brow, INK_CSS } from '../../src/face.js';
import { lerp } from './time.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const UP = V(0, 1, 0);

// ------------------------------------------------------------------ extras
const PERSON_EXPR = {
  neutral: { eye: [4.0, 5.2], brow: [16, 1, 0, 0], mouth: 'smile' },
  shocked: { eye: [5.0, 6.8], brow: [23, -2, 23, -2], mouth: 'open', sclera: true },
  angry: { eye: [4.0, 4.4], brow: [13, 12, 13, 12], mouth: 'flat' },
  nervous: { eye: [4.0, 5.2], brow: [19, -7, 19, -7], mouth: 'grin', sweat: true },
  sad: { eye: [4.0, 5.2], brow: [17, -10, 17, -10], mouth: 'frown' },
  bored: { eye: [4.0, 5.2], lid: 0.5, brow: [15, 0, 15, 0], mouth: 'flat' },
  sly: { eye: [4.0, 3.4], brow: [15, 6, 20, -2], mouth: 'smirk' },
  closed: { closed: true, brow: [16, 1, 0, 0], mouth: 'flat' },
};

// opts: skin, top, top2, pants, shoes, hair, hairStyle, hat, hatColor, style, belly, h, glasses, mustache, browColor
export function buildPerson(o = {}) {
  const h = o.h ?? 1;
  const skinHex = o.skin ?? '#e2b08c';
  const skin = toon(skinHex);
  const topM = toon(o.top ?? '#5b7f6a');
  const top2M = toon(o.top2 ?? o.top ?? '#4a6b58');
  const pantsM = toon(o.pants ?? '#3b3f4a');
  const shoeM = toon(o.shoes ?? '#2a2522');
  const hairM = toon(o.hair ?? '#3a2a20');
  const style = o.style ?? 'shirt';
  const belly = o.belly ?? 1;

  const root = new THREE.Group(); root.name = o.name || 'person';
  const body = joint(root, 'scaler'); body.scale.setScalar(h);
  const pelvis = joint(body, 'pelvis', 0, 0.93, 0);
  mesh(pelvis, geo.sphere(), pantsM, { pos: [0, -0.035, 0], scale: [0.148 * belly, 0.1, 0.095 * belly] });
  const shoe = (ankle) => {
    const f = joint(ankle, 'foot');
    mesh(f, geo.sphere(), shoeM, { pos: [0, -0.032, 0.045], scale: [0.05, 0.04, 0.125] });
    mesh(f, geo.sphere(), toon('#1a1614'), { pos: [0, -0.062, 0.045], scale: [0.054, 0.014, 0.13] });
  };
  const legOpts = { hipX: 0.085, thigh: 0.43, shin: 0.42, thighR: [0.07, 0.06], shinR: [0.058, 0.048], legMat: pantsM, foot: shoe };
  const legR = buildLeg(pelvis, -1, legOpts);
  const legL = buildLeg(pelvis, 1, legOpts);

  const chest = joint(pelvis, 'chest', 0, 0, 0);
  const y0 = 0.93;
  const B = belly;
  const torso = [[0.148, 0.86], [0.162 * B, 0.95], [0.17 * B, 1.06], [0.172 * Math.sqrt(B), 1.2], [0.186, 1.32], [0.19, 1.4], [0.172, 1.46], [0.11, 1.505], [0.062, 1.53]].map(([r, y]) => [r, y - y0]);
  mesh(chest, geo.lathe(torso, 48), topM, { scale: [1, 1, 0.66] });
  const extras = {};
  if (style === 'trench' || style === 'coat') {
    const coatM = toon(o.coat ?? '#b99668', { side: THREE.DoubleSide });
    const coat = [[0.245, 0.4], [0.218, 0.58], [0.195, 0.8], [0.18 * B, 0.98], [0.182 * Math.sqrt(B), 1.15], [0.196, 1.3], [0.2, 1.4], [0.18, 1.465], [0.12, 1.51], [0.075, 1.54]].map(([r, y]) => [r, y - y0]);
    mesh(chest, geo.lathe(coat, 56, deg(14), deg(332)), coatM, { scale: [1, 1, 0.7] });
    mesh(chest, geo.torus(0.183 * B, 0.016), toon(o.belt ?? '#8a6a44'), { pos: [0, 0.98 - y0, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 0.7, 1] });
    mesh(chest, geo.torus(0.085, 0.028), coatM, { pos: [0, 1.5 - y0, 0.005], rot: [deg(76), 0, 0] }); // collar
  }
  if (style === 'uniform') {
    mesh(chest, geo.torus(0.168 * B, 0.022), toon('#1d1d22'), { pos: [0, 0.9 - y0, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 0.66, 1] });
    mesh(chest, geo.sphere(16), toon('#e3c04a'), { pos: [-0.075, 1.32 - y0, 0.122], scale: [0.026, 0.03, 0.008] });
    mesh(chest, geo.torus(0.07, 0.024), topM, { pos: [0, 1.51 - y0, 0.01], rot: [deg(74), 0, 0] });
    mesh(chest, geo.sphere(16), toon('#1d1d22'), { pos: [0, 1.45 - y0, 0.115], scale: [0.018, 0.04, 0.008] });
  }
  if (style === 'suit') {
    mesh(chest, geo.sphere(16), toon('#f4f2ec'), { pos: [0, 1.42 - y0, 0.11], scale: [0.05, 0.08, 0.02] });
    mesh(chest, geo.sphere(16), toon(o.tie ?? '#9b2f2f'), { pos: [0, 1.36 - y0, 0.124], scale: [0.018, 0.07, 0.008] });
    mesh(chest, geo.torus(0.07, 0.022), topM, { pos: [0, 1.51 - y0, 0.01], rot: [deg(74), 0, 0] });
  }
  if (style === 'shirt' || style === 'hoodie') {
    mesh(chest, geo.torus(0.066, 0.02), top2M, { pos: [0, 1.515 - y0, 0.012], rot: [deg(72), 0, 0] });
  }

  const armOpts = { shoulderX: 0.182, shoulderY: 1.43 - y0, upper: 0.29, fore: 0.255, upperR: [0.06, 0.052], foreR: [0.05, 0.044], sleeveMat: (style === 'trench' || style === 'coat') ? toon(o.coat ?? '#b99668') : topM, cuffMat: null, skinMat: skin };
  const armR = buildArm(chest, -1, armOpts);
  const armL = buildArm(chest, 1, armOpts);

  const neck = joint(chest, 'neck', 0, 1.52 - y0, 0);
  mesh(neck, geo.cyl(0.044, 0.047, 0.12), skin, { pos: [0, 0.04, 0] });
  const headJ = joint(neck, 'head', 0, 0.075, 0);
  const R = o.headR ?? [0.098, 0.116, 0.104];
  const SHAPE = o.shape ?? { taper: 0.22, chin: 1.03, back: 1.05 };
  const head = mesh(headJ, headGeo(SHAPE), skin, { pos: [0, 0.095, 0], scale: R });
  const face = createFace(head, SHAPE);
  for (const s of [-1, 1]) mesh(headJ, geo.sphere(), skin, { pos: [s * 0.094, 0.088, -0.006], scale: [0.016, 0.028, 0.012] });
  mesh(headJ, geo.sphere(), toon(skinHex, { outlineScale: 0.38 }), { pos: [0, 0.075, 0.103], rot: [deg(-18), 0, 0], scale: [0.013, 0.02, 0.016] });

  const hs = o.hairStyle ?? 'short';
  const hair = joint(headJ, 'hair', 0, 0.095, 0);
  if (hs !== 'bald') {
    const cap = mesh(hair, new THREE.SphereGeometry(1, 40, 28, 0, Math.PI * 2, 0, hs === 'long' ? 2.1 : 1.75), hairM, { pos: [0, 0.01, -0.006], rot: [deg(-42), 0, 0], scale: [R[0] * 1.08, R[1] * 1.04, R[2] * 1.08] });
    cap.material.side = THREE.DoubleSide;
  } else {
    for (const s of [-1, 1]) mesh(hair, geo.sphere(), hairM, { pos: [s * 0.085, -0.01, -0.03], scale: [0.025, 0.04, 0.06] });
  }
  if (hs === 'bun') mesh(hair, geo.sphere(), hairM, { pos: [0, 0.09, -0.07], scale: [0.05, 0.05, 0.05] });
  if (hs === 'long') mesh(hair, geo.sphere(), hairM, { pos: [0, -0.07, -0.06], scale: [0.105, 0.14, 0.07] });
  if (hs === 'curly') for (const [az, el] of [[-40, 40], [0, 50], [40, 40], [-70, 20], [70, 20], [180, 40], [140, 30], [-140, 30], [0, 80]]) {
    const p = placeOnHead(null, [R[0] * 1.05, R[1] * 1.05, R[2] * 1.05], az, el, 0.98);
    mesh(hair, geo.sphere(18), hairM, { pos: [p.x, p.y, p.z], scale: [0.04, 0.04, 0.04] });
  }
  const hatType = o.hat ?? 'none';
  const hatJ = joint(headJ, 'hat', 0, 0.19, -0.004);
  if (hatType === 'fedora') {
    const hm = toon(o.hatColor ?? '#5a4a3a');
    mesh(hatJ, geo.cyl(0.085, 0.1, 0.1, 32), hm, { pos: [0, 0.03, 0] });
    mesh(hatJ, geo.cyl(0.165, 0.165, 0.012, 40), hm, { pos: [0, -0.02, 0], scale: [1, 1, 1.05] });
    mesh(hatJ, geo.cyl(0.101, 0.101, 0.025, 32), toon('#2a2220'), { pos: [0, -0.005, 0] });
    hatJ.rotation.x = deg(-6);
  }
  if (hatType === 'police' || hatType === 'chief') {
    const hm = toon(o.hatColor ?? '#1e2a4a');
    mesh(hatJ, geo.cyl(0.12, 0.1, 0.07, 32), hm, { pos: [0, 0.01, 0], scale: [1, 1, 1.05] });
    mesh(hatJ, geo.sphere(), toon('#111318'), { pos: [0, -0.03, 0.08], rot: [deg(15), 0, 0], scale: [0.1, 0.012, 0.07] });
    mesh(hatJ, geo.sphere(16), toon(hatType === 'chief' ? '#f0d060' : '#d8c27a'), { pos: [0, 0.01, 0.11], scale: [0.022, 0.026, 0.008] });
  }

  const parts = { pelvis, chest, neck, headJ, head, face, hair, hat: hatJ, armR, armL, legR, legL, body };
  const draw = (ctx, P, x) => {
    const browC = o.browColor ?? '#2e2018';
    for (const s of [-1, 1]) {
      const az = s * 18, el = 4;
      const bEl = s < 0 ? x.brow[0] : (x.brow[2] || x.brow[0]);
      const bTilt = s < 0 ? x.brow[1] : (x.brow[2] ? x.brow[3] : x.brow[1]);
      brow(ctx, P, s, 18, bEl, 7.5, bTilt, 2.2, 1.3, browC);
      if (x.closed) { curve(ctx, P, [az - 4.5, el], [az, el - 3], [az + 4.5, el], 1.6); continue; }
      if (x.sclera) ellipse(ctx, P, az, el, x.eye[0] + 2, x.eye[1] + 2, '#ffffff');
      ellipse(ctx, P, az, el, x.eye[0], x.eye[1], INK_CSS);
      ellipse(ctx, P, az - 1.2, el + 1.8, 1.0, 1.2, '#ffffff');
      if (x.lid) { const top = el + x.eye[1] + 0.3, cut = el + x.eye[1] - x.eye[1] * 2 * x.lid; shape(ctx, P, [[az - x.eye[0] - 1.2, top], [az + x.eye[0] + 1.2, top], [az + x.eye[0] + 1.2, cut], [az - x.eye[0] - 1.2, cut]], skinHex); line(ctx, P, [[az - x.eye[0] - 0.8, cut], [az + x.eye[0] + 0.8, cut]], 1.3); }
      if (o.glasses) { ctx.strokeStyle = INK_CSS; ctx.lineWidth = P.s(1.4); ctx.beginPath(); ctx.ellipse(P.x(az), P.y(el), P.s(8), P.s(7), 0, 0, Math.PI * 2); ctx.stroke(); }
    }
    if (o.glasses) line(ctx, P, [[-10, 5], [10, 5]], 1.2);
    const m = -28;
    if (o.mustache) shape(ctx, P, [[-11, m + 6], [0, m + 9], [11, m + 6], [8, m + 2], [0, m + 4.5], [-8, m + 2]], o.hair ?? '#3a2a20');
    if (o.lipstick) ellipse(ctx, P, 0, m, 6, 2.6, '#c0405a');
    if (x.mouth === 'smile') curve(ctx, P, [-8, m + 1], [0, m - 3], [8, m + 1], 1.5);
    if (x.mouth === 'flat') line(ctx, P, [[-6, m], [6, m]], 1.5);
    if (x.mouth === 'frown') curve(ctx, P, [-7, m - 1.5], [0, m + 2], [7, m - 1.5], 1.5);
    if (x.mouth === 'smirk') curve(ctx, P, [-7, m - 0.5], [1, m - 2.2], [8, m + 2.2], 1.5);
    if (x.mouth === 'talk') { const o_ = x.open || 0; if (o_ < 0.08) line(ctx, P, [[-6, m], [6, m]], 1.5); else { ellipse(ctx, P, 0, m - 1, 5.4 - 0.8 * o_, 1 + 5 * o_, INK_CSS); ellipse(ctx, P, 0, m - 1.4, 4.2 - 0.8 * o_, 0.4 + 3.8 * o_, '#7a3329'); } }
    if (x.mouth === 'open') { ellipse(ctx, P, 0, m - 2, 4.8, 6, INK_CSS); ellipse(ctx, P, 0, m - 2, 3.6, 4.8, '#7a3329'); }
    if (x.mouth === 'grin') { shape(ctx, P, [[-12, m + 2.5], [12, m + 2.5], [9, m - 4], [-9, m - 4]], '#ffffff', INK_CSS, 1.4); line(ctx, P, [[-11, m - 0.8], [11, m - 0.8]], 0.9); }
    if (x.sweat) { ctx.fillStyle = '#9fd3f0'; ctx.strokeStyle = INK_CSS; ctx.lineWidth = P.s(0.9); const ax = 40, ey = 16; ctx.beginPath(); ctx.moveTo(P.x(ax), P.y(ey + 6)); ctx.quadraticCurveTo(P.x(ax + 4), P.y(ey - 2), P.x(ax), P.y(ey - 3)); ctx.quadraticCurveTo(P.x(ax - 4), P.y(ey - 2), P.x(ax), P.y(ey + 6)); ctx.fill(); ctx.stroke(); }
  };
  const api = finish(root, parts, draw, PERSON_EXPR);
  api.pelvisY0 = 0.93; api.height = 1.8 * h; api.extras = extras; api.skinMats = [skin];
  api.setExpression('neutral');
  return api;
}

// ------------------------------------------------------------------ poses
const D = (v) => (v || 0) * Math.PI / 180;
const JOINTS = (c) => {
  const p = c.parts;
  return [c.root, p.pelvis, p.chest, p.neck, p.headJ, p.legL.hip, p.legL.knee, p.legL.ankle, p.legR.hip, p.legR.knee, p.legR.ankle,
    p.armL.shoulder, p.armL.elbow, p.armL.wrist, p.armR.shoulder, p.armR.elbow, p.armR.wrist];
};

export const REST = {
  armL: { sh: [0, 0, 9], el: -12 }, armR: { sh: [0, 0, -9], el: -12 },
};

// P: { pos, yaw, pitch, roll, lift, pelvis, chest, neck, head, hipL, kneeL, ankleL, hipR, kneeR, ankleR,
//      armL / armR: { sh, el } | { ik, pole }, wristL, wristR, aimL / aimR: { finger, palm }, expr }
const _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
// a point / direction given in a joint's space, expressed in the character's root space
function inRoot(c, j, v) { c.root.updateMatrixWorld(true); return c.root.worldToLocal(j.localToWorld(v)); }
function dirInRoot(c, j, v) { j.getWorldQuaternion(_q1); c.root.getWorldQuaternion(_q2); return v.applyQuaternion(_q1).applyQuaternion(_q2.invert()); }

export function applyPose(c, P) {
  const p = c.parts;
  c.root.position.set(...(P.pos || [0, 0, 0]));
  c.root.rotation.set(D(P.pitch), D(P.yaw), D(P.roll), 'YXZ');
  // seat: the height the seat of the trousers rests on (chairs), whatever the character's leg length
  p.pelvis.position.set(0, P.seat != null ? P.seat + 0.135 : (c.pelvisY0 ?? 0.93) + (P.lift || 0), P.pelvisZ || 0);
  const rot = (j, r) => { r = r || [0, 0, 0]; j.rotation.set(D(r[0]), D(r[1]), D(r[2])); };
  rot(p.pelvis, P.pelvis); rot(p.chest, P.chest); rot(p.neck, P.neck);
  if (P.expr && c.expression !== P.expr) c.setExpression(P.expr);
  const ex = (c.exprs && c.exprs[c.expression]) || {};
  const hr = P.head || [0, 0, 0];
  p.headJ.rotation.set(D(hr[0]), D(hr[1]), D(hr[2]) + D(ex.tilt || 0));
  for (const s of ['L', 'R']) {
    const leg = p['leg' + s];
    rot(leg.hip, P['hip' + s]);
    leg.knee.rotation.set(D(P['knee' + s]), 0, 0);
    const a = P['ankle' + s];
    leg.ankle.rotation.set(Array.isArray(a) ? D(a[0]) : D(a), Array.isArray(a) ? D(a[1]) : 0, Array.isArray(a) ? D(a[2]) : 0);
  }
  for (const s of ['L', 'R']) {
    const arm = p['arm' + s];
    const A = P['arm' + s] || REST['arm' + s];
    arm.wrist.rotation.set(0, 0, 0);
    if (A.ik) {
      c.root.updateMatrixWorld(true);
      // `space` names a joint (headJ, chest): the target then rides on it, so a hand stays on the mouth or chest however the body moves
      const tgt = A.space ? inRoot(c, p[A.space], V(...A.ik)) : V(...A.ik);
      c.reach(s === 'L' ? 1 : -1, tgt, V(...(A.pole || [s === 'L' ? 0.8 : -0.8, 0.8, -0.6])));
    } else {
      rot(arm.shoulder, A.sh); arm.elbow.rotation.set(D(A.el), 0, 0);
    }
    if (P['wrist' + s]) rot(arm.wrist, P['wrist' + s]);
    const aim = P['aim' + s];
    if (aim) {
      c.root.updateMatrixWorld(true);
      const f = V(...aim.finger), pl = V(...aim.palm);
      if (aim.space) { dirInRoot(c, p[aim.space], f); dirInRoot(c, p[aim.space], pl); }
      c.aimHand(s === 'L' ? 1 : -1, f, pl);
    }
  }
  c.root.updateMatrixWorld(true);
}

const _qa = [], _pa = [];
export function poseBlend(c, PA, PB, w) {
  if (w <= 0.0001) return applyPose(c, PA);
  if (w >= 0.9999) return applyPose(c, PB);
  const js = JOINTS(c);
  applyPose(c, PA);
  js.forEach((j, i) => { (_qa[i] ||= new THREE.Quaternion()).copy(j.quaternion); (_pa[i] ||= new THREE.Vector3()).copy(j.position); });
  applyPose(c, PB);
  js.forEach((j, i) => { j.quaternion.slerpQuaternions(_qa[i], j.quaternion.clone(), w); j.position.lerpVectors(_pa[i], j.position.clone(), w); });
  c.root.updateMatrixWorld(true);
}

// Sequence of [t, pose] keys -> blended pose at time t (sine ease over `blend` seconds before each key).
export function poseTrack(c, t, keys, blend = 0.35) {
  let i = 0;
  while (i < keys.length - 1 && t >= keys[i + 1][0]) i++;
  const cur = typeof keys[i][1] === 'function' ? keys[i][1](t) : keys[i][1];
  const nextK = keys[i + 1];
  // blend into the current key from the previous one
  const prev = i > 0 ? keys[i - 1] : null;
  const bl = keys[i][2] ?? blend;
  if (prev && t < keys[i][0] + bl) {
    const pv = typeof prev[1] === 'function' ? prev[1](t) : prev[1];
    const w = 0.5 - 0.5 * Math.cos(Math.PI * Math.min((t - keys[i][0]) / bl, 1));
    return poseBlend(c, pv, cur, w);
  }
  void nextK;
  return applyPose(c, cur);
}

// Walk cycle parts for phase (radians). kind: walk | sneak | run | tiptoe
export function walkParts(phase, kind = 'walk', amt = 1) {
  const s = Math.sin(phase), co = Math.cos(phase);
  const k = { walk: [26, 40, 22, 0.018], sneak: [30, 70, 0, 0.03], run: [42, 75, 50, 0.04], tiptoe: [16, 30, 6, 0.012] }[kind];
  const [stride, knee, arm, bob] = k.map((v) => v * amt);
  const o = {
    hipL: [-stride * s, 0, 0], hipR: [stride * s, 0, 0],
    kneeL: 6 + knee * Math.max(0, co), kneeR: 6 + knee * Math.max(0, -co),
    lift: -Math.abs(bob * Math.cos(2 * phase)) - (kind === 'sneak' ? 0.08 : 0),
    pelvis: [0, -4 * s * amt, 0], chest: [kind === 'sneak' ? 18 : kind === 'run' ? 10 : 3, 5 * s * amt, 0],
  };
  o.ankleL = -(o.hipL[0] + o.kneeL) * 0.25 + (kind === 'tiptoe' ? 25 : 0);
  o.ankleR = -(o.hipR[0] + o.kneeR) * 0.25 + (kind === 'tiptoe' ? 25 : 0);
  if (kind === 'sneak') {
    o.armL = { sh: [-60 + 10 * s, 0, 18], el: -80 }; o.armR = { sh: [-60 - 10 * s, 0, -18], el: -80 };
    o.wristL = [0, 0, 30]; o.wristR = [0, 0, -30];
  } else if (arm > 0) {
    o.armL = { sh: [arm * s, 0, 8], el: -18 - 10 * Math.max(0, -s) }; o.armR = { sh: [-arm * s, 0, -8], el: -18 - 10 * Math.max(0, s) };
  }
  return o;
}

// Position along a polyline path at distance d; returns [x, z, yawDeg].
export function along(path, d) {
  let acc = 0;
  for (let i = 0; i < path.length - 1; i++) {
    const [x0, z0] = path[i], [x1, z1] = path[i + 1];
    const L = Math.hypot(x1 - x0, z1 - z0);
    if (d <= acc + L || i === path.length - 2) {
      const u = Math.min(Math.max((d - acc) / L, 0), 1);
      return [lerp(x0, x1, u), lerp(z0, z1, u), (Math.atan2(x1 - x0, z1 - z0) * 180) / Math.PI];
    }
    acc += L;
  }
  const [x, z] = path[path.length - 1];
  return [x, z, 0];
}
export const pathLen = (path) => path.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - path[i][0], p[1] - path[i][1]), 0);

// Tint a set of materials toward a colour (k = 0..1), remembering their base colour.
export function tint(mats, hex, k) {
  const c = new THREE.Color(hex);
  for (const m of mats) {
    if (!m.userData.base) m.userData.base = m.color.clone();
    m.color.copy(m.userData.base).lerp(c, k);
  }
}

// ------------------------------------------------------------------ Holmes + props
export function buildHolmesCast() {
  const h = buildHolmes();
  h.pelvisY0 = 0.99;
  const p = h.parts;
  // collect skin materials (head, ears, nose, hands) for the pink cough
  const skinMats = new Set();
  h.root.traverse((o) => { if (o.isMesh && o.material?.color && o.material.color.getHexString() === 'efc6a6') skinMats.add(o.material); });
  h.skinMats = [...skinMats];
  // coat + cape: the lathe meshes on the chest
  h.coatMeshes = p.chest.children.filter((o) => o.isMesh && o.geometry.type === 'LatheGeometry');

  // grandma's cardigan + hat
  const card = joint(p.chest, 'cardigan');
  const cm = toon('#e58fb0'), cm2 = toon('#cf6f98');
  const prof = [[0.2, 0.75], [0.182, 0.86], [0.172, 1.0], [0.18, 1.2], [0.19, 1.36], [0.17, 1.46], [0.1, 1.54], [0.066, 1.58]].map(([r, y]) => [r, y - 0.99]);
  mesh(card, geo.lathe(prof, 56, deg(12), deg(336)), toon('#e58fb0', { side: THREE.DoubleSide }), { scale: [1, 1, 0.74] });
  for (let i = 0; i < 4; i++) mesh(card, geo.sphere(12), toon('#f7f0d8'), { pos: [0.03, 1.3 - i * 0.12 - 0.99, 0.14], scale: [0.012, 0.012, 0.006] });
  mesh(card, geo.torus(0.19, 0.016), cm2, { pos: [0, 0.76 - 0.99, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 0.74, 1] });
  card.visible = false;
  // your bathrobe: pink, down to the shins, a white towelling collar and a belt
  const robeJ = joint(p.chest, 'robe');
  const rprof = [[0.25, 0.3], [0.235, 0.5], [0.21, 0.75], [0.19, 0.95], [0.184, 1.06], [0.19, 1.2], [0.198, 1.36], [0.176, 1.46], [0.104, 1.54], [0.07, 1.58]].map(([r, y]) => [r, y - 0.99]);
  mesh(robeJ, geo.lathe(rprof, 56), toon('#f08fb4', { side: THREE.DoubleSide }), { scale: [1, 1, 0.76] });
  mesh(robeJ, geo.torus(0.192, 0.024), toon('#fff4f7'), { pos: [0, 1.04 - 0.99, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 0.76, 1] });
  mesh(robeJ, geo.sphere(12), toon('#fff4f7'), { pos: [0.03, 1.03 - 0.99, 0.15], scale: [0.03, 0.022, 0.018] });
  for (const sx of [-1, 1]) mesh(robeJ, geo.sphere(12), toon('#fff4f7'), { pos: [sx * 0.045 + 0.03, 0.96 - 0.99, 0.15], rot: [0, 0, sx * 0.25], scale: [0.016, 0.07, 0.012] });
  for (const sx of [-1, 1]) mesh(robeJ, geo.sphere(16), toon('#fff4f7'), { pos: [sx * 0.05, 1.38 - 0.99, 0.125], rot: [0.1, 0, sx * -0.42], scale: [0.036, 0.17, 0.02] });   // the lapels
  mesh(robeJ, geo.torus(0.25, 0.02), toon('#fff4f7'), { pos: [0, 0.31 - 0.99, 0], rot: [Math.PI / 2, 0, 0], scale: [1, 0.76, 1] });
  robeJ.visible = false;
  const gHat = joint(p.headJ, 'grannyHat', 0, 0.2, -0.004);
  mesh(gHat, geo.cyl(0.08, 0.098, 0.1, 32), toon('#8a5bb0'), { pos: [0, 0.03, 0] });
  mesh(gHat, geo.cyl(0.19, 0.19, 0.012, 40), toon('#7a4d9e'), { pos: [0, -0.02, 0] });
  mesh(gHat, geo.cyl(0.099, 0.099, 0.03, 32), toon('#f2d9e6'), { pos: [0, -0.002, 0] });
  for (const [a, c] of [[0.5, '#ff6f91'], [0.9, '#ffd166'], [1.3, '#ff6f91']]) mesh(gHat, geo.sphere(14), toon(c), { pos: [Math.sin(a) * 0.1, 0.0, Math.cos(a) * 0.1], scale: [0.026, 0.022, 0.026] });
  gHat.visible = false;
  // garden-gnome hat
  const gnomeHat = joint(p.headJ, 'gnomeHat', 0, 0.19, -0.01);
  mesh(gnomeHat, new THREE.ConeGeometry(0.115, 0.36, 28), toon('#d23b32'), { pos: [0, 0.15, 0], rot: [deg(-12), 0, 0] });
  gnomeHat.visible = false;
  // mud on the cuffs is not needed; give Holmes a smoke anchor at the pipe bowl
  h.disguise = (mode) => {
    const granny = mode === 'granny', gnome = mode === 'gnome', robe = mode === 'robe';   // robe: your pink bathrobe, no hat
    card.visible = granny; robeJ.visible = robe; gHat.visible = granny; gnomeHat.visible = gnome;
    p.hat.visible = !granny && !gnome && !robe;
    for (const m of h.coatMeshes) m.visible = !granny && !robe;
  };
  h.disguise('none');
  return h;
}

// Wax copy of Holmes: pale yellow, a wick on the hat, face drawn slack.
export function buildWaxHolmes() {
  const w = buildHolmesCast();
  w.root.traverse((o) => {
    if (!o.isMesh || !o.material?.color || o.material.isMeshBasicMaterial) return;
    o.material = o.material.clone();
    const c = o.material.color;
    const hsl = {}; c.getHSL(hsl);
    o.material.color.setHSL(0.13, 0.55, Math.min(0.55 + hsl.l * 0.45, 0.9));
    if (o.material.map) o.material.map = null;
  });
  const wick = joint(w.parts.hat, 'wick', 0, 0.095, 0);
  mesh(wick, geo.cyl(0.004, 0.004, 0.05), toon('#2a2018'), { pos: [0, 0.025, 0] });
  const flame = mesh(wick, geo.sphere(16), toon('#ffcc44', { emissive: '#ff9a1a', emissiveIntensity: 1.2, outlineScale: 0.6 }), { pos: [0, 0.07, 0], scale: [0.016, 0.03, 0.016], shadow: false });
  w.flame = flame;
  return w;
}

export function buildYouCast() {
  const y = buildYou();
  y.pelvisY0 = 0.93;
  // separate shoe material so mud can tint the sneakers only
  const shoeMat = toon('#f4f4f1');
  for (const s of ['legL', 'legR']) y.parts[s].ankle.traverse((o) => { if (o.isMesh && o.material.color.getHexString() === 'f4f4f1') o.material = shoeMat; });
  y.shoeMat = shoeMat;
  const skin = new Set();
  y.root.traverse((o) => { if (o.isMesh && o.material?.color && o.material.color.getHexString() === 'e9b994') skin.add(o.material); });
  y.skinMats = [...skin];
  // sailor hat (deduction gag)
  const sailor = joint(y.parts.headJ, 'sailorHat', 0, 0.2, 0);
  mesh(sailor, geo.cyl(0.11, 0.085, 0.07, 32), toon('#f6f6f2'), { pos: [0, 0.0, 0] });
  mesh(sailor, geo.torus(0.112, 0.022), toon('#f6f6f2'), { pos: [0, -0.03, 0], rot: [Math.PI / 2, 0, 0] });
  mesh(sailor, geo.cyl(0.087, 0.087, 0.012, 32), toon('#2a3f7a'), { pos: [0, 0.03, 0] });
  sailor.visible = false;
  y.sailorHat = sailor;
  return y;
}

// Handcuffs: a ring on each wrist and a chain between, re-laid every seek.
export function addCuffs(c, mat) {
  const rings = [c.parts.armL.wrist, c.parts.armR.wrist].map((w) => mesh(w, geo.torus(0.05, 0.012), mat, { pos: [0, -0.02, 0], rot: [Math.PI / 2, 0, 0] }));
  const chain = mesh(c.root, geo.cyl(0.008, 0.008, 1, 8), mat);
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  return {
    rings, chain,
    set(visible) {
      for (const r of rings) r.visible = visible; chain.visible = visible;
      if (!visible) return;
      c.root.updateMatrixWorld(true);
      c.parts.armL.wrist.getWorldPosition(a); c.parts.armR.wrist.getWorldPosition(b);
      c.root.worldToLocal(a); c.root.worldToLocal(b);
      chain.position.copy(a).add(b).multiplyScalar(0.5);
      const d = b.clone().sub(a); const len = Math.max(d.length(), 0.02);
      chain.scale.set(1, len, 1);
      chain.quaternion.setFromUnitVectors(UP, d.normalize());
    },
  };
}

export { canvasTexture, tweedTexture };
