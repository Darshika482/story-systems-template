// HOLMES vs. THE MACHINE, round 11: The Snowman.
// Every frame is seek(t), a pure function of time. Boxing Day, first light, fresh snow on Baker Street. Iris sits on a
// stack of books at the sitting-room window (still in the knitted hat). Across the road stands a snowman that was not
// there last night, and it is looking up at her. Every time she looks away, it is closer. Holmes, in his chair with his
// tea: "Snowmen don't look, Iris." He goes out ("One hour." "You're leaving me alone? With that?!"). Down in the street he
// offers the snowman his cup. "Tea?" "One sugar." Moriarty. "How did you know?" "Snowmen don't breathe." The puff of
// breath was in the very first shot. "Three hours, Holmes." "I know. I watched." He drinks the tea himself; the snowman
// stomps back across the road to where it started, and stares up at the window again. Loop.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, applyPose, poseBlend, walkParts } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildRoom, buildIrisStand, FIRE_X, BACK, DESK, ROOM_X, DOOR_Z0, DOOR_Z1, CEIL } from '../s3e4/lib/sets_221b.js';
import { buildSideTable } from '../s3e7/lib/night.js';
import { buildTree, buildHat, snowC } from '../s3e10/lib/props.js';
import { buildStreet, buildSnowfall, buildSnowman, buildPuffs, buildCup, buildBooks } from './lib/props.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
const WD = (k, w) => { const c = tl.chunks.find((x) => x.key === k); const x = c.words.find((y) => y.w.toLowerCase().startsWith(w)); return x ? x.t : c.start; };

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.dawn = { ...PRESETS.overcast, top: C_('#3e4a64'), hor: C_('#8492aa'), sun: C_('#dfe6f4'), sunI: 0.5, hemiS: C_('#d4def0'), hemiG: C_('#5a5048'), hemiI: 1.05, fog: C_('#6e7a8e'), fogN: 14, fogF: 60, night: 0, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false;
const room = buildRoom(scene);
const GY = -3.4;                                                          // the street, a floor below
const WINX = [DESK[0] - 0.6, DESK[0] + 0.6], WINY = [1.82 - 0.75, 1.82 + 0.75];
const DOORX = [-1.15, -0.05], DX = -0.6;
// the window becomes a real window: a hole in the back wall, the painted street and the solid frame gone
{
  const wall = room.R.children.find((m) => m.isMesh && m.geometry.type === 'PlaneGeometry' && Math.abs(m.position.z - BACK) < 1e-6 && Math.abs(m.position.y - CEIL / 2) < 1e-6 && m.rotation.y === 0);
  const sh = new THREE.Shape(); sh.moveTo(-ROOM_X, 0); sh.lineTo(ROOM_X, 0); sh.lineTo(ROOM_X, CEIL); sh.lineTo(-ROOM_X, CEIL); sh.lineTo(-ROOM_X, 0);
  const h = new THREE.Path(); h.moveTo(WINX[0], WINY[0]); h.lineTo(WINX[0], WINY[1]); h.lineTo(WINX[1], WINY[1]); h.lineTo(WINX[1], WINY[0]); h.lineTo(WINX[0], WINY[0]); sh.holes.push(h);
  wall.geometry = new THREE.ShapeGeometry(sh); wall.position.set(0, 0, BACK);
  const m2 = wall.material.clone(); m2.map = wall.material.map.clone(); m2.map.repeat.set(5 / (2 * ROOM_X), 2.2 / CEIL); m2.map.needsUpdate = true; wall.material = m2;
  const win = room.rain.parent;
  win.children[0].visible = false; win.children[2].visible = false; room.daylight.visible = false;
  const fr = new THREE.MeshToonMaterial({ color: '#efe6d2' });
  for (const [w, h_, x, y] of [[0.08, 1.66, -0.64, 0], [0.08, 1.66, 0.64, 0], [1.36, 0.08, 0, 0.79], [1.36, 0.08, 0, -0.79]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h_, 0.08), fr); m.position.set(x, y, -0.01); win.add(m); }
  const st = new THREE.CanvasTexture(snowC()); st.wrapS = st.wrapT = THREE.RepeatWrapping; st.colorSpace = THREE.SRGBColorSpace;
  room.rain.material.map = st; room.rain.visible = false; room.rainT = st;
}
const street = buildStreet(scene, { back: BACK, gy: GY, win: [WINX[0], WINX[1], WINY[0], WINY[1]], door: DOORX });
const flakes = buildSnowfall(scene, [-7, 8, GY, GY + 8, BACK - 12, BACK - 0.4], 2400);

// Holmes's chair, a little table; Iris on the books at the window; the tree in the corner
const CH = [0.55, 0, -1.85], CRY = -0.55;
const cl = (x, z) => [CH[0] + x * Math.cos(CRY) + z * Math.sin(CRY), 0, CH[2] - x * Math.sin(CRY) + z * Math.cos(CRY)];
const SEAT = cl(0, -0.02), SEATYAW = CRY / Math.PI * 180;
const WT = cl(-0.62, 0.3), WT_H = 0.56;
const wtab = buildSideTable(scene, WT, WT_H);
const books = buildBooks(scene, [DESK[0] - 0.35, 0.79, BACK + 0.3]);
const stand = buildIrisStand(scene);
stand.g.position.set(DESK[0] - 0.35, 0.79 + books.top, BACK + 0.3);
const LENS = stand.j;
const tree = buildTree(scene, [-2.3, 0, -2.0]);
const HAT = buildHat(scene);
const SAUCER = buildCup(scene); SAUCER.cup.visible = false;
const CUP = buildCup(scene); CUP.g.children[0].visible = false; CUP.g.children[1].visible = false;
const SM = buildSnowman(scene);
const PUFFS = buildPuffs(scene, 14);

const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  sigh: { eye: [4.0, 3.2], brow: [[19, 5], [19, 5]], mouth: 'line' },
  sly: { eye: [4.0, 3.6], brow: [[17, 3], [22, -2]], mouth: 'smirk' },
  cosy: { eye: [4.0, 2.4], brow: [[17, 2], [17, 2]], mouth: 'smirk' },
});
patchRim(scene);
const prac = new Practicals(scene, 8);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _r = new THREE.Vector3(), _q = new THREE.Quaternion();
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const D2R = Math.PI / 180;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) / D2R;
const toLocal = (pos, yaw, w) => { const dx = w[0] - pos[0], dz = w[2] - pos[2], y = yaw * D2R; return [dx * Math.cos(y) - dz * Math.sin(y), w[1] - pos[1], dx * Math.sin(y) + dz * Math.cos(y)]; };
const angLerp = (a, b, k) => a + (((b - a + 540) % 360) - 180) * k;

