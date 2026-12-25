// THE ONLY WITNESS, case 12: THE MUMMY. The Egyptian rooms, after closing. A coffin that is three thousand years old, and a professor from last night.
// The real owner of the coffin was sent to dinner in the professor's jacket. Watson sat next to him for three hours and had a lovely evening.
// The game: who wrapped him? Everybody on the bench is wearing a bow. The film never mentions bows, never looks at one, and shows three of them in
// the first ten seconds. Watson looks at the bandages. The bandages are not signed. The knot is.
import { boot, THREE, toon, clamp, lerp, ez, ease, spring, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, toWorld, yawTo, gaze, look, nudge, arm, pointAt, acting, bare, gloves, EASY, PAPER, SOFT, GRIP, FISTY, POINTY, mixHand } from '../witness/engine.js';
import { DX, TX, QX, SEAT, DAIS, BACK_Z, SIT_Z, COF, LEAN, TABLE, DOOR, add, group, buildHall, buildDinner, buildTomb, buildCourt, buildWheelchair, buildWatch, wrap, wrapHead, bow, nurse, sailor, tarboosh, pith, camera, roll, ropeKnot, skullFace, roundGlasses, guidebook } from './lib/tomb.js';
import { dressLady, goatee } from '../s7e1/lib/hall.js';
import { lapSkirt, handlebar, slick } from '../s7e2/lib/club.js';
import { buildLamp, shawl } from '../s7e5/lib/workshop.js';
import { beret } from '../s7e7/lib/studio.js';

const K = await boot({ preset: { fog: '#070a11', fogN: 8, fogF: 24, hemiI: 0.36 } });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ four rooms, and everybody in them
const HALL = buildHall(scene), DIN = buildDinner(scene), TOMB = buildTomb(scene), COURT = buildCourt(scene); void COURT;
const HO = K.holmes(), WA = K.watson(), UPDOWN = 72;                                             // the number this film is about
const PR = K.person({ name: 'professor', h: 1.0, belly: 1.0, skin: '#c9b78e', hair: '#b8b2a4', hairStyle: 'bald', top: '#c9b78e', pants: '#c9b78e', shoes: '#101014', years: { age: 0.2 } }); { const b = wrap(PR, 'new'); bare(PR, '#c2b086', 1.12); handlebar(PR, '#77726a'); bow(PR.parts.chest, { w: 0.215, col: '#d9caa0', dark: '#5a4628', tilt: UPDOWN, tail: 0.15, pos: [0.002, 0.5, 0.142], pitch: -0.1 }); void b; }
const WATCH = buildWatch(scene);
const DM = K.person({ name: 'guest', h: 0.99, belly: 0.86, skin: '#5f4226', hair: '#3a2a1a', hairStyle: 'bald', style: 'suit', suit: { cut: 'lounge', lapel: '#22232a', vest: '#cfc9ba', open: true, square: true }, top: '#16161b', pants: '#16161b', years: { age: 0.2 } }); wrapHead(DM); skullFace(DM); roundGlasses(DM); bare(DM, '#8f7650', 1.1); bow(DM.parts.chest, { w: 0.14, col: '#23242c', dark: '#0a0a0d', tilt: UPDOWN, tail: 0.05, pos: [0, 0.562, 0.098] });
const PT = K.person({ name: 'patient', h: 0.99, belly: 1.05, skin: '#dba98a', hair: '#3a2a20', hairStyle: 'bald', top: '#d6d2c6', pants: '#d6d2c6', browColor: '#3a2a20', years: { age: 0.6 } }); wrap(PT, 'clean', { eyes: true, feet: true }); bare(PT, '#d6d2c6', 1.12); bow(PT.parts.chest, { w: 0.2, col: '#ece9df', dark: '#8a8678', tilt: 0, tail: 0.12, pos: [0, 0.5, 0.142] }); const CHAIR = buildWheelchair(scene);
const EX = K.person({ name: 'explorer', h: 1.0, belly: 1.0, skin: '#dfae8a', hair: '#a8a296', hairStyle: 'short', style: 'suit', suit: { lapel: '#7a683f', vest: '#8f7c50', tie: '#5a2a22', square: false }, top: '#93804f', pants: '#7a6a44', browColor: '#8f8a7c', years: { age: 1.1, lines: true } }); pith(EX); handlebar(EX, '#a8a296'); bare(EX, '#dfae8a', 1.12);
const G = [
  { name: 'butler', h: 1.05, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } },
  { name: 'photographer', h: 1.0, belly: 0.94, skin: '#e2b796', hair: '#4a2c1a', hairStyle: 'curly', style: 'suit', suit: { cut: 'lounge', lapel: '#1b2c24', vest: '#3a2f22', open: true, square: false }, top: '#22382d', pants: '#1c2420', browColor: '#4a2c1a', years: { age: 0.7 } },
  { name: 'widow', h: 0.97, skin: '#e6c6b0', hair: '#4a4640', hairStyle: 'bun', top: '#16151b', lipstick: true, browColor: '#4a4640', years: { age: 0.8 } },
  { name: 'nurse', h: 0.98, belly: 1.0, skin: '#dba98c', hair: '#6a3a22', hairStyle: 'bun', top: '#6f7c92', pants: '#6f7c92', browColor: '#6a3a22', years: { age: 0.75 } },
  { name: 'sailor', h: 1.04, belly: 1.06, skin: '#c98f6a', hair: '#2c1f18', hairStyle: 'short', top: '#c9c5b8', pants: '#1a2440', browColor: '#2c1f18', years: { age: 0.9, stubble: 0.7 } },
  { name: 'guide', h: 1.0, belly: 1.08, skin: '#a8714a', hair: '#1c1512', hairStyle: 'short', style: 'suit', suit: { cut: 'lounge', lapel: '#a2946f', vest: '#8f825f', open: true, square: false }, top: '#b2a37c', pants: '#9a8c68', browColor: '#1c1512', years: { age: 0.8 } },
].map((o) => K.person(o));
gloves(G[0], '#e6e1d5', 1.14); bare(G[1], '#e2b796', 1.12); gloves(G[2], '#1a181f', 1.1); bare(G[3], '#dba98c', 1.1); bare(G[4], '#c98f6a', 1.2); bare(G[5], '#a8714a', 1.14);
beret(G[1], '#5a1f2a'); goatee(G[1], '#4a2c1a'); dressLady(G[2], '#16151b'); shawl(G[2], '#1b1a21'); nurse(G[3]); const LAPS = lapSkirt(G[3], '#6f7c92'); sailor(G[4]); slick(G[5], '#1c1512'); tarboosh(G[5]); handlebar(G[5], '#1c1512');
// six bows. Five were tied by people who know how
const BOWS = [{ w: 0.165, col: '#e6e2d6', tilt: 2, tail: 0.02, pos: [0, 0.552, 0.112] }, { w: 0.205, col: '#c8963a', tilt: UPDOWN, tail: 0.13, pos: [0, 0.525, 0.13] }, { w: 0.2, col: '#b9b6bd', tilt: -4, tail: 0.13, pos: [0, 0.535, 0.13] }, { w: 0.2, col: '#dcd8cc', tilt: 3, tail: 0.12, pos: [0, 0.54, 0.128] }, { w: 0.205, col: '#a9bfdc', tilt: -3, tail: 0.12, pos: [0, 0.505, 0.146] }, { w: 0.2, col: '#a02c28', tilt: 4, tail: 0.13, pos: [0, 0.53, 0.132], stripe: '#d8b860' }].map((o, i) => bow(G[i].parts.chest, o)); void BOWS;
const LAMP = buildLamp(scene), LAMP2 = buildLamp(scene), BOOK = guidebook(scene), CAM = camera(G[1].root), ROLL = roll(G[3].root), KNOT = ropeKnot(G[4].root);

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, CB = cut('thousand'), CC = cut('watch'), CD = cut('dinner'), CE = TE('dinner') + 0.14, CF = cut('curse'), CG = WD('curse', 'whoever') - 0.1, CH = cut('everybody'), CI = cut('nurse'), CJ = cut('neater'), CK = cut('sowho'), LC = TE('sowho') + 0.16, CTA0 = cut('comment', 0.13), E0 = cut('ticking'), TAIL = TE('ticking') + 0.2;
const C0 = LC + 0.06, C1 = C0 + 5, U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b, TICK = DUR / 80;

