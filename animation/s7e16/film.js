// THE ONLY WITNESS, case 16: THREE DOORS. An old house, a corridor, and three doors with nothing to choose between them except the number. Behind one of
// them stands a man with a knife. Behind the other two there are goats, because it is traditional. Watson picks a door; the butler opens another.
// The game: stay, or switch? The film never says what the odds are, and no door is shown for longer, from nearer or in a kinder light than its neighbours.
// The goats are the only ones in the house who are quite calm about it. They are not here to be funny. They live here.
import { boot, THREE, clamp, lerp, ez, ease, add3, sub3, lerp3, nrm, bump, D2R, wpos, toLocal, gaze, look, nudge, arm, acting, gloves, PRESETS, EASY, PAPER, SOFT, GRIP, FISTY, POINTY } from '../witness/engine.js';
import { walkParts, along, pathLen } from '../film/lib/cast.js';
import { bowler } from '../s7e2/lib/club.js';
import { buildCorridor, buildDark, group, DX, LW, KEY, DARK, LAMPS } from './lib/doors.js';
import { buildDining, buildStairs, buildCandlestick, buildLead, stem, rose, RX, GOATAT, SX, RI, GO, stepX, stepY, slopeY } from './lib/house.js';
import { buildGoat, CREAM, BROWN, chew } from './lib/goat.js';
import { buildGuest } from './lib/guest.js';

const K = await boot({ preset: { fog: '#070a10', fogN: 12, fogF: 34, hemiI: 0.36 } });
const { T, TE, WD, DUR, scene } = K, OV = window.OPT || {};

// ------------------------------------------------------------------ the house, the family, the staff
const HALL = buildCorridor(scene), DINE = buildDining(scene), STAIR = buildStairs(scene), DARKR = buildDark(scene), GUEST = buildGuest(DARKR.R);
const HO = K.holmes(), WA = K.watson(), HAT = bowler(WA), BU = K.person({ name: 'butler', h: 1.05, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } }); gloves(BU, '#ece6da', 1.14);
const GA = buildGoat(scene, CREAM, { napkin: true }), GB = buildGoat(scene, BROWN), STICK = buildCandlestick(scene), LEADS = [buildLead(scene), buildLead(scene)], LOOSE = group(scene); { const j = bowler({ parts: { headJ: LOOSE } }); j.position.set(0, 0, 0); }
const FLOWER = group(GA.head, [-0.006, -0.04, 0.236]); stem(FLOWER, [[0.03, 0.002, -0.03], [0, 0, 0.012], [-0.05, -0.01, 0.034], [-0.098, -0.034, 0.036]], 0.0024); rose(FLOWER, [-0.1, -0.036, 0.036], '#a8323a', 1.15, [0.5, 0, 1.9]);
const EDGE = group(HALL.hinge[2], [LW - 0.05, 1.3, 0]);

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.13) => T(k) - d, B0 = cut('one'), CW = cut('goats'), CS = cut('trad', 0.21), CN = cut('number1'), CD = cut('hear'), CK = cut('know'), CO = cut('open'), CO2 = WD('open', 'not') - 0.13, OP = [19.0, 19.56], CG = 19.64, CM = cut('nodiff'), CQ = cut('sowhat'), CTA0 = cut('comment'), E0 = cut('hat'), E1 = cut('last'), TAIL = TE('last') + 0.15, C0 = TE('sowhat') + 0.46, C1 = C0 + 5;
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b, SQ = [TE('hear') + 0.1, TE('hear') + 0.62], openAt = (t) => (t >= TAIL ? 0 : ez(t, OP[0], OP[1])), dirOf = (yaw, v) => toLocal([0, 0, 0], yaw, v);
const placeAt = (t) => (inn(t, CS, CN) ? 'stair' : inn(t, CD, CK) ? 'dark' : inn(t, CG, CM) ? 'dine' : 'hall');

// ------------------------------------------------------------------ where everybody stands, and where we do
const E_1 = [-0.38, 1.55, 7.9], P1 = [-1.13, 0, 4.3], E_2 = [-1.395, 1.56, 6.34], E_3 = [-1.5, 1.55, 3.2], W3 = [1.35, 0, 2.86], B3 = [0.86, 0, 3.52], E_4 = [SX + 1.78, 2.3, 3.75], E_5 = [-1.17, 1.55, 4.75], W5 = [-1.7, 0, 0.55], W8 = [-1.74, 0, 0.5], P5 = [-0.58, 0, 0.5], E_7 = [-0.14, 1.6, -1.55], P7 = [-0.48, 0, 1.05], B7 = [0.2, 0, 1.12], E_7a = [-0.36, 1.62, -0.72], E_8 = [0, 1.55, 8.2], E_9 = [1.2, 1.4, -0.36], W10 = [-0.56, 0, 1.25], E_10 = [-0.56, 1.52, 4.75], E_11 = [0, 1.55, 8.2], W11 = [-1.76, 0, 0.5], P11 = [1.76, 0, 0.5], E_13 = [1.33, 1.36, 3.0], W13 = [1.8, 0, 0.34], P14 = [0.1, 0, 1.25], E_14 = [1.62, 1.62, 1.25];
const DD = K.duo([DX, 0, 1.6], 0, { gap: 0.86, dist: 2.62, y: 1.78, ty: 1.36, fov: 46 }), act = K.pitch(DD, { last: 'hat', lastEx: 'hurt' });
const hg = (p, y, e, r = 0) => gaze(p, y, e, 1.72, r), wg = (p, y, e, r = 0) => gaze(p, y, e, 1.58, r), bg = (p, y, e, r = 0) => gaze(p, y, e, 1.81, r), eyeOf = (p, h = 1.6) => [p[0], h, p[2]], BACK = { L: arm('back', 'L'), R: arm('back', 'R') }, HANG = { L: arm('hang', 'L'), R: arm('hang', 'R') };

