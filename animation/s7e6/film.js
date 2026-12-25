// THE ONLY WITNESS, case 6: THE BLIND MAN. A grand hotel after midnight. Somebody walked past an old man in the corridor, and he could not see
// who it was. He says: close your eyes. So we do, and the picture is what he has got: footsteps, and whatever they bounce off.
// The game: he heard shoes that creaked. Five people walk the carpet and nothing creaks. Then Watson takes a step. The film never says what that
// means and never points: the shoes were left lying in the hall, so somebody is walking about without any, and the line of feet that everybody
// was listening to had one pair in it that made no sound at all. Nobody mentions it, and the camera does not wait for it.
import { boot, THREE, toon, clamp, lerp, ez, ease, spring, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, toWorld, gaze, look, nudge, arm, acting, bare, gloves, EASY, PAPER, SOFT, GRIP, POINTY, FISTY, NIGHT } from '../witness/engine.js';
import { HX, HY, FAR, SEAT, CHAIR, CYAW, LINES, buildCorridor, buildDesk, buildLift, darkGlasses, buildCane, buildStick, rod, shoes, trousers, boots, heels, HEEL, buttonBoots, socks, skirt, bodice, dressCaptain, rings, combed } from './lib/hotel.js';
import { waves, singer, walrus } from '../s7e2/lib/club.js';
import { pearls, topKnot } from '../s7e1/lib/hall.js';
import { notebook } from '../s7e3/lib/theatre.js';

const K = await boot({ preset: { ...NIGHT, sunI: 0.32, hemiI: 0.3, fog: '#060908', fogN: 8, fogF: 26, top: '#050508', hor: '#0a0d0c' } });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ the hotel, and who is still up
const DX = 40, LX = 80, COR = buildCorridor(scene), LIFT = buildLift(scene, [LX, 0, 0]); buildDesk(scene, [DX, 0, 0]);
const HO = K.holmes(), WA = K.watson(); shoes(WA, { col: '#1c1c24', k: 1.2, shine: '#7b8598', lace: '#3c3c48' }); const NB = notebook(WA.parts.armL.hand); NB.position.set(0.05, -0.1, 0); NB.rotation.y = Math.PI / 2;
const FI = K.person({ name: 'finch', h: 0.98, belly: 0.9, skin: '#dcb8a0', hair: '#cbc7bd', hairStyle: 'short', style: 'suit', suit: { lapel: '#17171d', vest: '#43241f', tie: '#5a1a22', chain: true, square: false }, top: '#26272f', pants: '#1e1f26', browColor: '#b7b2a7', years: { age: 1.25, lines: true } }); combed(FI); bare(FI, '#dcb8a0', 1.14); darkGlasses(FI); shoes(FI, { col: '#1a1311' }); trousers(FI, '#1e1f26');
const G = [
  { name: 'butler', h: 1.06, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } },
  { name: 'singer', h: 0.98, skin: '#e8c2a8', hair: '#2b1a15', hairStyle: 'long', top: '#7a4a14', pants: '#c79a80', lipstick: true, browColor: '#2b1a15', years: { age: 0.6 } },
  { name: 'banker', h: 1.02, belly: 1.26, skin: '#dcab90', hair: '#8d877d', hairStyle: 'short', style: 'suit', suit: { lapel: '#381628', vest: '#5a2a42', tie: '#1b1b22', chain: true }, top: '#4b2038', pants: '#4b2038', browColor: '#7d776d', years: { age: 1.15, lines: true } },
  { name: 'captain', h: 1.04, belly: 0.88, skin: '#dcae90', hair: '#4a3020', hairStyle: 'short', style: 'shirt', top: '#1a2744', pants: '#1a2744', browColor: '#4a3020', years: { age: 0.55 } },
  { name: 'countess', h: 0.92, skin: '#e8ccba', hair: '#dedad2', hairStyle: 'bun', style: 'shirt', top: '#857e94', pants: '#4a4458', browColor: '#b8b2a8', years: { age: 1.35, lines: true } },
].map((o) => K.person(o));
shoes(G[0], { col: '#101014' }); trousers(G[0], '#15151b'); gloves(G[0], '#ece6da', 1.14);
heels(G[1]); skirt(G[1], '#7a4a14', { hem: 0.235, r: 0.25, z: 1.04, trim: '#c79a4c' }); bodice(G[1], '#7a4a14', '#c79a4c'); singer(G[1], '#7a4a14'); waves(G[1], '#2b1a15'); gloves(G[1], '#17131a', 1.14);
socks(G[2]); trousers(G[2], '#4b2038', { k: 1.16, hem: 0.352, turn: '#40192f' }); walrus(G[2], '#8d877d'); bare(G[2], '#dcab90', 1.16);
boots(G[3]); trousers(G[3], '#1a2744', { k: 1.02, hem: 0.1, stripe: '#8a1f26' }); dressCaptain(G[3]); gloves(G[3], '#ece6da', 1.14);
buttonBoots(G[4]); skirt(G[4], '#857e94', { hem: 0.175, r: 0.275, z: 1.02, trim: '#5f586e' }); bodice(G[4], '#857e94', '#5f586e'); pearls(G[4]); topKnot(G[4], '#dedad2'); bare(G[4], '#e8ccba', 1.1);
const CANE = buildCane(scene), STICK = buildStick(scene, 0.84), RG = rings(scene); let COVER = false;

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, BLK = TE('close') + 0.12, LID = BLK - 0.27, OPN = T('blind') - 0.32, C2 = cut('deaf'), C3 = cut('creaked'), C4 = WD('creaked', 'they') - 0.07, W0 = TE('walk') + 0.12, N0 = cut('nothing', 0.16), K1 = TE('nothing') + 0.2, K2 = K1 + 0.78, G0 = K2 + 0.36, F0 = cut('thats'), M0 = cut('mine'), M1 = WD('mine', 'i') - 0.07, O0 = cut('ofcourse'), LC = TE('sowho') + 0.16, CTA0 = cut('comment', 0.13), E0 = cut('still'), TAIL = TE('still') + 0.2, C0 = LC + 0.06, C1 = C0 + 5;
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b;

