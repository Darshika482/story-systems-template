// THE ONLY WITNESS, case 5: THE PUPPET. A puppet maker's workshop, at night. There is one witness, and he is happy to talk: it was the butler.
// He is made of wood. His owner, who does his voice, has been dead for an hour. So somebody else in the house is doing it.
// The game: five people on the back stairs, and the puppet is still talking. The film never says what to look at. Everybody's mouth is doing
// something. Only one mouth shuts every time the puppet says a B, an M or a P, because nobody can say those with their lips apart.
import { boot, THREE, toon, clamp, lerp, ez, ease, add3, sub3, lerp3, nrm, bump, wpos, headOf, toWorld, gaze, look, nudge, arm, acting, bare, gloves, tint, EASY, PAPER, SOFT, GRIP, POINTY, FISTY, NIGHT } from '../witness/engine.js';
import { PK, buildDummyHead, buildHangers, buildWorkshop, buildShelves, buildArmchair, buildLampFloor, buildLamp, buildStage, buildStair, group, shawl, pipe, chops, brassButtons, peaked, bob } from './lib/workshop.js';
import { slick, waves, walrus, buildDagger } from '../s7e2/lib/club.js';
import { dressLady, pearls } from '../s7e1/lib/hall.js';
import { notebook } from '../s7e3/lib/theatre.js';

const K = await boot({ preset: { ...NIGHT, sunI: 0.22, hemiI: 0.24, fog: '#07070b', fogN: 7, fogF: 24, top: '#050508', hor: '#0a090d' } });
const { T, TE, WD, DUR, scene, venv } = K;

// ------------------------------------------------------------------ the places
const SX = 40, LX = -40, O = [0, 0, -0.62], OS = [SX, 0, -0.36];
const WS = buildWorkshop(scene), SHELF = buildShelves(WS.G, [2.42, 0, 0.1], -Math.PI / 2), CHAIR = buildArmchair(WS.G, O), FLAMP = buildLampFloor(WS.G, [0.86, 0, -0.95]), STG = buildStage(scene, [SX, 0, 0]), STR = buildStair(scene, [LX, 0, 0]), HANG = buildHangers(scene, 14), LAMP = buildLamp(scene); LAMP.g.scale.setScalar(0.74);

// ------------------------------------------------------------------ the people, and him
const HO = K.holmes(), WA = K.watson();
const PU = K.person({ name: 'puppet', h: 1, belly: 0.9, skin: '#dfab86', hair: '#15121a', hairStyle: 'bald', style: 'suit', suit: { cut: 'dinner', lapel: '#150e14', bow: '#0c0b10', square: true }, top: '#4a1622', pants: '#15121a', years: { age: 0 } }); bare(PU, '#c08c62', 1.12); PU.root.scale.setScalar(0.58);
PU.parts.headJ.children.forEach((o) => { o.visible = false; }); const MUG = buildDummyHead(PU.parts.headJ);
const OW = K.person({ name: 'owner', h: 1.03, belly: 1.06, skin: '#d9b096', hair: '#4a3a30', hairStyle: 'short', style: 'suit', suit: { cut: 'dinner', square: false }, top: '#17161e', pants: '#13121a', browColor: '#3a2c24', years: { age: 1.0, lines: true } }); slick(OW, '#4a3a30'); bare(OW, '#d9b096', 1.14); const KNIFE = buildDagger(OW.parts.chest, [0.052, 0.335, 0.118], [Math.PI / 2 - 0.22, 0, -0.2]);
const G = [
  { name: 'doctor', h: 1.0, belly: 1.0, skin: '#c98f68', hair: '#4a3626', hairStyle: 'short', style: 'suit', suit: { lapel: '#3a3222', vest: '#5a3a24', square: true }, top: '#4a402c', pants: '#2c2620', tie: '#6a2024', glasses: true, browColor: '#3a2a1c', years: { age: 0.9, lines: true } },
  { name: 'widow', h: 0.98, skin: '#e2c2ac', hair: '#4a4248', hairStyle: 'bun', top: '#17141d', browColor: '#4a4248', years: { age: 1.05, lines: true } },
  { name: 'butler', h: 1.06, belly: 0.88, skin: '#dcb498', hair: '#77736c', hairStyle: 'bald', style: 'suit', suit: { cut: 'tails', square: false }, top: '#15151b', pants: '#15151b', browColor: '#66615a', years: { age: 1.25, lines: true } },
  { name: 'niece', h: 0.98, skin: '#eac6ae', hair: '#7a2c1a', hairStyle: 'long', top: '#0f4440', browColor: '#5a2214', years: { age: 0.35 } },
  { name: 'captain', h: 1.02, belly: 1.1, skin: '#cf8f70', hair: '#b0aca2', hairStyle: 'short', style: 'suit', suit: { cut: 'lounge', lapel: '#141a2c', square: false }, top: '#1c2744', pants: '#141a2c', tie: '#11131a', browColor: '#a39f94', years: { age: 1.15, lines: true } },
].map((o) => K.person(o));
dressLady(G[1], '#17141d'); shawl(G[1]); pearls(G[1], '#2c2a36'); pipe(G[0]); dressLady(G[3], '#0f4440'); waves(G[3], '#7a2c1a'); bob(G[3], '#7a2c1a'); pearls(G[3]); chops(G[4], '#b0aca2'); brassButtons(G[4]); peaked(G[4]);
const TASH = (() => { const h = G[4].parts.headJ, n = h.children.length; walrus(G[4], '#b0aca2'); const g = new THREE.Group(), k = h.children.slice(n); g.position.set(0, 0.04, 0.1); k.forEach((o) => { o.position.y -= 0.04; o.position.z -= 0.1; g.add(o); }); h.add(g); return g; })();
gloves(G[2], '#ece6da', 1.14); bare(G[1], '#e2c2ac', 1.12); bare(G[0], '#c98f68', 1.16); bare(G[3], '#eac6ae', 1.12); gloves(G[4], '#ece6da', 1.16);
const BOOK = notebook(WA.parts.armL.hand); BOOK.position.set(-0.045, -0.095, 0); BOOK.rotation.set(0, -Math.PI / 2, 0); const PENCIL = group(WA.parts.armR.hand, [0.04, -0.09, 0.01]); { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.0052, 0.0052, 0.13, 10), toon('#a0702a')); m.rotation.x = 1.0; PENCIL.add(m); }