// ------------------------------------------------------------------ Holmes
const SHH = { w: [0.052, 1.425, 0.232], f: [-0.14, 1, -0.05], p: [-1, -0.1, -0.35], h: POINTY }, TOB = [B7[0], 1.8, B7[2]], TOW = [W13[0], 1.58, W13[2]];
const HYa = -8, hH = acting({ pos: P1, yaw: 11, ...BACK, chest: [1, 0, 0] }, [
  [-9, { head: hg(P1, 11, E_1), ex: 'flat' }], [T('pick') - 0.06, { head: add3(hg(P1, 11, E_1), [2, 0, 2]), ex: 'flat' }, { d: 0.3 }], [WD('pick', 'door') + 0.04, { head: add3(hg(P1, 11, E_1), [-1, 0, -2]), ex: 'know' }, { d: 0.3 }],
  [B0, { yaw: HYa, head: add3(hg(P1, HYa, E_2), [1, 0, 0]), ex: 'flat' }, { cut: true }], [WD('one', 'killer') - 0.05, { yaw: HYa, head: add3(hg(P1, HYa, E_2), [3, 0, -2]), ex: 'hard' }, { d: 0.28 }], [WD('one', 'two') - 0.05, { yaw: HYa, head: add3(hg(P1, HYa, E_2), [-1, 3, 2]), ex: 'tired' }, { d: 0.3 }], [WD('one', 'chance') - 0.28, { yaw: HYa, head: add3(hg(P1, HYa, E_2), [2, 0, -2]), ex: 'know' }, { d: 0.3 }],
  [CN, { pos: P5, yaw: -34, head: [4, -30, 0], ex: 'tired' }, { cut: true }], [T('quiet') - 0.26, { pos: P5, yaw: -36, chest: [4, 0, 0], head: [8, -30, 0], L: SHH, R: arm('back', 'R'), ex: 'hard' }, { d: 0.5 }], [TE('quiet') + 0.05, { pos: P5, yaw: -36, chest: [3, 0, 0], head: [5, -32, 2], L: SHH, R: arm('back', 'R'), ex: 'hard' }, { d: 0.3 }],
  [CK, { pos: P7, yaw: 166, head: [2, 6, 0], ex: 'think' }, { cut: true }], [T('know') - 0.02, { pos: P7, yaw: 160, head: [hg(P7, 160, TOB)[0], -46, 2], ex: 'hard' }, { d: 0.34 }], [T('word') + 0.35, { pos: P7, yaw: 163, head: [1, -30, 0], ex: 'think' }, { d: 0.4 }], [WD('word', 'sir') + 0.05, { pos: P7, yaw: 166, head: [2, -4, 0], ex: 'tired' }, { d: 0.36 }],
  [CO, { pos: P7, yaw: 166, head: [0, -24, 0], ex: 'flat' }, { cut: true }], [WD('open', 'one') - 0.05, { pos: P7, yaw: 166, head: [2, -26, 3], ex: 'flat' }, { d: 0.3 }], [WD('open', 'others') + 0.02, { pos: P7, yaw: 167, head: [0, -20, 0], ex: 'know' }, { d: 0.3 }],
  [CO2, { pos: P7, yaw: 146, head: [2, -40, 0], ex: 'hard' }, { cut: true }], [18.5, { pos: P7, yaw: 146, head: [1, -22, 0], ex: 'flat' }, { d: 0.5 }],
  [CQ, { pos: P11, yaw: -14, head: hg(P11, -14, E_11), ex: 'flat' }, { cut: true }], [WD('sowhat', 'stay') - 0.06, { pos: P11, yaw: -14, head: add3(hg(P11, -14, E_11), [2, 0, 2]), ex: 'flat' }, { d: 0.3 }], [WD('sowhat', 'switch') - 0.06, { pos: P11, yaw: -14, head: add3(hg(P11, -14, E_11), [2, 0, -2]), ex: 'flat' }, { d: 0.3 }], [C0 + 1.5, { pos: P11, yaw: -15, head: [20, -30, 0], ex: 'think' }, { d: 0.42 }], [C0 + 3.2, { pos: P11, yaw: -14, head: hg(P11, -14, E_11), ex: 'flat' }, { d: 0.42 }],
  ...act.H.filter((k) => k[0] < E0 - 0.05).map((k, i) => (i ? k : [k[0], { ...k[1], L: arm('open', 'L', { w: [0.075, 1.2, 0.34] }) }, k[2]])),      // an open hand: one raised finger would be a vote
  [E1, { pos: P14, yaw: 102, head: add3(hg(P14, 102, TOW), [0, 0, 0]), ex: 'flat' }, { cut: true }], [WD('last', 'chance') - 0.08, { pos: P14, yaw: 99, head: add3(hg(P14, 99, E_14), [1, 0, 0]), ex: 'flat' }, { d: 0.34 }], [WD('last', 'watson') - 0.02, { pos: P14, yaw: 99, head: add3(hg(P14, 99, E_14), [0, 0, 3]), ex: 'know' }, { d: 0.3 }],
]);