// ------------------------------------------------------------------ what he heard: eight steps, from the left, past you, and away to the right
const PATH = [[-1.02, -3.25], [-0.86, -2.55], [-0.62, -1.85], [-0.36, -1.15], [-0.06, -0.45], [0.28, 0.24], [0.62, 0.95], [0.95, 1.7]], SDT = 0.5, V = 2.9, LIFE = 1.75;
const STEP = PATH.map(([x, z], k) => ({ t: BLK + 0.12 + SDT * k, p: [x + (k % 2 ? 0.08 : -0.08), 0, z], creak: k % 2 === 1 }));

// ------------------------------------------------------------------ legs that know where the floor is
const L1 = 0.43, L2 = 0.42, REST = 0.08;
const legIK = (z, y, foot) => { const d = Math.min(Math.hypot(z, y), L1 + L2 - 1e-4), a = Math.atan2(z, y), k = Math.acos(clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1)), b = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), h = -(a + b); return [h / D2R, k / D2R, foot - (h + k) / D2R]; };
function footAt(p, A, { rest = REST, base = 0, up = 0.07, roll = 1, st = 0.62 } = {}) {     // p: where it is in its stride. Down flat from 0 to st, then through the air
  p = ((p % 1) + 1) % 1; if (p < st) { const u = p / st, land = 1 - clamp(u / 0.17), off = ez(u, 0.62, 1), f = 25 * off * roll * D2R; return [lerp(A, -A, u) + 0.1 * (1 - Math.cos(f)) + 0.08 * Math.sin(f), rest + 0.1 * Math.sin(f) - 0.08 * (1 - Math.cos(f)) + 0.012 * land * roll, base - 13 * land * roll + 25 * off * roll]; }
  const q = (p - st) / (1 - st), z0 = -A + 0.043 * roll; return [lerp(z0, A, q * q * (3 - 2 * q)), rest + 0.035 * roll * (1 - q) ** 2 + 0.012 * roll * q + up * Math.sin(Math.PI * q), base + lerp(25 * roll, -13 * roll, q * q * (3 - 2 * q)) + 10 * roll * Math.sin(Math.PI * q) * (1 - q)];
}
const legs = (P, fl, fr, hip) => { const [a, b, c] = legIK(fl[0], hip - fl[1], fl[2]), [d, e, f] = legIK(fr[0], hip - fr[1], fr[2]); P.lift = hip - 0.93; P.hipL = [a, 0, 0]; P.kneeL = b; P.ankleL = [c, 5, 0]; P.hipR = [d, 0, 0]; P.kneeR = e; P.ankleR = [f, -5, 0]; return P; };

// ------------------------------------------------------------------ the walk: five people, the same carpet, the same time each
const ORDER = [0, 3, 1, 2, 4], VW = 0.82, VC = -0.46, GAP = 0.655, CZ0 = -3.35, TAU = ORDER.map((_, r) => W0 + 0.36 + GAP * r), camZ = (t) => CZ0 + VC * (t - W0), rankOf = (i) => ORDER.indexOf(i);
const GAIT = [{ cad: 2.0 }, { cad: 3.05, base: HEEL.pitch, rest: HEEL.rest, up: 0.022, roll: 0.35 }, { cad: 1.9 }, { cad: 2.1, up: 0.1 }, { cad: 2.75, up: 0.02, roll: 0.5 }], HT = [1.06, 0.98, 1.02, 1.04, 0.92];
const stride = (i, t) => (t - TAU[rankOf(i)] + 0.09) * GAIT[i].cad / 2, ampl = (i) => VW * 0.62 / GAIT[i].cad / HT[i];
const WALKS = ORDER.map((i) => { const T0 = TAU[rankOf(i)], L = []; for (let n = -4; n < 5; n++) { const a = T0 - 0.09 + n / GAIT[i].cad; if (Math.abs(a - T0) < 0.35) L.push(+a.toFixed(3)); } return { n: i + 1, t: L }; });
function walkP(i, t) {
  const o = GAIT[i], p = stride(i, t), A = ampl(i), z = camZ(TAU[rankOf(i)]) + VW * (t - TAU[rankOf(i)]), r = o.rest ?? REST, s = Math.sin(2 * Math.PI * (p + 0.12)), P = { pos: [0.3, 0, z], yaw: 0, pitch: 0, roll: 0, chest: [2, 4 * s, 0], head: [0, -3 * s, 0] };
  legs(P, footAt(p, A, o), footAt(p + 0.5, A, o), r + Math.sqrt(0.846 ** 2 - A * A) + 0.016 * Math.abs(Math.sin(2 * Math.PI * p)));
  P.L = arm('hang', 'L', { w: [0.21 + (i === 2 ? 0.05 : 0), 0.87, 0.08 - 0.13 * s] }); P.R = arm('hang', 'R', { w: [-0.21 - (i === 2 ? 0.05 : 0), 0.87, 0.08 + 0.13 * s] }); if (i === 4) { P.R = { w: [-0.25, 0.86, 0.22 + 0.04 * s], f: [0, -0.5, 0.85], p: [0.3, -0.8, -0.4], h: GRIP }; P.chest = [12, 3 * s, 0]; } P.ex = 'calm'; return P;
}

