// HOLMES vs. THE MACHINE, round 1: The Stranger on the Train.
// Every frame is seek(t), a pure function of time. The night train to Dover. Holmes sits opposite a nervous man in
// a grey coat; Iris, a brass lens on Holmes's lapel, scans him and reads out facts. Holmes reads the story: a fake
// watch, a real diamond ring stuck at his little finger's knuckle, a Brighton ticket on the Dover train (the ferry).
// The ring belongs to the old lady two seats back. He bolts; Holmes's cane goes out; he goes flat; the ring rolls to
// Holmes's shoe. Iris: "Rematch." The scoreboard: Holmes 1, machine 0.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, poseBlend, walkParts, along, pathLen } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { addShawl } from '../s2e7/lib/sets7.js';
import { buildSaloon, scrollViews, addIris, addPinkyRing, buildLooseRing, addTicket, buildWatch, buildCane, SP } from './lib/sets_s3.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const WT = (k, word, n = 0) => { const c = tl.chunks.find((x) => x.key === k); const ws = c.words.filter((x) => x.w.toLowerCase().replace(/[^a-z']/g, '') === word); if (!ws[n]) throw new Error('no word ' + word + ' in ' + k); return ws[n].t; };
const DUR = Math.round(tl.duration * 30) / 30;
// lip sync: each voice's loudness, 60 a second (audio/mouth.py)
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.carriage = { ...PRESETS.night, sun: C_('#9fb4e8'), sunI: 0.12, hemiS: C_('#d0b088'), hemiG: C_('#3a2a20'), hemiI: 0.9, fog: C_('#2a2420'), fogN: 30, fogF: 120 };
const car = buildSaloon(scene);

// ------------------------------------------------------------------ cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
holmes.parts.pipe.visible = false; holmes.parts.magnifier.visible = false;
const iris = addIris(holmes);
const fingerJ = new THREE.Group(); holmes.parts.armL.hand.add(fingerJ); fingerJ.position.set(0.0, -0.118, 0.02);
{ const fm = new THREE.Mesh(new THREE.CapsuleGeometry(0.0095, 0.05, 4, 10), holmes.parts.armL.hand.children[0].material); fm.position.y = -0.03; fm.castShadow = true; fingerJ.add(fm); }
fingerJ.visible = false;
const man = buildPerson({ name: 'man', style: 'coat', coat: '#6e727a', top: '#6e727a', pants: '#3a3c44', skin: '#e8c0a0', hair: '#3a2c24', hairStyle: 'short', mustache: true, h: 0.98, shoes: '#1a1614', browColor: '#2a2018' });
const pinky = addPinkyRing(man); addTicket(man); scene.add(man.root);
const lady = buildPerson({ name: 'lady', style: 'coat', coat: '#5a3a6a', top: '#5a3a6a', pants: '#4a3058', skin: '#f0cdb4', hair: '#dcd8d4', hairStyle: 'bun', h: 0.88, glasses: true, shoes: '#2a1a1a', browColor: '#b0aaa4' });
addShawl(lady, '#8a6a9a'); scene.add(lady.root);

Object.assign(man.exprs, {
  nerv: { eye: [4.0, 5.2], brow: [19, -7, 19, -7], mouth: 'flat', sweat: true },
  nervT: { eye: [4.0, 5.2], brow: [19, -7, 19, -7], mouth: 'open', sweat: true },
  nervDown: { eye: [4.0, 4.4], lid: 0.35, brow: [19, -7, 19, -7], mouth: 'flat', sweat: true },
  caught: { eye: [5.0, 6.8], brow: [23, -2, 23, -2], mouth: 'open', sclera: true, sweat: true },
  ladyN: { eye: [4.0, 4.8], brow: [16, 1, 16, 1], mouth: 'smile' },
  gasp: { eye: [5.0, 6.8], brow: [23, -2, 23, -2], mouth: 'o', sclera: true },
});
Object.assign(lady.exprs, man.exprs);
Object.assign(holmes.exprs, { hTalk: { eye: [4.0, 2.4], brow: [[19, 5], [23, 0]], mouth: 'o', tilt: 5 },
  hBrow: { eye: [4.0, 3.2], brow: [[15, 4], [26, -4]], mouth: 'flat', tilt: -3 } });
patchRim(scene);
const prac = new Practicals(scene, 6);

const watch = buildWatch(scene); watch.matrixAutoUpdate = false; watch.children.slice(4).forEach((o) => { o.visible = false; });
const cane = buildCane(scene); cane.matrixAutoUpdate = false;
const loose = buildLooseRing(scene); loose.matrixAutoUpdate = false;

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function placeAt(obj, pos, rot = [0, 0, 0]) { _e.set(...rot); _q.setFromEuler(_e); obj.matrix.compose(_v.set(...pos), _q, _s.set(1, 1, 1)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true); }
const _up = new THREE.Vector3(0, 1, 0), _d = new THREE.Vector3();
function placeAlong(obj, from, to) {     // the object's +y from `from` toward `to`
  _d.set(...sub3(to, from)).normalize(); _q.setFromUnitVectors(_up, _d);
  obj.matrix.compose(_v.set(...from), _q, _s.set(1, 1, 1)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true);
}
function applyAny(c, P) { if (P._blend) { const [A, B, k] = P._blend; poseBlend(c, A, B, k); } else applyPose(c, P); }
function poseSeq(c, t, segs, bl = 0.3) {
  let i = 0;
  while (i < segs.length - 1 && t >= segs[i + 1][0]) i++;
  const P = segs[i][1](t);
  const b = segs[i][2] ?? bl;
  if (i > 0 && b > 0 && t < segs[i][0] + b) {
    const Pp = segs[i - 1][1](t);
    poseBlend(c, Pp, P, ease.sineInOut((t - segs[i][0]) / b)); return P;
  }
  applyAny(c, P);
  return P;
}
const trap = (u, a) => { const v = 1 / (1 - a); return u <= 0 ? 0 : u >= 1 ? 1 : u < a ? v * u * u / (2 * a) : u > 1 - a ? 1 - v * (1 - u) * (1 - u) / (2 * a) : v * (u - a / 2); };
const breathe = (t, k = 1) => [1.5 * Math.sin(t * 2.1) * k, 0, 0];
function talking(t, key, skip = 0) {
  const c = tl.chunks.find((x) => x.key === key);
  if (t < c.start || t > c.end) return false;
  const ws = c.words;
  for (let i = skip; i < ws.length; i++) {
    const a = ws[i].t, b = i + 1 < ws.length ? ws[i + 1].t : c.end;
    if (t >= a && t < b) { const d = Math.min(b - a, 0.5); return ((t - a) % 0.15) < 0.09 && t - a < d; }
  }
  return false;
}
const speaking = (t, who) => tl.chunks.find((c) => c.who === who && t >= c.start && t <= c.end);
const holmesTalk = (t) => { const c = speaking(t, 'holmes'); return c && c.key !== 'cute' ? talking(t, c.key) : false; };
function irisLevel(t) {      // Iris's lens: brighter while she speaks, a flicker on each word
  const c = speaking(t, 'iris');
  if (!c) return 0;
  return 0.45 + 0.55 * venv('iris', t);
}
function toRoot(c, p, pos, yaw) {
  const dx = p[0] - pos[0], dz = p[2] - pos[2], a = deg(yaw);
  return [dx * Math.cos(a) - dz * Math.sin(a), p[1] - (pos[1] ?? 0), dx * Math.sin(a) + dz * Math.cos(a)];
}

// ------------------------------------------------------------------ beat times
// the intro: who Iris is, and the bet
const INTRO = T('intro') - 0.15, IRISON = WT('intro', 'her') - 0.12, HOLMESUP = WT('hello', 'four') - 0.12, GOON = T('goon') - 0.12, WINS = T('wins') - 0.15;
const SCAN = T('scan') - 0.15, CUTE = T('cute') - 0.12, PULSE = T('pulse') - 0.15;
const HURRY = T('hurry') - 0.15, HURRY2 = WT('hurry', "he's") - 0.12, CHECK = WT('hurry', 'checked') - 0.1, WATCHI = WT('hurry', 'watch', 1) - 0.12;
// the three clues: Holmes leans in ("Very relevant."), then a hard cut to each thing as he names it
const REL = T('rel') - 0.15, C1 = T('c1') - 0.12, C2 = T('c2') - 0.12, C3 = T('c3') - 0.12;
const RING = REL, DIAMOND = C2, TICKET = C3;
const DOVER = T('dover') - 0.15, LIPS = T('lips') - 0.15;
const WOMAN = T('woman') - 0.15, POINT = WT('woman', 'belongs') - 0.05, LOOK = WT('woman', 'look') - 0.1, KNUCK = WT('woman', 'past') - 0.1;
const RECALC = T('recalc') - 0.12, MADAM = T('madam') - 0.12, GASP = TE('madam') - 0.05;
const BOLT = GASP + 0.35, STAND1 = BOLT + 0.3, TRIP = STAND1 + 0.5, LAND = TRIP + 0.42;
const FLOOR = LAND + 0.12, RING_DOWN = FLOOR + 0.35;
const PICK = RING_DOWN + 0.55;
// the end: Iris concedes and asks to see it again; Holmes, to us: "Watch the ring." He flicks it at the lens; the film loops
const POINTT = WT('point', 'point'), AGAIN = WT('point', 'show') - 0.12, WATCHR = T('watchr') - 0.14, TOSS = WT('watchr', 'ring') + 0.02;
const REMATCH = POINTT - 0.2, SCORE = DUR + 100, NEXT = DUR + 100;     // (no scoreboard card: the score lives in the top bar)
// the cold open: the chase in slow motion, a freeze on the ring in the air, a freeze on Iris, a rewind to the start
const FREEZE = WT('cold', 'diamond') - 0.05, FRZ2 = WT('cold', 'ai') - 0.12, REWIND = TE('cold') + 0.12;
const COLD_SLOW = 0.3, COLD_T0 = TRIP - 0.24, FROZEN = COLD_T0 + COLD_SLOW * FREEZE;
function storyT(t) {
  if (t < FREEZE) return COLD_T0 + COLD_SLOW * t;
  if (t < REWIND) return FROZEN;
  if (t < INTRO) return lerp(FROZEN, BOLT - 0.45, ease.quadIn(ramp(t, REWIND, INTRO - 0.05)));
  return t;
}
// Holmes's head: a nod on each stressed word, and a gesture for each line that needs one
const NODS = tl.chunks.filter((c) => c.who === 'holmes' && c.key !== 'cute').flatMap((c) => c.words.filter((w) => w.w.replace(/[^A-Za-z]/g, '').length >= 4).map((w) => w.t));
const nod = (t) => NODS.reduce((s, w) => s + Math.exp(-(((t - w - 0.1) / 0.11) ** 2)), 0);
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const SHAKE0 = T('hurry'), SHAKE1 = WT('hurry', 'in');
let RINGW = [0.5, 0.72, 0.5];     // where the ring is this frame (the man is posed first): the cane points at it
const H_SHOULDER = [0.45, 1.0, -0.78], GRIP = 0.75;
const pointTip = () => add3(RINGW, [0.0, 0.05, -0.08]);