// ------------------------------------------------------------------ Watson. The hat is his until number three
const DOORHAND = (() => { const y = 44, w = toLocal(W5, y, [-1.36, 1.3, 0.052]); return { w, f: dirOf(y, nrm([0.12, 1, 0.02])), p: dirOf(y, [0, 0, -1]), h: PAPER, pole: dirOf(y, [0.2, -1, 0.4]) }; })();
const OUT = (y, x, z) => ({ L: { w: [x, y, z], f: [0.55, 0.12, 0.8], p: [-0.12, 1, 0.12], h: PAPER }, R: { w: [-x, y, z], f: [-0.55, 0.12, 0.8], p: [0.12, 1, 0.12], h: PAPER } }), LAPELS = { L: arm('lapel', 'L', { w: [0.112, 1.215, 0.205], f: [-0.5, 0.8, 0.1] }), R: arm('lapel', 'R', { w: [-0.112, 1.215, 0.205], f: [0.5, 0.8, 0.1] }) }, BRIM = { w: [-0.215, 1.63, 0.05], f: [0.35, 1, 0.12], p: [0.9, -0.2, 0.25], h: SOFT, pole: [-1.2, -0.2, 0.1] };
const HERE = [0.3, 1.72, 4.2], AT13 = [0.1, 1.72, 2.4], GM = [1.0, 1.0, 0.62];
const wH = acting({ pos: W3, yaw: -48, ...HANG, chest: [1, 0, 0] }, [
  [-9, { head: wg(W3, -48, eyeOf(B3, 1.8)), ex: 'puzz' }], [T('goats') - 0.06, { head: add3(wg(W3, -48, eyeOf(B3, 1.8)), [0, -6, 4]), ex: 'puzz' }, { d: 0.26 }], [WD('goats', 'goats') - 0.16, { chest: [4, 0, 0], head: add3(wg(W3, -48, eyeOf(B3, 1.8)), [3, -10, -4]), L: arm('hang', 'L'), R: LAPELS.R, ex: 'puzz' }, { d: 0.54 }],
  [CN, { pos: W5, yaw: 44, chest: [-2, 0, 0], head: [-3, 2, 0], L: DOORHAND, R: LAPELS.R, ex: 'sure' }, { cut: true }], [WD('number1', 'one') - 0.06, { pos: W5, yaw: 44, chest: [-4, 0, 0], head: [-7, 14, 4], L: DOORHAND, R: LAPELS.R, ex: 'grand' }, { d: 0.26 }], [T('quiet') + 0.22, { pos: W5, yaw: 44, chest: [2, 0, 0], head: [-1, 24, 0], L: { ...DOORHAND, w: add3(DOORHAND.w, dirOf(44, [0.02, -0.01, 0.075])), h: EASY }, R: arm('hang', 'R'), ex: 'guilty' }, { d: 0.56 }],
  [CO2, { pos: W8, yaw: 40, head: [0, 34, 0], ...HANG, ex: 'calm' }, { cut: true }], [18.7, { pos: W8, yaw: 42, head: [2, 26, 2], ...HANG, ex: 'puzz' }, { d: 0.4 }],
  [CM, { pos: W10, yaw: 4, chest: [-2, 0, 0], head: wg(W10, 4, HERE), ...LAPELS, ex: 'calm' }, { cut: true }], [WD('nodiff', 'left') - 0.06, { pos: W10, yaw: 4, chest: [-3, 0, 0], head: add3(wg(W10, 4, HERE), [-2, 0, 4]), ...LAPELS, ex: 'grand' }, { d: 0.28 }], [WD('nodiff', 'makes') - 0.05, { pos: W10, yaw: 3, chest: [2, 0, 0], head: add3(wg(W10, 3, HERE), [2, 0, -3]), ...OUT(1.12, 0.27, 0.27), ex: 'warm' }, { d: 0.36 }], [WD('nodiff', 'no') - 0.08, { pos: W10, yaw: 2, chest: [-1, 0, 0], head: add3(wg(W10, 2, HERE), [-2, 0, 3]), ...OUT(1.15, 0.335, 0.2), ex: 'grand' }, { d: 0.36 }],
  [CQ, { pos: W11, yaw: 18, head: wg(W11, 18, eyeOf(P11, 1.72)), ...HANG, ex: 'sure' }, { cut: true }], [C0 + 0.5, { pos: W11, yaw: 15, head: wg(W11, 15, E_11), ...HANG, ex: 'warm' }, { d: 0.42 }], [C0 + 2.0, { pos: W11, yaw: 15, head: add3(wg(W11, 15, E_11), [3, 0, 0]), L: arm('hang', 'L'), R: BRIM, ex: 'sure' }, { d: 0.62 }], [C0 + 3.3, { pos: W11, yaw: 15, head: add3(wg(W11, 15, E_11), [0, 0, 2]), ...HANG, ex: 'sure' }, { d: 0.62 }],
  ...act.W.filter((k) => k[0] < E0 - 0.05),
  [E0, { pos: W13, yaw: -24, chest: [2, 0, 0], head: add3(wg(W13, -24, GM), [0, 0, 0]), ...HANG, ex: 'calm' }, { cut: true }], [T('hat') - 0.05, { pos: W13, yaw: -26, chest: [1, 0, 0], head: wg(W13, -26, AT13), ...HANG, ex: 'calm' }, { d: 0.28 }], [WD('hat', 'it') - 0.16, { pos: W13, yaw: -26, chest: [3, 0, 0], head: add3(wg(W13, -26, GM), [-3, 17, 0]), ...HANG, ex: 'sorry' }, { d: 0.4 }], [WD('hat', 'my') - 0.04, { pos: W13, yaw: -26, chest: [2, 0, 0], head: add3(wg(W13, -26, AT13), [1, 0, 3]), ...HANG, ex: 'hurt' }, { d: 0.36 }],
]);

