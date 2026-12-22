// HOLMES vs. THE MACHINE, round 9: The Parrot.
// Every frame is seek(t), a pure function of time. 221B on a grey, rainy afternoon. Somebody has sent Holmes a parrot.
// It opens its beak and Holmes comes out: "Not now, Iris." "Holmes. Why does the bird sound like you?" Iris is sure it
// is Moriarty's spy; Holmes, behind his paper, says it's a bird; the bird agrees, in his voice. Then, quietly, in a
// different voice: "Checkmate, Holmes." Nobody reacts (his eyes flick over the paper, once). He stands, leans into the
// bird, and tells it the diamond is in the cellar of Scotland Yard. "You just told the spy!" He opens the window: "I'm
// posting a letter." It flies. Next morning, a paper under the door: burglars caught in the cellar of Scotland Yard.
// "There never was a diamond." How did he know? Nobody in this house has ever said "Checkmate, Holmes"; somebody
// practises it, every night, to a bird. HOLMES 6. The parrot comes home, soaked, and shakes itself dry: "I hate him. I
// hate him!" "Holmes. Why does the bird sound like Moriarty?" Loop: the parrot, as Holmes: "Not now, Iris."
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, applyPose, poseBlend, walkParts } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildRoom, buildIrisStand, FIRE_X, BACK, DESK, ROOM_X, DOOR_Z0, DOOR_Z1 } from '../s3e4/lib/sets_221b.js';
import { buildSideTable } from '../s3e7/lib/night.js';
import { buildCup } from '../s3e8/lib/props.js';
import { buildParrot, buildPerch, buildPaper, buildSash, PERCH_H } from './lib/props.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
const wordT = (key, re, dflt) => tl.chunks.find((c) => c.key === key)?.words.find((w) => re.test(w.w))?.t ?? dflt;

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.parlor = { ...PRESETS.overcast, top: C_('#3a3a40'), hor: C_('#5a5a60'), sun: C_('#dfe6f0'), sunI: 0.5, hemiS: C_('#ffe8cc'), hemiG: C_('#5a4030'), hemiI: 1.0, fog: C_('#2a2420'), fogN: 30, fogF: 120, night: 0, cloudI: 0, sunDisc: 0 };
PRESETS.morning = { ...PRESETS.parlor, sun: C_('#fff0d8'), sunI: 0.85, hemiS: C_('#fff2dc'), hemiI: 1.15 };
env.clouds.visible = false;
const room = buildRoom(scene);
room.rain.material.opacity = 0.4;

// Holmes's chair; Iris on her little table at his left; the perch beyond her, in front of the desk and the window
const CH = [0.55, 0, -1.85], CRY = -0.55;
const cl = (x, z) => [CH[0] + x * Math.cos(CRY) + z * Math.sin(CRY), 0, CH[2] - x * Math.sin(CRY) + z * Math.cos(CRY)];
const SEAT = cl(0, -0.02), SEATYAW = CRY / Math.PI * 180;
const TB = [1.2, 0, -1.15];
const side = buildSideTable(scene, TB);
side.g.children[4].visible = false; side.g.children[5].visible = false;           // no cold tea on her table today
const stand = buildIrisStand(scene);
stand.g.position.set(TB[0], side.top + 0.002, TB[2]); stand.g.scale.setScalar(1.55);
const LENS = stand.j;
stand.g.traverse((o) => { if (o.isMesh && o.material.type === 'MeshToonMaterial') { const c = '#' + o.material.color.getHexString(); if (c === '#8a6a2c' || c === '#6e5222') { o.material = o.material.clone(); o.material.color.set(c === '#8a6a2c' ? '#b8822e' : '#7a4c1c'); } } });
const PP = [1.78, 0, -1.15];                                     // the perch
buildPerch(scene, PP);
const PS = 1.25;                                                 // the parrot's scale
const PAR = buildParrot(); scene.add(PAR.root); PAR.root.scale.setScalar(PS);
const PERCH_TOP = [PP[0], PERCH_H + 0.012, PP[2]];
// the window's lower sash, which he pushes up; the paper he reads; the morning paper; his tea
const WIN = [DESK[0], 1.82, BACK + 0.01];
const sash = buildSash(scene, [WIN[0], WIN[1] - 0.375, BACK + 0.06]);
const paper = buildPaper(scene, { w: 0.4, h: 0.52 });
const morning = buildPaper(scene, { head: ['BURGLARS CAUGHT', 'IN SCOTLAND YARD', 'CELLAR'], sub: '“We were told there was a diamond.”', w: 0.36, h: 0.48 });
const cup = buildCup(scene);

const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  sigh: { eye: [4.0, 3.2], brow: [[19, 5], [19, 5]], mouth: 'line' },
  sly: { eye: [4.0, 3.6], brow: [[17, 3], [22, -2]], mouth: 'smirk' },
});
patchRim(scene);
const prac = new Practicals(scene, 8);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _r = new THREE.Vector3();
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const D2R = Math.PI / 180;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) / D2R;
const toLocal = (pos, yaw, w) => { const dx = w[0] - pos[0], dz = w[2] - pos[2], y = yaw * D2R; return [dx * Math.cos(y) - dz * Math.sin(y), w[1] - pos[1], dx * Math.sin(y) + dz * Math.cos(y)]; };
const angLerp = (a, b, k) => a + (((b - a + 540) % 360) - 180) * k;
const hash = (n) => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

