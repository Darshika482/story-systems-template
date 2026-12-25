// THE ONLY WITNESS, case 13: THE SEANCE. Seven people sit round a table in the dark holding hands. When the lamp comes back one of them has a knife
// in his back. Nobody let go: everybody is sure of it, and there is a photograph to prove it, taken from the ceiling by the light of a flash.
// The game: who did it? The film shows the photograph twice, whole, and never says what is in it. Holmes does not look at it for longer than anybody else.
// The spirits are asked as well. The spirits turn out to be in the cellar, with a wrench.
import { boot, THREE, toon, clamp, lerp, ez, ease, spring, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, toWorld, yawTo, gaze, look, nudge, arm, pointAt, acting, bare, gloves, EASY, PAPER, SOFT, GRIP, FISTY, POINTY, mixHand } from '../witness/engine.js';
import { DK, CL, SEAT, TAB, FLOOR2, RING, JOIN, add, group, buildRoom, chair, buildKnife, buildCandle, buildDark, buildPrint, buildCellar, buildWrench, turban, beads, stole, stethoscope, overalls, toothbrush, specs, whiskers } from './lib/seance.js';
import { dressLady } from '../s7e1/lib/hall.js';
import { lapSkirt, slick } from '../s7e2/lib/club.js';
import { flatCap } from '../s7e3/lib/theatre.js';
import { shawl, buildLamp } from '../s7e5/lib/workshop.js';

const K = await boot({ preset: { fog: '#070a12', fogN: 9, fogF: 26, hemiI: 0.34 } });
const { T, TE, WD, DUR, scene } = K;
const PIC = await new THREE.TextureLoader().loadAsync(new URL('./assets/photo.jpg', import.meta.url).href).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }).catch(() => null);

// ------------------------------------------------------------------ the room, the darkroom, the cellar
const ROOM = buildRoom(scene), DARK = buildDark(scene, PIC), CELL = buildCellar(scene), CHAIRS = RING.map((s) => chair(scene, add3(s.pos, [-Math.sin(s.yaw * D2R), 0, -Math.cos(s.yaw * D2R)], 0.02), s.yaw)), CANDLE = buildCandle(scene), PRINT = buildPrint(scene, PIC), WRENCH = buildWrench(scene), LAMP = buildLamp(scene, [CL + 0.7, 0.42, 0.02]); void DARK;

// ------------------------------------------------------------------ everybody
const HO = K.holmes(), WA = K.watson();
const VI = K.person({ name: 'host', h: 1.0, belly: 1.14, skin: '#e2b498', hair: '#cfcac0', hairStyle: 'short', style: 'suit', suit: { cut: 'dinner', square: false }, top: '#1a1a22', pants: '#1a1a22', browColor: '#b8b2a6', years: { age: 1.15, lines: true } }); whiskers(VI); bare(VI, '#e2b498', 1.16); const KNIFE = buildKnife(VI.parts.chest, [0.015, 0.375, -0.146], [-1.5, 0.12, 0.16]); KNIFE.scale.setScalar(1.3);
const G = [
  K.person({ name: 'butler', h: 1.05, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } }),
  K.person({ name: 'medium', h: 0.98, belly: 1.04, skin: '#d9a585', hair: '#1c1214', hairStyle: 'bun', top: '#33203c', lipstick: true, browColor: '#1c1214', years: { age: 0.85 } }, 'zora'),
  K.person({ name: 'widow', h: 0.97, skin: '#e8cab4', hair: '#5a544c', hairStyle: 'bun', top: '#15141a', lipstick: true, browColor: '#5a544c', years: { age: 0.7 } }),
  K.person({ name: 'nephew', h: 1.0, belly: 0.88, skin: '#ecc2a2', hair: '#b98a44', hairStyle: 'short', style: 'suit', suit: { cut: 'dinner', lapel: '#b4ac9a', square: false }, top: '#c9c1ae', pants: '#17171d', browColor: '#8a6230', years: { age: 0.35 } }),
  K.person({ name: 'doctor', h: 1.01, belly: 1.02, skin: '#dba98a', hair: '#6a665e', hairStyle: 'short', style: 'suit', suit: { cut: 'lounge', lapel: '#343c48', vest: '#4a5260', tie: '#5a2028', square: false }, top: '#424b58', pants: '#343c48', browColor: '#5a564e', years: { age: 0.95, lines: true } }),
];
gloves(G[0], '#e6e1d5', 1.16); bare(G[1], '#d9a585', 1.14); gloves(G[2], '#1f1c26', 1.12); bare(G[3], '#ecc2a2', 1.14); bare(G[4], '#dba98a', 1.16);
turban(G[1]); beads(G[1]); stole(G[1]); lapSkirt(G[1], '#33203c'); dressLady(G[1], '#33203c'); shawl(G[2], '#1b1a22'); dressLady(G[2], '#15141a'); lapSkirt(G[2], '#15141a'); slick(G[3], '#b98a44'); stethoscope(G[4]); specs(G[4]);
{ const h = G[4].parts.headJ, m = toon('#6a665e'); for (const s of [-1, 1]) add(h, new THREE.SphereGeometry(1, 20, 14), m, [s * 0.028, 0.034, 0.093], { rot: [0.1, s * 0.4, -s * 0.36], scale: [0.034, 0.013, 0.01] }); add(h, new THREE.SphereGeometry(1, 28, 20), m, [0, -0.006, 0.05], { rot: [0.35, 0, 0], scale: [0.066, 0.043, 0.05] }); }
const PL = K.person({ name: 'plumber', h: 1.0, belly: 1.14, skin: '#dba182', hair: '#3a2a20', hairStyle: 'short', top: '#a89a82', pants: '#33465e', browColor: '#3a2a20', years: { age: 0.7, stubble: 0.8 } }, 'plumber'); overalls(PL); flatCap(PL, '#4a4438'); toothbrush(PL, '#3a2a20'); bare(PL, '#dba182', 1.2);
const SEATOF = [6, 5, 4, 3, 1];                                                                  // who sits where on the ring: butler, medium, widow, nephew, doctor. The host is 0, Watson is 2

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, SNUFF = WD('dark', 'dark') + 0.03, CB = cut('dark'), FL = TE('dark') + 0.12, CC = FL + 0.3, CD = TE('photo') + 0.2, CE = cut('spirits'), CF = cut('murder'), CG = cut('wasit'), CH = TE('good') + 0.1, CH2 = CH + 0.55, CI = cut('couldbe'), CJ = cut('sowho'), LC = TE('sowho') + 0.16, CTA0 = cut('comment', 0.13), E0 = cut('remember'), E1 = cut('beginning', 0.16), TAIL = TE('beginning') + 0.2;
const C0 = LC + 0.06, C1 = C0 + 5, U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b, KN = [TE('murder') + 0.36, TE('wasit') + 0.28, TE('wasit') + 1.28, CH2 + 0.02, TE('couldbe') + 0.1];