// ------------------------------------------------------------------ mouths, big enough to be looked at: every one of the five has something to do
const F_ = (x, P, pts, close) => { x.beginPath(); pts.forEach((p, i) => (i === 0 ? x.moveTo(P.x(p[0]), P.y(p[1])) : p.length === 2 ? x.lineTo(P.x(p[0]), P.y(p[1])) : x.quadraticCurveTo(P.x(p[0]), P.y(p[1]), P.x(p[2]), P.y(p[3])))); if (close) x.closePath(); };
function paintMouth(x, P, { w = 9, o = 0, up = 0, lip = '#9a4a44', low = null, teeth = 0, full = 1, tug = 0, cx = 0, cy = -28.5, press = 0 }) {   // degrees: half width, opening, corners up, colours, a tug at one corner
  const q = 1 - 0.3 * press, W = w * (1 - 0.06 * press), L = [cx - W, cy + up - tug], R = [cx + W, cy + up + tug * 0.15], m = cy - 0.5 * up, a = m + o * 0.36, b = m - o * 0.64, tu = 2.5 * full * q, tl = 3.1 * full * q;
  F_(x, P, [L, [cx, 2 * a - (L[1] + R[1]) / 2, ...R], [cx, 2 * b - (L[1] + R[1]) / 2, ...L]], true); x.fillStyle = '#240c0e'; x.fill();
  if (teeth && o > 0.25) { x.save(); x.clip(); x.fillStyle = '#f3ede0'; x.fillRect(P.x(cx - W * 0.92), P.y(a + 1.4), P.s(W * 1.84), P.s(1.4 + Math.min(o * 0.74, teeth))); x.fillStyle = 'rgba(60,30,24,0.32)'; for (let i = -3; i <= 3; i++) x.fillRect(P.x(cx + i * W * 0.235), P.y(a + 1.4), P.s(0.26), P.s(1.4 + Math.min(o * 0.74, teeth))); x.restore(); }
  x.fillStyle = lip; F_(x, P, [L, [cx - W * 0.45, a + tu * 1.25, cx - W * 0.17, a + tu * 1.18], [cx, a + tu * 0.8, cx + W * 0.17, a + tu * 1.18], [cx + W * 0.45, a + tu * 1.25, ...R], [cx, 2 * a - (L[1] + R[1]) / 2, ...L]], true); x.fill();
  x.fillStyle = low || lip; F_(x, P, [L, [cx, 2 * b - (L[1] + R[1]) / 2, ...R], [cx + W * 0.5, b - tl * 1.35, cx, b - tl * 1.2], [cx - W * 0.5, b - tl * 1.35, ...L]], true); x.fill(); x.fillStyle = 'rgba(255,240,230,0.16)'; x.beginPath(); x.ellipse(P.x(cx), P.y(b - tl * 0.55), P.s(W * 0.36), P.s(tl * 0.2), 0, 0, 7); x.fill();
  if (o < 0.3) { x.strokeStyle = 'rgba(36,10,12,0.9)'; x.lineWidth = P.s(0.75); F_(x, P, [L, [cx, 2 * m - (L[1] + R[1]) / 2, ...R]]); x.stroke(); } x.strokeStyle = 'rgba(60,24,18,0.55)'; x.lineWidth = P.s(0.8); for (const [p, s] of [[L, -1], [R, 1]]) { x.beginPath(); x.moveTo(P.x(p[0]), P.y(p[1])); x.lineTo(P.x(p[0] + s * 1.5), P.y(p[1] + (up > 0 ? 1.1 : -1.0))); x.stroke(); }
}
function lips(c) { const F = c.parts.face, d0 = F.draw.bind(F); F.draw = (fn) => d0((x, P) => { fn(x, P); const X = c.exprs[c.expression]; if (X && X.M) paintMouth(x, P, X.M); if (c.who === 'niece') { x.strokeStyle = '#1c0f0c'; x.lineWidth = P.s(0.9); x.lineCap = 'round'; for (const s of [-1, 1]) for (const [a, e, da, de] of X.closed ? [[21, 3.2, 2.2, -1.6], [18, 2.4, 0.8, -2.2]] : [[21.4, 7.2, 3, 1.8], [22, 5.2, 3.2, 0.6]]) { x.beginPath(); x.moveTo(P.x(s * a), P.y(e)); x.lineTo(P.x(s * (a + da)), P.y(e + de)); x.stroke(); } } }); return (base, M) => { const nm = `${base}|${Object.values(M).join(',')}`; c.exprs[nm] ||= { ...c.exprs[base], mouth: 'none', M }; return nm; }; }
const MO = G.map(lips), q_ = (v, n = 8) => Math.round(v * n) / n;

// ------------------------------------------------------------------ when things happen
const cut = (k, d = 0.13) => T(k) - d, W1 = cut('finally'), H1 = cut('ispup'), P1 = cut('calling'), ST = cut('good'), DD = cut('dead'), W2 = cut('talking'), LN = cut('ofive', 0.14), C0 = TE('ofive') + 0.2, C1 = C0 + 5, CTA0 = cut('comment'), WP = cut('called'), HL = cut('ask'), TAIL = TE('ask') + 0.22;
const TURN = WD('dead', 'dead') - 0.24, BACK = TE('dead') + 0.1, WHO = T('said') - 0.1, WICK = TE('ask') + 0.02, BLINKS = [0.34, 2.02, 5.2, 7.36, 9.7, 12.62, 15.6, 17.3, 20.3, 22.3, 26.5, 27.72], CLOSE = [[17.665, 17.785], [18.69, 18.86], [18.965, 19.055], [19.1, 19.185], [19.43, 19.54], [19.645, 19.73]];
const U = (t) => (t >= TAIL ? t - DUR : t), inn = (t, a, b) => t >= a && t < b, dn = (A, k = 0.36) => ({ ...A, w: [A.w[0], A.w[1] - k, A.w[2]], pole: A.pole }), cyc = (n, t, p = 0) => Math.sin(2 * Math.PI * (n * t / DUR + p));
// values that jump, the way a thing on wires does: [[when, value], ...]
const snap = (t, keys, d = 0.1) => { let v = keys[0][1]; for (let i = 1; i < keys.length && t >= keys[i][0]; i++) { const [a, b, dd = d] = keys[i], k = ease.sineInOut(clamp((t - a) / dd)); v = Array.isArray(b) ? lerp3(v, b, k) : lerp(v, b, k); } return v; };

