// HOLMES vs. THE MACHINE, round 6: Two Irises.
// Every frame is seek(t), a pure function of time. 221B the morning after round 5, grey light and rain. Moriarty's
// parcel lies open on a little round table: two brass lenses face up on red velvet. Both light up: "Holmes, it's me."
// One is Iris; one is Moriarty's copy. Holmes sits and tests them: his name, a sum, a joke. They answer together, word
// for word. Then the one question the real Iris cannot answer: "Last night. At one percent. What did I say?" L: "I don't
// know. I was off." R: "You said, thank you, Iris." He did. Only one other person was listening. He lays the card from
// round 5 beside R. "Clever." R goes red; into the teapot it goes; HOLMES 4. "Say it again. I'm recording." "No." She
// goes in his pocket, glowing: "Battery: 100%. I can wait." Loop: the two lenses light up on the velvet.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow moves only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, applyPose } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildRoom, FIRE_X, BACK, DESK } from '../s3e4/lib/sets_221b.js';
import { buildChair } from '../s2e2/lib/sets2.js';
import { buildLens } from '../s3e5/lib/sets_street.js';
import { buildTable, buildParcel, buildTeapot, buildCard, buildPocketGlow, SLOT, TABLE_H } from './lib/props.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.parlor = { ...PRESETS.overcast, top: C_('#3a3a40'), hor: C_('#5a5a60'), sun: C_('#dfe6f0'), sunI: 0.5, hemiS: C_('#ffe8cc'), hemiG: C_('#5a4030'), hemiI: 1.0, fog: C_('#2a2420'), fogN: 30, fogF: 120, night: 0, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false;
const room = buildRoom(scene);
const SEAT = [-0.2, 0, 0.0];                         // Holmes's chair; he faces +z, toward the camera side
const TABLE = [-0.2, 0, 0.5];
const chair = buildChair(scene, SEAT, Math.PI);
buildTable(scene, TABLE);
const PARCEL = [TABLE[0], TABLE_H, 0.44];
const parcel = buildParcel(scene, PARCEL);
const TEA = [TABLE[0] + 0.29, TABLE_H, 0.47];
const teapot = buildTeapot(scene, TEA);
const LENS0 = SLOT.map(([x, y, z]) => [PARCEL[0] + x, PARCEL[1] + y + 0.004, PARCEL[2] + z]);   // L, R: face up in their beds
const lenses = LENS0.map(() => { const l = buildLens(scene); l.j.matrixAutoUpdate = false; return l; });
const cardM = buildCard(scene, 'Returned with thanks.', '— M');
cardM.position.set(TABLE[0] - 0.27, TABLE_H + 0.002, TABLE[2] + 0.12); cardM.rotation.set(-Math.PI / 2, 0, 0.22);
const card5 = buildCard(scene, 'So you do care.', '— M'); card5.matrixAutoUpdate = false;

const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
const FACES = [HO], NAMES = ['holmes'];
// the pocket: the left breast of his coat, where Iris ends up glowing through the cloth
applyPose(HO, { pos: [0, 0, 0], yaw: 0 }); HO.root.updateMatrixWorld(true);
const CH_Y0 = new THREE.Vector3().setFromMatrixPosition(HO.parts.chest.matrixWorld).y;
const pocket = buildPocketGlow(HO.parts.chest);
pocket.o.position.set(0.085, 1.3 - CH_Y0, 0.128); pocket.o.rotation.x = -0.12;
patchRim(scene);
const prac = new Practicals(scene, 9);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
function placeAt(obj, pos, rot = [0, 0, 0], sc = 1) { _e.set(...rot); _q.setFromEuler(_e); obj.matrix.compose(_v.set(...pos), _q, typeof sc === 'number' ? _s.set(sc, sc, sc) : _s.set(...sc)); obj.matrixWorldNeedsUpdate = true; obj.updateMatrixWorld(true); }
const breathe = (t, k = 1) => 1.2 * Math.sin(t * 1.9) * k;
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const R_ = (p) => sub3(p, SEAT);                     // world to Holmes's root frame (he sits at SEAT facing +z)
function lookAngles(from, to) {
  const d = sub3(to, from), h = Math.hypot(d[0], d[2]);
  return [Math.atan2(-d[1], h) * 180 / Math.PI, Math.atan2(d[0], d[2]) * 180 / Math.PI];
}