// ------------------------------------------------------------------ hands
const dir = (yaw, v) => toLocal([0, 0, 0], yaw, v), neg = (v) => [-v[0], -v[1], -v[2]], UPV = [0, 1, 0], DNV = [0, -1, 0], FW = (i) => [Math.sin(RING[i].yaw * D2R), 0, Math.cos(RING[i].yaw * D2R)], flat = (v) => nrm([v[0], 0, v[2]]);
const LAY = { c: [0.22, 0.24, 0.27, 0.3], s: 0.12, th: 0.2 }, PALM = { c: [0.16, 0.18, 0.2, 0.24], s: 0.16, th: 0.05 }, TWO = { c: [0, 0.02, 1, 1], s: 0.32, th: 0.95 };
const hw = (s, w, f, p, h) => ({ w: toLocal(s.pos, s.yaw, w), f: dir(s.yaw, f), p: dir(s.yaw, p), h });
const D0 = add3([RING[1].pos[0], TAB + 0.03, RING[1].pos[2]], FW(1), 0.335), toH = flat(sub3(RING[0].pos, D0)), toW = flat(sub3(RING[2].pos, D0));
function hands(i, shot) {
  const s = RING[i], a = JOIN[i], b = JOIN[(i + 6) % 7], ua = flat(sub3(RING[(i + 1) % 7].pos, s.pos)), ub = flat(sub3(s.pos, RING[(i + 6) % 7].pos));
  const o = { L: hw(s, add3(a, ua, -0.085), ua, UPV, PALM), R: hw(s, add3(add3(b, ub, 0.085), UPV, 0.036), neg(ub), DNV, LAY) }; if (!shot) return o;
  if (i === 1) { o.L = hw(s, add3(D0, FW(1), -0.075), FW(1), DNV, EASY); o.R = { w: [-0.13, 0.6, 0.17], f: [0.15, -0.3, 1], p: [0, -1, 0], h: EASY }; }
  if (i === 0) o.L = hw(s, add3(add3(add3(D0, toH, 0.115), FW(1), -0.03), UPV, 0.036), neg(toH), DNV, LAY); if (i === 2) o.R = hw(s, add3(add3(add3(D0, toW, 0.115), FW(1), 0.045), UPV, 0.036), neg(toW), DNV, LAY); return o;
}
const sit = { seat: SEAT, hipL: [-86, 5, 0], hipR: [-86, -5, 0], kneeL: 88, kneeR: 88 }, base = (i) => ({ pos: RING[i].pos, yaw: RING[i].yaw, pitch: 0, roll: 0, lift: 0, ...sit, chest: [5, 0, 0], neck: [0, 0, 0], head: [2, 0, 0], ...hands(i, false) });
const BALL = [0, ROOM.ball.y, 0], hd = (i, w, hy = 1.24, r = 0) => gaze(RING[i].pos, RING[i].yaw, w, hy, r);

// the moment of the flash. Eyes shut, faces up, everybody holding on
const FLASHPOSE = [[-31, 4, 3], [-34, -8, -2], [-30, 6, 2], [-36, -4, 4], [-33, 5, -3], [-30, 0, 0], [-27, -6, 2]];
const photoPose = (i) => ({ ...base(i), ...hands(i, true), chest: i === 0 ? [4, -14, 0] : i === 2 ? [4, 16, 0] : i === 1 ? [3, -6, 0] : [3, 0, 0], neck: [-9, 0, 0], head: FLASHPOSE[i], ex: 'closed' });
// afterwards
const deadPose = (() => { const s = RING[0], P = base(0); P.pos = [s.pos[0], 0, s.pos[2] - 0.11]; P.chest = [47, 0, 3]; P.neck = [36, 0, 0]; P.head = [26, 24, 16]; const o = { pos: P.pos, yaw: s.yaw }; P.L = hw(o, add3(JOIN[0], [-0.1, 0.012, -0.02]), nrm([1, 0, 0.25]), DNV, SOFT); P.R = hw(o, add3(JOIN[6], [0.08, 0.012, 0.0]), nrm([-1, 0, 0.3]), DNV, SOFT); P.ex = 'closed'; return P; })();

