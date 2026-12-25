// THE ONLY WITNESS, case 4: THE DRAWING. A museum, long after closing. The curator is dead, a pane of the glass roof is open, and there is a rope.
// The only witness is Kit, who was robbing the place at the time. She drew the killer, and it is a very good drawing.
// The game: everybody can see who it is. He is standing right there. She says no, and that it is exactly what she saw. Both are true.
// The film never says why. It is only ever lying about: an open roof, a bar on two ropes, and a woman who was not standing.
import { boot, THREE, toon, clamp, lerp, ez, ease, spring, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, toWorld, yawTo, gaze, look, nudge, arm, pointAt, acting, bare, gloves, EASY, PAPER, SOFT, GRIP, FISTY, mixHand } from '../witness/engine.js';
import { SEAT, DAIS, BACK_Z, SIT_Z, HATCH, SHEETC, add, group, buildMuseum, buildShop, buildSheet, buildCape, scissors, comb, dressKit, bigBeard, bigHair, whiteCoat, captain } from './lib/museum.js';
import { slick, waves, singer, handlebar, lapSkirt } from '../s7e2/lib/club.js';
import { dressLady, pearls } from '../s7e1/lib/hall.js';

const K = await boot({ preset: { fog: '#070b12', fogN: 8, fogF: 22 } });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ the two places, and everybody in them
const SX = 40, MU = buildMuseum(scene); buildShop(scene, [SX, 0, 0]);
const HO = K.holmes(), WA = K.watson();
const KI = K.person({ name: 'kit', h: 0.95, belly: 0.84, skin: '#e3b596', hair: '#5a2f1c', hairStyle: 'short', style: 'shirt', top: '#20232c', pants: '#191b22', browColor: '#5a2f1c', years: { age: 0.3 } }); bare(KI, '#e3b596', 1.1); dressKit(KI);
const CU = K.person({ name: 'curator', h: 1.02, belly: 1.1, skin: '#c4a08a', hair: '#8d887e', hairStyle: 'short', style: 'suit', suit: { square: false }, top: '#2a3a34', pants: '#1c2622', browColor: '#7a746a', years: { age: 1.2, lines: true } }); bare(CU, '#c4a08a', 1.14);
const BR = K.person({ name: 'barberman', h: 1.02, belly: 0.94, skin: '#dba888', hair: '#2a1c16', hairStyle: 'short', style: 'coat', top: '#c9c2b2', pants: '#23262e', browColor: '#2a1c16', years: { age: 0.8 } }); whiteCoat(BR); slick(BR, '#2a1c16'); handlebar(BR, '#2a1c16'); bare(BR, '#dba888', 1.14); const SC = scissors(BR.parts.armR.hand), CO = comb(BR.parts.armL.hand); void SC; void CO;
const G = [
  { name: 'duchess', h: 0.98, skin: '#ecccb6', hair: '#15121a', hairStyle: 'bun', top: '#34163a', lipstick: true, browColor: '#15121a', years: { age: 0.7 } },
  { name: 'beard', h: 1.04, belly: 1.16, skin: '#dba98a', hair: '#16131a', hairStyle: 'bald', style: 'suit', suit: { cut: 'lounge', lapel: '#241a16', vest: '#5a2a22', chain: true, square: false }, top: '#33271f', pants: '#241c18', tie: '#1c1a20', browColor: '#16131a', years: { age: 0.95, lines: true } },
  { name: 'butler', h: 1.06, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } },
  { name: 'professor', h: 0.98, belly: 0.96, skin: '#e2bea4', hair: '#c9c4b8', hairStyle: 'curly', style: 'suit', suit: { lapel: '#4a3c28', vest: '#6a5a3c', square: false }, top: '#54462f', pants: '#2f2a22', tie: '#3a2430', glasses: true, browColor: '#b0aa9c', years: { age: 1.3, lines: true } },
  { name: 'captain', h: 1.02, belly: 1.02, skin: '#cf9874', hair: '#8a8478', hairStyle: 'short', style: 'uniform', top: '#1c2742', pants: '#171c2c', browColor: '#7a746a', years: { age: 1.1, stubble: 0.4, lines: true } },
  { name: 'heiress', h: 0.97, skin: '#e8c0a4', hair: '#c79a4c', hairStyle: 'long', top: '#0f4640', lipstick: true, browColor: '#8a6428', years: { age: 0.45 } },
].map((o) => K.person(o));
dressLady(G[0], '#34163a'); bigHair(G[0]); pearls(G[0]); bigBeard(G[1]); captain(G[4], '#1c2742'); handlebar(G[4], '#8a8478'); singer(G[5], '#0f4640'); waves(G[5], '#c79a4c'); lapSkirt(G[5], '#0f4640');
gloves(G[0], '#1a1420', 1.14); bare(G[1], '#dba98a', 1.18); gloves(G[2], '#ece6da', 1.14); bare(G[3], '#e2bea4', 1.12); bare(G[4], '#cf9874', 1.16); gloves(G[5], '#0f4640', 1.12);
const BA = G[1], CAPE = buildCape(BA), SK = buildSheet(KI.root), SW = buildSheet(WA.root), SH = buildSheet(HO.root);

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, CB = cut('bald'), CC = cut('numtwo'), CD = WD('barber', 'barber') - 0.1, CE = cut('isthat'), CF = cut('exactly'), CG = cut('saw'), CH = cut('where'), CI = cut('notstand'), CJ = cut('enough'), LC = cut('sowho'), CTA0 = cut('comment', 0.13), CK = cut('still'), CL = cut('whodrew'), TAIL = TE('whodrew') + 0.25;
const C0 = TE('sowho') + 0.12, C1 = C0 + 5, PEEK = WD('drew', 'killer') - 0.16, DROP = WD('bald', 'beard') + 0.12;
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b;

