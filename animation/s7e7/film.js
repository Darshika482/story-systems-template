// THE ONLY WITNESS, case 7: THE DEAD MAN. A painter is dead at his easel, and the paint is still wet on the man who did it.
// The game: two or five. Twins, one eyepatch each, on opposite sides, and a portrait that fits number two exactly. The painter had his back to
// the door and a mirror in front of him, so he painted the man behind him the wrong way round. The film never says so and never points: the
// mirror only hangs there, next to the easel, with everybody in it; and one short winter in Arles, where another painter did the same thing.
import { boot, THREE, toon, clamp, lerp, ez, ease, spring, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, toWorld, gaze, look, nudge, arm, pointAt, acting, bare, gloves, EASY, PAPER, SOFT, GRIP, POINTY, FISTY } from '../witness/engine.js';
import { MZ, EASEL, STOOL, SEAT, DAIS, add, group, killerC, picture, buildStudio, buildGallery, buildArles, eyepatch, tufts, dressVincent, beret, brush, smear } from './lib/studio.js';
import { slick, handlebar, waves, buildDagger } from '../s7e2/lib/club.js';
import { dressLady, pearls } from '../s7e1/lib/hall.js';

const K = await boot({ preset: { sunI: 1.5, hemiI: 0.36, fogN: 9, fogF: 40 } });
const { T, TE, WD, DUR, scene } = K;

// ------------------------------------------------------------------ three places: the studio, the gallery downstairs, and Arles
const GX = 40, AX = -40, gl = (x, y, z) => [GX + x, y, z], ar = (x, y, z) => [AX + x, y, z];
const ST = buildStudio(scene), GA = buildGallery(scene, [GX, 0, 0]), AR = buildArles(scene, [AX, 0, 0]);
const PW = 0.5, PH = 0.625, PIC = picture(scene, killerC(), PW, PH), CH = group(scene); PIC.rotation.order = 'YXZ';
for (const s of [-1, 1]) add(CH, new THREE.CylinderGeometry(0.004, 0.004, 1.2, 8), toon('#a67c34'), [s * PW * 0.4, PH / 2 + 0.6, -0.012]);

// ------------------------------------------------------------------ the people. Three of them twice: once in the room, once in the mirror
const HO = K.holmes(), WA = K.watson(), HR = K.holmes(), WR = K.watson();
const painter = () => { const c = K.person({ name: 'painter', h: 0.98, belly: 0.94, skin: '#d8b49a', hair: '#77736c', hairStyle: 'short', style: 'shirt', top: '#76838a', pants: '#76838a', browColor: '#a8a296', years: { age: 1.2, lines: true } }); bare(c, '#d8b49a', 1.16); brush(c.parts.armR.hand); smear(c.parts.armR.hand); waves(c, '#8b867d'); { const q = group(c.parts.headJ, [0, 0.095, 0]); q.rotation.x = -0.72; beret({ parts: { headJ: group(q, [0, -0.095, 0]) } }, '#2b3650'); } buildDagger(c.parts.chest, [-0.035, 0.36, -0.118], [-1.35, 0, -0.1]); return c; };
const PA = painter(), PR = painter(); for (const c of [HR, WR, PR]) ST.REF.add(c.root); HR.seed = HO.seed; WR.seed = WA.seed; PR.seed = PA.seed;
const TWIN = (name) => ({ name, h: 1.02, belly: 0.94, skin: '#dba987', hair: '#1a1614', hairStyle: 'short', style: 'suit', suit: { lapel: '#101117', square: false }, top: '#191a22', pants: '#15161c', tie: '#a01e28', browColor: '#1a1614', years: { age: 0.95, lines: true } });
const G = [
  { name: 'butler', h: 1.06, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } },
  TWIN('twin'),
  { name: 'model', h: 0.97, skin: '#e9c3a8', hair: '#5a2a18', hairStyle: 'long', top: '#16423b', lipstick: true, browColor: '#4a2414', years: { age: 0.55 } },
  { name: 'dealer', h: 0.98, belly: 1.2, skin: '#dfb193', hair: '#8f8a82', hairStyle: 'bald', style: 'suit', suit: { lapel: '#2c2a22', vest: '#7a6234', chain: true }, top: '#39372c', pants: '#24221c', tie: '#22303c', glasses: true, browColor: '#7a756c', years: { age: 1.2, lines: true } },
  TWIN('brother'),
  { name: 'rival', h: 1.0, belly: 0.9, skin: '#d2a282', hair: '#3a2a1e', hairStyle: 'short', style: 'shirt', top: '#4a5a6c', pants: '#24272e', browColor: '#3a2a1e', years: { age: 0.95, stubble: 0.9 } },
].map((o) => K.person(o));
for (const c of [G[1], G[4]]) { slick(c, '#1a1614'); handlebar(c, '#1a1614'); bare(c, '#dba987', 1.16); } eyepatch(G[1], -1); eyepatch(G[4], 1);
gloves(G[0], '#ece6da', 1.14); dressLady(G[2], '#16423b'); pearls(G[2], '#c79a4a'); bare(G[2], '#e9c3a8', 1.1); bare(G[3], '#dfb193', 1.16); beret(G[5], '#7a1c22'); bare(G[5], '#d2a282', 1.18);
const VI = K.person({ name: 'vincent', h: 0.99, belly: 0.92, skin: '#e6b084', hair: '#b8521c', hairStyle: 'short', style: 'coat', coat: '#4a8a4e', top: '#e9dfc4', pants: '#3a3a44', browColor: '#8a3c10', years: { age: 0.95, lines: true } }); dressVincent(VI); bare(VI, '#e6b084', 1.14);

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, K1 = cut('kind'), P1 = cut('patch'), N1 = WD('patch', 'number') - 0.12, B1 = cut('brother'), S1 = cut('same'), V1 = cut('ear'), W1 = cut('wrongear'), H1 = cut('saw'), Q0 = cut('twofive'), LC = TE('twofive') + 0.16, C0 = LC + 0.06, C1 = C0 + 5, CTA0 = cut('comment', 0.13), E0 = cut('know'), TAIL = TE('know') + 0.22, TURN = WD('brother', 'brother') - 0.02, LOOK = WD('same', 'look') - 0.05;
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b;