// ------------------------------------------------------------------ five people, standing about: in the corridor, and behind the front desk
const CLU = [[0.3, 0, 3.1], [-0.5, 0, 2.5], [0.5, 0, 2.52], [-0.27, 0, 3.14], [0.0, 0, 2.34]], LUP = [[-0.325, 0.34, -0.92], [0.325, 0.34, -0.92], [-0.6, 0, -0.2], [0, 0, -0.26], [0.6, 0, -0.2]].map(([x, y, z]) => [DX + x, y, z]);
const FOLD = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.075, 0.99, 0.22], f: [-s * 0.8, -0.42, 0.25], p: [-s * 0.25, -0.1, -1], h: EASY }; }, ONDESK = (sd, x = 0.17) => { const s = sd === 'R' ? -1 : 1; return { w: [s * x, 1.09, 0.4], f: [-s * 0.25, -0.12, 1], p: [0, -1, 0.05], h: EASY }; };
const CLE = [0.02, 1.52, -0.55], LUE = [DX, 1.64, 4.35];
function poseG(i, t) {
  if (inn(t, W0, N0)) return walkP(i, t); const n = i + 1, q = t >= LC, pos = q ? LUP[i] : CLU[i], yaw = q ? -(pos[0] - DX) * 13 : 180 + pos[0] * 9, id = K.idle(G[i], t), x = t - C0, eh = [1.75, 1.6, 1.68, 1.7, 1.5][i], P = { pos, yaw, pitch: 0, roll: 0, lift: 0, chest: [1, id.sway, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: FOLD('L'), R: FOLD('R') };
  const g = gaze(pos, yaw, q ? LUE : CLE, eh); let hd = q ? [2 + id.head[0] * 0.6, id.head[1] * 0.4, id.head[2] * 0.6] : lerp3([4, [34, -32, 38, -28, 36][i], 0], g, ez(t, G0 + 0.03 + 0.012 * i, G0 + 0.2 + 0.012 * i)), ex = q ? ['calm', 'bored', 'calm', 'sure', 'squint'][i] : 'squint';
  if (n === 2) { P.L = arm('hip', 'L'); P.R = arm('hang', 'R'); if (q) { const k = bump(x, 2.0, 3.6, 0.35); hd = lerp3(hd, [6, -26, 4], k); } }
  if (n === 3) { P.L = arm('lapel', 'L', { w: [0.12, 1.24, 0.24] }); P.R = q ? ONDESK('R', 0.2) : arm('hang', 'R', { w: [-0.27, 0.87, 0.08] }); if (q) { const k = bump(x, 0.7, 1.7, 0.3); hd = lerp3(hd, [3, 20, 0], k); } }
  if (n === 4) { P.L = arm('back', 'L'); P.R = arm('back', 'R'); P.chest = [-3, 0, 0]; if (q) { const k = bump(x, 3.2, 4.5, 0.3); hd = lerp3(hd, [2, 30, 0], k); } }
  if (n === 5) { P.chest = [9, 0, 0]; if (q) { P.L = ONDESK('L', 0.1); P.R = ONDESK('R', 0.08); const k = bump(x, 1.5, 2.9, 0.3); hd = add3(lerp3(hd, [4, 38, 0], k), [-6, 0, 0]); } else P.R = { w: [-0.16, 0.9, 0.3], f: [0.2, -0.3, 0.9], p: [0.2, -1, 0], h: GRIP }; }
  P.head = hd; P.ex = ex; return P;
}

// ------------------------------------------------------------------ Mr. Finch. He does not look at people. He turns the better ear
const FP = CHAIR, FY = CYAW, FE = 1.3, fw = (x, y, z) => toWorld(FP, FY, [x, y, z]), EA = fw(0.17, 1.35, 1.04), TA = fw(0.0, 1.262, 0.06), HOLD = { c: [0.55, 0.55, 0.6, 0.62], s: 0.12, th: 0.45 }, TOP = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.055, 0.905 + (s < 0 ? 0.028 : 0), 0.3], f: [-s * 0.62, -0.3, 0.72], p: [0.0, -1, 0.05], h: HOLD }; }, fg = (p) => gaze(FP, FY, p, FE);
const EW = [0, 1.62, 3.0], EF = [-0.44, 1.3, 0.62], POKE = [-0.5, 0.93, 0.42], gA = fg(EA), WX = -0.27, WZ = -1.2;
const fH = acting({ pos: FP, yaw: FY, seat: SEAT, hipL: [-85, 9, 0], hipR: [-85, -9, 0], kneeL: 82, kneeR: 82, chest: [-3, 0, 0], L: TOP('L'), R: TOP('R'), ex: 'closed' }, [
  [-9, { head: gA }], [T('close') - 0.1, { head: gA }], [WD('close', 'eyes') + 0.05, { head: add3(gA, [4, 0, -2]) }, { d: 0.5 }],
  [BLK, { head: [2, -6, 0] }, { cut: true }], [T('blind') + 0.35, { head: [3, 14, 7] }, { d: 0.5 }],                                                    // the ear, not the eyes
  [C2, { head: add3(fg([-0.62, 1.3, 0.72]), [3, 12, 5]) }, { cut: true }], [T('deaf') + 0.24, { head: add3(fg([-0.62, 1.3, 0.72]), [-3, 6, 0]) }, { d: 0.34 }],
  [C3, { head: [5, 4, 8], chest: [1, 0, 0] }, { cut: true }], [WD('creaked', 'shoes') - 0.06, { head: [1, 9, 4], chest: [1, 0, 0] }, { d: 0.32 }],
  [C4, { head: [3, 4, 0] }, { cut: true }],
  [N0, { head: [6, 8, 4] }, { cut: true }], [K1 + 0.2, { head: [-1, -24, -6], chest: [-1, -5, 0] }, { d: 0.17 }], [K2 + 0.22, { head: [-2, -34, -3], chest: [-1, -8, 0] }, { d: 0.18 }],
  [F0, { head: add3(fg(EF), [1, 4, 4]), chest: [3, -8, 0], L: { w: [0.285, 0.69, 0.2], f: [0, -0.1, 1], p: [0, -1, 0], h: EASY }, R: { w: [-0.12, 1.0, 0.36], f: [-0.2, 0.1, 1], p: [1, -0.1, 0], h: GRIP } }, { cut: true }], [F0 + 0.32, { head: add3(fg(EF), [-2, 2, 0]), chest: [6, -10, 0], L: { w: [0.285, 0.69, 0.2], f: [0, -0.1, 1], p: [0, -1, 0], h: EASY }, R: { w: [-0.2, 1.1, 0.46], f: [-0.25, -0.05, 1], p: [1, -0.1, 0], h: GRIP } }, { d: 0.26 }],
  [M0, { head: [0, -26, 0] }, { cut: true }],
  [E0, { head: add3(gA, [7, 6, 5]) }, { cut: true }], [WD('still', 'still') + 0.02, { head: add3(gA, [2, 0, 0]) }, { d: 0.5 }], [TAIL - 0.04, { head: gA }, { d: 0.6 }],
]);
const poke = (t) => (inn(t, F0, M0) ? 0.35 + 0.65 * ez(t, F0 + 0.02, F0 + 0.3) : 0);

