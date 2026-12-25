// THE ONLY WITNESS, case 1: YOU. A perception test. Lord Pym is poisoned in front of six guests and one viewer.
// The game: count the guests. While the white glove is in the picture there are only five people on the stairs. Nobody sees it the first
// time, because everybody watches the glass; then Holmes winds the murder back, plays it again slower, and Watson counts out loud.
// The hand is number 3's own arm: he really is standing there, just outside the picture. The film ends on the frame it starts with.
import { boot, THREE, toon, clamp, lerp, ez, ease, spring, shake, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, yawTo, gaze, look, nudge, arm, pointAt, acting, bare, gloves, tint, EASY, PAPER, mixHand, GRIP, POINTY, drawTape } from '../witness/engine.js';
import { buildHall, tread, buildPedestal, PED, buildGoblet, buildBottle, buildDrops, buildPuff, dressPym, dressButler, dressColonel, dressLady, ladyHat, pearls, goatee, bowTie, topKnot, buildSweat } from './lib/hall.js';

const K = await boot({ preset: { top: '#20283a', hor: '#39445a', sun: '#ffe8cc', sunI: 0.8, hemiS: '#ffe8cc', hemiG: '#5a5468', hemiI: 1.0, fog: '#1a2134', fogN: 16, fogF: 70 } });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ the hall, the glass, the people
const hall = buildHall(scene), PEDX = [0.455, 0, 0.02]; buildPedestal(scene, PEDX);
const BOT = buildBottle(scene), DROPS = buildDrops(scene), PUFF = buildPuff(scene), PUFF2 = buildPuff(scene);
const HO = K.holmes(), WA = K.watson();
const PY = K.person({ name: 'pym', h: 1.0, belly: 1.4, skin: '#f0b292', hair: '#f4f0e6', hairStyle: 'bald', style: 'suit', top: '#2d4fa6', pants: '#20264a', tie: '#f0ece0', browColor: '#c4bcaa' }); dressPym(PY); bare(PY, '#f0b292');
PY.root.traverse((o) => { if (o.isMesh && o.material.color && o.material.color.getHexString() === 'f0b292' && !PY.skinMats.includes(o.material)) PY.skinMats.push(o.material); });
const CUP = buildGoblet(PY.root);
const G = [
  { name: 'butler', h: 1.065, belly: 0.88, skin: '#ecc8ae', hair: '#8f8a84', hairStyle: 'bald', style: 'shirt', top: '#191920', pants: '#191920', browColor: '#77716a' },
  { name: 'widow', h: 0.98, skin: '#f4d2ba', hair: '#4a2a22', hairStyle: 'bun', top: '#7d3bb0', lipstick: true, browColor: '#4a2a22' },
  { name: 'colonel', h: 1.04, belly: 1.42, skin: '#eda184', hair: '#f4f1ea', hairStyle: 'bald', style: 'shirt', top: '#d61f2c', pants: '#1b2040', browColor: '#eda184' },
  { name: 'doctor', h: 1.0, belly: 0.98, skin: '#e2ae8a', hair: '#4a3222', hairStyle: 'short', style: 'suit', top: '#c8a56c', pants: '#a5875a', tie: '#2a6a5a', glasses: true, browColor: '#4a3222' },
  { name: 'aunt', h: 0.95, skin: '#f6d6c0', hair: '#c04a28', hairStyle: 'bun', top: '#1c9fae', lipstick: true, browColor: '#8a3a20' },
  { name: 'nephew', h: 1.02, belly: 0.92, skin: '#f0c4a2', hair: '#f2d070', hairStyle: 'curly', style: 'suit', top: '#e2a028', pants: '#7a3a5a', tie: '#7a3a5a', browColor: '#b8903a' },
].map((o) => K.person(o));
dressButler(G[0]); dressLady(G[1], '#7d3bb0'); ladyHat(G[1], '#5e2a8a', '#f0c450', '#ff9ac8'); pearls(G[1]); dressColonel(G[2]); goatee(G[3], '#4a3222'); dressLady(G[4], '#1c9fae'); pearls(G[4], '#f0c450'); topKnot(G[4], '#c04a28'); bowTie(G[5], '#7a3a5a');
for (const c of G) gloves(c);
const LONG = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.058, 0.34, 20), G[2].gloveM); LONG.position.y = 0.17; G[2].parts.armL.wrist.add(LONG);   // the arm in the picture is all glove: the coat stays out of it
const COAT = []; G[2].parts.armL.shoulder.traverse((o) => { if (o.isMesh && o.material.color?.getHexString() === 'd61f2c') COAT.push(o); });
const SWEAT = buildSweat(G[2]), SWEAT6 = buildSweat(G[5]);

