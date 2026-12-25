// THE ONLY WITNESS, case 15: THE DEAD LANGUAGE. A word is printed in the wrong colour: say the colour, not the word. Nobody can do it quickly if he
// can read the word. A professor is dead under his own blackboard, five people swear that they cannot read what he wrote on it, and Holmes, who
// is very calm about it, has another pack of cards.
// The game: who did it? You take the test before they do. After that five people take it, one after the other, and every one of them gets the same
// picture: same size, same place, same light, same card, same hand. The film times nobody, translates nothing and looks at nobody twice.
import { boot, THREE, clamp, lerp, ez, ease, add3, sub3, lerp3, nrm, bump, D2R, wpos, toLocal, yawTo, gaze, look, nudge, arm, pointAt, acting, bare, gloves, PRESETS, EASY, PAPER, SOFT, GRIP, FISTY, AT_YOU } from '../witness/engine.js';
import { CW, CH, buildCard, buildPack, wandering, boxerGown, bandage, updo, ballGown, lorgnette, chain, kitchenDress, spoon, clerical, academic, mane, chalkStick } from './lib/cards.js';
import { WALL, SEAT, DESK, DTOP, LEDGE, TAIL_END, seatAt, ledAt, ledY, buildStage, buildBenches, buildSpot } from './lib/theatre.js';
import { PLACE, buildCellar, buildRing, buildOpera, buildKitchen, buildTower, bellRope } from './lib/places.js';
import { dressLady, pearls } from '../s7e1/lib/hall.js';
import { shoes, combed } from '../s7e6/lib/hotel.js';
import { buildKnife, buildCandle } from '../s7e13/lib/seance.js';
import { cloud } from '../s7e9/lib/house.js';

const K = await boot({ preset: { fog: '#0c0908', fogN: 9, fogF: 32, hemiI: 0.34 } });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ when things happen
const C2 = 4.05, C3 = 6.3, C4 = 8.15, C5 = 10.9, C6 = 12.55, C7 = 15.3, C8 = 17.9, C9 = 20.2, CT = [21.29, 22.76, 25.03, 27.37, 29.01], CQ = 30.8, LC = TE('sowho') + 0.16, CTA0 = T('comment') - 0.13, E0 = 41.55, E1 = 43.92, TAIL = TE('oncemore') + 0.2;
const C0 = LC + 0.06, C1 = C0 + 5, U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b, FLIP = [-9, 2.45, 2.98, 3.51], UP = [21.4, 22.96, 25.23, 27.57, 29.21], TAPS = [20.36, 20.62], LAMP = [6.46, 7.12];
const one_ = (t) => (t < CT[0] || t >= CQ ? -1 : t < CT[1] ? 0 : t < CT[2] ? 1 : t < CT[3] ? 2 : t < CT[4] ? 3 : 4), stage_ = (t) => t < C2 || inn(t, C3, C6) || inn(t, C7, C8) || inn(t, C9, CT[0]) || inn(t, CTA0, E0) || t >= E1, bench_ = (t) => one_(t) < 0 && !stage_(t), lampK = (t) => (t >= CTA0 && t < E0 ? 1 : t < C9 ? ease.cubicInOut(clamp((t - LAMP[0]) / (LAMP[1] - LAMP[0]))) : 0);
const turn = (t, up, from) => (t >= up ? 0 : from * Math.cos(clamp((t - up + 0.14) / 0.14) * Math.PI / 2));         // how far a card still has to go: it is up at `up`, on the dot

// ------------------------------------------------------------------ places and things
const SIT = [[2, 0.52], [3, 0.26], [2, 0], [3, -0.26], [2, -0.52]], WX = -0.2, STAGE = buildStage(scene), BENCH = buildBenches(scene, [...SIT, [0, WX]]), SPOT = buildSpot(scene), CEL_ = buildCellar(scene), RNG_ = buildRing(scene), OPE_ = buildOpera(scene), KIT_ = buildKitchen(scene), TOW_ = buildTower(scene), PL = [CEL_, RNG_, OPE_, KIT_, TOW_];
const ENG = [['GREEN', 'red'], ['BLUE', 'yellow'], ['YELLOW', 'blue'], ['RED', 'green']].map(([w, i]) => buildCard(scene, w, i)), LAT = [['RUBER', 'blue'], ['FLAVUS', 'green'], ['VIRIDIS', 'red'], ['CAERULEUS', 'yellow'], ['VIRIDIS', 'blue']].map(([w, i]) => buildCard(scene, w, i)), PACK = buildPack(scene), CANDLE = buildCandle(scene), LOR = lorgnette(scene), CHAIN = chain(scene), SPOON = spoon(scene), ROPE = bellRope(scene), STEAM = cloud(scene, 7, '#fff2de');

