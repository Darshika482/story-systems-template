// BEAT HOLMES, case 02: The Long Candle.
// Every frame is seek(t), a pure function of time. A storm hits the Crane Inn at eight; the power goes; Mrs. Crane
// hands out new candles and lights them herself; the bridge floods. At ten the cash box is found forced and empty.
// Holmes knocks on three doors. Two candles have burned down to stubs in two hours; Miss Dove's is still full length,
// because it wasn't burning while she "wrote letters". The video never says so: it stops on a grid of the three
// suspects (each candle in the same spot) and a countdown; the answer goes in the pinned comment.
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, setOutlineWidth, makeCanvas, INK } from '../src/toon.js';
import { deg } from '../src/rig.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, poseBlend, walkParts, along, pathLen } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildNotepad } from '../ep2/lib/home.js';
import { addApron } from '../s2e1/lib/sets1.js';
import { stormPane, buildInn, buildBridge, buildBar, buildCorridor, buildBedroom, buildTable, buildDesk, buildChair, buildCards, buildBoots, buildSampleCase, buildLetters, buildTeacup, buildInkwell, buildBooks, buildCellar, buildCandle, buildMatch, buildLamp, addSoot, addBigKey, addShawl, addPen } from './lib/sets2.js';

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
PRESETS.storm = { ...PRESETS.night, top: C_('#121a2a'), hor: C_('#2a3850'), sun: C_('#a9bdff'), sunI: 0.7, hemiS: C_('#7088c0'), hemiG: C_('#1d2826'), hemiI: 0.8, fog: C_('#1a2436'), fogN: 14, fogF: 70, night: 0, cloud: C_('#283048'), sunDisc: 0 };
PRESETS.inside = { ...PRESETS.storm, top: C_('#0a0e18'), hor: C_('#121826'), sunI: 0.3, hemiS: C_('#6070a0'), hemiG: C_('#2a2420'), hemiI: 0.5, fogN: 40, fogF: 160 };
PRESETS.barlit = { ...PRESETS.inside, sunI: 0.5, hemiS: C_('#ffe2b8'), hemiG: C_('#5a4030'), hemiI: 1.05 };

const inn = buildInn(scene);
const BR = [-60, 0, 0];
const bridge = buildBridge(scene, BR);
const BAR = [60, 0, 0];
const bar = buildBar(scene, BAR);
const COR = [100, 0, 0];
const cor = buildCorridor(scene, COR);
const R2 = [140, 0, 0], R3 = [160, 0, 0], CEL = [180, 0, 0];
buildBedroom(scene, R2, { paper: ['#6a7a5a', '#7a8a68', 'leaf'], seed: 1 });
buildBedroom(scene, R3, { paper: ['#e2c8c8', '#ecd6d4', 'dot'], seed: 2 });
const cellar = buildCellar(scene, CEL);
const at = (base, x, z, y = 0) => [base[0] + x, base[1] + y, base[2] + z];

// Room 2: Mr. Fenwick at a table with a game of patience; his candle burned to a stub; boots and case by the door
const F_TABLE = at(R2, -0.5, 1.95), F_SEAT = at(R2, -0.5, 2.5);
buildTable(scene, F_TABLE, { w: 0.95, d: 0.62 });
const fChair = buildChair(scene, F_SEAT, Math.PI);
buildCards(scene, add3_(F_TABLE, [-0.12, 0.745, -0.02]));
const fCandle = buildCandle(scene, 0.035); fCandle.g.position.set(...add3_(F_TABLE, [0.33, 0.74, -0.1]));
buildBoots(scene, at(R2, -1.7, 0.55), 0.4);
buildSampleCase(scene, at(R2, -1.85, 1.7), Math.PI / 2);
// Room 3: Miss Dove at her writing desk; her candle still full length; letters, ink, a cup of tea
const D_DESK = at(R3, -0.45, 2.0), D_SEAT = at(R3, -0.45, 2.55);
buildDesk(scene, D_DESK);
const dChair = buildChair(scene, D_SEAT, Math.PI);
buildLetters(scene, add3_(D_DESK, [0.02, 0.76, -0.1]), 0.1);
buildInkwell(scene, add3_(D_DESK, [0.2, 0.76, 0.12]));
buildTeacup(scene, add3_(D_DESK, [-0.34, 0.76, -0.08]));
buildBooks(scene, add3_(D_DESK, [-0.32, 0.76, 0.18]), 0.3);
const dCandle = buildCandle(scene, 0.2); dCandle.g.position.set(...add3_(D_DESK, [0.36, 0.76, -0.04]));
// the cellar: Mr. Rook at the fuse box; his candle a stub on a barrel
const rCandle = buildCandle(scene, 0.04); rCandle.g.position.set(...at(CEL, cellar.BARREL[0], cellar.BARREL[2], cellar.BARREL[1]));
// the bar: three new candles in a row; Mrs. Crane's match and lamp; Holmes's own candle (a stub too: two hours)
const BAR_C = [-0.28, 0, 0.28].map((x) => { const c = buildCandle(scene, 0.2); c.g.position.set(...at(BAR, x, 1.85, bar.BAR_TOP)); return c; });
const match = buildMatch(scene); match.g.matrixAutoUpdate = false;
const lamp = buildLamp(scene); lamp.g.matrixAutoUpdate = false;
const hCandle = buildCandle(scene, 0.05); hCandle.g.matrixAutoUpdate = false;
function add3_(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }

// ------------------------------------------------------------------ cast
const holmes = buildHolmesCast(); scene.add(holmes.root);
holmes.parts.magnifier.visible = false; holmes.parts.pipe.visible = false;
const note = buildNotepad(scene); note.g.matrixAutoUpdate = false;
{ const x = note.canvas.getContext('2d'); x.fillStyle = '#fbf8ee'; x.fillRect(0, 0, 300, 420); x.strokeStyle = '#9fc3dc'; x.lineWidth = 3; for (let y = 60; y < 420; y += 36) { x.beginPath(); x.moveTo(10, y); x.lineTo(290, y); x.stroke(); } x.fillStyle = '#2a1d17'; x.font = '700 30px Poppins'; x.fillText('CRANE INN', 24, 50); x.font = '600 24px Poppins'; for (const [i, s] of ['Fenwick - room 2', 'Dove - room 3', 'Rook - cellar'].entries()) x.fillText(s, 24, 120 + i * 72); note.page.map.needsUpdate = true; }

