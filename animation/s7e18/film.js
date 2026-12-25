// THE ONLY WITNESS, case 18: SILENCE. A man has been killed in a library where nobody is allowed to raise their voice. The librarian minds the noise.
// The game: who did it? Five readers, five excuses, one of them can not be true. The film shows everybody and everything for as long as everybody else,
// in the same frame, with the same small gesture, and nobody in the picture notices anything. Whoever stops the film can read what is printed in it.
// Watson knows who it was. He has to go outside to say so.
import { boot, THREE, PRESETS, clamp, lerp, ez, add3, sub3, lerp3, nrm, bump, D2R, wpos, toLocal, toWorld, yawTo, gaze, look, nudge, arm, acting, bare, gloves, PAPER, SOFT, GRIP, POINTY } from '../witness/engine.js';
import { NX, SEAT, DAIS, DESKY, MZ, FIRE, buildLibrary, buildReaders, chair } from './lib/library.js';
import { ST, PLAT, buildStreet, buildPigeon } from './lib/street.js';
import { dressLibrarian, dressButler, dressStudent, dressDuchess, dressJudge, dressNovelist, duster, roar } from './lib/wardrobe.js';
import { paperKnife } from '../s7e9/lib/house.js';
import { walkParts } from '../film/lib/cast.js';

const K = await boot({ preset: { fog: '#0a0c10', fogN: 9, fogF: 30, hemiI: 0.4, sunI: 1.55 } });
// (the shout: the times of its words were spread over the echo as well. Here they are where the voice has them)
K.tl.chunks.find((c) => c.key === 'duch').words.forEach((w, i) => { w.t = [27.54, 27.7, 27.93, 28.08][i]; });
const { T, TE, WD, DUR, scene } = K, X = (x, z, y = 0) => [NX + x, y, z];

// ------------------------------------------------------------------ the building, what stands in it, and the street
const C_ = (h) => new THREE.Color(h), INSIDE = { sun: C_('#ffdcae'), sunI: 1.6, hemiS: C_('#6d84b4'), hemiG: C_('#3a2a20'), hemiI: 0.4, fog: C_('#0a0c10') }, OUTSIDE = { sun: C_('#a9c2f4'), sunI: 1.25, hemiS: C_('#5f7fc0'), hemiG: C_('#20283a'), hemiI: 0.55, fog: C_('#121d33') };
const LIB = buildLibrary(scene), RD = buildReaders(LIB.nave), OUT = buildStreet(scene), CHV = chair(scene, [0, 0, 0.8], 180), CHW = chair(scene, X(0, 0.775), 180), LIT1 = OUT.lit(19, OUT.P[1]), LIT2 = OUT.lit(20, OUT.P[2]), BIRDS = [...Array(9)].map((_, i) => buildPigeon(OUT.g, i + 3));

// ------------------------------------------------------------------ everybody
const HO = K.holmes(), WA = K.watson();
const LI = dressLibrarian(K.person({ name: 'librarian', h: 0.98, belly: 0.84, skin: '#e6c6ae', hair: '#a9a7a4', hairStyle: 'short', top: '#2b2c36', pants: '#2b2c36', browColor: '#7d766c', years: { age: 1.1, lines: true } })); bare(LI, '#e6c6ae', 1.1);
const VI = K.person({ name: 'victim', h: 1.0, belly: 1.08, skin: '#d2a88c', hair: '#4e3a2a', hairStyle: 'short', style: 'suit', suit: { cut: 'lounge', lapel: '#5e4128', square: false }, top: '#7a5635', pants: '#5a4028', browColor: '#4e3a2a', years: { age: 0.8 } }); bare(VI, '#d2a88c', 1.14); const KNIFE = paperKnife(VI); KNIFE.position.y = 0.385;
const G = [
  K.person({ name: 'butler', h: 1.04, belly: 0.9, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false, bow: '#15151b' }, top: '#1a1a21', pants: '#1a1a21', browColor: '#66615a', years: { age: 1.2, lines: true } }),
  K.person({ name: 'student', h: 0.98, belly: 0.88, skin: '#a8714e', hair: '#1d1512', hairStyle: 'short', style: 'suit', suit: { cut: 'lounge', lapel: '#4e5a48', shirt: '#cfd2cc', tie: '#3a4436', square: false }, top: '#647058', pants: '#3a3f4a', browColor: '#1d1512', years: { age: 0.3 } }),
  K.person({ name: 'duchess', h: 0.97, belly: 1.0, skin: '#ecccb6', hair: '#b9b3a8', hairStyle: 'short', top: '#4d2038', pants: '#4d2038', lipstick: true, browColor: '#8f887c', years: { age: 0.85 } }),
  K.person({ name: 'judge', h: 1.0, belly: 1.34, skin: '#e0ac90', hair: '#cfcabd', hairStyle: 'bald', top: '#1d1d25', pants: '#1b1b22', browColor: '#e0ac90', years: { age: 1.2, lines: true } }),
  K.person({ name: 'novelist', h: 1.01, belly: 0.96, skin: '#d6a27c', hair: '#4b3022', hairStyle: 'short', style: 'suit', suit: { cut: 'lounge', lapel: '#3c203e', square: true }, top: '#59305a', pants: '#2c2830', browColor: '#3a241a', years: { age: 0.75, lines: true } }),
];
gloves(G[0], '#d8d3c6', 1.1); for (const a of ['armL', 'armR']) for (const m of G[0].parts[a].wrist.children) if (m.geometry?.type === 'CylinderGeometry' && m.geometry.parameters.height > 0.1) m.visible = false; bare(G[1], '#a8714e', 1.12); gloves(G[2], '#d9cdb8', 1.08); bare(G[3], '#e0ac90', 1.18); bare(G[4], '#d6a27c', 1.14); dressButler(G[0]); dressStudent(G[1]); dressDuchess(G[2]); dressJudge(G[3]); dressNovelist(G[4]); for (const c of [LI, ...G]) Object.assign(c.exprs, { doze: { eye: [4.3, 2.0], brow: [19, -7, 19, -7], mouth: 'flat' }, mild: { eye: [4.0, 4.2], brow: [18, -2, 18, -2], mouth: 'flat' }, down: { eye: [4.2, 1.4], brow: [17, 0, 17, 0], mouth: 'flat' } }); for (const c of [HO, WA, VI, ...G]) for (const a of ['armL', 'armR']) { const q = c.parts[a], m = q.wrist.children.find((x) => x.visible && x.geometry?.type === 'CylinderGeometry' && x.geometry.parameters.height < 0.03); if (m) { q.elbow.add(m); m.position.y -= q.L2; } } /* shirt cuffs belong to the forearm, not to the hand: they stay straight when the hand bends */ const ROAR = roar(WA); const DUST = duster(scene); for (const o of [G[0].root, RD.ladder, DUST]) o.traverse((m) => { m.castShadow = false; });

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, CM = cut('murder'), BELL = 4.25, CS = cut('small'), CW = cut('want'), CEN = TE('want') + 0.21, C6 = TE('ends') + 0.08, C7 = cut('dust'), C8 = cut('march'), C9 = cut('fire'), C10 = cut('mark'), C11 = cut('own'), W0 = TE('own') + 0.05, W1 = W0 + 0.5, X0 = W1 + 0.88, X1 = WD('duch', 'duchess') + 0.58, L0 = TE('duch') + 0.18, L1 = cut('heard'), LC = cut('sowho'), CTA0 = cut('comment', 0.13), E0 = cut('end'), E1 = cut('page'), TAIL = TE('page') + 0.2;
const C0 = LC + 1.3, C1 = C0 + 5, U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b, UP = [C6 + 0.07, C6 + 0.68], SOLO = [C7, C8, C9, C10, C11, W0], SHUT = X0 + 0.26, FLY = WD('duch', 'duchess') + 0.04, WIN2 = X1 + 0.3;

