// BEAT HOLMES, case 05: The Night Train.
// Every frame is seek(t), a pure function of time. On the sleeper to the coast, Mrs. Lennox hides her emerald brooch
// in her hat box, alone, door shut. In a tunnel every light goes out; when they come back she runs into the corridor
// shouting "My brooch is gone!", so the whole carriage knows the word "brooch". Nobody but Holmes is told where it was.
// Miss Quill says "brooch" (everyone heard it); Dr. Lark asks why he'd go through a lady's hat box (only the thief
// knew); Mr. Bell's lantern never moves from the far door in the dark. The video never says so: it stops on a grid.
// House rules: no text over a face (faceCheck below), a calm camera (no float, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, poseBlend, walkParts, along, pathLen } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { addPearls, addKeys } from '../s2e1/lib/sets1.js';
import { addShawl, buildTeacup } from '../s2e2/lib/sets2.js';
import { buildCorridor, buildCompartment, buildDiner, buildCoach, buildLoco, buildNightLine, buildPlatform, buildHatBox, buildBrooch, buildJewelRoll, buildDoctorBag, buildLantern, buildKey, buildNewspaperFlat,
  addFeather, addRings, addCardigan, addPorterBadge, setLamps, scrollViews } from './lib/sets5.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const yawTo = (a, b) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const WT = (k, word, n = 0) => { const c = tl.chunks.find((x) => x.key === k); const ws = c.words.filter((x) => x.w.toLowerCase().replace(/[^a-z']/g, '') === word); if (!ws[n]) throw new Error('no word ' + word + ' in ' + k); return ws[n].t; };
const DUR = Math.round(tl.duration * 30) / 30;
await Promise.all(['700 100px Poppins', '600 100px Poppins', '800 100px Poppins'].map((f) => document.fonts.load(f)));

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.carriage = { ...PRESETS.day, top: C_('#1a2440'), hor: C_('#2a3a5a'), sun: C_('#ffe8c8'), sunI: 0.25, hemiS: C_('#fff0d8'), hemiG: C_('#7a5a3a'), hemiI: 1.3, fog: C_('#2a2a30'), fogN: 60, fogF: 200, night: 1, sunDisc: 0 };
PRESETS.moon = { ...PRESETS.night, sunI: 0.9, hemiI: 0.85, hemiS: C_('#6a84c8'), fogN: 60, fogF: 260 };
PRESETS.mist = { ...PRESETS.dawn, fog: C_('#e8dccc'), fogN: 6, fogF: 70, sunI: 1.6, hemiI: 1.25 };

const CORR = [0, 0, 0], C1 = [40, 0, 0], C2 = [50, 0, 0], C3 = [60, 0, 0], DIN = [80, 0, 0], LINE = [0, 0, -300], PLAT = [0, 0, 300];
const corr = buildCorridor(scene, CORR);
const cmp1 = buildCompartment(scene, C1, { plush: ['#2f5a4a', '#284e40'], label: '1' });
const cmp2 = buildCompartment(scene, C2, { plush: ['#6a2a3a', '#5a2232'], label: '2' });
const cmp3 = buildCompartment(scene, C3, { plush: ['#2a3a6a', '#22305a'], label: '3' });
const diner = buildDiner(scene, DIN);
const line = buildNightLine(scene, LINE);
buildPlatform(scene, PLAT);
const at = (base, x, z, y = 0) => [base[0] + x, base[1] + y, base[2] + z];
const xz = (p) => [p[0], p[2]];

// the train outside: a loco and three coaches on the viaduct; two coaches at the platform at dawn
const train = new THREE.Group(); scene.add(train);
const loco = buildLoco(train); loco.position.set(0, 0, 0);
for (let i = 0; i < 3; i++) buildCoach(train).position.set(-6.7 - i * 7.5, 0, 0);
const PUFFS = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), toon('#dfe2ea')); m.userData.outlineParameters = { visible: false }; scene.add(m); return m; });
const platTrain = new THREE.Group(); scene.add(platTrain);
for (let i = 0; i < 3; i++) buildCoach(platTrain, { lit: false }).position.set(-i * 7.5, 0, 0);

// props
const hatbox = buildHatBox(scene);
const brooch = buildBrooch(scene); brooch.matrixAutoUpdate = false;
const roll = buildJewelRoll(scene); roll.position.set(...at(C2, 0.72, 1.5, 0.535)); roll.rotation.y = Math.PI / 2;
const bag = buildDoctorBag(scene); bag.position.set(...at(C3, -0.72, 1.5, 0.535)); bag.rotation.y = Math.PI / 2 + 0.2;
const paper = buildNewspaperFlat(scene); paper.matrixAutoUpdate = false;
const lantern = buildLantern(scene); lantern.g.matrixAutoUpdate = false;
const key = buildKey(scene); key.matrixAutoUpdate = false;
const cup = buildTeacup(scene, [0, 0, 0]);

// ------------------------------------------------------------------ cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
holmes.parts.pipe.visible = false; holmes.parts.magnifier.visible = false;
const lennox = buildPerson({ name: 'lennox', style: 'coat', coat: '#1f5a5a', top: '#1f5a5a', pants: '#1a4a4a', skin: '#f0c8a8', hair: '#8a7a6a', hairStyle: 'bun', h: 0.95, shoes: '#2a2a2a', browColor: '#6a5a4a' });
addPearls(lennox); scene.add(lennox.root);
const quill = buildPerson({ name: 'quill', style: 'coat', coat: '#9a2a5a', top: '#9a2a5a', pants: '#7a2048', skin: '#f2c4a4', hair: '#1e1a1e', hairStyle: 'long', h: 0.97, shoes: '#2a1a22', browColor: '#1e1a1e' });
addShawl(quill, '#f0c8dc'); addFeather(quill, '#f0c8dc'); addRings(quill); scene.add(quill.root);
const lark = buildPerson({ name: 'lark', style: 'shirt', top: '#8a7550', top2: '#f4f0e6', pants: '#4a4a52', skin: '#eec4a2', hair: '#c8c4bc', hairStyle: 'short', mustache: true, glasses: true, belly: 1.05, h: 0.97, shoes: '#2a2018', browColor: '#a8a49c' });
addCardigan(lark); scene.add(lark.root);
const bell = buildPerson({ name: 'bell', style: 'uniform', top: '#22304e', pants: '#1e2a44', skin: '#d8a07a', hair: '#3a2a20', hairStyle: 'short', hat: 'police', hatColor: '#22304e', mustache: true, h: 1.0, shoes: '#1a1614', browColor: '#3a2a20' });
addPorterBadge(bell); addKeys(bell); scene.add(bell.root);
const guard = buildPerson({ name: 'guard', style: 'uniform', top: '#1e2a22', pants: '#1a221c', skin: '#e2b08c', hair: '#5a4a3a', hat: 'police', hatColor: '#1e2a22', h: 1.0 });
scene.add(guard.root);