// ------------------------------------------------------------------ everybody
const HO = wandering(K.holmes(), 17, 5), WA = wandering(K.watson());
const VI = K.person({ name: 'professor', h: 0.99, belly: 1.05, skin: '#c4b2a2', hair: '#dcd8ce', hairStyle: 'short', style: 'suit', suit: { cut: 'lounge', lapel: '#3f2c1f', vest: '#5a4029', square: false }, tie: '#3a1d22', top: '#4d3625', pants: '#3d2b1e', browColor: '#c9c5ba', years: { age: 1.25, lines: true } }); mane(VI); academic(VI); bare(VI, '#c4b2a2', 1.14); buildKnife(VI.parts.chest, [0.045, 0.33, 0.128], [1.32, 0, -0.16]).scale.setScalar(1.25); const CHALK = chalkStick(VI.parts.armR.hand); CHALK.position.set(0.004, -0.112, 0.01); CHALK.rotation.set(0.5, 0, 0.5); shoes(VI, { col: '#1d130d' });
const HS = [1.05, 1.05, 1.04, 0.94, 1.0], SK = ['#dcb498', '#cf9b7a', '#e3bfa6', '#dda98a', '#d9b49a'];
const G = [
  K.person({ name: 'butler', h: HS[0], belly: 0.88, skin: SK[0], hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } }),
  K.person({ name: 'boxer', h: HS[1], belly: 1.04, skin: SK[1], hair: '#1e1713', hairStyle: 'short', style: 'shirt', top: '#1d3b2c', pants: '#17201b', browColor: '#1e1713', years: { age: 0.75, stubble: 0.3 } }),
  K.person({ name: 'countess', h: HS[2], belly: 0.88, skin: SK[2], hair: '#b4b3b8', hairStyle: 'short', top: '#15131b', pants: '#15131b', lipstick: true, browColor: '#8b888a', years: { age: 0.95 } }),
  K.person({ name: 'cook', h: HS[3], belly: 1.42, skin: SK[3], hair: '#6a5a4c', hairStyle: 'bun', top: '#6b6f7a', pants: '#6b6f7a', browColor: '#6a5a4c', years: { age: 0.95, lines: true } }),
  K.person({ name: 'vicar', h: HS[4], belly: 0.84, skin: SK[4], hair: '#bdb9ae', hairStyle: 'short', style: 'suit', suit: { cut: 'lounge', lapel: '#0f0f14', shirt: '#17171c', vest: '#131318', square: false, open: true }, top: '#19191f', pants: '#15151a', browColor: '#a5a198', years: { age: 1.2, lines: true } }),
];
gloves(G[0], '#e6e1d5', 1.16); bare(G[1], SK[1], 1.26); bandage(G[1]); boxerGown(G[1], '#1d3b2c', '#c9c3b4', SK[1]); bare(G[2], SK[2], 1.08); ballGown(G[2], '#15131b', SK[2]); updo(G[2]); pearls(G[2], '#f1ecdf'); bare(G[3], SK[3], 1.16); const APRON = dressLady(G[3], '#6b6f7a'); APRON.scale.set(1.34, 1, 1.3); kitchenDress(G[3], APRON, SK[3]); bare(G[4], SK[4], 1.12); clerical(G[4]); combed(G[4], '#bdb9ae'); for (const n of [0, 4]) shoes(G[n], { col: '#0d0d11' });
for (const c of [...G, WA]) { wandering(c); c.exprs.read = { ...c.exprs.calm, eye: [4.1, 3.2], gaze: [0, -5] }; } for (const e of ['eager', 'puzz', 'hurt', 'squint']) WA.exprs[e + '_'] = { ...WA.exprs[e], sweat: true }; HO.exprs.over = { ...HO.exprs.flat, eye: [4.1, 4.5] }; WA.exprs.expert = { ...WA.exprs.grand, eye: [4.2, 3.3], brow: [21, 1.5, 21, 1.5] };
const REST_ = []; HO.root.traverse((o) => { if (!o.isMesh) return; let q = o; while (q && q !== HO.parts.armR.shoulder) q = q.parent; if (!q) REST_.push([o, o.visible]); }); const armOnly = (k) => REST_.forEach(([o, v]) => { o.visible = v && !k; });

// ------------------------------------------------------------------ hands in the world, seen by somebody standing at pos and turned to yaw
const dir = (Y, v) => toLocal([0, 0, 0], Y, v), at = (P, Y, w, f, p, h = SOFT, pole) => ({ w: toLocal(P, Y, w), f: dir(Y, nrm(f)), p: dir(Y, nrm(p)), h, pole }), DN = [0, -1, 0], FLATH = { c: [0.1, 0.12, 0.14, 0.18], s: 0.24, th: 0.1 }, PINCH = (th = 0.62) => ({ c: [-0.03, -0.03, -0.02, 0], s: 0.16, th }), g_ = (P, Y, w, e, lean = 0, r = 0) => add3(gaze(P, Y, w, e, r), [-lean, 0, 0]);
const rotX = (v, a) => { const c = Math.cos(a * D2R), s = Math.sin(a * D2R); return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c]; };