// ------------------------------------------------------------------ small helpers
const dirL = (yaw, v) => toLocal([0, 0, 0], yaw, v), hw = (P, w, f, p, h, pole) => ({ w: toLocal(P.pos, P.yaw, w), f: dirL(P.yaw, f), p: dirL(P.yaw, p), h, ...(pole ? { pole } : {}) }), hd = (P, w, hy = 1.24, o = [0, 0, 0], c = P.chest || [0, 0, 0], n = P.neck || [0, 0, 0]) => { const g = gaze(P.pos, P.yaw, w, hy); return [g[0] - c[0] - n[0] + o[0], clamp(g[1] - c[1] - n[1], -64, 64) + o[1], o[2]]; };
const sit = { seat: SEAT, hipL: [-86, 6, 0], hipR: [-86, -6, 0], kneeL: 88, kneeR: 88 }, STAND = { seat: undefined, hipL: [0, 0, 2], hipR: [0, 0, -2], kneeL: 0, kneeR: 0 }, FIST = { c: [0.86, 0.9, 0.92, 0.95], s: 0, th: 0.7 }, FLATH = { c: [0.12, 0.14, 0.17, 0.2], s: 0.2, th: 0.15 };

// ------------------------------------------------------------------ where the readers are, and what they do when they are left alone
const P1 = { pos: X(-0.8, MZ, 0.588), yaw: 196, chest: [2, 8, 0] }, P2 = { pos: X(RD.S[0], RD.S[1]), yaw: RD.S[2], chest: [17, 0, -5], neck: [6, 0, 0] }, P3 = { pos: X(0.62, 4.25), yaw: 178, chest: [3, -16, 0] }, P4 = { pos: X(RD.J[0], RD.J[1]), yaw: RD.J[2], chest: [-5, 0, 0] }, P5 = { pos: X(RD.N[0], RD.N[1]), yaw: RD.N[2], chest: [4, 0, 0] }, PP = [P1, P2, P3, P4, P5], EYEH = [1.7, 1.2, 1.22, 1.24, 1.26];
const MAT = X(-1.2, MZ - 0.05, 2.385), FT = X(1.36, FIRE, 0.62), IT = X(0.5, 2.0, 0.8);
const dustArm = (k = 0, y = 0) => hw(P1, X(-1.035 + 0.02 * k, MZ - 0.1 + 0.035 * k, 2.045 + y), [-0.3, 0.35, -0.88], [0.95, 0, -0.3], GRIP), backArm = arm('back', 'R');
const cheek = { w: [-0.115, 1.035, 0.31], f: [0.24, 0.95, -0.14], p: [0.88, 0.05, -0.45], h: { c: [0.5, 0.58, 0.66, 0.72], s: 0.1, th: 0.3 }, pole: [-0.7, -1, 0.35] }, pageH = (k = 0) => ({ w: [0.2 - 0.03 * k, 0.905 + 0.03 * k, 0.37 + 0.02 * k], f: [-0.45, -0.25 - 0.15 * k, 0.86], p: [-0.15, -1, -0.2], h: k > 0.5 ? { c: [0.3, 0.42, 0.6, 0.7], s: 0.1, th: 0.6 } : SOFT });
const warm = (k = 0) => ({ L: hw(P3, X(0.62 + 0.12, 4.25 - 0.36, 0.93 + 0.03 * k), [0.62, 0.72 + 0.2 * k, -0.2], [0.86, -0.3, -0.05], k > 0.5 ? PAPER : FLATH), R: hw(P3, X(0.62 + 0.33, 4.25 - 0.26, 0.96 + 0.03 * k), [0.62, 0.72 + 0.2 * k, -0.2], [0.86, -0.3, 0.1], k > 0.5 ? PAPER : FLATH) });
const lapH = { R: { w: [-0.175, 0.8, 0.385], f: [0.92, 0.12, -0.12], p: [0.02, -0.76, -0.6], h: SOFT }, L: { w: [0.175, 0.8, 0.385], f: [-0.92, 0.12, -0.12], p: [-0.02, -0.76, -0.6], h: SOFT } }, TAP = { w: [0.135, 0.915, 0.335], f: [-0.7, -0.33, -0.6], p: [0.4, -0.64, -0.2], h: { c: [0.05, 0.75, 0.85, 0.9], s: 0.05, th: 0.6 } };
const readH = (y = 0, z = 0) => ({ L: { w: [0.115, 0.985 + y, 0.335 + z], f: [-0.32, 0.72, 0.42], p: [-0.75, 0.1, -0.5], h: GRIP }, R: { w: [-0.115, 0.985 + y, 0.335 + z], f: [0.32, 0.72, 0.42], p: [0.75, 0.1, -0.5], h: GRIP } });
const BASEP = [
  { ...P1, ...STAND, hipL: [-3, 0, 3], hipR: [2, 0, -3], L: dustArm(), R: backArm, head: hd(P1, MAT, 1.7), ex: 'calm' },
  { ...P2, ...sit, hipL: [-88, 8, 0], hipR: [-88, -8, 0], R: cheek, L: pageH(), head: [8, -8, -13], ex: 'closed' },
  { ...P3, ...sit, ...warm(), head: hd(P3, FT, 1.2, [6, 0, 0]), ex: 'calm' },
  { ...P4, ...sit, hipL: [-84, 9, 0], hipR: [-84, -9, 0], ...lapH, head: [30, 2, 0], ex: 'mild' },
  { ...P5, ...sit, ...readH(), head: [20, 0, 0], ex: 'grand' },
];

