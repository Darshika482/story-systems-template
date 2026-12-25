// The Only Witness, case 17: THE LIFT. The game: a lady on the telephone saw the killer get out of the lift "on the first floor". The dial over the
// lift says G 1 2 3 4, the first landing has a brass 1 on it, Watson runs up one flight and finds a Colonel who has been in the bath since Tuesday.
// The lady can count. She is also, for two seconds, seen standing in the street she is ringing from. That is all the film ever says about it.
import { boot, THREE, clamp, lerp, ez, ease, spring, PRESETS, look, nudge, acting, arm, add3, lerp3, nrm, sub3, wpos, toLocal, toWorld, gaze, bare, gloves, GRIP, SOFT, FISTY, POINTY, PAPER, D2R } from '../witness/engine.js';
import { group, handset, cord, newspaper, umbrella, knife, halo } from './lib/kit.js';
import { buildLobby, buildLanding, LX, LZ, RISE, RUN } from './lib/lobby.js';
import { buildBathroom, buildTub, dressBather, briar, blob, TUB, BX } from './lib/bath.js';
import { buildNewYork, NX } from './lib/newyork.js';
import { buildHouse, buildCage, HX, RH, TUBH } from './lib/house.js';
import { dressWitness, dressLiftboy, halfHat, cuffs, buttonhole, gown, divaHair, flatIron, smile, makeup, tash } from './lib/people.js';
import { bowler, buildCard } from '../s7e2/lib/club.js';
import { buildStick, rod, combed, bodice } from '../s7e6/lib/hotel.js';
import { shawl } from '../s7e5/lib/workshop.js';
import { pearls } from '../s7e1/lib/hall.js';

const K = await boot({ lights: 8 }), { scene, T, TE, WD, DUR } = K, inn = (t, a, b) => t >= a && t < b, COL = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === 'string' ? new THREE.Color(v) : v]));
const C2 = T('going') - 0.54, C3 = T('depends') - 0.17, C4 = T('follow') - 0.14, C5 = T('follow') + 1.56, C6 = T('got') - 0.41, C7 = TE('got') + 0.14, C8 = T('certain') - 0.42, C9 = T('count') - 0.2, C10 = T('five') - 0.22, C11 = T('sowho') - 0.25, CTA0 = T('comment') - 0.13, E0 = T('clean') - 0.14, E1 = T('which') - 0.14, TAIL = TE('which') + 0.01;
const C0 = TE('sowho') + 0.26, U = (t) => (t >= TAIL ? t - DUR : t);

// ------------------------------------------------------------------ five places
const LOB = buildLobby(scene), LAN = buildLanding(scene), BTH = buildBathroom(scene), NY = buildNewYork(scene), HSE = buildHouse(scene), CAGE = buildCage(scene), TUB1 = buildTub(scene, TUB.pos, TUB.ry * D2R);
const F0 = { fogN: 60, fogF: 300, night: 0 }, MOOD = {
  lobby: COL({ ...F0, top: '#0c0a10', hor: '#14101a', sun: '#ffdcae', sunI: 1.75, hemiS: '#8d86a0', hemiG: '#4a3422', hemiI: 0.5, fog: '#14101a' }), landing: COL({ ...F0, top: '#0c0810', hor: '#160e16', sun: '#ffcf9c', sunI: 1.35, hemiS: '#8672a0', hemiG: '#3c2020', hemiI: 0.46, fog: '#160e16' }),
  bath: COL({ ...F0, top: '#0a1410', hor: '#0e1a16', sun: '#ffe2b8', sunI: 1.5, hemiS: '#9ccab8', hemiG: '#2c4c3c', hemiI: 0.6, fog: '#0e1a16' }), york: COL({ ...F0, top: '#0a0e28', hor: '#2a2350', sun: '#ffd2a0', sunI: 1.7, hemiS: '#8f88d8', hemiG: '#54304c', hemiI: 0.62, fog: '#1a1a3c' }),
  house: COL({ ...F0, top: '#0b1230', hor: '#24325e', sun: '#ffe2ba', sunI: 2.0, hemiS: '#a8b0dc', hemiG: '#5a4a44', hemiI: 0.95, fog: '#141c3a' }) };