// ------------------------------------------------------------------ the professor, who is not going anywhere
const PP = [COF[0], COF[1] + 0.05, COF[2] - 0.17], CROSS = { L: { w: [-0.115, 1.29, 0.165], f: [-0.7, 0.7, 0.02], p: [0.05, 0, -1], h: EASY }, R: { w: [0.09, 1.185, 0.2], f: [0.78, 0.6, -0.06], p: [0, 0.05, -1], h: EASY } };
const pPose = { pos: PP, yaw: 0, pitch: -LEAN / D2R, roll: 0, lift: 0, chest: [0, 0, 0], neck: [0, 0, 0], head: [5, 0, 3], hipL: [0, 0, 1], hipR: [0, 0, -1], L: CROSS.L, R: CROSS.R, ex: 'closed' };
K.play(PR, 0, pPose, { still: true, mute: true }); PR.root.updateMatrixWorld(true);
{ const w = wpos(PR.parts.armR.wrist), e = wpos(PR.parts.armR.elbow ?? PR.parts.armR.wrist, PR.parts.armR.elbow ? [0, 0, 0] : [0, 0.2, 0]), Y = new THREE.Vector3(...sub3(w, e)).normalize(), Z = new THREE.Vector3(0.05, 0.16, 1); Z.addScaledVector(Y, -Z.dot(Y)).normalize(); const X = new THREE.Vector3().crossVectors(Y, Z), at = add3(w, Y.toArray(), -0.035); WATCH.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); WATCH.g.position.set(...at); }
const WR = WATCH.g.position.toArray(), WF_ = wpos(WATCH.g, [0, 0, 0.06]), PH = headOf(PR, 0.09), PB = wpos(PR.parts.chest, [0, 0.4, 0.1]);