// ------------------------------------------------------------------ their one big moment each. All five: up from what they were doing, the line, one small thing with the hands
const EC = [X(0.39, 4.87, 2.16), X(0.67, 0.87, 1.42), X(-0.92, 3.23, 1.46), X(0.42, 2.61, 1.44), X(-0.56, 0.76, 1.44)], lens = (i, o, c, n) => hd(PP[i], EC[i], EYEH[i], o, c, n);
const c1 = [2, -10, 0], c2 = [15, 0, -4], c3 = [1, 10, 0], c4 = [-3, 0, 0], c5 = [1, 0, 0];
const solo = [
  acting(BASEP[0], [[-9, {}], [C7 + 0.05, { chest: c1, head: lens(0, [0, 0, 0], c1), ex: 'calm' }, { d: 0.34 }], [WD('dust', 'sir') - 0.08, { chest: [6, -18, 0], head: lens(0, [9, 0, 0], c1), ex: 'calm' }, { d: 0.26 }], [WD('dust', 'i') + 1.02, { chest: c1, head: lens(0, [0, 0, 2], c1), ex: 'calm' }, { d: 0.3 }], [WD('dust', 'letter') - 0.06, { chest: [2, -6, 0], head: lerp3(lens(0, [0, 0, 0], [2, -6, 0]), hd(P1, MAT, 1.7, [0, 0, 0], [2, -6, 0]), 0.46), L: dustArm(0.6, 0.02), ex: 'sure' }, { d: 0.36 }], [TE('dust') - 0.28, { chest: [2, -8, 0], head: lerp3(lens(0, [0, 0, 0], [2, -8, 0]), hd(P1, MAT, 1.7, [0, 0, 0], [2, -8, 0]), 0.4), L: dustArm(-0.5, 0.05), ex: 'sure' }, { d: 0.22 }], [TE('dust') - 0.02, { chest: c1, head: lens(0, [1, 0, 0], c1), L: dustArm(0, 0), ex: 'calm' }, { d: 0.32 }]]),
  acting(BASEP[1], [[-9, {}], [C8 + 0.05, { chest: c2, head: lens(1, [3, 0, -10], c2, [6, 0, 0]), ex: 'doze' }, { d: 0.36 }], [WD('march', 'page') - 0.1, { chest: c2, head: [16, -4, -9], L: pageH(1), ex: 'doze' }, { d: 0.36 }], [WD('march', 'since') - 0.08, { chest: c2, head: lens(1, [4, 0, -12], c2, [6, 0, 0]), L: pageH(0), ex: 'doze' }, { d: 0.36 }], [TE('march') + 0.0, { chest: [18, 0, -5], head: [10, -6, -14], L: pageH(0), ex: 'closed' }, { d: 0.4 }]]),
  acting(BASEP[2], [[-9, {}], [C9 + 0.05, { chest: c3, head: lens(2, [-3, 0, 0], c3), ex: 'calm' }, { d: 0.36 }], [WD('fire', 'for') - 0.1, { chest: c3, head: lens(2, [-5, 0, 3], c3), ...warm(1), ex: 'grand' }, { d: 0.36 }], [TE('fire') + 0.0, { chest: [4, -10, 0], head: hd(P3, FT, 1.2, [4, 0, 0], [4, -10, 0]), ...warm(0), ex: 'calm' }, { d: 0.42 }]]),
  acting(BASEP[3], [[-9, {}], [C10 + 0.05, { chest: c4, head: lens(3, [4, 0, 0], c4), ex: 'mild' }, { d: 0.36 }], [WD('mark', 'bookmark') - 0.12, { chest: [0, 0, 0], head: [27, 4, 0], L: TAP, ex: 'mild' }, { d: 0.36 }], [WD('mark', 'bookmark') + 0.32, { chest: c4, head: lens(3, [3, 0, 0], c4), ...lapH, ex: 'mild' }, { d: 0.38 }], [WD('mark', 'page') - 0.1, { chest: c4, head: lens(3, [2, 0, 3], c4), ex: 'mild' }, { d: 0.4 }], [WD('mark', 'and') - 0.06, { chest: c4, head: lens(3, [4, 0, -2], c4), ex: 'mild' }, { d: 0.4 }], [TE('mark') - 0.04, { chest: [-4, 0, 0], head: lens(3, [8, 0, 0], [-4, 0, 0]), ex: 'mild' }, { d: 0.36 }]]),
  acting(BASEP[4], [[-9, {}], [C11 + 0.05, { chest: c5, head: lens(4, [1, 0, 0], c5), ...readH(-0.03, 0.03), ex: 'calm' }, { d: 0.36 }], [WD('own', 'own') - 0.08, { chest: c5, head: lens(4, [-1, 0, 4], c5), ...readH(-0.02, 0.04), ex: 'grand' }, { d: 0.34 }], [WD('own', 'somebody') - 0.12, { chest: [3, 9, 0], head: lens(4, [2, 0, -3], [3, 9, 0]), L: { ...readH(-0.03, 0.03).L }, ex: 'sorry' }, { d: 0.36 }], [TE('own') - 0.02, { chest: c5, head: lens(4, [4, 0, -3], c5), ex: 'sorry' }, { d: 0.36 }]]),
];
// all five in one frame. They look up together, once; they look at Watson; and then they are looked at
const HIGH = [-0.2, 4.8, -5.8], NORTH = [-0.3, 3.2, -5.0], WATS = X(0, 0.775, 1.25);
function poseG(n, t) {
  const g = G[n], id = K.idle(g, t), P = { ...BASEP[n] }, B = PP[n]; let ch = [...B.chest], h = [...P.head], ex = P.ex; const nk = B.neck || [0, 0, 0];
  const to = (a, b, w, e, r = 0.16, o = [0, 0, 0]) => { const k = bump(t, a, b, r); if (k <= 0) return; ch = lerp3(ch, [Math.min(ch[0], 4), ch[1] * 0.3, ch[2] * 0.4], k); h = lerp3(h, hd(B, w, EYEH[n], o, ch, nk), k); if (k > 0.4 && e) ex = e; };
  if (inn(t, C6, C7)) to(UP[0], UP[1] + 0.16, NORTH, n === 1 ? 'jolt' : 'jolt', 0.16);
  if (inn(t, L0, L1)) { const w = add3(WATS, [0, 0, 0]); to(L0 - 1, L1 + 1, w, ['squint', 'puzz', 'squint', 'squint', 'puzz'][n], 0.1); }
  if (inn(t, LC, CTA0)) { to(LC - 1, CTA0 + 1, NORTH, ['calm', 'doze', 'calm', 'mild', 'grand'][n], 0.1, [2, 0, 0]); if (n === 2) { P.yaw = 192; Object.assign(P, { L: { w: [0.07, 0.75, 0.3], f: [-0.8, -0.1, 0.5], p: [0, -1, 0], h: SOFT }, R: { w: [-0.08, 0.77, 0.27], f: [0.8, -0.1, 0.5], p: [0, -1, 0], h: SOFT } }); ch = [2, 0, 0]; h = hd({ pos: B.pos, yaw: 192 }, NORTH, EYEH[n], [2, 0, 0], ch); } }
  if (inn(t, E0, E1)) to(E0 - 1, E1 + 1, IT, null, 0.1);
  P.chest = add3(ch, [0, id.sway * 0.6, 0]); P.head = add3(h, id.head.map((v, i) => v * [0.5, 0.22, 0.5][i])); P.ex = ex; return P;
}

