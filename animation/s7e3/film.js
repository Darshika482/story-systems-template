// THE ONLY WITNESS, case 3: THE MIME. A theatre, after midnight. The owner has been found dead in a dressing room that was bolted on the inside.
// There is one witness and he does not talk, so he stands in the only light and shows them, and Watson gets it wrong three times running.
// The game: read the mime. A room; a bolt; a blow. The film never says what that adds up to, and never points: nobody outside that room could
// have seen anything, so the witness was in it. The evidence is only ever lying about: a faint white hand on the dead man's back, and, while
// everybody is looking at six people with numbers, a seventh face without one, in the dark behind them.
import { boot, THREE, toon, clamp, lerp, ez, ease, spring, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, toWorld, gaze, look, nudge, arm, pointAt, acting, bare, gloves, EASY, PAPER, SOFT, GRIP, POINTY, FISTY, mixHand, NIGHT } from '../witness/engine.js';
import { STEPS, PIT, ROW0, SEATY, BOX, RM, add, group, buildTheatre, buildSpot, buildWires, buildDressing, handprint, dressMime, cape, goateePointed, flatCap, rope, scarf, notebook, skull, ruff, doublet } from './lib/theatre.js';
import { slick, waves, singer, topHat, buildCard } from '../s7e2/lib/club.js';
import { dressLady, pearls } from '../s7e1/lib/hall.js';

const K = await boot({ preset: { ...NIGHT, sunI: 0.32, hemiI: 0.3, fog: '#07070b', fogN: 7, fogF: 24, top: '#050508', hor: '#0a090d' } });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ the two places
const RX = 40, at = (x, y, z) => [RX + x, y, z];
buildTheatre(scene); buildDressing(scene, [RX, 0, 0]); const SPOT = buildSpot(scene), W_ = buildWires(scene);
const HO = K.holmes(), WA = K.watson();
const MI = K.person({ name: 'mime', h: 1.0, belly: 0.82, skin: '#f1eee6', hair: '#111116', hairStyle: 'short', style: 'shirt', top: '#2b2b33', pants: '#17171c', browColor: '#101014', years: { age: 0.55 } }); dressMime(MI); slick(MI, '#111116'); bare(MI, '#f1eee6', 1.14);
const DE = K.person({ name: 'owner', h: 1.03, belly: 1.16, skin: '#c9a48c', hair: '#6a645c', hairStyle: 'short', style: 'suit', suit: { square: false }, top: '#1c2030', pants: '#171a26', browColor: '#5a544c', years: { age: 1.1, lines: true } }); bare(DE, '#c9a48c', 1.14); handprint(DE.parts.chest, [-0.012, 0.37, -0.146], [0.06, Math.PI, 0.16], 1.12);
const G = [
  { name: 'butler', h: 1.06, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } },
  { name: 'diva', h: 0.98, skin: '#e8c4ac', hair: '#c39a54', hairStyle: 'long', top: '#4a1030', lipstick: true, browColor: '#6a4a24', years: { age: 0.7 } },
  { name: 'stagehand', h: 1.0, belly: 1.06, skin: '#cf9c7c', hair: '#3a2a20', hairStyle: 'short', style: 'shirt', top: '#66604e', pants: '#2a2620', browColor: '#3a2a20', years: { age: 0.9, stubble: 0.95 } },
  { name: 'magician', h: 1.04, belly: 0.86, skin: '#d9b096', hair: '#17151b', hairStyle: 'short', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15141b', pants: '#15141b', browColor: '#17151b', years: { age: 0.8 } },
  { name: 'critic', h: 0.97, belly: 1.12, skin: '#e0b79c', hair: '#8f8a82', hairStyle: 'bald', style: 'suit', suit: { lapel: '#22302a', vest: '#6a5a34', square: false }, top: '#2a3a34', pants: '#1e2422', tie: '#1a1a20', glasses: true, browColor: '#7a756c', years: { age: 1.2, lines: true } },
  { name: 'actor', h: 1.02, belly: 0.9, skin: '#e2b698', hair: '#6a4526', hairStyle: 'long', style: 'shirt', top: '#1f1c2c', pants: '#17151f', browColor: '#5a3a20', years: { age: 0.5 } },
].map((o) => K.person(o));
dressLady(G[1], '#4a1030'); singer(G[1], '#4a1030'); waves(G[1], '#c39a54'); flatCap(G[2]); rope(G[2]); cape(G[3]); topHat(G[3]); goateePointed(G[3]); scarf(G[4]); doublet(G[5]); ruff(G[5]);
gloves(G[0], '#ece6da', 1.14); gloves(G[1], '#2a0a1c', 1.14); bare(G[2], '#cf9c7c', 1.2); gloves(G[3], '#ece6da', 1.14); bare(G[4], '#e0b79c', 1.14); bare(G[5], '#e2b698', 1.14);
const FAN = group(G[3].parts.armR.hand, [0.045, -0.1, 0]), FC = [['A', 'S'], ['K', 'H'], ['Q', 'C'], ['J', 'D'], ['10', 'S']].map(([n, k]) => { const p = group(FAN), c = buildCard(p, n, k, 1.25); c.position.y = -0.09; c.rotation.y = Math.PI / 2; return p; }), NOTE = notebook(G[4].parts.armL.hand); NOTE.position.set(0.05, -0.1, 0); NOTE.rotation.y = Math.PI / 2; const SK = skull(G[5].parts.armL.hand); SK.position.set(0.085, -0.075, 0); SK.rotation.set(0, Math.PI / 2, -Math.PI / 2);

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, CB = cut('mime'), CC = cut('tell'), M1 = TE('tell') + 0.1, R1 = cut('windows', 0.12), D1 = cut('room'), M2 = TE('room') + 0.1, R2 = cut('pint', 0.12), D2 = cut('locked'), M3 = TE('locked') + 0.1, R3 = cut('wood', 0.12), D3 = cut('murder'), M4 = TE('murder') + 0.08, N0 = cut('magic', 0.12), N1 = WD('magic', 'the') - 0.12, K1 = cut('inside'), K2 = TE('inside') + 0.14, Q0 = cut('sowho'), LC = TE('sowho') + 0.16, CTA0 = cut('comment', 0.13), E0 = cut('how'), TAIL = TE('how') + 0.22;
const C0 = LC + 0.06, C1 = C0 + 5, PULL = [M2 + 0.42, M2 + 1.12], SHOT = WD('locked', 'locking') + 0.1, CHOP = [M3 + 0.78, M3 + 1.56], MUR = WD('murder', 'murder') + 0.06, DUST = [M4 + 0.18, M4 + 0.4], SHH = M4 + 0.86, SWING = N1 + 0.08;
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b;