// ------------------------------------------------------------------ the puppet
const PB = 0.58, sit = ([x, y, z], yaw, o = {}) => ({ pos: [x, y - PB * 0.6, z], yaw, pitch: 0, roll: 0, lift: 0, pelvisZ: 0, seat: 0.465, hipL: [-78, 9, 0], hipR: [-78, -9, 0], kneeL: 66, kneeR: 74, ankleL: 22, ankleR: 12, chest: [-2, 0, 0], pelvis: [0, 0, 0], neck: [0, 0, 0], head: [0, 0, 0], L: PLAP('L'), R: PLAP('R'), ex: 'calm', ...o });
function PLAP(sd) { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.17, 0.66, 0.33], f: [-s * 0.15, -0.35, 1], p: [0, -1, 0.1], h: EASY }; }
const KNEE = [O[0] - 0.235, 0.665, O[2] + 0.3], KNEES = [OS[0] - 0.235, 0.665, OS[2] + 0.3], TRUNK = [LX, 0.755, 0.68], EYH = 0.81, eyeOf = (p) => add3(p, [0, 0.47, 0.03]);
const DU = K.duo([0, 0, -0.3], 0, { gap: 0.72, dist: 2.45, y: 1.56, ty: 1.4 }), WWP = [0.16, 0, -0.25], YWP = -12, ARMP = [-0.2, 1.03, 0.27];
const EYE = { S1: [KNEE[0] + 0.03, 1.04, KNEE[2] + 0.9], P1: [KNEE[0] + 0.52, 1.1, KNEE[2] + 0.98], DD: [O[0] - 0.1, 1.24, O[2] + 2.3], LN: [LX, 1.34, 2.5], WP: [0.02, 1.52, 1.24] };
const at = (P, w) => gaze(P.pos, P.yaw, w, EYH);
function posePup(t0) {
  const t = U(t0), v = venv('puppet', t), blink = BLINKS.reduce((a, b) => Math.max(a, bump(t, b, b + 0.09, 0.05)), 0), M = { jaw: clamp(v * 1.3), eyes: [0, 0, 0], lid: 0.27, brow: 0, tilt: 0 }; let P;
  if (t < W1) {                                                                 // in the dark, at you
    P = sit(KNEE, 4); const e = at(P, EYE.S1), roll = snap(t, [[-9, 0], [0.5, 9, 0.7], [2.16, -5, 0.2]]); P.head = add3(e, [-3.4 * v, 0, roll]); M.eyes = snap(t, [[-9, [0, 0, 0]], [2.1, [23, 2, 0]], [2.68, [0, 0, 0]]], 0.07); M.brow = snap(t, [[-9, 0], [1.08, 0.5], [2.1, 1.15]], 0.09); M.lid = snap(t, [[-9, 0.27], [2.1, 0.12]], 0.1); M.jaw = Math.max(M.jaw, 0.07);
  } else if (inn(t, H1, ST)) {                                                  // who are you calling a puppet?
    P = sit(KNEE, 10); const e = at(P, EYE.P1), s = T('calling') - 0.02; P.head = add3(snap(t, [[-9, [4, -38, 0]], [s, e]], 0.13), [-3.6 * v, 0, snap(t, [[-9, 0], [WD('calling', 'calling'), -7, 0.16]])]); M.eyes = snap(t, [[-9, [-14, 0, 0]], [s + 0.02, [0, 0, 0]]], 0.06); M.tilt = snap(t, [[-9, 0], [s, 15]], 0.08); M.brow = snap(t, [[-9, 0], [s, -0.75]], 0.08); M.lid = snap(t, [[-9, 0.25], [s, 0.33]], 0.08);
    const k = ez(t, WD('calling', 'you') - 0.1, WD('calling', 'you') + 0.14); P.R = { w: lerp3([-0.17, 0.66, 0.33], [-0.02, 1.03, 0.235], k), f: nrm(lerp3([0.15, -0.35, 1], [0.9, 0.35, 0.12], k)), p: nrm(lerp3([0, -1, 0.1], [0, -0.1, -1], k)), h: k > 0.5 ? PAPER : EASY }; P.chest = [-2 - 3 * k, 0, 0];
  } else if (inn(t, ST, DD)) {                                                  // an hour ago: what a double act
    P = sit(KNEES, 9); const e = at(P, [SX - 0.1, 1.24, OS[2] + 2.3]), h = 0.5 + 0.5 * Math.sin((t - ST) * 2 * Math.PI * 4.6), L = snap(t, [[-9, 1], [WD('good', 'very') + 0.02, 0, 0.2]]); P.head = add3(e, [lerp(3, -13 + 5 * h, L), 0, lerp(-7, 5, L)]); P.chest = [lerp(-1, -5 + 2 * h, L), 0, 0]; M.jaw = L * (0.45 + 0.5 * h); M.lid = lerp(0.2, 0.55, L); M.brow = 0.8; const k = 1 - L; P.L = { w: lerp3([0.17, 0.66, 0.33], [0.33, 1.02, 0.27], k), f: nrm(lerp3([-0.15, -0.35, 1], [0.6, 0.75, 0.3], k)), p: nrm(lerp3([0, -1, 0.1], [0, 0.2, 1], k)), h: PAPER };
  } else if (inn(t, DD, W2)) {                                                  // and now
    P = sit(KNEE, 9); const e = at(P, EYE.DD), o = at(P, [O[0] + 0.1, 1.2, O[2] + 0.12]); P.head = snap(t, [[-9, add3(e, [3, 0, -7])], [TURN, [clamp(o[0], -14, 14) - 2, clamp(o[1], -88, 88), 0], 0.42], [BACK, add3(e, [2, 0, 0]), 0.34]]); M.eyes = snap(t, [[-9, [0, 0, 0]], [TURN - 0.12, [25, 0, 0], 0.08], [BACK - 0.08, [-20, 0, 0], 0.08], [BACK + 0.2, [0, 0, 0], 0.1]]); M.lid = 0.2; M.brow = snap(t, [[-9, 0.8], [TURN, 0], [BACK + 0.3, 0.9]], 0.12); P.L = { w: [0.33, 1.02, 0.27], f: nrm([0.6, 0.75, 0.3]), p: nrm([0, 0.2, 1]), h: PAPER }; const k = ez(t, TURN - 0.25, TURN + 0.1); P.L = { w: lerp3(P.L.w, [0.17, 0.66, 0.33], k), f: nrm(lerp3(P.L.f, [-0.15, -0.35, 1], k)), p: nrm(lerp3(P.L.p, [0, -1, 0.1], k)), h: k > 0.5 ? EASY : PAPER };
  } else if (inn(t, LN, CTA0)) {                                                // on his box, in front of all five
    P = sit(TRUNK, 0); const e = at(P, EYE.LN), b = WD('blame', 'butler'), you = WD('blame', 'i') - 0.02, put = WD('blame', 'put'), bye = WD('blame', 'bye') - 0.06; P.head = add3(snap(t, [[-9, e], [T('whodid') + 0.1, add3(e, [-4, 16, 5]), 0.2], [T('blame') - 0.12, add3(e, [-27, -13, 5]), 0.16], [you, e, 0.14], [put, add3(e, [5, 0, -5]), 0.12], [bye, add3(e, [0, 0, 9]), 0.14], [bye + 1.0, e, 0.3]]), [-3.2 * v, 0, 0]);
    M.eyes = snap(t, [[-9, [0, 0, 0]], [T('whodid') + 0.02, [16, 6, 0]], [T('blame') - 0.2, [-7, 15, 0]], [you, [0, 0, 0]]], 0.07); M.brow = snap(t, [[-9, 0.1], [T('blame') - 0.15, 0.9], [put, -0.5], [bye, 1]], 0.09); M.tilt = snap(t, [[-9, 0], [put, 13], [bye, 0]], 0.08);
    const k = ez(t, T('blame') - 0.1, T('blame') + 0.12) * (1 - ez(t, you + 0.02, you + 0.24)), wv = ez(t, bye - 0.06, bye + 0.14) * (1 - ez(t, bye + 0.72, bye + 1.0)), wag = Math.sin((t - bye) * 2 * Math.PI * 3.4); const go = (w, d, p, h, z) => ({ w: lerp3([0.17, 0.66, 0.33], w, z), f: nrm(lerp3([-0.15, -0.35, 1], d, z)), p: nrm(lerp3([0, -1, 0.1], p, z)), h: z > 0.4 ? h : EASY }); P.L = wv > 0 ? go([0.3, 1.0, 0.27], [0.32 * wag + 0.1, 1, 0.12], [0, 0, 1], PAPER, wv) : go([0.245, 1.1, 0.24], [-0.3, 1, -0.2], [-0.7, -0.1, -0.7], POINTY, k);
  } else if (inn(t, CTA0, WP)) {                                                // on Watson's arm, following the conversation
    const W = DU.W; P = sit(toWorld(W.pos, W.yaw, ARMP), W.yaw + 4); const e = at(P, DU.eye), h = at(P, add3(DU.H.pos, [0, 1.74, 0])), w = at(P, add3(W.pos, [0, 1.6, 0])), c1 = (g) => [clamp(g[0], -22, 22), clamp(g[1], -80, 80), 0]; P.head = snap(t, [[-9, e], [T('right') + 0.05, c1(h), 0.2], [T('wrong') + 0.2, e, 0.2], [WD('wrong', 'watson') + 0.02, c1(w), 0.2]]); M.lid = 0.24; M.brow = snap(t, [[-9, 0], [WD('wrong', 'watson') + 0.04, 0.9]], 0.1);
  } else {                                                                      // in his ear
    P = sit(toWorld(WWP, YWP, add3(ARMP, [-0.02, 0.05, 0.0])), YWP + 6); const e = at(P, EYE.WP), w = at(P, add3(WWP, [-0.06, 1.56, 0.04])), wh = [clamp(w[0], -20, 20), clamp(w[1], -84, 84), 0]; P.head = add3(snap(t, [[-9, wh], [WHO - 0.14, add3(e, [1, 0, 0]), 0.14], [27.5, add3(e, [0, 0, 7]), 0.3]]), [-3 * v, 0, 0]); M.eyes = snap(t, [[-9, [8, 0, 0]], [WHO - 0.16, [0, 0, 0]], [WD('said', 'said') - 0.05, [-22, 0, 0]], [27.36, [0, 0, 0]]], 0.07); M.brow = snap(t, [[-9, 0.3], [WHO - 0.1, 0], [27.5, 1.1]], 0.1); P.roll = snap(t, [[-9, -6], [WHO - 0.14, 0, 0.16]]); M.lid = 0.2;
  }
  M.lid = Math.max(M.lid, blink); PU.jaw = M.jaw; MUG.set(M); return P;
}