Object.assign(lennox.exprs, {
  lenN: { eye: [4.0, 5.0], brow: [17, 0, 17, 0], mouth: 'smile' },
  lenS: { eye: [5.0, 6.6], brow: [24, -4, 24, -4], mouth: 'open', sclera: true },
  lenW: { eye: [4.0, 4.6], brow: [18, -4, 18, -4], mouth: 'open' },
  quillN: { eye: [4.0, 4.6], lid: 0.45, brow: [16, 4, 16, 4], mouth: 'smirk' },
  quillT: { eye: [4.0, 4.6], lid: 0.35, brow: [18, 2, 18, 2], mouth: 'open' },
  quillUp: { eye: [4.0, 4.6], lid: 0.1, brow: [22, -2, 22, -2], mouth: 'flat' },
  larkN: { eye: [3.8, 4.4], brow: [16, -2, 16, -2], mouth: 'smile' },
  larkT: { eye: [3.8, 4.4], brow: [17, -3, 17, -3], mouth: 'open' },
  bellN: { eye: [3.8, 4.4], brow: [14, 4, 14, 4], mouth: 'flat' },
  bellT: { eye: [3.8, 4.4], brow: [15, 3, 15, 3], mouth: 'open' },
  peek: { eye: [4.6, 6.0], brow: [22, -2, 22, -2], mouth: 'open', sclera: true },
});
for (const c of [quill, lark, bell, guard]) Object.assign(c.exprs, lennox.exprs);
patchRim(scene);
const prac = new Practicals(scene, 6);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
function attach(obj, j, off = [0, 0, 0], rot = [0, 0, 0], s = 1) {
  j.updateMatrixWorld(true);
  _e.set(...rot); _q.setFromEuler(_e);
  obj.matrix.compose(_v.set(...off), _q, _s.set(s, s, s)).premultiply(j.matrixWorld);
  obj.matrixWorldNeedsUpdate = true; obj.visible = true;
  obj.updateMatrixWorld(true);
}
function placeAt(obj, pos, rot = [0, 0, 0]) { _e.set(...rot); _q.setFromEuler(_e); obj.matrix.compose(_v.set(...pos), _q, _s.set(1, 1, 1)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true); }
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
function walk(path, t0, t1, extra = {}, { accel = 0.25, step = 1.3, endYaw = null } = {}) {
  const L = pathLen(path);
  return (t) => {
    const u = ramp(t, t0, t1);
    const d = trap(u, accel) * L;
    const [x, z, yaw0] = along(path, d);
    const yaw = endYaw == null ? yaw0 : lerp(yaw0, endYaw, ez(u, 0.75, 1));
    const amt = Math.min(1, Math.sin(Math.PI * u) * 2.2) * (t > t0 && t < t1 ? 1 : 0);
    const ex = typeof extra === 'function' ? extra(t) : extra;
    return { pos: [x, 0, z], yaw, _d: d, ...walkParts((d / step) * Math.PI * 2, 'walk', amt), ...ex };
  };
}
const breathe = (t, k = 1) => [1.5 * Math.sin(t * 2.1) * k, 0, 0];
function talking(t, key, skip = 2) {
  const c = tl.chunks.find((x) => x.key === key);
  if (t < c.start || t > c.end) return false;
  const ws = c.words;
  for (let i = skip; i < ws.length; i++) {
    const a = ws[i].t, b = i + 1 < ws.length ? ws[i + 1].t : c.end;
    if (t >= a && t < b) { const d = Math.min(b - a, 0.5); return ((t - a) % 0.15) < 0.09 && t - a < d; }
  }
  return false;
}
function toRoot(c, p, pos, yaw) {
  const dx = p[0] - pos[0], dz = p[2] - pos[2], a = deg(yaw);
  return [dx * Math.cos(a) - dz * Math.sin(a), p[1] - (pos[1] ?? 0), dx * Math.sin(a) + dz * Math.cos(a)];
}

// ------------------------------------------------------------------ beat times
const LENS0 = WT('dare', 'beat') - 0.1, SMUG = WT('dare', 'holmes') - 0.1;
const WORDS = T('words') - 0.15;
const TRAIN = T('train') - 0.15;
const HIDE = T('hide') - 0.15, INTO = WT('hide', 'brooch') + 0.3, LID = WT('hide', 'box') - 0.2, HIDE2 = WT('hide', 'alone') + 0.05;
const TUN = T('dark') - 0.15, DARKC = WT('dark', 'every') - 0.25, FLICK = WT('dark', 'light') - 0.05, DARKB = WT('dark', 'out') + 0.05;
const LIGHT = WT('gone', 'back') - 0.02, SHOUT = WT('gone', 'my') - 0.05, BOXI = SHOUT - 0.35, PEEK = WT('gone', 'whole') - 0.1;
const KNEW0 = T('knew0') - 0.15, WHISPER = WT('knew0', 'only') - 0.15;
const READ = T('read') - 0.15, KNEW = T('knew') - 0.12, LENS = WT('knew', 'will') - 0.15;
const S1 = T('quill') - 0.15, S1T = T('quill2') - 0.2;
const S2 = T('lark') - 0.15, S2T = T('lark2') - 0.2;
const S3 = T('bell') - 0.15, S3T = T('bell2') - 0.2;
const GRID = T('turn') - 0.15;
const CD0 = TE('turn') + 0.12, CD1 = CD0 + 8;
const PIN = T('pinned') - 0.08;
const END = T('follow') - 0.2, WALKE0 = END + 0.25, WALKE1 = DUR + 0.2;
const AWAY = [0, -60, 0];
const IN_TUNNEL = (t) => t >= DARKC && t < KNEW0;        // the windows show the tunnel wall: black
const BLACK = (t) => t >= DARKB && t < LIGHT;              // every lamp out

// ------------------------------------------------------------------ poses
const STAND = (pos, yaw, x = {}) => ({ pos, yaw, kneeL: 4, kneeR: 4, hipL: [-2, 0, 2], hipR: [-2, 0, -2], ...x });
const SIT = (pos, yaw, seat, x = {}) => ({ pos, yaw, seat, hipL: [-88, 0, 6], hipR: [-88, 0, -6], kneeL: 86, kneeR: 92, ankleL: -6, ankleR: -4, chest: [6, 0, 0], ...x });
const hangL = { sh: [-6, 0, 10], el: -20 }, hangR = { sh: [-6, 0, -10], el: -20 };
const lapL = { ik: [0.1, 0.66, 0.3], pole: [0.8, -0.6, -0.2] }, lapR = { ik: [-0.1, 0.66, 0.3], pole: [-0.8, -0.6, -0.2] };
const HIDEP = () => STAND(AWAY, 0, {});

// Holmes: tea in the dining car (hook); in the corridor with Mrs. Lennox (whisper); walking up the corridor (read);
// to the lens (knew); stepping off at the platform at dawn (end)
const H_DIN = diner.SEAT;
const H_WH = [-0.24, 0, 3.55];
const H_R0 = [0.0, 0.7], H_R1 = [0.02, 4.5];
const H_END0 = [PLAT[0] + 0.6, PLAT[2] + 0.9], H_END1 = [PLAT[0] - 9.0, PLAT[2] + 1.9];
const holmesSegs = [
  [-9, (t) => {
    const look = ez(t, LENS0, LENS0 + 0.7, ease.cubicInOut);
    const sip = toRoot(holmes, [diner.TABLE[0] + 0.12, diner.TABLE[1] + 0.06, diner.TABLE[2] - 0.05], H_DIN, 180);
    return SIT(H_DIN, 180, 0.56, { expr: t > SMUG ? 'smug' : 'deducing', head: [lerp(20, 2, look), lerp(-24, 0, look), 0], chest: [8 + breathe(t)[0], 0, 0],
      armR: { ik: sip, pole: [-0.8, -0.6, -0.2] }, armL: { ik: [0.14, 0.76, 0.34], pole: [0.8, -0.6, -0.2] } });
  }],
  [WORDS, HIDEP, 0],
  [WHISPER, (t) => STAND(H_WH, 90, { expr: 'deducing', head: [6, 10, -6], chest: breathe(t, 0.6), armL: hangL, armR: { ik: [-0.08, 1.06, 0.22], pole: [-0.8, -0.6, -0.2] } }), 0],
  [READ, (t) => walk([H_R0, H_R1], READ + 0.1, KNEW + 0.1, { expr: 'deducing', armL: hangL, armR: hangR })(t), 0],
  [KNEW, (t) => {
    const lens = ez(t, LENS, LENS + 0.5);
    return STAND([H_R1[0], 0, H_R1[1]], 0, { expr: t > LENS ? 'smug' : 'deducing', head: [lerp(6, 0, lens), lerp(-14, -4, lens), 0], chest: breathe(t, 0.6), armL: hangL, armR: { ik: [-0.06, 1.02, 0.24], pole: [-0.8, -0.6, -0.2] } });
  }, 0.3],
  [S1, HIDEP, 0],
  [END, (t) => walk([H_END0, H_END1], WALKE0, WALKE1 + 3.0, { expr: 'smug', armL: hangL, armR: hangR })(t), 0],
];