// ------------------------------------------------------------------ the librarian
const LP = { pos: [0, DAIS, -1.32], yaw: 0 }, li = (w, o = [0, 0, 0], c = [2, 0, 0]) => hd(LP, w, 1.63, o, c), SHH = { w: [-0.035, 1.435, 0.165], f: [0.13, 1, -0.1], p: [1, -0.1, 0.12], h: POINTY, pole: [-1, -0.9, 0.1] }, DESKL = { w: [0.2, 1.125, 0.36], f: [-0.55, -0.08, 0.83], p: [0, -1, 0], h: SOFT }, DESKR = { w: [-0.2, 1.125, 0.36], f: [0.55, -0.08, 0.83], p: [0, -1, 0], h: SOFT }, BELLW = [0.27, DAIS + DESKY + 0.085, -0.81], TOBELL = (k) => hw(LP, add3(BELLW, [0.0, 0.05 + 0.05 * k, -0.115]), [0, -0.35, 1], [0, -1, -0.3], { c: [0.05, 0.2, 0.3, 0.4], s: 0.2, th: 0.3 }), PEN = { w: [-0.085, 1.135, 0.33], f: [0.35, -0.35, 0.86], p: [0.62, -0.72, 0.1], h: { c: [0.42, 0.55, 0.72, 0.8], s: 0.05, th: 0.62 } };
const EA = [0.1, 2.0, 3.0], EL = [0.12, DAIS + 1.58, 0.34], HP = { pos: [0.98, DAIS, -0.98], yaw: -104 }, W2 = { pos: [-0.66, 0, 1.02] }, EW = [-0.9, 1.62, 2.86]; W2.yaw = yawTo(W2.pos, EW);
const lH = acting({ ...LP, chest: [2, 0, 0], L: DESKL, R: DESKR, head: li(EA) }, [
  [-9, { R: SHH, head: li(EA, [2, 0, 0]), ex: 'calm' }], [WD('quiet', 'please') - 0.06, { R: SHH, head: li(EA, [5, 0, 4]), ex: 'calm' }, { d: 0.3 }], [WD('quiet', 'he') - 0.06, { R: { ...SHH, w: [-0.09, 1.36, 0.25], f: [0.25, 0.92, 0.2], h: SOFT }, head: li([0, 1.0, 0.3], [-6, 0, 0]), ex: 'calm' }, { d: 0.36 }], [WD('quiet', 'dead') + 0.02, { R: DESKR, head: li(EA, [3, 0, -3]), ex: 'calm' }, { d: 0.4 }],
  [CM, { L: TOBELL(1), head: li([...W2.pos.slice(0, 1), 1.5, 1.0]), ex: 'jolt' }, { cut: true }], [BELL - 0.2, { L: TOBELL(1.6), head: li([-0.66, 1.5, 1.0], [2, 0, 0]), ex: 'squint' }, { d: 0.2 }], [BELL - 0.07, { L: TOBELL(-0.1), head: li([-0.66, 1.5, 1.0], [6, 0, 0]), ex: 'squint' }, { d: 0.09 }], [BELL + 0.12, { L: DESKL, R: { ...SHH, w: [-0.12, 1.42, 0.24], f: [0.02, 1, 0.05] }, head: li([-0.66, 1.5, 1.0], [2, 0, 0]), ex: 'squint' }, { d: 0.36 }],
  [CW, { chest: [2, 24, 0], head: li([0.98, 1.77, -0.98], [0, 0, 0], [2, 24, 0]), L: DESKL, R: DESKR, ex: 'calm' }, { cut: true }],
  [CEN, { head: li(EL, [4, 6, 0]), ex: 'calm' }, { cut: true }], [T('ends') - 0.04, { chest: [4, 0, 0], head: li(EL, [1, 0, 0], [4, 0, 0]), ex: 'calm' }, { d: 0.32 }], [WD('ends', 'people') - 0.06, { chest: [5, 0, 0], head: li(EL, [-1, 0, 5], [5, 0, 0]), ex: 'sorry' }, { d: 0.32 }], [WD('ends', 'endings') - 0.1, { chest: [7, 0, 0], head: li(EL, [2, 0, -4], [7, 0, 0]), ex: 'jolt' }, { d: 0.28 }], [TE('ends') - 0.08, { chest: [3, 0, 0], head: li(EL, [4, 0, 0], [3, 0, 0]), ex: 'short' }, { d: 0.32 }],
  [L1, { chest: [8, 0, 0], head: [30, -4, 0], L: { ...DESKL, w: [0.15, 1.125, 0.4] }, R: PEN, ex: 'down' }, { cut: true }], [WD('heard', 'that') - 0.04, { chest: [8, 0, 0], head: [28, -4, 4], L: { ...DESKL, w: [0.15, 1.125, 0.4] }, R: PEN, ex: 'down' }, { d: 0.26 }],
  [CTA0, { chest: [8, 0, 0], head: [28, -4, 0], L: DESKL, R: PEN, ex: 'down' }, { cut: true }], [WD('wrong', 'watson') + 0.12, { chest: [2, 0, 0], head: li([0, 1.6, 1.9], [1, 0, 0]), L: DESKL, R: PEN, ex: 'squint' }, { d: 0.3 }],
  [E1, { chest: [2, 20, 0], head: li([0.98, 1.77, -0.98], [0, 0, 0], [2, 20, 0]), L: DESKL, R: DESKR, ex: 'calm' }, { cut: true }],
]);