// ------------------------------------------------------------------ the mime
const FIST = { c: [1, 1, 1, 1], s: 0, th: 0.9 }, KNOB = { c: [0.6, 0.62, 0.66, 0.7], s: 0.08, th: 0.5 }, P0 = [0, 0, 0.06], PB = [0, 0, -0.26], EA = [0, 1.42, 3.2], EM = [0, 1.36, 4.3], ED = [1.35, 1.55, 4.15];
const flat = (x, y, z = 0.43, r = 0) => ({ w: [x, y, z], f: [r, 1, 0.02], p: [0, 0, 1], h: { c: [0, 0, 0, 0], s: 0.8, th: 0 } }), eA = gaze(P0, 0, EA, 1.64), eM = gaze(P0, 0, EM, 1.64), eD = gaze(PB, 8, ED, 1.64), BACK = [0, 0.02, -3.12], eB = gaze(BACK, 0, [0, 1.7, 5.4], 1.64);
const SHHH = { w: [-0.07, 1.4, 0.235], f: [0.32, 0.94, -0.1], p: [0.45, 0, -0.9], h: { c: [0, 1, 1, 1], s: 0, th: 0.85 } }, OPENL = arm('hang', 'L'), OPENR = arm('hang', 'R');
const mime = acting({ pos: P0, yaw: 0, L: OPENL, R: OPENR }, [
  [-9, { head: eA, L: flat(0.29, 1.46), R: flat(-0.29, 1.46), ex: 'calm' }], [WD('only', 'person') - 0.05, { head: add3(eA, [3, 0, 11]), L: flat(0.29, 1.46), R: flat(-0.29, 1.46), ex: 'calm' }, { d: 1.3 }],
  [CB, { head: eA, ex: 'calm' }, { cut: true }], [T('tell') + 0.5, { head: [4, 0, 0], ex: 'calm' }], [TE('tell') - 0.18, { head: [16, 0, 0], chest: [9, 0, 0], ex: 'calm' }, { d: 0.3 }],
  // one: a wall. Another wall. And a corner
  [M1, { head: [8, 0, 0], chest: [4, 0, 0], ex: 'calm' }, { cut: true }], [M1 + 0.1, { head: add3(eM, [0, 0, -3]), L: flat(0.29, 1.5), R: flat(-0.29, 1.5), ex: 'calm' }, { d: 0.22 }], [M1 + 0.46, { head: add3(eM, [6, 14, 5]), chest: [4, 4, 0], L: flat(0.4, 1.62), R: flat(-0.16, 1.28), ex: 'puzz' }, { d: 0.26 }], [M1 + 0.84, { pos: [0.1, 0, 0.02], yaw: 58, head: [0, -20, 0], chest: [4, 0, 0], L: flat(0.24, 1.56), R: flat(-0.26, 1.4), ex: 'puzz' }, { d: 0.32 }], [M1 + 1.24, { pos: [0.1, 0, 0.02], yaw: 58, head: [-16, -8, 0], chest: [-3, 0, 0], L: flat(0.2, 1.8, 0.36), R: flat(-0.22, 1.68, 0.38), ex: 'puzz' }, { d: 0.3 }],
  // so it is a room
  [D1, { head: eM, L: flat(0.29, 1.46), R: flat(-0.29, 1.46), ex: 'calm' }, { cut: true }], [T('room') + 0.45, { head: [-13, 22, 0], L: flat(0.29, 1.46), R: flat(-0.29, 1.46), ex: 'calm' }, { d: 0.36 }], [T('room') + 0.92, { head: [-11, -20, 0], L: flat(0.29, 1.46), R: flat(-0.29, 1.46), ex: 'calm' }, { d: 0.36 }],
  // two: something with a handle, that goes down
  [M2 + 0.02, { head: [4, -14, 0], chest: [3, -3, 0], L: { w: [0.26, 1.0, 0.41], f: [-0.25, 0.1, 1], p: [-1, 0.1, 0], h: KNOB }, R: { w: [-0.2, 1.5, 0.41], f: [0.1, -0.05, 1], p: [1, 0, 0.1], h: FIST }, ex: 'sure' }, { d: 0.3 }],
  [D2, { head: [2, -14, 0], chest: [3, -3, 0], L: { w: [0.26, 1.0, 0.41], f: [-0.25, 0.1, 1], p: [-1, 0.1, 0], h: KNOB }, R: { w: [-0.2, 1.5, 0.41], f: [0.1, -0.05, 1], p: [1, 0, 0.1], h: FIST }, ex: 'sure' }, { cut: true }], [SHOT + 0.3, { head: add3(eM, [0, 0, 3]), chest: [3, -3, 0], L: { w: [0.26, 1.0, 0.41], f: [-0.25, 0.1, 1], p: [-1, 0.1, 0], h: KNOB }, R: { w: [-0.2, 1.5, 0.41], f: [0.1, -0.05, 1], p: [1, 0, 0.1], h: FIST }, ex: 'sly' }, { d: 0.28 }],
  // three: something long, and heavy at one end
  [M3 + 0.04, { pos: PB, yaw: 8, head: [4, 0, 0], ex: 'hard_' }, { d: 0.26 }],
  [D3, { pos: PB, yaw: 8, head: [2, 0, 0], ex: 'angry' }, { cut: true }],
  [M4 + 0.1, { pos: PB, yaw: 8, head: [22, 0, 0], chest: [8, 0, 0], L: { w: [0.09, 1.17, 0.33], f: [-0.5, 0.35, 0.8], p: [-0.85, -0.1, -0.5], h: PAPER }, R: { w: [-0.09, 1.17, 0.33], f: [0.5, 0.35, 0.8], p: [0.85, -0.1, -0.5], h: PAPER }, ex: 'calm' }, { d: 0.22 }],
  [SHH - 0.16, { pos: PB, yaw: 8, head: add3(eD, [4, 0, 0]), ex: 'calm' }, { d: 0.24 }], [SHH, { pos: PB, yaw: 8, head: add3(eD, [2, 0, -4]), R: SHHH, ex: 'calm' }, { d: 0.26 }], [SHH + 0.34, { pos: PB, yaw: 8, head: add3(eD, [3, 0, -5]), R: SHHH, ex: 'sly' }, { d: 0.3 }],
  [N0, { pos: P0, head: [2, 0, 0], ex: 'calm' }, { cut: true }],
  // the line-up: a seventh face, a long way back
  [N1, { pos: BACK, head: eB, ex: 'calm' }, { cut: true }], [LC, { pos: BACK, head: eB, ex: 'calm' }, { cut: true }],
  [CTA0, { pos: P0, head: eA, ex: 'calm' }, { cut: true }],
  [E0, { pos: P0, head: [12, 0, 0], ex: 'closed' }, { cut: true }], [T('how') + 0.55, { pos: P0, head: eA, ex: 'calm' }, { d: 0.5 }], [T('how') + 1.15, { pos: P0, head: eA, L: flat(0.29, 1.46), R: flat(-0.29, 1.46), ex: 'calm' }, { d: 0.6 }],
]);
const pullAt = (t) => { const f = (a) => ez(t, a, a + 0.24) - ez(t, a + 0.42, a + 0.62); if (inn(t, M2, R2)) return f(PULL[0]) + ez(t, PULL[1], PULL[1] + 0.24); if (inn(t, D2, M3 + 0.3)) return ez(t, SHOT, SHOT + 0.13); return 0; };
const highAt = (t) => { if (inn(t, M3, R3)) { let h = ez(t, M3 + 0.1, M3 + 0.6); h -= clamp((t - CHOP[0] + 0.12) / 0.14); h += ez(t, CHOP[0] + 0.16, CHOP[0] + 0.56); h -= clamp((t - CHOP[1] + 0.12) / 0.14); return clamp(h); } if (inn(t, D3, M4 + 0.3)) return 1 - clamp((t - MUR + 0.1) / 0.13); return 0; };
function two(h) {                                                               // two hands on one handle: h = 1 over his head, 0 where it ends up
  const phi = lerp(-42, 96, h) * D2R, a = lerp(112, -52, h) * D2R, g = [0, 1.38 + 0.61 * Math.sin(phi), 0.47 * Math.cos(phi) + 0.02], d = [0, Math.cos(a), Math.sin(a)], f = nrm([0, -Math.sin(a * 0.55), Math.cos(a * 0.55)]);
  return { g, d, a, L: { w: add3(add3(g, d, 0.07), [0.035, 0, -0.06]), f: nrm(add3(f, [-0.25, 0, 0])), p: [-1, 0, 0], h: FIST }, R: { w: add3(add3(g, d, -0.07), [-0.035, 0, -0.06]), f: nrm(add3(f, [0.25, 0, 0])), p: [1, 0, 0], h: FIST } };
}
function poseM(t0) {
  const t = U(t0), P = mime(t), br = 0.5 + 0.5 * Math.sin(2 * Math.PI * 11 * t / DUR); P.chest = add3(P.chest, [-1.2 * br, 0, 0]); if (P.ex === 'hard_') P.ex = 'sure';
  if (inn(t, M2 + 0.2, R2) || inn(t, D2, M3 + 0.06)) { const k = pullAt(t); P.R = { ...P.R, w: add3(P.R.w, [0, -0.34 * k, 0]) }; P.chest = add3(P.chest, [6 * k, 0, 0]); P.head = add3(P.head, [9 * k, 0, 0]); P.lift -= 0.03 * k; }
  if (inn(t, M3 + 0.1, R3) || inn(t, D3, M4 + 0.12)) {
    const h = highAt(t), q = two(h), k = t < D3 ? ez(t, M3 + 0.06, M3 + 0.3) : 1 - ez(t, M4 - 0.06, M4 + 0.12), mx = (a, b) => ({ w: lerp3(a.w, b.w, k), f: nrm(lerp3(a.f, b.f, k)), p: nrm(lerp3(a.p, b.p, k)), h: mixHand(a.h || EASY, b.h, k) }); P.L = mx(P.L, q.L); P.R = mx(P.R, q.R);
    P.chest = lerp3(P.chest, [lerp(30, -9, h), 0, 0], k); P.head = lerp3(P.head, [lerp(6, -4, h), 0, 0], k); const b = (1 - h) * k; P.lift = -0.055 * b; P.hipL = [-20 * b, 4, 5]; P.hipR = [12 * b, -4, -5]; P.kneeL = 26 * b; P.kneeR = 14 * b; P.ankleL = -6 * b; P.ankleR = -26 * b; if (t < D3) P.ex = 'sure';
  }
  if (inn(t, M4, SHH - 0.1)) { const r = DUST.reduce((a, b) => a + bump(t, b - 0.02, b + 0.1, 0.07), 0); P.L = { ...P.L, w: add3(P.L.w, [0.05 * r, -0.05 * r, 0]) }; P.R = { ...P.R, w: add3(P.R.w, [-0.05 * r, 0.05 * r, 0]) }; }
  return P;
}

