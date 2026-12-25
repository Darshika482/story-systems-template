// THE ONLY WITNESS, case 9: NOBODY. "Watch this door." A man is dead behind it, and the doorman swears that nobody went in.
// The game: the maid walks past YOU, seven times, close to the lens, with a tea tray. Every change of place in the film is hidden behind her, so
// people take her for a transition. Nobody on screen mentions her, looks at her, or says a word about tea, and wherever she has been somebody
// has a cup of it. The film never points: it only says "Then look again", and then she walks past again.
import { boot, THREE, PRESETS, tint, clamp, lerp, ez, ease, spring, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, toWorld, gaze, look, nudge, arm, pointAt, acting, bare, gloves, EASY, PAPER, SOFT, GRIP, POINTY, FISTY, NIGHT, BLOOD } from '../witness/engine.js';
import { LAND, DESK, DTOP, SILL, POT, cloud, buildCorridor, buildChair, buildStudy, buildLedge, buildRoof, buildCup, buildBiscuits, buildTraySet, paperKnife, dressDoorman, dressMaid, dressClimber, dressSweep, buildBrush, dressLocksmith, buildKeys } from './lib/house.js';
import { shoes, trousers, skirt, bodice } from '../s7e6/lib/hotel.js';
import { topHat, walrus } from '../s7e2/lib/club.js';
import { cape, goateePointed, flatCap, rope, scarf } from '../s7e3/lib/theatre.js';
import { chops } from '../s7e5/lib/workshop.js';
import { buildRain } from '../s3e5/lib/sets_street.js';

const K = await boot({ preset: { ...NIGHT, sunI: 0.5, hemiI: 0.3, fog: '#0a0705', fogN: 9, fogF: 30, top: '#050508', hor: '#0a0d0c' }, lights: 8 });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ a house, a doorman, a dead man, and six people with a way in
const SX = 40, LX = 80, RX = 120, COR = buildCorridor(scene), STU = buildStudy(scene, [SX, 0, 0]), LED = buildLedge(scene, [LX, 0, 0]), ROO = buildRoof(scene, [RX, 0, 0]), CHAIRS = [-0.6, 0, 0.6].map((x) => buildChair(scene, [x, 0, -1.5]));
const HO = K.holmes(), WA = K.watson(); shoes(WA, { col: '#1c1c24', k: 1.15 });
const GU = K.person({ name: 'guard', h: 1.03, belly: 1.2, skin: '#d9a68a', hair: '#6a5848', hairStyle: 'short', style: 'shirt', top: '#1c4231', pants: '#14181c', browColor: '#4a3c30', years: { age: 1.1, lines: true } }); dressDoorman(GU); walrus(GU, '#6a5848'); chops(GU, '#6a5848'); shoes(GU, { col: '#101014' }); trousers(GU, '#14181c'); gloves(GU, '#ece6da', 1.14);
const DM = K.person({ name: 'dead', h: 1.0, belly: 1.06, skin: '#cbb8a6', hair: '#4b443d', hairStyle: 'short', style: 'suit', suit: { lapel: '#2a1118', vest: '#2a2024', tie: '#1b1b22', square: false }, top: '#4c1d28', pants: '#22202a', browColor: '#8f897e', years: { age: 1.0, lines: true } }); bare(DM, '#cbb8a6', 1.14); shoes(DM, { col: '#17131a' }); trousers(DM, '#22202a'); paperKnife(DM);
const G = [
  { name: 'butler', h: 1.06, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } },
  { name: 'climber', h: 1.0, belly: 1.04, skin: '#d29a78', hair: '#6a3f22', hairStyle: 'short', style: 'shirt', top: '#6a5a36', pants: '#4a4232', browColor: '#6a3f22', years: { age: 0.8, lines: true } },
  { name: 'sweep', h: 0.95, belly: 0.92, skin: '#c09a82', hair: '#1a1614', hairStyle: 'short', style: 'shirt', top: '#2c2a31', pants: '#211f26', browColor: '#1a1614', years: { age: 0.6, stubble: true } },
  { name: 'locksmith', h: 0.99, belly: 1.16, skin: '#dcae90', hair: '#a8a296', hairStyle: 'bald', style: 'shirt', top: '#8f8a7c', pants: '#2a2a30', browColor: '#8f897e', glasses: true, years: { age: 1.1, lines: true } },
  { name: 'magician', h: 1.02, belly: 0.86, skin: '#e2c2a8', hair: '#141218', hairStyle: 'short', style: 'suit', suit: { cut: 'dinner', square: false }, top: '#17161c', pants: '#17161c', browColor: '#141218', years: { age: 0.6 } },
  { name: 'maid', h: 0.95, belly: 0.92, skin: '#ecc9b0', hair: '#2a1a12', hairStyle: 'bun', style: 'shirt', top: '#17171d', pants: '#17171d', browColor: '#2a1a12', years: { age: 0.3 } },
].map((o) => K.person(o));
shoes(G[0], { col: '#101014' }); trousers(G[0], '#15151b'); gloves(G[0], '#ece6da', 1.14);
shoes(G[1], { col: '#4a2f1c', sole: '#17100b', k: 1.42, shine: '#8a6444', lace: '#a83224' }); trousers(G[1], '#4a4232', { k: 1.08, hem: 0.36, turn: '#8a8474' }); dressClimber(G[1]); rope(G[1]); bare(G[1], '#d29a78', 1.18); chops(G[1], '#6a3f22'); walrus(G[1], '#6a3f22');
shoes(G[2], { col: '#17151a', k: 1.05, shine: null }); trousers(G[2], '#211f26'); flatCap(G[2], '#1e1c22'); scarf(G[2], '#5a2a22'); dressSweep(G[2]); bare(G[2], '#8f7464', 1.16);
shoes(G[3], { col: '#2a1c14' }); trousers(G[3], '#2a2a30'); dressLocksmith(G[3]); bare(G[3], '#dcae90', 1.16); chops(G[3], '#a8a296');
shoes(G[4], { col: '#101014' }); trousers(G[4], '#17161c'); topHat(G[4], '#1a1920', '#5a1a22'); cape(G[4]); goateePointed(G[4]); gloves(G[4], '#ece6da', 1.12);
const MA = G[5]; shoes(MA, { col: '#141216', k: 0.9 }); skirt(MA, '#17171d', { hem: 0.1, r: 0.28, z: 0.93 }); bodice(MA, '#17171d'); dressMaid(MA); bare(MA, '#ecc9b0', 1.06);
const TRAY = buildTraySet(MA.parts.body); TRAY.position.set(0, 1.115, 0.345); const LENS = new THREE.Group(); scene.add(LENS); LENS.add(MA.root);
const KEYS = buildKeys(scene), BRUSH = buildBrush(scene), WAND = new THREE.Group(); { const m = (c) => { const x = MA.parts.head.material.clone(); x.map = null; x.color.set(c); return x; }, w = new THREE.Mesh(new THREE.CylinderGeometry(0.0075, 0.0075, 0.34, 14), m('#1a1a20')); WAND.add(w); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.0078, 0.0078, 0.045, 14), m('#ece6da')); e.position.y = s * 0.15; WAND.add(e); } scene.add(WAND); }
const C_D = buildCup(scene), C_S = buildCup(scene), C_H = buildCup(scene), C_W = buildCup(scene), C_G = buildCup(scene), PLATE = buildBiscuits(scene), BISC = buildBiscuits(scene, false); C_D.g.position.set(SX + 0.61, DTOP, -0.07); C_D.g.rotation.y = 0.5; C_S.g.position.set(LX - 0.02, SILL + 0.003, 0.12); C_S.g.rotation.y = -0.6; PLATE.position.set(SX + 0.8, DTOP, 0.0);
const RAIN = buildRain(scene, 420), SMOKE = cloud(scene, 12, '#8e9ab0'), PUFF = cloud(scene, 18, '#0b0a0c');