// ------------------------------------------------------------------ Holmes and Watson
const HW = [0.05, 0, -2.25], WW = [-0.5, 0, -1.2], hw = (p) => gaze(HW, 4, p, 1.72), FHEAD = fw(0, 1.3, 0.05), EH = [-0.2, 1.52, 0.66], HC = [0.04, 0, -1.72], hc = (p) => gaze(HC, 0, p, 1.72), WS = [WX, 0, WZ + 0.8], EM = [-0.1, 1.44, 1.62], EO = [-0.3, 1.55, 0.52];
const D = K.duo([LX, 0, 0.35], 0, { gap: 0.72, dist: 2.5, y: 1.56, ty: 1.42 }), act = K.pitch(D, { last: 'keep', lastEx: 'eager' });
const hH = acting({ pos: HW, yaw: 4, chest: [1, 0, 0], L: arm('back', 'L'), R: arm('back', 'R') }, [
  [-9, { head: hw(FHEAD), ex: 'think' }], [OPN - 0.1, { head: hw(FHEAD), ex: 'flat' }, { cut: true }],
  [C4, { pos: HC, yaw: 0, head: [17, 14, 0], ex: 'think' }, { cut: true }], [T('walk') - 0.1, { pos: HC, yaw: 0, head: add3(hc([0.4, 1.6, 2.4]), [0, 0, 0]), ex: 'hard', R: arm('open', 'R', { w: [-0.22, 1.2, 0.36], f: [-0.2, 0.2, 1] }), L: arm('back', 'L') }, { d: 0.4 }], [TE('walk') - 0.1, { pos: HC, yaw: 0, head: add3(hc([0.4, 1.6, 2.4]), [2, 0, 3]), ex: 'hard', R: arm('open', 'R', { w: [-0.3, 1.17, 0.33], f: [-0.75, 0.12, 0.7] }), L: arm('back', 'L') }, { d: 0.4 }],
  [N0, { pos: HW, yaw: 4, head: [6, 24, 0], ex: 'think' }, { cut: true }], [K2 + 0.3, { pos: HW, yaw: 4, head: [15, -16, 0], ex: 'flat' }, { d: 0.22 }],
  [O0, { pos: HC, yaw: 0, head: [20, -16, 0], ex: 'flat' }, { cut: true }], [T('ofcourse') + 0.12, { pos: HC, yaw: 0, head: [3, -17, 2], ex: 'flat' }, { d: 0.4 }], [T('sowho') + 0.02, { pos: HC, yaw: 0, head: hc(EO), ex: 'hard' }, { d: 0.44 }],
  ...act.H,
]);
const ww = (p) => gaze(WW, 48, p, 1.58), ws = (p, z = WZ) => gaze([WX, 0, z], 4, p, 1.58), CAMN = [0.06, 1.3, 2.3], wm = gaze(WS, 6, EM, 1.58), sideW = gaze(D.W.pos, D.W.yaw, add3(D.H.pos, [0, 1.72, 0]), 1.58);
const LAP_ = arm('lapel', 'L', { w: [0.1, 1.23, 0.21] });
const wH = acting({ pos: WW, yaw: 48, chest: [2, 0, 0], L: arm('elbow', 'L', { w: [0.12, 1.16, 0.28], f: [-0.7, 0.35, 0.5], p: [0, 0.6, -0.8] }), R: arm('hang', 'R') }, [
  [-9, { head: ww(FHEAD), ex: 'puzz' }], [OPN - 0.1, { head: ww(FHEAD), ex: 'puzz' }, { cut: true }], [T('blind') + 0.08, { head: add3(ww(FHEAD), [4, 0, 4]), chest: [8, 0, 0], R: arm('open', 'R', { w: [-0.28, 1.14, 0.34] }), ex: 'sorry' }, { d: 0.34 }], [WD('blind', 'blind') + 0.02, { head: add3(ww(FHEAD), [7, 0, 7]), chest: [10, 0, 0], R: arm('open', 'R', { w: [-0.26, 1.2, 0.36] }), ex: 'sorry' }, { d: 0.3 }],
  // very pleased with everybody
  [N0, { pos: [WX, 0, WZ], yaw: 4, head: ws([0.5, 1.6, 2.2]), L: arm('both', 'L'), R: arm('both', 'R'), ex: 'eager' }, { cut: true }], [WD('nothing', 'not') - 0.05, { pos: [WX, 0, WZ], yaw: 4, head: ws([-0.2, 1.6, 2.2]), L: LAP_, R: arm('up', 'R'), ex: 'eager' }, { d: 0.3 }], [K1 - 0.24, { pos: [WX, 0, WZ], yaw: 4, head: add3(ws(CAMN), [-3, 0, 0]), L: LAP_, R: arm('back', 'R'), ex: 'eager' }, { d: 0.32 }], [K1 + 0.34, { pos: [WX, 0, WZ], yaw: 4, head: ws(CAMN), L: LAP_, R: arm('back', 'R'), ex: 'puzz' }, { d: 0.2 }], [K2 + 0.14, { pos: [WX, 0, WZ], yaw: 4, head: add3(ws(CAMN), [2, 0, 0]), L: arm('hang', 'L', { w: [0.29, 0.95, 0.12] }), R: arm('hang', 'R', { w: [-0.29, 0.95, 0.12] }), ex: 'shocked' }, { d: 0.14 }],
  [M0, { pos: WS, yaw: 6, head: [30, 0, 0], ex: 'shocked' }, { cut: true }],
  [M1, { pos: WS, yaw: 6, head: [27, 6, 0], chest: [6, 0, 0], L: arm('both', 'L', { w: [0.22, 1.12, 0.34] }), R: arm('both', 'R', { w: [-0.22, 1.12, 0.34] }), ex: 'shocked' }, { cut: true }], [WD('mine', 'found') - 0.02, { pos: WS, yaw: 6, head: add3(wm, [0, 14, 0]), chest: [3, 0, 0], L: arm('both', 'L', { w: [0.22, 1.24, 0.36] }), R: arm('both', 'R', { w: [-0.22, 1.24, 0.36] }), ex: 'jolt' }, { d: 0.26 }], [WD('mine', 'hall') - 0.16, { pos: WS, yaw: 6, head: add3(wm, [-2, -4, 4]), chest: [2, 0, 0], L: arm('both', 'L', { w: [0.23, 1.18, 0.36] }), R: arm('thumb', 'R', { w: [-0.25, 1.38, 0.24] }), ex: 'jolt' }, { d: 0.26 }],
  ...act.W,
  [WD('keep', 'the') - 0.06, { ...D.W, chest: [3, 0, 0], head: [28, sideW[1] * 0.2, 0], ex: 'eager' }, { d: 0.3 }], [TE('keep') - 0.08, { ...D.W, chest: [2, 0, 0], head: [sideW[0], sideW[1] * 0.86, 5], ex: 'eager' }, { d: 0.32 }],
]);
function stepW(P, t) {                                                          // one step. And another. And then he wishes he had not
  const S = 0.4, h = 0.96, a = ez(t, K1 - 0.34, K1), b = ez(t, K2 - 0.38, K2), zl = S * a, zr = 2 * S * b, pz = (zl + zr) / 2, y = (k) => REST + 0.075 * Math.sin(Math.PI * k), f = (k) => (k > 0 && k < 1 ? lerp(18, -12, k) * Math.sin(Math.PI * Math.min(1, k * 1.4)) : 0), dip = 0.012 * bump(t, K1, K1 + 0.12, 0.08) + 0.012 * bump(t, K2, K2 + 0.12, 0.08);
  P.pos = [WX, 0, WZ + pz]; return legs(P, [(zl - pz) / h, y(a), f(a)], [(zr - pz) / h, y(b), f(b)], REST + Math.sqrt(0.846 ** 2 - 0.21 ** 2) + 0.012 - dip);
}

