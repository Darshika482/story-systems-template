// IF SHERLOCK HOLMES MOVES INTO YOUR BACKYARD, HE STARTS SOLVING YOUR PROBLEMS — one continuous take.
// Every frame is seek(t), a pure function of time. The film is a loop: past SEAM (a held look at the sky)
// every value is taken at t - DUR, so the last frame runs straight back into the first.
// Lighting: a steered sun and moon through real openings, practical lights, a rim light, light shafts;
// post: per-sample depth of field, bloom and a colour grade, keyed shot by shot.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg, mesh, geo } from '../src/rig.js';
import { clamp, lerp, ramp, ez, pulse, ease, spring, keyed, makeTimeline, hash } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { PuffPool, emit } from '../film/lib/fx.js';
import { buildPerson, buildHolmesCast, buildYouCast, applyPose, poseBlend, walkParts, along, pathLen } from '../film/lib/cast.js';
import { buildNeighborhood } from '../film/lib/sets.js';
import { Rig } from './lib/rig.js';
import { patchRim, setRim, Practicals, makeShaft, Post, gradeAt } from './lib/look.js';
import { buildHome, buildScamRoom, buildKeys, buildNoodleBox, buildNotepad, drawList, buildPhone, buildTentBag, buildHeadset, makeIcon2, makeMomBubble, screenPainter, HOUSE } from './lib/home.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const yawTo = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;
const on = (t, a, b) => t >= a && t < b;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;   // a whole number of frames
const SEAM = TE('moves') + 0.1;                  // inside the held sky: from here on the film is its own opening
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C = (h) => new THREE.Color(h);
PRESETS.indoor = { ...PRESETS.day, hemiI: 0.72, sunI: 2.9 };
PRESETS.golden = { ...PRESETS.dusk, top: C('#5d8fd0'), hor: C('#ffd59a'), sun: C('#ffc27a'), sunI: 2.4, hemiS: C('#ffe2c0'), hemiG: C('#7a7058'), hemiI: 1.05, fog: C('#f2d2a8'), fogN: 30, fogF: 130, night: 0, cloud: C('#ffe6c8'), sunDisc: 0.8 };
PRESETS.moon = { ...PRESETS.night, sunI: 1.15, hemiI: 0.42, sun: C('#9db8ff') };
PRESETS.lamp = { ...PRESETS.moon, hemiI: 0.5 };
PRESETS.scam = { ...PRESETS.night, sunI: 0, hemiS: C('#5a6a9a'), hemiG: C('#1d1a24'), hemiI: 0.32 };
PRESETS.scamDay = { ...PRESETS.day, sunI: 3.4, hemiS: C('#e8f0ff'), hemiG: C('#6a6058'), hemiI: 1.0 };

const nb = buildNeighborhood(scene);
nb.house.visible = false;
for (const o of nb.W.children) if (Math.abs(o.position.z - 7.9) < 1e-3 && Math.abs(o.position.x) < 1e-3) o.visible = false;   // episode 1's porch
nb.duct.visible = false; nb.mud.visible = false;
nb.grill.g.visible = false;   // one less thing in the yard behind Holmes
const T_POS = [-0.9, 0, 2.6];                    // Holmes's tent: door toward your back door
nb.tent.g.position.set(...T_POS);
const home = buildHome(nb.W);
// the bedside table goes on the chair side of the bed, so Holmes can reach the lamp
home.stand.position.set(0.45, 0, 11.2); home.stand.rotation.y = Math.PI;
home.chair.position.set(1.2, 0, 11.55);
const S0 = [200, 0, 0];
const sc3 = (x, y, z) => [S0[0] + x, S0[1] + y, S0[2] + z];
const sr = buildScamRoom(scene, S0);
// Holmes's lawn chair (Sundays) beside the tent
const lawn = new THREE.Group(); nb.W.add(lawn);
const L_CHAIR = [0.75, 0, 4.7], L_YAW = 160;
const L_STAND = [L_CHAIR[0] + 0.1, L_CHAIR[2] - 0.32];
lawn.position.set(...L_CHAIR); lawn.rotation.y = deg(L_YAW);
mesh(lawn, new THREE.BoxGeometry(0.56, 0.05, 0.5), toon('#2f7d6d'), { pos: [0, 0.42, 0] });
mesh(lawn, new THREE.BoxGeometry(0.56, 0.62, 0.05), toon('#2f7d6d'), { pos: [0, 0.75, -0.25], rot: [-0.28, 0, 0] });
for (const sx of [-0.25, 0.25]) for (const sz of [-0.21, 0.21]) mesh(lawn, geo.cyl(0.015, 0.015, 0.42, 8), toon('#c9ced3'), { pos: [sx, 0.21, sz] });
mesh(lawn, geo.cyl(0.2, 0.2, 0.03, 24), toon('#f2efe8'), { pos: [0.72, 0.55, 0.1] });   // a little table
mesh(lawn, geo.cyl(0.02, 0.02, 0.55, 8), toon('#c9ced3'), { pos: [0.72, 0.27, 0.1] });
mesh(lawn, geo.cyl(0.04, 0.035, 0.08, 14), toon('#ffffff'), { pos: [0.68, 0.6, 0.06] });   // teacup

// fx
const fxRoot = new THREE.Group(); scene.add(fxRoot);
const smoke = new PuffPool(fxRoot, 60, '#d9d6cf', { outlineScale: 0.5 });
const dust = new PuffPool(fxRoot, 40, '#e9dcc0', { outlineScale: 0.5 });
const tears = new PuffPool(fxRoot, 24, '#8fd0ff', { outlineScale: 0.35 });

// cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
const you = buildYouCast(); scene.add(you.root);
const scam = buildPerson({ name: 'scammer', style: 'hoodie', top: '#3c3f4a', top2: '#2b2d35', pants: '#2b2d35', skin: '#d9a07a', hair: '#1f1a17', hairStyle: 'short', h: 0.97 });
scene.add(scam.root);
const headset = buildHeadset(scam.parts.headJ);
Object.assign(you.exprs, {
  asleep: { closed: true, brow: [16, 1, 16, 1], mouth: 'flat' },
  sick: { closed: true, brow: [14, -8, 14, -8], mouth: 'squiggle' },
  sad: { eye: [4.2, 5.6], brow: [19, -11, 19, -11], mouth: 'flat' },
  wide: { eye: [4.6, 6.4], brow: [21, -3, 21, -3], mouth: 'flat', circles: true },
});
Object.assign(holmes.exprs, { laugh: { closed: true, brow: [[21, 3], [21, 3]], mouth: 'o' } });
Object.assign(scam.exprs, { cry: { closed: true, brow: [17, -12, 17, -12], mouth: 'open' }, sob: { closed: true, brow: [17, -12, 17, -12], mouth: 'frown' } });

// props
const pipe = holmes.parts.pipe, glass = holmes.parts.magnifier;
const keys = buildKeys(scene);
const noodles = buildNoodleBox(scene);
const pad = buildNotepad(scene);
const pen = new THREE.Group(); scene.add(pen);
mesh(pen, geo.cyl(0.006, 0.005, 0.14, 8), toon('#c0392b'), { pos: [0, 0, 0] });
const bag = buildTentBag(scene);
for (const o of [keys, noodles, pad.g, pen, bag]) o.matrixAutoUpdate = false;
// phones: YOU's (the box in the right hand gets a screen on both faces), Holmes's and the scammer's (left hands,
// screen facing away from the palm: toward the camera at an ear, toward the face when held up to look at)
const scrYou = screenPainter(), scrH = screenPainter(), scrS = screenPainter();
const youScreenMat = new THREE.MeshBasicMaterial({ map: scrYou.texture, fog: false }); youScreenMat.userData.outlineParameters = { visible: false };
for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.066, 0.136), youScreenMat); m.position.z = s * 0.0056; m.rotation.set(0, s < 0 ? Math.PI : 0, Math.PI); you.parts.phone.add(m); }
you.parts.phone.position.y = -0.12;
const hPhone = buildPhone(holmes.parts.armL.hand); hPhone.g.position.set(-0.02, -0.1, 0.03); hPhone.g.rotation.set(0, deg(80) + Math.PI, Math.PI);
hPhone.mat.map = scrH.texture;
const sPhone = buildPhone(scam.parts.armL.hand); sPhone.g.position.set(-0.02, -0.1, 0.03); sPhone.g.rotation.set(0, deg(80) + Math.PI, Math.PI);
sPhone.mat.map = scrS.texture;
// monitor pictures in the scammer's flat
function paintMonitor(c, kind, k = 0) {
  const g = c.getContext('2d');
  g.fillStyle = kind === 'white' ? '#ffffff' : '#0d2238'; g.fillRect(0, 0, 330, 210);
  if (kind === 'white') return;
  if (kind === 'script') {
    g.fillStyle = '#7fe3ff'; g.font = '700 18px Poppins'; g.fillText('CALL SCRIPT  #47', 16, 30);
    g.fillStyle = '#cfefff'; g.font = '600 15px Poppins';
    ['1. Say: "This is your BANK"', '2. Say: "Account BLOCKED"', '3. Ask for the OTP', '4. RUSH them!!', '5. Never let them think'].forEach((l, i) => g.fillText(l, 16, 62 + i * 28));
  } else {
    g.fillStyle = '#1b3a5a'; g.fillRect(0, 0, 330, 36); g.fillStyle = '#7fe3ff'; g.font = '700 18px Poppins'; g.fillText('CALL TIME', 16, 25);
    g.fillStyle = '#ffffff'; g.font = '800 64px Poppins'; g.textAlign = 'center'; g.fillText(`${String(k | 0).padStart(2, '0')}:00`, 165, 120);
    g.fillStyle = '#ff5a6e'; g.font = '700 18px Poppins'; g.fillText(k > 30 ? 'WHY IS HE STILL TALKING' : 'TARGET: "YOU"', 165, 170); g.textAlign = 'left';
  }
}
const monState = ['', ''];
function setMonitors(a, b, k = 0) {
  const want = [a + (a === 'list' ? k | 0 : ''), b + (b === 'list' ? k | 0 : '')];
  sr.screens.forEach((s, i) => { if (monState[i] !== want[i]) { paintMonitor(s.c, i ? b : a, k); s.mat.map.needsUpdate = true; monState[i] = want[i]; } });
}
// icons
const icon = {};
for (const k of ['kbubble', 'kbubble2', 'q', 'bang', 'bulb', 'cal', 'alarm', 'mail', 'bang2', 'zzz', 'zzz2', 'zzz3', 'stink', 'stink2', 'heart', 'heart2', 'heart3', 'heart4', 'heart5', 'heart6', 'ring', 'clock', 'clock2', 'clock3', 'sun', 'tear', 'poof', 'x'])
  icon[k] = makeIcon2(fxRoot, k.replace(/\d$/, ''), 0.3);
// Mom on video: a call bubble out of Holmes's phone
const mom = makeMomBubble(fxRoot, 0.52), MOM_SIZE = 1.2;
// a light pool and shafts
const prac = new Practicals(scene, 5);
const shaftA = makeShaft(scene), shaftB = makeShaft(scene);
patchRim(scene);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mix3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const toLocal = (pos, yaw, w) => { const a = -deg(yaw), dx = w[0] - pos[0], dz = w[2] - pos[2]; return [dx * Math.cos(a) + dz * Math.sin(a), w[1] - pos[1], -dx * Math.sin(a) + dz * Math.cos(a)]; };
// put a free prop at a joint (with an offset in the joint's frame), or at a world spot
function attach(obj, j, off = [0, 0, 0], rot = [0, 0, 0], s = 1) {
  j.updateMatrixWorld(true);
  _e.set(...rot); _q.setFromEuler(_e);
  obj.matrix.compose(_v.set(...off), _q, _s.set(s, s, s)).premultiply(j.matrixWorld);
  obj.matrixWorldNeedsUpdate = true;
}
function place(obj, pos, rot = [0, 0, 0], s = 1) { _e.set(...rot); _q.setFromEuler(_e); obj.matrix.compose(_v.set(...pos), _q, _s.set(s, s, s)); obj.matrixWorldNeedsUpdate = true; }
// blend between two world placements (a hand-off)
const _pa = new THREE.Vector3(), _qa = new THREE.Quaternion(), _sa = new THREE.Vector3(), _pb = new THREE.Vector3(), _qb = new THREE.Quaternion(), _sb = new THREE.Vector3();
function placeBetween(obj, A, B, k) { A().decompose(_pa, _qa, _sa); B().decompose(_pb, _qb, _sb); obj.matrix.compose(_pa.lerp(_pb, k), _qa.slerp(_qb, k), _sa.lerp(_sb, k)); obj.matrixWorldNeedsUpdate = true; }
const mJoint = (j, off = [0, 0, 0], rot = [0, 0, 0]) => () => { j.updateMatrixWorld(true); _e.set(...rot); return new THREE.Matrix4().compose(new THREE.Vector3(...off), new THREE.Quaternion().setFromEuler(_e), new THREE.Vector3(1, 1, 1)).premultiply(j.matrixWorld); };
const mWorld = (pos, rot = [0, 0, 0]) => () => { _e.set(...rot); return new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(_e), new THREE.Vector3(1, 1, 1)); };