// ------------------------------------------------------------------ the owner of the theatre, and whose hand is that?
const poseD = { pos: at(0.92, 0.155, 0.2), yaw: -97, pitch: 90, roll: 0, lift: 0, chest: [0, 0, 2], head: [0, 62, 0], hipL: [2, 0, 12], hipR: [-10, 0, -7], kneeL: 5, kneeR: 22, ankleL: 40, ankleR: 34, L: { w: [0.36, 1.72, 0.06], f: [0.15, 1, 0.1], p: [0, 0, 1], h: SOFT }, R: { w: [-0.42, 1.12, 0.06], f: [-0.3, -0.9, 0.05], p: [0, 0, 1], h: SOFT }, ex: 'closed' };

// ------------------------------------------------------------------ six people who were nowhere near it
const FOLD = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.075, 0.99, 0.22], f: [-s * 0.8, -0.42, 0.25], p: [-s * 0.25, -0.1, -1], h: EASY }; };
function poseG(i, t) {
  const n = i + 1, pos = STEPS[i], yaw = -pos[0] * 11, id = K.idle(G[i], t), P = { pos, yaw, pitch: 0, roll: 0, lift: 0, chest: [1, id.sway, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: FOLD('L'), R: FOLD('R') }, q = t >= LC, x = t - C0;
  let hd = [3 + id.head[0] * 0.6, id.head[1] * 0.45, id.head[2] * 0.6], ex = ['calm', 'squint', 'bored', 'sly', 'squint', 'calm'][i];
  const g = gaze(pos, yaw, add3(STEPS[3], [0, 1.66, 0]), 1.66), a4 = q ? bump(x, 0.5 + 0.12 * i, 2.1 + 0.12 * i, 0.3) : ez(t, SWING + 0.12 + 0.05 * i, SWING + 0.46 + 0.05 * i); if (n !== 4) { hd = lerp3(hd, [clamp(g[0], -30, 30), clamp(g[1], -62, 62), 0], a4 * 0.92); if (a4 > 0.5) ex = 'squint'; }
  if (n === 2) { P.L = arm('hip', 'L'); P.R = arm('hang', 'R'); } if (n === 3) { P.L = arm('hang', 'L'); P.R = arm('hip', 'R'); }
  if (n === 4) { const up = q ? 1 : ez(t, SWING + 0.1, SWING + 0.4), s = q ? 0.55 + 0.45 * Math.sin(x * 2.2) : ez(t, SWING + 0.3, SWING + 0.55); P.L = { w: [0.17, 1.12, 0.3], f: [-0.5, 0.2, 0.8], p: [0, 1, 0], h: PAPER }; P.R = { w: lerp3([-0.14, 1.05, 0.3], [-0.2, 1.32, 0.31], up), f: [0.05, 1, 0.1], p: [0.35, 0, -1], h: GRIP }; FC.forEach((c, j) => { c.rotation.x = (j - 2) * 0.24 * s; }); hd = add3(hd, [q ? -2 : -3 * up, 0, 0]); ex = !q && t > SWING + 0.3 && t < WD('magic', 'number') + 0.1 ? 'shocked' : 'sly'; if (ex === 'shocked') ex = 'puzz'; }
  if (n === 5) { const w = q ? 0.012 * Math.sin(t * 21) * bump(x, 2.2, 4.2, 0.3) : 0; P.L = { w: [0.13, 1.14, 0.3], f: [-0.7, 0.2, 0.7], p: [-0.2, 0.75, -0.6], h: GRIP }; P.R = { w: [-0.02 + w, 1.17, 0.35], f: [0.5, -0.1, 0.85], p: [0.3, -0.7, -0.5], h: POINTY }; if (a4 < 0.4) hd = add3(hd, [10, 6, 0]); }
  if (n === 6) { P.L = { w: [0.27, 1.27, 0.34], f: [0.25, 0.25, 1], p: [0, 1, 0], h: SOFT }; P.R = arm('heart', 'R'); if (a4 < 0.4) hd = [6, 24, 0]; }
  P.head = hd; P.ex = ex; return P;
}

// ------------------------------------------------------------------ Holmes and Watson, front row
const UPY = 0.795, HS = [0, PIT, ROW0], WS = [-0.64, PIT, ROW0], ES = [-0.32, 0.6, 1.2], dn = (A, k = 0.36) => ({ ...A, w: [A.w[0], A.w[1] - k, A.w[2]] }), LAP = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.15, 0.6, 0.34], f: [-s * 0.2, -0.1, 1], p: [0, -1, 0.05], h: EASY }; }, REST = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.285, 0.665, 0.2], f: [0, -0.1, 1], p: [0, -1, 0], h: EASY }; };
const SIT = { yaw: 180, seat: SEATY, hipL: [-86, 5, 0], hipR: [-86, -5, 0], kneeL: 84, kneeR: 84, chest: [-3, 0, 0] }, toM = (p, h) => gaze(p, 180, [0, 1.35, 0.1], h), hsM = toM(HS, 1.3), wsM = toM(WS, 1.22), hsW = gaze(HS, 180, add3(WS, [0, 1.22, 0]), 1.3), hsC = gaze(HS, 180, ES, 1.3), wsC = gaze(WS, 180, ES, 1.22), wsH = gaze(WS, 180, add3(HS, [0, 1.3, 0]), 1.22);
const H0 = { pos: HS, ...SIT, L: REST('L'), R: REST('R') }, W0 = { pos: WS, ...SIT, L: LAP('L'), R: LAP('R') };
const D = K.duo([0, 0, 1.22], 0, { gap: 0.74, dist: 2.5, y: 1.58, ty: 1.42 }), act = K.pitch(D, { last: 'say', lastEx: 'sure' });
const HK = at(-0.22, 0, -0.98), EK = at(0.3, 1.52, 1.3), BOLT = at(0.42, 1.2, -1.36), hk = gaze(HK, 20, EK, 1.72), H2 = at(-0.42, 0, -0.62), E2 = at(-0.4, 2.2, 3.0), h2 = gaze(H2, 6, E2, 1.72), HE = [-0.5, 0, 1.12], WE = [0.47, 0, 1.22], hew = gaze(HE, 52, add3(WE, [0, 1.6, 0]), 1.72), hem = gaze(HE, 52, [0, 1.6, 0.06], 1.72);
const hH = acting({ ...H0 }, [
  [-9, { head: hsM, ex: 'flat' }],
  [CC, { head: hsM, ex: 'flat' }, { cut: true }], [T('tell') + 0.08, { head: hsM, R: dn(arm('open', 'R', { w: [-0.3, 1.24, 0.42] }), 0.4), ex: 'know' }, { d: 0.32 }], [TE('tell') - 0.1, { head: add3(hsM, [3, 0, 0]), R: dn(arm('open', 'R', { w: [-0.3, 1.2, 0.42] }), 0.4), ex: 'know' }],
  [R1, { head: hsM, ex: 'think' }, { cut: true }], [TE('windows') - 0.3, { head: [hsW[0], hsW[1] * 0.72, 0], ex: 'flat' }, { d: 0.34 }],
  [R2, { head: hsM, L: dn({ w: [0.06, 1.37, 0.235], f: [-0.3, 0.92, -0.15], p: [-0.2, 0, -1], h: FISTY }, 0.36), ex: 'think' }, { cut: true }], [TE('pint') - 0.42, { head: [hsW[0] + 5, hsW[1] * 0.66, 0], L: dn({ w: [0.06, 1.37, 0.235], f: [-0.3, 0.92, -0.15], p: [-0.2, 0, -1], h: FISTY }, 0.36), ex: 'tired' }, { d: 0.34 }],
  [R3, { head: hsM, ex: 'hard' }, { cut: true }], [TE('wood') - 0.36, { head: add3(hsC, [2, 0, 0]), ex: 'tired' }, { d: 0.3 }],
  [N0, { head: hsM, ex: 'hard' }, { cut: true }],
  [K1, { pos: HK, yaw: 20, seat: UPY, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, chest: [2, 0, 0], head: [6, 62, 0], L: pointAt('L', toLocal(HK, 20, add3(BOLT, [-0.06, 0.03, 0.06])), 0.5), R: arm('back', 'R'), ex: 'think' }, { cut: true }], [WD('inside', 'inside') - 0.1, { pos: HK, yaw: 20, seat: UPY, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, chest: [1, 0, 0], head: hk, L: pointAt('L', toLocal(HK, 20, add3(BOLT, [-0.06, 0.03, 0.06])), 0.5), R: arm('back', 'R'), ex: 'know' }, { d: 0.3 }],
  [K2, { pos: H2, yaw: 6, seat: UPY, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, chest: [1, 0, 0], head: [20, 20, 0], L: arm('back', 'L'), R: arm('back', 'R'), ex: 'hard' }, { cut: true }], [T('sowho') + 0.02, { pos: H2, yaw: 6, seat: UPY, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, chest: [1, 0, 0], head: h2, L: arm('back', 'L'), R: arm('back', 'R'), ex: 'hard' }, { d: 0.4 }],
  ...act.H.map(([t, P, o]) => [t, { seat: UPY, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, chest: [1, 0, 0], ...P }, o]),
  [T('def') - 0.06, { ...D.H, seat: UPY, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, chest: [1, 0, 0], head: gaze(D.H.pos, D.H.yaw, add3(D.W.pos, [0, 1.6, 0]), 1.72), L: arm('back', 'L'), R: arm('back', 'R'), ex: 'flat' }, { d: 0.26 }], [WD('def', 'watson') - 0.08, { ...D.H, seat: UPY, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, chest: [1, 0, 0], head: add3(gaze(D.H.pos, D.H.yaw, D.eye, 1.72), [0, 0, 4]), L: arm('back', 'L'), R: arm('back', 'R'), ex: 'proud' }, { d: 0.26 }],
  [E0, { pos: HE, yaw: 52, seat: UPY, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, chest: [1, 0, 0], head: hew, L: arm('back', 'L'), R: arm('back', 'R'), ex: 'flat' }, { cut: true }], [WD('how', 'be') - 0.1, { pos: HE, yaw: 52, seat: UPY, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, chest: [1, 0, 0], head: [hem[0], clamp(hem[1], -70, 70), 0], L: arm('back', 'L'), R: arm('back', 'R'), ex: 'know' }, { d: 0.4 }],
]);
const UP = { seat: UPY, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 0, kneeR: 0, chest: [1, 0, 0] }, wsN = gaze(WS, 180, add3(STEPS[3], [0, 1.6, 0]), 1.6), wew = gaze(WE, -64, add3(HE, [0, 1.72, 0]), 1.6);
const wH = acting({ ...W0 }, [
  [-9, { head: wsM, ex: 'puzz' }],
  [CB, { head: wsM, ex: 'puzz' }, { cut: true }], [T('mime') + 0.5, { head: [wsH[0], wsH[1] * 0.7, 0], ex: 'flat_' }, { d: 0.34 }], [WD('mime', 'mime') - 0.12, { head: [wsH[0] + 3, wsH[1] * 0.7, 3], ex: 'sorry' }, { d: 0.26 }],
  [R1, { head: wsM, chest: [6, 0, 0], ex: 'puzz' }, { cut: true }], [T('windows') + 0.06, { head: [wsH[0], wsH[1] * 0.55, 0], chest: [7, 0, 0], R: dn(arm('up', 'R', { w: [-0.16, 1.3, 0.34] }), 0.36), ex: 'eager' }, { d: 0.26 }], [WD('windows', 'windows') - 0.04, { head: wsM, chest: [7, 0, 0], R: dn({ w: [-0.2, 1.44, 0.36], f: [0, 1, 0.1], p: [0, 0, 1], h: PAPER }, 0.36), ex: 'eager' }, { d: 0.22 }],
  [R2, { head: wsM, chest: [10, 0, 0], ex: 'puzz' }, { cut: true }], [WD('pint', 'pulling') - 0.06, { head: wsM, chest: [10, 0, 0], R: dn({ w: [-0.12, 1.42, 0.36], f: [0.1, -0.05, 1], p: [1, 0, 0], h: FIST }, 0.3), ex: 'eager' }, { d: 0.24 }], [WD('pint', 'pint') - 0.08, { head: [wsH[0], wsH[1] * 0.6, 0], chest: [10, 0, 0], R: dn({ w: [-0.12, 1.16, 0.36], f: [0.1, -0.15, 1], p: [1, 0, 0], h: FIST }, 0.3), ex: 'eager' }, { d: 0.26 }],
  [R3, { head: wsM, chest: [12, 0, 0], ex: 'puzz' }, { cut: true }], [T('wood') + 0.2, { head: [wsH[0], wsH[1] * 0.6, 0], chest: [12, 0, 0], ex: 'eager' }, { d: 0.3 }], [WD('wood', 'chopping') + 0.04, { head: wsM, chest: [15, 0, 0], R: dn({ w: [-0.12, 1.1, 0.38], f: [0.4, -0.2, 1], p: [0.95, 0.1, -0.2], h: PAPER }, 0.3), ex: 'eager' }, { d: 0.2 }],
  // up he gets
  [N0, { head: wsM, chest: [8, 0, 0], ex: 'puzz' }, { cut: true }], [T('magic') + 0.36, { ...UP, chest: [6, 0, 0], pos: add3(WS, [0, 0, -0.3]), head: wsM, L: arm('up', 'L', { w: [0.16, 1.42, 0.3] }), R: arm('hang', 'R'), ex: 'jolt' }, { d: 0.46 }], [N1 - 0.2, { ...UP, chest: [6, 0, 0], pos: add3(WS, [0, 0, -0.3]), head: wsN, L: arm('up', 'L', { w: [0.16, 1.44, 0.3] }), R: arm('hang', 'R'), ex: 'eager' }, { d: 0.24 }],
  ...act.W.map(([t, P, o]) => [t, { ...UP, ...P }, o]),
  [E0, { ...UP, pos: WE, yaw: -64, head: wew, L: arm('hang', 'L'), R: arm('open', 'R', { w: [-0.22, 1.16, 0.32] }), ex: 'puzz' }, { cut: true }], [WD('how', 'so') - 0.05, { ...UP, pos: WE, yaw: -64, head: add3(wew, [2, 0, 5]), L: arm('hang', 'L'), R: arm('open', 'R', { w: [-0.24, 1.2, 0.32] }), ex: 'puzz' }, { d: 0.3 }],
]);