// ------------------------------------------------------------------ the people
const HO = K.holmes(), WA = K.watson(); bowler(WA, '#4e3826', '#26190f'); const STICK = buildStick(scene, 0.9), FOAM1 = [blob(WA.parts.headJ, [0.03, 0.292, 0.01], 1.25, 5), blob(WA.parts.chest, [0.165, 0.5, 0.01], 1.15, 9, 0.8), blob(WA.parts.headJ, [-0.115, 0.19, 0.06], 0.6, 12)];
const WI = K.person({ name: 'witness', h: 0.98, belly: 1.0, skin: '#e8b99a', hair: '#cfa862', hairStyle: 'short', style: 'none', top: '#6d1a2c', pants: '#3a2228', shoes: '#17110f', browColor: '#9a6a34', years: { age: 0.95 } }, 'witness'); dressWitness(WI); gloves(WI, '#17594d', 1.26);
const BY = K.person({ name: 'liftboy', h: 0.9, belly: 0.9, skin: '#efc3a2', hair: '#7a4a2a', hairStyle: 'short', style: 'shirt', top: '#74202c', pants: '#1c1a26', browColor: '#6a3e22', years: { age: 0.12 } }, 'liftboy'); dressLiftboy(BY); smile(BY, '#efc3a2'); gloves(BY, '#d9d3c4', 1.22); cuffs(BY, '#74202c');
const PA = K.person({ name: 'passenger', h: 1.0, belly: 1.06, skin: '#a7aaa2', hair: '#4c4a4a', hairStyle: 'short', style: 'suit', suit: { cut: 'lounge', lapel: '#22252f', vest: '#3a3f4e', tie: '#4a4f66', chain: true, square: false }, top: '#2a2e3a', pants: '#20232c', browColor: '#4c4a4a', years: { age: 1.1, lines: true } }, 'passenger'); halfHat(bowler(PA, '#17171d', '#0c0c10')); tash(PA, '#4a4848'); buttonhole(PA); bare(PA, '#a7aaa2', 1.14); knife(PA.parts.chest, [-0.012, 0.298, 0.124], [0, 0, 0], 1.2, '#e2d6ba').quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(...nrm([-0.42, 0.5, 0.76]))); const BROL = umbrella(scene);
const SKC = '#d7a68e', CO = K.person({ name: 'colonel', h: 1.02, belly: 1.14, skin: SKC, hair: '#a9a59b', hairStyle: 'bald', style: 'none', top: SKC, top2: SKC, pants: SKC, browColor: '#a9a59b', years: { age: 1.15, lines: true } }, 'colonel'); dressBather(CO); bare(CO, SKC, 1.18); const PIPE = briar(scene);
const SI = K.person({ name: 'singer', h: 1.03, belly: 1.2, skin: '#e9b99c', hair: '#5a1f18', hairStyle: 'short', style: 'none', top: '#a8485c', pants: '#8a3a4c', browColor: '#5a1f18', years: { age: 0.6 } }); gown(SI, '#a8485c', '#e0c79a'); divaHair(SI, '#5a1f18'); makeup(SI, { lips: '#a81c30', rouge: '206,70,74', shadow: '96,70,120' }); bare(SI, '#e9b99c', 1.12);
const BU = K.person({ name: 'butler', h: 1.07, belly: 0.88, skin: '#dcb498', hair: '#5f5c58', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#17171e', pants: '#17171e', browColor: '#5a564e', years: { age: 1.25, lines: true } }); gloves(BU, '#e9e4d8', 1.24);
const WD_ = K.person({ name: 'widow', h: 1.0, belly: 0.92, skin: '#e8cab4', hair: '#4c4640', hairStyle: 'bun', style: 'shirt', top: '#17151d', pants: '#17151d', browColor: '#4c4640', years: { age: 0.75 } }); bodice(WD_, '#17151d', '#3a3444'); shawl(WD_, '#1a1722'); pearls(WD_, '#d8d2c4'); makeup(WD_, { lips: '#8a2a38', rouge: '190,80,80', k: 0.6 }); bare(WD_, '#e8cab4', 1.06);
const BK = K.person({ name: 'banker', h: 1.03, belly: 1.12, skin: '#e2ae90', hair: '#bdb8ac', hairStyle: 'short', style: 'suit', suit: { cut: 'dinner', square: true }, top: '#171820', pants: '#171820', browColor: '#9a9488', years: { age: 1.0, lines: true } }); combed(BK, '#c6c1b5'); bare(BK, '#e2ae90', 1.16);
const GUESTS = [SI, BU, WD_, CO, BK], IRON = flatIron(scene), PAPERS = newspaper(scene, 'THE EVENING', 5, 0.62, 0.42), CARD = buildCard(scene, '8', '\u2660', 1.5), FAN = group(scene), PUFFS = [...Array(6)].map(() => halo(scene, [0, 0, 0], 0.16, 0.3, '#aab4bc')), STEAMS = [...Array(4)].map(() => halo(scene, [0, 0, 0], 0.3, 0.3, '#c8d8e8')); IRON.scale.setScalar(1.25); for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.21, c = buildCard(FAN, '', '', 1.5); c.position.set(Math.sin(a) * 0.085, Math.cos(a) * 0.085, -0.0025 * i); c.rotation.z = -a; }

// ------------------------------------------------------------------ two telephones and what holds them
const HS = { WI: handset(WI.parts.headJ, '#17171f'), HO: handset(HO.parts.headJ, '#17171f') }, CORD = { WI: cord(scene, '#17171f', 0.006), HO: cord(scene, '#17171f', 0.005) }; HS.WI.position.set(-0.112, 0.08, 0.006); HS.HO.position.set(0.108, 0.086, 0.004); HS.HO.scale.x = -1;
const held = (sd, h, K_ = 1.2) => { const s = sd === 'R' ? 1 : -1, f = nrm([0.16 * s, 0.74, 0.62]), p = nrm([1 * s, -0.16, -0.1]), gp = [h.position.x - 0.056 * s, h.position.y - 0.05, h.position.z + 0.06], w = add3(add3(gp, f, -0.078 * K_), p, -0.034 * K_); return { w: [-0.2 * s, 1.55, 0.05], f, p, h: { c: [0.62, 0.66, 0.7, 0.76], s: 0.08, th: 0.5 }, raw: { space: 'headJ', ik: w, pole: [-0.75 * s, -0.7, 0.35] }, aim: { space: 'headJ', finger: f, palm: p } }; };
const PH_W = held('R', HS.WI, 1.26), PH_H = held('L', HS.HO, 1.12);
const wire = (c, h, cd, end, sag = 0.22) => { c.root.updateMatrixWorld(true); const a = wpos(h, h.userData.tail), b = wpos(h, add3(h.userData.tail, [0, -0.06, 0.02])), m = lerp3(b, end, 0.5); cd.set([a, b, [lerp(b[0], end[0], 0.28), Math.min(b[1], end[1]) - sag * 0.62, lerp(b[2], end[2], 0.28)], [m[0], Math.min(b[1], end[1]) - sag * 0.86, m[2]], [lerp(b[0], end[0], 0.82), end[1] - sag * 0.3, lerp(b[2], end[2], 0.82)], end]); };

// ------------------------------------------------------------------ the lady on the telephone
const WP = [NX + 0.05, 0, 0.75], WY = 17, EA = [NX + 0.34, 1.56, 2.3], EE = [NX + 0.3, 1.35, 5.4], wb = { pos: WP, yaw: WY, chest: [2, 3, 0], R: PH_W, hipL: [-2, 4, 5], hipR: [2, -4, -4], kneeL: 4, kneeR: 2 };
const wg = (e, d = [0, 0, 0]) => add3(gaze(WP, WY, e, 1.56), d), FARW = [NX + 1.5, 1.42, 3.4], HAND = (x, y, z, f, p, h = SOFT) => ({ w: [x, y, z], f: nrm(f), p: nrm(p), h });
const aWI = acting({ ...wb, L: HAND(0.2, 1.2, 0.22, [-0.6, 0.7, 0.2], [-0.3, 0.1, -1], GRIP) }, [
  [-9, { head: wg(FARW, [1, -4, -5]), ex: 'squint' }],
  [T('first') - 0.1, { head: wg(FARW, [-4, 0, -2]), L: HAND(0.3, 1.27, 0.3, [0.5, 0.55, 0.8], [-0.35, 0.85, 0.25], PAPER), chest: [4, 2, 0], ex: 'boast' }, { d: 0.36 }],
  [WD('first', 'he') - 0.12, { head: wg(FARW, [2, -5, -6]), L: HAND(0.27, 1.13, 0.3, [0.3, -0.1, 1], [-0.7, 0.6, 0.1], PAPER), ex: 'short' }, { d: 0.36 }],
  [2.5, { head: wg(FARW, [-3, 2, -1]), L: HAND(0.32, 1.26, 0.28, [0.6, 0.6, 0.6], [-0.4, 0.8, 0.3], PAPER), chest: [4, 2, 0], ex: 'boast' }, { d: 0.36 }],
  [TE('first') + 0.02, { head: wg(FARW, [2, -2, -4]), L: HAND(0.2, 1.16, 0.24, [-0.6, 0.6, 0.3], [-0.3, 0.1, -1], GRIP), ex: 'squint' }, { d: 0.42 }],
  [C9, { head: wg(EE, [-2, 10, -4]), L: HAND(0.235, 1.0, 0.04, [-0.55, -0.55, 0.3], [-0.9, 0, -0.3], SOFT), chest: [1, -2, 1], pelvis: [0, 0, -3], ex: 'bored' }, { cut: true }],
  [T('count') + 0.34, { head: wg(EE, [-4, 6, -8]), L: HAND(0.235, 1.0, 0.04, [-0.55, -0.55, 0.3], [-0.9, 0, -0.3], SOFT), chest: [0, -3, 2], pelvis: [0, 0, -3], ex: 'boast' }, { d: 0.42 }],
]);

// ------------------------------------------------------------------ the lift: one going up, one not
const PP = [-0.3, 0, -0.74], BP = [0.36, 0, -0.56], EL = [0.02, 1.52, 3.72];
const deadPose = { pos: PP, yaw: 4, pitch: 0, roll: 0.8, lift: 0, chest: [1, 0, 0], pelvis: [0, 0, 0], neck: [4, 0, 0], head: [7, -5, 5], hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, L: HAND(0.14, 1.1, 0.2, [-0.85, 0.1, 0.5], [-0.3, -0.2, -1], SOFT), R: arm('hang', 'R', { h: SOFT }), ex: 'closed' };
const GATE = [0.5735, 1.06, -0.15], gl = toLocal(BP, -10, GATE), GL = { w: add3(gl, [0.0, -0.045, -0.082]), f: nrm([0.1, 0.5, 0.86]), p: nrm([1, 0.1, -0.1]), h: { c: [0.5, 0.55, 0.6, 0.62], s: 0.05, th: 0.4 }, pole: [0.9, -0.7, -0.4] }, bb = { pos: BP, yaw: -10, chest: [2, 0, 0], L: GL }, bg = (e, d = [0, 0, 0]) => add3(gaze(BP, -10, e, 1.5), d);
const aBY = acting(bb, [[-9, { head: bg(EL), R: HAND(-0.17, 0.82, 0.08, [0, -1, 0.15], [1, 0, 0], SOFT), ex: 'beam' }], [T('going') - 0.12, { head: bg(EL, [2, 2, -7]), chest: [6, 3, 0], R: HAND(-0.17, 1.05, 0.3, [-0.1, 0.3, 0.95], [0.25, 0.9, -0.3], PAPER), ex: 'beam' }, { d: 0.36 }], [WD('going', 'sir') - 0.08, { head: bg(EL, [-3, 0, 5]), chest: [2, 2, 0], R: HAND(-0.17, 1.13, 0.3, [-0.1, 0.62, 0.78], [0.25, 0.75, -0.55], PAPER), ex: 'beam' }, { d: 0.38 }], [C3, { head: bg([0.06, 1.72, 0.6], [0, 0, 3]), R: HAND(-0.17, 0.82, 0.08, [0, -1, 0.15], [1, 0, 0], SOFT), ex: 'beam' }, { cut: true }], [E0, { head: bg([-0.3, 1.5, 3.6], [0, 0, -4]), R: HAND(-0.17, 0.82, 0.08, [0, -1, 0.15], [1, 0, 0], SOFT), ex: 'beam' }, { cut: true }]]);
const boyIdle = (t) => { const p = aBY(t); if (t < CTA0 - 1 && t > C3) return p; if (t >= CTA0) { const i = K.idle(BY, t, 0.35); return { ...p, head: add3(p.head, i.head) }; } return p; };

// the cover: the same lift, with the two of them standing closer together than it really needs
let COVER = false; const CP = { ...deadPose, pos: [-0.2, 0, -0.5], yaw: 7 }, CB_ = [0.262, 0, -0.34], CBY = { ...boyIdle(-9), pos: CB_, yaw: -9, chest: [2, 0, 0], head: add3(gaze(CB_, -9, [0, 1.42, 2.4], 1.5), [0, 0, -5]), R: HAND(-0.235, 1.3, 0.2, [0.02, 1, 0.05], [-0.1, 0.05, 1], POINTY), L: arm('hang', 'L', { h: SOFT }), ex: 'beam' };

// ------------------------------------------------------------------ Holmes and Watson, talking to you
const DD = K.duo([0, 0, 1.55], 0, { gap: 0.9, dist: 2.98, y: 1.5, ty: 1.34, fov: 44 }), act = K.pitch(DD, { last: 'clean', lastEx: 'hurt' });

// ------------------------------------------------------------------ Holmes: at the lift, then at the porter's telephone
const H1 = [0.1, 0, 0.5], HB = [1.3, 0, 1.6], HYB = 6, EH = [2.14, 1.6, 3.8], E3 = [0.02, 1.68, -2.35], hg = (e, d = [0, 0, 0]) => add3(gaze(HB, HYB, e, 1.72), d), h1 = (w, d = [0, 0, 0]) => add3(gaze(H1, 180, w, 1.72), d), FARH = [-0.4, 1.6, 4.4], REVERS = { ...arm('lapel', 'R'), w: [-0.075, 1.27, 0.2] };
const aHO = acting({ pos: H1, yaw: 180, chest: [3, 0, 0] }, [
  [-9, { head: h1(headless(PP, 1.3)), R: arm('lapel', 'R'), L: arm('back', 'L'), ex: 'think' }],
  [T('depends') + 0.06, { head: h1([0.36, 1.5, -0.56], [0, 0, 0]), R: HAND(-0.2, 1.33, 0.25, [0.12, 1, 0.14], [0.72, 0.02, 0.68], POINTY), L: arm('back', 'L'), ex: 'flat' }, { d: 0.42 }],
  [WD('depends', 'he') - 0.1, { head: h1(headless(PP, 1.62), [0, 0, -4]), R: HAND(-0.2, 1.3, 0.26, [0.06, 1, 0.3], [0.72, -0.06, 0.68], POINTY), L: arm('back', 'L'), ex: 'know' }, { d: 0.42 }],
  [C8, { pos: HB, yaw: HYB, chest: [2, -2, 0], head: hg(FARH, [2, 0, 5]), L: PH_H, R: arm('lapel', 'R'), ex: 'think' }, { cut: true }],
  [WD('certain', 'quite') - 0.06, { pos: HB, yaw: HYB, chest: [3, -2, 0], head: hg(FARH, [-3, 3, 2]), L: PH_H, R: arm('open', 'R', { w: [-0.25, 1.16, 0.28] }), ex: 'flat' }, { d: 0.4 }],
  [WD('certain', 'madam') - 0.04, { pos: HB, yaw: HYB, chest: [2, -2, 0], head: hg(FARH, [1, -2, 7]), L: PH_H, R: arm('open', 'R', { w: [-0.22, 1.1, 0.26] }), ex: 'think' }, { d: 0.4 }],
  ...act.H.filter((k) => k[0] < E0 - 0.05),
  [E1, { pos: HB, yaw: HYB, chest: [4, -2, 0], head: hg(FARH, [5, 0, 6]), L: PH_H, R: arm('lapel', 'R'), ex: 'tired' }, { cut: true }],
  [WD('which', 'madam') - 0.06, { pos: HB, yaw: HYB, chest: [3, -2, 0], head: hg(FARH, [0, 3, 3]), L: PH_H, R: arm('lapel', 'R'), ex: 'flat' }, { d: 0.4 }],
  [WD('which', 'which') - 0.06, { pos: HB, yaw: HYB, chest: [2, -2, 0], head: hg(FARH, [-3, -2, 5]), L: PH_H, R: arm('open', 'R', { w: [-0.25, 1.17, 0.28] }), ex: 'think' }, { d: 0.4 }],
]);
function headless(p, y) { return [p[0], y, p[2]]; }

// ------------------------------------------------------------------ Watson: up the stairs, through a door, and back with some of it still on him
const S1 = [-2.36, 0, 1.12], SY1 = 58, E4 = [-0.72, 1.42, 3.5], L0 = LX - 0.14, WB2 = [BX - 0.02, 0, 1.46], W2 = [-0.42, 0, 1.9], E12 = [0.25, 1.52, 3.78], TURN = WD('follow', 'me') - 0.24;
const leg = (u, sw) => (sw ? [u < 0.45 ? lerp(4, -62, ease.smooth(u / 0.45)) : lerp(-62, -38, ease.smooth((u - 0.45) / 0.55)), u < 0.45 ? lerp(18, 86, ease.smooth(u / 0.45)) : lerp(86, 46, ease.smooth((u - 0.45) / 0.55))] : [lerp(-38, 4, ease.smooth(u)), lerp(46, 18, ease.smooth(u))]);
const climb = (k) => { const i = Math.floor(k), u = k - i, e = ((i % 2) + 2) % 2 === 0, a = leg(u, e), b = leg(u, !e); return { hipL: [a[0], 0, 3], kneeL: a[1], hipR: [b[0], 0, -3], kneeR: b[1], chest: [12, e ? 5 : -5, 0] }; };
const UPST = HAND(-0.3, 1.63, 0.2, [0.1, 0.45, 0.88], [1, 0.1, -0.1], GRIP), LEAN = HAND(-0.27, 1.6, 0.1, [0.05, 0.9, 0.42], [1, 0.1, -0.1], GRIP), NEWEL = HAND(0.355, 1.242, 0.25, [0.75, -0.12, 0.66], [0.06, -1, 0.02], { c: [0.14, 0.18, 0.2, 0.24], s: 0.14, th: 0.3 }), sg = (e, d = [0, 0, 0]) => add3(gaze(S1, SY1, e, 1.6), d);
const aWA = acting({ pos: S1, yaw: SY1, hipL: [-30, 0, 16], kneeL: 42, hipR: [2, 0, -5], kneeR: 2, chest: [4, 0, -2] }, [
  [-9, { head: sg([-0.2, 1.7, 2.4]), R: HAND(-0.33, 1.44, 0.17, [0.05, 0.42, 0.9], [1, 0.1, -0.1], GRIP), L: NEWEL, ex: 'eager' }],
  [T('follow') - 0.02, { head: sg([-0.2, 1.7, 2.4], [-3, 0, 3]), R: UPST, L: NEWEL, ex: 'sure' }, { d: 0.38 }],
  [WD('follow', 'follow') - 0.1, { head: sg([-0.2, 1.7, 2.4], [2, 2, -3]), R: HAND(-0.34, 1.56, 0.12, [0.0, 0.6, 0.75], [1, 0.1, -0.1], GRIP), L: HAND(0.14, 1.16, 0.36, [-0.3, 0.5, 0.82], [-0.1, 0.8, -0.55], PAPER), ex: 'eager' }, { d: 0.36 }],
  [TURN - 0.12, { head: sg([-0.2, 1.7, 2.4], [0, 4, 0]), R: HAND(-0.34, 1.56, 0.12, [0.0, 0.6, 0.75], [1, 0.1, -0.1], GRIP), L: HAND(0.24, 1.08, 0.18, [0.05, 0.25, 1], [-0.9, 0.1, 0.1], FISTY), ex: 'eager' }, { d: 0.34 }],
  [C5, { pos: [L0, 0, LZ], yaw: 6, chest: [10, 0, 0], head: [-10, 8, 0], R: UPST, L: HAND(0.27, 1.1, 0.26, [0.1, 0.1, 1], [-0.8, 0.1, 0], FISTY), ex: 'sure' }, { cut: true }],
  [C5 + 0.3, { pos: [L0, 0, LZ], yaw: 6, chest: [8, 0, 0], head: [-4, 26, 2], R: UPST, L: HAND(0.27, 1.12, 0.24, [0.1, 0.1, 1], [-0.8, 0.1, 0], FISTY), ex: 'eager' }, { d: 0.3 }],
  ...[[C6, [2, 4, 0], LEAN, HAND(0.26, 1.12, 0.16, [0.1, 0.3, 1], [-0.9, 0.1, 0.1], FISTY), 'sure', { cut: true }], [C6 + 0.32, [2, 4, 0], LEAN, HAND(0.42, 1.24, 0.28, [0.7, 0.3, 0.6], [-0.2, 0.1, 1], PAPER), 'sure', { d: 0.36 }], [C6 + 0.5, [2, 4, 0], HAND(-0.27, 1.66, 0.14, [0.05, 0.5, 0.85], [1, 0.1, -0.1], GRIP), HAND(0.42, 1.24, 0.28, [0.7, 0.3, 0.6], [-0.2, 0.1, 1], PAPER), 'sure', { d: 0.36 }], [WD('got', 'you') + 0.24, [5, -4, 6], HAND(-0.28, 1.6, 0.13, [0.05, 0.5, 0.85], [1, 0.1, -0.1], GRIP), HAND(0.42, 1.18, 0.26, [0.7, 0.2, 0.6], [-0.2, 0.1, 1], PAPER), 'jolt', { d: 0.36 }]].map(([t, head, R, L, ex, o]) => [t, { pos: WB2, yaw: 180, chest: [5, 0, 0], head, hipL: [-16, 0, 5], kneeL: 16, hipR: [16, 0, -5], kneeR: 12, R, L, ex }, o]),
  ...act.W.filter((k) => k[0] < E0 - 0.05).map(([t, p, o]) => [t, { ...p, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0 }, o]),
  ...[[E0, [2, -8, 3], 'guilty', { R: arm('hang', 'R'), L: arm('hang', 'L') }, { cut: true }], [WD('clean', 'very') - 0.1, [0, 4, -4], 'sorry', { L: arm('open', 'L', { w: [0.27, 1.14, 0.27] }), R: arm('hang', 'R') }, { d: 0.4 }], [WD('clean', 'holmes') + 0.1, [3, 0, 3], 'guilty', { R: arm('hang', 'R'), L: arm('hang', 'L') }, { d: 0.4 }]].map(([t, d, ex, a, o]) => [t, { pos: W2, yaw: 14, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, chest: [2, 0, 0], head: add3(gaze(W2, 14, [1.1, 1.72, 3.1], 1.6), d), ...a, ex }, o]),
]);
const doorK = (t) => { const x = t - (C6 + 0.09); return x <= 0 ? 0 : spring(t, C6 + 0.09, { freq: 1.9, damp: 0.5 }); };
function watson(t) {
  const p = aWA(t); if (inn(t, C4, C5)) { const k = ez(t, TURN, TURN + 0.34), c = climb(0.35 + 1.2 * k); return { ...p, yaw: lerp(SY1, 172, k), pos: add3(S1, [0.02, 0.16 * k, -0.42 * k]), ...(k > 0 ? { hipL: lerp3(p.hipL, c.hipL, k), kneeL: lerp(p.kneeL, c.kneeL, k), hipR: lerp3(p.hipR, c.hipR, k), kneeR: lerp(p.kneeR, c.kneeR, k), head: lerp3(p.head, [-14, 0, 0], k) } : {}) }; }
  if (inn(t, C5, C6)) { const k = -4.3 + (t - C5) * 6.0, c = climb(k), z = Math.min(k, 0) * RUN + Math.max(k, 0) * 0.3; return { ...p, pos: [L0 + 0.02 * k, RISE * Math.min(0, k), LZ - 0.06 + z + 0.1], ...c }; }
  if (inn(t, C6, C7)) { const k = ease.sineInOut(clamp((t - C6 - 0.11) / 0.52)); return { ...p, pos: add3(WB2, [0, 0, 0.94 * (1 - k)]) }; }
  return p;
}

// ------------------------------------------------------------------ the guests, each on his own floor, each with something better to do
const inTub = (tb, h) => { const a = tb.ry * D2R; return { pos: [tb.pos[0] - 0.5 * Math.cos(a), tb.pos[1], tb.pos[2] + 0.5 * Math.sin(a)], yaw: 90 + tb.ry }; }, CB = inTub(TUB), CH = inTub(TUBH), PIPER = HAND(-0.27, 0.98, 0.33, [0.3, 0.55, 0.78], [0.75, 0.2, -0.6], { c: [0.55, 0.6, 0.66, 0.7], s: 0.05, th: 0.55 });
const colonel = (t, place, hd, up = 0) => ({ pos: place.pos, yaw: place.yaw, pitch: 0, roll: 0, lift: 0, seat: 0.32, pelvisZ: 0, pelvis: [0, 0, 0], chest: [-9, 0, 0], neck: [4, 0, 0], head: hd, hipL: [-80, 4, 0], hipR: [-80, -4, 0], kneeL: 60, kneeR: 60, L: HAND(0.2, 0.5, 0.3, [0, -0.4, 1], [-1, 0, 0]), R: { ...PIPER, w: lerp3(PIPER.w, [-0.13, 1.1, 0.27], up) }, ex: 'boast' });
const Y = (i) => i * RH, SP_ = [HX - 0.02, Y(4), -0.92], BP_ = [HX + 0.1, Y(3), -1.12], WP_ = [HX - 0.1, Y(2), -1.38], KP = [HX - 0.425, 0, -0.99], SIT = { seat: 0.44, hipL: [-86, 5, 0], hipR: [-86, -5, 0], kneeL: 88, kneeR: 88 }, B0 = { pitch: 0, roll: 0, lift: 0, pelvisZ: 0, pelvis: [0, 0, 0], neck: [0, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0 };
const scale_ = (t) => { const p = 3.4, n = 8, u = ((t - C10) % p + p) % p / p * (n + 2), i = Math.floor(u), f = u - i; return i < n ? { up: (i < 5 ? i : 8 - i) / 4, open: 0.34 + 0.62 * Math.sin(Math.PI * Math.min(1, f * 1.15)) ** 0.7 } : { up: Math.max(0, 0.2 * (1 - (u - n))), open: 0 }; };
const PQ = { rest: new THREE.Quaternion(), mouth: new THREE.Quaternion(), up: 0 }, EUL = new THREE.Euler(), VEC = new THREE.Vector3();
function toMouth(up) {                                       // where the bowl has to be for the stem to reach him
  CO.root.updateMatrixWorld(true); const h = CO.parts.headJ, m = wpos(h, [-0.004, 0.036, 0.108]), n = sub3(wpos(h, [0, 0, 1]), wpos(h, [0, 0, 0])); PQ.mouth.setFromEuler(EUL.set(0.16, Math.atan2(n[0], n[2]) - 0.2, 0, 'YXZ')); PQ.up = up; VEC.set(0, 0.017, -0.146).applyQuaternion(PQ.mouth); PQ.bowl = sub3(m, [VEC.x, VEC.y, VEC.z]);
}
toMouth.w = (pl) => { const k = CO.parts.armR.hand.getWorldScale(VEC).x, f = PIPER.f, p = PIPER.p, z = [f[1] * p[2] - f[2] * p[1], f[2] * p[0] - f[0] * p[2], f[0] * p[1] - f[1] * p[0]]; return sub3(toLocal(pl.pos, pl.yaw, PQ.bowl), add3(add3([0, 0, 0], p, 0.045 * k), add3([0, 0, 0], add3(add3([0, 0, 0], f, 0.105 * k), z, 0.012 * k)))); };
function guests(t) {
  { const s = scale_(t), u = K.idle(SI, t, 0.4), lift = clamp(0.5 + 0.5 * Math.sin((t - C10) * 2 * Math.PI / 3.4 - 1.2)); K.play(SI, t, { ...B0, pos: SP_, yaw: 8, chest: [-3 - 3 * lift, 0, 0], head: [-7 - 7 * lift, 8 + u.head[1] * 0.3, 0], R: HAND(-0.02, 1.13, 0.24, [0.95, 0.12, 0.1], [0, 0, -1], SOFT), L: HAND(lerp(0.36, 0.42, lift), lerp(1.2, 1.5, lift), 0.27, [0.6, 0.5, 0.6], [-0.3, 0.75, 0.4], PAPER), ex: 'grand' }, { open: s.open }); }
  { const q = Math.sin((t - C10) * 2.3), x = 0.02 + 0.2 * q, z = 0.38; K.play(BU, t, { ...B0, pos: BP_, yaw: 0, chest: [9, 0, 2 * q], neck: [6, 0, 0], head: [17, 8 * q - 6, 0], R: HAND(x - 0.12, 1.045, z - 0.1, [0.42, -0.3, 0.86], [0.15, -1, 0], GRIP), L: HAND(0.34, 0.965, 0.3, [-0.3, -0.12, 0.95], [0, -1, 0], PAPER), ex: 'proud_' }); IRON.position.set(BP_[0] + x, HSE.board[1] + 0.002, BP_[2] + z); IRON.rotation.set(0, Math.PI / 2, 0); STEAMS.forEach((o, i) => { const a = (t * 0.8 + i / 4) % 1; o.position.set(BP_[0] + x + 0.12 + 0.08 * Math.sin(i * 2.3 + t), HSE.board[1] + 0.05 + 0.34 * a, BP_[2] + z + 0.05); o.scale.setScalar(0.4 + 0.9 * a); o.material.opacity = 0.34 * Math.min(1, a * 6) * (1 - a); }); }
  { const p = 2.6, u = ((t - C10) % p + p) % p / p, n = Math.floor((t - C10) / p + 50), sp = [-0.2 + 0.115 * ((n * 2) % 5) - 0.02, 0.775, 0.74], k = ez(u, 0.12, 0.42) * (1 - ez(u, 0.66, 0.92)), a = [-0.045, 0.98, 0.33], b = add3(sp, [0.02, 0.045, -0.1]), w = add3(lerp3(a, b, k), [0, 0.1 * Math.sin(Math.PI * clamp(k)) * 0.8, 0]); K.play(WD_, t, { ...B0, ...SIT, pos: WP_, yaw: 0, chest: [8, 0, 0], neck: [6, 0, 0], head: [16 - 5 * k, lerp(8, -8, k), 3], L: HAND(w[0], w[1], w[2], [-0.35, -0.35, 1], [0, -1, 0.2], { c: [0.3, 0.42, 0.6, 0.66], s: 0.05, th: 0.8 }), R: HAND(-0.215, 0.87, 0.33, [0.3, 0.86, 0.3], [0.3, 0.1, -1], { c: [0.5, 0.55, 0.6, 0.64], s: 0.06, th: 0.6 }), ex: 'calm' }); WD_.root.updateMatrixWorld(true); { const f = wpos(WD_.parts.armR.hand, [0.022, -0.085, 0.01]); FAN.position.set(...f); FAN.rotation.set(-0.16, 0.1, 0.12); } const h = wpos(WD_.parts.armL.hand, [0, 0, 0]), on = u > 0.12 && u < 0.6; CARD.visible = on; CARD.position.set(h[0] - 0.045, h[1] - 0.045, h[2] + 0.13); CARD.rotation.set(-Math.PI / 2 + 0.3, 0, 0.1); }
  { const p = 5.2, u = ((t - C10 + 1.4) % p + p) % p / p, up = ez(u, 0.1, 0.24) * (1 - ez(u, 0.46, 0.62)), q = { ...colonel(t, CH, [2, -30, 0]), ex: up > 0.8 ? 'closed' : 'grand' }, go = () => K.play(CO, t, q, { mute: true }); go(); toMouth(up); q.R = { ...PIPER, w: lerp3(PIPER.w, toMouth.w(CH), up) }; go(); }
  { const p = 5.6, u = ((t - C10 + 3.4) % p + p) % p / p, sp = ez(u, 0.1, 0.24) * (1 - ez(u, 0.42, 0.58)), Pp = [0.0, 0.97, 0.43]; K.play(BK, t, { ...B0, ...SIT, seat: 0.45, pos: KP, yaw: 13, chest: [-4, 0, 0], neck: [6, 0, 0], head: [lerp(15, 4, sp), lerp(-7 + 6 * Math.sin(t * 0.9), 4, sp), lerp(0, 3, sp)], R: HAND(-0.3, 0.86, 0.36, [0.55, 0.35, 0.75], [0.5, 0.4, -0.75], { c: [0.3, 0.34, 0.4, 0.44], s: 0.1, th: 0.8 }), L: { ...HAND(lerp(0.36, 0.1, sp), lerp(0.79, 1.12, sp), lerp(0.34, 0.24, sp), lerp3([-0.45, 0.25, 0.85], [-0.75, 0.25, 0.1], sp), lerp3([-0.75, 0.1, -0.5], [-0.3, 0.1, -0.9], sp), { c: [0.44, 0.48, 0.52, 0.56], s: 0.1, th: 0.55 }) }, ex: sp > 0.85 ? 'closed' : 'calm' }); const c = toWorld(KP, 13, [-0.12, 1.0, 0.44]); PAPERS.position.set(...c); PAPERS.rotation.set(-0.5, 13 * D2R + 0.1, 0.05, 'YXZ'); BK.root.updateMatrixWorld(true); const h = wpos(BK.parts.armL.hand, [0, -0.075, 0]); HSE.glass.g.position.set(h[0] - HX - 0.035, h[1] - 0.045, h[2] + 0.02); }
}
BU.exprs.proud_ = { eye: [4.0, 2.8], brow: [21, 0, 21, 0], mouth: 'flat' };

// ------------------------------------------------------------------ pose(t)
const show = (c, v) => { c.root.visible = v; return v; }, TAXI = (t) => 1.9 + (t - C9) * 5.3;
const dialAt = (t) => (t < C2 ? 0 : t < C3 ? lerp(2.15, 0, ease.sineInOut(clamp((t - C2) / 0.42))) : 0), doorsAt = (t) => (t < C2 ? 1 : t < C3 ? ease.cubicOut(clamp((t - C2 - 0.46) / 0.42)) : 1);
function pose(t0) {
  const t = U(t0), ny = t < C2 || inn(t, C9, C10), hs = inn(t, C10, CTA0), ld = inn(t, C5, C6), bt = inn(t, C6, C8), lb = !ny && !hs && !ld && !bt, duo = inn(t, CTA0, E0), mood = ny ? 'york' : hs ? 'house' : ld ? 'landing' : bt ? 'bath' : 'lobby'; Object.assign(PRESETS.case, MOOD[mood]);
  LOB.g.visible = lb; LAN.g.visible = ld; BTH.g.visible = TUB1.g.visible = bt; NY.g.visible = ny; HSE.g.visible = hs; if (CAGE.visible = inn(t, C10, C11)) CAGE.position.set(HX, riseY(t), ZR);
  if (ny) NY.set(t, t < C2, t < C2 ? 0 : TAXI(t)); if (lb) { LOB.set(dialAt(t), COVER ? 0.525 : doorsAt(t)); LOB.front.visible = LOB.back.visible = true; if (inn(t, C3, C4)) LOB.back.visible = false; else LOB.front.visible = false; } if (bt) { BTH.set(t); BTH.front.visible = t < C7; BTH.door.rotation.y = 1.72 * doorK(t); } if (hs) HSE.set(t);
  if (show(WI, ny)) { K.play(WI, t, aWI(t)); wire(WI, HS.WI, CORD.WI, NY.port, 0.12); } CORD.WI.o.visible = ny;
  const hol = lb && !inn(t, C2, C3) && !inn(t, C4, C5) && !inn(t, E0, E1); if (show(HO, hol)) K.play(HO, t, aHO(t)); const ph = hol && !duo && t > C8 - 0.01; HS.HO.visible = CORD.HO.o.visible = ph; if (ph) wire(HO, HS.HO, CORD.HO, add3(LOB.phone, [0.0, 0.03, -0.085]), 0.1);
  const wat = inn(t, C4, C7) || inn(t, CTA0, E1); if (show(WA, wat)) { const p = watson(t); K.play(WA, t, p); if (STICK.visible = t < C7) { const w = toWorld(p.pos, p.yaw, add3(add3(p.R.w, nrm(p.R.f), 0.088), nrm(p.R.p), 0.02)), sw = t < C6 ? 1 : ez(t, C6 + 0.5, C6 + 0.86), d = sub3(toWorld(p.pos, p.yaw, [0.12, lerp(0.42, 0.86, sw), lerp(-0.9, -0.5, sw)]), toWorld(p.pos, p.yaw, [0, 0, 0])); rod(STICK, add3(w, nrm(d), -0.2), d); } } else STICK.visible = false; FOAM1.forEach((o) => { o.visible = t >= CTA0; });
  if (show(PA, lb)) { K.play(PA, t, COVER ? CP : deadPose, { still: true, mute: true, stare: true }); PA.root.updateMatrixWorld(true); const a = wpos(PA.parts.armL.elbow), b = wpos(PA.parts.armL.wrist), m = lerp3(a, b, 0.62); BROL.position.set(m[0] - 0.02, m[1] - 0.02, m[2] - 0.035); BROL.rotation.set(0.04, 0.35, -0.03); } BROL.visible = lb; if (show(BY, lb)) K.play(BY, t, COVER ? CBY : boyIdle(t));
  const co = inn(t, C6, C8) || hs; GUESTS.forEach((g) => show(g, g === CO ? co : hs)); if (inn(t, C6, C8)) K.play(CO, t, colonel(t, CB, [1, t < C7 ? 2 : -12, 0]), { still: true }); if (hs) guests(t); for (const o of [IRON, PAPERS, FAN, ...STEAMS]) o.visible = hs; if (!hs) CARD.visible = false;
  PIPE.visible = co; if (co) { CO.root.updateMatrixWorld(true); const h = wpos(CO.parts.armR.hand, [0.045, -0.105, 0.012]); PIPE.position.set(...h); if (!hs) PQ.up = 0; PQ.rest.setFromEuler(EUL.set(0.25, CO.root.rotation.y + 0.5, 0, 'YXZ')); PIPE.quaternion.slerpQuaternions(PQ.rest, PQ.mouth, PQ.up); PUFFS.forEach((o, i) => { const a = (t * 0.3 + i / 6) % 1; o.position.set(h[0] + 0.05 * Math.sin(a * 5 + i * 1.3) * a, h[1] + 0.03 + 0.42 * a, h[2] + 0.01); o.scale.setScalar(0.5 + 1.2 * a); o.material.opacity = 0.26 * Math.min(1, a * 8) * (1 - a); }); } PUFFS.forEach((o) => { o.visible = co && t >= C7; });
}

// ------------------------------------------------------------------ the camera
const lit = (focus, shadow, sun) => ({ lit: { focus, shadow, sun } }), LIFT = lit([0, 1.1, -0.2], 2.4, [-0.42, 0.62, 0.72]);
const SA = look(EA, [NX + 0.05, 1.47, 0.75], 41, 0.1, lit([NX, 1.2, 0.7], 2.2, [-0.75, 0.5, 0.62])), SB = look(EL, [0, 1.56, 0], 46, 0.04, LIFT), SC = look(E3, [0.06, 1.55, 0.5], 40, 0.5, lit([0, 1.2, 0], 2.4, [0.5, 0.7, -0.35])), SD = look(E4, [-2.22, 1.28, 1.0], 46, 0.08, lit([-2.3, 1.0, 0.9], 2.6, [0.5, 0.7, 0.62])), SD2 = look([LX + 0.56, 1.38, 2.84], [LX + 0.35, 1.26, -0.8], 47, 0.05, lit([LX + 0.1, 0.9, -0.6], 2.4, [0.5, 0.75, 0.55]));
const SE = look([BX - 0.2, 1.68, -2.02], [BX - 0.06, 1.24, 1.6], 47, 0.22, { focus: 3.5, ...lit([BX, 0.9, 1.2], 2.4, [0.3, 0.75, -0.6]) }), SF = look([BX + 0.42, 1.46, 2.02], [BX - 0.27, 0.87, -0.55], 44, 0.06, lit([BX - 0.2, 0.6, -0.5], 2.0, [0.72, 0.7, 0.42])), SG = look(EH, [1.11, 1.46, 1.45], 47, 0.14, lit([1.2, 1.1, 1.3], 2.4, [-0.3, 0.7, 0.75])), SH = look(EE, [NX + 0.1, 1.98, 0], 48, 0.03, lit([NX, 1.0, 0.4], 2.4, [-0.75, 0.5, 0.62]));
const HSUN = [-0.2, 0.0, 0.95], ZR = 7.4, rise = (y) => look([HX, y, ZR], [HX, y - 0.02, -0.9], 40, 0.03, lit([HX, y, -0.8], 3.4, HSUN)), R0 = 0.62, R1 = 9.66, riseY = (t) => { const T_ = C11 - C10, u = clamp((t - C10) / T_), s = 0.13; const f = (x) => (x < s ? x * x / (2 * s) : x > 1 - s ? 1 - s - (1 - x) * (1 - x) / (2 * s) : x - s / 2); return lerp(R0, R1, f(u) / (1 - s)); };
const SI_ = { ...rise(R0), eye: (t) => [HX, riseY(U(t)), ZR], look: (t) => [HX, riseY(U(t)) - 0.02, -0.9], lit: { shadow: 3.4, sun: HSUN } }, WIDE = (y, z) => look([HX, y + 0.2, z], [HX, y, 0], 34.5, 0.01, lit([HX, 5.2, -0.8], 7.4, HSUN)), SJ = WIDE(3.95, 28), SJ2 = WIDE(4.7, 25.4), SK = look(E12, [-0.28, 1.42, 1.9], 43, 0.16, LIFT), SM = look(lerp3(EH, [1.2, 1.44, 1.45], 0.08), [1.1, 1.48, 1.45], 46, 0.16, lit([1.2, 1.1, 1.3], 2.4, [-0.3, 0.7, 0.75]));
const DU = { ...DD.cam, ...LIFT, ap: 0.12 };
const shots = [[0, SA, nudge(SA, 0.05)], [C2, SB, nudge(SB, 0.05)], [C3, SC, nudge(SC, 0.03)], [C4, SD, nudge(SD, 0.04)], [C5, SD2, nudge(SD2, 0.03)], [C6, SE, nudge(SE, 0.04)], [C7, SF, nudge(SF, 0.05)], [C8, SG, nudge(SG, 0.04)], [C9, SH, nudge(SH, 0.035)], [C10, SI_, SI_], [C11, SJ, SJ2], [CTA0, DU, nudge(DU, 0.05)], [E0, SK, nudge(SK, 0.04)], [E1, SM, nudge(SM, 0.04)], [TAIL, SA, SA]];

// ------------------------------------------------------------------ the light
function light(t0, cs, prac) {
  const t = U(t0), P = (x, y, z, c, i, d = 3, k = 1.3) => prac.put([x, y, z], c, i, d, k);
  if (t < C2 || inn(t, C9, C10)) { const tight = t < C2; P(NX - 0.62, 1.95, 0.5, '#ffd59a', 1.5, 2.2, 1.2); P(NX + 1.1, 2.0, 1.9, '#ffb98a', 0.75, 3.0, 1.2); P(NX + 0.7, 1.9, -0.5, '#c48cf0', 1.3, 2.2, 1.2); if (!tight) { P(NX - 0.62, 1.6, 0.0, '#ffe0a8', 1.3, 1.6, 1.2); P(NX - 6.2 + TAXI(t) + 3.4, 0.5, -2.4, '#ffd88a', 1.4, 3.4, 1.3); P(NX + 2.6, 2.6, -5.6, '#ffc88a', 1.2, 3.4, 1.3); P(NX - 1.1, 2.6, -5.6, '#ffc88a', 1.0, 3.4, 1.3); } return; }
  if (inn(t, C10, CTA0)) { for (let i = 0; i < 5; i++) P(HX - 0.1, Y(i) + 1.62, 0.55, ['#ffd49a', '#e8ffe8', '#ffd8e8', '#e0ecff', '#ffdcc0'][i], 1.45, 2.6, 1.1); P(HX - 3.5, 3.0, 2.4, '#ffbe70', 1.4, 3.4, 1.3); return; }
  if (inn(t, C5, C6)) { P(LX + 0.94, 2.0, -0.45, '#ffb468', 1.5, 2.6, 1.2); P(LX - 0.16, 1.2, -4.0, '#8fb0f4', 1.6, 3.4, 1.2); P(LX - 0.16, -0.5, -2.6, '#ffc07a', 0.9, 2.2, 1.2); P(LX + 0.9, 2.0, 1.4, '#ffd0a0', 0.6, 3.2, 1.3); return; }
  if (inn(t, C6, C8)) { P(BX - 1.06, 1.15, 0.0, '#ffb45c', 1.3 * (1 + 0.05 * Math.sin(t * 13)), 2.6, 1.2); P(BX - 0.5, 1.95, -1.75, '#ffb45c', 1.0 * (1 + 0.05 * Math.sin(t * 11 + 1)), 2.4, 1.2); P(BX + 0.72, 1.9, -1.5, '#9fc0f4', 1.0, 2.4, 1.2); P(BX + 1.0, 2.2, 1.0, '#ffe0b4', 0.8, 3.0, 1.3); if (t < C7) { P(BX - 0.1, 1.9, 2.9, '#ffb468', 1.8, 2.6, 1.2); P(BX + 0.2, 2.1, 0.4, '#ffe0b4', 0.9, 2.4, 1.2); } return; }
  P(0, 2.38, -0.8, '#ffdca4', 1.5, 2.6, 1.1); P(-0.95, 2.05, 0.6, '#ffc27a', 0.7, 1.9, 1.3); P(0.95, 2.05, 0.6, '#ffc27a', 0.7, 1.9, 1.3); P(3.1, 1.5, 1.25, '#ffd08a', 0.8, 2.0, 1.3); P(-1.62, 1.6, 1.0, '#ffc27a', 0.5, 2.2, 1.3); P(-2.6, 3.0, -2.2, '#9fc0f4', 1.5, 3.2, 1.2); P(0, 3.0, 3.4, '#ffd9a0', 0.9, 4.0, 1.2);
}

// letters on white foam, letters on fur: in those two shots the light falls off a little towards the bottom
function under(t0, { g, W, H }) { const t = U(t0), m = t < C2 ? 1.1 : inn(t, C7, C8) ? 1 : 0; if (!m) return; const k = g.createLinearGradient(0, H * 0.6, 0, H); for (const [q, a] of [[0, 0], [0.2, 0.2], [0.36, 0.42], [1, 0.46]]) k.addColorStop(q, `rgba(8,8,9,${a * m})`); g.save(); g.fillStyle = k; g.fillRect(0, H * 0.6, W, H * 0.4); g.restore(); }

await K.finish({
  pose, shots, light, under, tail: TAIL, movers: [STICK, NY.taxi.g, IRON], rim: [[0.45, 0.5, -0.75], '#a8bcff', (t) => (inn(U(t), C10, CTA0) ? 0.25 : 0.7)], noFace: (c, t) => inn(U(t), C10, C11),
  grade: (t, G0) => { const u = U(t); return { sat: inn(u, C9, C10) || u < C2 ? 1.0 : 0.94, vig: inn(u, C11, CTA0) ? 0.25 : 0.42, expo: G0.expo * (inn(u, C10, CTA0) ? 1.14 : 1.04) }; },
  proper: { tuesday: 'Tuesday' }, hot: /^(first|floor|up|depends|lived|follow|got|tuesday|certain|count|every|nobody|moved|who|lift|which|number|sherlock|watson|clean|holmes|madam)$/,
  spk: { witness: ['THE WITNESS', '#ffc9d6'], liftboy: ['THE LIFT BOY', '#d8a27e'], colonel: ['THE COLONEL', '#cfe6c8'] },
  hooks: [[-1, C2 - 0.02, ['He got out on', 'the first floor.'], '#e2493c', 'first', 0.066, 96]],
  suspects: GUESTS.map((c, i) => ({ c: { parts: { chest: ANCHOR(i) } }, n: i + 1, name: ['SINGER', 'BUTLER', 'WIDOW', 'COLONEL', 'BANKER'][i], at: [0, 0, 0] })), numbers: [[C11, CTA0, { delay: 0.12, step: 0.08, r: 37 }]], count: [C0, C0 + 5], countAt: [0.1125, 0.36],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.2 },
  thumb: { t: C3 - 0.4, before() { COVER = true; }, after() { COVER = false; }, cam: look([0.02, 1.36, 2.1], [0.02, 1.34, -0.4], 36.5, 0.02, LIFT), words: [['Going up?', 0.085, 150, '#f4ecdc'], ['Who killed him?', 0.925, 118, '#e2493c']] },
  cues: { C2, C3, C4, C5, C6, C7, C8, C9, C10, C11, CTA0, E0, E1, TAIL, C0, ARRIVE: C2 + 0.42 },
});
function ANCHOR(i) { const o = new THREE.Object3D(); o.position.set(HX - 1.62, Y(4 - i) + 1.3, 0.02); scene.add(o); return o; }
