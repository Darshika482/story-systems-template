// THE ONLY WITNESS, case 10: THE GOLDFISH. A murder trial with one witness, and it lives in a bowl on the witness box.
// The game: five people say they have never been in the dead man's library. We see all five from the only place that saw everything, which is
// inside the bowl, over the fish's shoulder. The fish does something different for each of them. Watson notices the one that is loud. The film
// gives all five the same lens, the same light and the same second, and it does not say a word about what anybody ought to have noticed.
import { boot, toLocal, THREE, PRESETS, toon, clamp, lerp, ez, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, gaze, look, nudge, arm, pointAt, acting, bare, gloves, makeCanvas, EASY, PAPER, SOFT, GRIP, POINTY, NIGHT } from '../witness/engine.js';
import { FOOT, LEVEL, BED, CYAW, inCastle, swim, buildBowl, buildWaterLight, group, add, rbox } from './lib/bowl.js';
import { BOX_Y, STAND_Y, JUDGE, CLERK, buildCourt, buildLibrary, deadHand, fullWig, shortWig, robes, halfMoons, quill, chef, whisk, waistcoat, strawHat, wing } from './lib/court.js';
import { slick, waves, handlebar } from '../s7e2/lib/club.js';
import { pearls } from '../s7e1/lib/hall.js';
import { bodice, skirt } from '../s7e6/lib/hotel.js';
import { buildArmchair } from '../s7e5/lib/workshop.js';

const K = await boot({ preset: { ...NIGHT, sunI: 0.5, hemiI: 0.34, fog: '#0a0806', fogN: 9, fogF: 30, top: '#050404', hor: '#0c0a08' } });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ two rooms, one bowl
const LX = 40, WL = buildWaterLight(), COURT = buildCourt(scene), LIB = buildLibrary(scene, [LX, 0, 0]), BOWL = buildBowl(scene, WL), BC = [0, BOX_Y + FOOT + 0.01, 0], BL = [LX, STAND_Y + FOOT, 0], bl = (x, y, z) => [BL[0] + x, BL[1] + y, BL[2] + z];
const CHAIR = buildArmchair(LIB.g, [-0.66, 0, 0.5], Math.PI - 0.85); deadHand(CHAIR); CLERK[1] = 0.16; COURT.desk.position.y = 0.16; add(COURT.g, rbox(1.7, 0.16, 1.5, 0.01), toon('#24140c'), [0, 0.08, -2.5]);
const SEATS = [-1, 1].map((s) => { const g = group(LIB.g, [0, 0, 0]), m = toon('#4a1a1c'), w = toon('#22130b'); add(g, rbox(0.5, 0.12, 0.48, 0.04), m, [0, 0.36, 0]); add(g, rbox(0.5, 0.66, 0.08, 0.04), m, [0, 0.76, -0.25]); add(g, rbox(0.52, 0.3, 0.46, 0.02), w, [0, 0.15, 0]); void s; return g; });
// the light that comes out of the bowl and goes over everybody
const SPOT = new THREE.SpotLight('#ffe98c', 0, 12, 0.98, 0.5, 0); SPOT.map = WL.tex; SPOT.castShadow = false; scene.add(SPOT, SPOT.target);

// ------------------------------------------------------------------ people
const HO = K.holmes(), WA = K.watson();
const JU = K.person({ name: 'judge', h: 1.0, belly: 1.08, skin: '#d3a98f', hair: '#c9c3b4', hairStyle: 'bald', style: 'shirt', top: '#7c161b', pants: '#1a1418', browColor: '#e6e1d4', years: { age: 1.4, lines: true } }); fullWig(JU); robes(JU); halfMoons(JU); bare(JU, '#d3a98f', 1.14);
const CL = K.person({ name: 'clerk', h: 0.94, belly: 0.86, skin: '#d2a88e', hair: '#5a4a3a', hairStyle: 'bald', style: 'shirt', top: '#16161c', pants: '#16161c', browColor: '#6a5a48', years: { age: 0.9 } }); shortWig(CL); robes(CL, '#17171d', null); bare(CL, '#d2a88e', 1.14); quill(CL.parts.armR.hand).rotation.set(0.5, 0, -0.5);
const G = [
  { name: 'butler', h: 1.06, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } },
  { name: 'cook', h: 1.03, belly: 1.42, skin: '#dfa98c', hair: '#3a2a20', hairStyle: 'short', style: 'shirt', top: '#d6d2c6', pants: '#3a3c44', browColor: '#33241b', years: { age: 0.85 } },
  { name: 'niece', h: 0.95, skin: '#e6c0a6', hair: '#241712', hairStyle: 'long', style: 'shirt', top: '#24463c', pants: '#24463c', lipstick: true, browColor: '#2b1a15', years: { age: 0.5 } },
  { name: 'lawyer', h: 1.04, belly: 0.92, skin: '#dcb095', hair: '#17151a', hairStyle: 'short', style: 'suit', suit: { lapel: '#1f2027', vest: '#202128', tie: '#b9b4a6', shirt: '#e6e2d8', chain: true }, top: '#131318', pants: '#131318', browColor: '#1d191a', years: { age: 0.7 } },
  { name: 'gardener', h: 0.99, belly: 1.06, skin: '#c8906c', hair: '#8a7f6c', hairStyle: 'short', style: 'shirt', top: '#a59a7c', pants: '#4a4434', browColor: '#7d7260', years: { age: 1.15, lines: true, stubble: 0.5 } },
].map((o) => K.person(o));
gloves(G[0], '#ece6da', 1.14); chef(G[1]); handlebar(G[1], '#2e2019'); bare(G[1], '#dfa98c', 1.2); const WK = whisk(G[1].parts.armR.hand); WK.rotation.x = Math.PI / 2 - 0.25;
bodice(G[2], '#24463c', '#8f7a4a'); skirt(G[2], '#24463c'); waves(G[2], '#241712'); pearls(G[2], '#e2dccb'); bare(G[2], '#e6c0a6', 1.1); slick(G[3], '#17151a'); wing(G[3]); bare(G[3], '#dcb095', 1.14); waistcoat(G[4]); strawHat(G[4]); bare(G[4], '#6e5239', 1.2);
const BY = { butler: G[0], cook: G[1], niece: G[2], lawyer: G[3], gardener: G[4] };

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, S1 = cut('speakup'), S2 = TE('speakup') + 0.14, W0 = cut('write'), M0 = cut('memory'), Q0 = cut('quick'), EV = cut('ever');
const N = [cut('never1'), T('never2') - 0.12, T('never3') - 0.13, T('never4') - 0.2, T('never5') - 0.2], TF = cut('terrified'), PD = cut('puddings'), LC = cut('sowho'), C0 = TE('sowho') + 0.1, C1 = C0 + 5, CTA0 = cut('comment', 0.13), E0 = cut('sorry'), TAIL = TE('sorry') + 0.08;
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b, wetAt = (t) => inn(t, N[0], TF), nOf = (t) => { let i = 0; while (i < 4 && t >= N[i + 1]) i++; return i; };
const B0 = S2 + 0.17, B1 = B0 + 0.5, DASH = T('never2') + 0.07;                                     // the bubble leaves, the bubble is gone. And something else leaves

