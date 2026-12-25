// THE ONLY WITNESS, case 8: THE INTERPRETER. A dead man on the fifth floor, and one witness, who saw everything and says so, twice, with a
// number. She says it in Spanish. A very helpful gentleman offers to put it into English, and what he puts into English is three horses.
// The game: she names the murderer before the first cut. The film never translates, never points and never gives anybody a look. If you catch the
// Spanish you are finished in three seconds; if you only watch the interpreter you will be sure it was him, and that is the trap. The answer has
// been standing next to him the whole time with her hand through his arm, and with his name written under her.
import { boot, THREE, toon, clamp, lerp, ez, ease, add3, sub3, lerp3, nrm, bump, D2R, wpos, headOf, toLocal, toWorld, gaze, look, nudge, arm, acting, bare, gloves, suitUp, buildPerson, applyPose, EASY, PAPER, SOFT, GRIP, POINTY, FISTY, NIGHT } from '../witness/engine.js';
import { shoes, trousers, boots, skirt, bodice } from '../s7e6/lib/hotel.js';
import { walrus, slick, lapSkirt } from '../s7e2/lib/club.js';
import { topKnot, goatee, pearls } from '../s7e1/lib/hall.js';
import { notebook } from '../s7e3/lib/theatre.js';
import { buildArmchair } from '../s7e5/lib/workshop.js';
import { BOX, CHAIRP, LAND, buildSuite, buildSofa, buildLampTall, buildCandelabra, buildGarden, buildDagger, buildSilk, buildHorse, buildLift, buildLobby, buildLedge, dressDona, buildVeil, buildFan, parted, ring, longGloves, stones, major, pencil, bob } from './lib/suite.js';

const K = await boot({ preset: { ...NIGHT, sunI: 0.3, hemiI: 0.3, fog: '#07060c', fogN: 9, fogF: 40, top: '#05060c', hor: '#0b0c16' } });
const { T, TE, WD, DUR, scene, venv } = K;

// ------------------------------------------------------------------ five places, and the people who are supposed to be in them
const GX = 40, LX = 80, OX = 120, VX = 160, SUITE = buildSuite(scene), GARDEN = buildGarden(scene, [GX, 0, 0]), LIFT = buildLift(scene, [LX, 0, 0]), LOBBY = buildLobby(scene, [OX, 0, 0]), LEDGE = buildLedge(scene, [VX, 0, 0]);
const SOFA = buildSofa(scene, [-0.92, 0, 1.42], Math.PI), SEATG = buildArmchair(scene, CHAIRP, 0), LAMP = buildLampTall(scene, [1.45, 0, -2.1]), CAND = buildCandelabra(scene); CAND.position.set(0.52, 0.085, 1.62); CAND.rotation.set(0.25, 0.5, 1.5, 'YXZ');
const HO = K.holmes(), WA = K.watson(); shoes(WA, { col: '#1c1c24', shine: '#7b8598' }); const NB = notebook(WA.parts.armL.hand); NB.position.set(0.045, -0.1, 0); NB.rotation.y = Math.PI / 2; const PEN = pencil(WA.parts.armR.hand); PEN.position.set(0.012, -0.1, 0.035); PEN.rotation.set(0.5, 0, 0.35);
const DO = K.person({ name: 'dona', h: 0.95, belly: 0.92, skin: '#d6a281', hair: '#c9c6c2', hairStyle: 'bun', style: 'shirt', top: '#191620', pants: '#191620', lipstick: true, browColor: '#3e3836', years: { age: 0.8, lines: true } }); DO.exprs.regal = { eye: [4.2, 4.0], brow: [15, 4, 15, 4], mouth: 'flat' };
const n0 = DO.parts.pelvis.children.length; skirt(DO, '#17141d', { hem: 0.05, r: 0.3, z: 1, trim: '#4a4454' }); const STAND = DO.parts.pelvis.children.slice(n0), LAP = lapSkirt(DO, '#17141d'); bodice(DO, '#191620', '#8a6a34'); dressDona(DO); bare(DO, '#d6a281', 1.13); const VEIL = buildVeil(scene, DO), FAN = buildFan(DO.parts.armR.hand);
{ const X = new THREE.Vector3(0, -1, 0), Y = new THREE.Vector3(0, 0, 1), Z = new THREE.Vector3(-1, 0, 0); FAN.base = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); FAN.g.position.set(0.018, -0.066, -0.012); }
const RE = K.person({ name: 'reed', h: 1.02, belly: 0.96, skin: '#e6bd9c', hair: '#15110f', hairStyle: 'short', style: 'suit', suit: { lapel: '#1e2026', vest: '#3a3d46', tie: '#8f939e', chain: true }, top: '#2c2e36', pants: '#23252b', browColor: '#15110f', years: { age: 0.5 } }); parted(RE); bare(RE, '#e6bd9c', 1.15); ring(RE, 'L'); shoes(RE, { col: '#0f0f14' }); trousers(RE, '#23252b');
RE.exprs.teethA = { eye: [4.0, 3.4], brow: [19, 2, 19, 2], mouth: 'grin' }; RE.exprs.teethB = { eye: [4.0, 3.4], brow: [19, 2, 19, 2], mouth: 'smile' }; RE.exprs.kind = { eye: [4.0, 4.4], brow: [20, -1, 20, -1], mouth: 'smile' };
const FE = K.person({ name: 'fern', h: 0.98, skin: '#eecbb4', hair: '#c4955a', hairStyle: 'long', top: '#0f5a3f', pants: '#eecbb4', lipstick: true, browColor: '#6e4a26', years: { age: 0.45 } }); skirt(FE, '#0f5a3f', { hem: 0.07, r: 0.28, z: 1, trim: '#0a3c2a' }); bodice(FE, '#0f5a3f', '#c79a4c'); stones(FE); bob(FE, '#c4955a'); gloves(FE, '#0c3f2d', 1.14); longGloves(FE, '#0c3f2d');
const MR = K.person({ name: 'mrsreed', h: 0.97, skin: '#f0ceb8', hair: '#7c3116', hairStyle: 'bun', top: '#5e101c', pants: '#f0ceb8', lipstick: true, browColor: '#5a2812', years: { age: 0.5 } }); skirt(MR, '#5e101c', { hem: 0.07, r: 0.28, z: 1, trim: '#3c0a12' }); bodice(MR, '#5e101c', '#3c0a12'); pearls(MR, '#e4dccb'); topKnot(MR, '#7c3116'); bare(MR, '#f0ceb8', 1.12); ring(MR, 'L');
const BU = K.person({ name: 'butler', h: 1.06, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } }); gloves(BU, '#ece6da', 1.14); shoes(BU, { col: '#101014' }); trousers(BU, '#15151b');
const PO = K.person({ name: 'potts', h: 0.88, belly: 1.24, skin: '#d99c82', hair: '#cbc5b8', hairStyle: 'bald', style: 'shirt', top: '#4c4a34', pants: '#3e3c2a', browColor: '#b5ad9d', years: { age: 1.2, lines: true } }); major(PO); walrus(PO, '#cbc5b8'); trousers(PO, '#3e3c2a', { k: 1.12 }); shoes(PO, { col: '#2a1a12' }); bare(PO, '#d99c82', 1.16);
const CR = K.person({ name: 'crowe', h: 1.0, belly: 0.92, skin: '#dfb99c', hair: '#85868c', hairStyle: 'short', style: 'suit', suit: { lapel: '#14171d', vest: '#2a3038', tie: '#4a2636', chain: true, square: false }, top: '#232933', pants: '#1c2027', glasses: true, browColor: '#6a6a70', years: { age: 1.15, lines: true } }); slick(CR, '#85868c'); goatee(CR, '#95969c'); shoes(CR, { col: '#14141a' }); trousers(CR, '#1c2027'); bare(CR, '#dfb99c', 1.14);
const G = [BU, FE, MR, PO, RE, CR];
// a gentleman who came for dinner. He is behind the sofa, and he is not looking for a cuff link
const DEAD = buildPerson({ name: 'dead', h: 1.02, belly: 1.05, skin: '#cdb6a4', hair: '#3a2c22', hairStyle: 'short', style: 'suit', top: '#17171e', pants: '#17171e' }); suitUp(DEAD, { cut: 'tails' }); shoes(DEAD, { col: '#0d0d12', shine: '#8f9ab0' }); trousers(DEAD, '#17171e'); scene.add(DEAD.root); applyPose(DEAD, { pos: [-1.0, 0.16, 2.0], yaw: 84, pitch: 90, hipL: [-3, 0, 9], kneeL: 5, ankleL: 52, hipR: [-4, 0, -4], kneeR: 24, ankleR: 46, armL: { sh: [-148, 0, 26], el: -34 }, armR: { sh: [-10, 0, -20], el: -20 }, head: [0, -58, 0] });
const HORSE = [buildHorse(scene, { coat: '#74401f', dark: '#1a110d', nose: '#3a241b', star: '#d9cdbb' }), buildHorse(scene, { coat: '#2b2930', dark: '#121116', nose: '#1a181d', inner: '#5a4a4c' }), buildHorse(scene, { coat: '#7f808a', dark: '#3f4049', nose: '#4a474f', inner: '#a08890' })];
const DAG = buildDagger(FE.parts.armR.hand); DAG.position.set(0.02, -0.066, 0.0); { const X = new THREE.Vector3(0, -1, 0), Y = new THREE.Vector3(0, 0, 1), Z = new THREE.Vector3(-1, 0, 0); DAG.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); }
const SCARF = buildSilk(scene, 34, 8, '#2f8f68', 0.62), TRAIN = buildSilk(scene, 26, 16, '#0f5a3f', 1);

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.14) => T(k) - d, C2 = cut('english'), C2B = cut('speak'), C3 = cut('happily'), GD = WD('green', 'woman') - 0.06, C5 = cut('verde'), C6 = cut('tres'), GH = WD('horses', 'three') - 0.05, C8 = cut('three'), C9 = cut('floor'), C10 = cut('esposa'), C11 = cut('mato'), C12 = TE('armario') + 0.1, LF = TE('lift') - 0.01, C14 = cut('two'), LN = WD('two', 'number') - 0.06, AL = cut('allergic'), LC = cut('sowho'), CTA0 = cut('comment', 0.13), TH = cut('thank'), E0 = cut('problem'), TAIL = TE('problem') + 0.03, C0 = TE('sowho') + 0.2, C1 = C0 + 5;
const LX0 = (t) => (t >= TH ? -0.95 : t >= CTA0 ? 0.14 : 1.45), U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b, OPEN0 = LF + 0.14, OPEN1 = LF + 0.56;

