// SHERLOCK MEETS TRUMP.
// Every frame is seek(t), a pure function of time. A guest has been robbed. Holmes may have as many clues as he likes, at a price: every
// one of them is taxed, and at every cut a little more of the room has turned to gold. Then he learns what was stolen.
// In plain sight: a violin hangs on the wall. By the end it doesn't. He knocks on his own door, and that is the first sound of the film.
// A cartoon of a public figure, with a voice of our own. House rules: no text over a face (faceCheck), a calm camera (held, slow push-ins).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { toon, makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, hash, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildHolmesCast, buildPerson, applyPose, walkParts } from '../film/lib/cast.js';
import { buildRoom, BACK, FIRE_X, DESK, MANTEL_Y } from '../s3e4/lib/sets_221b.js';
import { buildViolin } from '../ep3/lib/props3.js';
import { buildTache } from '../s5e1/lib/set.js';
import { dressGuest, longTie, buildTag, buildGilding, buildPortrait, buildFront, buildRain, buildPrints, DOORX, WINX } from './lib/props.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;
const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
const WD = (k, w) => { const c = tl.chunks.find((x) => x.key === k); const x = c.words.find((y) => y.w.toLowerCase().startsWith(w)); return x ? x.t : c.start; };

// ------------------------------------------------------------------ world
await Promise.all([600, 700, 800].map((w) => document.fonts.load(`${w} 60px Poppins`, 'Ag0123')));
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.parlor = { ...PRESETS.overcast, top: C_('#3a3a40'), hor: C_('#5a5a60'), sun: C_('#fff0dc'), sunI: 0.6, hemiS: C_('#ffe8cc'), hemiG: C_('#5a4030'), hemiI: 1.0, fog: C_('#2a2420'), fogN: 30, fogF: 120, night: 0, cloudI: 0, sunDisc: 0 };
PRESETS.wet = { ...PRESETS.overcast, top: C_('#7c8a9c'), hor: C_('#aab6c4'), sun: C_('#e4ecf8'), sunI: 0.75, hemiS: C_('#ccd8ea'), hemiG: C_('#6a6a72'), hemiI: 1.05, fog: C_('#a4b0be'), fogN: 9, fogF: 40, night: 0, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false; env.dome.material.userData.outlineParameters = { visible: false };
const EX = 60;                                                              // the street is a long way from the sitting room
const room = buildRoom(scene), gild = buildGilding(room.R), PIC = buildPortrait(scene, [FIRE_X, 2.05, BACK + 0.07]);
const { v: VIO, bow: BOW } = buildViolin(scene); VIO.position.set(0.17, 1.9, BACK + 0.08); VIO.rotation.z = 0.12; VIO.scale.setScalar(1.15); BOW.position.set(0.36, 1.95, BACK + 0.05); BOW.rotation.z = 0.12;
const PRINTS = buildPrints(scene), FRONT = buildFront(scene, [EX, 0, 0]), RAIN = buildRain(scene);

// ------------------------------------------------------------------ cast
const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  proud: { eye: [4.0, 2.6], brow: [[22, 0], [22, 0]], mouth: 'smirk' },
  think: { eye: [4.0, 2.6], brow: [[12, 7], [19, 0]], mouth: 'line' },
  hard: { eye: [4.0, 3.2], brow: [[12, 8], [12, 8]], mouth: 'line' },
  caught: { eye: [4.9, 6.0], brow: [[25, -3], [25, -3]], mouth: 'line' },
  lost: { eye: [4.6, 5.6], brow: [[23, -7], [23, -7]], mouth: 'line' },
});
const TR = buildPerson({ name: 'guest', h: 1.07, belly: 1.28, skin: '#eda878', hair: '#e8b94a', hairStyle: 'short', style: 'suit', top: '#2c3a68', pants: '#26325a', tie: '#d8232e', browColor: '#c8902e' }); scene.add(TR.root); dressGuest(TR);
const WA = buildPerson({ name: 'watson', h: 0.96, belly: 1.16, skin: '#e6bc9c', hair: '#6a4a30', hairStyle: 'short', style: 'suit', top: '#6a5a3e', pants: '#4a3e30', tie: '#5a7a4a', browColor: '#5a3e28' }); scene.add(WA.root);
buildTache(WA.parts.headJ, 'bush', '#6a4a30').position.set(0, 0.056, 0.113); const GTIE = longTie(WA.parts.chest, '#f4b830', 0.85, 0.138);
for (const c of [TR, WA]) Object.assign(c.exprs, {
  boast: { eye: [4.2, 2.6], brow: [13, 4, 13, 4], mouth: 'flat' }, grand: { eye: [4.2, 3.4], brow: [21, -3, 21, -3], mouth: 'smirk' }, squint: { eye: [4.2, 1.9], brow: [11, 7, 11, 7], mouth: 'flat' },
  sorry: { eye: [4.2, 5.2], brow: [20, -11, 20, -11], mouth: 'flat' }, warm: { eye: [4.0, 4.6], brow: [20, -4, 20, -4], mouth: 'smile' },
});
// his hat, on somebody else
const HAT2 = HO.parts.hat.clone(true); TR.parts.headJ.add(HAT2); HAT2.position.set(0, 0.212, -0.004); HAT2.scale.setScalar(1.16); HAT2.visible = false;
// without it: a full head of dark hair
const HAIR = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, 1.62), toon('#1c1a20', { side: THREE.DoubleSide })); HO.parts.headJ.add(HAIR); HAIR.position.set(0, 0.118, -0.008); HAIR.rotation.x = -0.62; HAIR.scale.set(0.101, 0.116, 0.112); HAIR.castShadow = true;
patchRim(scene);
const prac = new Practicals(scene, 8);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _r = new THREE.Vector3();
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const nrm = (a) => { const L = Math.hypot(...a) || 1; return a.map((x) => x / L); };
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const D2R = Math.PI / 180;
const toLocal = (pos, yaw, w) => { const dx = w[0] - pos[0], dz = w[2] - pos[2], y = yaw * D2R; return [dx * Math.cos(y) - dz * Math.sin(y), w[1] - pos[1], dx * Math.sin(y) + dz * Math.cos(y)]; };