// ------------------------------------------------------------------ when things happen, in the murder's own time
const FA = T('will') - 0.42, FB = TE('will') + 0.12, GONE = [FA + 0.13, FB + 0.13];                                                        // two flickers, and the three seconds between them
const HIN = FA + 0.62, TIP = HIN + 0.5, UNTIP = TIP + 0.8, HOUT = UNTIP + 0.2, GRAB = FB + 0.12, UP = T('cheers') - 0.02, SIP = TE('cheers') + 0.12, GULP = SIP + 0.5, HIC = GULP + 0.24, FALL = HIC + 0.3, THUD = FALL + 0.36, MURD = WD('six', 'murderer');
// ... and in the film's
const CUT1 = T('who') - 0.17, BUT = TE('butler') - 0.1, YOU = WD('sowere', 'you') - 0.1, REW0 = TE('count') + 0.1, REW1 = REW0 + 1.5, LINE0 = T('left') - 0.15, CTA0 = T('comment') - 0.13, TAIL = TE('sure') + 0.33, C0 = TE('which') + 0.2, C1 = C0 + 5;
const SRC0 = FA - 0.36, FB2 = TE('where') + 0.12, SLOW = (FB - SRC0) / (FB2 - REW1), FA2 = REW1 + (FA - SRC0) / SLOW, REWF = THUD + 0.45;
const src = (t) => (t >= TAIL ? t - DUR : t < CUT1 ? t : t < REW0 ? THUD + 9 : t < REW1 ? lerp(REWF, SRC0, ease.sineInOut(clamp((t - REW0) / (REW1 - REW0)))) : t < LINE0 ? SRC0 + (t - REW1) * SLOW : THUD + 9);
const live = (t) => t < CUT1 || (t >= REW0 && t < LINE0) || t >= TAIL;                                                                       // the murder is on the screen
const rew = (t) => (t >= REW0 && t < REW1 ? 1 : 0), REWT = (s) => { let a = REW0, b = REW1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (src(m) > s) a = m; else b = m; } return a; };
// (one flash and one blackout at a time, never a strobe: under three flashes in any second)
const FLASH = [[0, 0.55], [FA, 0.95], [FB, 0.95], [YOU, 0.9], [FA2, 0.9], [FB2, 0.9], [DUR, 0.55]], OUTAGE = [[FA + 0.06, 0.17], [FB + 0.06, 0.17], [FA2 + 0.06, 0.17], [FB2 + 0.06, 0.17], [TAIL - 0.2, 0.2]];
const flashAt = (t) => { let k = 0; for (const [a, v] of FLASH) { const x = t - a; if (x >= 0 && x < 0.7) k = Math.max(k, v * Math.exp(-x * 9)); } return k; };
const lampAt = (t) => { for (const [a, d] of OUTAGE) { const x = t - a; if (x >= 0 && x < d) return 0; if (x >= d && x < d + 0.24) return [0.3, 0.55, 0.45, 0.7, 0.82, 0.92, 0.97][Math.floor((x - d) * 30 + 1e-6)] ?? 1; } return 1; };
// the Colonel leaves the stairs in the dark: in the film's time, the moments when he changes places
const AWAY = [[GONE[0], GONE[1]], [REWT(GONE[1]), REWT(GONE[0])], [FA2 + 0.13, FB2 + 0.13]], away = (t) => AWAY.some(([a, b]) => t >= a && t < b);