// ------------------------------------------------------------------ Holmes and Watson
const EH = [-1.02, DAIS + 1.6, -1.06], DD = K.duo([0, 0, 1.9], 0, { gap: 0.86, dist: 2.62, y: 1.78, ty: 1.36, fov: 46 }), act = K.pitch(DD, { last: 'end', lastEx: 'puzz' }), hg = (e, o) => hd(HP, e, 1.66, o, [12, 0, 0]);
const LEAN = { chest: [12, 0, 0], L: { w: [0.12, 1.13, 0.36], f: [-0.88, -0.03, 0.42], p: [0, -1, 0], h: SOFT }, R: { w: [-0.16, 1.135, 0.33], f: [0.82, -0.02, 0.5], p: [0, -1, 0], h: SOFT } };
const hH = acting({ ...HP, ...LEAN }, [
  [-9, { head: hg([0, 1.72, -1.32], [0, 0, 0]), ex: 'think' }], [CW, { head: hg([0, 1.2, 0.4], [0, 0, 0]), ex: 'think' }, { cut: true }], [T('want') - 0.02, { head: hg([0, 1.74, -1.32], [0, 0, 0]), ex: 'flat' }, { d: 0.3 }], [WD('want', 'kill') - 0.08, { head: hg([0, 1.74, -1.32], [-3, 0, 4]), ex: 'hard' }, { d: 0.3 }],
  ...act.H.filter((k) => k[0] < E0 - 0.05),
  [E1, { head: hg([-0.72, 1.3, 0.775], [0, 0, 0]), ex: 'flat' }, { cut: true }], [WD('page', 'page') - 0.12, { head: hg(EH, [0, 0, 0]), ex: 'flat' }, { d: 0.34 }], [WD('page', 'one') - 0.06, { head: hg(EH, [-2, 0, 4]), ex: 'know' }, { d: 0.26 }],
]);
const WS = { pos: X(0, 0.775), yaw: 180 }, WT = { pos: [ST, PLAT, 2.05], yaw: 0 }, EO = [ST + 0.35, 1.5, 8.6], EB = X(0.3, -1.66, 2.02), ET = X(0.42, -0.78, 1.36), ws = (e, o, c = [3, 0, 0]) => hd(WS, e, 1.2, o, c), wt = (e, o, c = [0, 0, 0]) => hd(WT, e, 1.58, o, c), w2 = (o, c = [1, 0, 0]) => hd(W2, EW, 1.58, o, c);
const FOLD = { L: { w: [0.075, 0.82, 0.4], f: [-0.86, -0.02, 0.44], p: [0, -1, 0.1], h: SOFT }, R: { w: [-0.085, 0.83, 0.385], f: [0.86, 0.0, 0.46], p: [0, -1, 0.1], h: SOFT } }, TOME = { L: { w: [0.33, 0.845, 0.4], f: [-0.72, 0.66, 0.2], p: [-0.3, 0.3, -0.88], h: FLATH }, R: { w: [-0.33, 0.845, 0.4], f: [0.72, 0.66, 0.2], p: [0.3, 0.3, -0.88], h: FLATH } }, HEM = (y) => ({ L: { w: [0.135, y, 0.21], f: [-0.12, -1, 0.12], p: [-0.25, 0.1, -1], h: GRIP }, R: { w: [-0.135, y, 0.21], f: [0.12, -1, 0.12], p: [0.25, 0.1, -1], h: GRIP } }), FISTS = (y, z) => ({ L: { w: [0.3, y, z], f: [0.05, -1, 0.1], p: [-1, 0, 0.1], h: FIST, pole: [0.6, 0, -1] }, R: { w: [-0.3, y, z], f: [-0.05, -1, 0.1], p: [1, 0, 0.1], h: FIST, pole: [-0.6, 0, -1] } }), WIDE = { L: { w: [0.45, 1.27, 0.17], f: [0.84, 0.36, 0.4], p: [-0.2, 0.75, 0.62], h: PAPER }, R: { w: [-0.45, 1.27, 0.17], f: [-0.84, 0.36, 0.4], p: [0.2, 0.75, 0.62], h: PAPER } };
const BURST = { R: { w: [-0.1, 1.535, 0.222], f: [0.92, 0.3, 0.02], p: [0.02, 0.06, -1], h: { c: [0.16, 0.18, 0.2, 0.24], s: 0.05, th: 0.2 }, pole: [-1.3, -0.5, 0.2] }, L: { w: [0.2, 1.13, 0.27], f: [-0.3, -0.35, 0.88], p: [-0.2, -0.95, -0.2], h: SOFT } };
const wH = acting({ ...WS, ...sit, chest: [3, 0, 0] }, [
  [-9, { ...W2, ...STAND, ex: 'calm' }], [CM, { ...W2, ...STAND, chest: [-1, 0, 0], head: w2([0, 0, 0], [-1, 0, 0]), R: arm('hang', 'R'), L: arm('hang', 'L'), ex: 'eager' }, { cut: true }], [CM + 0.02, { ...W2, ...STAND, chest: [-3, 0, 0], head: w2([-3, 0, 0], [-3, 0, 0]), R: arm('up', 'R', { w: [-0.25, 1.36, 0.27] }), L: arm('hang', 'L'), ex: 'grand' }, { d: 0.38 }], [BELL + 0.06, { ...W2, ...STAND, chest: [2, 0, 0], head: w2([2, 26, 0], [2, 0, 0]), R: arm('up', 'R', { w: [-0.24, 1.32, 0.26] }), L: arm('hang', 'L'), ex: 'jolt' }, { d: 0.22 }], [BELL + 0.36, { ...W2, ...STAND, chest: [3, 0, 0], head: w2([6, 0, 0], [3, 0, 0]), R: arm('up', 'R', { w: [-0.19, 1.2, 0.24], h: SOFT }), L: arm('hang', 'L'), ex: 'guilty' }, { d: 0.34 }],
  [CS, { ...W2, ...STAND, chest: [7, 0, 0], head: w2([5, 0, 0], [7, 0, 0]), R: arm('mouth', 'R', { w: [-0.115, 1.42, 0.2], f: [0.3, 0.92, 0.1], p: [0.85, 0, -0.5] }), L: arm('hang', 'L'), ex: 'guilty' }, { cut: true }], [T('small') - 0.06, { ...W2, ...STAND, chest: [9, 0, 0], head: w2([2, 0, 3], [9, 0, 0]), R: arm('mouth', 'R', { w: [-0.115, 1.42, 0.22], f: [0.3, 0.92, 0.1], p: [0.85, 0, -0.5] }), L: arm('hang', 'L'), ex: 'sorry' }, { d: 0.26 }], [TE('small') - 0.1, { ...W2, ...STAND, chest: [6, 0, 0], head: w2([6, 14, 0], [6, 0, 0]), R: { w: [-0.085, 1.23, 0.215], f: [0.62, 0.74, 0.05], p: [0.25, 0.1, -1], h: SOFT }, L: arm('hang', 'L'), ex: 'short' }, { d: 0.36 }],
  [W0, { chest: [4, 0, 0], head: ws(ET, [5, 0, 0], [4, 0, 0]), ...BURST, ex: 'jolt' }, { cut: true }], [W0 + 0.05, { chest: [-2, 0, 0], head: ws(ET, [0, 0, 5], [-2, 0, 0]), ...BURST, ex: 'jolt' }, { d: 0.22 }],
  [X0, { ...WT, ...STAND, chest: [3, 0, 0], head: wt(EO, [9, 0, 0], [3, 0, 0]), ...HEM(1.0), ex: 'puff' }, { cut: true }], [X0 + 0.02, { ...WT, ...STAND, chest: [0, 0, 0], head: wt(EO, [5, 0, 0], [0, 0, 0]), ...HEM(0.915), ex: 'puff' }, { d: 0.22 }], [WD('duch', 'it') - 0.4, { ...WT, ...STAND, chest: [-8, 0, 0], head: wt(EO, [-2, 0, 0], [-8, 0, 0]), ...FISTS(1.0, 0.0), ex: 'puff' }, { d: 0.26 }], [WD('duch', 'it') - 0.1, { ...WT, ...STAND, chest: [9, 0, 0], head: wt(EO, [-6, 0, 0], [9, 0, 0]), ...FISTS(0.96, -0.12), ex: 'angry' }, { d: 0.2 }], [WD('duch', 'duchess') - 0.12, { ...WT, ...STAND, chest: [6, 0, 0], head: wt(EO, [-11, 0, 0], [6, 0, 0]), ...WIDE, ex: 'angry' }, { d: 0.24 }],
  [X1, { ...WT, ...STAND, chest: [2, 0, 0], head: wt(EO, [-4, 0, 0], [2, 0, 0]), L: arm('hang', 'L'), R: arm('hang', 'R'), ex: 'warm' }, { cut: true }], [WIN2 + 0.06, { ...WT, ...STAND, chest: [2, 0, 0], head: [2, 22, 0], L: arm('hang', 'L'), R: arm('hang', 'R'), ex: 'jolt' }, { d: 0.26 }],
  [L0, { chest: [1, 0, 0], head: ws(EB, [1, 0, 0], [1, 0, 0]), ...FOLD, ex: 'calm' }, { cut: true }], [L0 + 0.35, { chest: [1, 0, 0], head: ws(EB, [-2, 0, 0], [1, 0, 0]), ...FOLD, ex: 'warm' }, { d: 0.36 }], [L0 + 0.86, { chest: [1, 0, 0], head: ws(EB, [3, 0, 0], [1, 0, 0]), ...FOLD, ex: 'short' }, { d: 0.3 }],
  ...act.W.filter((k) => k[0] < E0 - 0.05).map(([t, q, o]) => [t, { ...STAND, ...q }, o]),
  [E0, { chest: [2, 0, 0], head: [22, 0, 0], ...TOME, ex: 'puzz' }, { cut: true }], [T('end') - 0.03, { chest: [1, 0, 0], head: ws(X(0.9, -1.0, 1.55), [0, 0, 0], [1, 0, 0]), ...TOME, ex: 'puzz' }, { d: 0.3 }], [WD('end', 'end') - 0.1, { chest: [3, 0, 0], head: ws(X(0.9, -1.0, 1.55), [-3, 0, 5], [3, 0, 0]), ...TOME, ex: 'eager' }, { d: 0.3 }], [TE('end') - 0.02, { chest: [3, 0, 0], head: [20, 0, 0], ...TOME, ex: 'puzz' }, { d: 0.3 }],
]);
// up from the table without a sound; and out, on his toes
const WALK = (t) => { const u = clamp((t - W1) / 0.9), d = 1.7 * u, z = 7.12 + d, ph = d / 0.47 * Math.PI, w = walkParts(ph, 'tiptoe'); return { pos: X(-0.36 * ez(d, 0.1, 0.8) * 1, z), yaw: 0, pitch: 0, roll: 0, neck: [0, 0, 0], ...w, seat: undefined, chest: [8, w.chest[1], 0], head: [2, 0, 0], R: { ...BURST.R, pole: [-0.3, -1, 0.35] }, L: ((k) => ({ w: lerp3([0.37, 0.98, 0.06], [0.2, 1.16, 0.42], k), f: nrm(lerp3([0.75, -0.15, 0.5], [0, 0.75, 0.6], k)), p: nrm(lerp3([0.1, -1, 0], [0, -0.4, 0.9], k)), h: PAPER }))(ez(t, W1 + 0.22, W1 + 0.5)), ex: 'jolt' }; };
const RISE = (P, t) => { const k = ez(t, W0 + 0.2, W1 + 0.12); return { ...P, seat: undefined, lift: lerp(-0.355, 0, k), hipL: lerp3([-86, 6, 0], [0, 0, 2], k), hipR: lerp3([-86, -6, 0], [0, 0, -2], k), kneeL: 88 * (1 - k), kneeR: 88 * (1 - k), pos: add3(P.pos, [0, 0, 0.16 * k]), chest: add3(P.chest, [14 * Math.sin(Math.PI * k), 0, 0]), L: { ...P.L, w: add3(P.L.w, [0, lerp(-0.355, 0, k), 0]) }, R: { ...P.R, w: add3(P.R.w, [0, lerp(-0.375, 0, k), lerp(-0.017, 0, k)]) } }; };