// ------------------------------------------------------------------ pose(t)
const lined = (t) => inn(t, N1, K1) || inn(t, LC, CTA0);
function pose(t0) {
  const t = U(t0), h = hH(t), w = wH(t); if (w.ex === 'flat_') w.ex = 'bored'; K.play(HO, t, h); K.play(WA, t, w); const m = poseM(t0); K.play(MI, t, m, { mute: true, stare: t < CB || inn(t, SHH - 0.2, N0) || lined(t) || t >= E0 }); K.play(DE, t, poseD, { still: true, mute: true });
  const room = inn(t, K1, LC), stalls = inn(t, CB, M1) || inn(t, R1, D1) || inn(t, R2, D2) || inn(t, R3, D3) || inn(t, N0, N1), stage = inn(t, CTA0, TAIL);
  HO.root.visible = room || stalls || stage; WA.root.visible = stalls || stage; MI.root.visible = !room && !inn(t, N0, N1); DE.root.visible = room; G.forEach((g, i) => { g.root.visible = lined(t); if (g.root.visible) K.play(g, t, poseG(i, t), { mute: true }); });
  // what he has drawn so far
  const vis = !room && !stalls && t >= M1 && !(t >= E0 && t < TAIL), k = !vis ? 0 : t >= CTA0 ? 0.55 : inn(t, N1, K1) ? 0.55 : 1, rk = vis ? k : 0; W_.setRoom(t >= CTA0 || lined(t) ? 1 : ez(t, T('room') - 0.02, T('room') + 0.95), rk); W_.setDoor(t < D2 ? 0 : t < M3 ? ez(t, T('locked') + 0.02, SHOT - 0.05) : 1, inn(t, D2, K1) ? rk * (t > M3 ? 0.55 : 1) : t >= LC ? rk * 0.7 : 0); W_.setBolt(t < D2 ? 0 : t < M3 ? ez(t, T('locked') + 0.22, SHOT) : 1, inn(t, D2, K1) ? rk : t >= LC ? rk : 0, 1.67 - 0.34 * (t < M3 ? pullAt(t) : 1));
  const mk = inn(t, D3, M4 + 0.5) ? 1 - ez(t, M4 + 0.02, M4 + 0.42) : 0; W_.setMallet(ez(t, D3 + 0.02, T('murder') + 0.42), mk); if (mk > 0) { const q = two(highAt(Math.min(t, M4))), p = toWorld(PB, 8, add3(q.g, q.d, -0.12)); W_.MA.position.set(...p); W_.MA.rotation.set(0, 0, 0); W_.MA.rotation.order = 'YXZ'; W_.MA.rotation.y = 8 * D2R; W_.MA.rotation.x = q.a; }
  W_.setBody(inn(t, D3, N0) ? ez(t, MUR + 0.03, MUR + 0.6) : 1, inn(t, D3, K1) || inn(t, LC, CTA0) ? rk : 0); W_.body.g.position.set(-0.02, 0.014, 0.2);
  // the light
  const four = STEPS[3], sw = inn(t, N1, K1) ? ez(t, SWING, SWING + 0.4) : 0, sx = lerp(P0[0], four[0] - 0.24, sw), sz = lerp(P0[2], four[2] - 0.7, sw), full = stage ? (t >= E0 ? 1 : 0.62) : inn(t, LC, CTA0) ? 0.3 : 1; SPOT.set(room ? 0 : 2.5 * full, inn(t, M3, N0) ? 0 : sx, inn(t, M3, N0) ? -0.12 : sz, room ? 0 : stalls && !inn(t, CC, M1) ? 0 : 0.13 * full);
}

