// THE ONLY WITNESS, case 2: THE LIAR. Sir Toby has gone behind the sofa, feet up, at his own birthday party. The only witness is Fibb, a
// footman who lies about everything and is eating the evidence.
// The game: turn his answers round. A man, a hat, a moustache: that leaves two, and everybody will fight about which. The trick is his very
// first line, "There was only one killer, sir", because that is a lie as well. Behind him, in the first shot, 2 and 5 are shaking hands.
import { boot, THREE, toon, clamp, lerp, ez, ease, spring, shake, add3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, gaze, look, nudge, arm, pointAt, acting, bare, EASY, PAPER, SOFT, GRIP, POINTY, FISTY, mixHand } from '../witness/engine.js';
import { SEAT, DAIS, SOFA_Z, BACK_Z, buildRoom, buildSofa, buildFeet, buildBunting, buildBalloon, buildBigCake, buildIcing, dressFootman, dressCook, lapSkirt, topHat, bowler, vicarHat, dressVicar, handlebar, walrus } from './lib/party.js';
import { dressButler, dressLady, ladyHat, pearls, buildSweat } from '../s7e1/lib/hall.js';

const K = await boot({ preset: { top: '#bfe0f0', hor: '#e6f2f2', sun: '#fff6e4', sunI: 1.12, hemiS: '#ffffff', hemiG: '#d6cabc', hemiI: 1.08, fog: '#e8f2f0', fogN: 24, fogF: 90 } });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ the party
const FX = 0.31; buildRoom(scene); buildSofa(scene); const BUNT = buildBunting(scene), FEET = buildFeet(scene, [FX, 1.04, -1.57]);
const BAL = [['#e2475c', [-1.16, 0.75, -1.05], 0.95, 0.12], ['#f2b632', [-1.2, 0.75, -1.0], 0.72, 0.3], ['#3f8fd0', [1.17, 0.75, -1.05], 0.98, -0.12], ['#4fae72', [1.62, 0.7, -0.9], 0.95, -0.1], ['#e2475c', [1.68, 0.7, -0.88], 0.66, -0.3], ['#9a5fc0', [1.56, 0.7, -0.94], 0.78, 0.12], ['#f2b632', [-1.6, 0.62, -0.95], 1.0, 0.1], ['#4fae72', [-1.68, 0.62, -0.98], 0.74, 0.28]].map(([col, p, len, lean], i) => { const g = buildBalloon(scene, col, len); g.position.set(...p); return { g, lean, i }; });
const HO = K.holmes(), WA = K.watson();
const FI = K.person({ name: 'fibb', h: 0.9, belly: 0.96, skin: '#f6cfae', hair: '#e07a34', hairStyle: 'curly', style: 'shirt', top: '#4aa8e0', pants: '#f4efe2', browColor: '#b85a24' }); dressFootman(FI); bare(FI, '#f6cfae');
const CK = buildBigCake(FI.root), ICE = buildIcing(FI), skinF = toon('#f6cfae'), CHEEK = [-1, 1].map((s) => { const o = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), skinF); o.position.set(s * 0.07, 0.048, 0.066); FI.parts.headJ.add(o); return o; });
const CHUNK = (() => { const g = new THREE.Group(), a = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.07, 0.075), toon('#f2cb82')), b = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.022, 0.08), toon('#ffc4d2')), c = new THREE.Mesh(new THREE.SphereGeometry(0.016, 14, 10), toon('#d01f3c')); b.position.y = 0.044; c.position.set(0.01, 0.066, 0.01); g.add(a, b, c); g.traverse((o) => { o.castShadow = true; }); g.position.set(0.055, -0.1, 0); g.rotation.set(0, 0, -1.2); FI.parts.armR.hand.add(g); return g; })();
const G = [
  { name: 'duchess', h: 0.98, skin: '#f4d2ba', hair: '#7a3a2a', hairStyle: 'bun', top: '#8e5bd0', lipstick: true, browColor: '#7a3a2a' },
  { name: 'banker', h: 1.08, belly: 0.86, skin: '#eec3a0', hair: '#2a2430', hairStyle: 'short', style: 'suit', top: '#2f5fa8', pants: '#25406e', tie: '#f0c04a', browColor: '#2a2430' },
  { name: 'butler', h: 1.06, belly: 0.88, skin: '#ecc8ae', hair: '#8f8a84', hairStyle: 'bald', style: 'shirt', top: '#191920', pants: '#191920', browColor: '#77716a' },
  { name: 'cook', h: 0.96, belly: 1.25, skin: '#f2b898', hair: '#c8742e', hairStyle: 'bun', top: '#58a86a', browColor: '#a05a22' },
  { name: 'uncle', h: 0.95, belly: 1.42, skin: '#eda184', hair: '#8a5a34', hairStyle: 'short', style: 'suit', top: '#d8692c', pants: '#8a3f1e', tie: '#3f8f6a', browColor: '#7a4a28' },
  { name: 'vicar', h: 1.0, skin: '#f2cdb0', hair: '#9a7a54', hairStyle: 'short', style: 'shirt', top: '#2c2c36', pants: '#2c2c36', browColor: '#8a6a44' },
].map((o) => K.person(o));
dressLady(G[0], '#8e5bd0'); const LH = ladyHat(G[0], '#6a3aa8', '#f0c450', '#ff9ac8'); LH.scale.set(1.22, 1.15, 1.22); pearls(G[0]); const HAT2 = topHat(G[1]); handlebar(G[1], '#2a2430'); dressButler(G[2]); dressCook(G[3]); lapSkirt(G[3], '#58a86a', true); const HAT5 = bowler(G[4]); walrus(G[4], '#8a5a34'); vicarHat(G[5]); dressVicar(G[5]);
bare(G[0], '#f4d2ba'); bare(G[1], '#eec3a0'); bare(G[2], '#ecc8ae'); bare(G[3], '#f2b898'); bare(G[4], '#eda184'); bare(G[5], '#f2cdb0'); const SWEAT = buildSweat(G[5]);
const NAPKIN = (() => { const o = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.15, 0.014), toon('#fffdf8')); o.castShadow = true; o.position.set(0.03, -0.1, 0); o.rotation.set(0, Math.PI / 2, 0); G[2].parts.armR.hand.add(o); return o; })();

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, CA = cut('careful'), CB = cut('donot'), CC = cut('cake'), CD = TE('cake') + 0.16, CE = cut('bday'), CF = cut('could'), CG = cut('perfect'), L1 = cut('man'), W1 = cut('woman'), L2 = cut('anyhat'), W2 = cut('nohat'), L3 = cut('tache'), W3 = cut('whisker'), TWO0 = cut('two'), ST0 = cut('stuck'), LC = TE('areyou') + 0.16, CTA0 = cut('comment', 0.13), BG0 = cut('begin'), TAIL = TE('begin') + 0.22;
const C0 = LC + 0.06, C1 = C0 + 5, BITE = T('careful') + 1.05, FLOP = TE('could') + 0.06, FL = [TE('woman') + 0.12, TE('nohat') + 0.14, TE('whisker') + 0.16], WIPE = BG0 + 0.42, YOU = WD('areyou', 'you') - 0.1;
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b;

