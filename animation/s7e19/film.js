// THE ONLY WITNESS, case 19: PLAY IT AGAIN. A piano teacher had time for three notes. He had been marking homework in red ink, so his finger left
// a print on every key it touched, and he taught beginners, so every key has its letter on it. The only witness is the piano.
// The game: who did it? The first second of the film is all of the evidence. Nobody in the film says what order anything happened in.
import { boot, THREE, toon, clamp, lerp, ez, ease, add3, sub3, lerp3, nrm, bump, D2R, wpos, toLocal, yawTo, gaze, look, nudge, arm, pointAt, acting, bare, gloves, years, PRESETS, EASY, PAPER, SOFT, GRIP, FISTY, POINTY, AT_YOU } from '../witness/engine.js';
import { buildTache } from '../s5e1/lib/set.js';
import { geo } from '../src/rig.js';
import { KY, keyX, STR, buildGrand, buildBench, buildUpright, buildStool, buildDrums, drumstick, triangle, beater, trumpet, violin, bow, accordion } from './lib/piano.js';
import { PUB, DRUM, HALL, BED, RISER, MATT, buildMusicRoom, dressPiano, baton, buildPub, pint, buildArch, buildHallStage, buildBedroom, nightcap, apronBar } from './lib/rooms.js';
import { dressLady, pearls } from '../s7e1/lib/hall.js';
import { waves, walrus, wideHat, bowler } from '../s7e2/lib/club.js';
import { flatCap, scarf } from '../s7e3/lib/theatre.js';
import { buildArmchair, peaked } from '../s7e5/lib/workshop.js';
import { bob } from '../s7e8/lib/suite.js';
import { waistcoat } from '../s7e10/lib/court.js';
import { bigBeard } from '../s7e4/lib/museum.js';
import { specs, whiskers } from '../s7e13/lib/seance.js';
import { shoes } from '../s7e6/lib/hotel.js';

const K = await boot({ preset: { fog: '#090a10', fogN: 9, fogF: 26, hemiI: 0.4 } });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ places and things
const B3 = 59, E4 = 64, A3 = 57;
const ROOM = buildMusicRoom(scene), PIANO = buildGrand(ROOM.R, { letters: [48, 72], prints: { [B3]: 0.96, [E4]: 0.76, [A3]: 0.55 } }); dressPiano(PIANO); buildBench(ROOM.R, [-0.26, 0, 0.56]);
const INN = buildPub(scene), UP = buildUpright(INN.R); UP.g.position.set(0.12, 0, 3.32); UP.g.rotation.y = Math.PI; buildStool(INN.R, [0.12, 0, 2.7], 0.52);
const ARCH = buildArch(scene), KIT = buildDrums(ARCH.R), STAGE = buildHallStage(scene), BEDR = buildBedroom(scene); buildArmchair(BEDR.R, [0.62, 0, 3.35], Math.PI + 0.12);