// ------------------------------------------------------------------ beat times
const LOOKING = T('looking'), DONT = T('dont'), NARR = T('narr'), CLOSER = T('closer'), OUT = T('out'), ALONE = T('alone');
const BYE = T('bye'), HELP = T('help'), TEA = T('tea'), SUGAR = T('sugar'), MORI = T('mori'), HOW = T('how');
const BREATHE = T('breathe'), HOURS = T('hours'), WATCHED = T('watched');
const TOPIN = TE('narr') + 0.3;
const N_OVER = WD('narr', 'overnight') - 0.1, N_IRIS = WD('narr', 'iris') - 0.1, C_NOW = WD('closer', 'and') - 0.05;
const SIP0 = LOOKING + 0.35, SIP1 = TE('looking') + 0.1;                 // a sip while she complains
const RISE0 = OUT - 0.1, RISE1 = RISE0 + 0.75;                          // up, with his tea
const DOOR_T = BYE - 0.25;                                              // at the door, turned to her
const EXIT0 = TE('bye') + 0.1, EXIT1 = EXIT0 + 0.9;                     // out
const OUT0 = HELP - 0.35, OPEN1 = OUT0 + 0.35, ARRIVE = TEA - 0.15;      // the front door; out into the snow
const OFFER0 = TEA - 0.1, OFFER1 = TE('sugar') + 0.35;
const FB0 = WD('breathe', 'breathe') - 0.05, FB1 = TE('breathe') + 0.5;   // the very first shot again
const inFB = (t) => t >= FB0 && t < FB1;
const FBT = (t) => 1.0 + (t - FB0);
const SCORE_T = FB1 + 0.05;
const SIP2 = TE('watched') + 0.1, SIP3 = SIP2 + 0.9;                    // he drinks it himself
const RET0 = SIP2 + 0.5, RET1 = RET0 + 1.65;                            // the snowman stomps off; cut
const TURN1 = RET1 + 0.65;                                              // back in its place, facing the window
const HBACK0 = RET0 + 0.5, HBACK1 = HBACK0 + 2.0;
const SMJ1 = N_IRIS + 0.2, SMJ2 = RISE1 + 1.0;                          // it moves while no one is looking

// ------------------------------------------------------------------ the snowman: where, which way, how it feels
const SM_A = [1.55, GY, BACK - 10.05], SM_B = [1.45, GY - 0.12, BACK - 6.4], SM_C = [0.95, GY, BACK - 2.95];
const H_EXT = [SM_C[0] - 0.62, GY, SM_C[2] + 0.5];
const HALL = [DX, GY, BACK + 0.55], STEP = [DX, GY, BACK - 0.95];
const SM_TALK = tl.chunks.filter((c) => c.who === 'moriarty');
function smState(t) {
  let pos = SM_A, yaw = 0, hop = 0;
  if (t >= SMJ1) pos = SM_B;
  if (t >= SMJ2) pos = SM_C;
  if (t >= OUT0 && t < RET0) yaw = -28 * ez(t, ARRIVE - 0.5, ARRIVE + 0.3);
  if (t >= RET0 && t < RET1 + 0.1) {
    // a huffy about-turn and away across the road, in hops
    const turn = ez(t, RET0, RET0 + 0.35, ease.sineInOut);
    yaw = lerp(-28, -180, turn);
    const u = clamp((t - RET0 - 0.3) / 1.35, 0, 1), n = 4;
    const ph = u * n, k = Math.floor(ph), f = ph - k;
    const dest = lerp3(SM_C, SM_A, 0.32);
    pos = lerp3(SM_C, dest, Math.min(1, (k + ease.sineInOut(f)) / n));
    hop = u > 0 && u < 1 ? Math.sin(Math.PI * f) : 0;
    if (pos[2] < street.NEAR) pos = [pos[0], GY - 0.12 * clamp((street.NEAR - pos[2]) / 0.3, 0, 1), pos[2]];
  }
  if (t >= RET1 + 0.1 && t >= SMJ2) {
    pos = SM_A;
    const u = clamp((t - RET1 - 0.1) / (TURN1 - RET1 - 0.1), 0, 1), n = 3;
    yaw = lerp(-180, 0, ease.sineInOut(u));
    hop = u > 0 && u < 1 ? Math.abs(Math.sin(Math.PI * u * n)) * 0.6 : 0;
  }
  const talk = Math.max(0, ...SM_TALK.map((c) => (t >= c.start - 0.05 && t <= c.end + 0.05 ? 1 : 0))) * venv('moriarty', t);
  let scowl = 0.35 * bump(t, HOW - 0.2, DUR - 1.5, 0.3) + 0.4 * bump(t, HOURS - 0.1, DUR - 1.5, 0.3) + 0.25 * bump(t, WATCHED + 0.3, DUR - 1.5, 0.3);
  const shiv = 0.006 + 0.02 * bump(t, SUGAR - 0.1, TE('how') + 0.3, 0.2) + 0.009 * bump(t, HOURS - 0.1, TE('hours') + 0.2, 0.2);
  return { pos, yaw, hop, talk, scowl: clamp(scowl, 0, 1), shiv };
}
function smLookAt(t, P) {
  // up at her window; at Holmes when he's out there; ahead when it stomps off
  let tg = add3(LW, [0, 0.1, 0]);
  const atH = bump(t, ARRIVE - 0.6, RET0 + 0.1, 0.35);
  tg = lerp3(tg, P.hHead, atH);
  return tg;
}
function applySnowman(t, P) {
  const S = smState(t);
  SM.root.position.set(S.pos[0], S.pos[1] + 0.12 * S.hop, S.pos[2]);
  SM.root.rotation.set(0, S.yaw * D2R, 0);
  SM.body.rotation.set(S.shiv * Math.sin(t * 71), 0, S.shiv * Math.sin(t * 83 + 1) + 0.08 * S.hop * Math.sin(t * 9));
  SM.root.updateMatrixWorld(true);
  const off = (t >= RET0 && t < TURN1) ? null : smLookAt(t, P);
  SM.head.rotation.order = 'YXZ';
  if (off) {
    SM.head.parent.updateMatrixWorld(true);
    const hw = SM.head.getWorldPosition(_r).toArray();
    const ly = Math.atan2(off[0] - hw[0], off[2] - hw[2]) - S.yaw * D2R;
    const ny = Math.atan2(Math.sin(ly), Math.cos(ly));
    const lp = Math.atan2(off[1] - hw[1], Math.hypot(off[0] - hw[0], off[2] - hw[2]));
    SM.head.rotation.set(-clamp(lp, -0.4, 0.62) * 0.85, clamp(ny, -1.1, 1.1), 0.04 * Math.sin(t * 0.9));
  } else SM.head.rotation.set(-0.1, 0, 0);
  SM.hat.rotation.set(-0.08 + 0.05 * S.hop, 0, 0.1 + 0.4 * S.shiv * Math.sin(t * 60));
  SM.face(clamp(S.talk * 1.3, 0, 1), S.scowl);
  SM.arms.forEach((a, i) => { const s = i ? 1 : -1; a.rotation.z = s * (-0.55 + 0.35 * S.hop + 0.15 * S.scowl) + 3 * S.shiv * Math.sin(t * 50 + i); });
  return S;
}
const smMouth = () => wpos(SM.mouth, [0, 0.0, 0.05]);
const smHead = () => wpos(SM.head, [0, 0, 0]);