// ------------------------------------------------------------------ Fibb, and the cake
const FP = [FX, 0, 0.95], FQ = [1.02, 0, 1.12], TY = 0.8, EQ = [-0.12, 1.5, 2.78], EA = [-0.72, 1.7, 3.5];
const HOLD = (sd, y = TY) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.33, y - 0.05, 0.3], f: [-s * 0.12, 0.06, 1], p: [0, 1, 0], h: SOFT }; };           // both hands under the tray
const UNDER = { w: [0.23, TY - 0.055, 0.3], f: [-0.5, 0.05, 0.9], p: [0, 1, 0], h: PAPER }, MOUTHF = { w: [-0.1, 1.38, 0.27], f: [0.35, 0.72, -0.5], p: [0.55, 0.1, -0.8], h: GRIP }, FEED = { w: [-0.2, 1.24, 0.36], f: [0.3, 0.7, 0.2], p: [0.5, 0.4, -0.7], h: GRIP };
const toQ = (r = 0, dp = 0) => { const g = gaze(FQ, -36, EQ, 1.5); return [g[0] + dp, g[1], r]; };
const fH = acting({ pos: FP, yaw: 0, chest: [-5, 0, 0], L: HOLD('L'), R: HOLD('R') }, [
  [-9, { head: [1, 0, 0], ex: 'grand' }], [T('one') - 0.1, { head: [-1, 0, 4], ex: 'warm' }], [WD('one', 'killer') - 0.05, { head: [-3, 0, -4], ex: 'warm' }], [TE('one') + 0.02, { head: [-4, 0, 0], ex: 'grand' }],
  [CA, { yaw: -20, head: [2, 24, 0], ex: 'calm' }, { cut: true }], [BITE - 0.62, { yaw: -20, head: [2, -34, 0], ex: 'sly' }, { d: 0.3 }], [BITE - 0.24, { yaw: -20, chest: [17, 0, 0], head: [22, 0, 0], ex: 'closed' }, { d: 0.2 }], [BITE + 0.2, { yaw: -20, chest: [-6, 0, 0], head: [-3, 0, 0], ex: 'closed' }, { d: 0.26 }], [BITE + 0.75, { yaw: -20, head: [0, 14, 0], ex: 'grand' }],
  [CB, { head: [2, 0, 0], ex: 'jolt' }, { cut: true }], [T('donot') + 0.05, { head: [-2, 0, 4], ex: 'hurt' }], [TE('donot'), { head: [-3, 0, -3], ex: 'hurt' }],
  [CC, { yaw: -12, head: [2, -34, 0], ex: 'calm' }, { cut: true }], [T('cake') + 0.3, { yaw: 14, chest: [-6, 0, 0], head: [1, -56, 0], ex: 'guilty' }, { d: 0.45 }],
  [CD, { head: [2, 0, 0], ex: 'closed' }, { cut: true }], [T('nocake') - 0.12, { head: [-1, 0, 4], ex: 'calm' }], [TE('nocake') - 0.02, { head: [-3, 0, -3], ex: 'warm' }],
  [CE, { yaw: 24, head: [0, -18, 0], L: UNDER, R: FEED, ex: 'calm' }, { cut: true }], [T('bday') + 0.75, { yaw: 24, head: [2, 24, 0], L: UNDER, R: FEED, ex: 'puzz' }], [T('bday') + 1.65, { yaw: 24, head: [5, 0, 0], L: UNDER, R: MOUTHF, ex: 'closed' }, { d: 0.24 }],
  [CF, { yaw: 10, head: [0, 6, 0], L: UNDER, R: { w: [-0.27, 1.2, 0.16], f: [0.1, 0.45, -1], p: [0.7, 0.6, 0.1], h: { c: [1, 1, 1, 1], s: 0, th: -0.4 } }, ex: 'warm' }, { cut: true }], [T('could') + 0.62, { yaw: 24, head: [2, 66, 0], L: UNDER, R: { w: [-0.27, 1.22, 0.14], f: [0.1, 0.45, -1], p: [0.7, 0.6, 0.1], h: { c: [1, 1, 1, 1], s: 0, th: -0.4 } }, ex: 'warm' }, { d: 0.28 }], [FLOP + 0.2, { yaw: 8, head: [-2, 10, 6], L: UNDER, R: { w: [-0.27, 1.2, 0.16], f: [0.1, 0.45, -1], p: [0.7, 0.6, 0.1], h: { c: [1, 1, 1, 1], s: 0, th: -0.4 } }, ex: 'eager' }, { d: 0.22 }],
  [CG, { yaw: -14, head: [6, 0, 0], L: UNDER, R: MOUTHF, ex: 'closed' }, { cut: true }], [CG + 1.0, { yaw: -14, head: [3, 0, 0], L: UNDER, R: FEED, ex: 'grand' }],
  [W1, { pos: FQ, yaw: -36, head: toQ(0), L: UNDER, R: FEED, ex: 'warm' }, { cut: true }], [TE('woman') + 0.02, { pos: FQ, yaw: -36, head: toQ(-4, -3), L: UNDER, R: FEED, ex: 'grand' }], [FL[0] + 0.32, { pos: FQ, yaw: -36, head: add3(toQ(0), [8, 0, 0]), L: UNDER, R: MOUTHF, ex: 'closed' }, { d: 0.22 }],
  [W2, { pos: FQ, yaw: -36, head: toQ(3), L: UNDER, R: FEED, ex: 'calm' }, { cut: true }], [TE('nohat') - 0.05, { pos: FQ, yaw: -36, head: toQ(-4, -4), L: UNDER, R: FEED, ex: 'sure' }], [FL[1] + 0.3, { pos: FQ, yaw: -36, head: add3(toQ(0), [8, 0, 0]), L: UNDER, R: MOUTHF, ex: 'closed' }, { d: 0.22 }],
  [W3, { pos: FQ, yaw: -36, head: toQ(0), L: UNDER, R: { w: [-0.3, 1.06, 0.2], f: [0.4, -0.4, 0.8], p: [0.4, -0.5, -0.6], h: SOFT }, ex: 'boast' }, { cut: true }], [TE('whisker') + 0.0, { pos: FQ, yaw: -36, head: toQ(5, -4), L: UNDER, R: { w: [-0.135, 1.41, 0.235], f: [0.8, 0.5, -0.2], p: [0.3, -0.2, -0.9], h: { c: [0.35, 0.7, 0.8, 0.85], s: 0, th: 0.5 } }, ex: 'boast' }, { d: 0.26 }],
  [BG0, { yaw: -20, head: [0, 34, 0], ex: 'closed' }, { cut: true }], [WIPE + 0.34, { yaw: -20, head: [2, -22, 0], ex: 'grand' }, { d: 0.24 }], [BG0 + 9, { ex: 'grand' }],
]);
const LEVEL = K.track([[-9, 0], [BITE, 1], [CD, 2], [CF, 3], [W2, 4], [W3, 5], [BG0, 0]]), ICING = K.track([[-9, 0], [BITE + 0.1, 1], [CD, 2], [CF, 3], [W3, 4], [BG0, 3], [WIPE + 0.18, 0]]);
const CHEW = [[BITE + 0.2, CC + 0.6, 0.65], [CD, TE('nocake') + 0.4, 1], [T('bday') + 1.7, CF, 0.9], [CG, T('perfect') + 1.4, 0.9], [FL[0] + 0.42, L2, 1], [FL[1] + 0.4, L3, 1]];                 // cheeks full

