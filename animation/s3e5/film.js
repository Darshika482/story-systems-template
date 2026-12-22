// HOLMES vs. THE MACHINE, round 5: Four Lefts.
// Every frame is seek(t), a pure function of time. London at night, in thick fog. Black: a crack of light; Iris's lens
// flickers on inside a wooden box. "Holmes. Someone took me." The box rides on a cab with no driver. Her battery is
// dying. Holmes, a brass receiver at his ear, under a lamp: "Iris. What can you see?" "Nothing. But I can feel every
// turn." "Then call them." Left. Left again. Straight... straight... left. Left. He stops dead: "That's four lefts."
// "Is that bad?" "He's not running away. He's going in circles. He's waiting for me." Hoofbeats: the cab comes out of
// the fog and stops with the horse's nose in his face. He takes the box, rips the lid off: "You came." A card: So you
// do care. — M. MORIARTY 1 in the score bar. "What does it say?" "Nothing." "Battery: 1%. Holmes. Say thank you."
// The lens goes dark. "...Thank you, Iris." Black: the film loops to the crack of light.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow moves only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, applyPose, walkParts } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildCrossroads, buildHorse, buildCab, buildBox, buildReceiver, buildCat, buildRain, HITCH, BOX, ROAD } from './lib/sets_street.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const WT = (k, word, n = 0) => { const c = tl.chunks.find((x) => x.key === k); const ws = c.words.filter((x) => x.w.toLowerCase().replace(/[^a-z']/g, '') === word); if (!ws[n]) throw new Error('no word ' + word + ' in ' + k); return ws[n].t; };
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.fog = { ...PRESETS.night, top: C_('#0c1424'), hor: C_('#2a3850'), sun: C_('#9ab4e8'), sunI: 0.38, hemiS: C_('#6a80b0'), hemiG: C_('#1a2230'), hemiI: 0.8, fog: C_('#2c3a50'), fogN: 3.0, fogF: 24, night: 1, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false;
const RY = -0.12;                                    // the road surface
const street = buildCrossroads(scene);
const horse = buildHorse(scene);
const cab = buildCab(scene);
const box = buildBox(scene);
box.g.matrixAutoUpdate = false;
// the lid and the card come away from the box: they are placed in the world every frame
box.lid.parent.remove(box.lid); scene.add(box.lid); box.lid.matrixAutoUpdate = false;
box.card.parent.remove(box.card); scene.add(box.card); box.card.matrixAutoUpdate = false;
const receiver = buildReceiver(scene); receiver.matrixAutoUpdate = false;
const cat = buildCat(scene);
const rain = buildRain(scene);

const mk = () => { const h = buildHolmesCast(); scene.add(h.root); h.parts.pipe.visible = false; h.parts.magnifier.visible = false; return h; };
const HO = mk();
const FACES = [HO], NAMES = ['holmes'];
patchRim(scene);
const prac = new Practicals(scene, 9);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
const nrm3 = (a) => { const l = len3(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
function placeAt(obj, pos, rot = [0, 0, 0], sc = 1, order = 'XYZ') { _e.set(...rot, order); _q.setFromEuler(_e); obj.matrix.compose(_v.set(...pos), _q, typeof sc === 'number' ? _s.set(sc, sc, sc) : _s.set(...sc)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true); }
const breathe = (t, k = 1) => 1.5 * Math.sin(t * 2.1) * k;
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const rotY = (yaw, l) => { const a = deg(yaw); return [l[0] * Math.cos(a) + l[2] * Math.sin(a), l[1], -l[0] * Math.sin(a) + l[2] * Math.cos(a)]; };
function toRoot(p, pos, yaw, pitch = 0) {
  const dx = p[0] - pos[0], dy = p[1] - (pos[1] ?? 0), dz = p[2] - pos[2], a = deg(yaw), b = deg(pitch);
  const x = dx * Math.cos(a) - dz * Math.sin(a), z = dx * Math.sin(a) + dz * Math.cos(a);
  return [x, dy * Math.cos(b) + z * Math.sin(b), -dy * Math.sin(b) + z * Math.cos(b)];
}
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) * 180 / Math.PI;
function lookAngles(from, to, yaw) {
  const d = sub3(to, from), h = Math.hypot(d[0], d[2]);
  let y = Math.atan2(d[0], d[2]) * 180 / Math.PI - yaw;
  while (y > 180) y -= 360; while (y < -180) y += 360;
  return [Math.atan2(-d[1], h) * 180 / Math.PI, y];
}
const wrapD = (a) => { while (a > 180) a -= 360; while (a < -180) a += 360; return a; };
const lerpYaw = (a, b, k) => a + wrapD(b - a) * k;

// ------------------------------------------------------------------ beat times
const TOOK = T('took'), NARR = T('narr'), SEE = T('see'), FEEL = T('feel'), CALL = T('call');
const L1 = T('left1'), L2 = T('left2'), L3 = T('left3'), L3L = WT('left3', 'left'), L4 = T('left4');
const FOUR = T('four'), BAD = T('bad'), CIRC = T('circles'), WAIT = T('waiting'), CAME = T('came');
const WHAT = T('what'), NOTHING = T('nothing'), SAY = T('say'), THANKS = T('thanks');
const ON0 = 0.32;                                         // her lens flickers on in the dark
const TOPIN = TE('narr') + 0.75;
const RUN_GO = TE('call') + 0.08;
const TURN = [L1 + 0.35, L2 + 0.4, L3L + 0.3, L4 + 0.3];
const CUTR = [(TURN[0] + TURN[1]) / 2 + 0.1, (TURN[1] + TURN[2]) / 2 - 0.35, (TURN[2] + TURN[3]) / 2 + 0.05];
const STOP_T = TURN[3] + 1.5;
const TURNB0 = CIRC + 0.7, TURNB1 = CIRC + 2.1;           // he turns round to face the way he came
const CAB_IN = WAIT - 0.45, CAB_STOP = WAIT + 2.55;       // the cab out of the fog; stopped
const SNORT = CAB_STOP + 0.15;
const HW0 = CAB_STOP + 0.45, HW1 = HW0 + 2.2;              // he walks round the horse to the cab
const TAKE0 = HW1 + 0.05, TAKE1 = TAKE0 + 0.35, LIFT1 = TAKE1 + 0.3;
const LID0 = LIFT1 - 0.08, LID1 = LID0 + 0.25;             // the lid comes off and goes
const CARD0 = TE('came') + 0.35, CARD1 = CARD0 + 0.45;     // he lifts the card out
const MOR_T = CARD1 + 0.9;                                 // MORIARTY 1
const POCKET0 = NOTHING + 0.1, POCKET1 = POCKET0 + 0.55;
const RAIN0 = TE('say') + 0.25;
const DARK0 = THANKS - 0.75, DARK1 = DARK0 + 0.35;         // the lens goes dark before he speaks
const AWAY0 = TE('say') + 0.2, AWAY1 = THANKS - 0.35;
const FADE0 = DUR - 0.55;

// ------------------------------------------------------------------ the run: four corners, the same turn each time
// In its own frame a corner is: up the lane x = -1 heading +z, a left turn of radius 1.2, then along z = 0.2 toward +x.
// Each corner is that frame turned about the crossing (a different corner of the crossroads every time).
const XL = -1.0, ZL = 0.2, RR = 1.2, APP = 20, ARC = Math.PI / 2 * RR, DC = APP + ARC / 2;
function cornerAt(s) {
  if (s < APP) return [[XL, 0, -RR + ZL - (APP - s)], 0];
  if (s < APP + ARC) { const a = (s - APP) / RR; return [[XL + RR - RR * Math.cos(a), 0, ZL - RR + RR * Math.sin(a)], 90 * a / (Math.PI / 2)]; }
  return [[XL + RR + (s - APP - ARC), 0, ZL], 90];
}
const ROT = [90, 180, 270, 0];
const V = 5.2, ACC = 0.35;
const runDist = (tau) => (tau < ACC ? V * tau * tau / (2 * ACC) : V * ACC / 2 + V * (tau - ACC));
const S_START = DC - runDist(TURN[0] - RUN_GO);
const DEC0 = TURN[3] + 0.35, DECD = STOP_T - DEC0;
const S_STOP = DC + V * (DEC0 - TURN[3]) + V * DECD / 2;
function runState(t) {
  // which corner, and how far along it
  let k = 0;
  if (t >= CUTR[0]) k = 1; if (t >= CUTR[1]) k = 2; if (t >= CUTR[2]) k = 3;
  let s, v = V;
  if (k === 0 && t < RUN_GO) { s = S_START; v = 0; }
  else if (k === 0) { s = S_START + runDist(t - RUN_GO); v = Math.min(V, V * (t - RUN_GO) / ACC); }
  else if (k === 3 && t >= DEC0) { const u = Math.min(t - DEC0, DECD); s = DC + V * (DEC0 - TURN[3]) + V * u - V * u * u / (2 * DECD); v = V * (1 - u / DECD); }
  else s = DC + V * (t - TURN[k]);
  const [p, yw] = cornerAt(s);
  return { k, s, v, p: add3(rotY(ROT[k], p), [0, RY, 0]), yaw: yw + ROT[k], turn: s > APP && s < APP + ARC ? Math.sin(Math.PI * (s - APP) / ARC) : 0 };
}
const P_START = runState(RUN_GO - 1).p, YAW_START = runState(RUN_GO - 1).yaw;
const H_STOP = runState(STOP_T + 1).p;                    // where he stops: facing +x
const CORNER_C = (k) => add3(rotY(ROT[k], [XL + RR, 0, ZL - RR]), [0, RY, 0]);

// ------------------------------------------------------------------ the cab and the horse
// Out of the fog at the start (along the z road, heading +z); at the end along the x road toward Holmes, stopping with the
// horse's nose a step from his face.
const CAB_YAW_END = 90;
const NOSE_Z = 1.76;
const HORSE_END = [H_STOP[0] - 0.62 - 1.74, RY, H_STOP[2]];
const CAB_END = [HORSE_END[0] - HITCH, RY, H_STOP[2]];
function cabState(t) {
  if (t < CAB_IN - 1) {                                     // the opening: walking up the z road
    const z = -26 + 1.55 * t;
    return { p: [-0.9, RY, z], yaw: 0, d: z, gait: 1, sp: 1.55 };
  }
  // the end: from far down the x road, trotting, slowing to a stop
  const u = ramp(t, CAB_IN, CAB_STOP), D0 = 13.5;
  const d = -D0 * (1 - ease.quadOut(u)) ** 1;
  const sp = t < CAB_STOP ? D0 * 2 * (1 - u) / (CAB_STOP - CAB_IN) * 0.5 : 0;
  return { p: add3(CAB_END, [d, 0, 0]), yaw: CAB_YAW_END, d, gait: t < CAB_STOP + 0.2 ? clamp(sp / 2.5, 0.25, 1) : 0, sp };
}
const cabVisible = (t) => t < SEE - 0.2 || (t >= FEEL - 0.2 && t < CALL - 0.2) || (t >= BAD - 0.2 && t < CIRC - 0.2) || t >= CAB_IN - 0.05;
function placeCab(t) {
  const c = cabState(t);
  cab.g.position.set(...c.p); cab.g.rotation.y = deg(c.yaw);
  const roll = c.d / 0.755;
  cab.wheels.forEach((w) => { w.rotation.x = roll; });
  cab.body.rotation.z = 0.012 * Math.sin(t * 3.1) * c.gait; cab.body.rotation.x = 0.008 * Math.sin(t * 4.3) * c.gait;
  cab.body.position.y = 0.01 * Math.abs(Math.sin(t * 5.5)) * c.gait;
  horse.root.position.set(...add3(c.p, rotY(c.yaw, [0, 0, HITCH]))); horse.root.rotation.y = deg(c.yaw);
  const ph = c.d / (c.gait > 0.6 && t > CAB_IN ? 2.4 : 1.7);
  horse.pose(ph, c.gait, { headUp: -0.9 * ez(t, CAB_STOP - 0.6, CAB_STOP + 0.2) + 0.5 * bump(t, SNORT, SNORT + 0.7, 0.15), snort: t - SNORT });
  const vis = cabVisible(t);
  cab.g.visible = vis; horse.root.visible = vis;
}

// ------------------------------------------------------------------ Holmes
const restR = [-0.19, 0.86, 0.08], restL = [0.19, 0.86, 0.08];
const EAR = [0.15, 1.64, 0.04];                             // his left hand, the receiver at his ear
const allChunks = (whos) => tl.chunks.filter((c) => whos.includes(c.who));
function makeTalker(c, whos) {
  const CH = allChunks(whos);
  const NODS = CH.flatMap((x) => x.words.filter((w) => w.w.replace(/[^A-Za-z]/g, '').length >= 4).map((w) => w.t));
  const voice = (t) => CH.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05);
  const env_ = (t) => Math.max(...whos.map((w) => venv(w, t)));
  const nod = (t) => NODS.reduce((s, w) => s + Math.exp(-(((t - w - 0.1) / 0.11) ** 2)), 0);
  const stress = (t) => NODS.some((w) => t > w - 0.06 && t < w + 0.3);
  function talkExpr(base, open, lift) {
    const lv = Math.round(clamp(open, 0, 1) * 6), name = `${base}~${lv}~${lift}`;
    if (!c.exprs[name]) { const B_ = c.exprs[base]; c.exprs[name] = { ...B_, mouth: 'talk', open: lv / 6, brow: B_.brow.map(([e, tl_]) => [e + 3.5 * lift, tl_ - 1.5 * lift]) }; }
    return name;
  }
  return {
    env: env_, nod,
    face(t, quiet) {
      if (!voice(t)) return quiet;
      const base = ['surprised', 'happy', 'shy'].includes(quiet) ? 'neutral' : quiet;
      const o = Math.max(env_(t + 0.03), 0.85 * env_(t - 0.02));
      return talkExpr(base, o, stress(t) ? 1 : 0);
    },
  };
}
const talkH = makeTalker(HO, ['holmes']);

// the walk round the horse's head to the cab
const HB = add3(CAB_END, rotY(CAB_YAW_END, [-1.0, 0, 0.98]));                // beside the footboard
const HWAY = [[H_STOP[0], H_STOP[2]], [H_STOP[0] - 0.55, H_STOP[2] + 1.0], [HB[0] + 1.1, HB[2] + 0.12], [HB[0], HB[2]]];
const wayLen = HWAY.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - HWAY[i][0], p[1] - HWAY[i][1]), 0);
function wayAt(d) {
  let acc = 0;
  for (let i = 0; i < HWAY.length - 1; i++) {
    const [x0, z0] = HWAY[i], [x1, z1] = HWAY[i + 1], L = Math.hypot(x1 - x0, z1 - z0);
    if (d <= acc + L || i === HWAY.length - 2) { const u = clamp((d - acc) / L, 0, 1); return [[lerp(x0, x1, u), RY, lerp(z0, z1, u)], Math.atan2(x1 - x0, z1 - z0) * 180 / Math.PI]; }
    acc += L;
  }
}
const boxWorldOnCab = () => { cab.g.updateMatrixWorld(true); return cab.g.localToWorld(_v.set(...cab.BOX_LOCAL)).toArray(); };
let BOX_ON_CAB = [0, 0, 0];                                 // filled in at init (the cab at rest)
const YAW_BOX = () => yawTo(HB, BOX_ON_CAB);
const HOLD = [0, 1.12, 0.36];                               // the box held in front of his chest (root-local)