// ------------------------------------------------------------------ Holmes and Watson
const OV = window.OPT || {}, EA = OV.EA || [-0.74, 1.72, -2.24], HA = OV.HA || [0.14, 0, 1.72], HYA = yawTo(HA, EA), HB = [1.3, 0, 0.62], EB = [0.42, 1.6, 1.98], HYB = yawTo(HB, EB) + 4, HF = [0.14, 0, 1.72], EF = [-0.26, 1.26, -2.02], HYF = yawTo(HF, EF), hg = (p, y, e, r = 0) => gaze(p, y, e, 1.72, r);
const CAN = { w: [0.13, 1.24, 0.33], f: [-0.2, 0.05, 1], p: [0, 1, 0], h: PAPER }, FLM = [0.09, 1.51, 0.4], PINCH = { c: [0.42, 0.5, 0.75, 0.85], s: 0.05, th: 0.62 };
const HJ = { L: { w: [0.115, 1.06, 0.35], f: [0.1, 0.9, 0.35], p: [-0.3, 0.1, -1], h: GRIP }, R: arm('back', 'R') };
const DD = K.duo([0, 0, 1.5], 0, { gap: 0.86, dist: 2.62, y: 1.78, ty: 1.36, fov: 46 }), act = K.pitch(DD, { last: 'remember', lastEx: 'sure' });
const hH = acting({ pos: HB, yaw: HYB, L: CAN, R: arm('hang', 'R') }, [
  [-9, { pos: HA, yaw: HYA, head: add3(hg(HA, HYA, [0, 0.9, -1.2]), [0, 0, 0]), ex: 'think' }], [WD('nobody', 'done') + 0.1, { pos: HA, yaw: HYA, head: gaze(HA, HYA, [RING[2].pos[0], 1.25, RING[2].pos[2]], 1.72), ex: 'think' }, { d: 0.4 }], [WD('nobody', 'hands') + 0.1, { pos: HA, yaw: HYA, head: add3(hg(HA, HYA, EA), [2, 0, 3]), ex: 'flat' }, { d: 0.32 }], [CB, { head: add3(hg(HB, HYB, EB), [1, 0, 0]), R: { w: [-0.02, 1.3, 0.36], f: [0.5, 0.7, 0.4], p: [0.6, -0.1, 0.5], h: PINCH }, ex: 'flat' }, { cut: true }], [SNUFF - 0.2, { head: add3(hg(HB, HYB, EB), [3, 0, -3]), R: { w: [0.005, 1.415, 0.375], f: [0.62, 0.68, 0.2], p: [0.6, -0.4, 0.5], h: PINCH }, ex: 'know' }, { d: 0.16 }],
  [CF, { pos: HF, yaw: HYF, head: gaze(HF, HYF, [0, 1.0, -1.05], 1.72, 0), L: arm('back', 'L'), R: arm('back', 'R'), ex: 'think' }, { cut: true }], [WD('murder', 'murder') - 0.05, { pos: HF, yaw: HYF, head: add3(hg(HF, HYF, EF), [-2, 0, 3]), L: arm('back', 'L'), R: arm('back', 'R'), ex: 'flat' }, { d: 0.26 }], [KN[0] + 0.12, { pos: HF, yaw: HYF, head: [16, -6, 0], L: arm('back', 'L'), R: arm('back', 'R'), ex: 'think' }, { d: 0.24 }],
  [CJ, { head: [15, 24, 0], ...HJ, ex: 'think' }, { cut: true }], [T('sowho') - 0.02, { head: add3(hg(HB, HYB, EB), [0, 0, 0]), ...HJ, ex: 'flat' }, { d: 0.26 }], [WD('sowho', 'did') - 0.04, { head: add3(hg(HB, HYB, EB), [-3, 0, 3]), ...HJ, ex: 'hard' }, { d: 0.24 }],
  ...act.H.filter((k) => k[0] < E0 - 0.05),
  [E1, { pos: HB, yaw: HYB, head: add3(hg(HB, HYB, EB), [2, 14, 0]), L: CAN, R: arm('hang', 'R'), ex: 'tired' }, { cut: true }], [T('beginning') + 0.02, { pos: HB, yaw: HYB, head: add3(hg(HB, HYB, EB), [-1, 0, -3]), L: CAN, R: arm('hang', 'R'), ex: 'know' }, { d: 0.28 }],
]);
const CHA = OV.CHA ?? -16, WS = RING[2], WR = base(2), EG = [-1.74, 1.42, 0.03], EGC = [-0.42, 1.27, 0.04], wg = (e, r = 0) => gaze(WS.pos, WS.yaw - 0, e, 1.2, r), WC = [DK + 0.02, 0, -0.3], EC = [DK + 0.12, 1.5, 1.5], WYC = yawTo(WC, EC);
const SHOW = (y, z = 0.33) => ({ L: { w: [0.185, y, z], f: [-0.75, 0.25, 0.45], p: [-0.3, 0, -1], h: GRIP }, R: { w: [-0.185, y, z], f: [0.75, 0.25, 0.45], p: [0.3, 0, -1], h: GRIP } });
const LOOKH = { L: { w: [0.15, 1.02, 0.3], f: [-0.1, 0.95, 0.2], p: [-0.25, 0.1, -1], h: PALM }, R: { w: [-0.15, 1.02, 0.3], f: [0.1, 0.95, 0.2], p: [0.25, 0.1, -1], h: PALM } };
const STAND = { seat: undefined, hipL: [0, 0, 2], hipR: [0, 0, -2], kneeL: 0, kneeR: 0 };
const wH = acting(WR, [
  [-9, { chest: [3, CHA, 0], head: add3(wg(EA), [0, -CHA, 0]), ex: 'calm' }], [T('nobody') - 0.08, { chest: [2, CHA, 0], head: add3(wg(EA), [-3, -CHA, 0]), ex: 'jolt' }, { d: 0.24 }], [WD('nobody', 'done') - 0.05, { chest: [3, CHA, 0], head: add3(wg(EA), [1, -CHA, 4]), ex: 'sure' }, { d: 0.26 }], [WD('nobody', 'all') - 0.06, { chest: [5, CHA, 0], head: add3(wg(EA), [3, -CHA, -3]), ex: 'grand' }, { d: 0.26 }],
  [CC, { pos: WC, yaw: WYC, ...{ seat: undefined, hipL: [0, 0, 2], hipR: [0, 0, -2], kneeL: 0, kneeR: 0 }, chest: [4, 0, 0], head: [22, 0, 0], ...SHOW(1.0, 0.3), ex: 'eager' }, { cut: true }], [T('photo') - 0.03, { pos: WC, yaw: WYC, ...{ seat: undefined, hipL: [0, 0, 2], hipR: [0, 0, -2], kneeL: 0, kneeR: 0 }, chest: [-2, 0, 0], head: add3(gaze(WC, WYC, EC, 1.58), [0, 0, 0]), ...SHOW(1.2), ex: 'eager' }, { d: 0.26 }], [WD('photo', 'photograph') - 0.04, { pos: WC, yaw: WYC, ...{ seat: undefined, hipL: [0, 0, 2], hipR: [0, 0, -2], kneeL: 0, kneeR: 0 }, chest: [1, 0, 0], head: add3(gaze(WC, WYC, EC, 1.58), [2, 0, 4]), ...SHOW(1.24, 0.38), ex: 'grand' }, { d: 0.22 }],
  [CE, { chest: [4, 0, 0], head: [-6, 0, 0], ex: 'puzz' }, { cut: true }],
  [CG, { chest: [3, 4, 0], head: [-26, 0, 0], ex: 'nervous' }, { cut: true }], [T('wasit') - 0.05, { chest: [3, 4, 0], head: [-24, 6, 3], ex: 'puzz' }, { d: 0.2 }], [WD('wasit', 'me') - 0.05, { chest: [2, 2, 0], head: add3(wg(EG), [-10, 0, 0]), ex: 'nervous' }, { d: 0.24 }], [KN[1] + 0.07, { chest: [-4, 0, 0], head: add3(wg(EG), [4, 0, 0]), ex: 'jolt' }, { d: 0.12 }], [KN[1] + 0.6, { chest: [-3, 0, 0], head: add3(wg(EG), [7, 0, -3]), ex: 'guilty' }, { d: 0.3 }], [KN[2] + 0.1, { chest: [0, 0, 0], head: add3(wg(EG), [-6, 0, 0]), ex: 'jolt' }, { d: 0.12 }], [T('good') - 0.04, { chest: [8, 0, 0], head: add3(wg(EG), [4, 0, 4]), ex: 'warm' }, { d: 0.3 }],
  [CI, { chest: [6, 0, 0], head: [34, 0, 0], ex: 'puzz' }, { cut: true }], [T('couldbe') + 0.1, { chest: [3, 0, 0], head: add3(wg(EG), [3, 0, 0]), ex: 'jolt' }, { d: 0.24 }], [WD('couldbe', 'me') - 0.04, { chest: [0, 0, 0], head: add3(wg(EG), [-4, 0, 4]), ex: 'nervous' }, { d: 0.2 }], [KN[4] + 0.04, { chest: [-4, 0, 0], head: add3(wg(EG), [5, 0, 0]), ex: 'guilty' }, { d: 0.1 }],
  ...act.W.filter((k) => k[0] < E0 - 0.05).map(([t, q, o]) => [t, { ...STAND, ...q }, o]),
  [E0, { pos: WS.pos, yaw: WS.yaw, ...sit, chest: [4, 0, 0], head: [20, 0, 0], ...LOOKH, ex: 'sure' }, { cut: true }], [T('remember') + 0.05, { pos: WS.pos, yaw: WS.yaw, ...sit, chest: [2, 0, 0], head: add3(wg(EGC), [2, 0, 3]), ...LOOKH, ex: 'sure' }, { d: 0.26 }], [WD('remember', "wouldn't") - 0.3, { pos: WS.pos, yaw: WS.yaw, ...sit, chest: [5, 0, 0], head: [22, 10, 0], ...LOOKH, ex: 'puzz' }, { d: 0.3 }], [WD('remember', "wouldn't") - 0.02, { pos: WS.pos, yaw: WS.yaw, ...sit, chest: [3, 0, 0], head: add3(wg(EGC), [0, 0, -4]), ...LOOKH, ex: 'nervous' }, { d: 0.26 }],
]);