const crane = buildPerson({ name: 'crane', style: 'coat', coat: '#7a2f3a', belt: '#5a2028', top: '#7a2f3a', pants: '#5a2028', skin: '#efc6a6', hair: '#8a7a6a', hairStyle: 'bun', h: 0.94, shoes: '#3a2a2a', browColor: '#6a5a4a', belly: 1.15 });
addApron(crane, '#efe8d8'); scene.add(crane.root);
const fenwick = buildPerson({ name: 'fenwick', style: 'suit', top: '#8a7350', pants: '#6a5a40', tie: '#2f4f7a', skin: '#eab896', hair: '#5a4030', hairStyle: 'bald', mustache: true, belly: 1.25, h: 0.98, shoes: '#3a2a20', browColor: '#4a3020' });
scene.add(fenwick.root);
const dove = buildPerson({ name: 'dove', style: 'shirt', top: '#8f86c0', top2: '#fbf8ee', pants: '#4a4060', skin: '#f4d0b6', hair: '#c9874a', hairStyle: 'bun', glasses: true, lipstick: true, h: 0.93, shoes: '#3a2a3a', browColor: '#9a6a3a' });
addShawl(dove, '#e6d6ea'); addPen(dove, 'R'); scene.add(dove.root);
const rook = buildPerson({ name: 'rook', style: 'uniform', top: '#2f3a5a', pants: '#262c40', skin: '#d8a682', hair: '#2a2420', hairStyle: 'short', hat: 'police', hatColor: '#2f3a5a', h: 1.04, shoes: '#1a1614', browColor: '#2a2018' });
addSoot(rook); addBigKey(rook); scene.add(rook.root);

Object.assign(crane.exprs, {
  busy: { eye: [4.0, 4.6], brow: [18, 2, 18, 2], mouth: 'flat' },
  gasp: { eye: [5.2, 7.0], brow: [24, -3, 24, -3], mouth: 'open', sclera: true },
  fenN: { eye: [3.6, 3.8], lid: 0.25, brow: [14, 5, 14, 5], mouth: 'flat' },
  fenT: { eye: [3.6, 3.8], lid: 0.25, brow: [14, 5, 14, 5], mouth: 'open' },
  doveN: { eye: [4.0, 5.2], brow: [21, -2, 21, -2], mouth: 'smile' },
  doveT: { eye: [4.0, 5.2], brow: [21, -2, 21, -2], mouth: 'open' },
  rookN: { eye: [4.0, 4.4], lid: 0.35, brow: [15, -6, 15, -6], mouth: 'frown' },
  rookT: { eye: [4.0, 4.4], lid: 0.35, brow: [15, -6, 15, -6], mouth: 'open' },
});
patchRim(scene);
const prac = new Practicals(scene, 9);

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
    return { pos: [x, 0, z], yaw, ...walkParts((d / step) * Math.PI * 2, 'walk', amt), ...ex };
  };
}
const breathe = (t, k = 1) => [1.5 * Math.sin(t * 2.1) * k, 0, 0];
// mouth flaps while a quoted chunk is spoken: open on the front of each word, shut in the gaps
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
// a world point in a character's root space (for IK targets)
function toRoot(c, p, pos, yaw) {
  const dx = p[0] - pos[0], dz = p[2] - pos[2], a = deg(yaw);
  return [dx * Math.cos(a) - dz * Math.sin(a), p[1], dx * Math.sin(a) + dz * Math.cos(a)];
}

// ------------------------------------------------------------------ beat times
const LIFT0 = 0.2, LENS0 = WT('dare', 'beat') - 0.05, SMUG = WT('dare', 'holmes') - 0.1;
const EXTW = T('dark') - 0.15, BOLT1 = WT('dark', 'dark') + 0.05;
const SIGN = T('storm') - 0.1, BOLT2 = WT('storm', 'storm') + 0.1;
const BARW = T('out') - 0.15, OUT = WT('out', 'out') + 0.08;
const LIGHT = WT('out', 'gives') - 0.12, STRIKE = WT('out', 'gives') + 0.05;
const LIT = [WT('out', 'candle') - 0.05, WT('out', 'lights', 1) + 0.05, WT('out', 'herself') + 0.1];
const BRIDGE = T('bridge') - 0.12, BOLT3 = WT('bridge', 'nobody') - 0.1;
const BOXW = T('box') - 0.12, FORCED = WT('box', 'forced') - 0.15;
const KNOCKW = T('knock') - 0.15, WALK0 = KNOCKW + 0.1, WALK1 = WT('knock', 'knocked') - 0.15, KNOCK = WT('knock', 'knocked');
const KNEW = T('knew') - 0.12, LENS = WT('knew', 'will') - 0.15;
const S1 = T('fen') - 0.15, S1T = T('fen2') - 0.2;
const S2 = T('dove') - 0.15, S2T = T('dove2') - 0.2;
const S3 = T('rook') - 0.15, S3T = T('rook2') - 0.2;
const GRID = T('turn') - 0.15;
const CD0 = TE('turn') + 0.12, CD1 = CD0 + 8;
const PIN = T('pinned') - 0.08;
const END = T('follow') - 0.2, RAISE = WT('follow', "tomorrow's") - 0.1, BLOW = WT('follow', 'harder') + 0.05;
const BOLTS = [[0.9, 0.4], [BOLT1, 1], [BOLT2, 0.9], [BOLT3, 0.8], [S2 + 0.5, 0.25], [END + 0.3, 0.7]];
// the lightning: a double flicker per strike
const flash = (t) => { let f = 0; for (const [b, k] of BOLTS) { const u = t - b; if (u >= 0 && u < 0.6) f = Math.max(f, k * (Math.exp(-u * 18) + 0.7 * Math.exp(-Math.pow((u - 0.16) * 22, 2)))); } return Math.min(f, 1.2); };