// ------------------------------------------------------------------ Lord Pym: a toast, a drink, a hiccup, the floor
const PP = [-0.12, 0, 0], RESTC = [PEDX[0] - PP[0], PED - 0.03, PEDX[2]], MOUTHY = [0, 1.642, 0.118];
function holdCup(foot, deg) {                                                    // the hand goes where the glass is
  const a = deg * D2R, c = Math.cos(a), s = Math.sin(a), R = (v) => [v[0], v[1] * c + v[2] * s, -v[1] * s + v[2] * c];
  CUP.g.position.set(...foot); CUP.g.rotation.set(-a, 0, 0); return { w: add3(add3(foot, [0, c, -s], 0.105), R([0.046, -0.008, -0.092])), f: R([-0.18, 0, 1]), p: [-1, 0, 0], h: GRIP };
}
const mixA = (a, b, k) => ({ w: lerp3(a.w, b.w, k), f: nrm(lerp3(a.f, b.f, k)), p: nrm(lerp3(a.p, b.p, k)), h: mixHand(a.h || EASY, b.h || EASY, k) });
function poseP(t) {
  const P = { pos: PP, yaw: 0, pitch: 0, roll: 0, lift: 0, chest: [-3, 1.5 * Math.sin(t * 2 * Math.PI / 3), 0], hipL: [0, 0, 4], hipR: [0, 0, -4], ex: 'grand' }; let hd = [-2, 0, 0], ex = 'grand';
  P.lift = 0.009 * (1 - ez(t, 0.9, 1.4)) * Math.abs(Math.sin(t * 2 * Math.PI * 2.5));                                                       // he is enjoying this already
  const both = bump(t, -0.7, 1.35, 0.35), wag = bump(t, T('will') - 0.2, TE('will') + 0.25, 0.22), R0 = { w: [-0.13, 1.03, 0.29], f: [0.75, 0.05, 0.4], p: [0.3, 0, -1], h: EASY }, L0 = { w: [0.13, 1.03, 0.29], f: [-0.75, 0.05, 0.4], p: [-0.3, 0, -1], h: EASY };
  P.R = mixA(mixA(R0, arm('open', 'R', { w: [-0.4, 1.24, 0.22] }), both), { w: [-0.29, 1.37 + 0.012 * Math.sin(t * 13), 0.24], f: [0.12 * Math.sin(t * 13), 1, 0.12], p: [0.25, 0, 1], h: POINTY }, wag); const Lb = mixA(L0, arm('open', 'L', { w: [0.4, 1.24, 0.22] }), both);
  hd = lerp3(hd, [-6, 0, 5 * Math.sin(t * 3)], both); hd = lerp3(hd, [2, -30, 0], bump(t, T('six') + 0.1, FA - 0.1, 0.4)); if (t > T('six') + 0.2 && t < FA) ex = 'puzz';       // six?
  hd = lerp3(hd, [-3 + 3 * Math.sin(t * 6), -26, 6], bump(t, T('will') + 0.25, TE('will') + 0.35, 0.35));                                  // and he is not looking at his glass
  { const k = bump(t, FB + 0.18, FB + 0.62, 0.15); hd = lerp3(hd, [-20, 8, 0], k); if (k > 0.4) ex = 'calm'; }
  const k1 = ez(t, GRAB + 0.2, UP + 0.12), k2 = ez(t, SIP - 0.14, SIP + 0.08), k3 = ez(t, GULP + 0.06, HIC - 0.02), a = lerp(lerp(0, 24, k2), 82, ez(t, SIP + 0.06, GULP)) * (1 - k3) + 8 * k3, r = a * D2R, ax = [0, Math.cos(r), -Math.sin(r)], b = [0, -Math.sin(r), -Math.cos(r)];
  const sip = add3(add3(MOUTHY, ax, -0.2), b, -0.045), toast = [0.27, 1.33 + 0.045 * bump(t, T('cheers'), T('cheers') + 0.4, 0.14), 0.36]; let ft = lerp3(RESTC, toast, k1); ft = lerp3(ft, sip, k2); ft = lerp3(ft, [0.17, 1.17, 0.33], k3);
  const Hc = holdCup(ft, a), g = ez(t, GRAB - 0.1, GRAB + 0.18); P.L = mixA(Lb, Hc, g);
  CUP.set(ez(t, TIP + 0.24, TIP + 0.34) * (1 - 0.86 * ez(t, UNTIP, UNTIP + 0.5)), 0.95 * (1 - ez(t, SIP + 0.1, GULP)));
  if (t > UP - 0.1) ex = 'grand'; hd = lerp3(hd, [-24, 0, 0], bump(t, SIP - 0.1, GULP + 0.16, 0.16)); if (t > SIP && t < GULP + 0.06) ex = 'closed'; if (t > GULP + 0.06) ex = 'jolt';
  const h = bump(t, HIC, HIC + 0.2, 0.05); P.lift += 0.035 * h; hd = add3(hd, [-9 * h, 0, 0]);
  if (t > FALL) { const u = clamp((t - FALL) / (THUD - FALL)); P.pitch = -85 * u * u - (t > THUD ? 3.5 * Math.exp(-(t - THUD) * 9) * Math.sin((t - THUD) * 26) : 0); P.roll = 4 * u; }
  tint(PY.skinMats, '#7fe05a', 0.72 * ez(t, GULP + 0.04, HIC + 0.05)); P.head = hd; P.ex = ex; return P;
}