// ------------------------------------------------------------------ pose(t)
function pose(t0) {
  const t = U(t0), dark = inn(t, BLK, OPN - 0.02), show = (c, on) => { c.root.visible = on && !dark; return c.root.visible; }, walk = inn(t, W0, N0), line = inn(t, LC, CTA0); COR.clock.visible = !walk;
  if (show(FI, t < W0 || inn(t, N0, G0) || inn(t, F0, M0) || inn(t, O0, LC) || t >= E0)) K.play(FI, t, fH(t), { still: true });
  if (show(HO, inn(t, OPN - 0.02, C2) || inn(t, C4, W0) || inn(t, N0, G0) || inn(t, O0, LC) || inn(t, CTA0, E0))) K.play(HO, t, hH(t));
  if (show(WA, inn(t, OPN - 0.02, C2) || inn(t, N0, G0) || inn(t, M0, O0) || inn(t, CTA0, E0))) { const w = wH(t); if (inn(t, N0, G0)) stepW(w, t); if (inn(t, M0, M1)) { const r = bump(t, M0 + 0.3, M0 + 0.52, 0.13); w.yaw = 6; w.ankleR = [-15 * r, -7, 0]; w.ankleL = [0, 7, 0]; w.hipL = [0, 0, 1]; w.hipR = [0, 0, -1]; } if (t >= TE('keep') - 0.04 && t < E0) { const r = bump(t, TE('keep') + 0.06, TE('keep') + 0.26, 0.12); w.kneeR = 7 * r; w.ankleR = 6 * r; w.hipR = [-4 * r, 0, 0]; } K.play(WA, t, w); }
  NB.visible = t < C2; G.forEach((g, i) => { if (show(g, walk || inn(t, G0, F0) || line)) K.play(g, t, poseG(i, t), { mute: true }); });
  // two sticks: one for listening, one for leaning on
  CANE.visible = FI.root.visible; if (CANE.visible) { const k = poke(t), top = fw(0, 0.872, 0.375); if (k > 0) { const a = wpos(FI.parts.armR.hand, [0, -0.075, 0.012]); rod(CANE, a, lerp3([0, -1, 0.25], nrm(sub3(POKE, a)), k)); } else rod(CANE, top, [0, -1, 0]); }
  STICK.visible = G[4].root.visible && !line; if (STICK.visible) { const a = wpos(G[4].parts.armR.hand, [0, -0.07, 0.01]); if (walk) { const f = footAt(stride(4, t) + 0.02, ampl(4), { up: 0.05, roll: 0 }), z = G[4].root.position.z + (f[0] + 0.2) * 0.92; rod(STICK, a, sub3([a[0] - 0.02, Math.max(0, f[1] - REST), z], a)); } else rod(STICK, a, [0, -1, 0]); }
  LIFT.needle.rotation.z = lerp(1.15, -0.35, clamp((t - CTA0) / (E0 - CTA0))); COR.rain.offset.y = -0.78 / 2.02 + 14 * t / DUR; COR.rain.offset.x = 0.5;
  RG.visible = COVER; if (COVER) { RG.position.set(...fw(0, 1.3, -0.16)); RG.rotation.set(0, FY * D2R + 0.1, 0); }
}