function posH(t) {
  if (t < STOP_T + 0.05) { const r = runState(t); return { p: r.p, yaw: r.yaw, walk: t >= RUN_GO ? clamp(r.v / V, 0, 1) : 0, ph: r.s, run: true, r }; }
  // turning round to face the way he came; little steps
  if (t < HW0) {
    const k = ez(t, TURNB0, TURNB1, ease.cubicInOut);
    const step = bump(t, TURNB0, TURNB1, 0.3);
    return { p: H_STOP, yaw: lerpYaw(90, -88, k), walk: 0.25 * step, ph: (t - TURNB0) * 2.2, run: false };
  }
  if (t < HW1 + 0.2) {
    const u = ramp(t, HW0, HW1), d = wayLen * ease.sineInOut(u);
    const [p, yw] = wayAt(d);
    let yaw = lerpYaw(-88, yw, ez(t, HW0, HW0 + 0.35, ease.cubicInOut));
    yaw = lerpYaw(yaw, YAW_BOX(), ez(t, HW1 - 0.45, HW1 + 0.1, ease.cubicInOut));
    return { p, yaw, walk: Math.min(1, 4 * u * (1 - u) * 1.6), ph: d, run: false };
  }
  return { p: HB, yaw: YAW_BOX(), walk: 0, ph: 0, run: false };
}
function poseH(t) {
  const s = posH(t);
  const w = s.walk > 0 ? walkParts(s.ph / (s.run ? 2.6 : 1.45) * Math.PI * 2, s.run ? 'run' : 'walk', s.walk) : {};
  const P_ = { pos: s.p, yaw: s.yaw, ...w, kneeL: w.kneeL ?? 4, kneeR: w.kneeR ?? 4 };
  P_.chest = [(w.chest?.[0] ?? 0) + 2 + breathe(t), w.chest?.[1] ?? 0, 0];
  let quiet = 'deducing', L = null, R = null, hp = 0, hy = 0, look = null;
  // the receiver at his ear until he reaches the cab
  const earK = 1 - ez(t, HW1 - 0.5, HW1 - 0.1);
  if (earK > 0) L = lerp3(restL, EAR, earK);
  // before the run: listening, looking about him; the turn of his head on "Then call them."
  if (t < RUN_GO) {
    hy = 30 * Math.sin(t * 0.7) * (1 - ez(t, SEE - 0.3, SEE + 0.2)) + 8 * Math.sin(t * 0.5);
    hp = -3;
    quiet = t < FEEL ? 'thinking' : 'deducing';
  }
  // the run: lean into each corner, arms pumping (the right; the left holds the receiver)
  if (s.run && t >= RUN_GO) {
    P_.roll = -16 * s.r.turn;
    P_.chest = [P_.chest[0] + 6, P_.chest[1], 0];
    hy = 22 * s.r.turn; hp = -4;
    quiet = 'deducing';
    // the cat at the second corner: a glance down at it
    if (s.r.k === 1) hy += 30 * bump(t, TURN[1] - 0.75, TURN[1] - 0.2, 0.15);
  }
  // pulling up: leaning back, then the breathing
  if (t >= DEC0 && t < HW0) {
    const bk = bump(t, DEC0, STOP_T + 0.4, 0.3);
    P_.chest = [P_.chest[0] - 10 * bk + 3 * Math.sin(t * 5.2) * ez(t, STOP_T, STOP_T + 0.3) * (1 - ez(t, CIRC, WAIT)), P_.chest[1], 0];
    quiet = t < FOUR ? 'surprised' : 'thinking';
    if (t >= CIRC - 0.1) quiet = 'deducing';
    hp = 4 * (1 - ez(t, FOUR, FOUR + 0.4));
  }
  // the cab: his eyes on it as it comes; the snort in his face; then on the box
  if (t >= TURNB1 - 0.3 && t < HW0) {
    look = add3(horse.nose(), [0, 0, 0]);
    if (t < CAB_IN + 0.6) look = [H_STOP[0] - 10, 1.4, H_STOP[2]];
    quiet = t < SNORT ? 'deducing' : 'bored';
  }
  if (t >= HW0 && t < TAKE0) { look = add3(BOX_ON_CAB, [0, 0.2, 0]); quiet = 'deducing'; }
  // the box: both hands in to it, lifted to his chest
  let boxK = 0;
  if (t >= HW1 - 0.25) {
    const reach = ez(t, HW1 - 0.25, TAKE1, ease.cubicInOut), lift = ez(t, TAKE1, LIFT1, ease.cubicInOut);
    const at = lift < 1 ? toRoot(add3(BOX_ON_CAB, [0, BOX[1] * 0.6, 0]), s.p, s.yaw) : HOLD;
    const ctr = lerp3(at, HOLD, lift);
    L = lerp3(L ?? restL, add3(ctr, [BOX[0] / 2 + 0.03, 0, 0]), reach);
    R = lerp3(restR, add3(ctr, [-BOX[0] / 2 - 0.03, 0, 0]), reach);
    P_.chest = [P_.chest[0] + 22 * reach * (1 - lift) + 6 * lift, P_.chest[1], 0];
    boxK = lift;
    look = add3(s.p, rotY(s.yaw, add3(ctr, [0, 0.05, 0])));
    quiet = 'deducing';
  }
  // the lid: the right hand takes it and throws it aside; then back under the box
  if (t >= LID0 - 0.25 && t < CARD0) {
    const k = bump(t, LID0 - 0.25, LID1 + 0.3, 0.2);
    R = lerp3(R, [-0.42, 1.45, 0.3], k * ez(t, LID0, LID1 + 0.05));
    R = lerp3(R, add3(HOLD, [0, BOX[1] + 0.03, 0]), k * (1 - ez(t, LID0, LID1 + 0.05)));
  }
  // the card: lifted out with the right hand, held up to read; into the coat on "Nothing."
  if (t >= CARD0 - 0.3) {
    const pick = ez(t, CARD0 - 0.3, CARD0, ease.cubicInOut), up = ez(t, CARD0, CARD1, ease.cubicInOut);
    const pk = ez(t, POCKET0, POCKET1, ease.cubicInOut), back = ez(t, POCKET1, POCKET1 + 0.35, ease.cubicInOut);
    let r = lerp3(add3(HOLD, [-BOX[0] / 2 - 0.03, 0, 0]), add3(HOLD, [-0.1, BOX[1], -0.02]), pick);
    r = lerp3(r, [-0.05, 1.44, 0.52], up);
    r = lerp3(r, [-0.2, 1.05, 0.13], pk);
    r = lerp3(r, add3(HOLD, [-BOX[0] / 2 - 0.03, 0, 0]), back);
    R = r;
  }
  // the head: on Iris in the box; up to the card; away for a moment; back down to her
  if (t >= LID1 && t < AWAY0) {
    look = add3(s.p, rotY(s.yaw, add3(HOLD, [0, 0.12, 0])));
    if (t >= CARD0 + 0.2 && t < POCKET0 + 0.1) look = add3(s.p, rotY(s.yaw, [-0.05, 1.44, 0.52]));
    quiet = t < CARD0 ? 'happy' : t < MOR_T - 0.3 ? 'deducing' : 'bored';
    if (t >= SAY - 0.3) quiet = 'thinking';
    // "Nothing.": eyes off to the side, deadpan
    const no = bump(t, NOTHING - 0.15, SAY - 0.1, 0.25);
    if (no > 0) { look = lerp3(look, add3(s.p, rotY(s.yaw, [-0.8, 1.62, 1.5])), no); if (t > NOTHING - 0.1 && t < SAY - 0.3) quiet = 'bored'; }
  }
  if (t >= AWAY0) {
    const aw = bump(t, AWAY0, AWAY1 + 0.25, 0.45);
    look = lerp3(add3(s.p, rotY(s.yaw, add3(HOLD, [0, 0.12, 0]))), add3(s.p, rotY(s.yaw, [1.4, 1.9, 1.2])), aw);
    quiet = 'shy';
    if (t >= THANKS - 0.2) quiet = 'shy';
  }
  if (look) { const [p_, y_] = lookAngles(add3(s.p, [0, 1.65, 0]), look, s.yaw); hp = t > AWAY0 ? Math.min(p_, 26) : p_; hy = clamp(y_, -75, 75); }
  P_.armL = L ? { ik: L, pole: [0.8, -0.6, -0.2] } : w.armL ?? { ik: restL, pole: [0.8, -0.3, -0.5] };
  P_.armR = R ? { ik: R, pole: [-0.8, -0.5, -0.3] } : w.armR ?? { ik: restR, pole: [-0.8, -0.3, -0.5] };
  P_.head = [hp + 5 * talkH.nod(t) + 2 * talkH.env(t), hy, 0];
  P_.expr = talkH.face(t, quiet);
  return { P: P_, s, boxK };
}