// ------------------------------------------------------------------ six guests, twelve white gloves
const GP = [[-0.95, 9], [0, 9], [0.95, 9], [-0.77, 4], [0, 4], [0.77, 4]], EXA = ['bored', 'neutral', 'boast', 'calm', 'neutral', 'sly'], EXB = ['bored', 'sorry', 'puff', 'sorry', 'sad', 'nervous'], EXL = ['bored', 'calm', 'puff', 'calm', 'hurt', 'nervous'], SIDEWAYS = [34, -30, -34, 32, 30, -34], POINTS = [['L', 1], ['L', 1], ['R', -1], ['L', 1], ['L', 1], ['R', -1]];
const shakeNo = (t) => bump(t, BUT + 0.05, T('glass') + 0.05, 0.12) * 17 * Math.sin((t - BUT) * 11);
function poseG(i, t) {
  const s = src(t), on = live(t), ln = t >= LINE0 && t < TAIL, [x, st] = GP[i], [y, z] = tread(st), id = K.idle(G[i], t), w0 = on ? 0.35 : 0.7;
  const P = { pos: [x, y, z + 0.02], yaw: -x * 9, pitch: 0, roll: 0, lift: 0, chest: [1, id.sway, 0], hipL: [0, 0, 2], hipR: [0, 0, -2] }; let hd = [2 + id.head[0] * w0, id.head[1] * w0 * 0.8, id.head[2] * w0], ex = on ? EXA[i] : ln ? EXL[i] : EXB[i];
  const nod = (a, b, v, r = 0.18) => { hd = lerp3(hd, v, bump(s, a, b, r)); };
  // one of these six is a murderer: a look at the neighbours; and then, all together, straight at you
  if (on) {
    nod(T('six') - 0.05 + 0.07 * i, MURD + 0.12, [3, SIDEWAYS[i], 0], 0.2); nod(MURD + 0.02, FA + 0.05, [-1, x * 14, 0], 0.13); if (s > T('six') + 0.12 + 0.07 * i && s < MURD + 0.06) ex = i % 2 ? 'puzz' : 'squint'; if (s >= MURD + 0.06 && s < FA + 0.06) ex = ['bored', 'jolt', 'calm', 'jolt', 'jolt', 'guilty'][i];
    for (const f of [FA, FB]) nod(f + 0.2 + i * 0.02, f + 0.8 + i * 0.05, [-17, i % 3 === 0 ? 14 : -10, 0]);                              // they look at the lamps. So did you
    if (i === 0) nod(T('will') + 1.1, TE('will') - 0.1, [3, 32, 0]); if (i === 1) nod(T('will') + 0.95, TE('will') - 0.05, [4, -34, 4]); if (i === 3) nod(T('will') + 1.05, TE('will') - 0.05, [3, 34, 0]); if (i === 4) nod(T('will') + 1.15, TE('will'), [2, -32, -4]);
  }
  const big = i === 2, c1 = on ? bump(s, -0.8, 1.9 + 0.03 * i, 0.2) : 0, c2 = on ? bump(s, T('cheers') + 0.12 + 0.03 * i, TE('cheers') + 0.42, 0.14) : 0, cl = Math.max(c1, c2), q = 0.5 + 0.5 * Math.cos((s - 0.02 * i) * 2 * Math.PI * 4.2);
  const gs = on ? ez(s, THUD + 0.03 + 0.015 * i, THUD + 0.17 + 0.02 * i) : 1 - ez(t, CUT1 + 0.5, CUT1 + 0.9), pt = ln ? ez(t, T('which') - 0.1 + 0.05 * i, T('which') + 0.22 + 0.05 * i) * (1 - ez(t, C0 + 2.05 + 0.04 * i, C0 + 2.4 + 0.04 * i)) : 0;
  for (const [sd, sg] of [['R', -1], ['L', 1]]) {
    let B = { w: [sg * 0.075, 0.985, big ? 0.31 : 0.235], f: [-sg * 0.8, -0.42, 0.25], p: [-sg * 0.25, -0.1, -1], h: EASY };
    if (cl > 0) B = mixA(B, { w: [sg * (0.045 + 0.055 * q), 1.14, big ? 0.34 : 0.27], f: [-sg * 0.15, 0.75, 0.65], p: [-sg, 0, 0.05], h: PAPER }, cl);
    if (gs > 0.02) B = mixA(B, { w: [sg * 0.125, 1.545, big ? 0.2 : 0.17], f: [-sg * 0.96, 0.22, 0.02], p: [0, 0, -1], h: PAPER }, gs);
    if (pt > 0.01 && POINTS[i][0] === sd) B = mixA(B, arm('side', sd, { w: [sg * 0.52, 1.34, 0.2] }), pt);                                 // it was them
    P[sd] = B;
  }
  if (gs > 0.3) ex = 'shocked'; hd = lerp3(hd, [9, 0, 0], gs * (on ? 1 : 1)); if (!on && !ln) hd = add3(hd, [5 * (1 - gs), -x * 14, 0]);
  if (i === 0 && !on && !ln) hd = [2, x * 10 + shakeNo(t), 0];                                                                              // it was not the butler
  if (ln) { hd = lerp3(hd, [2, POINTS[i][1] * 34, 0], pt); if (pt > 0.5) ex = ['bored', 'sure', 'boast', 'sure', 'jolt', 'jolt'][i]; const f = ez(t, C0 + 2.9, C0 + 3.15); hd = lerp3(hd, [0, x * 14, 0], f); }
  if (big) { const run = on ? s >= GONE[1] : true; if (run) { const k = on ? 1 : 0.62, w = Math.sin(t * 2 * Math.PI * 2.0); P.chest[0] += 4.2 * k * w; P.lift = 0.011 * k * w; hd = add3(hd, [-3 * k * w, 0, 0]); if (gs < 0.3 && pt < 0.5) ex = 'puff'; } if (away(t)) return theArm(s); }          // stairs
  P.head = hd; P.ex = ex; return P;
}
// number 3, where you were not looking: beside the pedestal, one step out of the picture
const CPOS = [1.09, 0, -0.1], SPOT = [PEDX[0] + 0.076, PED + 0.262, PEDX[2] + 0.015]; let GR = [0, 0, 0], TILT = 0;
function theArm(t) {
  const k = ez(t, HIN, HIN + 0.42) * (1 - ez(t, HOUT, HOUT + 0.36)), tp = ez(t, TIP, TIP + 0.22) * (1 - ez(t, UNTIP, UNTIP + 0.18)); TILT = 118 * tp; GR = lerp3([1.02, 1.3, 0.1], add3(SPOT, [0.012 * (1 - tp), 0.035 * (1 - tp), 0]), k);
  return { pos: CPOS, yaw: -90, chest: [6, 0, 0], head: [6, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: { w: toLocal(CPOS, -90, add3(GR, [0.142, 0.036, 0.004])), f: nrm([0.02, -0.24, 1]), p: nrm([-0.35, -1, -0.2]), h: { c: [0.42, 0.45, 0.5, 0.55], s: 0.1, th: 0.55 }, pole: [0.8, -0.8, -0.2] }, R: { w: [-0.2, 0.95, 0.12], f: [0, -1, 0.2], p: [1, 0, 0], h: EASY }, ex: 'squint' };
}

// ------------------------------------------------------------------ Holmes and Watson
const HP = [-0.44, 0, 0.5], WP = [0.47, 0, 0.55], H2 = [-0.33, 0, 0.42], W2 = [0.36, 0, 0.46], EH = [-0.3, 1.72, 2.3], EW = [0.74, 1.6, 2.5], TWOE = [0, 1.55, 3.2], hy = yawTo(HP, EH), D = K.duo([0, 0, 0.42], 0, { gap: 0.62, dist: 2.42, y: 1.56, ty: 1.42 });
const act = K.pitch(D, { last: 'heard', lastEx: 'hurt' }), HF = [HP[0], HP[1], HP[2]];
const hH = acting({ pos: HP, yaw: 24, L: arm('back', 'L'), R: arm('back', 'R') }, [
  [0, { ex: 'think' }],
  [CUT1, { pos: H2, yaw: 24, head: [26, 14, 0], ex: 'think' }, { cut: true }], [WD('who', 'who') - 0.14, { pos: H2, yaw: 16, head: gaze(H2, 16, TWOE, 1.72), ex: 'hard' }, { d: 0.3 }],
  [T('glass') - 0.12, { yaw: 52, head: [3, 22, 0], ex: 'flat' }, { cut: true }],
  [T('sowere') - 0.14, { yaw: hy + 6, head: [2, 24, 0], ex: 'flat' }, { cut: true }], [T('sowere') + 0.02, { yaw: hy + 6, head: [1, -6, 0], ex: 'hard' }, { d: 0.26 }],
  [T('again') - 0.14, { yaw: hy + 5, head: [2, -5, 0], ex: 'hard' }, { cut: true }], [T('count') - 0.05, { yaw: hy + 5, head: [1, -5, -3], R: arm('up', 'R', { w: [-0.165, 1.37, 0.3] }), ex: 'know' }],
  ...act.H,
  [T('sure') - 0.12, { pos: [0, 0, 0.42], yaw: 4, head: [6, -3, 5], ex: 'proud' }, { cut: true }],
]);
const wH = acting({ pos: WP, yaw: -34, L: arm('hang', 'L'), R: arm('hang', 'R') }, [
  [0, { ex: 'calm' }],
  [CUT1, { pos: W2, yaw: -30, head: [28, -10, 4], R: arm('mouth', 'R'), ex: 'sorry' }, { cut: true }], [WD('who', 'who') + 0.1, { pos: W2, yaw: -26, head: [2, -34, 0], ex: 'sorry' }],
  [T('butler') - 0.13, { yaw: 14, head: [0, -20, 0], R: arm('hang', 'R'), ex: 'eager' }, { cut: true }], [T('butler') + 0.02, { yaw: 12, head: [-3, -4, -5], R: pointAt('R', [-1.0, 1.94, 0.1], 0.42), L: arm('hip', 'L'), ex: 'sure' }, { d: 0.22 }], [T('glass') - 0.12, { yaw: -34, head: [0, -20, 0], ex: 'sorry' }, { cut: true }],
  ...act.W,
]);

// ------------------------------------------------------------------ pose(t)
function pose(t) {
  const s = src(t), on = live(t), mute = t > CUT1 && t < TAIL; let P = hH(t); const you = clamp(spring(t, YOU, { freq: 3.6, damp: 0.86 }) * (1 - ez(t, T('again') - 0.16, T('again') - 0.14)), 0, 1.1);
  P = K.atYou(HO, P, EH, you); K.play(HO, t, P); K.play(WA, t, wH(t));
  // Lord Pym speaks in his own time: in the replay his lips move, and nothing comes out
  const pl = K.venv('pym', s); K.play(PY, t, poseP(s), mute ? { mute: true, open: s > T('will') - 0.05 && s < TE('cheers') + 0.05 && s < SIP ? pl : undefined, still: true } : { still: true });
  G.forEach((c, i) => K.play(c, t, poseG(i, t), { stare: on, still: i === 2 }));
  const sw = t < TAIL && (on ? s >= GONE[1] : true); SWEAT(t, sw ? 1 : 0); SWEAT6(t + 0.4, on ? 0 : 1); LONG.visible = away(t); COAT.forEach((o) => { o.visible = !LONG.visible; }); BOT.visible = away(t); if (BOT.visible) { BOT.position.set(...GR); BOT.rotation.set(0, 0, TILT * D2R); }
  const a = 118 * D2R, m = add3(SPOT, [-0.072 * Math.sin(a), 0.072 * Math.cos(a), 0]); DROPS.forEach((d, i) => { const u = (s - TIP - 0.17 - i * 0.12) / 0.13; d.visible = on && u > 0 && u < 1; if (d.visible) d.position.set(m[0], lerp(m[1], PED + 0.13, u * u), m[2]); });
  const w = on ? wpos(CUP.g, [0, 0.2, 0]) : [0, 0, 0]; PUFF.at(w, on ? (s - TIP - 0.3) / 1.0 : -1); PUFF2.at(add3(headOf(PY, 0.02), [0.1, 0, 0.14]), on ? (s - HIC) / 0.6 : -1); PUFF2.g.scale.setScalar(0.62);
  const wc = t >= T('butler') - 0.13 && t < T('glass') - 0.12; HO.root.visible = !on && !wc && !(t >= LINE0 && t < CTA0); WA.root.visible = !on && !(t >= LINE0 && t < CTA0) && (t < T('glass') - 0.12 || t >= CTA0) && t < T('sure') - 0.12; for (const c of G) c.root.visible = !(t >= CTA0 && t < T('sure') - 0.12); hall.rainT.offset.y = (t * 0.75) % 1; hall.light(lampAt(t), flashAt(t));
}
const at_ = (t, fn) => { pose(t); return fn(); };

// ------------------------------------------------------------------ the camera stands where you are standing
const FAR = { lit: { focus: [0, 1.8, -1.6], shadow: 4.6 } };
const A = look([0.05, 1.62, 2.74], [0.05, 1.622, 0], 44, 0.05, FAR), A2 = look([0.03, 1.8, 2.74], [0.0, 1.99, -1.2], 36.5, 1.5, { ...FAR, focus: 5.7 }), A1 = { ...A, focus: 5.7, ap: 0.5 };
const TWO = look(TWOE, [0, 1.38, 0.3], 46, 0.25), hh = at_(YOU + 0.4, () => headOf(HO, 0.06)), wh = at_(T('butler') + 0.5, () => headOf(WA, 0.06)), bh = at_(BUT + 0.1, () => headOf(G[0], 0.06));
const HC = look(EH, add3(hh, [0.02, -0.05, 0]), 42, 0.5), HX = look([EH[0] - 0.02, 1.69, 1.92], add3(hh, [0, -0.1, 0]), 40, 0.6), WC = look(EW, [0.13, 1.72, 0.55], 47, 0.3), HQ = look([HP[0] + 1.26, 1.68, HP[2] + 0.88], [HP[0] + 0.06, 1.62, HP[2] - 0.02], 42, 0.35);
const BC = look(add3(bh, [0.22, 0.02, 1.62]), add3(bh, [0, -0.07, 0]), 40, 0.5, { lit: { focus: bh, shadow: 2 } }), LINE = look([0, 2.16, 2.62], [0, 2.0, -3.2], 45.5, 0.03, FAR), HE = look([0.02, 1.69, 1.96], [0, 1.6, 0.42], 40, 0.6);
const shots = [
  [0, A, nudge(A, 0.05)], [CUT1, TWO, nudge(TWO, 0.05)], [T('butler') - 0.13, WC, nudge(WC, 0.05)], [BUT, BC, nudge(BC, 0.05)], [T('glass') - 0.12, HQ, nudge(HQ, 0.05)], [T('sowere') - 0.14, HC, nudge(HC, 0.05)], [T('again') - 0.14, HX, nudge(HX, 0.1)],
  [REW0, A, A], [REW1, A1, A2], [LINE0, LINE, nudge(LINE, 0.05)], [CTA0, D.cam, nudge(D.cam, 0.05)], [T('sure') - 0.12, HE, nudge(HE, 0.08)], [TAIL, A, A],
];
function light(t, cs, prac) {
  const f = flashAt(t); prac.put([0, 3.5, -1.3], '#ffd9a0', 1.7, 6, 1.4); for (const s of [-1, 1]) prac.put([s * 1.5, 4.3, -5.5], '#ffcf88', 1.3, 4.5, 1.5); prac.put([0.1, 3.4, 1.3], '#fff0dc', 0.6, 5, 1.4);
  prac.put([0, 4.3, -5.6], '#a8c4ff', 0.5 + 9 * f, 9, 1.2); if (!live(t)) prac.put([cs.eye[0] - 0.7, 2.2, cs.eye[2] - 0.5], '#ffe8d0', t >= CTA0 ? 0.95 : 0.5, 3.8, 1.4); if (t > YOU && t < T('again')) prac.put([0.5, 2.2, 2.0], '#bcd0ff', 2.4 * f, 4, 1.2);
}

// ------------------------------------------------------------------ the count: a tick on everybody Watson can see
const FIVE = [0, 1, 3, 4, 5], TICKS = ['one', 'two', 'three', 'four', 'five'].map((w) => WD('five', w));
function overlay(t, X) {
  const { g, S, W, H, toScreen, shadow, noShadow } = X; if (rew(t)) drawTape(X, t, bump(t, REW0, REW1, 0.12), 'AGAIN', -1);
  if (t >= REW1 && t < FB2 + 0.08) FIVE.forEach((i, n) => {
    const k = Math.min(spring(t, TICKS[n], { freq: 3.4, damp: 0.5 }), 1.15); if (k < 0.02) return; const [x, y] = toScreen(wpos(G[i].parts.chest, [0, 0.27, 0.2])); g.save(); g.translate(x, y); g.scale(k, k); shadow(16, 6, 0.5); g.fillStyle = '#2fb457'; g.beginPath(); g.arc(0, 0, 38 * S, 0, 7); g.fill(); noShadow(); g.lineWidth = 6 * S; g.strokeStyle = '#ffffff'; g.stroke();
    g.lineWidth = 10 * S; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-16 * S, 1 * S); g.lineTo(-4 * S, 13 * S); g.lineTo(17 * S, -13 * S); g.stroke(); g.restore();
  });
}