// ------------------------------------------------------------------ the camera
const A = look(EA, TA, 34, 0.5), SE = look(fw(0.34, 1.4, 1.72), TA, 34, 0.4), SW = look(EW, [0, 0.92, -1.6], 46, 0.05), SF = look([-0.62, 1.32, 0.76], fw(-0.02, 1.16, 0.03), 34, 0.35), SX = look(fw(1.0, 1.38, 0.82), fw(0.02, 1.25, 0.03), 32, 0.4), SH = look(EH, [0.05, 1.42, HC[2]], 36, 0.3), SN = look(CAMN, [0.05, 0.96, -1.0], 41, 0.12), SG = look(CLE, [0, 1.42, 2.5], 42, 0.05), SP = look(EF, fw(-0.1, 1.13, 0.1), 38, 0.25), SS = look([-0.08, 0.27, 0.98], [WX, 0.1, WS[2] + 0.06], 30, 0.25), SM = look(EM, [WX + 0.01, 1.33, WS[2]], 39, 0.25), SO = look(EO, [0.05, 1.5, HC[2]], 36, 0.3), SL = look(LUE, [DX, 1.3, -0.3], 35.5, 0.03);
const WK = look([-1.36, 0.22, CZ0], [0.3, 0.2, CZ0], 42, 0.1, { lit: { focus: [0.3, 0.2, camZ((W0 + N0) / 2)], shadow: 3.4, sun: [-0.5, 0.8, 0.25] } });   // it moves in jolt(), so that everybody gets the same time
const shots = [
  [0, A, nudge(A, 0.05)], [BLK, SW, nudge(SW, 0.05)], [C2, SF, nudge(SF, 0.05)], [C3, SX, nudge(SX, 0.07)], [C4, SH, nudge(SH, 0.06)], [W0, WK, WK], [N0, SN, nudge(SN, 0.05)], [G0, SG, nudge(SG, 0.02)], [F0, SP, nudge(SP, 0.05)], [M0, SS, nudge(SS, 0.05)], [M1, SM, nudge(SM, 0.07)], [O0, SO, nudge(SO, 0.14)], [LC, SL, nudge(SL, 0.05)], [CTA0, D.cam, nudge(D.cam, 0.05)], [E0, SE, A], [TAIL, A, A],
];
function light(t, cs, prac) {
  const u = U(t);
  if (inn(u, LC, CTA0)) { prac.put([DX - 0.95, 1.36, 0.75], '#ffd49a', 0.9, 2.6, 1.5); prac.put([DX + 0.95, 1.36, 0.75], '#ffd49a', 0.9, 2.6, 1.5); prac.put([DX - 0.7, 2.6, 1.7], '#ffe2bd', 2.4, 4.8, 1.35); prac.put([DX + 0.9, 2.5, 1.9], '#ffdcb0', 2.0, 4.6, 1.35); prac.put([DX, 2.75, -1.1], '#ffc986', 0.9, 2.4, 1.4); prac.put([DX, 1.0, 2.6], '#c8d6ff', 0.4, 3.4, 1.5); return; }
  if (inn(u, CTA0, E0)) { prac.put([LX - 0.9, 1.9, -0.95], '#ffcb8a', 1.0, 2.6, 1.5); prac.put([LX + 0.9, 1.9, -0.95], '#ffcb8a', 1.0, 2.6, 1.5); prac.put([LX - 0.9, 2.2, 2.0], '#ffe4c4', 2.5, 4.8, 1.3); prac.put([LX + 1.1, 2.1, 1.8], '#ffd8ae', 1.8, 4.4, 1.35); prac.put([LX, 0.6, 2.2], '#c8d6ff', 0.3, 3, 1.5); return; }
  if (inn(u, W0, N0)) { const z = cs.look[2]; for (const [x, q] of [[1.2, -2.95], [1.2, -5.8]]) prac.put([x, 2.0, q], '#ffc27a', 1.7, 3.8, 1.3); prac.put([-1.0, 1.25, z + 0.8], '#ffd9ac', 2.4, 3.6, 1.2); prac.put([-0.95, 1.0, z - 0.8], '#ffe0ba', 1.9, 3.4, 1.2); prac.put([0.9, 0.5, z], '#9fbcd0', 0.5, 2.0, 1.4); return; }
  if (u < BLK || u >= E0) { prac.put([1.1, 2.0, -2.95], '#ffc27a', 1.5, 3.4, 1.4); prac.put([0, 1.7, FAR + 1.0], '#86a8d6', 1.8, 4.8, 1.3); prac.put([0, 2.3, -5.6], '#ffc27a', 2.2, 4.6, 1.3); prac.put(fw(1.0, 1.5, 0.12), '#ffcf98', 1.7, 2.4, 1.4); prac.put(fw(0.35, 1.05, 1.1), '#ffdcb8', 0.1, 1.8, 1.5); prac.put(fw(-0.62, 1.38, -0.16), '#6f98d0', 0.6, 1.2, 1.5); return; }
  prac.put([-1.1, 2.0, -1.15], '#ffc27a', 1.7, 4.2, 1.4); prac.put([1.1, 2.0, -2.95], '#ffc27a', 1.6, 4.2, 1.4); prac.put([0.82, 1.8, -0.95], '#ffcb86', 0.7, 2.6, 1.5); prac.put([0, 1.7, FAR + 1.0], '#86a8d6', 1.8, 4.8, 1.3); prac.put([0, 2.3, -5.6], '#ffc27a', 2.4, 5.4, 1.3);
  if (inn(u, G0, F0)) { prac.put([0.4, 2.2, 0.7], '#ffdfb8', 2.2, 4.6, 1.3); prac.put([-0.8, 1.6, 0.6], '#ffd6a6', 1.1, 3.6, 1.4); prac.put([0, 2.2, 3.7], '#ffc27a', 2.2, 4, 1.2); return; }
  if (inn(u, C2, C4) || inn(u, F0, M0)) { prac.put(inn(u, C3, C4) ? fw(0.9, 1.7, 0.75) : [-0.1, 1.75, 0.6], '#ffd9ac', 1.15, 2.6, 1.4); return; }
  prac.put([-0.7, 2.3, 1.2], '#ffe0bc', 2.3, 5.4, 1.3); prac.put([0.9, 1.9, 0.8], '#ffd3a0', 1.5, 4.2, 1.35); if (inn(u, M0, M1)) prac.put([0.3, 0.8, 0.8], '#ffe4c4', 2.2, 2.6, 1.2);
}