// ------------------------------------------------------------------ when things happen. P: the seven times she walks past, each halfway between two frames
const cut = (k, d = 0.14) => T(k) - d, FR = (t) => (Math.round(t * 30) + 0.5) / 30, mid = (a, b) => FR((TE(a) + T(b)) / 2);
const P1 = mid('nobody', 'andyet'), P2 = mid('window', 'sixty'), P3 = mid('chimney', 'lit'), P4 = mid('himself', 'back'), P5 = mid('flexible', 'think'), P6 = mid('soul', 'climber'), P7 = FR(TE('again') + 0.15), PASS = [P1, P2, P3, P4, P5, P6, P7], TAIL = P7;
const B0 = cut('nobody'), S2 = cut('window'), L2 = cut('chimney'), PUF = T('lit') + 0.13, R2 = cut('himself'), F0 = cut('flexible'), Q0 = cut('soul'), H0 = cut('heights'), LC = cut('sowho'), C0 = TE('sowho') + 0.2, C1 = C0 + 5, CTA0 = cut('comment', 0.13), W9 = cut('saw'), H9 = cut('again');
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b, COVER = { on: false };
const place = (u) => (u < P1 ? 0 : u < P2 ? 1 : u < P3 ? 2 : u < P4 ? 3 : u < P5 ? 1 : 0);

// ------------------------------------------------------------------ her: she is walked in the camera's own space, so that no cut can touch her
const near = (t) => { for (const p of PASS) if (t > p - 0.7 && t < p + 0.52) return t - p; return null; };
const T20 = Math.tan(20 * D2R), _m = new THREE.Matrix4(), _e = new THREE.Vector3(), _l = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0), CQ = new THREE.Quaternion();
const HOLDT = (sd, low = 0) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.262, 1.062 - low, 0.262], f: [-s * 0.18, 0.02, 1], p: [-s * 0.55, 0.8, 0], h: { c: [0.5, 0.55, 0.6, 0.66], s: 0.05, th: 0.5 }, pole: [s * 0.9, 0.2, -0.5] }; };
// when, how far to the side, how far from the lens, how high the lens is on her, which way she faces (90: straight across)
const WALK = [[-0.72, -0.9, 1.3, 1.43, 82], [-0.56, -0.56, 1.27, 1.43, 80], [-0.42, -0.31, 1.18, 1.43, 75], [-0.3, -0.155, 1.0, 1.43, 71], [-0.19, -0.075, 0.78, 1.4, 72], [-0.09, -0.03, 0.55, 1.32, 80], [0, 0.0, 0.4, 1.235, 90], [0.08, 0.06, 0.5, 1.27, 101], [0.17, 0.165, 0.68, 1.36, 105], [0.26, 0.31, 0.86, 1.42, 103], [0.36, 0.5, 1.0, 1.43, 99], [0.46, 0.72, 1.08, 1.43, 96], [0.56, 0.96, 1.1, 1.43, 94]];
const along = (t) => { let i = 0; while (i < WALK.length - 2 && t > WALK[i + 1][0]) i++; const a = WALK[i], b = WALK[i + 1], p = WALK[i - 1] || a, q = WALK[i + 2] || b, h = b[0] - a[0], u = clamp((t - a[0]) / h), u2 = u * u, u3 = u2 * u; return a.slice(1).map((v, k) => { const j = k + 1, m0 = (b[j] - p[j]) / (b[0] - p[0]) * h, m1 = (q[j] - a[j]) / (q[0] - a[0]) * h; return (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * m0 + (3 * u2 - 2 * u3) * b[j] + (u3 - u2) * m1; }); };
function passP(u, cs) {                                     // u: seconds from the middle of the pass
  const [x, d0, h, yaw] = along(u), d = d0 * T20 / Math.tan(cs.fov * D2R / 2), ph = 2 * Math.PI * u, st = Math.sin(ph), bob = 0.011 * Math.cos(2 * ph);
  return { pos: [x, -h + bob, -d], yaw, pitch: 0, roll: 0, lift: 0, hipL: [-20 * st, 0, 2], hipR: [20 * st, 0, -2], kneeL: 8 + 18 * Math.max(0, Math.cos(ph)), kneeR: 8 + 18 * Math.max(0, -Math.cos(ph)), ankleL: 0, ankleR: 0, chest: [1.5, 2.2 * st, 0.8 * st], pelvis: [0, -3 * st, 0], neck: [0, 0, 0], head: [3, -2.2 * st, -0.8 * st], L: HOLDT('L'), R: HOLDT('R'), ex: 'calm' };
}

// ------------------------------------------------------------------ the doorman. He is furniture with a moustache
const GP = [0.99, LAND, -2.72], GY = -5, HOLDC = (sd, w) => { const s = sd === 'R' ? -1 : 1; return { w: w || [s * 0.17, 1.13, 0.3], f: [-s * 0.42, 0.06, 1], p: [0, 1, 0], h: { c: [0.12, 0.12, 0.14, 0.18], s: 0.35, th: 0.05 } }; };
const GSIDE = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.29, 0.86, 0.05], f: [0, -1, 0.1], p: [-s, 0, 0], h: SOFT }; }, GCUP = HOLDC('L', [0.15, 1.17, 0.37]), GBIS = (k) => ({ w: lerp3([-0.15, 1.25, 0.37], [-0.115, 1.425, 0.245], k), f: nrm(lerp3([0.5, 0.35, 0.8], [0.62, 0.72, 0.1], k)), p: nrm(lerp3([0.6, -0.3, -0.6], [0.45, -0.2, -0.85], k)), h: { c: [0.42, 0.5, 0.75, 0.85], s: 0.05, th: 0.55 } });
const gg = (p) => gaze(GP, GY, p, 1.74);
const gH = acting({ pos: GP, yaw: GY, chest: [-2, 0, 0], L: GSIDE('L'), R: GSIDE('R'), ex: 'bored' }, [
  [-9, { head: [-3, 5, 0] }], [B0, { head: [-3, -6, 0] }, { cut: true }], [T('nobody') + 0.02, { head: [-5, -10, 0], ex: 'calm' }, { d: 0.35 }], [WD('nobody', 'came') - 0.5, { head: [-2, -4, 2], ex: 'calm' }, { d: 0.4 }], [TE('nobody') + 0.02, { head: [-5, -6, 0], ex: 'bored' }, { d: 0.3 }],
  [P5, { head: [-3, 4, 0], L: GCUP, R: GBIS(0.12), ex: 'bored' }, { cut: true }], [T('think') + 0.75, { head: [-1, 6, 0], L: GCUP, R: GBIS(0.05), ex: 'bored' }, { d: 0.5 }],
  [Q0, { head: [-2, -9, 0], L: GCUP, R: GBIS(0.5), ex: 'bored' }, { cut: true }], [T('soul') - 0.02, { head: [-4, -11, 0], L: GCUP, R: GBIS(0.0), ex: 'calm' }, { d: 0.22 }], [TE('soul') + 0.06, { head: [1, -9, 0], L: GCUP, R: GBIS(1), ex: 'bored' }, { d: 0.3 }],
]);
const chew = (t) => (inn(t, P5, T('soul') - 0.12) || t > TE('soul') + 0.3 ? 0.16 + 0.15 * Math.sin(t * 13) : null);