// ------------------------------------------------------------------ the man whose knee it is: before, and after
const SEAT = { seat: 0.435, hipL: [-86, 9, 0], hipR: [-86, -12, 0], kneeL: 86, kneeR: 84, ankleL: 0, ankleR: 0, pelvisZ: 0, pelvis: [0, 0, 0], neck: [0, 0, 0] }, BEHIND = { w: [-0.25, 0.86, 0.1], f: [0.25, 0.25, 0.95], p: [0.9, 0, -0.2], h: SOFT };
function poseO(t) {
  if (t < DD) { const P = { pos: [OS[0] + 0.05, 0, OS[2]], yaw: -3, pitch: 0, roll: 0, lift: 0, ...SEAT, chest: [-3, 0, 0], R: BEHIND, L: dn(arm('open', 'L', { w: [0.34, 1.22, 0.36] }), 0.36), ex: 'grand|shut' }, g = gaze(P.pos, P.yaw, [SX, 1.2, 2.2], 1.24), k = ez(t, WD('good', 'very') - 0.05, WD('good', 'very') + 0.35); P.head = add3(lerp3([4, -26, -4], g, k), [k * 5 * bump(t, WD('good', 'very') + 0.3, DD, 0.3), 0, 0]); return P; }
  return { pos: [O[0] + 0.05, 0, O[2]], yaw: -3, pitch: 0, roll: 0, lift: 0, ...SEAT, chest: [1, 0, 5], head: [21, 10, 17], R: BEHIND, L: { w: [0.43, 0.6, 0.24], f: [0.1, -0.75, 0.6], p: [-0.5, -0.6, 0.2], h: SOFT }, ex: 'closed' };
}
{ const m = lips(OW); m('grand', { w: 11 }); OW.exprs['grand|shut'] = { ...OW.exprs.grand, mouth: 'none', M: { w: 11, o: 0, up: 3, lip: '#a5604f', full: 0.75 } }; }