// ------------------------------------------------------------------ beat times
const NOTNOW = T('notnow'), WHY = T('why'), NARR = T('narr'), SPY = T('spy'), BIRD = T('bird'), BIRD2 = T('bird2');
const STARES = T('stares'), CHECK = T('check'), EVERY = T('every'), YARD = T('yard'), TOLD = T('told'), YARD2 = T('yard2');
const LETGO = T('letgo'), POST = T('post'), PAPER = T('paper'), NEVER = T('never'), HOW = T('how'), SAID = T('said');
const BEATS = T('beats'), PRACT = T('practise'), HATE = T('hate'), MORI = T('moriarty');
const TOPIN = TE('narr') + 0.3;
const NODIA = wordT('paper', /^Holmes/i, PAPER + 2.6);                 // "Holmes. There is no diamond."
const PAGE_T = BIRD2 + 0.25;                                           // he turns a page
const RISE0 = EVERY + 0.2, RISE1 = RISE0 + 0.9;                        // folds the paper, stands
const ARR1 = YARD - 0.3;                                               // at the perch
const W2_0 = TE('told') + 0.05, W2_1 = W2_0 + 1.5;                    // to the window
const SASH0 = W2_1 + 0.05, SASH1 = SASH0 + 0.55;
const FLY0 = TE('post') + 0.55, FLY1 = FLY0 + 1.5;                    // off the perch, out of the window
const MORN = FLY1 + 0.5;                                               // the cut to the next morning
const SLIDE0 = MORN + 0.95, SLIDE1 = SLIDE0 + 0.5;                    // the paper under the door
const SCORE_T = TE('practise') + 0.1;
const RET0 = TE('practise') + 0.35, RET1 = HATE - 0.75;               // it comes home
const SHAKE0 = RET1 + 0.1, SHAKE1 = SHAKE0 + 0.55;
const SIPS = [NEVER - 1.0, TE('said') + 0.15];
// the flashback: while he quotes it, we see (and hear the beak of) the moment again
const FB0 = wordT('said', /checkmate/i, SAID + 0.5) - 0.12, FB1 = wordT('said', /^nobody/i, SAID + 1.9) - 0.1;
const inFB = (t) => t >= FB0 && t < FB1;
const isMorning = (t) => t >= MORN;