// ------------------------------------------------------------------ poses
const STAND = (pos, yaw, x = {}) => ({ pos, yaw, kneeL: 4, kneeR: 4, hipL: [-2, 0, 2], hipR: [-2, 0, -2], ...x });
const SIT = (pos, yaw, seat, x = {}) => ({ pos, yaw, seat, hipL: [-88, 0, 6], hipR: [-88, 0, -6], kneeL: 86, kneeR: 92, ankleL: -6, ankleR: -4, chest: [6, 0, 0], ...x });
const noteHand = { ik: [0.12, 1.12, 0.3], pole: [0.8, -0.4, -0.3] };
const candleLow = { ik: [-0.2, 1.02, 0.3], pole: [-0.8, -0.6, -0.2] };
const candleUp = { ik: [-0.07, 1.48, 0.26], pole: [-0.8, -0.6, -0.2] };

// Holmes
const H_HOOK = at(COR, 0.1, 3.3);
const H_W0 = at(COR, -0.1, 0.4), H_KN = at(COR, 0.42, 1.95);
const H_KNEW = at(COR, 0.3, 4.35);
const H_R2 = at(R2, -1.45, 0.75), H_R3 = at(R3, -1.45, 0.75), H_CEL = at(CEL, 0.9, 0.7);
const H_WIN = at(COR, -0.48, 5.55);
const xz = (p) => [p[0], p[2]];
const holmesSegs = [
  [-9, (t) => {
    const up = ez(t, LIFT0, LIFT0 + 0.7, ease.cubicInOut);
    const lens = ez(t, LENS0, LENS0 + 0.5);
    return STAND(H_HOOK, 180, { expr: t > SMUG ? 'smug' : 'deducing', head: [lerp(10, -2, lens), lerp(-28, 0, lens), 0], chest: breathe(t), armL: { sh: [-6, 0, 10], el: -20 },
      armR: { ik: [lerp(-0.2, -0.12, up), lerp(1.0, 1.3, up), lerp(0.3, 0.22, up)], pole: [-0.8, -0.6, -0.2] } });
  }],
  [KNOCKW, (t) => {
    if (t < WALK1) return walk([xz(H_W0), xz(H_KN)], WALK0, WALK1, { expr: 'deducing', armR: candleLow, armL: noteHand }, { endYaw: 90 })(t);
    const k = ez(t, KNOCK - 0.12, KNOCK) * (1 - ez(t, KNOCK + 0.55, KNOCK + 0.8));
    const rap = k * 0.03 * Math.max(0, Math.sin((t - KNOCK) * 26));
    return STAND(H_KN, 90, { expr: 'deducing', head: [2, -10, 0], chest: breathe(t), armR: candleLow,
      armL: { ik: [lerp(0.12, 0.08, k), lerp(1.12, 1.42, k), lerp(0.3, 0.5 + rap, k)], pole: [0.8, -0.4, -0.3] } });
  }, 0],
  [KNEW, (t) => {
    const lens = ez(t, LENS, LENS + 0.4);
    return STAND(H_KNEW, lerp(90, 125, lens), { expr: t > LENS ? 'smug' : 'deducing', head: [lerp(4, 0, lens), lerp(-6, 30, lens), 0], chest: breathe(t), armL: noteHand,
      armR: { ik: [lerp(-0.2, -0.08, lens), lerp(1.02, 1.42, lens), lerp(0.3, 0.27, lens)], pole: [-0.8, -0.6, -0.2] } });
  }, 0],
  [S1, (t) => STAND(H_R2, yawTo(xz(H_R2), xz(F_SEAT)), { expr: 'deducing', armR: candleLow, armL: noteHand, head: [6, 0, 0], chest: breathe(t) }), 0],
  [S2, (t) => STAND(H_R3, yawTo(xz(H_R3), xz(D_SEAT)), { expr: 'deducing', armR: candleLow, armL: noteHand, head: [6, 0, 0], chest: breathe(t) }), 0],
  [S3, (t) => STAND(H_CEL, yawTo(xz(H_CEL), [CEL[0] - 1.75, 1.75]), { expr: 'deducing', armR: candleLow, armL: noteHand, head: [6, 0, 0], chest: breathe(t) }), 0],
  [GRID, () => STAND([0, 0, -40], 0, {}), 0],
  [END, (t) => {
    const up = ez(t, RAISE, RAISE + 0.5, ease.cubicInOut);
    const blow = ez(t, BLOW - 0.15, BLOW + 0.05) * (1 - ez(t, BLOW + 0.5, BLOW + 0.8));
    return STAND(H_WIN, -90, { expr: blow > 0.3 ? 'cough' : (t > RAISE ? 'smug' : 'deducing'), head: [lerp(-4, 6, up), lerp(0, 4, up), 0], chest: breathe(t), armL: { sh: [-6, 0, 10], el: -20 },
      armR: { ik: [lerp(-0.2, -0.03, up), lerp(1.02, 1.5, up), lerp(0.3, 0.24, up)], pole: [-0.8, -0.6, -0.2] } });
  }, 0],
];