// ------------------------------------------------------------------ poses and places
const SIT = (pos, yaw, seat, x = {}) => ({ pos, yaw, seat, hipL: [-88, 0, 6], hipR: [-88, 0, -6], kneeL: 86, kneeR: 90, ankleL: -4, ankleR: -4, chest: [4, 0, 0], ...x });
const hangL = { sh: [-6, 0, 10], el: -20 }, hangR = { sh: [-6, 0, -10], el: -20 };
const lapL = { ik: [0.13, 0.62, 0.34], pole: [0.8, -0.2, -0.4] }, lapR = { ik: [-0.13, 0.62, 0.34], pole: [-0.8, -0.2, -0.4] };
const SEATY = 0.5;
const H_SEAT = [0.62, 0, -SP - 0.08], M_SEAT = [0.62, 0, SP + 0.08], L_SEAT = [-0.62, 0, 2.2 + SP + 0.08];
const AWAY = [0, -60, 0];
const HIDEP = () => ({ pos: AWAY, yaw: 0 });

// Holmes: sits back, the cane upright between his knees, hand on the crook. Talks. Turns to the lady. The cane
// goes out across the aisle without his looking. Leans for the ring; holds it up.
const caneRest = { ik: [-0.2, 0.74, 0.42], pole: [-0.8, -0.4, -0.3] };
const caneOut = { ik: [-0.3, 0.46, 0.46], pole: [-0.8, 0.2, -0.3] };
// Holmes speaking: the mouth opens with his voice, the brows lift on stressed words, the head moves with the phrase,
// and his free hand works: up into the space in front of him, a small beat down on each stressed word
const HCHUNKS = tl.chunks.filter((c) => c.who === 'holmes');
const holmesVoice = (t) => HCHUNKS.find((c) => t >= c.start - 0.05 && t <= c.end + 0.05);
function talkExpr(base, open, lift, side = 0) {
  const lv = Math.round(clamp(open, 0, 1) * 6), name = `${base}~${lv}~${lift}~${side}`;
  if (!holmes.exprs[name]) {
    const B = holmes.exprs[base];
    holmes.exprs[name] = { ...B, mouth: 'talk', open: lv / 6, side, brow: B.brow.map(([e, tl_]) => [e + 3.5 * lift, tl_ - 1.5 * lift]) };
  }
  return name;
}
const stressNear = (t) => NODS.some((w) => t > w - 0.06 && t < w + 0.3);
const speakW = (t) => HCHUNKS.reduce((m, c) => Math.max(m, bump(t, c.start - 0.3, c.end + 0.45, 0.3)), 0);
const beat = (t) => NODS.reduce((s_, w) => s_ + (t > w - 0.05 ? Math.exp(-(t - w + 0.05) * 7) * Math.min(1, (t - w + 0.05) / 0.06) : 0), 0);
function holmesFace(t, quiet) {      // quiet: the face when he isn't speaking
  const c = holmesVoice(t);
  if (!c) return quiet;
  const base = quiet === 'hTalk' ? 'deducing' : quiet;
  const o = Math.max(venv('holmes', t + 0.03), 0.85 * venv('holmes', t - 0.02));
  return talkExpr(base, o, stressNear(t) ? 1 : 0, base === 'smug' || base === 'deducing' ? 1.2 : 0);
}
function talkHand(t, rest) {          // the left hand while he talks
  const w = speakW(t); if (w <= 0) return rest;
  const b = Math.min(beat(t), 1.2);
  const g_ = [0.11 + 0.03 * Math.sin(t * 1.7), 0.86 - 0.045 * b + 0.015 * Math.sin(t * 2.9), 0.46 + 0.02 * b];
  return [lerp(rest[0], g_[0], w), lerp(rest[1], g_[1], w), lerp(rest[2], g_[2], w)];
}
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const holmesSegs = [
  [-9, (t) => {
    const talk = holmesTalk(t);
    const turn = ez(t, RECALC + 0.25, RECALC + 0.75, ease.cubicInOut);
    const look = t < CUTE ? 0 : 1;
    const brow = t >= HOLMESUP - 0.2 && t < GOON;                                     // one eyebrow up at "four seconds"
    const shake = bump(t, SHAKE0 - 0.05, SHAKE1, 0.1) * Math.sin((t - SHAKE0) * Math.PI * 2 * 3.0);    // "Not nervous."
    const rel = bump(t, REL - 0.05, C1 + 0.3, 0.25);                                  // "Very relevant.": leans in, a finger up
    const gon = bump(t, GOON - 0.1, WINS + 0.4, 0.3);                                 // "Go on, then.": an open hand to the man
    const nerr = bump(t, T('dover') - 0.1, TE('dover') + 0.2, 0.35);                  // "No error.": back, head on one side, pleased
    const pt = bump(t, POINT, RECALC + 0.35, 0.4);                                   // "Look.": the cane goes out to the ring
    const quiet = turn > 0.5 ? 'deducing' : brow ? 'hBrow' : t < CUTE ? 'bored' : t > DOVER && t < LIPS ? 'smug' : 'deducing';
    const ex = holmesFace(t, quiet);
    const ny = 7 * nod(t) + 3 * venv('holmes', t);
    const sway = speakW(t) * (2.5 * Math.sin(t * 2.2) + 1.5 * Math.sin(t * 3.7));
    const restL = [0.15, 0.66, 0.36], relL = [0.05, 1.08, 0.42], gonL = [0.24, 0.8, 0.5];
    const madL = [0.02, 0.86, 0.5], mad = bump(t, MADAM - 0.1, TE('madam') + 0.2, 0.35);     // "Madam.": an open hand toward her
    const armL = { ik: lerp3(lerp3(lerp3(lerp3(restL, talkHand(t, restL), 1 - Math.max(rel, gon, mad)), relL, rel), gonL, gon), madL, mad), pole: [0.8, -0.2, -0.4] };
    let armR = caneRest;
    if (pt > 0) {
      const tip = pointTip(), u = sub3(H_SHOULDER, tip), d = Math.hypot(...u);
      const hw = add3(tip, u, GRIP / d), hl = toRoot(null, hw, H_SEAT, 0);
      armR = { ik: [lerp(caneRest.ik[0], hl[0], pt), lerp(caneRest.ik[1], hl[1], pt), lerp(caneRest.ik[2], hl[2], pt)], pole: [-0.8, -0.3, -0.3] };
    }
    return SIT(H_SEAT, 0, SEATY, { expr: ex, head: [lerp(6, 2, look) + ny - 5 * rel + 4 * pt + 3 * gon, lerp(0, -16, turn) + 12 * shake - 6 * nerr + sway, 9 * nerr + 6 * gon + 0.6 * sway], chest: [4 + breathe(t)[0] + 12 * rel + 14 * pt - 6 * nerr, lerp(0, -8, turn), lerp(0, 6, turn)],
      armR, armL });
  }],
  [BOLT + 0.25, (t) => {
    const out = ez(t, BOLT + 0.25, TRIP - 0.08, ease.cubicOut);
    return SIT(H_SEAT, 0, SEATY, { expr: 'smug', head: [2, -16, 0], chest: [4, -8, 6],
      armR: { ik: [lerp(caneRest.ik[0], caneOut.ik[0], out), lerp(caneRest.ik[1], caneOut.ik[1], out), lerp(caneRest.ik[2], caneOut.ik[2], out)], pole: caneOut.pole },
      armL: { ik: [0.15, 0.66, 0.36], pole: [0.8, -0.2, -0.4] } });
  }, 0.25],
  [FLOOR + 0.2, (t) => {
    // back to the cane, then down for the ring by his right shoe, up to the light
    const back = ez(t, FLOOR + 0.2, FLOOR + 0.6);
    const down = 0, up = ez(t, PICK - 0.05, PICK + 0.45, ease.cubicOut);     // he has it by the cut: the hand comes up into the light
    const k = down * (1 - up);
    const tgtDown = [-0.3, 0.07, 0.6], tgtUp = [-0.02, 1.1, 0.44];
    // "Watch the ring.": he turns to us, the ring up by his face; on "ring" a flick of the wrist sends it at the lens
    const tous = ez(t, WATCHR - 0.1, WATCHR + 0.3, ease.cubicInOut);
    const lift = ez(t, WATCHR, TOSS - 0.08, ease.cubicOut), flick = ez(t, TOSS - 0.08, TOSS + 0.06, ease.quadIn), drop = ez(t, TOSS + 0.1, TOSS + 0.5);
    let hand = [lerp(0.15, tgtUp[0], up), lerp(0.66, tgtUp[1], up), lerp(0.36, tgtUp[2], up)];
    const low = bump(t, AGAIN - 0.35, WATCHR + 0.05, 0.35);                     // the ring hand down while Iris talks
    hand = lerp3(hand, [0.2, 0.8, 0.42], low);
    hand = lerp3(hand, [-0.06, 1.16, 0.5], lift); hand = lerp3(hand, [-0.1, 1.24, 0.6], flick); hand = lerp3(hand, [0.12, 0.9, 0.45], drop);
    const quiet = t > REMATCH ? 'smug' : 'deducing';
    return SIT(H_SEAT, 0, SEATY, { expr: holmesFace(t, quiet), head: [lerp(2, 30, k) - 6 * up + 7 * nod(t) + 2 * venv('holmes', t) - 3 * tous, lerp(-16, 0, back) - 4 * tous, 4 * tous], chest: [4 + 44 * k + 5 * tous, lerp(-8, -14 * k, back), lerp(6, 0, back)],
      armR: { ik: [lerp(caneOut.ik[0], caneRest.ik[0], back), lerp(caneOut.ik[1], caneRest.ik[1], back), lerp(caneOut.ik[2], caneRest.ik[2], back)], pole: caneOut.pole },
      armL: { ik: hand, pole: [0.8, -0.3, -0.4] } });
  }, 0],
];