// ------------------------------------------------------------------ five people on the back stairs
const SPOTS = [[-0.315, 2.0, -0.42], [0.315, 1.985, -0.42], [0, 1.655, 0], [-0.222, 1.33, 0.44], [0.222, 1.335, 0.44]], HGT = [1.0, 0.98, 1.06, 0.98, 1.02], FOLD = (sd) => { const s = sd === 'R' ? -1 : 1; return { w: [s * 0.075, 0.99, 0.22], f: [-s * 0.8, -0.42, 0.25], p: [-s * 0.25, -0.1, -1], h: EASY }; };
const shut4 = (t) => CLOSE.reduce((m, [a, b]) => Math.max(m, t < a ? 1 - (a - t) / 0.05 : t > b ? 1 - (t - b) / 0.06 : 1), 0);
function poseG(i, t) {
  const n = i + 1, s = SPOTS[i], pos = [LX + s[0], s[1] - 1.62 * HGT[i], s[2]], yaw = -s[0] * 16, id = K.idle(G[i], t, 0.6), P = { pos, yaw, pitch: 0, roll: 0, lift: 0, chest: [1, id.sway, 0], hipL: [0, 0, 3], hipR: [0, 0, -3], L: FOLD('L'), R: FOLD('R') }, eh = 1.62 * HGT[i], e = gaze(pos, yaw, EYE.LN, eh), pup = gaze(pos, yaw, [LX, 1.25, 0.75], eh), but = gaze(pos, yaw, [LX + SPOTS[2][0], SPOTS[2][1], SPOTS[2][2]], eh);
  const acc = T('blame') + 0.26 + [0, 0.1, 0.2, 0.34, 0.05][i], a = ez(t, acc, acc + 0.32) * (1 - ez(t, acc + 1.15 + 0.1 * i, acc + 1.6 + 0.1 * i)), cl = (g, y, p) => [clamp(g[0], -p, p), clamp(g[1], -y, y), 0]; let hd = add3(e, [id.head[0] * 0.5, id.head[1] * 0.32, id.head[2] * 0.6]), ex = 'calm';
  if (n === 3) { const w = ez(t, acc + 0.05, acc + 0.3) * (1 - ez(t, acc + 0.9, acc + 1.2)), tw = [15.9, 17.2, 18.45, 19.95, 20.6].reduce((m, b) => Math.max(m, bump(t, b, b + 0.16, 0.08)), 0); hd = add3(hd, [4 * w, 0, 0]); ex = MO[2](w > 0.55 ? 'closed_' : 'calm', { w: 8.6, o: 0, up: -1.1, lip: '#a5685a', low: '#b07464', teeth: 0, full: 0.62, tug: q_(tw * 1.7, 3) }); }
  if (n === 2) { hd = lerp3(hd, cl(but, 34, 24), a * 0.7); const o = 0.5 + 0.34 * Math.sin(t * 2 * Math.PI * 3.1) + 0.24 * Math.sin(t * 2 * Math.PI * 4.7 + 1); hd = add3(hd, [3, 0, 0]); ex = MO[1]('sorry', { w: q_(7.4 - 0.9 * clamp(o), 4), o: q_(3.6 * clamp(o), 3), up: -0.4, lip: '#9a5650', low: '#a8625a', teeth: 0, full: 0.8 }); }
  if (n === 1) { hd = lerp3(hd, cl(but, 34, 24), a * 0.85); const o = clamp(0.5 + 0.8 * Math.sin(t * 2 * Math.PI * 0.86 + 0.6)); ex = MO[0]('squint', { w: q_(7.8 - 1.7 * o, 4), o: q_(1.9 * o, 3), up: -0.2, lip: '#8e4a3a', low: '#9c5646', teeth: 0, full: 0.8, tug: 0, cx: 0.6 }); }
  if (n === 4) { hd = lerp3(hd, cl(but, 14, 5), a * 0.5); const k = shut4(t); ex = MO[3]('warm', { w: 13.2, o: q_(5.4 * (1 - k), 2), up: 2.1, lip: '#a01f30', low: '#b22a3a', teeth: 4.2, full: 1, tug: 0, cx: 0, cy: -29.5, press: q_(k, 4) }); }
  if (n === 5) { hd = lerp3(hd, cl(but, 20, 24), a * 0.85); const b = 0.5 + 0.5 * Math.sin(t * 2 * Math.PI * 1.35 + 2), z = Math.max(0, Math.sin(t * 2 * Math.PI * 0.47 + 0.8)) ** 3 * Math.sin(t * 2 * Math.PI * 5.5); TASH.rotation.z = 0.05 * z + 0.02 * b; TASH.position.y = 0.04 + 0.0045 * b; TASH.scale.set(1 - 0.05 * b, 1 + 0.03 * b, 1); ex = MO[4]('calm', { w: 7, o: q_(1.6 * b, 2), up: 0, lip: '#9a4c40', low: '#a85a4a', teeth: 0, full: 0.9, tug: 0, cx: 0, cy: -33.5 }); }
  P.head = hd; P.ex = ex; return P;
}
G[2].exprs.closed_ = { ...G[2].exprs.calm, closed: true, lid: 0, sclera: false };