// ------------------------------------------------------------------ the others: they hold hands, and they look where the noise was
const CEIL = [0.1, 3.2, -0.3], FLOOR = [0.1, 0.4, 0.2];
function poseG(n, t) {
  const i = SEATOF[n], g = G[n], id = K.idle(g, t), P = base(i); P.chest = [5, id.sway, 0]; let h = add3(hd(i, BALL), [-6, 0, 0]), ex = ['calm', 'calm', 'sorry', 'calm', 'calm'][n]; const to = (a, b, w, e, r = 0.2, hy = 1.24) => { const k = bump(t, a, b, r); if (k > 0) { h = lerp3(h, hd(i, w, hy), k); if (k > 0.5 && e) ex = e; } };
  const wat = [WS.pos[0], 1.3, WS.pos[2]], host = [0, 0.95, -0.6];
  if (t < CB) { h = add3(hd(i, host), [0, 0, 0]); if (n === 4) { P.chest = [-9, 6, 0]; h = add3(h, [6, 0, 0]); } to(T('nobody') + 0.1 + 0.05 * n, CB + 1, wat, n === 0 ? 'bored' : 'puzz', 0.26); }
  if (inn(t, CE, CF)) to(T('spirits') + 0.3 + 0.1 * n, CF + 1, CEIL, null, 0.4);
  if (inn(t, CF, CG)) { h = hd(i, CEIL); to(KN[0] + 0.1 + 0.04 * n, CG + 1, BALL, 'shocked' in g.exprs ? 'shocked' : 'jolt', 0.12); }
  if (n === 2 && h[0] < -13) h = [-13 + (h[0] + 13) * 0.12, h[1] * 0.8, h[2]];   // the veil hangs straight: she only lifts her chin
  if (inn(t, CG, CH)) { h = hd(i, CEIL); to(KN[1] + 0.16 + 0.05 * n, KN[2] + 0.12, wat, 'squint', 0.18); to(KN[2] + 0.12, CH + 1, CEIL, null, 0.24); if (t > KN[1] + 0.16 && t < KN[2] + 0.2) P.chest = [5, 0, (i === 1 ? -9 : i === 3 ? 9 : 0) * bump(t, KN[1] + 0.16, KN[2] + 0.3, 0.2)]; }
  if (inn(t, CI, CJ)) { h = hd(i, FLOOR); to(KN[4] + 0.04, CJ + 1, wat, 'squint', 0.1); }
  if (inn(t, E0, E1)) h = hd(i, BALL);
  P.head = add3(h, [id.head[0] * 0.5, id.head[1] * 0.3, id.head[2] * 0.5]); P.ex = ex; return P;
}
const EZ = [0.9, 1.0, -0.12], ZS = RING[5], OVER = (y, x) => ({ L: { w: [x - 0.03, y, 0.34], f: [-0.35, 0.35, 0.8], p: [-0.3, -0.9, 0.2], h: { c: [0.12, 0.2, 0.26, 0.3], s: 0.32, th: 0.05 } }, R: { w: [-x + 0.03, y, 0.34], f: [0.35, 0.35, 0.8], p: [0.3, -0.9, 0.2], h: { c: [0.12, 0.2, 0.26, 0.3], s: 0.32, th: 0.05 } } }), FING = (h) => ({ w: [-0.17, 1.14, 0.24], f: [0.05, 1, 0.12], p: [0.1, -0.1, 1], h }), zg = (r = 0) => gaze(ZS.pos, ZS.yaw, EZ, 1.22, r);
const zH = acting({ ...base(5), chest: [4, 0, 0] }, [[-9, { ex: 'calm' }], [CE, { ...OVER(0.98, 0.2), head: [-24, 0, 0], ex: 'closed' }, { cut: true }], [WD('spirits', 'spirits') - 0.05, { ...OVER(1.04, 0.24), head: add3(zg(), [-5, 0, 0]), ex: 'eager' }, { d: 0.3 }], [WD('spirits', 'everything') - 0.04, { ...OVER(1.0, 0.27), head: add3(zg(), [3, 0, 4]), ex: 'squint' }, { d: 0.26 }], [WD('spirits', 'one') - 0.08, { ...OVER(1.0, 0.24), R: FING(POINTY), head: add3(zg(), [0, 0, -3]), ex: 'sure' in G[1].exprs ? 'sure' : 'calm' }, { d: 0.24 }], [WD('spirits', 'two') - 0.08, { ...OVER(1.0, 0.24), R: FING(TWO), head: add3(zg(), [0, 0, 3]), ex: 'squint' }, { d: 0.22 }]]);