// ------------------------------------------------------------------ the fan. d: where it points, q: how far it leans along the hand
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], TILT = 46;
const aimFan = (w, d0, q = TILT, h = GRIP) => { const d = nrm(d0), k = -d[1], u = nrm([-k * d[0], -1 - k * d[1], -k * d[2]]), s = Math.sin(q * D2R), c = Math.cos(q * D2R), f = add3([d[0] * s, d[1] * s, d[2] * s], u, c), th = add3([d[0] * c, d[1] * c, d[2] * c], u, -s); return { w, f, p: nrm(crs(th, f)), h }; };
const upFan = (w, lean = 0) => ({ w, f: nrm([0.97, 0.16 - lean, 0.12]), p: [0, 0, -1], h: GRIP });
const SHUT = T('ella') - 0.2, fanK = (t) => (t < 0.25 ? 0 : t < SHUT ? ez(t, 0.25, 0.42) + 0.06 * Math.sin((t - 0.25) * 30) * Math.exp(-(t - 0.25) * 7) : t < C2 ? 1 - ez(t, SHUT, SHUT + 0.1) : inn(t, C3, GD) ? 0 : 0);
const lean = [[-9, 0], [SHUT, TILT, 0.16], [C3, 0], [T('nono') - 0.12, 20, 0.2], [C6, 0], [C11, TILT], [T('candel') - 0.08, 0, 0.2], [T('armario') - 0.1, 0], [WD('armario', 'desde') - 0.1, TILT, 0.25], [C12, 0]], leanAt = (t) => { let v = 0, p = 0; for (const [a, q, d] of lean) { if (t < a) break; p = v; v = d ? lerp(p, q, ez(t, a, a + d)) : q; } return v; };