// ------------------------------------------------------------------ Holmes and Watson
const act = K.pitch(DU, { last: 'called', lastEx: 'puzz' }), HOLD = { w: [-0.2, 1.05, 0.3], f: [0.35, 0.05, 1], p: [0.15, 1, 0], h: SOFT };
const PW1 = [0.1, 0, -0.62], EW1 = [-0.12, 1.5, 1.32], ww = gaze(PW1, -6, EW1, 1.58), wd = gaze(PW1, -6, [KNEE[0] - 0.4, 1.0, 0.6], 1.58), BK_ = (o = {}) => ({ w: [0.13, 1.17, 0.3], f: [-0.62, 0.35, 0.7], p: [-0.25, 0.8, -0.55], h: GRIP, ...o }), PEN = (o = {}) => ({ w: [-0.05, 1.21, 0.36], f: [0.55, -0.25, 0.8], p: [0.35, -0.6, -0.6], h: POINTY, ...o });
const PW2 = [0.32, 0, 0.1], EW2 = [0.12, 1.5, 1.28], w2 = gaze(PW2, -8, EW2, 1.58), wwp = gaze(WWP, YWP, EYE.WP, 1.58), wpp = gaze(WWP, YWP, [-0.15, 1.5, -0.05], 1.58), GRAB = dn(arm('lapel', 'L'), 0);
const wH = acting({ pos: PW1, yaw: -6, chest: [2, 0, 0], L: BK_(), R: PEN() }, [
  [-9, { head: wd, ex: 'warm' }], [W1, { head: wd, ex: 'eager' }, { cut: true }], [WD('finally', 'a') - 0.1, { head: [24, 6, 0], chest: [4, 0, 0], R: PEN(), ex: 'eager' }, { d: 0.26 }], [WD('finally', 'statement') + 0.02, { head: add3(ww, [-3, 0, 4]), chest: [-1, 0, 0], R: PEN({ w: [-0.12, 1.32, 0.34], f: [0.2, 0.9, 0.35] }), ex: 'proud_' }, { d: 0.3 }],
  [W2, { pos: PW2, yaw: -8, head: add3(w2, [2, 0, 0]), chest: [-3, 0, 0], L: GRAB, R: arm('hang', 'R'), ex: 'jolt' }, { cut: true }], [WD('talking', 'who') - 0.05, { pos: PW2, yaw: -8, head: [2, 46, 0], chest: [-3, 8, 0], L: GRAB, R: arm('hang', 'R'), ex: 'jolt' }, { d: 0.34 }], [WD('talking', 'talking') - 0.14, { pos: PW2, yaw: -8, head: add3(w2, [3, 0, -3]), chest: [-1, 0, 0], L: GRAB, R: arm('hang', 'R'), ex: 'sorry' }, { d: 0.3 }],
  ...act.W.filter(([t]) => t < WP - 0.05).map(([t, P, o]) => [t, { ...P, R: HOLD }, o]),
  [WP, { pos: WWP, yaw: YWP, head: wwp, L: arm('hang', 'L'), R: HOLD, ex: 'calm' }, { cut: true }], [WD('called', 'watson') + 0.02, { pos: WWP, yaw: YWP, head: add3(wwp, [-2, 0, 3]), L: arm('hang', 'L'), R: HOLD, ex: 'puzz' }, { d: 0.22 }], [WHO, { pos: WWP, yaw: YWP, head: [0, 52, 0], chest: [1, 7, 0], L: arm('hang', 'L'), R: HOLD, ex: 'jolt' }, { d: 0.3 }], [WD('said', 'that') + 0.12, { pos: WWP, yaw: YWP, head: [clamp(wpp[0], -20, 26), clamp(wpp[1], -62, 62), 0], chest: [1, 0, 0], L: arm('hang', 'L'), R: HOLD, ex: 'puzz' }, { d: 0.42 }],
]);
const PH1 = [1.42, 0, 0.12], EH1 = [-0.06, 1.62, 0.34], hy = -90 + 8, hl = gaze(PH1, hy, EH1, 1.72), hw = gaze(PH1, hy, [-0.3, 1.58, -1.5], 1.72), PHL = [-0.36, 0, 0.18], EHL = [-0.3, 1.6, 1.36], hh = gaze(PHL, 6, EHL, 1.72), LMP = (o = {}) => ({ w: [0.105, 1.41, 0.27], f: [-0.75, 0.15, 0.6], p: [-0.5, 0.1, -0.85], h: GRIP, ...o });
const hH = acting({ pos: PH1, yaw: hy, chest: [1, 0, 0], L: arm('back', 'L'), R: arm('back', 'R') }, [
  [-9, { head: hw, ex: 'flat' }], [H1, { head: hw, ex: 'flat' }, { cut: true }], [WD('ispup', 'that') - 0.12, { head: add3(hl, [2, 0, 0]), ex: 'tired' }, { d: 0.34 }],
  ...act.H.filter(([t]) => t < WP - 0.05),
  [HL, { pos: PHL, yaw: 6, head: hh, L: LMP(), R: arm('back', 'R'), ex: 'know' }, { cut: true }], [WD('ask', 'one') - 0.05, { pos: PHL, yaw: 6, head: add3(hh, [3, 0, -4]), L: LMP({ w: [0.105, 1.43, 0.275] }), R: arm('back', 'R'), ex: 'know' }, { d: 0.3 }],
]);

// ------------------------------------------------------------------ the ones on strings: what they are looking at
const ROW = [[-0.7, 1.78, -1.45], [-0.36, 2.0, -1.5], [0.12, 2.06, -1.45], [0.46, 1.8, -1.5], [0.8, 1.98, -1.42], [-1.06, 1.62, -1.9], [-0.55, 1.5, -2.0], [0.0, 1.62, -2.0], [0.62, 1.46, -1.95], [1.1, 1.66, -1.9], [-1.15, 2.0, -1.2], [1.2, 1.9, -1.25], [-1.5, 1.8, -0.6], [1.5, 1.74, -0.55]], ROWL = [[-0.74, 1.95, -0.95], [0.75, 1.98, -0.95], [-0.68, 1.48, -0.55], [0.7, 1.46, -0.5]];
function strings(t) {
  const st = inn(t, LN, CTA0), off = inn(t, ST, DD), awake = t >= DD, tgt = t < W1 ? null : inn(t, W2, LN) ? [PW2[0], 1.56, PW2[2]] : inn(t, DD, W2) ? EYE.DD : st ? EYE.LN : inn(t, CTA0, WP) ? DU.eye : inn(t, WP, HL) ? EYE.WP : EHL;
  HANG.forEach((h, i) => { const p = st ? ROWL[i] && [LX + ROWL[i][0], ROWL[i][1], ROWL[i][2]] : t < W1 && i === 7 ? [0.13, 1.44, -2.0] : ROW[i]; if (off || !p) { h.off(); return; } const a = i * 2.4, yaw = awake && tgt ? Math.atan2(tgt[0] - p[0], tgt[2] - p[2]) * 57.3 : 34 * Math.sin(a * 1.7), sw = 1.6 * cyc(5 + i % 3, t, i * 0.31); h.at(p, yaw + sw); h.g.rotation.z = 0.012 * cyc(4 + i % 4, t, i * 0.17); if (awake && tgt) h.look([Math.atan2(p[1] - tgt[1], Math.hypot(tgt[0] - p[0], tgt[2] - p[2])) * 57.3, -sw, 3 * Math.sin(a)]); else h.look([24 + 9 * Math.sin(a), 14 * Math.sin(a * 2.2), 13 * Math.sin(a * 1.3)]); });
}

// ------------------------------------------------------------------ pose(t)
function pose(t0) {
  const t = U(t0), h = hH(t), w = wH(t); if (w.ex === 'proud_') w.ex = 'grand'; const show = { HO: inn(t, H1, P1) || inn(t, CTA0, WP) || t >= HL, WA: inn(t, W1, H1) || inn(t, W2, LN) || inn(t, CTA0, HL), PU: t < W1 || inn(t, P1, W2) || inn(t, LN, HL), OW: inn(t, ST, W2), G: inn(t, LN, CTA0) };
  HO.root.visible = show.HO; WA.root.visible = show.WA; PU.root.visible = show.PU; OW.root.visible = show.OW; if (show.HO) K.play(HO, t, h); if (show.WA) K.play(WA, t, w); if (show.PU) K.play(PU, t, posePup(t0), { mute: true, stare: true, still: true });
  if (show.OW) { const dead = t >= DD; tint(OW.skinMats, '#7f858f', dead ? 0.62 : 0); KNIFE.visible = dead; K.play(OW, t, poseO(t), { mute: true, still: dead, stare: dead }); } G.forEach((g, i) => { g.root.visible = show.G; if (show.G) K.play(g, t, poseG(i, t), { mute: true, stare: i === 3 && inn(t, 17.4, 20.2) }); });
  WS.G.visible = !inn(t, ST, DD) && !show.G; SHELF.g.visible = inn(t, H1, P1); CHAIR.visible = inn(t, DD, W2); FLAMP.g.visible = inn(t, DD, W2); STG.G.visible = inn(t, ST, DD); STR.G.visible = show.G; strings(t); BOOK.visible = PENCIL.visible = inn(t, W1, H1);
  if (inn(t, W1, H1)) { const k = inn(t, WD('finally', 'a') + 0.12, WD('finally', 'statement') - 0.02) ? 1 : 0; PENCIL.position.set(0.04 + 0.004 * k * Math.sin(t * 34), -0.09, 0.01 + 0.004 * k * Math.sin(t * 21)); }
  STG.AU.forEach((a, i) => { a.position.y = [0.72, 0.64, 0.68, 0.74][i] + 0.006 * Math.sin(t * 9 + i * 2); });
  LAMP.g.visible = t >= HL; if (t >= HL) { HO.root.updateMatrixWorld(true); const p = wpos(HO.parts.armL.hand, [-0.055, -0.085, 0]); LAMP.g.position.set(p[0], p[1] - 0.035, p[2] + 0.015); LAMP.set(1 - ez(t, WICK, WICK + 0.13)); }
}