// ------------------------------------------------------------------ the picture: on the easel, in Watson's hands, on the gallery wall
const EP = { p: [EASEL.pos[0], EASEL.y, EASEL.pos[2]], r: [-0.09, EASEL.yaw] }, HELD1 = { p: gl(0.17, 1.37, 2.12), r: [-0.04, -0.06] }, HELD2 = { p: gl(0.2, 1.2, 0.3), r: [-0.05, -0.05] }, HUNG = { p: gl(0, 2.09, -0.95), r: [0.1, 0], k: 1.18 };
const picAt = (t) => (inn(t, P1, N1) ? HELD1 : inn(t, S1, V1) ? HELD2 : inn(t, Q0, CTA0) ? HUNG : EP);
const dirL = (yaw, d) => toLocal([0, 0, 0], yaw, d);
function hold(pos, yaw, q, sd, dy = -0.05) {                                     // a hand round the edge of it
  const s = sd === 'R' ? -1 : 1, c = Math.cos(q.r[1]), n = Math.sin(q.r[1]), right = [c, 0, -n], nor = [n, 0, c]; return { w: toLocal(pos, yaw, add3(add3(add3(q.p, right, s * (PW / 2 + 0.028)), nor, -0.115), [0, dy, 0])), f: nrm(dirL(yaw, add3(nor, right, -s * 0.12))), p: nrm(dirL(yaw, right.map((v) => -s * v))), h: GRIP, pole: [s * 1.1, -0.9, -0.2] };
}

// ------------------------------------------------------------------ the painter, who has stopped
const poseD = { pos: STOOL, yaw: 172, pitch: 0, roll: 0, lift: 0, seat: SEAT, pelvis: [16, 0, 0], chest: [38, 0, -5], neck: [14, 0, 0], head: [30, -10, 8], hipL: [-92, 8, 0], hipR: [-88, -10, 0], kneeL: 82, kneeR: 74, L: { w: [0.2, 0.5, 0.46], f: [-0.1, -1, 0.1], p: [-1, 0, 0], h: SOFT }, R: { w: [-0.3, 0.36, 0.34], f: [-0.05, -1, 0.1], p: [1, 0, 0.1], h: GRIP }, ex: 'closed' };