// ------------------------------------------------------------------ the butler
const PATH = [[B7[0], B7[2]], [1.12, 0.98], [1.69, 0.56]], PL = pathLen(PATH), T0B = 17.0, T1B = 18.78, distB = (t) => PL * ease.smooth(clamp((t - T0B) / (T1B - T0B))) , knobAt = (o) => { const a = o * 97 * D2R; return [DX - LW / 2 + KEY[0] * Math.cos(a) + 0.09 * Math.sin(a), 1.0, -0.034 - KEY[0] * Math.sin(a) + 0.09 * Math.cos(a)]; };
function toDoor(t) {
  const d = distB(t), [x, z, y0] = along(PATH, d), v = Math.min(1, (distB(t + 0.05) - distB(t - 0.05)) / 0.1 / 0.95), y1 = along(PATH, Math.min(PL, d + 0.25))[2], k = ez(t, 18.42, 18.82), yaw = lerp(lerp(y0, y1, 0.5), 206, k), w = walkParts(d / 0.68 * Math.PI, 'walk', 0.86 * v), g = ez(t, 18.5, 18.88) * (1 - ez(t, 19.2, 19.52)), pos = [x, 0, z], kn = add3(knobAt(Math.min(0.17, openAt(t))), [0.05, 0.0, 0.075]);
  const tgt = { w: toLocal(pos, yaw, kn), f: dirOf(yaw, nrm([-0.35, -0.12, -1])), p: dirOf(yaw, nrm([-0.75, -0.2, 0.3])), h: GRIP }, rest = arm('hang', 'L'), m = (a, b) => nrm(lerp3(a, b, g)), sw = 0.11 * Math.sin(d / 0.68 * Math.PI) * v;
  return { pos, yaw, pitch: 0, roll: 0, ...w, chest: add3(w.chest, [4 * g, 0, 0]), neck: [0, 0, 0], head: lerp3([1, 0, 0], [15, 6, 0], g), L: { w: lerp3(add3(rest.w, [0, 0, sw]), tgt.w, g), f: m(rest.f, tgt.f), p: m(rest.p, tgt.p), h: g > 0.5 ? GRIP : EASY }, R: arm('back', 'R'), ex: 'calm' };
}
const bH = acting({ pos: B3, yaw: -82, ...BACK, chest: [-1, 0, 0] }, [
  [-9, { head: [-3, -4, 0], ex: 'calm' }], [WD('goats', 'goats') + 0.12, { head: [-1, 9, 0], ex: 'calm' }, { d: 0.3 }],
  [CK, { pos: B7, yaw: 182, head: [-2, 3, 0], ...BACK, ex: 'calm' }, { cut: true }], [WD('know', 'where') + 0.1, { pos: B7, yaw: 182, head: [1, 12, 0], ...BACK, ex: 'calm' }, { d: 0.32 }], [T('word') - 0.04, { pos: B7, yaw: 182, head: [-4, 2, 0], ...BACK, ex: 'calm' }, { d: 0.34 }], [WD('word', 'sir') - 0.06, { pos: B7, yaw: 182, head: [0, 12, 2], ...BACK, ex: 'calm' }, { d: 0.3 }],
]);
// ---- up the stairs: one tread at a time. Every foot is put on a real tread, his two and their eight
const PST = 0.92, TS0 = 7.3, VX = GO / PST, BX = 0.42, HB = 1.05, sm = (u) => ease.smooth(clamp(u)), xB = (t) => SX + BX + (t - TS0) * VX, qB = (t) => (xB(t) + 0.55 * GO - SX) / GO - 0.5;
function footB(p, t) { const q = qB(t), m = 2 * Math.floor((q - p) / 2) + p, tau = (m + 2 - q) * PST, SW = 0.8; if (tau >= SW) return [stepX(m), stepY(m), 0]; const u = 1 - tau / SW; return [stepX(m) + 2 * GO * sm((u - 0.1) / 0.9), stepY(m) + 2 * RI * sm(u * 1.4) + 0.06 * Math.sin(Math.PI * u), 26 * Math.sin(Math.PI * Math.min(1, u * 1.5)) * (1 - u)]; }
function legB(hip, foot) { const a = 0.43 * HB, b = 0.42 * HB, dx = foot[0] - 0.03 - hip[0], dy = hip[1] - foot[1] - 0.084, L = Math.min(Math.hypot(dx, dy), a + b - 0.002), g = Math.atan2(dx, dy), A = Math.acos(clamp((a * a + L * L - b * b) / (2 * a * L), -1, 1)), kn = Math.PI - Math.acos(clamp((a * a + b * b - L * L) / (2 * a * b), -1, 1)), h = -(g + A) / D2R, k = kn / D2R; return [h, k, -(h + k) + foot[2]]; }
function climbB(t) {
  const x = xB(t), y = RI * qB(t) - 0.02 + 0.008 * Math.cos(2 * Math.PI * qB(t)), pos = [x, y, 0], hip = [x, y + 0.93 * HB], l = legB(hip, footB(0, t)), r = legB(hip, footB(1, t)), us = ez(t, CS, CS + 0.36) * (1 - ez(t, TE('trad') + 0.34, TE('trad') + 0.84)), g = gaze(pos, 90, K.rigEye || E_4, 1.81), sir = bump(t, WD('trad', 'sir') - 0.04, TE('trad') + 0.1, 0.2);
  return { pos, yaw: 90, pitch: 0, roll: 0, lift: 0, pelvis: [0, 0, 0], hipL: [l[0], 0, 0], kneeL: l[1], ankleL: l[2], hipR: [r[0], 0, 0], kneeR: r[1], ankleR: r[2], chest: [3, -14 * us, 0], neck: [0, 0, 0], head: lerp3([2, 0, 0], [g[0] + 3 * sir, g[1] + 14, 0], us), L: { w: [0.2, 1.08, 0.36], f: [-0.3, 0.12, 1], p: [-0.95, 0, -0.1], h: FISTY }, R: { w: [-0.24, 0.86, -0.14], f: [0.05, -1, -0.12], p: [1, 0, 0], h: FISTY }, ex: 'calm' };
}
const TROOP = [[GA, -0.763, 0.44, 0, 0], [GB, -0.885, -0.46, 0.37, 1]], GAIT = { HL: [0, -0.4, 0.088], FL: [0.25, 0.285, 0.088], HR: [0.5, -0.4, -0.088], FR: [0.75, 0.285, -0.088] }, HOOF = [];
for (const [, gx, z, ph, i] of TROOP) for (const k in GAIT) for (let j = -9; j < 9; j++) { const t = TS0 + PST * (j + GAIT[k][0] + ph); if (inn(t, CS - 0.02, CN - 0.03)) HOOF.push([+t.toFixed(3), i, k[0] === 'F' ? 1 : 0.7]); } HOOF.sort((a, b) => a[0] - b[0]);
function climbG([G, gx, z, ph, i], t) {
  const x = SX + gx + (t - TS0) * VX, pos = [x, slopeY(x), z], feet = {}, hoof = {}; for (const k in GAIT) { const [f, off, side] = GAIT[k], q = (t - TS0) / PST - f - ph, j = Math.floor(q), u = q - j, X = SX + gx + GO * (j + f + ph) + off + 0.36 * GO, m = Math.floor((X - SX) / GO), s = clamp((u - 0.72) / 0.28); feet[k] = toLocal(pos, 90, [X + GO * sm((s - 0.08) / 0.92), stepY(m) + RI * sm(s * 1.5) + 0.055 * Math.sin(Math.PI * s), z - side]); hoof[k] = 24 * Math.sin(Math.PI * s) * (1 - s); }
  const q = (t - TS0) / PST - ph, nod = Math.sin(4 * Math.PI * q + 0.6), l = i ? 0 : ez(t, 7.86, 8.24), e = K.rigEye || E_4, gz = gaze(add3(pos, [0.42, 0, 0]), 90, e, 1.06);
  G.dress(false); G.pose({ pos, yaw: 90, y: 0.585 + 0.006 * Math.sin(4 * Math.PI * q), pitch: 21, sway: 2 * Math.sin(2 * Math.PI * q), neck: [58 + 2 * nod, 10 * l], head: lerp3([25 - 2 * nod, i ? 3 : 0, 0], [16, gz[1] * 0.82, 0], l), ear: [earOf(t, i), earOf(t + 0.7, i)], lid: lidOf(t, i), feet, hoof, wag: 10 * bump(t, 7.0 + i * 0.7, 7.5 + i * 0.7, 0.14) * Math.sin(t * 22), jaw: i ? chew(t, 0.7) : [0, 0] });
}