// breath: puffs from the snowman (on a slow rhythm, and as Moriarty talks) and from Holmes when he talks outside
const SM_PUFF = (() => {
  const e = [];
  for (let x = 1.2; x < DUR; x += 2.4) if (!SM_TALK.some((c) => x > c.start - 0.6 && x < c.end + 0.6) && !(x > RET0 - 0.5 && x < TURN1 + 0.1)) e.push(x);
  for (const c of SM_TALK) for (let x = c.start + 0.05; x < c.end; x += 0.75) e.push(x);
  e.push(TURN1 + 0.3);
  return e.flatMap((x) => [x, x - DUR]).sort((a, b) => a - b);
})();
const H_PUFF = tl.chunks.filter((c) => c.who === 'holmes' && c.start > OUT0).flatMap((c) => { const o = []; for (let x = c.start + 0.05; x < c.end; x += 0.6) o.push(x); return o; });
const PUFF_L = 1.6;
let LW = [0, 0, 0];

// ------------------------------------------------------------------ Holmes
const talkH = (() => {
  const CHK = tl.chunks.filter((x) => x.who === 'holmes');
  const voice = (t) => CHK.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05);
  const env_ = (t) => venv('holmes', t);
  function talkExpr(base, open) {
    const lv = Math.round(clamp(open, 0, 1) * 6), name = `${base}~${lv}`;
    if (!HO.exprs[name]) HO.exprs[name] = { ...HO.exprs[base], mouth: 'talk', open: lv / 6 };
    return name;
  }
  return { env: env_, face(t, quiet) { if (REAL_FB || !voice(t)) return quiet; return talkExpr(quiet, Math.max(env_(t + 0.03), 0.85 * env_(t - 0.02)) * 0.8); } };
})();
let REAL_FB = false;
const STANDF = cl(-0.05, 0.42), W1 = [-0.45, 0, -1.05];
const DOORP = [-ROOM_X + 0.45, 0, (DOOR_Z0 + DOOR_Z1) / 2], OUTP = [-ROOM_X - 0.75, 0, (DOOR_Z0 + DOOR_Z1) / 2];
const MIDP = [-1.4, 0, 0.1];
let MOUTH_S = [0.0, 1.16, 0.2];                                          // his mouth, seated, in his own frame (set below)
let MOUTH_U = [0.0, 1.58, 0.16];                                         // standing
function walkTo(t, t0, t1, pts, yawEnd) {
  const L = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); L.push(d); tot += d; }
  const u = ez(t, t0, t1, ease.sineInOut), d = u * tot;
  let acc = 0, pos = pts[pts.length - 1], seg = L.length - 1;
  for (let i = 0; i < L.length; i++) { if (d <= acc + L[i]) { pos = lerp3(pts[i], pts[i + 1], (d - acc) / L[i]); seg = i; break; } acc += L[i]; }
  const yw = yawTo(pts[seg], pts[seg + 1]);
  const amt = bump(t, t0, t1, 0.25);
  return { pos, yaw: angLerp(yw, yawEnd, ez(t, t1 - 0.3, t1 + 0.1)), ...walkParts(d / 0.34 * Math.PI, 'walk', amt), head: [4, 0, 0] };
}
const standAt = (pos, yaw) => ({ pos, yaw, hipL: [0, 0, 0], hipR: [0, 0, 0], kneeL: 2, kneeR: 2, ankleL: 0, ankleR: 0, chest: [2, 0, 0], head: [0, 0, 0], armL: { sh: [6, 0, 6], el: -14 }, armR: { sh: [6, 0, -6], el: -14 } });
// tea: the saucer in his left hand, the cup in his right; k lifts the cup to his mouth
function tea(P_, k, mouth, held = [0.1, 1.06, 0.3], fwd = 0) {
  const L = add3(held, [0, 0.03 * fwd, 0.2 * fwd]), Rr = add3(L, [-0.05, 0.035, -0.01]);
  const M = add3(mouth, [0.03, 0.03, 0.12]);
  P_.armL = { ik: L, pole: [0.9, -0.5, -0.4] };
  P_.armR = { ik: lerp3(Rr, M, k), pole: [-0.9, -0.5, -0.3] };
  P_._sip = k;
  return P_;
}
function seated(t) {
  const P_ = { pos: SEAT, yaw: SEATYAW, seat: 0.43, hipL: [-84, 0, 9], hipR: [-84, 0, -9], kneeL: 78, kneeR: 84, ankleL: -6, ankleR: -2, chest: [8, 0, 2] };
  const sip = Math.max(bump(t, SIP0, SIP1, 0.35), bump(t, NARR + 1.2, NARR + 2.6, 0.35), bump(t, DUR - 1.3, DUR + 1, 0.35), bump(t, -1, 0.35, 0.35));
  tea(P_, sip, MOUTH_S, [0.12, 0.8, 0.36]);
  const toI = clamp(yawTo(SEAT, LW) - SEATYAW, -70, 70);
  const lk = bump(t, OUT - 0.3, RISE0 + 0.4, 0.3);
  P_.head = [8 - 14 * sip, lerp(0, toI, lk), 0];
  P_.chest = [8 - 4 * sip, 0, 2];
  let ex = sip > 0.4 ? 'cosy' : 'sly';
  if (t > DONT - 0.1 && t < TE('dont') + 0.3) ex = 'flat';
  P_.expr = talkH.face(t, ex);
  return P_;
}
function poseH(t) {
  if (t < RISE0) return seated(t);
  if (t < RISE1) {
    const A = seated(RISE0 - 0.01), B = tea(standAt(STANDF, SEATYAW + 40), 0, MOUTH_U);
    return { _blend: [A, B, ez(t, RISE0 + 0.1, RISE1, ease.sineInOut)], expr: talkH.face(t, 'flat') };
  }
  const toI = (p) => yawTo(p, LW);
  if (t < EXIT1 + 0.3) {
    let P_;
    if (t < DOOR_T) P_ = walkTo(t, RISE1, DOOR_T, [STANDF, W1, MIDP, DOORP], toI(DOORP) );
    else if (t < EXIT0) P_ = standAt(DOORP, toI(DOORP));
    else P_ = walkTo(t, EXIT0, EXIT1, [DOORP, OUTP], -90);
    tea(P_, 0, MOUTH_U);
    // "Goodbye, Iris!": the cup raised to her
    const wave = bump(t, BYE - 0.2, TE('bye') + 0.15, 0.2);
    if (wave) P_.armR = { ik: lerp3(P_.armR.ik, [-0.22, 1.55, 0.3], wave), pole: [-0.9, -0.5, -0.3] };
    P_.expr = talkH.face(t, t > BYE - 0.3 ? 'sly' : 'flat');
    return P_;
  }
  if (t < OUT0) { const P_ = standAt(OUTP, -90); P_.pos = [-20, 0, 0]; return P_; }
  // outside
  const yS = yawTo(H_EXT, SM_C);
  let P_;
  if (t < ARRIVE) P_ = walkTo(t, OUT0 + 0.1, ARRIVE, [HALL, STEP, H_EXT], yS);
  else if (t < HBACK0) P_ = standAt(H_EXT, yS);
  else P_ = walkTo(t, HBACK0, HBACK1, [H_EXT, STEP, HALL], 180);
  const offer = bump(t, OFFER0, OFFER1, 0.3);
  const sip = bump(t, SIP2, SIP3, 0.3);
  tea(P_, sip, MOUTH_U, [0.1, 1.06, 0.3], offer);
  if (t >= ARRIVE && t < HBACK0) {
    const hl = toLocal(H_EXT, yS, add3(SM_C, [0, 1.47, 0]));
    P_.head = [clamp(-Math.atan2(hl[1] - 1.6, hl[2]) / D2R, -20, 20) - 10 * sip, 0, 0];
  }
  let ex = 'flat';
  if (t >= TEA - 0.1) ex = 'sly';
  if (t >= MORI) ex = 'flat';
  if (t >= BREATHE - 0.1) ex = 'sly';
  if (sip > 0.4) ex = 'cosy';
  P_.expr = talkH.face(t, ex);
  return P_;
}