// Mrs. Lennox: seated, the brooch into the hat box; seated back, the box on the rack; on her feet, the box open and
// empty; out into the corridor shouting; whispering to Holmes
const L_SEAT = at(C1, 0.8, 0.85);
const L_UP = at(C1, 0.1, 1.05);
const BOX_SEAT = at(C1, 0.72, 1.45, 0.535), BOX_RACK = at(C1, 0.8, 1.2, 1.8);
const L_OUT0 = [0.62, 3.0], L_OUT1 = [-0.22, 3.7];
const L_WH = [0.2, 0, 3.42];
const lennoxSegs = [
  [-9, HIDEP],
  [HIDE, (t) => {
    const into = ez(t, INTO - 0.6, INTO, ease.cubicInOut), back = ez(t, INTO + 0.1, INTO + 0.6);
    const tgt = [lerp(BOX_SEAT[0] - 0.12, BOX_SEAT[0], into), lerp(BOX_SEAT[1] + 0.35, BOX_SEAT[1] + 0.2, into) + back * 0.05, lerp(BOX_SEAT[2] - 0.25, BOX_SEAT[2] - 0.02, into)];
    const ik = toRoot(lennox, tgt, L_SEAT, -90);
    return SIT(L_SEAT, -90, 0.53, { expr: 'lenN', head: [16, -24 * into, 0], chest: [10, -8 * into, 0], armL: back > 0.5 ? lapL : { ik, pole: [0.8, -0.4, -0.2] }, armR: lapR });
  }, 0],
  [HIDE2, (t) => SIT(L_SEAT, -90, 0.53, { expr: 'lenN', head: [4, 8, 0], chest: [2 + breathe(t)[0], 0, 0], armL: lapL, armR: lapR }), 0],
  [LIGHT, (t) => {
    const P = walk([L_OUT0, L_OUT1], LIGHT + 0.15, LIGHT + 0.95, {}, { endYaw: 0 })(t);
    const sh = t > SHOUT;
    return { ...P, expr: 'lenS', head: [sh ? -6 : 0, 0, 0], chest: [sh ? -6 : 0, 0, 0], armR: { ik: [-0.05, 1.36, 0.14], pole: [-0.8, -0.6, -0.2] }, armL: sh ? { ik: [0.3, 1.2, 0.28], pole: [0.8, -0.5, -0.3] } : hangL };
  }, 0],
  [KNEW0, HIDEP, 0],
  [WHISPER, (t) => STAND(L_WH, -90, { expr: 'lenW', head: [8, 0, 10], chest: [10, 0, 6], armL: hangL, armR: { ik: [-0.02, 1.5, 0.16], pole: [-0.8, -0.6, -0.2] } }), 0],
  [READ, HIDEP, 0],
];

// Miss Quill, compartment 2: on the bench, looking out of the window; she turns and rolls her eyes. Peeks out at
// "the whole carriage heard".
const Q_SEAT = at(C2, 0.8, 0.85);
const Q_PEEK = [0.44, 0, 5.75], B_PEEK = [0.08, 0, 8.1];
const quillSegs = [
  [-9, HIDEP],
  [PEEK, (t) => STAND(Q_PEEK, -150, { expr: 'peek', chest: [0, 0, -8], head: [0, -10, -6], armL: hangL, armR: { ik: [-0.24, 1.2, 0.1], pole: [-0.8, -0.6, -0.2] } }), 0],
  [KNEW0, HIDEP, 0],
  [S1, (t) => {
    const talk = talking(t, 'quill2');
    const turn = ez(t, S1T - 0.35, S1T + 0.35, ease.cubicInOut);
    const roll = t > WT('quill2', 'never') - 0.1 && t < WT('quill2', 'seen') + 0.3;
    return SIT(Q_SEAT, -90, 0.53, { expr: roll ? 'quillUp' : talk ? 'quillT' : 'quillN', head: [lerp(4, roll ? -10 : 2, turn), lerp(-60, 0, turn), roll ? 6 : 0], chest: [4 + breathe(t)[0], lerp(-10, 0, turn), 0],
      hipL: [-88, 0, 2], hipR: [-84, 0, -12], kneeL: 92, kneeR: 82,
      armL: turn < 0.5 ? lapL : { ik: [0.16, 1.02, 0.3], pole: [0.8, -0.6, -0.2] }, armR: turn < 0.5 ? lapR : { ik: [-0.12, 0.86, 0.32], pole: [-0.8, -0.6, -0.2] } });
  }, 0],
];

// Dr. Lark, compartment 3: on the bench, the paper on his knee, the bag at his feet. Calm. Peeks out too.
const K_SEAT = at(C3, -0.8, 0.85);
const larkSegs = [
  [-9, HIDEP],
  [PEEK, (t) => STAND(B_PEEK, -150, { expr: 'peek', chest: [0, 0, -6], head: [0, -14, -4], armL: hangL, armR: { ik: [-0.24, 1.2, 0.1], pole: [-0.8, -0.6, -0.2] } }), 0],
  [KNEW0, HIDEP, 0],
  [S2, (t) => {
    const talk = talking(t, 'lark2');
    const up = ez(t, S2T - 0.3, S2T + 0.3, ease.cubicInOut);
    const open = ez(t, WT('lark2', 'why') - 0.2, WT('lark2', 'why') + 0.25);
    return SIT(K_SEAT, 90, 0.53, { expr: talk ? 'larkT' : 'larkN', head: [lerp(22, 2, up), 0, lerp(0, 4, open)], chest: [lerp(12, 3, up) + breathe(t)[0], 0, 0],
      armL: { ik: [lerp(0.1, 0.22, open), lerp(0.7, 0.9, open), lerp(0.34, 0.36, open)], pole: [0.8, -0.6, -0.2] }, armR: { ik: [lerp(-0.1, -0.22, open), lerp(0.7, 0.9, open), lerp(0.34, 0.36, open)], pole: [-0.8, -0.6, -0.2] } });
  }, 0],
];

// Mr. Bell: on duty at the far end of the corridor. Lantern lit when the lights go; held up as he answers.
const B_POS = [0.0, 0, 11.25];
const bellSegs = [
  [-9, HIDEP],
  [TRAIN, (t) => {
    const lift = ez(t, S3T - 0.2, S3T + 0.4);
    const talk = talking(t, 'bell2');
    return STAND(B_POS, 180, { expr: talk ? 'bellT' : 'bellN', head: [2, 0, 0], chest: breathe(t, 0.6), armL: lift > 0 ? { ik: [0.14, 1.0, 0.26], pole: [0.8, -0.6, -0.2] } : hangL,
      armR: { ik: [lerp(-0.2, -0.16, lift), lerp(0.82, 1.06, lift), lerp(0.06, 0.3, lift)], pole: [-0.8, -0.5, -0.3] } });
  }, 0],
  [GRID, (t) => bellSegs[1][1](t), 0],
  [END, HIDEP, 0],
];

// The guard: locks the near end door
const G_POS = [0.12, 0, 0.5];
const guardSegs = [[-9, HIDEP], [KNEW0, (t) => {
  const k = toRoot(guard, [0.24, 1.03, 0.16], G_POS, 180);
  return STAND(G_POS, 180, { expr: 'bellN', head: [10, -10, 0], armR: { ik: k, pole: [-0.8, -0.6, -0.2] }, armL: hangL });
}, 0], [WHISPER, HIDEP, 0]];

// ------------------------------------------------------------------ the train outside
function trainX(t) { return t < TUN ? -40 + 6.0 * (t - WORDS) : line.TX - 9 + 7.0 * (t - TUN); }