// ------------------------------------------------------------------ the witness
const DP = [0, 0, 0], EA = [0.1, 1.56, 2.05], dg = (p) => gaze(DP, 0, p, 1.575), dA = dg(EA), FOLD = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.075, 0.99, 0.22], f: [-s * 0.8, -0.42, 0.25], p: [-s * 0.25, -0.1, -1], h: EASY }; };
const CH = upFan([-0.125, 1.25, 0.27]), FIRE = aimFan([-0.085, 1.36, 0.42], [-0.4, 0.1, 0.9]), PULL = aimFan([-0.14, 1.34, 0.25], [-0.3, 0.45, 0.84]), HIM = aimFan([-0.02, 1.34, 0.28], [0.55, 0.42, 0.3], 10), REST_L = { w: [0.1, 1.03, 0.22], f: [-0.8, 0.1, 0.35], p: [0, 0.2, -1], h: SOFT };
const TRES = { c: [0, 0, 0, 1], s: 0.55, th: 1.15 }, UP3 = (w = [0.24, 1.43, 0.27]) => ({ w, f: [0.03, 1, 0.06], p: [0, 0, 1], h: TRES }), WAG = (k) => aimFan([-0.1 + 0.03 * k, 1.21, 0.3], [0.6 * k - 0.05, 1, 0.1], 20);
const S3E = [0.22, 1.56, 2.1], S5E = [-0.02, 1.55, 1.3], S6E = [0.25, 1.56, 1.96], S10E = [0.12, 1.56, 1.66], S11E = [0.74, 1.52, 2.1], HIMH = [0.44, 1.7, 0], CTAE = [0.5, 1.5, 3.25], cg = (p) => gaze(CHAIRP, 0, p, 1.2), BD = nrm(sub3([BOX[0], 1.25, BOX[2]], [0, 1.4, 0])), dl = (y) => toLocal([0, 0, 0], y, BD), YB = -34, W11 = nrm(sub3(S11E, [0, 1.55, 0]));
const dH = acting({ pos: DP, yaw: 0, chest: [-2, 0, 0], R: CH, L: REST_L, ex: 'regal' }, [
  [-9, { head: dA }], [0.2, { head: add3(dA, [-4, 0, 0]), ex: 'regal' }, { d: 0.24 }],
  [T('ella') - 0.13, { head: add3(dA, [2, 0, -2]), chest: [6, 10, 0], R: FIRE, ex: 'angry' }, { d: 0.13 }], [T('latres') - 0.12, { head: add3(dA, [-2, 0, 0]), chest: [1, 2, 0], R: PULL, ex: 'angry' }, { d: 0.18 }], [WD('latres', 'tres') - 0.1, { head: add3(dA, [3, 0, 2]), chest: [7, 11, 0], R: FIRE, ex: 'angry' }, { d: 0.13 }],
  [T('mujer') - 0.12, { head: [dA[0] - 3, 27, -6], chest: [0, 9, 0], R: HIM, ex: 'angry' }, { d: 0.17 }], [TE('mujer') - 0.02, { head: add3(dA, [1, 0, 0]), chest: [0, 4, 0], R: HIM, ex: 'squint' }, { d: 0.26 }],
  // he is helping
  [C3, { head: [-6, 33, 2], ex: 'squint' }, { cut: true }], [T('green') + 0.15, { head: [-7, 38, 5], ex: 'squint' }, { d: 0.5 }],
  [C5, { head: [-6, 40, 0], chest: [0, 6, 0], ex: 'jolt', R: upFan([-0.13, 1.2, 0.28]) }, { cut: true }], [T('nono') - 0.1, { head: add3(dg(S5E), [0, 0, 0]), ex: 'angry', R: WAG(0) }, { d: 0.18 }],
  [C6, { head: dg(S6E), chest: [3, 0, 0], L: UP3([0.215, 1.34, 0.28]), ex: 'angry' }, { cut: true }], [T('tres') - 0.02, { head: add3(dg(S6E), [2, 0, 0]), chest: [5, 0, 0], L: UP3([0.215, 1.46, 0.32]), ex: 'angry' }, { d: 0.14 }], [WD('tres', 'la') + 0.02, { head: add3(dg(S6E), [-2, 0, 0]), chest: [2, 0, 0], L: UP3([0.215, 1.43, 0.26]), ex: 'angry' }, { d: 0.16 }], [T('tres') + 0.5, { head: add3(dg(S6E), [3, 0, 0]), chest: [6, 0, 0], L: UP3([0.215, 1.47, 0.34]), ex: 'angry' }, { d: 0.14 }], [TE('tres') + 0.12, { head: [-4, 34, 3], chest: [1, 0, 0], L: UP3([0.215, 1.45, 0.28]), ex: 'squint' }, { d: 0.3 }],
  [C10, { head: add3(dg(S10E), [-2, -8, 3]), ex: 'squint' }, { cut: true }], [WD('esposa', 'esposa') - 0.05, { head: add3(dg(S10E), [-5, 6, 0]), chest: [-3, 0, 0], ex: 'jolt' }, { d: 0.26 }],
  // and that is what she thinks of that
  [C11, { yaw: 8, head: [0, 14, 0], chest: [2, 0, 0], R: PULL, L: arm('both', 'L'), ex: 'angry' }, { cut: true }], [WD('mato', 'esposa') - 0.08, { yaw: 8, head: [2, 12, -3], chest: [6, 8, 0], R: FIRE, L: arm('both', 'L', { w: [0.3, 1.26, 0.28] }), ex: 'angry' }, { d: 0.15 }], [WD('mato', 'matado') - 0.08, { yaw: 8, head: [-3, 14, 2], chest: [-2, -4, 0], R: PULL, L: arm('both', 'L', { w: [0.32, 1.36, 0.26] }), ex: 'angry' }, { d: 0.18 }], [WD('mato', 'hombre') - 0.12, { yaw: 8, head: [7, 13, 0], chest: [9, 4, 0], R: aimFan([-0.13, 1.18, 0.42], [0.1, -0.72, 0.7]), L: arm('both', 'L', { w: [0.3, 1.2, 0.3] }), ex: 'angry' }, { d: 0.15 }],
  [T('candel') - 0.12, { yaw: 8, head: [-4, 12, 4], chest: [-7, -22, 0], R: { w: [-0.25, 1.62, 0.1], f: [0.45, 0.6, 0.3], p: [0.6, -0.1, 0.7], h: GRIP }, L: { w: [-0.06, 1.5, 0.23], f: [-0.7, 0.6, 0.1], p: [-0.2, 0.1, -1], h: GRIP }, ex: 'angry' }, { d: 0.2 }], [WD('candel', 'candel') + 0.12, { yaw: 8, head: [10, 12, -3], chest: [17, 20, 0], R: { w: [0.12, 1.02, 0.44], f: [0.4, -0.7, 0.5], p: [0.5, -0.2, 0.6], h: GRIP }, L: { w: [0.24, 0.96, 0.38], f: [-0.2, -0.8, 0.4], p: [-0.6, 0, -0.6], h: GRIP }, ex: 'angry' }, { d: 0.13 }],
  [T('armario') - 0.06, { yaw: 8, head: [-3, 13, 0], chest: [-3, 0, 0], R: CH, L: { w: [0.158, 1.425, 0.165], f: [-0.44, 0.88, -0.06], p: [-0.4, 0, -1], h: { c: [0, 1, 1, 1], s: 0.1, th: 1 } }, ex: 'sure' }, { d: 0.22 }], [WD('armario', 'desde') - 0.1, { yaw: YB, head: [-2, 52, 0], chest: [0, -12, 0], R: aimFan(add3([-0.19, 1.42, 0], dl(YB - 12), 0.34), dl(YB - 12)), L: arm('hip', 'L'), ex: 'angry' }, { d: 0.24 }], [WD('armario', 'armario') - 0.06, { yaw: YB, head: [3, 53, 0], chest: [2, -18, 0], R: aimFan(add3([-0.19, 1.43, 0], dl(YB - 18), 0.41), dl(YB - 18)), L: arm('hip', 'L'), ex: 'angry' }, { d: 0.14 }],
  [C12, { yaw: 6, head: [-7, 30, 0], chest: [-3, 0, 0], R: CH, L: REST_L, ex: 'squint' }, { cut: true }],
  // she has decided to sit down and wait for somebody who can count
  [CTA0, { pos: CHAIRP, yaw: 0, seat: 0.44, hipL: [-85, 8, 0], hipR: [-85, -8, 0], kneeL: 82, kneeR: 82, chest: [-3, 0, 0], head: cg(CTAE), L: UP3([0.235, 1.36, 0.2]), R: { w: [-0.12, 0.83, 0.36], f: [0.9, -0.1, 0.3], p: [0.1, -1, 0], h: GRIP }, ex: 'regal' }, { cut: true }],
]);

