// BEAT HOLMES, case 06: The Clock Shop.
// Every frame is seek(t), a pure function of time. Noon at Thorne's clock shop, in the rain. Mr. Thorne, very tall,
// locks the gold watch in its glass case and hangs the key on a nail high above the counter: no stool, no ladder.
// Forty clocks strike twelve; for a full minute nobody hears a thing. Then the case is open, the key in its lock, the
// watch gone, the door bolted. Two clues: only a tall person reaches the nail (Hale or Pike), and fresh rain sits on
// the glass under it (Dove or Pike). Only Mr. Pike is both. The video never says so: it stops on a lineup grid with
// a gold line at the nail's height.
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
import { addFlatCap } from '../s2e4/lib/sets4.js';
import { buildKey } from '../s2e5/lib/sets5.js';
import { buildShop, buildCase, buildWatch, buildDrops, buildPuddle, buildUmbrella, buildPipe, buildStreet, buildYard, buildRain,
  addHatDove, addCaptainCap, addWhiskers, addLoupeChain, addApronT, addSoaked, NAIL, CLOCKS, PENDS, CUCKOOS, HAMMERS, WATER } from './lib/sets6.js';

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
PRESETS.shop = { ...PRESETS.day, top: C_('#2a2a30'), hor: C_('#3a3a40'), sun: C_('#e8eef4'), sunI: 0.3, hemiS: C_('#fff0d8'), hemiG: C_('#6a4a30'), hemiI: 1.35, fog: C_('#3a3632'), fogN: 40, fogF: 160, night: 0.6, sunDisc: 0 };
PRESETS.rain = { ...PRESETS.overcast, top: C_('#6a7684'), hor: C_('#a8b2bc'), sunI: 0.7, hemiI: 1.3, fog: C_('#9aa4ae'), fogN: 8, fogF: 60 };
PRESETS.clear = { ...PRESETS.overcast, top: C_('#7a9ab8'), hor: C_('#d8dee2'), sun: C_('#fff4e0'), sunI: 1.4, hemiI: 1.35, fog: C_('#c8d0d6'), fogN: 14, fogF: 90 };

const SHOP = [0, 0, 0];
const shop = buildShop(scene, SHOP);
buildStreet(scene, SHOP);
buildYard(scene, SHOP);
const streetRain = buildRain(scene, { w: 16, d: 7, h: 6, n: 2200, seed: 5, clip: [[[0, 0, -1], -0.2]] });       // keep z <= -0.2: never inside the shop
const yardRain = buildRain(scene, { w: 3.6, d: 3.8, h: 4, n: 520, seed: 9, clip: [[[-1, 0, 0], -3.1]] });      // x <= -3.1
const at = (base, x, z, y = 0) => [base[0] + x, base[1] + y, base[2] + z];

// props
const glassCase = buildCase(scene); const CASE_AT = [-0.45, 0.98, 4.8];
glassCase.g.position.set(...CASE_AT);
const watch = buildWatch(scene); watch.matrixAutoUpdate = false;
const key = buildKey(scene); key.matrixAutoUpdate = false;
const umbrella = buildUmbrella(scene); umbrella.g.matrixAutoUpdate = false;
const pipe = buildPipe(scene); pipe.matrixAutoUpdate = false;
// the fresh drops on the glass, right under the nail; and a few on the open lid
const drops = buildDrops(scene, [[-0.03, 4.72, 1.3], [0.04, 4.78, 1.0], [0.09, 4.7, 1.2], [-0.08, 4.83, 0.9], [0.0, 4.88, 1.1], [0.12, 4.86, 0.8], [-0.12, 4.74, 0.9], [0.06, 4.93, 0.9], [-0.05, 4.95, 0.7], [0.15, 4.76, 0.7], [-0.15, 4.9, 0.8], [0.02, 4.67, 0.8], [0.1, 4.95, 0.6], [-0.02, 4.81, 0.8]]);
drops.position.set(0, 0.985, 0);
const lidDrops = buildDrops(glassCase.lidHinge.children[0], [[-0.08, -0.04, 1.1], [0.06, 0.02, 0.9], [0.12, -0.08, 1.2], [-0.02, 0.07, 0.8]]);
lidDrops.position.y = 0.006;
const puddles = { dove: buildPuddle(scene, 0.32, 0.24), pike: buildPuddle(scene, 0.42, 0.3), holmes: buildPuddle(scene, 0.3, 0.2) };
// drips: little falling beads from a wet hat brim and sleeves
const DRIP_G = new THREE.SphereGeometry(1, 10, 8);
function makeDrips(n) { return Array.from({ length: n }, () => { const m = new THREE.Mesh(DRIP_G, WATER); m.userData.outlineParameters = { visible: false }; m.scale.set(0.007, 0.014, 0.007); scene.add(m); return m; }); }
const drips = { dove: makeDrips(6), pike: makeDrips(8), umb: makeDrips(5) };

// ------------------------------------------------------------------ cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
holmes.parts.pipe.visible = false; holmes.parts.magnifier.visible = false;
const thorne = buildPerson({ name: 'thorne', style: 'shirt', top: '#4a3a2e', top2: '#f4f0e6', pants: '#3a3430', skin: '#eec4a2', hair: '#d8d4cc', hairStyle: 'short', glasses: true, h: 1.15, shoes: '#2a2018', browColor: '#b8b4ac' });
addApronT(thorne); scene.add(thorne.root);
const dove = buildPerson({ name: 'dove', style: 'coat', coat: '#5a3a5a', top: '#5a3a5a', pants: '#4a2e4a', skin: '#f2c8a8', hair: '#9a9490', hairStyle: 'bun', h: 0.72, belly: 1.18, shoes: '#2a1a22', browColor: '#8a8480' });
addHatDove(dove, '#4a2a4a'); addSoaked(dove, '#3e2440'); scene.add(dove.root);
const hale = buildPerson({ name: 'hale', style: 'coat', coat: '#24344a', top: '#24344a', pants: '#1e2a3a', skin: '#e2b08c', hair: '#c8c4bc', hairStyle: 'short', mustache: true, h: 1.1, shoes: '#1a1614', browColor: '#b8b4ac', belt: '#1a1a1a' });
addCaptainCap(hale); addWhiskers(hale); addLoupeChain(hale); scene.add(hale.root);
const pike = buildPerson({ name: 'pike', style: 'coat', coat: '#4a4a32', top: '#4a4a32', pants: '#33331f', skin: '#e8b896', hair: '#3a2a20', hairStyle: 'short', h: 1.1, belly: 0.85, shoes: '#1a1614', browColor: '#3a2a20' });
addFlatCap(pike, '#3a3a2a'); addSoaked(pike, '#2e2e1c'); scene.add(pike.root);