// ------------------------------------------------------------------ everybody
const HO = K.holmes(), WA = K.watson();
const WN = K.person({ name: 'watsonNight', h: 0.96, belly: 1.16, skin: '#e6bc9c', hair: '#6a4a30', hairStyle: 'short', style: 'shirt', top: '#b9b4a6', pants: '#b9b4a6', browColor: '#5a3e28', years: { age: 1.0, lines: true } }, 'watson'); buildTache(WN.parts.headJ, 'bush', '#6a4a30').position.set(0, 0.056, 0.113); bare(WN, '#e6bc9c', 1.16); nightcap(WN); for (const sd of ['L', 'R']) WN.parts['leg' + sd].hip.visible = false;
const VI = K.person({ name: 'teacher', h: 1.0, belly: 0.94, skin: '#cfb7a2', hair: '#b9b4a8', hairStyle: 'short', style: 'shirt', top: '#6a5a44', pants: '#2a2622', browColor: '#a39d90', years: { age: 1.3, lines: true } }); waves(VI, '#b9b4a8'); waistcoat(VI, '#4a3626', '#8d8168'); bare(VI, '#d9b795', 1.0); baton(VI, [0.035, 0.36, -0.13], [-Math.PI / 2 + 0.25, 0.1, 0.1]);
const LONG = (c, k) => (c.hands.R.g.children[2].scale.y = k), TIPN = (c, sd) => c.hands[sd].g.children[2].children[1], TIPL = [0, -0.0335, 0]; { const o = new THREE.Mesh(geo.capsule(0.0107, 0.011), toon('#b3101f')); o.position.set(0, -0.0185, 0); TIPN(VI, 'R').add(o); }
const G = [
  K.person({ name: 'butler', h: 1.05, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } }),
  K.person({ name: 'abe', h: 1.04, belly: 1.12, skin: '#8a5a3c', hair: '#15110f', hairStyle: 'short', style: 'suit', suit: { cut: 'lounge', lapel: '#2a3038', square: false }, top: '#38414c', pants: '#2a3038', tie: '#7a3a24', browColor: '#15110f', years: { age: 0.8, lines: true } }),
  K.person({ name: 'dee', h: 0.97, belly: 0.94, skin: '#e8c3a4', hair: '#17131a', hairStyle: 'short', top: '#4a1a26', lipstick: true, browColor: '#17131a', years: { age: 0.45 } }),
  K.person({ name: 'bea', h: 0.99, belly: 0.96, skin: '#e6bfa0', hair: '#7a3a1c', hairStyle: 'bun', top: '#234438', lipstick: true, browColor: '#6a3218', years: { age: 0.55 } }),
  K.person({ name: 'ada', h: 0.93, belly: 1.12, skin: '#dcb090', hair: '#cfcac0', hairStyle: 'bun', top: '#4c4664', browColor: '#a8a298', years: { age: 1.2, lines: true } }),
];
gloves(G[0], '#e6e1d5', 1.16); bare(G[1], '#8a5a3c', 1.18); bare(G[2], '#e8c3a4', 1.1); bare(G[3], '#e6bfa0', 1.1); bare(G[4], '#dcb090', 1.12); bigBeard(G[1], '#15110f'); bob(G[2], '#17131a'); for (const [i, c] of [[2, '#4a1a26'], [3, '#234438'], [4, '#4c4664']]) dressLady(G[i], c); pearls(G[4]); specs(G[4]); shoes(G[0], { col: '#0d0d11' }); shoes(G[1], { col: '#1c1210' });
const TRI = triangle(scene), BEAT = beater(scene), TRP = trumpet(scene), ST1 = drumstick(scene), ST2 = drumstick(scene), VIO = violin(scene), BOW = bow(scene), ACC = accordion(scene), KITS = [TRI, BEAT, TRP, ST1, ST2, VIO, BOW, ACC];
const PB = [
  K.person({ name: 'landlord', h: 1.03, belly: 1.4, skin: '#d99c7a', hair: '#5a3a22', hairStyle: 'bald', style: 'shirt', top: '#a89e88', pants: '#26221f', browColor: '#5a3a22', years: { age: 1.0, lines: true } }, 'pub'),
  K.person({ name: 'sailor', h: 1.0, belly: 1.1, skin: '#cc9270', hair: '#d2cdc2', hairStyle: 'short', style: 'shirt', top: '#1f2a40', pants: '#1a1f2c', browColor: '#c2bdb2', years: { age: 1.3, lines: true } }, 'pub'),
  K.person({ name: 'docker', h: 1.1, belly: 1.26, skin: '#a9714e', hair: '#1c1412', hairStyle: 'short', style: 'shirt', top: '#4a4436', pants: '#2a2622', browColor: '#1c1412', years: { age: 0.8, stubble: 0.6 } }, 'pub'),
  K.person({ name: 'lady', h: 0.97, belly: 1.06, skin: '#e8bfa2', hair: '#4a2618', hairStyle: 'bun', top: '#5a2a44', lipstick: true, browColor: '#4a2618', years: { age: 0.9 } }, 'pub'),
  K.person({ name: 'gent', h: 1.0, belly: 1.2, skin: '#e0b090', hair: '#4a3a2c', hairStyle: 'short', style: 'suit', suit: { cut: 'lounge', lapel: '#3a3226', square: false }, top: '#4a4030', pants: '#2c2620', tie: '#5a2024', browColor: '#4a3a2c', years: { age: 1.0, lines: true } }, 'pub'),
  K.person({ name: 'clerk', h: 1.02, belly: 0.84, skin: '#ead0b8', hair: '#8a6a3c', hairStyle: 'short', style: 'shirt', top: '#6a7078', pants: '#2c2f38', browColor: '#7a5a30', years: { age: 0.7 } }, 'pub'),
];
['#d99c7a', '#cc9270', '#a9714e', '#e8bfa2', '#e0b090', '#ead0b8'].forEach((s, i) => bare(PB[i], s, 1.16)); walrus(PB[0], '#5a3a22'); apronBar(PB[0]); peaked(PB[1]); whiskers(PB[1], '#d2cdc2'); flatCap(PB[2], '#4a4438'); scarf(PB[2], '#6a2a20'); wideHat(PB[3], '#2a1a26', '#7a3a50'); dressLady(PB[3], '#5a2a44'); bowler(PB[4], '#17151a', '#0d0c10'); specs(PB[5]); waistcoat(PB[5], '#3a3f4a', '#6a7078');
const PINTS = [pint(scene, 0.62), pint(scene, 0.3), pint(scene, 0.85), pint(scene, 0.5)];

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, CB = 1.8, CC = cut('dead', 0.13), CD = cut('three', 0.16), CD2 = WD('three', 'he') > CD + 1 ? WD('three', 'he') : T('three') + 1.42, CE = cut('pub', 0.16), CF = TE('pub') + 0.14, CH = cut('dee', 0.12), CI = cut('drums', 0.14), CJ = cut('like', 0.17), CK = TE('like') + 0.15, CL = cut('sowho', 0.13), LC = TE('sowho') + 0.15, CTA0 = cut('comment', 0.13), E0 = cut('head', 0.13), E1 = cut('play', 0.13), TAIL = DUR - 0.1, C0 = LC + 0.06, C1 = C0 + 5;
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b, FIRST = [[B3, 0.1], [E4, 0.55], [A3, 1.0]], CRASH = 1.45, AGAIN = [[A3, CK + 0.24], [B3, CK + 0.74], [E4, CK + 1.24]], PUBN = [CF + 0.18, CF + 0.63, CF + 1.08], TSS = TE('drums') + 0.3;
const inMusic = (t) => t < CE || inn(t, CJ, CL) || inn(t, CTA0, E0), inPub = (t) => inn(t, CE, CI), crowd = (t) => inn(t, CF, CH), onStage = (t) => inn(t, CL, CTA0), top_ = (t) => t < CB || inn(t, CK, CL) || inn(t, CD2, CE);

// ------------------------------------------------------------------ hands in the world
const dir = (Y, v) => toLocal([0, 0, 0], Y, v), at = (P, Y, w, f, p, h = SOFT) => ({ w: toLocal(P, Y, w), f: dir(Y, nrm(f)), p: dir(Y, nrm(p)), h }), DN = [0, -1, 0], g_ = (P, Y, w, e, d = [0, 0, 0], r = 0) => add3(gaze(P, Y, w, e, r), d), PRESS = { c: [0.12, 0.62, 0.72, 0.8], s: 0.05, th: 0.55 };
// one finger on one key after another: how far down each key is, and where the fingertip has to be
function finger(t, L, hold = 0.24) {
  const dn = {}; let x = keyX(L[0][0]), y = 0.03; L.forEach(([m, a], i) => { const b = i < L.length - 1 ? a + hold : a + 0.42, d = ez(t, a - 0.035, a + 0.02) * (1 - ez(t, b, b + 0.09)); dn[m] = d; if (i) x = lerp(x, keyX(m), ez(t, L[i - 1][1] + hold + 0.05, a - 0.05)); });
  y = 0.028 * (1 - L.reduce((s, [, a], i) => s + ez(t, a - 0.09, a - 0.01) * (1 - ez(t, (i < 2 ? a + hold : a + 0.42) + 0.02, (i < 2 ? a + hold : a + 0.42) + 0.12)), 0)); const down = Math.max(...Object.values(dn)); return { dn, tip: [x, KY + 0.0115 + Math.max(0, y) - 0.0092 * down, -0.0205] };
}
function land(c, t, P, Y, tip, o) { let W = [...P.R.w]; for (let i = 0; i < 4; i++) { K.play(c, t, { ...P, R: { ...P.R, w: W } }, o); c.root.updateMatrixWorld(true); const e = sub3(tip, wpos(TIPN(c, 'R'), TIPL)); W = add3(W, dir(Y, e)); } K.play(c, t, { ...P, R: { ...P.R, w: W } }, o); }