// ------------------------------------------------------------------ props in hand: the receiver, the box, the lid, the card
const gripR = () => wpos(HO.parts.armR.hand, [0, -0.07, 0.012]);
const gripL = () => wpos(HO.parts.armL.hand, [0, -0.07, 0.012]);
const LID_LAND = [0, 0, 0];
function placeProps(t, ph) {
  const s = ph.s;
  // the receiver: in his left hand, the mouth of it at his ear; gone into his pocket at the cab
  if (t < HW1 - 0.3) {
    const gp = gripL(), ear = headOf(HO, -0.02);
    const side = rotY(s.yaw, [0.11, 0, 0]);
    const d = nrm3(sub3(add3(ear, side), gp));
    const q_ = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d));
    receiver.matrix.compose(_v.set(...gp), q_, _s.set(1, 1, 1)); receiver.matrixWorldNeedsUpdate = true; receiver.visible = true; receiver.updateMatrixWorld(true);
  } else receiver.visible = false;
  // the box: on the cab's footboard; then between his hands
  const yawB = deg(t < TAKE1 ? cabState(t).yaw : s.yaw);
  let bp;
  if (t < TAKE1) bp = boxWorldOnCab();
  else {
    const mid = lerp3(gripL(), gripR(), 0.5);
    bp = add3(mid, [0, -BOX[1] * 0.6, 0]);
    if (t < LIFT1) bp = lerp3(BOX_ON_CAB, bp, ez(t, TAKE1, LIFT1, ease.cubicInOut));
  }
  const yb = t < TAKE1 ? yawB : lerp(deg(cabState(t).yaw), yawB, ez(t, TAKE1, LIFT1));
  placeAt(box.g, bp, [0, yb, 0]);
  box.g.visible = cabVisible(t) || t >= TAKE1;
  // the lid: shut on the box; then in his right hand; then flung down onto the road
  const lidOn = () => { box.g.updateMatrixWorld(true); const m = new THREE.Matrix4().multiplyMatrices(box.g.matrixWorld, new THREE.Matrix4().makeTranslation(0, BOX[1], 0)); return m; };
  if (t < LID0) { box.lid.matrix.copy(lidOn()); }
  else {
    const k = ramp(t, LID0, LID1);
    const from = add3(bp, [0, BOX[1], 0]);
    const hand = gripR();
    const fly = ease.quadIn(ramp(t, LID1, LID1 + 0.45));
    const p = lerp3(lerp3(from, hand, ease.cubicOut(k)), LID_LAND, fly);
    p[1] += 0.5 * Math.sin(Math.PI * fly) * 0.6;
    _e.set(fly * 2.2, yb + fly * 1.4, fly * 3.1); _q.setFromEuler(_e);
    box.lid.matrix.compose(_v.set(...p), _q, _s.set(1, 1, 1));
  }
  box.lid.matrixWorldNeedsUpdate = true; box.lid.visible = box.g.visible; box.lid.updateMatrixWorld(true);
  // the card: lying in the box beside her; then in his right hand, face to him; then gone into his coat
  if (t < CARD0) {
    box.g.updateMatrixWorld(true);
    const m = new THREE.Matrix4().multiplyMatrices(box.g.matrixWorld, new THREE.Matrix4().compose(_v.set(-0.105, 0.024, -0.02), _q.setFromEuler(_e.set(-Math.PI / 2, 0, 0.25)), _s.set(0.78, 0.78, 0.78)));
    box.card.matrix.copy(m); box.card.visible = box.g.visible;
  } else if (t < POCKET1 - 0.1) {
    const hp = gripR(), eye = headOf(HO, 0.02);
    const c = add3(hp, nrm3(sub3(eye, hp)), 0.03);
    const o = new THREE.Object3D(); o.position.set(...c); o.lookAt(...eye); o.updateMatrix();
    box.card.matrix.copy(o.matrix); box.card.visible = true;
  } else box.card.visible = false;
  box.card.matrixWorldNeedsUpdate = true; box.card.updateMatrixWorld(true);
}