// the man: nervous on the seat; checks the watch; mouths "not yet"; works at the ring; bolts; trips; flat.
const watchUp = { ik: [-0.06, 0.92, 0.36], pole: [-0.8, -0.4, -0.3] };
const ringTug = { ik: [0.02, 0.74, 0.38], pole: [-0.8, -0.4, -0.3] };
const ringHand = { ik: [0.08, 0.72, 0.36], pole: [0.8, -0.3, -0.3] };
const watchW = (t) => Math.max(bump(t, CHECK - 0.2, CHECK + 1.3, 0.32), bump(t, WATCHI - 0.3, REL + 0.15, 0.3), bump(t, C1 - 0.45, C2 + 0.1, 0.3));
const tugW = (t) => bump(t, LOOK - 0.5, RECALC + 0.15, 0.32), fidgetW = (t) => bump(t, C2 - 0.5, C3 + 0.1, 0.3);
const watchShow = (t) => watchW(t) > 0.55;
const ikMix = (A, B, k) => ({ ik: lerp3(A.ik, B.ik, k), pole: lerp3(A.pole, B.pole, k) });
const manSegs = [
  [-9, (t) => {
    const ww = watchW(t), tg = tugW(t), fd = fidgetW(t), down = Math.max(ww, tg);
    const w = ww > 0.5, tug = tg > 0.5;
    const mouth = t >= LIPS && t < WOMAN && (talking(t, 'lips', 1) && t < WT('lips', 'running'));
    const glance = t > LIPS ? Math.sin((t - LIPS) * 1.3) * 18 : 0;
    const ex = t > MADAM + 1.2 ? 'caught' : mouth ? 'nervT' : w || tug ? 'nervDown' : 'nerv';
    return SIT(M_SEAT, 180, SEATY, { expr: ex, head: [4 + 20 * down, lerp(glance - 10 * ez(t, MADAM, MADAM + 0.5), 0, down), 0], chest: [6 + breathe(t, 1.3)[0] + 4 * down, 0, 0],
      armR: ikMix(ikMix(lapR, watchUp, ww), ringTug, tg), armL: ikMix(lapL, ringHand, Math.max(tg, fd)), wristL: [0, -90, 0], kneeR: 90 + 4 * Math.sin(t * 9) * (t < MADAM ? 1 : 0) });
  }],
  [BOLT, (t) => {
    // up off the seat and into the aisle, running for the end door
    const up = ez(t, BOLT, STAND1, ease.cubicOut);
    if (t < STAND1) return { _blend: [SIT(M_SEAT, 180, SEATY, { expr: 'caught', armR: lapR, armL: lapL }), { pos: [0.5, 0, 0.75], yaw: 200, expr: 'caught', chest: [14, 0, 0], kneeL: 20, kneeR: 20, armL: hangL, armR: hangR }, up] };
    const path = [[0.5, 0.75], [0.14, 0.35], [0.0, -0.36]];
    const L = pathLen(path), u = ramp(t, STAND1, TRIP), d = L * (0.25 * u + 0.75 * u * u);
    const [x, z, yaw] = along(path, d);
    if (t < TRIP) return { pos: [x, 0, z], yaw, expr: 'caught', ...walkParts((d / 1.1) * Math.PI * 2, 'run', 1), armL: { sh: [-40, 0, 20], el: -60 }, armR: { sh: [30, 0, -20], el: -60 } };
    // the cane takes his shins: he pivots over his feet, flat on his face
    const k = ease.quadIn(ramp(t, TRIP, LAND)), sl = ez(t, LAND - 0.05, LAND + 0.25, ease.cubicOut);
    return { pos: [0, 0.1 * k + 0.02, -0.36 - 0.35 * k - 0.25 * sl], yaw: 180, pitch: 86 * k, expr: 'caught', kneeL: 10, kneeR: 10, hipL: [10 * k, 0, 4], hipR: [-6 * k, 0, -4],
      armL: { sh: [-160 * k, 0, 25], el: -10 }, armR: { sh: [-160 * k, 0, -25], el: -10 }, head: [-30 * k, 0, 0] };
  }, 0],
];

// the lady: two seats back, across the aisle, facing Holmes. Gasps; hands to her face.
const ladySegs = [
  [-9, (t) => {
    const gasp = ez(t, GASP - 0.1, GASP + 0.25, ease.cubicOut);
    const ex = gasp > 0.3 ? 'gasp' : 'ladyN';
    return SIT(L_SEAT, 180, SEATY, { expr: ex, head: [lerp(10, -4, gasp), lerp(-10, 16, gasp), 0], chest: [4 + breathe(t, 0.7)[0] - 6 * gasp, 0, 0],
      armL: gasp > 0 ? { ik: [lerp(0.13, 0.08, gasp), lerp(0.62, 1.2, gasp), lerp(0.34, 0.16, gasp)], pole: [0.8, -0.4, -0.2] } : lapL,
      armR: gasp > 0 ? { ik: [lerp(-0.13, -0.08, gasp), lerp(0.62, 1.2, gasp), lerp(0.34, 0.16, gasp)], pole: [-0.8, -0.4, -0.2] } : lapR });
  }],
];

// the ring: on his little finger until he trips; then it flies, bounces, rolls and spins down by Holmes's right shoe
const RING_REST = [0.3, 0.012, -0.32];
function ringPath(t, from) {
  if (t < TRIP + 0.08) return null;
  const u = ramp(t, TRIP + 0.08, FLOOR);
  if (t < FLOOR) {     // a high arc back over his shoulder
    const p = [lerp(from[0], RING_REST[0] - 0.12, u), 0, lerp(from[2], RING_REST[2] - 0.05, u)];
    p[1] = lerp(from[1], 0.012, u) + 0.55 * Math.sin(Math.PI * u);
    return { p, rot: [t * 14, t * 9, 0], spin: 1 };
  }
  const v = ramp(t, FLOOR, RING_DOWN + 0.6);
  const bounce = Math.abs(Math.sin(Math.PI * clamp((t - FLOOR) / 0.2, 0, 1))) * 0.05;
  const p = [lerp(RING_REST[0] - 0.12, RING_REST[0], ease.cubicOut(v)), 0.012 + bounce, lerp(RING_REST[2] - 0.05, RING_REST[2], ease.cubicOut(v))];
  const wob = 1 - ease.quadIn(v);     // a coin spinning down: standing, then wobbling flat
  return { p, rot: [lerp(-Math.PI / 2, 0, 1 - wob) * 0 + (1 - wob) * -Math.PI / 2 + wob * 0.2 * Math.sin(t * 30), t * 26 * wob, 0], spin: wob };
}
let ringFrom = null;

