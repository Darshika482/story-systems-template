// THE ONLY WITNESS, case 1: YOU. A perception test. Lord Pym is poisoned in front of six guests and one viewer.
// The game: who did it? While the white glove is in the picture there are only five people on the stairs, and nobody in the film ever says so.
// Everybody watches the glass. Then all six tell Holmes they were on the stairs, and one of them is lying to a witness: you.
// The hand is number 3's own arm: he really is standing there, just outside the picture. The film ends on the frame it starts with.
import { boot, THREE, toon, clamp, lerp, ez, ease, spring, shake, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, yawTo, gaze, look, nudge, arm, pointAt, acting, bare, gloves, tint, EASY, PAPER, mixHand, GRIP, POINTY, SOFT } from '../witness/engine.js';
import { buildHall, tread, buildPedestal, PED, buildGoblet, buildBottle, buildDrops, dressPym, dressColonel, dressLady, ladyHat, pearls, goatee, topKnot } from './lib/hall.js';

const K = await boot();
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ the hall, the glass, the people
const hall = buildHall(scene), PEDX = [0.455, 0, 0.02]; buildPedestal(scene, PEDX);
const BOT = buildBottle(scene), DROPS = buildDrops(scene);
const HO = K.holmes(), WA = K.watson();
const PY = K.person({ name: 'pym', h: 1.0, belly: 1.16, skin: '#e2a88a', hair: '#cfcabd', hairStyle: 'bald', style: 'suit', top: '#1a2036', pants: '#12141f', suit: { cut: 'dinner', lapel: '#0f1220' }, browColor: '#a39c8c', years: { age: 1.2, lines: true } }); dressPym(PY); bare(PY, '#e2a88a', 1.16);
PY.root.traverse((o) => { if (o.isMesh && o.material.color && o.material.color.getHexString() === 'e2a88a' && !PY.skinMats.includes(o.material)) PY.skinMats.push(o.material); });
const CUP = buildGoblet(PY.root);
const G = [
  { name: 'butler', h: 1.065, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } },
  { name: 'widow', h: 0.98, skin: '#eccab2', hair: '#231614', hairStyle: 'bun', top: '#1d1520', lipstick: true, browColor: '#231614', years: { age: 0.8 } },
  { name: 'colonel', h: 1.04, belly: 1.18, skin: '#d99a7e', hair: '#cfcabd', hairStyle: 'bald', style: 'shirt', top: '#5e1520', pants: '#14161f', browColor: '#d99a7e', years: { age: 1.25, lines: true } },
  { name: 'doctor', h: 1.0, belly: 0.96, skin: '#d2a282', hair: '#2e211a', hairStyle: 'short', style: 'suit', top: '#363a42', pants: '#24272e', tie: '#16181d', glasses: true, browColor: '#2e211a', years: { age: 1.0, stubble: 0.6 } },
  { name: 'aunt', h: 0.95, skin: '#ecccb6', hair: '#6e2c1c', hairStyle: 'bun', top: '#16423b', lipstick: true, browColor: '#4e2216', years: { age: 1.0 } },
  { name: 'nephew', h: 1.02, belly: 0.92, skin: '#e4b896', hair: '#9a7a42', hairStyle: 'short', style: 'suit', suit: { cut: 'dinner', lapel: '#10162a', bow: '#5e1520' }, top: '#223054', pants: '#171d30', browColor: '#6e5630', years: { age: 0.7, stubble: 0.4 } },
].map((o) => K.person(o));
dressLady(G[1], '#1d1520'); ladyHat(G[1], '#141016', '#4a1822', '#2a1e2c'); pearls(G[1]); dressColonel(G[2]); goatee(G[3], '#2e211a'); dressLady(G[4], '#16423b'); pearls(G[4], '#c79a4a'); topKnot(G[4], '#6e2c1c');
for (const c of G) gloves(c, '#ece6da', 1.16);
const LONG = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.053, 0.34, 20), G[2].gloveM); LONG.position.y = 0.17; G[2].parts.armL.wrist.add(LONG);   // the arm in the picture is all glove: the coat stays out of it
const COAT = []; G[2].parts.armL.shoulder.traverse((o) => { if (o.isMesh && o.material.color?.getHexString() === '5e1520') COAT.push(o); });