// ------------------------------------------------------------------ Holmes
const HD = [DESK[0] + 0.05, 0, -0.95], CARD1 = [HD[0], 1.3075, HD[2] + 0.33], PZ = -0.36, camA = [HD[0], 1.53, 0.86], cam9 = [HD[0], 1.42, 1.2], HB = [0.5, 0, -1.92], cam3 = [0.84, 1.6, 1.5], HC = [1.24, 0, -1.55], HCY = -24, cam4 = [0.88, 1.5, 1.05], WC = [0.5, 0, -1.72], WCY = 16, HE = [1.0, 0, -1.95], WE_ = [0.4, 0, -1.95], cam5 = [1.2, 1.12, 2.15], PRO = [2.07, 0.86, -2.2], HF = [0.5, 0, -1.7], cam6 = [0.3, 1.6, -3.2], HG = [1.3, 0, -1.72], WG = [0.86, 0, -1.4], cam7 = [0.9, 1.5, 1.34], HQ = [0, 0, -0.72], camQ = [0.02, 1.2, -2.34];
const DD = K.duo([HD[0] + 0.12, 0, -1.35], 0, { gap: 0.76, dist: 2.7, y: 1.62, ty: 1.34, fov: 46 }), act = K.pitch(DD, { last: 'nearly', lastEx: 'eager' }), bk = { L: arm('back', 'L'), R: arm('back', 'R') }, WE = [seatAt(0, WX)[0], 1.28, seatAt(0, WX)[2]];
const holdCard = (s, j) => at(HD, 0, [HD[0] + s * (0.236 + 0.014 * j), CARD1[1] + 0.034 - 0.008 * j, CARD1[2] - 0.138], [-s * 0.02, 0.06, 1], [-s, 0, 0], { c: [0.36, 0.38, 0.4, 0.44], s: 0.2, th: 0.25 }), holdPack = (s, y) => at(HD, 0, [HD[0] + s * 0.24, y + 0.125, PZ - 0.115], [-s * 0.02, -0.12, 1], [-s, 0, 0], { c: [0.42, 0.44, 0.46, 0.5], s: 0.25, th: 0.2 });
const hH = acting({ pos: HD, yaw: 0, chest: [2, 0, 0], ...bk }, [
  [-9, { head: g_(HD, 0, camA, 1.72, 2), ex: 'over' }], [T('say') - 0.05, { head: g_(HD, 0, camA, 1.72, 0), ex: 'over' }, { d: 0.3 }], [WD('say', 'not') - 0.04, { head: g_(HD, 0, camA, 1.72, 0, -2.5), ex: 'over' }, { d: 0.3 }], [TE('say') + 0.1, { head: g_(HD, 0, camA, 1.72, 1), ex: 'over' }, { d: 0.4 }],
  [C3, { pos: HB, yaw: 6, head: [-10, -44, 0], ex: 'flat' }, { cut: true }], [WD('now', 'try') - 0.02, { pos: HB, yaw: 6, head: [-13, -8, 3], ex: 'think' }, { d: 0.36 }], [WD('now', 'this') - 0.02, { pos: HB, yaw: 6, head: g_(HB, 6, cam3, 1.72, 0), ex: 'over' }, { d: 0.34 }],
  [C4, { pos: HC, yaw: HCY, head: g_(HC, HCY, [WC[0], 1.62, WC[2]], 1.72), ex: 'flat' }, { cut: true }], [WD('latin', "it's") + 0.1, { pos: HC, yaw: HCY, head: g_(HC, HCY, cam4, 1.72, -2), ex: 'tired' }, { d: 0.42 }], [WD('latin', 'dead') + 0.36, { pos: HC, yaw: HCY, head: g_(HC, HCY, [PRO[0], 0.9, PRO[2] + 0.5], 1.72, 6), ex: 'flat' }, { d: 0.42 }],
  [C5, { pos: HE, yaw: 34, chest: [5, 0, 0], head: g_(HE, 34, PRO, 1.72, 4), ex: 'flat' }, { cut: true }], [T('company') - 0.02, { pos: HE, yaw: 34, chest: [4, 0, 0], head: g_(HE, 34, PRO, 1.72, 7, 2), ex: 'flat' }, { d: 0.3 }], [TE('company') + 0.04, { pos: HE, yaw: 34, chest: [3, 0, 0], head: g_(HE, 34, cam5, 1.72), ex: 'tired' }, { d: 0.4 }],
  [C6, { pos: HF, yaw: -6, head: [3, 6, 0], ex: 'hard' }, { cut: true }], [WD('who', 'read') - 0.05, { pos: HF, yaw: -6, head: [1, -8, 0], ex: 'hard' }, { d: 0.42 }],
  [C7, { pos: HG, yaw: -16, head: g_(HG, -16, [WG[0], 1.62, WG[2]], 1.72), ex: 'flat' }, { cut: true }], [WD('vicar', 'vicars') + 0.12, { pos: HG, yaw: -16, head: g_(HG, -16, [SIT[4][1], 2.12, 3.7], 1.72), ex: 'think' }, { d: 0.44 }],
  [C9, { head: g_(HD, 0, [HD[0], 1.0, PZ], 1.72, 4), ex: 'flat' }, { cut: true }], [T('again') - 0.12, { head: g_(HD, 0, cam9, 1.72, 2), ex: 'over' }, { d: 0.3 }], [WD('again', 'colour') - 0.03, { chest: [4, 0, 0], head: g_(HD, 0, cam9, 1.72, 4, 2), ex: 'over' }, { d: 0.26 }],
  [CQ, { pos: HQ, yaw: 180, head: g_(HQ, 180, camQ, 1.72, -3), ex: 'think' }, { cut: true }], [T('sowho') - 0.04, { pos: HQ, yaw: 180, head: g_(HQ, 180, camQ, 1.72, 1), ex: 'flat' }, { d: 0.24 }], [WD('sowho', 'who') - 0.03, { pos: HQ, yaw: 180, chest: [4, 0, 0], head: g_(HQ, 180, camQ, 1.72, 2, 3), ex: 'over' }, { d: 0.26 }],
  ...act.H.filter((k) => k[0] < E0 - 0.05).map(([t, q, o]) => [t, q, o]),
  [E1, { head: g_(HD, 0, WE, 1.72, 2), ex: 'tired' }, { cut: true }], [WD('oncemore', 'more') + 0.05, { head: g_(HD, 0, [HD[0], 1.24, PZ + 0.1], 1.72, 6), ex: 'flat' }, { d: 0.32 }], [TE('oncemore') - 0.12, { head: g_(HD, 0, camA, 1.72, 1), ex: 'over' }, { d: 0.3 }],
]);