// the dead man. He will not be finishing it
const DEAD = { pos: [0, 0, 0.8], yaw: 180, pitch: 0, roll: 0, lift: 0, ...sit, chest: [44, 0, 0], neck: [30, 0, 0], head: [16, 0, 0], L: { w: [0.235, 0.44, 0.2], f: [0, -1, 0.05], p: [-1, 0, 0], h: SOFT, pole: [0.4, 0, -1] }, R: { w: [-0.235, 0.44, 0.2], f: [0, -1, 0.05], p: [1, 0, 0], h: SOFT, pole: [-0.4, 0, -1] }, ex: 'closed' };

// ------------------------------------------------------------------ pigeons
const BP = [[-0.95, PLAT, 2.45, 30], [-0.62, PLAT, 2.62, -140], [0.78, PLAT, 2.5, -30], [1.0, PLAT, 2.2, 100], [-0.8, PLAT - 0.16, 3.0, 60], [0.72, PLAT - 0.16, 3.02, 200], [0.86, PLAT - 0.32, 3.34, 20], [-0.9, PLAT - 0.32, 3.34, -70], [0.12, PLAT - 0.48, 3.7, 120]];
function birds(t) {
  BIRDS.forEach((b, i) => { const [x, y, z, ry] = BP[i], h1 = (i * 0.618) % 1, h2 = (i * 0.377 + 0.2) % 1, t0 = FLY + 0.05 * h1 + 0.09 * h2, s = t - t0; if (s < 0) { b.g.position.set(x, y, z); b.g.rotation.set(0, ry * D2R, 0); const p = Math.sin(t * (2.1 + h1) + i * 2.3); b.stand(p > 0.55 && i % 3 !== 1 ? ez(p, 0.55, 0.8) : 0, 0.6 * Math.sin(t * 0.9 + i)); return; } const dir = Math.atan2(x + (h1 - 0.5) * 1.2, 1.4) + (h2 - 0.5) * 0.7, v = 3.1 + 1.4 * h2, k = 1 - Math.exp(-s * 4), run = v * (s - (1 - Math.exp(-s * 4)) / 4), up = 2.4 * s * (0.7 + 0.5 * h1) * k; b.g.position.set(x + Math.sin(dir) * run, y + up, z + Math.cos(dir) * run); b.g.rotation.set(0, lerp(ry * D2R, dir, ez(s, 0, 0.18)), 0.15 * Math.sin(s * 5 + i)); b.fly(0.25 + 0.95 * Math.sin(s * 2 * Math.PI * 7.4 + i * 1.7), -0.5 + 0.35 * ez(s, 0.1, 0.6)); });
}