// ------------------------------------------------------------------ beat times
const S = (k) => T(k), E = (k) => TE(k);
const KN = [0.06, 0.33], OPEN = 0.62;                                          // two knocks (the third is the last sound of the film), and the door
const SOLD = WD('hat', 'sold') - 0.1, WORE = S('hat2') - 0.15, VGONE = E('hat2') + 0.25;
const REVEAL = E('this') + 0.2, OUT0 = E('last') + 0.22, SLAM = OUT0 + 0.3, SIGN = SLAM + 0.55, SASH = S('dental') - 0.3;
const SCORE = E('dental') + 0.35, TURN = S('end') - 0.35, KEND = [E('end') + 0.24, E('end') + 0.51, DUR - 0.06];
const RATE = [[WD('twenty', 'tariff'), 20], [WD('thirty', 'thirty'), 30], [S('fifty') + 0.08, 50], [WD('hundred', 'one') + 0.1, 100], [WD('point', 'two') + 0.05, 200], [WD('think', 'three') + 0.05, 300]];
const STAGES = [[S('shoe') - 0.15, 1], [S('hat') - 0.2, 2], [VGONE, 3], [S('fine') - 0.15, 4], [REVEAL, 5]];
const stageAt = (t) => STAGES.reduce((a, [t0, k]) => (t >= t0 ? k : a), 0);
const dark = () => false, outside = (t) => t >= OUT0;

// ------------------------------------------------------------------ talking
function talker(c, who) {
  const CHK = tl.chunks.filter((x) => x.who === who);
  return (t, base) => {
    if (!CHK.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05)) return base;
    const lv = Math.round(clamp(Math.max(venv(who, t + 0.03), 0.85 * venv(who, t - 0.02)) * 0.85, 0, 1) * 6), nm = `${base}~${lv}`;
    if (!c.exprs[nm]) c.exprs[nm] = { ...c.exprs[base], mouth: 'talk', open: lv / 6 };
    return nm;
  };
}
const talkH = talker(HO, 'holmes'), talkT = talker(TR, 'trump'), talkW = talker(WA, 'watson');
const near = (t, a, b, r = 0.25) => bump(t, a, b, r);