// ------------------------------------------------------------------ the dead man, and he is the only one who has not been offered a second cup
const DP = [SX + 0.15, 0, 0.4], poseD = { pos: DP, yaw: 176, pitch: 0, roll: 0, lift: 0, seat: 0.46, pelvis: [16, 0, 0], chest: [50, -3, 0], neck: [4, 0, 0], head: [6, 40, 10], hipL: [-86, 10, 0], hipR: [-86, -12, 0], kneeL: 84, kneeR: 78, ankleL: 0, ankleR: 0, L: { w: [0.4, 0.815, 0.62], f: [-0.75, -0.08, 0.6], p: [0, -1, 0], h: SOFT }, R: { w: [-0.33, 0.815, 0.66], f: [0.1, -0.05, 1], p: [0, -1, 0], h: SOFT }, ex: 'closed' };

// ------------------------------------------------------------------ six people with a way in
const LUP = [[-0.6, 0, -1.5], [0, 0, -1.5], [0.6, 0, -1.5], [-0.62, LAND, -2.72], [0, LAND, -2.72], [0.62, LAND, -2.72]], LE = [0, 2.1, 3.25], W1E = [0.3, 1.58, 1.12], W2E = [0.2, 1.3, 0.3], EHT = [1.36, 1.28, 1.2, 1.68, 1.74, 1.6];
const KNEE = (sd, x = 0.14, z = 0.4) => { const s = sd === 'R' ? -1 : 1; return { w: [s * x, 0.66, z], f: [-s * 0.15, -0.25, 1], p: [0, -1, 0], h: SOFT }; }, SEATG = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.268, 0.5, 0.05], f: [-s * 0.25, -0.95, 0.12], p: [-s, -0.1, 0], h: { c: [0.75, 0.78, 0.8, 0.84], s: 0, th: 0.3 }, pole: [s * 1.2, 0.8, -0.8] }; };
function poseG(i, t) {
  const n = i + 1, pos = LUP[i], sit = i < 3, eye = t < H0 ? W1E : t < LC ? W2E : LE, yaw = -pos[0] * 9, id = K.idle(G[i], t), x = t - C0, P = { pos, yaw, pitch: 0, roll: 0, lift: 0, chest: [1, id.sway * 0.6, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], ex: 'calm' }; if (sit) Object.assign(P, { pos: [pos[0], 0, pos[2] - 0.04], seat: 0.462, hipL: [-84, 9, 0], hipR: [-84, -9, 0], kneeL: 82, kneeR: 82, chest: [-1, id.sway * 0.5, 0] });
  let hd = add3(gaze(pos, yaw, eye, EHT[i]), [id.head[0] * 0.5, id.head[1] * 0.4, id.head[2] * 0.6]);
  if (n === 1) { P.L = KNEE('L', 0.12); P.R = KNEE('R', 0.12); P.chest = [-4, 0, 0]; hd = add3(hd, [-4, 0, 0]); P.ex = 'bored'; }
  if (n === 2) { P.L = SEATG('L'); P.R = SEATG('R'); P.hipL = [-90, 6, 0]; P.hipR = [-90, -6, 0]; P.kneeL = 100; P.kneeR = 100; P.ex = 'nervous'; P.chest = [3, 0, 0]; if (inn(t, P6, H0)) { const k = ez(t, T('climber') + 0.15, T('climber') + 0.45); hd = lerp3(hd, [-22, -26, 0], k); P.ex = k > 0.5 ? 'puzz' : 'nervous'; } if (inn(t, H0, LC)) { const a = ez(t, T('heights') + 0.75, T('heights') + 1.1), b = ez(t, TE('heights') - 0.1, TE('heights') + 0.2); hd = lerp3(lerp3(hd, [30, 8, 4], a), add3(gaze(pos, yaw, eye, EHT[i]), [4, 0, 6]), b); P.ex = 'sorry'; } if (t >= LC) { const k = bump(x, 1.6, 3.1, 0.3); hd = lerp3(hd, [34, -10, 0], k); P.ex = 'sorry'; } }
  if (n === 3) { P.L = { w: [0.2, 0.9, 0.31], f: [-0.5, 0.1, 0.9], p: [-0.4, -0.7, 0.2], h: GRIP }; P.R = { w: [-0.05, 0.7, 0.35], f: [0.5, -0.2, 0.9], p: [0, -1, 0], h: GRIP }; P.ex = 'sly'; if (t >= LC) { const k = bump(x, 0.6, 1.8, 0.3); hd = lerp3(hd, [-24, 26, 0], k); } }
  if (n === 4) { P.L = arm('hip', 'L', { w: [0.27, 1.02, 0.02] }); P.R = { w: [-0.16, 1.3, 0.31], f: [0.35, 0.25, 0.9], p: [0.5, -0.8, 0.1], h: FISTY }; P.ex = 'squint'; if (t >= LC) { const k = bump(x, 2.6, 4.0, 0.3); hd = lerp3(hd, [14, -16, 0], k); } }
  if (n === 5) { P.L = { w: [0.09, 1.2, 0.27], f: [-0.8, 0.3, 0.4], p: [0, 0.2, -1], h: PAPER }; P.R = { w: [-0.16, 1.22, 0.3], f: [0.45, 0.7, 0.45], p: [0.5, -0.3, -0.7], h: GRIP }; P.ex = 'sure'; if (t >= LC) { const k = bump(x, 3.2, 4.6, 0.3); hd = lerp3(hd, [2, -30, 0], k); } }
  if (n === 6) { P.L = HOLDT('L', 0.04); P.R = HOLDT('R', 0.04); hd = add3(gaze(pos, yaw, eye, EHT[i]), [2 + 0.4 * id.head[0], 0.12 * id.head[1], 0]); P.ex = 'calm'; }
  P.head = hd; return P;
}

