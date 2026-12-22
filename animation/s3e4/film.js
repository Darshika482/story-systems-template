// HOLMES vs. THE MACHINE, round 4: Two Sherlocks.
// Every frame is seek(t), a pure function of time. 221B Baker Street on a wet morning. Cold open: two identical
// Sherlock Holmeses in the sitting room point at each other: "He's the fake." One of them is Sherlock Holmes; his AI has
// to choose. Freeze: which one is the real Sherlock? Rewind ten minutes: Iris waits alone on her stand on the mantel.
// A knock; Holmes comes in, neat, his shoes shining: "Good morning, Iris. Thank you for waiting." Face: match. He goes
// straight to the desk for the file marked M. The door bangs open: a second Holmes, mud from the docks on his boots.
// "Put that down." "He's the fake." Both scan 100%. "Then stop scanning." Iris asks the one question: what do you say
// when someone helps you? "Thank you, of course." "...Took you long enough." "That's him." The fake bolts; the real one
// hooks his ankle with his cane without looking; the mask comes off on the rug: the man with the moustache from the
// docks. "Not bad, Iris." "Say the other word." "No." A knock: a third Sherlock Holmes in the doorway. "Oh, come on."
// The film loops to "He's the fake."
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow moves only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, poseBlend, walkParts } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildCane } from '../s2e3/lib/sets3.js';
import { buildRoom, buildIrisStand, buildFile, buildPapers, addMud, addShine, addWet,
  ROOM_X, BACK, DOOR_Z0, DOOR_Z1, IRIS_P, DESK, DRAWER_Z, FIRE_X, MANTEL_Y } from './lib/sets_221b.js';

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
PRESETS.parlor = { ...PRESETS.overcast, top: C_('#3a3a40'), hor: C_('#5a5a60'), sun: C_('#dfe6f0'), sunI: 0.55, hemiS: C_('#ffe8cc'), hemiG: C_('#5a4030'), hemiI: 1.05, fog: C_('#2a2420'), fogN: 30, fogF: 120, night: 0, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false;
const room = buildRoom(scene);
const stand = buildIrisStand(scene);

// ------------------------------------------------------------------ cast: three Holmeses, one of them a man in a mask
const mk = () => { const h = buildHolmesCast(); scene.add(h.root); h.parts.pipe.visible = false; h.parts.magnifier.visible = false; return h; };
const A = mk(), B = mk(), C3 = mk();
addShine(A); addMud(B); addMud(C3); addWet(C3);
// under the fake's face: the man with the moustache from the docks. His head rides inside A's head joint, hidden until
// the mask comes off; the mask and the deerstalker are copies of A's head that lie on the rug.
const MAN = buildPerson({ name: 'man', h: 1.0, skin: '#d0b090', hair: '#1a1414', hairStyle: 'short', mustache: true, browColor: '#1a1414', style: 'coat' });
Object.assign(MAN.exprs, { grim: { eye: [4.0, 3.0], brow: [14, 6, 14, 6], mouth: 'flat' } });
const AKIDS = [...A.parts.headJ.children], AVIS = AKIDS.map((k) => k.visible);
const MANHEAD = MAN.parts.headJ; MANHEAD.parent.remove(MANHEAD); A.parts.headJ.add(MANHEAD);
MANHEAD.position.set(0, 0.004, 0); MANHEAD.rotation.set(0, 0, 0); MAN.parts.hat.visible = false;
const mask = new THREE.Group(); scene.add(mask);
AKIDS.forEach((k, i) => { if (k !== A.parts.hat && AVIS[i]) mask.add(k.clone(true)); });
mask.matrixAutoUpdate = false;
const hatProp = A.parts.hat.clone(true); scene.add(hatProp); hatProp.matrixAutoUpdate = false;
const FACES = [A, B, C3];
const NAMES = ['holmesA', 'holmesB', 'holmesC'];
patchRim(scene);
const prac = new Practicals(scene, 9);

// props
const cane = buildCane(scene); cane.matrixAutoUpdate = false;
const caneC = buildCane(scene); caneC.matrixAutoUpdate = false;
const file = buildFile(scene); file.matrixAutoUpdate = false;
const papers = buildPapers(scene, 9); papers.forEach((p) => { p.matrixAutoUpdate = false; });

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
const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
function placeAlong(obj, from, to, sy = 1) {
  _d.set(...sub3(to, from)).normalize(); _q.setFromUnitVectors(_up, _d);
  obj.matrix.compose(_v.set(...from), _q, _s.set(1, sy, 1)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true);
}
const breathe = (t, k = 1) => 1.5 * Math.sin(t * 2.1) * k;
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const speaking = (t, who) => tl.chunks.find((c) => c.who === who && t >= c.start && t <= c.end);
const rotY = (yaw, l) => { const a = deg(yaw); return [l[0] * Math.cos(a) + l[2] * Math.sin(a), l[1], -l[0] * Math.sin(a) + l[2] * Math.cos(a)]; };
// a world point in a character's root space (root at pos, turned by yaw, then pitched forward by pitch: 'YXZ')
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
const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------------------------ beat times (story time = the room's own clock)
const MORNING = T('morning'), MATCH = T('match'), PUTDOWN = T('putdown'), FAKE1 = T('fake1'), BOTHHIM = T('bothhim');
const STOP = T('stop'), SAY = T('say'), THANKS = T('thanks'), TOOK = T('took'), HIM = T('him'), NOTBAD = T('notbad');
const WORD = T('word'), NO = T('no'), COME = T('come');
const INTRO = MORNING - 2.0;
const KNOCK1 = INTRO + 0.3, DOOR1 = INTRO + 0.62, AIN0 = INTRO + 0.75, AIN1 = MORNING - 0.12;
const AW0 = TE('match') + 0.25, AW1 = AW0 + 2.35;                   // to the desk
const DR0 = AW1 + 0.06, DR1 = DR0 + 0.3, LIFT0 = DR1 + 0.04;        // the drawer; the file
const BANG = PUTDOWN - 0.4;
const ATURN0 = BANG + 0.22, AM0 = TE('putdown') - 0.05, AM1 = FAKE1 - 0.12;
const BM1 = FAKE1 - 0.15;
const HOFF_A = TE('stop') + 0.3, HOFF_B = TE('stop') + 0.6, NARROW = TE('stop') + 0.95;
const BOLT = TE('him') + 0.15;
const RUN_V = 3.0, RUN_A = 0.25;
const SC = WT('notbad', 'iris');
const KNOCK2 = TE('no') + 0.4, DOOR2 = KNOCK2 + 0.6;
// the cold open: the standoff in real time from "He's the fake", a freeze, a rewind ten minutes
const OFF = FAKE1 - T('fake0');
const FREEZE = TE('fake0') + 0.3, FROZEN = FREEZE + OFF;
const REWIND = TE('narr') + 0.2;
function storyT(t) {
  if (t < FREEZE) return t + OFF;
  if (t < REWIND) return FROZEN;
  if (t < INTRO) return lerp(FROZEN, INTRO, ease.quadIn(ramp(t, REWIND, INTRO - 0.04)));
  return t;
}

// ------------------------------------------------------------------ places
const AL = [-4.45, 0, 1.02], AP1 = [-1.6, 0, 0.55];
const AP2 = [DESK[0], 0, DRAWER_Z + 0.5];
const AP3 = [0.62, 0, 0.25], BP = [-0.88, 0, 0.42], BL = [-4.5, 0, 1.02], CL = [-4.3, 0, 1.02];
const RUN_Z = 1.05;
const IRIS_EYE = IRIS_P;
// the run: from AP3, curving out to RUN_Z, toward the door; the trip when his feet reach the cane
function runDist(tau) { return tau < RUN_A ? RUN_V * tau * tau / (2 * RUN_A) : RUN_V * RUN_A / 2 + RUN_V * (tau - RUN_A); }
const TRIP_X = BP[0] - 0.08;
const TRIP = BOLT + (RUN_A + (AP3[0] - TRIP_X - RUN_V * RUN_A / 2) / RUN_V);
const LAND = TRIP + 0.46, PUSH0 = LAND + 0.75, PUSH1 = PUSH0 + 0.75;
const runPos = (tau) => { const x = AP3[0] - runDist(tau); return [x, 0, lerp(AP3[2], RUN_Z, ease.sineOut(clamp((AP3[0] - x) / 1.2, 0, 1)))]; };
const DROPX = runPos(TRIP - BOLT);
// the fall: the feet stop at the cane, he pivots over them, flat on the rug, face down
const fallK = (tt) => ease.quadIn(ramp(tt, TRIP, LAND));
const FALL_YAW = -92;

// ------------------------------------------------------------------ talking faces (each Holmes has his own voice keys)
const allChunks = (whos) => tl.chunks.filter((c) => whos.includes(c.who));
function makeTalker(c, whos) {
  const CH = allChunks(whos);
  const NODS = CH.flatMap((x) => x.words.filter((w) => w.w.replace(/[^A-Za-z]/g, '').length >= 4).map((w) => w.t));
  const voice = (t) => CH.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05);
  const env_ = (t) => Math.max(...whos.map((w) => venv(w, t)));
  const nod = (t) => NODS.reduce((s, w) => s + Math.exp(-(((t - w - 0.1) / 0.11) ** 2)), 0);
  const stress = (t) => NODS.some((w) => t > w - 0.06 && t < w + 0.3);
  function talkExpr(base, open, lift, side = 0) {
    const lv = Math.round(clamp(open, 0, 1) * 6), name = `${base}~${lv}~${lift}~${side}`;
    if (!c.exprs[name]) {
      const B_ = c.exprs[base];
      c.exprs[name] = { ...B_, mouth: 'talk', open: lv / 6, side, brow: B_.brow.map(([e, tl_]) => [e + 3.5 * lift, tl_ - 1.5 * lift]) };
    }
    return name;
  }
  return {
    env: env_, nod,
    face(t, quiet) {
      if (!voice(t)) return quiet;
      const base = quiet === 'surprised' ? 'neutral' : quiet === 'happy' ? 'neutral' : quiet;
      const o = Math.max(env_(t + 0.03), 0.85 * env_(t - 0.02));
      return talkExpr(base, o, stress(t) ? 1 : 0, base === 'smug' || base === 'deducing' ? 1.2 : 0);
    },
  };
}
const talkA = makeTalker(A, ['fake', 'both']), talkB = makeTalker(B, ['holmes', 'both']);

const restR = [-0.19, 0.86, 0.08], restL = [0.19, 0.86, 0.08];
const SHR = [-0.172, 1.47, 0], SHL = [0.172, 1.47, 0];
const reachTo = (sh, tgtLocal, len = 0.55) => add3(sh, nrm3(sub3(tgtLocal, sh)), len);
const grip = (c) => wpos(c.parts.armR.hand, [0, -0.07, 0.012]);
const gripL = (c) => wpos(c.parts.armL.hand, [0, -0.07, 0.012]);
const HEADP = (c) => headOf(c, 0.08);

// fixed points the eyes go to (no pose here depends on another's pose this frame)
const A_HEAD3 = add3(AP3, [0, 1.68, 0]), B_HEAD = add3(BP, [0, 1.68, 0]), DOOR_P = [-ROOM_X - 0.6, 1.7, 1.02];

// ------------------------------------------------------------------ A: the man who came first
function posA(tt) {
  if (tt < AIN0) return { p: AL, yaw: 90, walk: 0, ph: 0 };
  if (tt < AIN1) { const u = ramp(tt, AIN0, AIN1), e = ease.sineInOut(u); const p = lerp3(AL, AP1, e); return { p, yaw: yawTo(AL, AP1), walk: Math.min(1, 4 * u * (1 - u) * 1.6), ph: len3(sub3(p, AL)) }; }
  const yIris = yawTo(AP1, IRIS_P);
  if (tt < AW0) return { p: AP1, yaw: lerpYaw(yawTo(AL, AP1), yIris, ez(tt, AIN1 - 0.1, AIN1 + 0.35, ease.cubicInOut)), walk: 0, ph: 0 };
  if (tt < AW1 + 0.2) {
    const u = ramp(tt, AW0, AW1), e = ease.sineInOut(u), p = lerp3(AP1, AP2, e);
    const yw = yawTo(AP1, AP2);
    let yaw = lerpYaw(yIris, yw, ez(tt, AW0 - 0.05, AW0 + 0.3, ease.cubicInOut));
    yaw = lerpYaw(yaw, 180, ez(tt, AW1 - 0.35, AW1 + 0.15, ease.cubicInOut));
    return { p, yaw, walk: Math.min(1, 4 * u * (1 - u) * 1.5), ph: len3(sub3(p, AP1)) };
  }
  const yB = yawTo(AP2, BL);
  if (tt < AM0) return { p: AP2, yaw: lerpYaw(180, yB, ez(tt, ATURN0, ATURN0 + 0.45, ease.cubicInOut)), walk: 0, ph: 0 };
  const y3 = yawTo(AP3, BP);
  if (tt < BOLT) { const u = ramp(tt, AM0, AM1), e = ease.sineInOut(u), p = lerp3(AP2, AP3, e); return { p, yaw: lerpYaw(lerpYaw(yB, yawTo(AP2, AP3), ez(tt, AM0, AM0 + 0.25)), y3, ez(tt, AM1 - 0.35, AM1 + 0.1, ease.cubicInOut)), walk: Math.min(1, 4 * u * (1 - u) * 1.5), ph: len3(sub3(p, AP2)) }; }
  if (tt < TRIP) { const tau = tt - BOLT; return { p: runPos(tau), yaw: lerpYaw(y3, -90, ez(tt, BOLT, BOLT + 0.2)), walk: 1, ph: runDist(tau), run: true }; }
  // tripped: the feet stop at the cane; the body pivots over them; then the push up off the rug
  const drag = 0.22 * ease.sineOut(ramp(tt, TRIP, LAND + 0.2));
  return { p: add3(DROPX, [-drag, 0, 0]), yaw: FALL_YAW, walk: 0, ph: 0, fall: true };
}
function poseA(tt, t) {
  const s = posA(tt);
  const w = s.walk > 0 ? walkParts(s.ph / (s.run ? 2.4 : 1.45) * Math.PI * 2, s.run ? 'run' : 'walk', s.walk) : {};
  const P_ = { pos: s.p, yaw: s.yaw, ...w, kneeL: w.kneeL ?? 4, kneeR: w.kneeR ?? 4 };
  P_.chest = [(w.chest?.[0] ?? 0) + 2 + breathe(tt), w.chest?.[1] ?? 0, 0];
  let quiet = 'neutral', L = null, R = null, hp = 0, hy = 0, look = null;
  // the eyes: on Iris once he is in; on the desk; on B from the bang; on Iris for "thank you"
  if (tt >= AIN0 && tt < AW0) look = IRIS_P;
  if (tt >= AW0 && tt < BANG) { hp = 18; hy = 0; }
  if (tt >= BANG && tt < BOLT) look = tt < AM0 ? add3(BL, [1.5, 1.7, -0.2]) : B_HEAD;
  if (tt >= BOTHHIM - 0.1 && tt < STOP - 0.1) look = IRIS_P;
  if (tt >= THANKS - 0.4 && tt < TOOK + 0.2) look = IRIS_P;
  if (tt >= TE('took') + 0.1 && tt < BOLT) look = IRIS_P;
  if (look) { const [p_, y_] = lookAngles(add3(s.p, [0, 1.65, 0]), look, s.yaw); hp = p_; hy = clamp(y_, -70, 70); }
  // "Good morning, Iris. Thank you for waiting.": a little bow, a hand to his chest
  const bow = bump(tt, WT('morning', 'thank') - 0.15, TE('morning') + 0.2, 0.3);
  const bow2 = bump(tt, THANKS - 0.05, TE('thanks') + 0.35, 0.3);
  const b_ = Math.max(bow, bow2);
  if (b_ > 0) { P_.chest = [P_.chest[0] + 14 * b_, P_.chest[1], 0]; R = lerp3(restR, [0.02, 1.32, 0.17], b_); }
  if (tt >= MORNING - 0.2 && tt < AW0) quiet = 'smug';
  if (tt >= THANKS - 0.3 && tt < TOOK) quiet = 'happy';
  // the drawer: right hand to the handle, pulled; left hand in for the file and up with it
  if (tt >= DR0 - 0.3 && tt < AM0 + 0.4) {
    const op = ez(tt, DR0, DR1, ease.cubicInOut);
    const handle = [DESK[0], 0.62, DRAWER_Z + 0.02 + 0.3 * op];
    const rIn = ez(tt, DR0 - 0.3, DR0, ease.cubicInOut) * (1 - ez(tt, DR1 + 0.05, DR1 + 0.35, ease.cubicInOut));
    R = lerp3(restR, toRoot(handle, s.p, s.yaw), rIn);
    const inDrawer = [DESK[0] + 0.05, 0.66, DRAWER_Z - 0.08 + 0.3];
    const lIn = ez(tt, DR1 - 0.15, LIFT0, ease.cubicInOut);
    const up = ez(tt, LIFT0, LIFT0 + 0.35, ease.cubicOut);
    L = lerp3(restL, toRoot(inDrawer, s.p, s.yaw), lIn);
    L = lerp3(L, [0.12, 1.12, 0.3], up);
    P_.chest = [P_.chest[0] + 22 * rIn + 18 * lIn * (1 - up), P_.chest[1], 0];
    if (tt >= BANG) { quiet = 'surprised'; }
  }
  // holding the file at his side, coming round the desk
  if (tt >= AM0 && tt < TRIP + 0.1) L = lerp3(L ?? [0.12, 1.12, 0.3], [0.2, 0.9, 0.12], ez(tt, AM0, AM0 + 0.4));
  // "He's the fake.": he points at B
  const pt = bump(tt, FAKE1 - 0.25, TE('fake1') + 0.55, 0.22);
  if (pt > 0) R = lerp3(R ?? restR, reachTo(SHR, toRoot(B_HEAD, s.p, s.yaw)), pt);
  if (tt >= PUTDOWN && tt < THANKS - 0.3) quiet = 'deducing';
  if (tt >= TOOK && tt < BOLT) quiet = 'neutral';
  // the run: arms pumping (the walk cycle's), the file clutched
  if (s.run) { R = null; L = [0.18, 1.05, 0.22]; quiet = 'deducing'; }
  P_.armL = L ? { ik: L, pole: [0.8, -0.3, -0.5] } : w.armL ?? { ik: restL, pole: [0.8, -0.3, -0.5] };
  P_.armR = R ? { ik: R, pole: [-0.8, -0.3, -0.5] } : w.armR ?? { ik: restR, pole: [-0.8, -0.3, -0.5] };
  P_.head = [hp + 6 * talkA.nod(tt) + 2 * talkA.env(tt), hy, 0];
  if (s.fall) {
    const k = fallK(tt);
    const push = ez(tt, PUSH0, PUSH1, ease.cubicInOut);
    const pitch = 87 * k;
    P_.pitch = pitch;
    P_.pos = add3(s.p, [0, 0.19 * Math.sin(deg(pitch)), 0]);
    P_.hipL = [-30 * k * (1 - push), 0, 4]; P_.hipR = [18 * k * (1 - push), 0, -4];
    P_.kneeL = 30 * k; P_.kneeR = 10 + 20 * push; P_.ankleL = 30 * k; P_.ankleR = 30 * k;
    P_.chest = [-6 * k - 38 * push, 0, 0];                 // up on his elbows, the hips still on the rug
    // hands out to break the fall; then flat on the rug under his shoulders, pushing up
    const fwd = rotY(s.yaw, [0, 0, 1]);
    const handsW = (side) => add3(add3(s.p, fwd, 1.25 - 0.08 * push), rotY(s.yaw, [side * 0.26, 0.02, 0]));
    const flail = 1 - ez(tt, TRIP + 0.1, LAND - 0.05);
    const lt = toRoot(handsW(1), P_.pos, s.yaw, pitch), rt = toRoot(handsW(-1), P_.pos, s.yaw, pitch);
    P_.armL = { ik: lerp3(lt, [0.3, 1.6, 0.4], flail * 0.5), pole: [0.8, 0.2, -0.6] };
    P_.armR = { ik: lerp3(rt, [-0.3, 1.6, 0.4], flail * 0.5), pole: [-0.8, 0.2, -0.6] };
    // the head: turned to the side on the rug; then up, the eyes on the door (or the third man at it)
    const lyHead = [0, 55, 0];
    const upHead = [-12, 58 + 4 * Math.sin(tt * 1.3), 0];
    const atC = ez(tt, DOOR2 + 0.2, DOOR2 + 0.7);
    P_.head = lerp3(lerp3([-20, 0, 0], lyHead, ez(tt, LAND - 0.1, LAND + 0.1)), upHead, push);
    P_.head = lerp3(P_.head, [-44, -38, 0], atC);
    quiet = 'neutral';
  }
  P_.expr = talkA.face(tt, quiet);
  return P_;
}

// ------------------------------------------------------------------ B: the man with mud on his boots
function posB(tt) {
  if (tt < BANG) return { p: BL, yaw: 90, walk: 0, ph: 0 };
  const yA = yawTo(BP, AP3);
  if (tt < BM1 + 0.15) { const u = ramp(tt, BANG, BM1), e = ease.sineOut(u), p = lerp3(BL, BP, e); return { p, yaw: lerpYaw(yawTo(BL, BP), yA, ez(tt, BM1 - 0.4, BM1 + 0.1, ease.cubicInOut)), walk: Math.min(1, (1 - u) * 2.2), ph: len3(sub3(p, BL)) }; }
  return { p: BP, yaw: yA, walk: 0, ph: 0 };
}
const caneTipRest = (s) => add3(s.p, rotY(s.yaw, [-0.27, 0.0, 0.22]));
function poseB(tt) {
  const s = posB(tt);
  const w = s.walk > 0 ? walkParts(s.ph / 1.5 * Math.PI * 2, 'walk', s.walk) : {};
  const P_ = { pos: s.p, yaw: s.yaw, ...w, kneeL: w.kneeL ?? 4, kneeR: w.kneeR ?? 4 };
  P_.chest = [(w.chest?.[0] ?? 0) + 3 + breathe(tt + 1), w.chest?.[1] ?? 0, 0];
  let quiet = 'deducing', L = null, R = [-0.27, 0.94, 0.2], hp = 0, hy = 0;
  // the eyes: on A; on Iris when she has it; on Iris (not A) while A runs; on the door at the knock
  let look = tt < BOTHHIM ? A_HEAD3 : A_HEAD3;
  if (tt >= BOTHHIM - 0.1 && tt < STOP - 0.2) look = IRIS_P;
  if (tt >= HIM - 0.1) look = IRIS_P;
  if (tt >= TRIP + 0.6 && tt < NOTBAD - 0.3) look = add3(DROPX, [-1.6, 0.4, 0]);
  if (tt >= NOTBAD - 0.3) look = IRIS_P;
  if (tt >= KNOCK2 + 0.1) look = DOOR_P;
  { const [p_, y_] = lookAngles(add3(s.p, [0, 1.65, 0]), look, s.yaw); hp = p_; hy = clamp(y_, -75, 75); }
  // "Put that down." / "He's the fake.": the cane, pointed at A
  const pt = Math.max(bump(tt, PUTDOWN - 0.1, TE('putdown') + 0.3, 0.2), bump(tt, FAKE1 - 0.25, TE('fake1') + 0.55, 0.22));
  if (pt > 0) R = lerp3(R, reachTo(SHR, toRoot(A_HEAD3, s.p, s.yaw)), pt);
  // the trip: without a look, the cane out at ankle height across A's path, and back
  const hook = bump(tt, TRIP - 0.32, TRIP + 0.45, 0.2);
  const HOOK_H = [-1.0, 0.92, 0.75];
  if (hook > 0) { R = lerp3(R, toRoot(HOOK_H, s.p, s.yaw), hook); P_.chest = [P_.chest[0] + 8 * hook, P_.chest[1] - 6 * hook, 0]; }
  if (tt >= STOP - 0.2 && tt < SAY) quiet = 'bored';
  if (tt >= TOOK - 0.2 && tt < HIM) quiet = 'bored';
  if (tt >= HIM) quiet = 'smug';
  if (tt >= NO - 0.1 && tt < KNOCK2) quiet = 'bored';
  if (tt >= KNOCK2 + 0.2) quiet = 'surprised';
  P_.armL = L ? { ik: L } : w.armL ?? { ik: restL, pole: [0.8, -0.3, -0.5] };
  P_.armR = { ik: R, pole: [-0.8, -0.3, -0.5] };
  P_.head = [hp + 6 * talkB.nod(tt) + 2 * talkB.env(tt), hy, 0];
  P_.expr = talkB.face(tt, quiet);
  return { P: P_, pt, hook, s };
}
// the cane: a walking stick by his right foot; pointed; hooked out; carried while he walks
function placeCaneB(tt, b) {
  const g_ = grip(B);
  let tip = [g_[0] + 0.02, 0.02, g_[2] + 0.04];
  if (b.s.walk > 0.05) tip = lerp3(tip, add3(g_, rotY(b.s.yaw, [-0.05, -0.8, 0.25])), clamp(b.s.walk, 0, 1));
  if (b.pt > 0) tip = lerp3(tip, add3(g_, nrm3(sub3(A_HEAD3, g_)), 0.84), b.pt);
  if (b.hook > 0) tip = lerp3(tip, add3(g_, nrm3(sub3([TRIP_X - 0.02, 0.1, RUN_Z + 0.04], g_)), 0.84), b.hook);
  placeAlong(cane, tip, g_);
}

// ------------------------------------------------------------------ C: a third one, at the door, dripping
function poseC(tt) {
  const yaw = 90;
  const P_ = { pos: CL, yaw, kneeL: 4, kneeR: 4, chest: [2 + breathe(tt + 2), 0, 0] };
  const pt = ez(tt, COME - 0.55, COME - 0.2, ease.cubicOut);
  const R = lerp3([-0.27, 0.94, 0.2], reachTo(SHR, toRoot(B_HEAD, CL, yaw)), pt);
  const [hp, hy] = lookAngles(add3(CL, [0, 1.65, 0]), lerp3(add3(DROPX, [-1.5, 0.5, 0]), B_HEAD, ez(tt, DOOR2 + 0.4, COME - 0.4)), yaw);
  P_.armR = { ik: R, pole: [-0.8, -0.3, -0.5] }; P_.armL = { ik: restL, pole: [0.8, -0.3, -0.5] };
  P_.head = [hp, clamp(hy, -60, 60), 0];
  P_.expr = 'deducing';
  return P_;
}

// ------------------------------------------------------------------ the door
function doorAngle(tt) {
  let a = 0;
  a = Math.max(a, 78 * ez(tt, DOOR1, DOOR1 + 0.45, ease.cubicOut) * (1 - ez(tt, AIN0 + 1.3, AIN0 + 2.2, ease.cubicInOut)));
  if (tt >= BANG - 0.03) {
    const u = tt - BANG + 0.03;
    const slam = 108 * ez(u, 0, 0.11, ease.quadIn) - 22 * ez(u, 0.11, 0.3, ease.sineOut) * (1 - ez(u, 0.3, 0.6, ease.sineInOut)) * 1.0;
    a = Math.max(a, slam * (1 - ez(tt, NARROW + 0.2, NARROW + 1.6, ease.cubicInOut)));
  }
  a = Math.max(a, 74 * ez(tt, DOOR2, DOOR2 + 0.7, ease.cubicOut));
  return a;
}

// ------------------------------------------------------------------ Iris: where her lens points; how wide her ring
const midAB = () => lerp3(A_HEAD3, B_HEAD, 0.5);
const IKEYS = [
  [-99, () => [0.4, 1.3, 2.6], 0.4],
  [KNOCK1 + 0.12, () => DOOR_P, 0.3],
  [DOOR1 + 0.25, () => HEADP(A), 0.35],
  [BANG + 0.02, () => DOOR_P, 0.14],
  [BANG + 0.5, () => HEADP(B), 0.3],
  [FAKE1 + 0.25, midAB, 0.35],
  [WT('bothhim', 'face', 0) - 0.15, () => A_HEAD3, 0.2],
  [WT('bothhim', 'face', 1) - 0.15, () => B_HEAD, 0.2],
  [WT('bothhim', 'both') - 0.1, midAB, 0.25],
  [STOP, () => B_HEAD, 0.25],
  [SAY + 0.2, midAB, 0.4],
  [THANKS - 0.1, () => A_HEAD3, 0.25],
  [TOOK - 0.1, () => B_HEAD, 0.25],
  [TE('took') + 0.1, () => A_HEAD3, 0.3],
  [WT('him', 'him') - 0.12, () => B_HEAD, 0.09],
  [BOLT + 0.1, () => HEADP(A), 0.2],
  [NOTBAD - 0.25, () => B_HEAD, 0.3],
  [DOOR2 + 0.15, () => DOOR_P, 0.3],
];
function irisTarget(tt) {
  let i = 0;
  while (i < IKEYS.length - 1 && tt >= IKEYS[i + 1][0]) i++;
  const cur = IKEYS[i][1]();
  if (i === 0) return cur;
  const k = ease.cubicInOut(ramp(tt, IKEYS[i][0], IKEYS[i][0] + IKEYS[i][2]));
  return k >= 1 ? cur : lerp3(IKEYS[i - 1][1](), cur, k);
}
function irisRing(tt, t) {
  const sp = speaking(t, 'iris');
  const lv = sp ? venv('iris', t) : 0;
  let k = 0.5 + 0.35 * lv, glow = 0.55 + 0.45 * lv;
  if (tt >= BOTHHIM && tt < HOFF_B) k = 0.65 + 0.2 * Math.sin(t * 9) + 0.2 * lv;
  const nar = ez(tt, NARROW, NARROW + 0.3) * (1 - ez(tt, WT('him', 'him') - 0.12, WT('him', 'him')));
  k = lerp(k, 0.08 + 0.15 * lv, nar);
  if (tt >= WT('him', 'him') - 0.12 && tt < BOLT) k = Math.max(k, 1.0 * (1 - 0.3 * ez(tt, TE('him'), BOLT)));
  if (tt >= WORD - 0.2 && tt < TE('word') + 0.3) { k = Math.max(k, 0.9); glow = Math.max(glow, 1.0); }
  return [k, glow];
}

// ------------------------------------------------------------------ the file, its papers, the mask, the hat
const FILE_DRAWER = [DESK[0] + 0.05, 0.6, DRAWER_Z - 0.08];
const FILE_LAND = [-2.95, 0.016, 1.55];
const PAP = papers.map((_, i) => {
  const a = -0.9 + 1.8 * hash(i, 1), s = 0.9 + 1.3 * hash(i, 2);
  return { v: [-Math.cos(a) * s * 1.3 - 0.4, 1.1 + 1.4 * hash(i, 3), Math.sin(a) * s], spin: [6 * (hash(i, 4) - 0.5), 5 * (hash(i, 5) - 0.5), 6 * (hash(i, 6) - 0.5)], yaw: 6.28 * hash(i, 7) };
});
const FLY0 = TRIP + 0.12;
const FILE_FROM = [0, 0, 0];         // where it leaves his hand (filled in at init)
function placePapers(tt) {
  for (const [i, o] of papers.entries()) {
    if (tt < FLY0) { o.visible = false; continue; }
    const k = PAP[i], tau = tt - FLY0;
    const hx = (1 - Math.exp(-tau * 2.2)) / 2.2;
    const fallY = Math.max(0.004 + i * 0.0012, FILE_FROM[1] + k.v[1] * hx - 0.85 * tau * tau / (1 + 1.6 * tau) - 0.35 * tau);
    const landed = fallY <= 0.004 + i * 0.0012 + 1e-4;
    const p = [FILE_FROM[0] + k.v[0] * hx + 0.06 * Math.sin(tau * 7 + i), fallY, FILE_FROM[2] + k.v[2] * hx + 0.05 * Math.cos(tau * 6 + i)];
    const fl = landed ? 1 : 0;
    const tum = Math.exp(-tau * 0.9);
    placeAt(o, p, [-Math.PI / 2 + (1 - fl) * k.spin[0] * tau * tum * 0.6, k.yaw + k.spin[1] * tau * 0.3 * (1 - fl), (1 - fl) * k.spin[2] * tau * tum * 0.6]);
  }
}
function placeFile(tt) {
  if (tt < LIFT0 + 0.02) { const op = ez(tt, DR0, DR1, ease.cubicInOut); placeAt(file, add3(FILE_DRAWER, [0, 0, 0.3 * op])); return; }
  if (tt < FLY0) {
    const g_ = gripL(A);
    placeAt(file, add3(g_, [0, -0.02, 0]), [deg(70), deg(posA(tt).yaw), 0], 1, 'YXZ');
    return;
  }
  const u = ramp(tt, FLY0, FLY0 + 0.55);
  const p = add3(lerp3(FILE_FROM, FILE_LAND, ease.sineOut(u)), [0, 0.5 * 4 * u * (1 - u) * (1 - u), 0]);
  if (u >= 1) p[1] = FILE_LAND[1];
  placeAt(file, p, [u * 3.5 * (1 - u) * 2, -1.2 + u * 2.4, 0]);
}
const MASK_P = [0, 0, 0], HAT_FROM = [0, 0, 0], HAT_LAND = [0, 0, 0];
function placeMask(tt) {
  const on = tt >= LAND - 0.02;
  AKIDS.forEach((k, i) => { k.visible = !on && AVIS[i]; });
  MANHEAD.visible = on;
  if (!on) { mask.visible = false; hatProp.visible = false; return; }
  // the mask: slipped off his face onto the rug, lying face up, gone flat and rubbery
  placeAt(mask, MASK_P, [-Math.PI / 2, 0.5, 0.15], [1.05, 1.05, 0.38]);
  const u = ramp(tt, LAND - 0.12, LAND + 0.45);
  const hp = u >= 1 ? HAT_LAND : add3(lerp3(HAT_FROM, HAT_LAND, ease.sineOut(u)), [0, 0.35 * 4 * u * (1 - u), 0]);
  placeAt(hatProp, hp, [u >= 1 ? -1.35 : -1.35 * u + 6 * u * (1 - u), 2.4 * u, 0.4 * u]);
}

// ------------------------------------------------------------------ camera
const ev = (v) => (typeof v === 'function' ? v() : v);
const S_ = ease.sineInOut;
const near = (p, o) => () => add3(ev(p), o);
const LENS = () => stand.world();
const WIDE = [{ eye: [-0.13, 1.25, 6.3], look: [-0.13, 1.1, 0.0], fov: 45, ap: 0.3 }, { eye: [-0.13, 1.25, 6.05], look: [-0.13, 1.1, 0.0], fov: 44.5, ap: 0.3 }];
const IRIS_ECU = [{ eye: add3(IRIS_P, [0.16, 0.02, 1.0]), look: add3(IRIS_P, [0, -0.04, 0]), fov: 28, ap: 1.2 }, { eye: add3(IRIS_P, [0.15, 0.02, 0.92]), look: add3(IRIS_P, [0, -0.04, 0]), fov: 27, ap: 1.2 }];
const A_MCU = [{ eye: [-0.45, 1.62, -0.75], look: [0.62, 1.55, 0.25], fov: 36, ap: 1.0 }, { eye: [-0.38, 1.62, -0.68], look: [0.62, 1.55, 0.25], fov: 35, ap: 1.0 }];
const B_MCU = [{ eye: [0.42, 1.62, 1.12], look: [-0.88, 1.55, 0.42], fov: 36, ap: 1.0 }, { eye: [0.35, 1.62, 1.08], look: [-0.88, 1.55, 0.42], fov: 35, ap: 1.0 }];
const B_MCU2 = [{ eye: [-0.6, 1.64, -0.78], look: [-0.88, 1.56, 0.42], fov: 36, ap: 1.0 }, { eye: [-0.61, 1.64, -0.7], look: [-0.88, 1.56, 0.42], fov: 35, ap: 1.0 }];
const POV = [{ eye: add3(IRIS_P, [0.05, 0.1, 0.2]), look: [-0.13, 1.25, 0.5], fov: 70, ap: 0.4 }, { eye: add3(IRIS_P, [0.05, 0.1, 0.24]), look: [-0.13, 1.25, 0.5], fov: 68, ap: 0.4 }];
const SHOTS = [
  // COLD OPEN. the standoff, both pairs of boots in frame; freeze; rewind
  [0, ...WIDE],
  // TEN MINUTES EARLIER. the room; Iris on the mantel; the door opens and he comes in
  [INTRO, { eye: add3(IRIS_P, [0.75, 0.0, 1.55]), look: add3(IRIS_P, [-0.12, -0.12, 0]), fov: 34, ap: 0.9 }, { eye: add3(IRIS_P, [0.7, 0.0, 1.42]), look: add3(IRIS_P, [-0.12, -0.12, 0]), fov: 33, ap: 0.9 }],
  // the door: in he comes, his shoes shining
  [DOOR1 - 0.12, { eye: [-0.5, 1.45, 3.9], look: [-3.2, 1.0, 0.85], fov: 50, ap: 0.4 }, { eye: [-0.55, 1.45, 3.75], look: [-2.6, 1.0, 0.75], fov: 49, ap: 0.4 }],
  // "Good morning, Iris.": him, from in front of the mantel
  [MORNING - 0.2, { eye: () => add3(AP1, rotY(yawTo(AP1, IRIS_P), [0.2, 1.66, 1.65])), look: add3(AP1, [0, 1.52, 0]), fov: 38, ap: 1.0 }, { eye: () => add3(AP1, rotY(yawTo(AP1, IRIS_P), [0.19, 1.66, 1.55])), look: add3(AP1, [0, 1.52, 0]), fov: 37, ap: 1.0 }],
  // "Face: match.": what she sees, from the mantel
  [MATCH - 0.1, { eye: add3(IRIS_P, [0.06, 0.1, 0.14]), look: add3(AP1, [0, 1.5, 0]), fov: 34, ap: 0.6 }, { eye: add3(IRIS_P, [0.06, 0.1, 0.2]), look: add3(AP1, [0, 1.5, 0]), fov: 32, ap: 0.6 }],
  // straight to the desk
  [AW0 - 0.05, { eye: [-0.5, 1.4, 3.7], look: [0.9, 1.0, -1.2], fov: 48, ap: 0.3 }, { eye: [-0.4, 1.4, 3.55], look: [1.1, 1.0, -1.3], fov: 47, ap: 0.3 }],
  // the bang: the door; the second Holmes; "Put that down."
  [BANG - 0.08, { eye: [-0.5, 1.55, 3.9], look: [-3.4, 1.2, 0.85], fov: 50, ap: 0.4 }, { eye: [-0.55, 1.55, 3.8], look: [-2.9, 1.2, 0.75], fov: 49, ap: 0.4 }],
  // A at the desk, the file in his hand, turning
  [TE('putdown') + 0.02, { eye: [2.9, 1.5, 3.7], look: [1.0, 1.1, -0.8], fov: 46, ap: 0.4 }, { eye: [2.8, 1.5, 3.6], look: [0.8, 1.1, -0.5], fov: 46, ap: 0.4 }],
  // "He's the fake.": the standoff again
  [FAKE1 - 0.15, ...WIDE],
  // "Face: match. Face: match. You're both him." / "Then stop scanning.": her view, two scans, switched off
  [BOTHHIM - 0.1, ...POV, TE('stop') + 0.85],
  // "Sherlock. What do you say when someone helps you?": the lens, narrowed
  [TE('stop') + 0.85, ...IRIS_ECU],
  [THANKS - 0.12, ...A_MCU],
  [TOOK - 0.12, ...B_MCU],
  // "That's him.": the lens snaps round to him
  [HIM - 0.1, { eye: add3(IRIS_P, [-0.38, 0.06, 0.42]), look: IRIS_P, fov: 30, ap: 1.2 }, { eye: add3(IRIS_P, [-0.35, 0.06, 0.4]), look: IRIS_P, fov: 29, ap: 1.2 }],
  // the bolt, the cane, the fall, the papers
  [BOLT - 0.1, { eye: [-1.3, 1.25, 5.4], look: [-1.25, 0.8, 0.6], fov: 58, ap: 0.3 }, { eye: [-1.35, 1.23, 5.25], look: [-1.4, 0.75, 0.6], fov: 57, ap: 0.3 }],
  // on the rug: the mask beside him, his own face; the real one above
  [LAND + 0.4, { eye: [-2.4, 0.6, 2.4], look: [-2.75, 0.42, 1.05], fov: 42, ap: 0.6 }, { eye: [-2.42, 0.58, 2.28], look: [-2.75, 0.42, 1.05], fov: 41, ap: 0.6 }],
  [NOTBAD - 0.12, ...B_MCU2],
  [WORD - 0.12, ...IRIS_ECU],
  [NO - 0.1, ...B_MCU2],
  // a knock: the door, and a third one in it
  [KNOCK2 - 0.15, { eye: [-0.3, 1.45, 3.7], look: [-3.4, 0.95, 0.85], fov: 50, ap: 0.3 }, { eye: [-0.4, 1.45, 3.55], look: [-3.4, 0.95, 0.85], fov: 49, ap: 0.3 }],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A_, B_, tB], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A_, stop: true });
  camKeys.push({ t: (tB ?? t1) - 0.002, ...B_, ease: S_ });
});
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]], shakes: [[BANG, 0.006, 0.25], [LAND, 0.008, 0.3]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 700);
const underwater = () => false;