// ------------------------------------------------------------------ beat times
const ON0 = 0.28;                                        // both lenses light up
const NARR = T('narr'), TOPIN = TE('narr') + 0.45;
const STEEP0 = TOPIN + 0.15;
const WHO = T('who'), NAME = T('name'), SUM = T('sum'), ANS = T('ans'), JOKE = T('joke'), YOU = T('you');
const BACK0 = TE('you') + 0.3;                           // he leans back
const Q = T('q'), OFF = T('off'), SAID = T('said'), DID = T('did'), YOUDID = T('youdid'), OFF2 = T('off2');
const CLEVER = T('clever'), AGAIN = T('again'), NO = T('no'), WAIT = T('wait');
const RED_T = CLEVER - 0.18;
const CARD0 = OFF2 + 0.35, CARD_IN = CARD0 + 0.45, CARD_OUT = CARD0 + 0.9, CARD_DOWN = CARD0 + 1.5, CARD_BACK = CARD0 + 1.9;
const DROP0 = TE('clever') + 0.15, GRAB_R = DROP0 + 0.45, OVER_T = DROP0 + 1.0, REL_T = DROP0 + 1.2, PLOP = REL_T + 0.22;
const SCORE_T = PLOP + 0.35;
const PICK0 = TE('no') + 0.08, GRAB_L = PICK0 + 0.42, POCKET_T = PICK0 + 1.1;
const FADE0 = DUR - 0.5;

// ------------------------------------------------------------------ Holmes, seated
const LEN_R = (i) => R_(LENS0[i]);
const CARD_SPOT = R_([LENS0[1][0] - 0.01, TABLE_H + 0.003, 0.26]);
const TEA_MOUTH = R_(add3(TEA, teapot.mouth));
const MID = lerp3(LENS0[0], LENS0[1], 0.5);
const restL = [0.22, 0.755, 0.34], restR = [-0.22, 0.755, 0.34];
const stL = [0.028, 0.99, 0.34], stR = [-0.028, 0.99, 0.34];
const poleL = [0.9, -0.6, -0.2], poleR = [-0.9, -0.6, -0.2];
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
      const base = ['surprised', 'happy', 'shy', 'laugh'].includes(quiet) ? 'neutral' : quiet;
      const o = Math.max(env_(t + 0.03), 0.85 * env_(t - 0.02));
      return talkExpr(base, o, stress(t) ? 1 : 0);
    },
  };
}
const talkH = makeTalker(HO, ['holmes']);