// ------------------------------------------------------------------ Holmes and Watson
const D = K.duo([0, 0, -0.9], 0, { gap: 0.72, dist: 2.5, y: 1.56, ty: 1.42 }), act = K.pitch(D, { last: 'saw', lastEx: 'hurt' }), CUPR = HOLDC('R', [-0.115, 1.06, 0.27]), cupR = (P) => ({ ...P, R: CUPR });
const ACE = [0.1, 1.66, 5.55], S1E = [SX + 0.46, 1.68, 2.3], S2E = [SX + 0.3, 1.56, 0.5], L1E = [LX + 3.0, 2.5, 0.86], L2E = [LX - 0.12, 1.78, 2.85], R1E = [RX + 0.02, 1.6, 2.75], R2E = [RX - 0.35, 1.52, 1.68], S3E = [SX - 0.62, 1.72, 2.35], S4E = [SX + 0.5, 1.56, 0.72], Q1E = [-0.36, 1.94, 0.1], Q2E = [0.5, 1.96, -0.66], WE9 = [0.08, 1.5, 0.78], HE9 = [-0.12, 1.62, 0.66];
const h1 = [SX - 0.02, 0, -1.14], h3 = [SX + 1.04, 0, -0.52], hq = [0.24, LAND, -2.48], hl = [LX + 0.33, 0, -0.12], hl2 = [LX + 0.32, 0, -0.36], hr = [RX + 0.34, 0, -0.88], DEADB = [SX + 0.14, 1.0, 0.0], hg = (p, y, w) => gaze(p, y, w, 1.72), ONSILL = (sd, x = 0.17, z = 0.47) => { const s = sd === 'R' ? -1 : 1; return { w: [s * x, 0.985, z], f: [-s * 0.25, -0.12, 1], p: [0, -1, 0], h: EASY }; };
const LEDH = (k) => [[-10, 52, -22], [-26, 60, -24], [-38, 50, -16]][k];
const hH = acting({ pos: h1, yaw: 6, chest: [3, 0, 0], L: arm('lapel', 'L'), R: arm('back', 'R'), ex: 'flat' }, [
  [-9, { head: [15, 6, 0] }], [P1, { head: [15, 6, 0] }, { cut: true }], [T('andyet') - 0.02, { head: [11, 4, 6], L: arm('open', 'L', { w: [0.24, 1.1, 0.36] }) }, { d: 0.3 }], [TE('andyet') + 0.16, { head: add3(hg(h1, 6, S1E), [2, -8, 3]), L: arm('open', 'L', { w: [0.26, 1.08, 0.34] }), ex: 'flat' }, { d: 0.36 }],
  [P2, { pos: hl, yaw: 14, chest: [52, 16, 0], head: LEDH(0), L: ONSILL('L', 0.2, 0.2), R: ONSILL('R', 0.17, 0.2) }, { cut: true }], [WD('sixty', 'up') - 0.06, { pos: hl, yaw: 14, chest: [50, 16, 0], head: LEDH(1), L: ONSILL('L', 0.2, 0.2), R: ONSILL('R', 0.17, 0.2) }, { d: 0.4 }], [WD('sixty', 'in') + 0.06, { pos: hl, yaw: 14, chest: [47, 16, 0], head: LEDH(2), L: ONSILL('L', 0.2, 0.2), R: ONSILL('R', 0.17, 0.2), ex: 'flat' }, { d: 0.34 }],
  [L2, { pos: hl2, yaw: -22, chest: [15, -10, 0], head: [-8, -30, 0], L: ONSILL('L', 0.2, 0.42), R: arm('back', 'R'), ex: 'flat' }, { cut: true }], [WD('chimney', 'chimney') + 0.1, { pos: hl2, yaw: -22, chest: [14, -10, 0], head: [-10, -44, 4], L: ONSILL('L', 0.2, 0.42), R: arm('back', 'R'), ex: 'flat' }, { d: 0.36 }],
  [P3, { pos: hr, yaw: -30, chest: [1, 0, 0], head: hg(hr, -30, [RX - 0.3, 1.4, -0.3]), L: arm('back', 'L'), R: arm('back', 'R'), ex: 'flat' }, { cut: true }], [TE('lit') + 0.06, { pos: hr, yaw: -30, head: add3(hg(hr, -30, [RX - 0.6, 1.6, -0.25]), [0, 0, 3]), L: arm('back', 'L'), R: arm('back', 'R'), ex: 'know' }, { d: 0.4 }],
  [P4, { pos: h3, yaw: -34, chest: [2, 0, 0], head: hg(h3, -34, DEADB), L: HOLDC('L'), R: arm('back', 'R'), ex: 'flat' }, { cut: true }], [T('back') - 0.12, { pos: h3, yaw: -34, chest: [3, 0, 0], head: add3(hg(h3, -34, [SX - 0.4, 1.5, 0.9]), [0, 0, 4]), L: HOLDC('L'), R: arm('open', 'R', { w: [-0.27, 1.1, 0.34], f: [-0.55, 0.05, 1] }), ex: 'flat' }, { d: 0.42 }],
  [P5, { pos: hq, yaw: 84, chest: [2, 0, 0], head: hg(hq, 84, [GP[0], LAND + 1.72, GP[2]]), L: arm('back', 'L'), R: arm('up', 'R', { w: [-0.2, 1.3, 0.28] }), ex: 'hard' }, { cut: true }], [WD('think', 'who') - 0.04, { pos: hq, yaw: 66, chest: [2, -8, 0], head: hg(hq, 58, Q1E), L: arm('back', 'L'), R: arm('open', 'R', { w: [-0.3, 1.16, 0.32], f: [-0.5, 0.15, 0.9] }), ex: 'hard' }, { d: 0.34 }],
  ...act.H.map(([t, p, o]) => [t, cupR(p), o]),
  [H9, { ...D.H, chest: [2, 0, 0], head: add3(hg(D.H.pos, D.H.yaw, HE9), [3, 0, 3]), L: arm('back', 'L'), R: CUPR, ex: 'flat' }, { cut: true }], [WD('again', 'look') - 0.02, { ...D.H, chest: [5, 0, 0], head: add3(hg(D.H.pos, D.H.yaw, HE9), [-2, 0, 0]), L: arm('back', 'L'), R: CUPR, ex: 'hard' }, { d: 0.3 }],
]);
const w2 = [SX - 0.4, 0, -1.8], wl = [LX - 0.33, 0, -0.43], wl1 = [LX - 0.36, 0, -0.33], wr = [RX - 0.64, 0, -0.3], w4 = [SX - 0.36, 0, -1.24], wc = [-0.42, 0, -1.0], wg = (p, y, w) => gaze(p, y, w, 1.58), CUPW = (k) => ({ w: lerp3([0.14, 1.12, 0.26], [0.075, 1.425, 0.215], k), f: nrm(lerp3([-0.6, 0.12, 0.8], [-0.8, 0.35, 0.3], k)), p: nrm(lerp3([-0.5, 0.35, -0.6], [-0.35, 0.1, -0.95], k)), h: { c: [0.42, 0.46, 0.5, 0.55], s: 0.05, th: 0.5 } });
const LOOKIN = { pos: wr, yaw: 78, chest: [45, 0, 0], head: [16, 4, 0], L: CUPW(0), R: { w: [-0.16, 0.98, 0.42], f: [0.1, -0.2, 1], p: [0, -1, 0], h: EASY } }, UP_ = { pos: wr, yaw: 34, chest: [0, 0, 0] };
const wH = acting({ pos: w2, yaw: 12, chest: [2, 0, 0], L: arm('hang', 'L'), R: arm('hang', 'R'), ex: 'puzz' }, [
  [-9, { head: wg(w2, 12, DEADB) }], [S2, { head: add3(wg(w2, 12, S2E), [6, 10, 0]), ex: 'puzz' }, { cut: true }], [T('window') - 0.1, { head: add3(wg(w2, 12, S2E), [-3, 8, 0]), chest: [-1, -8, 0], R: arm('side', 'R', { w: [-0.41, 1.44, 0.1], f: [-0.93, 0.2, -0.32] }), L: arm('lapel', 'L', { w: [0.12, 1.24, 0.22] }), ex: 'eager' }, { d: 0.38 }], [TE('window') - 0.1, { head: add3(wg(w2, 12, S2E), [-4, 2, -4]), chest: [-1, -8, 0], R: arm('side', 'R', { w: [-0.41, 1.44, 0.1], f: [-0.93, 0.2, -0.32] }), L: arm('lapel', 'L', { w: [0.12, 1.24, 0.22] }), ex: 'eager' }, { d: 0.4 }],
  [P2, { pos: wl1, yaw: 12, chest: [32, 14, 0], head: [4, 46, -20], L: ONSILL('L'), R: ONSILL('R'), ex: 'puzz' }, { cut: true }], [T('sixty') + 0.45, { pos: wl1, yaw: 0, chest: [30, 14, 0], head: [-6, 54, -22], L: ONSILL('L'), R: ONSILL('R'), ex: 'shocked' }, { d: 0.4 }], [WD('sixty', 'in') + 0.2, { pos: wl1, yaw: 0, chest: [24, 14, 0], head: [-42, 50, -14], L: ONSILL('L'), R: ONSILL('R'), ex: 'squint' }, { d: 0.42 }],
  [L2, { pos: wl, yaw: 0, chest: [26, 0, 0], head: [-26, -4, 0], L: ONSILL('L'), R: ONSILL('R'), ex: 'puzz' }, { cut: true }], [T('chimney') - 0.1, { pos: wl, yaw: 0, chest: [20, -4, 0], head: [-36, -8, 0], L: ONSILL('L'), R: arm('up', 'R', { w: [-0.2, 1.36, 0.46] }), ex: 'eager' }, { d: 0.36 }], [TE('chimney') - 0.1, { pos: wl, yaw: 0, chest: [20, -4, 0], head: [-24, 18, 4], L: ONSILL('L'), R: arm('up', 'R', { w: [-0.2, 1.4, 0.46] }), ex: 'eager' }, { d: 0.32 }],
  [P3, { ...LOOKIN, ex: 'squint' }, { cut: true }], [PUF + 0.1, { ...LOOKIN, chest: [40, 0, 0], head: [2, 4, 0], ex: 'closed' }, { d: 0.12 }], [PUF + 0.62, { ...UP_, head: [2, 6, 0], L: CUPW(0), R: arm('hang', 'R'), ex: 'neutral' }, { d: 0.42 }], [R2 - 0.05, { ...UP_, head: [-3, 6, 0], L: CUPW(0.94), R: arm('hang', 'R'), ex: 'neutral' }, { d: 0.26 }],
  [R2, { ...UP_, yaw: 12, head: add3(wg(wr, 12, R2E), [0, -6, 0]), L: CUPW(0.35), R: arm('hang', 'R'), ex: 'neutral' }, { cut: true }], [WD('himself', 'he') - 0.12, { ...UP_, yaw: 12, head: add3(wg(wr, 12, R2E), [-3, 6, 0]), L: CUPW(0), R: arm('up', 'R', { w: [-0.2, 1.36, 0.3] }), ex: 'eager' }, { d: 0.42 }], [WD('himself', 'himself') - 0.02, { ...UP_, yaw: 12, head: add3(wg(wr, 12, R2E), [1, 0, -4]), chest: [4, 0, 0], L: CUPW(0), R: arm('up', 'R', { w: [-0.19, 1.4, 0.32] }), ex: 'eager' }, { d: 0.26 }], [TE('himself') + 0.02, { ...UP_, yaw: 12, head: add3(wg(wr, 12, R2E), [0, 0, 3]), L: CUPW(0.05), R: arm('open', 'R', { w: [-0.24, 1.16, 0.32] }), ex: 'eager' }, { d: 0.3 }],
  // how a man might do it, if he had been very flexible
  [F0, { pos: w4, yaw: 56, head: wg(w4, 56, S4E), chest: [2, 0, 0], L: { w: [0.13, 1.5, -0.02], f: [-0.25, -0.1, -1], p: [0, -1, 0], h: SOFT, pole: [0.7, 2.6, 0.7] }, R: arm('hang', 'R'), ex: 'puzz' }, { cut: true }], [WD('flexible', 'was') + 0.06, { pos: w4, yaw: 62, head: add3(wg(w4, 62, S4E), [-2, 6, 6]), chest: [-6, 8, 0], L: { w: [0.09, 1.5, -0.1], f: [-0.3, -0.85, -0.5], p: [0, 0, 1], h: EASY, pole: [0.5, 2.8, 0.5] }, R: { w: [-0.06, 1.08, -0.2], f: [0.35, 0.95, 0], p: [0, 0, 1], h: EASY, pole: [-1.4, 0.4, -0.5] }, ex: 'eager' }, { d: 0.4 }], [TE('flexible') - 0.25, { pos: w4, yaw: 66, head: add3(wg(w4, 66, S4E), [-4, 0, -4]), chest: [-9, 12, 3], L: { w: [0.08, 1.49, -0.12], f: [-0.25, -0.95, -0.35], p: [0, 0, 1], h: EASY, pole: [0.4, 2.8, 0.4] }, R: { w: [-0.05, 1.13, -0.2], f: [0.3, 0.95, 0], p: [0, 0, 1], h: EASY, pole: [-1.4, 0.4, -0.5] }, ex: 'squint' }, { d: 0.5 }],
  [P6, { pos: wc, yaw: 24, chest: [2, 0, 0], head: add3(wg(wc, 24, W1E), [2, 6, 0]), L: arm('hang', 'L'), R: arm('hip', 'R'), ex: 'eager' }, { cut: true }], [T('climber') + 0.06, { pos: wc, yaw: 24, chest: [3, 8, 0], head: add3(wg(wc, 24, W1E), [3, 14, 0]), L: pointAt('L', toLocal(wc, 24, [0.02, 1.04, -1.26]), 0.44), R: arm('hip', 'R'), ex: 'eager' }, { d: 0.26 }], [WD('climber', 'number') - 0.04, { pos: wc, yaw: 24, chest: [1, 4, 0], head: add3(wg(wc, 24, W1E), [-3, 0, -4]), L: pointAt('L', toLocal(wc, 24, [0.02, 1.04, -1.26]), 0.42), R: arm('stop', 'R', { w: [-0.2, 1.36, 0.3], h: { c: [0, 0, 1, 1], s: 1.2, th: 1 } }), ex: 'boast' }, { d: 0.28 }],
  ...act.W.map(([t, p, o]) => [t, cupR(p), o]),
  [W9, { ...D.W, chest: [2, 0, 0], head: wg(D.W.pos, D.W.yaw, WE9), L: arm('hang', 'L'), R: CUPR, ex: 'puzz' }, { cut: true }], [WD('saw', 'i') - 0.02, { ...D.W, chest: [4, 0, 0], head: add3(wg(D.W.pos, D.W.yaw, WE9), [-3, 0, 4]), L: arm('open', 'L'), R: CUPR, ex: 'hurt' }, { d: 0.3 }], [WD('saw', 'nobody') + 0.02, { ...D.W, chest: [2, 0, 0], head: add3(wg(D.W.pos, D.W.yaw, WE9), [0, 8, -3]), L: arm('open', 'L', { w: [0.36, 1.2, 0.26] }), R: CUPR, ex: 'hurt' }, { d: 0.32 }],
]);

