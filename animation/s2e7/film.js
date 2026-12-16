// BEAT HOLMES, case 07: The Broken Window.
// Every frame is seek(t), a pure function of time. Midnight on a sleeping street. A crash of glass: Mr. Vane runs out
// of his antique shop shouting that thieves smashed his window and took the ruby. The case inside is open and empty.
// Three people are there within a minute. Two clues: the glass lies OUTSIDE on the pavement (the window was broken
// from inside: Wren or Vane), and Mr. Vane, "fast asleep upstairs", is in his full suit, tie and laced boots at
// midnight (Wren is in her nightgown and curlers; Coyle is dressed because he is on duty, but he was in the street).
// Only Mr. Vane is both. The video never says so: it stops on a lineup grid in front of the window, the glass at
// their feet.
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
import { CLOCKS, PENDS, addLoupeChain } from '../s2e6/lib/sets6.js';
import { buildStreet, buildHolmesRoom, buildAntique, buildShards, buildCandle, buildLantern,
  addNightgown, addShawl, addCurlers, addCape, addWatchHelmet, addBoots, holmesGown } from './lib/sets7.js';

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
PRESETS.street = { ...PRESETS.night, sun: C_('#9fb4e8'), sunI: 0.55, hemiS: C_('#4a5c90'), hemiG: C_('#1a2024'), hemiI: 0.75, fog: C_('#151f36'), fogN: 16, fogF: 70 };
PRESETS.indoor = { ...PRESETS.night, sun: C_('#9fb4e8'), sunI: 0.12, hemiS: C_('#c8a880'), hemiG: C_('#3a2a20'), hemiI: 0.85, fog: C_('#2a2420'), fogN: 30, fogF: 120 };

const street = buildStreet(scene);
const room = buildHolmesRoom(scene);
const shop = buildAntique(scene);
const shards = buildShards(scene);
const at = (base, x, z, y = 0) => [base[0] + x, base[1] + y, base[2] + z];

// ------------------------------------------------------------------ cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
holmes.parts.pipe.visible = false; holmes.parts.magnifier.visible = false;
const gown = holmesGown(holmes);
const vane = buildPerson({ name: 'vane', style: 'suit', top: '#262634', pants: '#262634', tie: '#8a1a24', skin: '#eec4a2', hair: '#4a3a32', hairStyle: 'short', mustache: true, h: 1.03, belly: 1.12, shoes: '#1a1410', browColor: '#3a2a22' });
addBoots(vane); addLoupeChain(vane); scene.add(vane.root);
const coyle = buildPerson({ name: 'coyle', style: 'coat', coat: '#2e3442', top: '#2e3442', pants: '#262a34', skin: '#e2a888', hair: '#8a8480', hairStyle: 'short', mustache: true, h: 1.05, belly: 1.2, shoes: '#1a1614', browColor: '#6a6460', belt: '#1a1a1a' });
addCape(coyle); addWatchHelmet(coyle); scene.add(coyle.root);
const wren = buildPerson({ name: 'wren', style: 'shirt', top: '#e6e0d6', top2: '#e6e0d6', pants: '#e6e0d6', skin: '#f2cdb0', hair: '#9a4a2a', hairStyle: 'short', h: 0.86, shoes: '#c88a9a', browColor: '#7a3a20' });
addNightgown(wren, '#e6e0d6'); addShawl(wren); addCurlers(wren); scene.add(wren.root);

Object.assign(vane.exprs, {
  vaneN: { eye: [3.8, 4.2], brow: [16, 4, 16, 4], mouth: 'flat' },
  vaneT: { eye: [4.2, 5.0], brow: [18, -4, 18, -4], mouth: 'open' },
  vaneShout: { eye: [4.8, 6.0], brow: [22, -6, 22, -6], mouth: 'o', sclera: true },
  vaneHurt: { eye: [4.0, 4.6], brow: [19, -6, 19, -6], mouth: 'flat' },
  coyleN: { eye: [3.8, 4.2], lid: 0.2, brow: [15, 3, 15, 3], mouth: 'flat' },
  coyleT: { eye: [3.8, 4.4], lid: 0.15, brow: [16, 1, 16, 1], mouth: 'open' },
  wrenN: { eye: [4.4, 5.4], lid: 0.15, brow: [18, -2, 18, -2], mouth: 'flat' },
  wrenT: { eye: [4.4, 5.4], brow: [19, -2, 19, -2], mouth: 'open' },
  wrenSly: { eye: [4.2, 5.0], lid: 0.3, brow: [20, 4, 18, -2], mouth: 'smirk' },
  look: { eye: [4.6, 6.0], brow: [21, -2, 21, -2], mouth: 'open', sclera: true },
});
for (const c of [coyle, wren]) Object.assign(c.exprs, vane.exprs);
patchRim(scene);
const prac = new Practicals(scene, 6);