// ------------------------------------------------------------------ the teacher: three notes, and then all of them
const VP = [-0.32, 0, 0.56], VB = { pos: VP, yaw: 180, pitch: 0, roll: 0, lift: 0, seat: 0.51, hipL: [-84, 6, 0], hipR: [-84, -6, 0], kneeL: 78, kneeR: 78, pelvis: [0, 0, 0], ex: 'closed' };
const PLAYH = at(VP, 180, [0.02, KY + 0.1, 0.12], [-0.1, -0.4, -0.9], [0, -0.9, 0.4], PRESS), DROPPED = at(VP, 180, [0.088, KY + 0.044, 0.03], [0.3, -0.05, -0.95], DN, { c: [0.14, 0.2, 0.26, 0.32], s: 0.35, th: 0.2 });
const BENT = { pelvis: [44, 0, 0], hipL: [-128, 6, 0], hipR: [-128, -6, 0] }, LAST = { ...VB, ...BENT, chest: [14, 0, 4], neck: [16, 0, 4], head: [30, -46, 6], L: at(VP, 180, [-0.5, KY + 0.045, -0.02], [0.3, 0, -1], DN, SOFT), R: DROPPED }, ALIVE = { ...VB, chest: [16, 0, 0], neck: [6, 0, 0], head: [18, 0, 0], L: at(VP, 180, [-0.5, KY + 0.1, 0.1], [0.2, -0.3, -1], DN, SOFT), R: PLAYH, ex: 'hurt' };
const mixA = (a, b, k) => ({ w: lerp3(a.w, b.w, k), f: nrm(lerp3(a.f, b.f, k)), p: nrm(lerp3(a.p, b.p, k)), h: k > 0.5 ? b.h : a.h });
function teacher(t) { if (t >= CB) return K.play(VI, t, LAST, { still: true, mute: true }); const k = ease.cubicIn(clamp((t - (CRASH - 0.16)) / 0.2)), f = finger(t, FIRST); if (k <= 0) return land(VI, t, { ...ALIVE, chest: [16 + 5 * ez(t, 0.9, 1.3), 0, 0] }, 180, f.tip, { still: true, mute: true }); land(VI, CRASH - 0.17, { ...ALIVE, chest: [21, 0, 0] }, 180, finger(CRASH - 0.17, FIRST).tip, { still: true, mute: true }); VI.root.updateMatrixWorld(true); const w0 = toLocal(VP, 180, wpos(VI.parts.armR.hand)); K.play(VI, t, { ...ALIVE, pelvis: [32 * k, 0, 0], hipL: [-84 - 32 * k, 6, 0], hipR: [-84 - 32 * k, -6, 0], chest: [lerp(21, 14, k), 0, 4 * k], neck: [lerp(6, 14, k), 0, 0], head: [lerp(18, 30, k), -30 * k, 0], R: mixA({ ...PLAYH, w: w0 }, DROPPED, k) }, { still: true, mute: true }); }

// ------------------------------------------------------------------ Holmes
const HB = [-0.98, 0, 0.0], HBY = 58, camC = [1.42, 1.56, 2.36], camD = [0.1, 1.13, -0.09], HS = [HALL + 0.3, 0, 1.2], camL = [HALL + 0.12, 1.62, 2.98], HSY = yawTo(HS, camL), HC = [BED + 0.6, 0, 3.3], camP = [BED - 0.02, 1.32, 1.5], HCY = yawTo(HC, camP) + 6, DD = K.duo([-0.33, 0, 1.78], 0, { gap: 0.86, dist: 2.7, y: 1.66, ty: 1.33, fov: 46 }), act = K.pitch(DD, { last: 'head', lastEx: 'eager' });
const KEYS = [-0.04, KY, -0.04], STEEP = (x) => ({ L: { w: [0.035, 1.02 + x, 0.32], f: [-0.32, 0.93, 0.05], p: [-1, -0.25, 0], h: { c: [0, 0, 0, 0], s: 0.5, th: 0 } }, R: { w: [-0.035, 1.02 + x, 0.32], f: [0.32, 0.93, 0.05], p: [1, -0.25, 0], h: { c: [0, 0, 0, 0], s: 0.5, th: 0 } } });
const chairP = (o) => ({ pos: HC, yaw: HCY, seat: 0.46, hipL: [-86, 5, 0], kneeL: 84, hipR: [-86, -5, 0], kneeR: 84, chest: [-6, 0, 0], ...STEEP(-0.2), ...o });
const hH = acting({ pos: HB, yaw: HBY, L: arm('back', 'L'), R: arm('back', 'R'), hipL: [0, 0, 3], hipR: [0, 0, -3] }, [
  [-9, { chest: [6, 0, 0], head: g_(HB, HBY, [-0.3, 0.9, 0], 1.66), ex: 'think' }], [CC, { chest: [6, 0, 0], head: g_(HB, HBY, [-0.3, 0.9, 0], 1.66), ex: 'think' }, { cut: true }], [T('dead') - 0.05, { chest: [3, 0, 0], head: g_(HB, HBY, [1.0, 1.5, 0.4], 1.7), ex: 'flat' }, { d: 0.34 }], [WD('dead', 'watson') + 0.1, { chest: [3, 0, 0], head: g_(HB, HBY, [1.0, 1.5, 0.4], 1.7, [3, 0, 0], 3), ex: 'tired' }, { d: 0.3 }],
  [CD, { chest: [13, 0, 0], head: g_(HB, HBY, KEYS, 1.6, [-6, 0, 0]), ex: 'think' }, { cut: true }], [T('three') - 0.02, { chest: [15, 0, 0], head: g_(HB, HBY, KEYS, 1.6, [-6, 0, 0], 3), ex: 'hard' }, { d: 0.3 }], [WD('three', 'three') + 0.1, { chest: [17, 0, 0], head: g_(HB, HBY, KEYS, 1.6, [-3, 0, 0], -2), ex: 'think' }, { d: 0.34 }],
  [CL, { pos: HS, yaw: HSY + 12, head: g_(HS, HSY + 12, camL, 1.7, [5, 16, 0]), ex: 'think' }, { cut: true }], [T('sowho') - 0.03, { pos: HS, yaw: HSY + 12, head: g_(HS, HSY + 12, camL, 1.7), ex: 'flat' }, { d: 0.26 }], [WD('sowho', 'killed') - 0.05, { pos: HS, yaw: HSY + 12, chest: [3, 0, 0], head: g_(HS, HSY + 12, camL, 1.7, [-3, 0, 0], 3), ex: 'hard' }, { d: 0.24 }],
  ...act.H.filter((k) => k[0] < E0 - 0.05).map(([t, q, o]) => [t, { hipL: [0, 0, 3], hipR: [0, 0, -3], ...q }, o]),
  [E1, chairP({ head: g_(HC, HCY, camP, 1.24, [-2, 0, 0]), ex: 'flat' }), { cut: true }], [T('play') - 0.02, chairP({ head: g_(HC, HCY, camP, 1.24, [1, 0, 0], 3), ex: 'flat' }), { d: 0.26 }], [WD('play', 'again') - 0.04, chairP({ head: g_(HC, HCY, camP, 1.24, [-4, 0, 0], -3), ex: 'know' }), { d: 0.26 }], [WD('play', 'watson') + 0.02, chairP({ head: g_(HC, HCY, camP, 1.24, [2, 0, 0], 0), ex: 'proud' }), { d: 0.28 }],
]);