// ------------------------------------------------------------------ the parrot
const toIris_ = yawTo(PP, TB);
const WIN_IN = [WIN[0] + 0.05, 1.38, BACK + 0.3], WIN_OUT = [WIN[0] - 0.05, 1.5, BACK - 0.35];
// a flight: a hop up, a curve, the landing (or the window)
const bez = (a, b, c, u) => lerp3(lerp3(a, b, u), lerp3(b, c, u), u);
let H_HEAD = [0, 1.5, 0];                                   // Holmes's head, filled in by pose()
function parrotState(t) {
  const lv = Math.max(venv('parrot_h', t), venv('parrot_m', t));
  const talking = tl.chunks.some((c) => c.who.startsWith('parrot') && t >= c.start - 0.03 && t <= c.end + 0.03);
  const S = { jaw: talking ? clamp(lv * 1.3, 0, 1) : 0, flapL: 0, flapR: 0, bob: 0, lean: 0, tilt: 0, turn: 0, look: 0, blink: 0, lids: 0, fluff: 0, tail: 0, wet: 0, shake: 0 };
  let pos = [...PERCH_TOP], yaw = toIris_, vis = true;
  // idle: a bob, blinks, little head tilts
  S.bob = 0.004 * Math.sin(t * 5.3) + (talking ? 0.01 * lv : 0);
  for (let k = 0; k < 40; k++) { const bt = 0.7 + k * 1.63 + 0.5 * hash(k); S.blink = Math.max(S.blink, bump(t, bt, bt + 0.16, 0.06)); }
  S.tilt = 0.25 * Math.sin(t * 0.9) * (talking ? 0.3 : 1);
  if (talking) S.lean = 0.12 * lv;
  // "It's a bird, Iris!": a little dance on the perch
  S.flapL = S.flapR = 0.5 * bump(t, BIRD2 - 0.1, TE('bird2') + 0.1, 0.1) * (0.5 + 0.5 * Math.sin(t * 30));
  // "And it stares at me.": it stares back, leaning in, eyes narrowed
  const st = bump(t, STARES - 0.1, CHECK - 0.2, 0.25);
  S.lean += 0.25 * st; S.lids = Math.max(S.lids, 0.45 * st); S.tilt += 0.35 * st;
  // "Checkmate, Holmes.": quiet, turned toward him
  const toH = clamp((((yawTo(PERCH_TOP, H_HEAD) - toIris_ + 540) % 360) - 180) * D2R, -1.5, 1.5);
  const ck = bump(t, CHECK - 0.25, TE('check') + 0.3, 0.2);
  S.turn += toH * 0.8 * ck; S.lids = Math.max(S.lids, 0.2 * ck);
  // Holmes leans in: it leans in too, head on one side, listening hard
  const ls = bump(t, YARD - 0.4, TE('yard') + 0.2, 0.3);
  S.turn += toH * 0.9 * ls; S.tilt += 0.55 * ls; S.lean += 0.15 * ls;
  // "Scotland Yard! Scotland Yard!": wings out, bouncing
  const yy = bump(t, YARD2 - 0.1, TE('yard2') + 0.2, 0.1);
  S.flapL = Math.max(S.flapL, yy * (0.55 + 0.45 * Math.sin(t * 26))); S.flapR = Math.max(S.flapR, yy * (0.55 + 0.45 * Math.sin(t * 26 + 0.4)));
  S.bob += 0.02 * yy * Math.abs(Math.sin(t * 13)); S.fluff = 0.4 * yy;
  // he opens the window; it looks at him, at the window, and goes
  const lw = ez(t, SASH1 - 0.2, SASH1 + 0.3) * (1 - ez(t, FLY0 - 0.3, FLY0));
  S.turn += clamp((((yawTo(PERCH_TOP, WIN_IN) - toIris_ + 540) % 360) - 180) * D2R, -1.5, 1.5) * lw;
  if (t >= FLY0 - 0.3 && t < FLY1) {
    const u = ez(t, FLY0, FLY1, (x) => x);
    const a = PERCH_TOP, b = [lerp(PP[0], WIN_IN[0], 0.5), 1.75, lerp(PP[2], WIN_IN[2], 0.4)];
    const p1 = bez(a, b, WIN_IN, ez(t, FLY0, FLY0 + 1.0, ease.sineInOut));
    pos = t < FLY0 + 1.0 ? p1 : lerp3(WIN_IN, WIN_OUT, ez(t, FLY0 + 1.0, FLY1, ease.sineIn));
    yaw = angLerp(toIris_, yawTo(PERCH_TOP, WIN_IN), ez(t, FLY0 - 0.3, FLY0 + 0.15));
    const fl = ez(t, FLY0 - 0.05, FLY0 + 0.05);
    S.flapL = S.flapR = fl * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 7));
    S.lean = -0.9 * fl + 1.3 * fl * ez(t, FLY0 + 0.1, FLY0 + 0.4); S.tail = -0.4 * fl; S.turn = 0; S.tilt = 0; S.jaw = 0;
    void u;
  }
  if (t >= FLY1 && t < RET0) vis = false;
  if (t >= RET0) {
    // home, soaked: in through the window, onto the perch, a shake, and a lot to say
    const u = ez(t, RET0, RET1, ease.sineOut);
    const b = [lerp(PP[0], WIN_IN[0], 0.5), 1.8, lerp(PP[2], WIN_IN[2], 0.5)];
    pos = t < RET0 + 0.35 ? lerp3(WIN_OUT, WIN_IN, ez(t, RET0, RET0 + 0.35)) : bez(WIN_IN, b, PERCH_TOP, ez(t, RET0 + 0.35, RET1, ease.sineInOut));
    yaw = angLerp(yawTo(WIN_IN, PERCH_TOP), toIris_, ez(t, RET1 - 0.25, RET1 + 0.2));
    const fl = 1 - ez(t, RET1 - 0.1, RET1 + 0.08);
    if (fl > 0) { S.flapL = S.flapR = fl * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 7)); S.lean = 0.4 * fl; S.tail = -0.3 * fl; S.turn = 0; S.tilt = 0; S.jaw = 0; }
    S.wet = 1 - 0.85 * ez(t, SHAKE0, SHAKE1);
    const sk = bump(t, SHAKE0, SHAKE1, 0.08);
    S.shake = sk * Math.sin((t - SHAKE0) * 2 * Math.PI * 9); S.fluff = 0.6 * sk;
    S.blink = Math.max(S.blink, sk);
    // "I hate him. I hate him!": fluffed up, stamping, wings half out
    const hh = bump(t, HATE - 0.1, TE('hate') + 0.25, 0.1);
    S.fluff = Math.max(S.fluff, 0.8 * hh); S.lids = Math.max(S.lids, 0.4 * hh);
    S.flapL = Math.max(S.flapL, hh * (0.35 + 0.35 * Math.sin(t * 22))); S.flapR = Math.max(S.flapR, hh * (0.35 + 0.35 * Math.sin(t * 22 + 1)));
    S.bob += 0.015 * hh * Math.abs(Math.sin(t * 9));
    // Iris's question: it turns its head to her and stares, guilty, then the loop
    S.lids = Math.max(S.lids, 0.25 * ez(t, MORI, MORI + 0.3) * (1 - ez(t, DUR - 0.6, DUR - 0.1)));
    S.tilt += 0.3 * ez(t, MORI + 0.4, MORI + 0.9) * (1 - ez(t, DUR - 0.7, DUR - 0.1));
  }
  return { S, pos, yaw, vis };
}