// props in hands
const lantern = buildLantern(scene); lantern.matrixAutoUpdate = false;
const candle = buildCandle(scene); candle.matrixAutoUpdate = false;

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = new THREE.Vector3(1, 1, 1);
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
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
function walk(path, t0, t1, extra = {}, { accel = 0.25, step = 1.3, endYaw = null, kind = 'walk' } = {}) {
  const L = pathLen(path);
  return (t) => {
    const u = ramp(t, t0, t1);
    const d = trap(u, accel) * L;
    const [x, z, yaw0] = along(path, d);
    const yaw = endYaw == null ? yaw0 : lerp(yaw0, endYaw, ez(u, 0.75, 1));
    const amt = Math.min(1, Math.sin(Math.PI * u) * 2.2) * (t > t0 && t < t1 ? 1 : 0);
    const ex = typeof extra === 'function' ? extra(t) : extra;
    return { pos: [x, 0, z], yaw, _d: d, ...walkParts((d / step) * Math.PI * 2, kind, amt), ...ex };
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
const COAT = T('coat') - 0.15;
const CRASH0 = T('crash') - 0.15, SMASH = WT('crash', 'crash') - 0.04;
const VANE0 = T('vane') - 0.15, RUN = WT('vane', 'runs') - 0.25, SHOUT = WT('vane', 'thieves') - 0.1, WIN = WT('vane', 'smashed') - 0.1;
const CASE0 = T('case') - 0.15;
const THREE0 = T('three') - 0.15;
const LOOK1 = T('looks') - 0.15, LOOK2 = WT('looks', 'he') - 0.12, LOOK3 = WT('looks', 'and') - 0.1;
const KNEW = T('knew') - 0.12, LENS = WT('knew', 'will') - 0.15;
const S1 = T('coyle') - 0.15, S1T = T('coyle2') - 0.2, BOOTS = WT('coyle2', 'glass') - 0.1;
const S2 = T('wren') - 0.15, S2T = T('wren2') - 0.2, RENT = WT('wren2', 'yes') - 0.1;
const S3 = T('vane3') - 0.15, S3T = T('vane4') - 0.2, POINT = WT('vane4', 'look') - 0.15;
const GRID = T('turn') - 0.15;
const CD0 = TE('turn') + 0.12, CD1 = CD0 + 8;
const PIN = T('pinned') - 0.08;
const END = T('follow') - 0.2, WALKE0 = END + 0.1, WALKE1 = DUR + 0.2;
const AWAY = [0, -60, 0];
const ROBE = (t) => t < CRASH0;

// ------------------------------------------------------------------ poses
const STAND = (pos, yaw, x = {}) => ({ pos, yaw, kneeL: 4, kneeR: 4, hipL: [-2, 0, 2], hipR: [-2, 0, -2], ...x });
const hangL = { sh: [-6, 0, 10], el: -20 }, hangR = { sh: [-6, 0, -10], el: -20 };
const behindL = { ik: [0.06, 0.86, -0.2], pole: [0.8, -0.2, 0.6] }, behindR = { ik: [-0.06, 0.86, -0.2], pole: [-0.8, -0.2, 0.6] };
const lampUpL = { ik: [0.22, 1.22, 0.32], pole: [0.8, -0.6, -0.2] };          // Coyle's lantern held out in front
const candleR = { ik: [-0.12, 0.92, 0.26], pole: [-0.8, -0.6, -0.2] };      // Wren's candle at her chest
const HIDEP = () => STAND(AWAY, 0, {});
// the lineup: every suspect on the same spot on the pavement, in front of the smashed window, the glass at their feet
const LINE_POS = [1.4, 0, -0.95];

// Holmes: at his window in his dressing gown (hook); off to the coat stand; up the street to the glass; to the lens;
// home along the street at the end
const H_WIN = [-7.9, 0, 0.6];
const holmesSegs = [
  [-9, (t) => {
    const look = ez(t, LENS0, LENS0 + 0.7, ease.cubicInOut);
    return STAND(H_WIN, 180, { expr: t > SMUG ? 'smug' : 'deducing', head: [lerp(-6, 2, look), lerp(-38, 0, look), 0], chest: breathe(t, 0.6), armL: hangL, armR: hangR });
  }],
  [COAT, (t) => {
    const P = walk([[-8.15, 1.0], [-8.25, 1.55], [-8.35, 2.12]], COAT + 0.15, COAT + 1.4, {}, { endYaw: -70 })(t);
    const reach = ez(t, COAT + 1.4, COAT + 1.9, ease.cubicInOut);
    const tgt = toRoot(holmes, [-8.9, 1.5, 2.25], P.pos, P.yaw);
    return { ...P, expr: 'smug', head: [-4, 0, 0], armL: hangL, armR: reach > 0 ? { ik: [lerp(-0.2, tgt[0], reach), lerp(0.85, tgt[1], reach), lerp(0.2, tgt[2], reach)], pole: [-0.8, -0.6, -0.2] } : hangR };
  }, 0],
  [CRASH0, HIDEP, 0],
  [LOOK1, (t) => {
    const P = walk([[-2.9, -1.75], [-0.2, -1.65]], LOOK1 + 0.05, LOOK2 - 0.05, {}, { endYaw: 75 })(t);
    return { ...P, expr: 'deducing', armL: hangL, armR: hangR };
  }, 0],
  [LOOK2, (t) => {
    const up = ez(t, LOOK3 - 0.1, LOOK3 + 0.5, ease.cubicInOut);
    return STAND([-0.2, 0, -1.65], lerp(75, 45, up), { expr: up > 0.6 ? 'smug' : 'deducing', head: [lerp(34, -12, up), 0, 0], chest: [lerp(10, -2, up), 0, 0], armL: hangL, armR: { ik: [-0.12, 1.02, 0.18], pole: [-0.8, -0.6, -0.2] } });
  }, 0],
  [KNEW, (t) => {
    const lens = ez(t, LENS, LENS + 0.5);
    return STAND([-0.15, 0, -1.55], 185, { expr: t > LENS ? 'smug' : 'deducing', head: [lerp(-10, 0, lens), lerp(-40, 0, lens), 0], chest: breathe(t, 0.6), armL: hangL, armR: { ik: [-0.2, 0.86, 0.12], pole: [-0.8, -0.6, -0.2] } });
  }, 0],
  [S1, HIDEP, 0],
  [END, (t) => walk([[-0.4, -1.55], [-9.6, -0.9]], WALKE0, WALKE1 + 2.0, { expr: 'smug', armL: hangL, armR: hangR })(t), 0],
];

// Mr. Vane: out of the door at a run; arms up, "Thieves!"; points at the window. In the shop by the empty case.
const V_OUT = [-0.75, 0, -1.05], V_SHOP = [1.5, 0, 2.6];
const vaneSegs = [
  [-9, HIDEP],
  [VANE0, (t) => {
    const P = walk([[-1.6, 0.9], [-1.55, -0.35], [V_OUT[0], V_OUT[2]]], RUN, RUN + 1.25, {}, { endYaw: 195, step: 1.6, accel: 0.2 })(t);
    const up = ez(t, SHOUT - 0.25, SHOUT + 0.1) * (1 - ez(t, WIN - 0.2, WIN + 0.15));
    const pt = ez(t, WIN - 0.2, WIN + 0.2);
    const talk = talking(t, 'vane', 10);
    const armsUpL = { ik: [0.3, 1.75, 0.18], pole: [1, -0.4, 0] }, armsUpR = { ik: [-0.3, 1.75, 0.18], pole: [-1, -0.4, 0] };
    const pointL = { ik: [0.55, 1.35, 0.25], pole: [0.8, -0.6, -0.2] };
    return { ...P, expr: t > SHOUT - 0.2 ? (talk ? 'vaneShout' : 'vaneT') : 'look', head: [-2, pt * 25, 0], chest: [-4 * up, pt * 10, 0],
      armL: pt > 0 ? pointL : up > 0 ? armsUpL : hangL, armR: up > 0 ? armsUpR : hangR };
  }, 0],
  [CASE0, HIDEP, 0],
  [THREE0, (t) => STAND([0.05, 0, -0.65], 200, { expr: 'vaneHurt', head: [-4, 20, 0], chest: breathe(t, 0.8), armL: { ik: [0.5, 1.3, 0.25], pole: [0.8, -0.6, -0.2] }, armR: hangR }), 0],
  [LOOK1, HIDEP, 0],
  [S3, (t) => {
    const talk = talking(t, 'vane4');
    const pt = ez(t, POINT - 0.2, POINT + 0.3, ease.cubicInOut);
    const tgt = toRoot(vane, [0.75, 1.8, 1.9], V_SHOP, -8);
    return STAND(V_SHOP, -8, { expr: talk ? 'vaneT' : 'vaneHurt', head: [0, lerp(0, -28, pt), 0], chest: [breathe(t, 0.7)[0], lerp(0, -14, pt), 0],
      armR: pt > 0 ? { ik: [lerp(-0.14, tgt[0], pt), lerp(1.12, tgt[1], pt), lerp(0.26, tgt[2], pt)], pole: [-0.8, -0.2, 0.6] } : { ik: [-0.14, 1.12, 0.26], pole: [-0.8, -0.6, -0.2] },
      armL: { ik: [0.14, 1.12, 0.26], pole: [0.8, -0.6, -0.2] } });
  }, 0],
  [GRID, HIDEP, 0],
  [END, (t) => STAND([-1.55, 0, -0.45], 160, { expr: 'vaneHurt', head: [12, 0, 0], armL: behindL, armR: behindR }), 0],
];

// Mr. Coyle: up the pavement with his lantern into the glass; answers standing in it; walks Mr. Vane in at the end
const C_GLASS = [1.75, 0, -1.05];
const coyleSegs = [
  [-9, HIDEP],
  [THREE0, (t) => {
    const P = walk([[3.9, -2.2], [1.7, -1.35]], THREE0 - 0.3, THREE0 + 1.0, {}, { endYaw: 205 })(t);
    return { ...P, expr: 'coyleN', armL: lampUpL, armR: hangR };
  }, 0],
  [LOOK1, HIDEP, 0],
  [S1, (t) => {
    const talk = talking(t, 'coyle2');
    const down = ez(t, BOOTS - 0.2, BOOTS + 0.3) * (1 - ez(t, TE('coyle2') - 0.1, TE('coyle2') + 0.4));
    return STAND(C_GLASS, 182, { expr: talk ? 'coyleT' : 'coyleN', head: [down * 22, 0, 0], chest: breathe(t, 0.6), armL: lampUpL, armR: hangR });
  }, 0],
  [S2, HIDEP, 0],
  [END, (t) => STAND([-0.95, 0, -0.75], 220, { expr: 'coyleN', chest: breathe(t, 0.5), armL: lampUpL, armR: { ik: [-0.3, 1.25, 0.3], pole: [-0.8, -0.6, -0.2] } }), 0],
];

// Miss Wren: in the shop doorway with her candle; then on the back stairs, coming down; answers at the foot
const stairY = (x) => clamp(-0.72 - x, 0, 2.2);
const wrenSegs = [
  [-9, HIDEP],
  [THREE0, (t) => STAND([-1.15, 0, -0.4], 165, { expr: 'look', chest: breathe(t, 0.5), armL: { ik: [0.1, 1.02, 0.24], pole: [0.8, -0.6, -0.2] }, armR: candleR }), 0],
  [LOOK1, HIDEP, 0],
  [S2, (t) => {
    const P = walk([[-1.35, 4.62], [-0.55, 4.5]], S2 + 0.1, S2T - 0.1, {}, { endYaw: 140, step: 0.9 })(t);
    P.pos = [P.pos[0], stairY(P.pos[0]), P.pos[2]];
    const talk = talking(t, 'wren2');
    const sly = t > RENT && !talk;
    return { ...P, expr: talk ? 'wrenT' : sly ? 'wrenSly' : 'wrenN', head: [P._d > 0.9 ? 0 : 14, 0, 0], chest: breathe(t, 0.5), armL: { ik: [0.1, 1.0, 0.24], pole: [0.8, -0.6, -0.2] }, armR: candleR };
  }, 0],
  [S3, HIDEP, 0],
];
// the lineup poses for the grid panels
const LINEUP = {
  coyle: (t) => STAND(LINE_POS, 180, { expr: 'coyleN', chest: breathe(t, 0.5), armL: lampUpL, armR: hangR }),
  wren: (t) => STAND(LINE_POS, 180, { expr: 'wrenN', chest: breathe(t, 0.5), armL: { ik: [0.1, 1.0, 0.24], pole: [0.8, -0.6, -0.2] }, armR: candleR }),
  vane: (t) => STAND(LINE_POS, 180, { expr: 'vaneHurt', chest: breathe(t, 0.5), armL: hangL, armR: hangR }),
};

// ------------------------------------------------------------------ the clocks in the shop: midnight
function setClocks(t) {
  const s = 12 * 3600 + (t - SMASH) * 3;
  for (const c of CLOCKS) {
    const ss = s + c.ofs * 60;
    const m = (ss / 60) % 60, h = (ss / 3600) % 12;
    c.m.rotation.z = -m / 60 * Math.PI * 2;
    c.h.rotation.z = -h / 12 * Math.PI * 2;
  }
  for (const p of PENDS) p.p.rotation.z = p.amp * Math.sin(p.rate * t + p.ph);
}

// ------------------------------------------------------------------ camera: held frames, slow push-ins, no float
const S_ = ease.sineInOut;
const SHOTS = [
  // think you can beat Sherlock Holmes? at his window, two doors down, the candle beside him
  [-9, { eye: [-7.85, 1.68, -2.5], look: [-7.85, 1.6, 0.6], fov: 36, ap: 1.0 }, { eye: [-7.85, 1.68, -2.25], look: [-7.85, 1.61, 0.6], fov: 35, ap: 1.0 }],
  // before he had his coat on: inside the room, he goes for the coat stand
  [COAT, { eye: [-7.05, 1.6, 0.2], look: [-8.75, 1.4, 2.2], fov: 50, ap: 0 }, { eye: [-7.1, 1.6, 0.3], look: [-8.75, 1.4, 2.2], fov: 49, ap: 0 }],
  // midnight, a crash of glass: the street from across the road
  [CRASH0, { eye: [-0.3, 1.8, -8.8], look: [0.4, 1.7, 0], fov: 50, ap: 0 }, { eye: [-0.3, 1.8, -8.2], look: [0.4, 1.68, 0], fov: 49, ap: 0 }],
  // Mr. Vane runs out
  [VANE0, { eye: [-0.15, 1.5, -4.7], look: [-0.95, 1.2, -0.5], fov: 48, ap: 0 }, { eye: [-0.18, 1.5, -4.45], look: [-0.95, 1.22, -0.5], fov: 47, ap: 0 }],
  // inside: the ruby's case stands open. Empty.
  [CASE0, { eye: [0.9, 1.52, 2.05], look: [0.9, 1.08, 3.0], fov: 40, ap: 1.0 }, { eye: [0.9, 1.48, 2.3], look: [0.9, 1.07, 3.0], fov: 38, ap: 1.0 }],
  // within a minute, three people are there: the shop front, the glass across the pavement
  [THREE0, { eye: [0.35, 2.3, -6.7], look: [0.3, 0.9, -0.6], fov: 56, ap: 0 }, { eye: [0.35, 2.25, -6.4], look: [0.3, 0.9, -0.6], fov: 55, ap: 0 }],
  // Holmes walked up the street
  [LOOK1, { eye: [3.0, 1.35, -3.95], look: [-1.0, 0.8, -1.6], fov: 50, ap: 0 }, { eye: [2.9, 1.35, -3.9], look: [-1.0, 0.8, -1.6], fov: 49, ap: 0 }],
  // he looked at the pavement: the glass, low
  [LOOK2, { eye: [-0.55, 0.8, -3.05], look: [1.3, 0.05, -0.95], fov: 50, ap: 0 }, { eye: [-0.5, 0.78, -2.95], look: [1.3, 0.05, -0.95], fov: 49, ap: 0 }],
  // and he knew: up at the window
  [LOOK3, { eye: [1.05, 1.05, -0.3], look: [-0.2, 1.5, -1.65], fov: 46, ap: 0 }, { eye: [1.02, 1.06, -0.36], look: [-0.2, 1.51, -1.65], fov: 45, ap: 0 }],
  // he knew. Will you?
  [KNEW, { eye: [-0.3, 1.68, -3.35], look: [-0.15, 1.66, -1.55], fov: 40, ap: 1.5 }, { eye: [-0.3, 1.68, -3.2], look: [-0.15, 1.67, -1.55], fov: 39, ap: 1.5 }],
  // suspect 1: Mr. Coyle, standing in the glass
  [S1, { eye: [1.3, 1.45, -4.7], look: [1.65, 1.05, -1.05], fov: 50, ap: 0 }, { eye: [1.32, 1.45, -4.5], look: [1.65, 1.05, -1.05], fov: 49, ap: 0 }],
  [S1T, { eye: [1.56, 1.62, -3.25], look: [1.72, 1.48, -1.05], fov: 42, ap: 1.0 }, { eye: [1.57, 1.62, -3.12], look: [1.72, 1.49, -1.05], fov: 41, ap: 1.0 }],
  // suspect 2: Miss Wren on the back stairs
  [S2, { eye: [0.9, 1.45, 2.45], look: [-0.9, 1.4, 4.45], fov: 54, ap: 0 }, { eye: [0.85, 1.45, 2.55], look: [-0.9, 1.4, 4.45], fov: 53, ap: 0 }],
  [S2T, { eye: [0.3, 1.38, 3.2], look: [-0.5, 1.28, 4.45], fov: 44, ap: 1.0 }, { eye: [0.27, 1.38, 3.27], look: [-0.5, 1.29, 4.45], fov: 43, ap: 1.0 }],
  // suspect 3: Mr. Vane by the empty case, the window behind
  [S3, { eye: [1.1, 1.45, 4.5], look: [1.2, 1.3, 1.5], fov: 52, ap: 0 }, { eye: [1.1, 1.45, 4.4], look: [1.2, 1.3, 1.5], fov: 51, ap: 0 }],
  [S3T, { eye: [1.3, 1.58, 4.4], look: [1.45, 1.45, 2.0], fov: 44, ap: 0.6 }, { eye: [1.31, 1.58, 4.3], look: [1.45, 1.46, 2.0], fov: 43, ap: 0.6 }],
  // the grid (the main camera rests; the panels have their own)
  [GRID, { eye: [0, 1.6, -30], look: [0, 1.6, -20], fov: 40 }, { eye: [0, 1.6, -30], look: [0, 1.6, -20], fov: 40 }],
  // tomorrow's case is harder: Holmes walks home along the glittering street
  [END, { eye: [1.8, 1.6, -4.9], look: [-2.8, 1.35, -1.2], fov: 50, ap: 0 }, { eye: [1.6, 1.6, -4.9], look: [-3.6, 1.35, -1.1], fov: 49, ap: 0 }],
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
const INSHOP = (t) => (t >= CASE0 && t < THREE0) || (t >= S2 && t < GRID);
const INROOM = (t) => t >= COAT && t < CRASH0;

// the lineup panels: the same camera for all three
const PANEL_FOV = 36;
const PANEL_A = { eye: [1.4, 1.06, -4.75], look: [1.4, 0.98, -0.95] }, PANEL_B = { eye: [1.4, 1.06, -4.6], look: [1.4, 0.98, -0.95] };
const PANELS = [
  { c: coyle, k: 'coyle', name: 'MR. COYLE', said: '"I was on my rounds. I heard the crash and ran."' },
  { c: wren, k: 'wren', name: 'MISS WREN', said: '"I came down the back stairs. Yes, I owe him rent."' },
  { c: vane, k: 'vane', name: 'MR. VANE', said: '"I was fast asleep upstairs. Look at my window!"' },
];

// ------------------------------------------------------------------ light & grade
const G = {
  night: { bloom: 0.42, thr: 0.82, expo: 1.12, sat: 1.04, con: 1.08, vig: 0.34, lift: [0.006, 0.01, 0.02], gain: [1.0, 0.99, 1.04], fade: 0, fadeCol: [0, 0, 0] },
  lamp: { bloom: 0.36, thr: 0.86, expo: 1.08, sat: 1.06, con: 1.06, vig: 0.32, lift: [0.012, 0.008, 0.006], gain: [1.05, 1.0, 0.94], fade: 0, fadeCol: [0, 0, 0] },
};
function gradeFor(t) {
  let g = INSHOP(t) || INROOM(t) || inGrid(t) ? G.lamp : G.night;
  if (inGrid(t)) g = G.night;
  if (t < 0.45) g = { ...g, fade: 1 - ez(t, 0, 0.45) };
  if (t >= END) g = { ...g, fade: ez(t, DUR - 1.1, DUR - 0.05) };
  return g;
}
const presetFor = (t) => INSHOP(t) || INROOM(t) ? 'indoor' : 'street';
const sunFor = () => [0.45, 0.85, -0.6];

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
const flick = (t, ph = 0) => 1 + 0.06 * Math.sin(t * 17 + ph) + 0.04 * Math.sin(t * 29 + ph * 2);
function seek(t, panel = -1) {
  // ---- characters
  holmes.disguise(ROBE(t) && panel < 0 ? 'robe' : 'none'); gown.hair.visible = ROBE(t) && panel < 0;
  poseSeq(holmes, t, holmesSegs);
  poseSeq(vane, t, vaneSegs);
  poseSeq(coyle, t, coyleSegs);
  poseSeq(wren, t, wrenSegs);
  if (panel >= 0) {
    for (const c of [holmes, vane, coyle, wren]) applyPose(c, HIDEP());
    const P = PANELS[panel];
    applyPose(P.c, LINEUP[P.k](t));
  }
  // ---- the room, the shop, the glass
  setClocks(t);
  const smashed = t >= SMASH || panel >= 0;
  shop.paneWhole.visible = !smashed; shop.paneBroken.visible = smashed;
  shards.at(panel >= 0 ? 99 : t, SMASH);
  shop.rubyCase.open(1);
  shop.door.rotation.y = (t >= VANE0 && t < CASE0) || (t >= THREE0 && t < LOOK1) || t >= END ? -1.3 : 0;
  room.coatOnStand.visible = !(t >= CRASH0); room.hatOnStand.visible = room.coatOnStand.visible;
  // props in hands: Coyle's lantern, Wren's candle
  const coyleShown = panel === 0 || (panel < 0 && ((t >= THREE0 && t < LOOK1) || (t >= S1 && t < S2) || t >= END));
  if (coyleShown) placeAt(lantern, wpos(coyle.parts.armL.hand, [0, -0.04, 0.02])); else lantern.visible = false;
  const wrenShown = panel === 1 || (panel < 0 && ((t >= THREE0 && t < LOOK1) || (t >= S2 && t < S3)));
  if (wrenShown) placeAt(candle, wpos(wren.parts.armR.hand, [0, -0.07, 0.02])); else candle.visible = false;
  candle.userData.flame.scale.set(0.011, 0.024 * flick(t), 0.011);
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
  const pre = panel >= 0 ? 'street' : presetFor(t);
  env.update(t, [[-1e6, pre], [1e6, pre]], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.5, 30), sunDir: sunFor(t) });
  prac.begin();
  const inside = panel < 0 && INSHOP(t), inRoom = panel < 0 && INROOM(t);
  if (wrenShown) prac.put(wpos(candle, [0, 0.5, 0.45]), '#ffc878', 0.3 * flick(t), 2.4, 1.8);
  if (coyleShown) prac.put(wpos(lantern, [0, -0.1, 0.15]), '#ffd090', 1.0, 3.5, 1.6);
  if (inside) {
    prac.put(shop.LAMP, '#ffcf88', 1.5, 6, 1.3);
    prac.put([0.6, 2.8, 2.2], '#ffe0b0', 0.55, 5, 1.4);
    prac.put([1.4, 1.9, -0.6], '#9ab4e8', 0.7, 5, 1.4);      // moonlight and the street lamp through the window
  } else if (inRoom || (panel < 0 && t < COAT)) {
    prac.put(room.CANDLE, '#ffc878', 0.6 * flick(t, 1), 3.2, 1.6);
    prac.put(room.LAMP, '#ffd8a0', 1.1, 4.5, 1.4);
    prac.put([-7.85, 1.9, -0.6], '#ffe2b8', 0.5, 3.5, 1.5);   // a soft key on his face through the window
    prac.put([-7.8, 3.0, -2.3], '#ffd898', 0.6, 5, 1.4);     // the gas lamp outside
  } else {
    // the street: the gas lamps nearest the shot, the shop's lamp spilling out of the window
    const f = cs.look;
    const near = [...street.LAMPS].sort((a, b) => Math.hypot(a[0] - f[0], a[2] - f[2]) - Math.hypot(b[0] - f[0], b[2] - f[2]));
    for (const L of near.slice(0, 2)) prac.put(L, '#ffcf80', 2.2, 9, 1.2);
    prac.put([1.4, 1.7, 0.9], '#ffc070', smashed ? 1.3 : 1.0, 5, 1.3);
    prac.put([-7.8, 1.6, 0.8], '#ffc878', 0.7, 3.5, 1.5);    // Holmes's window
  }
  prac.end();
  setRim(camera, [0.3, 0.6, 0.75], inside || inRoom ? '#ffe2b8' : '#a8c0f0', 0.5);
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

const SERIES = 'BEAT HOLMES  ·  CASE 07';
const BEATS = [
  [-9, 'THE BROKEN WINDOW', 'beat holmes?', 'holmes?'],
  [COAT, 'THE BROKEN WINDOW', 'before his coat', 'coat'],
  [CRASH0, 'THE STREET · 12:00 AM', 'the crash', 'crash'],
  [VANE0, 'THE STREET · 12:00 AM', 'the ruby', 'ruby'],
  [CASE0, 'VANE\'S ANTIQUES · 12:00 AM', 'the case is empty', 'empty'],
  [THREE0, 'THE STREET · 12:01 AM', 'three there', 'there'],
  [LOOK1, 'THE STREET · 12:02 AM', 'holmes looks', 'looks'],
  [KNEW, 'THE STREET · 12:02 AM', 'he knew. will you?', 'you?'],
  [S1, 'SUSPECT 1 · THE STREET', 'i ran', 'ran'],
  [S2, 'SUSPECT 2 · UPSTAIRS', 'i owe him', 'owe'],
  [S3, 'SUSPECT 3 · THE SHOP', 'look at my window', 'window'],
  [GRID, 'TWO CLUES · BOTH ON SCREEN', 'who took it?', 'took'],
  [CD0, 'COYLE, WREN OR VANE?', null, null],
  [CD1, 'COYLE, WREN OR VANE?', 'drop a name', 'name'],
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
const HOT = /^(beat|holmes|coat|midnight|crash|glass|sleeping|vane|thieves|smashed|window|ruby|case|empty|three|minute|pavement|knew|coyle|watchman|rounds|ran|boots|wren|lodger|stairs|owe|rent|crime|asleep|street|thief|turn|took|name|right|wrong|everyone|pinned|peeking|score|harder)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', vane: 'Vane', coyle: 'Coyle', wren: 'Wren', mr: 'Mr', miss: 'Miss', i: 'I', "i'm": "I'm", "you're": "you're", "tomorrow's": "tomorrow's", "that's": "that's", "ruby's": "ruby's" };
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
  { c: vane, name: 'MR. VANE', t0: RUN + 1.4, t1: CASE0 },
  { c: coyle, name: 'MR. COYLE', t0: S1 + 0.25, t1: S2 },
  { c: wren, name: 'MISS WREN', t0: S2T - 0.1, t1: S3 },
  { c: vane, name: 'MR. VANE', t0: S3 + 0.25, t1: GRID },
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

// the grid: background, three columns rising in, labels, each suspect's line, the ring, the banner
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
    for (const c of [holmes, vane, coyle, wren]) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
    if (tt >= SMASH && tt < SMASH + 1.2) for (const s of shards.S.slice(0, 30)) { s.m.updateMatrixWorld(true); ps.push(new THREE.Vector3().setFromMatrixPosition(s.m.matrixWorld).toArray()); }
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
    for (const [nm, c] of [['holmes', holmes], ['vane', vane], ['coyle', coyle], ['wren', wren]]) {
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
  cues: { LENS0, SMUG, COAT, CRASH0, SMASH, VANE0, RUN, SHOUT, WIN, CASE0, THREE0, LOOK1, LOOK2, LOOK3, KNEW, LENS, S1, S1T, BOOTS, S2, S2T, RENT, S3, S3T, POINT, GRID, CD0, CD1, PIN, END, WALKE0, DUR, CUTS },
};
window.__dbg = { holmesSegs, lines, seek, holmes, vane, coyle, wren, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene, faceCheck, faceBox, tagLayout, shards };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