function poseH(t) {
  const P_ = { pos: SEAT, yaw: 0, seat: chair.seat, hipL: [-86, 0, 7], hipR: [-86, 0, -7], kneeL: 84, kneeR: 90, ankleL: -4, ankleR: -2 };
  let lean = 6 + breathe(t);
  // hands: on the table; steepled while he tests them; on the table again as he leans in
  const st = ez(t, STEEP0, STEEP0 + 0.5, ease.cubicInOut) * (1 - ez(t, Q - 0.55, Q - 0.1, ease.cubicInOut));
  let L = lerp3(restL, stL, st), R = lerp3(restR, stR, st);
  // leaning back after the joke; leaning in for the question; back again
  lean += -9 * bump(t, BACK0, Q - 0.3, 0.6) + 16 * bump(t, Q - 0.4, TE('youdid') + 0.6, 0.45);
  const inK = bump(t, Q - 0.4, TE('youdid') + 0.6, 0.45);
  L = lerp3(L, [0.25, 0.755, 0.4], inK); R = lerp3(R, [-0.25, 0.755, 0.4], inK);
  // the card from round 5: right hand into his coat, out with the card, down beside R
  if (t >= CARD0) {
    const coat = [0.07, 1.06, 0.15], shown = [-0.02, 1.02, 0.42];
    let r = lerp3(restR, coat, ez(t, CARD0, CARD_IN, ease.cubicInOut));
    r = lerp3(r, shown, ez(t, CARD_IN + 0.05, CARD_OUT, ease.cubicInOut));
    r = lerp3(r, add3(CARD_SPOT, [-0.03, 0.03, -0.04]), ez(t, CARD_OUT + 0.15, CARD_DOWN, ease.cubicInOut));
    r = lerp3(r, restR, ez(t, CARD_DOWN + 0.1, CARD_BACK, ease.cubicInOut));
    R = r;
  }
  // R: the left hand takes it, holds it over the teapot, lets go
  if (t >= DROP0) {
    let l = lerp3(restL, add3(LEN_R(1), [0, 0.035, -0.02]), ez(t, DROP0, GRAB_R, ease.cubicInOut));
    l = lerp3(l, add3(TEA_MOUTH, [0, 0.16, -0.02]), ez(t, GRAB_R + 0.08, OVER_T, ease.cubicInOut));
    l = lerp3(l, add3(TEA_MOUTH, [0.02, 0.2, -0.05]), ez(t, REL_T, REL_T + 0.15));
    l = lerp3(l, restL, ez(t, REL_T + 0.35, REL_T + 0.9, ease.cubicInOut));
    L = l;
  }
  // L: the right hand takes her up and into his breast pocket
  let pocketW = null;
  if (t >= PICK0) {
    HO.root.updateMatrixWorld(true);
    pocketW = wpos(pocket.o);
    let r = lerp3(restR, add3(LEN_R(0), [0, 0.035, -0.02]), ez(t, PICK0, GRAB_L, ease.cubicInOut));
    r = lerp3(r, add3(R_(pocketW), [-0.01, 0.06, 0.04]), ez(t, GRAB_L + 0.08, POCKET_T, ease.cubicInOut));
    r = lerp3(r, [-0.18, 0.78, 0.3], ez(t, POCKET_T + 0.25, POCKET_T + 0.85, ease.cubicInOut));
    R = r;
  }
  const reach = Math.max(bump(t, DROP0 + 0.1, OVER_T + 0.2, 0.3) * 1, bump(t, PICK0 + 0.1, GRAB_L + 0.3, 0.25), bump(t, CARD_OUT, CARD_DOWN + 0.2, 0.3));
  lean += 10 * reach;
  P_.chest = [lean, 0, 0];
  P_.armL = { ik: L, pole: poleL }; P_.armR = { ik: R, pole: poleR };

  // where he looks
  let look = MID, quiet = 'thinking', extraP = 0;
  const flick = (a) => lerp3(LENS0[0], LENS0[1], 0.5 + 0.5 * Math.sin((t - a) * 9) * Math.exp(-Math.max(0, t - a) * 1.2));
  if (t >= TOPIN) quiet = 'deducing';
  if (t >= NAME && t < SUM) look = flick(NAME);
  if (t >= ANS && t < JOKE) look = flick(ANS);
  if (t >= YOU && t < Q - 0.3) { quiet = 'bored'; }
  if (t >= BACK0 && t < Q - 0.4) { look = add3(MID, [0.6, 0.6, 0.6]); quiet = 'thinking'; }
  if (t >= Q - 0.4) { look = MID; quiet = 'deducing'; }
  if (t >= OFF - 0.1) look = LENS0[0];
  if (t >= SAID - 0.1) { look = LENS0[1]; }
  if (t >= TE('said') + 0.2) quiet = 'surprised';
  if (t >= DID - 0.2) quiet = 'shy';
  if (t >= YOUDID) look = LENS0[0];
  if (t >= OFF2 - 0.1) { look = LENS0[1]; quiet = 'deducing'; }
  if (t >= CARD_IN && t < CARD_DOWN + 0.2) look = add3(SEAT, rotLocal(R, [0, 0, 0]));
  if (t >= CARD_DOWN + 0.2) look = LENS0[1];
  if (t >= RED_T) quiet = 'smug';
  if (t >= DROP0) { look = t < OVER_T ? LENS0[1] : add3(TEA, teapot.mouth); quiet = 'bored'; }
  if (t >= AGAIN - 0.2) { look = LENS0[0]; quiet = 'shy'; }
  if (t >= NO - 0.25 && t < PICK0 + 0.1) { look = add3(SEAT, [0.05, 1.3, 1.6]); quiet = 'bored'; }
  if (t >= PICK0 + 0.1) { look = t < GRAB_L + 0.3 ? LENS0[0] : pocketW ?? MID; quiet = 'bored'; }
  if (t >= POCKET_T + 0.2) { look = add3(SEAT, [0.35, 1.35, 1.6]); quiet = 'thinking'; extraP = -4 * bump(t, WAIT + 0.4, WAIT + 1.6, 0.4); }
  if (t >= WAIT + 1.4) quiet = 'shy';
  const head = add3(SEAT, [0, 1.3, 0.12 + 0.004 * lean]);
  const [hp, hy] = lookAngles(head, look);
  P_.head = [Math.min(clamp(hp - lean * 0.7, -20, 42), 16) + extraP + 4 * talkH.nod(t) + 2 * talkH.env(t), clamp(hy, -60, 60), 0];
  P_.expr = talkH.face(t, quiet);
  return P_;
}
function rotLocal(r) { return r; }