// ------------------------------------------------------------------ the witness. Every shot has its own piece of swimming
const HK = swim([[-0.7, [-0.03, -0.014, 0.02], -99, 0, 0.05], [-0.08, [-0.047, -0.012, 0.03], -90, 0, 0.1], [0.52, [0.0, -0.007, 0.09], -5, 3, 0.2], [1.3, [0.006, -0.005, 0.096], 6, 4, 0.1], [2.3, [-0.005, -0.009, 0.098], -5, 3, 0.24], [3.5, [0.002, -0.006, 0.098], 4, 4, 0.1]], { f: 1.25, wag: 0.5 });
const BB = swim([[S2 - 0.3, [0.0, -0.012, 0.075], 7, 6, 0.05], [B0 - 0.09, [0.0, -0.01, 0.08], 2, 8, 0.12], [B0, [0, -0.01, 0.08], 1, 9, 0.62], [B0 + 0.16, [0, -0.01, 0.079], 0, 8, 0.05], [B1 + 0.05, [0.0, -0.012, 0.078], -2, 12, 0.05], [W0 + 0.3, [0, -0.012, 0.078], -4, 4, 0.06]], { f: 1.1, wag: 0.4 });
const lazy = (t, k = 1, y = -0.02) => { const a = t * 0.75, x = 0.065 * Math.cos(a) * k, z = 0.04 * Math.sin(a) * k; return { pos: [x, y + 0.012 * Math.sin(t * 0.9), z], yaw: 180 - a / D2R, nose: 2 * Math.sin(t * 1.1), open: 0.12 + 0.1 * Math.sin(t * 4), wag: 0.75, bend: 0.35, ph: t * 1.4, sc: t * 1.6, roll: 5 }; };
const NV = [
  swim([[N[0] - 0.4, [-0.165, -0.062, -0.06], 93, 0, 0.08], [N[0], [-0.115, -0.063, -0.062], 91, 1, 0.1], [N[0] + 0.55, [-0.02, -0.06, -0.066], 88, 0, 0.16], [N[1] + 0.1, [0.075, -0.064, -0.066], 93, -2, 0.08]], { f: 1.9, wag: 0.75, kw: 1.5 }),                    // not interested
  swim([[N[1] - 0.3, [-0.014, -0.04, -0.062], 158, 3, 0.1], [DASH, [-0.012, -0.036, -0.064], 164, 5, 0.12], [DASH + 0.1, [0.0, -0.048, -0.056], 126, -12, 0.3], [DASH + 0.21, [0.048, -0.084, -0.054], 118, -18, 0.2], [DASH + 0.3, [0.065, -0.088, -0.058], 130, 0, 0]], { f: 6, wag: 0.8, kw: 2.2 }),   // gone
  swim([[N[2] - 0.3, [-0.012, -0.058, -0.068], 168, 4, 0.1], [T('never3') + 0.12, [-0.012, -0.057, -0.068], 172, 5, 0.1], [T('never3') + 0.36, [-0.008, -0.06, -0.06], 86, 3, 0.08], [T('never3') + 0.64, [-0.013, -0.059, -0.056], 6, 6, 0.06], [N[3] + 0.4, [-0.014, -0.058, -0.055], -4, 8, 0.06]], { f: 1.6, wag: 0.5 }),   // its back, and all that that means
  swim([[N[3] - 0.3, [-0.012, -0.058, -0.068], 152, 6, 0.1], [T('never4') - 0.06, [-0.014, -0.054, -0.068], 148, 16, 0.12], [T('never4') + 0.16, [-0.044, 0.004, -0.084], 104, 54, 0.3], [T('never4') + 0.34, [-0.058, 0.058, -0.092], 72, 46, 1.7], [T('never4') + 0.48, [-0.059, 0.06, -0.092], 69, 42, 0.12], [T('never4') + 0.63, [-0.058, 0.062, -0.092], 68, 44, 1.75], [T('never4') + 0.78, [-0.059, 0.06, -0.092], 69, 42, 0.12], [N[4] + 0.1, [-0.058, 0.062, -0.092], 68, 44, 1.6]], { f: 2.6, wag: 0.6, fs: 2.6 }),
  swim([[N[4] - 0.4, [-0.05, -0.022, -0.072], 146, 9, 0.08], [N[4] + 0.1, [-0.05, -0.024, -0.072], 146, 9, 0.08], [N[4] + 0.6, [-0.053, -0.056, -0.072], 145, 6, 0.06], [TF + 0.1, [-0.056, -0.093, -0.072], 144, 3, 0.05]], { f: 0.5, wag: 0.12, kw: 0, fs: 0.5 }),                // down
];
// looking out of the gate. k: how far
const peep = (t, k) => ({ pos: inCastle([0.0012 * Math.sin(t * 41) * k, 0.031, lerp(-0.02, 0.012, k)]), yaw: CYAW + 5 * Math.sin(t * 2.2), nose: 5, open: 0.14 + 0.1 * Math.sin(t * 9), wag: 0.3, ph: t * 3, sc: t * 4, hide: true });
// the line-up: slowly round. It comes up on the left, twice, and it goes down again
const LQ = [[-1.6, [0.05, -0.05, -0.05], 262, 0, 0.1], [-0.6, [-0.05, -0.03, -0.045], 292, 12, 0.1], [0.3, [-0.09, 0.02, 0.012], 318, 30, 0.15], [0.62, [-0.09, 0.052, 0.022], 306, 36, 1.5], [0.86, [-0.091, 0.054, 0.024], 304, 34, 0.12], [1.1, [-0.09, 0.055, 0.024], 303, 36, 1.5], [1.4, [-0.09, 0.045, 0.03], 330, 16, 0.12], [2.1, [-0.03, 0.006, 0.062], 432, -12, 0.1], [2.8, [0.058, -0.016, 0.036], 480, -4, 0.12], [3.4, [0.066, -0.02, -0.03], 560, 2, 0.1], [4.0, [-0.02, -0.004, -0.05], 636, 14, 0.12], [4.45, [-0.088, 0.036, 0.0], 664, 34, 0.2], [4.72, [-0.09, 0.054, 0.02], 664, 36, 1.5], [4.94, [-0.091, 0.055, 0.022], 663, 34, 0.12], [5.25, [-0.09, 0.044, 0.03], 690, 14, 0.12], [6.2, [-0.01, 0.0, 0.06], 800, -10, 0.1]].map(([t, ...r]) => [t + C0, ...r]), LINE = swim(LQ, { f: 1.5, wag: 0.55 });
const SO = swim([[E0 - 0.3, [0.02, 0.006, 0.022], 234, 11, 0.1], [WD('sorry', 'who'), [0.017, 0.008, 0.022], 226, 14, 0.12], [TE('sorry') - 0.5, [0.006, 0.004, 0.024], 240, 10, 0.12], [TAIL + 0.3, [-0.028, -0.006, 0.03], 264, 3, 0.1]], { f: 1.2 });
function fishAt(t) {
  if (t < S1) { const k = ez(t, 0.04, 0.62); return { ...HK(t), size: lerp(0.168, 0.194, k), veil: lerp(0.84, 0.7, k), fall: 0.8 }; } if (inn(t, S2, W0)) return { ...BB(t), size: 0.172, veil: 0.76 };
  if (wetAt(t)) { const i = nOf(t); if (i === 1 && t > DASH + 0.27) return { ...peep(t, ez(t, DASH + 0.38, DASH + 0.6)), size: 0.085 }; return { ...NV[i](t), size: 0.085, veil: i === 2 ? 0.7 : 0.88 }; }
  if (inn(t, TF, PD)) return { ...peep(t, 0.95 - 0.75 * bump(t, TF + 0.46, TF + 1.05, 0.16) + 0.05 * Math.sin(t * 2)), size: 0.085 };
  if (inn(t, LC, CTA0)) return { ...LINE(t), size: 0.112, fall: 0.72, veil: 0.84 }; if (t >= E0) return { ...SO(t), size: lerp(0.15, 0.162, ez(t, E0, TAIL)), veil: 0.72, fall: 0.55 };
  return { ...lazy(t, 1), size: 0.13 };
}
const nibble = (t) => { const L = [T('never4') + 0.34, T('never4') + 0.63, C0 + 0.62, C0 + 1.1, C0 + 4.72], a = L.filter((x) => t >= x - 0.02).pop(); return a != null && t - a < 1.3 && !(a < N[4] && t >= N[4]) ? a : null; }, lipsOf = (f) => { const a = f.yaw * D2R, n = f.nose * D2R, l = 0.56 * f.size; return [f.pos[0] + l * Math.cos(n) * Math.sin(a), f.pos[1] + l * Math.sin(n), f.pos[2] + l * Math.cos(n) * Math.cos(a)]; };