// ------------------------------------------------------------------ the camera
const A = look(EYE.S1, [KNEE[0], 1.085, KNEE[2]], 34, 0.1), CW1 = look(EW1, [0.04, 1.4, -0.62], 40, 0.16), CH1 = look(EH1, [1.42, 1.56, 0.14], 36, 0.14), CP1 = look(EYE.P1, [KNEE[0] + 0.03, 1.02, KNEE[2]], 32, 0.16), CDD = look(EYE.DD, [O[0] - 0.09, 1.03, O[2]], 40, 0.06), CST = look([SX - 0.1, 1.24, OS[2] + 2.3], [SX - 0.09, 1.03, OS[2]], 40, 0.06), CW2 = look(EW2, [0.3, 1.47, 0.1], 40, 0.14), CLN = look(EYE.LN, [LX, 1.34, 0], 36, 0.03), CWP = look(EYE.WP, [0.04, 1.42, -0.2], 40, 0.18), CHL = look(EHL, [-0.35, 1.5, 0.18], 38, 0.2);
const shots = [[0, A, nudge(A, 0.07)], [W1, CW1, nudge(CW1, 0.05)], [H1, CH1, nudge(CH1, 0.05)], [P1, CP1, nudge(CP1, 0.05)], [ST, CST, nudge(CST, 0.05)], [DD, nudge(CDD, 0.05), nudge(CDD, 0.13)], [W2, CW2, nudge(CW2, 0.07)], [LN, CLN, nudge(CLN, 0.03)], [CTA0, DU.cam, nudge(DU.cam, 0.05)], [WP, CWP, nudge(CWP, 0.05)], [HL, CHL, nudge(CHL, 0.05)], [TAIL, A, A]];
const flick = (t) => 1 + 0.1 * cyc(71, t) + 0.07 * cyc(113, t, 0.3) + 0.05 * cyc(187, t, 0.7);
function light(t, cs, prac) {
  const u = U(t), f = flick(u);
  if (u < W1) { prac.put(add3(KNEE, [0.6, 0.26, 0.24]), '#ff9a50', 1.55 * f, 1.8, 1.4); prac.put(add3(KNEE, [-0.55, 0.7, 0.05]), '#7f9cff', 0.55, 1.7, 1.5); prac.put([1.6, 0.5, -1.0], '#ff7a30', 0.5 * f, 2.6, 1.6); return; }
  if (inn(u, W1, H1)) { prac.put([-0.75, 1.7, -0.1], '#ffc07a', 1.8, 3.2, 1.4); prac.put([0.62, 1.35, -2.0], '#ffa85a', 1.7, 2.6, 1.4); prac.put([0.9, 1.9, 0.6], '#8fa6ff', 0.5, 2.8, 1.5); prac.put([-0.5, 1.9, -1.0], '#ffb066', 0.7, 1.8, 1.4); return; }
  if (inn(u, H1, P1)) { prac.put([0.62, 1.95, 0.95], '#ffc07a', 1.7, 3.0, 1.4); prac.put([1.95, 1.75, -0.5], '#ffa85a', 0.9, 1.7, 1.3); prac.put([1.95, 2.1, 0.9], '#ffa85a', 0.7, 1.7, 1.3); prac.put([0.5, 1.4, -0.8], '#8fa6ff', 0.6, 2.4, 1.5); return; }
  if (inn(u, P1, ST)) { prac.put(add3(KNEE, [0.75, 0.55, 0.5]), '#ffa25a', 1.5 * f, 2.2, 1.4); prac.put(add3(KNEE, [-0.4, 0.85, 0.3]), '#8fa6ff', 0.6, 1.8, 1.5); prac.put([-0.3, 2.2, -1.1], '#ffa85a', 0.8, 1.9, 1.3); return; }
  if (inn(u, ST, DD)) { prac.put([SX - 0.1, 2.6, 0.9], '#fff0d0', 2.6, 3.6, 1.2); prac.put([SX - 0.06, 1.75, -0.62], '#ffe0b8', 1.5, 1.5, 1.1); prac.put([SX, 0.25, 0.45], '#ffb060', 1.0, 1.9, 1.4); prac.put([SX - 0.9, 2.1, -0.75], '#ff6a50', 0.9, 2.2, 1.4); prac.put([SX + 0.9, 2.1, -0.75], '#ff6a50', 0.9, 2.2, 1.4); return; }
  if (inn(u, DD, W2)) { prac.put([0.86, 1.5, -0.88], '#ffb468', 1.7, 2.2, 1.4); prac.put([-0.9, 1.7, 0.7], '#9fb4ff', 0.9, 2.9, 1.4); prac.put([0.45, 1.5, 0.45], '#ffd2a0', 1.15, 2.2, 1.3); prac.put([-0.5, 2.3, -0.85], '#c8d2ff', 0.7, 1.7, 1.3); prac.put([0.3, 2.35, -0.85], '#ffc890', 0.6, 1.7, 1.3); return; }
  if (inn(u, W2, LN)) { prac.put([-0.3, 1.3, 0.95], '#ffc27a', 1.75 * f, 2.4, 1.3); prac.put([1.0, 1.95, 0.0], '#8fa6ff', 0.9, 2.2, 1.4); prac.put([-0.2, 2.3, -0.8], '#c8d2ff', 0.8, 1.9, 1.3); prac.put([0.8, 2.2, -0.8], '#c8d2ff', 0.6, 1.7, 1.3); return; }
  if (inn(u, LN, CTA0)) { const x = LX; prac.put([x - 0.5, 2.5, 1.5], '#ffe0ba', 1.9, 3.6, 1.2); prac.put([x + 0.62, 2.35, 1.4], '#ffd2a2', 1.4, 3.4, 1.2); prac.put([x, 1.0, 1.75], '#ffe8d0', 0.95, 2.2, 1.3); prac.put([x - 0.52, 2.46, 0.22], '#ffe0ba', 1.05, 1.35, 1.2); prac.put([x + 0.5, 2.46, 0.22], '#ffe0ba', 0.8, 1.35, 1.2); prac.put([x - 0.75, 2.9, -1.2], '#ffc070', 1.2, 2.2, 1.3); prac.put([x + 0.75, 2.9, -1.2], '#ffc070', 1.2, 2.2, 1.3); return; }
  if (inn(u, CTA0, WP)) { prac.put([-0.7, 2.1, 1.0], '#ffe0ba', 2.0, 3.4, 1.3); prac.put([0.95, 2.0, 0.8], '#ffd0a0', 1.6, 3.0, 1.3); prac.put([0.0, 1.35, 0.8], '#ffe8d0', 0.8, 1.8, 1.3); prac.put([0.62, 1.35, -2.0], '#ffa85a', 1.1, 2.4, 1.4); prac.put([-0.4, 2.35, -0.95], '#c8d2ff', 0.8, 2.0, 1.3); return; }
  if (inn(u, WP, HL)) { prac.put([-0.55, 1.95, 0.75], '#ffd8a8', 1.4, 2.6, 1.4); prac.put([0.85, 1.7, 0.35], '#ffb468', 0.9, 2.2, 1.4); prac.put([-0.4, 2.35, -0.95], '#c8d2ff', 0.8, 2.0, 1.3); prac.put([0.62, 1.35, -2.0], '#ffa85a', 0.9, 2.2, 1.4); return; }
  const w = 1 - ez(u, WICK, WICK + 0.13), p = LAMP.g.position; prac.put([p.x + 0.14, p.y + 0.24, p.z + 0.36], '#ffb866', 0.8 * w * f, 1.9, 1.2); prac.put([0.35, 2.0, 0.0], '#7f9cff', 0.7 * (0.25 + 0.75 * w), 2.0, 1.4); prac.put([-0.4, 2.2, -0.9], '#ffa85a', 0.5 * w, 1.8, 1.4);
}

