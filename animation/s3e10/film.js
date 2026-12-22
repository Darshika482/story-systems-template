// HOLMES vs. THE MACHINE, round 10: The Present.
// Every frame is seek(t), a pure function of time. 221B on Christmas Eve: a tree with candles, snow at the window, the
// fire out (for Father Christmas). Holmes is in his chair wrapping a present for Iris in brown paper and string, and
// losing: paste on his fingers, paper stuck to his hand. "Holmes. Are you wrapping something?" "No." He takes it out of
// the room ("Don't look." "Holmes. I am an eye."). A perfect present, red paper and a gold bow, comes down the chimney on
// a string and swings onto the footstool. "Father Christmas came!" Holmes puts his lumpy parcel beside it: both tags say
// To Iris, From Holmes. One is from Moriarty. "You pick." Iris picks the perfect one as his. He opens it: a horseshoe
// magnet on a spring; the poker, the tongs, the shovel, the scissors and the spoons fly to it, and Iris is dragged on her
// stand. How did he know? "Look at my hands. I have never wrapped anything perfectly in my life." HOLMES 7. His present:
// a terrible knitted hat. "I love it." The end: Holmes in his chair, wrapping the magnet for Moriarty. Loop.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, applyPose, poseBlend, walkParts } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { buildRoom, buildIrisStand, FIRE_X, BACK, DESK, ROOM_X, DOOR_Z0, DOOR_Z1 } from '../s3e4/lib/sets_221b.js';
import { buildSideTable } from '../s3e7/lib/night.js';
import { buildTree, buildPresent, buildLumpy, buildTorn, buildHat, buildStool, STOOL_H, buildPoker, buildTongs, buildShovel, buildIronStand, buildScissors, buildSpoon, buildWrapKit, buildScraps, buildTag, snowC, BOX } from './lib/props.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.eve = { ...PRESETS.overcast, top: C_('#2a2a34'), hor: C_('#3a3a48'), sun: C_('#ffe6c8'), sunI: 0.42, hemiS: C_('#ffe4c0'), hemiG: C_('#4a3020'), hemiI: 1.0, fog: C_('#221c18'), fogN: 30, fogF: 120, night: 0, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false;
const room = buildRoom(scene);
// snow, not rain, at the window; the fire out
{
  const st = new THREE.CanvasTexture(snowC()); st.wrapS = st.wrapT = THREE.RepeatWrapping; st.colorSpace = THREE.SRGBColorSpace;
  room.rain.material.map = st; room.rain.material.opacity = 0.85; room.rain.material.needsUpdate = true; room.rainT = st;
  room.fire.forEach((f) => { f.visible = false; });
}

// Holmes's chair, and the little table he wraps at in front of it; Iris on the mantelpiece; the footstool on the
// hearth rug below her; the tree in the corner; the fire irons by the hearth
const CH = [0.55, 0, -1.85], CRY = -0.55;
const cl = (x, z) => [CH[0] + x * Math.cos(CRY) + z * Math.sin(CRY), 0, CH[2] - x * Math.sin(CRY) + z * Math.cos(CRY)];
const SEAT = cl(0, -0.02), SEATYAW = CRY / Math.PI * 180;
const WT = cl(0.0, 0.74), WT_H = 0.56;
const wtab = buildSideTable(scene, WT, WT_H);
[3, 4, 5].forEach((i) => { wtab.g.children[i].visible = false; });
const WTOP = [WT[0], WT_H + 0.002, WT[2]];
const kit = buildWrapKit(scene); kit.g.position.set(...WTOP); kit.g.rotation.y = CRY;
const stand = buildIrisStand(scene);
const LENS = stand.j;
const tree = buildTree(scene, [-2.3, 0, -2.0]);
const ST = [FIRE_X - 0.02, 0, -1.6];
buildStool(scene, ST);
const SLOT_P = [ST[0] - 0.17, STOOL_H, ST[2] - 0.01];            // where Moriarty's present lands
const SLOT_L = [ST[0] + 0.16, STOOL_H, ST[2] + 0.02];            // where Holmes puts his
const IS = [FIRE_X + 0.84, 0, -2.06];
buildIronStand(scene, IS);
const PERF = buildPresent(scene);
const LUMP = buildLumpy(scene);
const LUMP2 = buildLumpy(scene); LUMP2.tag.visible = false; LUMP2.root.scale.setScalar(1.22);
const TORN = buildTorn(scene); TORN.position.set(...SLOT_L); TORN.visible = false;
const HAT = buildHat(scene);
const tagM = buildTag(scene, ['To M.', 'From Holmes.']); tagM.visible = false;
const string = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 1, 5), new THREE.MeshToonMaterial({ color: '#e8dcc0' }));
scene.add(string);
// the things the magnet takes: [mesh, rest position, rest rotation, stuck offset from the horseshoe, stuck rotation, when]
const IRON = [buildShovel(), buildTongs(), buildPoker(), buildScissors(), buildSpoon(), buildSpoon()];
IRON.forEach((o) => scene.add(o));

const HO = buildHolmesCast(); scene.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  sigh: { eye: [4.0, 3.2], brow: [[19, 5], [19, 5]], mouth: 'line' },
  sly: { eye: [4.0, 3.6], brow: [[17, 3], [22, -2]], mouth: 'smirk' },
  fuss: { eye: [4.0, 4.4], brow: [[13, 10], [13, 10]], mouth: 'line' },
});
const SCR_R = buildScraps(HO.parts.armR.hand, 3, 1), SCR_L = buildScraps(HO.parts.armL.hand, 2, 2);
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
const bez = (a, b, c, u) => lerp3(lerp3(a, b, u), lerp3(b, c, u), u);