// ------------------------------------------------------------------ the judge, who has seen everything twice, and the clerk, who writes it down
const ON = (sd, x = 0.2, z = 0.4) => { const s = sd === 'R' ? -1 : 1; return { w: [s * x, 0.875, z], f: [-s * 0.3, -0.1, 1], p: [0, -1, 0.05], h: EASY }; }, SIT = { seat: 0.44, hipL: [-85, 9, 0], hipR: [-85, -9, 0], kneeL: 82, kneeR: 82 }, jg = (p, x = 0, z = 0) => gaze([JUDGE[0] + x, JUDGE[1], JUDGE[2] + z], 0, p, 1.32);
const EJ = [0.34, 1.3, -1.36], fJ = acting({ pos: JUDGE, yaw: 0, ...SIT, chest: [6, 0, 0], L: ON('L'), R: ON('R'), ex: 'squint' }, [
  [-9, { head: add3(jg([0, 1.3, 0], 0, 0.1), [-7, 0, 0]) }],
  [S1, { chest: [17, 0, 0], head: add3(jg([0.1, 1.3, 0], 0, 0.3), [-15, 2, 0]), ex: 'squint' }, { cut: true }], [T('speakup') + 0.1, { chest: [27, -4, 0], head: add3(jg(EJ, 0, 0.3), [-27, -8, 9]), R: { w: [-0.215, 1.12, 0.36], f: [0.1, 1, -0.05], p: [0.35, 0.1, 1], h: { c: [0.3, 0.34, 0.38, 0.42], s: 0, th: 0.3 } }, ex: 'squint' }, { d: 0.42 }],
  [W0, { chest: [21, 3, 0], head: add3(jg([0.1, 1.3, -2.5], 0, 0.3), [-36, 3, 0]), R: ON('R'), ex: 'bored' }, { cut: true }], [T('write') + 0.02, { chest: [24, 3, 0], head: add3(jg([0.06, 1.3, -2.5], 0, 0.3), [-30, 4, 3]), R: { w: [-0.2, 1.08, 0.56], f: [0.2, -0.92, 0.4], p: [0.7, -0.1, -0.3], h: POINTY }, ex: 'bored' }, { d: 0.36 }], [WD('write', 'down') + 0.05, { chest: [23, 3, 0], head: add3(jg([0.06, 1.3, -2.5], 0, 0.3), [-34, 3, 0]), R: { w: [-0.2, 1.01, 0.58], f: [0.2, -0.96, 0.3], p: [0.7, -0.1, -0.3], h: POINTY }, ex: 'bored' }, { d: 0.2 }],
  [CTA0, { chest: [13, 0, 5], head: [21, 5, 13], R: ON('R', 0.24), L: ON('L', 0.12, 0.42), ex: 'closed' }, { cut: true }], [E0, { chest: [13, 0, 5], head: [23, 5, 14], R: ON('R', 0.24), L: ON('L', 0.12, 0.42), ex: 'closed' }, { d: 1 }],
]);
function poseCL(t) { const w = t - T('write'), k = ez(t, T('write') + 0.12, T('write') + 0.36), q = k * (t - T('write')); return { pos: CLERK, yaw: 0, pitch: 0, roll: 0, ...SIT, chest: [15, 0, 0], head: [w < 0.1 ? 4 : lerp(4, 17, k), 5 * Math.sin(q * 5) * k, 0], L: { w: [0.15, 0.845, 0.5], f: [-0.4, -0.1, 0.9], p: [0, -1, 0], h: EASY }, R: { w: [-0.13 + 0.05 * k * ((q * 0.9) % 1) + 0.006 * Math.sin(t * 34) * k, 0.885 + 0.008 * Math.sin(t * 27) * k, 0.46], f: [0.25, -0.5, 0.8], p: [0.5, -0.7, 0.2], h: { c: [0.42, 0.46, 0.6, 0.7], s: 0, th: 0.7 } }, ex: 'bored' }; }