// Mrs. Crane: behind the bar; at ten, at the sideboard with her lamp, a hand to her cheek
const CR_BAR = at(BAR, 0.0, 2.45), CR_BOX = at(BAR, 0.6, 3.85);
const wick = (i) => { const p = BAR_C[i].g.position; return [p[0], p[1] + BAR_C[i].top - 0.01, p[2]]; };
const craneSegs = [
  [-9, (t) => {
    // the match travels candle to candle; before the strike, her hands rest on the bar
    let tgt = null;
    if (t >= STRIKE - 0.3) {
      const k = [0, 1, 2].map((i) => ez(t, LIT[i] - 0.35, LIT[i] - 0.05));
      const p0 = [CR_BAR[0] + 0.15, 1.3, CR_BAR[2] - 0.32];
      let p = p0;
      for (let i = 0; i < 3; i++) { const w = wick(i); p = [lerp(p[0], w[0], k[i]), lerp(p[1], w[1] + 0.01, k[i]), lerp(p[2], w[2], k[i])]; }
      tgt = toRoot(crane, p, CR_BAR, 180);
    }
    const lean = t > STRIKE - 0.3 ? 14 : 4;
    return STAND(CR_BAR, 180, { expr: t > OUT && t < STRIKE ? 'gasp' : 'busy', chest: [lean, 0, 0], head: [10, 0, 0],
      armR: tgt ? { ik: tgt, pole: [-0.8, -0.6, -0.4] } : { ik: [-0.22, 1.08, 0.38], pole: [-0.8, -0.6, -0.4] },
      armL: { ik: [0.22, 1.08, 0.36], pole: [0.8, -0.6, -0.4] } });
  }],
  [BOXW, (t) => STAND(CR_BOX, 160, { expr: 'gasp', head: [2, 14, 3 * Math.sin(t * 1.4)], chest: [4, 0, 0],
    armL: { ik: [0.16, 1.18, 0.3], pole: [0.8, -0.7, -0.3] },
    armR: { ik: [-0.1, 0.06, 0.09], space: 'headJ', pole: [-0.9, -0.8, 0.1] } }), 0],
];
// Mr. Fenwick: seated, laying out a card; on "since the lights went out" a shrug of the hands
const fenSegs = [[-9, (t) => {
  const talk = talking(t, 'fen2');
  const flick = ez((t + 0.4) % 3.2, 2.2, 2.5) * (1 - ez((t + 0.4) % 3.2, 2.7, 3.0));
  return SIT(F_SEAT, 180, fChair.seat, { expr: talk ? 'fenT' : 'fenN', head: [8, -6 + 4 * Math.sin(t * 0.7), 0], chest: [8, 0, 0],
    armR: { ik: [-0.2, 0.83 + 0.05 * flick, 0.42 + 0.06 * flick], pole: [-0.8, -0.4, -0.4] }, armL: { ik: [0.24, 0.8, 0.4], pole: [0.8, -0.4, -0.4] } });
}]];
// Miss Dove: seated, pen to paper, writing small strokes; she looks up and smiles while she talks
const doveSegs = [[-9, (t) => {
  const talk = talking(t, 'dove2');
  const up = t > S2T ? 1 : 0;
  const w = 0.012 * Math.sin(t * 9) * (1 - up * 0.7);
  return SIT(D_SEAT, 180, dChair.seat, { expr: talk ? 'doveT' : 'doveN', head: [lerp(16, 2, up), -4, 4], chest: [10, 0, 0],
    armR: { ik: [-0.08 + w, 0.81, 0.5], pole: [-0.8, -0.4, -0.4] }, armL: { ik: [0.22, 0.8, 0.42], pole: [0.8, -0.4, -0.4] } });
}]];
// Mr. Rook: at the fuse box, his left hand on the lever, turning to answer
const RK = at(CEL, -1.78, 1.75);
const rookSegs = [[-9, (t) => {
  const talk = talking(t, 'rook2');
  const turn = t > S3T - 0.3 ? 1 : 0.2;
  const fus = cellar.FUSE;
  const lever = toRoot(rook, at(CEL, fus[0] + 0.12, fus[2] + 0.34, fus[1] + 0.05), RK, 165);
  return STAND(RK, 165, { expr: talk ? 'rookT' : 'rookN', head: [4, lerp(-40, -6, turn), 0], chest: breathe(t, 1.2),
    armL: { ik: lever, pole: [0.8, -0.6, -0.2] }, armR: { ik: [-0.24, 0.95 + 0.04 * Math.sin(t * 1.3), 0.18], pole: [-0.8, -0.6, -0.2] } });
}]];

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const SHOTS = [
  // think you can beat Sherlock Holmes? the corridor, his candle coming up to his face
  [-9, { eye: at(COR, 0.02, 1.2, 1.5), look: at(COR, 0.08, H_HOOK[2] - COR[2], 1.4), fov: 40, ap: 2 }, { eye: at(COR, 0.02, 1.45, 1.52), look: at(COR, 0.08, H_HOOK[2] - COR[2], 1.46), fov: 37, ap: 2 }],
  // yesterday was the warm-up: the inn on its hill, in the rain
  [EXTW, { eye: [-1.4, 1.2, -13], look: [0, 3.2, 6], fov: 46, ap: 0 }, { eye: [-1.1, 1.35, -10.5], look: [0, 3.3, 6], fov: 42, ap: 0 }],
  // a storm hits the Crane Inn: the sign
  [SIGN, { eye: [0.9, 1.75, 0.6], look: [2.5, 2.4, 3.25], fov: 42, ap: 1.2 }, { eye: [1.05, 1.8, 0.9], look: [2.5, 2.42, 3.25], fov: 40, ap: 1.2 }],
  // the lights go out: the bar
  [BARW, { eye: at(BAR, -0.4, -0.9, 1.6), look: at(BAR, 0.1, 2.3, 1.2), fov: 46, ap: 0 }, { eye: at(BAR, -0.32, -0.55, 1.58), look: at(BAR, 0.1, 2.3, 1.22), fov: 44, ap: 0 }],
  // a new candle for everyone, lit by her own hand
  [LIGHT, { eye: at(BAR, 0.0, -0.05, 1.52), look: at(BAR, 0.0, 2.1, 1.36), fov: 42, ap: 1.2 }, { eye: at(BAR, 0.0, 0.12, 1.5), look: at(BAR, 0.0, 2.1, 1.37), fov: 40, ap: 1.2 }],
  // the river floods the bridge
  [BRIDGE, { eye: at(BR, -4.2, -6.2, 2.1), look: at(BR, 0.3, 1.0, 0.6), fov: 40, ap: 0 }, { eye: at(BR, -3.9, -5.7, 2.0), look: at(BR, 0.3, 1.0, 0.6), fov: 38, ap: 0 }],
  // at ten: Mrs. Crane with her lamp
  [BOXW, { eye: at(BAR, 0.84, 1.85, 1.66), look: at(BAR, 0.84, 4.2, 1.22), fov: 46, ap: 1.2 }, { eye: at(BAR, 0.84, 2.0, 1.65), look: at(BAR, 0.84, 4.2, 1.22), fov: 44, ap: 1.2 }],
  // forced open and empty: the box
  [FORCED, { eye: at(BAR, 1.38, 3.9, 1.78), look: at(BAR, 1.08, 4.5, 1.08), fov: 40, ap: 1.5 }, { eye: at(BAR, 1.36, 3.98, 1.74), look: at(BAR, 1.08, 4.5, 1.08), fov: 38, ap: 1.5 }],
  // Holmes was stranded here too: the corridor, the first door
  [KNOCKW, { eye: at(COR, -0.5, 4.7, 1.58), look: at(COR, 0.15, 1.2, 1.3), fov: 46, ap: 0 }, { eye: at(COR, -0.3, 4.45, 1.58), look: at(COR, 0.5, 1.9, 1.35), fov: 44, ap: 0 }],
  // by the third door, he knew. Will you?
  [KNEW, { eye: at(COR, 0.82, 3.15, 1.62), look: at(COR, 0.3, 4.35, 1.58), fov: 38, ap: 2 }, { eye: at(COR, 0.8, 3.3, 1.63), look: at(COR, 0.3, 4.35, 1.6), fov: 35, ap: 2 }],
  // suspect 1: room 2
  [S1, { eye: at(R2, 0.9, -0.9, 1.75), look: at(R2, -0.5, 2.1, 0.95), fov: 50, ap: 0 }, { eye: at(R2, 0.8, -0.7, 1.72), look: at(R2, -0.5, 2.1, 0.95), fov: 48, ap: 0 }],
  [S1T, { eye: at(R2, -0.3, 0.45, 1.4), look: at(R2, -0.38, 2.3, 1.08), fov: 42, ap: 1.2 }, { eye: at(R2, -0.3, 0.65, 1.38), look: at(R2, -0.38, 2.3, 1.08), fov: 40, ap: 1.2 }],
  // suspect 2: room 3
  [S2, { eye: at(R3, 0.9, -0.9, 1.75), look: at(R3, -0.45, 2.1, 0.95), fov: 50, ap: 0 }, { eye: at(R3, 0.8, -0.7, 1.72), look: at(R3, -0.45, 2.1, 0.95), fov: 48, ap: 0 }],
  [S2T, { eye: at(R3, -0.3, 0.55, 1.32), look: at(R3, -0.33, 2.3, 1.0), fov: 40, ap: 1.2 }, { eye: at(R3, -0.3, 0.85, 1.3), look: at(R3, -0.33, 2.3, 1.0), fov: 37, ap: 1.2 }],
  // suspect 3: the cellar
  [S3, { eye: at(CEL, 1.1, -1.0, 1.75), look: at(CEL, -1.2, 1.8, 1.0), fov: 50, ap: 0 }, { eye: at(CEL, 1.0, -0.8, 1.72), look: at(CEL, -1.2, 1.8, 1.0), fov: 48, ap: 0 }],
  [S3T, { eye: at(CEL, -1.45, -0.35, 1.62), look: at(CEL, -1.45, 1.75, 1.48), fov: 44, ap: 1.2 }, { eye: at(CEL, -1.45, -0.15, 1.62), look: at(CEL, -1.45, 1.75, 1.5), fov: 42, ap: 1.2 }],
  // the grid (the main camera rests; the panels have their own)
  [GRID, { eye: [0, 1.6, -12], look: [0, 1.6, 0], fov: 40 }, { eye: [0, 1.6, -12], look: [0, 1.6, 0], fov: 40 }],
  // tomorrow's case is harder: Holmes at the window, the storm outside; he blows out his candle
  [END, { eye: at(COR, -0.1, 7.6, 1.6), look: at(COR, -0.6, 5.5, 1.45), fov: 42, ap: 1.5 }, { eye: at(COR, -0.14, 7.35, 1.6), look: at(COR, -0.6, 5.5, 1.47), fov: 39, ap: 1.5 }],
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
const EXTERIOR = (t) => (t >= EXTW && t < BARW) || (t >= BRIDGE && t < BOXW);

// the three panels: each its own camera, a slow drift; each candle sits in the same spot (left of the face)
const PANEL_FOV = 23;
const PANELS = [
  { name: 'MR. FENWICK', a: { eye: at(R2, -0.62, 0.2, 1.3), look: at(R2, -0.62, 2.4, 1.1) }, b: { eye: at(R2, -0.62, 0.34, 1.3), look: at(R2, -0.62, 2.4, 1.1) }, focus: at(R2, -0.5, 2.2, 1.0) },
  { name: 'MISS DOVE', a: { eye: at(R3, -0.57, 0.2, 1.3), look: at(R3, -0.57, 2.4, 1.1) }, b: { eye: at(R3, -0.57, 0.34, 1.3), look: at(R3, -0.57, 2.4, 1.1) }, focus: at(R3, -0.45, 2.2, 1.0) },
  { name: 'MR. ROOK', a: { eye: at(CEL, -1.5, -0.75, 1.52), look: at(CEL, -1.5, 1.75, 1.4) }, b: { eye: at(CEL, -1.5, -0.6, 1.52), look: at(CEL, -1.5, 1.75, 1.4) }, focus: at(CEL, -1.6, 1.7, 1.4) },
];

// ------------------------------------------------------------------ light & grade
const G = {
  storm: { bloom: 0.42, thr: 0.95, expo: 1.12, sat: 0.92, con: 1.1, vig: 0.42, lift: [0.0, 0.01, 0.04], gain: [0.88, 0.96, 1.12], fade: 0, fadeCol: [0, 0, 0] },
  candle: { bloom: 0.55, thr: 0.88, expo: 1.1, sat: 1.04, con: 1.08, vig: 0.46, lift: [0.012, 0.006, 0.02], gain: [1.08, 0.98, 0.88], fade: 0, fadeCol: [0, 0, 0] },
  barlit: { bloom: 0.4, thr: 1.0, expo: 1.04, sat: 1.04, con: 1.06, vig: 0.36, lift: [0.012, 0.006, 0.02], gain: [1.06, 1.0, 0.9], fade: 0, fadeCol: [0, 0, 0] },
};
const mixG = (A, B, k) => { const o = {}; for (const f of Object.keys(A)) o[f] = Array.isArray(A[f]) ? A[f].map((x, i) => lerp(x, B[f][i], k)) : lerp(A[f], B[f], k); return o; };
function gradeFor(t) {
  if (inGrid(t)) return G.candle;
  if (EXTERIOR(t)) return { ...G.storm, expo: G.storm.expo + 0.35 * flash(t) };
  let g = G.candle;
  if (t >= BARW && t < LIGHT) g = t < OUT ? G.barlit : { ...G.candle, fade: 0.55 * (1 - ez(t, STRIKE, STRIKE + 0.3)) };
  if (t < LIFT0 + 0.3) g = { ...g, fade: 1 - ez(t, 0, LIFT0 + 0.3) };                                   // up from the black the film ends on
  if (t >= BLOW) g = { ...g, fade: ez(t, BLOW + 0.1, BLOW + 0.45) };
  return g;
}
const presetFor = (t, panel) => panel >= 0 ? 'inside' : EXTERIOR(t) ? 'storm' : (t >= BARW && t < OUT) ? 'barlit' : 'inside';

// ------------------------------------------------------------------ seek(t)
function setCam(eye, look, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...look); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t, panel = -1) {
  // ---- characters
  poseSeq(holmes, t, holmesSegs);
  poseSeq(crane, t, craneSegs); poseSeq(fenwick, t, fenSegs); poseSeq(dove, t, doveSegs); poseSeq(rook, t, rookSegs);
  note.g.visible = t >= KNOCKW && t < GRID;
  if (note.g.visible) attach(note.g, holmes.parts.armL.hand, [0.0, -0.06, 0.05], [deg(-70), 0, deg(-10)], 1.25);
  else note.g.visible = false;
  attach(hCandle.g, holmes.parts.armR.hand, [0.0, -0.075, 0.03], [0, 0, 0], 0.78);
  hCandle.g.visible = t < GRID || t >= END;
  // the match: struck, carried candle to candle, shaken out
  match.g.visible = t >= STRIKE && t < LIT[2] + 0.4;
  if (match.g.visible) attach(match.g, crane.parts.armR.hand, [0, -0.08, 0.02], [deg(-20), 0, 0]);
  match.flame.scale.setScalar(Math.min(spring(t, STRIKE, { freq: 6, damp: 0.4 }), 1.5) * (1 - ez(t, LIT[2] + 0.2, LIT[2] + 0.35)) * 0.012 + 1e-4);
  lamp.g.visible = t >= BOXW && t < KNOCKW;
  if (lamp.g.visible) attach(lamp.g, crane.parts.armL.hand, [0.0, -0.1, 0.02], [0, 0, 0]);
  // ---- the candles
  const lit = (i) => t >= GRID ? 0 : clamp(spring(t, LIT[i], { freq: 4, damp: 0.5 }), 0, 1.2);
  BAR_C.forEach((c, i) => { c.set(t, t >= BARW && t < BRIDGE ? lit(i) : 0, i * 2.3); c.g.visible = t >= BARW && t < BRIDGE; });
  fCandle.set(t, 1, 1.1); dCandle.set(t, 1, 4.7); rCandle.set(t, 1, 2.9);
  const out = t >= BLOW ? 1 - ez(t, BLOW, BLOW + 0.12) : 1;
  hCandle.set(t, out, 0.5);
  lamp.flame.scale.set(1, 1 + 0.06 * Math.sin(t * 11), 1);
  // ---- the world
  inn.sign.rotation.x = 0.22 * Math.sin(t * 2.3) + 0.08 * Math.sin(t * 5.1);
  bridge.waterT.offset.set(0, -t * 0.35);
  bridge.foams.forEach((f, i) => { f.scale.x = 0.12 + 0.04 * Math.sin(t * 6 + i); });
  const fl = flash(t);
  stormPane.emissiveIntensity = 0.06 + 2.2 * fl;
  inn.glowM.emissiveIntensity = 1.3 * (1 + 0.06 * Math.sin(t * 9));
  const barOn = t < OUT || t >= BRIDGE ? 1 : 0;
  bar.bulbM.emissiveIntensity = 1.4 * barOn; bar.bulbM.color.set(barOn ? '#fff0c8' : '#4a4436');

  // ---- camera
  let cs;
  if (panel >= 0) {
    const P = PANELS[panel], u = ramp(t, GRID, END);
    const eye = P.a.eye.map((x, i) => lerp(x, P.b.eye[i], u)), look = P.a.look.map((x, i) => lerp(x, P.b.look[i], u));
    const full = 2 * Math.atan(Math.tan(deg(PANEL_FOV) / 2) * (H / BAND_H)) * 180 / Math.PI;
    setCam(eye, look, full);
    cs = { eye, look, fov: full, dist: Math.hypot(...sub3(look, eye)), focus: Math.hypot(...sub3(P.focus, eye)), ap: 1.2 };
  } else {
    cs = rig.at(t);
    setCam(cs.eye, cs.look, cs.fov);
  }
  // ---- light
  const pre = presetFor(t, panel);
  const p = env.update(t, [[-1e6, pre], [1e6, pre]], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 3.5, 14), sunDir: [0.35, 0.7, -0.62] });
  if (pre === 'storm') { env.hemi.intensity = p.hemiI * (1 + 2.6 * fl); env.sun.intensity = p.sunI * (1 + 3 * fl); }
  prac.begin();
  const up = (p, k = 0.16) => [p[0], p[1] + k, p[2]];
  // the bar: the lamps before the power goes, then the three candles; at ten, her lamp
  if (barOn && t < BRIDGE) prac.put(at(BAR, 0, 1.9, 1.9), '#ffd9a0', 1.4, 7, 1.1);
  if (t >= BOXW && t < KNOCKW) prac.put(up(lamp.flameAt(), 0.2), '#ffb866', 0.8, 5, 1.2);
  if (match.g.visible) prac.put(wpos(match.flame), '#ffb060', 0.7 * (1 - ez(t, LIT[2] + 0.2, LIT[2] + 0.35)), 3, 1.3);
  BAR_C.forEach((c, i) => { if (t >= BARW && t < BRIDGE && lit(i) > 0.01) prac.put(up(c.flameAt()), '#ffb866', 0.5 * Math.min(1, lit(i)), 3.5, 1.3); });
  prac.put(up(fCandle.flameAt()), '#ffb866', 0.9, 4.2, 1.3);
  prac.put(up(dCandle.flameAt()), '#ffb866', 0.9, 4.2, 1.3);
  prac.put(up(rCandle.flameAt()), '#ffb866', 0.95, 4.4, 1.3);
  if (hCandle.g.visible && out > 0.01) prac.put(up(hCandle.flameAt(), 0.2), '#ffb866', 0.7 * out, 4.2, 1.3);
  prac.put(at(COR, -0.9, 5.6, 1.6), '#a9c2ff', 2.4 * fl, 5, 1);                       // lightning through the corridor window
  prac.end();
  setRim(camera, [0.3, 0.6, 0.75], pre === 'storm' ? '#a9c2ff' : '#ffcf8a', pre === 'storm' ? 0.7 + fl : 0.5);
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