// ------------------------------------------------------------------ camera
const ev = (v) => (typeof v === 'function' ? v() : v);
const S_ = ease.sineInOut;
const RINGP = () => wpos(pinky.ring), TICKP = () => wpos(man.parts.chest, [0.075, 0.42, 0.16]);
const near = (p, o) => () => add3(ev(p), o);
const LOOSEP = () => wpos(loose), LENS = () => iris.world();
const SHOTS = [
  // COLD OPEN. low in the aisle beyond Holmes: the man comes at us in slow motion, the cane takes him, he flies
  [0, { eye: [0.06, 0.86, -3.4], look: [0.12, 1.0, -0.4], fov: 47, ap: 0 }, { eye: [0.06, 0.85, -3.25], look: [0.12, 0.98, -0.4], fov: 46, ap: 0 }],
  // freeze: punch in on the ring in the air
  [FREEZE, { eye: near(LOOSEP, [-0.32, 0.28, 1.05]), look: LOOSEP, fov: 46, ap: 0.4 }, { eye: near(LOOSEP, [-0.3, 0.27, 0.93]), look: LOOSEP, fov: 44, ap: 0.4 }],
  // still frozen: the AI on Holmes's lapel, a foot from it all
  [FRZ2, { eye: [0.15, 1.36, 0.45], look: [0.6, 1.22, -0.86], fov: 46, ap: 0.8 }, { eye: [0.16, 1.36, 0.37], look: [0.6, 1.22, -0.86], fov: 44, ap: 0.8 }],
  // rewind: back on the wide, everything runs backwards
  [REWIND, { eye: [0.06, 0.85, -3.25], look: [0.12, 0.98, -0.4], fov: 46, ap: 0 }, { eye: [0.06, 0.86, -3.4], look: [0.12, 1.0, -0.4], fov: 47, ap: 0 }],
  // INTRO. two minutes earlier: Holmes, bored
  [INTRO, { eye: [0.1, 1.36, 0.55], look: [0.62, 1.31, -0.86], fov: 36, ap: 1.0 }, { eye: [0.11, 1.36, 0.47], look: [0.62, 1.31, -0.86], fov: 35, ap: 1.0 }],
  // "Her name is Iris.": the lens wakes
  [IRISON, { eye: near(LENS, [-0.14, -0.06, 0.6]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 29, ap: 1.4 }, { eye: near(LENS, [-0.13, -0.06, 0.52]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 28, ap: 1.4 }],
  // "...in four seconds." one eyebrow. "Go on, then."
  [HOLMESUP, { eye: [0.14, 1.37, 0.42], look: [0.62, 1.32, -0.86], fov: 35, ap: 1.0 }, { eye: [0.15, 1.37, 0.36], look: [0.62, 1.32, -0.86], fov: 34, ap: 1.0 }],
  // "First one to read him wins.": over Holmes's shoulder onto the man
  [WINS, { eye: [0.2, 1.5, -1.5], look: [0.6, 1.08, 0.7], fov: 39, ap: 0.6 }, { eye: [0.21, 1.5, -1.4], look: [0.6, 1.08, 0.7], fov: 38, ap: 0.6 }],
  // scanning: the man, chest-up, from the aisle beside Holmes's knees
  [SCAN, { eye: [0.06, 1.32, -0.62], look: [0.6, 1.2, 0.83], fov: 40, ap: 1.0 }, { eye: [0.08, 1.32, -0.52], look: [0.6, 1.21, 0.83], fov: 39, ap: 1.0 }],
  // cute: Holmes, bored, Iris on his lapel
  [CUTE, { eye: [0.1, 1.3, 0.55], look: [0.62, 1.24, -0.86], fov: 33, ap: 1.0 }, { eye: [0.11, 1.3, 0.5], look: [0.62, 1.25, -0.86], fov: 32, ap: 1.0 }],
  // heart rate: the man again
  [PULSE, { eye: [0.14, 1.3, -0.5], look: [0.6, 1.21, 0.83], fov: 40, ap: 1.0 }, { eye: [0.15, 1.3, -0.42], look: [0.6, 1.22, 0.83], fov: 39, ap: 1.0 }],
  // "Not nervous. In a hurry.": Holmes, shaking his head
  [HURRY, { eye: [0.1, 1.36, 0.55], look: [0.62, 1.3, -0.86], fov: 37, ap: 1.0 }, { eye: [0.11, 1.36, 0.48], look: [0.62, 1.3, -0.86], fov: 36, ap: 1.0 }],
  // "He's checked his watch four times.": over Holmes's shoulder onto the man; he checks it
  [HURRY2, { eye: [0.12, 1.55, -1.55], look: [0.58, 1.0, 0.6], fov: 40, ap: 0.6 }, { eye: [0.13, 1.55, -1.45], look: [0.58, 1.0, 0.6], fov: 39, ap: 0.6 }],
  // the watch: close on it in his hand
  [WATCHI, { eye: near(() => wpos(watch), [-0.38, 0.2, -0.42]), look: () => wpos(watch), fov: 30, ap: 1.6 }, { eye: near(() => wpos(watch), [-0.36, 0.19, -0.39]), look: () => wpos(watch), fov: 29, ap: 1.6 }],
  // "Very relevant.": Holmes leans in, a finger up
  [REL, { eye: [0.12, 1.28, 0.55], look: [0.64, 1.16, -0.78], fov: 43, ap: 1.0 }, { eye: [0.13, 1.28, 0.5], look: [0.64, 1.16, -0.78], fov: 42, ap: 1.0 }],
  // clue 1, a fake watch: in his hand
  [C1, { eye: near(() => wpos(watch), [-0.36, 0.19, -0.4]), look: () => wpos(watch), fov: 30, ap: 1.6 }, { eye: near(() => wpos(watch), [-0.33, 0.18, -0.36]), look: () => wpos(watch), fov: 28, ap: 1.6 }],
  // clue 2, a real diamond ring: his left hand on his knee
  [C2, { eye: near(RINGP, [-0.5, 0.26, -0.22]), look: RINGP, fov: 30, ap: 1.6 }, { eye: near(RINGP, [-0.46, 0.25, -0.2]), look: RINGP, fov: 28, ap: 1.6 }],
  // clue 3, a ticket for the wrong train: his breast pocket
  [C3, { eye: near(TICKP, [-0.4, 0.1, -0.55]), look: TICKP, fov: 30, ap: 1.6 }, { eye: near(TICKP, [-0.38, 0.1, -0.5]), look: TICKP, fov: 29, ap: 1.6 }],
  // no error: over the man's shoulder onto Holmes, pleased with himself
  [DOVER, { eye: [0.1, 1.55, 1.55], look: [0.6, 1.05, -0.6], fov: 38, ap: 0.6 }, { eye: [0.11, 1.55, 1.45], look: [0.6, 1.05, -0.6], fov: 37, ap: 0.6 }],
  // lip-reading: the man, closer
  [LIPS, { eye: [0.12, 1.31, -0.42], look: [0.6, 1.25, 0.83], fov: 38, ap: 1.2 }, { eye: [0.13, 1.31, -0.35], look: [0.6, 1.26, 0.83], fov: 37, ap: 1.2 }],
  // from the woman that ring belongs to: down the aisle over Holmes's shoulder, the lady beyond
  [WOMAN, { eye: [0.12, 1.62, -1.6], look: [0.2, 1.02, 2.2], fov: 47, ap: 0 }, { eye: [0.12, 1.62, -1.5], look: [0.2, 1.02, 2.2], fov: 46, ap: 0 }],
  // "Look.": over Holmes's shoulder, his cane out across the gap to the man's hand
  [LOOK, { eye: [0.08, 1.42, 1.62], look: [0.52, 0.9, -0.3], fov: 47, ap: 0.6 }, { eye: [0.09, 1.42, 1.54], look: [0.52, 0.9, -0.3], fov: 46, ap: 0.6 }],
  // the ring at his knuckle, his other hand working at it, the cane's tip beside it
  [KNUCK, { eye: near(RINGP, [-0.5, 0.28, -0.22]), look: RINGP, fov: 30, ap: 1.6 }, { eye: near(RINGP, [-0.47, 0.27, -0.2]), look: RINGP, fov: 29, ap: 1.6 }],
  // recalculating: Holmes turns to the aisle
  [RECALC, { eye: [0.12, 1.3, 0.5], look: [0.58, 1.23, -0.86], fov: 34, ap: 1.0 }, { eye: [0.12, 1.3, 0.46], look: [0.58, 1.24, -0.86], fov: 33, ap: 1.0 }],
  // madam: over Holmes's shoulder, down the aisle to the lady
  [MADAM, { eye: [-0.12, 1.34, 1.72], look: [-0.62, 1.2, 3.06], fov: 34, ap: 1.0 }, { eye: [-0.14, 1.33, 1.8], look: [-0.62, 1.2, 3.06], fov: 33, ap: 1.0 }],
  // her gasp
  [GASP, { eye: [-0.2, 1.28, 2.05], look: [-0.62, 1.2, 3.06], fov: 32, ap: 1.0 }, { eye: [-0.21, 1.28, 2.1], look: [-0.62, 1.2, 3.06], fov: 31, ap: 1.0 }],
  // he bolts: down the aisle toward us, the cane goes out, he goes flat
  [BOLT, { eye: [-0.1, 1.6, -2.95], look: [0.2, 0.5, 0.2], fov: 50, ap: 0 }, { eye: [-0.1, 1.6, -2.95], look: [0.18, 0.47, 0.1], fov: 50, ap: 0 }],
  // the ring by Holmes's shoe, spinning down
  [FLOOR - 0.05, { eye: [0.02, 0.2, 0.15], look: [RING_REST[0], 0.04, RING_REST[2]], fov: 36, ap: 1.6 }, { eye: [0.03, 0.19, 0.12], look: [RING_REST[0], 0.04, RING_REST[2]], fov: 35, ap: 1.6 }],
  // rematch: Holmes holds it up to the lamp
  [PICK, { eye: [0.12, 1.32, 0.5], look: [0.62, 1.24, -0.86], fov: 33, ap: 1.0 }, { eye: [0.13, 1.32, 0.45], look: [0.62, 1.25, -0.86], fov: 32, ap: 1.0 }],
  // the scoreboard (the main camera rests; the cards have their own)
  // "Show me that again. Slowly.": Iris
  [AGAIN, { eye: near(LENS, [-0.14, -0.06, 0.6]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 29, ap: 1.4 }, { eye: near(LENS, [-0.13, -0.06, 0.52]), look: () => add3(LENS(), [0, -0.03, 0]), fov: 28, ap: 1.4 }],
  // "Watch the ring.": Holmes, straight down the lens
  [WATCHR, { eye: [0.5, 1.33, 0.42], look: [0.6, 1.26, -0.86], fov: 36, ap: 1.0 }, { eye: [0.5, 1.33, 0.32], look: [0.6, 1.26, -0.86], fov: 34, ap: 1.0 }],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A, B], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B, ease: S_ });
});
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 700);
const inScore = (t) => t >= SCORE;

// the scoreboard cards: Holmes with the ring, and Iris's lens
const CARDS = [
  { name: 'HOLMES', score: '1', eye: [0.25, 1.3, 0.45], look: [0.6, 1.17, -0.86], fov: 38 },
  { name: 'THE MACHINE', score: '0', eye: () => add3(iris.world(), [-0.04, 0.03, 0.22]), look: () => iris.world(), fov: 30 },
];