// ------------------------------------------------------------------ Watson. Thumbs behind the edge of the waistcoat, for as long as he is sure
const WAY = [HC[0] - 0.02, 1.68, HC[2] + 0.42], WB = seatAt(0, WX), WBY = yawTo(WB, [-0.72, 0, -0.6]), cam2 = [-0.22, 1.3, 0.34], cam13 = [-0.2, 1.3, 0.2], TOH = [HD[0], 1.55, HD[2] + 0.3], VEST = { L: arm('lapel', 'L', { w: [0.196, 1.235, 0.156], f: [-0.66, 0.72, 0.16], h: { c: [0.1, 0.16, 0.24, 0.32], s: 0.5, th: 0.95 } }), R: arm('lapel', 'R', { w: [-0.196, 1.235, 0.156], f: [0.66, 0.72, 0.16], h: { c: [0.1, 0.16, 0.24, 0.32], s: 0.5, th: 0.95 } }) };
const wb = (o) => ({ pos: WB, yaw: WBY, seat: SEAT, hipL: [-86, 5, 0], hipR: [-86, -5, 0], kneeL: 88, kneeR: 88, chest: [20, 0, 0], L: { w: [0.14, 0.835, 0.4], f: [-0.55, 0.1, 0.8], p: [0, -1, 0], h: FISTY }, R: { w: [-0.14, 0.835, 0.4], f: [0.55, 0.1, 0.8], p: [0, -1, 0], h: FISTY }, ...o }), FG = (y, x = -0.21) => ({ w: [x, y - 0.12, 0.46], f: [0.1, 1, 0.25], p: [0.2, 0, 1], h: AT_YOU }), VIC = [SIT[4][1], 2.12, 3.7], stand = { chest: [1, 0, 0], ...VEST };
const wH = acting({ ...stand }, [
  [-9, wb({ head: g_(WB, WBY, TOH, 1.24, 14), ex: 'squint_' })], [C2, wb({ chest: [23, 0, 0], head: g_(WB, WBY, TOH, 1.24, 18), ex: 'squint_' }), { cut: true }], [WD('try', 'red') - 0.07, wb({ chest: [24, 0, 0], head: g_(WB, WBY, TOH, 1.24, 23), R: FG(1.13), ex: 'eager_' }), { d: 0.24 }], [WD('try', 'no') - 0.05, wb({ chest: [22, 0, 0], head: g_(WB, WBY, TOH, 1.24, 12, 5), R: FG(1.03), ex: 'puzz_' }), { d: 0.26 }], [WD('try', 'green') - 0.07, wb({ chest: [25, 0, 0], head: g_(WB, WBY, TOH, 1.24, 24, -2), R: FG(1.15), ex: 'eager_' }), { d: 0.24 }], [WD('try', 'green') + 0.48, wb({ chest: [18, 0, 0], head: g_(WB, WBY, TOH, 1.24, 6, -5), ex: 'hurt_' }), { d: 0.3 }],
  [C4, { pos: WC, yaw: WCY, ...VEST, chest: [-2, 0, 0], head: [-12, 52, 0], ex: 'expert' }, { cut: true }], [T('latin') - 0.06, { pos: WC, yaw: WCY, ...VEST, chest: [-1, 0, 0], head: g_(WC, WCY, WAY, 1.6, 3), ex: 'expert' }, { d: 0.34 }], [WD('latin', "it's") - 0.05, { pos: WC, yaw: WCY, ...VEST, chest: [2, 0, 0], head: g_(WC, WCY, add3(WAY, [-0.12, 0, 0.3]), 1.6, -3, 4), ex: 'expert' }, { d: 0.34 }], [TE('latin') - 0.12, { pos: WC, yaw: WCY, ...VEST, chest: [-3, 0, 0], head: add3(g_(WC, WCY, cam4, 1.6), [-5, 0, 0]), ex: 'expert' }, { d: 0.4 }],
  [C5, { pos: WE_, yaw: 34, ...VEST, chest: [-3, 0, 0], head: g_(WE_, 34, [HE[0], 1.72, HE[2]], 1.6, 4), ex: 'grand' }, { cut: true }], [WD('company', 'company') + 0.1, { pos: WE_, yaw: 40, ...VEST, chest: [5, 0, 0], head: g_(WE_, 40, PRO, 1.6, 6), ex: 'jolt' }, { d: 0.36 }],
  [C7, { pos: WG, yaw: -14, ...VEST, chest: [1, 0, 0], head: g_(WG, -14, [HG[0], 1.72, HG[2]], 1.6), ex: 'expert' }, { cut: true }], [T('vicar') - 0.1, { pos: WG, yaw: -14, chest: [3, -4, 0], L: arm('hang', 'L'), R: { ...pointAt('R', toLocal(WG, -14, add3(VIC, [0, -0.25, 0])), 0.5), h: AT_YOU }, head: g_(WG, -14, VIC, 1.6), ex: 'eager' }, { d: 0.38 }], [WD('vicar', 'vicars') - 0.04, { pos: WG, yaw: -14, chest: [2, 0, 0], L: VEST.L, R: { ...pointAt('R', toLocal(WG, -14, add3(VIC, [0, -0.25, 0])), 0.5), h: AT_YOU }, head: g_(WG, -14, [HG[0], 1.72, HG[2]], 1.6, 0, 3), ex: 'expert' }, { d: 0.38 }], [WD('vicar', 'know') + 0.06, { pos: WG, yaw: -14, chest: [1, 0, 0], ...VEST, head: g_(WG, -14, VIC, 1.6, 4), ex: 'expert' }, { d: 0.42 }],
  ...act.W.filter((k) => k[0] < E0 - 0.05),
  [E0, wb({ chest: [12, 0, 0], head: g_(WB, WBY, TOH, 1.26, 8), ex: 'puzz' }), { cut: true }], [T('nearly') - 0.05, wb({ chest: [15, 0, 0], head: g_(WB, WBY, TOH, 1.26, 12, 3), ex: 'grand' }), { d: 0.3 }], [WD('nearly', 'nearly') - 0.05, wb({ chest: [19, 0, 0], head: g_(WB, WBY, TOH, 1.26, 18, -3), R: { w: [-0.25, 0.99, 0.4], f: [0.12, 0.95, 0.35], p: [1, 0, 0.2], h: { c: [0.42, 0.62, 0.7, 0.75], s: 0.05, th: 0.72 } }, ex: 'eager' }), { d: 0.34 }], [WD('nearly', 'that') - 0.03, wb({ chest: [10, 0, 0], head: g_(WB, WBY, TOH, 1.26, 4, 3), ex: 'expert' }), { d: 0.42 }],
]);

// ------------------------------------------------------------------ the professor. He is easy
const VP = [2.07, 0, -2.28], vicP = { pos: VP, yaw: 0, pitch: 0, roll: 0, lift: 0, seat: -0.015, hipL: [-85, 9, 0], hipR: [-86, -7, 0], kneeL: 4, kneeR: 7, ankleL: -14, ankleR: -8, chest: [-7, 0, 3], neck: [16, 0, 3], head: [30, -9, 7], L: at(VP, 0, [VP[0] + 0.35, 0.05, -1.98], [0.25, -0.1, 1], DN, SOFT), R: at(VP, 0, [TAIL_END[0] + 0.045, LEDGE + 0.075, -2.5], [-0.3, -0.12, -1], [0.1, -1, 0.1], { c: [0.35, 0.4, 0.5, 0.55], s: 0.05, th: 0.6 }, [-0.7, -0.6, 0.6]), ex: 'closed' };