// ------------------------------------------------------------------ Iris: where her lens looks, how wide
function irisRing(t) {
  const lv = venv('iris', t);
  let k = 0.5 + 0.3 * lv, glow = 0.55 + 0.4 * lv;
  k -= 0.25 * bump(t, CLOSER - 0.1, TE('closer') + 0.3, 0.2);             // a suspicious squint
  k += 0.4 * bump(t, ALONE - 0.1, TE('alone') + 0.3, 0.15);
  k += 0.45 * bump(t, HELP - 0.1, TE('help') + 0.6, 0.1);
  k += 0.5 * bump(t, MORI - 0.05, TE('mori') + 0.4, 0.1);
  k -= 0.2 * bump(t, TE('breathe'), TE('watched') + 0.5, 0.3);
  return [clamp(k, 0, 1), clamp(glow, 0, 1.2)];
}
let ICU_EYE = null;
function irisLook(t, P) {
  // out of the window at the snowman; round at Holmes when he talks to her; at the door when he goes
  let tg = P.sm;
  const atH = Math.max(bump(t, DONT - 0.2, TE('dont') + 0.3, 0.3), bump(t, OUT - 0.3, EXIT1, 0.3));
  tg = lerp3(tg, P.hHead, atH);
  const turn = Math.max(0, ...tl.chunks.filter((c) => c.who === 'iris' && !['looking'].includes(c.key)).map((c) => bump(t, c.start - 0.25, (c.key === 'closer' ? C_NOW : c.end + 0.3), 0.2)));
  return [tg, ICU_EYE ? 0.9 * turn : 0];
}
const shakeK = (t) => bump(t, HELP - 0.1, TE('help') + 0.3, 0.1) + 0.6 * bump(t, MORI, TE('mori') + 0.2, 0.08);