// ------------------------------------------------------------------ Kit, who is having a very bad night and does not show it
const KP = [0.7, 0, 0.9], EK = [1.75, 1.5, 2.45], KY = yawTo(KP, EK), kl = (p) => toWorld(KP, KY, p), EAA = kl([0.02, 1.46, 1.68]), EG1 = kl([-0.3, 1.58, 1.5]), EE = kl([-0.26, 1.6, 2.35]), HE = kl([-0.58, 0, 0.1]);
const low = (sd, x = 0.055, y = 0.93, z = 0.24) => { const s = sd === 'R' ? -1 : 1; return { w: [s * x, y, z], f: [-s * 0.35, -0.8, 0.45], p: [-s * 0.4, 0, -1], h: EASY }; };
const cuffed = { L: low('L'), R: low('R') };
const HOLD = (c, sd, k = 0.095) => { const s = sd === 'R' ? -1 : 1; return { w: [c[0] + s * k, c[1] - 0.378, c[2] + 0.018], f: [-s * 0.1, 1, 0.02], p: [0, 0.05, -1], h: PAPER }; };        // the bottom edge, in both hands
const kg = (e, r = 0) => gaze(KP, KY, e, 1.55, r), sheetK = (t) => { const k = ease.smooth(clamp((U(t) - PEEK) / 0.34)); return { c: lerp3([0, 1.52, 0.33], [-0.1, 1.5, 0.35], k), r: 0.055 * k, k }; };
const kH = acting({ pos: KP, yaw: KY, hipL: [0, 0, 3], hipR: [0, 0, -3], ...cuffed }, [
  [-9, { head: [0, 0, 0], ex: 'calm' }], [PEEK - 0.02, { head: [0, 0, 0], ex: 'calm' }], [PEEK, { chest: [1, 0, -13], head: add3(kg(EAA), [0, 6, -11]), ex: 'sly' }, { d: 0.32 }],
  [CE, { head: [2, -40, 0], ex: 'calm' }, { cut: true }], [T('isthat') + 0.3, { head: [1, -56, 0], ex: 'calm' }, { d: 0.3 }], [T('nope') - 0.08, { head: [0, -54, 3], ex: 'bored' }, { d: 0.2 }], [TE('nope') + 0.06, { head: kg(EE, -3), ex: 'sly' }, { d: 0.24 }],
  [CG, { head: kg(EG1), L: low('L', 0.06, 1.06, 0.29), R: low('R', 0.06, 1.06, 0.29), ex: 'calm' }, { cut: true }], [WD('saw', 'exactly') - 0.06, { head: add3(kg(EG1), [4, 0, 4]), L: { w: [0.12, 1.2, 0.34], f: [0.25, 0.55, 0.8], p: [-0.3, 1, -0.2], h: EASY }, R: { w: [-0.12, 1.2, 0.34], f: [-0.25, 0.55, 0.8], p: [0.3, 1, -0.2], h: EASY }, ex: 'sure' }, { d: 0.26 }], [TE('saw') + 0.02, { head: kg(EG1, -3), L: low('L', 0.06, 1.06, 0.29), R: low('R', 0.06, 1.06, 0.29), ex: 'calm' }, { d: 0.32 }],
  [CI, { head: kg(EG1, 2), ex: 'calm' }, { cut: true }], [WD('notstand', 'not') - 0.04, { head: add3(kg(EG1), [3, 0, -4]), ex: 'calm' }, { d: 0.22 }], [TE('notstand') + 0.06, { head: add3(kg(EG1), [-1, 0, 2]), ex: 'sly' }, { d: 0.24 }],
  [CJ, { head: [3, -30, 0], ex: 'calm' }, { cut: true }],
]);