// ------------------------------------------------------------------ light & grade
const G = {
  lamp: { bloom: 0.38, thr: 0.84, expo: 1.1, sat: 1.06, con: 1.07, vig: 0.34, lift: [0.01, 0.008, 0.008], gain: [1.05, 1.0, 0.95], fade: 0, fadeCol: [0, 0, 0] },
};
function gradeFor(t) {
  let g = G.lamp;
  if (t < FREEZE) g = { ...g, sat: 0.92, con: 1.12, vig: 0.46 };                                  // slow motion
  else if (t < REWIND) {                                                                           // the freeze: a flash, then drained
    const f = 1 - ez(t, FREEZE, FREEZE + 0.22), f2 = t >= FRZ2 ? 1 - ez(t, FRZ2, FRZ2 + 0.16) : 0;
    g = { ...g, sat: 0.55, con: 1.18, vig: 0.55, fade: 0.85 * Math.max(f, f2 * 0.7), fadeCol: [1, 1, 1] };
  } else if (t < INTRO) g = { ...g, sat: 0.25, con: 1.2, vig: 0.6, lift: [0.03, 0.03, 0.05] };     // rewind: tape
  else if (t < INTRO + 0.25) g = { ...g, fade: 0.8 * (1 - ez(t, INTRO, INTRO + 0.25)), fadeCol: [1, 1, 1] };
  else if (t > DUR - 0.14) g = { ...g, fade: 0.9 * ez(t, DUR - 0.14, DUR - 0.01), fadeCol: [1, 1, 1] };     // the ring hits the lens: white, and round again
  return g;
}

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t, card = -1) {
  const tt = card >= 0 ? REMATCH + 0.9 : storyT(t);      // the cards hold the rematch moment; the cold open bends time
  // ---- characters (the man first: Holmes's cane finds his ring)
  poseSeq(man, tt, manSegs);
  RINGW = wpos(pinky.ring);
  poseSeq(holmes, tt, holmesSegs);
  fingerJ.visible = bump(tt, REL - 0.05, C1 + 0.3, 0.25) > 0.45 && tt < BOLT;
  poseSeq(lady, tt, ladySegs);
  if (card >= 0) applyPose(man, HIDEP());
  // ---- the train
  const sway = deg(0.22) * Math.sin(t * 1.4) + deg(0.07) * Math.sin(t * 3.7);
  car.set.rotation.z = sway;
  scrollViews(t, 0.13, false);
  // ---- props: the watch in his right hand; the cane in Holmes's; the ring
  if (watchShow(tt) && card < 0) { const h = wpos(man.parts.armR.hand, [0.0, -0.075, 0.03]); placeAt(watch, h, [deg(-60), deg(180), 0]); } else watch.visible = false;
  const hh = wpos(holmes.parts.armR.hand, [0, -0.05, 0.0]);
  let tip;
  const pt = bump(tt, POINT, RECALC + 0.35, 0.4);
  if (pt > 0) {     // the pointer: the tip a grip's length past his hand, toward the ring
    const want = pointTip(), u = sub3(want, hh), d = Math.hypot(...u);
    const ptip = add3(hh, u, GRIP / d);
    tip = [lerp(0.42, ptip[0], pt), lerp(0.0, ptip[1], pt), lerp(-0.36, ptip[2], pt)];
  } else if (tt < BOLT + 0.25) tip = [0.42, 0.0, -0.36];
  else {
    const out = ez(tt, BOLT + 0.25, TRIP - 0.08, ease.cubicOut), back = ez(tt, FLOOR + 0.2, FLOOR + 0.6);
    const o = [-0.3, 0.1, -0.33];
    const k = out * (1 - back);
    tip = [lerp(0.42, o[0], k), lerp(0.0, o[1], k), lerp(-0.36, o[2], k)];
  }
  // the cane: from the tip up through his hand, its crook just above
  const dir = sub3(hh, tip), len = Math.hypot(...dir);
  placeAlong(cane, add3(tip, dir, -(0.8 - len) / len * 0), add3(hh, dir, 1));
  // the ring
  if (tt < TRIP + 0.08) { pinky.ring.visible = true; loose.visible = false; ringFrom = null; }
  else {
    pinky.ring.visible = false;
    if (!ringFrom || tt < TRIP + 0.1) { const saved = tt; poseSeq(man, TRIP + 0.08, manSegs); ringFrom = wpos(pinky.ring); poseSeq(man, saved, manSegs); if (card >= 0) applyPose(man, HIDEP()); }
    const held = tt >= PICK && tt < TOSS;
    if (tt >= TOSS && card < 0) {     // flicked at us: from his fingers to an inch from the lens, spinning
      const saved = tt; poseSeq(holmes, TOSS, holmesSegs); const from = add3(wpos(holmes.parts.armL.hand, [0.0, -0.11, 0.0]), [-0.01, 0.03, 0.05]); poseSeq(holmes, saved, holmesSegs);
      const cs0 = rig.at(t), eye = cs0.eye, u = ease.quadIn(ramp(tt, TOSS, DUR - 0.03));
      const fw = sub3(cs0.look, eye), fl = Math.hypot(...fw), to = add3(eye, fw, 0.045 / fl);     // dead centre, an inch from the glass
      // depth closes linearly; the sideways offset closes faster, so it arrives dead centre rather than sliding off the edge
      const fn = [fw[0] / fl, fw[1] / fl, fw[2] / fl], d = sub3(from, to), dd = d[0] * fn[0] + d[1] * fn[1] + d[2] * fn[2];
      const lat = sub3(d, [fn[0] * dd, fn[1] * dd, fn[2] * dd]), v = 1 - u;
      const p = add3(add3(to, fn, dd * v), lat, v * v * v); p[1] += 0.04 * Math.sin(Math.PI * u) * v;
      placeAt(loose, p, [tt * 17, tt * 11, 0]);
    } else if (held || tt >= TOSS) placeAt(loose, add3(wpos(holmes.parts.armL.hand, [0.0, -0.11, 0.0]), [-0.01, 0.03, 0.05]), [0, 0, 0]);
    else { const R = ringPath(tt, ringFrom); placeAt(loose, R.p, R.rot); }
  }
  iris.at(0.5 + 0.5 * irisLevel(t), card === 1 ? 1 : 0.5 + 0.5 * irisLevel(t), t >= RECALC && t < MADAM ? 1 : 0);
  if (card < 0 && t >= INTRO && t < IRISON + 0.45) {     // off until her name; then she wakes, with a stutter
    const on = t < IRISON + 0.1 ? 0 : (Math.floor((t - IRISON) * 22) % 3 === 0 && t < IRISON + 0.4) ? 0.15 : ez(t, IRISON + 0.1, IRISON + 0.45);
    iris.at(0.4 + 0.6 * on, on);
    if (on < 0.05) iris.glowM.color.setRGB(0.03, 0.05, 0.06);
  }
  // ---- camera
  let cs;
  if (card >= 0) {
    const C = CARDS[card];
    const eye = ev(C.eye), look = ev(C.look);
    setCam(eye, look, C.fov);
    cs = { eye, look, fov: C.fov, dist: Math.hypot(...sub3(look, eye)), focus: Math.hypot(...sub3(look, eye)), ap: 0.8 };
  } else {
    cs = rig.at(t);
    setCam(cs.eye, cs.look, cs.fov);
  }
  // ---- light: the lamps over each bay, the cool night at the windows, a warm key on the faces
  env.update(t, [[-1e6, 'carriage'], [1e6, 'carriage']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 2.5, 12), sunDir: [0.3, 0.9, -0.3] });
  prac.begin();
  for (const L of car.LAMPS) prac.put(L, '#ffd49a', 1.3, 4.5, 1.3);
  prac.put([1.1, 1.3, 0], '#8aa8e0', 0.45, 3, 1.5);
  prac.put([0.2, 1.5, 0.0], '#ffe2bc', 0.45, 2.2, 1.5);
  prac.put(iris.world(), '#6ff4ff', (t >= INTRO && t < IRISON + 0.1 ? 0 : 1) * (0.12 + 0.25 * irisLevel(t)), 0.6, 2);
  prac.end();
  setRim(camera, [0.3, 0.6, 0.75], '#ffe2b8', 0.5);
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
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', GREEN = '#3ee07a', NAVY = '#0e1424';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const SERIES = 'HOLMES vs. THE MACHINE';
const SUB = 'ROUND 1  ·  THE NIGHT TRAIN TO DOVER';
const BEATS = [
  [-9, null, null],
  [FREEZE, 'watch the ring', 'ring'],
  [FRZ2, 'the AI missed it', 'missed'],
  [REWIND, null, null],
  [INTRO, 'Sherlock got an AI', 'AI'],
  [WINS, 'first to read him wins', 'wins'],
  [HURRY, 'he reads the story', 'story'],
  [REL, 'three clues', 'three'],
  [LIPS, 'running from what?', 'what?'],
  [WOMAN, null, null],
  [RECALC, null, null],
  [BOLT, null, null],
  [SCORE, null, null],
];
const topHidden = (t) => t < FREEZE || (t >= BOLT && t < PICK);      // the slow-motion open and the chase: the frame is all his      // the chase: the frame is all his
function drawTop(t) {
  if (topHidden(t)) return;
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [t0, head, hot] = BEATS[i];
  if (!inScore(t)) {
    const gr = g.createLinearGradient(0, 0, 0, H * 0.2);
    gr.addColorStop(0, 'rgba(6,10,18,0.8)'); gr.addColorStop(0.6, 'rgba(6,10,18,0.38)'); gr.addColorStop(1, 'rgba(6,10,18,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.2);
  }
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  // the series tag: HOLMES in yellow, THE MACHINE in cyan; from "wins" on, a live score between them
  g.font = font(800, 34);
  const live = t >= WT('wins', 'wins') - 0.05 && !inScore(t);
  const a = 'HOLMES', v = live ? '  vs.  ' : '  vs.  ', b = 'THE MACHINE';
  g.letterSpacing = `${4 * SCALE}px`;
  const BOX = live ? 52 * SCALE : 0, GAP = live ? 16 * SCALE : 0;
  const wa = g.measureText(a).width, wv = g.measureText(v).width, wb = g.measureText(b).width;
  let x = W / 2 - (wa + wv + wb + 2 * (BOX + GAP)) / 2; g.textAlign = 'left';
  g.fillStyle = Y; g.fillText(a, x, H * 0.04); x += wa;
  const digit = (n, col, x0, k) => {
    g.save(); g.translate(x0 + GAP / 2 + BOX / 2, H * 0.04); g.scale(k, k);
    g.fillStyle = col; g.beginPath(); g.roundRect(-BOX / 2, -BOX / 2, BOX, BOX, 10 * SCALE); g.fill();
    g.fillStyle = NAVY; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillText(n, 0, 2 * SCALE); g.restore();
  };
  const W0 = WT('wins', 'wins') - 0.05, HPT = POINTT;
  if (live) digit(t >= HPT ? '1' : '0', Y, x, Math.min(spring(t, t >= HPT ? HPT : W0, { freq: 3.4, damp: 0.45 }), 1.25)), x += BOX + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
  if (live) digit('0', CY, x - GAP, Math.min(spring(t, W0 + 0.08, { freq: 3.4, damp: 0.45 }), 1.25)), x += BOX + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = CY; g.fillText(b, x, H * 0.04);
  g.letterSpacing = '0px'; g.textAlign = 'center';
  g.fillStyle = 'rgba(255,255,255,0.82)'; g.font = font(600, 24); spaced(SUB, W / 2, H * 0.064, 4);
  if (head && !inScore(t)) {
    const pop = Math.min(spring(t, Math.max(t0, 0.3), { freq: 3.2, damp: 0.55 }), 1.08);
    g.translate(W / 2, H * 0.108); g.scale(pop, pop);
    g.font = font(800, 72);
    const words = head.split(' ');
    const shown = words.map((w, k) => { const bb = w.replace(/[^a-z']/g, ''); const cap = k === 0 || /^(holmes|sherlock|i)$/.test(bb); return cap ? w.charAt(0).toUpperCase() + w.slice(1) : w; });
    const widths = shown.map((w) => g.measureText(w + ' ').width);
    const tw = widths.reduce((p, c) => p + c, 0) - g.measureText(' ').width;
    let xx = -tw / 2;
    g.textAlign = 'left'; g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
    words.forEach((w, k) => { g.fillStyle = w === hot ? (hot === 'AI' ? CY : hot === 'missed' ? RED : Y) : '#ffffff'; g.fillText(shown[k], xx, 0); xx += widths[k]; });
  }
  g.restore();
}

// captions: who is talking (a little pill: HOLMES in yellow, IRIS in cyan), then a line of up to four words
const HOT = /^(stole|noticed|iris|stranger|wins|real|scanning|accountant|cats|cute|nervous|hurry|fake|counterfeit|irrelevant|relevant|diamond|ring|ticket|wrong|brighton|dover|error|ferry|running|yet|woman|knuckle|recalculating|madam|rematch|two|phone|comment)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', dover: 'Dover', brighton: 'Brighton', iris: 'Iris', ai: 'AI', i: 'I', "he's": "he's", "won't": "won't" };
const lines = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ t: w.t, raw: w.w.replace(/["“”]/g, '') }));
  let cur = [];
  const flush = () => { if (cur.length) lines.push({ words: cur, chunkEnd: c.end, who: c.who, key: c.key }); cur = []; };
  ws.forEach((w) => {
    cur.push(w);
    const len = cur.map((x) => x.raw).join(' ').length;
    if (/[.,:?!]$/.test(w.raw) || cur.length >= 4 || len > 17) flush();
  });
  flush();
}
lines.forEach((l) => { l.t0 = l.words[0].t; });
lines.forEach((l, i) => { const nx = lines[i + 1]; l.t1 = nx ? Math.min(nx.t0, l.chunkEnd + 0.4) : l.chunkEnd + 0.6; });
const disp = (raw) => { const m = raw.match(/^(.*?)([.,:?!]*)$/); const b = m[1].toLowerCase(); const p = PROPER[b.replace(/[.]+$/, '')]; return (p ?? b) + m[2]; };
const bare = (raw) => raw.toLowerCase().replace(/[^a-z'0-9]/g, '').replace(/'s$/, '');
const CAP_Y = () => H * 0.8;
function drawCaption(t) {
  const L = lines.find((x) => t >= x.t0 - 0.02 && t < x.t1);
  if (!L || (L.key === 'next' && /^holmes/i.test(L.words[0].raw))) return;
  const isIris = L.who === 'iris';
  const y = inScore(t) ? H * 0.86 : CAP_Y();
  // the speaker pill (the narrator has none)
  if (L.who !== 'narrator') {
    g.save(); g.font = font(800, 26); g.textAlign = 'center'; g.textBaseline = 'middle';
    const nm = isIris ? 'IRIS' : 'HOLMES', w = g.measureText(nm).width + 44 * SCALE;
    g.fillStyle = isIris ? 'rgba(8,30,38,0.9)' : 'rgba(30,24,8,0.9)';
    g.beginPath(); g.roundRect(W / 2 - w / 2, y - 98 * SCALE, w, 40 * SCALE, 20 * SCALE); g.fill();
    g.strokeStyle = isIris ? CY : Y; g.lineWidth = 2.5 * SCALE; g.stroke();
    g.fillStyle = isIris ? CY : Y; spaced(nm, W / 2, y - 76 * SCALE, 3);
    g.restore();
  }
  g.save(); g.font = font(800, 64); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const texts = L.words.map((w) => disp(w.raw));
  if (texts[0]) texts[0] = texts[0].charAt(0).toUpperCase() + texts[0].slice(1);
  texts.forEach((s_, k) => { if (k > 0 && /[.?!:]$/.test(texts[k - 1]) && L.words[k - 1].raw !== 'Lip-reading:') texts[k] = s_.charAt(0).toUpperCase() + s_.slice(1); });
  let hk = -1;
  L.words.forEach((w, k) => { if (hk < 0 && HOT.test(bare(w.raw))) hk = k; });
  const sp = g.measureText(' ').width, PAD = 16 * SCALE;
  const ws = texts.map((s_, k) => g.measureText(s_).width + (k === hk ? 2 * PAD : 0));
  const tw = ws.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
  let x = (W - tw) / 2;
  L.words.forEach((w, k) => {
    const said = t >= w.t - 0.03;
    const pop = said ? 1 + 0.08 * Math.exp(-(t - w.t) * 16) : 1;
    g.save(); g.translate(x + ws[k] / 2, y); g.scale(pop, pop);
    const tx = -ws[k] / 2 + (k === hk ? PAD : 0);
    if (k === hk && said) {
      g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 14 * SCALE; g.shadowOffsetY = 5 * SCALE;
      g.fillStyle = isIris || /^(ai|iris)$/.test(bare(L.words[k].raw)) ? CY : Y; g.beginPath(); g.roundRect(-ws[k] / 2, -44 * SCALE, ws[k], 88 * SCALE, 18 * SCALE); g.fill();
      g.shadowColor = 'transparent'; g.fillStyle = isIris ? '#06222a' : '#1a1410'; g.fillText(texts[k], tx, 4 * SCALE);
    } else {
      g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
      if (said) { g.strokeStyle = 'rgba(8,10,12,0.92)'; g.lineWidth = 10 * SCALE; g.strokeText(texts[k], tx, 4 * SCALE); g.shadowColor = 'transparent'; }
      g.fillStyle = said ? (isIris ? '#d8fcff' : '#ffffff') : 'rgba(255,255,255,0.5)'; g.fillText(texts[k], tx, 4 * SCALE);
    }
    g.restore();
    x += ws[k] + sp;
  });
  g.restore();
}

// ---- Iris's HUD: corner brackets round what she is reading, and a readout typed beside it (never over a face)
const _p = new THREE.Vector3(), _r = new THREE.Vector3();
function faceBox(c, cam = camera) {
  const ctr = headOf(c, 0.1);
  if (Math.hypot(ctr[0] - cam.position.x, ctr[1] - cam.position.y, ctr[2] - cam.position.z) > 30) return null;
  _p.set(...ctr).project(cam);
  if (_p.z > 1 || _p.z < -1) return null;
  const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2;
  const sc = c.parts.body ? c.parts.body.scale.x : 1;
  _r.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(0.13 * sc).add(new THREE.Vector3(...ctr)).project(cam);
  const r = Math.abs((_r.x + 1) * W / 2 - x);
  if (x + r < 0 || x - r > W || y + 0.3 * r < 0 || y - r > H) return null;     // (a head above the top edge: nothing of the face shows)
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
const HUDS = [
  { t0: IRISON + 0.4, t1: HOLMESUP, title: 'ONLINE', box: () => pointBox(iris.world(), 0.045), items: [['SYSTEM READY', IRISON + 0.6], ['TARGET: STRANGER', ITEM('hello', 'stranger')], ['READ TIME: 4 SEC', ITEM('hello', 'four')]] },
  { t0: SCAN + 0.15, t1: CUTE, title: 'SCANNING', box: () => faceBox(man), items: [['MALE', ITEM('scan', 'male')], ['AGE  41', ITEM('scan', 'fortyone')], ['ACCOUNTANT', ITEM('scan', 'accountant')], ['LIVES ALONE', ITEM('scan', 'lives')], ['ALLERGIC: CATS', ITEM('scan', 'allergic')]] },
  { t0: PULSE + 0.1, t1: HURRY, title: 'VITALS', ecg: true, box: () => faceBox(man), items: [['HEART RATE  120', ITEM('pulse', 'heart')], ['STATUS: NERVOUS', ITEM('pulse', 'nervous')]] },
  { t0: T('fake') - 0.1, t1: REL, title: 'OBJECT: WATCH', box: () => pointBox(wpos(watch), 0.06), items: [['COUNTERFEIT', ITEM('fake', 'counterfeit')], ['CONFIRMED', ITEM('fake', 'confirmed')], ['RELEVANCE: LOW', ITEM('fake', 'irrelevant')]] },
  { t0: T('ticket') - 0.1, t1: DOVER, title: 'OBJECT: TICKET', box: () => pointBox(TICKP(), 0.06), items: [['TICKET: BRIGHTON', ITEM('ticket', 'brighton')], ['THIS TRAIN: DOVER', ITEM('ticket', 'dover')], ['ERROR?', ITEM('ticket', 'error'), RED]] },
  { t0: LIPS + 0.1, t1: WOMAN, title: 'LIP-READING', box: () => faceBox(man), items: [['"NOT YET."', ITEM('lips', 'not')], ['"NOT YET."', ITEM('lips', 'not', 1)], ['RUNNING FROM WHAT?', ITEM('lips', 'running')]] },
];
const PANEL_W = 380, ROW = 46;
function hudLayout(t) {
  const out_ = [];
  for (const h of HUDS) {
    if (t < h.t0 || t >= h.t1) continue;
    const b = h.box(); if (!b) continue;
    const pw = PANEL_W * SCALE, ph = (62 + h.items.length * ROW + (h.ecg ? 70 : 0) + 14) * SCALE;
    const faces = [holmes, man, lady].map((c) => faceBox(c)).filter(Boolean);
    const safe = [36 * SCALE, H * 0.17, W - 36 * SCALE, H * 0.8 - 120 * SCALE];
    const cy = clamp((b[1] + b[3]) / 2 - ph / 2, safe[1], safe[3] - ph);
    const cx = clamp((b[0] + b[2]) / 2 - pw / 2, safe[0], safe[2] - pw);
    const cands = [
      [b[2] + 30 * SCALE, cy], [b[0] - 30 * SCALE - pw, cy],
      [cx, b[3] + 30 * SCALE], [cx, b[1] - 30 * SCALE - ph],
      [safe[2] - pw, safe[3] - ph], [safe[0], safe[3] - ph], [safe[2] - pw, safe[1]], [safe[0], safe[1]],
    ];
    const ov = (a, c) => !(a[2] < c[0] || a[0] > c[2] || a[3] < c[1] || a[1] > c[3]);
    let pick = null;
    for (const [x, y] of cands) {
      const r = [x, y, x + pw, y + ph];
      if (r[0] < safe[0] - 1 || r[2] > safe[2] + 1 || r[1] < safe[1] - 1 || r[3] > safe[3] + 1) continue;
      if (faces.some((f) => ov(r, f))) continue;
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
  for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) {
    g.beginPath(); g.moveTo(x, y + dy * L); g.lineTo(x, y); g.lineTo(x + dx * L, y); g.stroke();
  }
  g.restore();
}
function drawHud(t) {
  for (const { h, box, rect } of hudLayout(t)) {
    const k = ease.cubicOut(ramp(t, h.t0, h.t0 + 0.3));
    brackets(box, k, CY);
    // a thin leader from the brackets to the panel
    const [x0, y0, x1, y1] = rect;
    const bx = clamp((x0 + x1) / 2, box[0], box[2]), by = clamp((y0 + y1) / 2, box[1], box[3]);
    const px = clamp(bx, x0, x1), py = clamp(by, y0, y1);
    g.save(); g.globalAlpha = 0.85 * k;
    g.strokeStyle = CY; g.lineWidth = 2 * SCALE; g.setLineDash([6 * SCALE, 6 * SCALE]);
    g.beginPath(); g.moveTo(bx, by); g.lineTo(px, py); g.stroke(); g.setLineDash([]);
    // the panel
    g.fillStyle = 'rgba(4,18,26,0.82)'; g.beginPath(); g.roundRect(x0, y0, x1 - x0, (y1 - y0) * k, 14 * SCALE); g.fill();
    g.strokeStyle = CY; g.lineWidth = 2.5 * SCALE; g.stroke();
    g.globalAlpha = k;
    g.font = font(800, 24); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = CY;
    const blink = Math.floor(t * 4) % 2 === 0;
    g.beginPath(); g.arc(x0 + 26 * SCALE, y0 + 32 * SCALE, 7 * SCALE, 0, 7); g.fillStyle = blink ? CY : 'rgba(94,240,255,0.3)'; g.fill();
    g.fillStyle = CY; spaced('IRIS  ·  ' + h.title, x0 + 44 * SCALE, y0 + 33 * SCALE, 3);
    g.fillStyle = 'rgba(94,240,255,0.35)'; g.fillRect(x0 + 18 * SCALE, y0 + 58 * SCALE, x1 - x0 - 36 * SCALE, 2 * SCALE);
    let y = y0 + 62 * SCALE + ROW * SCALE / 2;
    if (h.ecg) {    // a heart trace at 120
      g.strokeStyle = '#ff7a8a'; g.lineWidth = 3 * SCALE; g.beginPath();
      const w = x1 - x0 - 40 * SCALE;
      for (let i = 0; i <= 80; i++) {
        const u = i / 80, ph = (u * 2.5 + t * 2) % 1;
        const v = ph < 0.08 ? Math.sin(ph / 0.08 * Math.PI) * -1 : ph < 0.12 ? Math.sin((ph - 0.08) / 0.04 * Math.PI) * 0.4 : 0;
        const X = x0 + 20 * SCALE + u * w, Y_ = y0 + 100 * SCALE + v * 26 * SCALE;
        if (i) g.lineTo(X, Y_); else g.moveTo(X, Y_);
      }
      g.stroke(); y += 70 * SCALE;
    }
    g.font = font(700, 28);
    for (const [txt, ti, col] of h.items) {
      if (t >= ti) {
        const n = Math.floor(clamp((t - ti) / 0.28, 0, 1) * txt.length);
        g.fillStyle = col || '#e8fdff'; spaced(txt.slice(0, n), x0 + 22 * SCALE, y, 1.5);
        if (n < txt.length && blink) { g.fillStyle = CY; g.fillRect(x0 + 24 * SCALE + g.measureText(txt.slice(0, n)).width + n * 1.5 * SCALE, y - 14 * SCALE, 12 * SCALE, 28 * SCALE); }
      }
      y += ROW * SCALE;
    }
    g.restore();
  }
}
// "recalculating": the HUD glitches red across the middle, between the faces
function drawRecalc(t) {
  if (t < T('recalc') - 0.05 || t >= MADAM + 0.15) return;
  const k = ease.cubicOut(ramp(t, T('recalc') - 0.05, T('recalc') + 0.2));
  const y = H * 0.705;
  g.save(); g.globalAlpha = k;
  const jit = (Math.floor(t * 20) % 3 - 1) * 6 * SCALE;
  g.fillStyle = 'rgba(30,4,8,0.8)'; g.fillRect(0, y - 44 * SCALE, W, 88 * SCALE);
  g.fillStyle = RED; g.fillRect(0, y - 46 * SCALE, W, 3 * SCALE); g.fillRect(0, y + 43 * SCALE, W, 3 * SCALE);
  g.font = font(800, 46); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(94,240,255,0.6)'; spaced('IRIS: RECALCULATING...', W / 2 - jit, y + 3 * SCALE, 5);
  g.fillStyle = RED; spaced('IRIS: RECALCULATING...', W / 2 + jit, y + 3 * SCALE, 5);
  g.restore();
}
const RECALC_RECT = () => [0, H * 0.705 - 46 * SCALE, W, H * 0.705 + 46 * SCALE];

// ---- the cold open's marks: a circle drawn round the ring in the air, one round Iris, a label on each; the rewind; the tag
function pill(txt, x, y, bg, fg, px = 34, measure = false, rot = 0, k = 1) {
  g.save(); g.font = font(800, px);
  g.letterSpacing = `${2 * SCALE}px`;
  const w = g.measureText(txt).width + 44 * SCALE, h = (px + 26) * SCALE;
  const r = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
  if (!measure) {
    g.translate(x, y); g.rotate(rot); g.scale(k, k);
    g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
    g.fillStyle = bg; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h / 2); g.fill();
    g.shadowColor = 'transparent'; g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 0, 2 * SCALE);
  }
  g.restore();
  return r;
}
function circleMark(b, k, col) {
  const cx = (b[0] + b[2]) / 2, cy = (b[1] + b[3]) / 2, r = Math.max(46 * SCALE, (b[2] - b[0]) / 2 + 22 * SCALE);
  g.save(); g.strokeStyle = col; g.lineWidth = 7 * SCALE; g.lineCap = 'round'; g.shadowColor = col; g.shadowBlur = 14 * SCALE;
  g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); g.stroke(); g.restore();
  return [cx, cy, r];
}
function drawCold(t, measure = false) {
  const R_ = [];
  if (t >= FREEZE && t < FRZ2) {           // the ring in the air
    const b = pointBox(wpos(loose), 0.03); if (b) {
      const k = ease.cubicOut(ramp(t, FREEZE + 0.08, FREEZE + 0.4));
      const [cx, cy, r] = measure ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.max(46 * SCALE, (b[2] - b[0]) / 2 + 22 * SCALE)] : circleMark(b, k, Y);
      if (t >= FREEZE + 0.3) R_.push(pill('DIAMOND RING', cx, cy + r + 58 * SCALE, Y, NAVY, 38, measure, 0, Math.min(spring(t, FREEZE + 0.3, { freq: 3.2, damp: 0.5 }), 1.1)));
    }
  }
  if (t >= FRZ2 && t < REWIND) {           // Iris, on his lapel
    const b = pointBox(iris.world(), 0.03); if (b) {
      const k = ease.cubicOut(ramp(t, FRZ2 + 0.12, FRZ2 + 0.45));
      const [cx, cy, r] = measure ? [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2, Math.max(46 * SCALE, (b[2] - b[0]) / 2 + 22 * SCALE)] : circleMark(b, k, CY);
      if (t >= FRZ2 + 0.35) R_.push(pill('THE AI', cx, cy + r + 58 * SCALE, CY, NAVY, 38, measure, 0, Math.min(spring(t, FRZ2 + 0.35, { freq: 3.2, damp: 0.5 }), 1.1)));
      const tn = WT('cold', 'never') - 0.04;
      if (t >= tn) R_.push(pill('NEVER NOTICED', cx, cy + r + 150 * SCALE, RED, '#ffffff', 44, measure, deg(-5), lerp(1.7, 1, ease.cubicOut(ramp(t, tn, tn + 0.14)))));
    }
  }
  if (t >= REWIND && t < INTRO) {          // tape: scan lines, a rolling bar, the rewind mark
    if (!measure) {
      g.save(); g.fillStyle = 'rgba(0,0,0,0.18)';
      for (let y = 0; y < H; y += 6 * SCALE) g.fillRect(0, y, W, 2 * SCALE);
      const by = ((t - REWIND) * 2.6 % 1) * H; g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, by, W, 70 * SCALE);
      g.restore();
      g.save(); g.fillStyle = '#ffffff'; g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 10 * SCALE;
      const x0 = 70 * SCALE, y0 = H * 0.68, s_ = 34 * SCALE;
      for (const dx of [0, s_ * 1.05]) { g.beginPath(); g.moveTo(x0 + dx + s_, y0 - s_ / 2); g.lineTo(x0 + dx, y0); g.lineTo(x0 + dx + s_, y0 + s_ / 2); g.closePath(); g.fill(); }
      g.font = font(800, 40); g.textBaseline = 'middle'; g.textAlign = 'left'; spaced('REWIND', x0 + s_ * 2.4, y0 + 2 * SCALE, 4);
      g.restore();
    }
    R_.push([40 * SCALE, H * 0.68 - 30 * SCALE, 380 * SCALE, H * 0.68 + 30 * SCALE]);
  }
  if (t >= INTRO && t < INTRO + 1.9) {     // the tag
    const k = Math.min(spring(t, INTRO + 0.05, { freq: 3, damp: 0.55 }), 1.08) * (1 - ez(t, INTRO + 1.6, INTRO + 1.9));
    R_.push(pill('TWO MINUTES EARLIER', W / 2, H * 0.72, 'rgba(10,12,18,0.88)', Y, 40, measure, 0, Math.max(k, 0.001)));
  }
  return R_;
}

// ---- the three clues: a counter, then a stamp slammed onto each thing as he names it
const CLUES = [
  [C1, WT('c1', 'fake'), C2, 'FAKE', RED],
  [C2, WT('c2', 'real'), C3, 'REAL', GREEN],
  [C3, WT('c3', 'wrong'), T('ticket') - 0.15, 'WRONG TRAIN', RED],
];
function drawClues(t, measure = false) {
  const R_ = [];
  CLUES.forEach(([t0, ts, t1, word, col], i) => {
    if (t < t0 || t >= t1) return;
    R_.push(pill(`CLUE ${i + 1} OF 3`, W / 2, H * 0.19, 'rgba(10,12,18,0.85)', '#ffffff', 32, measure, 0, Math.min(spring(t, t0, { freq: 3.4, damp: 0.55 }), 1.08)));
    if (t >= ts - 0.03) {
      const k = lerp(1.9, 1, ease.cubicOut(ramp(t, ts - 0.03, ts + 0.1)));
      g.save(); g.font = font(800, 104); g.letterSpacing = `${6 * SCALE}px`;
      const w = g.measureText(word).width + 70 * SCALE, h = 150 * SCALE, x = W / 2, y = H * 0.685;
      R_.push([x - w / 2 - 20 * SCALE, y - h / 2 - 30 * SCALE, x + w / 2 + 20 * SCALE, y + h / 2 + 30 * SCALE]);
      if (!measure) {
        g.translate(x, y); g.rotate(deg(i === 1 ? 6 : -7)); g.scale(k, k);
        g.globalAlpha = clamp((t - ts + 0.03) / 0.06, 0, 1);
        g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 16 * SCALE); g.fill();
        g.strokeStyle = col; g.lineWidth = 10 * SCALE; g.stroke();
        g.fillStyle = col; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(word, 3 * SCALE, 6 * SCALE);
      }
      g.restore();
    }
  });
  return R_;
}

// ---- the scoreboard: two cards (Holmes, Iris), the score under each, the next round, the question
const DOTS = Array.from({ length: 160 }, (_, i) => { const h = (k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; return { x: h(1), y: h(2), r: 2 + 4 * h(4) }; });
function scoreBg(t) {
  g.fillStyle = NAVY; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.07; g.fillStyle = '#ffffff';
  for (const d of DOTS) { g.beginPath(); g.arc(d.x * W, d.y * H, d.r * 1.4 * SCALE, 0, 7); g.fill(); }
  g.restore();
  const flash = 1 - ramp(t, SCORE, SCORE + 0.25);
  if (flash > 0) { g.fillStyle = `rgba(255,255,255,${flash * 0.8})`; g.fillRect(0, 0, W, H); }
}
const CX = Math.round(W * 0.06), CG = Math.round(36 * SCALE), CW = Math.round((W - 2 * CX - CG) / 2);
const CY0 = Math.round(H * 0.15), CH = Math.round(H * 0.39);
const CBAND = Math.round(H * CW / CH);
const cardX = (i) => CX + i * (CW + CG);
function drawCard(i, t) {
  const slide = ease.cubicOut(ramp(t, SCORE + i * 0.1, SCORE + i * 0.1 + 0.4));
  const x = cardX(i), y = CY0 + (1 - slide) * H * 0.6;
  const col = i === 0 ? Y : CY;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 24 * SCALE; g.shadowOffsetY = 8 * SCALE;
  g.fillStyle = col; g.beginPath(); g.roundRect(x - 7 * SCALE, y - 7 * SCALE, CW + 14 * SCALE, CH + 14 * SCALE, 26 * SCALE); g.fill();
  g.shadowColor = 'transparent';
  g.beginPath(); g.roundRect(x, y, CW, CH, 20 * SCALE); g.clip();
  g.drawImage(renderer.domElement, (W - CBAND) / 2, 0, CBAND, H, x, y, CW, CH);
  g.restore();
  // the name and the score, below the card
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = col; g.font = font(800, 36); spaced(CARDS[i].name, x + CW / 2, y + CH + 52 * SCALE, 3);
  const pop = i === 0 ? Math.min(spring(t, SCORE + 0.55, { freq: 3, damp: 0.45 }), 1.15) : 1;
  g.translate(x + CW / 2, y + CH + 175 * SCALE); g.scale(pop, pop);
  g.font = font(800, 190); g.fillStyle = '#ffffff';
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 20 * SCALE; g.shadowOffsetY = 8 * SCALE;
  g.fillText(t >= SCORE + 0.55 || i === 1 ? CARDS[i].score : '0', 0, 0);
  g.restore();
}
function drawScore(t) {
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 40); g.fillStyle = 'rgba(255,255,255,0.9)'; spaced('ROUND 1  ·  FINAL', W / 2, H * 0.115, 5);
  const ys = CY0 + CH + 175 * SCALE;
  g.font = font(800, 90); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillText('-', W / 2, ys - 6 * SCALE);
  // next round
  const k = Math.min(spring(t, NEXT - 0.1, { freq: 3, damp: 0.5 }), 1.1);
  if (t >= NEXT - 0.1) {
    g.save(); g.translate(W / 2, H * 0.69); g.scale(k, k);
    g.font = font(800, 40); const txt = 'ROUND 2: THE MACHINE GETS A PHONE', w = g.measureText(txt).width + 80 * SCALE;
    g.fillStyle = CY; g.beginPath(); g.roundRect(-w / 2, -40 * SCALE, w, 80 * SCALE, 40 * SCALE); g.fill();
    g.fillStyle = '#06222a'; spaced(txt, 0, 3 * SCALE, 1);
    g.restore();
  }
  const T2 = WT('next', 'holmes') - 0.1;
  if (t >= T2) {
    const k2 = Math.min(spring(t, T2, { freq: 3, damp: 0.5 }), 1.1);
    g.save(); g.translate(W / 2, H * 0.765); g.scale(k2, k2);
    g.font = font(800, 54); g.textAlign = 'center'; g.textBaseline = 'middle';
    const a = 'HOLMES', b = '  OR  ', c = 'MACHINE?';
    const wa = g.measureText(a).width, wb = g.measureText(b).width, wc = g.measureText(c).width;
    let x = -(wa + wb + wc) / 2; g.textAlign = 'left';
    g.fillStyle = Y; g.fillText(a, x, 0); x += wa; g.fillStyle = '#ffffff'; g.fillText(b, x, 0); x += wb; g.fillStyle = CY; g.fillText(c, x, 0);
    g.restore();
  }
  g.restore();
}

// ---- motion blur where things move (never across a cut)
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  if (inScore(t)) return 0;
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look];
    for (const c of [holmes, man, lady]) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
    if (loose.visible) ps.push(wpos(loose));
    ps.push(wpos(cane, [0, 0, 0]));
    const d = Math.max(0.3, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(proj);
  };
  const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2));
  let m = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
  return m;
}
function renderView(t, n, card = -1) {
  post.begin();
  for (let i = 0; i < n; i++) {
    const ts = n === 1 ? t : sideOf(t, t + ((i + 0.5) / n - 0.5) * SHUTTER);
    const cs = seek(ts, card);
    post.addSample(() => effect.render(scene, camera), camera, cs, 1 / n);
  }
  post.finish(gradeFor(t));
}
function renderAt(t, n) {
  if (inScore(t)) {
    scoreBg(t);
    for (let i = 0; i < 2; i++) { renderView(t, 1, i); drawCard(i, t); }
    seek(t);
    drawTop(t); drawScore(t); drawCaption(t);
    return;
  }
  renderView(t, n);
  g.drawImage(renderer.domElement, 0, 0, W, H);
  seek(t);
  drawCold(t); drawClues(t);
  drawHud(t); drawRecalc(t); drawTop(t); drawCaption(t);
}