// ------------------------------------------------------------------ the spirits
const PP = [CL - 0.02, 0, 0.02], EP = [CL - 0.06, 1.5, 2.45], PIPE = CELL.pipe, HIT = (k) => ({ w: lerp3([-0.24, 1.44, 0.26], [-0.33, 1.34, 0.13], k), f: nrm(lerp3([-0.2, 0.8, 0.5], [-0.75, 0.5, 0.1], k)), p: nrm([0.2, 0.1, -1]), h: GRIP });
const swing = (t) => { let k = 0; for (const h of [KN[3]]) { const u = t - h; if (u > -0.22 && u <= 0) k = Math.max(k, ease.cubicIn(clamp((u + 0.22) / 0.22))); else if (u > 0 && u < 0.5) k = Math.max(k, 1 - ease.smooth(clamp(u / 0.34))); } return k; };
function plumb(t) { const up = ez(t, T('plumber') - 0.16, T('plumber') + 0.12), k = swing(t), nod = bump(t, WD('plumber', 'sir') - 0.05, WD('plumber', 'sir') + 0.45, 0.14); return { pos: PP, yaw: -8 + 14 * up, pitch: 0, roll: 0, lift: 0, chest: [3 - 5 * up, -10 * (1 - up), 0], neck: [-6 * up, 0, 0], head: lerp3([4, -34, 0], [-30 + 8 * nod, 8, 4], up), hipL: [0, 0, 4], hipR: [0, 0, -4], R: HIT(k), L: arm('hip', 'L'), ex: up > 0.4 ? 'warm' : 'think' in PL.exprs ? 'think' : 'calm' }; }