// ------------------------------------------------------------------ eyes shut: the corridor, as far as anybody can hear it
const SEG = []; for (const P of LINES) for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i], n = Math.max(1, Math.round(Math.hypot(...sub3(b, a)) / 0.085)); for (let j = 0; j < n; j++) SEG.push([lerp3(a, b, j / n), lerp3(a, b, (j + 1) / n), lerp3(a, b, (j + 0.5) / n)]); }
const heard = (m, t) => { let b = 0; for (const s of STEP) { const d = Math.hypot(...sub3(m, s.p)), u = t - s.t - d / V; if (u > 0 && u < 2) b += (s.creak ? 1.45 : 1.15) * Math.min(1, u / 0.035) * Math.exp(-u / 0.42) * Math.min(1, 2.6 / (0.9 + d)); } return Math.min(1, b); };
function ringLines(c, R, j = 0) {                                                       // one sound, wherever it has got to: across the floor, then up the walls
  const out = [], run = (f, a0, a1, n) => { let cur = []; for (let i = 0; i <= n; i++) { const p = f(a0 + (a1 - a0) * i / n); if (p) cur.push(p); else { if (cur.length > 1) out.push(cur); cur = []; } } if (cur.length > 1) out.push(cur); }, PI = Math.PI, ok = (p) => (p[2] > FAR && p[2] < EW[2] - 0.12 ? p : null);
  run((a) => { const q = R + j * (0.62 * Math.sin(a * 57) + 0.5 * Math.sin(a * 34 + 1.3)) * (0.55 + 0.45 * Math.sin(a * 5 + 0.4)), p = [c[0] + q * Math.cos(a), 0.012, c[2] + q * Math.sin(a)]; return Math.abs(p[0]) < HX ? ok(p) : null; }, 0, 2 * PI, j ? 360 : 132);
  for (const s of [-1, 1]) { const d = Math.abs(s * HX - c[0]); if (R > d) { const q = Math.sqrt(R * R - d * d); run((a) => { const p = [s * HX, q * Math.sin(a), c[2] + q * Math.cos(a)]; return p[1] < HY ? ok(p) : null; }, 0, PI, 66); } }
  if (R > HY) { const q = Math.sqrt(R * R - HY * HY); run((a) => { const p = [c[0] + q * Math.cos(a), HY, c[2] + q * Math.sin(a)]; return Math.abs(p[0]) < HX ? ok(p) : null; }, 0, 2 * PI, 80); } return out;
}
function blind(t, X, k) {
  const { g, S, W, H, toScreen, camera } = X, cam = camera.position, far = (p) => Math.hypot(p[0] - cam.x, p[1] - cam.y, p[2] - cam.z), on = (a) => a[2] <= 1 && a[0] > -W * 0.4 && a[0] < W * 1.4 && a[1] > -H * 0.4 && a[1] < H * 1.4; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt';
  const stroke = (a, b, al, w) => { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = w * 5.5; g.strokeStyle = `rgba(214,142,48,${0.2 * al})`; g.stroke(); g.lineWidth = w * 2.4; g.strokeStyle = `rgba(230,166,74,${0.32 * al})`; g.stroke(); g.lineWidth = w; g.strokeStyle = `rgba(255,222,164,${al})`; g.stroke(); };
  for (const [a, b, m] of SEG) { const h = heard(m, t) * k; if (h < 0.025 || m[2] > EW[2] - 0.15) continue; const p = toScreen(a), q = toScreen(b); if (!on(p) || !on(q)) continue; stroke(p, q, h, clamp(11.5 / far(m), 1.5, 5) * S); }
  for (const s of STEP) {
    const u = t - s.t; if (u <= 0 || u > LIFE + 0.2) continue;
    for (let r = 0; r < (s.creak ? 4 : 3); r++) { const R = (u - 0.055 * r) * V, al = k * [1, 0.55, 0.32, 0.2][r] * clamp(1 - u / LIFE) ** 1.15; if (R < 0.03 || al < 0.012) continue; for (const L of ringLines(s.p, R, s.creak && r === 1 ? 0.045 : 0)) { let p = toScreen(L[0]); for (let i = 1; i < L.length; i++) { const q = toScreen(L[i]); if (on(p) && on(q)) { const d = far(L[i]); stroke(p, q, al, clamp((s.creak ? 16 : 13.5) / d, 1.5, 9) * S * (r ? 0.72 : 1)); } p = q; } } }
    const f = clamp(1 - u / 0.34), c = toScreen([s.p[0], 0.01, s.p[2]]); if (f > 0 && c[2] <= 1) { const d = far(s.p), r = (0.34 + 0.2 * (1 - f)) * 1500 / d * S; g.save(); g.translate(c[0], c[1]); g.scale(1, 0.36); const z = g.createRadialGradient(0, 0, 0, 0, 0, r); z.addColorStop(0, `rgba(255,232,186,${0.95 * f * k})`); z.addColorStop(0.18, `rgba(240,180,92,${0.4 * f * k})`); z.addColorStop(1, 'rgba(220,140,50,0)'); g.fillStyle = z; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.restore(); }
  }
  g.globalCompositeOperation = 'source-over'; const z = g.createLinearGradient(0, H * 0.715, 0, H * 0.845); z.addColorStop(0, 'rgba(2,2,3,0)'); z.addColorStop(0.3, `rgba(2,2,3,${0.72 * k})`); z.addColorStop(0.7, `rgba(2,2,3,${0.72 * k})`); z.addColorStop(1, 'rgba(2,2,3,0)'); const q = ez(t, T('past') - 0.2, T('past') + 0.1) * (1 - ez(t, TE('past') + 0.2, TE('past') + 0.6)); if (q > 0) { g.globalAlpha = q; g.fillStyle = z; g.fillRect(0, H * 0.715, W, H * 0.13); }   // so that he can be read
  g.restore();
}
const lidAt = (t) => (t < LID || t > OPN + 0.4 ? 0 : t < OPN ? ez(t, LID, BLK - 0.02) : 1 - ez(t, OPN, OPN + 0.36));
function overlay(t, X) {
  const k = lidAt(t); if (k <= 0.001) return; const { g, W, H, S } = X, c = (1 - k) * 2.15 * H, cy = H * lerp(0.46, 0.5, k); g.save(); g.fillStyle = '#020203'; g.shadowColor = '#000'; g.shadowBlur = 70 * S; g.beginPath(); g.rect(-200 * S, -200 * S, W + 400 * S, H + 400 * S); if (k < 0.999) { g.moveTo(-W * 0.2, cy); g.quadraticCurveTo(W / 2, cy - c, W * 1.2, cy); g.quadraticCurveTo(W / 2, cy + c * 0.86, -W * 0.2, cy); } g.fill('evenodd'); g.restore();
  if (t >= BLK - 0.02) blind(t, X, t < OPN ? 1 : 1 - ez(t, OPN + 0.02, OPN + 0.36));
}