// ------------------------------------------------------------------ pose(t)
const place = (o, c, rot = [0, 0, 0], order) => { o.position.set(...c); o.rotation.set(rot[0], rot[1], rot[2], order || 'XYZ'); }, show = (c, v) => { c.root.visible = v; return v; }, UPV = new THREE.Vector3(0, 1, 0);
const outside = (t) => inn(t, X0, L0), south = (t) => inn(t, C6, X0) || inn(t, L0, L1) || inn(t, LC, CTA0) || inn(t, E0, E1);
function pose(t0) {
  const t = U(t0), o = outside(t), s = south(t), solo_ = SOLO.findIndex((a, i) => i < 5 && inn(t, a, SOLO[i + 1])), five = inn(t, C6, C7) || inn(t, W0, X0) || inn(t, L0, L1) || inn(t, LC, CTA0) || inn(t, E0, E1), n = !o && !s, duo = inn(t, CTA0, E0), walk = inn(t, W1, X0), top = inn(t, C6, C7) || inn(t, LC, CTA0);
  Object.assign(PRESETS.case, o ? OUTSIDE : INSIDE); LIB.R.visible = !o; LIB.north.visible = n; LIB.east.visible = n; LIB.nave.visible = s; LIB.table.visible = !o && solo_ < 0; LIB.desk.visible = n; OUT.g.visible = o; if (!o) { LIB.fire.at(t); }
  // the two of them
  if (show(HO, inn(t, CW, CEN) || duo || inn(t, E1, TAIL))) K.play(HO, t, hH(t));
  if (show(WA, inn(t, CM, CW) || inn(t, W0, L1) || duo || inn(t, E0, E1))) { const P = walk ? WALK(t) : inn(t, W0, W1) ? RISE(wH(t), t) : wH(t), o_ = walk ? { still: true } : {}; K.play(WA, t, P, o_); if (inn(t, W0, X0)) { WA.root.updateMatrixWorld(true); K.play(WA, t, { ...P, R: { ...P.R, w: toLocal(P.pos, P.yaw, wpos(WA.parts.headJ, [-0.052, -0.036, 0.205])) } }, o_); } } // his hand stays where it is needed
  if (show(LI, n)) K.play(LI, t, lH(t)); LIB.bell.press(bump(t, BELL - 0.02, BELL + 0.16, 0.05));
  const vic = !o && solo_ < 0; if (show(VI, vic)) K.play(VI, t, DEAD, { still: true, mute: true }); CHV.visible = vic; CHW.visible = !o && solo_ < 0 && s; KNIFE.visible = true;
  { const q = Math.max(...[-0.05, -0.02, 0.01, 0.04, 0.07].map((d) => K.venv('watson', t + d))), on = inn(t, X0, X1); ROAR(on ? clamp(ez(t, WD('duch', 'it') - 0.06, WD('duch', 'it') + 0.06) * (0.3 + 0.7 * q) * (1 - 0.75 * ez(t, 28.52, 28.62))) : 0); }
  // the five
  G.forEach((g, i) => { if (show(g, five || solo_ === i)) K.play(g, t, solo_ === i ? solo[i](t) : poseG(i, t)); });
  // things that are being held
  LIB.onSlope(); LIB.folio.scale.setScalar(1); if (inn(t, E0, E1)) { place(LIB.folio, X(0, 0.365, 0.94), [60 * D2R, 0, 0]); LIB.folio.scale.setScalar(0.8); }
  DUST.visible = s && G[0].root.visible; if (DUST.visible) { G[0].root.updateMatrixWorld(true); const h = wpos(G[0].parts.armL.hand, [0, -0.055, 0]), d = nrm(sub3(add3(MAT, [0.05, -0.02, 0.0]), h)); DUST.position.set(...h); DUST.quaternion.setFromUnitVectors(UPV, new THREE.Vector3(...d)); }
  const ju = toWorld(P4.pos, P4.yaw, [0, 0.735, 0.285]); place(RD.lap, ju, [0.62, P4.yaw * D2R, 0], 'YXZ'); RD.stool.rotation.y = (inn(t, LC, CTA0) ? 192 : 160) * D2R; RD.stool.position.set(NX + 0.62, 0, 4.25);
  { const g = G[4]; if (g.root.visible) { g.root.updateMatrixWorld(true); const a = wpos(g.parts.armL.hand, [0, -0.05, 0]), b = wpos(g.parts.armR.hand, [0, -0.05, 0]), m = lerp3(a, b, 0.5); place(RD.mine, add3(m, [0, 0.055, 0]), [-0.2, P5.yaw * D2R, 0], 'YXZ'); } RD.mine.visible = g.root.visible; }
  // the doors, and what is out there
  const op = inn(t, W1, X0) ? ez(t, W1 + 0.44, W1 + 0.92) : 0; OUT.leaf(o ? 1 - ez(t, X0 - 0.12, SHUT) : 0); LIB.doors[0].rotation.y = -1.25 * op; LIB.doors[1].rotation.y = 0; LIB.out.visible = op > 0.001;
  if (o) { birds(t); LIT1(1); LIT2(ez(t, WIN2, WIN2 + 0.07)); OUT.face.visible = t < X1; OUT.far.visible = t >= X1; }
  void top;
}

// ------------------------------------------------------------------ the camera
const keyOf = (c, a = -42, e = 36) => { const y = Math.atan2(c.eye[0] - c.look[0], c.eye[2] - c.look[2]) + a * D2R, h = Math.cos(e * D2R); return [Math.sin(y) * h, Math.sin(e * D2R), Math.cos(y) * h]; }, cam = (eye, tgt, fov, ap, a, e, o = {}) => { const c = look(eye, tgt, fov, ap); return { ...c, lit: { sun: keyOf(c, a, e), ...o } }; };
const A = cam(EA, [0.02, 1.2, 0], 43, 0.02, -48, 46, { focus: [0, 1, 0], shadow: 3 }), SM = cam(EW, [-0.6, 1.5, 1.0], 42, 0.1, 40, 36), SS = cam([-0.9, 1.6, 3.0], [-0.58, 1.44, 1.0], 42, 0.1, 40, 36), SH = cam(EH, [0.92, DAIS + 1.5, -1.02], 40.5, 0.12, 40, 36), SL = cam(EL, [0, DAIS + 1.46, -1.32], 43, 0.08, -42, 36), SU = cam(HIGH, X(0.05, 3.9, 1.28), 21.5, 0.0, 40, 50, { shadow: 4 });
const at5 = [X(-0.84, MZ, 2.16), X(-0.62, 2.13, 1.06), X(0.64, 4.13, 1.08), X(-0.78, 3.98, 0.99), X(0.62, 2.13, 1.06)], SO = EC.map((e, i) => cam(e, at5[i], 42, 0.07, -42, 36));
const SW = cam(ET, X(0.02, 0.8, 1.24), 44, 0.1, 42, 36), SN = cam(X(0.12, -0.7, 1.8), X(0, 6, 1.75), 56, 0.0, 40, 50, { focus: X(0, 5, 1), shadow: 4.5 }), SX = cam(EO, [ST, 2.02, 2.0], 35, 0.03, -38, 34, { focus: [ST, 1.6, 2], shadow: 4 }), SR = cam([ST + 0.78, 2.9, -0.25], [ST - 0.02, 3.05, 6], 47, 0.03, 40, 44, { focus: [ST, 1.6, 2.4], shadow: 4 }), SB = cam(EB, X(0.12, 0.8, 1.27), 47, 0.05, 42, 38), SG = cam([0.14, DAIS + 1.66, 0.4], [0, DAIS + 1.4, -1.32], 43, 0.08, -42, 36), SC = cam(HIGH, X(0.02, 3.4, 1.07), 24, 0.0, 40, 50, { shadow: 4 }), SE = cam(X(0.5, -1.62, 2.1), X(0.165, 0.72, 1.0), 44.5, 0.1, 42, 40), S9 = cam(EH, [0.92, DAIS + 1.5, -1.02], 40.5, 0.12, 40, 36), DU = { ...DD.cam, lit: { sun: keyOf(DD.cam, -42, 36) } };
const shots = [[0, A, nudge(A, 0.04)], [CM, SM, nudge(SM, 0.03)], [CS, SS, nudge(SS, 0.04)], [CW, SH, nudge(SH, 0.04)], [CEN, SL, nudge(SL, 0.06)], [C6, SU, nudge(SU, 0.01)], ...SO.map((s, i) => [SOLO[i], s, nudge(s, 0.06)]), [W0, SW, nudge(SW, 0.03)], [W1, SN, nudge(SN, 0.01)], [X0, SX, nudge(SX, 0.05)], [X1, SR, nudge(SR, 0.01)], [L0, SB, nudge(SB, 0.03)], [L1, SG, nudge(SG, 0.04)], [LC, SC, nudge(SC, 0.012)], [CTA0, DU, nudge(DU, 0.05)], [E0, SE, nudge(SE, 0.05)], [E1, S9, nudge(S9, 0.04)], [TAIL, A, A]];