// ------------------------------------------------------------------ the goats, at home
function lidOf(t, i = 0) { const p = 3.3 + i * 0.7, u = (((t + 1.1 + i * 1.7) % p) + p) % p; return lerp(0.3, 1, bump(u, 0.02, 0.15, 0.07)); } function earOf(t, i = 0) { const p = 4.1 + i, u = (((t + i * 1.3) % p) + p) % p; return 0.95 * bump(u, 0.05, 0.16, 0.09); }
const SIT = { y: 0.86, z: -0.1, pitch: 62, hind: false, bib: 31, feet: { FL: [0.13, 0.765, 0.36], FR: [-0.13, 0.765, 0.38], HL: [0.1, 0, 0], HR: [-0.1, 0, 0] } }, LOOKUP = T('goat') - 0.2, AGAIN = TE('goat') + 0.2;
function dinner(t) {                                       // it dines; it is announced; it goes on dining
  const up = ez(t, LOOKUP, LOOKUP + 0.3), on = 1 - ez(t, LOOKUP - 0.05, LOOKUP + 0.05) + ez(t, AGAIN, AGAIN + 0.12), dn = ez(t, AGAIN + 0.28, AGAIN + 0.62), k = up * (1 - 0.55 * dn), j = chew(t - 0.1, clamp(on)), gz = gaze(add3(GOATAT, [0, 0, 0.2]), 0, E_9, 1.42);
  GA.pose({ ...SIT, pos: GOATAT, neck: [lerp(74, 81, k), lerp(-3, 0, k)], head: [lerp(27, 13, k), lerp(-11, gz[1], k), lerp(3, 0, k)], jaw: j, lid: t > LOOKUP && t < AGAIN + 0.3 ? lerp(0.3, 0.2, up) : lidOf(t), eye: [0, 0], ear: [0.8 * bump(t, LOOKUP + 0.02, LOOKUP + 0.3, 0.12), 0.8 * bump(t, AGAIN + 0.05, AGAIN + 0.2, 0.09)] }); const eat = 0.05 * ez(t, AGAIN, CM + 0.2); FLOWER.position.set(-0.006 + eat + j[0] * 0.8, -0.04 - j[1] * 0.3, 0.236 - eat * 0.35); FLOWER.rotation.set(j[1] * 5, 0, j[0] * 9);
}
const STANDS = [DX + 0.03, 0, -0.1];
function atDoor(t) {
  let pos = STANDS, yaw = -7, neck = [60, 0], head, jaw = [0, 0], lid = lidOf(t), ear = [earOf(t), earOf(t + 1.3)], y = 0.6;
  const at = (w, k = 1) => { const g = gaze(add3(pos, [0, 0, 0.4]), yaw, w, 1.02); return [clamp(g[0] * k, -34, 40), clamp(g[1], -60, 60), 0]; };
  if (t < CTA0) { pos = [DX - 0.08, 0, -0.1]; head = at(E_11); const h = bump(t, C0 + 1.75, C0 + 3.0, 0.34), w = bump(t, C0 + 3.4, C0 + 4.6, 0.36); head = lerp3(head, at([P11[0], 1.7, P11[2]]), h); head = lerp3(head, at([W11[0], 1.75, W11[2]]), w); jaw = chew(t, clamp(1 - h * 1.6 - w * 1.6) * 0.9); }
  else if (t < E0) { const hat = [DD.W.pos[0], 1.8, DD.W.pos[2]], a = ez(t, T('right') + 0.5, T('right') + 0.95), b = ez(t, WD('wrong', 'watson') + 0.1, E0 + 0.1); head = lerp3(at(DD.eye), at(hat), a); neck = [lerp(60, 66, a) + 5 * b, 14 * a]; y = 0.6 + 0.02 * b; ear = [0.5 * a, 0.5 * a + earOf(t + 0.4)]; jaw = chew(t, 0.9 * (1 - ez(t, T('right') + 0.4, T('right') + 0.55))); lid = lerp(lid, 0.16, a * (lid < 0.5 ? 1 : 0)); }
  else { pos = [DX - 0.25, 0, -0.02]; yaw = 14; const c = chew(t, 1, 1.25), l = bump(t, WD('hat', 'eating') + 0.05, WD('hat', 'my') + 0.2, 0.3); neck = [58, 12]; head = lerp3([15, 42, 0], [6, 52, 0], l); head[0] += 1.5 * Math.sin(t * 1.25 * 4 * Math.PI); jaw = [c[0], 0.006 + c[1] * 0.75]; ear = [earOf(t + 2.2), earOf(t + 0.3)]; }
  GA.pose({ pos, yaw, y, neck, head, jaw, lid, ear, wag: 9 * bump(((t % 3.7) + 3.7) % 3.7, 0.4, 0.9, 0.15) * Math.sin(t * 24) });
}
const AX = nrm([0.55, 0.8, 0.24]), TOH = nrm([0.72, -0.6, 0.35]);
function chewed(t) { GA.root.updateMatrixWorld(true); const m = GA.head.localToWorld(new THREE.Vector3(-0.012, -0.043, 0.232)).toArray(), c = chew(t, 1, 1.25), a = nrm(add3(AX, [c[0] * 6, 0, c[1] * 5])), d = nrm(sub3(TOH, [0, 0, 0])); LOOSE.position.set(...add3(m, d, 0.142)); LOOSE.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...a)); }

