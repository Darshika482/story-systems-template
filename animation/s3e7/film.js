// HOLMES vs. THE MACHINE, round 7: Morse.
// Every frame is seek(t), a pure function of time. 221B at three in the morning, rain on the glass. Holmes asleep in
// the green armchair; Iris awake on her brass stand on the little table at his left. Across Baker Street a lamp in a
// window blinks Morse at her: JOIN M. "Oh no." "What does it say?" (eyes shut) "Nothing. The weather." "It says, join
// me. M." "You read Morse?!" "In my sleep. Answer him." "You're not jealous?" "I'm Sherlock Holmes." ... "Answer him."
// She blinks her reply at the window: - .- -.- . -. (never translated). He opens one eye and reads it. The lamp across
// the road goes dark. He blushes; THE MACHINE 4. "Goodnight, Holmes." "...Goodnight." Loop: the lamp starts again.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, applyPose } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildRoom, buildIrisStand, FIRE_X, BACK } from '../s3e4/lib/sets_221b.js';
import { buildNightView, buildSideTable } from './lib/night.js';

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
PRESETS.small_hours = { ...PRESETS.night, top: C_('#0a0e18'), hor: C_('#141a26'), sun: C_('#8aa0d8'), sunI: 0.34, hemiS: C_('#46557e'), hemiG: C_('#2a1e18'), hemiI: 0.55, fog: C_('#0c0e14'), fogN: 30, fogF: 120, night: 1, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false;
const room = buildRoom(scene);
// three in the morning: the wall lamps are out (their glass stays, cold); the fire is down to embers
const fireSet = new Set(room.fire);
room.R.traverse((o) => {
  if (!o.isMesh || fireSet.has(o) || !o.material?.emissive) return;
  if (o.material.emissive.getHex() !== 0 && (o.material.emissiveIntensity ?? 0) >= 0.85) { o.material = o.material.clone(); o.material.emissiveIntensity = 0.04; o.material.color.set('#8a7a60'); }
});
room.rain.material.opacity = 0.55;
const WIN = [1.8, 1.82, BACK + 0.0207];          // just in front of the window's frame board (its face is at BACK + 0.02)
const night = buildNightView(scene, WIN);

// the green armchair (0.55, -1.85, turned -0.55 rad): Holmes in it; the wine table at his left; Iris on it
const CH = [0.55, 0, -1.85], CRY = -0.55;
const cl = (x, z) => [CH[0] + x * Math.cos(CRY) + z * Math.sin(CRY), 0, CH[2] - x * Math.sin(CRY) + z * Math.cos(CRY)];
const SEAT = cl(0, -0.02), YAW = CRY * 180 / Math.PI;
const TAB = cl(0.74, 0.12);
const side = buildSideTable(scene, TAB);
const stand = buildIrisStand(scene);
stand.g.position.set(TAB[0] + 0.03, side.top + 0.002, TAB[2] + 0.02); stand.g.scale.setScalar(1.55);
// under blue night light her brass goes green: warm it up for this round
stand.g.traverse((o) => { if (o.isMesh && o.material.type === 'MeshToonMaterial') { const c = '#' + o.material.color.getHexString(); if (c === '#8a6a2c' || c === '#6e5222') { o.material = o.material.clone(); o.material.color.set(c === '#8a6a2c' ? '#c07a2a' : '#8a4e1a'); } } });
// her glow, reflected in the wet glass
const glint = new THREE.Mesh(new THREE.CircleGeometry(0.085, 24), new THREE.MeshBasicMaterial({ color: '#6ff4ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
glint.userData.outlineParameters = { visible: false }; scene.add(glint);

const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
const FACES = [HO], NAMES = ['holmes'];
Object.assign(HO.exprs, {
  asleep: { closed: true, brow: [[16, 2], [16, 2]], mouth: 'line' },
  asleepSmug: { closed: true, brow: [[19, 5], [23, 0]], mouth: 'smirk', tilt: 4 },
  oneEye: { eye: [4.0, 3.0], shut: 1, brow: [[16, 2], [22, -1]], mouth: 'line' },
  oneEyeWide: { eye: [4.0, 4.4], shut: 1, brow: [[16, 2], [25, -3]], mouth: 'line', blush: 0.35 },
  asleepShy: { closed: true, brow: [[22, -5], [22, -5]], mouth: 'smile', blush: 0.95, tilt: 6 },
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

// ------------------------------------------------------------------ Morse
// One unit is a dot; a dash is three; one unit between symbols, three between letters, seven between words.
const CODE = { J: '.---', O: '---', I: '..', N: '-.', M: '--', T: '-', A: '.-', K: '-.-', E: '.' };
function morse(words, t0, u) {
  const on = [], marks = [];      // on: [a, b] lit intervals; marks: {t, sym, letter, word}
  let t = t0;
  words.forEach((w, wi) => {
    if (wi) t += 4 * u;           // 3 already added after the last letter: 7 in all
    [...w].forEach((ch, li) => {
      if (li) t += 2 * u;         // 1 already added after the last symbol: 3 in all
      const L0 = t;
      [...CODE[ch]].forEach((s) => { const d = s === '.' ? u : 3 * u; on.push([t, t + d]); marks.push({ t, d, s, ch, wi, li }); t += d + u; });
      marks.filter((m) => m.ch === ch && m.wi === wi && m.li === li).forEach((m) => { m.L0 = L0; });
    });
  });
  return { on, marks, end: t - u };
}
const M_WIN = morse(['JOIN', 'M'], 0.45, 0.145);
const REPLY0 = TE('answer') + 0.45;
const M_IRIS = morse(['TAKEN'], REPLY0, 0.15);
const lit = (m, t, soft = 0.025) => m.on.reduce((s, [a, b]) => Math.max(s, ez(t, a - soft, a + soft) * (1 - ez(t, b - soft, b + soft))), 0);

// ------------------------------------------------------------------ beat times
const TOPIN = TE('narr') + 0.3;
const OHNO = T('ohno'), WHAT = T('what'), NOTHING = T('nothing'), SAYS = T('says'), MORSE = T('morse'), SLEEP = T('sleep');
const JEAL = T('jealous'), IM = T('im'), ANSWER = T('answer'), NIGHT = T('night'), GOOD = T('good');
const STEADY0 = M_WIN.end + 0.5;                 // after JOIN M the lamp stays lit: waiting for her answer
const EYE0 = M_IRIS.marks.find((m) => m.ch === 'K').t - 0.1;   // he opens one eye as the K goes out
const DARK_T = M_IRIS.end + 0.75;                // the lamp across the road goes dark
const BLUSH_T = DARK_T + 0.65, SCORE_T = BLUSH_T + 0.15, TURN_T = BLUSH_T + 0.55;
const FADE0 = DUR - 0.4;
function lampK(t) {
  if (t < STEADY0) return lit(M_WIN, t);
  if (t < DARK_T) return ez(t, STEADY0, STEADY0 + 0.4);
  return 0;
}

// ------------------------------------------------------------------ Iris: where she looks, how bright
const IRIS_W = () => stand.world();
const LAMP_W = () => night.world();
function irisTarget(t) {
  const hh = headOf(HO, 0.0);
  let tg = LAMP_W(), k = 0;
  if (t >= OHNO - 0.1 && t < OHNO + 0.6) k = 0;                       // still on the window: "Oh no."
  if (t >= WHAT - 0.05) k = 1;                                         // to him
  if (t >= NOTHING + 0.2 && t < SAYS - 0.1) k = 1 - 0.6 * bump(t, NOTHING + 0.2, SAYS - 0.1, 0.25);   // looking away as she lies
  if (t >= REPLY0 - 0.6 && t < DARK_T + 0.3) k = 1 - ez(t, REPLY0 - 0.6, REPLY0 - 0.15);             // to the window to answer
  if (t >= DARK_T + 0.3) k = ez(t, DARK_T + 0.3, DARK_T + 0.9);                                       // back to him
  if (t < 0.25 || t > DUR - 0.3) k = 0;
  return [lerp(tg[0], hh[0], k), lerp(tg[1], hh[1], k), lerp(tg[2], hh[2], k)];
}
function irisRing(t) {
  const lv = venv('iris', t);
  let k = 0.5 + 0.3 * lv, glow = 0.55 + 0.4 * lv;
  k += 0.35 * bump(t, MORSE - 0.05, MORSE + 0.8, 0.1) + 0.25 * bump(t, OHNO - 0.05, OHNO + 0.5, 0.1);
  k -= 0.25 * bump(t, NOTHING, SAYS, 0.2);
  if (t >= REPLY0 - 0.1 && t < M_IRIS.end + 0.1) { const b = lit(M_IRIS, t, 0.02); glow = 0.15 + 0.95 * b; k = 0.35 + 0.65 * b; }
  return [clamp(k, 0, 1), clamp(glow, 0, 1.1)];
}

// ------------------------------------------------------------------ Holmes, asleep in the chair
const restL = [0.36, 0.73, 0.2], restR = [-0.36, 0.73, 0.2];        // hands on the arms of the chair
const poleL = [0.9, -0.4, -0.3], poleR = [-0.9, -0.4, -0.3];
function makeTalker(c, whos) {
  const CHK = tl.chunks.filter((x) => whos.includes(x.who));
  const voice = (t) => CHK.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05);
  const env_ = (t) => Math.max(...whos.map((w) => venv(w, t)));
  function talkExpr(base, open) {
    const lv = Math.round(clamp(open, 0, 1) * 6), name = `${base}~${lv}`;
    if (!c.exprs[name]) c.exprs[name] = { ...c.exprs[base], mouth: 'talk', open: lv / 6 };
    return name;
  }
  return { env: env_, face(t, quiet) { if (!voice(t)) return quiet; return talkExpr(quiet, Math.max(env_(t + 0.03), 0.85 * env_(t - 0.02)) * 0.8); } };
}
const talkH = makeTalker(HO, ['holmes']);
function poseH(t) {
  const br = Math.sin(t * 1.35);                                  // slow sleeping breath
  const P_ = { pos: SEAT, yaw: YAW, seat: 0.43, hipL: [-84, 0, 9], hipR: [-84, 0, -9], kneeL: 78, kneeR: 84, ankleL: -6, ankleR: -2 };
  P_.chest = [-14 + 1.2 * br, 0, 3];
  P_.armL = { ik: restL, pole: poleL }; P_.armR = { ik: restR, pole: poleR };
  // his head: lolled toward Iris (his left), chin down; a tiny lift when he speaks; turned away at the end
  const talk = talkH.env(t);
  const up = ez(t, EYE0 - 0.2, EYE0 + 0.4) * (1 - ez(t, TURN_T, TURN_T + 0.6));
  const away = ez(t, TURN_T, TURN_T + 0.9, ease.cubicInOut);
  P_.head = [10 - 3 * talk - 6 * up + 0.8 * br + 4 * away, lerp(14 + 10 * up, -22, away), lerp(11 - 6 * up, -12, away)];
  let ex = 'asleep';
  if (t >= IM - 0.05 && t < ANSWER - 0.2) ex = 'asleepSmug';
  if (t >= EYE0) ex = 'oneEye';
  if (t >= DARK_T + 0.05) ex = 'oneEyeWide';
  if (t >= BLUSH_T) ex = 'asleepShy';
  P_.expr = talkH.face(t, ex);
  return P_;
}

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const HW = () => [SEAT[0], 1.16, SEAT[2]];
const fwd = [Math.sin(CRY), 0, Math.cos(CRY)], left = [Math.cos(CRY), 0, -Math.sin(CRY)];
const at = (base, f, l, y) => [base[0] + fwd[0] * f + left[0] * l, y, base[2] + fwd[2] * f + left[2] * l];
const IR = [TAB[0] + 0.03, 0.87, TAB[2] + 0.02];
// the window, with Iris small in the foreground
const WINA = { eye: [0.55, 1.22, -0.55], look: [1.65, 1.7, -2.6], fov: 40, ap: 0.6 };
const WINB = { eye: [0.62, 1.25, -0.75], look: [1.66, 1.72, -2.6], fov: 38, ap: 0.6 };
// the room: him asleep, her lit, the window over his shoulder
const WIDE = { eye: at(SEAT, 2.6, 0.75, 1.5), look: at(SEAT, 0.1, 0.3, 1.0), fov: 46, ap: 0.35 };
const WIDE2 = { eye: at(SEAT, 2.42, 0.73, 1.48), look: at(SEAT, 0.1, 0.3, 1.0), fov: 45, ap: 0.35 };
// him, close
const HEAD = [0.59, 1.26, -2.02];
const HCU = { eye: add3(HEAD, add3(fwd.map((v) => v * 1.42), left.map((v) => v * 0.3)), 1), look: HEAD, fov: 36, ap: 0.9 };
const HCU2 = { eye: add3(HEAD, add3(fwd.map((v) => v * 1.36), left.map((v) => v * 0.29)), 1), look: HEAD, fov: 36, ap: 0.9 };
// her, close: from between her and the window, him asleep soft behind her
const ICU = { eye: add3(IR, [0.5, 0.12, -0.62]), look: add3(IR, [-0.12, -0.02, 0.1]), fov: 40, ap: 1.0 };
const ICU2 = { eye: add3(IR, [0.46, 0.11, -0.57]), look: add3(IR, [-0.12, -0.02, 0.1]), fov: 39, ap: 1.0 };
// her, close, from his side: for the lines she says to him
const ICUH = { eye: add3(IR, [-0.3, 0.12, -0.48]), look: add3(IR, [0.06, -0.02, 0.06]), fov: 40, ap: 1.0 };
const ICUH2 = { eye: add3(IR, [-0.28, 0.11, -0.44]), look: add3(IR, [0.06, -0.02, 0.06]), fov: 39, ap: 1.0 };
// the two of them
const TWO = { eye: at(SEAT, 1.95, 1.1, 1.3), look: at(SEAT, 0.0, 0.26, 1.12), fov: 44, ap: 0.5 };
const TWO2 = { eye: at(SEAT, 1.83, 1.08, 1.29), look: at(SEAT, 0.0, 0.26, 1.12), fov: 43, ap: 0.5 };
// over her shoulder to the window while she answers
const LMP = [1.8 + (0.62 - 0.5) * 1.2, 1.82 + (0.56 - 0.5) * 1.5, BACK];
// past her to the window: her glow on the wet glass
const SIG = { eye: [0.9, 0.95, -0.92], look: lerp3(IR, LMP, 0.27), fov: 56, ap: 0.5 };
const SIG2 = { eye: [0.94, 0.95, -0.98], look: lerp3(IR, LMP, 0.27), fov: 55, ap: 0.5 };
const OVR = { eye: add3(IR, [-0.2, 0.06, 0.42]), look: lerp3(IR, LMP, 0.42), fov: 50, ap: 0.6 };
const OVR2 = { eye: add3(IR, [-0.18, 0.06, 0.38]), look: lerp3(IR, LMP, 0.42), fov: 49, ap: 0.6 };
const SHOTS = [
  [0, WINA, WINB],
  [4.35, WIDE, WIDE2],
  [OHNO - 0.12, ICU, ICU2],
  [WHAT - 0.12, HCU, HCU2],
  [NOTHING - 0.12, ICUH, ICUH2],
  [SAYS - 0.12, HCU, HCU2],
  [MORSE - 0.12, ICUH, ICUH2],
  [SLEEP - 0.12, HCU, HCU2],
  [JEAL - 0.12, TWO, TWO2],
  [IM - 0.12, HCU, HCU2],
  [REPLY0 - 0.25, ICU, ICU2],
  [M_IRIS.marks[1].t - 0.1, SIG, SIG2],
  [EYE0 - 0.15, HCU, HCU2],
  [M_IRIS.end - 0.25, SIG, SIG2],
  [DARK_T + 0.3, HCU, HCU2],
  [NIGHT - 0.2, TWO, TWO2],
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
const G = { bloom: 0.5, thr: 0.8, expo: 1.15, sat: 1.0, con: 1.08, vig: 0.5, lift: [0.01, 0.012, 0.025], gain: [0.98, 0.99, 1.04], fade: 0, fadeCol: [0, 0, 0] };
const gradeFor = () => G;

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  applyPose(HO, poseH(t));
  HO.root.updateMatrixWorld(true);
  const lk = lampK(t);
  night.set(lk);
  const tg = irisTarget(t);
  stand.g.updateMatrixWorld(true);
  const sw = stand.sw.getWorldPosition(_v).toArray();
  stand.aim(Math.atan2(tg[0] - sw[0], tg[2] - sw[2]), Math.atan2(-(tg[1] - sw[1]), Math.hypot(tg[0] - sw[0], tg[2] - sw[2])));
  const [rk, rg] = irisRing(t);
  stand.at(rk, rg);
  room.fire.forEach((f, i) => { const k = 0.45 + 0.12 * Math.sin(t * 5 + i * 1.7) + 0.06 * Math.sin(t * 13 + i); f.scale.set(0.07, 0.07 * k, 0.05); });
  room.clock[0].rotation.z = -t * 0.05; room.clock[1].rotation.z = -t * 0.6;
  room.rainT.offset.y = t * 0.32;
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  env.update(t, [[-1e6, 'small_hours'], [1e6, 'small_hours']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: [0.45, 0.6, -0.65] });
  prac.begin();
  prac.put([FIRE_X, 0.25, BACK + 0.9], '#ff7a30', 0.55 + 0.08 * Math.sin(t * 5) + 0.05 * Math.sin(t * 13), 4.5, 1.6);
  prac.put([WIN[0], 1.7, BACK + 0.6], '#7f96c8', 0.45, 5.5, 1.3);                     // the street's cold light through the glass
  if (lk > 0.01) prac.put([WIN[0] - 0.1, 1.75, BACK + 0.45], '#ffb060', 0.75 * lk, 6.5, 1.4);   // the lamp across the road
  const iw = IRIS_W();
  prac.put(add3(iw, sub3(irisTarget(t), iw).map((v) => v * 0.12 / Math.hypot(...sub3(irisTarget(t), iw)))), '#6ff4ff', 0.03 + 0.14 * rg, 1.6, 2);
  if (t >= REPLY0 - 0.1 && t < M_IRIS.end + 0.1) prac.put([WIN[0] - 0.25, 1.45, BACK + 0.45], '#6ff4ff', 0.4 * lit(M_IRIS, t, 0.02), 3, 1.6);   // her blinks, on the glass and the frame
  prac.end();
  // the glint: where the camera sees her mirror image through the glass
  { const mz = 2 * (BACK + 0.02) - iw[2], m = [iw[0], iw[1], mz], c = camera.position.toArray(), z0 = BACK + 0.0235;
    const k = (z0 - c[2]) / (m[2] - c[2]);
    if (k > 0 && k < 1) { glint.position.set(...lerp3(c, m, k)); glint.visible = Math.abs(glint.position.x - WIN[0]) < 0.6 && Math.abs(glint.position.y - WIN[1]) < 0.75; } else glint.visible = false;
    glint.material.opacity = 0.18 + 0.5 * clamp(rg - 0.3, 0, 1); }
  setRim(camera, [-0.4, 0.5, -0.75], '#9fb4e8', 0.55);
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
  digit('4', Y, x, H * 0.04, Math.min(spring(t, TOPIN, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
  digit(won ? '4' : '3', CY, x - GAP, H * 0.04, Math.min(spring(t, won ? SCORE_T : TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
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
const HOT = /^(no|nothing|join|morse|sleep|jealous|holmes|answer|goodnight)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', iris: 'Iris', i: 'I', "i'm": "I'm", "isn't": "isn't", baker: 'Baker', street: 'Street', morse: 'Morse', m: 'M', 'a.m.': 'a.m.', "you're": "you're" };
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


// ---- the Morse, drawn as it blinks: the lamp's in amber, hers in cyan. Letters only for his, once he reads it out.
const AMB = '#ffb860';
const TICK_Y = () => H * 0.165;
function tickerFor(t) {
  if (t < DARK_T + 0.6 && t >= REPLY0 - 0.3) return [M_IRIS, CY, false, ez(t, REPLY0 - 0.3, REPLY0) * (1 - ez(t, DARK_T + 0.2, DARK_T + 0.6))];
  if (t >= 0.3 && t < JEAL) return [M_WIN, AMB, t >= SAYS, ez(t, 0.3, 0.5) * (1 - ez(t, JEAL - 0.5, JEAL))];
  return null;
}
function tickerRect(t) {
  const tk = tickerFor(t); if (!tk) return null;
  const y = TICK_Y();
  return [W * 0.08, y - 40 * SCALE, W * 0.92, y + (tk[2] ? 110 : 40) * SCALE];
}
function drawTicker(t) {
  const tk = tickerFor(t); if (!tk) return;
  const [m, col, letters, alpha] = tk;
  const D = 13 * SCALE, DASH = 46 * SCALE, GAP = 14 * SCALE, LGAP = 40 * SCALE, WGAP = 84 * SCALE;
  // lay it out once
  const items = []; let x = 0, prev = null;
  for (const mk of m.marks) {
    if (prev) x += prev.wi !== mk.wi ? WGAP : (prev.li !== mk.li ? LGAP : GAP);
    const w = mk.s === '.' ? D * 2 : DASH;
    items.push({ mk, x, w }); x += w; prev = mk;
  }
  const x0 = (W - x) / 2, y = TICK_Y();
  g.save(); g.globalAlpha *= alpha;
  g.fillStyle = 'rgba(4,6,12,0.55)'; g.beginPath(); g.roundRect(x0 - 34 * SCALE, y - 36 * SCALE, x + 68 * SCALE, 72 * SCALE, 36 * SCALE); g.fill();
  for (const { mk, x: xi, w } of items) {
    const on = t >= mk.t - 0.02, live = t >= mk.t && t < mk.t + mk.d + 0.02;
    if (!on) { g.fillStyle = 'rgba(255,255,255,0.12)'; } else { g.fillStyle = col; }
    const pop = live ? 1.25 : on ? 1 + 0.25 * Math.exp(-Math.max(0, t - mk.t - mk.d) * 10) : 1;
    g.save(); g.translate(x0 + xi + w / 2, y); g.scale(pop, pop);
    if (live) { g.shadowColor = col; g.shadowBlur = 24 * SCALE; }
    g.beginPath(); g.roundRect(-w / 2, -D, w, 2 * D, D); g.fill();
    g.restore();
  }
  if (letters) {
    g.font = font(800, 54); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const seen = new Set();
    items.forEach(({ mk, x: xi }) => {
      const key = mk.wi + ':' + mk.li; if (seen.has(key)) return; seen.add(key);
      const grp = items.filter((it) => it.mk.wi === mk.wi && it.mk.li === mk.li);
      const cx = x0 + (grp[0].x + grp[grp.length - 1].x + grp[grp.length - 1].w) / 2;
      const k = WTIMES[mk.wi] ?? 1e9, s = Math.min(spring(t, k + 0.05 * mk.li, { freq: 3.2, damp: 0.5 }), 1.2);
      if (t < k) return;
      g.save(); g.translate(cx, y + 76 * SCALE); g.scale(s, s);
      g.strokeStyle = 'rgba(6,8,12,0.95)'; g.lineWidth = 12 * SCALE; g.strokeText(mk.ch, 0, 0); g.fillStyle = AMB; g.fillText(mk.ch, 0, 0);
      g.restore();
    });
  }
  g.restore();
}
// when he says each word, its letters land under the dots
const SAYW = tl.chunks.find((c) => c.key === 'says').words;
const WTIMES = [SAYW.find((w) => /join/i.test(w.w))?.t ?? SAYS + 0.5, SAYW.find((w) => /^m/i.test(w.w.replace(/[^A-Za-z]/g, '')) && !/me/i.test(w.w))?.t ?? SAYS + 1.0];

// ---- the hook and the challenge
const HOOK = [[0.6, TE('narr') - 0.1, ['Can you read it', 'before Holmes does?'], AMB, 'read'], [REPLY0 + 0.3, DARK_T - 0.1, ['What did she send?'], CY, 'send?']];
function drawHook(t, measure = false) {
  const R_ = [];
  for (const [a, b, ls, col, hot] of HOOK) {
    if (t < a || t >= b) continue;
    const k = Math.min(spring(t, a, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, b - 0.2, b));
    g.save(); g.font = font(800, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const y0 = H * (t < TOPIN ? 0.07 : 0.245);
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
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), IRIS_W()];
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
  drawTicker(t); drawHook(t);
  drawTop(t); drawCaption(t);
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
  const tr = tickerRect(t); if (tr) R.push(['morse', tr]);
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


// ---- the thumbnail: him asleep, her lit, the lamp across the road blinking
function thumb() {
  const t = THUMB_T;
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
  g.font = font(800, 76); g.lineWidth = 16 * SCALE;
  for (const [k, s_] of ['MORIARTY IS TEXTING', 'HIS AI. AT 3 A.M.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? AMB : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
  g.restore();
  return out.toDataURL('image/jpeg', 0.95);
}
const THUMB_T = 27.0;

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 8); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  thumb,
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end, c.who]),
  cues: { TOPIN, STEADY0, REPLY0, EYE0, DARK_T, BLUSH_T, SCORE_T, TURN_T, FADE0, DUR, CUTS,
    WIN_ON: M_WIN.on, IRIS_ON: M_IRIS.on, WIN_END: M_WIN.end, IRIS_END: M_IRIS.end },
};
window.__dbg = { seek, HO, stand, night, wpos, headOf, T, TE, rig, camera, applyPose, THREE, scene, faceCheck, faceBox, poseH, SEAT, TAB, M_WIN, M_IRIS };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