// ------------------------------------------------------------------ pose(ts): everything but the camera
function applyAny(c, P) { if (P._blend) { const [A, B, k] = P._blend; poseBlend(c, A, B, k); } else applyPose(c, P); }
const LENS_W = () => LENS.getWorldPosition(new THREE.Vector3()).toArray();
let LAST = {};
function placePuffs(ts) {
  let n = 0;
  const live = [];
  for (const e of SM_PUFF) { const a = ts - e; if (a >= 0 && a < PUFF_L) live.push(['sm', e, a]); }
  if (HO.root.position.x > -10 && ts >= OUT0) for (const e of H_PUFF) { const a = ts - e; if (a >= 0 && a < PUFF_L) live.push(['h', e, a]); }
  // where each puff left the mouth: the snowman as it stood then (it can move between shots); Holmes as he stands now
  const cur = smState(ts);
  for (const [who, e, a] of live) {
    if (n >= PUFFS.length) break;
    let o, dir;
    if (who === 'sm') {
      const S = smState(((e % DUR) + DUR) % DUR);
      if (Math.hypot(S.pos[0] - cur.pos[0], S.pos[2] - cur.pos[2]) > 0.3) continue;
      o = smMouth(); const hw = smHead(); dir = sub3(o, hw); dir[1] = 0; const L = Math.hypot(dir[0], dir[2]) || 1; dir = [dir[0] / L, 0, dir[2] / L];
    } else {
      o = wpos(HO.parts.headJ, [0, -0.02, 0.14]); const hw = headOf(HO, 0); dir = sub3(o, hw); dir[1] = 0; const L = Math.hypot(dir[0], dir[2]) || 1; dir = [dir[0] / L, 0, dir[2] / L];
    }
    const u = a / PUFF_L;
    const p = add3(add3(o, dir, 0.26 * Math.pow(u, 0.5)), [0, 0.3 * u, 0]);
    const s = PUFFS[n++]; s.visible = true;
    s.position.set(...p); s.scale.setScalar(0.06 + 0.2 * Math.pow(u, 0.55));
    s.material.opacity = 0.62 * ez(a, 0, 0.08) * Math.pow(1 - u, 1.4);
  }
  for (let i = n; i < PUFFS.length; i++) PUFFS[i].visible = false;
}
function pose(ts) {
  stand.g.updateMatrixWorld(true);
  LW = LENS_W();
  const PH = poseH(ts);
  applyAny(HO, PH);
  HO.root.updateMatrixWorld(true);
  const lH = wpos(HO.parts.armL.hand, [0, -0.05, 0.02]), rH = wpos(HO.parts.armR.hand, [0, -0.04, 0.02]);
  const hy = HO.root.rotation.y;
  SAUCER.g.visible = CUP.g.visible = HO.root.position.x > -10;
  SAUCER.g.position.set(...add3(lH, [0, -0.0, 0])); SAUCER.g.rotation.set(0, hy, 0);
  const sipK = PH._sip ?? (PH._blend ? 0 : 0);
  CUP.g.position.set(...add3(rH, [0, -0.02, 0])); CUP.g.rotation.set(-1.1 * sipK, hy, 0);
  const P = { hHead: headOf(HO, 0.02), sm: [0, 0, 0] };
  applySnowman(ts, P);
  P.sm = add3(smHead(), [0, -0.1, 0]);
  placePuffs(ts);
  // Iris, in the hat
  const [rk, rg] = irisRing(ts);
  const sw = stand.sw.getWorldPosition(_v).toArray();
  const [tg0, tw] = irisLook(ts, P);
  const nrm = (a) => { const L = Math.hypot(...a) || 1; return a.map((x) => x / L); };
  const tg = add3(sw, nrm(lerp3(nrm(sub3(tg0, sw)), nrm(sub3(ICU_EYE || tg0, sw)), tw)));
  const sk = shakeK(ts), shud = sk * 0.06 * Math.sin(ts * 47);
  stand.aim(Math.atan2(tg[0] - sw[0], tg[2] - sw[2]) + shud, Math.atan2(-(tg[1] - sw[1]), Math.hypot(tg[0] - sw[0], tg[2] - sw[2])));
  stand.g.rotation.set(shud, 0, 0.5 * shud);
  stand.at(rk, rg);
  LENS.updateMatrixWorld(true);
  HAT.g.position.copy(LENS.localToWorld(_v.set(0, 0.031, -0.004)));
  LENS.getWorldQuaternion(_q); HAT.g.quaternion.copy(_q); HAT.g.rotateZ(0.18); HAT.g.scale.setScalar(0.72);
  // the front door; the room door; snow; the clock; the candles
  street.hinge.rotation.y = -1.35 * (ez(ts, OUT0, OPEN1, ease.cubicOut) * (1 - ez(ts, HBACK1 - 0.2, HBACK1 + 0.4)));
  room.door.rotation.y = -1.25;
  flakes.at(ts);
  room.clock[0].rotation.z = -ts * 0.05; room.clock[1].rotation.z = -ts * 0.6;
  room.rainT.offset.y = ts * 0.05; room.rainT.offset.x = 0.02 * Math.sin(ts * 0.7);
  tree.candles.forEach((c, i) => { const k = 0.9 + 0.12 * Math.sin(ts * 9 + i * 1.7) + 0.06 * Math.sin(ts * 17 + i); c.scale.set(0.01, 0.018 * k, 0.01); });
  LAST = P;
  return P;
}
const at_ = (t, fn) => { pose(t); return fn(); };
// his mouth in his own frame, seated and standing (for the cup)
MOUTH_S = at_(0.1, () => toLocal(SEAT, SEATYAW, wpos(HO.parts.headJ, [0, -0.03, 0.1])));
MOUTH_U = at_(H_EXT_T(), () => toLocal(H_EXT, yawTo(H_EXT, SM_C), wpos(HO.parts.headJ, [0, -0.03, 0.1])));
function H_EXT_T() { return TEA + 0.8; }

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6) => ({ eye, look: tgt, fov, ap });
const nudge = (s, k = 0.06) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const LW0 = at_(0.5, LENS_W);
const HEAD_A = at_(0.5, smHead), HEAD_B = at_(C_NOW + 0.3, smHead), HEAD_C = at_(EXIT1 + 0.5, smHead), HEAD_C2 = at_(SUGAR + 0.3, smHead);
// over Iris's shoulder (hat and all), out of the window at the snowman across the road: the opening, the flashback, the end
const OVER = look(add3(LW0, [0.16, 0.36, 0.45]), add3(HEAD_A, [0, -0.45, 0]), 24, 1.0);
const POVB = look([LW0[0] + 0.14, 1.65, BACK + 0.15], add3(HEAD_B, [0, -0.5, 0]), 28, 1.0);
const POVC = look([DESK[0] + 0.05, 2.3, BACK + 0.06], add3(HEAD_C, [0, -0.5, 0]), 40, 0.9);
// Iris close, turned to the room, the snowy window behind her
const ICU = look(add3(LW0, [-0.3, -0.02, 0.72]), add3(LW0, [0, -0.01, 0]), 32, 1.0);
ICU_EYE = add3(ICU.eye, [0, 0.2, 0]);
// Holmes in his chair with his tea
const HS0 = at_(DONT + 0.3, () => headOf(HO, 0.0));
const fwdC = [Math.sin(CRY), 0, Math.cos(CRY)], sideC = [Math.cos(CRY), 0, -Math.sin(CRY)];
const HCH = look(add3(add3(HS0, fwdC, 1.7), sideC, 0.35), add3(HS0, [0, 0.1, 0]), 36, 0.9);
// the room: his chair, Iris at the window
const WIDE = look([-1.2, 1.6, 1.4], [1.2, 0.95, -2.1], 50, 0.4);
const WIDE2 = look([1.2, 1.5, -1.3], [-2.6, 0.95, 0.6], 50, 0.35);
// outside: Baker Street, the house, the window, the snowman across the road
const EST = look([1.0, GY + 1.3, BACK - 13.9], [1.5, GY + 3.0, BACK], 60, 0.4);
const SMA = look(add3(HEAD_A, [0.6, 0.25, 3.0]), add3(HEAD_A, [0, 0.16, 0]), 34, 0.9);
const EXD = look([-3.2, GY + 1.7, BACK - 7.5], [0.0, GY + 1.1, BACK - 2.0], 44, 0.5);
const TWO_M = lerp3(add3(SM_C, [0, 1.3, 0]), add3(H_EXT, [0, 1.45, 0]), 0.5);
const PERP = [-0.63, 0, -0.78];
const TWO = look(add3(add3(TWO_M, PERP, 3.4), [0, 0.1, 0]), add3(TWO_M, [0, 0.05, 0]), 40, 0.7);
const TWOW = look(add3(add3(TWO_M, PERP, 4.4), [0, 0.3, 0]), add3(TWO_M, [0, 0.42, 0]), 44, 0.6);
const SMC = look(add3(HEAD_C2, [-0.8, 0.05, 2.5]), add3(HEAD_C2, [0, 0.02, 0]), 38, 0.9);
const HX0 = at_(BREATHE + 0.3, () => headOf(HO, 0.0));
const yS = yawTo(H_EXT, SM_C), fwdS = [Math.sin(yS * D2R), 0, Math.cos(yS * D2R)];
const HEXT = look(add3(HX0, [0.0, -0.05, -1.7]), add3(HX0, [0, -0.08, 0]), 34, 0.9);
const RETR = look([0.2, GY + 1.3, BACK - 7.8], [0.6, GY + 1.15, BACK - 2.6], 40, 0.5);
pose(0);
const SHOTS = [
  [0, OVER, nudge(OVER, 0.05)],
  [DONT - 0.12, HCH, nudge(HCH)],
  [NARR - 0.1, EST, nudge(EST, 0.06)],
  [N_OVER, SMA, nudge(SMA, 0.08)],
  [N_IRIS, ICU, nudge(ICU)],
  [C_NOW, POVB, nudge(POVB, 0.06)],
  [OUT - 0.12, WIDE, nudge(WIDE, 0.05)],
  [ALONE - 0.12, ICU, nudge(ICU)],
  [TE('alone') + 0.05, WIDE2, nudge(WIDE2, 0.05)],
  [EXIT1 - 0.1, POVC, nudge(POVC, 0.06)],
  [HELP - 0.12, ICU, nudge(ICU)],
  [TE('help') + 0.05, EXD, nudge(EXD, 0.05)],
  [TEA - 0.12, TWO, nudge(TWO)],
  [SUGAR - 0.12, SMC, nudge(SMC)],
  [MORI - 0.12, ICU, nudge(ICU)],
  [HOW - 0.12, SMC, nudge(SMC)],
  [TE('how') + 0.1, TWOW, nudge(TWOW, 0.05)],
  [BREATHE - 0.12, HEXT, nudge(HEXT)],
  [FB0, OVER, nudge(OVER, 0.12)],
  [FB1, SMC, nudge(SMC)],
  [WATCHED - 0.12, HEXT, nudge(HEXT)],
  [RET0 - 0.05, RETR, nudge(RETR, 0.05)],
  [RET1, OVER, nudge(OVER, 0.05)],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A_, B_], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A_, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B_, ease: S_ });
});
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 700);