// ------------------------------------------------------------------ Iris: where her lens looks, how wide
function irisRing(t) {
  const lv = venv('iris', t);
  let k = 0.5 + 0.3 * lv, glow = 0.55 + 0.4 * lv;
  k += 0.35 * bump(t, WHY - 0.1, TE('why') + 0.3, 0.12);                  // outraged
  k -= 0.3 * bump(t, STARES - 0.05, CHECK - 0.3, 0.2);                    // the staring contest: a squint
  k += 0.4 * bump(t, TOLD - 0.05, TE('told') + 0.3, 0.1) + 0.35 * bump(t, LETGO - 0.05, TE('letgo') + 0.3, 0.1);
  k += 0.3 * bump(t, NODIA - 0.05, TE('paper') + 0.3, 0.12);
  k += 0.3 * bump(t, MORI - 0.05, DUR + 1, 0.15);
  return [clamp(k, 0, 1), clamp(glow, 0, 1.2)];
}
let ICU_EYE = null;
function irisLook(t, parrotHead, holmesHead, paperW) {
  // mostly at the bird; at Holmes when she talks to him; at the paper by the door in the morning
  let tg = parrotHead;
  const toH = Math.max(bump(t, SPY + 0.7, TE('spy') + 0.2, 0.25), bump(t, EVERY - 0.1, TE('every') + 0.6, 0.3), bump(t, TOLD - 0.15, TE('told') + 0.3, 0.2), bump(t, LETGO - 0.15, TE('post') + 0.4, 0.2));
  tg = lerp3(tg, holmesHead, toH);
  if (isMorning(t)) {
    tg = lerp3(paperW, holmesHead, ez(t, NODIA - 0.3, NODIA));
    tg = lerp3(tg, parrotHead, ez(t, RET0 + 0.3, RET1));
  }
  // in her close-ups she turns to us when she talks (not while she glares at the bird)
  const tw = Math.max(0, ...tl.chunks.filter((c) => c.who === 'iris' && c.key !== 'stares' && c.key !== 'moriarty').map((c) => bump(t, c.start - 0.25, c.end + 0.3, 0.2)));
  if (ICU_EYE) tg = lerp3(tg, ICU_EYE, 0.85 * tw);
  return tg;
}