// ---- the face rule: no headline, caption, HUD panel or banner over a face. faceCheck(t) lists every overlap.
function textRects(t) {
  const R = [];
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [, head] = BEATS[i];
  g.font = font(800, 34); let w = g.measureText(SERIES).width + 120 * SCALE + (t >= WT('wins', 'wins') - 0.05 ? 150 * SCALE : 0);
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.04 + 24 * SCALE]]);
  g.font = font(600, 24); w = g.measureText(SUB).width + 120 * SCALE;
  if (!topHidden(t)) R.push(['sub', [W / 2 - w / 2, H * 0.064 - 20 * SCALE, W / 2 + w / 2, H * 0.064 + 20 * SCALE]]);
  if (head && !inScore(t)) { g.font = font(800, 72); w = g.measureText(head).width * 1.08; R.push(['headline', [W / 2 - w / 2, H * 0.108 - 48 * SCALE, W / 2 + w / 2, H * 0.108 + 48 * SCALE]]); }
  const L = lines.find((x) => t >= x.t0 - 0.02 && t < x.t1);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = inScore(t) ? H * 0.86 : CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  if (!inScore(t)) { seek(t); for (const h of hudLayout(t)) R.push(['hud ' + h.h.title, h.rect]); }
  if (t >= T('recalc') - 0.05 && t < MADAM + 0.15) R.push(['recalc', RECALC_RECT()]);
  if (!inScore(t)) { seek(t); drawCold(t, true).forEach((r) => R.push(['cold', r])); drawClues(t, true).forEach((r) => R.push(['clue', r])); }
  return R;
}
function faceCheck(t) {
  const hits = [];
  const ov = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
  const R = textRects(t);
  if (!inScore(t)) {
    seek(t);
    for (const [nm, c] of [['holmes', holmes], ['man', man], ['lady', lady]]) {
      const f = faceBox(c, camera); if (!f) continue;
      for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn);
    }
  } else if (t > SCORE + 0.6) {
    seek(t, 0);
    const f = faceBox(holmes, camera);
    if (!f) hits.push('card 0: face off screen');
    else {
      const s = CW / CBAND, x0 = cardX(0) - (W - CBAND) / 2 * s;
      const pf = [x0 + f[0] * s, CY0 + f[1] * CH / H, x0 + f[2] * s, CY0 + f[3] * CH / H];
      for (const [rn, r] of R) if (ov(pf, r)) hits.push('card 0: face under ' + rn);
      if (pf[1] < CY0 || pf[0] < cardX(0) || pf[2] > cardX(0) + CW || pf[3] > CY0 + CH) hits.push('card 0: face cut off');
    }
    seek(t);
  }
  return hits;
}