// ------------------------------------------------------------------ pose(t)
const C_ = (h) => new THREE.Color(h), P0 = { ...PRESETS.case }, AIR = { hall: P0, stair: { ...P0, sun: C_('#a9c2f4'), sunI: 1.55, hemiS: C_('#6f8cc8'), hemiG: C_('#20263a'), hemiI: 0.5, fog: C_('#0b1326'), fogN: 7, fogF: 24 }, dark: { ...P0, sunI: 0.03, hemiI: 0.1, fog: C_('#020203') }, dine: { ...P0, sun: C_('#ffcf98'), sunI: 0.8, hemiI: 0.3 } };
let COVER = false;                                           // for the thumbnail: nobody in the corridor, and somebody behind every door
const show = (c, v) => { c.root.visible = v && !COVER; return v && !COVER; };
function pose(t0) {
  const t = U(t0), at = placeAt(t), op = t0 >= TAIL ? 0 : openAt(t), rev = inn(t, CK, CO2), hall = at === 'hall', dine = at === 'dine' || (hall && op > 0 && !inn(t, CM, CQ) && t < E1); Object.assign(PRESETS.case, AIR[at]);
  HALL.R.visible = hall; HALL.F.visible = hall && !rev; HALL.set({ open: op, t, cover: COVER }); DINE.R.visible = dine; DINE.set(t); STAIR.R.visible = STICK.g.visible = at === 'stair'; LEADS.forEach((l) => l.show(at === 'stair')); DARKR.R.visible = at === 'dark';
  if (show(HO, hall && !inn(t, CW, CS) && !inn(t, CM, CQ) && !inn(t, E0, E1))) K.play(HO, t, hH(t));
  if (show(WA, hall && (inn(t, CW, CS) || inn(t, CN, CD) || inn(t, CO2, CG) || inn(t, CM, E1)))) K.play(WA, t, wH(t)); HAT.visible = t < E0; LOOSE.visible = inn(t, E0, E1);
  if (show(BU, inn(t, CW, CN) || inn(t, CK, CO) || inn(t, CO2, CG))) K.play(BU, t, at === 'stair' ? climbB(t) : inn(t, CO2, CG) ? toDoor(t) : bH(t));
  GA.root.visible = at === 'stair' || dine; GB.root.visible = at === 'stair'; FLOWER.visible = t > OP[0] && t < CM;
  if (at === 'stair') { GA.tone(1); TROOP.forEach((g) => climbG(g, t)); BU.root.updateMatrixWorld(true); const h = wpos(BU.parts.armL.hand), r = wpos(BU.parts.armR.hand); STICK.g.position.set(...add3(h, [0.012, 0.0, 0])); STICK.g.rotation.set(0, 0.5, 0); STICK.set(t, 0.1); LEADS.forEach((l, i) => l.set(add3(r, [0, -0.02, 0.01 * i]), TROOP[i][0].ring(), 0.1 + 0.05 * i)); }
  else if (dine) { GA.dress(true); GA.tone(t < CG ? 0.9 : t < CM ? 1 : 0.8); if (t < CM) dinner(t); else atDoor(t); if (LOOSE.visible) chewed(t); }
  if (at === 'dark') { const b = 1 - ez(t, WD('hear', 'hear') - 0.02, WD('hear', 'hear') + 0.1), sq = ez(t, SQ[0], SQ[1]), tap = [0, 1, 2, 3].map((i) => 0.3 * b * bump(t, 11.5 + 0.075 * (3 - i), 11.6 + 0.075 * (3 - i), 0.09)); GUEST.glove.set(tap.map((k, i) => clamp(0.16 - k * 0.6 + sq * (0.84 + 0.0 * i))), 0.1 + 0.9 * sq); GUEST.HG.position.y = 0.875 + 0.006 * sq; }
}

