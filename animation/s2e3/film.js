// BEAT HOLMES, case 03: The Snow Fox.
// Every frame is seek(t), a pure function of time. Snow falls all night on the Pine Lodge and stops at six; every step
// since shows. At seven the Snow Fox hangs in the cabin across the yard; at eight the frame is empty. Two trails cross
// the yard: plain prints to the woodpile, and prints to the cabin and back with a cane hole beside every other step.
// Two suspects carry a stick (the Colonel, Mr. Vane); two have snow melting off their boots (the Colonel, Kit). Only
// the Colonel has both. The video never says so: it stops on a grid of the three, framed head to feet, and a countdown.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, poseBlend, walkParts, along, pathLen } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildYard, buildPress, buildLounge, buildSkiRoom, buildVaneRoom, buildWetBoots, buildCane, buildNewspaper, buildCup, buildScraper, addLapRug, addScarf, addBeanie, addPocketSquare, stepsAlong } from './lib/sets3.js';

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
PRESETS.snowday = { ...PRESETS.day, top: C_('#8fb6dc'), hor: C_('#e6eef6'), sun: C_('#fff2dc'), sunI: 1.9, hemiS: C_('#e4eeff'), hemiG: C_('#c4d0e0'), hemiI: 1.15, fog: C_('#dfe8f1'), fogN: 30, fogF: 120, night: 0, cloud: C_('#ffffff'), sunDisc: 0.4 };
PRESETS.predawn = { ...PRESETS.snowday, top: C_('#2c3e66'), hor: C_('#7f93b8'), sun: C_('#b8c8ff'), sunI: 0.55, hemiS: C_('#8aa0d0'), hemiG: C_('#6a7a9a'), hemiI: 0.95, fog: C_('#7f90b0'), fogN: 16, fogF: 70, night: 0.25, cloud: C_('#8a9ab8'), sunDisc: 0 };
PRESETS.dawn6 = { ...PRESETS.snowday, top: C_('#6a88b8'), hor: C_('#f2d6c0'), sun: C_('#ffd8b0'), sunI: 1.2, hemiS: C_('#c8d6f0'), hemiG: C_('#9aa8c0'), hemiI: 1.05, fog: C_('#c8d0e0'), fogN: 22, fogF: 95, night: 0.05, cloud: C_('#f0e0e0'), sunDisc: 0.3 };
PRESETS.lodge = { ...PRESETS.snowday, sunI: 0.9, hemiS: C_('#fff0dc'), hemiG: C_('#6a4a30'), hemiI: 1.0, fogN: 40, fogF: 160 };

const yard = buildYard(scene);
const LNG = [60, 0, 0], SKI = [80, 0, 0], RM4 = [100, 0, 0];
const lounge = buildLounge(scene, LNG);
const ski = buildSkiRoom(scene, SKI);
buildVaneRoom(scene, RM4);
const at = (base, x, z, y = 0) => [base[0] + x, base[1] + y, base[2] + z];
const PRESS = [-9, 0, 4];
const press = buildPress(scene, PRESS);
const xz = (p) => [p[0], p[2]];

// the Colonel's boots, at his feet, dripping; his cane against the chair. Kit's boots on the mat. Smoke from the chimney.
const colBoots = buildWetBoots(scene, at(LNG, -0.12, 1.98), Math.PI + 0.15, { snow: 1.5, puddle: 0.55 });
const colCane = buildCane(scene); colCane.position.set(...at(LNG, 0.2, 2.02)); colCane.rotation.set(deg(9), deg(-60), deg(-7));
const kitBoots = buildWetBoots(scene, at(SKI, -0.12, 2.45), Math.PI - 0.3, { col: '#4a3a5a', snow: 1.3, puddle: 0.48 });
const vStick = buildCane(scene, { silver: true }); vStick.matrixAutoUpdate = false;
const paper = buildNewspaper(scene); paper.matrixAutoUpdate = false;
const cup = buildCup(scene); cup.matrixAutoUpdate = false;
const scraper = buildScraper(scene); scraper.matrixAutoUpdate = false;
const smokeM = new THREE.MeshToonMaterial({ color: '#dfe4ea', transparent: true, opacity: 0.55 }); smokeM.userData.outlineParameters = { visible: false };
const SMOKE = Array.from({ length: 8 }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), smokeM); scene.add(m); return m; });
// Holmes's own prints as he walks away at the end
const H_END0 = [-1.0, 2.3], H_END1 = [-1.9, 9.5];
const hSteps = stepsAlong(scene, [H_END0, H_END1]);
const trailW = yard.trails[0], trailC = yard.trails[1];

// ------------------------------------------------------------------ cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
const glass = holmes.parts.magnifier; holmes.parts.pipe.visible = false;
addScarf(holmes, '#8a2a2a');