// ------------------------------------------------------------------ Watson
const WB = [1.06, 0, -0.3], camB = [0.5, 1.4, 1.6], WBY = yawTo(WB, camB), WS = [PUB + 0.12, 0, 2.66], camE = [PUB - 0.34, 1.42, 0.66], WSY = -128, WU = [PUB - 0.04, 0, 2.36], camH = [PUB - 0.36, 1.36, 0.5], WUY = yawTo(WU, camH), WI_ = [0.3, 0, 0.62], camJ = [0.22, 1.46, -1.06], WK = [-0.13, 0, 0.5], WN0 = [BED, 0, -0.98], camO = [BED + 0.16, 1.42, 1.08], WNY = yawTo(WN0, camO);
const onKeys = at(WS, WSY, [PUB + 0.02, KY + 0.065, 3.2], [0.1, -0.12, 1], DN, { c: [0.3, 0.34, 0.38, 0.42], s: 0.35, th: 0.1 }), seatW = (o) => ({ pos: WS, yaw: WSY, seat: 0.52, hipL: [-82, 8, 0], kneeL: 80, hipR: [-82, -8, 0], kneeR: 80, chest: [2, -8, 0], L: onKeys, R: arm('open', 'R', { w: [-0.31, 1.0, 0.26] }), ...o });
const peer = (o) => ({ pos: WI_, yaw: 180, pelvis: [16, 0, 0], chest: [38, 0, 0], neck: [-10, 0, 0], hipL: [-24, 0, 4], hipR: [-24, 0, -4], L: at(WI_, 180, [0.08, KY + 0.09, 0.1], [0.1, -0.2, -1], DN, SOFT), R: at(WI_, 180, [0.56, KY + 0.09, 0.1], [0, -0.2, -1], DN, SOFT), ...o });
const wH = acting({ pos: WB, yaw: WBY, hipL: [0, 0, 3], hipR: [0, 0, -3] }, [
  [-9, { head: [-10, 10, 4], L: arm('lapel', 'L'), R: arm('chin', 'R'), ex: 'puzz' }], [CB, { chest: [-1, 0, 0], head: [-10, 10, 4], L: arm('lapel', 'L'), R: arm('chin', 'R'), ex: 'puzz' }, { cut: true }], [T('know') - 0.06, { chest: [3, 0, 0], head: g_(WB, WBY, camB, 1.6, [-3, 0, 0], -3), L: arm('lapel', 'L'), R: arm('up', 'R'), ex: 'grand' }, { d: 0.28 }], [WD('know', 'one') - 0.08, { chest: [5, 0, 0], head: g_(WB, WBY, camB, 1.6, [2, 0, 0], 4), L: arm('lapel', 'L'), R: arm('up', 'R', { w: [-0.24, 1.36, 0.32] }), ex: 'boast' }, { d: 0.26 }],
  [CE, seatW({ head: [-2, -46, 0], ex: 'eager' }), { cut: true }], [T('pub') - 0.04, seatW({ head: [-4, -44, -3], ex: 'eager' }), { d: 0.26 }], [WD('pub', 'anybody') - 0.05, seatW({ chest: [4, -14, 0], head: [0, -40, 3], R: arm('both', 'R', { w: [-0.36, 1.06, 0.3] }), ex: 'eager' }), { d: 0.3 }], [TE('pub') - 0.16, seatW({ chest: [2, -4, 0], head: [6, 6, 0], R: arm('both', 'R', { w: [-0.36, 1.0, 0.24] }), ex: 'warm' }), { d: 0.36 }],
  [CH, { pos: WU, yaw: WUY, seat: undefined, chest: [4, 0, 0], head: [2, 0, 0], L: arm('lapel', 'L'), R: arm('up', 'R', { w: [-0.27, 1.22, 0.26] }), ex: 'jolt' }, { cut: true }], [T('dee') - 0.03, { pos: WU, yaw: WUY, chest: [-3, 0, 0], head: g_(WU, WUY, camH, 1.6, [-4, 0, 0], -3), L: arm('lapel', 'L'), R: arm('up', 'R', { w: [-0.27, 1.5, 0.24] }), ex: 'grand' }, { d: 0.22 }], [WD('dee', 'it') - 0.05, { pos: WU, yaw: WUY, chest: [5, 0, 0], head: g_(WU, WUY, camH, 1.6, [2, 0, 0], 3), L: arm('lapel', 'L'), R: arm('up', 'R', { w: [-0.25, 1.38, 0.34] }), ex: 'sure' }, { d: 0.26 }], [TE('dee') - 0.3, { pos: WU, yaw: WUY, chest: [1, 0, 0], head: g_(WU, WUY, camH, 1.6, [-3, 0, 0], 0), L: arm('lapel', 'L'), R: arm('lapel', 'R'), ex: 'boast' }, { d: 0.36 }],
  [CJ, peer({ head: [-12, 14, 0], ex: 'squint' }), { cut: true }], [T('like') - 0.03, peer({ head: [-30, -2, 4], ex: 'grand' }), { d: 0.3 }], [WD('like', 'like') - 0.04, peer({ head: [-32, 2, -5], ex: 'boast' }), { d: 0.28 }], [TE('like') - 0.12, peer({ head: [-24, -8, 3], ex: 'puff' }), { d: 0.34 }],
  [CK, { pos: WK, yaw: 180, pelvis: [0, 0, 0], chest: [30, 0, 0], neck: [0, 0, 0], head: [30, 0, 0], L: arm('back', 'L'), R: at(WK, 180, [0.02, KY + 0.1, 0.12], [-0.14, -0.4, -0.9], [0, -0.9, 0.4], PRESS), ex: 'sure' }, { cut: true }],
  ...act.W.filter((k) => k[0] < E0 - 0.05).map(([t, q, o]) => [t, { hipL: [0, 0, 3], hipR: [0, 0, -3], neck: [0, 0, 0], ...q }, o]),
]);
const bedP = { pos: WN0, yaw: WNY * 0.7, seat: MATT + 0.02, hipL: [-88, 4, 0], hipR: [-88, -4, 0], kneeL: 2, kneeR: 2, chest: [-5, 0, 0], L: { w: [0.15, 0.99, 0.25], f: [-0.75, 0.1, 0.65], p: [-0.3, -0.95, -0.2], h: GRIP }, R: { w: [-0.15, 0.99, 0.25], f: [0.75, 0.1, 0.65], p: [0.3, -0.95, -0.2], h: GRIP } }, BY = WNY * 0.7;
const nH = acting(bedP, [[-9, { head: g_(WN0, BY, camO, 1.36), ex: 'tired' }], [E0, { head: g_(WN0, BY, camO, 1.36, [-2, 0, 0]), ex: 'nervous' }, { cut: true }], [T('head') - 0.04, { head: g_(WN0, BY, camO, 1.36, [2, 0, 0], 3), ex: 'nervous' }, { d: 0.26 }], [WD('head', 'head') - 0.05, { chest: [-2, 0, 0], head: g_(WN0, BY, camO, 1.36, [0, 0, 0], -4), ex: 'hurt' }, { d: 0.28 }], [WD('head', 'night') - 0.05, { chest: [-4, 0, 0], head: g_(WN0, BY, camO, 1.36, [4, 0, 0], 2), ex: 'sorry' }, { d: 0.3 }]]);