// ------------------------------------------------------------------ Holmes
const talkH = (() => {
  const CHK = tl.chunks.filter((x) => x.who === 'holmes');
  const voice = (t) => CHK.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05);
  const env_ = (t) => venv('holmes', t);
  function talkExpr(base, open) {
    const lv = Math.round(clamp(open, 0, 1) * 6), name = `${base}~${lv}`;
    if (!HO.exprs[name]) HO.exprs[name] = { ...HO.exprs[base], mouth: 'talk', open: lv / 6 };
    return name;
  }
  return { env: env_, face(t, quiet) { if (!voice(t)) return quiet; return talkExpr(quiet, Math.max(env_(t + 0.03), 0.85 * env_(t - 0.02)) * 0.8); } };
})();
const STANDF = cl(0, 0.42);                                          // just in front of his chair
const HPP = [PP[0] + 0.52, 0, PP[2] + 0.1];                         // at the perch's right
const WAY = [2.78, 0, -1.4], WINP = [2.72, 0, -2.08];              // round the perch, to the window's right
const RAIL = [WIN[0] + 0.45, 1.1, BACK + 0.12];
function seated(t, morningCup) {
  const P_ = { pos: SEAT, yaw: SEATYAW, seat: 0.43, hipL: [-84, 0, 9], hipR: [-84, 0, -9], kneeL: 78, kneeR: 84, ankleL: -6, ankleR: -2, chest: [-6, 0, 2] };
  const talk = talkH.env(t);
  if (!morningCup) {
    // reading: the paper up in both hands, low enough to see his eyes over it
    const pg = bump(t, PAGE_T, PAGE_T + 0.7, 0.25);
    P_.armL = { ik: [0.18 + 0.08 * pg, 0.98, 0.34], pole: [0.9, -0.4, -0.3] };
    P_.armR = { ik: [-0.18, 0.98, 0.34], pole: [-0.9, -0.4, -0.3] };
    const flick = bump(t, CHECK + 0.15, TE('check') + 0.55, 0.12);
    P_.head = [8 - 8 * flick, 4 + 26 * flick, 0];
    let ex = 'flat';
    if (t >= BIRD - 0.1) ex = 'bored';
    if (flick > 0.3) ex = 'deducing';
    P_.expr = talkH.face(t, ex);
    P_._flick = flick;
    return P_;
  }
  // the next morning: tea
  const sip = Math.max(...SIPS.map((s) => bump(t, s, s + 1.0, 0.3)));
  P_.armL = { ik: [0.36, 0.73, 0.2], pole: [0.9, -0.4, -0.3] };
  P_.armR = { ik: lerp3([-0.14, 0.86, 0.3], SIP_L, sip), pole: [-0.9, -0.5, -0.4] };
  P_.head = [4 - 3 * talk, 18 - 4 * talk, 0];
  let ex = 'smug';
  if (t >= HOW - 0.1) ex = 'flat';
  if (t >= SAID - 0.1) ex = 'deducing';
  if (t >= PRACT - 0.1) ex = 'sly';
  if (t >= TE('practise')) ex = 'smug';
  if (t >= HATE - 0.1) ex = 'happy';
  P_.expr = talkH.face(t, ex);
  P_._sip = sip;
  return P_;
}
function walkTo(t, t0, t1, pts, yawEnd) {
  // along a polyline of [x,0,z] points, eased; legs from walkParts
  const L = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); L.push(d); tot += d; }
  const u = ez(t, t0, t1, ease.sineInOut), d = u * tot;
  let acc = 0, pos = pts[pts.length - 1], seg = L.length - 1;
  for (let i = 0; i < L.length; i++) { if (d <= acc + L[i]) { pos = lerp3(pts[i], pts[i + 1], (d - acc) / L[i]); seg = i; break; } acc += L[i]; }
  const yw = yawTo(pts[seg], pts[seg + 1]);
  const amt = bump(t, t0, t1, 0.25);
  const P_ = { pos, yaw: angLerp(yw, yawEnd, ez(t, t1 - 0.3, t1 + 0.1)), ...walkParts(d / 0.32 * Math.PI, 'walk', amt), head: [4, 0, 0] };
  return P_;
}
function poseH(t) {
  if (isMorning(t)) return seated(t, true);
  if (t < RISE0) return seated(t, false);
  const yawP = yawTo(HPP, PERCH_TOP);
  const standAt = (pos, yaw) => ({ pos, yaw, hipL: [0, 0, 0], hipR: [0, 0, 0], kneeL: 2, kneeR: 2, ankleL: 0, ankleR: 0, chest: [2, 0, 0], head: [0, 0, 0], armL: { sh: [6, 0, 6], el: -14 }, armR: { sh: [6, 0, -6], el: -14 } });
  if (t < RISE1) {
    const A = seated(RISE0 - 0.01, false), B = standAt(STANDF, SEATYAW);
    A.armL = { ik: [0.36, 0.73, 0.2], pole: [0.9, -0.4, -0.3] };
    A.chest = [18, 0, 2];
    return { _blend: [A, B, ez(t, RISE0 + 0.15, RISE1, ease.sineInOut)], expr: 'deducing' };
  }
  let P_;
  if (t < W2_0) {
    P_ = t < ARR1 ? walkTo(t, RISE1, ARR1, [STANDF, HPP], yawP) : standAt(HPP, yawP);
    // leaning in to the bird, slow and loud
    const lean = bump(t, YARD - 0.5, TE('yard') + 0.15, 0.35);
    P_.chest = [2 + 22 * lean, 0, 0]; P_.head = [6 - 6 * lean, -8 * lean, 10 * lean];
    P_.armR = { sh: [6 + 10 * lean, 0, -6], el: -14 - 30 * lean };
    P_.wristR = [0, 0, 0];
    P_.armL = { ik: [0.12, 1.05 + 0.1 * lean, 0.02], pole: [0.6, -0.6, -0.6] };          // a hand behind his back? no: at his chest
    P_.armL = { sh: [-30 * lean, 0, 6], el: -60 * lean };
    let ex = 'deducing';
    if (t >= YARD - 0.2) ex = 'sly';
    if (t >= TOLD) ex = 'bored';
    P_.expr = talkH.face(t, ex);
    return P_;
  }
  const yawW = yawTo(WINP, RAIL);
  if (t < W2_1) { P_ = walkTo(t, W2_0, W2_1, [HPP, WAY, WINP], yawW); P_.expr = 'flat'; return P_; }
  P_ = standAt(WINP, yawW);
  // the sash: both hands on the rail, up it goes
  const on = ez(t, SASH0 - 0.15, SASH0 + 0.15) * (1 - ez(t, SASH1 + 0.1, SASH1 + 0.45));
  const up = ez(t, SASH0 + 0.1, SASH1, ease.cubicInOut);
  const rail = add3(RAIL, [0, 0.62 * up, 0]);
  const rl = toLocal(WINP, yawW, add3(rail, [0.12, 0, 0])), rr = toLocal(WINP, yawW, add3(rail, [-0.12, 0, 0]));
  P_.armL = { ik: lerp3([0.25, 0.85, 0.1], rl, on), pole: [0.8, -0.4, -0.4] };
  P_.armR = { ik: lerp3([-0.25, 0.85, 0.1], rr, on), pole: [-0.8, -0.4, -0.4] };
  P_.chest = [2 + 14 * on, 0, 0];
  // "I'm posting a letter.": round to her, a little smile
  const back = ez(t, LETGO - 0.2, LETGO + 0.3, ease.sineInOut);
  P_.yaw = angLerp(yawW, yawTo(WINP, TB), back * 0.85);
  P_.head = [6, 0, 0];
  // the bird goes past him: he watches it out
  const watch = ez(t, FLY0 - 0.1, FLY0 + 0.5);
  P_.head = [6 + 4 * watch, -40 * watch, 0];
  let ex = 'flat';
  if (t >= POST - 0.1) ex = 'sly';
  P_.expr = talkH.face(t, ex);
  return P_;
}
let SIP_L = [-0.04, 1.3, 0.22];
const PAPER_TABLE = [TB[0] - 0.02, side.top + 0.006, TB[2] + 0.16];