// ---- the grid geometry (canvas px)
const PX = Math.round(W * 0.06), PW = W - 2 * PX, PGAP = Math.round(26 * SCALE);
const PY0 = Math.round(H * 0.205), PH = Math.round((H * 0.735 - PY0 - 2 * PGAP) / 3);
const BAND_H = Math.round(W * PH / PW);                      // the slice of a full render a panel shows
const panelY = (i) => PY0 + i * (PH + PGAP);

// ---- type
const Y = '#ffd23f', NAVY = '#121a2e';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const BEATS = [
  [-9, 'THE LONG CANDLE', 'beat holmes?', 'holmes?'],
  [EXTW, 'THE LONG CANDLE', 'solved in the dark', 'dark'],
  [SIGN, 'THE CRANE INN · 8:00 PM', 'the storm', 'storm'],
  [BARW, 'THE BAR · 8:00 PM', 'the lights go out', 'out'],
  [LIGHT, 'THE BAR · 8:00 PM', 'a new candle each', 'new'],
  [BRIDGE, 'THE RIVER BRIDGE', 'nobody leaves', 'nobody'],
  [BOXW, 'THE BAR · 10:00 PM', 'the cash box is empty', 'empty'],
  [KNOCKW, 'UPSTAIRS · 10:05 PM', 'holmes knocks', 'knocks'],
  [KNEW, 'UPSTAIRS · 10:05 PM', 'he knew. will you?', 'you?'],
  [S1, 'SUSPECT 1 · ROOM 2', 'just me and my cards', 'cards'],
  [S2, 'SUSPECT 2 · ROOM 3', 'writing letters', 'letters'],
  [S3, 'SUSPECT 3 · THE CELLAR', 'fixing the fuses', 'fuses'],
  [GRID, 'LOOK CLOSELY', 'who took it?', 'took'],
  [CD0, 'FENWICK, MISS DOVE OR ROOK?', null, null],
  [CD1, 'FENWICK, MISS DOVE OR ROOK?', 'drop a name', 'name'],
  [END, 'A NEW CASE EVERY DAY', 'it gets harder', 'harder'],
];
function drawTop(t) {
  let i = 0; while (i < BEATS.length - 1 && t >= BEATS[i + 1][0]) i++;
  const [t0, sub, head, hot] = BEATS[i];
  if (!inGrid(t)) {
    const gr = g.createLinearGradient(0, 0, 0, H * 0.24);
    gr.addColorStop(0, 'rgba(6,8,16,0.8)'); gr.addColorStop(0.6, 'rgba(6,8,16,0.42)'); gr.addColorStop(1, 'rgba(6,8,16,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.24);
  }
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = Y; g.font = font(700, 30); spaced('BEAT HOLMES  ·  CASE 02', W / 2, H * 0.04, 5);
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
const HOT = /^(beat|holmes|dark|screen|storm|crane|inn|out|new|candle|herself|floods|bridge|nobody|ten|cash|forced|empty|stranded|three|doors|third|knew|fenwick|room|cards|dove|letters|eight|thing|rook|cellar|fuses|nothing|thief|turn|emptied|name|right|wrong|everyone|pinned|peeking|score|harder)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', crane: 'Crane', fenwick: 'Fenwick', dove: 'Dove', rook: 'Rook', mrs: 'Mrs', mr: 'Mr', miss: 'Miss', i: 'I', "i've": "I've", "i'm": "I'm", "didn't": "didn't", "tomorrow's": "tomorrow's" };
const ABBR = /^(mr|mrs)\.$/i;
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
  { c: crane, name: 'MRS. CRANE', t0: BARW + 0.25, t1: LIGHT },
  { c: fenwick, name: 'MR. FENWICK', t0: S1 + 0.25, t1: S2 },
  { c: dove, name: 'MISS DOVE', t0: S2 + 0.25, t1: S3 },
  { c: rook, name: 'MR. ROOK', t0: S3 + 0.25, t1: GRID },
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
    const x = clamp((_p.x + 1) * W / 2, W * 0.22, W * 0.78), y = clamp((1 - _p.y) * H / 2, H * 0.2, H * 0.7);
    tagBox(T_.name, x, y, Math.min(spring(t, T_.t0, { freq: 3, damp: 0.5 }), 1.1));
  }
}