// ------------------------------------------------------------------ Iris: the lens, the battery
const BATT = [[0, 9], [FEEL + 0.9, 8], [L2 + 0.45, 6], [L4 + 0.5, 5], [BAD - 0.25, 4], [CAME - 0.5, 2], [SAY + 0.12, 1], [DARK0 + 0.2, 0]];
const battAt = (t) => { let v = 9, t0 = 0; for (const [ti, b] of BATT) if (t >= ti) { v = b; t0 = ti; } return [v, t0]; };
function lensState(t) {
  // flicker on; on, the ring breathing; dimmer as the battery falls; dark
  const fl = t < ON0 ? 0 : t < ON0 + 0.35 ? (Math.sin((t - ON0) * 70) > -0.2 ? 0.6 : 0.1) : 1;
  const [b] = battAt(t);
  let glow = fl * (0.45 + 0.055 * b);
  if (t >= SAY) glow *= 0.75 + 0.15 * Math.sin(t * 9);
  glow *= 1 - ez(t, DARK0, DARK1);
  const k = 0.45 + 0.1 * Math.sin(t * 1.7) + 0.35 * bump(t, CAME - 0.2, TE('came') + 0.5, 0.2) - 0.3 * ez(t, DARK0, DARK1);
  return [clamp(k, 0, 1), glow, b <= 4 ? 0.7 : b <= 6 ? 0.25 : 0];
}
const LENS = () => box.lens.world();