// ------------------------------------------------------------------ beat times
const WRAP = T('wrap'), NO = T('no'), NARR = T('narr'), LOOK = T('look'), EYE = T('eye'), SANTA = T('santa'), TWO = T('two');
const ONE = T('one'), MORI = T('mori'), PICK = T('pick'), LUMPY = T('lumpy'), PERFECT = T('perfect'), OPEN = T('open');
const MAGNET = T('magnet'), HOW = T('how'), HANDS = T('hands'), NEVER = T('never'), TRUE_ = T('true'), MADE = T('made');
const HATL = T('hat'), TERR = T('terrible'), YES = T('yes'), LOVE = T('love'), MERRY = T('merry');
const TOPIN = TE('narr') + 0.3;
const FLAP0 = NO - 0.2, FLAP1 = TE('no') + 0.55;                         // the paper stuck to his hand
const RISE0 = TE('look') + 0.05, RISE1 = RISE0 + 0.75;                  // up with the parcel
const EXIT1 = RISE1 + 2.75;                                            // out of the door
const DROP0 = EXIT1 - 0.55, DROP1 = DROP0 + 0.7, SWING1 = DROP1 + 0.8, LAND = SWING1 + 0.1;
const RET0 = TE('santa') - 0.2, RET1 = RET0 + 2.45;                         // back in, to the stool
const PUT0 = RET1 + 0.02, PUT1 = PUT0 + 0.7;
const OPEN0 = TE('open') + 0.12, LIFT0 = OPEN0 + 0.3, POP = LIFT0 + 0.28, DROPLID = POP + 0.32;
const FLY = [0.12, 0.22, 0.32, 0.5, 0.62, 0.7].map((d) => POP + d);    // shovel, tongs, poker, scissors, spoons
const FLYD = [0.3, 0.3, 0.3, 0.42, 0.4, 0.4];
const PULL1 = HOW + 0.2;
const FB0 = NEVER - 0.05, FB1 = TE('never') + 0.05;                     // his hands, at the start
const inFB = (t) => t >= FB0 && t < FB1;
const SCORE_T = TRUE_ + 0.35;
const TEAR0 = TE('true') + 0.15, RIP = TEAR0 + 0.55, TEAR1 = RIP + 0.6;
const STEP0 = TE('terrible') + 0.05, STEP1 = STEP0 + 0.7, HATON = YES + 0.75;
const END0 = TE('love') + 0.5;                                          // back in his chair, wrapping the magnet
const isEnd = (t) => t >= END0;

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
const STANDF = cl(-0.3, 0.3), W1 = [-0.45, 0, -1.25];
const DOORP = [-ROOM_X + 0.45, 0, (DOOR_Z0 + DOOR_Z1) / 2], OUTP = [-ROOM_X - 0.75, 0, (DOOR_Z0 + DOOR_Z1) / 2];
const MIDP = [-1.15, 0, -0.35];
const HSP = [FIRE_X + 0.46, 0, -1.2];                                   // at the stool
const HMP = [FIRE_X + 0.55, 0, -1.95];                                   // under her, at the mantel's end
const yawS = yawTo(HSP, [ST[0] - 0.02, 0, ST[2]]);
let LW = [0, 0, 0];                                                     // her lens, filled in each pose
function wrapping(t, end) {
  // in his chair, at the parcel on his table, fumbling; the paper stuck to his right hand on "No."
  const P_ = { pos: SEAT, yaw: SEATYAW, seat: 0.43, hipL: [-84, 0, 9], hipR: [-84, 0, -9], kneeL: 78, kneeR: 84, ankleL: -6, ankleR: -2, chest: [10, 0, 2] };
  const tgt = toLocal(SEAT, SEATYAW, add3(WTOP, [0, 0.14, 0]));
  const f1 = Math.sin(t * 5.3), f2 = Math.sin(t * 4.1 + 1.3), f3 = Math.sin(t * 6.7 + 0.4);
  let L = add3(tgt, [0.11 + 0.03 * f1, 0.02 * f2, -0.03 + 0.02 * f3]), R = add3(tgt, [-0.11 + 0.03 * f2, 0.02 * f3, -0.03 + 0.02 * f1]);
  const flap = end ? 0 : bump(t, FLAP0, FLAP1, 0.2);
  R = lerp3(R, [-0.24 + 0.05 * Math.sin(t * 38), 0.98 + 0.03 * Math.sin(t * 31), 0.34], flap);
  P_.armL = { ik: L, pole: [0.9, -0.4, -0.3] };
  P_.armR = { ik: R, pole: [-0.9, -0.4, -0.3] };
  const toI = yawTo(SEAT, LW) - SEATYAW;
  let hy = 0, hp = 24;
  hp -= 14 * flap; hy -= 25 * flap;
  // "Don't look.": an arm over it, a look at her
  const hide = end ? 0 : bump(t, LOOK - 0.3, RISE0 + 0.1, 0.25);
  if (hide) { P_.armL = { ik: lerp3(L, add3(tgt, [0.02, 0.09, 0.03]), hide), pole: [0.9, -0.4, -0.3] }; hy = lerp(hy, clamp(toI, -60, 60), hide); hp = lerp(hp, 4, hide); }
  if (end) { const lk = bump(t, MERRY - 0.25, DUR + 1, 0.3); hy = lerp(hy, clamp(toI, -60, 60) * 0.5, lk); hp = lerp(hp, 10, lk); }
  P_.head = [hp, hy, 0];
  P_.chest = [10 + 6 * (1 - flap) - 6 * hide, 0, 2];
  let ex = 'fuss';
  if (t >= NO - 0.1 && t < FLAP1) ex = 'flat';
  if (hide > 0.3) ex = 'flat';
  if (end) ex = t >= MERRY - 0.2 ? 'sly' : 'fuss';
  P_.expr = talkH.face(t, ex);
  return P_;
}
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
const CARRY = { L: [0.14, 1.1, 0.32], R: [-0.14, 1.1, 0.32] };
function carrying(P_) { P_.armL = { ik: CARRY.L, pole: [0.8, -0.5, -0.5] }; P_.armR = { ik: CARRY.R, pole: [-0.8, -0.5, -0.5] }; P_._carry = true; return P_; }
function stoop(P_, k, reachW, spread = 0.13) {
  // bend at the hips and knees to put both hands on something low
  P_.chest = [2 + 38 * k, 0, 0]; P_.hipL = [-22 * k, 0, 0]; P_.hipR = [-22 * k, 0, 0]; P_.kneeL = 2 + 30 * k; P_.kneeR = 2 + 30 * k; P_.ankleL = -8 * k; P_.ankleR = -8 * k;
  P_.lift = -0.06 * k; P_.pelvisZ = -0.06 * k;
  if (reachW) {
    const lo = toLocal(P_.pos, P_.yaw, reachW);
    P_.armL = { ik: lerp3(P_.armL.ik || CARRY.L, add3(lo, [spread, 0, 0]), k), pole: [0.8, -0.3, -0.6] };
    P_.armR = { ik: lerp3(P_.armR.ik || CARRY.R, add3(lo, [-spread, 0, 0]), k), pole: [-0.8, -0.3, -0.6] };
  }
  return P_;
}
function poseH(t) {
  if (isEnd(t)) return wrapping(t, true);
  if (t < RISE0) return wrapping(t, false);
  if (t < RISE1) {
    const A = wrapping(RISE0 - 0.01, false), B = carrying(standAt(STANDF, SEATYAW));
    return { _blend: [A, B, ez(t, RISE0 + 0.1, RISE1, ease.sineInOut)], expr: 'flat', _carry: true };
  }
  if (t < EXIT1 + 0.3) { const P_ = carrying(walkTo(t, RISE1, EXIT1, [STANDF, W1, MIDP, DOORP, OUTP], -90)); P_.expr = 'flat'; return P_; }
  if (t < RET0) { const P_ = standAt(OUTP, -90); P_.pos = [-20, 0, 0]; return P_; }
  if (t < RET1) { const P_ = carrying(walkTo(t, RET0, RET1, [OUTP, DOORP, MIDP, HSP], yawS)); P_.expr = 'flat'; return P_; }
  let P_ = standAt(HSP, yawS);
  // putting his parcel down beside the other
  const put = bump(t, PUT0, PUT1 + 0.1, 0.35);
  if (t < PUT1) { carrying(P_); stoop(P_, put, add3(SLOT_L, [0, 0.09, 0]), 0.13); }
  // talking it through: "One of these is from me", "You pick."
  const g1 = bump(t, ONE + 0.2, TE('one') + 0.2, 0.3), g2 = bump(t, PICK - 0.1, TE('pick') + 0.8, 0.25);
  if (g1) P_.armR = { sh: [-40 * g1, 0, -6 - 20 * g1], el: -30 * g1 };
  if (g2) { P_.armR = { sh: [-30 * g2, 0, -6 - 26 * g2], el: -40 * g2 }; P_.armL = { sh: [-30 * g2, 0, 6 + 26 * g2], el: -40 * g2 }; }
  // arms folded while she decides
  const fold = bump(t, LUMPY - 0.2, OPEN0 - 0.1, 0.35);
  if (fold) { P_.armL = { ik: lerp3([0.25, 0.85, 0.1], [-0.08, 1.12, 0.18], fold), pole: [0.9, -0.2, 0.3] }; P_.armR = { ik: lerp3([-0.25, 0.85, 0.1], [0.1, 1.08, 0.2], fold), pole: [-0.9, -0.2, 0.3] }; }
  // the lid off; the magnet; he leans back from it
  const lidW = add3(SLOT_P, [0, BOX[1], 0]);
  const reach = bump(t, OPEN0, DROPLID + 0.05, 0.3);
  if (reach) {
    const up = ez(t, LIFT0, POP, ease.cubicOut);
    stoop(P_, reach * (1 - 0.6 * up), add3(lidW, [0, 0.28 * up, 0]), 0.15);
  }
  const recoil = bump(t, POP, MAGNET + 0.6, 0.15);
  P_.chest = add3(P_.chest, [-14 * recoil, 0, 0]);
  // "Look at my hands."
  const hands = bump(t, HANDS - 0.25, TE('never') + 0.2, 0.3);
  if (hands) {
    P_.armL = { ik: lerp3(P_.armL.ik || [0.25, 0.85, 0.1], [0.12, 1.24, 0.3], hands), pole: [0.9, -0.6, -0.2] };
    P_.armR = { ik: lerp3(P_.armR.ik || [-0.25, 0.85, 0.1], [-0.12, 1.24, 0.3], hands), pole: [-0.9, -0.6, -0.2] };
    P_.wristL = [-50 * hands, 0, 0]; P_.wristR = [-50 * hands, 0, 0];
  }
  // tearing his own parcel open; then the hat, held up
  const tear = bump(t, TEAR0, RIP + 0.25, 0.3);
  if (tear) stoop(P_, tear, add3(SLOT_L, [0, 0.1, 0]), 0.12 + 0.08 * ez(t, RIP - 0.08, RIP + 0.05));
  const hold = ez(t, RIP + 0.15, TEAR1) * (1 - ez(t, HATON + 0.05, HATON + 0.4));
  if (hold && t < STEP0) P_.armR = { ik: lerp3([-0.25, 0.85, 0.1], [-0.08, 1.3, 0.36], hold), pole: [-0.9, -0.4, -0.3] };
  // a step to the mantel, the hat on her
  if (t >= STEP0) {
    const yM = yawTo(HMP, LW);
    P_ = t < STEP1 ? walkTo(t, STEP0, STEP1, [HSP, HMP], yM) : standAt(HMP, yM);
    const on = bump(t, STEP1 - 0.1, HATON + 0.35, 0.35);
    const tgtH = toLocal(P_.pos, P_.yaw, add3(LW, [0, 0.07, 0.02]));
    P_.armR = { ik: lerp3([-0.08, 1.3, 0.36], tgtH, on), pole: [-0.9, -0.6, -0.3] };
    if (t > HATON + 0.3) P_.armR = { sh: [6, 0, -6], el: -14 };
    P_.head = [-14 * on, 0, 0];
  }
  let ex = 'flat';
  if (t >= ONE - 0.1) ex = 'sly';
  if (t >= LUMPY - 0.1) ex = 'smug';
  if (t >= OPEN - 0.1) ex = 'sly';
  if (t >= POP) ex = 'shocked';
  if (t >= MAGNET + 0.4) ex = 'flat';
  if (t >= HANDS - 0.1) ex = 'sigh';
  if (t >= TRUE_) ex = 'flat';
  if (t >= TEAR0 + 0.3) ex = 'deducing';
  if (t >= MADE) ex = 'flat';
  if (t >= LOVE) ex = 'happy';
  P_.expr = talkH.face(t, ex);
  return P_;
}