// ------------------------------------------------------------------ Holmes and Watson
const HA = [0.0, 0, 1.95], WA0 = [0.72, 0, 1.95], HK = [-0.3, 0, 0.62], WK = [0.46, 0, 0.72], EYEK = [0.28, 1.5, -1.72], pic = add3(EP.p, [0, 0.05, 0]), toPic = (p, yaw, h) => gaze(p, yaw, pic, h);
const WP = gl(-0.29, 0, 1.92), WS = gl(0.26, 0, -0.06), EP1 = gl(0, 1.55, 4.35), ES1 = gl(0, 1.5, 2.95), TW2 = gl(-0.31, 0, 0);
const HW = [-0.36, 0, 0.3], WW = [0.4, 0, 0.36], EW = [0.2, 1.58, 2.05], EH = [-0.02, 1.62, 1.95], HE = [-0.24, 0, 0.2], WE = [0.09, 0, 1.3], EE = [0.0, 1.55, -1.25];
const D = K.duo([0, 0, -0.42], 0, { gap: 0.62, dist: 2.42, y: 1.56, ty: 1.42 }), act = K.pitch(D, { last: 'bet', lastEx: 'eager' });
const BACK = { L: arm('back', 'L'), R: arm('back', 'R') }, hang = { L: arm('hang', 'L'), R: arm('hang', 'R') };
const EAR = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.187, 1.505, 0.085], f: [-s * 0.5, 0.8, -0.36], p: [-s, -0.4, 0], h: POINTY, pole: [s * 1.2, -0.7, -0.1] }; };
const hH = acting({ pos: HA, yaw: 180, ...BACK }, [
  [-9, { head: toPic(HA, 180, 1.72), ex: 'flat' }],
  [K1, { pos: HK, yaw: 178, head: toPic(HK, 178, 1.72), ex: 'flat' }, { cut: true }], [T('kind') + 0.16, { pos: HK, yaw: 178, head: add3(gaze(HK, 178, EYEK, 1.72), [3, 0, 4]), ex: 'know' }, { d: 0.3 }],
  [W1, { pos: HW, yaw: 30, head: gaze(HW, 30, add3(WW, [0, 1.58, 0]), 1.72), ex: 'flat' }, { cut: true }],
  [H1, { pos: HW, yaw: 12, head: gaze(HW, 12, add3(WW, [0, 1.58, 0]), 1.72).map((v, i) => (i === 1 ? v * 0.6 : v)), ex: 'flat' }, { cut: true }], [T('saw') + 0.12, { pos: HW, yaw: 12, head: gaze(HW, 12, EH, 1.72), ex: 'hard' }, { d: 0.32 }], [WD('saw', 'saw') + 0.02, { pos: HW, yaw: 12, head: add3(gaze(HW, 12, EH, 1.72), [2, 0, 4]), ex: 'know' }, { d: 0.26 }],
  ...act.H,
  [E0, { pos: HE, yaw: 196, chest: [9, 0, 0], head: gaze(HE, 196, pic, 1.68), ex: 'think' }, { cut: true }], [WD('know', 'know') - 0.05, { pos: HE, yaw: 196, chest: [9, 0, 0], head: add3(gaze(HE, 196, EE, 1.68), [0, 0, 5]), ex: 'deducing' }, { d: 0.4 }],
]);
const wH = acting({ pos: WA0, yaw: 184, ...hang }, [
  [-9, { head: toPic(WA0, 184, 1.6), ex: 'sorry' }], [WD('painted', 'painted') - 0.05, { head: toPic(WA0, 184, 1.6), R: pointAt('R', toLocal(WA0, 184, pic), 0.5), ex: 'puzz' }, { d: 0.34 }], [WD('painted', 'killer') + 0.1, { head: toPic(WA0, 184, 1.6), R: pointAt('R', toLocal(WA0, 184, pic), 0.54), ex: 'jolt' }, { d: 0.26 }],
  [K1, { pos: WK, yaw: 186, head: toPic(WK, 186, 1.6), ex: 'sorry' }, { cut: true }], [T('kind') + 0.4, { pos: WK, yaw: 186, head: gaze(WK, 186, add3(HK, [0, 1.7, 0]), 1.6), ex: 'puzz' }, { d: 0.34 }],
  [P1, { pos: WP, yaw: 8, head: gaze(WP, 8, HELD1.p, 1.6), L: hold(WP, 8, HELD1, 'L'), R: hold(WP, 8, HELD1, 'R', 0.02), ex: 'eager' }, { cut: true }], [WD('patch', 'eyepatch') - 0.12, { pos: WP, yaw: 8, head: gaze(WP, 8, EP1, 1.6), L: hold(WP, 8, HELD1, 'L'), R: hold(WP, 8, HELD1, 'R', 0.02), ex: 'eager' }, { d: 0.3 }],
  [S1, { pos: WS, yaw: -6, head: gaze(WS, -6, add3(TW2, [0, 1.64, 0.05]), 1.6), L: hold(WS, -6, HELD2, 'L'), R: hold(WS, -6, HELD2, 'R'), ex: 'puzz' }, { cut: true }], [LOOK - 0.12, { pos: WS, yaw: -6, head: gaze(WS, -6, ES1, 1.6), L: hold(WS, -6, HELD2, 'L'), R: hold(WS, -6, HELD2, 'R'), ex: 'eager' }, { d: 0.28 }],
  [W1, { pos: WW, yaw: -10, head: add3(gaze(WW, -10, EW, 1.6), [3, 0, 0]), ...hang, ex: 'puzz' }, { cut: true }], [T('wrongear') + 0.02, { pos: WW, yaw: -10, head: add3(gaze(WW, -10, EW, 1.6), [3, 0, -4]), L: EAR('L'), ex: 'puzz' }, { d: 0.32 }], [WD('wrongear', 'the') - 0.02, { pos: WW, yaw: -10, head: add3(gaze(WW, -10, EW, 1.6), [2, -15, 5]), L: EAR('L'), ex: 'puzz' }, { d: 0.34 }],
  [H1, { pos: [0.85, 0, 0.75], yaw: -30, head: [0, -20, 0], ex: 'puzz' }, { cut: true }],
  ...act.W,
  [E0, { pos: WE, yaw: 188, head: gaze(WE, 188, add3(HE, [0, 1.7, 0]), 1.6), ex: 'puzz' }, { cut: true }],
]);