// pose sequences: [t, fn(t) -> pose, blend-in seconds]; a pose may be { _blend: [A, B, k] } (a hand-made blend)
function applyAny(c, P) { if (P._blend) { const [A, B, k] = P._blend; poseBlend(c, A, B, k); } else applyPose(c, P); }
function poseSeq(c, t, segs, bl = 0.3) {
  let i = 0;
  while (i < segs.length - 1 && t >= segs[i + 1][0]) i++;
  const P = segs[i][1](t);
  const b = segs[i][2] ?? bl;
  if (i > 0 && b > 0 && t < segs[i][0] + b) {
    const Pp = segs[i - 1][1](t);
    if (!Pp._blend && !P._blend) { poseBlend(c, Pp, P, ease.sineInOut((t - segs[i][0]) / b)); return P; }
  }
  applyAny(c, P);
  return P;
}
const trap = (u, a) => { const v = 1 / (1 - a); return u <= 0 ? 0 : u >= 1 ? 1 : u < a ? v * u * u / (2 * a) : u > 1 - a ? 1 - v * (1 - u) * (1 - u) / (2 * a) : v * (u - a / 2); };
function walk(path, t0, t1, kind = 'walk', extra = {}, { accel = 0.25, step = 1.3 } = {}) {
  const L = pathLen(path);
  return (t) => {
    const u = ramp(t, t0, t1);
    const d = trap(u, accel) * L;
    const [x, z, yaw] = along(path, d);
    const amt = Math.min(1, Math.sin(Math.PI * u) * 2.2) * (t > t0 && t < t1 ? 1 : 0);
    const ex = typeof extra === 'function' ? extra(t) : extra;
    return { pos: [x, 0, z], yaw, ...walkParts((d / step) * Math.PI * 2, kind, amt), expr: 'neutral', ...ex };
  };
}

// ------------------------------------------------------------------ poses
const H_ARMS = { armR: { ik: [-0.09, 1.28, 0.2], pole: [-0.8, 0.9, -0.5] }, wristR: [-10, -20, -10], armL: { ik: [0.25, 0.9, 0.07], pole: [0.5, 1.4, -0.8] }, wristL: [0, -70, 0] };
const Y_ARMS = { armR: { ik: [-0.135, 1.13, 0.2], pole: [-0.7, 1.0, -0.6] }, wristR: [-20, -60, 10], armL: { ik: [0.25, 0.84, 0.03], pole: [0.5, 1.3, -0.8] }, wristL: [0, 10, -6] };
const Y_DOWN = { armR: { sh: [4, 0, -9], el: -14 }, armL: { sh: [4, 0, 9], el: -14 } };
const STAND = (pos, yaw, x = {}) => ({ pos, yaw, ...H_ARMS, expr: 'neutral', ...x });
const YSTAND = (pos, yaw, x = {}) => ({ pos, yaw, ...Y_DOWN, expr: 'neutral', ...x });
const CHAIR_SIT = (pos, yaw, seat = 0.45, x = {}) => ({ pos, yaw, seat, hipL: [-84, 0, 6], hipR: [-84, 0, -6], kneeL: 80, kneeR: 80, ankleL: 0, ankleR: 0, chest: [-4, 0, 0], armL: { sh: [-35, 0, 18], el: -45 }, armR: { sh: [-35, 0, -18], el: -45 }, ...x });
// a phone at the left ear (k = 0..1 brings it up from the chest), palm toward the head
const EAR_L = (k = 1) => ({ armL: { ik: [0.125, 0.04 - 0.3 * (1 - k), 0.03 + 0.2 * (1 - k)], space: 'headJ', pole: [1.0, -0.6, -0.5] }, aimL: { finger: [-0.15, 1, 0.25], palm: [-1, 0, 0], space: 'headJ' } });
// the magnifier up in front of the left eye, riding on the head
const MAG_EYE = { armL: { ik: [0.05, -0.19, 0.2], space: 'headJ', pole: [0.9, -0.5, -0.4] }, aimL: { finger: [0, 1, 0.1], palm: [0, 0, 1], space: 'headJ' } };
// in bed: sitting up with the legs straight along the mattress; lying = the chest laid back
const BED = [1.0, 0, 9.95], BED_YAW = 90, BED_SEAT = 0.62;
const BED_SIT = (x = {}) => ({ pos: BED, yaw: BED_YAW, seat: BED_SEAT, hipL: [-88, 0, 4], hipR: [-88, 0, -4], kneeL: 6, kneeR: 6, ankleL: -20, ankleR: -20, chest: [6, 0, 0], ...Y_DOWN, expr: 'wide', ...x });
const BED_LIE = (x = {}) => ({ ...BED_SIT(), chest: [-82, 0, 0], neck: [0, 0, 0], head: [6, 0, 0], armL: { sh: [8, 0, 14], el: -8 }, armR: { sh: [8, 0, -14], el: -8 }, ...x });
// on the back step
const STEP = [-2.0, 7.62];
const STEP_SIT = (x = {}) => ({ pos: [STEP[0], 0, STEP[1]], yaw: 180, seat: 0.22, hipL: [-100, 0, 8], hipR: [-100, 0, -8], kneeL: 108, kneeR: 108, ankleL: -6, ankleR: -6, chest: [12, 0, 0], ...x });
const PHONE_LOOK_R = (lift = 0) => ({ armR: { ik: [-0.06, 0.62 + lift, 0.36], pole: [-0.9, 0.3, -0.3] }, aimR: { finger: [0.2, 0.4, 1], palm: [0, 0.6, -1] } });
const HAND_KNEE_L = { armL: { ik: [0.14, 0.44, 0.42], pole: [0.9, 0.5, -0.3] } };

// ------------------------------------------------------------------ places
const KDOOR = [HOUSE.kdoor.x, HOUSE.kdoor.z];        // the kitchen doorway
const SOFA_Y = [-3.0, 10.55];                         // YOU searching the sofa (facing it, -x)
const Y_MEET = [-2.55, 11.05];                        // YOU, come over to Holmes, by the doorway
const FRIDGE_Y = [-1.88, 13.7];                       // YOU at the fridge
const H_IN = [-1.55, 11.5];                           // Holmes inside, beside the kitchen doorway
const H_FRIDGE = [-2.55, 13.2];                       // Holmes behind YOU's right shoulder at the fridge (clear of YOU in frame)
const H_BEDCHAIR = [1.2, 11.55];
const H_SNATCH = [-1.25, 7.25];                       // Holmes beside YOU on the step (YOU's right: the phone hand)
const H_CALL_YAW = -165;                              // on the phone, facing the yard
const SCAM_DESK = sc3(0, 0, -0.95), SCAM_KNEEL = sc3(0.3, 0, 1.15);
const LAMP_SW = [0.57, 0.58, 11.18];                  // the bedside lamp's switch

// ------------------------------------------------------------------ beat times
const POP = T('hook') + 1.55;                          // the tent springs out of its bag on "backyard"
const TOSS0 = POP - 0.75, THROW = POP - 0.42;
const WALK0 = POP + 0.45, ARRIVE = T('door') + 0.6;    // Holmes across the yard and in through the back door
const DZ0 = T('did') - 0.05, DZ1 = TE('did') + 0.12;   // dolly zoom on the doorway
const RW0 = T('wipe') + 0.05, RW1 = T('wipe', 0.27);   // rewind
const THRESH = T('wipe', 0.47);                        // the memory pops on the threshold, on "wipe"
const RP1 = T('kitchen') - 0.2;                        // the replay has caught up with the present
const FOPEN = T('fridge') - 0.05;                      // fridge door opens
const GRAB_K = T('noodles') + 0.75;                    // YOU's hand closes on the keys
const FSHUT0 = TE('notices') + 0.15, FSHUT1 = FSHUT0 + 0.45;          // the door shuts on the camera
const DARK = FSHUT1 + 0.06;                            // black frame: the hidden hand-off into the bedroom
const LAMP_ON = T('list') + 0.08, LAMP_OFF = T('asleep', 0.55);
const FLY0 = T('sunday') - 0.05;                       // into Mom's bubble in the bedroom; out of it on Sunday (at SUNDAY)
const SUNDAY = T('sunday') + 0.55;
const MOM1 = T('calls') + 0.35;                         // Mom picks up (bedroom)
const MOM2 = SUNDAY + 0.45;                            // ...and every Sunday she calls him (the lawn chair)                     // Holmes is in his lawn chair from here (out of shot at the jump)
const RING = T('bank') + 0.25;
const SNATCH = T('takes') + 0.1;
const SWAP1 = T('forty') + 0.22;                       // white: Holmes's phone -> the scammer's monitor
const NEXTWEEK = T('week') - 0.1;
const SWAP2 = TE('lostkeys') - 0.1;                    // white: the scammer's phone -> Holmes's phone
const PK0 = T('packs') + 0.05;                         // Holmes gets up out of the lawn chair
const FOLD = T('packs', 0.75);                         // the tent folds back into its bag
const CATCH = FOLD + 0.62;                             // ...which flies into his hand
const WALKOFF = FOLD + 0.95;

// ------------------------------------------------------------------ HOLMES
const H_WALKIN = [[4.3, -4.0], [3.0, -1.0], [0.8, 3.7]];
const H_TOSS = H_WALKIN[2];
const BAG_SHOULDER = { armR: { ik: [-0.3, 0.84, 0.04], pole: [-0.6, 0.2, 0.9] }, wristR: [0, 0, 0] };   // the bag hangs from his right hand at his side
const H_TO_DOOR = [H_TOSS, [0.4, 5.5], [-1.55, 7.55], [-2.05, 8.4], [-1.85, 9.6], H_IN];
const H_TO_FRIDGE = [H_IN, [-1.95, 12.5], H_FRIDGE];
const tentYaw = yawTo(H_TOSS, [T_POS[0], T_POS[2]]);
const sitH = (x = {}) => CHAIR_SIT([H_BEDCHAIR[0], 0, H_BEDCHAIR[1]], 180, 0.47, x);
const lampReach = (k) => ({ chest: [6 + 14 * k, 14 * k, -16 * k], armL: k > 0.02 ? { ik: [lerp(0.25, 0.6, k), lerp(0.75, 0.6, k), lerp(0.3, 0.36, k)], pole: [0.9, 0.6, -0.2] } : { sh: [-35, 0, 18], el: -45 } });
const lawnSit = (x = {}) => CHAIR_SIT([L_CHAIR[0], 0, L_CHAIR[2]], L_YAW, 0.45, x);
const YOUR_PHONE_AT_SNATCH = [-1.94, 0.66, 7.26];
// getting up out of the lawn chair (still on the phone at first), turning to the tent, the snap, the catch
function packsPose(t, ear) {
    const up = ez(t, PK0, PK0 + 0.5);
    const yaw = lerp(L_YAW, yawTo(L_STAND, [T_POS[0], T_POS[2]]), ez(t, PK0 + 0.3, FOLD - 0.1));
    const snap = pulse(t, FOLD - 0.3, FOLD - 0.08, FOLD + 0.05, FOLD + 0.3);
    const reach = pulse(t, CATCH - 0.3, CATCH - 0.02, CATCH + 0.05, CATCH + 0.3);
    const S = STAND([L_STAND[0], 0, L_STAND[1]], yaw, { expr: 'smug', ...(ear ? EAR_L(1) : {}),
      armR: reach > snap ? { ik: [-0.22, 1.22, 0.52], pole: [-0.9, 0.4, -0.3] } : { ik: [-0.2, 1.38 + 0.08 * snap, 0.38], pole: [-0.9, 0.3, -0.3] }, wristR: [0, 0, 40 * snap] });
    return up < 0.999 ? { _blend: [lawnSit({ ...H_ARMS, ...(ear ? EAR_L(1) : { armL: { sh: [-35, 0, 18], el: -45 } }) }), S, up] } : S;
  }