// ------------------------------------------------------------------ the camera
const A = look(ACE, [0.1, 1.72, -3.4], 42, 0.06), SB = look([0.4, 1.94, -0.08], [0.7, 1.86, -2.75], 40, 0.12), S1 = look(S1E, [SX + 0.14, 1.14, -0.4], 40, 0.1), SS2 = look(S2E, [SX - 0.7, 1.5, -2.2], 40, 0.12), L1 = look(L1E, [LX, 1.24, 0.5], 42, 0.05), LL2 = look(L2E, [LX - 0.02, 1.42, 0.0], 40, 0.12), R1 = look(R1E, [RX - 0.1, 1.36, -0.4], 40, 0.06), RR2 = look(R2E, [RX - 0.6, 1.42, -0.3], 40, 0.12), S3 = look(S3E, [SX + 0.66, 1.04, -0.6], 40, 0.1), S4 = look(S4E, [SX - 0.3, 1.44, -1.24], 40, 0.12), QQ1 = look(Q1E, [0.7, 1.92, -2.62], 40, 0.12), QQ2 = look(Q2E, [0.96, 1.82, -2.72], 40, 0.14), W1 = look(W1E, [-0.27, 1.4, -1.6], 40, 0.1), WW2 = look(W2E, [0.0, 1.04, -1.5], 40, 0.14), SL = look(LE, [0, 1.24, -1.9], 36, 0.03), S9 = look(WE9, [D.W.pos[0], 1.47, -0.9], 40, 0.16), HH9 = look(HE9, [D.H.pos[0], 1.57, -0.9], 40, 0.14);
const shots = [
  [0, A, nudge(A, 0.045)], [B0, SB, nudge(SB, 0.05)], [P1, S1, nudge(S1, 0.05)], [S2, SS2, nudge(SS2, 0.05)], [P2, L1, nudge(L1, 0.05)], [L2, LL2, nudge(LL2, 0.05)], [P3, R1, nudge(R1, 0.04)], [R2, RR2, nudge(RR2, 0.06)], [P4, S3, nudge(S3, 0.04)], [F0, S4, nudge(S4, 0.05)], [P5, QQ1, nudge(QQ1, 0.05)], [Q0, QQ2, nudge(QQ2, 0.04)],
  [P6, W1, nudge(W1, 0.05)], [H0, WW2, nudge(WW2, 0.06)], [LC, SL, nudge(SL, 0.04)], [CTA0, D.cam, nudge(D.cam, 0.05)], [W9, S9, nudge(S9, 0.05)], [H9, HH9, nudge(HH9, 0.06)], [TAIL, A, A],
];