// ------------------------------------------------------------------ Holmes and Watson
const EA = [0.12, 1.6, 2.1], HA = [-0.48, 0, -0.26], HYA = yawTo(HA, EA) + 5, hg = (p, y, e, r = 0) => gaze(p, y, e, 1.72, r), wg = (p, y, e, r = 0) => gaze(p, y, e, 1.58, r);
const LAMPH = { w: [0.17, 1.13, 0.3], f: [0.12, 0.1, 1], p: [0, 1, 0], h: PAPER }, LAMPL = { w: [0.24, 1.12, 0.3], f: [0.12, 0.05, 1], p: [0, 1, 0], h: PAPER };
const HC = [-0.4, 0, -0.26], HYC = 60, HH = [-0.6, 0, -0.02], EH = [0.42, 1.24, 3.55], HYH = yawTo(HH, EH) + 4, HK = [-0.44, 0, 0.12], EK = [0.2, 1.6, 2.3], HYK = yawTo(HK, EK) + 3;
const DD = K.duo([0, 0, 0.3], 0, { gap: 0.8, dist: 2.72, y: 1.55, ty: 1.42, fov: 46 }), act = K.pitch(DD, { last: 'ticking', lastEx: 'puzz' });
const hH = acting({ pos: HA, yaw: HYA, L: LAMPH, R: arm('back', 'R') }, [
  [-9, { head: add3(hg(HA, HYA, PH), [2, -4, 0]), ex: 'think' }], [T('mummy') - 0.3, { head: add3(hg(HA, HYA, EA), [0, 0, -2]), ex: 'flat' }, { d: 0.3 }], [WD('mummy', 'last') - 0.06, { head: add3(hg(HA, HYA, EA), [3, 0, -4]), ex: 'flat' }, { d: 0.24 }], [TE('mummy') + 0.02, { head: add3(hg(HA, HYA, EA), [-1, 0, 0]), ex: 'know' }, { d: 0.26 }],
  [CC, { pos: HC, yaw: HYC, chest: [8, 0, 0], head: [8, 0, 0], L: LAMPL, ex: 'think' }, { cut: true }],
  [CH, { pos: HH, yaw: HYH, head: [0, 34, 0], L: arm('back', 'L'), R: arm('back', 'R'), ex: 'flat' }, { cut: true }], [WD('everybody', 'watson') - 0.06, { pos: HH, yaw: HYH, head: [2, 38, 4], ex: 'tired', L: arm('back', 'L') }, { d: 0.26 }], [WD('everybody', 'he') - 0.1, { pos: HH, yaw: HYH, head: add3(hg(HH, HYH, EH), [1, 0, -2]), L: arm('open', 'L', { w: [0.28, 1.14, 0.26] }), ex: 'think' }, { d: 0.3 }],
  [CK, { pos: HK, yaw: HYK, head: add3(hg(HK, HYK, EK), [1, 8, 0]), L: arm('back', 'L'), R: arm('back', 'R'), ex: 'think' }, { cut: true }], [WD('sowho', 'who') - 0.1, { pos: HK, yaw: HYK, head: add3(hg(HK, HYK, EK), [-2, 0, 3]), L: arm('back', 'L'), R: arm('lapel', 'R'), ex: 'hard' }, { d: 0.26 }],
  ...act.H.filter((k) => k[0] < E0 - 0.05),
]);
const WB = [0.6, 0, 0.12], EB = [0.42, 1.58, 1.95], WYB = yawTo(WB, EB) - 6, ED = [0.3, 1.52, 1.62], WD_ = [DX + 0.4, 0, -0.6], ED2 = [DX + 0.02, 1.4, 2.02], WFp = [0.24, 0, 0.42], EF = [0.02, 1.14, 1.92], WYF = yawTo(WFp, EF), WH = [0.6, 0, -0.04], WYH = yawTo(WH, EH) - 8, WI = [QX + 0.86, 0, -0.42], EI = [QX + 0.5, 1.48, 2.2], WYI = yawTo(WI, EI) - 4, WN = [0.55, 0, -0.42], EN = [0.22, 1.52, 1.2];
const BOOKH = { L: { w: [0.12, 1.2, 0.3], f: [-0.5, 0.75, 0.3], p: [-0.2, 0.2, -1], h: GRIP }, R: { w: [-0.3, 1.24, 0.3], f: [-0.75, 0.3, 0.55], p: [0.1, 1, 0.2], h: PAPER } };
const sit = { seat: SEAT, hipL: [-86, 6, 0], hipR: [-86, -6, 0], kneeL: 85, kneeR: 85 };
const wH = acting({ pos: WB, yaw: WYB }, [
  [-9, { ex: 'calm' }],
  [CB, { head: [2, -38, 0], ...BOOKH, ex: 'puzz' }, { cut: true }], [T('thousand') + 0.12, { head: add3(wg(WB, WYB, EB), [-3, 0, 0]), ...BOOKH, ex: 'jolt' }, { d: 0.24 }], [WD('thousand', 'three') - 0.08, { head: add3(wg(WB, WYB, EB), [2, 0, 3]), ...BOOKH, R: { ...BOOKH.R, w: [-0.3, 1.36, 0.34] }, ex: 'sure' }, { d: 0.24 }], [WD('thousand', 'old') - 0.06, { head: add3(wg(WB, WYB, EB), [4, 0, -2]), ...BOOKH, R: { ...BOOKH.R, w: [-0.32, 1.2, 0.36] }, ex: 'proud' in WA.exprs ? 'proud' : 'grand' }, { d: 0.22 }],
  [CD, { head: [3, -34, 0], L: arm('hip', 'L'), R: arm('chin', 'R'), ex: 'puzz' }, { cut: true }], [T('dinner') + 0.1, { head: add3(wg(WB, WYB, ED), [4, -6, 0]), L: arm('hip', 'L'), R: arm('chin', 'R'), ex: 'puzz' }, { d: 0.4 }], [WD('dinner', 'dinner') - 0.04, { head: add3(wg(WB, WYB, ED), [0, 0, 5]), L: arm('hip', 'L'), R: arm('chin', 'R', { w: [-0.09, 1.34, 0.27] }), ex: 'nervous' in WA.exprs ? 'nervous' : 'guilty' }, { d: 0.3 }],
  [CF, { pos: WFp, yaw: WYF, chest: [-3, 0, 0], head: wg(WFp, WYF, EF), L: arm('stop', 'L', { w: [0.27, 1.3, 0.3] }), R: arm('stop', 'R', { w: [-0.27, 1.3, 0.3] }), ex: 'jolt' }, { cut: true }], [WD('curse', 'curse') - 0.08, { pos: WFp, yaw: WYF, chest: [4, 0, 0], head: add3(wg(WFp, WYF, EF), [3, 0, 0]), L: arm('stop', 'L', { w: [0.31, 1.42, 0.34] }), R: arm('stop', 'R', { w: [-0.31, 1.42, 0.34] }), ex: 'eager' }, { d: 0.18 }],
  [CH, { pos: WH, yaw: WYH, head: [0, -30, 0], ex: 'jolt' }, { cut: true }], [WD('everybody', 'watson') + 0.1, { pos: WH, yaw: WYH, head: [4, -26, 0], ex: 'hurt' }, { d: 0.3 }], [WD('everybody', 'help') + 0.02, { pos: WH, yaw: WYH, head: [6, -48, 0], ex: 'puzz' }, { d: 0.3 }],
  [CI, { pos: WI, yaw: WYI, head: [2, -40, 0], ex: 'squint' }, { cut: true }], [T('nurse') - 0.02, { pos: WI, yaw: WYI, chest: [2, 0, 0], head: add3(wg(WI, WYI, EI), [0, -10, 0]), R: arm('side', 'R', { w: [-0.4, 1.3, 0.22], f: [-1, -0.12, 0.0] }), ex: 'eager' }, { d: 0.24 }], [WD('nurse', 'look') - 0.05, { pos: WI, yaw: WYI, chest: [3, 0, 0], head: add3(wg(WI, WYI, EI), [1, 2, -4]), R: arm('side', 'R', { w: [-0.4, 1.24, 0.24], f: [-1, -0.2, 0.05] }), L: arm('open', 'L'), ex: 'sure' }, { d: 0.28 }],
  ...act.W.filter((k) => k[0] < E0 - 0.05),
  [E0, { pos: WN, yaw: 4, chest: [6, 0, 19], head: [0, 6, 12], L: arm('stop', 'L', { w: [0.22, 1.1, 0.3] }), R: arm('hang', 'R'), lift: -0.03, ex: 'calm' }, { cut: true }], [T('ticking') + 0.28, { pos: WN, yaw: 4, chest: [6, 0, 19], head: [0, 8, 14], L: arm('stop', 'L', { w: [0.22, 1.1, 0.3] }), R: arm('hang', 'R'), lift: -0.03, ex: 'squint' }, { d: 0.26 }], [WD('ticking', 'why') - 0.05, { pos: WN, yaw: 4, chest: [6, 0, 19], head: [-2, 12, 16], L: arm('up', 'L', { w: [0.2, 1.22, 0.3] }), R: arm('hang', 'R'), lift: -0.03, ex: 'puzz' }, { d: 0.26 }],
]);

