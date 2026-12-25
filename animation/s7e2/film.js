// THE ONLY WITNESS, case 2: THE LIAR. A private card club after midnight. The owner is face down on his own table, holding a very good hand.
// The only witness is Vale, a card sharp who lies about everything and is drinking the dead man's whisky.
// The game: turn his answers over. A man, a hat, a moustache: that leaves two, and everybody will fight about which. The trick is his very
// first line, "There was only one killer", because that is a lie as well. Of the four cards at the top of the picture it is the only one
// that is never turned over; and behind him, in the first shot, 2 and 5 are shaking hands.
import { boot, THREE, toon, clamp, lerp, ez, ease, spring, shake, add3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, gaze, look, nudge, arm, pointAt, acting, bare, gloves, EASY, PAPER, SOFT, GRIP, mixHand } from '../witness/engine.js';
import { SEAT, DAIS, BACK_Z, TAB, add, buildClub, buildTable, buildLamps, buildChair, buildTumbler, buildCard, buildDagger, lapSkirt, singer, undone, topHat, bowler, wideHat, handlebar, walrus, pip } from './lib/club.js';
import { dressLady, ladyHat, pearls } from '../s7e1/lib/hall.js';

const K = await boot();
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ the club
const SIT_Z = -1.02, BP = [-0.16, 0, 0.68]; buildClub(scene); buildTable(scene); const LAMP = buildLamps(scene); for (const x of [-0.66, 0, 0.66]) buildChair(scene, [x, 0, SIT_Z - 0.03], 0, 1.12); buildChair(scene, [BP[0], 0, BP[2] + 0.02], Math.PI + 0.06, 0.93);
const SIDE = [1.0, 0, 1.02]; { const g = new THREE.Group(); g.position.set(...SIDE); scene.add(g); const w = toon('#3a2215'); add(g, new THREE.CylinderGeometry(0.24, 0.24, 0.03, 40), w, [0, 0.86, 0]); add(g, new THREE.CylinderGeometry(0.022, 0.03, 0.84, 14), w, [0, 0.43, 0]); add(g, new THREE.CylinderGeometry(0.15, 0.16, 0.025, 30), w, [0, 0.012, 0]); for (const [x, z] of [[-0.13, 0.05], [-0.04, 0.13], [0.06, 0.11], [-0.09, -0.06], [0.03, 0.02]]) { const t = buildTumbler(g); t.g.position.set(x, 0.876, z); t.set(0); } }      // not a drop
const HO = K.holmes(), WA = K.watson();
const VA = K.person({ name: 'vale', h: 1.0, belly: 0.94, skin: '#d9a886', hair: '#17120f', hairStyle: 'short', style: 'suit', suit: { cut: 'dinner', lapel: '#0f1016', bow: '#0f1016', square: true }, top: '#4c1420', pants: '#14151b', browColor: '#17120f', years: { age: 0.75, stubble: 0.75 } }); bare(VA, '#d9a886', 1.14);
const GLASS = buildTumbler(VA.parts.armR.hand, 1.06); GLASS.g.position.set(0.055, -0.1, -0.044); GLASS.g.rotation.x = Math.PI / 2;
const ACE = buildCard(scene, 'A', 'S', 1.7), DROP = add(scene, new THREE.SphereGeometry(0.0085, 14, 10), toon('#d88a34', { emissive: '#8a4a10', emissiveIntensity: 0.7 }), [0, 0, 0], { cast: false }), ENV = add(scene, new THREE.BoxGeometry(0.17, 0.095, 0.012), toon('#cfc6b2'));
const BO = K.person({ name: 'owner', h: 1.02, belly: 1.12, skin: '#c9a48c', hair: '#9c968a', hairStyle: 'short', style: 'suit', suit: { cut: 'dinner', square: false }, top: '#1a1c26', pants: '#14151b', browColor: '#8a8478', years: { age: 1.2, lines: true } }); bare(BO, '#c9a48c', 1.14); buildDagger(BO.parts.chest, [0.045, 0.4, -0.128], [-1.45, 0, 0.12]);
const FANG = new THREE.Group(); scene.add(FANG); FANG.position.set(0.2, TAB.y + 0.012, 0.02); [['A', 'S', -0.32], ['A', 'C', -0.12], ['8', 'S', 0.08], ['8', 'C', 0.28]].forEach(([n, k, a], i) => { const c = buildCard(FANG, n, k, 1.35); c.rotation.set(-Math.PI / 2, 0, -a); c.position.set(0.075 * i - 0.04, 0.002 * i, 0.012 * Math.abs(i - 1.5)); });         // aces and eights
const G = [
  { name: 'countess', h: 0.98, skin: '#ecccb6', hair: '#3a1c14', hairStyle: 'bun', top: '#2c1426', lipstick: true, browColor: '#3a1c14', years: { age: 0.9 } },
  { name: 'banker', h: 1.08, belly: 0.88, skin: '#e0b394', hair: '#1c181c', hairStyle: 'short', style: 'suit', suit: { cut: 'tails', square: false }, top: '#1c2436', pants: '#171c2a', browColor: '#1c181c', years: { age: 1.0, lines: true } },
  { name: 'butler', h: 1.06, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } },
  { name: 'singer', h: 0.98, skin: '#d8a78a', hair: '#7a2c1a', hairStyle: 'long', top: '#0f4640', lipstick: true, browColor: '#4e2216', years: { age: 0.6 } },
  { name: 'bookmaker', h: 0.97, belly: 1.36, skin: '#d99a7c', hair: '#5a3a22', hairStyle: 'short', style: 'suit', suit: { lapel: '#3c2114', vest: '#6a4a26', chain: true }, top: '#4a2a1a', pants: '#2c1c14', tie: '#23402f', browColor: '#4a2e1c', years: { age: 1.05, stubble: 0.5 } },
  { name: 'gambler', h: 1.0, belly: 0.94, skin: '#d8ab8c', hair: '#4a3a2c', hairStyle: 'short', style: 'suit', suit: { lapel: '#0e0f14', vest: '#2a2d38', square: false }, top: '#1a1b22', pants: '#1a1b22', tie: '#5e1520', browColor: '#3a2c20', years: { age: 0.9 } },
].map((o) => K.person(o));
dressLady(G[0], '#2c1426'); const LH = ladyHat(G[0], '#17121a', '#5a1a26', '#2a1e2c'); LH.scale.set(1.22, 1.12, 1.22); pearls(G[0]); topHat(G[1]); handlebar(G[1], '#1c181c'); singer(G[3], '#0f4640'); lapSkirt(G[3], '#0f4640'); bowler(G[4]); walrus(G[4], '#5a3a22'); wideHat(G[5]);
gloves(G[0], '#1b1420', 1.14); bare(G[1], '#e0b394', 1.14); gloves(G[2], '#ece6da', 1.14); gloves(G[3], '#0f4640', 1.14); bare(G[4], '#d99a7c', 1.14); bare(G[5], '#d8ab8c', 1.14);

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, CA = cut('careful'), CB = cut('donot'), CC = cut('drink'), CD = TE('drink') + 0.16, CE = cut('whisky'), CF = cut('insisted'), CG = cut('perfect'), L1 = cut('man'), W1 = cut('woman'), L2 = cut('anyhat'), W2 = cut('nohat'), L3 = cut('tache'), W3 = cut('whisker'), TWO0 = cut('two'), ST0 = cut('know'), LC = TE('doyou') + 0.16, CTA0 = cut('comment', 0.13), BG0 = cut('begin'), TAIL = TE('begin') + 0.22;
const C0 = LC + 0.06, C1 = C0 + 5, FALLS = TE('donot') - 0.04, DRIP = TE('nodrop') - 0.02, FLOP = TE('insisted') + 0.04, FL = [TE('woman') + 0.14, TE('nohat') + 0.14, TE('whisker') + 0.14], YOU = WD('doyou', 'you') - 0.1, LOOK = C0 + 2.5;
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b;