// ------------------------------------------------------------------ Holmes: calm, then poorer, then outside
const HP = [0.62, 0, -0.5], OP = [EX + DOORX, 0, 0.62];
function poseH(t) {
  const P = { pos: HP, yaw: -50, chest: [2 + 0.6 * Math.sin(t * 1.3), 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3] }; let hd = [2, 0, 0], ex = 'flat';
  let R = [-0.2, 0.86, 0.12], L = [0.2, 0.86, 0.12], fR = [0.05, -1, 0.2], pR = [1, 0, 0]; const fL = [-0.05, -1, 0.2], pL = [-1, 0, 0];
  const hand = (k, to, f, p) => { R = lerp3(R, to, k); if (k > 0.05) { fR = lerp3(fR, f, k); pR = lerp3(pR, p, k); } };
  if (t < OUT0) {
    hand(near(t, S('crumbs') - 0.7, E('own') + 0.1), [0.0, 1.36, 0.36], [0.3, 0.8, 0.4], [0.9, 0, 0.3]);
    if (t > S('crumbs') - 0.4) { ex = 'think'; hd = [6, 0, 0]; } for (const [t0] of RATE) { const k = bump(t, t0, t0 + 0.5, 0.1); P.chest[0] -= 7 * k; hd = [hd[0] + 5 * k, hd[1], hd[2]]; }
    if (t > RATE[0][0]) { ex = 'caught'; hd = [22, 0, 0]; } if (t > S('own') - 0.15) hd = [3, 0, 0]; if (t > S('shoe') - 0.2) { ex = 'think'; hd = [10, 0, 0]; } if (t > RATE[2][0]) { ex = 'flat'; hd = [3, 0, 0]; }
    hand(near(t, S('shoe') - 0.2, E('shoe') + 0.3), [-0.18, 1.04, 0.44], [0, -0.35, 1], [0, -1, -0.3]); hand(near(t, S('rain') - 0.25, E('rain') + 0.25), [-0.34, 1.32, -0.02], [-0.8, 0.3, -0.5], [0, 0, 1]);
    if (t > RATE[3][0]) ex = 'caught'; if (t > SOLD) { ex = 'lost'; hd = [4, 0, 0]; } hand(near(t, SOLD + 0.35, WORE + 0.2, 0.22), [-0.1, 1.77, 0.02], [0.9, 0.2, 0], [0, -1, 0]);
    if (t > VGONE) { ex = 'hard'; hd = [6, 0, 0]; } hand(near(t, VGONE + 0.25, WD('point', 'two')), [-0.2, 1.16, 0.46], [0, -0.45, 1], [0, -1, -0.4]);
    if (t > E('point') + 0.3) { ex = 'think'; hd = [2, 0, 6 * ez(t, E('point') + 0.4, E('point') + 0.8)]; } hand(near(t, E('point') + 0.4, WD('think', 'three')), [-0.03, 1.47, 0.17], [0.5, 0.75, -0.2], [0, 0, -1]);
    if (t > RATE[5][0]) { ex = 'caught'; hd = [4, 0, 0]; } if (t > S('fine') - 0.2) { ex = 'flat'; hd = [8 * bump(t, S('fine') - 0.15, S('fine') + 0.5), 0, 0]; } if (t > S('which') - 0.2) ex = 'think'; if (t > E('which') + 0.1) ex = 'caught';
    if (t > REVEAL) { ex = 'caught'; hd = [-6, 34 * Math.sin((t - REVEAL) * 2.6), 0]; } if (t > S('live') - 0.2) { ex = 'lost'; hd = [2, 0, 0]; }
    if (outside(t)) return P;
  } else if (t < TURN) {
    P.pos = OP; P.yaw = 6; P.pos = [OP[0] - 0.12, 0, OP[2] + 0.5]; ex = 'caught'; P.lift = -0.03 * bump(t, OUT0, OUT0 + 0.5, 0.15); P.chest[0] += 12 * bump(t, OUT0 - 0.2, OUT0 + 0.45, 0.2);
    const up = ez(t, SIGN + 0.45, SIGN + 0.8) * (1 - ez(t, SASH + 0.1, SASH + 0.4)); hd = [2 - 24 * up, 0, 0]; if (t > SASH) { ex = 'flat'; hd = lerp3([2, 0, 0], [2, 34, 0], bump(t, SASH + 0.05, E('dental') + 0.3, 0.25)); }
  } else {
    P.pos = OP; P.yaw = 180; ex = 'flat'; hd = [2, 0, 0]; const up = ez(t, TURN + 0.1, S('end') + 0.2), kn = KEND.reduce((a, k) => a + Math.exp(-(((t - k) / 0.055) ** 2)), 0);
    hand(up, [-0.12, 1.42, 0.41 + 0.105 * kn], [0.1, 0.72, 0.62], [0.1, -0.6, 0.75]);
  }
  P.armR = { ik: R, pole: [-0.8, -0.6, -0.3] }; P.armL = { ik: L, pole: [0.8, -0.6, -0.3] }; P.aimR = { finger: nrm(fR), palm: nrm(pR) }; P.aimL = { finger: nrm(fL), palm: nrm(pL) };
  P.head = hd; P.expr = talkH(t, ex); return P;
}