Object.assign(thorne.exprs, {
  thN: { eye: [3.8, 4.4], brow: [15, 2, 15, 2], mouth: 'flat' },
  thProud: { eye: [3.8, 4.0], lid: 0.2, brow: [17, 0, 17, 0], mouth: 'smirk' },
  doveN: { eye: [4.4, 5.4], brow: [18, -3, 18, -3], mouth: 'smile' },
  doveT: { eye: [4.4, 5.4], brow: [20, -4, 20, -4], mouth: 'open' },
  doveUp: { eye: [4.8, 6.0], brow: [22, -2, 22, -2], mouth: 'o', sclera: true },
  haleN: { eye: [3.8, 4.0], lid: 0.3, brow: [14, 6, 14, 6], mouth: 'flat' },
  haleT: { eye: [3.8, 4.0], lid: 0.25, brow: [15, 5, 15, 5], mouth: 'open' },
  haleProud: { eye: [3.8, 4.0], lid: 0.35, brow: [18, 2, 18, 2], mouth: 'smirk' },
  pikeN: { eye: [3.8, 4.2], lid: 0.3, brow: [14, 3, 14, 3], mouth: 'flat' },
  pikeT: { eye: [3.8, 4.2], lid: 0.25, brow: [15, 2, 15, 2], mouth: 'open' },
  look: { eye: [4.6, 6.0], brow: [21, -2, 21, -2], mouth: 'open', sclera: true },
});
for (const c of [dove, hale, pike]) Object.assign(c.exprs, thorne.exprs);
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
const TWO = T('two') - 0.15;
const SHOPT = T('shop') - 0.15;
const KEY1 = T('key') - 0.15, INTO = WT('key', 'gold') + 0.1, SHUT = WT('key', 'in') + 0.05, TURN = WT('key', 'case') - 0.05;
const KEY2 = WT('key', 'he') - 0.15, HANG = WT('key', 'nail') + 0.05, SHRUG = WT('key', 'no') - 0.1;
const NOON1 = T('noon') - 0.15, NOON2 = WT('noon', 'strike') - 0.05, NOON3 = WT('noon', 'full') - 0.1;
const STRIKE0 = WT('noon', 'forty') - 0.05, STRIKE1 = T('gone') - 0.5;
const GONE = T('gone') - 0.35, GONE2 = WT('gone', 'the', 3) - 0.1;
const THREE0 = T('three') - 0.15, THREE2 = WT('three', 'three') - 0.12;
const LOOK1 = T('looks') - 0.15, LOOK2 = WT('looks', 'he') - 0.12, LOOK3 = WT('looks', 'then') - 0.1;
const KNEW = T('knew') - 0.12, LENS = WT('knew', 'will') - 0.15;
const S1 = T('dove') - 0.15, S1T = T('dove2') - 0.2;
const S2 = T('hale') - 0.15, S2T = T('hale2') - 0.2;
const S3 = T('pike') - 0.15, S3T = T('pike2') - 0.2;
const GRID = T('turn') - 0.15;
const CD0 = TE('turn') + 0.12, CD1 = CD0 + 8;
const PIN = T('pinned') - 0.08;
const END = T('follow') - 0.2, WALKE0 = END + 0.2, WALKE1 = DUR + 0.2;
const AWAY = [0, -60, 0];
const THEFT = (t) => t >= STRIKE1 - 0.2;       // after the noon chimes: case open, key in lock, watch gone, drops
const RAINING = (t) => t < END + 0.6;

// ------------------------------------------------------------------ poses
const STAND = (pos, yaw, x = {}) => ({ pos, yaw, kneeL: 4, kneeR: 4, hipL: [-2, 0, 2], hipR: [-2, 0, -2], ...x });
const hangL = { sh: [-6, 0, 10], el: -20 }, hangR = { sh: [-6, 0, -10], el: -20 };
const behindL = { ik: [0.06, 0.86, -0.2], pole: [0.8, -0.2, 0.6] }, behindR = { ik: [-0.06, 0.86, -0.2], pole: [-0.8, -0.2, 0.6] };
const HIDEP = () => STAND(AWAY, 0, {});
// the lineup: every suspect stands on the same spot in front of the counter, under the nail, facing the camera
const LINE_POS = [0, 0, 4.36];

// Holmes: under the umbrella outside the window (hook, two clues); in at the door, shaking the umbrella; at the
// counter to the lens; out along the wet street at the end
const H_HOOK = [1.4, 0, -1.0];
const H_IN0 = [-1.6, -0.7], H_IN1 = [-1.45, 0.95];
const H_KNEW = [0.3, 0, 3.45];
const H_END0 = [-1.5, -0.6], H_END1 = [-9.0, -1.4];
const umbOpen = { armR: { ik: [-0.1, 1.42, 0.2], pole: [-0.8, -0.6, -0.2] } };
const holmesSegs = [
  [-9, (t) => {
    const look = ez(t, LENS0, LENS0 + 0.7, ease.cubicInOut);
    return STAND(H_HOOK, 180, { expr: t > SMUG ? 'smug' : 'deducing', head: [lerp(-8, 2, look), lerp(-30, 0, look), 0], chest: breathe(t, 0.6), armL: hangL, ...umbOpen });
  }],
  [SHOPT, HIDEP, 0],
  [LOOK1, (t) => {
    const P = walk([H_IN0, H_IN1], LOOK1 + 0.05, LOOK1 + 1.15, {}, { endYaw: 150 })(t);
    const sh = ez(t, LOOK1 + 0.9, LOOK1 + 1.1);
    const shake = sh > 0 ? 0.05 * Math.sin((t - LOOK1) * 26) * (1 - ez(t, LOOK2 - 0.3, LOOK2)) : 0;
    return { ...P, expr: 'deducing', armL: hangL, armR: { ik: [-0.22, 0.9 + shake, 0.3], pole: [-0.8, -0.6, -0.2] } };
  }, 0],
  [LOOK2, HIDEP, 0],
  [KNEW, (t) => {
    const lens = ez(t, LENS, LENS + 0.5);
    return STAND(H_KNEW, 180, { expr: t > LENS ? 'smug' : 'deducing', head: [lerp(-14, 0, lens), lerp(30, 0, lens), 0], chest: breathe(t, 0.6), armL: hangL, armR: { ik: [-0.2, 0.86, 0.12], pole: [-0.8, -0.6, -0.2] } });
  }, 0],
  [S1, HIDEP, 0],
  [END, (t) => walk([H_END0, H_END1], WALKE0, WALKE1 + 2.6, { expr: 'smug', armL: hangL, ...umbOpen })(t), 0],
];