// ------------------------------------------------------------------ Iris: where her lens looks, how wide
function irisRing(t) {
  const lv = venv('iris', t);
  let k = 0.5 + 0.3 * lv, glow = 0.55 + 0.4 * lv;
  k += 0.4 * bump(t, SANTA - 0.1, TE('two') + 0.3, 0.15);                 // Father Christmas!
  k += 0.45 * bump(t, MORI - 0.05, TE('mori') + 0.4, 0.1);
  k -= 0.25 * bump(t, LUMPY - 0.1, TE('lumpy') + 0.1, 0.2);               // a suspicious squint at the lumpy one
  k += 0.5 * bump(t, POP, TE('magnet') + 0.2, 0.08);
  k -= 0.3 * bump(t, TE('never') + 0.1, TE('true') + 0.2, 0.2);
  k += 0.3 * bump(t, LOVE - 0.1, DUR + 1, 0.3);
  glow += 0.25 * bump(t, LOVE - 0.1, DUR + 1, 0.3);
  return [clamp(k, 0, 1), clamp(glow, 0, 1.2)];
}
let ICU_EYE = null;
function irisLook(t, P) {
  // at Holmes; at the chimney and the present; at the presents in turn; at the magnet; at his hands; at the hat
  let tg = P.hHead;
  const atPres = Math.max(bump(t, DROP0 - 0.2, SANTA + 0.3, 0.3), bump(t, TWO - 0.2, TE('two') + 0.1, 0.3), bump(t, TE('pick') + 0.1, TE('perfect') + 0.2, 0.3));
  if (atPres) {
    let p = P.perf;
    if (t >= TWO - 0.2 && t < SANTA + 5) p = lerp3(P.perf, P.lump, 0.5);
    if (t >= LUMPY - 0.4) p = lerp3(P.lump, P.perf, ez(t, PERFECT - 0.3, PERFECT + 0.1));
    tg = lerp3(tg, p, atPres);
  }
  tg = lerp3(tg, P.mag, bump(t, POP - 0.05, PULL1, 0.15));
  tg = lerp3(tg, P.hands, bump(t, HANDS - 0.1, TE('never'), 0.3));
  tg = lerp3(tg, P.hat, bump(t, RIP + 0.1, STEP0, 0.3));
  // in her close-ups she turns to us when she talks
  const tw = Math.max(0, ...tl.chunks.filter((c) => c.who === 'iris' && !['lumpy', 'perfect', 'two'].includes(c.key)).map((c) => bump(t, c.start - 0.25, c.end + 0.3, 0.2)));
  if (ICU_EYE) tg = lerp3(tg, ICU_EYE, 0.85 * tw);
  return tg;
}
// the magnet drags at her: a lean and a shudder
const pullK = (t) => bump(t, POP + 0.05, PULL1, 0.12) * (1 - 0.4 * ez(t, TE('magnet'), PULL1));