// ------------------------------------------------------------------ the guest: two hands that play an invisible accordion
const TP = [-0.62, 0, -0.5], WALK1 = 1.95;
function poseT(t) {
  const sp = clamp(venv('trump', t) * 1.4, 0, 1), P = { pos: TP, yaw: 50, chest: [0, 4 * Math.sin(t * 2.1), 0], head: [-4, 3 * Math.sin(t * 1.7), 3 * Math.sin(t * 2.6)], hipL: [0, 0, 4], hipR: [0, 0, -4] };
  let ex = 'boast'; if (t < S('great') - 0.15) { const u = clamp((t - OPEN) / (WALK1 - OPEN), 0, 1), k = Math.sin(u * Math.PI / 2); Object.assign(P, walkParts(k * 9.2, 'walk', Math.min(1, (1 - k) * 4))); P.pos = [lerp(-4.65, -3.0, k), 0, 1.02]; P.yaw = 84; P.head = [-3, 0, 2]; ex = 'grand'; }
  let w = 0.15 + 0.1 * Math.sin(t * 6.2), y = 1.13 + 0.03 * Math.sin(t * 9.1), z = 0.36; const k = Math.max(...tl.chunks.filter((c) => c.who === 'trump').map((c) => bump(t, c.start - 0.25, c.end + 0.35, 0.25)));
  let R = lerp3([-0.07, 0.99, 0.27], [-w, y, z], k), L = lerp3([0.07, 0.99, 0.27], [w, y, z], k), fR = lerp3([0.75, 0, 0.6], [0.05, 0.35, 1], k), fL = lerp3([-0.75, 0, 0.6], [-0.05, 0.35, 1], k), pR = lerp3([0.2, 0, -1], [1, 0, 0], k), pL = lerp3([-0.2, 0, -1], [-1, 0, 0], k);
  const one = (a, b) => { const j = bump(t, a, b, 0.15); if (j < 0.03) return; R = lerp3(R, [-0.27, 1.5 + 0.02 * Math.sin(t * 14), 0.32], j); fR = lerp3(fR, [0.05, 1, 0.15], j); pR = lerp3(pR, [0.2, 0, 1], j); };
  one(S('twenty') - 0.1, WD('twenty', 'twenty')); one(S('thirty') - 0.1, E('thirty') + 0.2); one(S('point') - 0.15, WD('point', 'two') + 0.2); one(S('hundred') - 0.1, WD('hundred', 'one')); one(S('this') - 0.2, E('this') + 0.3);
  if (t > E('twenty') && t < S('hat')) ex = 'squint'; { const j = bump(t, S('hat2') - 0.1, E('hat2') + 0.5, 0.2); if (t > WORE) ex = 'grand'; R = lerp3(R, [-0.17, 1.76, 0.12], j); if (j > 0.05) { fR = lerp3(fR, [0.5, 0.8, 0], j); pR = lerp3(pR, [0.9, -0.3, 0], j); } }
  if (t > S('think') - 0.2) { ex = 'squint'; } if (t > S('house') - 0.2) ex = 'grand'; if (t > S('last') - 0.1) ex = 'boast';
  if (t >= OUT0) { P.pos = [EX + DOORX + 0.2, 0.02, -0.55]; P.yaw = -4; ex = 'grand'; L = [0.2, 1.32 + 0.03 * Math.sin(t * 20), 0.34]; fL = [0, 1, 0.1]; pL = [0, 0, 1]; }
  P.chest[0] -= 3 * sp; P.armR = { ik: R, pole: [-0.9, -0.5, -0.3] }; P.armL = { ik: L, pole: [0.9, -0.5, -0.3] }; P.aimR = { finger: nrm(fR), palm: nrm(pR) }; P.aimL = { finger: nrm(fL), palm: nrm(pL) }; P.expr = talkT(t, ex); return P;
}
const WP = [1.62, 0, -1.1];
function poseW(t) {
  if (outside(t)) return { pos: [EX + WINX, -0.14, lerp(-0.5, -0.24, ez(t, SASH + 0.1, SASH + 0.45))], yaw: -8, chest: [30 * ez(t, SASH + 0.1, SASH + 0.5), 0, 0], head: [-22, -14, 0], expr: talkW(t, 'warm'), armR: { ik: [-0.24, 1.2, 0.36], pole: [-0.9, 0, -0.4] }, armL: { ik: [0.24, 1.2, 0.36], pole: [0.9, 0, -0.4] }, aimR: { finger: [0.4, 0, 1], palm: [0, -1, 0] }, aimL: { finger: [-0.4, 0, 1], palm: [0, -1, 0] } };
  const k = bump(t, WD('hat', 'out') - 0.2, SOLD + 0.4, 0.25), R = lerp3([-0.17, 0.82, 0.12], [-0.3, 1.08, 0.3], k), L = lerp3([0.17, 0.82, 0.12], [0.3, 1.08, 0.3], k);
  return { pos: WP, yaw: -24, chest: [3, 0, 0], head: [2, 0, 4 * k], expr: talkW(t, 'sorry'), armR: { ik: R, pole: [-0.7, -0.6, -0.3] }, armL: { ik: L, pole: [0.7, -0.6, -0.3] }, aimR: { finger: nrm(lerp3([0.05, -1, 0.2], [-0.4, 0.1, 1], k)), palm: nrm(lerp3([1, 0, 0], [0, 1, 0.2], k)) }, aimL: { finger: nrm(lerp3([-0.05, -1, 0.2], [0.4, 0.1, 1], k)), palm: nrm(lerp3([-1, 0, 0], [0, 1, 0.2], k)) } };
}