// ------------------------------------------------------------------ pose(ts): everything but the camera
function applyAny(c, P) { if (P._blend) { const [A, B, k] = P._blend; poseBlend(c, A, B, k); } else applyPose(c, P); }
function pose(ts) {
  const PH = poseH(ts);
  applyAny(HO, PH);
  HO.root.updateMatrixWorld(true);
  // the parrot
  H_HEAD = headOf(HO, 0);
  const ps = parrotState(ts);
  PAR.root.visible = ps.vis;
  PAR.root.position.set(...ps.pos); PAR.root.rotation.set(0, ps.yaw * D2R, 0);
  PAR.set(ps.S);
  PAR.root.updateMatrixWorld(true);
  const pHead = wpos(PAR.head, [0, 0, 0]);
  // his paper: in his hands; folded onto her table; gone by the morning
  if (ts < RISE0 + 0.35) {
    const l = wpos(HO.parts.armL.hand, [0, -0.03, 0.02]), r = wpos(HO.parts.armR.hand, [0, -0.03, 0.02]);
    const mid = lerp3(l, r, 0.5);
    paper.g.position.set(mid[0], mid[1] - 0.2, mid[2]);
    paper.g.rotation.order = 'YXZ';
    paper.g.rotation.set(0.12, Math.atan2(r[2] - l[2], -(r[0] - l[0])), 0);
    const pg = bump(ts, PAGE_T, PAGE_T + 0.7, 0.25);
    paper.g.scale.set(1 - 0.5 * pg, 1, 1);
    paper.g.visible = true;
  } else if (!isMorning(ts)) {
    paper.g.position.set(...PAPER_TABLE); paper.g.rotation.set(-Math.PI / 2, 0, 0.3); paper.g.scale.set(0.5, 0.5, 1); paper.g.visible = true;
  } else paper.g.visible = false;
  // the morning paper, under the door
  {
    const u = ez(ts, SLIDE0, SLIDE1, ease.cubicOut);
    const z0 = (DOOR_Z0 + DOOR_Z1) / 2;
    morning.g.visible = isMorning(ts) && ts >= SLIDE0 - 0.05;
    morning.g.position.set(-ROOM_X - 0.25 + 0.62 * u, 0.004, z0);
    morning.g.rotation.set(-Math.PI / 2, 0, Math.PI / 2 + 0.3 * (1 - u) + 0.04);
  }
  // the sash
  const up = isMorning(ts) ? 0.62 : ez(ts, SASH0 + 0.1, SASH1, ease.cubicInOut) * 0.62;
  sash.g.position.y = WIN[1] - 0.375 + up;
  // Iris
  const [rk, rg] = irisRing(ts);
  stand.g.updateMatrixWorld(true);
  const sw = stand.sw.getWorldPosition(_v).toArray();
  const tg = irisLook(ts, pHead, headOf(HO, 0.02), morning.g.position.toArray());
  stand.aim(Math.atan2(tg[0] - sw[0], tg[2] - sw[2]), Math.atan2(-(tg[1] - sw[1]), Math.hypot(tg[0] - sw[0], tg[2] - sw[2])));
  stand.at(rk, rg);
  // his tea
  if (!isMorning(ts)) cup.position.set(DESK[0] - 0.45, 0.795, DESK[2] + 0.2), cup.rotation.set(0, 0, 0);
  else { const hw = wpos(HO.parts.armR.hand, [0, -0.06, 0.04]); cup.position.set(hw[0], hw[1] - 0.04, hw[2]); cup.rotation.set(0, 0, 0.35 * (PH._sip || 0)); }
  // the room: rain, then a clear morning
  room.fire.forEach((f, i) => { const k = 0.9 + 0.15 * Math.sin(ts * 5 + i * 1.7) + 0.08 * Math.sin(ts * 13 + i); f.scale.set(0.08, 0.14 * k, 0.06); });
  room.clock[0].rotation.z = -ts * 0.05 - (isMorning(ts) ? 2.2 : 0); room.clock[1].rotation.z = -ts * 0.6;
  room.rainT.offset.y = ts * 0.32;
  room.rain.material.opacity = isMorning(ts) ? 0.0 : 0.4;
  room.daylight.material.opacity = isMorning(ts) ? 0.12 : 0.0;
  return { pHead };
}
{ applyPose(HO, seated(SIPS[0] + 1, true)); HO.root.updateMatrixWorld(true); const m = wpos(HO.parts.headJ, [0.0, 0.0, 0.17]); SIP_L = toLocal(SEAT, SEATYAW, m); }
const at_ = (t, fn) => { pose(t); return fn(); };
const LENS_W = () => LENS.getWorldPosition(new THREE.Vector3()).toArray();
const PHEAD = () => wpos(PAR.head, [0, 0, 0]);

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6) => ({ eye, look: tgt, fov, ap });
const nudge = (s, k = 0.06) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const norm2 = (v) => { const l = Math.hypot(v[0], v[2]); return [v[0] / l, 0, v[2] / l]; };
// the parrot, close, from Iris's side (the opening and the end, matched for the loop)
const PH0 = at_(0.5, PHEAD), LW0 = at_(0.5, LENS_W);
const dPI = norm2(sub3(LW0, PH0));
const PCU = look(add3(add3(PH0, dPI, 0.8), [0.1, -0.06, 0.42]), add3(PH0, [0, -0.02, 0]), 32, 1.0);
// Iris, close, from the bird's side
const ICU = look(add3(LW0, [0.24, -0.035, 0.76]), add3(LW0, [0, -0.035, 0]), 32, 1.0);
ICU_EYE = add3(ICU.eye, [0, 0.25, 0]);
// the room: Holmes in his chair behind his paper, Iris, the bird
const WIDE = look([1.25, 1.62, 2.9], [1.2, 1.0, -1.4], 46, 0.35);
// Holmes in his chair, close (reading; and with tea in the morning)
const HSE = at_(BIRD + 0.3, () => headOf(HO, 0.05));
const fwdS = [Math.sin(CRY + 0.25), 0, Math.cos(CRY + 0.25)];
const HSC = look(add3(HSE, [fwdS[0] * 1.2 + 0.1, -0.025, fwdS[2] * 1.2]), add3(HSE, [0, -0.025, 0]), 34, 0.9);
const HSM = at_(NEVER + 0.3, () => headOf(HO, 0.05));
const HSC2 = look(add3(HSM, [fwdS[0] * 1.2 + 0.1, -0.025, fwdS[2] * 1.2]), add3(HSM, [0, -0.025, 0]), 34, 0.9);
// the staring contest: side on, the two of them
const MID = lerp3(PH0, LW0, 0.5);
void MID;
const STR = look(add3(add3(LW0, dPI, 0.42), [0.06, 0.16, 0.1]), add3(PH0, [0, -0.08, 0]), 38, 0.8);
// the clue: the bird big in the foreground, Holmes behind his paper
const CLU = look(add3(PH0, [0.7, 0.02, 1.05]), lerp3(at_(CHECK, () => headOf(HO, -0.05)), PH0, 0.52), 44, 0.5);
// he leans in to the bird: the two faces, side on
const HL = at_(YARD + 0.8, () => headOf(HO, 0.0));
const LEAN = look(add3(lerp3(HL, PH0, 0.5), [0.22, -0.05, 1.45]), add3(lerp3(HL, PH0, 0.5), [0, -0.05, 0]), 38, 0.8);
// the window: he opens it; the bird goes
const WINW = look([1.55, 1.5, 0.5], [2.25, 1.35, -2.1], 44, 0.4);
const HW = at_(POST + 0.3, () => headOf(HO, 0.05));
const HWC = look(add3(HW, [-0.95, -0.025, 0.55]), add3(HW, [0, -0.025, 0]), 34, 0.9);
// the morning: the window, clear; the door; the paper
const MWIN = look([0.75, 1.5, 0.7], [1.85, 1.45, -2.4], 44, 0.4);
const DPAP = look([-ROOM_X + 0.98, 0.78, (DOOR_Z0 + DOOR_Z1) / 2 + 0.02], [-ROOM_X + 0.36, 0.0, (DOOR_Z0 + DOOR_Z1) / 2], 36, 0.8);
const ICUM = ICU;
pose(0);
const SHOTS = [
  [0, PCU, nudge(PCU)],
  [WHY - 0.12, ICU, nudge(ICU)],
  [NARR - 0.1, WIDE, nudge(WIDE, 0.08)],
  [SPY - 0.12, ICU, nudge(ICU)],
  [BIRD - 0.12, HSC, nudge(HSC)],
  [BIRD2 - 0.12, PCU, nudge(PCU)],
  [STARES - 0.12, STR, nudge(STR)],
  [CHECK - 0.35, CLU, nudge(CLU, 0.05)],
  [EVERY - 0.12, ICU, nudge(ICU)],
  [RISE0 + 0.4, WIDE, nudge(WIDE, 0.06)],
  [YARD - 0.12, LEAN, nudge(LEAN)],
  [TOLD - 0.12, ICU, nudge(ICU)],
  [YARD2 - 0.12, PCU, nudge(PCU)],
  [TE('yard2') + 0.2, WINW, nudge(WINW, 0.05)],
  [LETGO - 0.12, ICU, nudge(ICU)],
  [POST - 0.12, HWC, nudge(HWC)],
  [FLY0 - 0.35, WINW, nudge(WINW, 0.05)],
  [MORN, MWIN, nudge(MWIN)],
  [SLIDE0 - 0.2, DPAP, nudge(DPAP, 0.08)],
  [NODIA - 0.12, ICUM, nudge(ICUM)],
  [NEVER - 0.12, HSC2, nudge(HSC2)],
  [HOW - 0.12, ICUM, nudge(ICUM)],
  [SAID - 0.12, HSC2, nudge(HSC2)],
  [FB0, CLU, nudge(CLU, 0.1)],
  [FB1, HSC2, nudge(HSC2)],
  [BEATS - 0.12, ICUM, nudge(ICUM)],
  [PRACT - 0.12, HSC2, nudge(HSC2)],
  [RET0 - 0.1, WINW, nudge(WINW, 0.05)],
  [RET1 - 0.15, PCU, nudge(PCU)],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A_, B_], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A_, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B_, ease: S_ });
});
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 700);