// Mr. Thorne: at the counter, the watch into the case, the lid, the key turned; on his toes to hang the key; shrug.
// Back at the counter to find it gone.
const TH_C = [-0.13, 0, 4.22];
const TH_NAIL = [-0.1, 0, 4.42];
const thorneSegs = [
  [-9, HIDEP],
  [SHOPT, (t) => STAND(TH_C, 0, { expr: 'thN', head: [14, 0, 0], chest: [8, 0, 0], armL: { ik: [0.18, 0.98, 0.4], pole: [0.8, -0.6, -0.2] }, armR: { ik: [-0.14, 0.98, 0.42], pole: [-0.8, -0.6, -0.2] } }), 0],
  [KEY1, (t) => {
    const into = ez(t, INTO - 0.5, INTO + 0.1, ease.cubicInOut), lid = ez(t, SHUT - 0.3, SHUT + 0.2), turn = ez(t, TURN - 0.25, TURN + 0.1);
    const bed = add3(CASE_AT, [0.02, 0.12, 0]), lidFront = add3(CASE_AT, [0.06, 0.21, 0.15]), lock = add3(CASE_AT, [0.03, 0.18, 0.2]);
    const r0 = add3(bed, [0.12, 0.2, -0.22]);
    const lidUp = add3(CASE_AT, [0.06, 0.42, -0.02]);
    let tR = r0.map((x, i) => lerp(x, lidUp[i], into));
    if (lid > 0) tR = tR.map((x, i) => lerp(x, lidFront[i] + 0.03 * (i === 1), lid));
    if (turn > 0) tR = tR.map((x, i) => lerp(x, lock[i], turn));
    return STAND(TH_C, 0, { expr: 'thN', head: [30, 0, 0], chest: [16, 0, 0], armR: { ik: toRoot(thorne, tR, TH_C, 0), pole: [-0.8, -0.6, -0.2] }, armL: { ik: [0.2, 0.98, 0.36], pole: [0.8, -0.6, -0.2] } });
  }, 0],
  [KEY2, (t) => {
    const up = ez(t, HANG - 0.9, HANG - 0.1, ease.cubicInOut), down = ez(t, HANG + 0.4, HANG + 1.0, ease.cubicInOut);
    const turn = ez(t, SHRUG - 0.3, SHRUG + 0.4, ease.cubicInOut);
    const k = up * (1 - down);
    const tgt = [NAIL[0] + 0.02, lerp(1.25, NAIL[1] - 0.01, up), lerp(4.6, NAIL[2] - 0.03, up)];
    const tR = toRoot(thorne, tgt, TH_NAIL, 0);
    const pos = [TH_NAIL[0], 0.04 * k, TH_NAIL[2]];
    const shrugA = { ik: [0.34, 1.12, 0.32], pole: [0.8, -0.6, -0.2] }, shrugB = { ik: [-0.34, 1.12, 0.32], pole: [-0.8, -0.6, -0.2] };
    return STAND(pos, lerp(0, -150, turn), { expr: turn > 0.5 ? 'thProud' : 'thN', head: [lerp(-28 * k, 4, turn), 0, 0], chest: [-6 * k, 0, 0],
      armR: down < 1 ? { ik: tR, pole: [-0.8, -0.6, -0.2] } : (turn > 0.3 ? shrugB : hangR), armL: turn > 0.3 ? shrugA : { ik: [0.2, 0.95 + 0.1 * k, 0.2], pole: [0.8, -0.6, -0.2] } });
  }, 0],
  [NOON1, HIDEP, 0],
  [GONE2, (t) => STAND([-0.13, 0, 4.05], 190, { expr: 'shocked', head: [-4, 0, 0], chest: breathe(t, 0.8), armL: { ik: [0.2, 1.86, 0.08], pole: [1, -0.4, 0] }, armR: { ik: [-0.2, 1.86, 0.08], pole: [-1, -0.4, 0] } }), 0],
  [THREE0, HIDEP, 0],
];

// Mrs. Dove: dripping at the cuckoo clocks; she walks past the counter (it comes up to her chin) and turns to answer
const D_CUCK = [2.3, 0, 3.85];
const D_W0 = [0.9, 4.2], D_W1 = [2.25, 3.9];
const doveSegs = [
  [-9, HIDEP],
  [SHOPT, (t) => STAND(D_CUCK, 90, { expr: 'doveUp', head: [-26, 0, 0], chest: breathe(t, 0.5), armL: { ik: [0.1, 0.62, 0.22], pole: [0.8, -0.6, -0.2] }, armR: { ik: [-0.1, 0.62, 0.22], pole: [-0.8, -0.6, -0.2] } }), 0],
  [KEY1, HIDEP, 0],
  [THREE2, (t) => STAND([0.18, 0, 2.35], 8, { expr: 'look', head: [0, 0, 0], chest: breathe(t, 0.5), armL: hangL, armR: { ik: [-0.08, 0.62, 0.2], pole: [-0.8, -0.6, -0.2] } }), 0],
  [LOOK1, HIDEP, 0],
  [S1, (t) => {
    const P = walk([D_W0, D_W1], S1 + 0.1, S1T - 0.2, {}, { endYaw: 70, step: 0.8 })(t);
    const turn = ez(t, S1T + 0.15, S1T + 0.8, ease.cubicInOut);
    const talk = talking(t, 'dove2');
    const bird = t > WT('dove2', 'every') - 0.1;
    return { ...P, yaw: lerp(P.yaw, -110, turn), expr: talk ? 'doveT' : 'doveN', head: [lerp(-20, -4, turn), 0, bird ? 6 : 0], chest: breathe(t, 0.5),
      armL: bird ? { ik: [0.24, 0.95, 0.28], pole: [0.8, -0.6, -0.2] } : { ik: [0.12, 0.62, 0.22], pole: [0.8, -0.6, -0.2] }, armR: { ik: [-0.12, 0.62, 0.22], pole: [-0.8, -0.6, -0.2] } };
  }, 0],
  [S2, HIDEP, 0],
];