// ------------------------------------------------------------------ the gentleman who is so kind
const RP0 = [0.36, 0, -0.84], RP1 = [0.45, 0, -0.03], rg = (pos, yaw, p) => gaze(pos, yaw, p, 1.69), FW = { L: FOLD('L'), R: FOLD('R') }, r0 = rg(RP0, -6, EA), rE = rg(RP1, -14, S3E), r6 = rg(RP1, -14, S6E), r12 = rg(RP1, -6, [0.4, 1.6, 1.66]), GIVE = { w: [0.3, 1.12, 0.3], f: [0.55, 0.15, 1], p: [-0.1, 1, 0.1], h: PAPER }, RPB = [0.13, 0, -0.74];
const HM = [0.47, 1.045, 0.56], WHP = [0.06, 0, 0.5], WHY = 80, RHP = [0.9, 0, 0.5], RHY = -82, wl = (dx, dy) => { const l = toLocal(WHP, WHY, add3(HM, [-0.075 + dx, dy, 0.0])); return { w: l.map((x) => x / 0.96), f: nrm([-0.12, -0.06, 1]), p: [1, 0.1, 0.1], h: { c: [0.42, 0.45, 0.5, 0.55], s: 0.1, th: 0.1 } }; }, rl = (dx, dy) => { const l = toLocal(RHP, RHY, add3(HM, [0.075 + dx, dy, -0.012])); return { w: l.map((x) => x / 1.02), f: nrm([-0.12, -0.02, 1]), p: [1, 0.1, 0.1], h: { c: [0.42, 0.45, 0.5, 0.55], s: 0.1, th: 0.1 } }; };
const rH = acting({ pos: RP0, yaw: -6, chest: [1, 0, 0], ...FW, ex: 'kind' }, [
  [-9, { head: r0 }], [T('mujer') + 0.3, { head: add3(r0, [2, 0, 4]) }, { d: 0.5 }],
  [C3, { pos: [0.47, 0, -0.55], yaw: -14, head: rE }, { cut: true }], [C3 + 0.02, { pos: RP1, yaw: -14, head: rE }, { d: 0.42 }], [WD('happily', 'i') - 0.1, { pos: RP1, yaw: -14, chest: [9, 0, 0], head: add3(rE, [5, 0, 2]) }, { d: 0.28 }], [T('green') - 0.12, { pos: RP1, yaw: -14, head: add3(rE, [0, 0, 0]), L: GIVE }, { d: 0.34 }],
  [C5, { pos: RP1, yaw: -14, head: [-2, -34, 0], ex: 'kind' }, { cut: true }],
  [C6, { pos: RP1, yaw: -22, head: rg(RP1, -22, [0.24, 1.44, 0.3]), chest: [2, 0, 0], ex: 'calm' }, { cut: true }], [T('horses') - 0.2, { pos: RP1, yaw: -16, head: add3(rg(RP1, -16, S6E), [0, 0, 2]), ex: 'kind' }, { d: 0.22 }],
  // in her ear, for her alone, with a smile for the rest of the room
  [C10, { pos: [0.47, 0, 0.0], yaw: -18, chest: [6, 0, 4], head: add3(rg([0.47, 0, 0], -18, S10E), [0, 0, 2]), ex: 'kind' }, { cut: true }], [C10 + 0.04, { pos: [0.375, 0, -0.045], yaw: -20, chest: [12, 0, 13], neck: [0, 0, 5], head: add3(rg([0.3, -0.14, 0], -20, S10E), [-13, 0, -5]), ex: 'teethB' }, { d: 0.3 }], [TE('esposa') + 0.01, { pos: [0.43, 0, -0.03], yaw: -18, chest: [4, 0, 3], head: rg([0.43, 0, 0], -18, S10E), ex: 'kind' }, { d: 0.3 }],
  [C11, { pos: RPB, yaw: -2, head: rg(RPB, -2, S11E), ex: 'kind' }, { cut: true }], [WD('candel', 'candel') + 0.16, { pos: RPB, yaw: -2, head: add3(rg(RPB, -2, S11E), [-2, 2, 3]), ex: 'kind' }, { d: 0.3 }],
  [C12, { pos: RP1, yaw: -6, head: [1, -34, 0], ex: 'calm' }, { cut: true }], [T('lift') - 0.34, { pos: RP1, yaw: -6, head: r12, ex: 'kind' }, { d: 0.26 }], [T('lift') + 0.1, { pos: RP1, yaw: -6, head: add3(r12, [2, 0, 3]), L: GIVE, ex: 'kind' }, { d: 0.34 }],
  [TH, { pos: RHP, yaw: RHY, head: [2, -4, 0], L: FOLD('L'), R: rl(0, 0), ex: 'kind' }, { cut: true }], [WD('thank', 'interpreter') - 0.1, { pos: RHP, yaw: RHY, chest: [7, 0, 0], head: [6, -6, 0], L: { w: [0.05, 1.3, 0.2], f: [-0.95, 0.25, 0.05], p: [0, 0, -1], h: PAPER }, R: rl(0, 0), ex: 'kind' }, { d: 0.34 }],
]);