// ------------------------------------------------------------------ pose(t)
const place = (o, c, rot = [0, 0, 0]) => { o.position.set(...c); o.rotation.set(...rot); }, show = (c, v) => { c.root.visible = v; return v; };
const isPhoto = (t) => inn(t, FL, CC) || inn(t, CD, CE) || inn(t, LC, CTA0), flameAt = (t) => (t < SNUFF ? 1 : inn(t, CJ, LC) || t >= CTA0 ? 1 : 0), glowAt = (t) => (inn(t, CE, CJ) ? 1 : inn(t, CTA0, E0) ? 0.5 : 0.16);
function pose(t0) {
  const t = U(t0), dark = inn(t, CC, CD), cell = inn(t, CH, CI), ph = isPhoto(t), room = !dark && !cell, duo = inn(t, CTA0, E0), hol = t < FL || inn(t, CF, CG) || inn(t, CJ, LC) || duo || inn(t, E1, TAIL);
  if (show(HO, hol)) K.play(HO, t, hH(t)); if (show(WA, !cell && !inn(t, CE, CF))) { if (ph) K.play(WA, t, photoPose(2), { still: true, mute: true }); else K.play(WA, t, wH(t)); }
  if (show(VI, room)) K.play(VI, t, ph ? photoPose(0) : deadPose, { still: true, mute: true }); KNIFE.visible = !ph;
  G.forEach((g, n) => { if (!show(g, room && !duo && !(n === 1 && (inn(t, CG, CJ) || inn(t, E0, E1))))) return; if (ph) K.play(g, t, photoPose(SEATOF[n]), { still: true, mute: true }); else K.play(g, t, n === 1 && inn(t, CE, CF) ? zH(t) : poseG(n, t)); });
  if (show(PL, cell)) { K.play(PL, t, plumb(t)); PL.root.updateMatrixWorld(true); const h = wpos(PL.parts.armR.hand, [0, 0, 0]), k = swing(t), d = nrm(lerp3([-0.12, 0.95, 0.2], [-0.72, 0.66, -0.06], k)); WRENCH.position.set(...add3(h, d, -0.03)); WRENCH.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...d)); }
  WRENCH.visible = cell; ROOM.R.visible = room; ROOM.front.visible = inn(t, CF, CG) || t < CB; ROOM.cam.visible = !ph; CHAIRS.forEach((c, i) => { c.visible = room && !(i === 0 && (inn(t, CF, CG) || t < CB)) && !(i === 2 && inn(t, CE, CF)) && !(i === 5 && (inn(t, CG, CJ) || inn(t, E0, E1))); }); ROOM.ball.set(ph ? 0.3 : glowAt(t), ph ? 0 : t); ROOM.pend(t); ROOM.ball.g.visible = !duo; LAMP.g.visible = cell; LAMP.set(1);
  const wc = hol && !inn(t, CF, CG) && !duo && !inn(t, CJ, LC); CANDLE.g.visible = room && !ph; if (wc) { HO.root.updateMatrixWorld(true); place(CANDLE.g, add3(wpos(HO.parts.armL.hand), [0.0, 0.028, 0.03])); } else place(CANDLE.g, inn(t, CJ, LC) ? [1.92, 0.965, 0.42] : [1.92, 0.965, 0.42]); CANDLE.set(flameAt(t), t);
  const pr = dark || inn(t, CJ, LC); PRINT.g.visible = pr; if (dark) { WA.root.updateMatrixWorld(true); const a = wpos(WA.parts.armL.hand), b = wpos(WA.parts.armR.hand), m = lerp3(a, b, 0.5); place(PRINT.g, add3(m, [0, 0.02, 0.055]), [-0.1, WYC * D2R, 0]); } else if (pr) { HO.root.updateMatrixWorld(true); const h = wpos(HO.parts.armL.hand); place(PRINT.g, add3(h, [0.012, 0.175, 0.045]), [-0.06, HYB * D2R + 0.04, -0.07]); }
}