// ------------------------------------------------------------------ Vale, and other people's whisky
const VP = [0.52, 0, 0.92], FQ = [1.02, 0, 1.12], EQ = [-0.12, 1.5, 2.78], EA = [0.24, 2.24, 3.2], ESA = [-0.72, 1.7, 3.5], EC = [0.42, 1.62, 3.55], ED = [0.6, 1.62, 2.4], EB = [0.5, 1.76, 2.95], EF = [0.12, 1.9, 3.1];
const GL = { c: [0.62, 0.62, 0.65, 0.7], s: 0.05, th: 0.6 }, rx = (v, a) => { const c = Math.cos(a), s = Math.sin(a); return [v[0], v[1] * c + v[2] * s, -v[1] * s + v[2] * c]; };
const hold = (p, deg = 0, f0 = [0.62, 0, 0.78], p0 = [0.78, 0, -0.62]) => { const a = deg * D2R, f = rx(f0, a), q = rx(p0, a); return { w: add3(add3(p, f, -0.1), q, -0.055), f, p: q, h: GL }; };       // the middle of the glass, and how far it is tipped
const CHEST = hold([-0.12, 1.2, 0.33]), SIP = hold([0.0, 1.617, 0.178], 58), TOAST = hold([-0.24, 1.42, 0.42], 0, [0.35, 0.1, 0.93], [0.93, 0, -0.35]), DOWN = { w: [-0.26, 1.42, 0.3], f: [0.62, 0, 0.78], p: [-0.78, 0, 0.62], h: GL }, HALF = { w: [-0.24, 1.38, 0.3], f: [0.62, 0, 0.78], p: [0, -1, 0], h: GL };
const at = (p, yaw, e, r = 0, dp = 0) => { const g = gaze(p, yaw, e, 1.63); return [g[0] + dp, g[1], r]; }, eA = at(VP, -6, EA), eB = at(VP, -4, EB), eC = at(VP, -16, [0.02, 1.7, 1.1]), eD = at(VP, 6, ED), eQ = (r = 0, dp = 0) => at(FQ, -36, EQ, r, dp);
const vH = acting({ pos: VP, yaw: -6, chest: [-1, 0, 0], hipL: [0, 0, 5], hipR: [0, 0, -5], L: arm('hang', 'L'), R: CHEST }, [
  [-9, { head: eA, ex: 'sly' }], [T('one') - 0.06, { head: add3(eA, [2, 0, 3]), ex: 'calm' }], [WD('one', 'only') - 0.1, { head: add3(eA, [-1, 0, -3]), L: arm('up', 'L', { w: [0.23, 1.32, 0.3] }), ex: 'calm' }, { d: 0.3 }], [TE('one') + 0.02, { head: add3(eA, [-2, 0, 2]), L: arm('up', 'L', { w: [0.23, 1.32, 0.3] }), ex: 'sly' }],
  [CA, { yaw: -14, head: [2, -18, 0], ex: 'calm' }, { cut: true }], [T('careful') + 0.75, { yaw: -14, chest: [-4, 0, 0], head: [-6, -14, 0], R: SIP, ex: 'closed' }, { d: 0.34 }], [T('careful') + 1.5, { yaw: -14, head: [2, -26, 0], ex: 'sly' }, { d: 0.32 }],
  [CB, { yaw: -4, head: eB, L: arm('hang', 'L'), ex: 'calm' }, { cut: true }], [T('donot') + 0.02, { yaw: -4, head: add3(eB, [-2, 0, 3]), L: arm('heart', 'L'), ex: 'sorry' }, { d: 0.26 }], [FALLS - 0.08, { yaw: -4, head: add3(eB, [-2, 0, 0]), L: arm('open', 'L', { w: [0.3, 1.27, 0.3] }), ex: 'calm' }, { d: 0.24 }], [FALLS + 0.2, { yaw: -4, head: [24, 14, 0], L: arm('open', 'L', { w: [0.3, 1.27, 0.3] }), ex: 'calm' }, { d: 0.18 }], [FALLS + 0.48, { yaw: -4, head: add3(eB, [-1, 0, -4]), L: arm('open', 'L', { w: [0.3, 1.25, 0.3] }), ex: 'sly' }, { d: 0.18 }],
  [CC, { yaw: -16, head: add3(eC, [1, 14, 0]), ex: 'calm' }, { cut: true }], [T('drink') + 0.36, { yaw: -16, head: eC, ex: 'puzz' }, { d: 0.26 }],
  [CD, { yaw: 6, chest: [-6, 0, 0], head: [-13, 0, 0], R: hold([0.0, 1.625, 0.165], 92), ex: 'closed' }, { cut: true }], [T('nodrop') - 0.22, { yaw: 6, head: eD, R: HALF, ex: 'calm' }, { d: 0.26 }], [T('nodrop') + 0.12, { yaw: 6, head: add3(eD, [0, 0, 3]), R: DOWN, ex: 'calm' }, { d: 0.22 }], [DRIP + 0.16, { yaw: 6, head: [16, -14, 0], R: DOWN, ex: 'calm' }, { d: 0.16 }], [DRIP + 0.4, { yaw: 6, head: add3(eD, [-1, 0, -2]), R: DOWN, ex: 'sly' }, { d: 0.16 }],
  [CE, { yaw: -14, head: at(VP, -14, [0.0, 1.6, 1.1]), R: hold([-0.14, 1.3, 0.33]), ex: 'calm' }, { cut: true }], [WD('whisky', 'dead') - 0.02, { yaw: -14, head: [12, -20, 0], R: hold([-0.14, 1.3, 0.33]), ex: 'puzz' }, { d: 0.22 }], [WD('whisky', 'whisky') + 0.1, { yaw: -14, head: at(VP, -14, [0.0, 1.6, 1.1]), R: hold([-0.14, 1.3, 0.33]), ex: 'calm' }, { d: 0.24 }],
  [CF, { yaw: -26, head: at(VP, -26, EF), R: hold([-0.16, 1.26, 0.35]), ex: 'calm' }, { cut: true }], [T('insisted') + 0.18, { yaw: -26, head: at(VP, -26, [BP[0], 0.95, 0.3]), R: TOAST, ex: 'sorry' }, { d: 0.34 }], [FLOP + 0.3, { yaw: -26, head: at(VP, -26, EF, 3), R: TOAST, ex: 'sly' }, { d: 0.22 }],
  [CG, { yaw: -10, chest: [-4, 0, 0], head: [-6, 0, 0], R: SIP, ex: 'closed' }, { cut: true }], [CG + 0.9, { yaw: -10, head: [2, -10, 0], ex: 'calm' }, { d: 0.34 }],
  [W1, { pos: FQ, yaw: -36, head: eQ(0), ex: 'calm' }, { cut: true }], [TE('woman') + 0.02, { pos: FQ, yaw: -36, head: eQ(-3, -2), ex: 'sly' }],
  [W2, { pos: FQ, yaw: -36, chest: [-4, 0, 0], head: add3(eQ(0), [-3, 0, 0]), R: SIP, ex: 'closed' }, { cut: true }], [T('nohat') - 0.04, { pos: FQ, yaw: -36, head: eQ(3), ex: 'calm' }, { d: 0.1 }], [TE('nohat') + 0.05, { pos: FQ, yaw: -36, head: eQ(-3, -3), ex: 'sly' }],
  [W3, { pos: FQ, yaw: -36, head: eQ(0), L: arm('hang', 'L'), ex: 'calm' }, { cut: true }], [T('whisker') + 0.24, { pos: FQ, yaw: -36, head: add3(eQ(5, -4), [0, 6, 0]), L: { w: [0.075, 1.475, 0.2], f: [-0.5, 0.82, -0.2], p: [-0.2, 0.1, -1], h: SOFT }, ex: 'calm' }, { d: 0.3 }], [TE('whisker') + 0.1, { pos: FQ, yaw: -36, head: add3(eQ(2, -3), [0, -4, 0]), L: { w: [0.055, 1.425, 0.215], f: [-0.5, 0.82, -0.2], p: [-0.2, 0.1, -1], h: SOFT }, ex: 'sly' }, { d: 0.36 }],
  [BG0, { yaw: -14, head: [3, 20, 0], ex: 'calm' }, { cut: true }], [WD('begin', 'from') - 0.02, { yaw: -14, head: at(VP, -14, [-0.31, 1.7, 1.96]), ex: 'puzz' }, { d: 0.3 }], [TE('begin') - 0.35, { yaw: -14, head: at(VP, -14, ESA), ex: 'sly' }, { d: 0.3 }], [BG0 + 9, { yaw: -14, ex: 'sly' }],
]);
const LEVEL = K.track([[-9, 0.8], [CD, 0.1], [CD + 0.2, 0], [CE, 0.9], [W1, 0.7], [W2, 0.55], [W3, 0.4], [BG0, 0.8]]);