await K.finish({
  pose, shots, light, overlay, tail: TAIL, movers: [CUP.g, BOT], jumps: [...AWAY.flat(), REW0, REW1],
  jolt: (t) => { const s = src(t); if (!live(t) || rew(t) || t >= REW1) return null; return s > THUD && s < THUD + 0.3 ? [0, 0.012 * shake(s, THUD, { dur: 0.3, freq: 9 }), 0] : null; },
  grade: (t, G0) => { const L = lampAt(t), f = flashAt(t), r = rew(t), sl = t >= REW1 && t < LINE0 ? 1 : 0; return { expo: G0.expo * (0.01 + 0.99 * L) * (1 + 0.5 * f * L), gain: lerp3(G0.gain, [0.94, 1.0, 1.12], Math.min(1, f + 0.6 * r + 0.25 * sl)), sat: G0.sat * (1 - 0.35 * r - 0.12 * sl) }; },
  rim: [[0.15, 0.6, -0.75], '#a9c4ff', (t) => 0.5 + 0.9 * flashAt(t)],
  noFace: (c, t) => c === PY && (t < CUT1 || t >= TAIL ? src(t) > THUD : !live(t)), hot: /^(closely|murderer|will|cheers|who|butler|glass|you|again|guests|five|six|stairs|which|number|sherlock|watson|heard|sure)$/, proper: { lord: 'Lord' },
  spk: { pym: ['LORD PYM', '#a4c6ff', 'rgba(10,20,50,0.9)', '#061028'] },
  hooks: [[-1, FA - 0.05, ['One of these 6', 'is a killer.'], '#ff5a4a', 'killer.', 0.075, 84], [REW1 + 0.05, LINE0 - 0.02, ['Count the guests.'], '#ffd23f', 'Count', 0.085, 84], [LINE0 + 0.1, CTA0 - 0.02, ['Who left the stairs?'], '#ffd23f', 'Who', 0.075, 84]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'WIDOW', 'COLONEL', 'DOCTOR', 'AUNT', 'NEPHEW'][i], at: [0, [0.36, 0.36, 0.43][i] ?? 0.27, i === 2 ? 0.24 : 0.18] })), numbers: [[LINE0, CTA0, { delay: 0.12, step: 0.1, r: 44 }]], count: [C0, C1],
  comment: { a: T('comment') - 0.05, b: T('sure') - 0.14, text: 'It was number', roll: ['1', '2', '3', '4', '5', '6'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: T('sure') - 0.14, y: 0.27 },
  thumb: { t: TIP + 0.42, cam: look([0.1, 1.6, 2.86], [0.1, 1.83, 0], 47, 0.03, FAR), words: [['COUNT THEM.', 0.158, 138, '#ffd23e'], ['WHO DID IT?', 0.842, 142, '#ffffff']] },
  cues: { FA, FB, GONE, HIN, TIP, UNTIP, HOUT, GRAB, UP, SIP, GULP, HIC, FALL, THUD, CUT1, BUT, YOU, REW0, REW1, FA2, FB2, SLOW, LINE0, CTA0, TAIL, MURD, TICKS, POINTS: T('which') - 0.1 },
});