await K.finish({
  pose, shots, light, overlay, tail: TAIL, jolt: (t) => (inn(t, W0, N0) ? [0, 0, camZ(t) - CZ0] : null), movers: [CANE], jumps: [], rim: [[-0.5, 0.7, -0.6], '#bcd0f0', (t) => (U(t) >= W0 && U(t) < N0 ? 0.3 : 0.6)],
  grade: (t, G0) => { const u = U(t); return { expo: G0.expo * (inn(u, W0, N0) ? 1.1 : u < BLK || u >= E0 ? 0.98 : 1.04), con: u < BLK || u >= E0 ? 1.2 : 1.16, sat: 0.9 }; },
  spk: { finch: ['MR. FINCH', '#c9d3e6'] },
  hot: /^(close|killer|walked|past|blind|deaf|shoes|creaked|walk|nothing|creak|him|mine|hall|who|sherlock|watson|keep|listening)$/,
  hooks: [[-1, BLK, ['The only witness', 'is blind.'], '#e6b65c', 'blind.', 0.066, 92]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'SINGER', 'BANKER', 'CAPTAIN', 'COUNTESS'][i], at: [0, [0.24, 0.24, 0.27, 0.27, 0.365][i], 0.2] })),
  numbers: [[LC, CTA0, { delay: 0.04, step: 0.05, r: 40 }]], count: [C0, C1],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was the ', roll: ['captain', 'butler', 'countess', 'banker', 'singer'], step: 0.34, px: 56 }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.24 },
  thumb: { t: 0.4, cam: look(fw(0.12, 1.36, 1.3), fw(0, 1.29, 0.04), 40, 0.12), words: [['He heard it.', 0.105, 150, '#e6b65c'], ['Who did it?', 0.88, 158, '#f4ecdc']], before() { COVER = true; }, after() { COVER = false; } },
  cues: { BLK, OPN, STEPS: STEP.map((s) => [s.t, s.p[0], s.p[2], s.creak ? 1 : 0]), C2, C3, C4, W0, WALKS, N0, K1, K2, G0, F0, M0, M1, O0, LC, CTA0, E0, TAIL, C0 },
});
void [THREE, toon, ease, spring, headOf, toLocal, PAPER, SOFT, POINTY, FISTY];