const holmesSegs = [
  // in through the gate with the tent bag on his shoulder
  [-9, walk(H_WALKIN, -4.0, TOSS0, 'walk', { ...BAG_SHOULDER, armL: H_ARMS.armL, wristL: H_ARMS.wristL, expr: 'smug' }, { accel: 0.08, step: 1.4 })],
  // swings the bag down and throws it
  [TOSS0, (t) => {
    const k = ez(t, TOSS0, THROW), k2 = ez(t, THROW - 0.05, THROW + 0.25);
    const yaw = lerp(yawTo(H_WALKIN[1], H_TOSS), tentYaw + 25, k);
    return { ...STAND([H_TOSS[0], 0, H_TOSS[1]], yaw), chest: [10 * k - 6 * k2, -20 * k + 25 * k2, 0],
      armR: { ik: [lerp(-0.3, -0.34, k) + 0.24 * k2, lerp(0.84, 0.92, k) + 0.55 * k2, lerp(0.04, -0.42, k) + 0.95 * k2], pole: [-0.9, 0.4, -0.2] }, expr: 'smug' };
  }, 0.2],
  [POP + 0.05, (t) => ({ ...STAND([H_TOSS[0], 0, H_TOSS[1]], tentYaw + 10), chest: [-4, 0, 0], head: [-6, 0, 0], expr: 'smug' }), 0.4],
  // marches to the house and in through the back door
  [WALK0, walk(H_TO_DOOR, WALK0, ARRIVE, 'walk', { ...H_ARMS, expr: 'deducing' }, { accel: 0.12, step: 1.45 }), 0.35],
  // "He says you didn't lose them": a wagging finger
  [ARRIVE, (t) => ({ ...STAND([H_IN[0], 0, H_IN[1]], yawTo(H_IN, Y_MEET)), armR: { ik: [-0.18, 1.42 + 0.03 * Math.sin(t * 22), 0.34], pole: [-0.9, 0.4, -0.3] }, wristR: [0, 0, 25 * Math.sin(t * 22)], expr: 'smug' }), 0.3],
  // "The doorway did." — points the pipe at it, and keeps pointing through the replay
  [DZ0 - 0.15, (t) => ({ ...STAND([H_IN[0], 0, H_IN[1]], yawTo(H_IN, KDOOR) - 30), armR: { ik: [-0.05, 1.4, 0.55], pole: [-0.9, 0.3, -0.2] }, chest: [0, -10, 0], head: [-2, -8, 0], expr: 'deducing' }), 0.22],
  [THRESH + 0.3, (t) => ({ ...STAND([H_IN[0], 0, H_IN[1]], yawTo(H_IN, Y_MEET) - 10), expr: 'smug' }), 0.45],
  // follows YOU to the fridge once the camera is inside it
  [FOPEN + 1.0, walk(H_TO_FRIDGE, FOPEN + 1.0, T('noodles', 0.85), 'walk', { ...H_ARMS, expr: 'neutral' }, { accel: 0.3, step: 1.2 }), 0.3],
  // "He notices." — leans in over YOU's shoulder with the glass at his eye
  [T('notices') - 0.6, (t) => {
    const k = ez(t, T('notices') - 0.6, T('notices') - 0.05) * (1 - ez(t, FSHUT0, FSHUT1 + 0.1));
    return { ...STAND([H_FRIDGE[0], 0, H_FRIDGE[1]], 12), chest: [26 * k, 6 * k, 0], neck: [8 * k, 0, 0], head: [4 * k, 0, 0], ...MAG_EYE, armR: { ik: [-0.14, 0.95, 0.12], pole: [-0.8, 0.9, -0.5] }, expr: k > 0.6 ? 'surprised' : 'deducing' };
  }, 0.3],
  // the bedroom: in the chair in the dark
  [DARK, (t) => sitH({ chest: [8, 0, 0], head: [6, 4 * Math.sin(t * 0.7), 0], expr: 'neutral' }), 0],
  // clicks the lamp on, takes the notepad off his lap and holds it out
  [LAMP_ON - 0.4, (t) => {
    const r = pulse(t, LAMP_ON - 0.4, LAMP_ON - 0.05, LAMP_ON + 0.05, LAMP_ON + 0.35);
    const off = ez(t, LAMP_ON + 0.45, T('list', 0.45)) * (1 - ez(t, T('list', 0.62), T('list', 0.8)));
    const P = sitH({ ...lampReach(r), expr: 'smug' });
    if (r < 0.02) Object.assign(P, { chest: [6 + 20 * off, -10 * off, 0], armL: { ik: [lerp(0.15, 0.08, off), lerp(0.62, 0.95, off), lerp(0.35, 0.7, off)], pole: [0.9, 0.3, -0.4] }, aimL: { finger: [0, 0, 1], palm: [0, -1, 0] } });
    return P;
  }, 0.25],
  // takes the list back as YOU flops down
  [T('letsgo') - 0.15, (t) => { const k = pulse(t, T('letsgo') - 0.15, T('letsgo') + 0.15, T('letsgo') + 0.4, T('letsgo') + 0.85); return sitH({ chest: [6 + 20 * k, -10 * k, 0], armL: { ik: [lerp(0.15, 0.08, k), lerp(0.62, 0.95, k), lerp(0.35, 0.7, k)], pole: [0.9, 0.3, -0.4] }, aimL: { finger: [0, 0, 1], palm: [0, -1, 0] }, expr: 'smug' }); }, 0.25],
  // switches the lamp off
  [LAMP_OFF - 0.45, (t) => sitH({ ...lampReach(pulse(t, LAMP_OFF - 0.45, LAMP_OFF - 0.05, LAMP_OFF + 0.05, LAMP_OFF + 0.4)), expr: 'neutral' }), 0.2],
  // reads the list by the moon
  [T('reads') - 0.35, (t) => sitH({ chest: [12, 0, 0], neck: [10, 0, 0], head: [16, 0, 0], armL: { ik: [0.06, 0.98, 0.34], pole: [0.9, 0.3, -0.4] }, aimL: { finger: [0, 0.3, 1], palm: [0, 1, 0] }, armR: { ik: [-0.1, 1.0, 0.36], pole: [-0.9, 0.3, -0.4] }, aimR: { finger: [0.2, 0.3, 1], palm: [0, 1, 0] }, expr: t > T('callmom', 0.35) ? 'surprised' : 'deducing' }), 0.35],
  // calls your mom; pulls the noodles out of his coat and holds them up to the camera
  [T('calls') + 0.05, (t) => {
    const pk = ez(t, T('tells') + 0.1, T('tells') + 0.45), up = ez(t, T('tells') + 0.55, T('tells') + 1.0);
    const wave = pulse(t, MOM1 + 0.25, MOM1 + 0.55, T('tells') - 0.35, T('tells') - 0.05);       // waves back at her
    const giggle = Math.max(pulse(t, MOM1 + 0.9, MOM1 + 1.1, T('tells') - 0.2, T('tells') + 0.1), ez(t, T('tells') + 1.0, T('tells') + 1.3));
    const kick = Math.sin(t * 8.5) * 16 * giggle;
    const armR = wave > 0.02 ? { ik: [lerp(-0.24, -0.2, wave), lerp(0.72, 1.5, wave), lerp(0.02, 0.3, wave)], pole: [-0.9, 0.2, -0.3] }
      : pk < 0.02 ? { sh: [-35, 0, -18], el: -45 } : up < 0.02 ? { ik: [-0.24, 0.72, 0.02], pole: [-0.9, 0.5, -0.3] } : { ik: [lerp(-0.24, -0.06, up), lerp(0.72, 1.34, up), lerp(0.02, 0.4, up)], pole: [-0.9, 0.3, -0.4] };
    return sitH({ chest: [4 + 5 * giggle * Math.abs(Math.sin(t * 10)), 0, 0], head: [-4, 8 + 6 * giggle, 6 * giggle], armL: { ik: [0.1, 1.32, 0.38], pole: [0.9, 0.1, -0.3] }, aimL: { finger: [0, 1, 0.2], palm: [0, 0, 1] },
      armR, wristR: [0, 0, 35 * wave * Math.sin(t * 15)], kneeL: 80 + kick, kneeR: 80 - kick,
      expr: t < MOM1 + 0.2 ? 'smug' : t < MOM1 + 0.9 ? 'happy' : t < T('tells') + 0.1 ? 'shy' : up < 0.5 ? 'happy' : 'laugh' });
  }, 0.35],
  // Sunday: in his lawn chair, laughing with Mom on video
  [SUNDAY, (t) => {
    const kick = Math.sin(t * 8) * 20, cheek = pulse(t, MOM2 + 0.6, MOM2 + 0.9, MOM2 + 1.6, MOM2 + 1.9);   // hand to his cheek when she blows the kiss
    return lawnSit({ chest: [-10 + 7 * Math.abs(Math.sin(t * 9)), 0, 0], head: [-8, 0, 8 * Math.sin(t * 2.2)], armL: { ik: [0.1, 1.3, 0.36], pole: [0.9, 0.1, -0.3] }, aimL: { finger: [0, 1, 0.2], palm: [0, 0, 1] },
      armR: cheek > 0.02 ? { ik: [lerp(-0.2, -0.1, cheek), lerp(0.9, 1.6, cheek), lerp(0.25, 0.12, cheek)], pole: [-0.9, 0.2, -0.3] } : { sh: [-30, 0, -24], el: -40 },
      kneeL: 80 + kick, kneeR: 80 - kick, expr: cheek > 0.3 ? 'shy' : 'laugh' });
  }, 0],
  // gets up and wanders over to YOU on the step
  [T('blocked') + 0.2, walk([L_STAND, [0.1, 6.7], H_SNATCH], T('blocked') + 0.2, SNATCH - 0.4, 'walk', { ...H_ARMS, expr: 'deducing' }, { accel: 0.3, step: 1.3 }), 0.6],
  // takes the phone, turns away with it at his ear
  [SNATCH - 0.4, (t) => {
    const k = pulse(t, SNATCH - 0.35, SNATCH - 0.02, SNATCH + 0.08, SNATCH + 0.4), k2 = ez(t, SNATCH + 0.15, SNATCH + 0.65);
    const yaw = lerp(yawTo(H_SNATCH, STEP), H_CALL_YAW, ez(t, SNATCH + 0.1, SNATCH + 0.85));
    const reach = toLocal([H_SNATCH[0], 0, H_SNATCH[1]], yawTo(H_SNATCH, STEP), YOUR_PHONE_AT_SNATCH);
    const P = { ...STAND([H_SNATCH[0], 0, H_SNATCH[1]], yaw), chest: [38 * k, 0, 0], neck: [10 * k, 0, 0], expr: 'smug' };
    return k2 > 0.02 ? { ...P, ...EAR_L(k2) } : { ...P, armL: { ik: [lerp(0.25, reach[0], k), lerp(0.9, reach[1], k), lerp(0.07, reach[2], k)], pole: [0.9, 0.5, -0.3] }, aimL: { finger: [0, 0, 1], palm: [-0.3, -1, 0] } };
  }, 0.2],
  // on the phone with the "bank": calm, pipe going; turns the countdown round to show it
  [T('never') - 0.2, (t) => {
    const show = pulse(t, T('hurry') - 0.05, T('hurry') + 0.35, T('rush', 0.5), TE('rush') - 0.05);
    const yaw = H_CALL_YAW + 6 * Math.sin((t - T('never')) * 0.7);
    const P = { ...STAND([H_SNATCH[0], 0, H_SNATCH[1]], yaw), chest: [-3, 0, 0], head: [-4, -12 * show, 0], expr: 'smug' };
    return show > 0.02 ? { ...P, armL: { ik: [lerp(0.15, 0.14, show), lerp(1.55, 1.32, show), lerp(0.05, 0.42, show)], pole: [0.9, -0.2, -0.4] }, aimL: { finger: [0, 1, 0.1], palm: [0, 0, -1] } } : { ...P, ...EAR_L(1) };
  }, 0.3],
  // next week: in the lawn chair with the scammer on the phone
  [NEXTWEEK, (t) => lawnSit({ chest: [-6, 0, 0], ...EAR_L(1), armR: { sh: [-30, 0, -24], el: -40 }, expr: 'smug' }), 0],
  // stands, turns to the tent and snaps his fingers: it folds into its bag, which flies into his hand
  [PK0, (t) => packsPose(t, true), 0],
  [PK0 + 1.35, (t) => packsPose(t, false), 0.4],
  // shoulders the bag and walks off to the gate
  [CATCH + 0.2, walk([L_STAND, [2.4, 0.5], [4.3, -3.6], [4.3, -7.5]], WALKOFF, WALKOFF + 6, 'walk', { ...BAG_SHOULDER, armL: H_ARMS.armL, wristL: H_ARMS.wristL, expr: 'smug' }, { accel: 0.08, step: 1.4 }), 0.35],
];