// ------------------------------------------------------------------ five people on the benches
const SP = SIT.map(([i, x]) => seatAt(i, x)), SY = SP.map((p) => yawTo(p, [0, 0, -1.7])), ON = (s, x, z, f, o = {}) => ({ w: [s * x, 0.828, z], f: [s * -f, 0, 1 - f * 0.5], p: [0, -1, 0], h: SOFT, ...o });
const SITH = [
  { L: ON(1, 0.05, 0.37, 0.85, { w: [0.055, 0.842, 0.37] }), R: ON(-1, 0.06, 0.375, 0.85) }, { L: ON(1, 0.15, 0.37, 0.5), R: ON(-1, 0.15, 0.37, 0.5) }, { L: ON(1, 0.1, 0.35, 0.8), R: ON(-1, 0.02, 0.365, 0.85, { w: [-0.03, 0.842, 0.36] }) }, { L: ON(1, 0.16, 0.38, 0.6), R: ON(-1, 0.16, 0.38, 0.6) }, { L: { w: [0.035, 0.85, 0.36], f: [-0.75, 0.15, 0.55], p: [-0.5, -0.4, -0.7], h: GRIP }, R: { w: [-0.05, 0.845, 0.365], f: [0.75, 0.15, 0.55], p: [0.4, -0.5, -0.7], h: GRIP } },
];
function sitting(n, t) {
  const g = G[n], P = SP[n], Y = SY[n], h = HS[n], id = K.idle(g, t, 0.3), eye = 1.345 * h, to = t < C3 ? TOH : t < C7 ? [HF[0], 1.75, HF[2]] : t < C9 ? (n === 4 ? null : [WG[0], 1.65, WG[2]]) : t < LC ? [0, 1.7, -0.8] : t < CTA0 ? camL : TOH; let hd = g_(P, Y, to || cam8, eye, 4), ex = 'calm';
  if (inn(t, C6, C7)) { const k = bump(t, T('notme') - 0.06 + 0.03 * ((n * 3) % 5), TE('notme') + 0.02, 0.16); hd = add3(hd, [2 * k, 7 * k * Math.sin((t - T('notme')) * 9.5 + (n % 2 ? 0 : 0.7) + n * 0.25), 0]); ex = k > 0.4 ? 'short' : 'calm'; }
  if (n === 4 && inn(t, C8, C9)) { const a = T('wedd'), b = WD('wedd', 'weddings'); hd = g_(P, Y, cam8, eye, 4); hd = lerp3(add3(hd, [6, 5, 0]), hd, ez(t, a - 0.3, a + 0.02)); hd = add3(hd, [3, -2, 5], ez(t, b - 0.12, b + 0.2)); ex = t < a - 0.1 ? 'calm' : t < b - 0.05 ? 'sorry' : 'warm'; }
  return { pos: P, yaw: Y, pitch: 0, roll: 0, lift: 0, seat: SEAT, pelvis: [0, 0, 0], neck: [0, 0, 0], hipL: [-86, 5, 0], hipR: [-86, -5, 0], kneeL: 88, kneeR: 88, chest: [4, id.sway, 0], ...SITH[n], head: add3(hd, id.head), ex };
}
const camL = [0, 2.3, -4.4], cam8 = [-0.42, 2.18, 2.1];

// ------------------------------------------------------------------ the same five, one at a time. EY is how high the camera stands: the picture is measured from the head.
// FLATA: until it is turned up a card lies so that all we see of it is its edge. Nobody gets a start
const FLATA = -99.8, EY = HS.map((h) => 1.69 * h - 0.209), HINGE = EY.map((y, n) => [PLACE[n], y - 0.107 - CH / 2, 0.53]), LENS = EY.map((y, n) => [PLACE[n] + 0.16, y + 0.1, 1.85]), KEY = ['c1', 'c2', 'c3', 'c4', 'c5'], POST = [RNG_.post[0] - PLACE[1], 1.6, RNG_.post[2]];
const HELD = [
  { w: [-0.315, EY[0] - 0.05, 0.17], f: [0.18, 0.05, 1], p: [0, 1, 0], h: { c: [0.2, 0.22, 0.26, 0.3], s: 0.35, th: 0.1 } }, { w: [POST[0] + 0.085, POST[1] - 0.01, POST[2] + 0.075], f: [-1, 0.25, -0.12], p: [0.05, 0, -1], h: { c: [0.42, 0.46, 0.5, 0.52], s: 0.1, th: 0.3 }, pole: [-1.3, -0.7, 0.2] }, arm('hang', 'R'),
  { w: [-0.315, EY[3] - 0.045, 0.19], f: [0.25, 0.2, 1], p: [1, 0.05, -0.1], h: GRIP }, { w: [-0.372, EY[4] - 0.015, 0.05], f: [0.05, 0.35, 1], p: [1, 0, -0.05], h: GRIP },
];
const solo = G.map((c, n) => { const P = [PLACE[n], 0, 0], up = g_(P, 0, LENS[n], 1.715 * HS[n], 1); return acting({ pos: P, yaw: 0, L: arm('hang', 'L'), R: HELD[n], ex: 'calm' }, [[-9, { head: up }], [CT[n], { head: up }, { cut: true }], [UP[n] - 0.05, { head: [13.5, 0, 0], ex: 'read' }, { d: 0.2 }], [TE(KEY[n]) - 0.03, { head: up }, { d: 0.26 }]]); });
const FIND = [25.35, 26.15], lorK = (t) => (one_(t) === 2 ? ease.cubicInOut(clamp((t - FIND[0] - 0.16) / (FIND[1] - FIND[0] - 0.16))) : 0);

// ------------------------------------------------------------------ the air in each place
const COL = Object.fromEntries(['#ffe6cc', '#f6f3e4', '#7a8a82', '#2c3430', '#ffdcae', '#ffe6c8', '#f4eef8', '#ffcf9a', '#6b6472', '#3d2a1a', '#ffc98c', '#6a5a55', '#42291a', '#eaf4ec', '#68807a', '#26302c', '#ffd9a4', '#7a5a58', '#4a2a16', '#ffdcb0', '#7d766c', '#4a3222', '#dfe8ff', '#5f78ac', '#2c3448', '#8fa8d8'].map((c) => [c, new THREE.Color(c)]));
const AIR = [['#ffe6cc', '#6a5a55', '#42291a', 1.3, 0.5], ['#f6f3e4', '#7a8a82', '#2c3430', 2.6, 0.64], ['#ffdcae', '#7a5a58', '#4a2a16', 1.68, 0.5], ['#ffe6c8', '#7d766c', '#4a3222', 2.05, 0.54], ['#f4eef8', '#5f78ac', '#2c3448', 1.95, 0.5]];     // the same light on every face, whatever the room does
function mood(t) { const P = PRESETS.case, n = one_(t); if (n >= 0) { P.sun = COL[AIR[n][0]]; P.hemiS = COL[AIR[n][1]]; P.hemiG = COL[AIR[n][2]]; P.sunI = AIR[n][3]; P.hemiI = AIR[n][4]; return; } P.sun = COL['#ffcf9a']; P.hemiS = COL['#6b6472']; P.hemiG = COL['#3d2a1a']; P.hemiI = 0.36; P.sunI = t < C2 || t >= E1 || inn(t, C9, CT[0]) ? 0.4 : inn(t, C3, C4) ? 0.4 : inn(t, C5, C6) ? 0.7 : bench_(t) ? 0.92 : 0.9; }