// ------------------------------------------------------------------ Holmes and Watson
const WW = [0.98, 0, 1.92], EW = [0.34, 1.5, -0.2], ww = (p) => gaze(WW, 200, p, 1.58), HD = [0.16, 0, 4.72], EQ = [-0.16, 1.52, 2.42], hd = (p) => gaze(HD, 118, p, 1.72), HL = [LX + 0.45, 0, -0.22], hl = (p) => gaze(HL, -62, p, 1.72), D = K.duo([0, 0, 0.78], 0, { gap: 0.76, dist: 2.5, y: 1.56, ty: 1.42 }), act = K.pitch(D, { last: 'sorry', lastEx: 'sorry' });
const hH = acting({ pos: HD, yaw: 118, chest: [1, 0, 0], L: arm('back', 'L'), R: arm('back', 'R') }, [
  [Q0, { pos: HD, yaw: 118, head: hd([0.9, 1.6, 9]), R: arm('back', 'R'), L: arm('lapel', 'L'), ex: 'flat' }, { cut: true }], [T('quick') - 0.06, { pos: [0.19, 0, 4.76], yaw: 116, head: add3(hd(EQ), [0, 0, 2]), R: arm('back', 'R'), L: arm('lapel', 'L'), ex: 'think' }, { d: 0.32 }], [WD('quick', 'better') - 0.02, { pos: [0.22, 0, 4.82], yaw: 114, head: add3(hd(EQ), [3, 2, -3]), R: arm('back', 'R'), L: { w: [0.12, 1.23, 0.2], f: [0.05, 0.35, 1], p: [-0.35, 0.9, 0.2], h: PAPER }, ex: 'proud' }, { d: 0.32 }],
  [EV, { pos: HL, yaw: -62, head: hl([LX - 0.5, 1.6, -0.5]), R: arm('back', 'R'), L: arm('open', 'L', { w: [0.18, 1.12, 0.36], f: [0.2, 0.1, 1] }), ex: 'think' }, { cut: true }], [WD('ever', 'this') - 0.06, { pos: HL, yaw: -62, head: add3(hl([LX - 0.5, 1.6, -0.5]), [3, 4, 4]), R: arm('back', 'R'), L: arm('open', 'L', { w: [0.3, 1.14, 0.34], f: [0.6, 0.0, 0.9] }), ex: 'hard' }, { d: 0.34 }],
  ...act.H.filter((k) => k[0] < E0 - 0.05),
]);
const TW = [LX + 0.66, 0, -0.34], TY = -34, tw = (p) => add3(gaze([LX + 0.33, 0, -0.1], TY, p, 1.64), [-27, 0, 0]), PT = { w: [0, 1.17, 0.26], f: [-0.93, 0.12, -0.35], p: [0, -0.7, -0.5], h: POINTY }, ET = [LX - 0.04, 1.54, 1.58], ES = [0, 1.42, 1.5], SW = [0.08, 0, -0.78], sw = (p) => gaze([0.08, 0, -0.5], 0, p, 1.6);
const wH = acting({ pos: WW, yaw: 200, chest: [0, 0, 0], L: arm('lapel', 'L'), R: arm('hang', 'R'), ex: 'puff' }, [
  [M0, { pos: WW, yaw: 200, head: ww([0, 2.1, -3]), chest: [-3, 0, 0], L: arm('lapel', 'L'), R: arm('up', 'R', { w: [-0.25, 1.3, 0.3] }), ex: 'puff' }, { cut: true }], [WD('memory', 'it') - 0.08, { pos: WW, yaw: 200, head: ww([0, 1.34, 0]), chest: [4, 4, 0], L: arm('lapel', 'L'), R: { w: [-0.18, 1.24, 0.46], f: [0.3, 0.02, 1], p: [0.4, 0.9, 0.1], h: PAPER }, ex: 'puff' }, { d: 0.32 }], [WD('memory', 'three') - 0.06, { pos: WW, yaw: 200, head: add3(ww(EW), [-2, 0, 0]), chest: [2, 0, 0], L: arm('both', 'L', { w: [0.23, 1.2, 0.35] }), R: arm('both', 'R', { w: [-0.23, 1.2, 0.35] }), ex: 'hurt' }, { d: 0.3 }], [WD('memory', 'memory') + 0.05, { pos: WW, yaw: 200, head: add3(ww([0, 2.1, -3]), [0, 0, 5]), chest: [5, 0, 0], L: arm('both', 'L', { w: [0.26, 1.15, 0.33] }), R: arm('both', 'R', { w: [-0.26, 1.15, 0.33] }), ex: 'puff' }, { d: 0.28 }],
  [TF, { pos: TW, yaw: TY, head: tw(bl(0.06, -0.06, 0.02)), chest: [27, 0, 0], ex: 'jolt', R: arm('back', 'R'), L: PT }, { cut: true }], [WD('terrified', 'it') + 0.02, { pos: TW, yaw: TY, head: add3(tw(bl(0.06, -0.02, 0.06)), [2, 0, 3]), chest: [28, 0, 0], ex: 'eager', R: arm('back', 'R'), L: PT }, { d: 0.3 }], [WD('terrified', 'terrified') + 0.2, { pos: TW, yaw: TY, head: add3(tw(ET), [-2, 0, -4]), chest: [27, 0, 0], ex: 'eager', R: arm('back', 'R'), L: PT }, { d: 0.32 }], [WD('terrified', 'number') + 0.02, { pos: TW, yaw: TY, head: add3(tw(ET), [2, 0, 5]), chest: [28, 0, 0], ex: 'eager', R: arm('back', 'R'), L: PT }, { d: 0.3 }],
  ...act.W.filter((k) => k[0] < E0 - 0.05),
  [E0, { pos: SW, yaw: 0, head: sw(ES), chest: [10, 0, 0], L: arm('hang', 'L'), R: arm('hang', 'R'), ex: 'sorry' }, { cut: true }], [WD('sorry', 'who') - 0.05, { pos: SW, yaw: 0, head: add3(sw(ES), [3, 6, 6]), chest: [12, 0, 0], L: arm('hang', 'L'), R: arm('chin', 'R'), ex: 'puzz' }, { d: 0.34 }], [WD('sorry', 'witness') - 0.1, { pos: SW, yaw: 0, head: add3(sw(BC), [-4, 0, -4]), chest: [14, 0, 0], L: arm('hang', 'L'), R: arm('chin', 'R'), ex: 'puzz' }, { d: 0.4 }], [TE('sorry') - 0.06, { pos: SW, yaw: 0, head: add3(sw(ES), [0, 0, 3]), chest: [12, 0, 0], L: arm('hang', 'L'), R: arm('chin', 'R'), ex: 'sorry' }, { d: 0.36 }],
]);