// ------------------------------------------------------------------ the tags: each one is stuck to whatever part of his coat is left
applyPose(HO, { pos: [0, 0, 0], yaw: 0, armR: { ik: [-0.5, 1.2, -0.2] }, armL: { ik: [0.5, 1.2, -0.2] } }); HO.root.updateMatrixWorld(true);
const ray = new THREE.Raycaster(), CH = HO.parts.chest, COAT = HO.coatMeshes.filter((m) => m.visible);
const TAGS = [[6, 0.3, 0.1], [44, 0.27, -0.1], [22, 0.16, 0.06], [18, 0.27, -0.1], [36, 0.215, 0.1], [14, 0.2, -0.06]].map(([a, y, r], i) => {
  const d = new THREE.Vector3(Math.sin(a * D2R), 0, Math.cos(a * D2R)), o = CH.localToWorld(d.clone().multiplyScalar(1).setY(y)); ray.set(o, d.clone().negate().transformDirection(CH.matrixWorld)); const h = ray.intersectObjects(COAT, false)[0], p = h ? CH.worldToLocal(h.point.clone()) : d.clone().multiplyScalar(0.2).setY(y);
  const g = new THREE.Group(); CH.add(g); g.position.copy(p).addScaledVector(d, 0.05); g.rotation.set(0, a * D2R, r, 'YXZ'); const in_ = buildTag(g, `${RATE[i][1]}%`, i >= 3 ? '#ff7a5a' : '#ffd23e'); in_.children[0].material.depthTest = false; in_.children[0].renderOrder = 10 + i; return { g, in_, t: RATE[i][0] };
});