// ------------------------------------------------------------------ the props in hand
const gripR = () => wpos(HO.parts.armR.hand, [0, -0.07, 0.012]);
const gripL = () => wpos(HO.parts.armL.hand, [0, -0.07, 0.012]);
const FLATQ = [-Math.PI / 2, 0, 0];
function placeProps(t) {
  // R: in its bed; in his left hand; falling into the teapot; gone
  if (t < GRAB_R) placeAt(lenses[1].j, LENS0[1], FLATQ, 1.25);
  else if (t < REL_T) { const g_ = gripL(); placeAt(lenses[1].j, add3(g_, [0, -0.02, 0]), [-Math.PI / 2 + 0.5, 0, 0.2], 1.25); }
  else {
    const u = ramp(t, REL_T, PLOP), from = add3(TEA_MOUTH, [0.02, 0.2 - 0.035, -0.05]);
    const p = add3(SEAT, lerp3(from, add3(TEA_MOUTH, [0, -0.02 - 0.06 * ez(t, PLOP, PLOP + 0.3), 0]), ease.quadIn(u)));
    placeAt(lenses[1].j, p, [-Math.PI / 2 + 0.5 + 2.5 * u, 0, 0.2], 1.25);
  }
  lenses[1].j.visible = t < PLOP + 0.3;
  // L: in its bed; in his right hand; into his pocket
  if (t < GRAB_L) placeAt(lenses[0].j, LENS0[0], FLATQ, 1.25);
  else { const g_ = gripR(); placeAt(lenses[0].j, add3(g_, [0, -0.015, 0]), [-0.3, 0, 0], 1.25); }
  lenses[0].j.visible = t < POCKET_T;
  // the card from round 5: in his coat; in his hand; on the table
  if (t < CARD_IN + 0.05) card5.visible = false;
  else if (t < CARD_DOWN) {
    card5.visible = true;
    const g_ = gripR();
    const k = ez(t, CARD_OUT, CARD_DOWN, ease.cubicInOut);
    placeAt(card5, add3(g_, [0.02, 0.01, 0.02]), [lerp(-0.25, -Math.PI / 2, k), 0, lerp(0.1, -0.15, k)]);
  } else { card5.visible = true; placeAt(card5, add3(SEAT, CARD_SPOT), [-Math.PI / 2, 0, -0.15]); }
}