// ------------------------------------------------------------------ five people who have never been in here
const FOLD = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.075, 0.99, 0.22], f: [-s * 0.8, -0.42, 0.25], p: [-s * 0.25, -0.1, -1], h: EASY }; }, WHISK = (y = 1.12) => ({ w: [-0.13, y, 0.36], f: [0.35, 0.05, 0.94], p: [0.9, 0.05, -0.3], h: { c: [0.95, 0.95, 0.95, 0.95], s: 0, th: 0.9 } });
const CLU = [[-1.04, -1.62, 34], [-0.56, -1.7, 22], [-0.27, -1.0, 16], [-0.66, -1.0, 36], [-0.04, -1.6, 4]], LUP = [[-0.46, 0.44, -2.4], [0, 0.48, -2.6], [0.46, 0.5, -2.4], [-0.53, 0.08, -1.5], [0.53, 0.08, -1.5]].map(([x, y, z]) => [LX + x, y, z]), LUE = [LX, 1.62, 2.1], FACE = [0, 0.05, -0.325];
const HANDS = [(k) => [FOLD('L'), FOLD('R')], () => [arm('hip', 'L', { w: [0.29, 1.02, 0.06] }), WHISK()], () => [{ w: [0.05, 1.12, 0.22], f: [-0.75, 0.35, 0.15], p: [-0.2, 0, -1], h: SOFT }, { w: [-0.05, 1.02, 0.23], f: [0.75, 0.25, 0.15], p: [0.2, 0, -1], h: SOFT }], () => [arm('lapel', 'L', { w: [0.1, 1.26, 0.2] }), arm('hang', 'R')], () => [arm('hang', 'L', { w: [0.26, 0.9, 0.12] }), arm('hang', 'R', { w: [-0.26, 0.9, 0.12] })]], EXN = ['bored', 'puff', 'short', 'calm', 'calm'];
const placeH = (c, t, P, pos, w, f) => { const F = toLocal([0, 0, 0], P.yaw, f), Q = { ...P, pos }; Q.L = { ...P.L, w: toLocal(pos, P.yaw, w), f: F }; return K.play(c, t, Q); };
const place = (c, t, P, to, o) => { K.play(c, t, P, o); const d = sub3(to, headOf(c, 0.095)); return K.play(c, t, { ...P, pos: add3(P.pos, d) }, o); };
function poseG(i, t) {
  const id = K.idle(G[i], t), [L, R] = HANDS[i](), P = { pos: [0, 0, 0], yaw: 0, pitch: 0, roll: 0, lift: 0, chest: [1, id.sway, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L, R };
  if (inn(t, EV, N[0])) { const [x, z, yw] = CLU[i]; P.pos = [LX + x, 0, z]; P.yaw = yw; P.head = add3(gaze(P.pos, yw, bl(0, 0.1, 0), 1.66), [0, id.head[1] * 0.3, 0]); P.ex = EXN[i]; return P; }
  P.pos = LUP[i]; P.yaw = -(LUP[i][0] - LX) * 11; const g = gaze(P.pos, P.yaw, LUE, i > 2 ? 1.3 : 1.66), x = t - C0, w = [[0.5, 1.7, -22], [2.0, 3.1, 20], [2.9, 4.3, 24], [3.4, 4.6, -18], [1.4, 2.6, 22]][i], k = bump(x, w[0], w[1], 0.32); P.head = lerp3(add3(g, [id.head[0] * 0.6, id.head[1] * 0.25, id.head[2] * 0.6]), [g[0] + 2, w[2], 0], k); P.ex = ['bored', 'puff', 'calm', 'calm', 'calm'][i]; if (!i) { P.L = arm('back', 'L'); P.R = arm('back', 'R'); }
  if (i > 2) { Object.assign(P, SIT); P.chest = [2, id.sway * 0.6, 0]; const kn = (s) => ({ w: [s * 0.16, 0.66, 0.34], f: [-s * 0.15, -0.35, 1], p: [0, -1, 0], h: EASY }); P.L = i === 3 ? { w: [0.05, 0.76, 0.3], f: [-0.85, -0.1, 0.4], p: [0, -1, -0.1], h: EASY } : kn(1); P.R = i === 3 ? { w: [-0.05, 0.73, 0.32], f: [0.85, -0.1, 0.4], p: [0, -1, -0.1], h: EASY } : kn(-1); }
  return P;
}
// the face comes in, says one word, and stays. The same way for everybody
function leanIn(i, t) { const a = ez(t, N[i] - 0.05, N[i] + 0.34), hold = t - N[i], y = [0, 0, 0, 0, 0][i]; return place(G[i], t, { pos: [LX, 0, -0.8], yaw: 0, pitch: 0, roll: 0, lift: 0, chest: [25, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], head: [-15 + y, [3, -3, 2, -2, 3][i], [0, 2, -2, 0, 2][i]], L: arm('back', 'L'), R: arm('back', 'R'), ex: ['calm', 'puff', 'short', 'calm', 'calm'][i] }, add3(BL, add3(FACE, [0.03 * (1 - a), 0.02 * (1 - a) + 0.002 * Math.sin(hold * 3), -0.26 * (1 - a)])), {}); }
const fC = acting({ pos: [LX - 0.06, 0, -2.1], yaw: 4, chest: [-2, 0, 0], L: arm('hip', 'L', { w: [0.29, 1.02, 0.06] }), R: WHISK(1.14), ex: 'hurt' }, [
  [PD, { head: [2, 14, 0], ex: 'shocked' }, { cut: true }], [T('puddings') - 0.02, { head: [-5, 3, 0], R: WHISK(1.22), L: arm('heart', 'L'), ex: 'hurt' }, { d: 0.3 }], [WD('puddings', 'puddings') - 0.04, { head: [-9, -3, 4], chest: [-5, 0, 0], R: WHISK(1.26), L: arm('heart', 'L'), ex: 'hurt' }, { d: 0.28 }],
]);

// ------------------------------------------------------------------ pose(t)
let COVER = false, FEET = null, FEET2 = null; const C3 = (h) => new THREE.Color(h), DAY = { sun: C3('#ffd9a0'), sunI: 0.75, hemiS: C3('#8d8a80'), hemiG: C3('#4a3018'), hemiI: 0.4 }, NITE = { sun: C3('#a9c0ff'), sunI: 0.16, hemiS: C3('#5a7a8a'), hemiG: C3('#3a3420'), hemiI: 0.3 };
function pose(t0) {
  const t = U(t0), show = (c, on) => { c.root.visible = on; return on; }, lib = inn(t, EV, CTA0), wet = wetAt(t), line = inn(t, LC, CTA0), back = inn(t, S2, W0) || inn(t, M0, EV); Object.assign(PRESETS.case, lib ? NITE : DAY); COURT.g.visible = !lib; COURT.back.visible = back; LIB.g.visible = lib;
  if (show(JU, !lib && !back)) K.play(JU, t, fJ(t)); if (show(CL, inn(t, W0, M0))) K.play(CL, t, poseCL(t));
  if (show(HO, inn(t, Q0, N[0]) || inn(t, CTA0, E0))) K.play(HO, t, hH(t));
  if (show(WA, inn(t, M0, Q0) || inn(t, TF, PD) || t >= CTA0)) { const P = wH(t); if (inn(t, TF, PD)) { const k = ez(t, WD('terrified', 'it') - 0.05, WD('terrified', 'it') + 0.2) - 0.7 * ez(t, WD('terrified', 'number') - 0.1, WD('terrified', 'number') + 0.2); if (!FEET2) { const Q = wH(WD('terrified', 'terrified') + 0.6); K.play(WA, WD('terrified', 'terrified') + 0.6, Q); FEET2 = add3(Q.pos, sub3([LX + 0.262, 1.69, -0.06], headOf(WA, 0.095))); } placeH(WA, t, P, FEET2, bl(0.275 - 0.022 * k, -0.035, 0.155), [-0.95, 0.02, -0.3]); } else if (t >= E0) { if (!FEET) { const Q = wH(E0 + 0.02); K.play(WA, E0 + 0.02, Q); FEET = add3(Q.pos, sub3([0.125, 1.66, -0.42], headOf(WA, 0.095))); } K.play(WA, t, { ...P, pos: FEET }); } else K.play(WA, t, P); }
  G.forEach((g, i) => { const nv = wet && nOf(t) === i, pd = i === 1 && inn(t, TF, LC); if (!show(g, nv || pd || line || inn(t, EV, N[0]))) return; if (nv) leanIn(i, t); else if (pd) K.play(g, t, t >= PD ? fC(t) : { ...fC(PD), pos: [LX - 0.27, 0, -1.9], yaw: 8, head: [4, 6, 0], ex: 'shocked' }); else K.play(g, t, poseG(i, t), { mute: true }); });
  WK.visible = !(wet); CHAIR.visible = inn(t, EV, N[0]); LIB.table.visible = !wet; SEATS.forEach((s, k) => { s.visible = line; s.position.set(LUP[3 + k][0] - LX, 0.1, LUP[3 + k][2] - 0.06); s.rotation.y = -(LUP[3 + k][0] - LX) * 11 * D2R; }); COURT.doors[0].rotation.y = 0.02; COURT.doors[1].rotation.y = t < Q0 ? 0 : 0.55 + 0.35 * ez(t, Q0, Q0 + 1.6);
  const n = nibble(t), f = fishAt(t); for (const m of BOWL.fish.g.children) if (m.isMesh && m.material.transparent) m.visible = !f.hide; const o = { t, pos: lib ? BL : BC, ry: inn(t, S2, W0) ? 180 : 0, place: lib ? 'library' : 'court', inside: wet, f };
  if (n != null) { const m = lipsOf(fishAt(n)); o.rip = [t - n, m[0], m[2], 0.7]; } if (inn(t, DASH, DASH + 1)) o.rush = [DASH, [-0.01, -0.03, -0.06], [0.05, -0.07, -0.05]];
  if (inn(t, B0, B1)) { const u = (t - B0) / (B1 - B0), r = 0.0175 * (0.55 + 0.45 * Math.min(1, u * 5)); o.solo = { p: [0.004 * Math.sin(u * 9), lerp(-0.002, LEVEL - 0.008, u ** 1.15), 0.175 - 0.02 * u], r, sq: 0.1 * Math.sin(u * 16) }; o.calm = true; } if (inn(t, B1, W0)) { o.rip = [t - B1, 0, 0.15, 1.3]; o.calm = true; }
  if (COVER) { o.pos = BC; o.ry = 0; o.place = 'court'; o.f = COVER; } BOWL.set(o); SPOT.visible = lib; SPOT.position.set(...bl(0.1, 0.1, wet ? 0.7 : 1.5)); SPOT.target.position.set(...bl(0, wet ? 0.06 : 0.3, -2)); SPOT.intensity = lib ? (wet ? 0.85 : line ? 0.3 : 0.8) : 0;
}

// ------------------------------------------------------------------ the camera
const A = look([0.0, 1.335, 1.42], [0, 1.356, 0], 28, 8, { focus: 1.27 }), SJ = look(EJ, [0.0, 1.97, -3.08], 35, 3), SB = look([-0.4, 1.225, -0.94], [0, 1.322, 0], 30, 9, { focus: 0.9 }), SC = look([0.7, 1.66, -0.72], [0.03, 1.485, -2.75], 47, 2), SM = look(EW, [WW[0] - 0.02, 1.4, WW[2]], 37, 4), SQ = look(EQ, [0.14, 1.5, 4.8], 36, 3), SV = look([LX + 0.1, 1.76, 3.1], [LX - 0.02, 0.88, 0], 47, 0.1);
const IN = look(bl(0, -0.012, 0.165), bl(0, -0.033, -0.21), 78, 2.2, { focus: 0.3 }), ST = look(ET, [LX + 0.085, 1.5, -0.05], 39.5, 5), SP = look([LX + 0.14, 1.6, -0.2], [LX - 0.05, 1.56, -2.1], 38, 3), SL = look(LUE, [LX, 1.541, 0], 38, 0.1), SS = look(ES, [0, 1.41, 0], 36, 3, { focus: 1.6 });
const shots = [
  [0, A, nudge(A, 0.035)], [S1, SJ, nudge(SJ, 0.07)], [S2, SB, nudge(SB, 0.05)], [W0, SC, nudge(SC, 0.05)], [M0, SM, nudge(SM, 0.09)], [Q0, SQ, nudge(SQ, 0.05)], [EV, SV, nudge(SV, 0.05)], ...N.map((n) => [n, IN, IN]), [TF, ST, nudge(ST, 0.06)], [PD, SP, nudge(SP, 0.07)], [LC, SL, SL], [CTA0, D.cam, nudge(D.cam, 0.05)], [E0, SS, nudge(SS, 0.05)], [TAIL, A, A],
];
function light(t, cs, prac) {
  const u = U(t), b = (x, y, z, ...r) => prac.put(bl(x, y, z), ...r), l = (x, y, z, ...r) => prac.put([LX + x, y, z], ...r);
  if (wetAt(u)) { b(0.03, 0.1, 0.24, '#fff1d0', 0.13, 1.6, 1.2); b(-0.46, 0.42, -0.02, '#ffd6a4', 1.15, 1.9, 1.2); b(0.45, 0.3, -0.7, '#86b4dc', 0.6, 1.6, 1.3); b(0.25, 0.2, 0.1, '#ffe9c4', 0.3, 1.2, 1.2); l(-1.3, 2.4, -3.2, '#ffb869', 2.6, 4.2, 1.2); l(1.15, 2.1, -3.7, '#88a8ec', 1.7, 3.2, 1.3); l(0.1, 1.7, -2.6, '#e8c878', 0.8, 3.4, 1.3); return; }
  if (inn(u, EV, CTA0)) {
    b(-0.2, 0.26, -0.62, '#f2df90', u < N[0] ? 0.42 : u < LC ? 0.5 : 0.18, 3.0, 1.2); b(0, 0.2, -0.02, '#ffe9a4', u < N[0] ? 0.12 : u < LC ? 0.07 : 0.02, 0.7, 1.2); l(1.15, 2.1, -3.7, '#88a8ec', 1.6, 3.4, 1.3); l(-1.3, 2.5, -3.3, '#ffb869', 1.9, 4.0, 1.25); l(0.66, 1.12, 0.22, '#ffcf8c', 1.0, 2.4, 1.4);
    if (u < N[0]) { l(-0.35, 2.2, 1.5, '#ffdfb4', 1.7, 3.6, 1.3); l(-0.9, 2.2, 0.0, '#ffd9a4', 1.3, 2.8, 1.35); return; }
    if (u < PD) { l(-0.35, 2.05, 1.0, '#ffe6bc', 0.95, 2.8, 1.3); l(-0.5, 2.1, -1.1, '#ffd9a0', 1.1, 2.4, 1.3); return; } if (u < LC) { l(-0.7, 2.2, -0.9, '#ffe2b6', 2.0, 3.4, 1.3); l(0.7, 1.7, -0.9, '#ffe9c4', 0.9, 2.8, 1.4); return; }
    l(-0.95, 2.45, -1.0, '#ffe2b6', 2.4, 3.8, 1.25); l(1.05, 2.35, -0.95, '#ffdcaa', 2.1, 3.6, 1.25); l(0, 1.7, 1.5, '#fff0d8', 0.55, 2.6, 1.35); return;
  }
  prac.put([-1.95, 3.1, -4.0], '#ffcf86', 2.4, 4.4, 1.25); prac.put([1.95, 3.1, -4.0], '#ffcf86', 2.4, 4.4, 1.25);
  if (inn(u, S2, W0) || inn(u, M0, EV)) { prac.put([-1.7, 3.0, 4.7], '#ffcf86', 2.2, 4.6, 1.25); prac.put([1.7, 3.0, 4.7], '#ffcf86', 2.2, 4.6, 1.25); if (u < W0) { prac.put([-0.4, 1.74, -0.66], '#fff0cc', 0.62, 1.7, 1.3); prac.put([0.12, 1.48, -0.26], '#fff3d0', 0.12, 0.8, 1.3); prac.put([0, 2.4, 2.2], '#ffdca6', 1.4, 3.6, 1.3); return; } if (u < Q0) { prac.put([-0.1, 2.2, 0.5], '#ffe4bc', 2.4, 3.6, 1.3); prac.put([1.9, 1.9, 0.8], '#ffd7a0', 1.0, 3.0, 1.4); prac.put([0.6, 2.6, 2.6], '#ffd090', 1.1, 3, 1.3); return; } prac.put([-0.7, 2.1, 3.2], '#ffe4bc', 2.2, 3.4, 1.3); prac.put([0.35, 1.7, 5.4], '#ffcf8a', 2.2, 2.6, 1.3); prac.put([0.9, 1.9, 3.4], '#ffd9a4', 0.8, 2.6, 1.4); return; }
  if (inn(u, S1, S2) || inn(u, W0, M0)) { prac.put([0.9, 2.55, -1.9], '#ffe4bc', 2.1, 3.4, 1.3); prac.put([-1.05, 1.86, -2.75], '#ffd890', 0.5, 1.6, 1.4); prac.put([0.35, 1.7, -2.55], '#ffe9c0', 0.3, 1.3, 1.4); if (u >= W0) { prac.put([-0.4, 1.25, -1.9], '#ffdf9c', 0.5, 1.4, 1.4); prac.put([-0.7, 1.9, -1.1], '#ffe4bc', 1.0, 2.6, 1.3); } return; }
  prac.put([0.85, 2.6, -2.1], '#ffe4bc', 1.5, 3.0, 1.35); prac.put([-1.05, 1.85, -2.7], '#ffd890', 0.6, 1.8, 1.4);
  if (inn(u, CTA0, E0)) { prac.put([-0.95, 2.2, 2.3], '#ffe4c4', 2.6, 4.6, 1.3); prac.put([1.15, 2.1, 2.1], '#ffd8ae', 1.9, 4.2, 1.35); prac.put([0.0, 1.62, 0.5], '#fff0d0', 0.45, 1.3, 1.4); return; }
  if (u >= E0) { prac.put([-0.8, 2.1, 0.75], '#ffe6c2', 2.0, 3.0, 1.3); prac.put([0.6, 1.7, 0.6], '#ffdcae', 0.8, 2.2, 1.4); prac.put([-0.1, 1.5, 0.4], '#fff0d0', 0.2, 1.0, 1.3); return; }
  prac.put([-0.42, 1.78, 0.72], '#fff2d6', 0.74, 1.9, 1.3); prac.put([0.34, 1.52, 0.5], '#ffe2b0', 0.26, 1.1, 1.3); prac.put([0, 1.44, -0.12], '#ffe9a8', 0.13, 0.7, 1.3);
}

// ------------------------------------------------------------------ in the water: what a bowl does to a room
let TMP = null;
function under(t, X) {
  if (!wetAt(t)) return; const { g, W, H, S, out } = X; TMP ||= makeCanvas(W, H); const q = TMP.getContext('2d'), bx = Math.max(2, Math.round(4 * S)), by = Math.max(2, Math.round(6 * S));
  // bent: more in the middle than at the edges, and never quite still
  for (let j = 0; j < H; j += by) { const v = (j + by / 2) / H, y = v * 2 - 1, k = 1 + 0.12 * (1 - y * y), sw = W / k, dx = (4.2 * Math.sin(v * 20.2 + t * 2.3) + 2.2 * Math.sin(v * 41 - t * 3.1)) * S; q.drawImage(out, (W - sw) / 2 + dx, j, sw, by + 1, 0, j, W, by + 1); }
  for (let i = 0; i < W; i += bx) { const v = (i + bx / 2) / W, x = v * 2 - 1, k = 1 + 0.07 * (1 - x * x), sh = H / k, dy = (3.2 * Math.sin(v * 17.8 + t * 2.0)) * S; g.drawImage(TMP, i, (H - sh) / 2 + dy, bx + 1, sh, i, 0, bx + 1, H); }
  g.save(); g.globalCompositeOperation = 'soft-light'; let z = g.createLinearGradient(0, 0, 0, H); z.addColorStop(0, 'rgba(206,196,92,0.5)'); z.addColorStop(0.45, 'rgba(116,156,92,0.36)'); z.addColorStop(1, 'rgba(12,60,46,0.8)'); g.fillStyle = z; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over'; z = g.createLinearGradient(0, 0, 0, H); z.addColorStop(0, 'rgba(110,130,50,0.10)'); z.addColorStop(1, 'rgba(6,44,34,0.26)'); g.fillStyle = z; g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.13; g.imageSmoothingQuality = 'high'; g.drawImage(WL.canvas, 0, 0, 116, 116, -W * 0.2, -H * 0.1, W * 1.5, W * 1.5); g.drawImage(WL.canvas, 0, 0, 116, 116, -W * 0.2, -H * 0.1 + W * 1.5, W * 1.5, W * 1.5); g.globalAlpha = 1;
  // the glass goes round us
  g.globalCompositeOperation = 'source-over'; const cx = W / 2, cy = H * 0.47, rx = W * 0.63, ry = H * 0.585; g.save(); g.translate(cx, cy); g.scale(1, ry / rx); z = g.createRadialGradient(0, 0, rx * 0.74, 0, 0, rx * 1.06); z.addColorStop(0, 'rgba(3,14,10,0)'); z.addColorStop(0.62, 'rgba(3,16,11,0.5)'); z.addColorStop(0.86, 'rgba(2,9,7,0.94)'); z.addColorStop(1, 'rgba(1,4,3,1)'); g.fillStyle = z; g.fillRect(-W, -H * 2, W * 2, H * 4);
  g.lineCap = 'round'; for (const [r, a0, a1, w, a] of [[0.9, 3.5, 4.35, 5, 0.34], [0.93, 3.62, 4.12, 2.4, 0.5], [0.9, 5.2, 5.9, 3, 0.2], [0.9, 0.45, 1.05, 4, 0.13], [0.9, 2.2, 2.75, 3, 0.1]]) { g.beginPath(); g.arc(0, 0, rx * r, a0 + 0.02 * Math.sin(t * 1.3), a1 + 0.02 * Math.sin(t * 1.7)); g.lineWidth = w * S; g.strokeStyle = `rgba(236,240,190,${a})`; g.stroke(); } g.restore(); g.restore();
}

await K.finish({
  pose, shots, light, under, tail: TAIL, movers: [BOWL.fish.g], jumps: [DASH + 0.27, B1], sun: [-0.7, 0.62, 0.5], rim: [[-0.5, 0.7, -0.6], '#ffd9a0', (t) => (wetAt(U(t)) ? 0.45 : 0.7)],
  grade: (t, G0) => { const u = U(t); return { expo: G0.expo * (wetAt(u) ? 1.0 : 1.02), con: 1.14, sat: 1.0, bloom: 0.55, thr: 0.82 }; },
  spk: { judge: ['THE JUDGE', '#d9a79a'], butler: ['THE BUTLER', '#c9d3e6'], cook: ['THE COOK', '#efe6cf'], niece: ['THE NIECE', '#b8d8c4'], lawyer: ['THE LAWYER', '#cfd0da'], gardener: ['THE GARDENER', '#d8c48a'] },
  hot: /^(goldfish|speak|write|three|quick|room|never|terrified|puddings|lying|sherlock|watson|witness)$/,
  hooks: [[-1, S1, ['The only witness', 'is a goldfish.'], '#e2493c', 'goldfish.', 0.066, 92]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'COOK', 'NIECE', 'LAWYER', 'GARDENER'][i], at: [0, [0.36, 0.33, 0.385, 0.24, 0.24][i], 0.2] })),
  numbers: [[LC, CTA0, { delay: 0.1, step: 0.07, r: 40 }]], count: [C0, C1],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.24 },
  faces: (t) => { const u = U(t), o = []; if (!inn(u, EV, N[0]) && !inn(u, PD, LC) && !inn(u, W0, S2)) o.push(['goldfish', BOWL.fish.face(), 0.22 * BOWL.fish.g.scale.x]); if (COURT.back.visible) COURT.heads.forEach((p, i) => o.push(['bench ' + i, p, 0.1])); return o; },
  thumb: { t: 1.0, cam: look([0.0, 1.318, 1.02], [0, 1.36, 0], 32.5, 9, { focus: 0.9 }), words: [['It saw', 0.068, 146, '#f4ecdc'], ['everything.', 0.147, 146, '#e6b65c'], ['Who did it?', 0.89, 146, '#f4ecdc']], before() { COVER = { pos: [0.002, -0.004, 0.082], yaw: -36, nose: 4, size: 0.2, open: 0.2, wag: 0.8, ph: 0.3, sc: 0.35, bend: 0.5, veil: 0.72, fall: 0.75 }; }, after() { COVER = false; } },
  cues: { S1, S2, B0, B1, W0, M0, Q0, EV, N, DASH, UP: [T('never4') + 0.34, T('never4') + 0.63], TF, PD, LC, CTA0, E0, TAIL, C0 },
});
void [BY, nrm, wpos, GRIP, BED, headOf];