// ------------------------------------------------------------------ the camera
const A = look(EA, [0, 1.2, 0], 42, 0.1), SS = look(ES, [-0.32, 0.13, ROW0], 44, 0.3), OV = look([0.44, 1.95, -1.3], [-0.3, 0.3, ROW0], 45, 0.14, { focus: 4.9 }), SM = look(EM, [0, 1.15, 0], 42, 0.06), SD = look(ED, [0.06, 1.13, 0], 42, 0.06), SN = look([-0.05, 1.7, 5.5], [0, 1.62, -0.8], 36, 0.02), SL = look([0, 1.7, 5.4], [0, 1.62, -0.8], 36, 0.02), SW = look([-0.4, 0.95, 1.1], [-0.42, 0.42, ROW0 - 0.2], 46, 0.3), S1 = look(EK, at(0.16, 1.36, -1.1), 40, 0.3), S2 = look(E2, at(0.0, 0.56, -0.7), 48, 0.05), SE = look([0, 1.46, 3.62], [0, 1.27, 0], 42, 0.12, { focus: 3.5 });
const shots = [
  [0, A, nudge(A, 0.05)], [CB, SS, nudge(SS, 0.04)], [CC, OV, nudge(OV, 0.04)], [M1, SM, nudge(SM, 0.05)], [R1, SS, nudge(SS, 0.04)], [D1, SM, nudge(SM, 0.08)], [R2, SS, nudge(SS, 0.04)], [D2, SM, nudge(SM, 0.08)], [R3, SS, nudge(SS, 0.04)], [D3, SD, nudge(SD, 0.09)], [N0, SW, nudge(SW, 0.03)], [N1, SN, nudge(SN, 0.06)],
  [K1, S1, nudge(S1, 0.06)], [K2, S2, nudge(S2, 0.1)], [LC, SL, nudge(SL, 0.06)], [CTA0, D.cam, nudge(D.cam, 0.05)], [E0, SE, nudge(SE, 0.06)], [TAIL, A, A],
];
function light(t, cs, prac) {
  const u = U(t);
  if (inn(u, K1, LC)) { prac.put(at(-0.75, 1.55, -0.8), '#ffc68a', 1.5, 3.6, 1.5); prac.put(at(0.5, 2.45, 1.2), '#ffd9ac', 1.5, 4.4, 1.4); prac.put(at(-0.4, 2.3, 1.9), '#c8d4ff', 0.5, 4, 1.5); return; }
  if (inn(u, CB, M1) || inn(u, R1, D1) || inn(u, R2, D2) || inn(u, R3, D3) || inn(u, N0, N1)) { prac.put([-0.1, 1.5, 1.7], '#dfe6ff', 1.5, 3.6, 1.4); prac.put([-1.5, 0.9, 3.1], '#ff9a5a', 0.5, 2.4, 1.6); prac.put([0.9, 0.9, 4.2], '#ff9a5a', 0.6, 2.4, 1.6); return; }
  if (lined(u)) prac.put([0, 1.95, -2.62], '#c8d4ff', 0.16, 0.9, 1.2); else prac.put([0, 3.4, -2.3], '#ff7a5a', 0.55, 3.4, 1.4); prac.put([0.2, 0.5, 1.0], '#e8ecff', 0.35, 2.2, 1.6);
  if (lined(u)) { const n4 = inn(u, N1, K1) ? ez(u, SWING, SWING + 0.4) : 0; STEPS.forEach((p, i) => { const k = i === 3 && n4 > 0.5 ? 0.5 : 0.95 - 0.5 * n4; prac.put([p[0] * 0.8, p[1] + 2.1, p[2] + 0.85], '#ffe0ba', k, 1.9, 1.5); }); }
  if (inn(u, CTA0, TAIL)) { prac.put([-0.9, 2.3, 2.7], '#ffe4c4', 1.1, 4, 1.5); prac.put([1.2, 2.2, 2.3], '#ffd2a2', 0.7, 3.6, 1.5); }
}