// ------------------------------------------------------------------ light & grade
const G = {
  parlor: { bloom: 0.42, thr: 0.82, expo: 1.1, sat: 1.04, con: 1.07, vig: 0.4, lift: [0.012, 0.008, 0.01], gain: [1.04, 1.0, 0.96], fade: 0, fadeCol: [0, 0, 0] },
};
function gradeFor(t) {
  let g = G.parlor;
  if (t >= FREEZE && t < REWIND) { const f = 1 - ez(t, FREEZE, FREEZE + 0.22); g = { ...g, sat: 0.5, con: 1.16, vig: 0.52, fade: 0.85 * f, fadeCol: [1, 1, 1] }; }
  else if (t >= REWIND && t < INTRO) g = { ...g, sat: 0.22, con: 1.2, vig: 0.62, lift: [0.03, 0.03, 0.05] };
  else if (t >= INTRO && t < INTRO + 0.25) g = { ...g, fade: 0.8 * (1 - ez(t, INTRO, INTRO + 0.25)), fadeCol: [1, 1, 1] };
  return g;
}

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  const tt = storyT(t);
  A.root.visible = tt >= DOOR1 - 0.05;
  applyPose(A, poseA(tt, t));
  const b = poseB(tt);
  B.root.visible = tt >= BANG - 0.05;
  applyPose(B, b.P);
  C3.root.visible = tt >= DOOR2 - 0.05;
  applyPose(C3, poseC(tt));
  // under the mask
  const manE = tt < PUSH0 ? 'shocked' : tt < DOOR2 + 0.3 ? 'nervous' : 'shocked';
  if (MAN.expression !== manE) MAN.setExpression(manE);
  placeMask(tt);
  // the cane in B's hand; C's cane on his arm
  if (B.root.visible) placeCaneB(tt, b); else cane.visible = false;
  if (C3.root.visible) { const gC = gripL(C3); placeAlong(caneC, [gC[0] + 0.03, 0.02, gC[2] + 0.05], gC); } else caneC.visible = false;
  placeFile(tt);
  placePapers(tt);
  // the room: the door, the drawer, the fire, the clock, the rain
  room.door.rotation.y = deg(doorAngle(tt));
  room.drawer.position.z = 0.3 * ez(tt, DR0, DR1, ease.cubicInOut);
  room.fire.forEach((f, i) => { const k = 0.8 + 0.25 * Math.sin(t * 9 + i * 1.7) + 0.12 * Math.sin(t * 23 + i); f.scale.set(0.08, 0.14 * k, 0.06); });
  room.clock[0].rotation.z = -t * 0.05; room.clock[1].rotation.z = -t * 0.6;
  room.rainT.offset.y = t * 0.32;
  // Iris: her lens on the target
  const tg = irisTarget(tt), sp = stand.sw.parent;
  sp.updateMatrixWorld(true);
  const sw = stand.sw.getWorldPosition(_v).toArray();
  stand.aim(Math.atan2(tg[0] - sw[0], tg[2] - sw[2]), Math.atan2(-(tg[1] - sw[1]), Math.hypot(tg[0] - sw[0], tg[2] - sw[2])));
  const [rk, rg] = irisRing(tt, t);
  stand.at(rk, rg);
  // ---- camera
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  // ---- light: the fire, the lamps, the grey window
  env.update(t, [[-1e6, 'parlor'], [1e6, 'parlor']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 2.5, 10), sunDir: [0.35, 0.75, 0.55] });
  prac.begin();
  prac.put([FIRE_X, 0.3, BACK + 0.95], '#ff9a4a', 1.1 + 0.2 * Math.sin(t * 7) + 0.08 * Math.sin(t * 19), 5.5, 1.6);
  for (const L of room.LAMPS) prac.put(add3(L, [0, 0, 0.2]), '#ffcf88', 0.65, 5, 1.5);
  prac.put([DESK[0], 1.9, BACK + 0.9], '#cfe0f4', 0.9, 4.5, 1.3);                    // the window
  prac.put([-0.2, 2.4, 2.2], '#fff0dc', 0.55, 6, 1.4);                                // a soft fill on the rug
  if (C3.root.visible) prac.put([-4.6, 2.0, 1.4], '#ffe0b0', 0.7, 3, 1.5);           // the landing
  prac.put(add3(LENS(), [0, 0, 0.12]), '#6ff4ff', 0.03 + 0.05 * rg, 0.5, 2);
  prac.end();
  setRim(camera, [-0.3, 0.6, 0.75], '#ffe2c0', 0.5);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
}
// paths that depend on poses at other moments, worked out once
{
  applyPose(A, poseA(FLY0, FLY0));
  FILE_FROM.splice(0, 3, ...gripL(A));
  applyPose(A, poseA(LAND, LAND));
  const hd = headOf(A, 0.0);
  MASK_P.splice(0, 3, hd[0] - 0.05, 0.04, hd[2] + 0.38);
  applyPose(A, poseA(LAND - 0.12, LAND - 0.12));
  HAT_FROM.splice(0, 3, ...wpos(A.parts.hat));
  HAT_LAND.splice(0, 3, hd[0] - 0.35, 0.05, hd[2] - 0.32);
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
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', NAVY = '#0e1424', VIO = '#d08cff';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const SERIES = 'HOLMES vs. THE MACHINE';
const SUB = 'ROUND 4  ·  221B BAKER STREET';
const TOPIN = INTRO + 1.95;
const topHidden = (t) => t < TOPIN;
const glitch = () => false;
function drawTop(t) {
  if (topHidden(t)) return;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.14);
  gr.addColorStop(0, 'rgba(6,8,14,0.8)'); gr.addColorStop(0.6, 'rgba(6,8,14,0.38)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.14);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 34);
  const gl = glitch(t);
  if (gl) g.translate(14 * SCALE, 0);
  const a = 'HOLMES', v = '  vs.  ', b = 'THE MACHINE';
  g.letterSpacing = `${4 * SCALE}px`;
  const BOX = 52 * SCALE, GAP = 16 * SCALE;
  const drop = ease.cubicOut(ramp(t, TOPIN, TOPIN + 0.35));
  g.translate(0, -60 * SCALE * (1 - drop));
  const wa = g.measureText(a).width, wv = g.measureText(v).width, wb = g.measureText(b).width;
  let x = W / 2 - (wa + wv + wb + 2 * (BOX + GAP)) / 2; g.textAlign = 'left';
  g.fillStyle = gl ? RED : Y; g.fillText(a, x, H * 0.04); x += wa;
  const digit = (n, col, x0, k) => {
    g.save(); g.translate(x0 + GAP / 2 + BOX / 2, H * 0.04); g.scale(k, k);
    g.fillStyle = col; g.beginPath(); g.roundRect(-BOX / 2, -BOX / 2, BOX, BOX, 10 * SCALE); g.fill();
    g.fillStyle = NAVY; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillText(n, 0, 2 * SCALE); g.restore();
  };
  digit('3', Y, x, Math.min(spring(t, TOPIN, { freq: 3.4, damp: 0.45 }), 1.25)); x += BOX + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
  g.save(); if (gl) { g.font = font(800, 26); }
  digit(t >= SC ? '3' : '2', CY, x - GAP, Math.min(spring(t, t >= SC ? SC : TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.25));
  g.restore(); x += BOX + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = gl ? RED : CY; g.fillText(b, x, H * 0.04);
  g.letterSpacing = '0px'; g.textAlign = 'center';
  g.fillStyle = 'rgba(255,255,255,0.82)'; g.font = font(600, 24); spaced(SUB, W / 2, H * 0.064, 4);
  g.restore();
}

// captions: who is talking (a pill), then up to four words
const HOT = /^(fake|morning|home|down|both|scanning|helps|thank|long|him|bad|word|no|come)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', iris: 'Iris', ai: 'AI', i: 'I', "i'll": "I'll", "i've": "I've", "i'm": "I'm", professor: 'Professor' };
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
const disp = (raw) => { const m = raw.match(/^(.*?)([.,:?!]*)$/); const b = m[1].toLowerCase(); const p = PROPER[b.replace(/[.]+$/, '')]; return (p ?? b) + m[2]; };
const bare = (raw) => raw.toLowerCase().replace(/[^a-z'0-9]/g, '').replace(/'s$/, '');
const CAP_Y = () => H * 0.8;
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], fake: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], both: ['HOLMES  ×2', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'] };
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
  if (texts[0] && L.sent) texts[0] = texts[0].charAt(0).toUpperCase() + texts[0].slice(1);
  texts.forEach((s_, k) => { if (k > 0 && /[.?!:]$/.test(texts[k - 1])) texts[k] = s_.charAt(0).toUpperCase() + s_.slice(1); });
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

// ---- Iris's HUD: corner brackets round what she is reading, and a readout typed beside it (never over a face)
const _p = new THREE.Vector3(), _r = new THREE.Vector3();
function faceBox(c, cam = camera) {
  if (!c.root.visible) return null;
  const ctr = headOf(c, 0.1);
  if (Math.hypot(ctr[0] - cam.position.x, ctr[1] - cam.position.y, ctr[2] - cam.position.z) > 30) return null;
  _p.set(...ctr).project(cam);
  if (_p.z > 1 || _p.z < -1) return null;
  const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2;
  const sc = c.parts.body ? c.parts.body.scale.x : 1;
  _r.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(0.13 * sc).add(new THREE.Vector3(...ctr)).project(cam);
  const r = Math.abs((_r.x + 1) * W / 2 - x);
  if (x + r < 0 || x - r > W || y + 0.3 * r < 0 || y - r > H) return null;
  return [x - r * 1.1, y - r * 1.35, x + r * 1.1, y + r * 1.6];
}
function pointBox(p, rad) {
  _p.set(...p).project(camera);
  if (_p.z > 1 || _p.z < -1) return null;
  const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2;
  _r.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(rad).add(new THREE.Vector3(...p)).project(camera);
  const r = Math.abs((_r.x + 1) * W / 2 - x);
  return [x - r, y - r, x + r, y + r];
}
const ITEM = (k, w, n = 0) => WT(k, w, n) - 0.05;
const fb = (c) => () => faceBox(c);
const HUDS = [
  { t0: WT('match', 'face') - 0.1, t1: TE('match') + 0.25, title: 'SCAN', col: CY, box: fb(A), items: [['FACE: 100%', ITEM('match', 'face')], ['VOICE: 100%', ITEM('match', 'voice')], ['ID: S. HOLMES', ITEM('match', 'welcome')]] },
  { t0: WT('bothhim', 'face', 0) - 0.1, t1: HOFF_A, title: 'SCAN 1', col: CY, box: fb(A), items: [['FACE: 100%', ITEM('bothhim', 'face', 0)], ['ID: S. HOLMES', ITEM('bothhim', 'both')]] },
  { t0: WT('bothhim', 'face', 1) - 0.1, t1: HOFF_B, title: 'SCAN 2', col: CY, box: fb(B), items: [['FACE: 100%', ITEM('bothhim', 'face', 1)], ['ID: S. HOLMES', ITEM('bothhim', 'both') + 0.12]] },
];
const PANEL_W = 380, ROW = 46;
function hudLayout(t) {
  const out_ = [];
  for (const h of HUDS) {
    if (t < h.t0 || t >= h.t1) continue;
    const b = h.box(); if (!b) continue;
    const pw = PANEL_W * SCALE, ph = (62 + h.items.length * ROW + 14) * SCALE;
    const faces = FACES.map((c) => faceBox(c)).filter(Boolean);
    const safe = [36 * SCALE, H * 0.17, W - 36 * SCALE, H * 0.8 - 120 * SCALE];
    const cy = clamp((b[1] + b[3]) / 2 - ph / 2, safe[1], safe[3] - ph);
    const cx = clamp((b[0] + b[2]) / 2 - pw / 2, safe[0], safe[2] - pw);
    const cands = [[b[2] + 30 * SCALE, cy], [b[0] - 30 * SCALE - pw, cy], [cx, b[1] - 30 * SCALE - ph], [cx, b[3] + 30 * SCALE],
      [safe[2] - pw, safe[1]], [safe[0], safe[1]], [safe[2] - pw, safe[3] - ph], [safe[0], safe[3] - ph]];
    const ov = (a, c) => !(a[2] < c[0] || a[0] > c[2] || a[3] < c[1] || a[1] > c[3]);
    let pick = null;
    for (const [x, y] of cands) {
      const r = [x, y, x + pw, y + ph];
      if (r[0] < safe[0] - 1 || r[2] > safe[2] + 1 || r[1] < safe[1] - 1 || r[3] > safe[3] + 1) continue;
      if (faces.some((f) => ov(r, f))) continue;
      if (out_.some((o) => ov(r, o.rect) || ov(r, o.box))) continue;
      pick = r; break;
    }
    if (!pick) continue;
    out_.push({ h, box: b, rect: pick });
  }
  return out_;
}
function brackets(b, k, col) {
  const pad = 10 * SCALE, L = Math.min(48 * SCALE, (b[2] - b[0]) * 0.3);
  const [x0, y0, x1, y1] = [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad];
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, s = lerp(1.35, 1, k);
  g.save(); g.translate(cx, cy); g.scale(s, s); g.translate(-cx, -cy);
  g.strokeStyle = col; g.lineWidth = 5 * SCALE; g.lineCap = 'round'; g.globalAlpha = clamp(k * 1.5, 0, 1);
  g.shadowColor = col; g.shadowBlur = 12 * SCALE;
  for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { g.beginPath(); g.moveTo(x, y + dy * L); g.lineTo(x, y); g.lineTo(x + dx * L, y); g.stroke(); }
  g.restore();
}
function drawHud(t) {
  for (const { h, box, rect } of hudLayout(t)) {
    const k = ease.cubicOut(ramp(t, h.t0, h.t0 + 0.3)), col = h.col;
    const dim = col === RED ? 'rgba(255,74,90,0.35)' : 'rgba(94,240,255,0.35)';
    brackets(box, k, col);
    const [x0, y0, x1, y1] = rect;
    const bx = clamp((x0 + x1) / 2, box[0], box[2]), by = clamp((y0 + y1) / 2, box[1], box[3]);
    const px = clamp(bx, x0, x1), py = clamp(by, y0, y1);
    g.save(); g.globalAlpha = 0.85 * k;
    g.strokeStyle = col; g.lineWidth = 2 * SCALE; g.setLineDash([6 * SCALE, 6 * SCALE]);
    g.beginPath(); g.moveTo(bx, by); g.lineTo(px, py); g.stroke(); g.setLineDash([]);
    g.fillStyle = col === RED ? 'rgba(26,4,8,0.82)' : 'rgba(4,18,26,0.82)'; g.beginPath(); g.roundRect(x0, y0, x1 - x0, (y1 - y0) * k, 14 * SCALE); g.fill();
    g.strokeStyle = col; g.lineWidth = 2.5 * SCALE; g.stroke();
    g.globalAlpha = k;
    g.font = font(800, 24); g.textBaseline = 'middle'; g.textAlign = 'left';
    const blink = Math.floor(t * 4) % 2 === 0;
    g.beginPath(); g.arc(x0 + 26 * SCALE, y0 + 32 * SCALE, 7 * SCALE, 0, 7); g.fillStyle = blink ? col : dim; g.fill();
    g.fillStyle = col; spaced('IRIS  ·  ' + h.title, x0 + 44 * SCALE, y0 + 33 * SCALE, 3);
    g.fillStyle = dim; g.fillRect(x0 + 18 * SCALE, y0 + 58 * SCALE, x1 - x0 - 36 * SCALE, 2 * SCALE);
    let y = y0 + 62 * SCALE + ROW * SCALE / 2;
    g.font = font(700, 28);
    for (const [txt, ti] of h.items) {
      if (t >= ti) {
        const n = Math.floor(clamp((t - ti) / 0.28, 0, 1) * txt.length);
        g.fillStyle = col === RED ? '#ffe4e4' : '#e8fdff'; spaced(txt.slice(0, n), x0 + 22 * SCALE, y, 1.5);
        if (n < txt.length && blink) { g.fillStyle = col; g.fillRect(x0 + 24 * SCALE + g.measureText(txt.slice(0, n)).width + n * 1.5 * SCALE, y - 14 * SCALE, 12 * SCALE, 28 * SCALE); }
      }
      y += ROW * SCALE;
    }
    g.restore();
  }
}

function drawStatic() {}

// ---- the cold open's marks: the question on the freeze; the rewind; the tag
function pill(txt, x, y, bg, fg, px = 34, measure = false, k = 1) {
  g.save(); g.font = font(800, px);
  g.letterSpacing = `${2 * SCALE}px`;
  const w = g.measureText(txt).width + 44 * SCALE, h = (px + 26) * SCALE;
  const r = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  if (!measure) {
    g.translate(x, y); g.scale(k, k);
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
    g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill();
    g.shadowColor = 'transparent'; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 2 * SCALE);
  }
  g.restore();
  return r;
}
const HOOK_Q = [['Which one is the', null], ['real Sherlock?', 'real']];
function drawCold(t, measure = false) {
  const R_ = [];
  if (t >= FREEZE + 0.1 && t < REWIND) {
    const k = Math.min(spring(t, FREEZE + 0.1, { freq: 3.0, damp: 0.55 }), 1.08);
    g.save(); g.font = font(800, 74); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    HOOK_Q.forEach(([line, hot], i) => {
      const y = H * (0.085 + i * 0.055);
      const w = g.measureText(line).width;
      R_.push([W / 2 - w / 2 - 10 * SCALE, y - 50 * SCALE, W / 2 + w / 2 + 10 * SCALE, y + 50 * SCALE]);
      if (measure) return;
      g.save(); g.translate(W / 2, y); g.scale(k, k);
      g.strokeStyle = 'rgba(6,8,12,0.95)'; g.lineWidth = 14 * SCALE; g.strokeText(line, 0, 0);
      if (!hot) { g.fillStyle = '#ffffff'; g.fillText(line, 0, 0); } else {
        const words = line.split(' '); let xx = -w / 2; g.textAlign = 'left';
        for (const wd of words) { g.fillStyle = wd === hot ? RED : '#ffffff'; g.fillText(wd, xx, 0); xx += g.measureText(wd + ' ').width; }
      }
      g.restore();
    });
    g.restore();
  }
  if (t >= REWIND && t < INTRO) {
    if (!measure) {
      g.save(); g.fillStyle = 'rgba(0,0,0,0.18)';
      for (let y = 0; y < H; y += 6 * SCALE) g.fillRect(0, y, W, 2 * SCALE);
      const by = ((t - REWIND) * 2.6 % 1) * H; g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, by, W, 70 * SCALE);
      g.restore();
      g.save(); g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10 * SCALE;
      const x0 = 70 * SCALE, y0 = H * 0.2, s_ = 34 * SCALE;
      for (const dx of [0, s_ * 1.05]) { g.beginPath(); g.moveTo(x0 + dx + s_, y0 - s_ / 2); g.lineTo(x0 + dx, y0); g.lineTo(x0 + dx + s_, y0 + s_ / 2); g.closePath(); g.fill(); }
      g.font = font(800, 40); g.textBaseline = 'middle'; g.textAlign = 'left'; spaced('REWIND', x0 + s_ * 2.4, y0 + 2 * SCALE, 4);
      g.restore();
    }
    R_.push([40 * SCALE, H * 0.2 - 30 * SCALE, 380 * SCALE, H * 0.2 + 30 * SCALE]);
  }
  if (t >= INTRO && t < INTRO + 1.9) {
    const k = Math.min(spring(t, INTRO + 0.05, { freq: 3, damp: 0.55 }), 1.08) * (1 - ez(t, INTRO + 1.6, INTRO + 1.9));
    R_.push(pill('10 MINUTES EARLIER', W / 2, H * 0.075, 'rgba(10,12,18,0.88)', Y, 40, measure, Math.max(k, 0.001)));
  }
  return R_;
}