// ------------------------------------------------------------------ YOU
// before the film's present: walked from the fridge through the doorway to the sofa (the rewind plays this back)
const Y_PAST = [[-1.95, 13.45], KDOOR, Y_MEET, SOFA_Y];
const PAST0 = 2.0, PAST1 = 4.3;
const youPast = walk(Y_PAST, PAST0, PAST1, 'walk', { ...Y_DOWN, expr: 'neutral' }, { accel: 0.2, step: 1.2 });
const pastAtZ = (z) => { for (let tm = PAST0; tm < PAST1; tm += 0.002) if (youPast(tm).pos[2] <= z) return tm; return PAST1; };
const TM_START = pastAtZ(13.05), TM_CROSS = pastAtZ(KDOOR[1]), TM_MEET = pastAtZ(Y_MEET[1]);
// rewind: time runs backwards (fast through the search, slower through the doorway), then the replay plays the
// walk through the doorway again in slow motion and catches up with the present at RP1
function memT(t) {
  if (t < RW0) return t;
  if (t < RW0 + 0.3) return lerp(RW0, PAST1, ramp(t, RW0, RW0 + 0.3));
  if (t < RW1) return lerp(PAST1, TM_START, ease.sineOut(ramp(t, RW0 + 0.3, RW1)));
  if (t < THRESH) return lerp(TM_START, TM_CROSS, ramp(t, RW1, THRESH));
  return lerp(TM_CROSS, TM_MEET, ramp(t, THRESH, RP1));
}
const youSearch = (t) => {
  const lift = pulse(t, T('again') - 0.05, T('again') + 0.25, T('again', 0.75), TE('again') + 0.1);
  const pat = pulse(t, T('keys') - 0.1, T('keys') + 0.15, TE('keys') - 0.1, TE('keys') + 0.15);
  const under = pulse(t, TE('again') + 0.05, TE('again') + 0.4, T('door') - 0.1, T('door') + 0.2);
  return {
    pos: [SOFA_Y[0], 0, SOFA_Y[1]], yaw: -90, chest: [38 * lift + 55 * under, 0, 0], neck: [-10 * under, 0, 0],
    hipL: [-30 * under, 0, 0], hipR: [-30 * under, 0, 0], kneeL: 40 * under, kneeR: 40 * under, lift: -0.08 * under,
    armL: lift > 0.02 ? { ik: [0.25, lerp(0.84, 0.62, lift), lerp(0.03, 0.55, lift)], pole: [0.8, 0.5, -0.4] } : { ik: [0.2 - 0.05 * pat, 0.92 - 0.02 * Math.sin(t * 30) * pat, -0.02 + 0.09 * pat], pole: [0.8, 0.9, -0.5] },
    armR: lift > 0.02 ? { ik: [-0.25, lerp(0.84, 0.62, lift), lerp(0.03, 0.55, lift)], pole: [-0.8, 0.5, -0.4] } : { ik: [-0.2 + 0.05 * pat, 0.92 - 0.02 * Math.sin(t * 30 + 1) * pat, -0.02 + 0.09 * pat], pole: [-0.8, 0.9, -0.5] },
    expr: lift > 0.3 || under > 0.3 ? 'shocked' : 'nervous',
  };
};
const fridgeYou = (t) => {
  const k = ez(t, FOPEN - 0.3, FOPEN + 0.1) * (1 - ez(t, FOPEN + 0.25, FOPEN + 0.55));
  const bend = ez(t, FOPEN + 0.2, FOPEN + 0.8) * (1 - ez(t, T('notices') + 0.25, FSHUT0 + 0.1));
  const grab = pulse(t, GRAB_K - 0.4, GRAB_K - 0.05, GRAB_K + 0.1, GRAB_K + 0.5);
  const sick = ez(t, T('noodles', 0.62), T('noodles', 0.75));
  const back = ez(t, FSHUT0 - 0.2, FSHUT1);
  const reachKeys = toLocal([FRIDGE_Y[0], 0, FRIDGE_Y[1]], 4, KEYS_SHELF);
  return {
    pos: [FRIDGE_Y[0], 0, FRIDGE_Y[1] - 0.25 * back], yaw: 4, chest: [26 * bend - 16 * sick, 0, 0], neck: [6 * bend, 0, 0], head: [6 * bend - 12 * sick, 0, 0],
    hipL: [-10 * bend, 0, 0], hipR: [-10 * bend, 0, 0], kneeL: 14 * bend, kneeR: 14 * bend,
    armR: grab > 0.01 ? { ik: [lerp(-0.14, reachKeys[0], grab), lerp(1.05, reachKeys[1] + 0.03, grab), lerp(0.25, reachKeys[2] - 0.04, grab)], pole: [-0.8, 0.6, -0.4] }
      : k > 0.01 ? { ik: [lerp(-0.135, -0.42, k), lerp(1.13, 1.12, k), lerp(0.2, 0.5, k)], pole: [-0.9, 0.6, -0.3] } : { ik: [-0.14, 1.05 - 0.1 * sick, 0.25 - 0.05 * sick], pole: [-0.8, 0.8, -0.5] },
    armL: sick > 0.02 ? { ik: [0.03, -0.07, 0.13], space: 'headJ', pole: [0.8, -0.3, -0.5] } : { ik: [0.24, 0.95, 0.1], pole: [0.8, 0.6, -0.5] },
    expr: sick > 0.5 ? 'sick' : t > T('fridge') + 0.2 ? 'happy' : 'neutral',
  };
};
const youSegs = [
  [-9, (t) => YSTAND([Y_PAST[0][0], 0, Y_PAST[0][1]], 180)],
  [PAST0, youPast, 0.2],
  [PAST1 - 0.2, youSearch, 0.35],
  // stands up, turns to Holmes, comes over
  [T('door') + 0.15, walk([SOFA_Y, Y_MEET], T('door') + 0.25, T('door') + 1.0, 'walk', { ...Y_DOWN, expr: 'worried' }, { accel: 0.35, step: 1.1 }), 0.3],
  [T('door') + 1.0, (t) => YSTAND([Y_MEET[0], 0, Y_MEET[1]], yawTo(Y_MEET, H_IN), { head: [0, t > T('did') ? -35 * ez(t, T('did'), T('did') + 0.3) : 0, 0], expr: t > T('did') + 0.2 ? 'confused' : 'worried' }), 0.3],
  // after the replay: standing there, lost; then back to the kitchen
  [RP1, (t) => YSTAND([Y_MEET[0], 0, Y_MEET[1]], yawTo(Y_MEET, KDOOR) + 140 + 20 * Math.sin((t - RP1) * 3), { head: [0, 0, 8], expr: 'confused' }), 0.2],
  [T('kitchen') + 0.05, walk([Y_MEET, KDOOR, FRIDGE_Y], T('kitchen') + 0.05, T('remember') + 0.05, 'walk', { ...Y_DOWN, expr: 'confused' }, { accel: 0.25, step: 1.15 }), 0.35],
  [T('remember') + 0.05, (t) => YSTAND([FRIDGE_Y[0], 0, FRIDGE_Y[1]], 4, { head: [-6, 0, 0], expr: t > T('remember') + 0.3 ? 'happy' : 'confused' }), 0.3],
  [FOPEN - 0.35, fridgeYou, 0.3],
  // bed: awake, staring; sits up to write; flops back; asleep
  [DARK, (t) => BED_LIE({ head: [6, 6 * Math.sin(t * 0.9), 0] }), 0],
  [LAMP_ON + 0.3, (t) => {
    const up = ez(t, LAMP_ON + 0.3, LAMP_ON + 0.85);
    const writing = ez(t, T('list', 0.62), T('list', 0.72)) * (1 - ez(t, TE('list') + 0.1, TE('list') + 0.3));
    const hand = Math.sin(t * 26) * writing;
    return { ...BED_SIT(), chest: [lerp(-82, 10, up), 0, 0], head: [lerp(6, 18 * writing, up), 0, 0],
      armL: { ik: [0.12, 0.8, 0.4], pole: [0.9, 0.4, -0.3] },
      armR: writing > 0.02 ? { ik: [-0.02 + 0.02 * hand, 0.84, 0.38 + 0.012 * hand], pole: [-0.9, 0.6, -0.3] } : { ik: [-0.14, 0.82, 0.3], pole: [-0.9, 0.6, -0.3] },
      expr: up < 0.5 ? 'wide' : writing > 0.5 ? 'neutral' : 'worried' };
  }, 0.3],
  [T('letsgo') + 0.05, (t) => { const k = ez(t, T('letsgo') + 0.3, T('letsgo') + 0.8, ease.cubicIn); return { _blend: [BED_SIT({ chest: [10, 0, 0], armL: { ik: [0.12, 0.8, 0.4], pole: [0.9, 0.4, -0.3] }, armR: { ik: [-0.14, 0.82, 0.3], pole: [-0.9, 0.6, -0.3] }, expr: 'neutral' }), BED_LIE({ expr: 'bliss' }), k] }; }, 0],
  [T('letsgo') + 0.85, (t) => BED_LIE({ expr: t > T('asleep') ? 'asleep' : 'bliss', chest: [-82 + 1.5 * Math.sin(t * 2.2), 0, 0] }), 0],
  // Sunday: on the back step with the phone
  [SUNDAY, (t) => STEP_SIT({ chest: [16, 0, 0], neck: [10, 0, 0], head: [12, 0, 0], ...PHONE_LOOK_R(), ...HAND_KNEE_L, expr: t > T('notyou') ? 'sad' : 'neutral' }), 0],
  // the bank: answers, phone at the ear, then looks at the OTP
  [RING + 0.5, (t) => {
    const ear = ez(t, RING + 0.5, RING + 0.9) * (1 - ez(t, T('otp', 0.3), T('otp', 0.45))), look = ez(t, T('otp', 0.35), T('otp', 0.5));
    return STEP_SIT({ chest: [10 + 8 * look, 0, 0], neck: [6 * look, 0, 0], head: [-4 + 20 * look, 0, 0], ...HAND_KNEE_L,
      ...(ear > 0.5 ? { armR: { ik: [-0.125, 0.03, 0.03], space: 'headJ', pole: [-1.0, -0.6, -0.5] }, aimR: { finger: [0.15, 1, 0.25], palm: [1, 0, 0], space: 'headJ' } } : PHONE_LOOK_R(0.05 * look)),
      expr: t > T('blocked') + 0.3 ? (look > 0.5 ? 'nervous' : 'shocked') : 'worried' });
  }, 0.25],
  // the phone is gone: hands empty, looking up at Holmes; then the panic with the clocks
  [SNATCH + 0.05, (t) => {
    const panic = ez(t, T('rush') - 0.1, T('rush') + 0.3) * (1 - ez(t, TE('rush') + 0.1, TE('rush') + 0.6));
    return STEP_SIT({ chest: [4, 8 * Math.sin(t * 17) * panic, 0], head: [-14, -25 * (1 - panic), 0],
      armR: panic > 0.02 ? { ik: [-0.1, 0.06, 0.02], space: 'headJ', pole: [-1, 0.2, -0.4] } : { ik: [-0.12, 0.6, 0.36], pole: [-0.9, 0.3, -0.3] },
      armL: panic > 0.02 ? { ik: [0.1, 0.06, 0.02], space: 'headJ', pole: [1, 0.2, -0.4] } : HAND_KNEE_L.armL, expr: panic > 0.3 ? 'nervous' : 'shocked' });
  }, 0.25],
  // next week: still on the step; waves Holmes off
  [NEXTWEEK, (t) => {
    const wave = ez(t, CATCH, CATCH + 0.35) * (1 - ez(t, SEAM + 0.1, SEAM + 0.6));
    return STEP_SIT({ yaw: 180 + 25 * ez(t, FOLD - 0.3, FOLD + 0.4), chest: [4, 0, 0], ...HAND_KNEE_L,
      armR: wave > 0.02 ? { ik: [-0.3, 1.32 + 0.04 * Math.sin(t * 13), 0.1], pole: [-0.9, 0.3, -0.3] } : { ik: [-0.12, 0.44, 0.42], pole: [-0.9, 0.5, -0.3] }, wristR: [0, 0, 30 * Math.sin(t * 13) * wave], expr: wave > 0.3 ? 'happy' : 'neutral' });
  }, 0],
];

// ------------------------------------------------------------------ the scammer
const scamSegs = [
  [-9, (t) => {
    const bored = ez(t, T('forty') + 0.6, T('forty', 0.7)), sad = ez(t, T('forty', 0.75), T('crying') + 0.2), mom = ez(t, T('ownmom') - 0.1, T('ownmom') + 0.4);
    const sob = Math.max(0, Math.sin(t * 11)) * ez(t, T('crying'), T('crying') + 0.3);
    return { ...CHAIR_SIT(SCAM_DESK, 180, 0.51), chest: [8 + 14 * sad + 6 * sob, 0, 0], neck: [6 * sad, 0, 0], head: [10 * sad - 8 * mom, 10 * Math.sin(t * 1.3) * (1 - sad), 0],
      armR: { ik: [-0.22, 0.86 - 0.08 * sad, 0.38], pole: [-0.9, 0.5, -0.3] }, aimR: { finger: [0, 0, 1], palm: [0, -1, 0] },
      ...(mom > 0.02 ? EAR_L(mom) : { armL: sad > 0.5 ? { ik: [0.08, 0.06, 0.1], space: 'headJ', pole: [0.9, -0.2, -0.4] } : { ik: [0.22, 0.86, 0.38], pole: [0.9, 0.5, -0.3] } }),
      expr: t > T('crying') ? (sob > 0.5 ? 'cry' : 'sob') : sad > 0.4 ? 'sad' : bored > 0.4 ? 'bored' : 'sly' };
  }],
  // next week, by daylight: on his knees by the sofa, digging under the cushions, phone at his ear
  [NEXTWEEK, (t) => {
    const dig = Math.sin(t * 9) * ez(t, T('notscam') - 0.2, T('notscam') + 0.2) * (1 - ez(t, T('lostkeys'), T('lostkeys') + 0.3)), lost = ez(t, T('lostkeys') + 0.1, T('lostkeys') + 0.5);
    return { pos: SCAM_KNEEL, yaw: 90, lift: -0.42, hipL: [-10, 0, 8], hipR: [-10, 0, -8], kneeL: 100, kneeR: 100, ankleL: 40, ankleR: 40, chest: [22 - 14 * lost, -12 + 10 * lost, 0], head: [-6 * lost, -15 * lost, 0],
      ...EAR_L(1), armR: { ik: [-0.42 + 0.05 * dig, 0.62 + 0.1 * Math.abs(dig) + 0.3 * lost, 0.12 + 0.08 * dig], pole: [-0.9, 0.5, -0.3] }, expr: lost > 0.5 ? 'sad' : 'shocked' };
  }, 0],
];

// ------------------------------------------------------------------ props
const KEYS_SHELF = (() => { const f = home.fridge; f.g.updateMatrixWorld(true); return f.body.localToWorld(new THREE.Vector3(...f.keysAt)).toArray(); })();
const NOODLE_SHELF = (() => { const f = home.fridge; f.g.updateMatrixWorld(true); return f.body.localToWorld(new THREE.Vector3(...f.noodleAt)).toArray(); })();
const BAG_REST = [T_POS[0], 0.15, T_POS[2]];

