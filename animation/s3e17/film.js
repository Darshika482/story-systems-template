// HOLMES vs. THE MACHINE, round 17: The Photograph.
// Every frame is seek(t), a pure function of time. The crown is gone and there's a photograph of Holmes taking it. It's a
// fake: six fingers. "Machines never get the hands right," says Holmes, whose own hand has been resting on the pedestal
// since frame one, and has six. Iris asks for a high five. The real one turns up late, catches the crown, and: flash. Loop.
// ?photo=1 poses the photograph itself; photo.jpg is a still of that, printed in grey.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, hash, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, applyPose } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildIrisStand } from '../s3e4/lib/sets_221b.js';
import { buildMuseum, buildPlinth, buildCushion, buildLabel, buildCrown, buildEasel, addFingers, ARCH } from './lib/props.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
const WD = (k, w) => { const c = tl.chunks.find((x) => x.key === k); const x = c.words.find((y) => y.w.toLowerCase().startsWith(w)); return x ? x.t : c.start; };
const LP = (n, ph = 0, t) => Math.sin(2 * Math.PI * n * t / DUR + ph);     // a slow sway that meets itself at the loop

// ------------------------------------------------------------------ world
await Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 60px Poppins`, 'Ag0123')));
const PHOTO_MODE = q.get('photo') === '1';
const photoTex = await new Promise((ok) => new THREE.TextureLoader().load('./photo.jpg', (x) => { x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; ok(x); }, undefined, () => ok(null)));
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.gallery = { ...PRESETS.overcast, top: C_('#2a3458'), hor: C_('#56648a'), sun: C_('#ffe8cc'), sunI: 0.5, hemiS: C_('#c8cce8'), hemiG: C_('#5a4448'), hemiI: 0.92, fog: C_('#3a4058'), fogN: 14, fogF: 60, night: 0, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false;
const museum = buildMuseum(scene);
const PED = [0.66, 0, -0.1], PEDH = 1.02, IP = [-0.42, 0, 0.12], IH = 0.86;
const ped = buildPlinth(scene, PED, 0.2, PEDH, true); buildCushion(scene, [PED[0] + 0.02, PEDH, PED[2] - 0.02]); buildLabel(ped, [0, 0.72, 0.192]);
buildPlinth(scene, IP, 0.15, IH);
const EASEL = buildEasel(scene, [-0.86, 0, -1.55], 0.3, photoTex);
const CROWN = buildCrown(scene);
const stand = buildIrisStand(scene); stand.g.position.set(IP[0], IH, IP[2]); stand.g.scale.setScalar(1.75);
const LENS = stand.j;

// ------------------------------------------------------------------ cast: one Holmes with six fingers, one with five
const EXPRS = {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  proud: { eye: [4.0, 2.2], brow: [[22, 0], [22, 0]], mouth: 'smirk' },
  sly: { eye: [4.0, 3.6], brow: [[17, 3], [22, -2]], mouth: 'smirk' },
  cosy: { eye: [4.0, 2.4], brow: [[17, 2], [17, 2]], mouth: 'smirk' },
  caught: { eye: [4.9, 6.0], brow: [[25, -3], [25, -3]], mouth: 'line' },
  think: { eye: [4.0, 3.4], brow: [[13, 7], [20, 0]], mouth: 'line' },
  grin: { eye: [4.6, 5.4], brow: [[23, 0], [23, 0]], mouth: 'smirk' },
};
const mk = () => { const c = buildHolmesCast(); scene.add(c.root); c.parts.pipe.visible = false; c.parts.magnifier.visible = false; Object.assign(c.exprs, JSON.parse(JSON.stringify(EXPRS))); return c; };
const HO = mk(), H2 = mk();
const skinOf = (c) => { let m = null; c.parts.armR.hand.traverse((o) => { if (!m && o.isMesh) m = o.material; }); return m; };
const F6 = [addFingers(HO.parts.armR.hand, -1, 5, skinOf(HO)), addFingers(HO.parts.armL.hand, 1, 5, skinOf(HO))];
const F5 = [addFingers(H2.parts.armR.hand, -1, 4, skinOf(H2)), addFingers(H2.parts.armL.hand, 1, 4, skinOf(H2))];
patchRim(scene);
const prac = new Practicals(scene, 8);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _r = new THREE.Vector3();
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const nrm = (a) => { const L = Math.hypot(...a) || 1; return a.map((x) => x / L); };
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const D2R = Math.PI / 180;
const toLocal = (pos, yaw, w) => { const dx = w[0] - pos[0], dz = w[2] - pos[2], y = yaw * D2R; return [dx * Math.cos(y) - dz * Math.sin(y), w[1] - pos[1], dx * Math.sin(y) + dz * Math.cos(y)]; };

// ------------------------------------------------------------------ beat times
const DIDNOT = T('didnot'), PHOTO = T('photo'), NARR = T('narr'), COUNT = T('count'), FIVE = T('five'), SIX = T('six'), MACH = T('machines'), BUILT = T('built'), OBV = T('obv'), HIGH = T('high'), HIGH6 = T('high6'), AH = T('ah'), LATE = T('late'), CATCH = T('catch');
const SNAP = TE('photo') + 0.12;                                           // flash: the photograph fills the frame
const TOPIN = SNAP + 0.2;
const CH0 = TE('narr') + 0.2, CH1 = CH0 + 4.95;                            // how can you tell?
const PH1 = SIX + 1.0;                                                     // and it's put away
const NUMS = [...tl.chunks.find((c) => c.key === 'five').words.map((w) => w.t), SIX];
const UP = TE('high') + 0.05, HC0 = UP + 0.42, HNUM = [0, 1, 2, 3, 4, 5].map((i) => HC0 + 0.35 + 0.36 * i);
const SCORE2 = TE('high6') + 0.12, SCORE_T = 1e6;
const TIP0 = AH + 0.05, TIP1 = AH + 0.5, SHOWR = LATE - 0.22;              // the hat; the archway
const THROW = TE('catch') + 0.05, GRAB = THROW + 0.75, FLASH = DUR - 0.12;
const photoOn = (t) => t >= SNAP && t < PH1;

// ------------------------------------------------------------------ talking
function talker(c, keys) {
  const CHK = tl.chunks.filter((x) => x.who === 'holmes' && keys(x.key));
  return (t, base) => {
    if (!CHK.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05)) return base;
    const lv = Math.round(clamp(Math.max(venv('holmes', t + 0.03), 0.85 * venv('holmes', t - 0.02)) * 0.85, 0, 1) * 6), nm = `${base}~${lv}`;
    if (!c.exprs[nm]) c.exprs[nm] = { ...c.exprs[base], mouth: 'talk', open: lv / 6 };
    return nm;
  };
}
const talkH = talker(HO, (k) => k !== 'late'), talk2 = talker(H2, (k) => k === 'late');

// ------------------------------------------------------------------ the Holmes by the pedestal
const FP = [0.1, 0, -0.42], FY = 6, H_ = (w) => toLocal(FP, FY, w), UPV = [0, 1, 0];
const L_ = (d) => { const y = FY * D2R; return [d[0] * Math.cos(y) - d[2] * Math.sin(y), d[1], d[0] * Math.sin(y) + d[2] * Math.cos(y)]; }; void L_;
const PEDW = [PED[0] - 0.12, PEDH + 0.075, PED[2] + 0.262];                  // knuckles on the front edge, fingers hanging down it
function poseH(t) {
  const P = { pos: FP, yaw: FY, chest: [3 + 0.6 * LP(9, 0, t), 0, 0] };
  let R = [-0.3, 0.98, 0.14], L = H_(PEDW), hd = [5, -3, 0], ex = 'flat', sp = [0.5, 1];
  P.aimL = { finger: nrm([0, -1, 0.12]), palm: [0, -0.1, -1] };
  if (PHOTO_MODE) {
    P.chest = [2, 8, 4]; P.head = [0, 4, 8]; P.expr = 'grin'; P._sp = [0.6, 1.15]; P._crown = 'R';
    P.armR = { ik: [-0.36, 1.36, 0.3], pole: [-0.9, -0.6, -0.2] }; P.aimR = { finger: nrm([0.1, 0.8, 0.5]), palm: [0.2, 0.5, -0.6] };
    P.armL = { ik: [0.4, 1.5, 0.3], pole: [0.9, -0.6, -0.1] }; P.aimL = { finger: nrm([0.16, 1, 0.0]), palm: [0, 0, 1] }; return P;
  }
  if (t > DIDNOT - 0.1 && t < PHOTO) { ex = 'think'; hd = [2, -4, 0]; }
  if (t > PHOTO && t < SNAP) hd = [4, -24, 0];
  if (t >= PH1 && t < HIGH) {
    // "Machines never get the hands right": a hand on the lapel, then a flourish with all six
    const k = bump(t, MACH - 0.35, TE('machines') + 0.35, 0.28), w = Math.sin((t - MACH) * 6) * 0.02; ex = 'proud'; hd = [2, -8, 3 * k];
    R = lerp3(R, [-0.1 + w, 1.24 + w, 0.44], k); if (k > 0.05) P.aimR = { finger: nrm(lerp3([0, -1, 0.1], [-0.18, 1, 0.12], k)), palm: nrm(lerp3([1, 0, 0], [0.1, 0, 1], k)) }; sp[0] = 0.5 + 0.6 * k;
    if (t > BUILT && t < OBV - 0.1) ex = 'think'; if (t > OBV - 0.1) ex = 'cosy';
  }
  if (t >= HIGH && t < SHOWR + 3) {
    const k = ez(t, UP - 0.1, UP + 0.3) * (1 - ez(t, AH - 0.35, AH - 0.05)); ex = t < HNUM[3] ? 'cosy' : 'caught'; hd = [4, -8, 0]; P.chest[0] += 5 * k;
    R = lerp3(R, [-0.29, 1.47, 0.42], k); if (k > 0.03) P.aimR = { finger: nrm(lerp3([0, -1, 0.1], [0.02, 1, 0.02], k)), palm: nrm(lerp3([1, 0, 0], [-0.1, 0.05, 1], k)) }; sp[0] = 0.5 + 0.55 * k;
    if (t > HNUM[4]) hd = [6, 6 * Math.sin(t * 5) * bump(t, HNUM[4], HIGH6, 0.2), 0];
  }
  // the hat comes off; the crown does not
  if (t >= AH - 0.35) {
    const k = ez(t, AH - 0.35, AH + 0.02), u = ez(t, TIP0, TIP1); ex = 'caught'; if (t > TIP1) ex = 'sly'; hd = [3, 0, 0];
    R = lerp3(R, add3([-0.12, 1.79, 0.1], [-0.17 * u, 0.1 * u, 0.02 * u]), k); P.aimR = { finger: nrm([0.65, 0.7, 0.1]), palm: [0.5, -0.4, 0.3] }; P._hat = u; sp[0] = 0.4;
    if (t > SHOWR) { hd = [2, 34 * bump(t, SHOWR + 0.5, CATCH + 1, 0.25), 0]; ex = t > CATCH - 0.4 ? 'grin' : 'caught'; }
    if (t > CATCH - 0.3) { const g_ = ez(t, CATCH - 0.3, CATCH + 0.1), th = ez(t, THROW - 0.12, THROW + 0.1); L = lerp3(L, lerp3([0.26, 1.55, 0.22], [0.42, 1.7, -0.1], th), g_); P.aimL = { finger: nrm([0.1, 1, 0]), palm: [-0.3, 0.2, 0.9] }; P._crown = t < THROW ? 'L' : null; P._gk = g_; }
  }
  P.armR = { ik: R, pole: [-0.9, -0.5, -0.3] }; P.armL = { ik: L, pole: [0.9, -0.4, -0.3] };
  P.head = hd; P.expr = talkH(t, ex); P._sp = sp;
  return P;
}

// ------------------------------------------------------------------ the other Holmes, in the archway, late
const RP = [ARCH[0] - 0.02, 0, ARCH[2] + 0.28], RY = -8;
function pose2(t) {
  const P = { pos: RP, yaw: RY, chest: [3 + 0.5 * LP(10, 1, t), 0, 0], head: [4, -4, 0], expr: 'flat' }, c = ez(t, THROW + 0.2, GRAB - 0.05), g_ = ez(t, GRAB, GRAB + 0.3);
  const w = bump(t, LATE - 0.1, TE('late') + 0.3, 0.25), R0 = lerp3([-0.3, 0.98, 0.14], [-0.33, 1.38, 0.24], w), L0 = [0.3, 0.98, 0.14];
  const hold = [0, lerp(1.42, 1.22, g_), 0.36]; P.armR = { ik: lerp3(R0, add3(hold, [-0.1, -0.02, 0]), c), pole: [-0.9, -0.5, -0.3] }; P.armL = { ik: lerp3(L0, add3(hold, [0.1, -0.02, 0]), c), pole: [0.9, -0.5, -0.3] };
  if (w > 0.05 && c < 0.1) P.aimR = { finger: nrm(lerp3([0, -1, 0.1], [-0.1, 1, 0.1], w)), palm: nrm(lerp3([1, 0, 0], [0, 0, 1], w)) };
  if (c > 0.1) { P.aimR = { finger: nrm([0.25, 0.5, 0.8]), palm: [1, 0.2, 0] }; P.aimL = { finger: nrm([-0.25, 0.5, 0.8]), palm: [-1, 0.2, 0] }; }
  let ex = t < CATCH ? 'flat' : 'caught'; if (t > GRAB + 0.12) P.head = [14 - 14 * ez(t, GRAB + 0.55, GRAB + 0.75), 0, 0]; P.expr = talk2(t, ex); P._sp = [0.4 + 0.6 * w, 0.4 + 0.3 * c]; return P;
}

// ------------------------------------------------------------------ Iris: how wide, where she looks
function irisRing(t) {
  const lv = venv('iris', t); let k = 0.5 + 0.3 * lv, gl = 0.6 + 0.4 * lv;
  k += 0.12 * HNUM.filter((x) => t > x && t < HIGH6 + 1).length * bump(t, HNUM[0], HIGH6 + 1.2, 0.1) + 0.45 * bump(t, TIP0 + 0.1, LATE, 0.12) + 0.45 * bump(t, LATE, DUR, 0.12);
  return [clamp(k, 0, 1), clamp(gl, 0, 1.2)];
}
function irisLook(t) {
  const h = headOf(HO, 0), e = [-0.86, 1.3, -1.5], hand = wpos(HO.parts.armR.hand, [0, -0.08, 0]);
  return lerp3(lerp3(h, e, bump(t, PHOTO, SNAP + 1, 0.2)), hand, bump(t, UP + 0.1, AH - 0.2, 0.2));
}

// ------------------------------------------------------------------ pose(ts): everything but the camera
let CAM = null;
const HAIR = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28, 0, Math.PI * 2, 0, 1.5), toon('#2c2522', { side: THREE.DoubleSide })); HAIR.position.set(0, 0.106, -0.006); HAIR.rotation.x = -0.32; HAIR.scale.set(0.1, 0.142, 0.117); HO.parts.headJ.add(HAIR);
const HAT = HO.parts.hat, HAT_P = HAT.position.clone(), HAT_R = HAT.rotation.clone();
const CR_HEAD = () => wpos(HO.parts.headJ, [0, 0.165, 0.0]);
function pose(ts) {
  const PH = poseH(ts); applyPose(HO, PH); applyPose(H2, pose2(ts)); H2.root.visible = !PHOTO_MODE && ts >= SHOWR - 0.02; HO.root.visible = !(ts > GRAB + 0.3);
  F6[0].spread(PH._sp[0]); F6[1].spread(PH._sp[1]); const s2 = pose2(ts)._sp; F5[0].spread(s2[0]); F5[1].spread(s2[1]);
  const hk = PH._hat || 0; HAIR.visible = hk > 0.02; HAT.position.copy(HAT_P); HAT.rotation.copy(HAT_R); HAT.position.x -= 0.17 * hk; HAT.position.y += 0.15 * hk + 0.02 * Math.sin(Math.PI * hk); HAT.rotation.z += 0.5 * hk;
  // the crown: under the hat, in his hand, in the air, in the wrong hands
  CROWN.visible = PHOTO_MODE || ts >= TIP0; CROWN.rotation.set(0, 0, 0);
  if (PHOTO_MODE) { const h = wpos(HO.parts.armR.hand, [0, -0.09, 0]); CROWN.position.set(h[0] - 0.0, h[1] + 0.025, h[2] + 0.02); CROWN.rotation.set(0.12, 0.3, 0.1); }
  else if (ts < THROW) { const a = CR_HEAD(), b = add3(wpos(HO.parts.armL.hand, [0, -0.1, 0]), [0, 0.0, 0.03]), k = PH._gk || 0; CROWN.position.set(...lerp3(a, b, ease.sineInOut(k))); CROWN.rotation.z = 0.12 * k; }
  else {
    const hand = lerp3(wpos(H2.parts.armR.hand, [0, -0.07, 0]), wpos(H2.parts.armL.hand, [0, -0.07, 0]), 0.5), u = ramp(ts, THROW, GRAB); const a = at0; const p = lerp3(a, add3(hand, [0, -0.02, 0]), u); p[1] += 0.75 * 4 * u * (1 - u) * 0.6; CROWN.position.set(...p); CROWN.rotation.set(u < 1 ? 7 * u : 7 - 7 + 0.1, u * 5, 0); if (u >= 1) CROWN.rotation.set(0.15, 0.4, 0);
  }
  const [rk, rg] = irisRing(ts), sw = wpos(stand.sw), dT = nrm(sub3(irisLook(ts), sw)), dC = CAM ? nrm(sub3(CAM, sw)) : dT, d = nrm(lerp3(dT, dC, 0.66));
  stand.aim(Math.atan2(d[0], d[2]), Math.atan2(-d[1], Math.hypot(d[0], d[2]))); stand.at(rk, rg); stand.g.visible = !PHOTO_MODE; EASEL.visible = !PHOTO_MODE;
}
let at0 = [0, 1.6, 0];
const at_ = (t, fn) => { pose(t); return fn(); };
if (!PHOTO_MODE) at0 = at_(THROW - 0.001, () => CROWN.position.toArray());
const LENS_W = () => wpos(LENS);

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6, o = {}) => ({ eye, look: tgt, fov, ap, ...o });
const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const HH = at_(4.5, () => headOf(HO, 0)), LW0 = at_(4.5, LENS_W), HR = at_(DUR - 0.2, () => headOf(H2, 0)), HAND5 = at_(HIGH6, () => wpos(HO.parts.armR.hand, [0, -0.09, 0]));
// Holmes with a hand on the pedestal, Iris, the photograph: the opening and the end
const OPEN = look([0.12, 1.5, 2.35], [0.1, 1.17, -0.5], 56, 0.5);
const HMID = look([0.3, 1.5, 1.45], [0.27, 1.32, -0.35], 52, 0.8);
const ICU = look([LW0[0] - 0.14, LW0[1] + 0.03, LW0[2] + 0.72], [LW0[0], LW0[1] - 0.01, LW0[2]], 40, 1.0);
const PHOTOC = PHOTO_MODE ? look([-0.06, 1.5, 2.05], [0.2, 1.33, -0.4], 52, 0.15) : look([0.12, 1.5, 1.75], [0.12, 1.36, -0.4], 50, 0.2);
const HANDC = look(add3(HAND5, [0.09, 0.06, 0.92]), add3(HAND5, [0.07, 0.01, 0]), 43, 0.5);
const HTIP = look(add3(HH, [0, 0.06, 1.55]), add3(HH, [-0.02, 0.04, 0]), 46, 0.8);
const ARCHC = look([0.3, 1.6, 1.75], [0.5, 1.42, -1.6], 48, 0.5);
const REAL = look(add3(HR, [-0.12, 0.0, 1.75]), add3(HR, [0, -0.17, 0]), 47, 0.7);
const SHOTS = PHOTO_MODE ? [[0, PHOTOC, PHOTOC]] : [
  [0, OPEN, nudge(OPEN)],
  [DIDNOT - 0.14, HMID, nudge(HMID)],
  [PHOTO - 0.12, ICU, nudge(ICU)],
  [SNAP, PHOTOC, PHOTOC],
  [PH1, HMID, nudge(HMID, 0.06)],
  [BUILT - 0.12, ICU, nudge(ICU)],
  [OBV - 0.12, nudge(HMID, 0.02), nudge(HMID, 0.06)],
  [HIGH - 0.12, OPEN, nudge(OPEN, 0.05)],
  [HC0, HANDC, nudge(HANDC, 0.08)],
  [HIGH6 - 0.1, ICU, nudge(ICU)],
  [AH - 0.4, HTIP, nudge(HTIP, 0.05)],
  [SHOWR, ARCHC, nudge(ARCHC, 0.06)],
  [THROW + 0.42, REAL, nudge(REAL, 0.05)],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A_, B_], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A_, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B_, ease: S_ });
});
const shotAt = (t) => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; return s; };
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 700);

// ------------------------------------------------------------------ light & grade
const G = { bloom: 0.5, thr: 0.8, expo: 1.1, sat: 1.05, con: 1.06, vig: 0.4, lift: [0.012, 0.01, 0.012], gain: [1.03, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] };
const gradeFor = (t) => {
  if (PHOTO_MODE) return { ...G, sat: 0.0, con: 1.12, vig: 0.4 };
  const a = Math.max(t < 0.22 ? 0.75 * (1 - ez(t, 0, 0.2)) : 0, t >= SNAP && t < SNAP + 0.3 ? 1 - ez(t, SNAP, SNAP + 0.28) : 0, t >= FLASH ? ez(t, FLASH, DUR - 0.02) : 0);
  return a > 0 ? { ...G, fade: a, fadeCol: [1, 0.99, 0.96] } : G;
};

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  const cs = rig.at(t); CAM = cs.eye; pose(t);
  setCam(cs.eye, cs.look, cs.fov);
  env.update(t, [[-1e6, 'gallery'], [1e6, 'gallery']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: [-0.35, 1, 0.75] });
  prac.begin();
  prac.put([PED[0], 2.35, 0.3], '#ffe6b8', 0.8, 2.2, 1.4); prac.put([-0.25, 2.3, 0.75], '#ffdcb0', 0.5, 2.4, 1.4);
  for (const p of museum.LAMPS) prac.put(p, '#ffd890', 0.6, 1.8, 1.5);
  prac.put([ARCH[0], 1.9, ARCH[2] + 0.7], '#a8c4ff', t > SHOWR - 0.1 ? 0.75 : 0.4, 2.0, 1.4);
  prac.end();
  setRim(camera, [-0.4, 0.5, -0.75], '#b8ccff', 0.6);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
}

// ------------------------------------------------------------------ render
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const effect = new OutlineEffect(renderer, { defaultThickness: 0.003, defaultColor: INK, defaultKeepAlive: true });
const post = new Post(renderer, W, H, SCALE);
const out = makeCanvas(W, H); out.style.width = '100%';
document.body.appendChild(out);
const g = out.getContext('2d');

// ---- type
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', NAVY = '#0e1424', BR = '#f0c450', VIO = '#d08cff';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const SERIES = 'HOLMES vs. THE MACHINE';
const topHidden = (t) => PHOTO_MODE || t < TOPIN || t >= GRAB + 0.35;
function drawTop(t) {
  if (topHidden(t)) return;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.14);
  gr.addColorStop(0, 'rgba(6,8,14,0.8)'); gr.addColorStop(0.6, 'rgba(6,8,14,0.6)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.14);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 34);
  const a = 'HOLMES', v = '  vs.  ', b = 'THE MACHINE';
  g.letterSpacing = `${4 * SCALE}px`;
  const BOX_ = 52 * SCALE, GAP = 16 * SCALE;
  const drop = ease.cubicOut(ramp(t, TOPIN, TOPIN + 0.35));
  g.translate(0, -60 * SCALE * (1 - drop));
  const wa = g.measureText(a).width, wv = g.measureText(v).width, wb = g.measureText(b).width;
  let x = W / 2 - (wa + wv + wb + 2 * (BOX_ + GAP)) / 2; g.textAlign = 'left';
  g.fillStyle = Y; g.fillText(a, x, H * 0.04); x += wa;
  const digit = (n, col, x0, y0, k, ink = NAVY) => {
    g.save(); g.translate(x0 + GAP / 2 + BOX_ / 2, y0); g.scale(k, k);
    g.fillStyle = col; g.beginPath(); g.roundRect(-BOX_ / 2, -BOX_ / 2, BOX_, BOX_, 10 * SCALE); g.fill();
    g.fillStyle = ink; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillText(n, 0, 2 * SCALE); g.restore();
  };
  digit('11', Y, x, H * 0.04, Math.min(spring(t, TOPIN, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
const won2 = t >= SCORE2;
  digit(won2 ? '8' : '7', CY, x - GAP, H * 0.04, Math.min(spring(t, won2 ? SCORE2 : TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = CY; g.fillText(b, x, H * 0.04);
  g.font = font(800, 28); g.letterSpacing = `${4 * SCALE}px`;
  const m = 'MORIARTY', wm = g.measureText(m).width, B2 = 42 * SCALE;
  const xs = W / 2 - (wm + B2 + GAP) / 2;
  g.fillStyle = RED; g.fillText(m, xs, H * 0.074);
  g.letterSpacing = '0px';
  g.save(); g.translate(xs + wm + GAP / 2 + B2 / 2, H * 0.074); g.fillStyle = RED; g.beginPath(); g.roundRect(-B2 / 2, -B2 / 2, B2, B2, 8 * SCALE); g.fill();
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.fillText('1', 0, 2 * SCALE); g.restore();
  g.restore();
}

// captions: who is talking (a pill), then up to four words
const HOT = /^(stole|crown|photograph|gone|fake|count|fingers|one|two|three|four|five|six|hands|obviously|brilliant|ah|late|catch)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', iris: 'Iris', i: 'I', "i'm": "I'm", "i've": "I've", moriarty: 'Moriarty' };
const lines = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ t: w.t, raw: w.w.replace(/["“”]/g, '') }));
  let cur = [], sent = true;
  const flush = () => { if (cur.length) { lines.push({ words: cur, chunkEnd: c.end, who: c.who, key: c.key, sent }); sent = /[.?!:]$/.test(cur[cur.length - 1].raw); } cur = []; };
  ws.forEach((w) => { cur.push(w); const len = cur.map((x) => x.raw).join(' ').length; if (/[.,:?!]$/.test(w.raw) || cur.length >= 4 || len > 17) flush(); });
  flush();
}
lines.forEach((l) => { l.t0 = l.words[0].t; });
lines.forEach((l, i) => { const nx = lines[i + 1]; l.t1 = nx ? Math.min(nx.t0, l.chunkEnd + 0.4) : l.chunkEnd + 0.6; });
lines.forEach((l) => { const c = CUTS.find((x) => x > l.chunkEnd - 0.02 && x < l.t1); if (c) l.t1 = c; });
const disp = (raw) => { const m = raw.match(/^(\.*)(.*?)([.,:?!]*)$/); const b = m[2].toLowerCase(); const p = PROPER[b]; return m[1] + (p ?? b) + m[3]; };
const bare = (raw) => raw.toLowerCase().replace(/[^a-z'0-9,%]/g, '').replace(/'s$/, '').replace(/,$/, '');
const CAP_Y = () => H * 0.8;
const PG = '#8ee86a';
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'], moriarty: ['MORIARTY', VIO, 'rgba(28,8,40,0.9)', '#1a0428'] };
function drawCaption(t) {
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (!L) return;
  const sp = SPK[L.who];
  const y = CAP_Y();
  if (sp) {
    g.save(); g.font = font(800, 26); g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(sp[0]).width + 44 * SCALE + sp[0].length * 3 * SCALE;
    g.fillStyle = sp[2];
    g.beginPath(); g.roundRect(W / 2 - w / 2, y - 98 * SCALE, w, 40 * SCALE, 20 * SCALE); g.fill();
    g.strokeStyle = sp[1]; g.lineWidth = 2.5 * SCALE; g.stroke();
    g.fillStyle = sp[1]; spaced(sp[0], W / 2, y - 76 * SCALE, 3);
    g.restore();
  }
  g.save(); g.font = font(800, 64); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const texts = L.words.map((w) => disp(w.raw));
  const capF = (s_) => s_.replace(/^(\.*)(.)/, (m, d, c) => d + c.toUpperCase());
  if (texts[0] && L.sent) texts[0] = capF(texts[0]);
  texts.forEach((s_, k) => { if (k > 0 && /[.?!:]$/.test(texts[k - 1])) texts[k] = capF(s_); });
  let hk = -1;
  L.words.forEach((w, k) => { if (hk < 0 && HOT.test(bare(w.raw))) hk = k; });
  const spw = g.measureText(' ').width, PAD = 16 * SCALE;
  const ws = texts.map((s_, k) => g.measureText(s_).width + (k === hk ? 2 * PAD : 0));
  const tw = ws.reduce((a, b) => a + b, 0) + spw * (ws.length - 1);
  let x = (W - tw) / 2;
  const hotCol = sp ? sp[1] : Y, hotInk = sp ? sp[3] : '#1a1410';
  const tint = L.who === 'iris' ? '#d8fcff' : L.who === 'moriarty' ? '#f0e0ff' : '#ffffff';
  L.words.forEach((w, k) => {
    const said = t >= w.t - 0.03;
    const pop = said ? 1 + 0.08 * Math.exp(-(t - w.t) * 16) : 1;
    g.save(); g.translate(x + ws[k] / 2, y); g.scale(pop, pop);
    const tx = -ws[k] / 2 + (k === hk ? PAD : 0);
    if (k === hk && said) {
      g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 14 * SCALE; g.shadowOffsetY = 5 * SCALE;
      g.fillStyle = hotCol; g.beginPath(); g.roundRect(-ws[k] / 2, -44 * SCALE, ws[k], 88 * SCALE, 18 * SCALE); g.fill();
      g.shadowColor = 'transparent'; g.fillStyle = hotInk; g.fillText(texts[k], tx, 4 * SCALE);
    } else {
      g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
      if (said) { g.strokeStyle = 'rgba(8,10,12,0.92)'; g.lineWidth = 10 * SCALE; g.strokeText(texts[k], tx, 4 * SCALE); g.shadowColor = 'transparent'; }
      g.fillStyle = said ? tint : 'rgba(255,255,255,0.5)'; g.fillText(texts[k], tx, 4 * SCALE);
    }
    g.restore();
    x += ws[k] + spw;
  });
  g.restore();
}

// ---- the hook and the challenge
const HOOK = PHOTO_MODE ? [] : [[0.35, DIDNOT - 0.16, ['Something is wrong', 'with Sherlock Holmes.'], BR, 'wrong', 0.055], [CH0, CH1 - 0.02, ['This photo is fake.', 'How can you tell?'], BR, 'fake.', 0.108]];
function drawHook(t, measure = false) {
  const R_ = [];
  for (const [a, b, ls, col, hot, yy] of HOOK) {
    if (t < a || t >= b) continue;
    const k = Math.min(spring(t, a, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, b - 0.2, b));
    g.save(); g.font = font(800, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const y0 = H * (yy ?? (t < TOPIN ? 0.07 : 0.15));
    ls.forEach((line, i) => {
      const y = y0 + i * 84 * SCALE, w = g.measureText(line).width;
      R_.push([W / 2 - w / 2 - 10 * SCALE, y - 48 * SCALE, W / 2 + w / 2 + 10 * SCALE, y + 48 * SCALE]);
      if (measure) return;
      g.save(); g.translate(W / 2, y); g.scale(Math.max(k, 0.001), Math.max(k, 0.001));
      g.strokeStyle = 'rgba(6,8,12,0.95)'; g.lineWidth = 14 * SCALE; g.strokeText(line, 0, 0);
      let xx = -w / 2; g.textAlign = 'left';
      for (const wd of line.split(' ')) { g.fillStyle = wd === hot ? col : '#ffffff'; g.fillText(wd, xx, 0); xx += g.measureText(wd + ' ').width; }
      g.restore();
    });
    g.restore();
  }
  return R_;
}

const toScreen = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
// ---- motion blur where things move (never across a cut)
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 0.0021; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), LENS_W()]; if (H2.root.visible) ps.push(headOf(H2, 0));
    const d = Math.max(0.2, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(toScreen);
  };
  const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2));
  let m = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
  return m;
}
function renderView(t, n) {
  post.begin();
  for (let i = 0; i < n; i++) {
    const ts = n === 1 ? t : sideOf(t, t + ((i + 0.5) / n - 0.5) * SHUTTER);
    const cs = seek(ts);
    post.addSample(() => effect.render(scene, camera), camera, cs, 1 / n);
  }
  post.finish(gradeFor(t));
}
function renderAt(t, n) {
  renderView(t, n);
  g.globalCompositeOperation = 'copy'; g.drawImage(renderer.domElement, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,1)'; g.globalCompositeOperation = 'destination-over'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  seek(t);
  drawHook(t); drawClue(t);
  drawTop(t); drawCaption(t);
}

// ---- the photograph, full frame, and the numbers on the fingers
const PW = W * 0.8, PH_ = PW * 4 / 3, PX = (W - PW) / 2, PY = H * 0.192;
const photoImg = photoTex ? photoTex.image : null;
// where the fingertips are in the photograph: worked out once from the same pose and camera that took it
const TIPS_P = await (await fetch('./tips.json').catch(() => ({ json: () => [] }))).json().catch(() => []);
const ZK = (t) => 1 + 1.2 * ez(t, FIVE - 0.45, FIVE - 0.05), PHF = TIPS_P.length ? [TIPS_P.reduce((a, p) => a + p[0], 0) / TIPS_P.length, TIPS_P.reduce((a, p) => a + p[1], 0) / TIPS_P.length] : [0.8, 0.3];
function badge(x, y, n, k, hot) {
  g.save(); g.translate(x, y); g.scale(k, k); g.fillStyle = hot ? '#ff4a3c' : '#ffd23e'; g.strokeStyle = '#17161c'; g.lineWidth = 7 * SCALE; g.beginPath(); g.arc(0, 0, 40 * SCALE, 0, 7); g.fill(); g.stroke(); g.fillStyle = hot ? '#ffffff' : '#17161c'; g.font = font(800, 54); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 4 * SCALE); g.restore();
}
const ORDER = [0, 1, 2, 3, 4, 5];
function drawClue(t) {
  if (PHOTO_MODE) return;
  if (photoOn(t) && photoImg) {
    const k = ZK(t), sl = 1 + 0.03 * ramp(t, SNAP, FIVE), fx = lerp(0.5, clamp(PHF[0], 0.5 / 2.2 * 1, 1 - 0.5 / 2.2), clamp((k - 1) / 1.2, 0, 1)), fy = lerp(0.5, clamp(PHF[1], 0.5 / 2.2, 1 - 0.5 / 2.2), clamp((k - 1) / 1.2, 0, 1)), z = k * sl;
    g.save(); g.fillStyle = 'rgba(10,8,14,0.82)'; g.fillRect(0, 0, W, H); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 40 * SCALE; g.fillStyle = '#fbf8f0'; g.fillRect(PX - 26 * SCALE, PY - 26 * SCALE, PW + 52 * SCALE, PH_ + 52 * SCALE); g.shadowColor = 'transparent';
    g.beginPath(); g.rect(PX, PY, PW, PH_); g.clip(); const w = PW * z, h = PH_ * z, x0 = clamp(W / 2 - fx * w, PX + PW - w, PX), y0 = clamp(PY + PH_ / 2 - fy * h, PY + PH_ - h, PY); g.drawImage(photoImg, x0, y0, w, h);
    g.restore(); g.save();
    if (t > FIVE - 0.05) TIPS_P.forEach((p, i) => { if (t >= NUMS[i] - 0.04) badge(x0 + p[0] * w + p[2] * 62 * SCALE, y0 + p[1] * h + p[3] * 62 * SCALE, i + 1, Math.min(spring(t, NUMS[i] - 0.04, { freq: 4, damp: 0.5 }), 1.25), i === 5); });
    g.restore();
    if (t < FIVE - 0.4) { g.save(); g.globalAlpha = 0.95; g.fillStyle = '#1a1414'; g.fillRect(PX + 18 * SCALE, PY + PH_ - 70 * SCALE, 372 * SCALE, 52 * SCALE); g.fillStyle = '#ffffff'; g.font = font(700, 32); g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('CAMERA 2   2:14 AM', PX + 34 * SCALE, PY + PH_ - 42 * SCALE); g.restore(); }
  }
  if (t >= HNUM[0] - 0.05 && t < HIGH6 - 0.1) { // the same count, on the hand that's right here
    const pr = (o, up) => { const v = new THREE.Vector3(...wpos(o, up)).project(camera); return [(v.x * 0.5 + 0.5) * W, (0.5 - v.y * 0.5) * H]; };
    ORDER.forEach((i) => { if (t < HNUM[i]) return; const a = pr(F6[0].tips[i], [0, 0, 0]), b = pr(F6[0].tips[i], [0, 0.03, 0]), d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; badge(a[0] + (a[0] - b[0]) / d * 58 * SCALE, a[1] + (a[1] - b[1]) / d * 58 * SCALE, i + 1, Math.min(spring(t, HNUM[i], { freq: 4, damp: 0.5 }), 1.25), i === 5); });
  }
}

// ---- the face rule: no caption, tag or banner over a face (Holmes's, or her lens). faceCheck(t) lists every overlap.
function boxAt(ctr, rad, cam = camera, k = [1.1, 1.35, 1.6]) {
  _p.set(...ctr).project(cam);
  if (_p.z > 1 || _p.z < -1) return null;
  const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2;
  _r.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(rad).add(new THREE.Vector3(...ctr)).project(cam);
  const r = Math.abs((_r.x + 1) * W / 2 - x);
  if (x + r < 0 || x - r > W || y + 0.3 * r < 0 || y - r > H) return null;
  return [x - r * k[0], y - r * k[1], x + r * k[0], y + r * k[2]];
}
const faceBoxes = (t) => {
  const o = []; if (photoOn(t)) return o;
  for (const [n, c] of [['holmes', HO], ...(H2.root.visible ? [['real', H2]] : [])]) { const hb = boxAt(headOf(c, 0.095), 0.12); if (hb) o.push([n, hb]); }
  const lb = boxAt(LENS_W(), 0.065, camera, [1.1, 1.1, 1.1]); if (lb) o.push(['iris', lb]);
  return o;
};
function textRects(t) {
  const R = [];
  seek(t);
  g.font = font(800, 34); const w = g.measureText(SERIES).width + 270 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.074 + 26 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  drawHook(t, true).forEach((r) => R.push(['hook', r]));
  return R;
}
function faceCheck(t) {
  const hits = [];
  const ov = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
  const R = textRects(t);
  seek(t);
  for (const [nm, f] of faceBoxes(t)) for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn);
  return hits;
}

// ---- the thumbnail
const THUMB_T = +(q.get('thumbT') || 0.6);
function thumb() {
  const t = THUMB_T;
  renderView(t, 1);
  g.globalCompositeOperation = 'copy'; g.drawImage(renderer.domElement, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,1)'; g.globalCompositeOperation = 'destination-over'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  seek(t);
  const gr = g.createLinearGradient(0, 0, 0, H * 0.3); gr.addColorStop(0, 'rgba(6,8,14,0.92)'); gr.addColorStop(0.7, 'rgba(6,8,14,0.6)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.3);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = font(800, 150); g.strokeStyle = '#06080c'; g.lineWidth = 18 * SCALE;
  g.strokeText('HOLMES', W / 2, H * 0.07); g.fillStyle = Y; g.fillText('HOLMES', W / 2, H * 0.07);
  g.font = font(800, 70); g.strokeText('vs.', W / 2, H * 0.135); g.fillStyle = '#ffffff'; g.fillText('vs.', W / 2, H * 0.135);
  g.font = font(800, 150); g.strokeText('THE AI', W / 2, H * 0.2); g.fillStyle = CY; g.fillText('THE AI', W / 2, H * 0.2);
  g.font = font(800, 76); g.lineWidth = 16 * SCALE;
  for (const [k, s_] of ['ONE OF THESE', 'IS FAKE.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
  g.restore();
  return out.toDataURL('image/jpeg', 0.95);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 8); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  thumb,
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end, c.who]),
  cues: { SNAP, TOPIN, CH0, CH1, PH1, NUMS, UP, HC0, HNUM, SCORE2, TIP0, TIP1, SHOWR, THROW, GRAB, FLASH, DUR, CUTS },
};
window.__dbg = { seek, pose, HO, H2, F6, F5, wpos, headOf, T, TE, rig, camera, THREE, scene, faceCheck, faceBoxes, LENS_W };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