// ------------------------------------------------------------------ camera: held frames, slow push-ins, no float
const S_ = ease.sineInOut;
const L_ = (x, y, z) => at(LINE, x, z, y);
const SHOTS = [
  // think you can beat Sherlock Holmes? tea in the dining car
  [-9, { eye: at(DIN, -0.52, 0.3, 1.3), look: at(DIN, -0.66, 2.05, 1.38), fov: 42, ap: 1.4 }, { eye: at(DIN, -0.52, 0.45, 1.3), look: at(DIN, -0.66, 2.05, 1.39), fov: 41, ap: 1.4 }],
  // this one is in the words: the train on the viaduct under the moon
  [WORDS, { eye: L_(-12, 4.5, 15), look: L_(-27, 1.6, 0), fov: 46, ap: 0 }, { eye: L_(-12.5, 4.4, 14), look: L_(-26, 1.6, 0), fov: 45, ap: 0 }],
  // eleven at night: the sleeper corridor
  [TRAIN, { eye: [-0.3, 1.55, 0.5], look: [0.1, 1.25, 9.0], fov: 50, ap: 0 }, { eye: [-0.28, 1.55, 1.2], look: [0.1, 1.25, 9.0], fov: 49, ap: 0 }],
  // Mrs. Lennox hides her brooch in her hat box
  [HIDE, { eye: at(C1, -0.6, 0.28, 1.3), look: at(C1, 0.72, 1.05, 1.16), fov: 50, ap: 1.2 }, { eye: at(C1, -0.52, 0.32, 1.3), look: at(C1, 0.72, 1.05, 1.17), fov: 49, ap: 1.2 }],
  // alone, door shut: the box on the rack, the blind down
  [HIDE2, { eye: at(C1, -0.7, 0.3, 1.55), look: at(C1, 0.75, 0.95, 1.25), fov: 54, ap: 0 }, { eye: at(C1, -0.66, 0.36, 1.55), look: at(C1, 0.75, 0.95, 1.25), fov: 53, ap: 0 }],
  // a tunnel: the train runs into the hill
  [TUN, { eye: L_(32, 3.0, 22), look: L_(42, 2.0, 0), fov: 44, ap: 0 }, { eye: L_(32.5, 3.0, 21), look: L_(42, 2.0, 0), fov: 43, ap: 0 }],
  // every light goes out: the corridor, then black; the lantern at the far end
  [DARKC, { eye: [-0.3, 1.55, 0.6], look: [0.1, 1.3, 11.0], fov: 46, ap: 0 }, { eye: [-0.3, 1.55, 0.75], look: [0.1, 1.3, 11.0], fov: 46, ap: 0 }],
  // "my brooch is gone!": her compartment, the hat box on the rack, open and empty
  [BOXI, { eye: at(C1, -0.45, 0.45, 2.22), look: add3(BOX_RACK, [0, 0.05, 0]), fov: 46, ap: 1.2 }, { eye: at(C1, -0.4, 0.5, 2.21), look: add3(BOX_RACK, [0, 0.05, 0]), fov: 45, ap: 1.2 }],
  // the whole carriage heard: from the far end, doors 2 and 3 slide open
  [PEEK, { eye: [0.02, 1.58, 1.3], look: [0.12, 1.3, 8.0], fov: 44, ap: 0 }, { eye: [0.02, 1.58, 1.5], look: [0.12, 1.3, 8.0], fov: 43, ap: 0 }],
  // the doors were locked: the guard at the near door
  [KNEW0, { eye: [-0.25, 1.55, 2.9], look: [0.18, 1.45, 0.1], fov: 44, ap: 1.0 }, { eye: [-0.25, 1.55, 2.75], look: [0.18, 1.45, 0.1], fov: 43, ap: 1.0 }],
  // only she knew where: she whispers in Holmes's ear
  [WHISPER, { eye: [0.0, 1.5, 5.6], look: [-0.02, 1.52, 3.45], fov: 34, ap: 1.4 }, { eye: [0.0, 1.5, 5.4], look: [-0.02, 1.53, 3.45], fov: 33, ap: 1.4 }],
  // Holmes, from the next carriage, asked three questions
  [READ, { eye: [0.05, 1.6, 8.2], look: [0.0, 1.45, 2.5], fov: 44, ap: 1.0 }, { eye: [0.05, 1.6, 7.9], look: [0.0, 1.45, 2.5], fov: 43, ap: 1.0 }],
  // by the third answer, he knew. Will you?
  [KNEW, { eye: [0.05, 1.62, 6.9], look: [0.02, 1.7, 4.5], fov: 38, ap: 2 }, { eye: [0.05, 1.62, 6.75], look: [0.02, 1.72, 4.5], fov: 37, ap: 2 }],
  // suspect 1: compartment 2
  [S1, { eye: at(C2, -0.75, 0.15, 1.5), look: at(C2, 0.7, 1.0, 1.0), fov: 52, ap: 0 }, { eye: at(C2, -0.72, 0.2, 1.5), look: at(C2, 0.7, 1.0, 1.0), fov: 51, ap: 0 }],
  [S1T, { eye: at(C2, -0.55, 0.95, 1.22), look: at(C2, 0.8, 0.9, 1.3), fov: 44, ap: 1.2 }, { eye: at(C2, -0.45, 0.95, 1.22), look: at(C2, 0.8, 0.9, 1.31), fov: 43, ap: 1.2 }],
  // suspect 2: compartment 3
  [S2, { eye: at(C3, 0.75, 1.7, 1.5), look: at(C3, -0.7, 0.85, 1.08), fov: 52, ap: 0 }, { eye: at(C3, 0.72, 1.65, 1.5), look: at(C3, -0.7, 0.85, 1.08), fov: 51, ap: 0 }],
  [S2T, { eye: at(C3, 0.55, 0.95, 1.2), look: at(C3, -0.8, 0.9, 1.25), fov: 44, ap: 1.2 }, { eye: at(C3, 0.45, 0.95, 1.2), look: at(C3, -0.8, 0.9, 1.26), fov: 43, ap: 1.2 }],
  // suspect 3: the far door
  [S3, { eye: [-0.3, 1.5, 7.6], look: [0.0, 1.2, 11.3], fov: 46, ap: 0 }, { eye: [-0.3, 1.5, 7.9], look: [0.0, 1.2, 11.3], fov: 45, ap: 0 }],
  [S3T, { eye: [0.0, 1.55, 9.1], look: [0.0, 1.62, 11.25], fov: 46, ap: 1.2 }, { eye: [0.0, 1.55, 9.3], look: [0.0, 1.62, 11.25], fov: 45, ap: 1.2 }],
  // the grid (the main camera rests; the panels have their own)
  [GRID, { eye: [0, 1.6, -30], look: [0, 1.6, -20], fov: 40 }, { eye: [0, 1.6, -30], look: [0, 1.6, -20], fov: 40 }],
  // tomorrow's case is harder: dawn, Holmes walks off along the platform; the train pulls out
  [END, { eye: at(PLAT, 4.6, 3.0, 1.8), look: at(PLAT, -5.0, 0.5, 1.0), fov: 48, ap: 0 }, { eye: at(PLAT, 4.4, 3.0, 1.8), look: at(PLAT, -5.5, 0.5, 1.0), fov: 47, ap: 0 }],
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
const inGrid = (t) => t >= GRID && t < END;
const OUTSIDE = (t) => (t >= WORDS && t < TRAIN) || (t >= TUN && t < DARKC);
const DAWN = (t) => t >= END;

// the three panels: Miss Quill and Dr. Lark seated (closer), Mr. Bell standing in the corridor
const PANEL_FOV = [38, 38, 30];
const qHead = at(C2, 0.76, 0.85, 1.38), kHead = at(C3, -0.77, 0.86, 1.38), bHead = [0, 1.69, 11.25];
const PANELS = [
  { name: 'MISS QUILL', said: '"I\'ve never even seen it."', a: { eye: add3(qHead, [-1.62, 0.02, 0]), look: add3(qHead, [0, -0.16, 0]) }, b: { eye: add3(qHead, [-1.55, 0.02, 0]), look: add3(qHead, [0, -0.16, 0]) }, focus: qHead },
  { name: 'DR. LARK', said: '"Why would I go through a lady\'s hat box?"', a: { eye: add3(kHead, [1.62, 0.02, 0]), look: add3(kHead, [0, -0.16, 0]) }, b: { eye: add3(kHead, [1.55, 0.02, 0]), look: add3(kHead, [0, -0.16, 0]) }, focus: kHead },
  { name: 'MR. BELL', said: '"Nobody got past me."', a: { eye: add3(bHead, [0, -0.3, -3.15]), look: add3(bHead, [0, -0.5, 0]) }, b: { eye: add3(bHead, [0, -0.3, -3.0]), look: add3(bHead, [0, -0.5, 0]) }, focus: bHead },
];
const PANEL_T = [S1T + 2.0, S2T + 2.6, S3T + 2.0];

// ------------------------------------------------------------------ light & grade
const G = {
  lamp: { bloom: 0.34, thr: 0.9, expo: 1.05, sat: 1.06, con: 1.06, vig: 0.32, lift: [0.012, 0.008, 0.004], gain: [1.05, 1.0, 0.92], fade: 0, fadeCol: [0, 0, 0] },
  night: { bloom: 0.4, thr: 0.8, expo: 1.1, sat: 1.0, con: 1.08, vig: 0.34, lift: [0.0, 0.006, 0.02], gain: [0.92, 0.98, 1.08], fade: 0, fadeCol: [0, 0, 0] },
  dawn: { bloom: 0.3, thr: 0.95, expo: 1.03, sat: 1.0, con: 1.04, vig: 0.24, lift: [0.016, 0.012, 0.01], gain: [1.04, 1.0, 0.96], fade: 0, fadeCol: [1, 1, 1] },
};
function gradeFor(t) {
  if (inGrid(t)) return G.lamp;
  let g = OUTSIDE(t) ? G.night : DAWN(t) ? G.dawn : G.lamp;
  if (t < 0.45) g = { ...g, fade: 1 - ez(t, 0, 0.45) };
  if (t >= END) g = { ...g, fade: ez(t, DUR - 1.1, DUR - 0.05) };
  return g;
}
const presetFor = (t) => OUTSIDE(t) ? 'moon' : DAWN(t) ? 'mist' : 'carriage';
const sunFor = (t) => OUTSIDE(t) ? [-0.3, 0.6, 0.75] : DAWN(t) ? [0.8, 0.35, 0.5] : [0.3, 0.9, 0.3];

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
const lanternLit = (t) => t >= DARKB;
// the lamps: steady, a stutter as the train hits the tunnel, then out; back on at "the lights come back"
function lampsOn(t) {
  if (BLACK(t)) return false;
  if (t >= FLICK && t < DARKB) { const u = (t - FLICK) * 14; return Math.sin(u) + Math.sin(u * 2.7) > -0.2; }
  return true;
}
function seek(t, panel = -1) {
  const tp = panel >= 0 ? PANEL_T[panel] : t;
  // ---- characters
  poseSeq(holmes, t, holmesSegs);
  poseSeq(lennox, t, lennoxSegs);
  poseSeq(quill, panel === 0 ? tp : t, quillSegs);
  poseSeq(lark, panel === 1 ? tp : t, larkSegs);
  poseSeq(bell, panel === 2 ? tp : t, bellSegs);
  poseSeq(guard, t, guardSegs);
  // ---- props
  // the hat box: on the seat (lid open, then shut) while she hides the brooch; on the rack after; open and empty
  if (t < HIDE2) { hatbox.g.position.set(...BOX_SEAT); hatbox.g.rotation.set(0, -Math.PI / 2, 0); hatbox.open(1 - ez(t, LID - 0.1, LID + 0.35)); }
  else { hatbox.g.position.set(...BOX_RACK); hatbox.g.rotation.set(0, -Math.PI / 2, 0); hatbox.open(t >= LIGHT ? 1 : 0); }
  // the brooch: in her left hand, then into the box; inside it until stolen
  if (t >= HIDE && t < INTO) attach(brooch, lennox.parts.armL.hand, [0, -0.09, 0.03], [0, 0, 0]);
  else if (t >= INTO && t < LID + 0.2) placeAt(brooch, add3(BOX_SEAT, [0, 0.04, 0]), [-Math.PI / 2, 0, 0]);
  else brooch.visible = false;
  // the paper on Dr. Lark's knee; the lantern in Mr. Bell's hand; the guard's key
  lark.parts.pelvis.updateMatrixWorld(true);
  attach(paper, lark.parts.pelvis, [0, 0.04, 0.3], [-0.1, 0, 0]);
  attach(lantern.g, bell.parts.armR.hand, [0, -0.06, 0.0], [0, 0, 0]);
  lantern.flame.visible = lanternLit(t) || panel === 2;
  attach(key, guard.parts.armR.hand, [0, -0.06, 0.03], [0, 0, (t - KNEW0) * 0.6 > 1 ? 1 : (t - KNEW0) * 0.6]);
  key.visible = t >= KNEW0 && t < WHISPER;
  // the teacup rattles on its saucer
  cup.position.set(diner.TABLE[0] + 0.12 + 0.002 * Math.sin(t * 47), diner.TABLE[1] + 0.003 * Math.abs(Math.sin(t * 31)), diner.TABLE[2] - 0.05);
  // ---- the train: doors, sway, windows, lamps
  const sway = deg(0.25) * Math.sin(t * 1.4) + deg(0.08) * Math.sin(t * 3.7);
  for (const s of [corr.set, cmp1.g, cmp2.g, cmp3.g, diner.g]) s.rotation.z = sway;
  const open = (t0) => ez(t, t0, t0 + 0.35, ease.cubicOut) * 0.7;
  corr.doors[0].leaf.position.z = t >= LIGHT && t < S1 ? open(LIGHT + 0.02) : 0;
  corr.doors[1].leaf.position.z = t >= PEEK && t < KNEW0 ? open(PEEK) : 0;
  corr.doors[2].leaf.position.z = t >= PEEK && t < KNEW0 ? open(PEEK + 0.12) : 0;
  scrollViews(t, 0.11, IN_TUNNEL(t));
  const on = lampsOn(t);
  setLamps(on);
  cmp1.blind.position.y = t >= HIDE2 ? 1.25 : 1.67;
  // outside: the train running along the viaduct, its smoke
  const fx = trainX(t);
  train.position.set(...L_(fx, 0, 0));
  train.visible = OUTSIDE(t);
  PUFFS.forEach((p, i) => {
    const age = ((t * 1.3 + i / PUFFS.length) % 1);
    const x0 = trainX(t - age * 1.4) + 2.0;
    p.position.set(...L_(x0 - age * 3, 3.2 + age * 3.2, age * 0.8));
    p.scale.setScalar(0.2 + age * 0.5);
    p.visible = OUTSIDE(t) && x0 < line.TX - 1;
  });
  platTrain.position.set(...at(PLAT, 4.0 + (t > WALKE0 + 0.6 ? 0.9 * (t - WALKE0 - 0.6) ** 2 : 0), -1.75, -0.85));
  // ---- camera
  let cs;
  if (panel >= 0) {
    const P = PANELS[panel], u = ramp(t, GRID, END);
    const eye = P.a.eye.map((x, i) => lerp(x, P.b.eye[i], u)), look = P.a.look.map((x, i) => lerp(x, P.b.look[i], u));
    setCam(eye, look, PANEL_FOV[panel]);
    cs = { eye, look, fov: PANEL_FOV[panel], dist: Math.hypot(...sub3(look, eye)), focus: Math.hypot(...sub3(P.focus, eye)), ap: 1.0 };
  } else {
    cs = rig.at(t);
    setCam(cs.eye, cs.look, cs.fov);
  }
  // ---- light
  const pre = panel >= 0 ? 'carriage' : presetFor(t);
  env.update(t, [[-1e6, pre], [1e6, pre]], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.5, 30), sunDir: sunFor(t) });
  prac.begin();
  const lit = on || panel >= 0;
  if (panel === 0 || (panel < 0 && cs.eye[0] > C2[0] - 5 && cs.eye[0] < C2[0] + 5)) prac.put(at(C2, 0, 1.0, 2.1), '#ffe2b0', 1.4, 5, 1.3);
  if (panel === 1 || (panel < 0 && cs.eye[0] > C3[0] - 5 && cs.eye[0] < C3[0] + 5)) prac.put(at(C3, 0, 1.0, 2.1), '#ffe2b0', 1.4, 5, 1.3);
  if (panel < 0 && cs.eye[0] > C1[0] - 5 && cs.eye[0] < C1[0] + 5 && lit) prac.put(at(C1, 0, 1.0, 2.1), '#ffe2b0', 1.4, 5, 1.3);
  if (panel < 0 && cs.eye[0] > DIN[0] - 5) { prac.put(at(DIN, -1.0, 1.55, 1.05), '#ff9a6a', 0.5, 3, 1.8); prac.put(at(DIN, -0.6, 1.35, 2.3), '#ffe2b0', 1.0, 5, 1.3); }
  if ((panel === 2 || (panel < 0 && Math.abs(cs.eye[0]) < 3)) && lit) for (const lz of [2.0, 5.0, 8.0, 10.8]) prac.put([0, 2.1, lz], '#ffe2b0', 1.0, 4.5, 1.4);
  if (panel < 0 && Math.abs(cs.eye[0]) < 3 && lanternLit(t)) prac.put(lantern.flameAt(), '#ffb060', 1.6, 3.5, 1.6);
  prac.end();
  setRim(camera, [0.3, 0.6, 0.75], OUTSIDE(t) ? '#a8c0ff' : '#ffe6c0', 0.45);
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