// Captain Hale: at the front window, hands behind his back, watching the rain; turns to answer, chin up
const HL_WIN = [1.4, 0, 0.62];
const haleSegs = [
  [-9, HIDEP],
  [THREE2, (t) => STAND([0.85, 0, 1.05], 4, { expr: 'haleN', head: [-4, 0, 0], chest: breathe(t, 0.5), armL: behindL, armR: behindR }), 0],
  [LOOK1, HIDEP, 0],
  [S2, (t) => {
    const turn = ez(t, S2T - 0.1, S2T + 0.7, ease.cubicInOut);
    const talk = talking(t, 'hale2');
    const proud = t > WT('hale2', 'yes') - 0.1;
    return STAND(HL_WIN, lerp(180, 345, turn), { expr: talk ? 'haleT' : proud ? 'haleProud' : 'haleN', head: [proud ? -8 : 0, 0, 0], chest: [-3 + breathe(t)[0], 0, 0], armL: behindL, armR: behindR });
  }, 0],
  [S3, HIDEP, 0],
];

// Mr. Pike: in the yard doorway with his pipe, soaked; answers from the step
const P_YARD = [-3.55, 0, 3.85];
const pikeSegs = [
  [-9, HIDEP],
  [THREE2, (t) => STAND([-0.5, 0, 1.25], -6, { expr: 'pikeN', head: [0, 0, 0], chest: breathe(t, 0.5), armL: hangL, armR: { ik: [-0.04, 1.48, 0.16], pole: [-0.8, -0.6, -0.2] } }), 0],
  [LOOK1, HIDEP, 0],
  [S3, (t) => {
    const talk = talking(t, 'pike2');
    const out = talk || (t > S3T - 0.1 && t < TE('pike2') + 0.2);
    return STAND(P_YARD, 90, { expr: talk ? 'pikeT' : 'pikeN', head: [2, 0, 0], chest: breathe(t, 0.6), armL: { ik: [0.12, 0.72, 0.3], pole: [0.8, -0.6, -0.2] },
      armR: out ? { ik: [-0.12, 1.2, 0.3], pole: [-0.8, -0.6, -0.2] } : { ik: [-0.04, 1.48, 0.16], pole: [-0.8, -0.6, -0.2] } });
  }, 0],
  [GRID, HIDEP, 0],
];
// the lineup poses for the grid panels
const LINEUP = {
  dove: (t) => STAND(LINE_POS, 180, { expr: 'doveN', chest: breathe(t, 0.5), armL: hangL, armR: hangR }),
  hale: (t) => STAND(LINE_POS, 180, { expr: 'haleProud', head: [-5, 0, 0], chest: breathe(t, 0.5), armL: behindL, armR: behindR }),
  pike: (t) => STAND(LINE_POS, 180, { expr: 'pikeN', chest: breathe(t, 0.5), armL: hangL, armR: { ik: [-0.12, 1.12, 0.26], pole: [-0.8, -0.6, -0.2] } }),
};

// ------------------------------------------------------------------ the clocks: story time
// Before noon the clocks run fast toward twelve; the chimes hold at twelve for the full minute; 12:03 when Holmes
// walks in; a few minutes past at the end.
function storySec(t) {
  const noon = 12 * 3600;
  if (t < STRIKE0) return noon - (STRIKE0 - t) * 6;
  if (t < GONE + 0.3) return noon + (t - STRIKE0) * (60 / (GONE + 0.3 - STRIKE0));
  if (t < LOOK1) return noon + 60 + (t - GONE - 0.3) * 30;
  return noon + 180 + (t - LOOK1) * 4;
}
const CHIME = (t) => t >= STRIKE0 - 0.3 && t < STRIKE1;
function setClocks(t) {
  const s = storySec(t);
  for (const c of CLOCKS) {
    const ss = s + c.ofs * 60;
    const m = (ss / 60) % 60, h = (ss / 3600) % 12;
    c.m.rotation.z = -m / 60 * Math.PI * 2;
    c.h.rotation.z = -h / 12 * Math.PI * 2;
  }
  for (const p of PENDS) p.p.rotation.z = p.amp * Math.sin(p.rate * t + p.ph);
  for (const c of CUCKOOS) {
    let out = 0;
    if (CHIME(t)) out = ez(t, STRIKE0 - 0.25 + c.ph * 0.02, STRIKE0 + c.ph * 0.02) * (0.86 + 0.14 * Math.sin(t * 13 + c.ph));
    c.door.rotation.y = -out * 1.7;
    c.bird.visible = out > 0.08;
    c.bird.position.z = 0.08 + out * 0.1;
  }
  for (const hm of HAMMERS) {
    let a = 0;
    if (CHIME(t)) { const u = ((t - STRIKE0) * 1.4 + hm.ph * 0.3) % 1; a = u < 0.12 ? Math.sin(u / 0.12 * Math.PI) : 0; }
    hm.j.rotation.z = -a * 0.5;
  }
}