// ------------------------------------------------------------------ pose(ts): everything but the camera
let CAM = null;
function pose(ts) {
  applyPose(HO, poseH(ts)); applyPose(TR, poseT(ts)); applyPose(WA, poseW(ts));
  HO.parts.hat.visible = ts < SOLD; HAIR.visible = ts >= SOLD; HAT2.visible = ts >= WORE; HO.parts.magnifier.visible = ts > S('great') - 0.15 && ts < S('shoe') - 0.15; GTIE.visible = ts >= REVEAL;
  for (const T_ of TAGS) { const k = ts < T_.t ? 0 : clamp(spring(ts, T_.t, { freq: 4.2, damp: 0.42 }), 0, 1.35); T_.g.visible = k > 0.02 && ts < TURN; T_.g.scale.setScalar(Math.max(0.01, 1.5 * (2 - Math.min(1, (ts - T_.t) / 0.09)) * Math.min(k + 0.4, 1.06) * (T_.t >= RATE[3][0] ? 0.86 : 0.72))); T_.in_.rotation.z = 0.05 * Math.sin(ts * 3 + T_.t * 9); }
  gild(stageAt(ts)); PIC.visible = ts >= VGONE && ts < OUT0; VIO.visible = BOW.visible = ts < VGONE;
  const op = ez(ts, OPEN, OPEN + 0.42), rat = ts < OPEN ? KN.reduce((a, k) => a + (ts > k ? Math.exp(-(ts - k) * 16) * Math.sin((ts - k) * 90) : 0), 0) : 0; room.door.rotation.y = (100 * op + 0.9 * rat) * D2R; room.rainT.offset.y = (ts * 0.6) % 1;
  const sl = ts < SLAM - 0.16 ? 0 : ez(ts, SLAM - 0.16, SLAM); FRONT.door.rotation.y = -(1 - sl) * 88 * D2R + 0.015 * (ts > SLAM ? Math.exp(-(ts - SLAM) * 9) * Math.sin((ts - SLAM) * 60) : 0) + 0.01 * KEND.reduce((a, k) => a + (ts > k ? Math.exp(-(ts - k) * 16) * Math.sin((ts - k) * 90) : 0), 0);
  const f = Math.max(0, ts - (SIGN - 0.45)), y0 = 4.2, land = ts >= SIGN, by = land ? 0.09 * Math.abs(Math.sin((ts - SIGN) * 9)) * Math.exp(-(ts - SIGN) * 4.5) : y0 * (1 - (f / 0.45) ** 2); FRONT.sign.position.y = 3.12 + by; FRONT.sign.visible = ts > SIGN - 0.45; FRONT.sign.rotation.z = land ? 0.05 * Math.sin((ts - SIGN) * 11) * Math.exp(-(ts - SIGN) * 3) - 0.02 : 0.06;
  FRONT.sash.position.y = 0.6 * ez(ts, SASH, SASH + 0.25); if (outside(ts)) RAIN.at(ts, [EX, 0, 0]);
}
const at_ = (t, fn) => { pose(t); return fn(); };

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6, o = {}) => ({ eye, look: tgt, fov, ap, ...o });
const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const HH = at_(S('shoe') - 0.2, () => headOf(HO, 0.06)), TH = at_(S('house'), () => headOf(TR, 0.06)), WH = at_(S('hat'), () => headOf(WA, 0.06)), WE = at_(S('dental') + 0.4, () => headOf(WA, 0.06)), HE = at_(S('end') + 0.3, () => headOf(HO, 0.06));
const DOORS = look([-0.5, 1.6, 1.5], [-3.5, 1.42, 0.98], 42, 0.2);
const TWO = look([0.04, 1.5, 3.25], [0, 1.25, -0.5], 46, 0.12);
const TC = look(add3(TH, [0.42, 0.0, 1.22]), add3(TH, [0.02, -0.13, 0]), 42, 0.4);
const HC = look(add3(HH, [-0.42, 0.02, 1.22]), add3(HH, [-0.02, -0.13, 0]), 42, 0.4);
const HM = look(add3(HH, [-0.55, -0.12, 1.62]), add3(HH, [-0.02, -0.3, 0]), 44, 0.3);
const WC = look(add3(WH, [-0.36, 0.0, 1.25]), add3(WH, [0, -0.17, 0]), 44, 0.4);
const GOLD = look([0.6, 1.62, 3.9], [0.02, 1.42, -0.8], 50, 0.06);
const EXW = look([EX + 0.08, 1.45, 6.1], [EX + 0.08, 1.92, 0], 46, 0.05);
const WIN = look([EX + WINX - 0.25, WE[1] + 0.0, 2.05], [EX + WINX, WE[1] - 0.12, 0], 40, 0.3);
const EXH = look([EX + 0.08, 1.5, 5.9], [EX + 0.08, 1.96, 0], 46, 0.06);
const KNC = look([HE[0] + 1.7, HE[1] + 0.02, HE[2] - 0.14], [HE[0] - 0.02, HE[1] - 0.15, HE[2] - 0.3], 46, 0.3);
const SHOTS = [
  [0, DOORS, nudge(DOORS, 0.1)], [S('great') - 0.15, TWO, nudge(TWO, 0.05)], [S('crumbs') - 0.2, HC, nudge(HC)], [S('twenty') - 0.12, TC, nudge(TC)], [WD('twenty', 'twenty') + 0.35, HM, nudge(HM, 0.06)],
  [S('thirty') - 0.1, TWO, nudge(TWO, 0.03)], [S('shoe') - 0.15, HM, nudge(HM, 0.07)], [S('hundred') - 0.12, TC, nudge(TC, 0.03)], [WD('hundred', 'one') - 0.06, HM, nudge(HM, 0.04)],
  [S('hat') - 0.2, WC, nudge(WC)], [SOLD, HC, nudge(HC)], [WORE, TC, nudge(TC)], [VGONE, TWO, nudge(TWO, 0.06)], [S('point') - 0.1, TC, nudge(TC, 0.03)], [WD('point', 'two') - 0.08, HM, nudge(HM, 0.04)],
  [E('point') + 0.35, HC, nudge(HC, 0.1)], [S('think') - 0.1, TC, nudge(TC)], [WD('think', 'three') - 0.08, HM, nudge(HM, 0.04)], [S('fine') - 0.15, HC, nudge(HC)], [S('house') - 0.15, TC, nudge(TC)], [S('which') - 0.15, HC, nudge(HC, 0.04)], [S('this') - 0.15, TC, nudge(TC, 0.08)],
  [REVEAL, GOLD, nudge(GOLD, 0.06)], [S('live') - 0.2, HC, nudge(HC)], [S('last') - 0.12, TC, nudge(TC)], [OUT0, EXW, nudge(EXW, 0.05)], [SASH - 0.1, WIN, nudge(WIN)], [E('dental') + 0.2, EXH, nudge(EXH, 0.05)], [TURN, KNC, nudge(KNC, 0.06)],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A_, B_], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A_, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B_, ease: S_ });
});
const shotAt = (t) => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x[0]) s = x; return s; };
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 700);