// ------------------------------------------------------------------ the camera
const A = look(EA, OV.TA || [0.1, 1.12, 0.0], OV.FA || 50, 0.04), SB = look(EB, [1.3, 1.48, 0.7], 43, 0.16), O0 = look([0, 6.0, 0.03], [0, 0.8, 0], 36, 0.01, { lit: { focus: [0, 0.8, 0], shadow: 2.4 } }), SC = look(EC, [DK + 0.0, 1.38, -0.3], 43, 0.12), O1 = look([0, 6.05, 0.4], [0, 0.8, 0.37], 36, 0.01, { lit: { focus: [0, 0.8, 0], shadow: 2.4 } }), SE = look(EZ, [-0.6, 1.08, 0.18], 43, 0.06), SF = look(EF, [0.05, 1.02, 0.2], 47, 0.05), SG = look(EG, [0.55, 1.1, 0.03], 49, 0.05), SP0 = look([CL - 0.06, FLOOR2 + 0.36, 2.45], [CL - 0.06, FLOOR2 + 0.2, 0], 44, 0.05), SP = look(EP, [CL - 0.06, 1.34, 0], 44, 0.06), SJ = look(EB, [1.24, 1.46, 0.68], 43, 0.16), O2 = look([-0.045, 6.75, 0.03], [-0.045, 0.8, 0], 36, 0.01, { lit: { focus: [0, 0.8, 0], shadow: 2.4 } }), SL = look(EGC, [0.6, 1.14, 0.03], 45, 0.14);
const shots = [[0, A, nudge(A, 0.05)], [CB, SB, nudge(SB, 0.04)], [FL, O0, O0], [CC, SC, nudge(SC, 0.05)], [CD, O1, nudge(O1, 0.03)], [CE, SE, nudge(SE, 0.05)], [CF, SF, nudge(SF, 0.05)], [CG, SG, nudge(SG, 0.14)], [CH, SP0, SP], [CH2, SP, nudge(SP, 0.04)], [CI, SG, nudge(SG, 0.05)], [CJ, SJ, nudge(SJ, 0.04)], [LC, O2, O2], [CTA0, DD.cam, nudge(DD.cam, 0.05)], [E0, SL, nudge(SL, 0.05)], [E1, SB, nudge(SB, 0.03)], [TAIL, A, A]];
function light(t0, cs, prac) {
  const t = U(t0);
  if (isPhoto(t)) { prac.put([0.3, 3.6, 0.2], '#ffffff', 1.35, 7, 0.75); for (const [x, z] of [[-0.75, -0.7], [0.75, -0.7], [-0.8, 0.6], [0.8, 0.6]]) prac.put([x, 2.5, z], '#ffffff', 0.55, 3.4, 1.0); return; }
  if (inn(t, CC, CD)) { prac.put([DK - 0.75, 2.2, 0.1], '#ff2410', 3.4, 4.6, 1.1); prac.put([DK + 0.9, 1.7, 1.0], '#ff3418', 1.5, 3.6, 1.2); prac.put([DK - 0.5, 2.3, -0.9], '#ff2410', 1.6, 2.6, 1.2); return; }
  if (inn(t, CH, CI)) { prac.put([CL + 0.62, 0.95, 0.35], '#ffb45c', 1.6, 3.4, 1.2); prac.put([CL - 0.5, 2.0, 1.4], '#ffd09a', 1.0, 3.4, 1.3); prac.put([CL + 0.9, 2.1, -0.9], '#7fa0dc', 0.8, 2.6, 1.4); prac.put([CL, FLOOR2 + 0.8, 1.2], '#8fb4f4', 0.7, 2.4, 1.3); return; }
  prac.put([0.1, 2.5, -1.9], '#8fb4f4', 1.5, 3.8, 1.2);
  if (inn(t, CE, CJ)) { const f = 1 + 0.06 * Math.sin(t * 2.3) + 0.35 * KN.reduce((s, k) => s + (t > k ? Math.exp(-(t - k) * 6) : 0), 0); prac.put([0, 1.04, 0], '#a4e4d6', 0.62 * f, 2.0, 1.1); if (inn(t, CF, CG)) { prac.put([-0.6, 2.3, -1.2], '#a8c4f4', 0.8, 3, 1.3); prac.put([0.5, 1.9, 1.0], '#ffbf80', 0.75, 2.4, 1.3); } else prac.put([cs.eye[0] * 0.6, 2.0, cs.eye[2] + 0.5], '#ffd2a0', 0.95, 3.0, 1.2); return; }
  const k = flameAt(t), on = inn(t, CB, SNUFF) ? 1 : k; if (inn(t, CB, FL) || inn(t, CJ, LC) || inn(t, E1, TAIL)) { const c = CANDLE.g.position.toArray(); prac.put(inn(t, CJ, LC) ? [0.86, 1.95, 1.45] : add3(c, [-0.16, 0.46, 0.44]), '#ffb45c', (inn(t, CJ, LC) ? 0.85 : 1.0) * on, 2.8, 1.15); prac.put([0.6, 2.1, 1.7], '#ffd9a8', 0.5 * on, 2.6, 1.3); return; }
  if (inn(t, CTA0, E0)) { prac.put([-0.8, 2.3, 3.0], '#ffdcae', 1.15, 4.0, 1.3); prac.put([1.4, 1.7, 0.7], '#ffb45c', 0.9, 2.6, 1.3); prac.put([0.35, 1.9, 0.1], '#ffc98c', 0.9, 2.0, 1.3); return; }
  if (inn(t, E0, E1)) { prac.put([-0.3, 1.9, 0.6], '#ffcf98', 1.1, 2.6, 1.3); prac.put([0, 1.02, 0], '#7fe6d4', 0.3, 1.6, 1.2); return; }
  const cd = CANDLE.g.position.toArray(); prac.put(add3(cd, [-0.1, 0.5, -0.4]), '#ffb45c', 1.35 * (1 + 0.03 * Math.sin(t * 11)), 3.4, 1.1); prac.put([0.35, 2.15, -1.85], '#ffe0b4', 1.5, 1.9, 1.1); prac.put([EA[0] * 0.8, 2.5, -2.0], '#ffd2a0', 0.7, 2.6, 1.2); prac.put([0.2, 2.4, 0.2], '#ffcf98', 0.5, 2.6, 1.3);
}