// ------------------------------------------------------------------ the camera
const L1 = { lit: { sun: [0, 0.8, 0.62], shadow: 4.2, focus: [0, 0.6, 1.4] } }, LN = { lit: { sun: [-0.35, 0.8, 0.62], shadow: 3.2 } }, LF = { lit: { sun: [0, 0.8, 0.62], shadow: 3.2 } }, S1 = look(E_1, [-0.38, 1.47, 0], 50, 0.05, { ...L1, focus: 7.4 }), S2 = look(E_2, [0.02, 1.5, 0], 46, 0.3, { ...LN, focus: 2.02 }), S3 = look(E_3, [1.2, 1.42, 3.2], 46, 0.12, LN), S4 = look(E_4, [SX - 0.26, 1.08, -0.1], 47, 0.06, { lit: { sun: [0.25, 0.75, 0.62], shadow: 3.4 } }), S5 = look(E_5, [-1.17, 1.38, 0.4], 43, 0.08, LF), S6 = look([DARK + 0.04, 0.45, 2.6], [DARK + 0.04, 0.445, 0], 46, 0.04), S7 = look(E_7, [-0.14, 1.42, 1.1], 46, 0.2, LN), S7a = look(E_7a, [-0.43, 1.55, 1.1], 46, 0.3, LN), S8 = look(E_8, [0, 1.42, 0], 50, 0.04, L1), S9 = look(E_9, [RX - 0.02, 1.2, -2.6], 47, 0.05, { lit: { sun: [-0.35, 0.8, 0.62], shadow: 2.2 } }), S10 = look(E_10, [-0.56, 1.4, 0.6], 46, 0.1, LF), S11 = look(E_11, [0, 1.42, 0], 50, 0.04, L1), S13 = look(E_13, [1.33, 1.16, 0.4], 46, 0.1, LN), S14 = look(E_14, [0.1, 1.57, 1.25], 43, 0.3, LN);
const S4b = { ...S4, eye: add3(S4.eye, [0.5, 0.25, -0.12]), look: add3(S4.look, [0.56, 0.28, 0]) }, shots = [[0, S1, nudge(S1, 0.05)], [B0, S2, nudge(S2, 0.045)], [CW, S3, nudge(S3, 0.04)], [CS, S4, S4b], [CN, S5, nudge(S5, 0.05)], [CD, S6, nudge(S6, 0.06)], [CK, S7, nudge(S7, 0.04)], [CO, S7a, nudge(S7a, 0.04)], [CO2, S8, nudge(S8, 0.03)], [CG, S9, nudge(S9, 0.05)], [CM, S10, nudge(S10, 0.05)], [CQ, S11, nudge(S11, 0.03)], [CTA0, DD.cam, nudge(DD.cam, 0.05)], [E0, S13, nudge(S13, 0.05)], [E1, S14, nudge(S14, 0.05)], [TAIL, S1, S1]];
function light(t0, cs, prac) {
  const t = U(t0), at = placeAt(t), op = t0 >= TAIL ? 0 : openAt(t);
  if (at === 'dark') { prac.put([DARK + 0.02, 0.5, 1.02], '#ffa050', 1.15, 0.8, 1.0); prac.put([DARK - 0.3, 0.88, 0.12], '#ffb45c', 0.42, 0.4, 1.3); prac.put([DARK, 0.03, 0.2], '#ff9a40', 0.5, 0.5, 1.4); return; }
  if (at === 'stair') { const c = STICK.g.position.toArray(), f = 1 + 0.04 * Math.sin(t * 9.1); prac.put(add3(c, [0.05, 0.5, 0.25]), '#ffb45c', 1.6 * f, 3.4, 1.1); prac.put([SX + 0.3, 3.4, -0.9], '#8fb4f4', 1.3, 3.6, 1.2); prac.put(add3(cs.eye, [-1.6, 0.4, -0.6]), '#9fbcf0', 0.5, 4, 1.2); return; }
  const din = (k) => { prac.put([RX - 0.27, 1.36, -1.86], '#ffbe72', 0.95 * k * (1 + 0.04 * Math.sin(t * 9.1)), 2.4, 1.2); prac.put([RX, 0.6, -3.4], '#ff8a3c', 1.0 * k, 2.2, 1.2); prac.put([RX + 0.1, 2.0, -3.05], '#ffcf98', 0.7 * k, 1.6, 1.3); };
  if (at === 'dine') { din(1); prac.put([RX + 0.5, 1.9, -0.9], '#ffcf98', 0.25, 2.4, 1.2); return; }
  if (inn(t, E1, TAIL)) { prac.put([-1.98, 2.0, 2.35], '#ffb45c', 1.1, 2.4, 1.2); prac.put([1.3, 2.3, 0.7], '#ffcf98', 1.0, 3.0, 1.2); return; }
  if (COVER) { for (const x of LAMPS) prac.put([x, 2.02, 0.34], '#ffb45c', 0.8, 2.3, 1.15); return; }
  const rev = inn(t, CK, CO2); for (const x of LAMPS) prac.put([x, 2.02, 0.34], rev ? '#ffcd94' : '#ffb45c', rev ? 0.6 : 1.15, 2.6, 1.15); if (op > 0 && !inn(t, CM, CQ)) din(1); if (inn(t, CW, CS)) prac.put([0.4, 2.3, 2.6], '#ffcf98', 1.0, 3.4, 1.2); else if (inn(t, CTA0, E0)) prac.put([0.7, 2.4, 3.4], '#ffdcae', 0.9, 4, 1.3); else prac.put([0, 2.6, t < CW ? 5.4 : 4.2], '#ffcf98', 0.6, 5, 1.1);
}