// ------------------------------------------------------------------ camera
const ev = (v, t) => (typeof v === 'function' ? v(t) : v);
const S_ = ease.sineInOut;
const BOXL = (l) => (t) => { box.g.updateMatrixWorld(true); return box.g.localToWorld(_v.set(...l)).toArray(); };
const INSIDE = [{ eye: BOXL([-0.165, 0.205, -0.125]), look: BOXL([0.03, 0.03, 0.02]), fov: 82, ap: 0.5 }, { eye: BOXL([-0.16, 0.2, -0.118]), look: BOXL([0.03, 0.03, 0.02]), fov: 78, ap: 0.5 }];
const insideShots = [];   // filled below: the inside-the-box shots, for the grade
const HEADW = (p, yaw, l) => add3(p, rotY(yaw, l));
const runLook = (t) => add3(runState(t).p, [0, 1.15, 0]);
const cornerEye = (k, l) => add3(rotY(ROT[k], l), [0, 0, 0]);
const HB_ = () => posH(TAKE1).p;
const SHOTS = [
  // black; a crack of light; her lens flickers on in the box. "Holmes. Someone took me."
  [0, ...INSIDE, 'in'],
  // the cab in the fog, no driver; pulling back to the horse walking on its own
  [TE('took') + 0.3, { eye: (t) => add3(cabState(t).p, [2.0, 1.55, 1.4]), look: (t) => add3(cabState(t).p, [0, 1.15, 0.85]), fov: 38, ap: 0.6 },
    { eye: (t) => add3(cabState(t).p, [3.9, 2.1, 4.6]), look: (t) => add3(cabState(t).p, [0, 1.3, 1.7]), fov: 46, ap: 0.4 }],
  // Holmes under a lamp, the receiver at his ear
  [TE('narr') + 0.2, { eye: HEADW(P_START, YAW_START, [-1.3, 1.5, 3.2]), look: add3(P_START, [0, 1.25, 0]), fov: 44, ap: 0.4 }, { eye: HEADW(P_START, YAW_START, [-1.2, 1.5, 2.9]), look: add3(P_START, [0, 1.3, 0]), fov: 42, ap: 0.4 }],
  [SEE - 0.15, { eye: HEADW(P_START, YAW_START, [-0.55, 1.63, 1.45]), look: add3(P_START, [0, 1.6, 0]), fov: 36, ap: 1.0 }, { eye: HEADW(P_START, YAW_START, [-0.5, 1.63, 1.36]), look: add3(P_START, [0, 1.6, 0]), fov: 35, ap: 1.0 }],
  [FEEL - 0.12, ...INSIDE, 'in'],
  [CALL - 0.15, { eye: HEADW(P_START, YAW_START, [-0.55, 1.63, 1.45]), look: add3(P_START, [0, 1.6, 0]), fov: 36, ap: 1.0 }, { eye: HEADW(P_START, YAW_START, [-0.52, 1.63, 1.4]), look: add3(P_START, [0, 1.55, 0]), fov: 36, ap: 1.0 }],
  // the corners: each from the far pavement corner, panning with him as he comes round
  [RUN_GO + 0.3, { eye: cornerEye(0, [2.3, 1.35, 2.5]), look: runLook, fov: 50, ap: 0.3 }, { eye: cornerEye(0, [2.2, 1.35, 2.35]), look: runLook, fov: 50, ap: 0.3 }],
  [CUTR[0], { eye: cornerEye(1, [2.4, 1.15, 2.6]), look: runLook, fov: 50, ap: 0.3 }, { eye: cornerEye(1, [2.3, 1.15, 2.45]), look: runLook, fov: 50, ap: 0.3 }],
  [CUTR[1], { eye: cornerEye(2, [2.4, 1.45, 3.0]), look: runLook, fov: 48, ap: 0.3 }, { eye: cornerEye(2, [2.3, 1.45, 2.85]), look: runLook, fov: 48, ap: 0.3 }],
  // the last corner: he comes round toward us and stops dead
  [CUTR[2], { eye: add3(H_STOP, [5.0, 1.55, 0.9]), look: runLook, fov: 46, ap: 0.4 }, { eye: add3(H_STOP, [4.8, 1.55, 0.85]), look: (t) => add3(runState(t).p, [0, 1.35, 0]), fov: 44, ap: 0.4 }],
  // "That's four lefts."
  [FOUR - 0.15, { eye: add3(H_STOP, [1.45, 1.63, 0.45]), look: add3(H_STOP, [0, 1.6, 0]), fov: 36, ap: 1.0 }, { eye: add3(H_STOP, [1.38, 1.63, 0.43]), look: add3(H_STOP, [0, 1.6, 0]), fov: 35, ap: 1.0 }],
  [BAD - 0.12, ...INSIDE, 'in'],
  // "He's not running away. He's going in circles.": he turns round slowly
  [CIRC - 0.15, { eye: add3(H_STOP, [0.6, 1.5, 3.3]), look: add3(H_STOP, [0, 1.3, 0]), fov: 40, ap: 0.6 }, { eye: add3(H_STOP, [0.55, 1.5, 3.1]), look: add3(H_STOP, [-0.05, 1.32, 0]), fov: 39, ap: 0.6 }],
  // "He's waiting for me.": over his shoulder down the street; the cab comes out of the fog
  [WAIT - 0.15, { eye: add3(H_STOP, [1.3, 1.62, 0.75]), look: add3(H_STOP, [-8, 1.3, 0]), fov: 44, ap: 0.3 }, { eye: add3(H_STOP, [1.2, 1.6, 0.72]), look: add3(H_STOP, [-8, 1.3, 0]), fov: 43, ap: 0.3 }],
  // side on: the horse walks up and stops with its nose in his face; the snort
  [CAB_STOP - 1.15, { eye: add3(H_STOP, [-0.75, 1.3, -3.3]), look: add3(H_STOP, [-0.45, 1.55, 0.1]), fov: 44, ap: 0.5 }, { eye: add3(H_STOP, [-0.72, 1.3, -3.15]), look: add3(H_STOP, [-0.43, 1.57, 0.1]), fov: 43, ap: 0.5 }],
  // he walks round the horse to the cab; takes the box down; the lid off
  [HW0 + 0.35, { eye: add3(H_STOP, [-1.3, 1.7, 6.2]), look: add3(H_STOP, [-2.3, 1.2, 0.5]), fov: 46, ap: 0.4 }, { eye: add3(H_STOP, [-1.5, 1.7, 6.0]), look: add3(H_STOP, [-2.8, 1.2, 0.6]), fov: 46, ap: 0.4 }],
  [HW1 - 0.15, { eye: add3(HB, [2.4, 1.45, -0.38]), look: add3(HB, [-0.25, 1.3, -0.3]), fov: 42, ap: 0.5 }, { eye: add3(HB, [2.3, 1.45, -0.38]), look: add3(HB, [-0.25, 1.32, -0.3]), fov: 41, ap: 0.5 }],
  // "You came.": the lens from above, in his hands
  [CAME - 0.3, { eye: BOXL([0.0, 0.66, 0.16]), look: BOXL([-0.03, 0.02, 0.0]), fov: 40, ap: 0.8 }, { eye: BOXL([0.0, 0.62, 0.15]), look: BOXL([-0.03, 0.02, 0.0]), fov: 39, ap: 0.8 }],
  // the card, in his hand
  [CARD1 - 0.05, { eye: (t) => { const c = wpos(box.card), e = headOf(HO, 0.02); return add3(add3(c, nrm3(sub3(e, c)), 0.36), rotY(posH(t).yaw, [-0.11, 0.02, 0])); }, look: () => wpos(box.card), fov: 52, ap: 1.0 },
    { eye: (t) => { const c = wpos(box.card), e = headOf(HO, 0.02); return add3(add3(c, nrm3(sub3(e, c)), 0.33), rotY(posH(t).yaw, [-0.1, 0.02, 0])); }, look: () => wpos(box.card), fov: 50, ap: 1.0 }],
  // "What does it say?" / "Nothing.": his face
  [WHAT - 0.15, { eye: () => HEADW(HB_(), YAW_BOX(), [0.45, 1.72, 1.55]), look: () => add3(HB_(), [0, 1.62, 0]), fov: 38, ap: 0.8 }, { eye: () => HEADW(HB_(), YAW_BOX(), [0.43, 1.72, 1.47]), look: () => add3(HB_(), [0, 1.62, 0]), fov: 37, ap: 0.8 }],
  // "Battery: 1%. Holmes. Say thank you.": the lens, fading
  [SAY - 0.12, { eye: BOXL([0.03, 0.62, 0.3]), look: BOXL([0.04, 0.02, 0.02]), fov: 32, ap: 1.0 }, { eye: BOXL([0.03, 0.58, 0.28]), look: BOXL([0.04, 0.02, 0.02]), fov: 31, ap: 1.0 }],
  // low across the box: the lens in front, him above; he looks away; she goes dark; "...Thank you, Iris."
  [TE('say') + 0.15, { eye: () => HEADW(HB_(), YAW_BOX(), [-0.34, 1.36, 1.4]), look: () => HEADW(HB_(), YAW_BOX(), [0, 1.56, 0.05]), fov: 44, ap: 0.8 }, { eye: () => HEADW(HB_(), YAW_BOX(), [-0.32, 1.36, 1.3]), look: () => HEADW(HB_(), YAW_BOX(), [0, 1.57, 0.05]), fov: 43, ap: 0.8 }],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A_, B_, tB], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  if (tB === 'in') insideShots.push([t0, t1]);
  camKeys.push({ t: t0, ...A_, stop: true });
  camKeys.push({ t: ((typeof tB === 'number') ? tB : t1) - 0.002, ...B_, ease: S_ });
});
const isInside = (t) => insideShots.some(([a, b]) => t >= a && t < b);
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]], shakes: [[SNORT, 0.004, 0.25]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 700);