// ---- the grid geometry (canvas px): three tall columns
const PX = Math.round(W * 0.045), PGAP = Math.round(22 * SCALE), PW = Math.round((W - 2 * PX - 2 * PGAP) / 3);
const PY0 = Math.round(H * 0.215), PH = Math.round(H * 0.735 - PY0);
const BAND_W = Math.round(H * PW / PH);
const panelX = (i) => PX + i * (PW + PGAP);

// ---- type
const Y = '#ffd23f', NAVY = '#14182a';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const BEATS = [
  [-9, 'THE NIGHT TRAIN', 'beat holmes?', 'holmes?'],
  [WORDS, 'THE NIGHT TRAIN', 'this one is in the words', 'words'],
  [TRAIN, 'THE SLEEPER · 11:00 PM', 'the night train', 'train'],
  [HIDE, 'COMPARTMENT 1 · 11:00 PM', 'the hat box', 'box'],
  [TUN, 'THE TUNNEL · 11:04 PM', 'lights out', 'out'],
  [LIGHT, 'THE CORRIDOR · 11:05 PM', 'the brooch is gone', 'gone'],
  [KNEW0, 'THE CORRIDOR · 11:06 PM', 'only she knew', 'knew'],
  [READ, 'THE CORRIDOR · 11:08 PM', 'holmes listens', 'listens'],
  [KNEW, 'THE CORRIDOR · 11:08 PM', 'he knew. will you?', 'you?'],
  [S1, 'SUSPECT 1 · ROOM 2', 'never seen it', 'seen'],
  [S2, 'SUSPECT 2 · ROOM 3', 'in the dark', 'dark'],
  [S3, 'SUSPECT 3 · THE FAR DOOR', 'nobody passed', 'nobody'],
  [GRID, 'LISTEN TO WHAT THEY SAID', 'who took it?', 'took'],
  [CD0, 'QUILL, LARK OR BELL?', null, null],
  [CD1, 'QUILL, LARK OR BELL?', 'drop a name', 'name'],
  [END, 'A NEW CASE EVERY DAY', 'it gets harder', 'harder'],
];
function drawTop(t) {
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [t0, sub, head, hot] = BEATS[i];
  if (!inGrid(t)) {
    const gr = g.createLinearGradient(0, 0, 0, H * 0.24);
    gr.addColorStop(0, 'rgba(8,10,20,0.78)'); gr.addColorStop(0.6, 'rgba(8,10,20,0.4)'); gr.addColorStop(1, 'rgba(8,10,20,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.24);
  }
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = Y; g.font = font(700, 30); spaced('BEAT HOLMES  ·  CASE 05', W / 2, H * 0.04, 5);
  g.fillStyle = 'rgba(255,255,255,0.86)'; g.font = font(600, 25); spaced(sub, W / 2, H * 0.064, 4);
  if (head) {
    const pop = Math.min(spring(t, t0, { freq: 3.2, damp: 0.55 }), 1.08);
    g.translate(W / 2, H * 0.112); g.scale(pop, pop);
    g.font = font(800, 84);
    const words = head.split(' ');
    const shown = words.map((w, k) => { const b = w.replace(/[^a-z']/g, ''); const cap = k === 0 || /[.?!]$/.test(words[k - 1]) || /^(holmes|sherlock)$/.test(b); return cap ? w.charAt(0).toUpperCase() + w.slice(1) : w; });
    const widths = shown.map((w) => g.measureText(w + ' ').width);
    const tw = widths.reduce((a, b) => a + b, 0) - g.measureText(' ').width;
    let x = -tw / 2;
    g.textAlign = 'left'; g.lineJoin = 'round';
    g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
    words.forEach((w, k) => { g.fillStyle = w === hot ? Y : '#ffffff'; g.fillText(shown[k], x, 0); x += widths[k]; });
  }
  g.restore();
}

// captions: a line of up to four words, the spoken ones bright, the next ones dim, the key word boxed in yellow
const HOT = /^(beat|holmes|picture|words|listen|eleven|train|brooch|hat|alone|tunnel|out|minute|back|gone|whole|heard|locked|three|hidden|knew|quill|seen|lark|dark|box|bell|lantern|nobody|thief|turn|took|name|right|wrong|everyone|pinned|peeking|score|harder)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', lennox: 'Lennox', quill: 'Quill', lark: 'Lark', bell: 'Bell', mr: 'Mr', mrs: 'Mrs', dr: 'Dr', miss: 'Miss', i: 'I', "i've": "I've", "i'm": "I'm", "you're": "you're", "tomorrow's": "tomorrow's", "lady's": "lady's" };
const ABBR = /^(mr|mrs|dr)\.$/i;
const lines = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ t: w.t, raw: w.w.replace(/["“”]/g, '') }));
  let cur = [];
  const flush = () => { if (cur.length) lines.push({ words: cur, chunkEnd: c.end }); cur = []; };
  ws.forEach((w) => {
    cur.push(w);
    const len = cur.map((x) => x.raw).join(' ').length;
    if ((/[.,:?!]$/.test(w.raw) && !ABBR.test(w.raw)) || cur.length >= 4 || len > 17) flush();
  });
  flush();
}
lines.forEach((l) => { l.t0 = l.words[0].t; });
lines.forEach((l, i) => { const nx = lines[i + 1]; l.t1 = nx ? Math.min(nx.t0, l.chunkEnd + 0.4) : l.chunkEnd + 0.6; });
const disp = (raw) => { const b = raw.toLowerCase().replace(/[.,:?!]+$/, ''); const p = PROPER[b]; return (p ?? b) + raw.slice(b.length).replace(/[^.,:?!]/g, ''); };
const bare = (raw) => raw.toLowerCase().replace(/[^a-z']/g, '').replace(/'s$/, '');
function drawCaption(t) {
  const L = lines.find((x) => t >= x.t0 - 0.02 && t < x.t1);
  if (!L) return;
  const y = inGrid(t) ? H * 0.845 : H * 0.8;
  g.save(); g.font = font(800, 66); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const texts = L.words.map((w) => disp(w.raw));
  if (texts[0]) texts[0] = texts[0].charAt(0).toUpperCase() + texts[0].slice(1);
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
      g.fillStyle = Y; g.beginPath(); g.roundRect(-ws[k] / 2, -44 * SCALE, ws[k], 88 * SCALE, 18 * SCALE); g.fill();
      g.shadowColor = 'transparent'; g.fillStyle = '#1a1410'; g.fillText(texts[k], tx, 4 * SCALE);
    } else {
      g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
      if (said) { g.strokeStyle = 'rgba(12,10,8,0.9)'; g.lineWidth = 10 * SCALE; g.strokeText(texts[k], tx, 4 * SCALE); g.shadowColor = 'transparent'; }
      g.fillStyle = said ? '#ffffff' : 'rgba(255,255,255,0.5)'; g.fillText(texts[k], tx, 4 * SCALE);
    }
    g.restore();
    x += ws[k] + sp;
  });
  g.restore();
}

// name tags in their own shots. Never over a face: the tag sits above the face's box, or drops below the chin.
const TAGS = [
  { c: lennox, name: 'MRS. LENNOX', side: 'below', t0: HIDE + 0.25, t1: HIDE2 },
  { c: quill, name: 'MISS QUILL', t0: S1 + 0.25, t1: S2 },
  { c: lark, name: 'DR. LARK', t0: S2 + 0.25, t1: S3 },
  { c: bell, name: 'MR. BELL', t0: S3 + 0.25, t1: GRID },
];
const _p = new THREE.Vector3(), _r = new THREE.Vector3();
function faceBox(c, cam = camera) {
  const ctr = headOf(c, 0.1);
  if (Math.hypot(ctr[0] - cam.position.x, ctr[1] - cam.position.y, ctr[2] - cam.position.z) > 30) return null;
  _p.set(...ctr).project(cam);
  if (_p.z > 1 || _p.z < -1) return null;
  const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2;
  _r.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(0.13).add(new THREE.Vector3(...ctr)).project(cam);
  const r = Math.abs((_r.x + 1) * W / 2 - x);
  if (x + r < 0 || x - r > W || y + r < 0 || y - r > H) return null;
  return [x - r * 1.1, y - r * 1.35, x + r * 1.1, y + r * 1.6];
}
const TAG_H = 80;
function tagLayout(t) {
  const out = [];
  for (const T_ of TAGS) {
    if (t < T_.t0 || t >= T_.t1) continue;
    const f = faceBox(T_.c, camera);
    if (!f) continue;
    g.font = font(800, 40);
    const w = g.measureText(T_.name).width + 58 * SCALE, h = TAG_H * SCALE;
    let y = f[1] - h / 2 - 14 * SCALE;
    if (T_.side === 'below' || y - h / 2 < H * 0.17) y = f[3] + h / 2 + 18 * SCALE;
    const x = clamp((f[0] + f[2]) / 2, w / 2 + 30 * SCALE, W - w / 2 - 30 * SCALE);
    out.push({ ...T_, x, y, rect: [x - w / 2, y - h / 2, x + w / 2, y + h / 2] });
  }
  return out;
}
function tagBox(name, x, y, k) {
  g.save(); g.translate(x, y); g.scale(k, k);
  g.font = font(800, 40); g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(name).width + 48 * SCALE, h = 70 * SCALE;
  g.fillStyle = '#1a1410'; g.beginPath(); g.roundRect(-w / 2 - 5 * SCALE, -h / 2 - 5 * SCALE, w + 10 * SCALE, h + 10 * SCALE, 20 * SCALE); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, 16 * SCALE); g.fill();
  g.fillStyle = '#1a1410'; spaced(name, 0, 3 * SCALE, 2);
  g.restore();
}
function drawTags(t) {
  for (const L of tagLayout(t)) tagBox(L.name, L.x, L.y, Math.min(spring(t, L.t0, { freq: 3, damp: 0.5 }), 1.1));
}

// the blackout: everything gone but the lantern glow at the far end, steady
function drawDark(t) {
  if (!BLACK(t) || inGrid(t)) return;
  g.save();
  g.fillStyle = 'rgba(2,2,4,0.97)'; g.fillRect(0, 0, W, H);
  if (lanternLit(t) && Math.abs(camera.position.x) < 3) {
    _p.set(...lantern.flameAt()).project(camera);
    if (_p.z < 1) {
      const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2, k = ez(t, DARKB + 0.25, DARKB + 0.7);
      const R = 210 * SCALE;
      const gr = g.createRadialGradient(x, y, 0, x, y, R);
      gr.addColorStop(0, `rgba(255,214,140,${0.95 * k})`); gr.addColorStop(0.08, `rgba(255,170,80,${0.7 * k})`); gr.addColorStop(0.35, `rgba(200,110,40,${0.22 * k})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, R, 0, 7); g.fill();
      g.fillStyle = `rgba(255,248,220,${k})`; g.beginPath(); g.ellipse(x, y, 5 * SCALE, 9 * SCALE, 0, 0, 7); g.fill();
    }
  }
  g.restore();
}

// the grid: background, three columns rising in, labels, each suspect's line, the countdown ring, the pinned banner
const DOTS = Array.from({ length: 160 }, (_, i) => { const h = (k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; return { x: h(1), y: h(2), r: 2 + 4 * h(4) }; });
function gridBg() {
  g.fillStyle = NAVY; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.07; g.fillStyle = '#ffffff';
  for (const d of DOTS) { g.beginPath(); g.arc(d.x * W, d.y * H, d.r * 1.4 * SCALE, 0, 7); g.fill(); }
  g.restore();
}
function wrapLines(txt, maxW) {
  const out = []; let cur = '';
  for (const w of txt.split(' ')) { const nx = cur ? cur + ' ' + w : w; if (g.measureText(nx).width > maxW && cur) { out.push(cur); cur = w; } else cur = nx; }
  if (cur) out.push(cur); return out;
}
const SAID_H = 150;          // the strip at the foot of each panel holding the suspect's line
function drawPanel(i, t) {
  const slide = ease.cubicOut(ramp(t, GRID + i * 0.12, GRID + i * 0.12 + 0.45));
  const x = panelX(i), y = PY0 + (1 - slide) * H;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 24 * SCALE; g.shadowOffsetY = 8 * SCALE;
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - 6 * SCALE, y - 6 * SCALE, PW + 12 * SCALE, PH + 12 * SCALE, 24 * SCALE); g.fill();
  g.shadowColor = 'transparent';
  g.beginPath(); g.roundRect(x, y, PW, PH, 18 * SCALE); g.clip();
  g.drawImage(renderer.domElement, (W - BAND_W) / 2, 0, BAND_W, H, x, y, PW, PH);
  // the line they said, in small type, at the foot of the panel
  const sh = SAID_H * SCALE;
  const gr = g.createLinearGradient(0, y + PH - sh - 30 * SCALE, 0, y + PH); gr.addColorStop(0, 'rgba(12,12,20,0)'); gr.addColorStop(0.25, 'rgba(12,12,20,0.82)'); gr.addColorStop(1, 'rgba(12,12,20,0.92)');
  g.fillStyle = gr; g.fillRect(x, y + PH - sh - 30 * SCALE, PW, sh + 30 * SCALE);
  g.font = font(700, 26); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
  const ls = wrapLines(PANELS[i].said, PW - 30 * SCALE);
  ls.forEach((l, k) => g.fillText(l, x + PW / 2, y + PH - sh / 2 + (k - (ls.length - 1) / 2) * 34 * SCALE));
  g.restore();
  g.save(); g.font = font(800, 27); g.textBaseline = 'middle'; g.textAlign = 'center';
  const lw = g.measureText(PANELS[i].name).width + 30 * SCALE;
  g.fillStyle = '#1a1410'; g.beginPath(); g.roundRect(x + PW / 2 - lw / 2, y + 14 * SCALE, lw, 46 * SCALE, 12 * SCALE); g.fill();
  g.fillStyle = '#ffffff'; spaced(PANELS[i].name, x + PW / 2, y + 39 * SCALE, 1.5);
  g.restore();
}
function drawRing(t) {
  if (t < CD0 - 0.2 || t >= CD1 + 0.2) return;
  const rem = clamp(CD1 - t, 0, 8), n = Math.max(1, Math.ceil(rem - 1e-6));
  const cx = W / 2, cy = H * 0.118, R = 60 * SCALE;
  const k = Math.min(spring(t, CD0 - 0.2, { freq: 3, damp: 0.5 }), 1.1) * (1 - ez(t, CD1, CD1 + 0.2));
  const tick = 1 + 0.08 * Math.exp(-((8 - rem) % 1) * 10);
  g.save(); g.translate(cx, cy); g.scale(k * tick, k * tick);
  g.fillStyle = 'rgba(10,18,28,0.9)'; g.beginPath(); g.arc(0, 0, R + 10 * SCALE, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 12 * SCALE; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
  g.strokeStyle = rem < 3 ? '#ff5a4a' : Y; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + (rem / 8) * Math.PI * 2); g.stroke();
  g.fillStyle = '#ffffff'; g.font = font(800, 64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 4 * SCALE);
  g.restore();
  g.save(); g.globalAlpha = clamp(k, 0, 1); g.fillStyle = '#ffffff'; g.font = font(800, 34); g.textAlign = 'center'; g.textBaseline = 'middle';
  spaced('COMMENT YOUR ANSWER', W / 2, H * 0.18, 4); g.restore();
}
const PIN_Y = () => PY0 + PH + 58 * SCALE;      // under the panels, so each suspect's line stays readable
function drawPinned(t) {
  if (t < PIN || t >= END) return;
  const k = Math.min(spring(t, PIN, { freq: 3, damp: 0.5 }), 1.1);
  g.save(); g.translate(W / 2, PIN_Y()); g.scale(k, k);
  g.font = font(800, 40); g.textAlign = 'center'; g.textBaseline = 'middle';
  const txt = 'ANSWER IN THE PINNED COMMENT', w = g.measureText(txt).width + 110 * SCALE;
  g.fillStyle = Y; g.beginPath(); g.roundRect(-w / 2, -40 * SCALE, w, 80 * SCALE, 40 * SCALE); g.fill();
  g.fillStyle = '#d8342c'; g.beginPath(); g.arc(-w / 2 + 44 * SCALE, -6 * SCALE, 12 * SCALE, 0, 7); g.fill();
  g.strokeStyle = '#1a1410'; g.lineWidth = 4 * SCALE; g.beginPath(); g.moveTo(-w / 2 + 44 * SCALE, 6 * SCALE); g.lineTo(-w / 2 + 38 * SCALE, 24 * SCALE); g.stroke();
  g.fillStyle = '#1a1410'; spaced(txt, 22 * SCALE, 3 * SCALE, 1);
  g.restore();
}

// ---- motion blur where things move (never across a cut)
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  if (inGrid(t)) return 0;
  if (BLACK(t)) return 0;
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, wpos(loco, [2, 1.7, 0]), wpos(loco, [-2, 1.7, 0])];
    for (const c of [holmes, lennox, quill, lark, bell, guard]) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
    const d = Math.max(0.5, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(proj);
  };
  const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2));
  let m = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
  return m;
}
function renderView(t, n, panel = -1) {
  post.begin();
  for (let i = 0; i < n; i++) {
    const ts = n === 1 ? t : sideOf(t, t + ((i + 0.5) / n - 0.5) * SHUTTER);
    const cs = seek(ts, panel);
    post.addSample(() => effect.render(scene, camera), camera, cs, 1 / n);
  }
  post.finish(gradeFor(t));
}
function renderAt(t, n) {
  if (inGrid(t)) {
    gridBg();
    for (let i = 0; i < 3; i++) { renderView(t, 1, i); drawPanel(i, t); }
    seek(t);
    drawTop(t); drawRing(t); drawPinned(t); drawCaption(t);
    return;
  }
  renderView(t, n);
  g.drawImage(renderer.domElement, 0, 0, W, H);
  drawDark(t);
  drawTags(t); drawTop(t); drawCaption(t);
}

// ---- the face rule: no headline, caption or tag over a face. faceCheck(t) lists every overlap at time t.
function textRects(t) {
  const R = [];
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [, sub, head] = BEATS[i];
  g.font = font(700, 30); let w = g.measureText('BEAT HOLMES  ·  CASE 05').width + 80 * SCALE;
  R.push(['series', [W / 2 - w / 2, H * 0.04 - 24 * SCALE, W / 2 + w / 2, H * 0.04 + 22 * SCALE]]);
  g.font = font(600, 25); w = g.measureText(sub).width + 60 * SCALE;
  R.push(['sub', [W / 2 - w / 2, H * 0.064 - 20 * SCALE, W / 2 + w / 2, H * 0.064 + 20 * SCALE]]);
  if (head) { g.font = font(800, 84); w = g.measureText(head).width * 1.08; R.push(['headline', [W / 2 - w / 2, H * 0.112 - 55 * SCALE, W / 2 + w / 2, H * 0.112 + 55 * SCALE]]); }
  const L = lines.find((x) => t >= x.t0 - 0.02 && t < x.t1);
  if (L) { g.font = font(800, 66); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = inGrid(t) ? H * 0.845 : H * 0.8; R.push(['caption', [W / 2 - tw / 2, y - 50 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  if (!inGrid(t)) { seek(t); for (const L2 of tagLayout(t)) R.push(['tag ' + L2.name, L2.rect]); }
  return R;
}
function faceCheck(t) {
  const hits = [];
  const ov = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
  const R = textRects(t);
  if (!inGrid(t)) {
    if (BLACK(t)) return hits;
    seek(t);
    for (const [nm, c] of [['holmes', holmes], ['lennox', lennox], ['quill', quill], ['lark', lark], ['bell', bell], ['guard', guard]]) {
      const f = faceBox(c, camera); if (!f) continue;
      for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn);
    }
  } else if (t > GRID + 0.7) {
    for (let p = 0; p < 3; p++) {
      seek(t, p);
      const f = faceBox([quill, lark, bell][p], camera); if (!f) { hits.push('panel ' + p + ': face off screen'); continue; }
      const s = PW / BAND_W, x0 = panelX(p) - (W - BAND_W) / 2 * s;
      const pf = [x0 + f[0] * s, PY0 + f[1] * PH / H, x0 + f[2] * s, PY0 + f[3] * PH / H];
      if (ov(pf, [panelX(p), PY0 + 14 * SCALE, panelX(p) + PW, PY0 + 60 * SCALE])) hits.push('panel ' + p + ': face under its label');
      if (ov(pf, [panelX(p), PY0 + PH - (SAID_H + 30) * SCALE, panelX(p) + PW, PY0 + PH])) hits.push('panel ' + p + ': face under its line');
      for (const [rn, r] of R) if (ov(pf, r)) hits.push('panel ' + p + ': face under ' + rn);
      if (pf[1] < PY0 || pf[0] < panelX(p) || pf[2] > panelX(p) + PW) hits.push('panel ' + p + ': face cut off');
    }
    seek(t);
  }
  return hits;
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 8); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { holmes: r(wpos(holmes.root)), eye: r(camera.position.toArray()) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
  cues: { LENS0, SMUG, WORDS, TRAIN, HIDE, INTO, LID, HIDE2, TUN, DARKC, FLICK, DARKB, LIGHT, BOXI, SHOUT, PEEK, KNEW0, WHISPER, READ, KNEW, LENS, S1, S1T, S2, S2T, S3, S3T, GRID, CD0, CD1, PIN, END, WALKE0, DUR, CUTS },
};
window.__dbg = { holmesSegs, lines, seek, holmes, lennox, quill, lark, bell, guard, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, faceCheck, faceBox, tagLayout };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