// ------------------------------------------------------------------ the house rules
const stand = (x) => ({ c: { parts: { chest: group(scene, [x, 2.72, 0.12]) } }, at: [0, 0, 0] });
await K.finish({
  pose, shots, light, tail: TAIL, movers: [GA.head, GB.head, EDGE], rim: [[0.2, 0.6, -0.8], '#9fc0ff', (t) => (inn(t, CD, CK) ? 0.4 : inn(t, CG, CM) ? 0.08 : 0.8)], grade: (t, G0) => ({ expo: G0.expo * 1.05, sat: 0.92 }), hot: /^(door|goats|traditional|one|hear|word|others|goat|difference|two|chance|hat|number|sherlock)$/, spk: { butler: ['THE BUTLER', '#c9d3e6'] },
  hooks: [[-1, B0 - 0.02, ['Pick a', 'door.'], '#e2493c', 'door.', 0.066, 100]],
  suspects: [{ ...stand(-DX), n: 1, name: 'STAY' }, { ...stand(0), n: 2, name: 'SWITCH' }], numbers: [[CQ, CTA0, { r: 52, delay: WD('sowhat', 'one') - CQ - 0.05, step: WD('sowhat', 'two') - WD('sowhat', 'one') }]], count: [C0, C1], countAt: [0.37, 0.868],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was number', roll: ['1', '2'], step: 0.2059 },      // eight times each
  signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.2 },
  faces: (t) => [GA, GB].filter((g) => g.root.visible).map((g) => ['goat', g.face(), 0.12]), noFace: () => false,
  thumb: { t: 0, cam: look([0, 1.72, 6.15], [0, 1.26, 0], 50, 0.02, L1), before: () => { COVER = true; }, after: () => { COVER = false; }, words: [['Pick a door.', 0.085, 138, '#f4ecdc'], ['Choose well.', 0.925, 132, '#e2493c']] },
  cues: { STAIRS: [CS, CN], HOOF, DARK: [CD, CK], HEAR: WD('hear', 'hear'), GLOVE: SQ, LATCH: 18.92, OPEN: OP, STEPS: [17.52, 18.03, 18.62], DINE: [CG, CM], LOOKUP, AGAIN, DOORPAT: CN + 0.02, HAT: [E0, E1], TAIL },
});