// ------------------------------------------------------------------ when things happen, in the murder's own time
const FA = T('will') - 0.42, FB = TE('will') + 0.12, GONE = [FA + 0.13, FB + 0.13];                                                        // two flickers, and the three seconds between them
const HIN = FA + 0.62, TIP = HIN + 0.5, UNTIP = TIP + 0.8, HOUT = UNTIP + 0.2, GRAB = FB + 0.12, UP = T('cheers') - 0.02, SIP = TE('cheers') + 0.12, GULP = SIP + 0.5, HIC = GULP + 0.24, FALL = HIC + 0.3, THUD = FALL + 0.36, MURD = WD('six', 'murderer');
// ... and in the film's
const CUT1 = T('who') - 0.17, BUT = TE('butler') - 0.1, YOU = WD('sowere', 'you') - 0.1, ASK0 = T('where') - 0.14, AL = ['a1', 'a2', 'a3', 'a4', 'a5', 'a6'].map((k) => T(k) - 0.07), LIE0 = T('lied') - 0.18, LINE0 = TE('lied') + 0.16, CTA0 = T('comment') - 0.13, BG0 = T('again') - 0.12, TAIL = TE('again') + 0.3, C0 = LINE0 + 0.08, C1 = C0 + 5;
const src = (t) => (t >= TAIL ? t - DUR : t < CUT1 ? t : THUD + 9), live = (t) => t < CUT1 || t >= TAIL, alibi = (t) => (t >= AL[0] && t < LIE0 ? AL.findLastIndex((a) => t >= a) : -1);                 // the murder is on the screen; who is being asked
// (one flash and one blackout at a time, never a strobe: under three flashes in any second)
const FLASH = [[0, 0.55], [FA, 0.95], [FB, 0.95], [YOU, 0.9], [DUR, 0.55]], OUTAGE = [[FA + 0.06, 0.17], [FB + 0.06, 0.17], [TAIL - 0.2, 0.2]];
const flashAt = (t) => { let k = 0; for (const [a, v] of FLASH) { const x = t - a; if (x >= 0 && x < 0.7) k = Math.max(k, v * Math.exp(-x * 9)); } return k; };
const lampAt = (t) => { for (const [a, d] of OUTAGE) { const x = t - a; if (x >= 0 && x < d) return 0; if (x >= d && x < d + 0.24) return [0.3, 0.55, 0.45, 0.7, 0.82, 0.92, 0.97][Math.floor((x - d) * 30 + 1e-6)] ?? 1; } return 1; };
// the Colonel leaves the stairs in the dark
const AWAY = [[GONE[0], GONE[1]]], away = (t) => AWAY.some(([a, b]) => t >= a && t < b);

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
  const h = bump(t, HIC - 0.1, HIC + 0.3, 0.1); P.chest = [P.chest[0] + 7 * h, P.chest[1], 0]; hd = add3(hd, [8 * h, 0, 0]);                                   // it has reached him
  if (t > FALL) { const u = clamp((t - FALL) / (THUD - FALL)); P.pitch = -85 * u * u - (t > THUD ? 3.5 * Math.exp(-(t - THUD) * 9) * Math.sin((t - THUD) * 26) : 0); P.roll = 4 * u; }
  tint(PY.skinMats, '#8a8f98', 0.5 * ez(t, GULP + 0.04, HIC + 0.05)); P.head = hd; P.ex = ex; return P;
}