// ------------------------------------------------------------------ the present on the string; the iron things
const ANCH = [SLOT_P[0], 0.82, BACK + 0.56];
const HANG = add3(ANCH, [0, -0.55, 0]);
function presentPath(t) {
  // lowered down the chimney into the grate, swung out, let go over the stool; returns [pos (bottom centre), rot z, string?]
  if (t < DROP0) return null;
  if (t < DROP1) { const u = ez(t, DROP0, DROP1, ease.sineInOut); return [add3(ANCH, [0, -0.08 - 0.3 * u, 0]), 0.03 * Math.sin(t * 9), true]; }
  if (t < SWING1) {
    const u = ramp(t, DROP1, SWING1);
    const amp = lerp(0.15, 1.12, ease.sineIn(u));
    let th = amp * Math.sin(u * Math.PI * 2.5); if (th < 0) th *= 0.35;   // out, back a little, and out further
    const L = lerp(0.38, Math.hypot(SLOT_P[2] - ANCH[2], ANCH[1] - SLOT_P[1] - 0.02), ease.sineIn(u));
    return [[ANCH[0], ANCH[1] - L * Math.cos(th), ANCH[2] + L * Math.sin(th)], -0.2 * Math.cos(u * Math.PI * 3), true];
  }
  const u = ez(t, SWING1, LAND, ease.quadIn);
  const from = [ANCH[0], ANCH[1] - Math.hypot(SLOT_P[2] - ANCH[2], ANCH[1] - SLOT_P[1] - 0.02) * Math.cos(1.12), ANCH[2] + Math.hypot(SLOT_P[2] - ANCH[2], ANCH[1] - SLOT_P[1] - 0.02) * Math.sin(1.12)];
  const p = lerp3(from, SLOT_P, u);
  const bounce = 0.03 * Math.max(0, Math.sin((t - LAND) * 18)) * Math.exp(-(t - LAND) * 9) * (t > LAND ? 1 : 0);
  return [add3(p, [0, bounce, 0]), 0, t < LAND + 0.05];
}
// iron things: [rest pos, rest rot, stuck offset from the horseshoe's centre, stuck rot, offset on the box at the end, rot]
const IRONS = [
  [add3(IS, [-0.04, 0.03, 0.02]), [0.08, 0, 0.12], [-0.13, -0.14, 0.03], [0, 0.3, 1.9], [-0.15, 0.1, 0.05], [0, 0.2, 1.7]],
  [add3(IS, [0.0, 0.03, -0.04]), [-0.08, 0, -0.04], [0.11, -0.13, -0.02], [0.2, -0.4, -1.6], [0.15, 0.1, 0.0], [0.2, -0.3, -1.5]],
  [add3(IS, [0.04, 0.03, 0.03]), [0.1, 0, -0.14], [-0.3, 0.1, 0.05], [0, 0, -1.4], [-0.32, 0.17, 0.06], [0, 0, -1.55]],
  [add3(WTOP, [-0.12, 0.005, 0.1]), [-Math.PI / 2, 0, 0.6], [0.08, -0.17, 0.04], [0.3, 0.2, 2.6], [0.12, 0.08, 0.14], [1.3, 0.1, 2.5]],
  [add3(WTOP, [0.16, 0.006, 0.12]), [0, 0.4, 0], [-0.07, -0.2, 0.05], [1.2, 0.2, 0.3], [-0.1, 0.05, 0.14], [1.4, 0.4, 0.2]],
  [add3(WTOP, [0.2, 0.006, 0.03]), [0, -0.6, 0], [0.075, -0.21, -0.04], [-1.1, 0.4, -0.2], [0.05, 0.14, -0.13], [-1.3, 0.2, 0.1]],
];