// ------------------------------------------------------------------ Holmes and Watson
const HP = [-0.4, 0, 2.52], WP = [0.5, 0, 2.6], S2E = [0.15, 2.3, -1.0], S2BE = [-0.12, 1.63, 1.22], hg = (p, pos = HP, y = 178) => gaze(pos, y, p, 1.72), wg = (p, pos = WP, y = 184) => gaze(pos, y, p, 1.58), S8E = [0.32, 1.76, 1.15], S14E = [0.35, 1.5, 1.2], EH = [1.02, 1.6, 1.62], HE = [1.02, 0, 0.12], BALC = [VX + 0.2, 0.02, 0.24], BY = -30, VE = [-1.72, 3.0, 1.05];
const DC = K.duo([0.5, 0, 0.32], 0, { gap: 0.9, dist: 2.95, y: 1.5, ty: 1.34, fov: 44 }), act = K.pitch(DC, { lastEx: 'hurt' });
const RAIL = (sd) => { const L = sd === 'L', w = toLocal(BALC, BY, [BALC[0] + (L ? 0.3 : -0.24), 1.045, L ? 0.535 : 0.54]); return { w, f: nrm(toLocal([0, 0, 0], BY, [L ? -0.2 : 0.1, -0.3, 1])), p: [0, -1, -0.2], h: { c: [0.5, 0.52, 0.55, 0.58], s: 0.08, th: 0.3 } }; }, bg = (p) => gaze(BALC, BY, p, 1.72);
const hH = acting({ pos: HP, yaw: 178, chest: [1, 0, 0], L: arm('back', 'L'), R: arm('back', 'R') }, [
  [-9, { head: hg([0, 1.55, 0]), ex: 'think' }], [WD('english', 'speaks') - 0.1, { head: add3(hg([0, 1.55, 0]), [2, 0, 5]), ex: 'think' }, { d: 0.4 }],
  [C2B, { head: add3(hg([0.2, 1.55, 0]), [0, 0, 0]), ex: 'flat' }, { cut: true }], [T('speak') - 0.05, { head: hg(S2BE), ex: 'hard' }, { d: 0.24 }], [WD('speak', 'spanish') - 0.05, { head: add3(hg(S2BE), [-3, 0, 4]), ex: 'think' }, { d: 0.3 }],
  [C9, { pos: BALC, yaw: BY, chest: [9, 0, 0], head: [30, 46, 0], L: RAIL('L'), R: RAIL('R'), ex: 'flat' }, { cut: true }], [T('floor') + 0.3, { pos: BALC, yaw: BY, chest: [5, 0, 0], head: bg(add3(VE, [VX, 0, 0])), L: RAIL('L'), R: RAIL('R'), ex: 'flat' }, { d: 0.5 }],
  ...act.H.filter((k) => k[0] < TH - 0.05),
  [E0, { pos: HE, yaw: 0, head: [2, 26, 0], ex: 'flat' }, { cut: true }], [T('problem') - 0.02, { pos: HE, yaw: 0, head: gaze(HE, 0, EH, 1.72), ex: 'hard' }, { d: 0.3 }], [WD('problem', 'problem') - 0.05, { pos: HE, yaw: 0, head: add3(gaze(HE, 0, EH, 1.72), [-2, 0, 4]), ex: 'think' }, { d: 0.32 }],
]);
const BOOK = { w: [0.17, 1.25, 0.25], f: [-0.93, 0.12, 0.34], p: [0.02, 0.93, 0.36], h: { c: [0.08, 0.1, 0.12, 0.14], s: 0.15, th: 0.4 } }, WRITE = { w: [-0.05, 1.42, 0.3], f: [0.5, -0.8, 0.12], p: [-0.35, -0.3, -0.9], h: { c: [0.45, 0.52, 0.66, 0.74], s: 0.04, th: 0.75 } }, WLAP = arm('lapel', 'R', { w: [-0.11, 1.22, 0.21] });
const wH = acting({ pos: WP, yaw: 184, chest: [2, 0, 0], L: BOOK, R: arm('hang', 'R') }, [
  [-9, { head: wg([0, 1.55, 0]), ex: 'warm' }], [WD('english', 'no') - 0.1, { head: add3(wg([0, 1.55, 0]), [5, 0, -4]), ex: 'warm' }, { d: 0.32 }], [C2B, { head: wg([0, 1.55, 0]), ex: 'warm' }, { cut: true }],
  [C8, { head: [24, -6, 0], chest: [5, 0, 0], R: WRITE, ex: 'calm' }, { cut: true }], [TE('three') - 0.18, { head: add3(wg(S8E), [2, 0, 4]), chest: [3, 0, 0], R: WRITE, ex: 'eager' }, { d: 0.3 }],
  [C14, { yaw: 180, head: add3(wg(S14E, WP, 180), [2, 0, 0]), R: WLAP, ex: 'eager' }, { cut: true }], [T('two') + 0.02, { yaw: 180, head: add3(wg(S14E, WP, 180), [-4, 0, 3]), chest: [-3, 0, 0], R: arm('up', 'R', { w: [-0.16, 1.47, 0.3] }), ex: 'grand' }, { d: 0.26 }], [WD('two', 'green') - 0.06, { yaw: 180, head: add3(wg(S14E, WP, 180), [1, 0, -3]), chest: [4, 0, 0], R: arm('point', 'R', { w: [-0.11, 1.41, 0.42], f: [-0.25, 0.05, 1] }), ex: 'grand' }, { d: 0.2 }],
  ...act.W.filter((k) => k[0] < TH - 0.05),
  [TH, { pos: WHP, yaw: WHY, head: [2, 5, 0], chest: [4, 0, 0], R: wl(0, 0), L: arm('hang', 'L'), ex: 'warm' }, { cut: true }], [WD('thank', 'interpreter') - 0.05, { pos: WHP, yaw: WHY, head: [4, 6, 3], chest: [6, 0, 0], R: wl(0, 0), L: arm('hang', 'L'), ex: 'eager' }, { d: 0.3 }],
]);