// ------------------------------------------------------------------ the pub, thinking
const EF = [PUB + 0.02, 1.56, 2.5], S0 = { seat: 0.46, hipL: [-84, 6, 0], hipR: [-84, -6, 0], kneeL: 82, kneeR: 82 }, NODS = ['da', 'da2', 'dee'].map((_, i) => T('da') + [0.0, 0.47, 0.9][i]);
const PBP = [
  { pos: [PUB + 0.4, 0, -2.28], yaw: -4, L: { w: [0.1, 1.24, 0.3], f: [-0.3, 0.5, 0.8], p: [-0.9, 0, -0.3], h: GRIP }, R: { w: [-0.09, 1.2, 0.32], f: [0.35, 0.25, 0.9], p: [0.9, 0, 0], h: FISTY }, ex: 'squint', up: [-16, -14] },
  { pos: [PUB - 0.57, 0, -1.2], yaw: 14, L: arm('elbow', 'L'), R: arm('chin', 'R'), ex: 'squint', up: [-10, 16] },
  { pos: [PUB + 0.63, 0, -1.16], yaw: -14, L: arm('chin', 'L'), R: arm('elbow', 'R'), ex: 'puzz', up: [-14, -18] },
  { pos: [PUB - 0.4, 0, -0.42], yaw: 10, ...S0, L: arm('elbow', 'L', { w: [-0.08, 0.9, 0.28] }), R: arm('chin', 'R', { w: [-0.05, 1.07, 0.2] }), ex: 'puzz', up: [-12, 20] },
  { pos: [PUB + 0.42, 0, -0.44], yaw: -10, ...S0, L: { w: [0.2, 0.86, 0.36], f: [-0.3, 0, 1], p: [0, -1, 0], h: SOFT }, R: arm('chin', 'R', { w: [-0.05, 1.1, 0.2] }), ex: 'squint', up: [-15, -12] },
  { pos: [PUB - 0.12, 0, -1.08], yaw: 3, L: arm('hang', 'L'), R: arm('up', 'R', { w: [-0.2, 1.4, 0.18], h: FISTY }), ex: 'puzz', up: [-18, 6] },
];
function pubP(i, t) { const q = PBP[i], c = PB[i], id = K.idle(c, t, 0.6), r = T('da') - 0.16 + 0.025 * i, face = ez(t, r, r + 0.26), Y = q.yaw, E = [PUB + 0.1, 1.45, 2.4], h1 = g_(q.pos, Y, E, q.seat ? 1.24 : 1.68), drift = [2 * Math.sin(t * 1.1 + i), 5 * Math.sin(t * 0.7 + i * 1.9), 0], nod = NODS.reduce((s, a, k) => s + bump(t, a - 0.05, a + 0.26, 0.12) * (k === 2 ? 1.5 : 1), 0); const { up, ...P } = q; return { hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, pitch: 0, roll: 0, lift: 0, ...P, chest: [2 + 1.6 * nod, 0, 0], head: add3(add3(lerp3(add3([up[0], up[1], 0], drift), h1, face), id.head, 0.6), [3.2 * nod - 5 * bump(t, NODS[2], NODS[2] + 0.4, 0.14), 0, 0]), ex: face > 0.5 ? (t > NODS[2] ? 'sure' : 'grand') : q.ex }; }