const berg = buildPerson({ name: 'berg', style: 'shirt', top: '#2f5a4a', top2: '#e8e2d0', pants: '#4a3a2a', skin: '#e8b896', hair: '#9a9a96', hairStyle: 'short', mustache: true, belly: 1.2, h: 0.98, shoes: '#3a2a20', browColor: '#7a7a76' });
scene.add(berg.root);
const hart = buildPerson({ name: 'hart', style: 'suit', top: '#7a6a4a', pants: '#5a4a34', tie: '#5a2028', skin: '#eab896', hair: '#f0ece4', hairStyle: 'bald', mustache: true, belly: 1.15, h: 0.96, shoes: '#6a2a2a', browColor: '#d8d4cc' });
addLapRug(hart); scene.add(hart.root);
const kit = buildPerson({ name: 'kit', style: 'shirt', top: '#c8343c', top2: '#f4efe6', pants: '#2a3a5a', skin: '#f2c8a8', hair: '#e8c070', hairStyle: 'long', h: 0.93, shoes: '#d8d0c0', browColor: '#b8904a' });
addBeanie(kit, '#2f4f7a'); scene.add(kit.root);
const vane = buildPerson({ name: 'vane', style: 'suit', top: '#2a2c34', pants: '#24262c', tie: '#8a2030', skin: '#e2b08c', hair: '#1e1a18', hairStyle: 'short', h: 1.03, shoes: '#0c0c0e', browColor: '#1e1a18' });
addPocketSquare(vane); scene.add(vane.root);