// ------------------------------------------------------------------ light & grade
const G = {
  fog: { bloom: 0.55, thr: 0.78, expo: 1.25, sat: 1.0, con: 1.08, vig: 0.42, lift: [0.0, 0.01, 0.03], gain: [0.97, 1.0, 1.06], fade: 0, fadeCol: [0, 0, 0] },
};
function gradeFor(t) {
  let g = G.fog;
  if (isInside(t)) g = { ...g, expo: 0.42, vig: 0.8, bloom: 0.7, thr: 0.7, sat: 0.95, con: 1.15 };
  if (t < ON0 + 0.05) g = { ...g, fade: 1 - 0.85 * ez(t, ON0 - 0.1, ON0 + 0.05), fadeCol: [0, 0, 0] };
  if (t >= FADE0) g = { ...g, fade: ez(t, FADE0, DUR - 0.05), fadeCol: [0, 0, 0] };
  return g;
}

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = isInsideNow ? 0.008 : 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
let isInsideNow = false;
function seek(t) {
  isInsideNow = isInside(t);
  placeCab(t);
  const ph = poseH(t);
  applyPose(HO, ph.P);
  HO.root.visible = t >= TE('narr') - 0.2;
  placeProps(t, ph);
  const [rk, rg, warn] = lensState(t);
  box.lens.at(rk, rg, warn);
  box.crack.visible = t >= ON0 - 0.1 && t < LID0;
  // the cat: across the road ahead of him at the second corner
  { const u = ramp(t, TURN[1] - 0.85, TURN[1] - 0.3); cat.g.visible = t > TURN[1] - 0.9 && t < TURN[1] - 0.25 && !isInsideNow;
    const a = add3(rotY(ROT[1], [-3.4, 0, -3.6]), [0, RY, 0]), b = add3(rotY(ROT[1], [2.6, 0, -2.4]), [0, RY, 0]);
    cat.g.position.set(...lerp3(a, b, u)); cat.g.rotation.y = deg(yawTo(a, b)); cat.pose(u * 6); }
  // ---- camera
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  rain.at(t, cs.look, ez(t, RAIN0, RAIN0 + 1.5) + 0.0, 4);
  // ---- light: the nearest gas lamps, the cab's lamps, her glow
  env.update(t, [[-1e6, 'fog'], [1e6, 'fog']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 2.5, 12), sunDir: [0.3, 0.8, 0.4] });
  prac.begin();
  const near = street.LAMPS.map((L) => [L, Math.hypot(L[0] - cs.look[0], L[2] - cs.look[2])]).sort((a, b) => a[1] - b[1]).slice(0, 5);
  for (const [L] of near) prac.put(L, '#ffcf88', 0.9, 9, 1.6);
  if (cab.g.visible && !isInsideNow && !(t > HW1 - 0.2 && t < CAME)) for (const l of cab.lampsW) prac.put(wpos(cab.body, l), '#ffe0a0', 0.35, 3, 1.6);
  if (horse.root.visible && t > CAB_IN) prac.put(add3(horse.nose(), [1.2, 0.9, -1.0]), '#ffcf88', 0.55, 4, 1.6);
  const lw = LENS();
  if (box.g.visible) prac.put(add3(lw, [0, t > LID0 ? 0.3 : 0.1, 0]), '#6ff4ff', (isInsideNow ? 0.03 : t > LID0 ? (t > CARD1 - 0.1 && t < WHAT - 0.15 ? 0.1 : t > SAY ? 0.9 : 0.32) : 0.12) * rg, isInsideNow ? 0.3 : t > LID0 ? 1.3 : 0.9, 2);
  if (isInsideNow && t >= ON0 - 0.1) prac.put(BOXL([0, 0.23, 0])(t), '#ffd8a0', 0.06, 0.45, 2);
  prac.end();
  setRim(camera, [-0.4, 0.5, 0.75], '#bcd0ff', 0.6);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
}
// worked out once: the box's place on the cab at rest, where the lid lands
{
  placeCab(CAB_STOP + 1);
  BOX_ON_CAB = boxWorldOnCab();
  LID_LAND.splice(0, 3, ...add3(HB, rotY(YAW_BOX(), [-0.75, 0.02 - RY + RY, 0.35])));
  LID_LAND[1] = RY + 0.02;
}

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