// ------------------------------------------------------------------ light & grade
const G = { bloom: 0.45, thr: 0.84, expo: 1.06, sat: 1.07, con: 1.06, vig: 0.3, lift: [0.012, 0.01, 0.012], gain: [1.02, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] };
const gradeFor = (t) => (outside(t) ? { ...G, expo: 1.08, sat: 1.05, gain: [0.98, 1.0, 1.04], bloom: 0.3 } : G);

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  const cs = rig.at(t), ext = outside(t); CAM = cs.eye; pose(t); setCam(cs.eye, cs.look, cs.fov);
  room.R.visible = PRINTS.visible = !ext; FRONT.g.visible = RAIN.o.visible = ext; TR.root.visible = !ext || t < SLAM + 0.02; WA.root.visible = !ext || t > SASH - 0.12; if (!ext && t < S('great') - 0.15) { WA.root.visible = false; HO.root.visible = false; } else HO.root.visible = true;
  PRINTS.visible = !ext && t > S('great') - 0.15;
  env.update(t, [[-1e6, ext ? 'wet' : 'parlor'], [1e6, ext ? 'wet' : 'parlor']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 2.2, 8), sunDir: ext ? [0.25, 0.9, 0.7] : [0.3, 0.8, 0.6] });
  prac.begin();
  if (ext) { prac.put([EX + DOORX + 0.3, 2.1, 0.35], '#ffc860', t < SLAM ? 0.55 : 0.0, 2.2, 1.3); prac.put([EX + 0.1, 3.0, 1.1], '#ffd070', 0.75 * ez(t, SIGN, SIGN + 0.1), 2.6, 1.3); prac.put([EX + WINX, 1.9, 0.2], '#ffd080', 0.6 * ez(t, SASH, SASH + 0.3), 1.6, 1.3); if (t >= TURN) prac.put([EX + 0.6, 1.9, 1.0], '#e8f0ff', 0.55, 2.4, 1.3); }
  else {
    const gk = stageAt(t) / 5; prac.put([FIRE_X, 0.3, BACK + 0.95], '#ff9a4a', 1.0 + 0.2 * Math.sin(t * 7), 5, 1.6); for (const L of room.LAMPS) prac.put(add3(L, [0, 0, 0.2]), '#ffcf88', 0.6 + 0.25 * gk, 5, 1.5);
    prac.put([DESK[0], 1.9, BACK + 0.9], '#cfe0f4', 0.8, 4.2, 1.3); prac.put([0, 2.4, 2.2], '#fff0dc', 0.6, 6, 1.4); if (t < S('great') - 0.15) { prac.put([-4.3, 2.0, 1.2], '#ffd070', 1.5 * ez(t, OPEN, OPEN + 0.3), 3.2, 1.4); prac.put([-1.6, 1.9, 1.7], '#ffe8c8', 0.7, 3, 1.4); }
  }
  prac.end();
  if (ext) setRim(camera, [-0.3, 0.7, -0.6], '#d8e8ff', 0.4); else setRim(camera, [-0.3, 0.6, 0.75], '#ffe2c0', 0.5);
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

const topHidden = (t) => t < RATE[0][0] || (outside(t) && t < SCORE);
const pop = (t, t0, m = 1.15) => Math.min(spring(t, t0, { freq: 3.6, damp: 0.5 }), m);
function drawTop(t) {
  if (topHidden(t)) return;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.13); gr.addColorStop(0, 'rgba(6,6,12,0.78)'); gr.addColorStop(0.6, 'rgba(6,6,12,0.5)'); gr.addColorStop(1, 'rgba(6,6,12,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.13);
  const y = H * 0.055, box = (x, s_, size, bg, line, ink, k) => { g.save(); g.translate(x, y); g.scale(k, k); g.font = font(800, size); g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(s_).width / 2 + 24 * SCALE; g.fillStyle = bg; g.strokeStyle = line; g.lineWidth = 5 * SCALE; g.beginPath(); g.roundRect(-w, -46 * SCALE, 2 * w, 92 * SCALE, 18 * SCALE); g.fill(); g.stroke(); g.fillStyle = ink; g.fillText(s_, 0, 4 * SCALE); g.restore(); };
  g.save(); g.textBaseline = 'middle';
  if (!outside(t)) {
    const [t0, v] = RATE.reduce((a, x) => (t >= x[0] ? x : a), RATE[0]), hot = v >= 100; g.font = font(800, 48); g.letterSpacing = `${2 * SCALE}px`; g.textAlign = 'right'; g.fillStyle = '#ffffff'; g.fillText('CLUE TARIFF', W * 0.57, y + 3 * SCALE); g.letterSpacing = '0px';
    box(W * 0.72, `${v}%`, 66, hot ? '#d8242a' : 'rgba(20,18,26,0.92)', hot ? '#ffb0a0' : '#ffd23e', hot ? '#ffffff' : '#ffd23e', 1 + 0.35 * Math.exp(-(t - t0) * 9));
  } else if (t < TURN) { const k = pop(t, SCORE, 1.1); g.globalAlpha = 1; box(W / 2 - 235 * SCALE, 'AMERICA 1', 52, '#24408e', '#ffffff', '#ffffff', k); box(W / 2 + 235 * SCALE, 'BRITAIN 0', 52, '#b8242e', '#ffffff', '#ffffff', k); }
  g.restore();
}