// ------------------------------------------------------------------ light & grade
const G = { bloom: 0.5, thr: 0.8, expo: 1.1, sat: 1.02, con: 1.06, vig: 0.4, lift: [0.01, 0.012, 0.018], gain: [1.0, 1.0, 1.03], fade: 0, fadeCol: [0, 0, 0] };
const GF = { ...G, sat: 0.25, con: 1.12, vig: 0.75, gain: [1.08, 0.98, 0.84], lift: [0.03, 0.02, 0.0], fadeCol: [1, 0.96, 0.88] };
const gradeFor = (t) => {
  if (inFB(t)) return { ...GF, fade: 0.55 * (1 - ez(t, FB0, FB0 + 0.15)) };
  if (t >= FB1 && t < FB1 + 0.2) return { ...G, fade: 0.45 * (1 - ez(t, FB1, FB1 + 0.12)), fadeCol: [1, 0.96, 0.88] };
  return G;
};

// ------------------------------------------------------------------ seek(t)
function setCam(eye, lk, fov) {
  camera.position.set(...eye); camera.up.set(0, 1, 0); camera.lookAt(...lk); camera.fov = fov; camera.near = 0.02;
  camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  env.dome.position.copy(camera.position); env.clouds.position.copy(camera.position);
}
function seek(t) {
  REAL_FB = inFB(t);
  const ts = inFB(t) ? FBT(t) : t;
  pose(ts);
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  env.update(t, [[-1e6, 'dawn'], [1e6, 'dawn']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 10), sunDir: [0.3, 0.8, -0.5] });
  prac.begin();
  prac.put([-2.3, 1.5, -1.7], '#ffc070', 0.5 + 0.04 * Math.sin(ts * 7), 3.2, 1.6);               // the tree's candles
  prac.put([FIRE_X, 0.4, BACK + 0.5], '#ff9a50', 0.55 + 0.05 * Math.sin(ts * 11), 3.0, 1.6);      // the fire
  prac.put([DESK[0], 2.0, BACK + 0.6], '#c8d8f0', 0.4, 3.5, 1.3);                                // the window's cold light
  prac.put([DESK[0], 0.9, BACK - 0.9], '#ffd8a0', 0.45, 4.0, 1.4);                               // the window's warm spill, outside
  for (const p of street.LAMPS.slice(0, 3)) prac.put(add3(p, [0, -0.2, 0]), '#ffd890', 0.9, 7.0, 1.5);
  prac.put([DX, GY + 2.0, BACK - 0.6], '#ffcf90', 0.6 * ez(ts, OUT0, OPEN1) * (1 - ez(ts, HBACK1 - 0.2, HBACK1 + 0.4)), 4.0, 1.5);   // the hall
  prac.end();
  setRim(camera, [-0.4, 0.5, -0.75], '#dfe8ff', 0.5);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
}

// ------------------------------------------------------------------ render
const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.setSize(W, H, false); renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const effect = new OutlineEffect(renderer, { defaultThickness: 0.003, defaultColor: INK, defaultKeepAlive: true });
const post = new Post(renderer, W, H, SCALE);
const out = makeCanvas(W, H); out.style.width = '100%';
document.body.appendChild(out);
const g = out.getContext('2d');

// ---- type
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', NAVY = '#0e1424', BR = '#f0c450', VIO = '#d08cff';
function font(wt, px) { return `${wt} ${Math.round(px * SCALE)}px Poppins`; }
function spaced(txt, x, y, sp) { g.letterSpacing = `${sp * SCALE}px`; g.fillText(txt, x, y); g.letterSpacing = '0px'; }