// ------------------------------------------------------------------ the photograph, as an object
function mat(X, hole, tilt = 0, bd = 34) {
  const { g, W, H, S } = X, [x0, y0, x1, y1] = hole.map((v) => v * S), cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, w = x1 - x0, h = y1 - y0, b = bd * S; g.save();
  g.globalCompositeOperation = 'color'; g.globalAlpha = 0.9; g.fillStyle = '#8a6c48'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 1; const v = g.createRadialGradient(cx, cy, h * 0.24, cx, cy, h * 0.66); v.addColorStop(0, '#ffffff'); v.addColorStop(0.6, '#e6dccb'); v.addColorStop(1, '#54463a'); g.fillStyle = v; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  const box = (k) => { g.moveTo(-w / 2 - k, -h / 2 - k); g.lineTo(w / 2 + k, -h / 2 - k); g.lineTo(w / 2 + k, h / 2 + k); g.lineTo(-w / 2 - k, h / 2 + k); g.closePath(); }, big = () => { g.moveTo(-W * 2, -H * 2); g.lineTo(W * 2, -H * 2); g.lineTo(W * 2, H * 2); g.lineTo(-W * 2, H * 2); g.closePath(); };
  g.translate(cx, cy); g.rotate(tilt); g.fillStyle = '#0d0b0d'; g.beginPath(); big(); box(b); g.fill('evenodd'); g.fillStyle = '#d8cdb6'; g.beginPath(); box(b); box(0); g.fill('evenodd'); g.lineWidth = 2 * S; g.strokeStyle = 'rgba(30,20,12,0.55)'; g.beginPath(); box(0); g.stroke(); g.restore();
}
let NAMES = [];
function who(X) { const { g, S, toScreen, font } = X; for (const [c, at, nm] of NAMES) { const [x, y] = toScreen(wpos(c.parts.chest, at)); g.save(); g.font = font(600, 27); g.letterSpacing = `${3.5 * S}px`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 6 * S; g.strokeStyle = 'rgba(6,7,11,0.8)'; g.fillStyle = 'rgba(244,236,220,0.78)'; g.strokeText(nm, x, y); g.fillText(nm, x, y); g.restore(); } }
function under(t0, X) {
  const t = U(t0), { g, W, H } = X; if (window.OPT?.raw) return;
  if (inn(t, FL, CC)) { const k = Math.exp(-(t - FL) * 9); g.save(); g.fillStyle = `rgba(255,255,255,${0.85 * k})`; g.fillRect(0, 0, W, H); g.restore(); }
  if (inn(t, CB, FL) && t > SNUFF) { g.save(); g.fillStyle = `rgba(3,5,10,${0.82 * ez(t, SNUFF, SNUFF + 0.09)})`; g.fillRect(0, 0, W, H); g.restore(); }
  if (inn(t, LC, CTA0)) NAMES = [[VI, [0, 0.4, -0.4], 'THE VICTIM'], [WA, [0.36, 0.4, -0.1], 'WATSON']]; else NAMES = [];
  if (inn(t, CD, CE)) mat(X, [66, 74, 1014, 1366], -0.012); if (inn(t, LC, CTA0)) { mat(X, [30, 44, 1050, 1876], 0, 20); who(X); }
}
const jolt = (t) => { let y = 0; KN.forEach((k, i) => { const u = t - k; if (u > 0 && u < 0.5 && i !== 3) y += 0.006 * Math.exp(-u * 11) * Math.sin(u * 60); }); return y ? [0, y, 0] : null; };

await K.finish({
  pose, shots, light, under, jolt, noFace: (c, t) => c === VI && !isPhoto(U(t)), tail: TAIL, movers: [CANDLE.g, PRINT.g, WRENCH], rim: [[0.2, 0.6, -0.8], '#9fc0ff', 0.8],
  grade: (t, G0) => { const u = U(t); if (inn(u, FL, CC)) return { expo: G0.expo * 1.15, sat: 0.7, con: 1.15, vig: 0.7 }; if (isPhoto(u)) return { expo: G0.expo * 1.32, sat: 0, con: 1.08, vig: 0.2, bloom: 0.12 }; if (inn(u, CC, CD)) return { expo: G0.expo * 1.0, sat: 1.05, con: 1.08 }; if (inn(u, CE, CJ) && !inn(u, CH, CI)) return { expo: G0.expo * 1.06, sat: 0.92 }; return { expo: G0.expo * 1.05, sat: 0.92 }; },
  hot: /^(nobody|holding|hands|dark|photograph|let|go|spirits|everything|one|two|murder|me|good|nearly|done|which|number|sherlock|watson|remember|beginning)$/,
  spk: { zora: ['MADAME ZORA', '#c3a9dd'], plumber: ['THE PLUMBER', '#a9b9d9'] },
  hooks: [[-1, CB - 0.02, ['We were all', 'holding hands.'], '#e2493c', ['holding', 'hands.'], 0.066, 96]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'MEDIUM', 'WIDOW', 'NEPHEW', 'DOCTOR'][i], at: [[0.04, 0.4, -0.36], [0.02, 0.4, -0.35], [0.02, 0.4, -0.45], [0, 0.4, -0.45], [-0.04, 0.4, -0.36]][i] })),
  numbers: [[LC, CTA0, { delay: 0.1, step: 0.06, r: 39 }]], count: [C0, C1], countAt: [0.5, 0.5],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.22 },
  thumb: { t: FL + 0.29, cam: look([0, 6.15, 0.03], [0, 0.8, 0], 36, 0.01, { lit: { focus: [0, 0.8, 0], shadow: 2.4 } }), words: [['Nobody let go.', 0.085, 138, '#f4ecdc'], ['Who did it?', 0.925, 132, '#e2493c']] },
  cues: { CB, FL, CC, CD, CE, CF, CG, CH, CH2, CI, CJ, LC, CTA0, E0, E1, TAIL, C0, SNUFF, KN },
});
void toon; void spring; void headOf; void toWorld; void pointAt; void mixHand; void FISTY; void group; void add; void FLM; void lerp;