// ---- motion blur where things move (never across a cut)
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look];
    for (const c of [A, B, C3]) if (c.root.visible) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.pelvis));
    if (cane.visible) ps.push(wpos(cane, [0, 0.1, 0]));
    if (file.visible) ps.push(wpos(file));
    for (const o of papers.slice(0, 4)) if (o.visible) ps.push(wpos(o));
    if (hatProp.visible) ps.push(wpos(hatProp));
    ps.push(wpos(room.door, [0, 1, 0.8]), LENS());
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
  drawStatic(t); drawCold(t);
  drawHud(t); drawTop(t); drawCaption(t);
}

// ---- the face rule: no caption, HUD panel or banner over a face. faceCheck(t) lists every overlap.
function textRects(t) {
  const R = [];
  seek(t);
  g.font = font(800, 34); let w = g.measureText(SERIES).width + 270 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.04 + 24 * SCALE]]);
  g.font = font(600, 24); w = g.measureText(SUB).width + 120 * SCALE;
  if (!topHidden(t)) R.push(['sub', [W / 2 - w / 2, H * 0.064 - 20 * SCALE, W / 2 + w / 2, H * 0.064 + 20 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  for (const h of hudLayout(t)) R.push(['hud ' + h.h.title, h.rect]);
  drawCold(t, true).forEach((r) => R.push(['cold', r]));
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

// ---- the thumbnail: the freeze, the question on top
function thumb() {
  const t = FREEZE + 0.8;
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
  for (const [k, s_] of ['TWO SHERLOCKS.', 'ONE IS FAKE.'].entries()) { g.strokeText(s_, W / 2, H * 0.86 + k * 92 * SCALE); g.fillStyle = k === 1 ? RED : '#ffffff'; g.fillText(s_, W / 2, H * 0.86 + k * 92 * SCALE); }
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
  cues: { OFF, FREEZE, REWIND, INTRO, KNOCK1, DOOR1, AIN0, AIN1, MORNING, MATCH, AW0, AW1, DR0, DR1, LIFT0, BANG, PUTDOWN, FAKE1, BOTHHIM, HOFF_A, HOFF_B,
    STOP, NARROW, SAY, THANKS, TOOK, HIM, BOLT, TRIP, FLY0, LAND, PUSH0, PUSH1, NOTBAD, SC, WORD, NO, KNOCK2, DOOR2, COME, DUR, CUTS, TOPIN,
    IRIS: tl.chunks.filter((c) => c.who === 'iris').map((c) => [c.start, c.end]),
    HUDITEMS: HUDS.flatMap((h) => [h.t0, ...h.items.map((x) => x[1])]) },
};
window.__dbg = { storyT, seek, A, B, C3, MAN, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, faceCheck, faceBox, hudLayout, stand, cane, file, mask, MASK_P, FILE_FROM, posA, poseA, DROPX };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