// ------------------------------------------------------------------ five pupils. And one of them alone, with the noise
const DS = [DRUM, 0, -0.63], camI = [DRUM + 0.06, 1.34, 2.05], ROW = [[-0.68, RISER[2], -1.16], [0, RISER[2], -1.16], [0.68, RISER[2], -1.16], [-0.36, 0, 0.0], [0.36, 0, 0.0]].map((p) => add3([HALL, 0, 0], p)), EO = [HALL, 1.62, 3.98];
const stick = (o = {}) => ({ L: { w: [0.24, 1.0, 0.3], f: [-0.34, -0.2, 0.92], p: [-0.35, -0.93, -0.2], h: GRIP }, R: { w: [-0.24, 1.0, 0.3], f: [0.34, -0.2, 0.92], p: [0.35, -0.93, -0.2], h: GRIP }, ...o });
const deeH = acting({ pos: DS, yaw: 0, ...S0, seat: 0.53, ...stick() }, [[-9, { head: [6, 0, 0], ex: 'calm' }], [CI, { head: [14, 10, 0], ex: 'calm' }, { cut: true }], [T('drums') - 0.06, { head: g_(DS, 0, camI, 1.28, [-2, 0, 0]), ex: 'bored' }, { d: 0.3 }], [WD('drums', 'drums') - 0.05, { head: g_(DS, 0, camI, 1.28, [2, 0, 0], 3), ex: 'calm' }, { d: 0.26 }], [TSS - 0.26, { head: g_(DS, 0, camI, 1.28, [0, 0, 0], 0), ...stick({ L: { w: [0.32, 1.27, 0.24], f: [0.16, 0.5, 0.85], p: [-0.2, -0.85, 0.5], h: GRIP } }), ex: 'bored' }, { d: 0.22 }], [TSS - 0.05, { head: g_(DS, 0, camI, 1.28, [0, 0, 0], 0), ...stick({ L: { w: [0.32, 1.22, 0.27], f: [0.18, -0.03, 0.98], p: [-0.3, -0.95, 0], h: GRIP } }), ex: 'bored' }, { d: 0.09 }], [TSS + 0.06, { head: g_(DS, 0, camI, 1.28, [1, 0, 0], 0), ...stick({ L: { w: [0.32, 1.24, 0.26], f: [0.17, 0.2, 0.96], p: [-0.25, -0.93, 0.2], h: GRIP } }), ex: 'bored' }, { d: 0.2 }]]);
const HANDS = [
  { L: { w: [0.06, 1.27, 0.27], f: [-0.45, 0.35, 0.8], p: [-0.7, -0.6, 0], h: GRIP }, R: { w: [-0.19, 1.05, 0.27], f: [0.6, 0.3, 0.75], p: [0.2, -0.9, 0], h: GRIP } }, { L: arm('hang', 'L'), R: { w: [-0.12, 1.16, 0.26], f: [0.75, 0.2, 0.6], p: [0.3, 0, -1], h: GRIP } }, { L: { w: [0.09, 1.0, 0.27], f: [-0.6, 0.45, 0.6], p: [-0.4, 0, -1], h: GRIP }, R: { w: [-0.09, 1.0, 0.27], f: [0.6, 0.45, 0.6], p: [0.4, 0, -1], h: GRIP } }, { L: { w: [0.2, 1.1, 0.26], f: [-0.35, 0.1, 0.95], p: [-0.95, 0, -0.35], h: GRIP }, R: arm('hang', 'R', { h: GRIP }) }, { L: { w: [0.255, 1.0, 0.22], f: [-0.35, 0.4, 0.8], p: [-1, 0, -0.2], h: SOFT }, R: { w: [-0.255, 1.0, 0.22], f: [0.35, 0.4, 0.8], p: [1, 0, -0.2], h: SOFT } },
];
function poseG(n, t) { const id = K.idle(G[n], t), y = (n < 3 ? (n - 1) * -7 : (n - 3.5) * -9), e = inn(t, CL, LC) ? [HALL + 0.6 * (n - 2), 1.5, 5] : EO; return { pos: ROW[n], yaw: y, pitch: 0, roll: 0, lift: 0, seat: undefined, chest: [1, id.sway, 0], pelvis: [0, 0, 0], neck: [0, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, ...HANDS[n], head: add3(g_(ROW[n], y, e, 1.64), id.head, 0.75), ex: ['calm', 'calm', 'bored', 'calm', 'calm'][n] }; }
const hold = (o, c, sd, off = [0, 0, 0], rot = [0, 0, 0], node = null) => { c.root.updateMatrixWorld(true); o.position.set(...wpos(node || c.parts['arm' + sd].hand, [off[0], off[1], off[2]])); o.rotation.set(...rot); }, _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion();
const along = (o, c, sd, rot = [0, 0, 0]) => { c.root.updateMatrixWorld(true); const h = c.parts['arm' + sd].hand; o.position.set(...wpos(h, [0.012, -0.068, 0.0])); h.getWorldQuaternion(_qa); o.quaternion.copy(_qa).multiply(_qb.setFromEuler(new THREE.Euler(...rot))); };

// ------------------------------------------------------------------ the air in each place
const COL = Object.fromEntries(['#ffdcae', '#ffe2b4', '#ffd2a0', '#b9d0ff', '#6d84b4', '#4a3222', '#5a3a20', '#7c96cc', '#fff0d8', '#3a2a20'].map((c) => [c, new THREE.Color(c)]));
function mood(t) { const P = PRESETS.case; P.hemiS = COL['#6d84b4']; P.hemiG = COL['#3a2a20']; P.hemiI = 0.42; P.sun = COL['#ffdcae']; P.sunI = 1.5; if (inPub(t)) { P.sun = COL['#ffd2a0']; P.sunI = 1.55; P.hemiG = COL['#5a3a20']; P.hemiI = 0.44; } else if (inn(t, CI, CJ)) { P.sun = COL['#ffe2b4']; P.sunI = 1.5; P.hemiI = 0.36; } else if (onStage(t)) { P.sun = COL['#fff0d8']; P.sunI = 1.95; P.hemiI = 0.44; } else if (t >= E0) { P.sun = COL['#b9d0ff']; P.sunI = 0.95; P.hemiS = COL['#7c96cc']; P.hemiI = 0.5; } }

// ------------------------------------------------------------------ pose(t)
const show = (c, v) => { c.root.visible = v; return v; };
function pose(t0) {
  const t = U(t0), M = inMusic(t); mood(t); LONG(VI, t < CB ? 1.3 : 1); LONG(WA, inn(t, CK, CL) ? 1.28 : 1);
  if (show(HO, inn(t, CC, CD2) || inn(t, CL, LC) || inn(t, CTA0, E0) || t >= E1)) K.play(HO, t, hH(t));
  const f2 = inn(t, CK, CL) ? finger(t, AGAIN) : null; if (show(WA, inn(t, CB, CC) || inn(t, CE, CF) || inn(t, CH, CI) || inn(t, CJ, CL) || inn(t, CTA0, E0))) { const P = wH(t); if (f2) land(WA, t, P, 180, f2.tip, {}); else K.play(WA, t, P); }
  if (show(WN, inn(t, E0, E1))) K.play(WN, t, nH(t)); if (show(VI, M)) teacher(t);
  { const f = t < CB ? finger(t, FIRST).dn : f2 ? f2.dn : {}, c = t < CB ? ez(t, CRASH - 0.02, CRASH + 0.03) : 1; if (M) { const o = {}; for (const m in f) o[m] = f[m]; if (c) { const lay = t < CB ? [67, 68, 69, 71, 72, 73, 74, 76] : [69, 71, 72, 74]; for (const m of lay) o[m] = c * (0.55 + 0.3 * ((m * 7) % 3) / 2); for (const m of [36, 38, 40, 41]) if (t >= CB) o[m] = 0.7; } PIANO.keys.press(o); PIANO.lift(f); const P = PIANO.keys.P; P[B3].visible = t > 0.13; P[E4].visible = t > 0.58; P[A3].visible = t > 1.03; } }
  ROOM.R.visible = M; PIANO.desk.visible = !(inn(t, CJ, CL) || top_(t)); INN.R.visible = inPub(t); ARCH.R.visible = inn(t, CI, CJ); STAGE.R.visible = onStage(t); BEDR.R.visible = t >= E0;
  PB.forEach((c, i) => { if (show(c, crowd(t))) K.play(c, t, pubP(i, t), { open: K.venv('pub', t) }); }); PINTS.forEach((p) => (p.visible = crowd(t))); if (crowd(t)) { PINTS[0].position.set(PUB - 0.12, 0.738, 0.2); PINTS[1].position.set(PUB + 0.14, 0.738, 0.1); PINTS[2].position.set(PUB - 0.86, 1.09, -1.62); PINTS[3].position.set(PUB + 0.9, 1.09, -1.6); }
  G.forEach((c, n) => { const solo = n === 2 && inn(t, CI, CJ); if (!show(c, solo || onStage(t))) return; K.play(c, t, solo ? deeH(t) : poseG(n, t), solo ? { still: false } : {}); });
  KITS.forEach((o) => (o.visible = onStage(t))); ST1.visible = ST2.visible = onStage(t) || inn(t, CI, CJ); if (ST1.visible) { along(ST1, G[2], 'L', [Math.PI, 0, 0]); along(ST2, G[2], 'R', [Math.PI, 0, 0]); }
  if (onStage(t)) { hold(TRI, G[0], 'L', [0, -0.07, 0], [0, 0, 0]); along(BEAT, G[0], 'R', [Math.PI, 0, 0]); hold(TRP, G[1], 'R', [0, -0.06, 0], [0.42, -1.15, 0.1]); hold(VIO, G[3], 'L', [0, -0.05, 0], [0.05, 0.12, 0.05]); VIO.position.x += 0.012; VIO.position.y -= 0.43; VIO.position.z += 0.0; along(BOW, G[3], 'R', [Math.PI - 0.1, 0, 0]); G[4].root.updateMatrixWorld(true); ACC.position.set(...wpos(G[4].parts.chest, [0, 0.16, 0.235])); ACC.rotation.set(0.06, 0.05, 0); }
  if (inn(t, CI, CJ)) { const k = t < TSS ? 0 : Math.exp(-(t - TSS) * 3.2); KIT.crash.rotation.set(0.26 + 0.1 * k * Math.cos((t - TSS) * 21), 0, -0.14 + 0.05 * k * Math.sin((t - TSS) * 21)); }
}

// ------------------------------------------------------------------ the camera
const eyeA = [-0.035, KY + 0.52, 0.055], A = look(eyeA, [-0.035, KY, -0.078], 40, 0.02, { lit: { focus: [0, KY, 0], shadow: 1.3 } }), A2 = look([-0.03, KY + 0.5, 0.075], [-0.03, KY, -0.062], 41, 0.02, { lit: { focus: [0, KY, 0], shadow: 1.3 } }), SB = look(camB, [1.04, 1.42, -0.3], 44, 0.12), SC = look(camC, [-0.36, 1.1, -0.05], 46, 0.03), SD = look(camD, [-0.93, 1.52, 0.17], 43, 0.1), SE = look(camE, [PUB + 0.06, 1.2, 2.7], 47, 0.06), SF = look(EF, [PUB + 0.02, 1.3, -1.0], 45, 0.01, { lit: { focus: [PUB, 1.2, -0.7], shadow: 3 } }), SH = look(camH, [PUB - 0.02, 1.42, 2.36], 46, 0.08), SI = look(camI, [DRUM + 0.02, 1.03, -0.4], 43, 0.05), SJ = look(camJ, [0.29, 1.13, -0.2], 58, 0.02), SL = look(camL, [HALL + 0.24, 1.6, 1.2], 42, 0.16), SO = look(EO, [HALL, 1.345, -0.6], 42, 0.01, { lit: { focus: [HALL, 1.3, -0.5], shadow: 3.2 } }), SR = look(camO, [BED + 0.04, 1.16, -0.9], 45, 0.08), SP = look(camP, [BED + 0.52, 1.06, 3.3], 44, 0.08);
const shots = [[0, A, nudge(A, 0.045)], [CB, SB, nudge(SB, 0.05)], [CC, SC, nudge(SC, 0.05)], [CD, SD, nudge(SD, 0.05)], [CD2, A2, nudge(A2, 0.06)], [CE, SE, nudge(SE, 0.05)], [CF, SF, nudge(SF, 0.05)], [CH, SH, nudge(SH, 0.05)], [CI, SI, nudge(SI, 0.06)], [CJ, SJ, nudge(SJ, 0.05)], [CK, A2, nudge(A2, 0.05)], [CL, SL, nudge(SL, 0.04)], [LC, SO, nudge(SO, 0.02)], [CTA0, DD.cam, nudge(DD.cam, 0.05)], [E0, SR, nudge(SR, 0.05)], [E1, SP, nudge(SP, 0.04)], [TAIL, A, A]];
function light(t0, cs, prac) {
  const t = U(t0), f = 1 + 0.03 * Math.sin(t * 9.1) + 0.02 * Math.sin(t * 15.7);
  if (inMusic(t)) {
    if (top_(t)) { prac.put([-0.62, 1.42, 0.12], '#ffcf98', 1.25, 1.9, 1.15); prac.put([0.55, 1.5, 0.35], '#a9c4f4', 0.6, 1.8, 1.25); prac.put([0.05, 1.25, -0.35], '#ffdcae', 0.4, 1.2, 1.3); return; }
    if (inn(t, CJ, CK)) { prac.put([0.85, 1.75, -0.6], '#ffcf98', 1.0, 2.4, 1.2); prac.put([-0.35, 1.3, -0.75], '#ffb45c', 0.95, 1.7, 1.2); prac.put([-0.7, 1.9, 0.6], '#8fb4f4', 1.0, 2.4, 1.2); prac.put([1.75, 1.75, -0.2], '#ffb45c', 1.0, 2.6, 1.2); return; }
    prac.put([-1.75, 1.75, -1.0], '#ffb45c', 1.3, 3.0, 1.2); prac.put([1.75, 1.75, -0.6], '#ffb45c', 1.25, 2.8, 1.2); prac.put([-1.2, 2.2, -2.2], '#8fb4f4', 1.3, 3.0, 1.2); prac.put([0.2, 2.1, 1.2], '#ffdcae', 0.85, 3.2, 1.3); if (inn(t, CD, CD2)) prac.put([-0.35, 1.25, 0.75], '#ffcf98', 0.85, 1.9, 1.25); if (inn(t, CTA0, E0)) prac.put([0.2, 2.2, 3.2], '#ffdcae', 1.05, 3.6, 1.3); return;
  }
  if (crowd(t)) { prac.put([PUB - 0.75, 2.1, -0.75], '#ffb45c', 1.35 * f, 2.8, 1.15); prac.put([PUB + 0.7, 2.1, -0.85], '#ffb45c', 1.35 * f, 2.8, 1.15); prac.put([PUB, 2.0, 1.25], '#ffcf98', 1.25, 3.4, 1.2); prac.put([PUB, 1.95, -2.3], '#ffa850', 1.1, 2.4, 1.2); return; }
  if (inPub(t)) { prac.put([PUB - 0.35, 1.3, 3.0], '#ffb45c', 0.9 * f, 1.6, 1.2); prac.put([PUB + 0.6, 1.3, 3.0], '#ffb45c', 0.9 * f, 1.6, 1.2); prac.put([PUB - 0.5, 2.1, 1.3], '#ffcf98', 1.45, 3.2, 1.2); prac.put([PUB + 0.9, 1.8, 1.4], '#d9904a', 0.7, 2.4, 1.3); return; }
  if (inn(t, CI, CJ)) { prac.put([DRUM + 0.05, 2.25, -0.35], '#ffcf98', 1.9, 3.2, 1.1); prac.put([DRUM + 0.9, 1.5, 1.6], '#ffdcae', 0.75, 2.8, 1.3); prac.put([DRUM - 1.6, 1.6, -0.4], '#7f9fe0', 1.1, 2.6, 1.2); prac.put([DRUM - 0.2, 1.7, 0.5], '#ffe2b4', 0.5, 1.7, 1.3); return; }
  if (onStage(t)) { prac.put([HALL - 1.2, 3.6, 2.6], '#ffe2b4', 1.4, 5.4, 1.15); prac.put([HALL + 1.2, 3.6, 2.6], '#ffe2b4', 1.3, 5.4, 1.15); for (const x of [-0.8, 0.8]) prac.put([HALL + x, 0.3, 1.2], '#ffc98a', 0.7, 2.6, 1.3); prac.put([HALL, 3.4, -1.7], '#7f9fe0', 1.1, 3.6, 1.2); if (inn(t, CL, LC)) prac.put([HALL - 0.2, 2.0, 2.6], '#ffdcae', 0.9, 2.2, 1.3); return; }
  if (t < E1) { prac.put([BED + 0.95, 0.98, -0.85], '#ffb45c', 1.5 * f, 2.2, 1.15); prac.put([BED - 0.9, 1.9, -1.0], '#8fb4f4', 1.2, 2.6, 1.2); prac.put([BED - 0.2, 1.8, 0.6], '#a9c4f4', 0.7, 2.6, 1.3); return; }
  prac.put([BED + 0.62, 1.9, 4.1], '#9fc0ff', 1.8, 2.8, 1.15); prac.put([BED - 0.35, 1.3, 2.3], '#ffb45c', 0.95 * f, 2.2, 1.25); prac.put([BED + 1.3, 1.5, 2.6], '#a9c4f4', 0.6, 2.2, 1.3);
}

await K.finish({
  pose, shots, light, noFace: (c) => c === VI, tail: TAIL, movers: [], rim: [[0.3, 0.55, -0.78], '#9fc0ff', 0.9],
  grade: (t, G0) => ({ expo: G0.expo * 1.05, sat: 0.94, bloom: inMusic(U(t)) ? 0.35 : 0.42 }),
  hot: /^(this|one|dead|three|notes|waste|anybody|da|dee|drums|that|killed|number|sherlock|watson|head|again)$/, proper: { dee: 'Dee' },
  spk: { dee: ['DEE', '#e09aa8'], pub: ['THE PUB', '#d9b46a'] },
  hooks: [[-1, CC - 0.02, ['His last', 'three notes.'], '#e2493c', 'notes.', 0.072, 104]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'ABE', 'DEE', 'BEA', 'ADA'][i], at: [0, [0.37, 0.41, 0.4, 0.37, 0.41][i], 0.2] })),
  numbers: [[LC, CTA0, { delay: 0.1, step: 0.07, r: 38 }]], count: [C0, C1], countAt: [0.84, 0.86],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.22 },
  thumb: { t: 1.7, cam: look([-0.03, KY + 0.44, 0.045], [-0.03, KY, -0.066], 41, 0.02, { lit: { focus: [0, KY, 0], shadow: 1.3 } }), words: [['Three notes.', 0.1, 150, '#f4ecdc'], ['Who killed him?', 0.9, 118, '#e2493c']] },
  cues: { CB, CC, CD, CD2, CE, CF, CH, CI, CJ, CK, CL, LC, CTA0, E0, E1, TAIL, C0, FIRST, CRASH, AGAIN, PUBN, TSS, NODS },
});
void [EASY, PAPER, FISTY, POINTY, AT_YOU, pointAt, years, D2R, STR, bump];