// ------------------------------------------------------------------ the owner of the club, who is no longer following the game
function dead(t) {
  const f = t >= FLOP && t < TAIL ? clamp((t - FLOP) / 0.24) : 0, k = f * f, sw = f >= 1 ? Math.exp(-(t - FLOP - 0.24) * 4) * Math.sin((t - FLOP - 0.24) * 11) : 0;
  return { pos: BP, yaw: 177, seat: SEAT, hipL: [-84, 8, 0], hipR: [-84, -8, 0], kneeL: 84, kneeR: 84, chest: [49, -3, 0], neck: [18, 0, 0], head: [16, 52, 6], ex: 'closed', L: { w: [0.235, 0.44, 0.44], f: [0, -1, 0.06], p: [-1, 0, 0], h: EASY }, R: mixA({ w: [-0.26, 0.845, 0.8], f: [-0.35, -0.1, 0.94], p: [0.6, -0.72, 0.2], h: GRIP }, { w: [-0.25, 0.43 + 0.012 * sw, 0.44 + 0.05 * sw], f: [0, -1, 0.05 + 0.2 * sw], p: [1, 0, 0], h: EASY }, k) };
}

// ------------------------------------------------------------------ six members of the club
const GP = [[-0.75, DAIS, BACK_Z], [0, DAIS, BACK_Z], [0.75, DAIS, BACK_Z], [-0.66, 0, SIT_Z], [0, 0, SIT_Z], [0.66, 0, SIT_Z]], SHAKE = [0.2, DAIS + 1.06, BACK_Z + 0.3], S2 = [SHAKE[0] - 0.47, DAIS, BACK_Z + 0.12], S5 = [SHAKE[0] + 0.5, DAIS, BACK_Z + 0.12];
const dl = (yaw, v) => { const y = yaw * D2R; return [v[0] * Math.cos(y) - v[2] * Math.sin(y), v[1], v[0] * Math.sin(y) + v[2] * Math.cos(y)]; };                    // a world direction in somebody's own space
const dn = (A, k = 0.36) => ({ ...A, w: [A.w[0], A.w[1] - k, A.w[2]] }), ONTAB = (sd, x = 0.16, z = 0.4) => { const s = sd === 'R' ? -1 : 1; return { w: [s * x, TAB.y + 0.062, z], f: [-s * 0.5, -0.12, 0.86], p: [0, -1, 0.05], h: EASY }; }, FOLD = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.075, 0.99, 0.22], f: [-s * 0.8, -0.42, 0.25], p: [-s * 0.25, -0.1, -1], h: EASY }; };
const mixA = (a, b, k) => ({ w: lerp3(a.w, b.w, k), f: nrm(lerp3(a.f, b.f, k)), p: nrm(lerp3(a.p, b.p, k)), h: mixHand(a.h || EASY, b.h || EASY, k) });
function partners(i, t) {                                                       // 2 and 5, while nobody is looking
  const big = i === 1, pos = big ? S2 : S5, u = U(t), on = u < CA, yaw = big ? 66 : -66, ph = Math.sin(2 * Math.PI * 60 * u / DUR), P = { pos, yaw: on ? yaw : big ? 14 : -14, pitch: 0, roll: 0, lift: 0, chest: [2, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: arm(big ? 'back' : 'lapel', 'L'), R: arm('back', 'R') }, s = big ? -1 : 1;
  if (on) { const h = add3(SHAKE, [s * 0.05, 0.02 * ph, s * 0.02]); P.R = { w: toLocal(pos, yaw, h), f: dl(yaw, nrm([-s, 0.08, 0.1])), p: dl(yaw, [0, 0, s]), h: GRIP }; P.head = [1 + 0.8 * ph, big ? -10 : 10, 0]; P.ex = big ? 'squint' : 'calm'; const k = ez(u, T('one') + 0.55, T('one') + 0.95); P.head = lerp3(P.head, [3, big ? -56 : 56, 0], k); if (k > 0.5) P.ex = 'squint'; }
  else { P.head = big ? [1, -26, 0] : [2, 28, 0]; P.ex = 'calm'; P.R = big ? FOLD('R') : arm('back', 'R'); if (big) P.L = FOLD('L'); }
  return P;
}
const GONE = [[1, FL[0] + 0.2], [4, FL[0] + 0.2], [3, FL[1] + 0.2], [6, FL[2] + 0.2]], out = (n, t) => { const x = GONE.find((y) => y[0] === n); return x && t >= x[1]; };
function poseG(i, t) {
  const n = i + 1, sit = i > 2, id = K.idle(G[i], t), P = { pos: GP[i], yaw: -GP[i][0] * 8, pitch: 0, roll: 0, lift: 0, chest: [sit ? 3 : 1, id.sway, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: sit ? ONTAB('L') : FOLD('L'), R: sit ? ONTAB('R') : FOLD('R') };
  if (sit) { P.seat = SEAT; P.hipL = [-86, 5, 0]; P.hipR = [-86, -5, 0]; P.kneeL = P.kneeR = 85; }
  let hd = [1 + id.head[0] * 0.6, id.head[1] * 0.45, id.head[2] * 0.6], ex = ['calm', 'squint', 'bored', 'calm', 'calm', 'calm'][i]; const V = (f) => (sit ? dn(f) : f), nod = (a, b, v, r = 0.22) => { hd = lerp3(hd, v, bump(t, a, b, r)); };
  if (inn(t, L1, W1)) { nod(WD('man', 'man') + 0.05 + 0.03 * i, WD('man', 'woman') + 0.1, [2, [24, -30, -24, 24, -32, -30][i], 0]); if ((n === 1 || n === 4) && t > WD('man', 'woman') + 0.1) ex = 'squint'; if (n !== 1 && n !== 4 && t > WD('man', 'man') + 0.1 && t < WD('man', 'woman') + 0.1) ex = 'squint'; }
  if (inn(t, L2, W2) && (n === 2 || n === 5 || n === 6)) { const k = ez(t, WD('anyhat', 'hat') - 0.08 + 0.05 * (i % 3), WD('anyhat', 'hat') + 0.34 + 0.05 * (i % 3)); P.R = mixA(P.R, V({ w: n === 6 ? [-0.235, 1.76, 0.1] : [-0.18, 1.78, 0.12], f: [0.35, 0.85, -0.1], p: [0.7, 0, -0.5], h: SOFT }), k); hd = lerp3(hd, [5, n === 2 ? 14 : n === 5 ? -12 : -16, 0], k); if (k > 0.4) ex = 'squint'; }                         // three hands, three hats
  if (inn(t, L3, W3) && (n === 2 || n === 5)) { const k = ez(t, WD('tache', 'moustache') - 0.02, WD('tache', 'moustache') + 0.34); P.R = mixA(P.R, n === 2 ? { w: [-0.15, 1.655, 0.2], f: [0.55, 0.75, -0.2], p: [0.5, 0, -0.85], h: { c: [0.35, 0.7, 0.8, 0.85], s: 0, th: 0.5 } } : V({ w: [-0.115, 1.545, 0.205], f: [0.9, 0.35, -0.05], p: [0.1, 0, -1], h: SOFT }), k); hd = lerp3(hd, [1, n === 2 ? -8 : 8, 0], k); if (k > 0.4) ex = 'squint'; }
  if (n === 6 && inn(t, L3, W3) && t > WD('tache', 'moustache') + 0.3) ex = 'sly';
  if (out(n, t)) { hd = [4 + id.head[0] * 0.5, id.head[1] * 0.4, 0]; ex = n === 1 ? 'sure' : n === 3 ? 'bored' : 'calm'; }
  // the last two. Somebody asks whether there was really only one of them, and they do not look at each other for as long as they can
  if (t >= TWO0 && (n === 2 || n === 5)) {
    ex = 'calm';
    if (t >= LC && t < CTA0) { const k = bump(t, LOOK, LOOK + 1.15, 0.2), dip = bump(t, LOOK + 0.42, LOOK + 0.86, 0.16), end = ez(t, LOOK + 1.3, LOOK + 1.55); hd = lerp3(hd, n === 2 ? [20 + 9 * dip, 10, 0] : [-17 + 10 * dip, 22, 0], k); ex = k > 0.4 ? (n === 2 ? 'squint' : 'calm') : end > 0.5 ? 'sly' : 'calm'; hd = lerp3(hd, [1, 0, 0], end); }
  }
  P.head = hd; P.ex = ex; return P;
}

// ------------------------------------------------------------------ Holmes and Watson
const HA = [-0.31, 0, 1.96], HB = [0.0, 0, 1.1], HG = [-0.14, 0, 1.95], EG = [-0.02, 1.68, 3.42], HJ = [0.1, 0, 1.98], EJ = [0.02, 1.68, 3.5], WB = [-0.02, 0, 1.08], WT = [0.62, 0, 0.98], ET = [0.36, 1.68, 2.78];
const D = K.duo([0, 0, 1.55], 0, { gap: 0.62, dist: 2.42, y: 1.56, ty: 1.42 }), act = K.pitch(D, { last: 'always', lastEx: 'puzz' });
const ha = gaze(HA, 6, ESA, 1.72), hg = gaze(HG, 6, EG, 1.72), hj = gaze(HJ, -4, EJ, 1.72), hv = gaze(HB, 62, [VP[0], 1.62, VP[2]], 1.72);
const hH = acting({ pos: HA, yaw: 6, L: arm('back', 'L'), R: arm('back', 'R') }, [
  [-9, { ex: 'flat' }],
  [CA, { head: ha, L: arm('up', 'L', { w: [0.13, 1.36, 0.3] }), R: arm('back', 'R'), ex: 'hard' }, { cut: true }], [WD('careful', 'this') - 0.08, { head: [2, 52, 0], L: { w: [0.15, 1.3, 0.24], f: [0.75, 0.35, -0.5], p: [0.1, 0.5, 1], h: { c: [1, 1, 1, 1], s: 0, th: -0.4 } }, ex: 'flat' }, { d: 0.26 }], [WD('careful', 'about') - 0.12, { head: ha, L: arm('open', 'L', { w: [0.2, 1.22, 0.34] }), ex: 'hard' }, { d: 0.26 }],
  [CC, { pos: HB, yaw: 62, chest: [3, 0, 0], head: add3(hv, [16, 4, 0]), ex: 'think' }, { cut: true }], [T('drink') + 0.24, { pos: HB, yaw: 62, chest: [2, 0, 0], head: hv, ex: 'flat' }, { d: 0.28 }],
  [CG, { pos: HG, yaw: 6, head: [4, 40, 0], ex: 'proud' }, { cut: true }], [T('perfect') + 0.2, { pos: HG, yaw: 6, head: hg, R: arm('open', 'R', { w: [-0.24, 1.3, 0.32] }), ex: 'know' }], [WD('perfect', 'opposite') - 0.04, { pos: HG, yaw: 6, head: add3(hg, [-2, 0, -5]), R: { w: [-0.24, 1.34, 0.32], f: [0.4, 0.15, 1], p: [0, -1, 0.1], h: PAPER }, ex: 'proud' }, { d: 0.24 }],
  [ST0, { pos: HJ, yaw: -4, head: add3(hj, [4, -34, 0]), ex: 'flat' }, { cut: true }], [T('know') + 0.06, { pos: HJ, yaw: -4, head: hj, ex: 'know' }, { d: 0.26 }],
  ...act.H,
  [BG0, { head: [2, 50, 0], ex: 'flat' }, { cut: true }], [T('begin') + 0.06, { head: [3, 50, 0], ex: 'proud' }], [WD('begin', 'from') - 0.1, { head: ha, L: arm('up', 'L', { w: [0.13, 1.36, 0.3] }), ex: 'know' }, { d: 0.3 }],
]);
const wq = (p, r) => gaze(WT, 196, p, 1.58, r), at2 = [0, 2.1, BACK_Z], at5 = [0, 1.2, SIT_Z];
const wH = acting({ pos: WB, yaw: 58, L: arm('hang', 'L'), R: arm('hang', 'R') }, [
  [-9, { ex: 'calm' }],
  [CE, { head: [6, 0, 0], ex: 'sorry' }, { cut: true }], [T('whisky') + 0.14, { head: [6, 2, 0], L: pointAt('L', toLocal(WB, 58, [0.42, 1.3, 1.24]), 0.36), chest: [4, 0, 0], ex: 'angry' }, { d: 0.26 }],
  [TWO0, { pos: WT, yaw: 196, head: wq(at2), ex: 'sure' }, { cut: true }], [T('two') + 0.3, { pos: WT, yaw: 196, head: wq(ET), ex: 'eager' }, { d: 0.32 }], [WD('two', 'is') + 0.12, { pos: WT, yaw: 196, head: wq(at2), L: pointAt('L', toLocal(WT, 196, at2), 0.5), ex: 'puzz' }, { d: 0.28 }], [WD('two', 'or') - 0.02, { pos: WT, yaw: 196, head: wq(at5), L: pointAt('L', toLocal(WT, 196, at5), 0.5), ex: 'puzz' }, { d: 0.26 }], [TE('two') - 0.12, { pos: WT, yaw: 196, head: wq(ET), L: arm('chin', 'L'), ex: 'sorry' }, { d: 0.3 }],
  ...act.W,
]);

// ------------------------------------------------------------------ pose(t)
const lineUp = (t) => inn(t, L1, W1) || inn(t, L2, W2) || inn(t, L3, W3) || inn(t, TWO0, ST0) || inn(t, LC, CTA0);
function pose(t0) {
  const t = U(t0); let P = hH(t); const you = clamp(spring(t, YOU, { freq: 3.4, damp: 0.9 }) * (t < LC ? 1 : 0), 0, 1.06); P = K.atYou(HO, P, EJ, you); K.play(HO, t, P); K.play(WA, t, wH(t));
  const V = vH(t); K.play(VA, t, V, { stare: t < CA }); GLASS.set(LEVEL(t)); K.play(BO, t, dead(t), { still: true, mute: true });
  const line = lineUp(t), pals = t < CC;
  G.forEach((g, i) => { g.root.visible = line || (pals && (i === 1 || i === 4) && !inn(t, CA, CB)); if (!g.root.visible) return; if (line) K.play(g, t, poseG(i, t)); else K.play(g, t, partners(i, t), { stare: t < CA }); });
  ENV.visible = t < CA; if (ENV.visible) { ENV.position.set(SHAKE[0], SHAKE[1] - 0.07, SHAKE[2] + 0.06); ENV.rotation.set(0.1, 0.1, 0.12); }
  HO.root.visible = inn(t, CA, CB) || inn(t, CC, CD) || inn(t, CG, L1) || inn(t, ST0, LC) || t >= CTA0; WA.root.visible = inn(t, CE, CF) || inn(t, TWO0, ST0) || inn(t, CTA0, BG0); VA.root.visible = !line && !inn(t, ST0, LC) && !inn(t, CTA0, BG0); LAMP.g.visible = t >= CC;
  // an ace, from the place where he keeps them; and one drop
  const fa = t - FALLS; ACE.visible = fa > 0 && fa < 0.7 && t < CC; if (ACE.visible) { const p = [VP[0] + 0.33 + 0.045 * Math.sin(fa * 9), 1.2 - 1.05 * fa - 0.9 * fa * fa, VP[2] + 0.3 + 0.03 * Math.cos(fa * 7)]; ACE.position.set(...p); ACE.rotation.set(-0.35 + 0.7 * Math.sin(fa * 8), 0.5 * Math.sin(fa * 6), 0.4 - 2.2 * fa); }
  const fd = t - DRIP; DROP.visible = fd > 0 && fd < 0.42; if (DROP.visible) { const m = wpos(GLASS.g, [0, 0.09, 0]); DROP.position.set(m[0], m[1] - 0.012 - 4.2 * fd * fd, m[2]); DROP.scale.set(1, 1.35, 1); }
}

// ------------------------------------------------------------------ the camera
const A = look(EA, [0.24, 1.45, 0.1], 50, 0.04), SA = look(ESA, [0.0, 1.5, 1.6], 45, 0.3), SB = look(EB, [0.5, 1.46, 0.6], 44, 0.12), SC = look(EC, [0.44, 1.36, 1.0], 44, 0.2), SD = look(ED, [0.5, 1.45, 0.95], 41, 0.4), SF = look(EF, [0.17, 1.24, 0.5], 46, 0.06), SG = look(EG, [-0.02, 1.58, 1.95], 42, 0.4);
const LINE = look([0, 1.88, 3.9], [0, 1.46, -1.4], 45, 0.03, { lit: { focus: [0, 1.3, -1.2], shadow: 3.4 } }), SQ = look(EQ, [1.0, 1.35, 1.12], 39, 0.45), ST = look(ET, [0.13, 1.36, -0.9], 48, 0.1, { focus: 3.4 }), SJ = look(EJ, [0.0, 1.57, 1.98], 42, 0.4);
const shots = [
  [0, A, nudge(A, 0.04)], [CA, SA, nudge(SA, 0.05)], [CB, SB, nudge(SB, 0.05)], [CC, SC, nudge(SC, 0.05)], [CD, SD, nudge(SD, 0.05)], [CE, SC, nudge(SC, 0.05)], [CF, SF, nudge(SF, 0.05)], [CG, SG, nudge(SG, 0.05)],
  [L1, LINE, nudge(LINE, 0.03)], [W1, SQ, nudge(SQ, 0.05)], [L2, LINE, nudge(LINE, 0.02)], [W2, SQ, nudge(SQ, 0.05)], [L3, LINE, nudge(LINE, 0.02)], [W3, SQ, nudge(SQ, 0.05)], [TWO0, ST, nudge(ST, 0.04)], [ST0, SJ, nudge(SJ, 0.05)], [LC, LINE, nudge(LINE, 0.06)],
  [CTA0, D.cam, nudge(D.cam, 0.05)], [BG0, SA, nudge(SA, 0.05)], [TAIL, A, A],
];
function light(t, cs, prac) {
  prac.put([0, 2.2, -0.2], '#ffd08c', 1.5, 4.0, 1.5); prac.put([0, 2.3, -2.6], '#ff9c4a', 0.8, 4.0, 1.4);
  if (lineUp(t) && !inn(t, TWO0, ST0)) G.forEach((g, i) => { const n = i + 1, k = out(n, t) ? 0.05 : t >= LC ? 0.95 : 0.55; prac.put([GP[i][0] - 0.25, i > 2 ? 1.75 : 2.42, GP[i][2] + 0.8], '#ffe2b8', k, 1.7, 1.6); });
  else { prac.put([cs.eye[0] - 1.3, 2.3, cs.eye[2] - 1.0], '#ffdcae', 0.9, 4.2, 1.5); prac.put([1.7, 2.2, -0.6], '#ffb468', 0.7, 3.4, 1.5); }
}

// ------------------------------------------------------------------ his answers are playing cards. Three of them get turned over
const CARDS = [[-1, 1e9, ['ONE', 'KILLER'], null, 1e9], [T('woman') - 0.04, L2, ['A', 'WOMAN'], ['A', 'MAN'], FL[0]], [T('nohat') - 0.04, L3, ['NO', 'HAT'], ['A', 'HAT'], FL[1]], [T('whisker') - 0.04, TWO0, ['NO', 'MOUSTACHE'], ['A', 'MOUSTACHE'], FL[2]]], CY = 0.118, RW = 238, RH = 188, BW = 720, BH = 262;
const bigAt = (t) => (inn(t, W1, L2) || inn(t, W2, L3) || inn(t, W3, TWO0) ? CARDS.slice(1).find(([a, b]) => t >= a && t < b) : null), rowAt = (t) => lineUp(t);
function drawCard(X, cx, cy, w, h, kind, words, big) {                        // kind: lie, truth, back
  const { g, S, font, serif, rr, shadow, noShadow, GOLD: GD, BONE: BN, BLOOD: BL } = X; g.save(); g.translate(cx, cy); shadow(26, 7, 0.65); g.fillStyle = kind === 'lie' ? '#ece5d6' : kind === 'truth' ? '#11141c' : '#4c1220'; rr(-w / 2 * S, -h / 2 * S, w * S, h * S, 16 * S); g.fill(); noShadow(); g.lineWidth = 3 * S; g.strokeStyle = kind === 'lie' ? 'rgba(20,22,28,0.55)' : GD; rr((-w / 2 + 8) * S, (-h / 2 + 8) * S, (w - 16) * S, (h - 16) * S, 10 * S); g.stroke();
  if (kind === 'back') { g.save(); rr((-w / 2 + 14) * S, (-h / 2 + 14) * S, (w - 28) * S, (h - 28) * S, 7 * S); g.clip(); g.lineWidth = 2 * S; g.strokeStyle = 'rgba(230,182,92,0.45)'; for (let i = -14; i < 28; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo((-w / 2 + i * 22) * S, -h / 2 * S); g.lineTo((-w / 2 + i * 22 + s * h) * S, h / 2 * S); g.stroke(); } g.restore(); g.restore(); return; }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = kind === 'lie' ? '#a3202c' : GD; g.font = font(700, big ? 34 : 23); g.letterSpacing = `${(big ? 8 : 4) * S}px`; g.fillText(kind === 'lie' ? 'HE SAYS' : 'SO', (big ? 4 : 2) * S, (-h / 2 + (big ? 50 : 34)) * S); g.letterSpacing = '0px'; g.fillStyle = kind === 'lie' ? '#14161c' : BN;
  if (big) { let px = 118; const s = words.map((x, i) => (i ? x[0] + x.slice(1).toLowerCase() : x[0] + x.slice(1).toLowerCase())).join(' ').replace(/ (.)/, (m) => m.toLowerCase()); g.font = serif(px); const m = g.measureText(s).width; if (m > (w - 80) * S) { px *= (w - 80) * S / m; g.font = serif(px); } g.fillText(s, 0, 30 * S); }
  else { g.font = font(700, 38); g.fillText(words[0], 0, -10 * S); let px = 52; g.font = font(700, px); const m = g.measureText(words[1]).width; if (m > (w - 34) * S) { px *= (w - 34) * S / m; g.font = font(700, px); } g.fillText(words[1], 0, 38 * S); }
  g.restore(); void BL;
}
function overlay(t, X) {
  const { g, S, W, H, fadeIn } = X, c = bigAt(t);
  if (c) { const [a, , lie, truth, f] = c, k = fadeIn(t, a, 0.28), u = ez(t, f, f + 0.34), sx = Math.max(0.03, Math.abs(Math.cos(Math.PI * u))); g.save(); g.globalAlpha = k; g.translate(W / 2, H * 0.127 + (1 - k) * 16 * S); g.scale(sx, 1); drawCard(X, 0, 0, BW, BH, u > 0.5 ? 'truth' : 'lie', u > 0.5 ? truth : lie, true); g.restore(); }
  if (rowAt(t)) {
    const x0 = W / 2 - 1.5 * (RW + 16) * S, k = inn(t, L1, W1) ? fadeIn(t, L1 + 0.1, 0.35) : 1; g.save(); g.globalAlpha = k;
    CARDS.forEach(([a, , lie, truth, f], i) => { const kind = i === 0 ? 'lie' : t < a ? 'back' : t >= f ? 'truth' : 'lie'; drawCard(X, x0 + i * (RW + 16) * S, H * CY, RW, RH, kind, kind === 'truth' ? truth : lie, false); });
    const gl = (t - C0 - 3.25) / 0.7; if (t >= LC && gl > 0 && gl < 1) { const cx = x0, cy = H * CY; g.save(); X.rr(cx - RW / 2 * S, cy - RH / 2 * S, RW * S, RH * S, 16 * S); g.clip(); const gx = cx + lerp(-RW, RW, gl) * S, gr = g.createLinearGradient(gx - 60 * S, cy, gx + 60 * S, cy + 30 * S); gr.addColorStop(0, 'rgba(230,182,92,0)'); gr.addColorStop(0.5, 'rgba(230,182,92,0.75)'); gr.addColorStop(1, 'rgba(230,182,92,0)'); g.fillStyle = gr; g.fillRect(cx - RW * S, cy - RH * S, 2 * RW * S, 2 * RH * S); g.restore(); }          // that one has not been turned over
    g.restore();
  }
  void pip;
}

await K.finish({
  pose, shots, light, overlay, tail: TAIL, movers: [GLASS.g, ACE], rim: [[0.5, 0.5, -0.75], '#ffbe7a', 0.8],
  grade: (t, G0) => ({ expo: G0.expo * (t >= LC && t < CTA0 ? 0.92 : 1.02) }), noFace: (c) => c === BO,
  hot: /^(one|careful|everything|not|drinking|drop|dead|insisted|perfect|opposite|man|woman|hat|moustache|whisker|two|five|know|you|number|sherlock|watson|always|first)$/,
  spk: { vale: ['THE WITNESS', '#d8a08a'] },
  hooks: [[-1, CA - 0.02, ['He lies about', 'everything.'], '#e2493c', 'everything.', 0.066, 98], [T('perfect') + 0.35, L1, ['Flip every answer.'], '#e6b65c', 'Flip', 0.085, 98]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['COUNTESS', 'BANKER', 'BUTLER', 'SINGER', 'BOOKMAKER', 'GAMBLER'][i], at: [0, i > 2 ? 0.3 : 0.32, i === 4 ? 0.25 : 0.2] })),
  numbers: [[L1, W1, { delay: 0.08, step: 0.08, r: 42 }], [L2, W2, { delay: -2, only: [2, 3, 5, 6], r: 42 }], [L3, W3, { delay: -2, only: [2, 5, 6], r: 42 }], [TWO0, ST0, { delay: -2, only: [2, 5], r: 46, names: false }], [LC, CTA0, { delay: -2, only: [2, 5], r: 48 }]], count: [C0, C1],
  comment: { a: T('comment') - 0.05, b: BG0 - 0.02, text: 'It was number', roll: ['2', '5'], step: 0.24 }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: BG0 - 0.02, y: 0.27 },
  rects: (t, { W, H, S }) => { const c = bigAt(t); return c ? [['card', [W / 2 - BW / 2 * S, H * 0.127 - BH / 2 * S, W / 2 + BW / 2 * S, H * 0.127 + BH / 2 * S]]] : rowAt(t) ? [['cards', [W / 2 - 2 * RW * S, H * CY - RH / 2 * S, W / 2 + 2 * RW * S, H * CY + RH / 2 * S]]] : []; },
  thumb: { t: 0.35, cam: look([0.24, 2.1, 3.7], [0.2, 1.3, 0.1], 46, 0.02), words: [['He only lies.', 0.12, 158, '#e6b65c'], ['Who did it?', 0.88, 158, '#f4ecdc']] },
  cues: { CA, CB, CC, CD, CE, CF, CG, L1, W1, L2, W2, L3, W3, TWO0, ST0, LC, CTA0, BG0, TAIL, C0, FALLS, DRIP, FLOP, FL, YOU, LOOK },
});
void undone; void shake; void ease; void PAPER;