// ------------------------------------------------------------------ pose(t)
const show = (c, v) => { c.root.visible = v; return v; }, qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qz = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15, 0.1, Math.PI - 0.16)), v3 = (a) => new THREE.Vector3(...a);
const packY = (t) => DTOP + 0.003 + (inn(t, C9, CT[0]) ? TAPS.reduce((s, a) => s + 0.035 * Math.sin(Math.PI * clamp((t - a + 0.16) / 0.16)), 0) : t >= E1 ? 0.33 * ease.cubicInOut(clamp((t - WD('oncemore', 'then') + 0.02) / 0.46)) : 0);
function lorg(t) {                                             // the lorgnette goes from the end of its chain to the end of her nose, and her hand goes with it
  const c = G[2], k = lorK(t), hj = c.parts.headJ, ch = c.parts.chest; c.root.updateMatrixWorld(true); hj.getWorldQuaternion(qb); ch.getWorldQuaternion(qa); qa.multiply(qz); const a = wpos(ch, [-0.02, 0.19, 0.205]), b = wpos(hj, [0, 0.1, 0.168]), s = Math.sin(Math.PI * k); LOR.g.position.set(...add3(lerp3(a, b, k), [-0.03 * s, 0, 0.05 * s])); LOR.g.quaternion.copy(qa).slerp(qb, k); LOR.g.scale.setScalar(HS[2]); LOR.g.updateMatrixWorld(true);
  const r = wpos(LOR.g, LOR.ring), L = wpos(ch, [0.07, 0.565, 0.06]), R = wpos(ch, [-0.07, 0.565, 0.06]), m = (p, d) => add3(lerp3(p, r, 0.5), [0, -d, 0.035]); CHAIN.set([L, wpos(ch, [0.085, 0.5, 0.125]), m(L, 0.03 + 0.1 * k), r, m(R, 0.02 + 0.05 * k), wpos(ch, [-0.085, 0.5, 0.125]), R]); return wpos(LOR.g, LOR.grip);
}
function pose(t0) {
  const t = U(t0), n = one_(t), st = stage_(t), bn = bench_(t), first = t < C2; mood(t); STAGE.R.visible = st; BENCH.R.visible = bn; PL.forEach((p, i) => { p.R.visible = i === n; }); STAGE.lamp.set(lampK(t));
  // Holmes: all of him, or only the arm with the card in it
  if (show(HO, n >= 0 || first || inn(t, C3, C8) || t >= C9 && !inn(t, LC, CTA0) && !inn(t, E0, E1))) {
    armOnly(n >= 0); if (n < 0) {
      const P = hH(t); if (first) { const j = FLIP.slice(1).reduce((s, f) => s + bump(t, f - 0.16, f + 0.1, 0.09), 0); P.L = holdCard(1, 0.4 * j); P.R = holdCard(-1, j); }
      if (inn(t, C3, C4)) P.R = at(HB, 6, add3(STAGE.lamp.knob, [0.035, -0.075, 0.02]), [-0.35, 0.92, -0.1], [-0.55, -0.1, -0.85], GRIP, [-0.8, -0.7, 0.3]); if (inn(t, C9, CT[0]) || t >= E1) { P.L = holdPack(1, packY(t)); P.R = holdPack(-1, packY(t)); } K.play(HO, t, P);
    } else { const a = turn(t, UP[n], FLATA), H = HINGE[n], W = add3([H[0] + CW / 2, H[1], H[2]], rotX([0.012, -0.05, -0.0285], a)), P = [PLACE[n] + 0.26, H[1] - 0.17 - 1.47, 0.99]; K.play(HO, t, { pos: P, yaw: 180, pitch: 0, roll: 0, lift: 0, chest: [0, 0, 0], pelvis: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, L: arm('hang', 'L'), R: at(P, 180, W, rotX([-0.68, 0.74, 0.02], a), rotX([0.02, 0, 1], a), PINCH(0.7), [-1, -0.8, -0.2]), ex: 'flat' }, { still: true, mute: true }); }
  }
  if (show(WA, inn(t, C2, C3) || inn(t, C4, C6) || inn(t, C7, C8) || inn(t, CTA0, E1))) K.play(WA, t, wH(t)); if (show(VI, inn(t, C5, C6))) K.play(VI, t, vicP, { still: true, mute: true });
  G.forEach((g, i) => { if (!show(g, n === i || bn)) return; const o = {}; if (inn(t, C6, C7)) o.open = K.venv('all', t); if (n === i) { const P = solo[i](t); K.play(g, t, P); if (i === 2) { const w = lorg(t), k = lorK(t), r = ez(t, FIND[0] - 0.12, FIND[0] + 0.14), f = nrm(lerp3([0.35, 0.5, 0.8], [0.3, 0.93, 0.1], k)), p = nrm(lerp3([0.9, 0, -0.2], [0.72, 0.1, -0.66], k)), H = { w: add3(add3(toLocal(P.pos, 0, w), f, -0.088), p, -0.014), f, p, h: { c: [0.42, 0.52, 0.62, 0.7], s: 0.06, th: 0.62 }, pole: [-0.9, -0.8, 0.1] }, A = P.R; P.R = r > 0.999 ? H : { w: lerp3(A.w, H.w, r), f: nrm(lerp3(A.f, f, r)), p: nrm(lerp3(A.p, p, r)), h: r > 0.5 ? H.h : A.h, pole: H.pole }; K.play(g, t, P); lorg(t); } } else K.play(g, t, sitting(i, t), o); });
  APRON.visible = n === 3; LOR.g.visible = CHAIN.g.visible = G[2].root.visible; if (bn) lorg(t);
  // the cards
  ENG.forEach((c, i) => { c.g.visible = first && t >= FLIP[i] - 0.14; c.g.position.set(CARD1[0], CARD1[1], CARD1[2] + 0.0055 * i); c.set(i ? turn(t, FLIP[i], 81.4) : 0); }); LAT.forEach((c, i) => { c.g.visible = i === n; c.g.position.set(...HINGE[i]); c.set(turn(t, UP[i], FLATA)); });
  PACK.g.visible = inn(t, C9, CT[0]) || t >= E1; PACK.g.position.set(HD[0], packY(t), PZ); PACK.g.rotation.x = -0.1; PACK.set(t < E1 ? 1 - 0.55 * ez(t, TAPS[0] - 0.03, TAPS[0] + 0.03) - 0.45 * ez(t, TAPS[1] - 0.03, TAPS[1] + 0.03) : 0);
  // what they were holding when he came in
  CANDLE.g.visible = n === 0; SPOON.visible = n === 3; ROPE.visible = n === 4; STEAM.g.visible = n === 3; ROPE.position.set(PLACE[4] - 0.338, 0, 0.115);
  if (n === 0) { G[0].root.updateMatrixWorld(true); CANDLE.g.position.set(...add3(wpos(G[0].parts.armR.hand, [0, -0.085, 0]), [0, 0.03, 0])); CANDLE.g.rotation.y = 2.4; CANDLE.set(1, t); }
  if (n === 3) { G[3].root.updateMatrixWorld(true); SPOON.position.set(...add3(wpos(G[3].parts.armR.hand, [0, -0.066, 0]), [0.018, -0.02, 0.012])); SPOON.rotation.set(0.08, 0.2, 0.1); KIT_.set(t); for (let i = 0; i < 7; i++) { const u = (t * 0.42 + i / 7) % 1, q = KIT_.steam; STEAM.set(i, [q[0] + 0.05 * Math.sin(i * 2.4 + t) + 0.05 * u, q[1] + 0.75 * u, q[2] + 0.04 * Math.cos(i * 1.7)], 0.14 + 0.34 * u, 0.2 * Math.sin(Math.PI * u), STEAMQ, i + t * 0.2); } }
}
const STEAMQ = new THREE.Quaternion();