// ---- type
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', NAVY = '#0e1424';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const SERIES = 'HOLMES vs. THE MACHINE';
const SUB = 'ROUND 5  ·  TAKEN';
const topHidden = (t) => t < TOPIN;
function drawTop(t) {
  if (topHidden(t)) return;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.14);
  gr.addColorStop(0, 'rgba(6,8,14,0.8)'); gr.addColorStop(0.6, 'rgba(6,8,14,0.38)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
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
  digit('3', Y, x, H * 0.04, Math.min(spring(t, TOPIN, { freq: 3.4, damp: 0.45 }), 1.25)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
  digit('3', CY, x - GAP, H * 0.04, Math.min(spring(t, TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.25)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = CY; g.fillText(b, x, H * 0.04);
  g.letterSpacing = '0px'; g.textAlign = 'center';
  // the second row: the round; then a third name slides in, in red
  const mk = ease.cubicOut(ramp(t, MOR_T, MOR_T + 0.45)), A0 = g.globalAlpha;
  g.globalAlpha = A0 * (1 - mk);
  g.fillStyle = 'rgba(255,255,255,0.82)'; g.font = font(600, 24); spaced(SUB, W / 2, H * 0.064, 4);
  g.globalAlpha = A0;
  if (t >= MOR_T) {
    g.font = font(800, 34); g.letterSpacing = `${4 * SCALE}px`;
    const m = 'MORIARTY', wm = g.measureText(m).width;
    const y2 = H * 0.077, xs = W / 2 - (wm + BOX_ + GAP) / 2 + (1 - mk) * W * 0.6;
    g.textAlign = 'left'; g.fillStyle = RED; g.fillText(m, xs, y2);
    g.letterSpacing = '0px';
    digit('1', RED, xs + wm, y2, Math.min(spring(t, MOR_T + 0.35, { freq: 3.4, damp: 0.45 }), 1.25), '#ffffff');
  }
  g.restore();
}

// captions: who is talking (a pill), then up to four words
const HOT = /^(took|stole|dying|see|turn|call|left|four|bad|circles|waiting|came|say|nothing|1|thank)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', "holmes's": "Holmes's", iris: 'Iris', ai: 'AI', i: 'I', "i'm": "I'm", moriarty: 'Moriarty' };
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
const disp = (raw) => { const m = raw.match(/^(\.*)(.*?)([.,:?!%]*)$/); const b = m[2].toLowerCase(); const p = PROPER[b]; return m[1] + (p ?? b) + m[3]; };
const bare = (raw) => raw.toLowerCase().replace(/[^a-z'0-9]/g, '').replace(/'s$/, '');
const CAP_Y = () => H * 0.8;
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'] };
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
  const tint = L.who === 'iris' ? '#d8fcff' : '#ffffff';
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

// ---- the battery: a small readout at the left, under the bar; it drops, it turns red, it goes to 0%
const BAT_R = () => [36 * SCALE, H * 0.105, 36 * SCALE + 250 * SCALE, H * 0.105 + 64 * SCALE];
function drawBattery(t, measure = false) {
  if (t < ON0 + 0.4 || t >= FADE0 + 0.2 || (t >= HOOK0 - 0.1 && t < HOOK1)) return null;
  const [b, t0] = battAt(t);
  const r = BAT_R();
  if (measure) return r;
  const col = b <= 2 ? RED : b <= 4 ? '#ff9a4a' : CY;
  const pop = Math.min(spring(t, t0 + 0.001, { freq: 3.4, damp: 0.45 }), 1.25);
  const k = ease.cubicOut(ramp(t, ON0 + 0.4, ON0 + 0.8));
  const blink = b <= 2 && Math.floor(t * 3) % 2 === 0;
  g.save(); g.globalAlpha = k;
  g.fillStyle = 'rgba(4,10,16,0.78)'; g.beginPath(); g.roundRect(r[0], r[1], r[2] - r[0], r[3] - r[1], 16 * SCALE); g.fill();
  g.strokeStyle = col; g.lineWidth = 2.5 * SCALE; g.stroke();
  g.font = font(800, 22); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = col;
  spaced('IRIS', r[0] + 18 * SCALE, (r[1] + r[3]) / 2 + 1 * SCALE, 3);
  // the cell
  const cx = r[0] + 92 * SCALE, cy = (r[1] + r[3]) / 2, cw = 64 * SCALE, ch = 28 * SCALE;
  g.strokeStyle = col; g.lineWidth = 3 * SCALE; g.beginPath(); g.roundRect(cx, cy - ch / 2, cw, ch, 5 * SCALE); g.stroke();
  g.fillStyle = col; g.fillRect(cx + cw + 2 * SCALE, cy - 6 * SCALE, 5 * SCALE, 12 * SCALE);
  if (!blink) g.fillRect(cx + 4 * SCALE, cy - ch / 2 + 4 * SCALE, Math.max(2 * SCALE, (cw - 8 * SCALE) * b / 10), ch - 8 * SCALE);
  g.save(); g.translate(r[2] - 46 * SCALE, cy); g.scale(pop, pop);
  g.font = font(800, 32); g.textAlign = 'center'; g.fillStyle = b <= 2 ? RED : '#ffffff'; g.fillText(`${b}%`, 0, 2 * SCALE);
  g.restore();
  g.restore();
  return r;
}

// ---- the route: a small map at the right; one leg drawn per call; four lefts close a square
const MAP = () => { const s = 150 * SCALE; return [36 * SCALE, H * 0.105 + 80 * SCALE, 36 * SCALE + s, H * 0.105 + 80 * SCALE + s]; };
const LEGS = [[[1, 0.55], [1, 0]], [[1, 0], [0, 0]], [[0, 0], [0, 1]], [[0, 1], [1, 1]], [[1, 1], [1, 0.55]]];
const LEG_T = [[RUN_GO, TURN[0]], [TURN[0], TURN[1]], [TURN[1], TURN[2]], [TURN[2], TURN[3]], [TURN[3], STOP_T - 0.3]];
const MAP_OUT = TE('circles') + 0.6;
function drawRoute(t, measure = false) {
  if (t < RUN_GO + 0.3 || t >= MAP_OUT + 0.3 || isInside(t)) return null;
  const r = MAP();
  if (measure) return r;
  const k = ease.cubicOut(ramp(t, RUN_GO + 0.3, RUN_GO + 0.6)) * (1 - ez(t, MAP_OUT, MAP_OUT + 0.3));
  const done = t >= STOP_T - 0.3;
  const flash = done ? 0.5 + 0.5 * Math.cos((t - STOP_T + 0.3) * 9) * Math.exp(-(t - STOP_T + 0.3) * 1.6) : 0;
  g.save(); g.globalAlpha = k;
  g.fillStyle = 'rgba(4,10,16,0.72)'; g.beginPath(); g.roundRect(r[0], r[1], r[2] - r[0], r[3] - r[1], 18 * SCALE); g.fill();
  g.strokeStyle = done ? Y : CY; g.lineWidth = 2.5 * SCALE; g.stroke();
  const pad = 34 * SCALE, X = (u) => r[0] + pad + u * (r[2] - r[0] - 2 * pad), Yy = (v) => r[1] + pad + v * (r[3] - r[1] - 2 * pad);
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = done ? Y : '#ffffff'; g.lineWidth = (6 + 4 * flash) * SCALE;
  if (done) { g.shadowColor = Y; g.shadowBlur = 18 * SCALE * (0.5 + flash); }
  g.beginPath();
  let head = null;
  LEGS.forEach(([a, b], i) => {
    const u = ease.sineInOut(ramp(t, LEG_T[i][0], LEG_T[i][1]));
    if (u <= 0) return;
    const e = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    g.moveTo(X(a[0]), Yy(a[1])); g.lineTo(X(e[0]), Yy(e[1]));
    head = e;
  });
  g.stroke(); g.shadowColor = 'transparent';
  // the corners where she said "Left", numbered by a small tick
  for (let i = 0; i < 4; i++) if (t >= TURN[i]) { const c = LEGS[i][1]; g.fillStyle = Y; g.beginPath(); g.arc(X(c[0]), Yy(c[1]), 7 * SCALE, 0, 7); g.fill(); }
  if (head && !done) { g.fillStyle = CY; g.beginPath(); g.arc(X(head[0]), Yy(head[1]), 9 * SCALE, 0, 7); g.fill(); }
  g.restore();
  return r;
}

// ---- the hook: the question over the cab in the fog
const HOOK_Q = [['Can he find her', null], ['before it hits 0%?', '0%?']];
const HOOK0 = NARR + 0.5, HOOK1 = TE('narr') + 0.2;
function drawHook(t, measure = false) {
  const R_ = [];
  if (t < HOOK0 || t >= HOOK1) return R_;
  const k = Math.min(spring(t, HOOK0, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, HOOK1 - 0.2, HOOK1));
  g.save(); g.font = font(800, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  HOOK_Q.forEach(([line, hot], i) => {
    const y = H * (0.1 + i * 0.054);
    const w = g.measureText(line).width;
    R_.push([W / 2 - w / 2 - 10 * SCALE, y - 50 * SCALE, W / 2 + w / 2 + 10 * SCALE, y + 50 * SCALE]);
    if (measure) return;
    g.save(); g.translate(W / 2, y); g.scale(Math.max(k, 0.001), Math.max(k, 0.001));
    g.strokeStyle = 'rgba(6,8,12,0.95)'; g.lineWidth = 14 * SCALE; g.strokeText(line, 0, 0);
    if (!hot) { g.fillStyle = '#ffffff'; g.fillText(line, 0, 0); } else {
      const words = line.split(' '); let xx = -w / 2; g.textAlign = 'left';
      for (const wd of words) { g.fillStyle = wd === hot ? RED : '#ffffff'; g.fillText(wd, xx, 0); xx += g.measureText(wd + ' ').width; }
    }
    g.restore();
  });
  g.restore();
  return R_;
}

// ---- motion blur where things move (never across a cut)
const _p = new THREE.Vector3(), _r = new THREE.Vector3();
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look];
    if (HO.root.visible) ps.push(headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), wpos(HO.parts.pelvis), wpos(HO.parts.legL.ankle), wpos(HO.parts.legR.ankle));
    if (horse.root.visible) ps.push(horse.nose(), wpos(horse.root, [0, 0.4, 0.6]), wpos(horse.root, [0, 0.4, -0.6]));
    if (box.lid.visible) ps.push(wpos(box.lid));
    if (cat.g.visible) ps.push(wpos(cat.g));
    const d = Math.max(0.3, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(proj);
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
  g.drawImage(renderer.domElement, 0, 0, W, H);
  seek(t);
  const fadeK = t >= FADE0 ? 1 - ez(t, FADE0, FADE0 + 0.3) : 1;
  g.save(); g.globalAlpha = fadeK;
  drawHook(t); drawBattery(t); drawRoute(t);
  drawTop(t); drawCaption(t);
  g.restore();
}

// ---- the face rule: no caption, readout or banner over a face. faceCheck(t) lists every overlap.
function faceBox(c, cam = camera) {
  if (!c.root.visible) return null;
  const ctr = headOf(c, 0.1);
  if (Math.hypot(ctr[0] - cam.position.x, ctr[1] - cam.position.y, ctr[2] - cam.position.z) > 30) return null;
  _p.set(...ctr).project(cam);
  if (_p.z > 1 || _p.z < -1) return null;
  const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2;
  _r.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(0.13).add(new THREE.Vector3(...ctr)).project(cam);
  const r = Math.abs((_r.x + 1) * W / 2 - x);
  if (x + r < 0 || x - r > W || y + 0.3 * r < 0 || y - r > H) return null;
  return [x - r * 1.1, y - r * 1.35, x + r * 1.1, y + r * 1.6];
}
function textRects(t) {
  const R = [];
  seek(t);
  g.font = font(800, 34); let w = g.measureText(SERIES).width + 270 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.04 + 24 * SCALE]]);
  g.font = font(600, 24); w = g.measureText(SUB).width + 120 * SCALE;
  if (!topHidden(t)) R.push(['sub', [W / 2 - w / 2, H * 0.064 - 20 * SCALE, W / 2 + w / 2, H * 0.077 + 30 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  const bt = drawBattery(t, true); if (bt) R.push(['battery', bt]);
  const rt = drawRoute(t, true); if (rt) R.push(['route', rt]);
  drawHook(t, true).forEach((r) => R.push(['hook', r]));
  return R;
}
function faceCheck(t) {
  const hits = [];
  const ov = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
  const R = textRects(t);
  seek(t);
  FACES.forEach((c, i) => {
    const f = faceBox(c, camera); if (!f) return;
    for (const [rn, r] of R) if (ov(f, r)) hits.push(NAMES[i] + ' under ' + rn);
  });
  return hits;
}

// ---- the thumbnail: the cab in the fog, the box on its footboard
function thumb() {
  const t = SNORT + 0.22;
  renderView(t, 1);
  g.drawImage(renderer.domElement, 0, 0, W, H);
  seek(t);
  const gr = g.createLinearGradient(0, 0, 0, H * 0.3); gr.addColorStop(0, 'rgba(6,8,14,0.92)'); gr.addColorStop(0.7, 'rgba(6,8,14,0.6)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.3);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = font(800, 150); g.strokeStyle = '#06080c'; g.lineWidth = 18 * SCALE;
  g.strokeText('HOLMES', W / 2, H * 0.07); g.fillStyle = Y; g.fillText('HOLMES', W / 2, H * 0.07);
  g.font = font(800, 70); g.strokeText('vs.', W / 2, H * 0.135); g.fillStyle = '#ffffff'; g.fillText('vs.', W / 2, H * 0.135);
  g.font = font(800, 150); g.strokeText('THE AI', W / 2, H * 0.2); g.fillStyle = CY; g.fillText('THE AI', W / 2, H * 0.2);
  g.restore();
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 76); g.lineJoin = 'round'; g.strokeStyle = '#06080c'; g.lineWidth = 16 * SCALE;
  for (const [k, s_] of ['SOMEONE TOOK HIS AI.', '9% BATTERY LEFT.'].entries()) { g.strokeText(s_, W / 2, H * 0.86 + k * 92 * SCALE); g.fillStyle = k === 1 ? RED : '#ffffff'; g.fillText(s_, W / 2, H * 0.86 + k * 92 * SCALE); }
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
  cues: { ON0, TOPIN, RUN_GO, TURN, CUTR, STOP_T, TURNB0, TURNB1, CAB_IN, CAB_STOP, SNORT, HW0, HW1, TAKE0, TAKE1, LIFT1, LID0, LID1,
    CARD0, CARD1, MOR_T, POCKET0, POCKET1, RAIN0, DARK0, DARK1, FADE0, DUR, CUTS, BATT, HOOK0,
    IRIS: tl.chunks.filter((c) => c.who === "iris").map((c) => [c.start, c.end]), INSIDE: insideShots, CAT: TURN[1] - 0.85 },
};
window.__dbg = { seek, HO, horse, cab, box, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, faceCheck, faceBox, runState, posH, cabState, P_START, H_STOP, HB, BOX_ON_CAB: () => BOX_ON_CAB, CAB_END, HORSE_END };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