// rain over the exterior shots: slanted streaks, a pure function of time
const RAIN = Array.from({ length: 260 }, (_, i) => { const h = (k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); }; return { x: h(1), y: h(2), v: 0.9 + 0.6 * h(3), l: 0.03 + 0.05 * h(4), a: 0.18 + 0.3 * h(5), near: h(6) < 0.15 }; });
function rain(t) {
  g.save(); g.lineCap = 'round';
  const slant = 0.18;
  for (const d of RAIN) {
    const sp = d.v * (d.near ? 2.2 : 1.4);
    const y = ((d.y + t * sp) % 1.2) - 0.1, x = ((d.x - slant * t * sp) % 1 + 1) % 1;
    const len = d.l * (d.near ? 2.2 : 1);
    g.strokeStyle = `rgba(200,215,240,${d.a * (d.near ? 0.7 : 1)})`; g.lineWidth = (d.near ? 3.2 : 1.6) * SCALE;
    g.beginPath(); g.moveTo(x * W, y * H); g.lineTo((x + slant * len * 0.56) * W, (y - len) * H); g.stroke();
  }
  g.restore();
  const fl = flash(t);
  if (fl > 0.01) { g.fillStyle = `rgba(210,225,255,${0.22 * fl})`; g.fillRect(0, 0, W, H); }
}