// ------------------------------------------------------------------ six guests, twelve white gloves
const GP = [[-0.95, 9], [0, 9], [0.95, 9], [-0.77, 4], [0, 4], [0.77, 4]], EXA = ['bored', 'neutral', 'boast', 'calm', 'neutral', 'sly'], EXB = ['bored', 'calm', 'short', 'calm', 'sorry', 'calm'], EXL = ['bored', 'calm', 'short', 'calm', 'sorry', 'sly'], SIDEWAYS = [34, -30, -34, 32, 30, -34], POINTS = [['L', 1], ['L', 1], ['R', -1], ['L', 1], ['L', 1], ['R', -1]];
const shakeNo = (t) => bump(t, BUT + 0.05, T('glass') + 0.05, 0.12) * 17 * Math.sin((t - BUT) * 11);
function poseG(i, t) {
  const s = src(t), on = live(t), ln = t >= LINE0 && t < TAIL, [x, st] = GP[i], [y, z] = tread(st), id = K.idle(G[i], t), w0 = on ? 0.35 : 0.7;
  const P = { pos: [x, y, z + 0.02], yaw: -x * 9, pitch: 0, roll: 0, lift: 0, chest: [1, id.sway, 0], hipL: [0, 0, 2], hipR: [0, 0, -2] }; let hd = [2 + id.head[0] * w0, id.head[1] * w0 * 0.8, id.head[2] * w0], ex = on ? EXA[i] : ln ? EXL[i] : EXB[i];
  const nod = (a, b, v, r = 0.18) => { hd = lerp3(hd, v, bump(s, a, b, r)); };
  // one of these six is a murderer: a look at the neighbours; and then, all together, straight at you
  if (on) {
    nod(T('six') - 0.05 + 0.07 * i, MURD + 0.12, [3, SIDEWAYS[i], 0], 0.2); nod(MURD + 0.02, FA + 0.05, [-1, x * 14, 0], 0.13); if (s > T('six') + 0.12 + 0.07 * i && s < MURD + 0.06) ex = i % 2 ? 'puzz' : 'squint'; if (s >= MURD + 0.06 && s < FA + 0.06) ex = ['bored', 'squint', 'calm', 'squint', 'puzz', 'sly'][i];
    for (const f of [FA, FB]) nod(f + 0.2 + i * 0.02, f + 0.8 + i * 0.05, [-17, i % 3 === 0 ? 14 : -10, 0]);                              // they look at the lamps. So did you
    if (i === 0) nod(T('will') + 1.1, TE('will') - 0.1, [3, 32, 0]); if (i === 1) nod(T('will') + 0.95, TE('will') - 0.05, [4, -34, 4]); if (i === 3) nod(T('will') + 1.05, TE('will') - 0.05, [3, 34, 0]); if (i === 4) nod(T('will') + 1.15, TE('will'), [2, -32, -4]);
  }
  const big = i === 2, c1 = on ? bump(s, -0.8, 1.9 + 0.03 * i, 0.2) : 0, c2 = on ? bump(s, T('cheers') + 0.12 + 0.03 * i, TE('cheers') + 0.42, 0.14) : 0, cl = Math.max(c1, c2), q = 0.5 + 0.5 * Math.cos((s - 0.02 * i) * 2 * Math.PI * 4.2);
  const gs = on ? ez(s, THUD + 0.03 + 0.015 * i, THUD + 0.17 + 0.02 * i) : 1 - ez(t, CUT1 + 0.5, CUT1 + 0.9), pt = ln ? ez(t, C0 + 0.4 + 0.05 * i, C0 + 0.72 + 0.05 * i) * (1 - ez(t, C0 + 2.3 + 0.07 * i, C0 + 2.8 + 0.07 * i)) : 0;
  for (const [sd, sg] of [['R', -1], ['L', 1]]) {
    let B = { w: [sg * 0.075, 0.985, big ? 0.31 : 0.235], f: [-sg * 0.8, -0.42, 0.25], p: [-sg * 0.25, -0.1, -1], h: EASY };
    if (cl > 0) B = mixA(B, { w: [sg * (0.04 + 0.04 * q), 1.07, big ? 0.36 : 0.29], f: [-sg * 0.2, 0.42, 0.85], p: [-sg, 0, 0.05], h: PAPER }, cl);
    if (gs > 0.02 && sd === 'R' && i === 1) B = mixA(B, { w: [-0.105, 1.45, 0.19], f: [0.86, 0.45, -0.05], p: [0, 0.1, -1], h: SOFT }, gs); if (gs > 0.02 && sd === 'R' && i === 4) B = mixA(B, { w: [-0.1, 1.3, 0.16], f: [0.86, 0.35, 0.05], p: [0, 0, -1], h: SOFT }, gs); if (gs > 0.02 && sd === 'L' && i === 3) B = mixA(B, { w: [0.1, 1.2, 0.2], f: [-0.95, 0.2, 0.05], p: [0, 0, -1], h: SOFT }, gs);
    P[sd] = B;
  }
  if (gs > 0.3) ex = ['bored', 'sorry', 'short', 'squint', 'jolt', 'jolt'][i]; hd = lerp3(hd, [13, -x * 8, 0], gs); if (!on && !ln) hd = add3(hd, [5 * (1 - gs), -x * 14, 0]);
  if (i === 0 && !on && !ln) hd = [2, x * 10 + shakeNo(t), 0];                                                                              // it was not the butler
  if (ln) { hd = lerp3(hd, [2, POINTS[i][1] * 38, 0], pt); if (pt > 0.5) ex = ['bored', 'squint', 'calm', 'squint', 'puzz', 'sly'][i]; const f = ez(t, C0 + 2.7 + 0.07 * i, C0 + 3.3 + 0.07 * i); hd = lerp3(hd, [1, x * 12, 0], f); if (f > 0.5 && ex !== 'short') ex = ['bored', 'calm', 'short', 'squint', 'calm', 'sly'][i]; }
  if (big) { const run = on ? s >= GONE[1] : true; if (run) { const k = on ? 1 : 0.62, w = Math.sin(t * 2 * Math.PI * 2.0); P.chest[0] += 3.0 * k * w; P.lift = 0.008 * k * w; hd = add3(hd, [-2 * k * w, 0, 0]); if (gs < 0.3 && pt < 0.5) ex = 'short'; } if (away(t)) return theArm(s); }          // stairs
  P.head = hd; P.ex = ex; return P;
}
// number 3, where you were not looking: beside the pedestal, one step out of the picture
const CPOS = [1.09, 0, -0.1], SPOT = [PEDX[0] + 0.076, PED + 0.262, PEDX[2] + 0.015]; let GR = [0, 0, 0], TILT = 0;
function theArm(t) {
  const k = ez(t, HIN, HIN + 0.42) * (1 - ez(t, HOUT, HOUT + 0.36)), tp = ez(t, TIP, TIP + 0.22) * (1 - ez(t, UNTIP, UNTIP + 0.18)); TILT = 118 * tp; GR = lerp3([1.02, 1.3, 0.1], add3(SPOT, [0.012 * (1 - tp), 0.035 * (1 - tp), 0]), k);
  return { pos: CPOS, yaw: -90, chest: [6, 0, 0], head: [6, 0, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: { w: toLocal(CPOS, -90, add3(GR, [0.142, 0.036, 0.004])), f: nrm([0.02, -0.24, 1]), p: nrm([-0.35, -1, -0.2]), h: { c: [0.42, 0.45, 0.5, 0.55], s: 0.1, th: 0.55 }, pole: [0.8, -0.8, -0.2] }, R: { w: [-0.2, 0.95, 0.12], f: [0, -1, 0.2], p: [1, 0, 0], h: EASY }, ex: 'squint' };
}

// ------------------------------------------------------------------ six people, one lamp, one question
const VOID = [60, 0, 0], VH = [1.72, 1.585, 1.68, 1.615, 1.53, 1.65], VS = (i) => (i % 2 ? 1 : -1), VE = (i) => [60 + VS(i) * 0.42, VH[i] + 0.02, 1.5];
{ const w = new THREE.Mesh(new THREE.PlaneGeometry(7, 4), toon('#1a2126', { outline: false })); w.position.set(60, 1.9, -1.5); scene.add(w); }
function poseA(i, t) {
  const u = t - AL[i], yaw = VS(i) * -9, g = gaze(VOID, yaw, VE(i), VH[i]), a = ez(u, 0.05, 0.34), P = { pos: VOID, yaw, pitch: 0, roll: 0, lift: 0, chest: [1, 0, 0], hipL: [0, 0, 2], hipR: [0, 0, -2], L: arm('hang', 'L'), R: arm('hang', 'R') }, look_ = (from, add = [0, 0, 0]) => add3(lerp3(from, g, a), add);
  if (i === 0) { P.head = look_([12, 0, 0], [-5 * a, 0, 0]); P.ex = 'bored'; } if (i === 1) { P.head = look_([20, -14, 0], [2, 0, 4]); P.R = { w: [-0.115, 1.4, 0.17], f: [0.86, 0.42, 0.02], p: [0, 0.05, -1], h: SOFT }; P.ex = 'calm'; } if (i === 2) { const w = Math.sin(t * 2 * Math.PI * 1.9); P.head = look_([2, 26, 0], [-1.5 * w, 0, 0]); P.chest = [1 + 2.2 * w, 0, 0]; P.ex = 'calm'; }
  if (i === 3) { P.head = look_([10, 10, 0]); P.R = { w: lerp3([-0.12, 1.36, 0.26], [-0.09, 1.52, 0.22], a), f: [0.4, 0.9, -0.1], p: [0.5, 0, -0.8], h: POINTY }; P.ex = 'squint'; } if (i === 4) { P.head = look_([6, -18, 0], [0, 0, -4]); P.R = { w: [-0.1, 1.3, 0.16], f: [0.86, 0.35, 0.05], p: [0, 0, -1], h: SOFT }; P.ex = 'sorry'; } if (i === 5) { P.head = look_([4, 20, 0], [0, 0, 7 * a]); P.lift = 0.012 * a; P.L = arm('open', 'L'); P.R = arm('open', 'R'); P.ex = 'sly'; }
  return P;
}

// ------------------------------------------------------------------ Holmes and Watson
const HP = [-0.44, 0, 0.5], WP = [0.47, 0, 0.55], H2 = [-0.33, 0, 0.42], W2 = [0.36, 0, 0.46], EH = [-0.3, 1.72, 2.3], EW = [0.74, 1.6, 2.5], TWOE = [0, 1.55, 3.2], hy = yawTo(HP, EH), D = K.duo([0, 0, 0.42], 0, { gap: 0.62, dist: 2.42, y: 1.56, ty: 1.42 });
const act = K.pitch(D, { last: 'heard', lastEx: 'hurt' }), HA = [-0.47, 0, 0.86], WA_ = [0.5, 0, 0.9];
const hH = acting({ pos: HP, yaw: 24, L: arm('back', 'L'), R: arm('back', 'R') }, [
  [0, { ex: 'think' }],
  [CUT1, { pos: H2, yaw: 24, head: [26, 14, 0], ex: 'think' }, { cut: true }], [WD('who', 'who') - 0.14, { pos: H2, yaw: 16, head: gaze(H2, 16, TWOE, 1.72), ex: 'hard' }, { d: 0.3 }],
  [T('glass') - 0.12, { yaw: 52, head: [3, 22, 0], ex: 'flat' }, { cut: true }],
  [T('sowere') - 0.14, { yaw: hy + 6, head: [2, 24, 0], ex: 'flat' }, { cut: true }], [T('sowere') + 0.02, { yaw: hy + 6, head: [1, -6, 0], ex: 'hard' }, { d: 0.26 }],
  [ASK0, { pos: HA, yaw: 170, head: [-7, 4, 0], R: arm('up', 'R', { w: [-0.2, 1.42, 0.3] }), ex: 'hard' }, { cut: true }], [TE('where') - 0.3, { pos: HA, yaw: 170, head: [-7, -12, 0], R: arm('up', 'R', { w: [-0.2, 1.42, 0.3] }), ex: 'hard' }, { d: 0.5 }],
  [LIE0, { yaw: hy + 5, head: [2, 20, 0], ex: 'hard' }, { cut: true }], [T('lied') + 0.06, { yaw: hy + 5, head: [2, -5, 0], ex: 'hard' }, { d: 0.26 }], [WD('lied', 'your') - 0.05, { yaw: hy + 5, head: [1, -5, -3], ex: 'know' }, { d: 0.26 }],
  ...act.H,
  [BG0, { pos: [0, 0, 0.42], yaw: 4, head: [6, -3, 5], ex: 'proud' }, { cut: true }],
]);
const wH = acting({ pos: WP, yaw: -34, L: arm('hang', 'L'), R: arm('hang', 'R') }, [
  [0, { ex: 'calm' }],
  [CUT1, { pos: W2, yaw: -30, head: [28, -10, 4], ex: 'sorry' }, { cut: true }], [WD('who', 'who') + 0.1, { pos: W2, yaw: -26, head: [2, -34, 0], ex: 'sorry' }],
  [T('butler') - 0.13, { yaw: 14, head: [0, -20, 0], R: arm('hang', 'R'), ex: 'eager' }, { cut: true }], [T('butler') + 0.02, { yaw: 12, head: [-3, -4, -5], R: pointAt('R', [-1.0, 1.94, 0.1], 0.42), L: arm('hip', 'L'), ex: 'sure' }, { d: 0.22 }], [T('glass') - 0.12, { yaw: -34, head: [0, -20, 0], ex: 'sorry' }, { cut: true }],
  [ASK0, { pos: WA_, yaw: 194, head: [-8, 6, 0], ex: 'calm' }, { cut: true }],
  ...act.W,
]);

// ------------------------------------------------------------------ pose(t)
let COVER = false;                                                              // the cover shows the glass and the glove, and not who is missing
function pose(t) {
  const s = src(t), on = live(t), mute = t > CUT1 && t < TAIL; let P = hH(t); const you = clamp(spring(t, YOU, { freq: 3.6, damp: 0.86 }) * (1 - ez(t, ASK0 - 0.02, ASK0)), 0, 1.1);
  P = K.atYou(HO, P, EH, you); K.play(HO, t, P); K.play(WA, t, wH(t));
  const al = alibi(t); K.play(PY, t, poseP(s), { mute, still: true });
  G.forEach((c, i) => { c.root.visible = al < 0 ? !(t >= CTA0 && t < BG0) && !(COVER && i < 2) : i === al; if (c.root.visible) K.play(c, t, i === al ? poseA(i, t) : poseG(i, t), { stare: on || al >= 0, still: i === 2 }); });
  LONG.visible = away(t); COAT.forEach((o) => { o.visible = !LONG.visible; }); BOT.visible = away(t); if (BOT.visible) { BOT.position.set(...GR); BOT.rotation.set(0, 0, TILT * D2R); }
  const a = 118 * D2R, m = add3(SPOT, [-0.072 * Math.sin(a), 0.072 * Math.cos(a), 0]); DROPS.forEach((d, i) => { const u = (s - TIP - 0.17 - i * 0.12) / 0.13; d.visible = on && u > 0 && u < 1; if (d.visible) d.position.set(m[0], lerp(m[1], PED + 0.13, u * u), m[2]); });
  const w = on ? wpos(CUP.g, [0, 0.2, 0]) : [0, 0, 0]; void w;
  const wc = t >= T('butler') - 0.13 && t < T('glass') - 0.12; const two = !on && al < 0 && !(t >= LINE0 && t < CTA0); HO.root.visible = two && !wc; WA.root.visible = two && (t < T('glass') - 0.12 || (t >= ASK0 && t < LIE0) || t >= CTA0) && t < BG0; PY.root.visible = al < 0; hall.rainT.offset.y = (t * 0.75) % 1; hall.light(lampAt(t), flashAt(t));
}
const at_ = (t, fn) => { pose(t); return fn(); };

// ------------------------------------------------------------------ the camera stands where you are standing
const FAR = { lit: { focus: [0, 1.8, -1.6], shadow: 4.6 } };
const A = look([0.05, 1.62, 2.74], [0.05, 1.622, 0], 44, 0.05, FAR), A2 = look([0.03, 1.8, 2.74], [0.0, 1.99, -1.2], 36.5, 1.5, { ...FAR, focus: 5.7 }), A1 = { ...A, focus: 5.7, ap: 0.5 };
const TWO = look(TWOE, [0, 1.38, 0.3], 46, 0.25), hh = at_(YOU + 0.4, () => headOf(HO, 0.06)), wh = at_(T('butler') + 0.5, () => headOf(WA, 0.06)), bh = at_(BUT + 0.1, () => headOf(G[0], 0.06));
const HC = look(EH, add3(hh, [0.02, -0.05, 0]), 42, 0.5), HX = look([EH[0] - 0.02, 1.69, 1.92], add3(hh, [0, -0.1, 0]), 40, 0.6), AK = look([0.03, 1.86, 2.95], [0.0, 1.72, -1.6], 45, 0.12, FAR), VC = VH.map((h, i) => look(VE(i), [60, h - 0.09, 0], 37, 0.5, { lit: { focus: [60, h, 0], shadow: 2 } })), WC = look(EW, [0.13, 1.72, 0.55], 47, 0.3), HQ = look([HP[0] + 1.26, 1.68, HP[2] + 0.88], [HP[0] + 0.06, 1.62, HP[2] - 0.02], 42, 0.35);
const BC = look(add3(bh, [0.22, 0.02, 1.62]), add3(bh, [0, -0.07, 0]), 40, 0.5, { lit: { focus: bh, shadow: 2 } }), LINE = look([0, 2.16, 2.62], [0, 2.0, -3.2], 45.5, 0.03, FAR), HE = look([0.02, 1.69, 1.96], [0, 1.6, 0.42], 40, 0.6);
const shots = [
  [0, A, nudge(A, 0.05)], [CUT1, TWO, nudge(TWO, 0.05)], [T('butler') - 0.13, WC, nudge(WC, 0.05)], [BUT, BC, nudge(BC, 0.05)], [T('glass') - 0.12, HQ, nudge(HQ, 0.05)], [T('sowere') - 0.14, HC, nudge(HC, 0.05)], [ASK0, AK, nudge(AK, 0.05)], ...VC.map((c, i) => [AL[i], c, nudge(c, 0.07)]), [LIE0, HX, nudge(HX, 0.1)],
  [LINE0, LINE, nudge(LINE, 0.05)], [CTA0, D.cam, nudge(D.cam, 0.05)], [BG0, HE, nudge(HE, 0.08)], [TAIL, A, A],
];
function light(t, cs, prac) {
  const f = flashAt(t), far = live(t) || (t >= LINE0 && t < CTA0) || (t >= ASK0 && t < AL[0]), al = alibi(t); if (al >= 0) { prac.put([60 - VS(al) * 0.75, 2.35, 0.75], '#ffd6a2', 2.3, 3.2, 1.4); prac.put([60 + VS(al) * 1.2, 1.7, -0.6], '#8fb0ff', 0.7, 2.6, 1.4); prac.put([60 - VS(al) * 0.5, 1.9, -1.1], '#ffb26a', 0.4, 1.7, 1.5); return; } prac.put([-1.9, 3.7, -0.6], '#ffc27a', far ? 2.1 : 1.1, 7, 1.5); for (const s of [-1, 1]) prac.put([s * 1.6, 4.3, -5.5], '#ffb868', 0.75, 3.6, 1.6);
  if (far) prac.put([-1.15, 2.5, 1.5], '#ffd6a0', 1.15, 3.6, 1.5); prac.put([0, 4.3, -5.6], '#9dbcff', 0.7 + 9 * f, 9, 1.2); if (!live(t)) prac.put([cs.eye[0] - 1.35, 2.35, cs.eye[2] - 0.9], '#ffd9a8', t >= CTA0 ? 1.0 : 0.8, 3.8, 1.5); if (t > YOU && t < ASK0) prac.put([0.5, 2.2, 2.0], '#bcd0ff', 2.0 * f, 4, 1.2);
}

const BONE_ = '#cfc6b4';
await K.finish({
  pose, shots, light, tail: TAIL, movers: [CUP.g, BOT], jumps: AWAY.flat(),
  jolt: (t) => { const s = src(t); if (!live(t)) return null; return s > THUD && s < THUD + 0.3 ? [0, 0.012 * shake(s, THUD, { dur: 0.3, freq: 9 }), 0] : null; },
  grade: (t, G0) => { const L = lampAt(t), f = alibi(t) >= 0 ? 0 : flashAt(t); return { expo: G0.expo * (0.01 + 0.99 * L) * (1 + 0.5 * f * L), gain: lerp3(G0.gain, [0.94, 1.0, 1.12], Math.min(1, f)), sat: G0.sat }; },
  rim: [[0.5, 0.5, -0.75], '#9dbcff', (t) => 0.85 + 0.9 * flashAt(t)],
  noFace: (c, t) => c === PY && (t < CUT1 || t >= TAIL ? src(t) > THUD : !live(t)), hot: /^(closely|murderer|will|cheers|who|butler|glass|you|lights|stairs|same|lied|again|number|sherlock|watson|heard)$/, proper: { lord: 'Lord' },
  spk: { pym: ['LORD PYM', '#9fb4d8'], butler: ['BUTLER', BONE_], widow: ['WIDOW', BONE_], colonel: ['COLONEL', BONE_], doctor: ['DOCTOR', BONE_], aunt: ['AUNT', BONE_], nephew: ['NEPHEW', BONE_] },
  hooks: [[-1, FA - 0.05, ['One of these 6', 'is a killer.'], '#e2493c', 'killer.', 0.075, 92], [LINE0 + 0.1, CTA0 - 0.02, ['Who did it?'], '#e6b65c', 'Who', 0.075, 96]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'WIDOW', 'COLONEL', 'DOCTOR', 'AUNT', 'NEPHEW'][i], at: [0, [0.36, 0.36, 0.43][i] ?? 0.27, i === 2 ? 0.24 : 0.18] })), numbers: [[LINE0, CTA0, { delay: 0.12, step: 0.1, r: 44 }]], count: [C0, C1],
  comment: { a: T('comment') - 0.05, b: BG0 - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5', '6'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: BG0 - 0.02, y: 0.27 },
  thumb: { t: TIP + 0.42, cam: look([0.17, 1.6, 2.3], [0.17, 1.47, 0], 44, 0.25, { focus: 2.25, lit: { focus: [0, 1.4, 0], shadow: 3 } }), before: () => { COVER = true; }, after: () => { COVER = false; }, words: [['You will miss it.', 0.105, 128, '#e6b65c'], ['Who did it?', 0.88, 158, '#f4ecdc']] },
  cues: { FA, FB, GONE, HIN, TIP, UNTIP, HOUT, GRAB, UP, SIP, GULP, HIC, FALL, THUD, CUT1, BUT, YOU, ASK0, AL, LIE0, LINE0, CTA0, BG0, TAIL, MURD },
});