// ------------------------------------------------------------------ the camera
const lt = (sun, o = {}) => ({ lit: { sun, ...o } }), FR = [-0.72, 0.5, 0.7], BK = [0.75, 0.5, -0.75], TS = EY.map((y, n) => look([PLACE[n], y, 1.85], [PLACE[n], y, 0], 44, 5, { ...lt([-0.62, 0.42, 0.78], { focus: [PLACE[n], 1.5, 0], shadow: 2.2 }), focus: 1.62 }));
const S1 = look(camA, [HD[0], 1.5335, CARD1[2]], 36, 5, { ...lt(FR), focus: 1.62 }), S2 = look(cam2, [-0.176, 1.255, 1.8], 46, 11, { ...lt([0.5, 0.45, -0.85]), focus: 1.36 }), S3 = look(cam3, [0.84, 1.97, WALL + 0.05], 50, 0.4, lt(FR)), S4 = look(cam4, [0.88, 1.76, -1.9], 48, 1.0, { ...lt(FR), focus: 2.7 }), S5 = look(cam5, [1.2, 1.34, WALL + 0.1], 52, 0.4, lt(FR)), S6 = look(cam6, [0.09, 2.1, 3.7], 28, 2.4, { ...lt(BK, { focus: [0, 1.8, 3.9], shadow: 3.4 }), focus: 7.1 }), S7 = look(cam7, [0.9, 1.5, -1.5], 45, 2.4, { ...lt(FR), focus: 2.74 }), S8 = look(cam8, [-0.5, 2.08, 3.6], 42, 6, { ...lt([0.6, 0.45, -0.8]), focus: 1.66 }), S9 = look(cam9, [HD[0], 1.19, HD[2]], 46, 4, { ...lt(FR), focus: 2.0 }), SQ = look(camQ, [0, 1.66, -0.72], 40, 9, { ...lt([0.55, 0.5, -0.85]), focus: 1.62 }), SL = look(camL, [0, 2.0, 3.7], 20.5, 0.3, lt(BK, { focus: [0, 1.8, 3.9], shadow: 3.4 })), S13 = look(cam13, [-0.168, 1.31, 1.8], 46, 11, { ...lt([0.5, 0.45, -0.85]), focus: 1.6 }), SD = { ...DD.cam, ap: 9, ...lt(FR) };
const shots = [[0, S1, nudge(S1, 0.03)], [C2, S2, nudge(S2, 0.05)], [C3, S3, nudge(S3, 0.03)], [C4, S4, nudge(S4, 0.05)], [C5, S5, nudge(S5, 0.03)], [C6, S6, nudge(S6, 0.03)], [C7, S7, nudge(S7, 0.04)], [C8, S8, nudge(S8, 0.05)], [C9, S9, nudge(S9, 0.03)], ...TS.map((s, n) => [CT[n], s, s]), [CQ, SQ, nudge(SQ, 0.04)], [LC, SL, nudge(SL, 0.02)], [CTA0, SD, nudge(SD, 0.05)], [E0, S13, nudge(S13, 0.05)], [E1, S9, nudge(S9, 0.03)], [TAIL, S1, S1]];
function light(t0, cs, prac) {
  const t = U(t0), n = one_(t), f = 1 + 0.03 * Math.sin(t * 9.1) + 0.02 * Math.sin(t * 15.7), X = PLACE[Math.max(0, n)], desk = t < C2 || inn(t, C9, CT[0]) || t >= E1, k = lampK(t), L = STAGE.lamp;
  if (desk) SPOT.set(1.7, [HD[0] - 1.35, 3.5, 2.3], [HD[0] + 0.02, 1.32, HD[2] + 0.1], 0.86, 0.1); else if (inn(t, C3, C9) && stage_(t)) SPOT.set(2.4, L.at, add3(L.at, L.dir, 1.3), 0.98, 0.1, '#ffe9c8'); else SPOT.set(0);
  if (n === 0) { const c = CANDLE.g.position.toArray(); prac.put(add3(c, [-0.02, 0.24, 0.05]), '#ffb45c', 0.42 * f, 1.6, 1.3); prac.put([X - 0.1, 1.9, -1.25], '#ffa04c', 1.5 * f, 2.6, 1.2); prac.put([X + 0.7, 1.5, 0.1], '#ffb478', 0.5 * f, 2.0, 1.3); return; }
  if (n === 1) { prac.put([RNG_.lamp[0], RNG_.lamp[1] - 0.3, RNG_.lamp[2]], '#e6f7ec', 3.0, 5.5, 1.0); prac.put([X - 0.7, 2.2, -0.7], '#cfe8da', 1.1, 2.4, 1.2); prac.put([X + 0.5, 2.0, -5.0], '#a9c4b8', 1.0, 3.6, 1.2); return; }
  if (n === 2) { prac.put([X + 1.1, 1.7, -0.9], '#ffc46a', 1.9, 3.0, 1.15); prac.put([X - 0.9, 2.1, 0.3], '#ffb868', 0.8, 2.4, 1.3); prac.put([X + 0.8, 0.9, -2.6], '#ffca78', 2.2, 4.6, 1.1); return; }
  if (n === 3) { prac.put([X - 0.62, 2.4, -0.3], '#ffd9a0', 1.7, 2.8, 1.15); prac.put([X + 0.6, 2.1, -0.75], '#ffc88c', 1.3, 2.4, 1.2); prac.put([X, 1.1, -0.8], '#ff9a4c', 0.7, 1.9, 1.3); return; }
  if (n === 4) { prac.put([X + 0.62, 1.75, -0.72], '#ffb45c', 1.7 * f, 2.3, 1.15); prac.put([X - 0.9, 2.5, -0.7], '#a9c4ff', 1.7, 3.2, 1.15); prac.put([X + 0.1, 2.0, -2.3], '#7fa4ec', 1.5, 2.6, 1.2); return; }
  if (stage_(t)) {
    prac.put([-2.12, 1.95, -2.3], '#ffcf98', 1.25, 2.4, 1.2); prac.put([-0.34, 1.95, -2.3], '#ffcf98', 1.25, 2.2, 1.2); if (desk || inn(t, CTA0, E0)) prac.put([-1.95, 1.2, 0.12], '#ffcf8c', 0.9, 2.4, 1.3); if (desk) { prac.put([HD[0] + 0.5, 1.5, 0.2], '#ffd9b0', 0.55, 1.9, 1.3); prac.put([HD[0], 2.6, -1.9], '#ffcf98', 0.8, 2.2, 1.2); }
    if (inn(t, C3, C9)) { prac.put([1.0, 2.3, -2.1], '#ffe6c0', 1.0 * k, 2.4, 1.2); if (t < C4) prac.put([0.6, 1.9, -0.6], '#ffd9b0', 0.55, 2.4, 1.3); else prac.put([0.7, 1.95, -0.2], '#ffdcb8', 1.05, 3.0, 1.2); if (inn(t, C5, C6)) { prac.put([1.95, 1.5, -1.2], '#ffe0b8', 1.7, 2.6, 1.1); prac.put([1.0, 0.7, -1.2], '#ffcf98', 0.5, 2.0, 1.3); } } if (inn(t, CTA0, E0)) { prac.put([HD[0] + 0.3, 2.2, 0.6], '#ffdcb0', 1.2, 3.6, 1.2); prac.put([1.0, 2.5, -1.9], '#ffcf98', 0.5, 2.4, 1.3); } return;
  }
  prac.put([0, 3.4, 1.4], '#ffcf98', 0.6, 4.2, 1.2); prac.put([-1.7, 3.1, 4.0], '#ffc88c', 0.7, 3.4, 1.2); prac.put([1.7, 3.1, 4.0], '#ffc88c', 0.7, 3.4, 1.2); prac.put([0, 5.6, 6.2], '#7f9fe0', 1.3, 5.0, 1.2); if (!inn(t, C8, C9)) prac.put([0.09, 3.02, 3.7], '#ffdcb0', 1.45, 1.6, 1.2);
  if (inn(t, C2, C3) || inn(t, E0, E1)) prac.put([-0.1, 1.9, 0.6], '#ffe0b8', 0.95, 2.4, 1.2); if (inn(t, C8, C9)) prac.put([-0.3, 2.6, 2.5], '#ffe0b8', 0.6, 2.4, 1.2); if (inn(t, CQ, LC)) prac.put([0.35, 2.0, -1.9], '#ffe0b8', 1.1, 2.4, 1.2);
}