// ------------------------------------------------------------------ camera
const hHead = () => headOf(holmes, 0.05), yHead = () => headOf(you, 0.05), sHead = () => headOf(scam, 0.05);
const yPhone = () => wpos(you.parts.phone), hPhoneW = () => wpos(hPhone.screen), sPhoneW = () => wpos(sPhone.screen);
const scrNormal = (o) => { const a = wpos(o, [0, 0, 0]), b = wpos(o, [0, 0, 1]); return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; };
// a screen filling the frame: the eye on its normal at the distance where its height fills a portrait frame
const fillEye = (o, h, fov, extra = 1) => () => { const c = wpos(o), n = scrNormal(o), d = (h / 2) / Math.tan(deg(fov) / 2) * extra; return add3(c, n, d); };
// the same view as looking at the screen, but aimed through it at a far point: steady when the eye moves off past its edge
const lookThrough = (o) => () => add3(wpos(o), scrNormal(o), -4);
// Mom's two calls: where her bubble sits (beside Holmes's head, away from YOU) and what she does
const MOM_CALLS = [
  { t0: MOM1, t1: SUNDAY - 1e-4, side: -0.34, up: 0.2, R: [-0.966, 0, -0.259], popIn: true, popOut: false, mood: (u) => u < T('tells') + 0.6 ? 'wave' : u < T('tells') + 1.4 ? 'laugh' : 'kiss' },
  { t0: SUNDAY, t1: T('bank') + 0.1, side: -0.12, up: 0.5, R: [-0.883, 0, -0.469], popIn: false, popOut: true, mood: (u) => u < SUNDAY + 0.9 ? 'kiss' : u < T('notyou') + 1.6 ? 'laugh' : 'wave' },
];
const momCall = (t) => MOM_CALLS[t < SUNDAY ? 0 : 1];
const momC = (t) => { const C = momCall(t); return add3(add3(hHead(), C.R, C.side), [0, C.up + 0.02 * Math.sin(t * 2.4), 0]); };
// the eye that fills the frame with her face: in front of the bubble, on the line to where the camera comes from / goes to
const MOM_FROM = [[1.95, 1.6, 8.7], [2.4, 1.2, 1.3]];
const momFill = (t) => { const c = add3(momC(t), [0, 0.02, 0]), f = MOM_FROM[t < SUNDAY ? 0 : 1], d = sub3(f, c), L = Math.hypot(...d); return add3(c, d, 0.55 / L); };
const SW2_OFF = [-0.1736, 0.0455, -0.0312];   // eye offset from Holmes's phone screen at the swap (its fill distance along the screen normal)
const SKY_YAW = 161, SKY_PITCH = 52;
const skyLook = (eye) => { const a = deg(SKY_YAW), p = deg(SKY_PITCH); return [eye[0] + Math.sin(a) * Math.cos(p) * 10, eye[1] + Math.sin(p) * 10, eye[2] + Math.cos(a) * Math.cos(p) * 10]; };
// looking straight down on the bed, the top of the frame toward `a` (degrees, 270 = toward the pillow)
const OVH = (a, y) => ({ eye: [0.85, y, 9.95], look: [0.85 + Math.sin(deg(a)) * 0.35, 0, 9.95 + Math.cos(deg(a)) * 0.35] });
const OPEN_EYE = [0.6, 0.55, 6.6], END_EYE = [0.1, 2.3, 5.35];
const MON0 = sr.screens[0].scr;
const DZ_FOV1 = (2 * Math.atan(Math.tan(deg(36)) * 2.5 / 7.5) * 180) / Math.PI;   // the doorway keeps its size from 2.5 m to 7.5 m
// One move per line, then a hold: every set-up arrives and settles (stop) before the next line moves it.
const camKeys = [
  // pre-roll (only played after the seam): the sky, tilting down onto Holmes walking in
  { t: SEAM - DUR, eye: OPEN_EYE, look: skyLook(OPEN_EYE), fov: 46, stop: true },
  { t: 0.7, eye: [0.62, 0.58, 6.55], look: () => add3(hHead(), [0, -0.2, 0]), fov: 44, ease: ease.cubicInOut },
  // the throw: rise with the bag as the tent pops up, and settle wide on both, Holmes and his tent side by side
  { t: POP, eye: [0.82, 0.95, 7.0], look: [0.2, 0.82, 3.2], fov: 60 },
  { t: POP + 0.9, eye: [1.1, 1.2, 7.45], look: [0.1, 0.9, 3.2], fov: 60, stop: true },
  // he marches to the house: the camera stays by the wall and turns with him as he passes and goes along the house
  { t: T('solves', 0.7), eye: [2.0, 1.4, 6.95], look: () => add3(hHead(), [0, -0.1, 0]), fov: 52 },
  { t: T('keys') + 0.45, eye: [0.9, 1.5, 5.95], look: () => add3(hHead(), [0, -0.35, 0]), fov: 50 },
  // out into the yard a little and in at the door head-on, once he is through: YOU searching, Holmes watching
  { t: T('again') + 0.65, eye: [-1.95, 1.55, 7.3], via: [-1.0, 1.5, 6.05], look: () => mix3([SOFA_Y[0], 1.0, SOFA_Y[1]], hHead(), 0.3), fov: 52, ease: ease.sineInOut, stop: true },
  // a step inside: YOU comes over to Holmes
  { t: T('door') + 0.35, eye: [-2.25, 1.55, 8.55], look: () => mix3(yHead(), hHead(), 0.5), fov: 58, stop: true },
  // "The doorway did." — onto the axis, then dolly out through the back door while zooming in
  { t: DZ0, eye: [-2.0, 1.25, 10.0], look: [-2.0, 1.1, 12.5], fov: 72, ease: ease.cubicInOut },
  { t: DZ1, eye: [-2.0, 1.25, 5.0], look: [-2.0, 1.1, 12.5], fov: DZ_FOV1, ease: ease.sineInOut },
  // the replay: push back in along the axis with YOU coming through the doorway
  { t: RW1, eye: [-2.0, 1.27, 5.6], look: [-2.0, 1.15, 12.5], fov: 30 },
  { t: THRESH, eye: [-2.03, 1.32, 7.4], look: () => add3(yHead(), [0, 0.1, 0]), fov: 38 },
  { t: RP1, eye: [-2.12, 1.42, 9.25], look: () => yHead(), fov: 46, stop: true },
  // back to the kitchen: follow YOU at a distance into the doorway, the fridge ahead
  { t: T('remember') + 0.1, eye: [-2.35, 1.9, 11.1], look: () => mix3(yHead(), [-1.9, 1.1, 14.3], 0.5), fov: 50 },
  { t: FOPEN - 0.05, eye: [-2.12, 1.85, 12.3], look: [-1.95, 1.15, 14.3], fov: 52, stop: true },
  // round YOU's right shoulder into the open fridge, turning to face YOU from inside it
  { t: T('noodles') + 0.45, eye: [-2.0, 1.36, 14.76], via: [-3.2, 1.5, 13.5], look: () => mix3(yHead(), KEYS_SHELF, 0.25), fov: 58, ease: ease.sineInOut },
  { t: T('notices') - 0.1, eye: [-2.0, 1.36, 14.78], look: () => mix3(yHead(), hHead(), 0.4), fov: 60, stop: true },
  { t: FSHUT0, eye: [-2.0, 1.36, 14.79], look: () => mix3(yHead(), hHead(), 0.4), fov: 60, stop: true },
  { t: DARK, eye: [-2.0, 1.36, 14.8], look: [-2.0, 1.36, 13.5], fov: 60, ease: ease.sineIn },
  // the bedroom: high over the bed looking straight down, turning slowly
  { t: DARK + 0.0001, ...OVH(250, 2.1), fov: 60, stop: true },
  { t: LAMP_ON - 0.5, ...OVH(285, 2.45), fov: 54 },
  // crane down to the foot of the bed: YOU sitting up, Holmes in his chair; then a slow push in
  { t: T('list', 0.7), eye: [1.75, 1.95, 8.5], look: () => add3(mix3(yHead(), hHead(), 0.5), [0, -0.15, 0]), fov: 52, ease: ease.cubicInOut },
  { t: T('reads') - 0.9, eye: [1.68, 1.86, 8.72], look: () => add3(mix3(yHead(), hHead(), 0.5), [0, -0.12, 0]), fov: 48, stop: true },
  // the list in his hands: straight in over the bed, square to the page; a slow push onto "Call Mom"
  { t: T('reads') + 0.45, eye: () => add3(wpos(pad.g), [0, 0.42, -0.4]), look: () => add3(wpos(pad.g), [0, 0.02, 0]), fov: 34, stop: true },
  { t: T('callmom', 0.85), eye: () => add3(wpos(pad.g), [0, 0.36, -0.34]), look: () => wpos(pad.g), fov: 32, stop: true },
  // he calls her: back past the foot of the bed, YOU asleep in the foreground
  { t: T('calls') + 1.0, eye: [1.9, 1.62, 8.75], look: () => add3(hHead(), [0.2, -0.04, 0]), fov: 42, stop: true },
  { t: T('tells', 0.75), eye: MOM_FROM[0], look: () => add3(hHead(), [0.2, -0.04, 0]), fov: 43, stop: true },
  // into Mom's bubble as she blows him a kiss... and out of it on a Sunday morning: Holmes in his lawn chair,
  // still on with her; YOU on the step behind, nobody calling
  { t: SUNDAY - 1e-4, eye: () => momFill(SUNDAY - 1e-3), look: () => momC(SUNDAY - 1e-3), fov: 40, ease: ease.sineInOut },
  { t: SUNDAY, eye: () => momFill(SUNDAY + 1e-3), look: () => momC(SUNDAY + 1e-3), fov: 40, stop: true },
  { t: SUNDAY + 0.35, eye: () => momFill(SUNDAY + 0.35), look: () => momC(SUNDAY + 0.35), fov: 40, stop: true },
  { t: T('notyou') + 0.9, eye: MOM_FROM[1], look: () => add3(mix3(hHead(), yHead(), 0.27), [0, 0.12, 0]), fov: 40, ease: ease.sineInOut, stop: true },
  { t: T('bank') - 0.3, eye: [2.38, 1.2, 1.32], look: () => add3(mix3(hHead(), yHead(), 0.27), [0, 0.12, 0]), fov: 40, stop: true },
  // the bank calls: a slow push and zoom onto YOU on the step; Holmes gets up and comes over
  { t: T('blocked'), eye: [1.2, 1.15, 2.6], look: () => add3(yHead(), [0, -0.08, 0]), fov: 26, stop: true },
  { t: T('otp', 0.8), eye: [-0.6, 1.15, 4.6], look: () => add3(yHead(), [0, -0.1, 0]), fov: 34, stop: true },
  // the snatch: widen to hold them both, Holmes on the phone beside YOU
  { t: SNATCH + 1.2, eye: [-0.75, 1.35, 4.35], look: () => mix3(hHead(), yHead(), 0.45), fov: 44, stop: true },
  { t: SWAP1 - 1.0, eye: [-0.8, 1.37, 4.55], look: () => mix3(hHead(), yHead(), 0.42), fov: 43, stop: true },
  // into the phone at his ear until its white screen fills the frame
  { t: SWAP1, eye: fillEye(hPhone.screen, hPhone.h, 40, 0.98), look: () => hPhoneW(), fov: 40, ease: ease.cubicIn },
  // out of the scammer's white monitor, round to his face, the clock behind him; then a slow push
  { t: SWAP1 + 0.0001, eye: fillEye(MON0, 0.37, 40, 0.98), look: lookThrough(MON0), fov: 40, stop: true },
  { t: SWAP1 + 1.4, eye: sc3(1.12, 1.32, -1.92), look: () => add3(sHead(), [0, 0.02, 0]), fov: 54, ease: ease.cubicInOut },
  { t: T('ownmom') + 0.4, eye: sc3(1.02, 1.29, -1.96), look: () => add3(sHead(), [0, 0.02, 0]), fov: 49, stop: true },
  { t: NEXTWEEK - 0.45, eye: sc3(1.0, 1.28, -1.97), look: () => add3(sHead(), [0, 0.02, 0]), fov: 48, stop: true },
  // a week goes by in one whip pan: daylight, the sofa; then a slow push on "He lost his keys"
  { t: NEXTWEEK + 0.55, eye: sc3(1.65, 1.35, 0.75), look: () => add3(sHead(), [0, -0.2, 0]), fov: 48, ease: ease.cubicInOut },
  { t: T('lostkeys') + 0.1, eye: sc3(1.3, 1.25, 0.95), look: () => sHead(), fov: 44, stop: true },
  { t: SWAP2 - 0.55, eye: sc3(0.95, 1.24, 0.55), look: () => sPhoneW(), fov: 44 },
  { t: SWAP2, eye: fillEye(sPhone.screen, sPhone.h, 40, 0.98), look: () => sPhoneW(), fov: 40, ease: ease.cubicIn },
  // out of Holmes's phone in the yard; he packs the tent; one rise into the sky as he walks off
  { t: SWAP2 + 0.0001, eye: () => add3(wpos(hPhone.screen), SW2_OFF), look: () => add3(wpos(hPhone.screen), SW2_OFF, -22), fov: 40, stop: true },
  { t: PK0 + 1.3, eye: [1.8, 1.85, 6.85], via: [0.15, 2.3, 5.7], look: () => mix3(hHead(), [T_POS[0], 0.7, T_POS[2]], 0.55), fov: 52, ease: ease.cubicInOut },
  { t: CATCH, eye: [1.75, 1.88, 6.8], look: () => mix3(hHead(), [T_POS[0], 0.7, T_POS[2]], 0.45), fov: 52, stop: true },
  { t: SEAM, eye: END_EYE, look: skyLook(END_EYE), fov: 46, ease: ease.cubicInOut, stop: true },
];
const rig = new Rig(camKeys, {
  hand: [[-3, 0.0012], [DUR + 3, 0.0012]],                 // a breath of life, no wander
  shakes: [[POP + 0.05, 0.01, 0.4]],
});
const camera = new THREE.PerspectiveCamera(50, W / H, 0.03, 600);
// lens: aperture (blur in px at infinity, full-res); focus follows the look point except where a rack focus says otherwise
const AP = [[-1, 0], [0.45, 4], [POP, 3], [T('keys'), 5], [DZ0, 2], [DZ1, 6], [RP1, 5], [FOPEN + 0.9, 10], [DARK, 3], [LAMP_ON, 6], [T('reads'), 10], [T('calls'), 8],
  [SUNDAY - 0.2, 2], [SUNDAY + 0.5, 6], [T('notyou'), 7], [T('bank'), 8], [T('otp'), 12], [SNATCH + 0.5, 7], [SWAP1 - 0.3, 3], [SWAP1, 0], [SWAP1 + 0.6, 8], [NEXTWEEK, 8],
  [SWAP2 - 0.3, 3], [SWAP2, 0], [SWAP2 + 0.6, 5], [SEAM - 0.6, 0]];
const RACKS = [
  // the noodles in the fridge foreground, then back to YOU's face
  [T('noodles', 0.3), T('noodles', 0.85), () => NOODLE_SHELF],
  // Holmes in front, then YOU behind on "not you"
  [MOM2 + 0.2, T('notyou'), () => hHead()],
  [T('notyou') + 0.15, T('bank') + 0.3, () => yHead()],
];
function lensAt(t, cs) {
  let f = 1 / Math.max(cs.dist, 0.1);
  for (const [a, b, p] of RACKS) {
    const k = pulse(t, a - 0.2, a + 0.05, b - 0.05, b + 0.2);
    if (k > 0) { const P = p(); f = lerp(f, 1 / Math.max(0.1, Math.hypot(P[0] - cs.eye[0], P[1] - cs.eye[1], P[2] - cs.eye[2])), k); }
  }
  return { focus: 1 / f, ap: keyed(t, AP) };
}