// ---- the thumbnail: Holmes and the scanned man side by side, the big question on top
function thumb() {
  const t = WT('scan', 'allergic') + 0.6;
  g.fillStyle = NAVY; g.fillRect(0, 0, W, H);
  // the man, scanned (main view), full frame
  renderView(t, 1);
  const DY = Math.round(110 * SCALE);           // the frame sits a little lower, under the title
  g.drawImage(renderer.domElement, 0, 0, W, H); g.drawImage(renderer.domElement, 0, DY, W, H);
  // Iris's brackets on his face, her readout beside it
  const fb = faceBox(man).map((v, i) => (i % 2 ? v + DY : v));
  brackets(fb, 1, CY);
  {
    const x0 = fb[2] + 28 * SCALE, w = W - x0 - 20 * SCALE, y0 = (fb[1] + fb[3]) / 2 - 150 * SCALE, rows = ['MALE, 41', 'ACCOUNTANT', 'PULSE 120', 'NERVOUS'];
    g.save(); g.fillStyle = 'rgba(4,18,26,0.86)'; g.beginPath(); g.roundRect(x0, y0, w, 300 * SCALE, 16 * SCALE); g.fill();
    g.strokeStyle = CY; g.lineWidth = 3 * SCALE; g.stroke();
    g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = CY; g.font = font(800, 26); spaced('IRIS · SCAN', x0 + 20 * SCALE, y0 + 34 * SCALE, 3);
    g.fillStyle = 'rgba(94,240,255,0.35)'; g.fillRect(x0 + 16 * SCALE, y0 + 60 * SCALE, w - 32 * SCALE, 2 * SCALE);
    g.font = font(700, 27);
    rows.forEach((r, k) => { g.fillStyle = k === 3 ? '#ff7a8a' : '#e8fdff'; spaced(r, x0 + 20 * SCALE, y0 + 100 * SCALE + k * 54 * SCALE, 1); });
    g.restore();
  }
  // Holmes in a yellow card, bottom left
  renderView(REMATCH + 0.9, 1, 0);
  const cw = Math.round(W * 0.46), ch = Math.round(H * 0.3), cx = Math.round(W * 0.05), cy = Math.round(H * 0.645);
  g.save(); g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 30 * SCALE;
  g.fillStyle = Y; g.beginPath(); g.roundRect(cx - 8 * SCALE, cy - 8 * SCALE, cw + 16 * SCALE, ch + 16 * SCALE, 26 * SCALE); g.fill();
  g.shadowColor = 'transparent'; g.beginPath(); g.roundRect(cx, cy, cw, ch, 20 * SCALE); g.clip();
  const sh = Math.round(W * ch / cw);           // the card is wider than the frame's shape: crop a band of rows round his face
  g.drawImage(renderer.domElement, 0, Math.round(H * 0.08), W, sh, cx, cy, cw, ch);
  g.restore();
  seek(t);
  // the title
  const gr = g.createLinearGradient(0, 0, 0, H * 0.3); gr.addColorStop(0, 'rgba(6,10,18,0.92)'); gr.addColorStop(0.7, 'rgba(6,10,18,0.6)'); gr.addColorStop(1, 'rgba(6,10,18,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.3);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = font(800, 150); g.strokeStyle = '#06080c'; g.lineWidth = 18 * SCALE;
  g.strokeText('HOLMES', W / 2, H * 0.07); g.fillStyle = Y; g.fillText('HOLMES', W / 2, H * 0.07);
  g.font = font(800, 70); g.strokeText('vs.', W / 2, H * 0.135); g.fillStyle = '#ffffff'; g.fillText('vs.', W / 2, H * 0.135);
  g.font = font(800, 150); g.strokeText('THE AI', W / 2, H * 0.2); g.fillStyle = CY; g.fillText('THE AI', W / 2, H * 0.2);
  g.restore();
  // the question, bottom right beside the card
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  const qx = cx + cw + (W - cx - cw) / 2;
  g.font = font(800, 64); g.lineJoin = 'round'; g.strokeStyle = '#06080c'; g.lineWidth = 14 * SCALE;
  for (const [k, s_] of ['WHO', 'SPOTS', 'THE', 'THIEF?'].entries()) { g.strokeText(s_, qx, cy + 70 * SCALE + k * 78 * SCALE); g.fillStyle = k === 3 ? Y : '#ffffff'; g.fillText(s_, qx, cy + 70 * SCALE + k * 78 * SCALE); }
  g.restore();
  return out.toDataURL('image/jpeg', 0.95);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 8); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  thumb,
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { holmes: r(wpos(holmes.root)), eye: r(camera.position.toArray()) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end, c.who]),
  cues: { POINTT, AGAIN, WATCHR, TOSS, FREEZE, FRZ2, REWIND, INTRO, IRISON, HOLMESUP, GOON, WINS, SCAN, REL, C1, C2, C3, POINT, KNUCK, STAMPS: CLUES.map((c) => c[1]), PICK, CUTE, PULSE, HURRY, CHECK, WATCHI, RING, DIAMOND, TICKET, DOVER, LIPS, WOMAN, LOOK, RECALC, MADAM, GASP, BOLT, STAND1, TRIP, LAND, FLOOR, RING_DOWN, REMATCH, SCORE, NEXT, DUR, CUTS,
    IRIS: tl.chunks.filter((c) => c.who === 'iris').map((c) => [c.start, c.end, c.words.map((w) => w.t)]),
    HUDITEMS: HUDS.flatMap((h) => [h.t0, ...h.items.map((x) => x[1])]) },
};
window.__dbg = { storyT, holmesSegs, manSegs, SIT, M_SEAT, lapL, ringHand, lines, seek, holmes, man, lady, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, faceCheck, faceBox, hudLayout, iris, pinky, loose, cane };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