// ------------------------------------------------------------------ what is he telling you? A card for each of the three
const CARDS = [[M1, R1, 'ask', '1'], [R1, D1, 'no', 'Clean windows'], [D1, M2 + 0.25, 'yes', 'A room'], [M2 + 0.25, R2, 'ask', '2'], [R2, D2, 'no', 'A pint'], [D2, M3 + 0.12, 'yes', 'A locked door'], [M3 + 0.12, R3, 'ask', '3'], [R3, D3, 'no', 'Firewood'], [D3, M4 + 0.55, 'yes', 'A murder']], BW = 700, BH = 236, CY = 0.108;
const cardAt = (t) => CARDS.find(([a, b]) => t >= a && t < b);
function overlay(t, X) {
  const c = cardAt(t); if (!c) return; const { g, S, W, H, font, serif, rr, shadow, noShadow, GOLD, BONE, BLOOD, fadeIn } = X, [a, b, kind, txt] = c, first = kind === 'ask', k = (first ? fadeIn(t, a + 0.04, 0.3) : 1) * (kind === 'yes' && b === M4 + 0.55 ? 1 - ez(t, b - 0.2, b) : 1), u = kind === 'yes' ? ez(t, a + 0.16, a + 0.46) : 1, sx = kind === 'yes' ? Math.max(0.03, Math.abs(Math.cos(Math.PI * u))) : 1, face = kind === 'yes' && u <= 0.5 ? 'back' : kind; g.save(); g.globalAlpha = k; g.translate(W / 2, H * CY + (1 - k) * 14 * S); g.scale(sx, 1);
  shadow(26, 7, 0.65); g.fillStyle = face === 'no' ? '#ece5d6' : '#11141c'; rr(-BW / 2 * S, -BH / 2 * S, BW * S, BH * S, 16 * S); g.fill(); noShadow(); g.lineWidth = 3 * S; g.strokeStyle = face === 'no' ? 'rgba(20,22,28,0.55)' : GOLD; rr((-BW / 2 + 8) * S, (-BH / 2 + 8) * S, (BW - 16) * S, (BH - 16) * S, 10 * S); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle';
  if (face !== 'back') {
    g.font = font(700, 32); g.letterSpacing = `${8 * S}px`; g.fillStyle = face === 'no' ? '#a3202c' : GOLD; g.fillText(face === 'ask' ? 'WHAT IS THIS' : face === 'no' ? 'WATSON SAYS' : 'HOLMES SAYS', 4 * S, (-BH / 2 + 46) * S); g.letterSpacing = '0px'; let px = face === 'ask' ? 128 : 112; const s = face === 'ask' ? '?' : txt; g.font = serif(px); const m = g.measureText(s).width; if (m > (BW - 80) * S) { px *= (BW - 80) * S / m; g.font = serif(px); } g.fillStyle = face === 'no' ? '#14161c' : face === 'ask' ? GOLD : BONE; g.fillText(s, 0, 28 * S);
    if (face === 'no') { const q = ez(t, b - 0.36, b - 0.12), w = Math.min(m, (BW - 80) * S) + 40 * S; if (q > 0) { g.strokeStyle = BLOOD; g.lineWidth = 11 * S; g.lineCap = 'round'; g.beginPath(); g.moveTo(-w / 2, 44 * S); g.lineTo(-w / 2 + w * q, (44 - 26 * q) * S); g.stroke(); } }
  } g.restore();
}