// the grid: background, three panels sliding in, labels, the countdown ring, the pinned banner
function gridBg() {
  g.fillStyle = NAVY; g.fillRect(0, 0, W, H);
  g.save(); g.globalAlpha = 0.06; g.strokeStyle = '#ffffff'; g.lineWidth = 2 * SCALE;
  for (let k = -H; k < W + H; k += 60 * SCALE) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k - H * 0.6, H); g.stroke(); }
  g.restore();
}
function drawPanel(i, t) {
  const slide = ease.cubicOut(ramp(t, GRID + i * 0.12, GRID + i * 0.12 + 0.45));
  const x = PX + (1 - slide) * W, y = panelY(i);
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 24 * SCALE; g.shadowOffsetY = 8 * SCALE;
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(x - 6 * SCALE, y - 6 * SCALE, PW + 12 * SCALE, PH + 12 * SCALE, 26 * SCALE); g.fill();
  g.shadowColor = 'transparent';
  g.beginPath(); g.roundRect(x, y, PW, PH, 20 * SCALE); g.clip();
  g.drawImage(renderer.domElement, 0, (H - BAND_H) / 2, W, BAND_H, x, y, PW, PH);
  g.restore();
  g.save(); g.font = font(800, 30); g.textBaseline = 'middle';
  const lw = g.measureText(PANELS[i].name).width + 34 * SCALE;
  g.fillStyle = '#1a1410'; g.beginPath(); g.roundRect(x + 18 * SCALE, y + 16 * SCALE, lw, 48 * SCALE, 12 * SCALE); g.fill();
  g.fillStyle = '#ffffff'; spaced(PANELS[i].name, x + 35 * SCALE, y + 42 * SCALE, 2);
  g.restore();
}
function drawRing(t) {
  if (t < CD0 - 0.2 || t >= CD1 + 0.2) return;
  const rem = clamp(CD1 - t, 0, 8), n = Math.max(1, Math.ceil(rem - 1e-6));
  const cx = W / 2, cy = H * 0.118, R = 60 * SCALE;
  const k = Math.min(spring(t, CD0 - 0.2, { freq: 3, damp: 0.5 }), 1.1) * (1 - ez(t, CD1, CD1 + 0.2));
  const tick = 1 + 0.08 * Math.exp(-((8 - rem) % 1) * 10);
  g.save(); g.translate(cx, cy); g.scale(k * tick, k * tick);
  g.fillStyle = 'rgba(10,14,28,0.9)'; g.beginPath(); g.arc(0, 0, R + 10 * SCALE, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.18)'; g.lineWidth = 12 * SCALE; g.beginPath(); g.arc(0, 0, R, 0, 7); g.stroke();
  g.strokeStyle = rem < 3 ? '#ff5a4a' : Y; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + (rem / 8) * Math.PI * 2); g.stroke();
  g.fillStyle = '#ffffff'; g.font = font(800, 64); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(n), 0, 4 * SCALE);
  g.restore();
  g.save(); g.globalAlpha = clamp(k, 0, 1); g.fillStyle = '#ffffff'; g.font = font(800, 34); g.textAlign = 'center'; g.textBaseline = 'middle';
  spaced('COMMENT YOUR ANSWER', W / 2, H * 0.176, 4); g.restore();
}
function drawPinned(t) {
  if (t < PIN || t >= END) return;
  const k = Math.min(spring(t, PIN, { freq: 3, damp: 0.5 }), 1.1);
  g.save(); g.translate(W / 2, panelY(2) + PH - 10 * SCALE); g.scale(k, k);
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
    for (const c of [holmes, crane, fenwick, dove, rook]) ps.push(headOf(c, 0), wpos(c.parts.armR.hand), wpos(c.parts.armL.hand), wpos(c.parts.legL.ankle));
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
  if (EXTERIOR(t)) rain(t);
  drawTags(t); drawTop(t); drawCaption(t);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 8); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  probe(t) { seek(t); const r = (v) => v.map((x) => +x.toFixed(2)); return { holmes: r(wpos(holmes.root)), eye: r(camera.position.toArray()) }; },
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end]),
  cues: { LIFT0, LENS0, SMUG, EXTW, BOLT1, SIGN, BOLT2, BARW, OUT, LIGHT, STRIKE, LIT, BRIDGE, BOLT3, BOXW, FORCED, KNOCKW, WALK0, WALK1, KNOCK, KNEW, LENS, S1, S1T, S2, S2T, S3, S3T, GRID, CD0, CD1, PIN, END, RAISE, BLOW, BOLTS, DUR, CUTS },
};
window.__dbg = { lines, seek, holmes, crane, fenwick, dove, rook, wpos, headOf, T, TE, WT, rig, camera, applyPose, THREE, scene };
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