// ------------------------------------------------------------------ the lenses: lit, dim, bright, red
const ownVoice = (i, t) => Math.max(venv('both', t), i === 0 ? venv('iris', t) : Math.max(venv('fake', t), venv('copy', t)));
function lensState(i, t) {
  const fl = t < ON0 ? 0 : t < ON0 + 0.3 ? (Math.sin((t - ON0) * 60 + i) > -0.3 ? 0.7 : 0.15) : 1;
  let glow = 0.75 * fl, k = 0.45 + 0.06 * Math.sin(t * 1.6 + i * 2) + 0.25 * ownVoice(i, t), warn = 0;
  if (i === 0) {
    glow *= 1 - 0.35 * bump(t, OFF + 0.4, YOUDID - 0.1, 0.3);
    k += 0.35 * bump(t, YOUDID - 0.05, YOUDID + 0.7, 0.12) + 0.4 * bump(t, AGAIN - 0.05, TE('again') + 0.4, 0.2);
    glow += 0.25 * bump(t, AGAIN - 0.05, TE('again') + 0.4, 0.2) + 0.2 * bump(t, YOUDID - 0.05, YOUDID + 0.7, 0.12);
  } else {
    glow += 0.25 * bump(t, SAID - 0.05, DID + 0.5, 0.3);
    k += 0.15 * bump(t, SAID - 0.05, DID + 0.5, 0.3);
    warn = ez(t, RED_T, RED_T + 0.25);
    if (t >= PLOP) glow *= Math.max(0, 1 - (t - PLOP) * 3);
  }
  glow += 0.25 * ownVoice(i, t);
  return [clamp(k, 0, 1), clamp(glow, 0, 1), warn];
}

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const PC = [PARCEL[0], PARCEL[1] + 0.07, PARCEL[2]];
const SW = (l) => add3(SEAT, l);
const TOPC = { eye: add3(PC, [0, 0.6, 0.27]), look: add3(PC, [0, 0, 0.03]), fov: 48, ap: 0.9 };
const TOPC2 = { eye: add3(PC, [0, 0.56, 0.25]), look: add3(PC, [0, 0, 0.03]), fov: 47, ap: 0.9 };
const TOPFAR = { eye: add3(PC, [0, 0.66, 0.3]), look: add3(PC, [0, 0, 0.03]), fov: 48, ap: 0.9 };
const HIGH = { eye: SW([0.6, 1.4, 2.4]), look: SW([0, 1.24, 0.3]), fov: 40, ap: 0.4 };
const HIGH0 = { eye: SW([0.66, 1.42, 2.62]), look: SW([0, 1.24, 0.3]), fov: 41, ap: 0.4 };
const HMCUL = { eye: SW([0.44, 1.1, 1.36]), look: SW([0, 1.19, 0.28]), fov: 37, ap: 0.9 };
const HMCUL2 = { eye: SW([0.42, 1.1, 1.3]), look: SW([0, 1.19, 0.28]), fov: 36, ap: 0.9 };
const HMCU = { eye: SW([0.42, 1.12, 1.25]), look: SW([0, 1.27, 0.12]), fov: 36, ap: 0.9 };
const HMCU2 = { eye: SW([0.4, 1.12, 1.17]), look: SW([0, 1.27, 0.12]), fov: 35, ap: 0.9 };
const WIDE = { eye: SW([1.5, 1.55, 2.5]), look: SW([0, 0.98, 0.35]), fov: 42, ap: 0.4 };
const WIDE2 = { eye: SW([1.4, 1.55, 2.35]), look: SW([0, 1.0, 0.35]), fov: 41, ap: 0.4 };
const LEAN_A = { eye: SW([-0.42, 1.1, 1.38]), look: SW([0, 1.21, 0.2]), fov: 39, ap: 0.9 };
const LEAN_B = { eye: SW([-0.38, 1.1, 1.24]), look: SW([0, 1.2, 0.26]), fov: 38, ap: 0.9 };
const MED = { eye: SW([-0.85, 1.38, 1.55]), look: SW([0.0, 1.14, 0.3]), fov: 42, ap: 0.5 };
const MED2 = { eye: SW([-0.8, 1.38, 1.47]), look: SW([0.0, 1.14, 0.3]), fov: 41, ap: 0.5 };
const TEAS = { eye: SW([1.2, 1.32, 1.55]), look: SW([0.12, 1.04, 0.32]), fov: 42, ap: 0.5 };
const TEAS2 = { eye: SW([1.14, 1.32, 1.47]), look: SW([0.12, 1.04, 0.32]), fov: 41, ap: 0.5 };
const TOPR = { eye: add3(LENS0[1], [0.02, 0.36, 0.17]), look: LENS0[1], fov: 44, ap: 1.0 };
const TOPR2 = { eye: add3(LENS0[1], [0.02, 0.33, 0.155]), look: LENS0[1], fov: 43, ap: 1.0 };
const TOPL = { eye: add3(LENS0[0], [-0.02, 0.36, 0.17]), look: LENS0[0], fov: 44, ap: 1.0 };
const TOPL2 = { eye: add3(LENS0[0], [-0.02, 0.33, 0.155]), look: LENS0[0], fov: 43, ap: 1.0 };
const POCK = { eye: SW([-0.45, 1.15, 1.45]), look: SW([0.04, 1.24, 0.1]), fov: 41, ap: 0.6 };
const POCK2 = { eye: SW([-0.42, 1.15, 1.36]), look: SW([0.04, 1.24, 0.1]), fov: 40, ap: 0.6 };
const SHOTS = [
  [0, TOPFAR, TOPC, 'top'],
  [NARR + 0.6, HIGH0, HIGH],
  [TE('narr') + 0.15, HMCU, HMCU2],
  [ANS - 0.12, TOPC, TOPC2, 'top'],
  [JOKE - 0.15, HMCU, HMCU2],
  [YOU - 0.12, TOPC, TOPC2, 'top'],
  [BACK0, WIDE, WIDE2],
  [Q - 0.25, LEAN_A, LEAN_B],
  [OFF - 0.15, TOPC, TOPC2, 'top'],
  [DID - 0.15, HMCUL, HMCUL2],
  [YOUDID - 0.1, TOPC2, TOPC2, 'top'],
  [OFF2 - 0.15, MED, MED2],
  [CLEVER - 0.3, TOPR, TOPR2, 'top'],
  [TE('clever') + 0.2, TEAS, TEAS2],
  [AGAIN - 0.15, TOPL, TOPL2, 'top'],
  [NO - 0.12, HMCU, HMCU2],
  [TE('no') + 0.3, POCK, POCK2],
];
const camKeys = [], CUTS = [], TOPS = [];
SHOTS.forEach(([t0, A_, B_, tag], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  if (tag === 'top') TOPS.push([t0, t1]);
  camKeys.push({ t: t0, ...A_, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B_, ease: S_ });
});
const isTop = (t) => TOPS.some(([a, b]) => t >= a && t < b);
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 700);