// captions: who is talking (a pill), then up to four words
const HOT = /^(robbed|greatest|crumbs|clue|tariff|own|thirty|shoe|fifty|raining|weather|hat|money|tremendous|pointing|two|three|thinking|stolen|house|which|this|live|last|dental)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', watson: 'Watson',  i: 'I', "i'm": "I'm" };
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
const CAP_Y = (t) => H * (shotAt(t)[1] === EXW ? 0.88 : 0.8);
const PG = '#8ee86a';
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], trump: ['TRUMP', '#ff8a78', 'rgba(48,10,10,0.9)', '#2a0604'], watson: ['WATSON', '#a8dc98', 'rgba(12,32,12,0.9)', '#0a200a'] };
function drawCaption(t) {
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (!L) return;
  const sp = SPK[L.who];
  const y = CAP_Y(t);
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
  const tint = '#ffffff';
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
const HOOK = [[-1, S('great') - 0.2, ['Trump put a', 'tariff on clues.'], '#ff6a5a', 'tariff', 0.07], [S('great') - 0.15, S('crumbs') - 0.2, ['One thing in this', 'room will vanish.'], BR, 'vanish.', 0.07], [TURN + 0.1, DUR + 9, ['What else', 'did he take?'], BR, 'else', 0.07]];
function drawHook(t, measure = false) {
  const R_ = [];
  for (const [a, b, ls, col, hot, yy] of HOOK) {
    if (t < a || t >= b) continue;
    const k = Math.min(spring(t, a, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, b - 0.2, b));
    g.save(); g.font = font(800, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const y0 = H * yy;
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
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 0.0021; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  if (dark(t)) return 0;
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), headOf(TR, 0), wpos(TR.parts.armR.hand), wpos(TR.parts.armL.hand), wpos(room.door, [0, 1, 0.9]), wpos(FRONT.door, [0.9, 1, 0]), wpos(FRONT.sign)];
    const d = Math.max(0.2, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(toScreen);
  };
  const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2));
  let m = 0; const on = (p) => p[0] > -0.2 * W && p[0] < 1.2 * W && p[1] > -0.15 * H && p[1] < 1.15 * H; // only what can be seen
  for (let i = 0; i < Math.min(a.length, b.length); i++) if ((on(a[i]) || on(b[i])) && Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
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
  drawTop(t); drawHook(t); drawCaption(t);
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
const faceBoxes = (t) => {
  const o = [];
  
  for (const [n, c] of [['holmes', HO], ['trump', TR], ['watson', WA]]) { if (!c.root.visible) continue; const hb = boxAt(headOf(c, 0.095), 0.12); if (hb) o.push([n, hb]); }
  return o;
};
function textRects(t) {
  const R = [];
  seek(t);
  const w = (outside(t) ? 880 : 760) * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.05 - 50 * SCALE, W / 2 + w / 2, H * 0.05 + 50 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(t); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  drawHook(t, true).forEach((r) => R.push(['hook', r]));
  return R;
}
function faceCheck(t) {
  const hits = [];
  const ov = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
  const R = textRects(t);
  seek(t);
  for (const [nm, f] of faceBoxes(t)) for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn);
  return hits;
}

// ---- the thumbnail
const THUMB_T = +(q.get('thumbT') || VGONE + 0.95);
function thumb() {
  const t = THUMB_T;
  renderView(t, 1);
  g.globalCompositeOperation = 'copy'; g.drawImage(renderer.domElement, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,1)'; g.globalCompositeOperation = 'destination-over'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  seek(t);
  const gr = g.createLinearGradient(0, 0, 0, H * 0.32); gr.addColorStop(0, 'rgba(6,8,14,0.9)'); gr.addColorStop(0.7, 'rgba(6,8,14,0.5)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.32);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#06080c'; g.lineWidth = 20 * SCALE;
  g.font = font(800, 150); g.strokeText('SHERLOCK', W / 2, H * 0.075); g.fillStyle = '#ffffff'; g.fillText('SHERLOCK', W / 2, H * 0.075); g.font = font(800, 150); g.strokeText('vs TRUMP', W / 2, H * 0.155); g.fillStyle = '#ffd23e'; g.fillText('vs TRUMP', W / 2, H * 0.155);
  g.font = font(800, 92); g.lineWidth = 18 * SCALE; for (const [k, s_] of ['TARIFF', 'ON CLUES'].entries()) { g.strokeText(s_, W / 2, H * 0.875 + k * 106 * SCALE); g.fillStyle = k === 0 ? '#ff6a5a' : '#ffffff'; g.fillText(s_, W / 2, H * 0.875 + k * 106 * SCALE); }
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
  cues: { KN, OPEN, SOLD, WORE, VGONE, REVEAL, OUT0, SLAM, SIGN, SASH, SCORE, TURN, KEND, RATE, DUR, CUTS },
};
window.__dbg = { seek, pose, HO, TR, WA, wpos, headOf, T, TE, rig, camera, THREE, scene, faceCheck, faceBoxes, toScreen };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