// ------------------------------------------------------------------ the light: green lamps, one fire, a moon
let COVER = false;
function light(t0, cs, prac) {
  const t = U(t0), f = LIB.fire.k(t), solo_ = SOLO.findIndex((a, i) => i < 5 && inn(t, a, SOLO[i + 1]));
  if (outside(t)) { if (t < X1) { for (const q of [-1, 1]) prac.put([ST + q * 1.3, PLAT + 2.1, 0.75], '#ffbe6e', 1.5, 4.2, 1.2); prac.put([ST + 0.8, 2.75, 3.7], '#ffd2a0', 1.7, 3.6, 1.1); } else { prac.put([ST - 1.3, PLAT + 2.2, 0.9], '#ffbe6e', 1.4, 4, 1.2); prac.put([ST + 1.3, PLAT + 2.2, 0.9], '#ffbe6e', 1.4, 4, 1.2); prac.put([ST - 0.4, 3.3, 3.0], '#ffe0b4', 1.5, 5, 1.0); prac.put([ST - 1.9, 2.7, 12.0], '#ffbe6e', 1.8, 6, 1.0); prac.put([ST + 5.2, 2.7, 12.0], '#ffbe6e', 1.8, 6, 1.0); } return; }
  if (south(t)) {
    prac.put(X(1.02, FIRE + 0.1, 0.62), '#ff8a3c', 1.6 * f, 3.4, 1.15); prac.put(X(-0.98, 4.3, 1.36), '#ffc27a', 0.95, 2.6, 1.2); prac.put(X(-0.74, 1.6, 1.34), '#ffd08c', 0.72, 2.2, 1.2); prac.put(X(0.74, 1.6, 1.34), '#ffd08c', 0.62, 2.2, 1.2); prac.put(X(-0.4, MZ - 0.5, 2.9), '#ffc888', 1.1, 3.0, 1.2); prac.put(X(0, 7.6, 4.4), '#8fb4f4', 1.3, 4.5, 1.1); if (inn(t, W1, X0)) prac.put(X(0.15, 6.9, 2.5), '#ffdcae', 1.6, 2.7, 1.0); else if (solo_ < 0) prac.put(X(0.3, -0.1, 1.5), '#ffcf98', 0.45, 2.4, 1.2); return;
  }
  prac.put([0, 2.7, -3.6], '#8fb4f4', 1.7, 4.4, 1.1); prac.put([-0.7, 1.12, -0.1], '#ffd08c', 0.5, 1.9, 1.2); prac.put([0.7, 1.12, -0.1], '#ffd08c', 0.5, 1.9, 1.2); prac.put([-0.36, DAIS + 1.42, -0.62], '#ffcf98', 0.72, 1.8, 1.2); prac.put([-2.2, 2.2, -3.6], '#ffc27a', 0.9, 3.2, 1.2); prac.put([2.3, 2.2, -3.4], '#ffc27a', 0.9, 3.2, 1.2); if (COVER) prac.put([0.16, DAIS + 1.7, -0.5], '#ffdcae', 0.62, 1.5, 1.2); if (inn(t, CTA0, E0)) prac.put([0.2, 2.4, 3.2], '#ffd9a8', 0.8, 3.4, 1.2); else prac.put([0.15, 2.1, 1.6], '#ffd9a8', 0.55, 2.6, 1.2);
}

await K.finish({
  pose, shots, light, noFace: (c) => c === VI, tail: TAIL, movers: [DUST, LIB.folio, RD.mine], jumps: [], rim: [[0.2, 0.6, -0.8], '#9fc0ff', 0.7],
  grade: (t, G0) => (outside(U(t)) ? { expo: G0.expo * 1.1, sat: 0.9 } : { expo: G0.expo * 1.12, sat: 0.94 }),
  hot: /^(quiet|dead|murder|kill|endings|dusting|march|fire|reading|heard|lying|number|sherlock|watson|end)$/, proper: { duchess: 'Duchess', march: 'March', m: 'M' },
  spk: { librarian: ['THE LIBRARIAN', '#c9c3b4'], butler: ['THE BUTLER', '#b9c2cf'], student: ['THE STUDENT', '#a9c79a'], duchess: ['THE DUCHESS', '#d9a9c0'], judge: ['THE JUDGE', '#cbb28a'], novelist: ['THE NOVELIST', '#c3a9dd'] },
  hooks: [[-1, CM - 0.02, ['The killer is', 'still reading.'], '#e2493c', 'reading.', 0.066, 96]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'STUDENT', 'DUCHESS', 'JUDGE', 'NOVELIST'][i], at: [[0, 0.3, 0.14], [0.02, 0.28, 0.16], [0, 0.385, 0.14], [0, 0.4, 0.16], [-0.13, 0.35, 0.1]][i] })),
  numbers: [[LC, CTA0, { delay: 0.1, step: 0.06, r: 38 }]], count: [C0, C1], countAt: [0.33, 0.2],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.22 },
  thumb: { t: 1.2, cam: cam(EA, [0.02, 1.338, 0], 39.5, 0.02, -48, 46, { focus: [0, 1, 0], shadow: 3 }), words: [['Shh.', 0.115, 200, '#f4ecdc'], ['Who did it?', 0.925, 132, '#e2493c']], before() { COVER = true; }, after() { COVER = false; } },
  cues: { CM, BELL, CS, CW, CEN, C6, UP, SOLO, W0, W1, X0, X1, L0, L1, LC, CTA0, E0, E1, TAIL, C0, SHUT, FLY, WIN2, TAP: WD('mark', 'bookmark') + 0.06, PAGE: WD('march', 'page') },
});