// ------------------------------------------------------------------ six people with a bow each
const GP = [[-0.75, DAIS, BACK_Z], [-0.66, 0, SIT_Z], [0, DAIS, BACK_Z], [0, 0, SIT_Z], [0.75, DAIS, BACK_Z], [0.66, 0, SIT_Z]].map((p) => [p[0] + QX, p[1], p[2]]), SITS = [0, 1, 0, 1, 0, 1];
const FOLD = (sd, y = 0.99) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.075, y, 0.22], f: [-s * 0.8, -0.42, 0.25], p: [-s * 0.25, -0.1, -1], h: EASY }; }, KNEE = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.13, 0.64, 0.34], f: [-s * 0.1, -0.25, 1], p: [0, -1, 0], h: EASY }; };
function poseG(i, t) {
  const n = i + 1, st = SITS[i], id = K.idle(G[i], t), P = { pos: GP[i], yaw: -(GP[i][0] - QX) * 8, pitch: 0, roll: 0, lift: 0, chest: [st ? 2 : 1, id.sway, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: FOLD('L'), R: FOLD('R') };
  if (st) Object.assign(P, sit);
  if (n === 1) { P.L = arm('back', 'L'); P.R = arm('back', 'R'); }
  if (n === 2) { P.L = { w: [0.125, 0.71, 0.3], f: [-0.25, 0.1, 1], p: [-1, 0, 0], h: EASY }; P.R = { w: [-0.125, 0.71, 0.3], f: [0.25, 0.1, 1], p: [1, 0, 0], h: EASY }; }
  if (n === 4) { P.L = { w: [0.085, 0.7, 0.32], f: [-0.5, 0.0, 0.8], p: [-0.7, 0.3, -0.2], h: SOFT }; P.R = { w: [-0.085, 0.7, 0.32], f: [0.5, 0.0, 0.8], p: [0.7, 0.3, -0.2], h: SOFT }; }
  if (n === 5) { const w = 0.006 * Math.sin(t * 1.7); P.L = { w: [0.17, 1.04 + w, 0.27], f: [-0.7, -0.35, 0.5], p: [-0.2, -0.2, -1], h: GRIP }; P.R = { w: [-0.17, 1.04 - w, 0.27], f: [0.7, -0.35, 0.5], p: [0.2, -0.2, -1], h: GRIP }; }
  if (n === 6) { P.L = KNEE('L'); P.R = KNEE('R'); }
  let hd = [1 + id.head[0] * 0.6, id.head[1] * 0.45, id.head[2] * 0.6], ex = ['calm', 'calm', 'calm', 'calm', 'calm', 'calm'][i]; const nod = (a, b, v, r = 0.22) => { hd = lerp3(hd, v, bump(t, a, b, r)); };
  if (inn(t, LC, CTA0)) { const a = C0 + 0.35 + 0.05 * i, b = C0 + 1.5 + 0.12 * i; nod(a, b, [1, [26, -24, 24, 28, -26, -26][i], 0]); if (t > a && t < b) ex = ['calm', 'squint', 'puzz', 'squint', 'squint', 'puzz'][i]; const a2 = C0 + 3.1 + 0.07 * i; nod(a2, a2 + 0.9, [2, [-14, 22, -26, -24, 22, 24][i], 0]); }
  if (n === 4 && inn(t, CI, CJ)) { nod(WD('nurse', 'four') - 0.05, CJ + 1, [-2, 24, 0], 0.26); ex = t > WD('nurse', 'four') ? 'bored' : 'calm'; }
  if (n === 3 && inn(t, CI, CJ)) nod(WD('nurse', 'four') + 0.1, CJ + 1, [16, 10, 0], 0.3);
  P.head = hd; P.ex = ex; return P;
}
// the nurse and somebody she prepared earlier
const NP = [QX - 0.2, 0, 0.86], PTP = [QX + 0.36, 0, 0.98], EJ = [QX + 1.2, 1.42, 2.85], NY = yawTo(NP, EJ) - 6, PY = yawTo(PTP, EJ) - 10;
const nJ = acting({ pos: NP, yaw: NY, L: { w: [0.36, 1.06, 0.34], f: [0.4, -0.2, 0.9], p: [0, -1, 0.1], h: EASY }, R: arm('hip', 'R') }, [[-9, { ex: 'bored' }], [CJ, { head: add3(gaze(NP, NY, EJ, 1.6), [0, 0, 0]), ex: 'bored' }, { cut: true }], [T('neater') - 0.05, { head: add3(gaze(NP, NY, EJ, 1.6), [-5, 0, 3]), ex: 'grand' }, { d: 0.24 }], [TE('neater') + 0.02, { head: add3(gaze(NP, NY, EJ, 1.6), [1, 0, 0]), ex: 'bored' }, { d: 0.3 }]]);

// ------------------------------------------------------------------ dinner. He is a very good listener
const LISTEN = WD('listener', 'listener') + 0.2, dH = acting({ pos: WD_, yaw: -10, ...sit, chest: [2, 0, 0] }, [
  [-9, { head: [0, -44, 0], ex: 'grand' }], [CE, { head: [-4, -44, 4], L: { w: [0.02, 1.02, 0.42], f: [-0.4, 0.5, 0.7], p: [-0.5, 0.4, -0.5], h: SOFT }, R: { w: [-0.3, 1.14, 0.36], f: [-0.6, 0.5, 0.6], p: [0, 1, 0.2], h: PAPER }, ex: 'grand' }, { cut: true }], [CE + 0.55, { chest: [-5, 0, 0], head: [-10, -36, 6], L: { w: [0.12, 1.02, 0.4], f: [-0.4, 0.5, 0.7], p: [-0.5, 0.4, -0.5], h: SOFT }, R: { w: [-0.34, 1.24, 0.34], f: [-0.7, 0.5, 0.5], p: [0, 1, 0.2], h: PAPER }, ex: 'grand' }, { d: 0.3 }],
  [T('listener') + 0.15, { chest: [6, 0, 5], head: [3, -50, 0], L: { w: [0.12, 0.96, 0.4], f: [-0.4, 0.4, 0.8], p: [-0.5, 0.4, -0.5], h: SOFT }, R: { w: [-0.5, 1.13, 0.16], f: [-0.9, 0.1, -0.2], p: [0, -1, 0.1], h: EASY }, ex: 'warm' }, { d: 0.36 }], [WD('listener', 'listener') - 0.02, { chest: [6, 0, 5], head: [6, -46, 5], L: { w: [0.12, 0.96, 0.4], f: [-0.4, 0.4, 0.8], p: [-0.5, 0.4, -0.5], h: SOFT }, R: { w: [-0.5, 1.09, 0.16], f: [-0.9, 0.1, -0.2], p: [0, -1, 0.1], h: EASY }, ex: 'warm' }, { d: 0.24 }],
]);
const DMP = [DX - 0.36, 0, -0.6];
function guest(t) { const k = ease.cubicIn(clamp((t - LISTEN) / 0.34)), b = t > LISTEN + 0.34 ? 3 * Math.exp(-(t - LISTEN - 0.34) * 9) * Math.cos((t - LISTEN - 0.34) * 34) : 0, j = 2.2 * bump(t, T('listener') + 0.3, T('listener') + 0.75, 0.12); return { pos: DMP, yaw: 8, pitch: 0, roll: 0, lift: 0, ...sit, chest: [-2 + j * 0.6, 0, 0], neck: [0, 0, 0], head: [-3 + j + 27 * k + b, 14 - 6 * k, 7 + 9 * k], L: { w: [0.2, 0.79, 0.4], f: [-0.1, -0.05, 1], p: [0, -1, 0], h: { c: [0.5, 0.55, 0.6, 0.62], s: 0.2, th: 0.3 } }, R: { w: [-0.2, 0.79, 0.4], f: [0.1, -0.05, 1], p: [0, -1, 0], h: { c: [0.5, 0.55, 0.6, 0.62], s: 0.2, th: 0.3 } }, ex: 'calm' }; }

// ------------------------------------------------------------------ the day it was opened
const EG = [TX - 0.1, 1.36, 2.35], XP = [TX - 0.12, 0, -1.5], OPEN = (t) => ease.sineInOut(clamp((t - CG + 0.25) / 1.05)), SANDT = WD('curse', 'must') - 0.1, xg = (e) => gaze(XP, 0, e, 1.6);
const xH = acting({ pos: XP, yaw: 0 }, [[-9, { ex: 'eager' }], [CG, { pos: [TX - 0.06, 0, -2.75], head: [4, 0, 0], L: arm('hang', 'L'), R: LAMPHr(1.2), ex: 'eager' }, { cut: true }], [CG + 0.72, { pos: XP, chest: [6, 0, 0], head: [0, -20, 0], L: arm('hang', 'L'), R: LAMPHr(1.34), ex: 'eager' }, { d: 0.5 }], [WD('curse', 'tomb') - 0.05, { pos: XP, chest: [3, 0, 0], head: xg(EG), L: arm('heart', 'L'), R: LAMPHr(1.4), ex: 'eager' }, { d: 0.26 }], [SANDT + 0.42, { pos: XP, chest: [-3, 0, 0], head: [-26, 0, 0], L: arm('heart', 'L'), R: LAMPHr(1.36), ex: 'puzz' }, { d: 0.18 }]]);
function LAMPHr(y) { return { w: [-0.25, y, 0.3], f: [-0.12, 0.1, 1], p: [0, 1, 0], h: PAPER }; }

// ------------------------------------------------------------------ pose(t)
let COVER = false; const place = (o, c, rot = [0, 0, 0]) => { o.position.set(...c); o.rotation.set(...rot); }, hide = (c, v) => { c.root.visible = v; return v; };
function pose(t0) {
  const t = U(t0), hall = t < CE || inn(t, CF, CG) || inn(t, CH, CI) || inn(t, CK, LC) || t >= CTA0, dine = inn(t, CE, CF), open = inn(t, CG, CH), line = inn(t, LC, CTA0), bench = line || inn(t, CI, CJ), ward = inn(t, CJ, CK);
  if (hide(PR, hall)) K.play(PR, t, pPose, { still: true, mute: true }); WATCH.g.visible = hall; WATCH.set(Math.round((t + 40 * TICK) / TICK));
  { const v = t < CB || inn(t, CC, CD) || inn(t, CH, CI) || inn(t, CK, LC) || inn(t, CTA0, E0), P = hH(t); if (hide(HO, v)) { if (inn(t, CC, CD)) { const k = ease.smooth(clamp((t - CC) / 0.5)), tap = 0.012 * bump(t, WD('watch', 'watch') - 0.04, WD('watch', 'watch') + 0.24, 0.09), l = toLocal(HC, HYC, add3(WF_, [-0.062 - 0.07 * (1 - k) + tap + 0.034, -0.03, 0.03])); P.R = { w: add3(l, nrm([-0.35, 0.02, -1]), 0.12), f: nrm([0.35, 0.05, 1]), p: nrm([0.6, -0.7, 0]), h: POINTY }; } K.play(HO, t, P); }
    const lit = v && (t < CB || inn(t, CC, CD)); LAMP.g.visible = lit; if (lit) { HO.root.updateMatrixWorld(true); const h = wpos(HO.parts.armL.hand); place(LAMP.g, add3(h, [0.0, 0.028, 0.035])); LAMP.set(1); } }
  { const v = inn(t, CB, CC) || inn(t, CD, CE) || dine || inn(t, CF, CG) || inn(t, CH, CI) || inn(t, CI, CJ) || t >= CTA0; if (hide(WA, v && t < TAIL)) K.play(WA, t, dine ? dH(t) : wH(t), dine ? { mute: true, open: 0.18 + 0.5 * Math.max(0, Math.sin(t * 13.5)) * (0.6 + 0.4 * Math.sin(t * 5.1)) } : {});
    BOOK.visible = inn(t, CB, CC); if (BOOK.visible) { WA.root.updateMatrixWorld(true); const h = wpos(WA.parts.armL.hand); place(BOOK, add3(h, [-0.05, 0.05, 0.045]), [-0.24, 0.2, 0.05]); } }
  if (hide(DM, dine)) K.play(DM, t, guest(t), { still: true, mute: true, stare: true }); if (dine) DIN.set(t);
  if (hide(EX, open)) { K.play(EX, t, xH(t), { mute: true, stare: true }); EX.root.updateMatrixWorld(true); place(LAMP2.g, add3(wpos(EX.parts.armR.hand), [0, 0.028, 0.035])); LAMP2.set(1); } LAMP2.g.visible = open; if (open) TOMB.set(t, OPEN(t), t - SANDT);
  if (hide(PT, ward)) K.play(PT, t, { pos: PTP, yaw: PY, pitch: 0, roll: 0, lift: 0, ...sit, chest: [-2, 0, 0], head: add3(gaze(PTP, PY, EJ, 1.24), [2, lerp(-34, 0, ez(t, T('neater') + 0.3, T('neater') + 0.62)), 0]), L: { w: [0.24, 0.72, 0.28], f: [0, -0.05, 1], p: [0, -1, 0], h: EASY }, R: { w: [-0.24, 0.72, 0.28], f: [0, -0.05, 1], p: [0, -1, 0], h: EASY }, ex: t > T('neater') + 0.35 ? 'sorry' : 'calm' }, { mute: true }); CHAIR.visible = ward; place(CHAIR, PTP, [0, PY * D2R, 0]);
  G.forEach((g, i) => {
    let v = bench && !(i === 5 && inn(t, CI, CJ)); if (i === 3 && ward) v = true; if (i === 0 && (dine || open)) v = true; if (!hide(g, v)) return;
    if (i === 3 && ward) K.play(g, t, nJ(t)); else if (i === 0 && dine) K.play(g, t, { pos: [DX + 0.03, 0, -1.5], yaw: 0, pitch: 0, roll: 0, lift: 0, chest: [1, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], head: [4, -16 * bump(t, LISTEN + 0.34, CF + 1, 0.3), 0], L: arm('elbow', 'L', { w: [0.05, 1.12, 0.24] }), R: arm('back', 'R'), ex: 'bored' }); else if (i === 0 && open) K.play(g, t, { pos: [TX + 0.36, 0, -2.6], yaw: -4, pitch: 0, roll: 0, lift: 0, chest: [1, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], head: [2, -12, 0], L: arm('back', 'L'), R: arm('back', 'R'), ex: 'bored' }); else K.play(g, t, poseG(i, t));
  });
  LAPS.visible = bench; CAM.position.set(0, 0.6, 0.35); ROLL.position.set(0, 0.7, 0.4); ROLL.visible = bench; KNOT.position.set(0, 1.0, 0.33);
  HALL.set(t);
}

// ------------------------------------------------------------------ the camera
const A = look(EA, [-0.15, 1.5, -0.6], 42, 0.08), SB = look(EB, [0.46, 1.44, 0.05], 43, 0.16), SC = look(add3(WF_, [0.05, 0.13, 0.62]), add3(WF_, [0.0, 0.055, 0]), 38, 0.2), SD = look(ED, [0.5, 1.48, 0.1], 41, 0.2), SE = look(ED2, [DX + 0.02, 1.13, -0.5], 45, 0.05), SF = look(EF, [0.2, 1.47, 0.42], 46, 0.12), SG = look(EG, [TX + 0.02, 1.32, -1.6], 45, 0.05), SH = look(EH, [0.0, 1.12, -0.3], 43, 0.04), SI = look(EI, [QX + 0.4, 1.24, -0.85], 43, 0.08), SJ = look(EJ, [QX + 0.08, 1.16, 0.95], 41, 0.1), SK = look(EK, [-0.18, 1.5, -0.3], 42, 0.1), SN = look(EN, [0.13, 1.44, -0.62], 42, 0.1);
const LINE = look([QX, 1.62, 3.2], [QX, 1.33, -1.6], 46, 0.02, { lit: { focus: [QX, 1.3, -1.2], shadow: 3.4 } });
const shots = [[0, A, nudge(A, 0.05)], [CB, SB, nudge(SB, 0.05)], [CC, SC, nudge(SC, 0.05)], [CD, SD, nudge(SD, 0.06)], [CE, SE, nudge(SE, 0.06)], [CF, SF, nudge(SF, 0.06)], [CG, SG, nudge(SG, 0.08)], [CH, SH, nudge(SH, 0.05)], [CI, SI, nudge(SI, 0.05)], [CJ, SJ, nudge(SJ, 0.04)], [CK, SK, nudge(SK, 0.05)], [LC, LINE, nudge(LINE, 0.05)], [CTA0, DD.cam, nudge(DD.cam, 0.05)], [E0, SN, nudge(SN, 0.05)], [TAIL, A, A]];
function light(t0, cs, prac) {
  const t = U(t0);
  if (inn(t, CE, CF)) { for (const x of [-0.95, 1.0]) prac.put([DX + x, 1.5, 0.2], '#ffb462', 0.8, 3.2, 1.3); prac.put([DX - 0.2, 1.75, 1.5], '#ffcf94', 0.62, 4.2, 1.3); prac.put([DX + 0.1, 2.5, -0.9], '#ff9a56', 0.6, 2.2, 1.5); return; }
  if (inn(t, CG, CH)) { const k = OPEN(t); prac.put([TX + 0.1, 2.7, -3.5], '#ffd48c', 2.6 * k, 6.0, 1.1); prac.put(add3(wpos(EX.parts.armR.hand), [0.14, 0.3, 0.42]), '#ffb45a', 0.7, 2.6, 1.3); prac.put([TX, 0.5, 0.2], '#ffc36c', 0.9 * k, 3.4, 1.3); prac.put([TX + 0.5, 1.8, 0.4], '#ffce8c', 0.45 * k, 3.2, 1.4); return; }
  if (inn(t, LC, CTA0) || inn(t, CI, CJ)) { const pt = inn(t, CI, CJ); G.forEach((g, i) => { if (pt && i === 5) return; prac.put([GP[i][0] - 0.22, SITS[i] ? 1.75 : 2.45, GP[i][2] + 0.9], '#ffdfb0', SITS[i] ? 0.72 : 0.86, 1.9, 1.6); }); if (pt) prac.put([QX + 0.35, 2.0, 1.0], '#ffd8a4', 0.62, 2.8, 1.4); prac.put([QX, 2.7, -2.35], '#e8a05c', 1.5, 3.4, 1.2); return; }
  if (inn(t, CJ, CK)) { prac.put([QX + 0.6, 2.2, 2.3], '#ffe0b4', 0.85, 3.4, 1.3); prac.put([QX + 0.12, 1.78, 1.5], '#ffdcae', 0.85, 1.3, 1.2); prac.put([QX - 1.0, 2.2, -0.2], '#8fb0ea', 0.9, 3.0, 1.5); prac.put([QX - 1.8, 2.5, 1.2], '#ffb060', 0.8, 3.0, 1.5); return; }
  const lampOn = t < CB || inn(t, CC, CD); if (lampOn) { const k = t < CB ? lerp(0.16, 1, ease.smooth(clamp((t + 0.02) / 0.5))) : 1; const w = inn(t, CC, CD); prac.put(add3(LAMP.g.position.toArray(), w ? [-0.1, 0.5, 0.5] : [0.22, 0.4, 0.46]), '#ffb45c', (w ? 0.42 : 1.15) * k * (1 + 0.03 * Math.sin(t * 11)), 3.0, 1.2); prac.put([0.6, 2.2, 1.2], '#ffd9a8', w ? 0.5 : 0.95 * (0.3 + 0.7 * k), 3.6, 1.4); prac.put([-1.3, 2.6, -0.4], '#86a8ea', 0.9, 3.4, 1.4); return; }
  const f = nrm(sub3(cs.look, cs.eye)); prac.put([cs.eye[0] - 0.9, 2.3, cs.eye[2] - 0.5], '#ffdcae', 1.05, 4.2, 1.4); prac.put([0.35, 2.3, 0.2], '#ffc27c', 0.8, 2.6, 1.5); prac.put([-1.3, 2.7, -0.7], '#86a8ea', 0.95, 3.4, 1.4); prac.put([1.5, 2.4, -0.5], '#ffb468', 0.6, 2.8, 1.5); void f;
}

await K.finish({
  pose, shots, light, tail: TAIL, movers: [LAMP.g, LAMP2.g, BOOK], rim: [[-0.5, 0.6, -0.7], '#9fc0ff', 0.75],
  grade: (t, G0) => { const u = U(t); return inn(u, CG, CH) ? { expo: G0.expo * 1.08, sat: 0.98, con: 1.1 } : inn(u, CE, CF) ? { expo: G0.expo * 1.05, sat: 0.95 } : { expo: G0.expo * 1.05, sat: 0.92 }; },
  hot: /^(died|night|three|thousand|watch|dinner|listener|curse|tomb|die|help|nurse|four|neater|who|wrapped|number|sherlock|watson|ticking)$/,
  spk: { nurse: ['THE NURSE', '#a9b9d9'] },
  hooks: [[-1, CB - 0.02, ['This mummy died', 'last night.'], '#e2493c', ['last', 'night.'], 0.085, 100]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'PHOTOGRAPHER', 'WIDOW', 'NURSE', 'SAILOR', 'GUIDE'][i], at: [0, SITS[i] ? 0.27 : 0.335, 0.2] })),
  numbers: [[CI + 0.02, CJ, { delay: WD('nurse', 'number') - CI - 0.05, r: 46, only: [4], names: false }], [LC, CTA0, { delay: 0.1, step: 0.06, r: 42 }]], count: [C0, C1],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5', '6'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.22 },
  thumb: { t: 0.9, cam: look([0.13, 1.58, 0.92], [-0.01, 1.53, -0.72], 47, 0.05), words: [['He died', 0.075, 150, '#f4ecdc'], ['last night.', 0.15, 150, '#e2493c'], ['Who wrapped him?', 0.905, 108, '#f4ecdc']] },
  cues: { CB, CC, CD, CE, CF, CG, CH, CI, CJ, CK, LC, CTA0, E0, TAIL, C0, LISTEN, SANDT, TICK },
});
void toon; void THREE; void spring; void headOf; void toWorld; void pointAt; void mixHand; void FISTY; void group; void add; void TABLE; void DOOR; void PB; void WR; void COVER;