// ------------------------------------------------------------------ light & grade
const G = { bloom: 0.45, thr: 0.82, expo: 1.08, sat: 1.0, con: 1.06, vig: 0.38, lift: [0.01, 0.01, 0.02], gain: [1.0, 0.99, 1.02], fade: 0, fadeCol: [0, 0, 0] };
function gradeFor(t) {
  let g = G;
  if (isTop(t)) g = { ...g, expo: 0.82, vig: 0.55, bloom: 0.5, thr: 0.78 };
  if (t < ON0) g = { ...g, expo: 0.7 };
  return g;
}

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  applyPose(HO, poseH(t));
  HO.root.updateMatrixWorld(true);
  placeProps(t);
  const st = [lensState(0, t), lensState(1, t)];
  lenses.forEach((l, i) => l.at(...st[i]));
  teapot.at(t, t >= PLOP ? t - PLOP : -1);
  const pk = ez(t, POCKET_T - 0.1, POCKET_T + 0.3);
  pocket.m.opacity = pk * (0.7 + 0.15 * Math.sin(t * 2.2) + 0.15 * venv('iris', t));
  pocket.o.visible = pk > 0;
  room.fire.forEach((f, i) => { const k = 0.8 + 0.25 * Math.sin(t * 9 + i * 1.7) + 0.12 * Math.sin(t * 23 + i); f.scale.set(0.08, 0.14 * k, 0.06); });
  room.clock[0].rotation.z = -t * 0.05; room.clock[1].rotation.z = -t * 0.6;
  room.rainT.offset.y = t * 0.32;
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  env.update(t, [[-1e6, 'parlor'], [1e6, 'parlor']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: [0.35, 0.75, 0.55] });
  prac.begin();
  prac.put([FIRE_X, 0.3, BACK + 0.95], '#ff9a4a', 1.0 + 0.2 * Math.sin(t * 7) + 0.08 * Math.sin(t * 19), 5.5, 1.6);
  for (const L of room.LAMPS) prac.put(add3(L, [0, 0, 0.2]), '#ffcf88', 0.55, 5, 1.5);
  prac.put([DESK[0], 1.9, BACK + 0.9], '#cfe0f4', 0.9, 4.5, 1.3);
  prac.put([-0.2, 2.3, 2.0], '#fff0dc', 0.55, 6, 1.4);
  lenses.forEach((l, i) => { if (l.j.visible) prac.put(add3(l.world(), [0, 0.06, 0]), st[i][2] > 0.5 ? '#ff5a4a' : '#6ff4ff', 0.018 + 0.04 * st[i][1], 0.38, 2); });
  if (pocket.o.visible) prac.put(add3(wpos(pocket.o), [0, 0, 0.08]), '#6ff4ff', 0.12 * pk, 0.6, 2);
  prac.end();
  setRim(camera, [-0.3, 0.6, 0.75], '#ffe2c0', 0.5);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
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
  const won = t >= SCORE_T;
  digit(won ? '4' : '3', Y, x, H * 0.04, Math.min(spring(t, won ? SCORE_T : TOPIN, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
  digit('3', CY, x - GAP, H * 0.04, Math.min(spring(t, TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.25)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = CY; g.fillText(b, x, H * 0.04);
  // the second row: Moriarty, in red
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
const HOT = /^(me|twice|copy|thank|who|joke|say|off|did|switched|listening|clever|recording|no|wait|8,988|100%)$/;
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
const disp = (raw) => { const m = raw.match(/^(\.*)(.*?)([.,:?!]*)$/); const b = m[2].toLowerCase(); const p = PROPER[b]; return m[1] + (p ?? b) + m[3]; };
const bare = (raw) => raw.toLowerCase().replace(/[^a-z'0-9,%]/g, '').replace(/'s$/, '').replace(/,$/, '');
const CAP_Y = () => H * 0.8;
const SPK = {
  holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS  L', CY, 'rgba(8,30,38,0.9)', '#06222a'],
  fake: ['IRIS  R', CY, 'rgba(8,30,38,0.9)', '#06222a'], both: ['IRIS  L + R', CY, 'rgba(8,30,38,0.9)', '#06222a'],
  copy: ['COPY', RED, 'rgba(40,8,10,0.9)', '#2a0608'],
};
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
  const tint = ['iris', 'fake', 'both'].includes(L.who) ? '#d8fcff' : L.who === 'copy' ? '#ffd8dc' : '#ffffff';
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

// ---- the L and R tags under the lenses (top shots only); the sum's answer under each
const _p = new THREE.Vector3(), _r = new THREE.Vector3();
const toScreen = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
function tagRects(t) {
  if (!isTop(t)) return [];
  const R = [];
  lenses.forEach((l, i) => {
    if (!l.j.visible) return;
    const [x, y, z] = toScreen(l.world()); if (z > 1) return;
    _r.setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(0.06).add(new THREE.Vector3(...l.world())).project(camera);
    const rad = Math.abs((_r.x + 1) * W / 2 - x);
    R.push([i, x, y + rad + 46 * SCALE]);
  });
  return R;
}
function drawTags(t) {
  for (const [i, x, y] of tagRects(t)) {
    const red = i === 1 && t >= RED_T;
    const col = red ? RED : CY, k = ease.cubicOut(ramp(t, ON0 + 0.3, ON0 + 0.7));
    g.save(); g.globalAlpha *= k; g.font = font(800, 40); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(4,10,16,0.78)'; g.beginPath(); g.roundRect(x - 34 * SCALE, y - 30 * SCALE, 68 * SCALE, 60 * SCALE, 16 * SCALE); g.fill();
    g.strokeStyle = col; g.lineWidth = 3 * SCALE; g.stroke();
    g.fillStyle = col; g.fillText(i === 0 ? 'L' : 'R', x, y + 2 * SCALE);
    if (t >= ANS + 0.4 && t < JOKE) {
      const pop = Math.min(spring(t, ANS + 0.4, { freq: 3.2, damp: 0.5 }), 1.2);
      g.translate(x, y + 78 * SCALE); g.scale(pop, pop);
      g.font = font(800, 54); g.lineJoin = 'round'; g.strokeStyle = 'rgba(6,8,12,0.95)'; g.lineWidth = 12 * SCALE;
      g.strokeText('8,988', 0, 0); g.fillStyle = '#ffffff'; g.fillText('8,988', 0, 0);
    }
    g.restore();
  }
}

// ---- the hook: the question over the two lenses
const HOOK0 = NARR + 0.3, HOOK1 = TE('narr');
function drawHook(t, measure = false) {
  const R_ = [];
  if (t < HOOK0 || t >= HOOK1) return R_;
  const k = Math.min(spring(t, HOOK0, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, HOOK1 - 0.2, HOOK1));
  g.save(); g.font = font(800, 80); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  const line = 'Which one is real?', y = H * 0.1, w = g.measureText(line).width;
  R_.push([W / 2 - w / 2 - 10 * SCALE, y - 55 * SCALE, W / 2 + w / 2 + 10 * SCALE, y + 55 * SCALE]);
  if (!measure) {
    g.translate(W / 2, y); g.scale(Math.max(k, 0.001), Math.max(k, 0.001));
    g.strokeStyle = 'rgba(6,8,12,0.95)'; g.lineWidth = 14 * SCALE; g.strokeText(line, 0, 0);
    const words = line.split(' '); let xx = -w / 2; g.textAlign = 'left';
    for (const wd of words) { g.fillStyle = wd === 'real?' ? CY : '#ffffff'; g.fillText(wd, xx, 0); xx += g.measureText(wd + ' ').width; }
  }
  g.restore();
  return R_;
}

// ---- motion blur where things move (never across a cut)
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), ...lenses.map((l) => l.world())];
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
  g.drawImage(renderer.domElement, 0, 0, W, H);
  seek(t);
  drawTags(t); drawHook(t);
  drawTop(t); drawCaption(t);
  if (t >= FADE0) { g.fillStyle = `rgba(0,0,0,${0.0})`; }
}

// ---- the face rule: no caption, tag or banner over a face. faceCheck(t) lists every overlap.
function faceBox(c, cam = camera) {
  if (!c.root.visible) return null;
  const ctr = headOf(c, 0.1);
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
  g.font = font(800, 34); const w = g.measureText(SERIES).width + 270 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.074 + 26 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  for (const [, x, y] of tagRects(t)) R.push(['tag', [x - 40 * SCALE, y - 30 * SCALE, x + 40 * SCALE, y + 120 * SCALE]]);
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

// ---- the thumbnail: the two lenses on the velvet, both lit
function thumb() {
  const t = ON0 + 1.2;
  renderView(t, 1);
  g.drawImage(renderer.domElement, 0, 0, W, H);
  seek(t);
  drawTags(t);
  const gr = g.createLinearGradient(0, 0, 0, H * 0.3); gr.addColorStop(0, 'rgba(6,8,14,0.92)'); gr.addColorStop(0.7, 'rgba(6,8,14,0.6)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.3);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = font(800, 150); g.strokeStyle = '#06080c'; g.lineWidth = 18 * SCALE;
  g.strokeText('HOLMES', W / 2, H * 0.07); g.fillStyle = Y; g.fillText('HOLMES', W / 2, H * 0.07);
  g.font = font(800, 70); g.strokeText('vs.', W / 2, H * 0.135); g.fillStyle = '#ffffff'; g.fillText('vs.', W / 2, H * 0.135);
  g.font = font(800, 150); g.strokeText('THE AI', W / 2, H * 0.2); g.fillStyle = CY; g.fillText('THE AI', W / 2, H * 0.2);
  g.font = font(800, 76); g.lineWidth = 16 * SCALE;
  for (const [k, s_] of ['ONE IS HIS AI.', 'ONE IS A SPY.'].entries()) { g.strokeText(s_, W / 2, H * 0.86 + k * 92 * SCALE); g.fillStyle = k === 1 ? RED : '#ffffff'; g.fillText(s_, W / 2, H * 0.86 + k * 92 * SCALE); }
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
  cues: { ON0, TOPIN, STEEP0, BACK0, RED_T, CARD0, CARD_IN, CARD_OUT, CARD_DOWN, DROP0, GRAB_R, OVER_T, REL_T, PLOP, SCORE_T,
    PICK0, GRAB_L, POCKET_T, FADE0, DUR, CUTS, TOPS, HOOK0 },
};
window.__dbg = { seek, HO, lenses, wpos, headOf, T, TE, rig, camera, applyPose, THREE, scene, faceCheck, faceBox, poseH, SEAT, LENS0, pocket };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