Object.assign(berg.exprs, {
  bergN: { eye: [4.0, 5.0], brow: [16, 2, 16, 2], mouth: 'smile' },
  bergS: { eye: [5.2, 7.0], brow: [24, -3, 24, -3], mouth: 'open', sclera: true },
  colN: { eye: [3.6, 3.8], lid: 0.3, brow: [13, 6, 13, 6], mouth: 'flat' },
  colT: { eye: [3.6, 3.8], lid: 0.3, brow: [13, 6, 13, 6], mouth: 'open' },
  kitN: { eye: [4.2, 5.4], brow: [19, -1, 19, -1], mouth: 'smile' },
  kitT: { eye: [4.2, 5.4], brow: [19, -1, 19, -1], mouth: 'open' },
  vaneN: { eye: [4.0, 3.6], brow: [14, 8, 19, -2], mouth: 'smirk' },
  vaneT: { eye: [4.0, 3.6], brow: [14, 8, 19, -2], mouth: 'open' },
});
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
function place(obj, pos, rot = [0, 0, 0]) {
  _e.set(...rot); _q.setFromEuler(_e);
  obj.matrix.compose(_v.set(...pos), _q, _s.set(1, 1, 1)); obj.matrixWorldNeedsUpdate = true; obj.visible = true; obj.updateMatrixWorld(true);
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
const TWO = T('two') - 0.15;
const SNOW = T('snow') - 0.15, STOP = WT('snow', 'six');
const RULE = T('rule') - 0.15, STEP = WT('rule', 'step') - 0.05, LIFT = WT('rule', 'still') - 0.05;
const FOX = T('fox') - 0.15;
const BERGW = T('empty') - 0.15, SHOCK = WT('empty', 'eight') + 0.1, FRAME = WT('empty', 'frame') - 0.1;
const TRAILS = T('trails') - 0.15, TRAILC = WT('trails', 'one', 1) - 0.1;
const READ = T('read') - 0.15, KNEW = T('knew') - 0.12, LENS = WT('knew', 'will') - 0.15;
const S1 = T('hart') - 0.15, S1T = T('hart2') - 0.2;
const S2 = T('kit') - 0.15, S2T = T('kit2') - 0.2;
const S3 = T('vane') - 0.15, S3T = T('vane2') - 0.2;
const GRID = T('turn') - 0.15;
const CD0 = TE('turn') + 0.12, CD1 = CD0 + 8;
const PIN = T('pinned') - 0.08;
const END = T('follow') - 0.2, WALKE0 = END + 0.3, WALKE1 = DUR + 0.2;
const snowfall = (t) => t < SNOW ? 1 : 1 - ez(t, STOP - 1.2, STOP + 0.3);      // it stops at six

// ------------------------------------------------------------------ poses
const STAND = (pos, yaw, x = {}) => ({ pos, yaw, kneeL: 4, kneeR: 4, hipL: [-2, 0, 2], hipR: [-2, 0, -2], ...x });
const SIT = (pos, yaw, seat, x = {}) => ({ pos, yaw, seat, hipL: [-88, 0, 6], hipR: [-88, 0, -6], kneeL: 86, kneeR: 92, ankleL: -6, ankleR: -4, chest: [6, 0, 0], ...x });
const hangL = { sh: [-6, 0, 10], el: -20 }, hangR = { sh: [-6, 0, -10], el: -20 };

// Holmes: at the lounge window (hook); bent over a cane hole (read); up and smug (knew); walking away (end)
const H_HOOK = at(LNG, 1.55, 4.3);
const HI = 9;                                                     // the hole he studies
const HOLE = yard.holes[HI];
const TD = (() => { const a = yard.holes[HI - 1], b = yard.holes[HI + 1]; const L = Math.hypot(b[0] - a[0], b[2] - a[2]); return [(b[0] - a[0]) / L, (b[2] - a[2]) / L]; })();
const TN = [TD[1], -TD[0]];                                       // the cane side of the outbound trail
const H_READ = [HOLE[0] - TN[0] * 0.78 + TD[0] * 0.1, 0, HOLE[2] - TN[1] * 0.78 + TD[1] * 0.1];
const READ_YAW = yawTo(xz(H_READ), xz(HOLE));
const holmesSegs = [
  [-9, (t) => {
    const turn = ez(t, LENS0, LENS0 + 0.6, ease.cubicInOut);
    return STAND(H_HOOK, lerp(8, 172, turn), { expr: t > SMUG ? 'smug' : 'deducing', head: [lerp(-4, 0, turn), lerp(-20, 6, turn), 0], chest: breathe(t), armL: hangL, armR: { sh: [-10, 0, -8], el: -50 } });
  }],
  [TWO, () => STAND([0, 0, -40], 0, {}), 0],
  [READ, (t) => {
    const look = toRoot(holmes, [HOLE[0], 0.42, HOLE[2]], H_READ, READ_YAW);
    return SIT(H_READ, READ_YAW, 0.42, { expr: 'deducing', hipL: [-62, 0, 12], hipR: [-100, 0, -10], kneeL: 118, kneeR: 84, ankleL: 20, ankleR: 0,
      chest: [30, 0, 0], head: [18 + 2 * Math.sin(t * 1.3), 0, 0], armL: { ik: [look[0], look[1] + 0.06, look[2] - 0.08], pole: [0.8, -0.6, -0.2] }, armR: { ik: [-0.12, 0.62, 0.34], pole: [-0.8, -0.6, -0.2] } });
  }, 0],
  [KNEW, (t) => {
    const up = ez(t, KNEW, KNEW + 0.5, ease.cubicInOut), lens = ez(t, LENS, LENS + 0.4);
    const yaw = lerp(READ_YAW, yawTo(xz(H_READ), xz(KNEW_EYE)), up);
    return STAND([H_READ[0], lerp(-0.06, 0, up), H_READ[2]], yaw, { expr: t > LENS ? 'smug' : 'deducing', hipL: [lerp(-34, -2, up), 0, 2], hipR: [lerp(-30, -2, up), 0, -2], kneeL: lerp(30, 4, up), kneeR: lerp(26, 4, up),
      chest: [lerp(36, 2, up), 0, 0], head: [lerp(22, 0, up), lerp(0, -20, lens), 0], armL: { ik: [lerp(0.2, 0.14, up), lerp(0.7, 1.2, up), lerp(0.4, 0.32, up)], pole: [0.8, -0.6, -0.2] }, armR: hangR });
  }, 0],
  [S1, () => STAND([0, 0, -40], 0, {}), 0],
  [END, (t) => walk([H_END0, H_END1], WALKE0, WALKE1 + 2.8, { expr: 'smug', armL: hangL, armR: hangR })(t), 0],
];

// Mr. Berg: at the lounge window with his coffee; at "eight" the cup slips
const B_POS = at(LNG, 1.35, 4.45), B_YAW = 22;
const bergSegs = [[-9, () => STAND([0, 0, -50], 0, {})], [BERGW, (t) => {
  const s = ez(t, SHOCK, SHOCK + 0.25);
  return STAND(B_POS, B_YAW, { expr: t > SHOCK ? 'bergS' : 'bergN', head: [lerp(4, -4, s), lerp(0, -10, s), 0], chest: [lerp(2, -6, s), 0, 0],
    armR: { ik: [lerp(-0.12, -0.2, s), lerp(1.28, 1.12, s), lerp(0.26, 0.32, s)], pole: [-0.8, -0.6, -0.2] }, armL: { ik: [lerp(0.2, 0.06, s), lerp(0.92, 1.42, s), lerp(0.16, 0.2, s)], pole: [0.8, -0.6, -0.2] } });
}, 0]];
// Colonel Hart: in the armchair, the paper on his rug; he looks up to answer
const C_SEAT = at(LNG, -0.15, 2.48);
const hartSegs = [[-9, (t) => {
  const talk = talking(t, 'hart2');
  const up = ez(t, S1T - 0.2, S1T + 0.3);
  return SIT(C_SEAT, 180, 0.47, { expr: talk ? 'colT' : 'colN', head: [lerp(18, 2, up), -4, 0], chest: [lerp(10, 0, up) + breathe(t)[0], 0, 0],
    armR: { ik: [-0.16, 0.72, 0.36], pole: [-0.8, -0.4, -0.4] }, armL: { ik: [0.16, 0.72, 0.36], pole: [0.8, -0.4, -0.4] } });
}]];
// Kit: at the bench, the scraper in her right hand, turning to answer
const K_POS = at(SKI, 0.32, 2.85);
const kitSegs = [[-9, (t) => {
  const talk = talking(t, 'kit2');
  const turn = t > S2T - 0.3 ? 1 : 0;
  const scr = (1 - turn) * 0.04 * Math.sin(t * 7);
  return STAND(K_POS, lerp(150, 178, turn), { expr: talk ? 'kitT' : 'kitN', head: [lerp(26, 2, turn), lerp(30, 0, turn), 4], chest: [lerp(16, 2, turn), 0, 0],
    armR: { ik: [lerp(-0.12, -0.2, turn) + scr, lerp(0.96, 1.06, turn), lerp(0.42, 0.3, turn)], pole: [-0.8, -0.6, -0.3] }, armL: { ik: [lerp(0.16, 0.22, turn), lerp(0.94, 0.9, turn), lerp(0.42, 0.14, turn)], pole: [0.8, -0.6, -0.2] } });
}]];
// Mr. Vane: standing by the bed, the stick planted at his left side
const V_POS = at(RM4, -0.35, 2.0);
const vaneSegs = [[-9, (t) => {
  const talk = talking(t, 'vane2');
  return STAND(V_POS, 180, { expr: talk ? 'vaneT' : 'vaneN', head: [2, 4 * Math.sin(t * 0.6), -3], chest: breathe(t),
    armL: { ik: [0.3, 0.94, 0.08], pole: [0.8, -0.8, 0.2] }, armR: { ik: [-0.12, 1.02, 0.2], pole: [-0.8, -0.6, -0.2] } });
}]];

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const HL = [HOLE[0], 0, HOLE[2]];
const READ_EYE = add3(add3(HL, [TN[0], 0, TN[1]], 1.35), [TD[0], 0, TD[1]], -0.45); READ_EYE[1] = 1.3;
const READ_LOOK = [HL[0] * 0.5 + H_READ[0] * 0.5, 0.72, HL[2] * 0.5 + H_READ[2] * 0.5];
const KNEW_EYE = add3(add3(H_READ, [TN[0], 0, TN[1]], 1.7), [TD[0], 0, TD[1]], 0.5); KNEW_EYE[1] = 1.55;
const SHOTS = [
  // think you can beat Sherlock Holmes? the lounge window, frosted; he turns from it
  [-9, { eye: at(LNG, 0.95, 1.7, 1.55), look: at(LNG, 1.5, 4.3, 1.48), fov: 40, ap: 1.5 }, { eye: at(LNG, 1.08, 2.05, 1.56), look: at(LNG, 1.52, 4.3, 1.5), fov: 38, ap: 1.5 }],
  // the last case took one clue; this one takes two: the lodge before dawn, snowing
  [TWO, { eye: [-3.2, 1.7, 16.0], look: [-0.6, 2.8, 0], fov: 44, ap: 0 }, { eye: [-2.8, 1.75, 13.5], look: [-0.6, 2.9, 0], fov: 42, ap: 0 }],
  // snow fell all night, and stopped at six: the yard, untouched
  [SNOW, { eye: [-0.8, 3.1, 1.0], look: [1.8, 0.2, 10.5], fov: 52, ap: 0 }, { eye: [-0.6, 3.0, 1.7], look: [1.8, 0.2, 10.5], fov: 50, ap: 0 }],
  // every step since then is still in the snow: a boot, a print
  [RULE, { eye: add3(PRESS, [-0.75, 1.05, -0.95]), look: add3(PRESS, [0, 0.16, 0.08]), fov: 38, ap: 1.2 }, { eye: add3(PRESS, [-0.68, 0.98, -0.86]), look: add3(PRESS, [0, 0.14, 0.08]), fov: 36, ap: 1.2 }],
  // at seven, the Snow Fox in the cabin across the yard
  [FOX, { eye: [3.0, 1.5, 6.9], look: [3.15, 1.42, 13.3], fov: 30, ap: 0 }, { eye: [3.05, 1.5, 7.7], look: [3.15, 1.42, 13.3], fov: 28, ap: 0 }],
  // at eight: Mr. Berg at the window
  [BERGW, { eye: at(LNG, 2.55, 5.0, 1.62), look: at(LNG, 1.25, 4.2, 1.5), fov: 40, ap: 1.5 }, { eye: at(LNG, 2.5, 4.95, 1.6), look: at(LNG, 1.25, 4.2, 1.48), fov: 38, ap: 1.5 }],
  // the frame was empty: across the yard, from his window
  [FRAME, { eye: [3.15, 1.6, 0.5], look: [3.15, 1.42, 13.3], fov: 11, ap: 0 }, { eye: [3.15, 1.6, 0.9], look: [3.15, 1.42, 13.3], fov: 9.5, ap: 0 }],
  // two trails cross the yard: from the roof's edge
  [TRAILS, { eye: [-0.2, 9.6, -2.2], look: [-0.1, 0, 6.2], fov: 62, ap: 0 }, { eye: [-0.2, 9.3, -1.7], look: [-0.1, 0, 6.2], fov: 60, ap: 0 }],
  // one to the cabin, and back: low along it, the holes beside the prints
  [TRAILC, { eye: [0.75, 0.62, 2.0], look: [2.5, 0.0, 6.3], fov: 38, ap: 1.2 }, { eye: [0.95, 0.58, 2.5], look: [2.6, 0.0, 6.4], fov: 36, ap: 1.2 }],
  // Holmes read the tracks: the glass over a hole
  [READ, { eye: READ_EYE, look: READ_LOOK, fov: 46, ap: 1.5 }, { eye: add3(READ_EYE, [-TN[0], -0.02, -TN[1]], 0.15), look: READ_LOOK, fov: 44, ap: 1.5 }],
  // by the third answer, he knew. Will you?
  [KNEW, { eye: KNEW_EYE, look: add3(H_READ, [0, 1.4, 0]), fov: 38, ap: 2 }, { eye: add3(KNEW_EYE, [H_READ[0] - KNEW_EYE[0], 0, H_READ[2] - KNEW_EYE[2]], 0.12), look: add3(H_READ, [0, 1.45, 0]), fov: 35, ap: 2 }],
  // suspect 1: the fire
  [S1, { eye: at(LNG, 1.5, 0.3, 1.75), look: at(LNG, -0.5, 3.4, 0.95), fov: 50, ap: 0 }, { eye: at(LNG, 1.35, 0.5, 1.72), look: at(LNG, -0.5, 3.4, 0.95), fov: 48, ap: 0 }],
  [S1T, { eye: at(LNG, 0.0, -0.3, 1.3), look: at(LNG, -0.12, 2.4, 0.72), fov: 46, ap: 1.2 }, { eye: at(LNG, 0.0, -0.02, 1.28), look: at(LNG, -0.12, 2.4, 0.72), fov: 43, ap: 1.2 }],
  // suspect 2: the ski room
  [S2, { eye: at(SKI, 1.4, 0.1, 1.7), look: at(SKI, -0.2, 2.9, 0.95), fov: 52, ap: 0 }, { eye: at(SKI, 1.25, 0.3, 1.68), look: at(SKI, -0.2, 2.9, 0.95), fov: 50, ap: 0 }],
  [S2T, { eye: at(SKI, 0.08, -0.45, 1.05), look: at(SKI, 0.06, 2.7, 0.86), fov: 46, ap: 1.2 }, { eye: at(SKI, 0.08, -0.15, 1.03), look: at(SKI, 0.06, 2.7, 0.86), fov: 43, ap: 1.2 }],
  // suspect 3: room 4
  [S3, { eye: at(RM4, 0.95, -0.2, 1.72), look: at(RM4, -0.15, 2.3, 1.0), fov: 54, ap: 0 }, { eye: at(RM4, 0.85, 0.0, 1.7), look: at(RM4, -0.15, 2.3, 1.0), fov: 52, ap: 0 }],
  [S3T, { eye: at(RM4, -0.42, -1.25, 1.2), look: at(RM4, -0.42, 2.0, 1.08), fov: 46, ap: 1.2 }, { eye: at(RM4, -0.42, -0.95, 1.19), look: at(RM4, -0.42, 2.0, 1.08), fov: 43, ap: 1.2 }],
  // the grid (the main camera rests; the panels have their own)
  [GRID, { eye: [0, 1.6, -30], look: [0, 1.6, -20], fov: 40 }, { eye: [0, 1.6, -30], look: [0, 1.6, -20], fov: 40 }],
  // tomorrow's case is harder: Holmes walks out across the snow, leaving his own prints
  [END, { eye: [-0.6, 1.9, 0.9], look: [-1.7, 0.25, 8.5], fov: 46, ap: 0 }, { eye: [-0.62, 1.95, 1.15], look: [-1.8, 0.2, 9.0], fov: 44, ap: 0 }],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A, B], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B, ease: S_ });
});
const rig = new Rig(camKeys, { hand: [[-3, 0.0012], [DUR + 3, 0.0012]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.02, 600);
const inGrid = (t) => t >= GRID && t < END;
const EXTERIOR = (t) => (t >= TWO && t < BERGW) || (t >= FRAME && t < S1) || t >= END;

// the three panels: tall columns, each framed head to feet, so the stick and the boots are always in shot
const PANEL_FOV = 30;
const PANELS = [
  { name: 'COLONEL HART', a: { eye: at(LNG, -0.07, -2.1, 0.74), look: at(LNG, -0.07, 2.3, 0.64) }, b: { eye: at(LNG, -0.07, -1.95, 0.74), look: at(LNG, -0.07, 2.3, 0.64) }, focus: at(LNG, 0.0, 2.2, 0.6) },
  { name: 'KIT', a: { eye: at(SKI, 0.11, -1.9, 0.92), look: at(SKI, 0.11, 2.7, 0.86) }, b: { eye: at(SKI, 0.11, -1.75, 0.92), look: at(SKI, 0.11, 2.7, 0.86) }, focus: at(SKI, 0.1, 2.7, 0.8) },
  { name: 'MR. VANE', a: { eye: at(RM4, -0.45, -2.0, 0.98), look: at(RM4, -0.45, 2.0, 0.93) }, b: { eye: at(RM4, -0.45, -1.85, 0.98), look: at(RM4, -0.45, 2.0, 0.93) }, focus: at(RM4, -0.4, 2.0, 0.9) },
];

// ------------------------------------------------------------------ light & grade
const G = {
  snow: { bloom: 0.3, thr: 1.0, expo: 1.04, sat: 1.0, con: 1.06, vig: 0.28, lift: [0.01, 0.014, 0.03], gain: [0.96, 1.0, 1.06], fade: 0, fadeCol: [1, 1, 1] },
  predawn: { bloom: 0.42, thr: 0.9, expo: 1.08, sat: 0.95, con: 1.06, vig: 0.4, lift: [0.0, 0.01, 0.04], gain: [0.86, 0.95, 1.14], fade: 0, fadeCol: [1, 1, 1] },
  lodge: { bloom: 0.42, thr: 0.95, expo: 1.06, sat: 1.04, con: 1.06, vig: 0.36, lift: [0.012, 0.006, 0.0], gain: [1.06, 1.0, 0.9], fade: 0, fadeCol: [1, 1, 1] },
};
function gradeFor(t) {
  if (inGrid(t)) return G.lodge;
  let g = EXTERIOR(t) ? (t < SNOW ? G.predawn : G.snow) : G.lodge;
  if (t < 0.45) g = { ...g, fade: 1 - ez(t, 0, 0.45) };                                   // up from the white the film ends on
  if (t >= END) g = { ...g, fade: ez(t, DUR - 1.1, DUR - 0.05) };
  return g;
}
const presetFor = (t, panel) => panel >= 0 ? 'lodge' : !EXTERIOR(t) ? 'lodge' : t < SNOW ? 'predawn' : t < RULE ? 'dawn6' : 'snowday';

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t, panel = -1) {
  // ---- characters
  poseSeq(holmes, t, holmesSegs);
  poseSeq(berg, t, bergSegs); poseSeq(hart, t, hartSegs); poseSeq(kit, t, kitSegs); poseSeq(vane, t, vaneSegs);
  glass.visible = t >= READ && t < S1;
  // the Colonel's paper on his lap; Kit's scraper; Mr. Vane's stick, tip on the floor
  attach(paper, hart.parts.pelvis, [0, 0.135, 0.26], [0, 0, 0]);
  attach(scraper, kit.parts.armR.hand, [0, -0.08, 0.03], [deg(-20), 0, 0]);
  vane.parts.armL.hand.updateMatrixWorld(true);
  const hp = wpos(vane.parts.armL.hand, [0, -0.04, 0]);
  place(vStick, [hp[0], hp[1] - 0.9, hp[2]], [0, 0, 0]);
  // the cup: in Berg's hand, then falling to the floor
  const fall = t - (SHOCK + 0.05);
  if (fall < 0) attach(cup, berg.parts.armR.hand, [0, -0.07, 0.05], [0, 0, 0]);
  else {
    const p0 = cupFrom ?? wpos(berg.parts.armR.hand);
    const y = Math.max(0.05, p0[1] - 4.9 * fall * fall);
    const landed = y <= 0.05;
    place(cup, [p0[0] + 0.25 * Math.min(fall, 0.45), y, p0[2] - 0.1 * Math.min(fall, 0.45)], [landed ? deg(80) : fall * 6, 0, landed ? 0.4 : fall * 3]);
  }
  // ---- the world
  lounge.fire.set(t);
  trailW.g.visible = t >= FOX;                                                 // nothing in the snow before six; Kit's at half six
  trailC.g.visible = t >= BERGW;                                               // the thief's, between seven and eight
  yard.fox.visible = t < BERGW; yard.cut.visible = t >= BERGW;
  // the boot: down into fresh snow, then up, leaving the print
  const dn = ez(t, STEP - 0.3, STEP, ease.cubicIn), upk = ez(t, LIFT, LIFT + 0.4, ease.cubicInOut);
  press.boot.position.set(0, 0.3 * (1 - dn) + 0.45 * upk, -0.02 - 0.15 * upk);
  press.boot.rotation.x = deg(-12) * upk;
  press.boot.visible = t >= RULE && t < FOX;
  press.print.material.opacity = t > STEP ? 1 : 0;
  press.print.visible = t >= STEP;
  // Holmes's prints, made as he walks
  const hd = t >= END ? holmesSegs[5][1](t)._d ?? 0 : -1;
  hSteps.forEach((s) => { s.m.visible = t >= END && s.d < hd + 0.15; });
  // chimney smoke: puffs rising and swelling, a pure function of time
  SMOKE.forEach((m, i) => {
    const u = ((t * 0.22 + i / SMOKE.length) % 1);
    m.position.set(yard.chimneyTop[0] + 0.8 * u + 0.15 * Math.sin(t + i), yard.chimneyTop[1] + 2.4 * u, yard.chimneyTop[2] + 0.3 * u);
    m.scale.setScalar(0.25 + 0.6 * u); m.visible = EXTERIOR(t);
  });
  smokeM.opacity = 0.5;
  // ---- camera
  let cs;
  if (panel >= 0) {
    const P = PANELS[panel], u = ramp(t, GRID, END);
    const eye = P.a.eye.map((x, i) => lerp(x, P.b.eye[i], u)), look = P.a.look.map((x, i) => lerp(x, P.b.look[i], u));
    setCam(eye, look, PANEL_FOV);
    cs = { eye, look, fov: PANEL_FOV, dist: Math.hypot(...sub3(look, eye)), focus: Math.hypot(...sub3(P.focus, eye)), ap: 1.0 };
  } else {
    cs = rig.at(t);
    setCam(cs.eye, cs.look, cs.fov);
  }
  // ---- light
  const pre = presetFor(t, panel);
  env.update(t, [[-1e6, pre], [1e6, pre]], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.5, 16), sunDir: [0.62, 0.5, -0.5] });
  prac.begin();
  const fl = 1 + 0.12 * Math.sin(t * 9) + 0.08 * Math.sin(t * 23);
  prac.put(lounge.FIRE, '#ff9a40', 1.6 * fl, 6, 1.2);
  prac.put(add3(lounge.WIN, [0, 0, -0.5]), '#dfeaff', 1.0, 4.5, 1.2);
  prac.put([3.15, 1.9, 12.8], '#ffd8a0', 1.1, 4, 1.2);                       // the cabin's picture light
  prac.put(at(SKI, -1.3, 3.2, 1.7), '#e6efff', 0.8, 4.5, 1.2);
  prac.put(at(RM4, -0.7, 3.2, 1.7), '#e6efff', 0.8, 4.5, 1.2);
  prac.end();
  setRim(camera, [0.3, 0.6, 0.75], EXTERIOR(t) ? '#e6efff' : '#ffcf8a', 0.5);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
}
let cupFrom = null;
{ const t0 = SHOCK + 0.05 - 1e-3; poseSeq(berg, t0, bergSegs); cupFrom = wpos(berg.parts.armR.hand, [0, -0.07, 0.05]); }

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
const BAND_W = Math.round(H * PW / PH);                       // the slice of a full render a panel shows
const panelX = (i) => PX + i * (PW + PGAP);