// ------------------------------------------------------------------ light & grade keys
const ENV_KEYS = [
  [-2, 'day'], [T('keys') + 0.6, 'day'], [T('again') + 0.6, 'indoor'], [DZ1 - 0.25, 'indoor'], [DZ1, 'day'], [RW1, 'day'], [RP1, 'indoor'],
  [DARK - 0.01, 'indoor'], [DARK, 'moon'], [LAMP_ON, 'moon'], [LAMP_ON + 0.05, 'lamp'], [LAMP_OFF, 'lamp'], [LAMP_OFF + 0.1, 'moon'],
  [SUNDAY - 0.01, 'moon'], [SUNDAY + 0.01, 'golden'], [SWAP1, 'golden'], [SWAP1 + 0.0001, 'scam'], [NEXTWEEK - 0.2, 'scam'], [NEXTWEEK + 0.4, 'scamDay'],
  [SWAP2, 'scamDay'], [SWAP2 + 0.0001, 'day'], [DUR + 2, 'day'],
];
// toward the sun (or moon), per stretch
const SUN = (t) => {
  if (t < DARK) return [0.32, 0.61, -0.73];
  if (t < SUNDAY) return [0.56, 0.34, -0.76];          // the moon, low, through the bedroom window
  if (t < SWAP1) return [0.75, 0.3, -0.6];                 // golden Sunday sun, low from the side
  if (t < SWAP2) return [-0.82, 0.42, -0.38];              // through the scammer's blinds
  return [0.32, 0.61, -0.73];
};
const G = {
  day: { bloom: 0.22, thr: 1.3, expo: 1.0, sat: 1.06, con: 1.05, vig: 0.22, lift: [0.008, 0.01, 0.03], gain: [1.02, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] },
  indoor: { bloom: 0.3, thr: 1.2, expo: 1.04, sat: 1.04, con: 1.08, vig: 0.32, lift: [0.01, 0.006, 0.02], gain: [1.05, 1.0, 0.93], fade: 0, fadeCol: [0, 0, 0] },
  fridge: { bloom: 0.3, thr: 1.15, expo: 0.86, sat: 0.98, con: 1.1, vig: 0.4, lift: [0.0, 0.012, 0.04], gain: [0.94, 1.0, 1.07], fade: 0, fadeCol: [0, 0, 0] },
  black: { bloom: 0.3, thr: 1.15, expo: 0.86, sat: 0.98, con: 1.1, vig: 0.4, lift: [0, 0, 0], gain: [0.94, 1.0, 1.07], fade: 1, fadeCol: [0, 0, 0] },
  night: { bloom: 0.45, thr: 0.95, expo: 1.1, sat: 0.85, con: 1.1, vig: 0.45, lift: [0.0, 0.01, 0.045], gain: [0.86, 0.95, 1.15], fade: 0, fadeCol: [0, 0, 0] },
  lamp: { bloom: 0.45, thr: 1.0, expo: 1.02, sat: 1.0, con: 1.08, vig: 0.42, lift: [0.012, 0.004, 0.02], gain: [1.08, 0.98, 0.88], fade: 0, fadeCol: [0, 0, 0] },
  golden: { bloom: 0.34, thr: 1.15, expo: 1.0, sat: 1.1, con: 1.06, vig: 0.28, lift: [0.015, 0.008, 0.02], gain: [1.07, 1.0, 0.9], fade: 0, fadeCol: [0, 0, 0] },
  bank: { bloom: 0.4, thr: 1.05, expo: 0.98, sat: 1.04, con: 1.12, vig: 0.45, lift: [0.015, 0.0, 0.01], gain: [1.08, 0.95, 0.94], fade: 0, fadeCol: [0, 0, 0] },
  white: { bloom: 0.6, thr: 1.0, expo: 1.2, sat: 1.0, con: 1.0, vig: 0.1, lift: [0, 0, 0], gain: [1, 1, 1], fade: 1, fadeCol: [1, 1, 1] },
  scam: { bloom: 0.5, thr: 1.0, expo: 1.08, sat: 0.92, con: 1.14, vig: 0.5, lift: [0.0, 0.02, 0.05], gain: [0.88, 1.0, 1.1], fade: 0, fadeCol: [0, 0, 0] },
  scamDay: { bloom: 0.36, thr: 1.15, expo: 1.02, sat: 1.04, con: 1.08, vig: 0.34, lift: [0.01, 0.008, 0.02], gain: [1.05, 1.0, 0.93], fade: 0, fadeCol: [0, 0, 0] },
};
const GRADE_KEYS = [
  [-2, 'day'], [T('again'), 'day'], [T('again') + 0.6, 'indoor'], [FOPEN + 0.3, 'indoor'], [FOPEN + 0.9, 'fridge'], [FSHUT1 - 0.12, 'fridge'], [DARK, 'black'], [DARK + 0.0001, 'black'], [DARK + 0.45, 'night'],
  [LAMP_ON, 'night'], [LAMP_ON + 0.1, 'lamp'], [LAMP_OFF, 'lamp'], [LAMP_OFF + 0.15, 'night'], [SUNDAY - 0.3, 'night'], [SUNDAY + 0.3, 'golden'],
  [RING, 'golden'], [T('blocked'), 'bank'], [SNATCH + 0.3, 'bank'], [T('never') + 0.4, 'golden'], [SWAP1 - 0.25, 'golden'], [SWAP1, 'white'], [SWAP1 + 0.0001, 'white'], [SWAP1 + 0.3, 'scam'],
  [NEXTWEEK - 0.2, 'scam'], [NEXTWEEK + 0.4, 'scamDay'], [SWAP2 - 0.25, 'scamDay'], [SWAP2, 'white'], [SWAP2 + 0.0001, 'white'], [SWAP2 + 0.3, 'day'], [DUR + 2, 'day'],
];
// rim light: toward the rim source, colour, strength
const RIMS = (t) => {
  if (t < T('again') + 0.4) return [[0.3, 0.5, -0.8], '#fff1d0', 0.9];
  if (t < FOPEN + 0.5) return [[0.2, 0.4, -1.0], '#ffe6c0', 0.6];
  if (t < DARK) return [[0.0, -0.1, 1.0], '#d8f0ff', 0.8];       // the fridge light, from inside
  if (t < LAMP_ON) return [[0.56, 0.34, -0.76], '#9db8ff', 1.1];  // moon
  if (t < LAMP_OFF) return [[-0.6, 0.2, 0.8], '#ffcf8a', 0.7];
  if (t < SUNDAY) return [[0.56, 0.34, -0.76], '#9db8ff', 1.1];
  if (t < T('blocked')) return [[0.75, 0.3, -0.6], '#ffc27a', 1.2];
  if (t < SNATCH + 0.3) return [[0.0, -0.3, -1.0], '#ff4a5a', 0.8];   // the red screen
  if (t < SWAP1) return [[0.75, 0.3, -0.6], '#ffc27a', 1.1];
  if (t < NEXTWEEK) return [[0, 0.2, -1.0], '#7fe3ff', 1.2];          // monitors behind him
  if (t < SWAP2) return [[-0.82, 0.42, -0.38], '#fff1d0', 0.9];
  return [[0.3, 0.6, -0.74], '#fff1d0', 0.9];
};