// ------------------------------------------------------------------ pose(ts): everything but the camera
function applyAny(c, P) { if (P._blend) { const [A, B, k] = P._blend; poseBlend(c, A, B, k); } else applyPose(c, P); }
const LENS_W = () => LENS.getWorldPosition(new THREE.Vector3()).toArray();
let LAST = {};
function pose(ts) {
  stand.g.updateMatrixWorld(true);
  LW = LENS_W();
  const PH = poseH(ts);
  applyAny(HO, PH);
  HO.root.updateMatrixWorld(true);
  const lH = wpos(HO.parts.armL.hand, [0, -0.05, 0.02]), rH = wpos(HO.parts.armR.hand, [0, -0.05, 0.02]);
  const hMid = lerp3(lH, rH, 0.5);
  // scraps on his fingers: always (they're the clue)
  SCR_R.visible = true; SCR_L.visible = true;
  // Holmes's parcel: on his table; in his hands; on the stool; torn open
  LUMP.root.visible = ts < RIP && !isEnd(ts);
  TORN.visible = ts >= RIP && !isEnd(ts);
  if (ts < RISE0 + 0.2) { LUMP.root.position.set(...WTOP); LUMP.root.rotation.set(0, CRY + 0.2, 0); }
  else if (ts < PUT0 + 0.55) { LUMP.root.position.set(hMid[0], hMid[1] - 0.1, hMid[2]); LUMP.root.rotation.set(0, HO.root.rotation.y, 0); }
  else { LUMP.root.position.set(...SLOT_L); LUMP.root.rotation.set(0, 0.25, 0); }
  // Moriarty's: on its string; on the stool; opened; and at the end on his table, being wrapped
  const pp = presentPath(ts);
  PERF.root.visible = !!pp || isEnd(ts);
  string.visible = false;
  if (pp) {
    PERF.root.position.set(...pp[0]); PERF.root.rotation.set(-pp[1], 0.12, 0);
    if (pp[2]) {
      const top = add3(pp[0], [0, BOX[1] + 0.04, 0]);
      const mid = lerp3(ANCH, top, 0.5), len = Math.hypot(...sub3(ANCH, top));
      string.position.set(...mid); string.scale.set(1, len, 1);
      string.quaternion.setFromUnitVectors(_v.set(0, 1, 0), _r.set(...sub3(ANCH, top)).normalize()); string.visible = true;
    }
  }
  if (ts >= DROPLID + 0.6 && !isEnd(ts)) { PERF.root.position.set(...SLOT_P); PERF.root.rotation.set(0, 0.12, 0); }
  if (isEnd(ts)) { PERF.root.position.set(...add3(WTOP, [0.02, 0, 0.03])); PERF.root.rotation.set(0, CRY - 0.15, 0); }
  // the lid: on; in his hands; dropped on the rug; back on at the end
  const lidOff = ts >= LIFT0 && !isEnd(ts);
  PERF.lid.position.set(0, BOX[1] - 0.02, 0); PERF.lid.rotation.set(0, 0, 0);
  if (lidOff) {
    if (ts < DROPLID) { const w = add3(hMid, [0, -0.02, 0]); PERF.root.updateMatrixWorld(true); PERF.lid.position.copy(PERF.root.worldToLocal(_v.set(...w))); }
    else {
      const u = ez(ts, DROPLID, DROPLID + 0.35, ease.quadIn);
      const a = PERF.root.worldToLocal(_v.set(...add3(hMid, [0, -0.02, 0]))).toArray();
      const b = PERF.root.worldToLocal(_v.set(SLOT_P[0] + 0.3, 0.025, SLOT_P[2] + 0.42)).toArray();
      PERF.lid.position.set(...lerp3(a, b, u)); PERF.lid.rotation.set(1.4 * u, 0.8 * u, 2.9 * u);
    }
  }
  const pop = isEnd(ts) ? 0 : ez(ts, POP, POP + 0.16, ease.cubicOut);
  const wob = ts >= POP && !isEnd(ts) ? Math.sin((ts - POP) * 22) * Math.exp(-(ts - POP) * 4) : 0;
  PERF.spring(pop, wob);
  PERF.tag.visible = !isEnd(ts);
  PERF.base.visible = !isEnd(ts); PERF.lid.visible = !isEnd(ts);
  LUMP2.root.visible = isEnd(ts);
  if (isEnd(ts)) { LUMP2.root.position.copy(PERF.root.position); LUMP2.root.rotation.set(0, CRY + 0.3, 0); }
  // the iron things: in their places; flying; stuck to the magnet; stuck to the box at the end
  PERF.root.updateMatrixWorld(true);
  const hc = wpos(PERF.horse, [0, 0, 0]);
  IRON.forEach((o, i) => {
    const [rp, rr, so, sr, eo, er] = IRONS[i];
    if (isEnd(ts)) {
      o.position.copy(PERF.root.localToWorld(_v.set(...eo))); o.rotation.set(er[0], er[1] + CRY - 0.15, er[2]); return;
    }
    const u = ez(ts, FLY[i], FLY[i] + FLYD[i], ease.quadIn);
    const stuck = add3(hc, so);
    if (u <= 0) { o.position.set(...rp); o.rotation.set(...rr); return; }
    const mid = add3(lerp3(rp, stuck, 0.5), [0, 0.25 + 0.15 * (i >= 3), 0]);
    o.position.set(...bez(rp, mid, stuck, u));
    o.rotation.set(lerp(rr[0], sr[0], u), lerp(rr[1], sr[1], u), lerp(rr[2], sr[2], u));
    if (u >= 1) { const jig = 0.05 * Math.sin((ts - FLY[i] - FLYD[i]) * 40) * Math.exp(-(ts - FLY[i] - FLYD[i]) * 8); o.rotation.z += jig; o.rotation.z += 0.35 * wob; }
  });
  // the "To M." tag at the end
  tagM.visible = isEnd(ts);
  if (isEnd(ts)) { tagM.position.copy(PERF.root.localToWorld(_v.set(0.06, BOX[1] + 0.03, BOX[2] / 2 + 0.01))); tagM.rotation.set(-0.6, CRY - 0.15, 0.1); }
  // the brown paper half round it at the end
  kit.sheet.scale.set(isEnd(ts) ? 1.4 : 1, isEnd(ts) ? 1.3 : 1, 1);
  // the hat: inside the parcel; in his hand; on her
  HAT.g.visible = ts >= RIP && !isEnd(ts) || ts >= HATON;
  if (ts >= HATON - 0.05) {
    LENS.updateMatrixWorld(true);
    HAT.g.position.copy(LENS.localToWorld(_v.set(0, 0.031, -0.004)));
    LENS.getWorldQuaternion(_q); HAT.g.quaternion.copy(_q); HAT.g.rotateZ(0.18); HAT.g.scale.setScalar(0.72);
  } else if (ts >= RIP) {
    HAT.g.position.set(...add3(rH, [0, 0.07, 0])); HAT.g.rotation.set(0, HO.root.rotation.y, 0.1); HAT.g.scale.setScalar(1.0);
  }
  // Iris
  const [rk, rg] = irisRing(ts);
  const sw = stand.sw.getWorldPosition(_v).toArray();
  const P = { hHead: headOf(HO, 0.02), perf: add3(pp ? pp[0] : SLOT_P, [0, 0.12, 0]), lump: add3(SLOT_L, [0, 0.1, 0]), mag: hc, hands: hMid, hat: wpos(HAT.g) };
  const tg = irisLook(ts, P);
  const pk = isEnd(ts) ? 0 : pullK(ts);
  const shud = pk * 0.06 * Math.sin(ts * 47);
  stand.aim(Math.atan2(tg[0] - sw[0], tg[2] - sw[2]) + shud, Math.atan2(-(tg[1] - sw[1]), Math.hypot(tg[0] - sw[0], tg[2] - sw[2])) + 0.08 * pk);
  stand.g.rotation.set(0.14 * pk + shud, 0, -0.05 * pk);
  stand.at(rk, rg);
  // the room: snow, the clock, the candles
  room.clock[0].rotation.z = -ts * 0.05; room.clock[1].rotation.z = -ts * 0.6;
  room.rainT.offset.y = ts * 0.06; room.rainT.offset.x = 0.02 * Math.sin(ts * 0.7);
  tree.candles.forEach((c, i) => { const k = 0.9 + 0.12 * Math.sin(ts * 9 + i * 1.7) + 0.06 * Math.sin(ts * 17 + i); c.scale.set(0.01, 0.018 * k, 0.01); });
  room.door.rotation.y = -1.25;
  LAST = P;
  return P;
}
const at_ = (t, fn) => { pose(t); return fn(); };

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6) => ({ eye, look: tgt, fov, ap });
const nudge = (s, k = 0.06) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const LW0 = at_(0.5, LENS_W);
const fwdC = [Math.sin(CRY), 0, Math.cos(CRY)], sideC = [Math.cos(CRY), 0, -Math.sin(CRY)];
// Holmes at his table, wrapping: face and hands (the opening, the flashback and the end, matched for the loop)
const HW0 = at_(1.5, () => headOf(HO, 0.0));
const WRT = lerp3(HW0, add3(WTOP, [0, 0.1, 0]), 0.42);
const HWR = look(add3(add3(WRT, fwdC, 2.0), sideC, -0.3), WRT, 38, 0.9);
// Iris on the mantel, close
const ICU = look(add3(LW0, [0.12, -0.03, 0.74]), add3(LW0, [0, -0.03, 0]), 32, 1.0);
ICU_EYE = add3(ICU.eye, [0, 0.2, 0]);
const ICUH = look(add3(LW0, [0.12, 0.0, 0.9]), add3(LW0, [0, 0.022, 0]), 32, 1.0);
// the room: the tree, the fireplace, Iris, Holmes at his table
const WIDE = look([0.3, 1.45, 2.3], [-0.3, 0.95, -1.75], 50, 0.35);
// the door side: out, and back in to the stool
const WIDE2 = look([0.9, 1.5, -1.05], [-2.6, 0.95, 0.6], 50, 0.35);
const WIDE3 = look([1.3, 1.6, 2.0], [-1.1, 0.9, -1.0], 46, 0.4);
// the fireplace: the present down the chimney, onto the stool, Iris above
const FPL = look([FIRE_X + 0.75, 1.38, 0.65], [FIRE_X - 0.12, 0.98, -2.05], 54, 0.6);
// the two presents and their tags
const PTOP = lerp3(SLOT_P, SLOT_L, 0.5);
const PRES = look(add3(PTOP, [-0.45, 1.25, 1.55]), add3(PTOP, [0, 0.08, 0]), 36, 1.0);
const PRES2 = look(add3(PTOP, [-0.2, 1.05, 1.35]), add3(PTOP, [0, 0.0, 0]), 34, 1.0);
// over her lens, down at the two
const IOV = look(add3(LW0, [0.2, 0.16, 0.28]), add3(PTOP, [0, 0.08, 0]), 40, 0.8);
// Holmes at the stool, close, from the fireplace side
const HS0 = at_(ONE + 0.3, () => headOf(HO, 0.05));
const fwdS = [Math.sin(yawS * D2R), 0, Math.cos(yawS * D2R)];
const HCS = look(add3(HS0, [fwdS[0] * 1.75 + 0.15, -0.04, fwdS[2] * 1.75 + 0.25]), add3(HS0, [0, -0.04, 0]), 34, 0.9);
const HCSW = look(add3(HS0, [fwdS[0] * 1.95 + 0.2, -0.12, fwdS[2] * 1.95 + 0.3]), add3(HS0, [0, -0.14, 0]), 38, 0.9);
// the magnet: the stool, the irons, Iris above, Holmes
const MAG = look([-2.2, 1.3, 0.2], [FIRE_X + 0.3, 0.95, -1.7], 60, 0.5);
// "Look at my hands."
const HH = at_(HANDS + 0.5, () => lerp3(headOf(HO, 0.0), LAST.hands, 0.5));
const HND = look(add3(HH, [fwdS[0] * 1.85 + 0.2, 0.0, fwdS[2] * 1.85 + 0.25]), add3(HH, [0, 0.05, 0]), 38, 0.9);
// the hat: his own parcel torn open, the hat in his hand
const HAT_ = look(add3(SLOT_L, [-0.75, 0.85, 1.0]), add3(SLOT_L, [0.12, 0.45, 0.1]), 44, 0.8);
// the hat goes on her: Holmes under the mantel, Iris
const HM0 = at_(HATON, () => lerp3(headOf(HO, 0.0), LW0, 0.62));
const HATON_ = look(add3(HM0, [-0.95, -0.1, 1.0]), add3(HM0, [0, -0.1, 0]), 42, 0.8);
pose(0);
const SHOTS = [
  [0, HWR, nudge(HWR)],
  [NARR - 0.1, WIDE, nudge(WIDE, 0.08)],
  [LOOK - 0.12, HWR, nudge(HWR)],
  [EYE - 0.12, ICU, nudge(ICU)],
  [TE('eye') + 0.15, WIDE2, nudge(WIDE2, 0.05)],
  [DROP0 - 0.1, FPL, nudge(FPL, 0.08)],
  [SANTA - 0.12, ICU, nudge(ICU)],
  [TE('santa') + 0.05, WIDE2, nudge(WIDE2, 0.05)],
  [RET0 + 1.45, WIDE3, nudge(WIDE3, 0.05)],
  [TWO - 0.12, PRES, nudge(PRES)],
  [ONE - 0.12, HCS, nudge(HCS)],
  [MORI - 0.12, ICU, nudge(ICU)],
  [PICK - 0.12, HCS, nudge(HCS)],
  [TE('pick') + 0.1, PRES2, nudge(PRES2, 0.08)],
  [LUMPY - 0.12, IOV, nudge(IOV)],
  [OPEN - 0.12, HCS, nudge(HCS)],
  [OPEN0 - 0.15, MAG, nudge(MAG, 0.05)],
  [MAGNET - 0.12, ICU, nudge(ICU)],
  [HANDS - 0.12, HND, nudge(HND)],
  [FB0, HWR, nudge(HWR, 0.1)],
  [FB1, ICU, nudge(ICU)],
  [TE('true') + 0.1, MAG, nudge(MAG, 0.08)],
  [MADE - 0.12, ICU, nudge(ICU)],
  [HATL - 0.12, HCSW, nudge(HCSW)],
  [TERR - 0.12, ICU, nudge(ICU)],
  [YES - 0.12, HATON_, nudge(HATON_)],
  [LOVE - 0.12, ICUH, nudge(ICUH)],
  [END0, HWR, nudge(HWR)],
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
const G = { bloom: 0.5, thr: 0.8, expo: 1.1, sat: 1.04, con: 1.06, vig: 0.4, lift: [0.012, 0.01, 0.012], gain: [1.03, 0.99, 0.97], fade: 0, fadeCol: [0, 0, 0] };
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
  const ts = inFB(t) ? 1.6 + (t - FB0) : t;
  pose(ts);
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  env.update(t, [[-1e6, 'eve'], [1e6, 'eve']], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 8), sunDir: [0.35, 0.75, 0.55] });
  prac.begin();
  prac.put([-2.3, 1.5, -1.7], '#ffc070', 0.55 + 0.04 * Math.sin(ts * 7), 3.2, 1.6);              // the tree's candles
  prac.put([FIRE_X, 0.3, BACK + 0.3], '#ff9a50', 0.3, 2.2, 1.6);                               // the last embers, and the hearth
  prac.put([WIN_L[0], 2.2, BACK + 0.5], '#c8d8f0', 0.35, 4.5, 1.3);                               // snow light
  prac.put([0.9, 1.6, -1.0], '#ffd8a0', 0.35, 3.5, 1.6);                                         // his lamp
  prac.end();
  setRim(camera, [-0.4, 0.5, -0.75], '#ffe2c0', 0.5);
  return { ...cs, focus: cs.focus ?? cs.dist, ap: cs.ap ?? 0, t };
}
const WIN_L = [DESK[0], 1.82, BACK];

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
const Y = '#ffd23f', CY = '#5ef0ff', RED = '#ff4a5a', NAVY = '#0e1424', BR = '#f0c450';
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
  digit(won ? '7' : '6', Y, x, H * 0.04, Math.min(spring(t, won ? SCORE_T : TOPIN, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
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
const HOT = /^(wrapping|no|christmas|bad|look|eye|came|two|both|moriarty|pick|lumpy|perfect|magnet|memory|know|hands|never|true|this|hat|terrible|yes|love)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', "holmes's": "Holmes's", iris: 'Iris', i: 'I', "i'm": "I'm", "i've": "I've", "i'm": "I'm", moriarty: 'Moriarty', "moriarty's": "Moriarty's", ai: 'AI', "it's": "it's", "you're": "you're", "we": "we", christmas: 'Christmas', eve: 'Eve', father: 'Father' };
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
const SPK = { holmes: ['HOLMES', Y, 'rgba(30,24,8,0.9)', '#1a1410'], iris: ['IRIS', CY, 'rgba(8,30,38,0.9)', '#06222a'] };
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
  const tint = L.who === 'iris' ? '#d8fcff' : '#ffffff';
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
const HOOK = [[0.5, TE('narr') - 0.1, ['Spot how Holmes wins', 'before he tells you.'], BR, 'wins', null], [TE('pick') + 0.15, LUMPY - 0.08, ['Which one is really', 'from Holmes?'], BR, 'Holmes?', 0.2]];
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
const sideOf = (t, ts) => { for (const c of CUTS) { if (t < c && ts >= c) return c - 1e-4; if (t >= c && ts < c) return c; } return ts; };
const SHUTTER = 0.5 / FPS;
function travel(t) {
  const pts = (tt) => {
    const cs = seek(tt);
    const ps = [cs.look, headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(HO.parts.armL.hand), LENS_W(), wpos(PERF.root, [0, 0.1, 0]), wpos(PERF.horse), ...IRON.map((o) => wpos(o, [0, 0.2, 0])), wpos(HAT.g), wpos(PERF.lid)];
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
  drawHook(t);
  drawTop(t); drawCaption(t);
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
const THUMB_T = +(q.get('thumbT') || 34.6);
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
  for (const [k, s_] of ['ONE PRESENT IS', "FROM MORIARTY."].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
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
  cues: { FB0, FB1, TOPIN, FLAP0, FLAP1, RISE0, RISE1, EXIT1, DROP0, DROP1, SWING1, LAND, RET0, RET1, PUT0, PUT1, OPEN0, LIFT0, POP, DROPLID, FLY, FLYD, PULL1, SCORE_T, TEAR0, RIP, TEAR1, STEP0, STEP1, HATON, END0, DUR, CUTS },
};
window.__dbg = { drawHook, HOOK, TOPIN, seek, pose, HO, PERF, LUMP, HAT, IRON, stand, wpos, headOf, T, TE, rig, camera, applyPose, THREE, scene, faceCheck, faceBoxes, poseH, SEAT, LENS_W, presentPath };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
