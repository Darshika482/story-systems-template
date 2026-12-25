// THE ONLY WITNESS, case 11: THE WAXWORK. A wax museum at night. Five figures in the book, six on the stage, and a guard who counted.
// The game: a tall candle stands in front of every face, close to the mouth, in a room without a draught. Five flames stand perfectly straight.
// The sixth leans away from the face and comes back, three times in nine seconds, as quietly as he can manage. It does so in every shot of the
// hall from the first frame on. Nobody says candle, nobody looks at it, and the camera never goes any nearer to him than to the others.
// What the film does talk about is a figure that sweats (he is melting) and a butler (there is always a butler).
import { boot, THREE, toon, clamp, lerp, ez, ease, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, toWorld, gaze, look, nudge, arm, acting, pointAt, bare, gloves, EASY, PAPER, SOFT, GRIP, POINTY, FISTY, NIGHT } from '../witness/engine.js';
import { SPOT, buildHall, buildCandle, gloss, dressHenry, buildNose, buildDrop, dressCleo, buildAsp, dressNapoleon, dressBard, quill, scroll, dressMarie, gownWide, fan, napkin, guardKit, buildCap, buildRounds, buildLantern, buildShop, headOnly, buildFeast, hood, queen, drumstick, group } from './lib/wax.js';
import { shoes, trousers, skirt, bodice } from '../s7e6/lib/hotel.js';

const K = await boot({ preset: { ...NIGHT, sun: '#8fb0ff', sunI: 0.62, hemiI: 0.3, hemiS: '#56648c', hemiG: '#3a2214', fog: '#080609', fogN: 8, fogF: 22, top: '#050508', hor: '#0a090d' }, lights: 10 });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ four places
const RX = -40, SX = 40, FX = 80, HALL = buildHall(scene), RND = buildRounds(scene, [RX, 0, 0]), SHOP = buildShop(scene, [SX, 0, 0]), FEAST = buildFeast(scene, [FX, 0, 0]);
const HO = K.holmes(), WA = K.watson(); shoes(WA, { col: '#1c1c24', k: 1.2, shine: '#7b8598', lace: '#3c3c48' }); const W2 = headOnly(K.watson());