await K.finish({
  pose, shots, light, noFace: (c, t) => c === HO && one_(U(t)) >= 0, tail: TAIL, movers: [...ENG.map((c) => c.tip), ...LAT.map((c) => c.tip), PACK.g], rim: [[0.3, 0.55, -0.78], '#a9c0f0', 0.85],
  grade: (t, G0) => ({ expo: G0.expo, sat: 1, bloom: 0.26, thr: 0.98, con: 1.1, vig: 0.42, gain: [1.015, 1.0, 0.975] }),
  hot: /^(word|latin|dead|company|read|vicars|weddings|killed|number|sherlock|watson|nearly|more)$/, proper: { latin: 'Latin' },
  spk: { butler: ['THE BUTLER', '#c9c2b4'], boxer: ['THE BOXER', '#a9c99a'], countess: ['THE COUNTESS', '#cfc6dc'], cook: ['THE COOK', '#d9b08a'], vicar: ['THE VICAR', '#a9b9d9'], all: ['EVERYBODY', '#d9cdb8'] },
  hooks: [[-1, C2 - 0.02, ['Say the colour.', 'Not the word.'], '#e2493c', 'colour.', 0.072, 98]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'BOXER', 'COUNTESS', 'COOK', 'VICAR'][i], at: [0, 0.31, 0.2] })), numbers: [[LC, CTA0, { delay: 0.1, step: 0.07, r: 38 }]], count: [C0, C1], countAt: [0.5, 0.82],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5'], step: 0.33 }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.22 },
  thumb: { t: 0.6, cam: S1, words: [['Say the colour.', 0.085, 118, '#f4ecdc'], ['Not the word.', 0.925, 132, '#e2493c']] },
  cues: { C2, C3, C4, C5, C6, C7, C8, C9, CT, CQ, LC, CTA0, E0, E1, TAIL, C0, FLIP: FLIP.slice(1), UP, TAPS, LAMP, FIND },
});
void EASY; void PAPER; void lerp; void sub3; void ledAt; void ledY; void v3;