const SERIES = 'HOLMES vs. THE MACHINE';
const topHidden = (t) => t < TOPIN || inFB(t);
function drawTop(t) {
  if (topHidden(t)) return;
  const gr = g.createLinearGradient(0, 0, 0, H * 0.14);
  gr.addColorStop(0, 'rgba(6,8,14,0.8)'); gr.addColorStop(0.6, 'rgba(6,8,14,0.38)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.14);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = font(800, 34);
  const a = 'HOLMES', v = '  vs.  ', b = 'THE MACHINE';
  g.letterSpacing = `${4 * SCALE}px`;
  const BOX_ = 52 * SCALE, GAP = 16 * SCALE;
  const drop = ease.cubicOut(ramp(t, TOPIN, TOPIN + 0.35));
  g.translate(0, -60 * SCALE * (1 - drop));
  const wa = g.measureText(a).width, wv = g.measureText(v).width, wb = g.measureText(b).width;
  let x = W / 2 - (wa + wv + wb + 2 * (BOX_ + GAP)) / 2; g.textAlign = 'left';
  g.fillStyle = Y; g.fillText(a, x, H * 0.04); x += wa;
  const digit = (n, col, x0, y0, k, ink = NAVY) => {
    g.save(); g.translate(x0 + GAP / 2 + BOX_ / 2, y0); g.scale(k, k);
    g.fillStyle = col; g.beginPath(); g.roundRect(-BOX_ / 2, -BOX_ / 2, BOX_, BOX_, 10 * SCALE); g.fill();
    g.fillStyle = ink; g.letterSpacing = '0px'; g.textAlign = 'center'; g.fillText(n, 0, 2 * SCALE); g.restore();
  };
  const won = t >= SCORE_T;
  digit(won ? '8' : '7', Y, x, H * 0.04, Math.min(spring(t, won ? SCORE_T : TOPIN, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillText(v, x, H * 0.04); x += wv;
  digit('4', CY, x - GAP, H * 0.04, Math.min(spring(t, TOPIN + 0.08, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
  g.letterSpacing = `${4 * SCALE}px`; g.textAlign = 'left';
  g.fillStyle = CY; g.fillText(b, x, H * 0.04);
  g.font = font(800, 28); g.letterSpacing = `${4 * SCALE}px`;
  const m = 'MORIARTY', wm = g.measureText(m).width, B2 = 42 * SCALE;
  const xs = W / 2 - (wm + B2 + GAP) / 2;
  g.fillStyle = RED; g.fillText(m, xs, H * 0.074);
  g.letterSpacing = '0px';
  g.save(); g.translate(xs + wm + GAP / 2 + B2 / 2, H * 0.074); g.fillStyle = RED; g.beginPath(); g.roundRect(-B2 / 2, -B2 / 2, B2, B2, 8 * SCALE); g.fill();
  g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.fillText('1', 0, 2 * SCALE); g.restore();
  g.restore();
}

// captions: who is talking (a pill), then up to four words
const HOT = /^(snowman|looking|look|boxing|snow|appeared|like|closer|out|alone|goodbye|holmes|tea|sugar|moriarty|know|breathe|three|watched)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', "holmes's": "Holmes's", iris: 'Iris', i: 'I', "i'm": "I'm", "i've": "I've", "i'm": "I'm", moriarty: 'Moriarty', "moriarty's": "Moriarty's", ai: 'AI', "it's": "it's", "you're": "you're", "we": "we", boxing: 'Boxing', day: 'Day', baker: 'Baker', street: 'Street', '221b': '221B', "i've": "I've" };
const lines = [];
for (const c of tl.chunks) {
  const ws = c.words.map((w) => ({ t: w.t, raw: w.w.replace(/["“”]/g, '') }));
  let cur = [], sent = true;
  const flush = () => { if (cur.length) { lines.push({ words: cur, chunkEnd: c.end, who: c.who, key: c.key, sent }); sent = /[.?!:]$/.test(cur[cur.length - 1].raw); } cur = []; };
  ws.forEach((w) => { cur.push(w); const len = cur.map((x) => x.raw).join(' ').length; if (/[.,:?!]$/.test(w.raw) || cur.length >= 4 || len > 17) flush(); });
  flush();
}
lines.forEach((l) => { l.t0 = l.words[0].t; });
lines.forEach((l, i) => { const nx = lines[i + 1]; l.t1 = nx ? Math.min(nx.t0, l.chunkEnd + 0.4) : l.chunkEnd + 0.6; });
lines.forEach((l) => { const c = CUTS.find((x) => x > l.chunkEnd - 0.02 && x < l.t1); if (c) l.t1 = c; });
const disp = (raw) => { const m = raw.match(/^(\.*)(.*?)([.,:?!]*)$/); const b = m[2].toLowerCase(); const p = PROPER[b]; return m[1] + (p ?? b) + m[3]; };
const bare = (raw) => raw.toLowerCase().replace(/[^a-z'0-9,%]/g, '').replace(/'s$/, '').replace(/,$/, '');
const CAP_Y = () => H * 0.8;
const PG = '#8ee86a';
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'], moriarty: ['MORIARTY', VIO, 'rgba(28,8,40,0.9)', '#1a0428'] };
function drawCaption(t) {
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (!L) return;
  const sp = SPK[L.who];
  const y = CAP_Y();
  if (sp) {
    g.save(); g.font = font(800, 26); g.textAlign = 'center'; g.textBaseline = 'middle';
    const w = g.measureText(sp[0]).width + 44 * SCALE + sp[0].length * 3 * SCALE;
    g.fillStyle = sp[2];
    g.beginPath(); g.roundRect(W / 2 - w / 2, y - 98 * SCALE, w, 40 * SCALE, 20 * SCALE); g.fill();
    g.strokeStyle = sp[1]; g.lineWidth = 2.5 * SCALE; g.stroke();
    g.fillStyle = sp[1]; spaced(sp[0], W / 2, y - 76 * SCALE, 3);
    g.restore();
  }
  g.save(); g.font = font(800, 64); g.textBaseline = 'middle'; g.textAlign = 'left'; g.lineJoin = 'round';
  const texts = L.words.map((w) => disp(w.raw));
  const capF = (s_) => s_.replace(/^(\.*)(.)/, (m, d, c) => d + c.toUpperCase());
  if (texts[0] && L.sent) texts[0] = capF(texts[0]);
  texts.forEach((s_, k) => { if (k > 0 && /[.?!:]$/.test(texts[k - 1])) texts[k] = capF(s_); });
  let hk = -1;
  L.words.forEach((w, k) => { if (hk < 0 && HOT.test(bare(w.raw))) hk = k; });
  const spw = g.measureText(' ').width, PAD = 16 * SCALE;
  const ws = texts.map((s_, k) => g.measureText(s_).width + (k === hk ? 2 * PAD : 0));
  const tw = ws.reduce((a, b) => a + b, 0) + spw * (ws.length - 1);
  let x = (W - tw) / 2;
  const hotCol = sp ? sp[1] : Y, hotInk = sp ? sp[3] : '#1a1410';
  const tint = L.who === 'iris' ? '#d8fcff' : L.who === 'moriarty' ? '#f0e0ff' : '#ffffff';
  L.words.forEach((w, k) => {
    const said = t >= w.t - 0.03;
    const pop = said ? 1 + 0.08 * Math.exp(-(t - w.t) * 16) : 1;
    g.save(); g.translate(x + ws[k] / 2, y); g.scale(pop, pop);
    const tx = -ws[k] / 2 + (k === hk ? PAD : 0);
    if (k === hk && said) {
      g.shadowColor = 'rgba(0,0,0,0.4)'; g.shadowBlur = 14 * SCALE; g.shadowOffsetY = 5 * SCALE;
      g.fillStyle = hotCol; g.beginPath(); g.roundRect(-ws[k] / 2, -44 * SCALE, ws[k], 88 * SCALE, 18 * SCALE); g.fill();
      g.shadowColor = 'transparent'; g.fillStyle = hotInk; g.fillText(texts[k], tx, 4 * SCALE);
    } else {
      g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 16 * SCALE; g.shadowOffsetY = 5 * SCALE;
      if (said) { g.strokeStyle = 'rgba(8,10,12,0.92)'; g.lineWidth = 10 * SCALE; g.strokeText(texts[k], tx, 4 * SCALE); g.shadowColor = 'transparent'; }
      g.fillStyle = said ? tint : 'rgba(255,255,255,0.5)'; g.fillText(texts[k], tx, 4 * SCALE);
    }
    g.restore();
    x += ws[k] + spw;
  });
  g.restore();
}

// ---- the hook and the challenge
const HOOK = [[0.5, TE('narr') - 0.1, ['Spot how Holmes knows', 'before he tells you.'], BR, 'knows', null], [TE('how') + 0.15, BREATHE - 0.08, ['How did Holmes know?', 'Look at the first shot.'], BR, 'first', 0.2]];
function drawHook(t, measure = false) {
  const R_ = [];
  for (const [a, b, ls, col, hot, yy] of HOOK) {
    if (t < a || t >= b) continue;
    const k = Math.min(spring(t, a, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, b - 0.2, b));
    g.save(); g.font = font(800, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const y0 = H * (yy ?? (t < TOPIN ? 0.07 : 0.17));
    ls.forEach((line, i) => {
      const y = y0 + i * 84 * SCALE, w = g.measureText(line).width;
      R_.push([W / 2 - w / 2 - 10 * SCALE, y - 48 * SCALE, W / 2 + w / 2 + 10 * SCALE, y + 48 * SCALE]);
      if (measure) return;
      g.save(); g.translate(W / 2, y); g.scale(Math.max(k, 0.001), Math.max(k, 0.001));
      g.strokeStyle = 'rgba(6,8,12,0.95)'; g.lineWidth = 14 * SCALE; g.strokeText(line, 0, 0);
      let xx = -w / 2; g.textAlign = 'left';
      for (const wd of line.split(' ')) { g.fillStyle = wd === hot ? col : '#ffffff'; g.fillText(wd, xx, 0); xx += g.measureText(wd + ' ').width; }
      g.restore();
    });
    g.restore();
  }
  return R_;
}

const toScreen = (p) => { _p.set(...p).project(camera); return [(_p.x + 1) * W / 2, (1 - _p.y) * H / 2, _p.z]; };
// ---- motion blur where things move (never across a cut)
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 0.0021; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), LENS_W(), smHead(), wpos(SM.root, [0, 0.5, 0]), wpos(CUP.g)];
    const d = Math.max(0.2, cs.dist * 0.3);
    for (const o of [[d, 0, 0], [-d, 0, 0], [0, d, 0], [0, -d, 0], [0, 0, d], [0, 0, -d]]) ps.push(add3(cs.look, o));
    return ps.map(toScreen);
  };
  const a = pts(sideOf(t, t - SHUTTER / 2)), b = pts(sideOf(t, t + SHUTTER / 2));
  let m = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (Math.abs(a[i][2]) < 1 && Math.abs(b[i][2]) < 1) m = Math.max(m, Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]));
  return m;
}
function renderView(t, n) {
  post.begin();
  for (let i = 0; i < n; i++) {
    const ts = n === 1 ? t : sideOf(t, t + ((i + 0.5) / n - 0.5) * SHUTTER);
    const cs = seek(ts);
    post.addSample(() => effect.render(scene, camera), camera, cs, 1 / n);
  }
  post.finish(gradeFor(t));
}
function renderAt(t, n) {
  renderView(t, n);
  g.globalCompositeOperation = 'copy'; g.drawImage(renderer.domElement, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,1)'; g.globalCompositeOperation = 'destination-over'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  seek(t);
  drawHook(t); drawClue(t);
  drawTop(t); drawCaption(t);
}

// ---- the flashback: a ring round the puff of breath
function drawClue(t) {
  if (!inFB(t)) return;
  const ts = FBT(t);
  const e = SM_PUFF.find((x) => ts - x >= 0 && ts - x < PUFF_L);
  const o = smMouth(), hw = smHead();
  const c = toScreen(add3(o, [0, 0.06 + 0.1 * clamp((ts - (e ?? ts)) / PUFF_L, 0, 1), 0]));
  const r0 = toScreen(add3(add3(o, [0, 0.06, 0]), [0.42, 0, 0]));
  const r = Math.max(60 * SCALE, Math.abs(r0[0] - c[0]));
  const k = ease.cubicOut(ramp(t, FB0 + 0.1, FB0 + 0.4));
  if (k <= 0) return;
  g.save(); g.globalAlpha = k; g.strokeStyle = BR; g.lineWidth = 13 * SCALE; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 10 * SCALE;
  g.beginPath(); g.arc(c[0], c[1], r * (1.5 - 0.5 * k), 0, Math.PI * 2); g.stroke(); g.restore();
}

// ---- the face rule: no caption, tag or banner over a face (Holmes's, or her lens). faceCheck(t) lists every overlap.
function boxAt(ctr, rad, cam = camera, k = [1.1, 1.35, 1.6]) {
  _p.set(...ctr).project(cam);
  if (_p.z > 1 || _p.z < -1) return null;
  const x = (_p.x + 1) * W / 2, y = (1 - _p.y) * H / 2;
  _r.setFromMatrixColumn(cam.matrixWorld, 0).multiplyScalar(rad).add(new THREE.Vector3(...ctr)).project(cam);
  const r = Math.abs((_r.x + 1) * W / 2 - x);
  if (x + r < 0 || x - r > W || y + 0.3 * r < 0 || y - r > H) return null;
  return [x - r * k[0], y - r * k[1], x + r * k[0], y + r * k[2]];
}
const faceBoxes = () => {
  const o = [];
  const hb = boxAt(headOf(HO, 0.1), 0.13); if (hb) o.push(['holmes', hb]);
  const lb = boxAt(LENS_W(), 0.075, camera, [1.15, 1.15, 1.15]); if (lb) o.push(['iris', lb]);
  const sb = boxAt(smHead(), 0.24, camera, [1.05, 1.9, 1.05]); if (sb) o.push(['snowman', sb]);
  return o;
};
function textRects(t) {
  const R = [];
  seek(t);
  g.font = font(800, 34); const w = g.measureText(SERIES).width + 270 * SCALE;
  if (!topHidden(t)) R.push(['series', [W / 2 - w / 2, H * 0.04 - 26 * SCALE, W / 2 + w / 2, H * 0.074 + 26 * SCALE]]);
  const L = lines.find((x) => t >= x.t0 - 0.02 && x.t1 > t);
  if (L) { g.font = font(800, 64); const tw = g.measureText(L.words.map((x) => x.raw).join(' ')).width + 40 * SCALE; const y = CAP_Y(); R.push(['caption', [W / 2 - tw / 2, y - 100 * SCALE, W / 2 + tw / 2, y + 50 * SCALE]]); }
  drawHook(t, true).forEach((r) => R.push(['hook', r]));
  return R;
}
function faceCheck(t) {
  const hits = [];
  const ov = (a, b) => !(a[2] < b[0] || a[0] > b[2] || a[3] < b[1] || a[1] > b[3]);
  const R = textRects(t);
  seek(t);
  for (const [nm, f] of faceBoxes()) for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn);
  return hits;
}

// ---- the thumbnail
const THUMB_T = +(q.get('thumbT') || 1.6);
function thumb() {
  const t = THUMB_T;
  renderView(t, 1);
  g.globalCompositeOperation = 'copy'; g.drawImage(renderer.domElement, 0, 0, W, H); g.globalCompositeOperation = 'source-over';
  g.fillStyle = 'rgba(0,0,0,1)'; g.globalCompositeOperation = 'destination-over'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over';
  seek(t);
  const gr = g.createLinearGradient(0, 0, 0, H * 0.3); gr.addColorStop(0, 'rgba(6,8,14,0.92)'); gr.addColorStop(0.7, 'rgba(6,8,14,0.6)'); gr.addColorStop(1, 'rgba(6,8,14,0)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H * 0.3);
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.font = font(800, 150); g.strokeStyle = '#06080c'; g.lineWidth = 18 * SCALE;
  g.strokeText('HOLMES', W / 2, H * 0.07); g.fillStyle = Y; g.fillText('HOLMES', W / 2, H * 0.07);
  g.font = font(800, 70); g.strokeText('vs.', W / 2, H * 0.135); g.fillStyle = '#ffffff'; g.fillText('vs.', W / 2, H * 0.135);
  g.font = font(800, 150); g.strokeText('THE AI', W / 2, H * 0.2); g.fillStyle = CY; g.fillText('THE AI', W / 2, H * 0.2);
  g.font = font(800, 76); g.lineWidth = 16 * SCALE;
  for (const [k, s_] of ['THIS SNOWMAN', 'IS WATCHING HER.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
  g.restore();
  return out.toDataURL('image/jpeg', 0.95);
}

window.__film = {
  W, H, FPS, duration: DUR, frames: Math.round(DUR * FPS),
  samplesFor(i) { const t = i / FPS; return clamp(Math.ceil(travel(t) / 9), 1, 8); },
  frame(i, n) { const t = i / FPS; const s = n ?? this.samplesFor(i); renderAt(t, s); return { url: out.toDataURL('image/jpeg', 0.93), samples: s }; },
  still(t, n = 1) { renderAt(t, n); return out.toDataURL('image/jpeg', 0.9); },
  thumb,
  chunks: tl.chunks.map((c) => [c.key, c.start, c.end, c.who]),
  cues: { FB0, FB1, TOPIN, SIP0, SIP1, RISE0, RISE1, DOOR_T, EXIT0, EXIT1, OUT0, OPEN1, ARRIVE, OFFER0, OFFER1, SCORE_T, SIP2, SIP3, RET0, RET1, TURN1, HBACK0, HBACK1, SMJ1, SMJ2, SM_PUFF, H_PUFF, DUR, CUTS },
};
window.__dbg = { drawHook, HOOK, TOPIN, seek, pose, HO, SM, stand, wpos, headOf, T, TE, rig, camera, applyPose, THREE, scene, faceCheck, faceBoxes, poseH, SEAT, LENS_W, smState, street, room };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