// ------------------------------------------------------------------ five seconds. He will not stop talking, so the watch goes to the top of the picture
const RY = 0.081, RR = 76;
function overlay(t, { g, W, H, S, serif, GOLD, BONE, BLOOD, fadeIn, shadow, noShadow }) {
  if (t < C0 - 0.02 || t >= C1 + 0.1) return; const u = clamp((t - C0) / 5), left = Math.max(1, 5 - Math.floor(t - C0 + 1e-6)), f = (t - C0) % 1, col = left <= 2 ? BLOOD : GOLD, k = fadeIn(t, C0 - 0.02, 0.2) * (1 - ez(t, C1, C1 + 0.1)), r = (RR - 8) * S, q = -Math.PI / 2 + 2 * Math.PI * (1 - u);
  g.save(); g.globalAlpha = k; g.translate(W / 2, H * RY); shadow(26, 4, 0.7); g.fillStyle = 'rgba(8,10,15,0.9)'; g.beginPath(); g.arc(0, 0, RR * S, 0, 7); g.fill(); noShadow(); g.lineWidth = 4 * S; g.strokeStyle = 'rgba(244,236,220,0.2)'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.lineWidth = 7 * S; g.strokeStyle = col; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, q); g.stroke(); g.fillStyle = col; g.beginPath(); g.arc(Math.cos(q) * r, Math.sin(q) * r, 8 * S, 0, 7); g.fill();
  const p = 1 + 0.16 * Math.exp(-f * 10); g.scale(p, p); g.font = serif(84); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = left <= 2 ? BLOOD : BONE; g.fillText(String(left), 0, -3 * S); g.restore();
}

await K.finish({
  pose, shots, light, overlay, tail: TAIL, movers: [MUG.g, MUG.J], rim: [[-0.55, 0.6, -0.6], '#b9c8ff', 0.8], spk: { puppet: ['PUPPET', '#dba27c'] },
  grade: (t, G0) => ({ expo: G0.expo * (U(t) < W1 ? 1.0 : 1.05), con: 1.16, sat: 0.88 }), noFace: (c, t) => c === PU || (c === OW && t >= DD),
  faces: (t) => { const u = U(t), o = PU.root.visible ? [['puppet', wpos(MUG.g), 0.08]] : []; if (!inn(u, ST, DD)) HANG.forEach((h, i) => { if (h.g.visible) o.push(['hanging ' + i, wpos(h.hd), 0.1]); }); if (inn(u, H1, P1)) SHELF.heads.forEach((h, i) => o.push(['shelf ' + i, wpos(h), 0.1])); return o; },
  hot: /^(killed|butler|clear|puppet|good|dead|talking|five|who|prison|bye|number|sherlock|watson|said|ask)$/,
  hooks: [[-1, W1 - 0.02, ['He saw', 'the murder.'], '#e6b65c', 'saw', 0.066, 98]],
  suspects: G.map((c, i) => ({ c, n: i + 1, name: ['DOCTOR', 'WIDOW', 'BUTLER', 'NIECE', 'CAPTAIN'][i], at: [[0, 0.44, 0.2], [0, 0.45, 0.2], [0, 0.44, 0.2], [0, 0.5, 0.2], [0, 0.5, 0.2]][i] })), numbers: [[LN, CTA0, { delay: 0.2, step: 0.1, r: 40 }]],
  comment: { a: T('comment') - 0.05, b: WP - 0.02, text: 'It’s number ', roll: ['1', '2', '3', '4', '5'], step: 0.24, px: 64 }, signs: { right: [HO, WD('right', 'sherlock') - 0.12], wrong: [WA, WD('wrong', 'watson') - 0.12], b: WP - 0.02, y: 0.2 },
  rects: (t, { W, H, S }) => (t >= C0 && t < C1 ? [['watch', [W / 2 - RR * S, H * RY - RR * S, W / 2 + RR * S, H * RY + RR * S]]] : []),
  thumb: { t: 0.9, cam: look(add3(EYE.S1, [0, 0, 0.05]), [KNEE[0], 1.115, KNEE[2]], 36, 0.1), words: [['He knows.', 0.115, 158, '#e6b65c'], ['Who did it?', 0.88, 158, '#f4ecdc']] },
  cues: { W1, H1, P1, ST, DD, W2, LN, C0, CTA0, WP, HL, TAIL, TURN, BACK, WHO, WICK, BLINKS, COUNT: [C0, C1] },
});
void [sub3, headOf, FISTY, PK, HOLD];