// ------------------------------------------------------------------ the line-up: two rows, three steps, one surname too many
const BK = 0.6, BZ = LAND - 0.02, LUP = [[-0.8, BK, BZ], [-0.42, 0, -0.2], [-0.12, BK, BZ], [0.1, 0, -0.12], [0.4, BK, BZ - 0.02], [0.61, 0, -0.2]].map(([x, y, z]) => [OX + x, y, z]), LUE = [OX, 1.72, 4.6], EFC = [OX - 0.1, 1.62, 1.1], ELB = { w: [-0.2, 1.05, 0.2], f: [0.85, -0.1, 0.4], p: [0.1, -0.2, -1], h: EASY };
function poseG(i, t) {
  const n = i + 1, pos = LUP[i], yaw = -(pos[0] - OX) * 11, id = K.idle(G[i], t), x = t - C0, eh = [1.76, 1.62, 1.6, 1.46, 1.69, 1.66][i], P = { pos, yaw, pitch: 0, roll: 0, lift: 0, chest: [1, id.sway, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: FOLD('L'), R: FOLD('R') }, g = gaze(pos, yaw, LUE, eh);
  let hd = [g[0] * 0.7 + id.head[0] * 0.6, g[1] * 0.6 + id.head[1] * 0.36, id.head[2] * 0.6], ex = ['calm', 'bored', 'calm', 'puff', 'kind', 'squint'][i];
  if (n === 1) { P.L = arm('back', 'L'); P.R = arm('back', 'R'); }
  if (n === 2) { P.L = arm('hang', 'L'); P.R = arm('hip', 'R'); if (inn(t, AL, LC)) { const e = gaze(pos, yaw, EFC, eh); hd = lerp3([e[0] + 1, e[1] - 24, 0], add3(e, [1, 0, 0]), ez(t, T('allergic') - 0.1, T('allergic') + 0.16)); } }
  if (n === 3) { P.L = { w: [0.315, 1.105, 0.2], f: [0.8, -0.32, 0.42], p: [0.05, -1, -0.25], h: { c: [0.3, 0.32, 0.36, 0.4], s: 0.2, th: 0.2 } }; P.R = { w: [-0.06, 1.02, 0.23], f: [0.85, -0.3, 0.25], p: [0.2, -0.1, -1], h: SOFT }; hd[1] *= 0.6; }
  if (n === 4) { P.L = arm('back', 'L'); P.R = arm('lapel', 'R', { w: [-0.13, 1.2, 0.27] }); P.chest = [-4, 0, 0]; const k = bump(x, 1.2, 2.4, 0.3); hd = lerp3(hd, [-19, hd[1], 0], k); }
  if (n === 5) { P.R = ELB; hd[1] *= 0.5; }
  if (n === 6) { P.L = arm('back', 'L'); P.R = arm('back', 'R'); const k = bump(x, 2.9, 4.1, 0.3); hd = lerp3(hd, [15, hd[1], 0], k); }
  P.head = hd; P.ex = ex; return P;
}

// ------------------------------------------------------------------ Lady Fern, as described
const FG = [GX, 0, 0], G1E = [GX + 0.08, 1.5, 2.0], G2E = [GX, 1.42, 4.35], fl = (p, y = 0, pos = FG) => gaze(pos, y, p, 1.62), DAGR = (w, d) => aimFan(w, d, 0);
const fH = acting({ pos: FG, yaw: 0, chest: [0, 0, 0], ex: 'sly' }, [
  [GD, { yaw: -64, head: [-4, -20, 0], chest: [-2, 0, 0], R: DAGR([-0.12, 1.14, 0.3], [0.5, 0.84, 0.14]), L: arm('hang', 'L', { w: [0.25, 0.88, 0.02] }), ex: 'sly' }, { cut: true }], [GD + 0.08, { yaw: 0, head: add3(fl(G1E), [2, 0, 5]), chest: [-3, 0, 0], R: DAGR([-0.1, 1.2, 0.31], [0.5, 0.84, 0.14]), L: arm('hang', 'L', { w: [0.27, 0.9, 0.04] }), ex: 'sly' }, { d: 0.6 }],
  [GH, { yaw: 0, head: fl(G2E), chest: [-2, 0, 0], R: DAGR([-0.14, 1.22, 0.28], [-0.16, 1, 0.12]), L: { w: [0.24, 1.02, 0.12], f: [0.2, -0.8, 0.3], p: [-0.8, 0, -0.2], h: SOFT }, ex: 'sly' }, { cut: true }], [GH + 0.8, { yaw: 0, head: add3(fl(G2E), [-2, 0, 4]), chest: [-3, 0, 0], R: DAGR([-0.14, 1.24, 0.28], [-0.16, 1, 0.12]), L: { w: [0.24, 1.02, 0.12], f: [0.2, -0.8, 0.3], p: [-0.8, 0, -0.2], h: SOFT }, ex: 'sly' }, { d: 0.5 }],
  [LF, { pos: [LX, 0, -1.86], yaw: 0, head: [2, 0, 0], chest: [0, 0, 0], L: FOLD('L'), R: FOLD('R'), ex: 'bored' }, { cut: true }],
]);
function silks(t) {                                          // there is always a wind when a man describes a woman in a garden
  const c = FE.parts.chest, a = wpos(c, [0.1, 0.54, -0.07]), w = t * 1.0; SCARF.set((u, v) => { const L = 1.25 * u, q = 0.05 + 0.13 * Math.sqrt(u), s = Math.sin(u * 6.2 - w * 5.2), r = Math.sin(u * 9.5 - w * 7 + v * 1.4); return [a[0] - 0.2 * (1 - u) ** 6 + L * 0.92, a[1] + 0.05 * u + 0.1 * u * s + (0.5 - v) * 2 * q * (0.85 + 0.15 * r), a[2] - 0.04 - 0.22 * u + 0.1 * u * Math.cos(u * 5 - w * 4.6) + 0.03 * r * u]; });
  const b = wpos(FE.parts.pelvis, [0.08, 0.02, -0.1]); TRAIN.set((u, v) => { const k = v ** 0.85, s = Math.sin(v * 4.4 + u * 3 - w * 5), y = 0.02 + (b[1] - 0.02) * (1 - v) + 0.24 * u * v * v; return [b[0] + 0.05 + u * (0.04 + 0.72 * k) + 0.035 * s * v, y + 0.03 * s * u * v, b[2] - 0.05 - 0.14 * u * v + 0.055 * Math.sin(u * 7 - w * 5.6 + v * 2) * v]; });
}

// ------------------------------------------------------------------ pose(t)
const GHS = [[-0.7, 0, -1.2, 9, 1.0], [0.7, 0, -1.25, -9, 1.0], [0.02, 0.24, -2.0, 0, 1.14]], LHS = [[-0.5, 0, -2.5, 6, 0.99], [0.5, 0, -2.52, -6, 0.99], [0.03, 0.2, -2.92, 0, 1.12]];
function pose(t0) {
  const t = U(t0), show = (c, on) => { c.root.visible = on; return on; }, suite = t < GD || inn(t, C5, GH) || inn(t, C8, C9) || inn(t, C10, LF) || inn(t, C14, LN) || t >= CTA0, gar = inn(t, GD, C5) || inn(t, GH, C8), lift = inn(t, LF, C14), line = inn(t, LN, CTA0), seat = inn(t, CTA0, E0);
  LAMP.position.x = LX0(t); for (const g of [SUITE.g, SOFA, SEATG, LAMP, CAND, DEAD.root]) g.visible = suite; GARDEN.g.visible = gar; LIFT.g.visible = lift; LOBBY.visible = line; LEDGE.g.visible = inn(t, C9, C10); if (t >= CTA0) SOFA.visible = false;
  if (show(DO, t < C2 || inn(t, C3, GD) || inn(t, C5, GH) || inn(t, C10, LF) || seat)) {
    const P = dH(t); for (const s of STAND) s.visible = !seat; LAP.visible = seat;
    if (inn(t, T('nono') - 0.1, C6)) { const x = t - T('nono'), k = Math.sin(x * 2 * Math.PI / 0.47 + 0.5) * ez(t, T('nono') - 0.06, T('nono') + 0.08); P.R = WAG(k); P.head = add3(P.head, [0, -11 * k, 0]); }
    if (inn(t, 0.4, SHUT)) P.R = upFan(add3(CH.w, [0, 0.006 * Math.sin(t * 16), 0]), 0.07 * Math.sin(t * 16));
    K.play(DO, t, P, { stare: seat }); FAN.set(clamp(fanK(t), 0, 1.06)); FAN.g.quaternion.copy(FAN.base).multiply(_q.setFromAxisAngle(_z, -leanAt(t) * D2R)); FAN.g.visible = !inn(t, T('candel') - 0.1, T('armario') - 0.02); VEIL.set();
  } VEIL.mesh.visible = DO.root.visible;
  if (show(RE, t < C2 || inn(t, C3, GD) || inn(t, C5, GH) || inn(t, C10, LF) || inn(t, TH, E0) || line)) {
    if (line) K.play(RE, t, poseG(4, t), { mute: true }); else {
      const P = rH(t); if (inn(t, C3, C3 + 0.6)) { const k = Math.sin(Math.PI * clamp((t - C3) / 0.52)); P.hipL = [-20 * k, 0, 2]; P.kneeL = 26 * k; P.hipR = [8 * k, 0, -2]; }
      if (inn(t, C10, TE('esposa') + 0.05) && P.ex.startsWith('teeth')) { P.ex = venv('reed', t) > 0.24 ? 'teethA' : 'teethB'; P.head = add3(P.head, [-1.5 * venv('reed', t), 0, 0]); K.play(RE, t, P, { mute: true }); } else { if (inn(t, TH, E0)) P.R = rl(0, shakeY(t)); K.play(RE, t, P); }
    } }
  if (show(HO, inn(t, C2, C3) || inn(t, C9, C10) || inn(t, CTA0, TH) || t >= E0)) K.play(HO, t, hH(t));
  if (show(WA, inn(t, C2, C3) || inn(t, C8, C9) || inn(t, C14, LN) || inn(t, CTA0, E0))) { const P = wH(t); if (inn(t, C8, TE('three') - 0.1)) { const x = t - C8; P.R = { ...WRITE, w: add3(WRITE.w, [0.012 * Math.sin(x * 21) - 0.03 * ((x * 1.5) % 1), 0.006 * Math.sin(x * 34), 0]) }; } if (inn(t, TH, E0)) P.R = wl(0, shakeY(t)); K.play(WA, t, P); } NB.visible = t < LN; PEN.visible = inn(t, C8, C9);
  if (show(FE, gar || lift || line)) { K.play(FE, t, line ? poseG(1, t) : fH(t), { mute: !line, stare: gar }); } DAG.visible = gar; SCARF.mesh.visible = TRAIN.mesh.visible = gar; if (gar) { silks(t); GARDEN.set(t); }
  G.forEach((g, i) => { if (i === 1 || i === 4) return; if (show(g, line)) K.play(g, t, poseG(i, t), { mute: true }); });
  // three horses, facing the front, thinking about something else
  HORSE.forEach((h, i) => {
    const on = inn(t, GH, C8) || lift; h.root.visible = on; if (!on) return; const [x, y, z, r, k] = (lift ? LHS : GHS)[i], x0 = t - (lift ? OPEN1 : GH), s = i * 2.1; h.root.position.set((lift ? LX : GX) + x, y, z); h.root.rotation.y = r * D2R; h.root.scale.setScalar(k); h.root.rotation.z = lift && i === 0 ? 0.014 * bump(x0, 0.5, 0.86, 0.14) : 0;
    const br = Math.sin(t * 1.5 + s), P = { np: 1.2 * br, ny: 0, hp: -14 + 1.5 * br, hy: -r * 0.6, hr: 0, b: 0.34 }; if (lift) { P.hp = -9 + 1.2 * br; if (i === 0) P.el = bump(x0, 0.32, 0.6, 0.09); if (i === 1) { const q = bump(x0, 0.52, 3, 0.22); P.hy += -17 * q; P.hr = -5 * q; } if (i === 2) P.b = 0.34 + 0.66 * bump(x0, 0.16, 0.34, 0.07); } else { if (i === 0) P.er = bump(x0, 0.75, 1.05, 0.1); if (i === 1) P.b = 0.34 + 0.66 * bump(x0, 0.95, 1.15, 0.07); if (i === 2) { P.hp = -6 + 1.5 * br; P.hr = 4 * bump(x0, 0.4, 3, 0.4); } } h.pose(P);
  });
  LIFT.open(ez(t, OPEN0, OPEN1)); LIFT.needle.rotation.z = lerp(0.95, -0.55, ez(t, LF - 0.1, LF + 0.1)); LEDGE.set(t - C9); LEDGE.cabs[1].position.x = 24 - 1.1 * (t - C9);
}
const _q = new THREE.Quaternion(), _z = new THREE.Vector3(0, 0, 1), shakeY = (t) => 0.034 * Math.sin((t - TH) * 2 * Math.PI * 1.9) * ez(t, TH + 0.05, TH + 0.2) * (1 - ez(t, TE('thank') - 0.35, TE('thank')));

// ------------------------------------------------------------------ the camera
const A = look(EA, [0.085, 1.4, 0], 38, 0.45), S2 = look(S2E, [0.12, 0.8, 2.0], 53, 0.03, { lit: { focus: [0.1, 0.6, 1.9], shadow: 3.2, sun: [-0.5, 0.8, -0.4] } }), S2B = look(S2BE, [-0.33, 1.57, 2.52], 36, 0.4), S3 = look(S3E, [0.22, 1.41, 0], 38, 0.25), G1 = look(G1E, [GX + 0.03, 1.4, 0], 38, 0.25), S5 = look(S5E, [0.05, 1.45, 0], 36, 0.35), S6 = look(S6E, [0.225, 1.43, 0], 37, 0.25), G2 = look(G2E, [GX, 1.4, 0], 42, 0.04), S8 = look(S8E, [0.48, 1.4, 2.6], 38, 0.25), SV = look(add3([VX, 0, 0], VE), [VX + 1.25, -0.22, 0.37], 61.6, 0.015), S10 = look(S10E, [0.13, 1.47, 0], 36, 0.3), S11 = look(S11E, [-0.06, 1.3, 0], 43, 0.12), S12 = look([0.42, 1.6, 1.62], [0.42, 1.48, 0], 34, 0.35), SF = look([LX, 1.5, 3.25], [LX, 1.46, -1.5], 38, 0.03), S14 = look(S14E, [0.53, 1.42, 2.6], 38, 0.3), SL = look(LUE, [OX, 1.44, -0.6], 35.5, 0.02), SA = look(EFC, [OX - 0.41, 1.5, -0.2], 34, 0.3), ST = look([0.48, 1.5, 2.75], [0.48, 1.33, 0.5], 40, 0.14), SE = look(EH, [HE[0], 1.56, HE[2]], 36, 0.4);
const SL2 = nudge(SL, 0.05), shots = [
  [0, A, nudge(A, 0.04)], [C2, S2, nudge(S2, 0.04)], [C2B, S2B, nudge(S2B, 0.06)], [C3, S3, nudge(S3, 0.06)], [GD, G1, nudge(G1, 0.08)], [C5, S5, nudge(S5, 0.05)], [C6, S6, nudge(S6, 0.05)], [GH, G2, nudge(G2, 0.05)], [C8, S8, nudge(S8, 0.05)], [C9, SV, nudge(SV, 0.03)], [C10, S10, nudge(S10, 0.07)], [C11, S11, nudge(S11, 0.17)], [C12, S12, nudge(S12, 0.06)], [LF, SF, nudge(SF, 0.05)], [C14, S14, nudge(S14, 0.06)], [LN, SL, nudge(SL, 0.02)], [AL, SA, nudge(SA, 0.06)], [LC, SL, nudge(SL, 0.012)], [C0, nudge(SL, 0.012), SL2], [CTA0, DC.cam, nudge(DC.cam, 0.04)], [TH, ST, nudge(ST, 0.05)], [E0, SE, nudge(SE, 0.05)], [TAIL, A, A],
];
function light(t, cs, prac) {
  const u = U(t), p = (a, c, i, d, k) => prac.put(a, c, i, d, k);
  if (inn(u, GD, C5) || inn(u, GH, C8)) { p([GX - 1.5, 2.6, 1.3], '#c4daff', 2.5, 5.4, 1.25); p([GX + 1.3, 1.6, 1.5], '#8fb0e6', 1.0, 4.4, 1.35); p([GX - 0.7, 2.6, -1.5], '#d8e6ff', 2.2, 3.6, 1.3); p([GX + 1.0, 2.3, -0.5], '#a9c6ff', 1.2, 3.0, 1.4); p([GX, 2.4, -4.6], '#7fa2dc', 2.2, 5.6, 1.3); if (u >= GH) { p([GX, 2.3, 0.6], '#cfe0ff', 1.5, 4.2, 1.3); p([GX - 0.2, 3.0, -0.8], '#c4daff', 0.8, 3.0, 1.3); } return; }
  if (inn(u, LF, C14)) { const k = ez(u, OPEN0, OPEN1); p([LX - 0.72, 1.85, -0.75], '#ffe2bc', 1.05 * k, 3.2, 1.25); p([LX + 0.72, 1.85, -0.75], '#ffdcb0', 1.3 * k, 3.2, 1.25); p([LX, 2.55, -2.9], '#ffe2b0', 1.1 * k, 2.2, 1.3); p([LX, 1.9, 0.9], '#ffeedb', 0.7 * k + 0.3, 3.8, 1.25); p([LX - 1.0, 2.05, -0.75], '#ffc884', 1.3, 2.4, 1.4); p([LX + 1.0, 2.05, -0.75], '#ffc884', 1.3, 2.4, 1.4); p([LX, 2.6, 1.6], '#ffdcb0', 1.3, 4.6, 1.3); return; }
  if (inn(u, LN, CTA0)) { if (inn(u, AL, LC)) { p([OX - 1.3, 2.1, 1.0], '#ffe6c4', 2.1, 3.8, 1.3); p([OX + 0.5, 1.7, 1.2], '#ffd9ac', 0.9, 3.2, 1.35); } else { p([OX - 1.1, 2.5, 1.9], '#ffe6c6', 2.7, 5.2, 1.25); p([OX + 1.2, 2.3, 1.9], '#ffdcb2', 2.0, 5.0, 1.3); } p([OX - 0.6, 3.1, -0.3], '#ffe2b8', 1.8, 3.4, 1.3); p([OX + 0.6, 3.1, -0.3], '#ffe2b8', 1.6, 3.4, 1.3); p([OX, 2.9, -2.5], '#ffd08c', 2.4, 4.4, 1.25); p([OX - 1.5, 1.4, -2.6], '#ffbf7a', 0.9, 2.8, 1.4); p([OX + 1.5, 1.4, -2.6], '#ffbf7a', 0.9, 2.8, 1.4); return; }
  if (inn(u, C9, C10)) { p([VX - 1.1, 2.7, 1.7], '#b9ccff', 3.0, 4.6, 1.25); p([VX + 0.35, 2.1, -0.35], '#ffb974', 2.6, 2.8, 1.3); p([VX - 0.9, 1.7, 1.5], '#c4d4ff', 1.1, 3.0, 1.35); p([VX + 1.0, 0.4, 1.1], '#ffb46a', 0.6, 2.6, 1.4); p([VX + 3.5, 0.6, 1.4], '#8fa8e6', 2.0, 7, 1.2); p([VX, -3.4, 1.8], '#7f98d8', 2.0, 8, 1.2); return; }
  if (inn(u, C2, C3) || inn(u, C8, C9) || inn(u, C14, LN)) { p([-1.2, 2.3, 0.7], '#ffe4c4', 2.4, 4.8, 1.3); p([1.5, 1.9, 0.9], '#ffd2a0', 1.5, 4.0, 1.35); p([-0.0, 1.9, 3.7], '#ffb870', 1.6, 2.8, 1.35); p([-1.9, 1.9, 3.7], '#ffb870', 1.1, 2.6, 1.4); if (u < C2B) { p([0.5, 1.15, 1.35], '#ffdcb0', 2.3, 2.6, 1.25); p([-0.3, 2.6, 1.4], '#ffd9ac', 1.0, 3.4, 1.35); } return; }
  p([LX0(u), 1.62, -1.86], '#ffb46c', u >= CTA0 && u < TH ? 0.6 : 2.0, 3.4, 1.35); p([-0.62, 2.0, -2.45], '#86a8f0', 1.7, 3.0, 1.35); p([1.62, 2.0, -2.45], '#86a8f0', 1.2, 2.6, 1.4);
  if (inn(u, C11, C12)) { p([-1.35, 2.2, -1.2], '#ffc88e', 1.6, 2.8, 1.35); p([-0.5, 2.2, 1.7], '#ffe2c0', 2.4, 4.6, 1.3); p([1.5, 1.8, 1.0], '#ffd0a0', 1.2, 3.8, 1.35); p([-0.8, 2.0, -0.7], '#9db8ff', 0.8, 2.0, 1.4); return; }
  if (inn(u, CTA0, E0)) { p([-0.5, 2.2, 2.3], '#ffe4c4', 2.5, 4.8, 1.3); p([1.7, 2.1, 2.1], '#ffd6aa', 1.7, 4.4, 1.35); p([0.35, 2.1, -0.75], '#ffe0b8', 1.7, 2.3, 1.3); return; }
  if (u >= E0) { p([0.3, 2.2, 1.6], '#ffe4c4', 2.2, 4.4, 1.3); p([2.0, 1.8, 1.1], '#ffc890', 1.1, 3.4, 1.4); p([1.6, 2.1, -0.9], '#9db8ff', 1.2, 2.4, 1.4); return; }
  p([-1.0, 2.1, 1.7], '#ffe4c6', 2.5, 4.8, 1.3); p([1.4, 1.75, 1.5], '#ffd0a0', 1.35, 4.0, 1.35); p([-0.75, 2.1, -0.8], '#9db8ff', 1.1, 2.2, 1.4); if (u < C2) p([0.75, 1.9, -0.05], '#ffd9b0', 0.55, 1.8, 1.4);
}

// ------------------------------------------------------------------ over the picture: the garden is a silent film, and knows it
function overlay(t, X) {
  if (!(inn(t, GD, C5) || inn(t, GH, C8))) return; const { g, W, H } = X; g.save(); const r = g.createRadialGradient(W / 2, H * 0.44, W * 0.42, W / 2, H * 0.44, H * 0.62); r.addColorStop(0, 'rgba(3,6,16,0)'); r.addColorStop(0.55, 'rgba(3,6,16,0.42)'); r.addColorStop(1, 'rgba(3,6,16,0.93)'); g.fillStyle = r; g.fillRect(0, 0, W, H); g.restore();
}

await K.finish({
  pose, shots, light, overlay, tail: TAIL, movers: [FAN.g, DAG], jumps: [], rim: [[-0.5, 0.6, -0.65], '#b4c8f6', (t) => { const u = U(t); return inn(u, GD, C5) || inn(u, GH, C8) ? 1.15 : inn(u, LF, C14) ? 0.35 : inn(u, LN, CTA0) ? 0.4 : 0.8; }],
  grade: (t, G0) => { const u = U(t), gar = inn(u, GD, C5) || inn(u, GH, C8); return { expo: G0.expo * (gar ? 1.12 : inn(u, LF, C14) ? 1.08 : 1.04), con: gar ? 1.2 : 1.16, sat: gar ? 0.66 : 0.92, gain: gar ? [0.93, 1.0, 1.1] : G0.gain }; },
  spk: { dona: ['THE WITNESS', '#eaa79c'], reed: ['MR. REED', '#b7c1d1'], fern: ['LADY FERN', '#84cfa6'] }, proper: { english: 'English', spanish: 'Spanish' },
  hot: /^(english|spanish|happily|green|horses|fifth|lift|allergic|who|sherlock|watson|interpreter|problem)$/,
  hooks: [[-1, C2, ['Do you speak', 'Spanish?'], '#e2493c', 'Spanish?', 0.066, 92]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['BUTLER', 'LADY FERN', 'MRS. REED', 'MAJOR POTTS', 'MR. REED', 'DR. CROWE'][i], at: [0, [0.26, 0.24, 0.33, 0.22, 0.33, 0.24][i], 0.2] })),
  numbers: [[LN, AL, { delay: 0.02, step: 0.035, r: 38 }], [LC, CTA0, { delay: 0.02, step: 0.04, r: 38 }]], count: [C0, C1],
  comment: { a: T('comment') - 0.05, b: TH - 0.02, text: 'It was number', roll: ['1', '2', '3', '4', '5', '6'] }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: TH - 0.02, y: 0.1 },
  thumb: { t: 0.72, cam: look([0.0, 1.5, 1.72], [0.0, 1.36, 0], 40, 0.3), words: [['Do you speak', 0.072, 132, '#f4ecdc'], ['Spanish?', 0.15, 168, '#e2493c'], ['Who did it?', 0.885, 150, '#f4ecdc']] },
  cues: { SNAP: 0.25, SHUT, FIRES: [T('ella') - 0.06, WD('latres', 'tres') - 0.04, T('mujer') - 0.04], C2, C2B, C3, GD, C5, C6, GH, C8, C9, C10, C11, SWING: WD('candel', 'candel') + 0.16, BOXP: WD('armario', 'desde') - 0.02, C12, LF, OPEN0, OPEN1, EAR: OPEN1 + 0.36, HOOF: OPEN1 + 0.55, C14, LN, AL, LC, CTA0, TH, E0, TAIL, C0 },
});
void [toon, ease, headOf, POINTY, FISTY, toWorld, LAMP, boots];