await K.finish({
  pose, shots, light, overlay, tail: TAIL, movers: [W_.MA], jumps: [], rim: [[0.4, 0.75, -0.6], '#cdd8ff', 0.85],
  grade: (t, G0) => ({ expo: G0.expo * 1.04, con: 1.16, sat: 0.84 }), noFace: (c) => c === DE,
  hot: /^(one|person|mime|happened|windows|room|pint|locking|chopping|wood|murder|locked|magician|four|inside|window|way|killed|killer|sherlock|watson|sure)$/,
  hooks: [[-1, CB - 0.02, ['What is he', 'telling you?'], '#e6b65c', 'telling', 0.066, 98]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'DIVA', 'STAGEHAND', 'MAGICIAN', 'CRITIC', 'LEADING MAN'][i], at: i % 3 === 1 ? [i === 1 ? 0.08 : -0.08, 0.43, 0.22] : [0, 0.2, 0.22] })),
  numbers: [[N1, K1, { delay: 0.1, step: 0.06, r: 40 }], [LC, CTA0, { delay: -2, r: 40 }]], count: [C0, C1],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was the ', roll: ['magician', 'butler', 'critic', 'diva', 'stagehand'], step: 0.34, px: 56 }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.24 },
  rects: (t, { W, H, S }) => (cardAt(t) ? [['card', [W / 2 - BW / 2 * S, H * CY - BH / 2 * S, W / 2 + BW / 2 * S, H * CY + BH / 2 * S]]] : []),
  thumb: { t: SHH + 0.5, cam: look([0.42, 1.5, 3.0], [0.0, 1.22, -0.2], 42, 0.1), words: [['Read the mime.', 0.105, 130, '#e6b65c'], ['Who did it?', 0.88, 158, '#f4ecdc']] },
  cues: { CB, CC, M1, R1, D1, M2, R2, D2, M3, R3, D3, M4, N0, N1, K1, K2, Q0, LC, CTA0, E0, TAIL, C0, PULL, SHOT, CHOP, MUR, DUST, SHH, SWING },
});
void [THREE, toon, ease, spring, sub3, nrm, wpos, headOf, BOX, RM, add, pearls, EASY];