// ------------------------------------------------------------------ number two. He has never been so insulted
const FLOOR = [[-0.78, 0, -0.45], [0, 0, -0.25], [0.78, 0, -0.45]], EC = [0.14, 1.6, 1.62], F2 = [-0.29, 0, -0.25], EF = [0.02, 1.6, 2.15], WF = [0.44, 0, -0.3];
const LAP = (sd) => arm('lapel', sd), b2 = (p, e, r = 0) => gaze(p, 0, e, 1.66, r), OFF = { L: LAP('L'), R: LAP('R') };
const bH = acting({ pos: FLOOR[1], yaw: 0, chest: [1, 0, 0], hipL: [0, 0, 4], hipR: [0, 0, -4], ...OFF }, [
  [-9, { head: [1, 0, 0], ex: 'calm' }], [CB, { head: [0, 0, 0], ex: 'calm' }, { cut: true }], [DROP + 0.2, { head: [-2, 0, 0], ex: 'calm' }], [DROP + 0.42, { head: [-3, 0, 3], ex: 'puzz' }, { d: 0.2 }],
  [CC, { head: [4, 16, 0], ex: 'calm' }, { cut: true }], [WD('numtwo', 'two') + 0.06, { head: add3(b2(FLOOR[1], EC), [-5, 0, 0]), chest: [-4, 0, 0], ex: 'jolt' }, { d: 0.16 }], [T('barber') - 0.08, { head: add3(b2(FLOOR[1], EC), [2, 0, 0]), chest: [-3, 0, 0], ex: 'angry' }, { d: 0.24 }],
  [CF, { pos: F2, yaw: 4, head: [3, 24, 0], ex: 'squint' }, { cut: true }], [T('exactly') + 0.7, { pos: F2, yaw: 4, head: [3, 40, 0], ex: 'squint' }, { d: 0.36 }], [WD('exactly', 'him') - 0.04, { pos: F2, yaw: 4, chest: [-3, 0, 0], head: add3(b2(F2, EF), [-2, 0, -2]), ex: 'jolt' }, { d: 0.18 }], [WD('exactly', 'him') + 0.34, { pos: F2, yaw: 4, chest: [-3, 0, 0], head: b2(F2, EF, -4), ex: 'nervous' }, { d: 0.24 }],
]);