// ------------------------------------------------------------------ the six
const HENRY = { h: 1.0, belly: 1.42, skin: '#e2ab8a', hair: '#a4501e', hairStyle: 'short', style: 'shirt', top: '#7a1f1c', pants: '#ddd4c0', browColor: '#8a4218', years: { age: 0.7, lines: true } };
const G = [
  { name: 'butler', h: 1.06, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } },
  { name: 'henry', ...HENRY },
  { name: 'cleopatra', h: 0.97, skin: '#cc9c74', hair: '#141219', hairStyle: 'short', style: 'shirt', top: '#e4ddcb', pants: '#cc9c74', lipstick: true, browColor: '#141219', years: { age: 0.35 } },
  { name: 'napoleon', h: 0.94, belly: 1.08, skin: '#e2bc9a', hair: '#33241a', hairStyle: 'short', style: 'shirt', top: '#1b2a52', pants: '#e4ddcb', browColor: '#33241a', years: { age: 0.6 } },
  { name: 'shakespeare', h: 1.0, skin: '#e4c09e', hair: '#432a1b', hairStyle: 'bald', style: 'shirt', top: '#1b1822', pants: '#1b1822', browColor: '#432a1b', years: { age: 0.6 } },
  { name: 'marie', h: 0.94, skin: '#f0d4c2', hair: '#dcd6cc', hairStyle: 'short', style: 'shirt', top: '#86a6bf', pants: '#86a6bf', lipstick: true, browColor: '#8f877c', years: { age: 0.3 } },
].map((o) => K.person(o));
shoes(G[0], { col: '#101014' }); trousers(G[0], '#15151b'); gloves(G[0], '#ece6da', 1.12); napkin(G[0]);
trousers(G[1], '#ddd4c0', { k: 1.05 }); shoes(G[1], { col: '#1a1216', lace: '#1a1216' }); dressHenry(G[1]); bare(G[1], '#e2ab8a', 1.18); const NOSE = buildNose(G[1], '#e2ab8a'), DROP = buildDrop(G[1]);
skirt(G[2], '#e4ddcb', { hem: 0.07, r: 0.2, z: 0.92 }); bodice(G[2], '#e4ddcb'); dressCleo(G[2], '#cc9c74'); bare(G[2], '#cc9c74', 1.08); buildAsp(G[2]);
trousers(G[3], '#e4ddcb'); shoes(G[3], { col: '#121216' }); dressNapoleon(G[3]); bare(G[3], '#e2bc9a', 1.12);
trousers(G[4], '#1b1822'); shoes(G[4], { col: '#141216' }); dressBard(G[4]); bare(G[4], '#e4c09e', 1.12); const QU = quill(G[4].parts.armL.hand), SC = scroll(G[4].parts.armR.hand); QU.position.set(0.004, -0.062, 0.034); QU.rotation.set(0.25, 0.3, -0.35); SC.position.set(0, -0.082, 0.026); SC.rotation.set(0.1, 0, Math.PI / 2 - 0.2);
gownWide(G[5], '#86a6bf', '#e6dfd0'); bodice(G[5], '#86a6bf', '#e6dfd0'); dressMarie(G[5]); bare(G[5], '#f0d4c2', 1.06); const FN = fan(G[5].parts.armL.hand); FN.position.set(0, -0.075, 0.03); FN.rotation.set(0.2, 0.1, 0.15);
G.forEach(gloss);
// where they stand and how. They were put there on a Tuesday and have not moved since
const HE = [0, 2.24, 5.35], STAND = { pitch: 0, roll: 0, lift: 0, chest: [1, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], ex: 'calm' };
const WP = [
  { L: { w: [0.07, 1.13, 0.24], f: [-0.95, 0.06, 0.2], p: [0, -1, 0.1], h: FISTY }, R: arm('back', 'R') },
  { L: { w: [0.265, 0.985, 0.17], f: [-0.75, -0.42, 0.1], p: [-0.3, -0.1, -1], h: FISTY, pole: [1.6, 0.2, -0.3] }, R: { w: [-0.265, 0.985, 0.17], f: [0.75, -0.42, 0.1], p: [0.3, -0.1, -1], h: FISTY, pole: [-1.6, 0.2, -0.3] }, chest: [-2, 0, 0], hipL: [0, 0, 9], hipR: [0, 0, -9] },
  { L: { w: [0.225, 1.25, 0.2], f: [-0.1, 1, 0.12], p: [-0.5, 0.1, 0.9], h: SOFT }, R: arm('hang', 'R', { w: [-0.21, 0.87, 0.09] }) },
  { L: arm('back', 'L'), R: { w: [-0.085, 1.205, 0.185], f: [0.93, 0.08, -0.34], p: [0.2, 0, -1], h: PAPER, pole: [-1.2, -0.5, -0.1] }, chest: [-2, 0, 0] },
  { L: { w: [0.215, 1.245, 0.235], f: [-0.28, 0.86, 0.34], p: [-0.7, 0, 0.6], h: GRIP }, R: { w: [-0.16, 1.03, 0.235], f: [0.55, 0.1, 0.75], p: [0.2, 0.4, -0.8], h: GRIP } },
  { L: { w: [0.14, 1.11, 0.235], f: [-0.35, 0.86, 0.22], p: [-0.5, 0, -0.8], h: GRIP }, R: { w: [-0.31, 0.93, 0.13], f: [-0.55, -0.35, 0.72], p: [0, -1, 0.1], h: SOFT } },
].map((p, i) => { const pos = SPOT[i], yaw = [9, 9, 0, 0, -9, -9][i], eh = [1.75, 1.66, 1.6, 1.56, 1.66, 1.56][i], g = gaze(pos, yaw, HE, eh); return { ...STAND, pos, yaw, ...p, head: [clamp(g[0], -9, 9), g[1], 0] }; });
const STILL = { mute: true, stare: true, still: true }; G.forEach((g, i) => K.play(g, 0, WP[i], STILL)); scene.updateMatrixWorld(true);
// one candle each, all of them made the same way. Henry's is a little too near
const SIDE = [1, 1, -1, -1, -1, -1], FL = G.map((g, i) => { const m = wpos(g.parts.headJ, [0, 0.047, 0.1]), n = i === 1; return buildCandle(scene, [m[0] + SIDE[i] * (n ? 0.158 : 0.19), m[1] - (i % 2 === 0 || i === 5 ? 0.05 : 0.05), m[2] + (n ? 0.17 : 0.25)]); });

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, F5 = cut('five'), S6 = cut('six'), LA = TE('six') - 0.03, WK = cut('refuses'), TH = cut('thatone'), SW = cut('sweating'), WV = cut('wives'), BT = cut('butler'), AL = cut('always'), LC = cut('sowho'), C0 = TE('sowho') + 0.22, C1 = C0 + 5, CTA0 = cut('comment', 0.13), E0 = cut('staring'), TAIL = TE('staring') + 0.2;
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b; let COVER = false;
// somebody is trying very hard to be furniture. Eleven breaths to the film, so that it joins up
const PER = DUR / 11, PEAK = 1.0, breath = (t) => { if (COVER) return 0; const x = ((((t - PEAK) / PER + 0.5) % 1) + 1) % 1 * PER - PER / 2, k = x < 0 ? ez(x, -0.98, -0.06) : 1 - ez(x, 0.14, 1.12); return clamp(k * (1 + 0.035 * Math.sin(t * 2 * Math.PI * 160 / DUR))); }, AWAY = nrm([-0.95, 0, 0.31]);
// what is happening to number 2
const melt = (t) => (COVER || t < F5 ? 0 : t < WV ? lerp(0.4, 0.5, clamp((t - SW) / (WV - SW))) : t < AL ? lerp(0.64, 0.72, clamp((t - BT) / (AL - BT))) : t < LC ? 0.76 : lerp(0.84, 1, clamp((t - LC) / 5)));