// ------------------------------------------------------------------ six guests
const GP = [[-0.75, DAIS, BACK_Z], [0, DAIS, BACK_Z], [0.75, DAIS, BACK_Z], [-0.66, 0, SOFA_Z + 0.1], [0, 0, SOFA_Z + 0.1], [0.66, 0, SOFA_Z + 0.1]], SHAKE = [FX, DAIS + 1.05, BACK_Z + 0.3];
const S2 = [FX - 0.47, DAIS, BACK_Z + 0.12], S5 = [FX + 0.5, DAIS, BACK_Z + 0.12];
const dl = (yaw, v) => { const y = yaw * D2R; return [v[0] * Math.cos(y) - v[2] * Math.sin(y), v[1], v[0] * Math.sin(y) + v[2] * Math.cos(y)]; };                    // a world direction in somebody's own space
const dn = (A, k = 0.36) => ({ ...A, w: [A.w[0], A.w[1] - k, A.w[2]] }), LAP = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.14, 0.7, 0.33], f: [-s * 0.15, -0.12, 1], p: [0, -1, 0.05], h: EASY }; }, FOLD = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.075, 0.99, 0.22], f: [-s * 0.8, -0.42, 0.25], p: [-s * 0.25, -0.1, -1], h: EASY }; };
const mixA = (a, b, k) => ({ w: lerp3(a.w, b.w, k), f: nrm(lerp3(a.f, b.f, k)), p: nrm(lerp3(a.p, b.p, k)), h: mixHand(a.h || EASY, b.h || EASY, k) });
function partners(i, t) {                                                       // 2 and 5, before anybody has told them to sit down
  const big = i === 1, pos = big ? S2 : S5, u = U(t), on = u < CA, yaw = big ? 66 : -66, ph = Math.sin(2 * Math.PI * 98 * u / DUR), P = { pos, yaw: on ? yaw : big ? 14 : -14, pitch: 0, roll: 0, lift: 0, chest: [2, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: arm(big ? 'back' : 'hip', 'L'), R: arm('back', 'R') }, s = big ? -1 : 1;
  if (on) { const h = add3(SHAKE, [s * 0.05, 0.034 * ph, s * 0.02]); P.R = { w: toLocal(pos, yaw, h), f: dl(yaw, nrm([-s, 0.08, 0.1])), p: dl(yaw, [0, 0, s]), h: GRIP }; P.head = [1 + 1.6 * ph, big ? -16 : 16, 0]; P.ex = big ? 'sly' : 'grand'; if (u > T('one') + 0.55) P.head = lerp3(P.head, [2, big ? -58 : 58, 0], ez(u, T('one') + 0.55, T('one') + 0.85)); if (u > T('one') + 0.7) P.ex = big ? 'sure' : 'warm'; }
  else if (t < CC) { P.head = big ? [-16, -14, 6] : [14, 10, 0]; P.ex = big ? 'calm' : 'bored'; if (!big) P.R = { w: [-0.05, 1.3, 0.3], f: [0.6, 0.6, -0.1], p: [0, 0.2, -1], h: FISTY }; }                      // whistling; admiring his nails
  else { const f = ez(t, FLOP + 0.04, FLOP + 0.16), hat = { w: [0.03, 1.27, 0.21], f: [0.95, 0.2, 0.05], p: [0, 0, -1], h: PAPER }; P.R = hat; P.head = lerp3([20, big ? 12 : -12, 0], [10, big ? 30 : -30, 0], f); P.ex = f > 0.4 ? 'jolt' : 'closed'; P.lift = 0.05 * bump(t, FLOP + 0.04, FLOP + 0.24, 0.08); }
  return P;
}
const GONE = [[1, L2], [4, L2], [3, L3], [6, TWO0]], out = (n, t) => { const x = GONE.find((y) => y[0] === n); return x && t >= x[1]; };
const tipAt = (t) => (inn(t, LC, CTA0) ? bump(t - C0, 2.3, 4.15, 0.24) : 0);
function poseG(i, t) {
  const n = i + 1, sit = i > 2, id = K.idle(G[i], t), P = { pos: GP[i], yaw: -GP[i][0] * 8, pitch: 0, roll: 0, lift: 0, chest: [sit ? -1 : 1, id.sway, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: sit ? LAP('L') : FOLD('L'), R: sit ? LAP('R') : FOLD('R') };
  if (sit) { P.seat = SEAT; P.hipL = [-86, 5, 0]; P.hipR = [-86, -5, 0]; P.kneeL = P.kneeR = 85; } if (i === 4) P.pos = [0, 0, SOFA_Z + 0.14];
  let hd = [1 + id.head[0] * 0.6, id.head[1] * 0.45, id.head[2] * 0.6], ex = ['proud_', 'sure', 'bored', 'warm', 'grand', 'nervous'][i]; if (ex === 'proud_') ex = 'boast'; const V = (f) => (sit ? dn(f) : f), nod = (a, b, v, r = 0.18) => { hd = lerp3(hd, v, bump(t, a, b, r)); };
  // a man, or a woman? everybody has an opinion
  if (inn(t, L1, W1)) { nod(WD('man', 'man') + 0.05, WD('man', 'woman') - 0.02, [2, [20, -30, -20, 20, -32, -30][i], 0]); if (n === 1 || n === 4) { nod(WD('man', 'woman') + 0.02, W1 + 1, [-5, n === 1 ? 10 : 26, 0]); if (t > WD('man', 'woman') + 0.06) ex = 'jolt'; } else if (t > WD('man', 'man') + 0.1 && t < WD('man', 'woman') + 0.1) ex = 'jolt'; else if (t > WD('man', 'woman') + 0.1) ex = n === 6 ? 'eager' : 'sure'; }
  // any hat? three hands go up to three hats
  if (inn(t, L2, W2)) { const k = ez(t, WD('anyhat', 'hat') - 0.02 + 0.05 * (i % 3), WD('anyhat', 'hat') + 0.28 + 0.05 * (i % 3)); if (n === 2 || n === 5 || n === 6) { P.R = mixA(P.R, V({ w: n === 6 ? [-0.235, 1.76, 0.1] : [-0.18, 1.78, 0.12], f: [0.35, 0.85, -0.1], p: [0.7, 0, -0.5], h: SOFT }), k); hd = lerp3(hd, [4, n === 2 ? 26 : n === 5 ? -24 : -30, 0], k); if (k > 0.4) ex = n === 6 ? 'guilty' : 'jolt'; } if (n === 3) { ex = 'boast'; hd = [-7, 0, 0]; } }
  // a moustache? one of them hides it, one of them twirls it, and one of them has never had one in his life
  if (inn(t, L3, W3)) { const k = ez(t, WD('tache', 'moustache') + 0.02, WD('tache', 'moustache') + 0.3), q = Math.sin(t * 11); if (n === 2) { P.R = mixA(P.R, { w: [-0.15 + 0.008 * q, 1.655, 0.2], f: [0.55, 0.75, -0.2 + 0.1 * q], p: [0.5, 0, -0.85], h: { c: [0.35, 0.7, 0.8, 0.85], s: 0, th: 0.5 } }, k); hd = lerp3(hd, [-3, -10, 0], k); ex = 'boast'; } if (n === 5) { P.R = mixA(P.R, V({ w: [-0.11, 1.55, 0.21], f: [0.95, 0.2, -0.05], p: [0, 0, -1], h: PAPER }), k); if (k > 0.3) ex = 'jolt'; } if (n === 6) { P.R = mixA(P.R, V({ w: [-0.1, 1.56, 0.21], f: [0.6, 0.7, -0.15], p: [0.2, 0, -1], h: POINTY }), k); if (k > 0.5) ex = 'eager'; } }
  // cleared, and in no hurry to hide it
  if (out(n, t)) {
    if (n === 1) { const q = Math.sin(t * 2 * Math.PI * 2.2); P.R = { w: [-0.16, 1.42, 0.26], f: [0.3 + 0.25 * q, 0.95, 0.1], p: [0.8, 0, -0.6], h: PAPER }; hd = [-5 + id.head[0], 8 + id.head[1] * 0.5, 5]; ex = 'closed'; if (t > C0) ex = 'boast'; }
    if (n === 4) { ex = 'warm'; if (t > C0 + 0.6) { hd = [5, 20 * Math.sin((t - C0) * 1.9), 0]; ex = 'puzz'; } }                                                     // now where did I put that cake?
    if (n === 3) { ex = 'bored'; hd = [-3 + id.head[0] * 0.5, id.head[1] * 0.3, 0]; }
    if (n === 6) { const k = bump(t, C0 + 0.3, C0 + 2.2, 0.3); P.R = mixA(P.R, V({ w: [-0.12, 1.72, 0.2], f: [0.85, 0.45, -0.1], p: [0, 0, -1], h: PAPER }), k); hd = lerp3(hd, [-6, 0, 0], k); ex = 'eager'; }
  }
  // the last two: suspicious of each other in public, and not in private
  if (t >= TWO0 && (n === 2 || n === 5)) {
    ex = n === 2 ? 'sure' : 'calm';
    if (t >= LC && t < CTA0) {                                                      // it was him! no, it was him!  ... and then, very politely, two hats go up
      const x = t - C0, pt = bump(x, 0.35, 1.75, 0.22), tip = tipAt(t);
      if (n === 2) { P.R = mixA(mixA(P.R, { w: [-0.12, 1.1, 0.42], f: [0.12, -0.72, 0.66], p: [0.9, 0, 0.2], h: POINTY }, pt), { w: [-0.185, 1.83 + 0.07 * tip, 0.13], f: [0.35, 0.85, -0.1], p: [0.7, 0, -0.5], h: SOFT }, tip); hd = lerp3(hd, [24, 0, 0], Math.max(pt, tip)); ex = pt > 0.4 ? 'sure' : tip > 0.4 ? 'warm' : 'calm'; }
      else { P.R = mixA(mixA(P.R, { w: [-0.16, 1.24, 0.2], f: [0.15, 0.95, -0.3], p: [0.2, 0, 1], h: POINTY }, pt), V({ w: [-0.185, 1.63 + 0.06 * tip, 0.1], f: [0.35, 0.85, -0.1], p: [0.7, 0, -0.5], h: SOFT }), tip); hd = lerp3(hd, [-19, 20, 0], Math.max(pt * 0.8, tip)); ex = pt > 0.4 ? 'jolt' : tip > 0.4 ? 'grand' : 'calm'; }
      if (x > 4.1) { hd = lerp3(hd, [0, 0, 0], ez(x, 4.1, 4.22)); ex = 'jolt'; }
    }
  }
  P.head = hd; P.ex = ex; return P;
}

// ------------------------------------------------------------------ Holmes and Watson
const HA = [-0.31, 0, 1.96], EC = [FX - 0.24, 1.6, 3.42], HB = [FX - 0.56, 0, 0.84], HG = [-0.14, 0, 1.95], EG = [-0.02, 1.68, 3.42], HJ = [0.1, 0, 1.98], EJ = [0.02, 1.68, 3.5], WB = [FX + 0.68, 0, 0.94], EE = [FX + 0.38, 1.58, 3.5], WT = [0.6, 0, 0.72], ET = [0.36, 1.66, 2.62], TT = [0.02, 1.5, -1.0];
const D = K.duo([0, 0, 1.5], 0, { gap: 0.62, dist: 2.42, y: 1.56, ty: 1.42 }), act = K.pitch(D, { last: 'always', lastEx: 'warm' });
const ha = gaze(HA, 6, EA, 1.72), hg = gaze(HG, 6, EG, 1.72), hj = gaze(HJ, -4, EJ, 1.72);
const hH = acting({ pos: HA, yaw: 6, L: arm('back', 'L'), R: arm('back', 'R') }, [
  [-9, { ex: 'flat' }],
  [CA, { head: ha, L: arm('up', 'L', { w: [0.13, 1.36, 0.3] }), R: arm('back', 'R'), ex: 'hard' }, { cut: true }], [WD('careful', 'this') - 0.08, { head: [2, 52, 0], L: { w: [0.15, 1.3, 0.24], f: [0.75, 0.35, -0.5], p: [0.1, 0.5, 1], h: { c: [1, 1, 1, 1], s: 0, th: -0.4 } }, ex: 'flat' }, { d: 0.26 }], [WD('careful', 'about') - 0.12, { head: ha, L: arm('open', 'L', { w: [0.2, 1.22, 0.34] }), ex: 'hard' }, { d: 0.26 }],
  [CC, { pos: HB, yaw: 22, chest: [9, 0, 0], head: gaze(HB, 22, [FX + 0.12, 1.2, 1.42], 1.6), ex: 'think' }, { cut: true }], [T('cake') + 0.2, { pos: HB, yaw: 22, chest: [6, 0, 0], head: gaze(HB, 22, EC, 1.68), ex: 'flat' }, { d: 0.26 }],
  [CG, { pos: HG, yaw: 6, head: [4, 40, 0], ex: 'proud' }, { cut: true }], [T('perfect') + 0.2, { pos: HG, yaw: 6, head: hg, R: arm('open', 'R', { w: [-0.24, 1.3, 0.32] }), ex: 'know' }], [WD('perfect', 'opposite') - 0.04, { pos: HG, yaw: 6, head: add3(hg, [-2, 0, -5]), R: { w: [-0.24, 1.34, 0.32], f: [0.4, 0.15, 1], p: [0, -1, 0.1], h: PAPER }, ex: 'proud' }, { d: 0.24 }],
  [ST0, { pos: HJ, yaw: -4, head: [2, -46, 0], ex: 'flat' }, { cut: true }], [WD('stuck', 'stuck') + 0.1, { pos: HJ, yaw: -4, head: hj, ex: 'know' }, { d: 0.26 }],
  ...act.H,
  [BG0, { head: ha, ex: 'proud' }, { cut: true }], [T('begin') + 0.02, { head: [2, 50, 0], ex: 'proud' }, { d: 0.24 }], [WD('begin', 'from') + 0.05, { head: ha, ex: 'know' }, { d: 0.28 }],
]);
const wq = (p, r) => gaze(WT, 196, p, 1.58, r), at2 = [0, 2.1, BACK_Z], at5 = [0, 1.2, SOFA_Z];
const wH = acting({ pos: WB, yaw: -34, L: arm('hang', 'L'), R: arm('hang', 'R') }, [
  [-9, { ex: 'calm' }],
  [CE, { head: [4, -30, 0], ex: 'jolt' }, { cut: true }], [T('bday') + 0.16, { head: [12, -28, 0], R: pointAt('R', [-0.42, 1.12, 0.62], 0.48), L: arm('hip', 'L'), chest: [5, 0, 0], ex: 'angry' }, { d: 0.22 }], [WD('bday', 'birthday') - 0.08, { head: [4, 8, 4], R: arm('both', 'R'), L: arm('both', 'L'), ex: 'jolt' }, { d: 0.28 }],
  [TWO0, { pos: WT, yaw: 196, head: wq(at2), ex: 'sure' }, { cut: true }], [T('two') + 0.3, { pos: WT, yaw: 196, head: wq(ET), R: arm('both', 'R'), ex: 'eager' }, { d: 0.3 }], [WD('two', 'is') + 0.12, { pos: WT, yaw: 196, head: wq(at2), L: pointAt('L', toLocal(WT, 196, at2), 0.5), ex: 'puzz' }, { d: 0.26 }], [WD('two', 'or') - 0.02, { pos: WT, yaw: 196, head: wq(at5), L: pointAt('L', toLocal(WT, 196, at5), 0.5), ex: 'puzz' }, { d: 0.24 }], [TE('two') - 0.12, { pos: WT, yaw: 196, head: wq(ET), L: arm('chin', 'L'), ex: 'sorry' }, { d: 0.3 }],
  [ST0, { pos: [-0.5, 0, 0.7], yaw: 30, head: [6, 16, 0], R: { w: [-0.13, 1.66, 0.08], f: [0.4, 0.75, -0.4], p: [0.7, -0.4, -0.3], h: SOFT }, ex: 'puzz' }, { cut: true }],
  ...act.W,
]);

// ------------------------------------------------------------------ pose(t)
let POSTER = false;                                                             // the thumbnail: the footman, the feet, and nobody else
function pose(t0) {
  const t = U(t0); let P = hH(t); const you = clamp(spring(t, YOU, { freq: 3.4, damp: 0.86 }) * (t < LC ? 1 : 0), 0, 1.1); P = K.atYou(HO, P, EJ, you); K.play(HO, t, P); K.play(WA, t, wH(t));
  // the footman
  const F = fH(t), lv = LEVEL(t), ch = CHEW.find(([a, b]) => t >= a && t < b), c = ch ? ch[2] * ez(t, ch[0], ch[0] + 0.12) * (1 - 0.7 * ez(t, ch[1] - 0.25, ch[1])) : 0, mun = c * (0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 3.1)), talk = K.venv('fibb', t) > 0.04;
  if (ch && !talk) F.head = add3(F.head, [2.4 * mun, 0, 0]); K.play(FI, t, F, { open: ch && !talk ? 0.16 * mun : undefined, stare: t < CA }); ICE(ICING(t));
  CHEEK.forEach((o, k) => { const q = 0.6 + 0.4 * Math.sin(t * 2 * Math.PI * 3.1 + k * 2.6); o.visible = c > 0.05; o.scale.set(0.044 * c * (0.8 + 0.25 * q), 0.04 * c * (0.85 + 0.2 * q), 0.044 * c * (0.8 + 0.2 * q)); });
  const both = F.R.h === SOFT && F.R.w[0] < -0.3 && F.R.w[2] > 0.25, wob = 0.5 + 0.5 * Math.sin(t * 2.1); CK.eaten(lv, t); CK.g.position.set(both ? 0 : 0.03, TY + 0.004 * Math.sin(t * 2.6), 0.47); CK.g.rotation.set((both ? 0.6 : 1.4) * D2R * Math.sin(t * 2.3), -F.yaw * D2R * 0.8, (both ? 0.7 : 1.8) * D2R * (wob * 2 - 1));
  CHUNK.visible = (inn(t, CE, CF) || inn(t, W1, L2) || inn(t, W2, L3) || inn(t, CG, L1)) && true; if (CHUNK.visible) { const eat = inn(t, W1, L2) ? ez(t, FL[0] + 0.45, FL[0] + 0.9) : inn(t, W2, L3) ? ez(t, FL[1] + 0.42, FL[1] + 0.9) : inn(t, CE, CF) ? ez(t, T('bday') + 1.8, T('bday') + 2.2) : inn(t, CG, L1) ? 1 - ez(t, CG + 0.9, CG + 1.0) : 0; CHUNK.scale.setScalar(Math.max(0.001, 1 - 0.7 * eat)); if (eat > 0.98) CHUNK.visible = false; }
  // the guests
  const line = inn(t, L1, W1) || inn(t, L2, W2) || inn(t, L3, W3) || inn(t, TWO0, ST0) || inn(t, LC, CTA0), pals = t < CC || inn(t, CF, CG), bt = t >= BG0;
  G.forEach((g, i) => { g.root.visible = line || (pals && (i === 1 || i === 4) && !inn(t, CA, CB)) || (bt && i === 2); if (!g.root.visible) return; if (line) K.play(g, t, poseG(i, t)); else if (bt) K.play(g, t, wipe(t)); else K.play(g, t, partners(i, t), { stare: t < CA }); });
  { const k = tipAt(t); HAT2.position.y = 0.185 + 0.075 * k; HAT2.rotation.x = -0.22 * k; HAT5.position.y = 0.172 + 0.07 * k; HAT5.rotation.x = -0.24 * k; } SWEAT(t, line ? 1 : 0); NAPKIN.visible = bt;
  HO.root.visible = inn(t, CA, CB) || inn(t, CC, CD) || inn(t, CG, L1) || inn(t, ST0, LC) || t >= CTA0; WA.root.visible = inn(t, CE, CF) || inn(t, TWO0, LC) || inn(t, CTA0, BG0); FI.root.visible = !line && !inn(t, ST0, LC) && !inn(t, CTA0, BG0);
  if (POSTER) { G.forEach((g) => { g.root.visible = false; }); ICE(4); CK.eaten(3, t); }
  // two feet, and what they think about it
  const f = clamp((t - FLOP) / 0.2), dr = t < FLOP || t > L1 ? 0 : f * f * (1 + 0.22 * Math.exp(-Math.max(0, t - FLOP - 0.2) * 7) * Math.cos((t - FLOP - 0.2) * 22)); FEET.F[1].rotation.z = -0.16 - 0.62 * dr; FEET.F[1].rotation.x = 0.2 * dr; FEET.F[0].rotation.z = 0.16 + 0.02 * Math.sin(t * 1.3);
  BAL.forEach(({ g, lean, i }) => { g.rotation.z = lean + 0.035 * Math.sin(t * 0.9 + i * 1.7); g.rotation.x = 0.03 * Math.sin(t * 0.7 + i * 2.3); }); BUNT.FL.forEach((o, i) => { o.rotation.x = 0.05 * Math.sin(t * 1.6 + i * 0.5); });
}
// the butler, who did not do it, wipes the witness's mouth
const BP = [FX + 0.62, 0, 0.72];
function wipe(t) { const k = ez(t, WIPE + 0.2, WIPE + 0.5), y = -62, m = add3([FX, 0, 0.95], [-0.02, 1.43, 0.13]), q = 0.03 * Math.sin((t - BG0) * 24) * (1 - k); return { pos: BP, yaw: y, pitch: 0, roll: 0, lift: 0, chest: [6 - 2 * k, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], head: [8, -6, 0], L: arm('back', 'L'), R: mixA({ w: add3(toLocal(BP, y, m), [0.02 + q, -0.02, -0.12]), f: [0.1, 0.35, 1], p: [0, -0.3, 1], h: PAPER }, { w: [-0.2, 1.16, 0.28], f: [0.3, 0.1, 1], p: [0.6, 0, 0], h: GRIP }, k), ex: 'bored' }; }

// ------------------------------------------------------------------ the camera
const A = look([FX, 2.3, 3.15], [FX, 1.47, 0.1], 50, 0.04), SA = look(EA, [0.0, 1.5, 1.6], 45, 0.3), SB = look([FX, 1.8, 2.95], [FX, 1.52, 0.6], 44, 0.12), SC = look(EC, [FX - 0.22, 1.3, 0.98], 44, 0.2), SD = look([FX + 0.08, 1.56, 2.35], [FX, 1.38, 0.98], 41, 0.4), SE = look(EE, [FX + 0.33, 1.33, 1.0], 45, 0.2), SF = look([FX + 0.62, 1.9, 3.0], [FX + 0.07, 1.42, 0.2], 47, 0.06), SG = look(EG, [-0.02, 1.58, 1.95], 42, 0.4);
const LINE = look([0, 1.86, 3.9], [0, 1.45, -1.4], 45, 0.03), SQ = look(EQ, [1.0, 1.33, 1.12], 39, 0.45), ST = look(ET, [0.13, 1.36, -0.9], 48, 0.1, { focus: 3.4 }), SJ = look(EJ, [0.0, 1.57, 1.98], 42, 0.4);
const shots = [
  [0, A, nudge(A, 0.04)], [CA, SA, nudge(SA, 0.05)], [CB, SB, nudge(SB, 0.05)], [CC, SC, nudge(SC, 0.05)], [CD, SD, nudge(SD, 0.05)], [CE, SE, nudge(SE, 0.05)], [CF, SF, nudge(SF, 0.05)], [CG, SG, nudge(SG, 0.05)],
  [L1, LINE, nudge(LINE, 0.03)], [W1, SQ, nudge(SQ, 0.05)], [L2, LINE, nudge(LINE, 0.02)], [W2, SQ, nudge(SQ, 0.05)], [L3, LINE, nudge(LINE, 0.02)], [W3, nudge(SQ, 0.05), nudge(SQ, 0.14)], [TWO0, ST, nudge(ST, 0.04)], [ST0, SJ, nudge(SJ, 0.05)], [LC, LINE, nudge(LINE, 0.05)],
  [CTA0, D.cam, nudge(D.cam, 0.05)], [BG0, SA, nudge(SA, 0.05)], [TAIL, A, A],
];
function light(t, cs, prac) { prac.put([0, 3.2, -2.3], '#fff4d8', 0.85, 6, 1.3); prac.put([0, 3.3, 0.6], '#fff2e0', 0.35, 6, 1.3); prac.put([cs.eye[0] - 0.8, 2.3, cs.eye[2] - 0.4], '#fff0dc', 0.3, 4.5, 1.3); }

// ------------------------------------------------------------------ his answers, on a card that turns over; and a cross for everybody it clears
const CARDS = [[T('woman') - 0.04, L2, 'A WOMAN', 'A MAN', FL[0]], [T('nohat') - 0.04, L3, 'NO HAT', 'A HAT', FL[1]], [T('whisker') - 0.04, TWO0, 'NO MOUSTACHE', 'A MOUSTACHE', FL[2]]], CW = 900, CHH = 236, CY = 0.127;
const cardAt = (t) => CARDS.find(([a, b]) => t >= a && t < b), shotIs = (t, ...a) => a.some(([x, y]) => t >= x && t < y);
function overlay(t, X) {
  const { g, S, W, H, font, rr, shadow, noShadow, toScreen } = X, c = cardAt(t);
  if (c) {
    const [a, , lie, truth, f] = c, k = Math.min(spring(t, a, { freq: 2.8, damp: 0.55 }), 1.08), u = ez(t, f, f + 0.3), back = u > 0.5, sy = Math.abs(Math.cos(Math.PI * u)), pop = 1 + 0.08 * bump(t, f + 0.16, f + 0.5, 0.12), s = back ? truth : lie;
    g.save(); g.translate(W / 2, H * CY); g.scale(k * pop, k * pop * Math.max(0.03, sy)); shadow(28, 10, 0.5); g.fillStyle = back ? '#2fb457' : '#fffaf0'; rr(-CW / 2 * S, -CHH / 2 * S, CW * S, CHH * S, 34 * S); g.fill(); noShadow(); g.lineWidth = 9 * S; g.strokeStyle = back ? '#ffffff' : '#12141c'; g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = font(800, 40); g.letterSpacing = `${4 * S}px`; g.fillStyle = back ? 'rgba(255,255,255,0.92)' : '#e8404c'; g.fillText(back ? 'SO IT WAS' : 'HE SAYS', 0, -66 * S); g.letterSpacing = '0px'; let px = 122; g.font = font(800, px); const w = g.measureText(s).width; if (w > (CW - 70) * S) { px *= (CW - 70) * S / w; g.font = font(800, px); } g.fillStyle = back ? '#ffffff' : '#12141c'; g.fillText(s, 0, 32 * S); g.restore();
  }
  if (shotIs(t, [L2, W2], [L3, W3], [TWO0, ST0], [LC, CTA0])) for (const [n, since] of GONE) {
    if (t < since || (shotIs(t, [TWO0, ST0]) && (n === 3 || n === 6))) continue; const [x, y, z] = toScreen(wpos(G[n - 1].parts.chest, [0, n > 3 ? 0.3 : 0.32, 0.2])); if (z > 1 || x < 0 || x > W) continue; const fresh = since === L2 ? shotIs(t, [L2, W2]) : since === L3 ? shotIs(t, [L3, W3]) : shotIs(t, [LC, C0 + 1]), k = fresh ? Math.min(spring(t, (since === TWO0 ? LC : since) + 0.1 + 0.05 * n, { freq: 3.4, damp: 0.45 }), 1.2) : 1; if (k < 0.02) continue;
    g.save(); g.translate(x, y); g.scale(k, k); shadow(14, 5, 0.45); g.fillStyle = '#e8404c'; g.beginPath(); g.arc(0, 0, 40 * S, 0, 7); g.fill(); noShadow(); g.lineWidth = 6 * S; g.strokeStyle = '#ffffff'; g.stroke(); g.lineWidth = 11 * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(-15 * S, -15 * S); g.lineTo(15 * S, 15 * S); g.moveTo(15 * S, -15 * S); g.lineTo(-15 * S, 15 * S); g.stroke(); g.restore();
  }
}

await K.finish({
  pose, shots, light, overlay, tail: TAIL, movers: [CK.g], grade: () => ({ bloom: 0.22, thr: 0.95, expo: 1.06, sat: 1.12, con: 1.08 }), rim: [[0.1, 0.7, -0.8], '#fff0cc', 0.45], sun: [-0.5, 0.9, 0.7],
  hot: /^(one|careful|everything|not|cake|no|dead|could|perfect|opposite|man|woman|hat|moustache|whisker|two|five|stuck|you|number|sherlock|watson|always|beginning)$/, proper: { toby: 'Toby', fibb: 'Fibb' },
  spk: { fibb: ['FIBB', '#8fd0ff', 'rgba(8,24,44,0.9)', '#061828'] },
  hooks: [[-1, CA - 0.02, ['The only witness', 'lies about everything.'], '#ff5a4a', 'everything.', 0.066, 80], [T('perfect') + 0.35, L1, ['Flip every answer.'], '#ffd23f', 'Flip', 0.085, 92], [L1 + 0.05, W1, ['Man or woman?'], '#ffd23f', [], 0.066, 92], [L2 + 0.05, W2, ['Any hat?'], '#ffd23f', [], 0.066, 92], [L3 + 0.05, W3, ['Moustache?'], '#ffd23f', [], 0.066, 92], [TWO0 + 0.1, ST0, ['2 or 5?'], '#ffd23f', ['2', '5?'], 0.066, 104], [LC + 0.05, CTA0 - 0.02, ['2 or 5?'], '#ffd23f', ['2', '5?'], 0.066, 104]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['DUCHESS', 'BANKER', 'BUTLER', 'COOK', 'UNCLE', 'VICAR'][i], at: [0, i > 2 ? 0.3 : 0.32, i === 4 ? 0.26 : 0.2] })),
  numbers: [[L1, W1, { delay: 0.08, step: 0.08, r: 44 }], [L2, W2, { delay: -2, only: [2, 3, 5, 6], r: 44 }], [L3, W3, { delay: -2, only: [2, 5, 6], r: 44 }], [TWO0, ST0, { delay: -2, only: [2, 5], r: 48, names: false }], [LC, CTA0, { delay: -2, only: [2, 5], r: 50 }]], count: [C0, C1],
  comment: { a: T('comment') - 0.05, b: BG0 - 0.02, text: 'It was number', roll: ['2', '5'], step: 0.24 }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: BG0 - 0.02, y: 0.27 },
  rects: (t, { W, H, S }) => (cardAt(t) ? [['card', [W / 2 - CW / 2 * S, H * CY - CHH / 2 * S, W / 2 + CW / 2 * S, H * CY + CHH / 2 * S]]] : []),
  thumb: { t: CF + 0.25, cam: look([FX + 0.72, 1.86, 4.7], [FX + 0.13, 1.33, 0.4], 28, 0.02), before() { POSTER = true; }, after() { POSTER = false; }, words: [['HE ONLY LIES.', 0.12, 132, '#ffd23e'], ['WHO DID IT?', 0.88, 142, '#ffffff']] },
  cues: { CA, CB, CC, CD, CE, CF, CG, L1, W1, L2, W2, L3, W3, TWO0, ST0, LC, CTA0, BG0, TAIL, C0, BITE, FLOP, FL, WIPE, YOU },
});