// ------------------------------------------------------------------ six people who knew him
const GP = [gl(-0.74, DAIS, -1.75), gl(0, DAIS, -1.75), gl(0.74, DAIS, -1.75), gl(-0.68, 0, -0.78), gl(0, 0, -0.78), gl(0.68, 0, -0.78)], GQ = [gl(-0.93, DAIS, -1.75), gl(-0.21, DAIS, -1.75), gl(0.55, DAIS, -1.75), gl(-0.48, 0, -0.78), gl(0.14, 0, -0.78), gl(0.76, 0, -0.78)], EN = gl(0, 2.1, 4.3), EB = gl(0.34, 1.86, 1.12), EL = gl(0, 1.5, 2.95), TL2 = gl(-0.37, 0, 0), TL5 = gl(0.37, 0, 0);
const FOLD = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.075, 0.99, 0.22], f: [-s * 0.8, -0.42, 0.25], p: [-s * 0.25, -0.1, -1], h: EASY }; };
function poseG(i, t) {
  const n = i + 1, tw = n === 2 || n === 5, line = inn(t, Q0, CTA0), side = inn(t, S1, V1), pos = line && tw ? (n === 2 ? TL2 : TL5) : side && n === 2 ? TW2 : inn(t, N1, B1) ? GQ[i] : GP[i], yaw = line && tw ? (n === 2 ? 5 : -5) : side && n === 2 ? 4 : -(pos[0] - GX) * 9, id = K.idle(G[i], t, tw ? 0.4 : 1);
  const P = { pos, yaw, pitch: 0, roll: 0, lift: 0, chest: [1, id.sway, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: FOLD('L'), R: FOLD('R') }, cam = line ? EL : side ? ES1 : t >= B1 ? EB : EN; let hd = add3(gaze(pos, yaw, cam, 1.64), [id.head[0] * 0.5, id.head[1] * 0.4, id.head[2] * 0.5]), ex = ['bored', 'calm', 'calm', 'squint', 'calm', 'sly'][i];
  if (inn(t, N1, B1) && n !== 2 && n !== 5) { const g = gaze(pos, yaw, add3(GQ[1], [0, 1.64, 0]), 1.64); hd = lerp3(hd, [clamp(g[0], -26, 26), clamp(g[1], -60, 60), 0], ez(t, N1 + 0.14 + 0.05 * i, N1 + 0.5 + 0.05 * i)); ex = ['bored', '', 'jolt', 'squint', '', 'sly'][i]; }
  if (n === 2) { P.L = arm('hang', 'L'); P.R = arm('hang', 'R'); if (inn(t, N1, B1)) { ex = t > N1 + 0.45 ? 'jolt' : 'calm'; } if (inn(t, B1, S1)) { const g = gaze(pos, yaw, add3(GP[4], [0, 1.7, 0]), 1.64), k = bump(t, T('brother') + 0.12, S1 + 1, 0.3); hd = lerp3(hd, [clamp(g[0], -30, 34), 0, 0], k * 0.8); ex = 'squint'; P.R = arm('open', 'R', { w: [-0.3, 1.16, 0.3] }); } if (side) { ex = 'bored'; } if (line) { P.L = FOLD('L'); P.R = FOLD('R'); ex = 'squint'; } }
  if (n === 5) { P.L = arm('back', 'L'); P.R = arm('back', 'R'); if (t < S1) { const k = ez(t, TURN, TURN + 0.5), away = [2, 62, 0]; hd = lerp3(away, add3(gaze(pos, yaw, EB, 1.64), [0, 0, 3 * k]), k); ex = k > 0.6 ? 'sly' : 'calm'; } if (line) { P.L = FOLD('L'); P.R = FOLD('R'); ex = 'sly'; } }
  if (n === 3) { P.L = arm('hip', 'L'); P.R = arm('hang', 'R'); } if (n === 4) { P.L = arm('lapel', 'L'); P.R = arm('lapel', 'R'); } if (n === 6) { P.L = arm('elbow', 'L'); P.R = arm('chin', 'R'); }
  P.head = hd; P.ex = ex; return P;
}

// ------------------------------------------------------------------ Vincent, January 1889
const VP = ar(-0.3, 0, 0), EV = ar(0, 1.56, 2.75), vin = acting({ pos: VP, yaw: 6, ...hang }, [
  [V1 - 1, { head: add3(gaze(VP, 6, EV, 1.64), [0, -6, 0]), ex: 'calm' }], [WD('ear', 'cut') - 0.1, { head: add3(gaze(VP, 6, EV, 1.64), [2, -24, 3]), ex: 'sorry' }, { d: 0.5 }], [T('paint') + 0.02, { head: add3(gaze(VP, 6, EV, 1.64), [0, -10, 0]), L: arm('open', 'L', { w: [0.26, 1.14, 0.32] }), ex: 'calm' }, { d: 0.42 }],
]);

// ------------------------------------------------------------------ pose(t)
function pose(t0) {
  const t = U(t0), h = hH(t), w = wH(t), glass = t < K1 || inn(t, W1, Q0) || inn(t, CTA0, E0), stu = t < P1 || inn(t, W1, Q0) || t >= CTA0, gal = inn(t, P1, V1) || inn(t, Q0, CTA0), arl = inn(t, V1, W1), body = t < P1 || t >= E0;
  K.play(HO, t, h); K.play(WA, t, w); HO.root.visible = inn(t, K1, P1) || inn(t, W1, Q0) || t >= CTA0; WA.root.visible = inn(t, K1, N1) || inn(t, S1, V1) || inn(t, W1, Q0) || t >= CTA0;
  PA.root.visible = ST.stool.visible = body; if (body) K.play(PA, t, poseD, { still: true, mute: true });
  // the other side of the glass: the same people, posed the right way round and then turned inside out
  ST.REF.visible = glass; ST.glass.visible = !glass; if (glass) { ST.REF.scale.z = 1; ST.REF.position.z = 0; ST.REF.updateMatrixWorld(true); K.play(HR, t, h); K.play(WR, t, w); PR.root.visible = body; if (body) K.play(PR, t, poseD, { still: true, mute: true }); ST.REF.scale.z = -1; ST.REF.position.z = 2 * MZ; ST.REF.updateMatrixWorld(true); }
  HR.root.visible = WR.root.visible = glass;
  G.forEach((g, i) => { g.root.visible = gal && (inn(t, S1, V1) ? i === 1 || i === 0 || i === 2 : inn(t, Q0, CTA0) ? i === 1 || i === 4 : true); if (g.root.visible) K.play(g, t, poseG(i, t), { mute: g.who !== 'twin' }); });
  VI.root.visible = arl; if (arl) K.play(VI, t, vin(t), { mute: true });
  const q = picAt(t); PIC.visible = !arl && !inn(t, N1, S1); PIC.position.set(...q.p); PIC.rotation.set(q.r[0], q.r[1], 0); PIC.scale.setScalar(q.k || 1); CH.scale.setScalar(q.k || 1); GA.userData.mid.visible = q !== HUNG; CH.visible = q === HUNG; CH.position.set(...q.p); ST.R.visible = stu; GA.visible = gal; AR.R.visible = arl;
}

// ------------------------------------------------------------------ the camera stands in the doorway, where somebody else stood before it
const A = look([0.36, 1.78, 2.2], [-0.13, 1.27, -1.4], 44, 0.06), SK = look(EYEK, [0.07, 1.36, 0.5], 46, 0.25), SP = look(EP1, gl(0.02, 1.4, 1.95), 42, 0.35), SN = look(EN, gl(0, 1.2, -1.2), 40, 0.03), SB = look(EB, gl(0.02, 1.72, -1.1), 42, 0.12), SS = look(ES1, gl(0, 1.3, 0.1), 42, 0.2), SV = look(EV, ar(0, 1.44, 0), 41, 0.1);
const SW = look(EW, [0.34, 1.47, 0.3], 42, 0.35), SH = look(EH, [-0.32, 1.54, 0.2], 40, 0.4), SL = look(EL, gl(0, 1.5, -0.3), 41, 0.08), SE = look(EE, [-0.19, 1.5, 0.4], 44, 0.35);
const shots = [
  [0, A, nudge(A, 0.06)], [K1, SK, nudge(SK, 0.05)], [P1, SP, nudge(SP, 0.05)], [N1, SN, nudge(SN, 0.06)], [B1, SB, nudge(SB, 0.07)], [S1, SS, nudge(SS, 0.06)], [V1, SV, nudge(SV, 0.08)],
  [W1, SW, nudge(SW, 0.05)], [H1, SH, nudge(SH, 0.06)], [Q0, SL, nudge(SL, 0.06)], [CTA0, D.cam, nudge(D.cam, 0.05)], [E0, SE, nudge(SE, 0.06)], [TAIL, A, A],
];
function light(t0, cs, prac) {
  const t = U(t0);
  if (inn(t, V1, W1)) { prac.put(ar(-1.2, 2.3, 1.7), '#fff0c4', 2.6, 5, 1.2); prac.put(ar(1.3, 2.0, 1.7), '#ffdc92', 2.2, 5, 1.2); prac.put(ar(0, 1.2, 2.2), '#cfe6ff', 0.8, 4, 1.4); return; }
  if (inn(t, P1, V1) || inn(t, Q0, CTA0)) {
    for (const x of [-1.5, 0, 1.5]) prac.put(gl(x, x ? 2.85 : 3.05, -2.3), '#ffcf8a', 1.0, 2.6, 1.6); prac.put(gl(-1.1, 2.7, 1.3), '#ffe0ba', 1.3, 4.6, 1.4); prac.put(gl(1.3, 2.3, 1.8), '#ffcf9c', 0.7, 4.2, 1.5);
    if (inn(t, N1, S1)) prac.put(gl(0.2, 2.75, -0.95), '#ffe2b6', 1.3 * ez(t, N1 + 0.1, N1 + 0.4), 2.0, 1.4); if (inn(t, Q0, CTA0)) prac.put(gl(0, 2.95, -0.75), '#ffe2b6', 1.4, 2.2, 1.4); if (inn(t, P1, N1)) prac.put(gl(0.1, 2.0, 3.3), '#ffe0ba', 0.9, 2.6, 1.4); return;
  }
  prac.put([-1.2, 1.22, -0.56], '#ffbe70', 2.1, 3.6, 1.4); prac.put([0.45, 2.15, 1.75], '#ffb676', 0.85, 3.6, 1.5); prac.put([0.35, 2.8, -0.85], '#9db8ff', 0.7, 3.2, 1.5); if (t < K1 || inn(t, W1, Q0) || inn(t, CTA0, E0)) prac.put([0.45, 2.15, 2 * MZ - 1.75], '#ffb676', 1.0, 3.8, 1.5); if (t < K1) { prac.put([0.05, 2.0, 0.35], '#ffe0b4', 0.85, 2.0, 1.4); prac.put([-0.3, 1.95, -0.55], '#ffe8c4', 1.0, 1.6, 1.4); }
  if (inn(t, K1, P1) || t >= E0) prac.put([-0.1, 2.0, -1.5], '#ffd9ac', t >= E0 ? 0.55 : 1.1, 3.4, 1.5); if (inn(t, W1, Q0)) prac.put([cs.eye[0] - 0.8, 2.2, cs.eye[2] - 0.3], '#ffe0ba', 1.0, 3.4, 1.5); if (inn(t, CTA0, E0)) { prac.put([-0.9, 2.3, 1.3], '#ffe4c4', 1.1, 4, 1.5); prac.put([1.2, 2.2, 0.9], '#ffd2a2', 0.6, 3.4, 1.5); }
}

const faceIn = () => (PIC.visible ? [['portrait', wpos(PIC, [0, 0.05, 0.01]), 0.092]] : []);
await K.finish({
  pose, shots, light, tail: TAIL, movers: [PIC], jumps: [], rim: [[0.5, 0.6, -0.7], '#a9c0ff', 0.9],
  grade: (t0, G0) => { const t = U(t0); return inn(t, V1, W1) ? { expo: G0.expo * 1.12, sat: 1.18, con: 1.05, vig: 0.28, lift: [0.004, 0.004, 0.008], gain: [1.03, 1.01, 0.96] } : { expo: G0.expo * 1.04 }; },
  noFace: (c, t) => c === PA || c === PR || ((c === HR || c === WR) && U(t) >= K1), faces: (t) => [...faceIn(), ...(AR.R.visible ? [['van gogh, painted', wpos(AR.P, [0, 0.04, 0.01]), 0.09]] : [])],
  hot: /^(painted|killer|thoughtful|eyepatch|two|brother|same|look|left|right|wrong|saw|five|number|sherlock|house|know)$/, proper: { van: 'Van', gogh: 'Gogh' },
  spk: { twin: ['NUMBER TWO', '#d9b2a6'] },
  hooks: [[-1, K1 - 0.02, ['He painted', 'his killer.'], '#e2493c', 'killer.', 0.066, 98], [LC + 0.05, CTA0 - 0.02, ['Two, or five?'], '#e6b65c', ['Two,', 'five?'], 0.062, 96]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', '', 'MODEL', 'DEALER', '', 'RIVAL'][i], at: i === 1 || i === 4 ? [0, 0.3, 0.22] : i < 3 ? [0, 0.32, 0.22] : [0, 0.24, 0.22] })),
  numbers: [[N1, B1, { delay: 0.06, step: 0.05, r: 40 }], [LC - 0.3, CTA0, { delay: 0, step: 0.06, r: 48, only: [2, 5] }]], count: [C0, C1],
  comment: { a: T('comment') - 0.05, b: E0 - 0.02, text: 'It was number', roll: ['2', '5'], step: 0.46 }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: E0 - 0.02, y: 0.24 },
  thumb: { t: 0.6, cam: look([0.3, 1.66, 1.6], [-0.3, 1.2, -1.12], 40, 0.05), words: [['He painted', 0.08, 132, '#f4ecdc'], ['his killer.', 0.15, 132, '#e2493c'], ['Who did it?', 0.9, 158, '#f4ecdc']] },
  cues: { K1, P1, N1, B1, S1, V1, W1, H1, Q0, LC, C0, CTA0, E0, TAIL, TURN, LOOK },
});
void [THREE, lerp, ease, spring, sub3, headOf, tufts, toWorld, POINTY, FISTY, PAPER, D2R];