// ------------------------------------------------------------------ light & grade
const G = { bloom: 0.45, thr: 0.82, expo: 1.08, sat: 1.0, con: 1.06, vig: 0.38, lift: [0.01, 0.01, 0.02], gain: [1.0, 0.99, 1.02], fade: 0, fadeCol: [0, 0, 0] };
const GM = { ...G, expo: 1.14, sat: 1.06, gain: [1.04, 1.0, 0.96], lift: [0.015, 0.012, 0.01] };
const GF = { ...G, sat: 0.25, con: 1.12, vig: 0.75, gain: [1.08, 0.98, 0.84], lift: [0.03, 0.02, 0.0], fadeCol: [1, 0.96, 0.88] };
const gradeFor = (t) => {
  if (inFB(t)) return { ...GF, fade: 0.55 * (1 - ez(t, FB0, FB0 + 0.15)) };
  if (!isMorning(t)) return { ...G, fade: ez(t, MORN - 0.35, MORN) };
  if (t >= FB1 && t < FB1 + 0.2) return { ...GM, fade: 0.45 * (1 - ez(t, FB1, FB1 + 0.12)), fadeCol: [1, 0.96, 0.88] };
  return { ...GM, fade: 1 - ez(t, MORN, MORN + 0.4) };
};

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  const ts = inFB(t) ? CHECK - 0.15 + (t - FB0) : t;
  pose(ts);
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  const pre = isMorning(ts) ? 'morning' : 'parlor';
  env.update(t, [[-1e6, pre], [1e6, pre]], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: isMorning(ts) ? [0.3, 0.7, -0.65] : [0.35, 0.75, 0.55] });
  prac.begin();
  prac.put([FIRE_X, 0.35, BACK + 0.9], '#ff8a40', (isMorning(ts) ? 0.3 : 0.5) + 0.08 * Math.sin(ts * 5) + 0.05 * Math.sin(ts * 13), 4.5, 1.6);
  prac.put([WIN[0] + 0.3, 2.45, BACK + 0.45], isMorning(ts) ? '#fff0d0' : '#c8d4ea', isMorning(ts) ? 0.75 : 0.5, 5.5, 1.3);
  prac.end();
  setRim(camera, [-0.4, 0.5, -0.75], '#ffe2c0', 0.5);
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
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', NAVY = '#0e1424', BR = '#f0c450';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const SERIES = 'HOLMES vs. THE MACHINE';
const topHidden = (t) => t < TOPIN || inFB(t);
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
  const won = t >= SCORE_T;
  digit(won ? '6' : '5', Y, x, H * 0.04, Math.min(spring(t, won ? SCORE_T : TOPIN, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
  digit('4', CY, x - GAP, H * 0.04, Math.min(spring(t, TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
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
const HOT = /^(iris|spy|bird|stares|checkmate|everything|diamond|yard|told|go|letter|burglars|never|his|beats|night|hate|moriarty)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', "holmes's": "Holmes's", iris: 'Iris', i: 'I', "i'm": "I'm", "i've": "I've", "i'm": "I'm", moriarty: 'Moriarty', "moriarty's": "Moriarty's", ai: 'AI', "it's": "it's", "you're": "you're", "we": "we", scotland: 'Scotland', yard: 'Yard', checkmate: 'Checkmate' };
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
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'], parrot_h: ['PARROT', PG, 'rgba(12,32,10,0.9)', '#0c2a0a'], parrot_m: ['PARROT', PG, 'rgba(12,32,10,0.9)', '#0c2a0a'] };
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
  const tint = L.who === 'iris' ? '#d8fcff' : L.who.startsWith('parrot') ? '#e6ffd8' : '#ffffff';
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
const HOOK = [[0.5, TE('narr') - 0.1, ['Spot how Holmes wins', 'before he tells you.'], BR, 'wins', null], [FLY0 - 0.25, MORN - 0.05, ['Why did Holmes', 'tell the spy?'], BR, 'spy?', 0.6], [MORN + 0.15, SLIDE1 + 0.2, ['Next morning.'], BR, 'morning.', 0.44]];
function drawHook(t, measure = false) {
  const R_ = [];
  for (const [a, b, ls, col, hot, yy] of HOOK) {
    if (t < a || t >= b) continue;
    const k = Math.min(spring(t, a, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, b - 0.2, b));
    g.save(); g.font = font(800, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const y0 = H * (yy ?? (t < TOPIN ? 0.07 : 0.17));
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
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), LENS_W(), PHEAD(), wpos(PAR.wings[0].inner, [0, -0.1, 0]), wpos(PAR.wings[1].inner, [0, -0.1, 0]), morning.g.position.toArray(), wpos(sash.g)];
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
  drawHook(t);
  drawTop(t); drawCaption(t);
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
const faceBoxes = () => {
  const o = [];
  const hb = boxAt(headOf(HO, 0.1), 0.13); if (hb) o.push(['holmes', hb]);
  const lb = boxAt(LENS_W(), 0.075, camera, [1.15, 1.15, 1.15]); if (lb) o.push(['iris', lb]);
  if (PAR.root.visible) { const pb = boxAt(PHEAD(), 0.075 * PS, camera, [1.15, 1.25, 1.25]); if (pb) o.push(['parrot', pb]); }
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
  for (const [nm, f] of faceBoxes()) for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn);
  return hits;
}

// ---- the thumbnail
const THUMB_T = +(q.get('thumbT') || 28.0);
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
  for (const [k, s_] of ['HIS NEW PARROT', 'IS A SPY.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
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
  cues: { FB0, FB1, CHECK, TOPIN, PAGE_T, RISE0, RISE1, ARR1, W2_0, W2_1, SASH0, SASH1, FLY0, FLY1, MORN, SLIDE0, SLIDE1, SCORE_T, RET0, RET1, SHAKE0, SHAKE1, SIPS, DUR, CUTS },
};
window.__dbg = { drawHook, HOOK, TOPIN, seek, pose, HO, PAR, stand, wpos, headOf, T, TE, rig, camera, applyPose, THREE, scene, faceCheck, faceBoxes, poseH, parrotState, SEAT, PHEAD, LENS_W };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