// ---- type
const Y = '#ffd23f', NAVY = '#132433';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const BEATS = [
  [-9, 'THE SNOW FOX', 'beat holmes?', 'holmes?'],
  [TWO, 'THE SNOW FOX', 'this one takes two', 'two'],
  [SNOW, 'THE PINE LODGE · 6:00 AM', 'the snow stops', 'stops'],
  [RULE, 'THE PINE LODGE · 6:00 AM', 'every step shows', 'shows'],
  [FOX, 'THE CABIN · 7:00 AM', 'the snow fox', 'fox'],
  [BERGW, 'THE LOUNGE · 8:00 AM', 'the frame is empty', 'empty'],
  [TRAILS, 'THE YARD · 8:05 AM', 'two trails', 'trails'],
  [READ, 'THE YARD · 8:10 AM', 'holmes reads the snow', 'reads'],
  [KNEW, 'THE YARD · 8:10 AM', 'he knew. will you?', 'you?'],
  [S1, 'SUSPECT 1 · THE FIRE', 'with this leg', 'leg'],
  [S2, 'SUSPECT 2 · THE SKI ROOM', 'firewood at half six', 'firewood'],
  [S3, 'SUSPECT 3 · ROOM 4', 'packing since six', 'packing'],
  [GRID, 'TWO CLUES. ONE THIEF.', 'who took it?', 'took'],
  [CD0, 'COLONEL, KIT OR VANE?', null, null],
  [CD1, 'COLONEL, KIT OR VANE?', 'drop a name', 'name'],
  [END, 'A NEW CASE EVERY DAY', 'it gets harder', 'harder'],
];
function drawTop(t) {
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [t0, sub, head, hot] = BEATS[i];
  if (!inGrid(t)) {
    const gr = g.createLinearGradient(0, 0, 0, H * 0.24);
    gr.addColorStop(0, 'rgba(8,14,24,0.78)'); gr.addColorStop(0.6, 'rgba(8,14,24,0.4)'); gr.addColorStop(1, 'rgba(8,14,24,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.24);
  }
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = Y; g.font = font(700, 30); spaced('BEAT HOLMES  ·  CASE 03', W / 2, H * 0.04, 5);
  g.fillStyle = 'rgba(255,255,255,0.86)'; g.font = font(600, 25); spaced(sub, W / 2, H * 0.064, 4);
  if (head) {
    const pop = Math.min(spring(t, t0, { freq: 3.2, damp: 0.55 }), 1.08);
    g.translate(W / 2, H * 0.112); g.scale(pop, pop);
    g.font = font(800, 84);
    const words = head.split(' ');
    // sentence case: capital at the start of each sentence, and on names (Holmes, the Snow Fox)
    const shown = words.map((w, k) => { const b = w.replace(/[^a-z']/g, ''); const cap = k === 0 || /[.?!]$/.test(words[k - 1]) || /^(holmes|sherlock)$/.test(b) || (/snow fox/.test(head) && /^(snow|fox)$/.test(b)); return cap ? w.charAt(0).toUpperCase() + w.slice(1) : w; });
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
const HOT = /^(beat|holmes|one|two|snow|six|step|still|seven|fox|cabin|eight|empty|trails|woodpile|back|tracks|three|knew|hart|fire|leg|kit|firewood|skis|vane|packing|outside|thief|turn|took|name|right|wrong|everyone|pinned|peeking|score|harder)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', pine: 'Pine', lodge: 'Lodge', snow: 'snow', fox: 'fox', colonel: 'Colonel', hart: 'Hart', kit: 'Kit', vane: 'Vane', mr: 'Mr', i: 'I', "i've": "I've", "i'm": "I'm", "don't": "don't", "haven't": "haven't", "tomorrow's": "tomorrow's" };
const CAPS = { snow: 'Snow', fox: 'Fox' };          // "the Snow Fox", the painting's name
const ABBR = /^(mr|mrs)\.$/i;
const lines = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ t: w.t, raw: w.w.replace(/["“”]/g, '') }));
  let cur = [];
  const flush = () => { if (cur.length) lines.push({ words: cur, chunkEnd: c.end }); cur = []; };
  ws.forEach((w) => {
    cur.push(w);
    const len = cur.map((x) => x.raw).join(' ').length;
    const nx = ws[ws.indexOf(w) + 1];
    if (nx && /^snow$/i.test(w.raw) && /^fox/i.test(nx.raw)) return;          // keep "Snow Fox" on one line
    if ((/[.,:?!]$/.test(w.raw) && !ABBR.test(w.raw)) || cur.length >= 4 || len > 17) flush();
  });
  flush();
}
lines.forEach((l) => { l.t0 = l.words[0].t; });
lines.forEach((l, i) => { const nx = lines[i + 1]; l.t1 = nx ? Math.min(nx.t0, l.chunkEnd + 0.4) : l.chunkEnd + 0.6; });
const disp = (raw, prev, next) => {
  const b = raw.toLowerCase().replace(/[.,:?!]+$/, '');
  let p = PROPER[b];
  // "Snow Fox" is a name; "the snow" is not
  if ((b === 'snow' && next && next.toLowerCase().startsWith('fox')) || (b === 'fox' && prev && prev.toLowerCase() === 'snow')) p = CAPS[b];
  return (p ?? b) + raw.slice(b.length).replace(/[^.,:?!]/g, '');
};
const bare = (raw) => raw.toLowerCase().replace(/[^a-z']/g, '').replace(/'s$/, '');
function drawCaption(t) {
  const L = lines.find((x) => t >= x.t0 - 0.02 && t < x.t1);
  if (!L) return;
  const y = inGrid(t) ? H * 0.845 : H * 0.8;
  g.save(); g.font = font(800, 66); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const texts = L.words.map((w, k) => disp(w.raw, L.words[k - 1]?.raw, L.words[k + 1]?.raw));
  if (texts[0]) texts[0] = texts[0].charAt(0).toUpperCase() + texts[0].slice(1);   // every caption line starts with a capital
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

// name tags over heads, in their own shots
const TAGS = [
  { c: berg, name: 'MR. BERG', t0: BERGW + 0.25, t1: FRAME },
  { c: hart, name: 'COLONEL HART', t0: S1 + 0.25, t1: S2 },
  { c: kit, name: 'KIT', t0: S2 + 0.25, t1: S3 },
  { c: vane, name: 'MR. VANE', t0: S3 + 0.25, t1: GRID },
];
const _p = new THREE.Vector3();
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
  for (const T_ of TAGS) {
    if (t < T_.t0 || t >= T_.t1) continue;
    _p.set(...headOf(T_.c, 0.42)).project(camera);
    if (_p.z > 1) continue;
    const x = clamp((_p.x + 1) * W / 2, W * 0.24, W * 0.76), y = clamp((1 - _p.y) * H / 2, H * 0.2, H * 0.7);
    tagBox(T_.name, x, y, Math.min(spring(t, T_.t0, { freq: 3, damp: 0.5 }), 1.1));
  }
}

// falling snow before six: round flakes drifting down, a pure function of time
const FLAKES = Array.from({ length: 220 }, (_, i) => { const h = (k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; return { x: h(1), y: h(2), v: 0.05 + 0.06 * h(3), r: 2 + 4 * h(4), a: 0.5 + 0.45 * h(5), ph: h(6) * 6.28, near: h(7) < 0.12 }; });
function flakes(t, k) {
  if (k <= 0.01) return;
  g.save();
  for (const [i, d] of FLAKES.entries()) {
    if (i / FLAKES.length > k) continue;
    const sp = d.v * (d.near ? 1.8 : 1);
    const y = ((d.y + t * sp) % 1.1) - 0.05, x = d.x + 0.012 * Math.sin(t * 1.3 + d.ph);
    g.fillStyle = `rgba(255,255,255,${d.a})`;
    g.beginPath(); g.arc(x * W, y * H, d.r * (d.near ? 2.2 : 1) * SCALE, 0, 7); g.fill();
  }
  g.restore();
}

// the grid: background, three columns rising in, labels, the countdown ring, the pinned banner
function gridBg() {
  g.fillStyle = NAVY; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.07; g.fillStyle = '#ffffff';
  for (const d of FLAKES) { g.beginPath(); g.arc(d.x * W, d.y * H, d.r * 1.4 * SCALE, 0, 7); g.fill(); }
  g.restore();
}
function drawPanel(i, t) {
  const slide = ease.cubicOut(ramp(t, GRID + i * 0.12, GRID + i * 0.12 + 0.45));
  const x = panelX(i), y = PY0 + (1 - slide) * H;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 24 * SCALE; g.shadowOffsetY = 8 * SCALE;
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - 6 * SCALE, y - 6 * SCALE, PW + 12 * SCALE, PH + 12 * SCALE, 24 * SCALE); g.fill();
  g.shadowColor = 'transparent';
  g.beginPath(); g.roundRect(x, y, PW, PH, 18 * SCALE); g.clip();
  g.drawImage(renderer.domElement, (W - BAND_W) / 2, 0, BAND_W, H, x, y, PW, PH);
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
function drawPinned(t) {
  if (t < PIN || t >= END) return;
  const k = Math.min(spring(t, PIN, { freq: 3, damp: 0.5 }), 1.1);
  g.save(); g.translate(W / 2, PY0 + PH - 10 * SCALE); g.scale(k, k);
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
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, wpos(cup), wpos(press.boot)];
    for (const c of [holmes, berg, hart, kit, vane]) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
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
  if (EXTERIOR(t) && t < RULE) flakes(t, snowfall(t));
  drawTags(t); drawTop(t); drawCaption(t);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 8); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { holmes: r(wpos(holmes.root)), eye: r(camera.position.toArray()) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
  cues: { LENS0, SMUG, TWO, SNOW, STOP, RULE, STEP, LIFT, FOX, BERGW, SHOCK, FRAME, TRAILS, TRAILC, READ, KNEW, LENS, S1, S1T, S2, S2T, S3, S3T, GRID, CD0, CD1, PIN, END, WALKE0, DUR, CUTS },
};
window.__dbg = { hSteps, holmesSegs, lines, seek, holmes, berg, hart, kit, vane, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, yard };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