// ------------------------------------------------------------------ pose(t)
const sky = PRESETS.case, C_ = (h) => new THREE.Color(h), WX = [
  { sun: C_('#ffd8a6'), sunI: 0.62, hemiS: C_('#7a7f9c'), hemiG: C_('#3a2a20'), hemiI: 0.3, fog: C_('#0a0705'), fogN: 9, fogF: 32, top: C_('#050508'), hor: C_('#0a0908') },
  { sun: C_('#ffdcb0'), sunI: 0.5, hemiS: C_('#6d84b4'), hemiG: C_('#3a2a20'), hemiI: 0.32, fog: C_('#0a0a0c'), fogN: 9, fogF: 32, top: C_('#050508'), hor: C_('#0a0908') },
  { sun: C_('#a9c4f4'), sunI: 0.8, hemiS: C_('#6484bc'), hemiG: C_('#28324a'), hemiI: 0.62, fog: C_('#131d2e'), fogN: 12, fogF: 120, top: C_('#0a111e'), hor: C_('#1a273c') },
  { sun: C_('#bcd2ff'), sunI: 0.95, hemiS: C_('#5f7cb4'), hemiG: C_('#28324a'), hemiI: 0.55, fog: C_('#18243a'), fogN: 10, fogF: 95, top: C_('#0b1424'), hor: C_('#263a58') },
];
const palm = (c, sd, up = 0.022, l = 0.07) => add3(wpos(c.parts['arm' + sd].hand, [0, -l, 0]), [0, up, 0]);
function pose(t0) {
  const t = U(t0), pl = place(t), show = (c, on) => { c.root.visible = on; return on; }, cs = window.__dbg.rig.at(t0), line = inn(t, P6, CTA0); Object.assign(sky, WX[pl]);
  [COR, STU.g, LED, ROO.g].forEach((g, i) => { g.visible = i === pl; }); CHAIRS.forEach((c) => { c.visible = line; });
  LENS.position.set(...cs.eye); CQ.setFromRotationMatrix(_m.lookAt(_e.set(...cs.eye), _l.set(...cs.look), UPV)); LENS.quaternion.copy(CQ);
  if (show(GU, pl === 0 && !line && !inn(t, CTA0, TAIL))) { const o = chew(t); K.play(GU, t, gH(t), o != null ? { open: o } : {}); }
  if (show(DM, pl === 1)) K.play(DM, t, poseD, { mute: true, still: true });
  if (show(HO, inn(t, P1, S2) || pl === 2 || inn(t, P3, R2) || inn(t, P4, F0) || inn(t, P5, Q0) || inn(t, CTA0, W9) || t >= H9)) K.play(HO, t, hH(t));
  if (show(WA, inn(t, S2, P4) || inn(t, F0, P5) || inn(t, P6, H0) || inn(t, CTA0, H9))) K.play(WA, t, wH(t));
  G.forEach((g, i) => { if (g !== MA && show(g, line)) K.play(g, t, poseG(i, t)); });
  const u = near(t0), fst = inn(t, LC, CTA0); if (show(MA, u != null || fst)) { if (u == null) { LENS.position.set(0, 0, 0); LENS.quaternion.identity(); } K.play(MA, t, u != null ? passP(u, cs) : poseG(5, t), { mute: true, stare: u != null, still: u != null }); const q = u != null ? u : t; TRAY.position.y = u != null ? 1.115 : 1.075; TRAY.rotation.set(0.006 * Math.sin(q * 12.6), 0, 0.007 * Math.sin(q * 12.6 + 1)); }
  // what they are holding
  KEYS.visible = BRUSH.visible = WAND.visible = line; if (line) { KEYS.position.set(...wpos(G[3].parts.armR.hand, [0, -0.07, 0.0])); KEYS.rotation.y = 0.35; const a = wpos(G[2].parts.armR.hand, [0, -0.075, 0]), b = wpos(G[2].parts.armL.hand, [0, -0.075, 0]), d = nrm(sub3(b, a)); BRUSH.position.set(...add3(lerp3(a, b, 0.5), d, 0.16)); BRUSH.quaternion.setFromUnitVectors(UPV, _e.set(...d)); const w = G[4].parts.armR.hand; WAND.position.set(...wpos(w, [0, -0.075, 0.06])); WAND.quaternion.setFromUnitVectors(UPV, _e.set(0.32, 0.92, 0.22).normalize()); }
  // the tea
  const cup = (c, on, at, ry = 0) => { c.g.visible = on; c.st.g.visible = on; if (!on) return; if (at) { c.g.position.set(...at); c.g.rotation.set(0, ry, 0); } c.steam(t, c.g.position.toArray(), CQ, 0.26); };
  cup(C_D, pl === 1); cup(C_S, pl === 2); PLATE.visible = inn(t, P4, P5);
  const hc = HO.root.visible && (inn(t, P4, F0) || t >= CTA0); cup(C_H, hc, hc && palm(HO, inn(t, P4, F0) ? 'L' : 'R'), 0.6); const wcup = WA.root.visible && (pl === 3 || t >= CTA0); cup(C_W, wcup, wcup && (pl === 3 ? palm(WA, 'L', -0.02, 0.085) : palm(WA, 'R')), pl === 3 ? 2.6 : -0.4);
  const gc = GU.root.visible && t >= P5; cup(C_G, gc, gc && palm(GU, 'L'), 0.4); BISC.visible = gc; if (gc) { BISC.position.set(...wpos(GU.parts.armR.hand, [0, -0.108, 0.018])); BISC.quaternion.copy(GU.parts.armR.hand.getWorldQuaternion(new THREE.Quaternion())); BISC.rotateZ(Math.PI / 2); }
  // weather, fire and smoke
  STU.at(t); STU.lamp.visible = !inn(t, S2, P2) && !inn(t, F0, P5); RAIN.at(t, pl === 3 ? [RX, 0.4, t < R2 ? -1.6 : -2.3] : inn(t, L2, P3) ? [LX - 0.4, 0.4, 0.9] : [LX + 1.3, 0.4, 1.0], pl === 2 || pl === 3 ? 1 : 0, 2.3);
  SMOKE.g.visible = pl === 3; if (pl === 3) for (let i = 0; i < 12; i++) { const k = ((t * 0.11 + i / 12) % 1 + 1) % 1; SMOKE.set(i, [RX + 1.2 + 2.3 * k + 0.16 * Math.sin(k * 9 + i), 3.0 + 3.3 * k, -4.5 - 0.6 * k], 0.45 + 1.9 * k, 0.34 * Math.sin(Math.PI * Math.min(1, k * 1.1 + 0.06)), CQ, i); }
  const pf = t - PUF; PUFF.g.visible = pl === 3 && pf > 0 && pf < 2.6; if (PUFF.g.visible) for (let i = 0; i < 18; i++) { const h = ((i * 0.618) % 1), d = 0.26 * h, q = pf - d; if (q <= 0) { PUFF.set(i, [0, 0, 0], 0.01, 0, CQ); continue; } const e = 1 - Math.exp(-q / 0.24), a = i * 2.4, r = 0.055 + 0.2 * h; PUFF.set(i, [RX + POT[0] - 0.05 * e + r * Math.cos(a) * e, POT[1] + 0.04 + (0.3 + 0.16 * h) * e + 0.16 * q, POT[2] + 0.05 * e + r * Math.sin(a) * e * 0.7], 0.14 + 0.34 * e + 0.12 * q, 0.86 * Math.exp(-Math.max(0, q - 0.12) / 0.42), CQ, i); }
  const soot = pl === 3 ? ez(t, PUF + 0.1, PUF + 0.3) : inn(t, F0, P5) ? 0.42 : 0; tint(SOOT, '#4c4a4e', soot * (pl === 3 ? 0.16 : 0.9)); SMUDGE.visible = pl === 3 && soot > 0.01; SMUDGE.material.opacity = soot; tint(HERS, '#171310', u != null ? [0.44, 0.48, 0.16, 0.16][pl] : 0);
}
const SOOT = [WA.parts.head.material];
// what a chimney does to a man who looks into it: a few grey smudges on forehead, cheeks and chin, never a whole face
const SMUDGE = (() => {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
  const blot = (u, v, rw, rh, k, rot = 0) => { x.save(); x.translate(u * 1024, v * 1024); x.rotate(rot); x.scale(rw * 1024, rh * 1024); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(44,43,48,${k})`); g.addColorStop(0.62, `rgba(44,43,48,${k * 0.62})`); g.addColorStop(1, 'rgba(44,43,48,0)'); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); };
  for (const [az, el, rw, rh, k, r = 0] of [[-17, 32, 16, 7, 0.72, -0.18], [-7, 27, 9, 4, 0.5, 0.2], [21, 26, 8, 4, 0.5, 0.25], [-34, -7, 14, 9, 0.8, 0.35], [-27, -13, 8, 6, 0.55, -0.2], [32, -12, 11, 6, 0.74, -0.3], [39, -5, 6, 4, 0.5, 0.2], [52, 14, 8, 11, 0.5, 0.15], [9, -43, 11, 4.5, 0.7, 0.12], [-30, -35, 8, 5, 0.5, 0.45], [-49, 17, 4, 5, 0.5], [2, 37, 3, 2, 0.5], [45, 4, 2.4, 1.8, 0.6], [-41, 3, 2, 1.6, 0.6], [24, -34, 2.6, 1.8, 0.55]]) blot((az + 85) / 170, (60 - el) / 124, rw / 170, rh / 124, k, r);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; const fm = WA.parts.face.mesh, m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, opacity: 0 }); m.userData.outlineParameters = { visible: false };
  const o = new THREE.Mesh(fm.geometry, m); o.renderOrder = 1; o.visible = false; fm.parent.add(o); return o;
})();
// close to the lens she is half in shadow; in the line-up she is lit like everybody else
const HERS = (() => { const mine = new Set(), rest = new Set(); scene.traverse((o) => { if (!o.material) return; let p = o; while (p && p !== MA.root) p = p.parent; for (const m of [].concat(o.material)) (p ? mine : rest).add(m); }); return [...mine].filter((m) => m.color && !rest.has(m)); })();

// ------------------------------------------------------------------ light. Each place has its own; and there is always a little on her
const _w = new THREE.Vector3(), lens = (x, y, z) => LENS_AT(_w.set(x, y, z)), LENS_AT = (v) => v.applyQuaternion(CQ).add(_e.set(...EYE)).toArray(); let EYE = [0, 0, 0];
function light(t, cs, prac) {
  const u = U(t), pl = place(u), n = near(t), fl = 1 + 0.1 * Math.sin(u * 9.1) + 0.07 * Math.sin(u * 14.3 + 1); EYE = cs.eye;
  if (n != null) { const k = bump(n, -0.56, 0.46, 0.12); prac.put(lens(-0.15, 0.5, 0.45), ['#ffe2c0', '#ffe2c0', '#c6d6f6', '#c6d6f6'][pl], 0.3 * k, 2.4, 1.1); }
  if (pl === 0) {
    { const q = u < B0 || u >= TAIL - DUR && u < 0 ? 2.1 : 1.25; prac.put([-1.12, LAND + 2.36, -3.08], '#ffcb86', q, 4.2, 1.35); prac.put([1.12, LAND + 2.36, -3.08], '#ffcb86', q, 4.2, 1.35); }
    if (u < B0) { prac.put([0, 2.5, -1.4], '#ffc98c', 1.5, 3.6, 1.4); prac.put([-0.9, 2.1, 0.5], '#ffb868', 1.1, 3.0, 1.4); prac.put([0.9, 2.1, 0.5], '#ffb868', 1.1, 3.0, 1.4); prac.put([0, 2.2, 3.1], '#ffb868', 0.8, 3.0, 1.4); return; }
    if (u < P1 || inn(u, P5, P6)) { prac.put([0.1, 2.35, -0.9], '#ffe0b8', 1.9, 4.0, 1.35); prac.put([1.2, 1.7, -1.5], '#ffd2a0', 0.8, 2.6, 1.4); prac.put([-0.7, 1.6, -1.9], '#a8bce8', 0.4, 2.6, 1.5); return; }
    if (inn(u, P6, H0) || inn(u, H0, LC)) { prac.put([0.75, 2.2, 0.35], '#ffe2bd', 2.0, 4.2, 1.35); prac.put([-0.9, 1.7, 0.0], '#ffd6a6', 1.2, 3.4, 1.4); prac.put([0.2, 2.9, -2.1], '#ffc986', 0.9, 2.6, 1.4); return; }
    if (inn(u, LC, CTA0)) { prac.put([-0.85, 2.5, 0.6], '#ffe2bd', 2.3, 4.8, 1.3); prac.put([0.95, 2.4, 0.7], '#ffdcb0', 2.3, 4.8, 1.3); prac.put([0, 2.95, -1.75], '#ffdcb0', 1.5, 3.0, 1.35); prac.put([0, 0.9, 1.2], '#c8d6ff', 0.5, 3.6, 1.5); return; }
    prac.put([-0.9, 2.2, 0.75], '#ffe4c4', 2.3, 4.8, 1.3); prac.put([1.05, 2.1, 0.55], '#ffd8ae', 1.8, 4.4, 1.35); prac.put([0, 0.7, 0.8], '#c8d6ff', 0.3, 3, 1.5); return;
  }
  if (pl === 1) {
    prac.put([SX - 0.27, 1.0, -0.5], '#ffe3a4', 0.5, 1.7, 1.4); prac.put([SX + 1.3, 0.5, -2.3], '#ff8a3c', 2.6 * fl, 4.4, 1.3); prac.put([SX - 0.9, 1.9, -2.2], '#8fb2e6', 1.5, 3.2, 1.4);
    if (inn(u, P1, S2)) { prac.put([SX + 0.55, 2.3, 0.2], '#ffe0b8', 1.7, 3.8, 1.35); prac.put([SX + 0.9, 1.75, 1.5], '#ffd2a4', 1.0, 3.0, 1.4); prac.put([SX - 0.8, 1.9, -0.5], '#ffd9ac', 0.9, 2.6, 1.4); return; }
    if (inn(u, S2, P2)) { prac.put([SX + 0.35, 2.2, -0.5], '#ffe0b8', 2.1, 3.8, 1.35); prac.put([SX - 0.95, 1.5, -0.7], '#ffd2a4', 0.7, 2.6, 1.4); return; }
    if (inn(u, P4, F0)) { prac.put([SX + 0.35, 2.25, 0.75], '#ffe0b8', 2.0, 4.0, 1.35); prac.put([SX - 0.4, 1.9, 1.2], '#ffd2a4', 0.8, 3.0, 1.4); return; }
    prac.put([SX + 0.4, 2.15, 0.1], '#ffe0b8', 2.0, 3.8, 1.35); prac.put([SX - 1.0, 1.5, -0.2], '#ffc890', 0.7, 2.6, 1.4); return;
  }
  if (pl === 2) {
    prac.put([LX, 1.75, -0.75], '#ffb768', 2.6, 3.0, 1.35); prac.put([LX, 2.3, -0.2], '#ffc27a', 0.9, 1.8, 1.4);
    if (inn(u, P2, L2)) { prac.put([LX + 1.5, 2.3, 1.1], '#dbe6ff', 2.4, 4.4, 1.3); prac.put([LX + 0.9, 0.6, 1.4], '#8fb0ea', 1.0, 3.4, 1.4); prac.put([LX - 3.2, 2.4, 1.4], '#8fb0ea', 1.4, 5.0, 1.3); return; }
    prac.put([LX - 0.9, 2.2, 1.4], '#dbe6ff', 2.2, 4.0, 1.3); prac.put([LX + 0.8, 1.2, 1.2], '#8fb0ea', 0.9, 3.0, 1.4); return;
  }
  prac.put([RX - 0.9, 2.3, 1.3], '#cfdeff', 2.1, 4.6, 1.3); prac.put([RX + 0.85, 2.0, 0.35], '#b6caf4', 1.5, 3.4, 1.35); prac.put([RX - 0.7, 1.9, -1.4], '#9dbcf6', 1.3, 3.0, 1.35); prac.put([RX + 0.9, 2.1, -1.6], '#9dbcf6', 1.2, 3.0, 1.35); prac.put([RX + POT[0], 1.35, POT[2]], '#ff9a4a', 0.28 * fl, 1.0, 1.6); if (u < R2) prac.put([RX + 0.2, 0.9, 1.2], '#dfe8ff', 0.5, 2.6, 1.4);
}

await K.finish({
  pose, shots, light, tail: TAIL, movers: [TRAY], rim: [[-0.5, 0.7, -0.6], '#bcd0f0', (t) => (near(t) != null && Math.abs(near(t)) < 0.3 ? 0.25 : 0.6)],
  grade: (t, G0) => { const p = place(U(t)); return { expo: G0.expo * [1.08, 1.06, 1.12, 1.1][p], con: 1.15, sat: [0.86, 0.88, 0.86, 0.86][p], bloom: [0.34, 0.36, 0.42, 0.42][p] }; },
  noFace: (c, t) => c === DM || (c === MA && near(t) != null),
  spk: { guard: ['THE DOORMAN', '#b9c7a2'], climber: ['THE CLIMBER', '#d8b48a'] },
  hot: /^(door|nobody|yet|window|sixty|rain|chimney|lit|himself|back|flexible|who|soul|climber|two|heights|sherlock|watson|look|again)$/,
  hooks: [[-1, B0, ['Watch', 'this door.'], BLOOD, 'door.', 0.066, 112]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'CLIMBER', 'SWEEP', 'LOCKSMITH', 'MAGICIAN', 'MAID'][i], at: [[0, 0.24, 0.2], [0, 0.22, 0.24], [0, 0.23, 0.22], [0, 0.44, 0.2], [0, 0.4, 0.22], [0, 0.44, 0.2]][i] })),
  numbers: [[P6 + 0.42, H0, { only: [2], delay: 0, r: 40 }], [LC, CTA0, { delay: 0.04, step: 0.05, r: 40 }]], count: [C0, C1],
  comment: { a: T('comment') - 0.05, b: W9 - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5', '6'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: W9 - 0.02, y: 0.375 },
  thumb: { t: 0.5, cam: look([0.16, 1.7, 2.6], [0.16, 1.62, -3.4], 42, 0.05), words: [['Nobody', 0.085, 196, '#f4ecdc'], ['went in.', 0.178, 196, BLOOD], ['Look again.', 0.9, 150, '#e6b65c']], before() { COVER.on = true; }, after() { COVER.on = false; } },
  cues: { PASS, B0, P1, S2, P2, L2, P3, PUF, R2, P4, F0, P5, Q0, P6, H0, LC, CTA0, W9, H9, TAIL, C0 },
});
void [ease, spring, headOf, toLocal, toWorld, POINTY, clamp, DESK, lerp];