// ------------------------------------------------------------------ seek(t)
const SHUTTER = 0.5 / FPS;
const lastScreens = {};
function seek(t0) {
  const t = t0 >= SEAM ? t0 - DUR : t0;   // the loop: past the seam, the film is its own opening
  const inYard = t < T('again') + 0.6 || (t >= SUNDAY && t < SWAP1) || t >= SWAP2;
  const inHouse = t >= T('solves') && t < DARK;
  const inBed = t >= DARK && t < SUNDAY;
  const inScam = t >= SWAP1 && t < SWAP2;

  // ---- characters
  holmes.root.visible = !inScam;
  you.root.visible = !inScam;
  scam.root.visible = inScam;
  poseSeq(holmes, t, holmesSegs);
  poseSeq(you, t >= RW0 && t < RP1 ? memT(t) : t, youSegs);   // the rewind drives YOU's body with time run backwards
  if (inScam) poseSeq(scam, t, scamSegs);
  pipe.visible = !(t < POP + 0.15) && !on(t, DARK, SUNDAY) && !(t > CATCH - 0.35);
  glass.visible = on(t, T('notices') - 0.8, DARK);
  hPhone.g.visible = on(t, T('calls') + 0.15, T('blocked') + 0.3) || on(t, SNATCH, SWAP1 + 0.01) || on(t, SWAP2 - 0.01, PK0 + 1.6);
  you.parts.phone.visible = on(t, SUNDAY - 0.2, SNATCH);
  sPhone.g.visible = inScam && (on(t, T('ownmom') - 0.15, TE('ownmom') + 0.5) || t >= NEXTWEEK);
  headset.visible = inScam && t < NEXTWEEK;
  lawn.visible = t >= SUNDAY;

  // ---- screens
  if (you.parts.phone.visible) {
    if (t < RING) scrYou.draw('nonotif');
    else if (t < RING + 0.5) scrYou.draw('bank', { sub: 'calling...' });
    else if (t < T('otp', 0.3)) scrYou.draw('bank', { sub: 'on call', blocked: t > T('blocked') + 0.3 });
    else { const left = clamp(1 - (t - T('otp', 0.3)) / 4.5, 0, 1); scrYou.draw('otp', { timer: '00:' + String(Math.ceil(left * 59)).padStart(2, '0'), bar: Math.round(left * 40) / 40 }); }
  }
  let hGlow = 1.25;
  if (hPhone.g.visible) {
    if (t < T('tells') + 0.1) scrH.draw('calling', { who: 'MOM', heart: true });
    else if (t < SUNDAY) scrH.draw('video', { who: 'MOM', heart: true, mood: t > T('tells') + 0.9 ? 'shock' : 'smile' });
    else if (t < SNATCH) scrH.draw('video', { who: 'MOM', heart: true, mood: 'laugh', sub: 'Sunday call' });
    else if (t < T('hurry') - 0.1) { const s = Math.floor((t - SNATCH) * 3); scrH.draw('oncall', { who: '"BANK"', timer: '00:' + String(s).padStart(2, '0'), ph: Math.floor(t * 6) }); }
    else if (t < SWAP1 - 0.35) { const left = clamp(1 - (t - T('hurry')) / 3, 0, 1); scrH.draw('otp', { timer: '00:' + String(Math.ceil(left * 59)).padStart(2, '0'), bar: Math.round(left * 40) / 40 }); }
    else if (t < SWAP2 + 0.35) scrH.draw('white');
    else scrH.draw('oncall', { who: 'SCAMMER', timer: '41:07', ph: Math.floor(t * 6) });
    if (t > SWAP1 - 0.35 && t < SWAP2 + 0.35) hGlow = 1 + 3 * Math.max(ez(t, SWAP1 - 0.35, SWAP1), 1 - ez(t, SWAP2, SWAP2 + 0.35));
    hPhone.mat.color.setScalar(hGlow);
  }
  if (sPhone.g.visible) {
    if (t < NEXTWEEK) scrS.draw('calling', { who: 'MOM', heart: true, skin: '#c98d68', hair: '#5a4a3a' });
    else if (t < SWAP2 - 0.35) scrS.draw('calling', { who: 'SHERLOCK', sub: 'calling...' });
    else scrS.draw('white');
    sPhone.mat.color.setScalar(t > SWAP2 - 0.35 ? 1 + 3 * ez(t, SWAP2 - 0.35, SWAP2) : 1.25);
  }
  if (inScam) {
    const mins = 40 * ez(t, T('forty') + 0.4, TE('forty') + 0.4, ease.sineInOut);
    setMonitors(t < SWAP1 + 0.4 ? 'white' : 'script', t < NEXTWEEK ? 'list' : 'script', 1 + mins);
    for (const s of sr.screens) s.mat.color.setScalar(t < SWAP1 + 0.4 ? 1 + 3 * (1 - ez(t, SWAP1, SWAP1 + 0.4)) : t < NEXTWEEK ? 1.5 : 0.35);
    const minutes = t < NEXTWEEK - 0.1 ? 23 * 60 + 5 + mins : 14 * 60 + 15;
    sr.clock.hMin.rotation.z = -(minutes % 60) / 60 * Math.PI * 2;
    sr.clock.hHour.rotation.z = -((minutes / 60) % 12) / 12 * Math.PI * 2;
    sr.cord.rotation.z = Math.sin(t * 1.7) * 0.05; sr.cord.rotation.x = Math.sin(t * 1.3 + 1) * 0.04;
    for (const s of sr.slats) s.rotation.z = 0.6 * ez(t, NEXTWEEK - 0.2, NEXTWEEK + 0.4);
  }
  // bedside clock
  {
    const m = Math.floor(lerp(23 * 60 + 58, 24 * 60 + 9, ez(t, T('asleep'), TE('asleep') + 0.3)));
    const txt = `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    if (lastScreens.clock !== txt) { const g = home.clock.canvas.getContext('2d'); g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, 160, 80); g.fillStyle = '#ff5a4a'; g.font = '700 52px Poppins'; g.textAlign = 'center'; g.fillText(txt, 80, 58); home.clock.mat.map.needsUpdate = true; lastScreens.clock = txt; }
    home.clock.mat.color.setScalar(1.6);
  }
  // the list: written tonight; read by Holmes, who finds "Call Mom" on it three weeks running
  {
    const k = t < T('reads') ? 0 : t < T('callmom', 0.5) ? 1 : t < T('callmom', 0.78) ? 2 : 3;
    const writing = clamp((t - T('list', 0.62)) / (TE('list') - T('list', 0.62) + 0.3), 0, 1);
    const key = 'list' + k + (k === 0 ? Math.round(writing * 12) : '') + (k === 1 && t > T('callmom') ? 'hot' : '');
    if (lastScreens.list !== key) {
      if (k <= 1) drawList(pad.canvas, [{ t: '1. gym' }, { t: '2. laundry' }, { t: '3. Call Mom', hot: k > 0 && t > T('callmom'), circle: k > 0 && t > T('callmom') }], { strike: [1], fresh: k === 0 ? writing : 0, dates: 'TO DO' });
      else drawList(pad.canvas, [{ t: '1. pay rent' }, { t: '2. Call Mom', hot: true, circle: true }, { t: '3. dentist' }], { strike: [0], dates: k === 2 ? 'LAST WEEK' : '2 WEEKS AGO' });
      pad.page.map.needsUpdate = true; lastScreens.list = key;
    }
  }

  // ---- props
  // the tent: springs out of its bag when the bag lands; at the end it folds back into the bag, which flies to his hand
  const tentK = t < POP ? 0 : t < FOLD ? clamp(spring(t, POP, { freq: 2.6, damp: 0.38 }), 0, 1.15) : Math.max(0, 1 - ez(t, FOLD, FOLD + 0.3, ease.cubicIn));
  nb.tent.g.visible = tentK > 0.01;
  { const s = Math.max(tentK, 0.01); nb.tent.g.scale.set(s, s * (t < FOLD ? 1 + 0.15 * Math.sin(Math.min(1, (t - POP) * 3) * Math.PI) : 1), s); }
  {
    const hand = holmes.parts.armR.hand;
    // carried: hanging under his hand by its strap, lying along the way he walks, swinging a little with his step
    const carry = () => place(bag, add3(wpos(hand), [0, -0.29, 0]), [0, holmes.root.rotation.y - Math.PI / 2, 0.12 * Math.sin(t * 5.4)]);
    if (t < THROW + 0.15) { bag.visible = true; carry(); }   // let go on the forward swing
    else if (t < POP) {
      const u = ramp(t, THROW + 0.15, POP);
      const p = mix3(BAG_FROM, BAG_REST, u); p[1] += Math.sin(Math.PI * u) * 0.75;
      bag.visible = true; place(bag, p, [u * 5, 0.3, Math.PI / 2 + u * 3]);
    } else if (t < FOLD + 0.2) bag.visible = false;
    else if (t < CATCH) {
      const u = ez(t, FOLD + 0.25, CATCH, ease.sineInOut), s = ez(t, FOLD + 0.2, FOLD + 0.35, ease.backOut);
      const to = add3(wpos(hand), [0, -0.29, 0]), p = mix3(BAG_REST, to, u); p[1] += Math.sin(Math.PI * u) * 0.6;
      bag.visible = true; place(bag, p, [-u * 5, 0.3, Math.PI / 2 - u * 3], Math.max(0.01, s));
    } else { bag.visible = true; carry(); }
  }
  // keys: on the shelf until YOU's hand closes on them; the noodles stay put (until Holmes has them in the bedroom)
  keys.visible = t > FOPEN - 1 && t < DARK;
  if (t < GRAB_K) place(keys, KEYS_SHELF, [-Math.PI / 2, 0, 0.4]);
  else attach(keys, you.parts.armR.hand, [0, -0.08, 0.04], [0, 0, 0]);
  noodles.visible = (t > FOPEN - 1 && t < DARK) || on(t, T('tells') + 0.3, SUNDAY);
  if (t < DARK) place(noodles, NOODLE_SHELF, [0, 0.5, 0]);
  else attach(noodles, holmes.parts.armR.hand, [0, -0.1, 0.06], [0, 0, 0]);
  // notepad: Holmes's lap -> his hand -> YOU's lap -> back to Holmes -> his lap -> read
  pad.g.visible = on(t, DARK, SUNDAY);
  pen.visible = on(t, T('list', 0.55), TE('list') + 0.4);
  if (pad.g.visible) {
    const hm = mJoint(holmes.parts.armL.hand, [0, -0.1, 0.04], [Math.PI / 2, Math.PI, 0]);
    const lapH = mWorld([H_BEDCHAIR[0] + 0.05, 0.68, H_BEDCHAIR[1] - 0.22], [0, Math.PI, 0]);
    const lapY = mWorld([BED[0] + 0.4, 0.8, BED[2]], [0, -Math.PI / 2, 0]);
    // reading: held in both hands, the page tipped up toward his face
    const mRead = () => { const a = wpos(holmes.parts.armL.hand), b = wpos(holmes.parts.armR.hand); return mWorld(add3(mix3(a, b, 0.5), [0, 0.03, -0.02]), [-0.53, Math.PI, 0])(); };   // tipped toward the camera at the foot of the room
    const g1 = T('list', 0.5), g2 = T('list', 0.6), g3 = T('letsgo') + 0.0, g4 = T('letsgo') + 0.3, g5 = T('letsgo') + 0.9;
    if (t < LAMP_ON + 0.45) placeBetween(pad.g, lapH, lapH, 0);
    else if (t < g1) placeBetween(pad.g, lapH, hm, ez(t, LAMP_ON + 0.45, LAMP_ON + 0.8));
    else if (t < g3) placeBetween(pad.g, hm, lapY, ez(t, g1, g2));
    else if (t < g5) placeBetween(pad.g, lapY, hm, ez(t, g3, g4));
    else if (t < T('reads') - 0.35) placeBetween(pad.g, hm, lapH, ez(t, g5, g5 + 0.4));
    else if (t < T('calls')) placeBetween(pad.g, lapH, mRead, ez(t, T('reads') - 0.35, T('reads') + 0.05));
    else placeBetween(pad.g, mRead, lapH, ez(t, T('calls'), T('calls') + 0.3));
  }
  if (pen.visible) attach(pen, you.parts.armR.hand, [0, -0.07, 0.03], [0.4, 0, 0]);
  // doors, gate, curtains of cushions
  home.fridge.setDoor(deg(108) * ez(t, FOPEN, FOPEN + 0.45, ease.cubicOut) * (1 - ez(t, FSHUT0, FSHUT1, ease.cubicIn)));
  home.door.rotation.y = deg(100);
  nb.gate.rotation.y = -deg(95);
  {
    const k = ez(t, T('again') + 0.1, T('again') + 0.55);
    home.cushions[0].position.set(-0.45 + 0.8 * k, 0.5 + Math.sin(Math.PI * k) * 0.9 - 0.45 * k, 0.06 + 1.6 * k); home.cushions[0].rotation.set(2.6 * k, 0.4 * k, 0);
    const k2 = ez(t, T('notscam') - 0.1, T('notscam') + 0.4), k3 = ez(t, T('notscam') + 0.35, T('notscam') + 0.8);
    sr.cushions[0].position.set(-0.42 - 0.12 * k2, 0.49 + Math.sin(Math.PI * k2) * 0.3 - 0.06 * k2, 0.06 + 0.12 * k2); sr.cushions[0].rotation.set(0.5 * k2, 0, 0.2 * k2);
    sr.cushions[1].position.set(0.42 + 0.12 * k3, 0.49 + Math.sin(Math.PI * k3) * 0.3 - 0.06 * k3, 0.06 + 0.1 * k3); sr.cushions[1].rotation.set(-0.5 * k3, 0, -0.2 * k3);
  }

  // ---- camera (before the icons, which face it)
  const cs = rig.at(t);
  camera.position.set(...cs.eye); camera.up.set(0, 1, 0); camera.lookAt(...cs.look);
  if (cs.roll) camera.rotateZ(cs.roll);
  camera.fov = cs.fov;
  if (window.__camOverride) { const o = window.__camOverride; camera.position.set(...o.eye); camera.lookAt(...o.look); camera.fov = o.fov; }   // staging aid only
  camera.near = (t > FOPEN && t < DARK) ? 0.015 : inBed ? 0.02 : 0.03;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  // sky follows the eye: it then depends on the view direction alone (the loop's seam is a pure sky shot)
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);

  // ---- icons
  for (const k of Object.keys(icon)) icon[k].visible = false;
  const pop = (k, p, t0, t1, s = 1) => { if (t < t0 || t > t1) return; const m = icon[k]; m.visible = true; m.position.set(...p); const sc = Math.min(spring(t, t0, { freq: 3, damp: 0.4 }), 1.25) * (1 - ez(t, t1 - 0.18, t1)) * s; m.scale.setScalar(Math.max(sc, 0.001)); };
  const above = (c, up = 0.42) => add3(headOf(c, 0), [0, up, 0]);
  // the memory bubble with the keys floats over YOU in the replay and pops on the threshold; it comes back in the kitchen
  if (t >= RW1 && t < THRESH) pop('kbubble', above(you, 0.5), RW1, THRESH, 1.7);
  if (t >= THRESH && t < THRESH + 0.45) pop('poof', above(you, 0.5), THRESH, THRESH + 0.45, 1.9);
  if (t >= THRESH + 0.1 && t < T('kitchen') + 0.3) pop('q', above(you, 0.42), THRESH + 0.1, T('kitchen') + 0.3, 1.3);
  if (t >= T('remember') + 0.05 && t < FOPEN) pop('kbubble2', above(you, 0.45), T('remember') + 0.05, FOPEN, 1.1);
  if (t >= T('remember') + 0.25 && t < FOPEN - 0.1) pop('bulb', add3(above(you, 0.35), [0.32, 0.2, 0]), T('remember') + 0.25, FOPEN - 0.1, 0.8);
  // the noodles stink
  if (t >= T('noodles', 0.35) && t < DARK) { const m = icon.stink; m.visible = true; m.position.set(...add3(NOODLE_SHELF, [0, 0.13 + 0.015 * Math.sin(t * 5), 0])); m.scale.setScalar(0.32 * Math.min(spring(t, T('noodles', 0.35)), 1.2)); }
  // can't sleep: tomorrow circles YOU's head, until it goes down on paper
  if (t >= T('night') + 0.4 && t < T('list', 0.95)) {
    const ks = ['cal', 'alarm', 'mail', 'bang2'];
    const suck = ez(t, T('list', 0.66), T('list', 0.95), ease.cubicIn);
    const padP = wpos(pad.g);
    ks.forEach((k, i) => {
      const a = t * 1.6 + (i / ks.length) * Math.PI * 2, r = 0.42;
      const c = add3(headOf(you, 0.05), [0, 0.15, 0]);
      const p = [c[0] + Math.cos(a) * r, c[1] + 0.25 + 0.06 * Math.sin(a * 2), c[2] + Math.sin(a) * r];
      const m = icon[k]; m.visible = true; m.position.set(...mix3(p, padP, suck));
      m.scale.setScalar(Math.max(0.001, Math.min(spring(t, T('night') + 0.4 + i * 0.3), 1.2) * 0.8 * (1 - suck)));
    });
  }
  if (t >= T('asleep') && t < T('reads') + 0.2) ['zzz', 'zzz2', 'zzz3'].forEach((k, i) => { const u = ((t - T('asleep')) * 0.7 + i / 3) % 1; const m = icon[k]; m.visible = true; m.position.set(...add3(headOf(you, 0), [0.1 + u * 0.3, 0.25 + u * 0.5, -0.05 - u * 0.1])); m.scale.setScalar(0.25 + 0.35 * u); });
  if (t >= T('tells') + 1.0 && t < SUNDAY - 0.3) { const m = icon.stink2; m.visible = true; m.position.set(...add3(wpos(noodles), [0, 0.18, 0])); m.scale.setScalar(0.35); }
  {
    // Mom: on in the bedroom until the night turns to Sunday, and on again in the lawn chair until the bank calls
    mom.m.visible = false;
    for (const C of MOM_CALLS) {
      const { t0, t1, R, popIn, popOut } = C;
      if (t < t0 || t > t1) continue;
      const c = momC(t);
      const sc = MOM_SIZE * (popIn ? Math.min(spring(t, t0, { freq: 2.6, damp: 0.42 }), 1.2) : 1) * (popOut ? 1 - ez(t, t1 - 0.25, t1, ease.cubicIn) : 1);
      mom.m.visible = sc > 0.01; mom.m.position.set(...c); mom.m.scale.setScalar(Math.max(sc, 0.001)); mom.m.quaternion.copy(camera.quaternion);
      mom.draw(t, C.mood(t));
      // hearts drift up out of the bubble
      ['heart', 'heart2', 'heart3', 'heart4', 'heart5', 'heart6'].forEach((k, i) => {
        const u = ((t - t0) * 0.55 + i / 6) % 1, on2 = ez(t, t0 + 0.4 + i * 0.12, t0 + 0.7 + i * 0.12) * (1 - ez(t, t1 - 0.4, t1 - 0.1));
        if (on2 < 0.01) return;
        const m = icon[k]; m.visible = true;
        m.position.set(...add3(add3(c, R, 0.1 * Math.sin(u * 7 + i * 2) + (i % 2 ? 0.26 : -0.26)), [0, 0.12 + 0.5 * u, 0]));
        m.scale.setScalar(Math.max(0.001, 0.42 * on2 * Math.sin(Math.PI * Math.min(1, u * 1.25))));
      });
    }
  }
  if (t >= RING - 0.05 && t < RING + 0.7) pop('ring', add3(yPhone(), [0, 0.2, 0]), RING - 0.05, RING + 0.7, 0.8);
  if (t >= T('blocked') + 0.2 && t < T('otp')) pop('bang', above(you, 0.3), T('blocked') + 0.2, T('otp'), 0.6);
  if (t >= T('rush') && t < TE('rush') + 0.3) ['clock', 'clock2', 'clock3'].forEach((k, i) => { const a = t * 4 + i * 2.1; const c = headOf(you, 0.1); const m = icon[k]; m.visible = true; m.position.set(c[0] + Math.cos(a) * 0.38, c[1] + 0.2 + 0.08 * Math.sin(a * 2), c[2] + Math.sin(a) * 0.38); m.scale.setScalar(0.6 * Math.min(spring(t, T('rush') + i * 0.08), 1.2) * (1 - ez(t, TE('rush'), TE('rush') + 0.3))); });
  if (inScam && t >= T('crying') - 0.1 && t < NEXTWEEK) pop('tear', add3(sHead(), [0.2, 0.18, 0.05]), T('crying') - 0.1, NEXTWEEK - 0.3, 0.35);
  if (inScam && t >= T('ownmom') + 0.2 && t < NEXTWEEK) pop('heart2', add3(sHead(), [-0.22, 0.3, 0.1]), T('ownmom') + 0.2, NEXTWEEK - 0.3, 0.45);
  if (inScam && t >= T('lostkeys') && t < SWAP2) pop('x', add3(sHead(), [0, 0.4, 0]), T('lostkeys') + 0.1, SWAP2, 0.5);
  for (const k of Object.keys(icon)) if (icon[k].visible) icon[k].quaternion.copy(camera.quaternion);

  // ---- fx: pipe smoke, tears, dust when the tent pops / folds
  smoke.begin(); dust.begin(); tears.begin();
  if (pipe.visible && (inYard || inHouse)) emit(smoke, t, { t0: -5, rate: 1.1, life: 1.5, origin: () => wpos(pipe, [0, 0.01, 0.128]), vel: [0, 0.3, 0], spread: 0.04, size: 0.026, grow: 1.6, seed: 3 });
  emit(dust, t, { t0: POP, t1: POP + 0.25, rate: 40, life: 0.9, origin: (ts) => [T_POS[0] + Math.sin(ts * 91) * 1.1, 0.08, T_POS[2] + Math.cos(ts * 91) * 1.1], vel: [0, 0.4, 0], spread: 0.3, size: 0.12, seed: 5 });
  emit(dust, t, { t0: FOLD, t1: FOLD + 0.25, rate: 40, life: 0.8, origin: (ts) => [T_POS[0] + Math.sin(ts * 91) * 0.6, 0.08, T_POS[2] + Math.cos(ts * 91) * 0.6], vel: [0, 0.4, 0], spread: 0.25, size: 0.1, seed: 7 });
  if (inScam && t > T('crying') && t < NEXTWEEK) for (const s of [-1, 1]) emit(tears, t, { t0: T('crying'), t1: NEXTWEEK, rate: 5, life: 0.5, origin: () => wpos(scam.parts.headJ, [s * 0.045, 0.07, 0.1]), vel: [0, -0.35, 0.03], spread: 0.01, size: 0.013, grow: 0.2, seed: s + 3 });
  smoke.end(); dust.end(); tears.end();
  smoke.avoid(cs.eye, 0.15, 0.3);

  // ---- light
  env.update(t, ENV_KEYS, { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.2, 26), sunDir: SUN(t) });
  prac.begin();
  const fridgeOn = ez(t, FOPEN + 0.05, FOPEN + 0.25) * (1 - ez(t, FSHUT1 - 0.1, FSHUT1));
  home.fridge.bulb.material.color.setScalar(0.4 + 1.1 * fridgeOn); home.fridge.inner.emissiveIntensity = 0.06 * fridgeOn;
  if (fridgeOn > 0) prac.put(wpos(home.fridge.body, [0, 1.3, 0.74]), '#e6f4ff', 0.32 * fridgeOn, 2.5, 1);
  if (inHouse && t < FOPEN + 1) prac.put([-2.2, 2.0, 13.6], '#ffdca8', 0.45, 5, 1.2);   // kitchen ceiling lamp
  if (inHouse) prac.put([-4.0, 1.6, 12.05], '#ffcf8a', 0.5, 4, 1.2);                     // living-room floor lamp
  const lampK = inBed ? ez(t, LAMP_ON, LAMP_ON + 0.06) * (1 - ez(t, LAMP_OFF, LAMP_OFF + 0.06)) : 0;
  home.bShade.material.emissiveIntensity = 1.3 * lampK;
  if (lampK > 0) prac.put(wpos(home.bShade, [0, 0.02, 0]), '#ffc88a', 0.9 * lampK, 4.5, 1.2);
  if (inBed && t > T('reads') - 0.3 && t < T('calls')) prac.put(add3(wpos(pad.g), [0.25, 0.45, -0.3]), '#a9c2ff', 0.45 * ez(t, T('reads') - 0.3, T('reads') + 0.2), 1.5, 1);   // moonlight on the page
  if (inBed && hPhone.g.visible) prac.put(add3(hPhoneW(), scrNormal(hPhone.screen), 0.1), t > MOM1 ? '#ffd9c8' : '#dfe9ff', t > MOM1 ? 0.6 : 0.22, 1.6, 1);   // Mom's video lights his face
  if (you.parts.phone.visible && t >= RING && t < SNATCH) prac.put(add3(yPhone(), [0, 0.05, -0.12]), '#ff3344', 0.3, 1.5, 1);
  if (inScam && t < NEXTWEEK) { prac.put(sc3(0, 1.25, -1.6), '#6fd8ff', 0.9 * (t < SWAP1 + 0.4 ? 3 : 1), 4, 1); prac.put(wpos(sr.bulb), '#ffcf8a', 0.35, 5, 1.2); }
  prac.end();
  home.porchBulb.material.color.setScalar(inBed ? 1.6 : 0.9);
  sr.bulb.material.color.setScalar(t < NEXTWEEK ? 1.8 : 0.5);
  // shafts: moonlight through the bedroom window; sun through the blinds
  const moonK = inBed ? 0.1 * (1 - 0.6 * lampK) : 0;
  const BW = HOUSE.bwin;
  shaftA.aim([BW.x, (BW.y0 + BW.y1) / 2, HOUSE.z0 + 0.2], SUN(t).map((x) => -x), BW.w, BW.y1 - BW.y0, 3.2, '#8fb0ff', moonK);
  shaftB.aim(sc3(-2.35, 1.48, -0.6), SUN(t).map((x) => -x), 1.3, 1.1, 3.2, '#fff0c8', inScam && t >= NEXTWEEK ? 0.07 * ez(t, NEXTWEEK, NEXTWEEK + 0.8) : 0);
  const [rd, rc, rk] = RIMS(t);
  setRim(camera, rd, rc, rk);

  return { ...cs, ...lensAt(t, cs), t };
}
const BAG_FROM = [0.541, 1.037, 3.5];   // where his hand lets go of it (measured at the release)

// ------------------------------------------------------------------ render
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const effect = new OutlineEffect(renderer, { defaultThickness: 0.003, defaultColor: INK, defaultKeepAlive: true });
setOutlineWidth(scene, 3.0 * SCALE, H);
const post = new Post(renderer, W, H, SCALE);

const out = makeCanvas(W, H); out.style.width = '100%';
document.body.appendChild(out);
const g = out.getContext('2d');

// captions: one or two words at a time, revealed word by word
const FUNC = new Set(['a', 'an', 'the', 'to', 'of', 'in', 'on', 'at', 'your', 'his', 'he', 'you', 'and', 'so', 'but', 'by', 'it', 'is', 'for', 'then', 'her', 'from', 'into', 'him', 'not', 'next', "they're", "you're", "didn't", "can't", "don't", 'has', 'been', 'can', 'every', 'now', 'she', 'unless', 'real', 'up']);
const groups = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ ...w, w: w.w.toLowerCase() }));
  for (let i = 0; i < ws.length; i++) {
    const grp = [ws[i]];
    const bare = ws[i].w.replace(/[^a-z0-9'"]/g, '');
    if ((FUNC.has(bare.replace(/"/g, '')) || /^\d/.test(bare)) && i + 1 < ws.length && !/[,]$/.test(ws[i].w)) grp.push(ws[++i]);
    groups.push({ words: grp, t0: grp[0].t, chunkEnd: c.end });
  }
}
groups.forEach((gr, i) => { const nx = groups[i + 1]; gr.t1 = nx ? Math.min(nx.t0, gr.chunkEnd + 0.35) : gr.chunkEnd + 0.6; });
const clean = (w) => w.replace(/[^a-z0-9'"\-.]/g, '').replace(/\.+$/, '').replace(/^otp$/, 'OTP');
function drawCaption(t) {
  if (t >= T('never', 0.25) - 0.05 && t < TE('never') + 0.45) return;   // the stamp says it
  const gr = groups.find((x) => t >= x.t0 && t < x.t1);
  if (!gr) return;
  const text = gr.words.filter((w) => t >= w.t - 0.02).map((w) => clean(w.w)).join(' ');
  if (!text) return;
  const pop = 1 + 0.12 * Math.exp(-(t - gr.t0) * 18);
  const fs = Math.round(88 * SCALE * pop);
  g.save();
  g.font = `700 ${fs}px Poppins`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const y = H * (gr.t0 > T('reads') + 0.2 && gr.t0 < T('callmom', 0.85) ? 0.17 : 0.7);   // up out of the way while the list fills the bottom of the frame
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 20 * SCALE; g.shadowOffsetY = 7 * SCALE;
  g.strokeStyle = 'rgba(16,12,10,0.92)'; g.lineWidth = 15 * SCALE; g.strokeText(text, W / 2, y);
  g.shadowColor = 'transparent'; g.fillStyle = /otp|scam/i.test(text) ? '#ffd23f' : '#ffffff'; g.fillText(text, W / 2, y);
  g.restore();
}
// the tape: rewind lines while time runs backwards, a REPLAY tag while it plays again
function drawTape(t) {
  const rw = t >= RW0 && t < RW1, rp = t >= RW1 && t < RP1;
  if (!rw && !rp) return;
  g.save();
  if (rw) {
    for (let i = 0; i < 6; i++) { const y = ((hash(Math.floor(t * 30) + i * 7.3) * H) | 0); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, y, W, (6 + 10 * hash(i + t)) * SCALE); }
    g.fillStyle = 'rgba(40,60,120,0.12)'; g.fillRect(0, 0, W, H);
  }
  g.font = `800 ${64 * SCALE}px Poppins`; g.textAlign = 'left'; g.lineWidth = 10 * SCALE; g.strokeStyle = 'rgba(16,12,10,0.9)'; g.fillStyle = '#ffffff';
  const label = rw ? '◀◀ REWIND' : '▶ REPLAY  ×0.5';
  if (rw || Math.sin(t * 12) > -0.2) { g.strokeText(label, 70 * SCALE, 170 * SCALE); g.fillText(label, 70 * SCALE, 170 * SCALE); }
  g.restore();
}
// the rule, stamped on: real banks never ask for your OTP
function drawStamp(t) {
  const t0 = T('never', 0.25);
  if (t < t0 || t > TE('never') + 0.5) return;
  const k = spring(t, t0, { freq: 3.2, damp: 0.45 }), fade = 1 - ez(t, TE('never') + 0.2, TE('never') + 0.45);
  if (fade <= 0) return;
  g.save(); g.globalAlpha = fade;
  g.translate(W / 2, H * 0.2); g.rotate(-0.05); const s = (2.0 - 1.1 * Math.min(k, 1.1)) * 0.85; g.scale(s, s);
  const w = 780 * SCALE, h = 230 * SCALE;
  g.fillStyle = 'rgba(255,255,255,0.93)'; g.strokeStyle = '#c0182b'; g.lineWidth = 14 * SCALE;
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 26 * SCALE); g.fill(); g.stroke();
  g.fillStyle = '#c0182b'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `800 ${66 * SCALE}px Poppins`; g.fillText('REAL BANKS NEVER', 0, -44 * SCALE); g.fillText('ASK FOR YOUR OTP', 0, 46 * SCALE);
  g.restore();
}

// how many sub-frame samples a frame needs: on-screen travel across the shutter
const _p = new THREE.Vector3();
const CUTS = [DARK, SUNDAY, SWAP1 + 0.00005, SWAP2 + 0.00005, SEAM];   // SUNDAY: through Mom's bubble
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
function travel(t) {
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look];
    for (const c of [holmes, you, scam]) if (c.root.visible) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
    const d = Math.max(0.5, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(proj);
  };
  const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2));
  let m = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
  return m;
}
function renderAt(t, n) {
  post.begin();
  for (let i = 0; i < n; i++) {
    const ts = n === 1 ? t : sideOf(t, t + ((i + 0.5) / n - 0.5) * SHUTTER);
    const cs = seek(ts);
    post.addSample(() => effect.render(scene, camera), camera, cs, 1 / n);
  }
  const tt = t >= SEAM ? t - DUR : t;
  post.finish(gradeAt(tt, GRADE_KEYS, G));
  g.drawImage(renderer.domElement, 0, 0, W, H);
  drawTape(tt); drawStamp(tt); drawCaption(t);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 10); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  scan(step = 1 / 30) { const res = []; for (let t = 0; t < DUR; t += step) { const c = rig.at(t >= SEAM ? t - DUR : t); const d = [c.look[0] - c.eye[0], c.look[1] - c.eye[1], c.look[2] - c.eye[2]]; const n = Math.hypot(...d); res.push([+t.toFixed(3), +(Math.asin(d[1] / n) * 180 / Math.PI).toFixed(1), +(Math.atan2(d[0], d[2]) * 180 / Math.PI).toFixed(1), c.eye.map((x) => +x.toFixed(2)), +c.fov.toFixed(1)]); } return res; },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { holmes: r(wpos(holmes.root)), you: r(wpos(you.root)), hHead: r(hHead()), yHead: r(yHead()), eye: r(camera.position.toArray()) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
  cues: { POP, THROW, DZ0, DZ1, RW0, RW1, RP1, THRESH, FOPEN, FSHUT0, FSHUT1, DARK, LAMP_ON, LAMP_OFF, FLY0, MOM1, SUNDAY, RING, SNATCH, SWAP1, NEXTWEEK, SWAP2, FOLD, CATCH, WALKOFF, SEAM, GRAB_K },
};
window.__dbg = { seek, holmes, you, scam, home, sr, nb, wpos, headOf, T, TE, rig, camera, applyPose, THREE, scene, hPhone, sPhone, pad, keys, noodles, bag, lawn, icon, memT, cues: window.__film.cues, TM: { TM_START, TM_CROSS, TM_MEET } };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