// ------------------------------------------------------------------ six people who were in a museum after closing
const GP = [[-0.75, DAIS, BACK_Z], [0, DAIS, BACK_Z], [0.75, DAIS, BACK_Z], [-0.66, 0, SIT_Z], [0, 0, SIT_Z], [0.66, 0, SIT_Z]];
const dn = (A, k = 0.36) => ({ ...A, w: [A.w[0], A.w[1] - k, A.w[2]] }), FOLD = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.075, 0.99, 0.22], f: [-s * 0.8, -0.42, 0.25], p: [-s * 0.25, -0.1, -1], h: EASY }; };
function poseG(i, t) {
  const n = i + 1, sit = i > 2, id = K.idle(G[i], t), P = { pos: GP[i], yaw: -GP[i][0] * 8, pitch: 0, roll: 0, lift: 0, chest: [sit ? 3 : 1, id.sway, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: sit ? dn(FOLD('L')) : FOLD('L'), R: sit ? dn(FOLD('R')) : FOLD('R') };
  if (sit) { P.seat = SEAT; P.hipL = [-86, 5, 0]; P.hipR = [-86, -5, 0]; P.kneeL = P.kneeR = 85; for (const s of ['L', 'R']) P[s] = { ...P[s], w: [P[s].w[0], 0.66, 0.3] }; }
  if (n === 2) { P.L = LAP('L'); P.R = LAP('R'); }
  let hd = [1 + id.head[0] * 0.6, id.head[1] * 0.45, id.head[2] * 0.6], ex = ['calm', 'squint', 'bored', 'calm', 'calm', 'calm'][i]; const nod = (a, b, v, r = 0.22) => { hd = lerp3(hd, v, bump(t, a, b, r)); };
  // everybody looks at somebody
  if (t >= LC && t < CTA0) { const a = WD('sowho', 'who') - 0.05 + 0.04 * i, b = C0 + 0.9 + 0.1 * i; nod(a, b, [1, [30, -26, -28, 28, -30, -26][i], 0]); if (t > a && t < b) ex = ['puzz', 'angry', 'bored', 'squint', 'squint', 'sly'][i]; }
  P.head = hd; P.ex = ex; return P;
}
const rowOf = (i, t) => { const id = K.idle(G[i], t); return { pos: FLOOR[i], yaw: 0, pitch: 0, roll: 0, lift: 0, chest: [1, id.sway, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: FOLD('L'), R: FOLD('R'), head: [1 + id.head[0] * 0.5, (i ? -1 : 1) * 12 + id.head[1] * 0.3, id.head[2] * 0.5], ex: i ? 'bored' : 'calm' }; };

// ------------------------------------------------------------------ Holmes and Watson
const HY = yawTo(HE, EE), HH = [-0.1, 0, 1.35], EH = [0.38, 1.66, 2.72], HYH = yawTo(HH, EH) - 8, HJ = [0.42, 0, 1.05], EJ = [1.0, 0.72, 3.45], HYJ = yawTo(HJ, EJ) - 14, HL = [0.05, 0, 1.0], EL = toWorld(HL, 0, [0.02, 1.46, 1.68]);
const D = K.duo([0, 0, 1.35], 0, { gap: 0.62, dist: 2.42, y: 1.56, ty: 1.42 }), act = K.pitch(D, { last: 'still', lastEx: 'puzz' });
const hg = (p, y, e, r = 0) => gaze(p, y, e, 1.72, r);
const hH = acting({ pos: HE, yaw: HY, L: arm('back', 'L'), R: arm('back', 'R') }, [
  [-9, { ex: 'flat' }],
  [CE, { head: [2, -36, 0], ex: 'flat' }, { cut: true }], [T('isthat') - 0.02, { head: [1, -30, 0], R: pointAt('R', [-0.62, 1.42, 0.62], 0.42), ex: 'think' }, { d: 0.26 }], [WD('isthat', 'him') + 0.1, { head: [3, 34, 0], R: pointAt('R', [-0.62, 1.42, 0.62], 0.42), ex: 'think' }, { d: 0.26 }], [TE('nope') + 0.04, { head: [3, 34, 3], R: arm('back', 'R'), ex: 'know' }, { d: 0.3 }],
  [CH, { pos: HH, yaw: HYH, head: add3(hg(HH, HYH, EH), [2, 16, 0]), ex: 'flat' }, { cut: true }], [T('where') + 0.06, { pos: HH, yaw: HYH, head: add3(hg(HH, HYH, EH), [0, 7, 0]), L: arm('up', 'L', { w: [0.13, 1.36, 0.3] }), ex: 'think' }, { d: 0.3 }], [TE('where') + 0.02, { pos: HH, yaw: HYH, head: add3(hg(HH, HYH, EH), [1, 7, 3]), ex: 'flat' }, { d: 0.32 }],
  [CJ, { pos: HJ, yaw: HYJ, head: [-4, -44, 0], ex: 'think' }, { cut: true }], [T('enough') + 0.02, { pos: HJ, yaw: HYJ, head: [4, -34, 0], ex: 'proud' }, { d: 0.3 }], [WD('enough', 'that') + 0.04, { pos: HJ, yaw: HYJ, head: add3(hg(HJ, HYJ, EJ), [-4, 0, 0]), L: arm('lapel', 'L'), ex: 'proud' }, { d: 0.32 }],
  ...act.H.filter((k) => k[0] < CK - 0.05),
  [CL, { pos: HL, yaw: 0, head: [17, 0, 0], ex: 'flat' }, { cut: true }], [T('whodrew') + 0.02, { pos: HL, yaw: 0, head: hg(HL, 0, EL), ex: 'flat' }, { d: 0.18 }],
]);
const WB = [0.4, 0, 1.25], EB = [0.02, 1.64, 2.92], WK = [0.02, 0, 1.35], EKK = [0.04, 1.56, 2.86];
const bSheet = (t) => { const k = ease.smooth(clamp((t - DROP) / 0.3)); return { c: lerp3([0.39, 1.66, 0.5], [0.42, 0.72, 0.44], k), tip: 0.7 * k }; };
const wH = acting({ pos: WB, yaw: 180, L: arm('hang', 'L'), R: arm('hang', 'R') }, [
  [-9, { ex: 'calm' }],
  [CB, { head: [0, 26, 0], ex: 'puzz' }, { cut: true }], [DROP + 0.1, { head: [0, 26, 0], ex: 'puzz' }], [DROP + 0.4, { head: [-3, 18, 0], ex: 'jolt' }, { d: 0.2 }],
  [CF, { pos: WF, yaw: -6, head: [2, -44, 0], ex: 'calm' }, { cut: true }], [T('exactly') + 0.02, { pos: WF, yaw: -6, head: [2, -50, 0], ex: 'jolt' }, { d: 0.22 }], [WD('exactly', 'him') - 0.1, { pos: WF, yaw: -6, chest: [2, 0, 0], head: add3(gaze(WF, -6, EF, 1.58), [0, 0, 2]), ex: 'eager' }, { d: 0.26 }],
  ...act.W.filter((k) => k[0] < CK - 0.05),
  [CK, { pos: WK, yaw: 0, chest: [5, 0, 0], head: [9, 0, 0], ex: 'squint' }, { cut: true }], [WD('still', 'still') + 0.1, { pos: WK, yaw: 0, chest: [5, 0, 0], head: [9, -9, 0], ex: 'squint' }, { d: 0.3 }], [WD('still', 'beard') - 0.12, { pos: WK, yaw: 0, chest: [3, 0, 0], head: add3(gaze(WK, 0, EKK, 1.58), [4, 0, 0]), ex: 'puzz' }, { d: 0.3 }],
]);

// ------------------------------------------------------------------ pose(t)
let COVER = false;
const place = (s, c, rot) => { s.position.set(...c); s.rotation.set(...rot); };
function pose(t0) {
  const t = U(t0), line = inn(t, LC, CTA0), row = inn(t, CB, CC), shop = inn(t, CD, CE);
  // Kit, and the sheet
  { const P = kH(t); KI.root.visible = t < CB || inn(t, CE, CF) || inn(t, CG, CH) || inn(t, CI, CJ); SK.visible = t < CB; if (SK.visible) { const s = sheetK(t); place(SK, s.c, [0, 0, s.r]); P.L = HOLD(s.c, 'L'); P.R = HOLD(s.c, 'R'); } K.play(KI, t, P, { stare: t < CB }); KI.chain(scene); }
  // Holmes, Watson
  { const P = hH(t); if (t >= CL) { const k = ease.smooth(clamp((t - T('whodrew') - 0.1) / 0.3)), c = lerp3([0, 1.16, 0.36], [0, 1.52, 0.33], k); place(SH, c, [-0.5 * (1 - k), 0, 0]); P.L = HOLD(c, 'L'); P.R = HOLD(c, 'R'); } K.play(HO, t, P, { stare: t >= CL }); HO.root.visible = inn(t, CE, CF) || inn(t, CH, CI) || inn(t, CJ, LC) || inn(t, CTA0, CK) || t >= CL; SH.visible = t >= CL; }
  { const P = wH(t); WA.root.visible = row || inn(t, CF, CG) || inn(t, CTA0, CL); SW.visible = row || inn(t, CF, CG) || inn(t, CK, CL);
    if (row) { const s = bSheet(t); place(SW, s.c, [s.tip, Math.PI, 0]); P.L = { ...HOLD(s.c, 'L'), f: [-0.08, 1, 0.1] }; P.R = { ...HOLD(s.c, 'R'), f: [0.08, 1, 0.1] }; }
    if (inn(t, CF, CG)) { const c = [-0.37, 1.5, 0.3]; place(SW, c, [0, 0.1, -0.02]); P.R = HOLD(c, 'R', -0.1); }
    if (inn(t, CK, CL)) { const c = [0, 1.315, 0.23]; place(SW, c, [0.1, Math.PI, 0]); P.L = { w: [0.262, 1.2, 0.235], f: [-0.9, 0.35, 0.2], p: [-0.3, 0, -1], h: GRIP }; P.R = { w: [-0.262, 1.2, 0.235], f: [0.9, 0.35, 0.2], p: [0.3, 0, -1], h: GRIP }; }
    K.play(WA, t, P); }
  // the six; the barber; the curator
  G.forEach((g, i) => { g.root.visible = line || (row && i < 3) || (i === 1 && (inn(t, CC, CD) || inn(t, CF, CG) || shop)); if (!g.root.visible) return; if (line) K.play(g, t, poseG(i, t)); else if (i === 1 && !shop) K.play(g, t, bH(t)); else if (i !== 1) K.play(g, t, rowOf(i, t)); });
  CAPE.visible = shop; BR.root.visible = shop;
  if (shop) {
    const u = t - CD, sn = Math.sin(u * 9); K.play(BA, t, { pos: [SX, 0, 0.02], yaw: 0, seat: SEAT, pitch: 0, roll: 0, lift: 0, chest: [-3, 0, 0], hipL: [-86, 6, 0], hipR: [-86, -6, 0], kneeL: 85, kneeR: 85, L: { w: [0.2, 0.78, 0.26], f: [0, -0.2, 1], p: [0, -1, 0], h: EASY }, R: { w: [-0.2, 0.78, 0.26], f: [0, -0.2, 1], p: [0, -1, 0], h: EASY }, head: [2, 0, 0], ex: 'proud_' in BA.exprs ? 'proud_' : 'grand' }, { mute: true });
    K.play(BR, t, { pos: [SX + 0.34, 0, -0.42], yaw: -34, pitch: 0, roll: 0, lift: 0, chest: [8, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], head: [26, -8 + 5 * Math.sin(u * 5), 8], L: { w: [0.02, 1.6, 0.36], f: [-0.3, -0.2, 0.9], p: [-0.9, -0.2, -0.3], h: GRIP }, R: { w: [-0.27, 1.62 + 0.012 * sn, 0.4], f: [0.1, -0.35, 0.9], p: [0.9, -0.2, 0], h: GRIP }, ex: 'puzz' });
  }
  CU.root.visible = inn(t, CJ, LC) || inn(t, CG, CH) || inn(t, CI, CJ); if (CU.root.visible) K.play(CU, t, { pos: [-0.62, 0.11, 0.72], yaw: 78, pitch: 90, roll: 0, lift: 0, chest: [0, 0, 0], neck: [0, 0, 0], head: [-4, 62, 0], hipL: [0, 0, 7], hipR: [-12, 0, -6], kneeL: 4, kneeR: 26, L: { w: [0.36, 1.78, 0.02], f: [0.2, 1, 0], p: [0, 0, 1], h: EASY }, R: { w: [-0.4, 1.1, 0.03], f: [-0.4, 0.9, 0], p: [0, 0, 1], h: EASY }, ex: 'closed' }, { still: true, mute: true });
  MU.R.visible = !shop; MU.set(t, DUR); MU.rope.visible = !line && !COVER;
}

// ------------------------------------------------------------------ the camera
const A = look(EAA, kl([0.02, 1.46, 0.33]), 45, 0.06), SB = look(EB, [0.02, 1.62, -0.2], 42, 0.12), S2C = look(EC, [0.0, 1.5, -0.25], 42, 0.4), SSH = look([SX + 0.28, 1.5, 2.15], [SX + 0.1, 1.3, -0.2], 46, 0.12), SE = look(EE, kl([-0.29, 1.5, 0.05]), 42, 0.3), SF = look(EF, [0.02, 1.5, -0.25], 42, 0.1), SG = look(EG1, kl([-0.1, 1.47, 0]), 44, 0.16), SHO = look(EH, [-0.06, 1.58, 1.35], 42, 0.4), SJ = look(EJ, [-0.02, 1.74, 0.2], 64, 0.04), SK_ = look(EKK, [0.02, 1.44, 1.4], 46, 0.2), SL = look(EL, toWorld(HL, 0, [0.02, 1.46, 0.33]), 45, 0.06);
const LINE = look([0, 1.95, 3.12], [0, 1.8, -1.6], 47, 0.03, { lit: { focus: [0, 1.3, -1.2], shadow: 3.4 } });
const shots = [
  [0, A, nudge(A, 0.04)], [CB, SB, nudge(SB, 0.04)], [CC, S2C, nudge(S2C, 0.06)], [CD, SSH, nudge(SSH, 0.05)], [CE, SE, nudge(SE, 0.05)], [CF, SF, nudge(SF, 0.04)], [CG, SG, nudge(SG, 0.05)], [CH, SHO, nudge(SHO, 0.05)], [CI, SG, nudge(SG, 0.06)], [CJ, SJ, nudge(SJ, 0.04)],
  [LC, LINE, nudge(LINE, 0.05)], [CTA0, D.cam, nudge(D.cam, 0.05)], [CK, SK_, nudge(SK_, 0.05)], [CL, SL, SL], [TAIL, A, A],
];
function light(t0, cs, prac) {
  const t = U(t0);
  if (inn(t, CD, CE)) { prac.put([SX - 0.5, 2.3, 1.1], '#ffdca8', 1.6, 4.2, 1.4); prac.put([SX + 0.5, 1.9, -0.7], '#ffcf8c', 0.8, 2.6, 1.5); return; }
  prac.put([HATCH[0], 3.2, HATCH[2]], '#8fb4f0', 1.5, 5.0, 1.4); prac.put([HATCH[0], 0.8, HATCH[2]], '#8fb4f0', 0.6, 2.4, 1.6);
  if (inn(t, LC, CTA0)) { G.forEach((g, i) => prac.put([GP[i][0] - 0.25, i > 2 ? 1.8 : 2.5, GP[i][2] + 0.85], '#ffe2b8', i === 3 ? 0.7 : 0.92, 1.8, 1.6)); return; }
  const f = nrm(sub3(cs.look, cs.eye)); prac.put([cs.eye[0] - 1.1, 2.4, cs.eye[2] - 0.7], '#ffdcae', 1.0, 4.4, 1.4); prac.put([cs.look[0] + f[0] * 1.6 + 1.0, 2.3, cs.look[2] + f[2] * 1.2], '#ffb468', 0.55, 3.6, 1.5);
}

// ------------------------------------------------------------------ the drawing, hung over the line-up, the way she drew it
const DW = 486, DHH = DW * 1.24, DY = 0.198;
function overlay(t, X) {
  if (!inn(t, LC, CTA0)) return; const { g, S, W, H, shadow, noShadow, fadeIn } = X, k = fadeIn(t, LC - 0.02, 0.24); g.save(); g.globalAlpha = k; g.translate(W / 2, H * DY - (1 - k) * 20 * S); g.rotate(-0.012); shadow(40, 10, 0.75); g.fillStyle = '#e9dfc9'; g.fillRect(-DW / 2 * S, -DHH / 2 * S, DW * S, DHH * S); noShadow(); g.imageSmoothingQuality = 'high'; g.drawImage(SHEETC, -DW / 2 * S, -DHH / 2 * S, DW * S, DHH * S); g.lineWidth = 2 * S; g.strokeStyle = 'rgba(20,16,12,0.5)'; g.strokeRect(-DW / 2 * S, -DHH / 2 * S, DW * S, DHH * S); g.restore();
}

await K.finish({
  pose, shots, light, overlay, tail: TAIL, movers: [SK, SW], rim: [[-0.5, 0.6, -0.7], '#9fc0ff', 0.75],
  grade: (t, G0) => ({ expo: G0.expo * (inn(t, LC, CTA0) ? 0.9 : 1.04) }), noFace: (c, t) => c === CU || (c === WA && inn(U(t), CB, CC)) || (c === KI && U(t) < PEEK + 0.1) || (c === HO && U(t) >= T('whodrew')),
  hot: /^(killer|bald|beard|two|barber|him|no|exactly|standing|not|who|drew|number|sherlock|watson|see)$/,
  spk: { kit: ['THE WITNESS', '#e0a48c'], beard: ['NUMBER 2', '#c9b089'] },
  hooks: [[-1, CB - 0.02, ['This is', 'the killer.'], '#e2493c', 'killer.', 0.062, 104]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['DUCHESS', 'BARON', 'BUTLER', 'PROFESSOR', 'CAPTAIN', 'HEIRESS'][i], at: [0, i > 2 ? 0.375 : 0.3, 0.2] })),
  numbers: [[CC, CD, { delay: 0.05, r: 46, only: [2], names: false }], [C0 + 0.36, CTA0, { delay: 0, step: 0.05, r: 42 }]], count: [C0, C1], countAt: [0.862, 0.198],
  comment: { a: T('comment') - 0.05, b: CK - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5', '6'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: CK - 0.02, y: 0.27 },
  rects: (t, { W, H, S }) => (inn(t, LC, CTA0) ? [['drawing', [W / 2 - DW / 2 * S, H * DY - DHH / 2 * S, W / 2 + DW / 2 * S, H * DY + DHH / 2 * S]]] : []),
  thumb: { t: 0.2, cam: A, words: [['This is the killer.', 0.115, 116, '#e6b65c'], ['Who is it?', 0.88, 158, '#f4ecdc']] },
  cues: { CB, CC, CD, CE, CF, CG, CH, CI, CJ, LC, CTA0, CK, CL, TAIL, C0, PEEK, DROP },
});
void lerp; void ez; void spring; void D2R; void wpos; void headOf; void SOFT; void FISTY; void mixHand; void group; void add; void toLocal;