// ------------------------------------------------------------------ camera: held frames, slow push-ins, no float
const S_ = ease.sineInOut;
const SHOTS = [
  // think you can beat Sherlock Holmes? under the umbrella, outside the shop window in the rain
  [-9, { eye: [1.45, 1.62, -3.6], look: [1.4, 1.62, -1.0], fov: 42, ap: 1.4 }, { eye: [1.45, 1.62, -3.35], look: [1.4, 1.63, -1.0], fov: 41, ap: 1.4 }],
  // this one takes two clues: the shop front
  [TWO, { eye: [0.6, 1.8, -8.2], look: [0.5, 2.1, 0], fov: 48, ap: 0 }, { eye: [0.6, 1.8, -7.4], look: [0.5, 2.1, 0], fov: 47, ap: 0 }],
  // noon, at Thorne's clock shop: inside, the counter and the walls of clocks
  [SHOPT, { eye: [-1.3, 1.62, 0.45], look: [1.0, 1.45, 4.4], fov: 62, ap: 0 }, { eye: [-1.2, 1.62, 0.75], look: [1.0, 1.45, 4.4], fov: 61, ap: 0 }],
  // he locks the gold watch in its case
  [KEY1, { eye: [-0.57, 1.5, 3.98], look: [-0.45, 1.05, 4.8], fov: 34, ap: 1.2 }, { eye: [-0.56, 1.48, 4.06], look: [-0.45, 1.05, 4.8], fov: 33, ap: 1.2 }],
  // he hangs the key on a nail, high above the counter: side on, floor to nail
  [KEY2, { eye: [2.55, 1.15, 3.7], look: [0.0, 1.15, 4.55], fov: 62, ap: 0 }, { eye: [2.45, 1.15, 3.72], look: [0.0, 1.15, 4.55], fov: 61, ap: 0 }],
  // forty clocks strike twelve: the cuckoo wall
  [NOON1, { eye: [1.05, 2.05, 2.6], look: [3.0, 2.1, 3.7], fov: 44, ap: 0 }, { eye: [1.15, 2.05, 2.75], look: [3.0, 2.1, 3.7], fov: 43, ap: 0 }],
  // the bracket clocks on the shelf, their hammers on the bells, a regulator beside them
  [NOON2, { eye: [-1.55, 1.5, 1.65], look: [-2.9, 1.42, 1.0], fov: 46, ap: 1.0 }, { eye: [-1.62, 1.5, 1.6], look: [-2.9, 1.42, 1.0], fov: 45, ap: 1.0 }],
  // for a full minute, nobody hears a thing: the grandfather clock
  [NOON3, { eye: [1.15, 1.6, 1.6], look: [2.35, 1.45, 1.6], fov: 46, ap: 1.0 }, { eye: [1.3, 1.6, 1.6], look: [2.35, 1.45, 1.6], fov: 45, ap: 1.0 }],
  // when they stop: the case open, the key in the lock, the bed empty
  [GONE, { eye: [-0.25, 1.62, 3.35], look: [-0.25, 1.3, 4.85], fov: 46, ap: 0 }, { eye: [-0.25, 1.58, 3.6], look: [-0.25, 1.27, 4.85], fov: 45, ap: 0 }],
  [GONE2, { eye: [-0.4, 1.8, 2.35], look: [-0.15, 1.72, 4.1], fov: 42, ap: 1.2 }, { eye: [-0.39, 1.8, 2.5], look: [-0.15, 1.72, 4.1], fov: 41, ap: 1.2 }],
  // the door was bolted
  [THREE0, { eye: [-0.55, 1.55, 1.45], look: [-1.4, 1.3, 0.05], fov: 42, ap: 1.0 }, { eye: [-0.58, 1.55, 1.35], look: [-1.4, 1.3, 0.05], fov: 41, ap: 1.0 }],
  // three customers inside: all three, from the counter
  [THREE2, { eye: [0.15, 1.5, 4.45], look: [0.05, 1.1, 1.2], fov: 58, ap: 0 }, { eye: [0.15, 1.5, 4.3], look: [0.05, 1.1, 1.2], fov: 57, ap: 0 }],
  // Holmes came in out of the rain
  [LOOK1, { eye: [-0.55, 1.5, 3.1], look: [-1.5, 1.3, 0.3], fov: 50, ap: 0 }, { eye: [-0.6, 1.5, 2.9], look: [-1.5, 1.3, 0.3], fov: 49, ap: 0 }],
  // he looked at the counter: the fresh drops under the nail
  [LOOK2, { eye: [0.02, 1.62, 4.05], look: [0.0, 0.985, 4.82], fov: 30, ap: 0.4 }, { eye: [0.02, 1.6, 4.1], look: [0.0, 0.985, 4.82], fov: 29, ap: 0.4 }],
  // then up at the nail
  [LOOK3, { eye: [0.3, 1.3, 4.05], look: [0.0, 1.95, 4.97], fov: 44, ap: 1.0 }, { eye: [0.28, 1.32, 4.1], look: [0.0, 1.96, 4.97], fov: 43, ap: 1.0 }],
  // he knew. Will you?
  [KNEW, { eye: [0.32, 1.66, 1.95], look: [0.3, 1.66, 3.45], fov: 40, ap: 2 }, { eye: [0.32, 1.66, 2.1], look: [0.3, 1.67, 3.45], fov: 39, ap: 2 }],
  // suspect 1: Mrs. Dove along the counter, to the cuckoo clocks
  [S1, { eye: [0.85, 1.25, 2.35], look: [1.6, 1.0, 4.4], fov: 54, ap: 0 }, { eye: [0.9, 1.25, 2.45], look: [1.6, 1.0, 4.4], fov: 53, ap: 0 }],
  [S1T, { eye: [1.05, 1.28, 3.0], look: [2.25, 1.12, 3.9], fov: 44, ap: 1.2 }, { eye: [1.12, 1.27, 3.06], look: [2.25, 1.12, 3.9], fov: 43, ap: 1.2 }],
  // suspect 2: Captain Hale at the window
  [S2, { eye: [0.55, 1.75, 2.7], look: [1.35, 1.55, 0.4], fov: 52, ap: 0 }, { eye: [0.6, 1.75, 2.55], look: [1.35, 1.55, 0.4], fov: 51, ap: 0 }],
  [S2T, { eye: [1.2, 1.88, 2.2], look: [1.4, 1.82, 0.62], fov: 42, ap: 1.2 }, { eye: [1.2, 1.88, 2.1], look: [1.4, 1.83, 0.62], fov: 41, ap: 1.2 }],
  // suspect 3: Mr. Pike in the yard doorway
  [S3, { eye: [-1.2, 1.55, 3.9], look: [-3.8, 1.35, 3.85], fov: 50, ap: 0 }, { eye: [-1.35, 1.55, 3.9], look: [-3.8, 1.35, 3.85], fov: 49, ap: 0 }],
  [S3T, { eye: [-2.15, 1.82, 3.7], look: [-3.55, 1.8, 3.85], fov: 42, ap: 1.2 }, { eye: [-2.25, 1.82, 3.71], look: [-3.55, 1.81, 3.85], fov: 41, ap: 1.2 }],
  // the grid (the main camera rests; the panels have their own)
  [GRID, { eye: [0, 1.6, -30], look: [0, 1.6, -20], fov: 40 }, { eye: [0, 1.6, -30], look: [0, 1.6, -20], fov: 40 }],
  // tomorrow's case is harder: the rain stops; Holmes walks off along the wet street
  [END, { eye: [2.8, 1.6, -3.3], look: [-2.5, 1.45, -1.0], fov: 50, ap: 0 }, { eye: [2.6, 1.6, -3.3], look: [-3.0, 1.45, -1.1], fov: 49, ap: 0 }],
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
const OUTSIDE = (t) => t < SHOPT || t >= END;

// the lineup panels: the same camera for all three, so the gold nail line runs straight across
const PANEL_FOV = 36;
const PANEL_A = { eye: [0, 2.0, 0.5], look: [0, 1.02, 4.36] }, PANEL_B = { eye: [0, 2.0, 0.65], look: [0, 1.02, 4.36] };      // the eye at the nail's height: its line is level
const PANELS = [
  { c: dove, k: 'dove', name: 'MRS. DOVE', said: '"I was at the back with the cuckoo clocks."' },
  { c: hale, k: 'hale', name: 'CAPTAIN HALE', said: '"I stood at the window. Yes, I wanted that watch."' },
  { c: pike, k: 'pike', name: 'MR. PIKE', said: '"I went out to the yard for my pipe."' },
];

// ------------------------------------------------------------------ light & grade
const G = {
  lamp: { bloom: 0.32, thr: 0.9, expo: 1.06, sat: 1.06, con: 1.06, vig: 0.3, lift: [0.012, 0.008, 0.004], gain: [1.05, 1.0, 0.93], fade: 0, fadeCol: [0, 0, 0] },
  rain: { bloom: 0.3, thr: 0.9, expo: 1.04, sat: 0.94, con: 1.06, vig: 0.3, lift: [0.004, 0.008, 0.014], gain: [0.95, 0.99, 1.05], fade: 0, fadeCol: [0, 0, 0] },
  clear: { bloom: 0.3, thr: 0.92, expo: 1.06, sat: 1.02, con: 1.04, vig: 0.24, lift: [0.012, 0.01, 0.008], gain: [1.03, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] },
};
function gradeFor(t) {
  if (inGrid(t)) return G.lamp;
  let g = t >= END ? G.clear : OUTSIDE(t) ? G.rain : G.lamp;
  if (t < 0.45) g = { ...g, fade: 1 - ez(t, 0, 0.45) };
  if (t >= END) g = { ...g, fade: ez(t, DUR - 1.1, DUR - 0.05) };
  return g;
}
const presetFor = (t) => t >= END ? 'clear' : OUTSIDE(t) ? 'rain' : 'shop';
const sunFor = () => [0.4, 0.85, -0.5];

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function dripAt(ms, pts, t, rate = 1.6) {
  ms.forEach((m, i) => {
    const p = pts[i % pts.length];
    if (!p) { m.visible = false; return; }
    const u = (t * rate + i * 0.37) % 1, fall = 0.5 * 9.8 * (u * 0.32) ** 2;
    m.position.set(p[0], p[1] - fall, p[2]);
    m.visible = p[1] - fall > 0.02;
  });
}
function seek(t, panel = -1) {
  // ---- characters
  poseSeq(holmes, t, holmesSegs);
  poseSeq(thorne, t, thorneSegs);
  poseSeq(dove, t, doveSegs);
  poseSeq(hale, t, haleSegs);
  poseSeq(pike, t, pikeSegs);
  if (panel >= 0) {
    for (const c of [holmes, thorne, dove, hale, pike]) applyPose(c, HIDEP());
    const P = PANELS[panel];
    applyPose(P.c, LINEUP[P.k](t));
  }
  // ---- the clocks, the door, the case
  setClocks(t);
  shop.door.rotation.y = t >= LOOK1 && t < LOOK2 ? -1.25 * ez(t, LOOK1 - 0.1, LOOK1 + 0.4) * (1 - ez(t, LOOK1 + 1.0, LOOK1 + 1.4)) : 0;
  shop.doorBell.rotation.z = t >= LOOK1 && t < LOOK2 ? 0.4 * Math.sin((t - LOOK1) * 18) * Math.exp(-(t - LOOK1) * 2) : 0;
  shop.bolt.position.x = t >= THREE0 ? 0.1 : 0.1;
  shop.backDoor.rotation.y = Math.PI / 2;
  const theft = THEFT(t) || panel >= 0;
  glassCase.open(theft ? 1 : t < SHUT - 0.3 ? 1 : 1 - ez(t, SHUT - 0.3, SHUT + 0.15));
  drops.visible = theft; lidDrops.visible = false;
  // the watch: in Thorne's hand, then in the case until noon
  if (t < STRIKE1 && t >= SHOPT) placeAt(watch, add3(CASE_AT, [0, 0.085, 0]), [0, 0.3, 0]);
  else watch.visible = false;
  // the key: in the lock as he turns it, in his hand, on the nail; in the lock again after the theft
  if (t >= KEY1 && t < TURN + 0.25) { if (t < TURN - 0.3) attach(key, thorne.parts.armR.hand, [0, -0.07, 0.03], [0, 0, 0]); else placeAt(key, add3(CASE_AT, [0, 0.18, 0.17]), [Math.PI / 2, 0, (t > TURN ? 1 : 0) * Math.PI / 2]); }
  else if (t >= TURN + 0.25 && t < HANG) attach(key, thorne.parts.armR.hand, [0, -0.07, 0.03], [0, 0, 0]);
  else if (t >= HANG && !theft) placeAt(key, [NAIL[0], NAIL[1] - 0.005, NAIL[2] - 0.035], [0, 0, 0]);
  else if (theft) placeAt(key, add3(CASE_AT, [0, 0.18, 0.17]), [Math.PI / 2, 0, Math.PI / 2]);
  else key.visible = false;
  // the umbrella: open over Holmes outside, furled and dripping when he comes in
  const hand = () => wpos(holmes.parts.armR.hand, [0, -0.06, 0.0]);
  if (panel < 0 && (t < SHOPT || t >= END)) { placeAt(umbrella.g, hand(), [0, 0, 0]); umbrella.open(1); }
  else if (panel < 0 && ((t >= LOOK1 && t < LOOK2) || (t >= KNEW && t < S1))) { placeAt(umbrella.g, add3(hand(), [0, 0.02, 0]), [Math.PI, 0, 0.08]); umbrella.open(0); }
  else umbrella.g.visible = false;
  // Mr. Pike's pipe, in his teeth (or in his hand while he talks)
  const pikeShown = panel === 2 || (panel < 0 && ((t >= THREE2 && t < LOOK1) || (t >= S3 && t < GRID)));
  if (pikeShown) { pike.parts.headJ.updateMatrixWorld(true); attach(pipe, pike.parts.armR.hand, [0.0, -0.08, 0.05], [0, 0, 0]); } else pipe.visible = false;
  // drips and puddles: Mrs. Dove and Mr. Pike are soaked; Captain Hale is dry
  const wet = (c, ms, show) => {
    if (!show) { ms.forEach((m) => { m.visible = false; }); return; }
    const pts = [wpos(c.parts.hat, [0.1, -0.03, 0.1]), wpos(c.parts.hat, [-0.12, -0.03, 0.02]), wpos(c.parts.armL.hand, [0, -0.08, 0]), wpos(c.parts.armR.hand, [0, -0.08, 0]), wpos(c.parts.hat, [0.0, -0.03, -0.13]), wpos(c.parts.chest, [0.15, 0.1, 0.05])];
    dripAt(ms, pts, t);
  };
  const doveShown = panel === 0 || (panel < 0 && ((t >= SHOPT && t < KEY1) || (t >= THREE2 && t < LOOK1) || (t >= S1 && t < S2)));
  wet(dove, drips.dove, doveShown);
  wet(pike, drips.pike, pikeShown);
  const place = (pd, c, show) => { pd.visible = show; if (show) { const r = wpos(c.root); pd.position.set(r[0], 0.003, r[2] + 0.02); } };
  place(puddles.dove, dove, doveShown && !(t >= S1 && t < S1T + 0.3 && panel < 0));
  place(puddles.pike, pike, pikeShown && !(panel < 0 && t >= S3 && t < GRID));
  // the umbrella drips on the mat by the door
  if (panel < 0 && t >= LOOK1 && t < LOOK2) { const tip = wpos(umbrella.g, [0, 0.86, 0]); dripAt(drips.umb, [tip, tip, tip], t, 2.2); } else drips.umb.forEach((m) => { m.visible = false; });
  puddles.holmes.visible = false;
  // the rain
  const showRain = panel < 0 && RAINING(t);
  streetRain.g.visible = showRain; yardRain.g.visible = showRain;
  streetRain.at([0, 3.0, -3.4], t, 7); yardRain.at([-5.0, 2.0, 3.8], t, 6.5);
  // ---- camera
  let cs;
  if (panel >= 0) {
    const u = ramp(t, GRID, END);
    const eye = PANEL_A.eye.map((x, i) => lerp(x, PANEL_B.eye[i], u)), look = PANEL_A.look.map((x, i) => lerp(x, PANEL_B.look[i], u));
    setCam(eye, look, PANEL_FOV);
    cs = { eye, look, fov: PANEL_FOV, dist: Math.hypot(...sub3(look, eye)), focus: Math.hypot(...sub3(look, eye)), ap: 0 };
  } else {
    cs = rig.at(t);
    setCam(cs.eye, cs.look, cs.fov);
  }
  // ---- light
  const pre = panel >= 0 ? 'shop' : presetFor(t);
  env.update(t, [[-1e6, pre], [1e6, pre]], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.5, 30), sunDir: sunFor(t) });
  prac.begin();
  const inside = panel >= 0 || !OUTSIDE(t);
  if (inside) {
    for (const L of shop.LAMPS) prac.put(L, '#ffe2b0', 1.3, 6, 1.3);
    prac.put([0, 2.7, 3.4], '#ffe8c0', 0.7, 4, 1.4);
    prac.put([1.4, 1.8, 0.4], '#c8d8e8', 0.8, 4, 1.5);     // grey daylight from the window
    prac.put([-2.2, 2.6, 3.85], '#c8d8e8', 0.45, 3.0, 1.5); // and from the yard door
  } else {
    prac.put([1.4, 1.6, 0.6], '#ffd8a0', 1.0, 4, 1.4);      // the shop's warm light spilling out of the window
  }
  prac.end();
  setRim(camera, [0.3, 0.6, 0.75], OUTSIDE(t) && panel < 0 ? '#c8d8f0' : '#ffe6c0', 0.45);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
}