// ------------------------------------------------------------------ the guard, and legs that know where the floor is
const GU = K.person({ name: 'guard', h: 1.02, belly: 1.1, skin: '#dcae90', hair: '#6a5a4a', hairStyle: 'short', style: 'shirt', top: '#1b2338', pants: '#161c2c', browColor: '#6a5a4a', years: { age: 1.0, stubble: true, lines: true } }); trousers(GU, '#161c2c'); shoes(GU, { col: '#101014' }); guardKit(GU); bare(GU, '#dcae90', 1.14);
const LN = buildLantern(scene), CAP = buildCap(scene, [RX - 0.25, 0.1, 0.3]); CAP.rotation.set(1.95, 0.25, 0.5);
const L1 = 0.43, L2 = 0.42, REST = 0.08, legIK = (z, y, foot) => { const d = Math.min(Math.hypot(z, y), L1 + L2 - 1e-4), a = Math.atan2(z, y), k = Math.acos(clamp((d * d - L1 * L1 - L2 * L2) / (2 * L1 * L2), -1, 1)), b = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), h = -(a + b); return [h / D2R, k / D2R, foot - (h + k) / D2R]; };
function footAt(p, A, st = 0.62) { p = ((p % 1) + 1) % 1; if (p < st) { const u = p / st, land = 1 - clamp(u / 0.17), off = ez(u, 0.62, 1), f = 25 * off * D2R; return [lerp(A, -A, u) + 0.1 * (1 - Math.cos(f)) + 0.08 * Math.sin(f), REST + 0.1 * Math.sin(f) - 0.08 * (1 - Math.cos(f)) + 0.012 * land, -13 * land + 25 * off]; } const q = (p - st) / (1 - st), z0 = -A + 0.043; return [lerp(z0, A, q * q * (3 - 2 * q)), REST + 0.035 * (1 - q) ** 2 + 0.012 * q + 0.07 * Math.sin(Math.PI * q), lerp(25, -13, q * q * (3 - 2 * q)) + 10 * Math.sin(Math.PI * q) * (1 - q)]; }
const legs = (P, fl, fr, hip) => { const [a, b, c] = legIK(fl[0], hip - fl[1], fl[2]), [d, e, f] = legIK(fr[0], hip - fr[1], fr[2]); P.lift = hip - 0.93; P.hipL = [a, 0, 0]; P.kneeL = b; P.ankleL = [c, 5, 0]; P.hipR = [d, 0, 0]; P.kneeR = e; P.ankleR = [f, -5, 0]; return P; };
const VG = 0.42, CAD = 1.45, GX = (t) => -0.74 + VG * (Math.min(t, S6 + 0.12) - F5), COUNTS = [0, 1, 2, 3, 4].map((i) => T('five') + 0.12 + 0.36 * i);
function guardP(t) {
  const walk = 1 - ez(t, S6 - 0.1, S6 + 0.12), p = (t - F5) * CAD / 2, A = VG * 0.62 / CAD / 1.02 * walk, s = Math.sin(2 * Math.PI * (p + 0.12)) * walk, tn = ez(t, S6 + 0.16, S6 + 0.62), up = ez(t, S6 + 0.3, S6 + 0.86), nod = COUNTS.reduce((a, c) => a + bump(t, c, c + 0.12, 0.07), 0), P = { pos: [RX + GX(t), 0, -0.3], yaw: lerp(82, 16, tn), pitch: 0, roll: 0, lift: 0, chest: [2 + 5 * up, 3 * s, 0], ex: t < S6 + 0.3 ? 'calm' : t < S6 + 1.02 ? 'squint' : 'jolt' };
  legs(P, footAt(p, A), footAt(p + 0.5, A), REST + Math.sqrt(0.846 ** 2 - A * A) + 0.012 * Math.abs(Math.sin(2 * Math.PI * p)) * walk);
  P.head = lerp3([4 + 3 * nod, -52 + 14 * Math.sin(2 * Math.PI * (t - F5) / 1.44), 0], [-3, -12, -3], tn); P.L = arm('hang', 'L', { w: [0.21, 0.87, 0.06 - 0.1 * s] });
  P.R = { w: lerp3([-0.25, 1.36 + 0.008 * s, 0.33], [-0.2, 1.53, 0.47], up), f: nrm(lerp3([0.05, 0.1, 1], [0.05, 0.3, 0.95], up)), p: [0.2, -1, 0.1], h: GRIP }; return P;
}
const lips = (t) => (t < S6 ? COUNTS.reduce((a, c) => a + 0.55 * bump(t, c, c + 0.1, 0.07), 0) : 0.6 * bump(t, WD('six', 'six') + 0.02, WD('six', 'six') + 0.14, 0.08));
const _e = new THREE.Euler(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
function lantern(t) {                                        // in his hand; and then on the floor, still rolling
  LN.g.visible = inn(t, F5, WK); CAP.visible = inn(t, LA, WK); if (!LN.g.visible) return;
  if (t < LA) { const h = wpos(GU.parts.armR.hand, [0, -0.078, 0.02]); LN.g.position.set(...h); LN.g.rotation.set(0.05 * Math.sin(t * 7.1), 0.5, 0.075 * Math.sin(t * 2 * Math.PI * CAD / 2 + 0.6) * (1 - 0.6 * ez(t, S6, S6 + 0.8))); return; }
  const u = t - LA + 0.28, d = 0.62 * (1 - Math.exp(-2.5 * u)) - 0.05 * Math.sin(Math.max(0, u - 0.62) * 5.2) * Math.exp(-2.4 * Math.max(0, u - 0.62)), r = 0.076, ax = 1.15, c = [RX + 0.3 - 0.41 * d, r, -0.22 + 0.91 * d];
  _q1.setFromEuler(_e.set(-Math.PI / 2, 0, 0)); _q2.setFromEuler(_e.set(0, ax, 0)); LN.g.quaternion.copy(_q2).multiply(_q1).multiply(_q2.setFromEuler(_e.set(0, -d / r, 0))); const o = new THREE.Vector3(0, 0.187, 0).applyQuaternion(LN.g.quaternion); LN.g.position.set(c[0] + o.x, c[1] + o.y, c[2] + o.z);
}

// ------------------------------------------------------------------ dinner
const HR = K.person({ name: 'realhenry', ...HENRY }); trousers(HR, '#ddd4c0', { k: 1.05 }); dressHenry(HR); bare(HR, '#e2ab8a', 1.18); const DROP2 = buildDrop(HR, { col: '#dff2ff', em: '#7fb8e0', per: 1.35 }), LEG = drumstick(HR.parts.armR.hand); LEG.position.set(0, -0.078, 0.03); LEG.rotation.set(Math.PI / 2 - 0.25, 0, 0.1);
const WV_ = [
  [{ h: 0.96, skin: '#e2bfa6', hair: '#7a3f22', years: { age: 1.0, lines: true } }, '#1d4634', '#c39a48', 'gable', 0, 'hard_'], [{ h: 0.98, skin: '#e6c4ae', hair: '#191318', years: { age: 0.5 } }, '#1b1820', '#c39a48', 'french', 1, 'squint'], [{ h: 0.93, skin: '#efd2c0', hair: '#c9a45c', years: { age: 0.5 } }, '#6e1a22', '#c9a45c', 'gable', 0, 'bored'],
  [{ h: 0.97, skin: '#e8c6b0', hair: '#a8793e', years: { age: 0.6 } }, '#7a521a', '#d8c08a', 'dutch', 0, 'angry'], [{ h: 0.92, skin: '#eccdb8', hair: '#8a4a26', years: { age: 0.3 } }, '#16464c', '#c39a48', 'french', 1, 'bored'], [{ h: 0.96, skin: '#e4c2aa', hair: '#5a3420', years: { age: 0.7 } }, '#45224a', '#c39a48', 'french', 0, 'squint'],
].map(([o, col, tr, kind, rib, ex], i) => { const c = K.person({ name: 'wife' + (i + 1), hairStyle: 'short', style: 'shirt', top: col, pants: col, lipstick: true, browColor: o.hair, ...o }); skirt(c, col, { hem: 0.05, r: 0.27, trim: tr }); bodice(c, col, tr); hood(c, kind, ['#141418', '#141216', '#2a0e12', '#c9b98a', '#122c30', '#241228'][i], tr); queen(c, col, tr, rib); bare(c, o.skin, 1.06); return { c, ex: c.exprs[ex] ? ex : 'angry', x: (i - 2.5) * 0.348, z: -0.86 + 0.05 * (i % 2) }; });
const CROSS = { L: { w: [-0.075, 1.19, 0.215], f: [-0.93, 0.2, -0.1], p: [0, -0.35, -1], h: EASY, pole: [1.2, -0.9, 0.1] }, R: { w: [0.075, 1.15, 0.235], f: [0.93, 0.26, -0.12], p: [0, -0.35, -1], h: EASY, pole: [-1.2, -0.9, 0.1] } }, HRP = [FX, 0, 0.6];
function feast(t) {
  const u = t - WV, stop = T('wives') + 0.86, ch = t < stop ? 0.5 + 0.5 * Math.sin((t - WV) * 2 * Math.PI * 2.1) : 0, low = ez(t, stop + 0.12, stop + 0.75), g1 = ez(t, stop + 0.18, stop + 0.44), g2 = ez(t, stop + 0.78, stop + 1.02), cough = bump(t, stop + 0.62, stop + 0.7, 0.07);
  K.play(HR, t, { pos: HRP, yaw: 0, seat: 0.5, pitch: 0, roll: 0, lift: 0, chest: [3 + 5 * cough, 0, 0], hipL: [-84, 14, 0], hipR: [-84, -14, 0], kneeL: 82, kneeR: 82, head: [3 - 1.5 * ch + 6 * cough, 18 * g1 - 34 * g2, 0], L: { w: [0.33, 0.955, 0.46], f: [-0.25, -0.1, 1], p: [0, -1, 0], h: FISTY }, R: { w: lerp3([-0.17, 1.115 + 0.006 * ch, 0.36], [-0.2, 1.05, 0.42], low), f: nrm([0.35, 0.55, 0.45]), p: nrm([0.8, 0, -0.6]), h: GRIP }, ex: t < stop + 0.1 ? 'warm' : 'sorry' }, { stare: true, open: t < stop ? 0.12 + 0.3 * ch : 0.05 + 0.4 * cough }); DROP2(t * 1.0 + 0.4, 1);
  WV_.forEach(({ c, ex, x, z }, i) => { const pos = [FX + x, 0.24, z], yaw = -x * 14, g = gaze(pos, yaw, [FX, 1.3, 0.62], 1.55), til = ez(t, stop + 0.36, stop + 0.62); K.play(c, t, { pos, yaw, pitch: 0, roll: 0, lift: 0, chest: [-1, 0, 0], hipL: [0, 0, 2], hipR: [0, 0, -2], head: [g[0] * 0.72, g[1] * 0.92, 7 * til], ...CROSS, ex }, { mute: true, stare: true, still: true }); void i; }); void u;
}

// ------------------------------------------------------------------ Holmes and Watson
const HA = [0.335, 0, 1.72], ALE = [0.52, 1.24, 3.3], HS = [SX + 0.06, 0, -0.66], TE_ = [SX + 0.06, 1.6, 2.35], WXH = [SX + 0.27, -0.112, 0.02], WKP = [SX - 0.2, 0, 0.05], WHP = [0.1, 0, 1.34], SE_ = [0.12, 1.43, 3.4], WSP = [-0.01, 0, 2.24];
const D = K.duo([0.3, 0, 2.28], -1, { gap: 0.84, dist: 2.45, y: 1.44, ty: 1.64, fov: 44 }), act = K.pitch(D, { last: 'staring', lastEx: 'jolt' });
const hs = (p) => gaze(HS, 0, p, 1.72), ha = (p) => gaze(HA, 6, p, 1.72);
const hH = acting({ pos: HS, yaw: 0, chest: [1, 0, 0], L: arm('back', 'L'), R: arm('back', 'R') }, [
  [-9, { head: hs([SX - 0.2, 1.5, 0.05]), ex: 'flat' }], [T('thatone') + 0.2, { head: hs([SX + 0.34, 1.5, 0.02]), ex: 'flat' }, { d: 0.3 }], [WD('thatone', 'wax') + 0.1, { head: add3(hs(TE_), [2, 0, 0]), ex: 'flat' }, { d: 0.34 }],
  [AL, { pos: HA, yaw: 6, head: ha([-0.2, 2.1, 3.2]), R: arm('back', 'R'), L: arm('back', 'L'), ex: 'think' }, { cut: true }], [T('always') + 0.02, { pos: HA, yaw: 6, head: add3(ha(ALE), [0, 0, -2]), R: arm('back', 'R'), L: arm('back', 'L'), ex: 'flat' }, { d: 0.32 }], [WD('always', 'butler') + 0.06, { pos: HA, yaw: 6, head: add3(ha(ALE), [4, 0, 3]), R: arm('back', 'R'), L: arm('back', 'L'), ex: 'know' }, { d: 0.3 }],
  ...act.H.filter((k) => k[0] < E0 - 0.05),
]);
const wk = (p, y = 72) => gaze(WKP, y, p, 1.5), NOSEP = [SX + 0.27, 1.5, 0.02], wh = (p, y) => gaze(WHP, y, p, 1.58), HF = add3(SPOT[1], [0, 1.6, 0]), BF = add3(SPOT[0], [0, 1.72, 0]), PT = (p, yaw, r = 0.47) => pointAt('R', toLocal(WHP, yaw, [-1.15, 2.05, 1.0]), r), ws = (p) => gaze(WSP, 4, p, 1.58);
const HANGL = arm('hang', 'L'), HANGR = arm('hang', 'R');
const wH = acting({ pos: WKP, yaw: 72, chest: [13, 0, 0], L: arm('back', 'L'), R: HANGR }, [
  // nose to nose with somebody who has had enough of the police
  [-9, { head: [-9, 0, 0], ex: 'squint' }], [WK, { head: [-9, 2, 0], R: { w: [-0.16, 1.36, 0.27], f: [0.35, 0.3, 0.9], p: [0.8, -0.3, 0], h: POINTY }, ex: 'squint' }, { cut: true }], [WD('refuses', 'one') - 0.04, { head: [-11, 1, 5], chest: [16, 0, 0], R: { w: [-0.15, 1.38, 0.33], f: [0.35, 0.22, 0.9], p: [0.8, -0.3, 0], h: POINTY }, ex: 'squint' }, { d: 0.24 }],
  [WD('refuses', 'refuses') - 0.05, { head: [-2, -46, -4], chest: [6, -8, 0], R: arm('open', 'R', { w: [-0.3, 1.2, 0.34], f: [0.2, 0.25, 1] }), ex: 'angry' }, { d: 0.32 }], [WD('refuses', 'talk') - 0.06, { head: [2, -52, 3], chest: [7, -9, 0], R: arm('open', 'R', { w: [-0.32, 1.28, 0.34], f: [0.15, 0.35, 1] }), ex: 'angry' }, { d: 0.24 }], [TE('refuses') - 0.1, { head: [-6, -10, 2], chest: [10, -3, 0], R: arm('open', 'R', { w: [-0.31, 1.25, 0.35], f: [0.18, 0.3, 1] }), ex: 'squint' }, { d: 0.42 }],
  [TH, { yaw: 112, pos: add3(WKP, [-0.12, 0, 0]), chest: [2, 0, 0], head: [-2, 44, 0], R: HANGR, L: HANGL, ex: 'puzz' }, { cut: true }], [WD('thatone', 'wax') + 0.16, { yaw: 100, pos: add3(WKP, [-0.12, 0, 0]), chest: [5, 0, 0], head: [2, -12, 7], R: HANGR, L: HANGL, ex: 'puzz' }, { d: 0.34 }],
  // number two
  [SW, { pos: WHP, yaw: -58, chest: [0, -6, 0], head: add3(wh(HF, -58), [0, 14, 0]), R: PT(HF, -58, 0.44), L: arm('back', 'L'), ex: 'eager' }, { cut: true }], [WD('sweating', 'two') + 0.02, { pos: WHP, yaw: -44, chest: [1, 0, 0], head: add3(wh(HE, -44), [2, 0, -3]), R: PT(HF, -44, 0.5), L: arm('back', 'L'), ex: 'eager' }, { d: 0.32 }], [WD('sweating', 'sweating') - 0.02, { pos: WHP, yaw: -40, chest: [3, 0, 0], head: add3(wh(HE, -40), [5, 0, 4]), R: PT(HF, -40, 0.53), L: arm('back', 'L'), ex: 'eager' }, { d: 0.26 }],
  // up, and down, and it is still a butler
  [BT, { pos: WHP, yaw: -112, chest: [-4, 0, 0], head: [-24, -16, 0], R: arm('chin', 'R'), L: arm('elbow', 'L'), ex: 'puzz' }, { cut: true }], [WD('butler', 'is') + 0.02, { pos: WHP, yaw: -104, chest: [3, 0, 0], head: [10, -10, 0], R: arm('chin', 'R'), L: arm('elbow', 'L'), ex: 'puzz' }, { d: 0.42 }], [WD('butler', 'a') - 0.24, { pos: WHP, yaw: -34, chest: [1, 0, 0], head: add3(wh(HE, -34), [2, 0, 5]), R: arm('thumb', 'R', { w: [-0.3, 1.36, 0.16] }), L: arm('open', 'L'), ex: 'puzz' }, { d: 0.54 }],
  ...act.W.filter((k) => k[0] < E0 - 0.05),   // the last line is not said here
  // they are, you know
  [E0, { pos: WSP, yaw: 4, chest: [6, 0, 0], head: add3(ws(SE_), [6, 0, 0]), L: HANGL, R: HANGR, ex: 'jolt' }, { cut: true }], [WD('staring', 'they') - 0.3, { pos: WSP, yaw: 4, chest: [6, 0, 0], head: add3(ws(SE_), [3, 26, 2]), L: HANGL, R: { w: [-0.02, 1.33, 0.3], f: [0.2, 1, 0.05], p: [0.9, 0, 0.3], h: PAPER }, ex: 'jolt' }, { d: 0.6 }], [WD('staring', 'all') - 0.06, { pos: WSP, yaw: 4, chest: [6, 0, 0], head: add3(ws(SE_), [3, -26, -2]), L: HANGL, R: { w: [-0.02, 1.33, 0.3], f: [0.2, 1, 0.05], p: [0.9, 0, 0.3], h: PAPER }, ex: 'jolt' }, { d: 0.34 }], [WD('staring', 'at') - 0.1, { pos: WSP, yaw: 4, chest: [5, 0, 0], head: add3(ws(SE_), [1, 0, 0]), L: HANGL, R: { w: [-0.02, 1.33, 0.3], f: [0.2, 1, 0.05], p: [0.9, 0, 0.3], h: PAPER }, ex: 'jolt' }, { d: 0.26 }],
]);

// ------------------------------------------------------------------ pose(t)
function pose(t0) {
  const t = U(t0), hall = COVER || t < F5 || inn(t, SW, WV) || t >= BT, show = (c, on) => { c.root.visible = !!on; return c.root.visible; };
  G.forEach((g, i) => { if (show(g, hall)) K.play(g, t, WP[i], STILL); }); if (hall) { FL.forEach((f, i) => f.set(i === 4 ? breath(t) : 0, i === 4 ? [AWAY[0], AWAY[2]] : undefined)); NOSE(melt(t), ((t / 2.35) % 1 + 1) % 1); DROP(t + 0.6, COVER ? 0 : 1); }
  if (show(GU, inn(t, F5, LA))) K.play(GU, t, guardP(t), { open: lips(t), stare: true }); lantern(t);
  const shop = inn(t, WK, SW); if (show(W2, shop)) K.play(W2, t, { ...STAND, pos: WXH, yaw: t < TH ? -66 : -44, head: [0, 0, 0], neck: [0, 0, 0], chest: [0, 0, 0], L: HANGL, R: HANGR }, STILL); if (shop) SHOP.steam.forEach((s, i) => { const u = ((t * 0.42 + i / 4) % 1 + 1) % 1; s.position.set(0.06 * Math.sin(u * 5 + i * 2), 1.24 + 0.75 * u, 0.05); s.scale.setScalar(0.5 + 1.1 * u); s.material.opacity = 0.15 * Math.sin(Math.PI * u); });
  const din = inn(t, WV, BT); show(HR, din); WV_.forEach(({ c }) => show(c, din)); if (din) feast(t);
  if (show(HO, !COVER && (inn(t, TH, SW) || inn(t, AL, LC) || inn(t, CTA0, E0)))) K.play(HO, t, hH(t));
  if (show(WA, !COVER && (shop || inn(t, SW, WV) || inn(t, BT, AL) || t >= CTA0))) K.play(WA, t, wH(t));
}

// ------------------------------------------------------------------ the camera
const lit = { focus: [0, 1.7, -0.4], shadow: 3.0, sun: [-0.72, 0.72, -0.42] }, HV = look(HE, [0, 1.86, -0.4], 35.4, 0.03, { lit }), AV = look(ALE, [0.32, 1.66, 1.72], 40, 0.22, { lit }), SV = look(SE_, [0.06, 1.5, 2.24], 44, 0.2, { lit }), DV = { ...D.cam, lit };
const R1 = look([RX + 0.04, 1.52, 2.95], [RX - 0.03, 1.42, -0.3], 38, 0.26), R2 = look([RX + 0.06, 1.55, 2.15], [RX + 0.14, 1.5, -0.3], 36, 0.3), R3 = look([RX - 0.06, 0.3, 1.62], [RX + 0.02, 0.2, 0.1], 38, 0.16), W1 = look([SX + 0.06, 1.54, 1.78], [SX + 0.045, 1.44, 0.02], 36, 0.22), W3 = look(TE_, [SX + 0.06, 1.5, -0.4], 36, 0.24), FV = look([FX, 1.78, 4.7], [FX, 1.27, 0.5], 40, 0.05);
const shots = [
  [0, HV, nudge(HV, 0.055)], [F5, R1, nudge(R1, 0.03)], [S6, R2, nudge(R2, 0.05)], [LA, R3, nudge(R3, 0.04)], [WK, W1, nudge(W1, 0.05)], [TH, W3, nudge(W3, 0.05)], [SW, HV, nudge(HV, 0.03)], [WV, FV, nudge(FV, 0.05)], [BT, HV, nudge(HV, 0.03)], [AL, AV, nudge(AV, 0.05)], [LC, HV, nudge(HV, 0.055)], [CTA0, DV, nudge(DV, 0.04)], [E0, SV, nudge(SV, 0.05)], [TAIL, HV, HV],
];
function light(t0, cs, prac) {
  const t = U(t0), hall = COVER || t < F5 || inn(t, SW, WV) || t >= BT;
  if (hall) {
    FL.forEach((f, i) => { const k = i === 4 ? breath(t) : 0, p = f.where(); prac.put([p[0], p[1] + 0.02, p[2] + 0.1], '#ffc88a', (i % 2 === 0 && i !== 4 || i === 5 ? 0.62 : 0.52) * (1 + 0.4 * k), 1.9, 0.75); }); prac.put([-1.3, 4.2, -2.4], '#86a8ff', 1.5, 5.5, 1.2); prac.put([0, 2.5, -2.7], '#ff9a78', 1.5, 3.4, 1.1);
    if (inn(t, AL, LC)) { prac.put([-0.25, 1.75, 3.05], '#ffdcb4', 2.1, 3.0, 1.1); return; } if (inn(t, CTA0, E0)) { prac.put([0.35, 2.15, 4.2], '#ffdcb4', 2.6, 3.6, 1.1); return; } if (t >= E0) { prac.put([0.5, 1.75, 3.15], '#ffdab0', 1.9, 2.4, 1.1); return; }
    if (inn(t, SW, WV) || inn(t, BT, AL)) prac.put([0.3, 1.8, 2.6], '#ffdcb4', 2.4, 2.4, 1.1); else prac.put([0.2, 0.9, 3.0], '#ffc998', 0.5, 4.6, 1.2); return;
  }
  if (inn(t, F5, WK)) { const p = LN.where(); prac.put([p[0], p[1], p[2] + (t < LA ? 0.05 : 0.02)], '#ffb868', t < LA ? 1.15 : 1.3, 4.2, 0.9); prac.put([RX + 0.1, 3.6, -4.2], '#86a8ff', 3.0, 7, 1.1); prac.put([RX - 0.6, 3.0, -1.8], '#7898f0', 0.9, 4.0, 1.3); return; }
  if (inn(t, WK, SW)) { const f = 0.92 + 0.08 * Math.sin(t * 9.3) * Math.sin(t * 5.7); prac.put([SX - 0.7, 0.62, -0.1], '#ff8f3c', 1.6 * f, 2.6, 1.2); prac.put([SX - 0.55, 1.75, 1.1], '#ffe2bc', 1.15, 3.2, 1.1); prac.put([SX + 0.9, 2.1, 0.9], '#ffe6c8', 0.95, 3.0, 1.2); prac.put([SX + 0.2, 2.7, -0.8], '#ffd2a0', 1.0, 2.6, 1.2); if (t >= TH) prac.put([SX - 0.02, 1.95, 0.55], '#ffe6c8', 0.7, 1.7, 1.1); return; }
  prac.put([FX - 1.02, 1.42, 1.62], '#ffb45e', 1.3, 2.8, 1.25); prac.put([FX + 1.04, 1.42, 1.62], '#ffb45e', 1.3, 2.8, 1.25); prac.put([FX, 3.2, 0.2], '#ffc888', 2.4, 4.6, 1.2); prac.put([FX - 0.8, 2.4, 2.6], '#ffdcb0', 1.7, 4.6, 1.3); prac.put([FX + 0.9, 2.2, 0.4], '#ffca90', 1.0, 2.8, 1.3); prac.put([FX, 3.9, -1.0], '#ffa860', 1.0, 3.4, 1.3);
}

await K.finish({
  pose, shots, light, tail: TAIL, movers: [LN.g], rim: [[-0.55, 0.65, -0.65], '#a8c0ff', (t) => { const u = U(t); return inn(u, WV, BT) ? 0.35 : inn(u, F5, WK) ? 0.7 : 0.55; }],
  grade: (t, G0) => { const u = U(t); return { expo: G0.expo * (inn(u, F5, WK) ? 1.08 : 1.0), con: 1.14, sat: 0.92, bloom: 0.42 }; },
  noFace: (c) => c === W2, hot: /^(not|wax|five|six|refuses|talk|sweating|wives|butler|always|alive|number|sherlock|watson|staring)$/,
  hooks: [[-1, F5 - 0.02, ['One of these', 'is not wax.'], '#e2493c', ['not', 'wax.'], 0.062, 92]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'HENRY VIII', 'CLEOPATRA', 'NAPOLEON', 'SHAKESPEARE', 'MARIE ANTOINETTE'][i], at: [0, [0.36, 0.36, 0.37, 0.36, 0.36, 0.37][i], [0.2, 0.28, 0.2, 0.2, 0.2, 0.2][i]] })),
  numbers: [[LC, CTA0, { delay: 0.04, step: 0.05, r: 40 }]], count: [C0, C1], countAt: [0.5, 0.8],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5', '6'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.37 },
  thumb: { t: 0.4, cam: look(HE, [0, 1.86, -0.4], 35, 0.03), words: [['One of these', 0.062, 116, '#f4ecdc'], ['is alive.', 0.128, 146, '#e2493c'], ['Which one?', 0.885, 150, '#e6b65c']], before() { COVER = true; }, after() { COVER = false; } },
  cues: { F5, S6, LA, WK, TH, SW, WV, BT, AL, LC, CTA0, E0, TAIL, C0, PER, PEAK, COUNTS, CAD },
});
void [toon, ease, headOf, toWorld, sub3, SOFT, HALL, RND, FEAST, group];