// ------------------------------------------------------------------ render
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.localClippingEnabled = true;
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

const SERIES = 'BEAT HOLMES  ·  CASE 06';
const BEATS = [
  [-9, 'THE CLOCK SHOP', 'beat holmes?', 'holmes?'],
  [TWO, 'THE CLOCK SHOP', 'two clues', 'clues'],
  [SHOPT, 'THORNE\'S CLOCKS · 11:58 AM', 'the clock shop', 'shop'],
  [KEY1, 'THE COUNTER · 11:59 AM', 'the gold watch', 'watch'],
  [KEY2, 'THE COUNTER · 11:59 AM', 'the key', 'key'],
  [NOON1, 'THORNE\'S CLOCKS · 12:00', 'noon', 'noon'],
  [GONE, 'THE COUNTER · 12:01 PM', 'the watch is gone', 'gone'],
  [THREE0, 'THE DOOR · 12:01 PM', 'three inside', 'inside'],
  [LOOK1, 'THORNE\'S CLOCKS · 12:03 PM', 'holmes looks', 'looks'],
  [KNEW, 'THORNE\'S CLOCKS · 12:03 PM', 'he knew. will you?', 'you?'],
  [S1, 'SUSPECT 1 · THE CUCKOO CLOCKS', 'every bird', 'bird'],
  [S2, 'SUSPECT 2 · THE WINDOW', 'i wanted it', 'wanted'],
  [S3, 'SUSPECT 3 · THE YARD', 'my pipe', 'pipe'],
  [GRID, 'ONE CLUE IS NOT ENOUGH', 'who took it?', 'took'],
  [CD0, 'DOVE, HALE OR PIKE?', null, null],
  [CD1, 'DOVE, HALE OR PIKE?', 'drop a name', 'name'],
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
  g.fillStyle = Y; g.font = font(700, 30); spaced(SERIES, W / 2, H * 0.04, 5);
  g.fillStyle = 'rgba(255,255,255,0.86)'; g.font = font(600, 25); spaced(sub, W / 2, H * 0.064, 4);
  if (head) {
    const pop = Math.min(spring(t, t0, { freq: 3.2, damp: 0.55 }), 1.08);
    g.translate(W / 2, H * 0.112); g.scale(pop, pop);
    g.font = font(800, 84);
    const words = head.split(' ');
    const shown = words.map((w, k) => { const b = w.replace(/[^a-z']/g, ''); const cap = k === 0 || /[.?!]$/.test(words[k - 1]) || /^(holmes|sherlock|i)$/.test(b); return cap ? w.charAt(0).toUpperCase() + w.slice(1) : w; });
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
const HOT = /^(beat|holmes|two|clues|enough|noon|thorne|rain|gold|watch|key|nail|high|stool|ladder|forty|twelve|minute|nobody|stop|open|lock|gone|bolted|three|counter|knew|dove|cuckoo|bird|hale|window|wanted|ashamed|pike|yard|pipe|racket|thief|turn|took|name|right|wrong|everyone|pinned|peeking|score|harder)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', thorne: 'Thorne', "thorne's": "Thorne's", dove: 'Dove', hale: 'Hale', pike: 'Pike', captain: 'Captain', mr: 'Mr', mrs: 'Mrs', i: 'I', "i'm": "I'm", "you're": "you're", "tomorrow's": "tomorrow's" };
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
  { c: thorne, name: 'MR. THORNE', t0: SHRUG + 0.3, t1: NOON1 },
  { c: dove, name: 'MRS. DOVE', side: 'below', t0: S1 + 0.25, t1: S2 },
  { c: hale, name: 'CAPTAIN HALE', t0: S2 + 0.25, t1: S3 },
  { c: pike, name: 'MR. PIKE', t0: S3 + 0.25, t1: GRID },
];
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

// the grid: background, three columns rising in, labels, each suspect's line, the nail line, the ring, the banner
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
const SAID_H = 150;
let NAIL_Y = 0;        // the nail's height on the panels, canvas px (same camera for all three)
function drawPanel(i, t) {
  const slide = ease.cubicOut(ramp(t, GRID + i * 0.12, GRID + i * 0.12 + 0.45));
  const x = panelX(i), y = PY0 + (1 - slide) * H;
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 24 * SCALE; g.shadowOffsetY = 8 * SCALE;
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - 6 * SCALE, y - 6 * SCALE, PW + 12 * SCALE, PH + 12 * SCALE, 24 * SCALE); g.fill();
  g.shadowColor = 'transparent';
  g.beginPath(); g.roundRect(x, y, PW, PH, 18 * SCALE); g.clip();
  g.drawImage(renderer.domElement, (W - BAND_W) / 2, 0, BAND_W, H, x, y, PW, PH);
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
function nailY() {      // where the nail lands on a panel (call with a panel camera set)
  _p.set(...NAIL).project(camera);
  return PY0 + (1 - _p.y) / 2 * PH;
}
function drawNailLine(t) {
  const k = ez(t, GRID + 0.9, GRID + 1.5);
  if (k <= 0) return;
  const y = NAIL_Y, x0 = PX - 4 * SCALE, x1 = W - PX + 4 * SCALE;
  g.save();
  g.globalAlpha = k;
  g.strokeStyle = Y; g.lineWidth = 5 * SCALE; g.setLineDash([18 * SCALE, 12 * SCALE]);
  g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 8 * SCALE;
  g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + (x1 - x0) * ease.cubicOut(k), y); g.stroke();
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
const PIN_Y = () => PY0 + PH + 58 * SCALE;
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
  const proj = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look];
    for (const c of [holmes, thorne, dove, hale, pike]) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
    for (const p of PENDS.slice(0, 12)) ps.push(wpos(p.p, [0, -0.4, 0]));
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
    for (let i = 0; i < 3; i++) { renderView(t, 1, i); if (i === 0) NAIL_Y = nailY(); drawPanel(i, t); }
    seek(t);
    drawNailLine(t);
    drawTop(t); drawRing(t); drawPinned(t); drawCaption(t);
    return;
  }
  renderView(t, n);
  g.drawImage(renderer.domElement, 0, 0, W, H);
  drawTags(t); drawTop(t); drawCaption(t);
}

// ---- the face rule: no headline, caption or tag over a face. faceCheck(t) lists every overlap at time t.
function textRects(t) {
  const R = [];
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [, sub, head] = BEATS[i];
  g.font = font(700, 30); let w = g.measureText(SERIES).width + 80 * SCALE;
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
    seek(t);
    for (const [nm, c] of [['holmes', holmes], ['thorne', thorne], ['dove', dove], ['hale', hale], ['pike', pike]]) {
      const f = faceBox(c, camera); if (!f) continue;
      for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn);
    }
  } else if (t > GRID + 0.7) {
    for (let p = 0; p < 3; p++) {
      seek(t, p);
      const f = faceBox(PANELS[p].c, camera); if (!f) { hits.push('panel ' + p + ': face off screen'); continue; }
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
  cues: { LENS0, SMUG, TWO, SHOPT, KEY1, INTO, SHUT, TURN, KEY2, HANG, SHRUG, NOON1, NOON2, NOON3, STRIKE0, STRIKE1, GONE, GONE2, THREE0, THREE2, LOOK1, LOOK2, LOOK3, KNEW, LENS, S1, S1T, S2, S2T, S3, S3T, GRID, CD0, CD1, PIN, END, WALKE0, DUR, CUTS },
};
window.__dbg = { holmesSegs, lines, seek, holmes, thorne, dove, hale, pike, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, faceCheck, faceBox, tagLayout };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
