// HOLMES vs. THE MACHINE, round 12: The Masked Ball.
// Every frame is seek(t), a pure function of time. New Year's Eve, two minutes to midnight. Iris pops up out of Holmes's
// top pocket: "Moriarty is at this party." "I know." He is one of three guests: a lady in feathers, a big lion with two
// glasses, a thin fox in a purple scarf, sniffing. Iris accuses the lion, then the lady. Midnight strikes, confetti falls,
// and the fox sneezes. "Bless you, Moriarty." "How?" "Nice scarf": it was round the snowman's neck last round. He caught
// a cold in there. His last sneeze blows the confetti back up and the clock back to 11:58. Loop.
// World time w(t) drives the dancers, the clock and the confetti; it runs backwards for the rewind.
// House rules: no text over a face (faceCheck below), a calm camera (held frames, slow push-ins only).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';
import { makeCanvas, INK } from '../src/toon.js';
import { clamp, lerp, ramp, ez, ease, spring, makeTimeline } from '../film/lib/time.js';
import { buildEnv, PRESETS } from '../film/lib/env.js';
import { buildHolmesCast, buildPerson, applyPose, poseBlend, walkParts } from '../film/lib/cast.js';
import { Rig } from '../ep2/lib/rig.js';
import { patchRim, setRim, Practicals, Post } from '../ep2/lib/look.js';
import { addGown, addTailcoat } from '../s3e2/lib/sets_hall.js';
import { BACK, DESK } from '../s3e4/lib/sets_221b.js';
import { buildStreet, buildSnowfall, buildSnowman } from '../s3e11/lib/props.js';
import { buildBallroom, buildPunch, buildCoupe, addPlainMask, addFeatherMask, addLionMask, addFoxMask, addRedNose, addCheeks, addScarf, buildFan, buildHanky, addPocketIris, buildConfetti, CLOCK } from './lib/props.js';

const q = new URLSearchParams(location.search);
const SCALE = +(q.get('scale') || 1);
const W = Math.round(1080 * SCALE), H = Math.round(1920 * SCALE), FPS = 30;

const tl = makeTimeline(await (await fetch('./timeline.json')).json());
const { T, TE } = tl;
const DUR = Math.round(tl.duration * 30) / 30;
const MOUTH = await (await fetch('./mouth.json')).json();
const venv = (who, t) => { const a = MOUTH[who]; const f = t * MOUTH.fps, i = Math.floor(f), u = f - i; if (i < 0 || !a) return 0; return (a[i] ?? 0) * (1 - u) + (a[i + 1] ?? 0) * u; };
const WD = (k, w) => { const c = tl.chunks.find((x) => x.key === k); const x = c.words.find((y) => y.w.toLowerCase().startsWith(w)); return x ? x.t : c.start; };

// ------------------------------------------------------------------ beat times
const PARTY = T('party'), KNOW = T('know'), NARR = T('narr'), LADY = T('lady'), LION = T('lion'), FOX = T('fox');
const HUGE = T('huge'), CHAMP = T('champ'), THEN = T('then'), EVERY = T('everyone'), ACHOO = T('achoo'), BLESS = T('bless');
const MORI = T('mori'), HOW = T('how'), SCARF = T('scarf'), COLD = T('cold'), THREE_ = T('three'), HAPPY = T('happy'), AGAIN = T('again');
const TOPIN = TE('narr') + 0.2;
const N_ONE = WD('narr', 'moriarty') - 0.08, SHE = WD('then', 'she') - 0.06;
const UP0 = 0.15, UP1 = 0.75;                                            // Iris comes up out of the pocket
const LINE0 = TE('everyone') + 0.15;                                     // the line-up: which one?
const SNZ1 = ACHOO + 0.34, SNZ2 = AGAIN + 0.34;                         // the "choo"
const M = ACHOO - 1.75;                                                  // midnight
const CLK0 = M - 1.3, WIDE0 = M + 0.4, FX0 = ACHOO - 0.75;              // the clock; the room goes up; the fox breathes in
const HMOVE = BLESS - 0.12;                                              // (on a cut) Holmes is beside the fox
const FB0 = TE('scarf') + 0.12, FB1 = COLD - 0.35;
const inFB = (t) => t >= FB0 && t < FB1;
const SCORE_T = FB1 + 0.05;
const REW0 = TE('again') + 0.12, REW1 = DUR - 1.0;                       // the clock runs back; then the opening frame
const BLOW0 = TE('cold') + 0.05;
// the world's own clock: forwards, then back to the start in one breath
const wOf = (t) => (t < REW0 ? t : t < REW1 ? lerp(REW0, REW1 - DUR, ease.sineInOut(ramp(t, REW0, REW1))) : t - DUR);

// ------------------------------------------------------------------ world
const scene = new THREE.Scene();
const env = buildEnv(scene);
const C_ = (h) => new THREE.Color(h);
PRESETS.ball = { ...PRESETS.overcast, top: C_('#1a2040'), hor: C_('#2a3058'), sun: C_('#ffe6bc'), sunI: 0.85, hemiS: C_('#ffe9c8'), hemiG: C_('#7a5a48'), hemiI: 0.98, fog: C_('#2a2c50'), fogN: 14, fogF: 60, night: 0, cloudI: 0, sunDisc: 0 };
PRESETS.snowy = { ...PRESETS.overcast, top: C_('#3e4a64'), hor: C_('#8492aa'), sun: C_('#dfe6f4'), sunI: 0.5, hemiS: C_('#d4def0'), hemiG: C_('#5a5048'), hemiI: 1.05, fog: C_('#6e7a8e'), fogN: 14, fogF: 60, night: 0, cloudI: 0, sunDisc: 0 };
env.clouds.visible = false;
const ballG = new THREE.Group(); scene.add(ballG);
const ball = buildBallroom(ballG);
const conf = buildConfetti(ballG, 1300, [-4.2, 4.2, -7.4, 6.4], M, 9), burst = buildConfetti(ballG, 170, [0, 1, 0, 1], 1e6, 1);
// Baker Street, the snowman of the last round (the flashback only)
const snowG = new THREE.Group(); scene.add(snowG);
const GY = -3.4;
buildStreet(snowG, { back: BACK, gy: GY, win: [DESK[0] - 0.6, DESK[0] + 0.6, 1.07, 2.57], door: [-1.15, -0.05] });
const flakes = buildSnowfall(snowG, [-7, 8, GY, GY + 8, BACK - 12, BACK - 0.4], 1600);
const SM = buildSnowman(snowG);
SM.root.position.set(1.55, GY, BACK - 10.05); SM.head.rotation.set(-0.25, -0.05, 0); SM.face(0, 0.35);
SM.mid.traverse((o) => { const c = o.material?.color?.getHexString(); if (c === '4a2a5a') o.material.color.set('#5c3470'); if (c === '6a3c7e') o.material.color.set('#7a4690'); });

// ------------------------------------------------------------------ cast
const HO = buildHolmesCast(); ballG.add(HO.root); HO.parts.pipe.visible = false; HO.parts.magnifier.visible = false;
Object.assign(HO.exprs, {
  flat: { eye: [4.0, 4.6], brow: [[16, 1], [16, 1]], mouth: 'line' },
  sly: { eye: [4.0, 3.6], brow: [[17, 3], [22, -2]], mouth: 'smirk' },
  cosy: { eye: [4.0, 2.4], brow: [[17, 2], [17, 2]], mouth: 'smirk' },
});
const IR = addPocketIris(HO);
const PUNCH = buildPunch(ballG);
const LA = buildPerson({ name: 'lady', skin: '#f0c8a8', hair: '#7a2f1c', hairStyle: 'bun', top: '#157a6a', lipstick: true, browColor: '#5a2416' }); ballG.add(LA.root);
addGown(LA, '#157a6a'); addFeatherMask(LA);
const LI = buildPerson({ name: 'lion', h: 1.05, belly: 1.42, skin: '#eab090', hair: '#8a4a20', style: 'suit', top: '#5a1f2a', pants: '#2a2228', tie: '#e8c050' }); ballG.add(LI.root);
addLionMask(LI); addCheeks(LI);
const FO = buildPerson({ name: 'fox', h: 1.02, belly: 0.9, skin: '#e6cdb4', hair: '#3a3436', hairStyle: 'short', style: 'suit', top: '#1c1c24', pants: '#17171d', tie: '#1c1c24', browColor: '#2a2426' }); ballG.add(FO.root);
addTailcoat(FO); addScarf(FO); const FMASK = addFoxMask(FO); const NOSE = addRedNose(FO);
for (const c of [LA, LI, FO]) Object.assign(c.exprs, {
  sick: { eye: [4.0, 5.0], lid: 0.42, brow: [15, -8, 15, -8], mouth: 'frown' },
  cross: { eye: [4.0, 4.6], brow: [14, 9, 14, 9], mouth: 'flat' },
  ah: { closed: true, brow: [22, -6, 22, -6], mouth: 'open' },
  choo: { closed: true, brow: [11, 10, 11, 10], mouth: 'grin' },
});
const FAN = buildFan(ballG), COUPE = [buildCoupe(ballG), buildCoupe(ballG)], HANKY = buildHanky(ballG);
// the dancers: couples in plain masks, waltzing round the floor
const COLS = [['#22262e', '#b8324a', '#e8c050'], ['#2c2440', '#d8a03a', '#7ad0e0'], ['#1e2e2a', '#7a4aa8', '#f0e6d0'], ['#30222a', '#3a7ab8', '#e84a78'], ['#22262e', '#c86a8a', '#e8c050'], ['#262c40', '#4a9a7a', '#f0e6d0']];
const DANCERS = COLS.map(([suit, gown, mk], i) => {
  const a = buildPerson({ name: 'man' + i, style: 'suit', top: suit, pants: suit, hair: ['#2a1c14', '#6a4428', '#1c1a1c', '#8a6a3a', '#3a2a20', '#54301c'][i], skin: ['#e2b08c', '#b98058', '#efc6a6', '#8a5a3c', '#e8bc98', '#d09a74'][i], tie: '#f4f2ec' });
  const b = buildPerson({ name: 'woman' + i, top: gown, hair: ['#3a2418', '#1c1614', '#a8643a', '#201814', '#c89a50', '#4a2a1a'][i], hairStyle: 'bun', skin: ['#f0c8a8', '#a87048', '#e8bc98', '#9a6844', '#f0d0b4', '#c08a64'][i], lipstick: true });
  addGown(b, gown); addPlainMask(a, '#17181e', mk); addPlainMask(b, mk, '#ffffff');
  ballG.add(a.root); ballG.add(b.root); a.setExpression('neutral'); b.setExpression('neutral');
  const north = i < 4;
  const c = north ? [[-2.7, -2.9], [2.5, -3.4], [-1.3, -5.4], [1.5, -5.9]][i] : [[-2.3, 6.9], [2.2, 7.1]][i - 4];
  return { a, b, north, c, ph: i * 1.3, dir: i % 2 ? 1 : -1 };
});
patchRim(scene);
const prac = new Practicals(scene, 8);

// ------------------------------------------------------------------ helpers
const _v = new THREE.Vector3(), _p = new THREE.Vector3(), _r = new THREE.Vector3();
const wpos = (obj, off = [0, 0, 0]) => { obj.updateMatrixWorld(true); return obj.localToWorld(_v.set(...off)).toArray(); };
const headOf = (c, up = 0.1) => wpos(c.parts.headJ, [0, up, 0]);
const add3 = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const lerp3 = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
const bump = (t, a, b, r = 0.2) => ez(t, a, a + r) * (1 - ez(t, b - r, b));
const D2R = Math.PI / 180;
const yawTo = (from, to) => Math.atan2(to[0] - from[0], to[2] - from[2]) / D2R;
const norm180 = (a) => ((a % 360) + 540) % 360 - 180;

// ------------------------------------------------------------------ where everyone stands
const P_LA = [0.8, 0, 4.35], P_LI = [0.01, 0, 4.75], P_FO = [-0.78, 0, 4.25];
const H0 = [0, 0, 0], HF = [-0.6, 0, 3.15];
const hAt = (t) => (t >= HMOVE && t < REW1 ? HF : H0);
const YF = yawTo(HF, P_FO), YFO = yawTo(P_FO, HF);

// ------------------------------------------------------------------ talking
function talker(c, who) {
  const CHK = tl.chunks.filter((x) => x.who === who);
  return (t, base) => {
    if (!CHK.find((x) => t >= x.start - 0.05 && t <= x.end + 0.05)) return base;
    const lv = Math.round(clamp(Math.max(venv(who, t + 0.03), 0.85 * venv(who, t - 0.02)) * 0.85, 0, 1) * 6), nm = `${base}~${lv}`;
    if (!c.exprs[nm]) c.exprs[nm] = { ...c.exprs[base], mouth: 'talk', open: lv / 6 };
    return nm;
  };
}
const talkH = talker(HO, 'holmes'), talkF = talker(FO, 'moriarty');

// ------------------------------------------------------------------ Holmes: a cup of punch, a pocket, no mask
const standAt = (pos, yaw) => ({ pos, yaw, hipL: [0, 0, 3], hipR: [0, 0, -3], kneeL: 2, kneeR: 2, ankleL: 0, ankleR: 0, chest: [2, 0, 0], head: [0, 0, 0], armL: { sh: [4, 0, 7], el: -12 }, armR: { sh: [6, 0, -6], el: -14 } });
let MOUTH_U = [0, 1.6, 0.14];
const SIPS = [[0.35, 1.0], [CHAMP - 0.9, CHAMP - 0.15], [TE('everyone') + 0.1, TE('everyone') + 1.0]].map(([a, b]) => [a, b]);
function poseH(t) {
  const at = hAt(t), P = standAt(at, at === HF ? YF : 0), breathe = 0.7 * Math.sin(t * 1.7);
  P.chest = [2 + breathe, 0, 0];
  const sip = Math.max(0, ...SIPS.slice(1).map(([a, b]) => bump(t, a, b, 0.3)));
  if (at === H0) {
    P.armR = { ik: lerp3([-0.2, 1.12, 0.3], add3(MOUTH_U, [-0.03, -0.0, 0.07]), sip), pole: [-0.9, -0.5, -0.2] };
    // a glance down at the pocket when she speaks, and across at the guests when he answers
    const dn = Math.max(bump(t, PARTY + 0.5, KNOW - 0.1, 0.3), bump(t, HUGE + 0.2, TE('huge') + 0.3, 0.3), bump(t, THEN, TE('then') + 0.2, 0.3));
    P.head = [6 * dn - 8 * sip + 0.5 * Math.sin(t * 1.3), 13 * dn, 0];
    P.expr = talkH(t, sip > 0.4 ? 'cosy' : t > KNOW - 0.1 && t < NARR ? 'flat' : t > EVERY - 0.2 ? 'sly' : 'flat');
    return P;
  }
  // beside the fox: the handkerchief offered, then hands behind his back
  const off = bump(t, HMOVE - 0.5, MORI + 0.35, 0.3);
  P.armR = { ik: lerp3([-0.2, 0.92, 0.12], [-0.04, 1.3, 0.5], off), pole: [-0.9, -0.5, -0.2] };
  P.head = [3 + 0.5 * Math.sin(t * 1.3), 5 * bump(t, HAPPY - 0.1, TE('happy'), 0.25), 0];
  P.expr = talkH(t, t > SCARF - 0.15 ? 'sly' : 'flat');
  return P;
}

// ------------------------------------------------------------------ the guests
// a sneeze at S: a long breath in, head back; the snap; the recovery
const sneeze = (t, S) => { const a = ez(t, S - 0.85, S - 0.12) * (1 - ez(t, S - 0.05, S + 0.05)), b = ez(t, S - 0.05, S + 0.05) * (1 - ez(t, S + 0.16, S + 0.55)); return [a, b]; };
const SNIFF = [FOX + 0.25, FOX + 0.62, LINE0 + 0.7, LINE0 + 1.05, N_ONE + 0.5].sort((a, b) => a - b);
const sniffK = (t) => Math.max(0, ...SNIFF.map((s) => bump(t, s, s + 0.26, 0.1)));
function guest(pos, tgtYaw) { const P = standAt(pos, tgtYaw); return P; }
const cheer = (t, w) => bump(w, M + 0.05, M + 3.2, 0.25);
const aside = (t, p, q_) => (t >= HMOVE && t < REW1 ? q_ : p);            // (on a cut) out of the two-shot's way
function poseLA(t, w) {
  const P = guest(aside(t, P_LA, [1.9, 0, 5.7]), yawTo(P_LA, H0) + 4 * Math.sin(w * 0.8)), k = cheer(t, w);
  const fl = 0.02 * Math.sin(t * 15);
  P.chest = [1, 4 * Math.sin(t * 0.9), 3 * Math.sin(t * 0.9)];
  P.head = [2, 0, 6 * Math.sin(t * 0.9 + 0.5) + 5 * bump(t, SHE + 0.3, EVERY - 0.1, 0.3)];
  P.armR = { ik: lerp3([-0.12, 1.2 + fl, 0.3], [-0.3, 1.8, 0.12], k), pole: [-0.9, -0.6, -0.2] };
  P.armL = { ik: lerp3([0.24, 0.98, 0.16], [0.32, 1.85 + 0.05 * Math.sin(t * 12), 0.1], k), pole: [0.9, -0.4, -0.4] };
  P.lift = 0.03 * k * Math.abs(Math.sin(t * 8));
  P.expr = k > 0.5 ? 'neutral' : t > SHE && t < EVERY ? 'sly' : 'neutral';
  return P;
}
const LI_S = [[LION + 0.05, LION + 0.7, 0], [HUGE + 0.6, HUGE + 1.3, 1], [CHAMP - 0.35, CHAMP + 0.35, 0], [CHAMP + 0.4, CHAMP + 1.15, 1], [LINE0 + 0.4, LINE0 + 1.1, 0], [LINE0 + 1.4, LINE0 + 2.1, 1]];
function poseLI(t, w) {
  const P = guest(aside(t, P_LI, [0.9, 0, 6.0]), yawTo(P_LI, H0) + 3 * Math.sin(w * 0.6)), k = cheer(t, w);
  const sR = Math.max(0, ...LI_S.filter((x) => x[2] === 0).map(([a, b]) => bump(t, a, b, 0.22))), sL = Math.max(0, ...LI_S.filter((x) => x[2] === 1).map(([a, b]) => bump(t, a, b, 0.22)));
  P.chest = [-2 - 3 * Math.max(sR, sL), 3 * Math.sin(t * 1.1), 3 * Math.sin(t * 1.3)];
  P.head = [-10 * Math.max(sR, sL), 4 * Math.sin(t * 1.1), 4 * Math.sin(t * 1.3)];
  P.armR = { ik: lerp3(lerp3([-0.3, 1.2, 0.34], [-0.035, 1.575, 0.2], sR), [-0.38, 1.9, 0.18], k), pole: [-0.9, -0.6, -0.1] };
  P.armL = { ik: lerp3(lerp3([0.3, 1.2, 0.34], [0.035, 1.575, 0.2], sL), [0.38, 1.9, 0.18], k), pole: [0.9, -0.6, -0.1] };
  P.lift = 0.03 * k * Math.abs(Math.sin(t * 7 + 1)); P.expr = 'neutral'; P._s = [sR, sL];
  return P;
}
function poseFO(t) {
  const facing = t >= HMOVE && t < REW1 ? YFO : yawTo(P_FO, H0);
  const P = guest(P_FO, facing);
  const [a1, b1] = sneeze(t, SNZ1), [a2, b2] = sneeze(t, SNZ2), a = Math.max(a1, a2), b = Math.max(b1, b2), sn = sniffK(t);
  const shiver = 0.5 * Math.sin(t * 31) * (1 - ez(t, M, M + 0.3));
  P.chest = [5 - 13 * a + 27 * b - 2 * sn, shiver, 0];
  P.head = [4 - 24 * a + 20 * b - 9 * sn, 0, 3 * Math.sin(t * 0.8)];
  // hugging himself: cold
  P.armR = { ik: [0.1, 1.2 + 0.02 * sn, 0.21], pole: [-0.9, -0.7, 0.1] };
  P.armL = { ik: [-0.09, 1.11 + 0.02 * sn, 0.24], pole: [0.9, -0.7, 0.1] };
  P.expr = a > 0.35 ? 'ah' : b > 0.3 ? 'choo' : 'neutral';
  if (t >= HMOVE && t < REW1) {
    // unmasked: the mask pushed up on his forehead; the handkerchief
    const lf = bump(t, HOW - 0.6, HOW + 0.35, 0.25);
    const blow = Math.max(bump(t, BLOW0, HAPPY - 0.1, 0.25));
    const hold = ez(t, HOW - 0.6, HOW - 0.5);
    P.armL = { ik: lerp3([0.2, 0.98, 0.16], [0.1, 1.82, 0.13], lf), pole: [0.9, -0.2, 0.1] };
    P.armR = { ik: lerp3([-0.2, 0.98, 0.16], lerp3([-0.1, 1.28, 0.3], [-0.012, 1.6, 0.2], blow), hold), pole: [-0.9, -0.6, 0.1] };
    P.chest[0] += 5 * blow + 2.5 * blow * Math.sin(t * 19); P.head[0] += 6 * blow;
    if (!(a > 0.35) && !(b > 0.3)) P.expr = t < MORI ? 'neutral' : talkF(t, blow > 0.5 ? 'choo' : t > HAPPY - 0.2 ? 'sick' : t >= COLD - 0.4 ? 'sick' : 'cross');
  }
  return P;
}

// ------------------------------------------------------------------ the dancers
function placeCouple(d, w) {
  const th = d.ph + d.dir * w * 1.5, cx = d.c[0] + 0.45 * Math.sin(w * 0.5 + d.ph), cz = d.c[1] + 0.35 * Math.cos(w * 0.5 + d.ph);
  const s = Math.sin(th), co = Math.cos(th), k = bump(w, M + 0.05, M + 3.0, 0.3), gap = 0.23 + 0.12 * k;
  const bob = 0.018 * Math.abs(Math.sin(w * 4.7 + d.ph)) + 0.04 * k * Math.abs(Math.sin(w * 8 + d.ph));
  const wk = walkParts(w * 4.7 + d.ph, 'walk', 0.35);
  const pa = { ...standAt([cx + gap * s, bob, cz + gap * co], th / D2R + 180), hipL: wk.hipL, hipR: wk.hipR, kneeL: wk.kneeL, kneeR: wk.kneeR,
    armL: { ik: lerp3([0.4, 1.38, 0.3], [0.32, 1.86, 0.1], k), pole: [0.9, -0.6, -0.2] }, armR: { ik: lerp3([-0.16, 1.2, 0.36], [-0.32, 1.82, 0.12], k), pole: [-0.9, -0.5, 0] } };
  const pb = { ...standAt([cx - gap * s, bob, cz - gap * co], th / D2R),
    armR: { ik: lerp3([-0.4, 1.38, 0.2], [-0.3, 1.86, 0.1], k), pole: [-0.9, -0.6, -0.2] }, armL: { ik: lerp3([0.18, 1.38, 0.34], [0.32, 1.82, 0.1], k), pole: [0.9, -0.5, 0] } };
  applyPose(d.a, pa); applyPose(d.b, pb);
}

// ------------------------------------------------------------------ Iris: up out of the pocket, how wide, which way
const irisUp = (t) => {
  const s = t < UP1 + 0.6 ? Math.min(spring(t, UP0, { freq: 2.4, damp: 0.5 }), 1.25) * (t >= UP0 ? 1 : 0) : 1;
  return t >= REW1 ? 0 : s * (1 - 0.55 * bump(t, ACHOO + 0.2, BLESS - 0.2, 0.1));
};
function irisRing(t) {
  const lv = venv('iris', t);
  let k = 0.5 + 0.3 * lv, glow = 0.6 + 0.4 * lv;
  k -= 0.28 * bump(t, HUGE - 0.1, TE('huge') + 0.2, 0.2) + 0.28 * bump(t, THEN - 0.1, SHE, 0.2);
  k += 0.5 * bump(t, MORI - 0.05, TE('mori') + 0.4, 0.1);
  k += 0.15 * bump(t, HAPPY - 0.1, TE('happy') + 0.3, 0.2);
  return [clamp(k, 0, 1), clamp(glow, 0, 1.2)];
}

// ------------------------------------------------------------------ pose: everything but the camera
let VIEW = 0;                                                            // -1: the camera looks north, 1: south, 0: both
function pose(t) {
  const w = wOf(t);
  const fb = inFB(t);
  ballG.visible = !fb; snowG.visible = fb;
  if (fb) { flakes.at(t); return; }
  applyPose(HO, poseH(t)); applyPose(LA, poseLA(t, w));
  const pl = poseLI(t, w); applyPose(LI, pl); applyPose(FO, poseFO(t));
  for (const d of DANCERS) { const on = VIEW === 0 || (VIEW < 0) === d.north; d.a.root.visible = d.b.root.visible = on; if (on) placeCouple(d, w); }
  // the mask and his nose
  const up = t >= HMOVE && t < REW1 ? ez(t, HOW - 0.35, HOW + 0.12, ease.sineInOut) : 0;
  FMASK.rotation.x = -1.02 * up; FMASK.position.set(0, 0.16 + 0.055 * up, 0.012 * up); NOSE.visible = up > 0.3;
  // things in hands
  const hy = HO.root.rotation.y, atH0 = hAt(t) === H0;
  PUNCH.visible = atH0;
  if (atH0) { PUNCH.position.set(...wpos(HO.parts.armR.hand, [0, -0.055, 0.035])); PUNCH.rotation.set(-0.5 * Math.max(0, ...SIPS.slice(1).map(([a, b]) => bump(t, a, b, 0.3))), hy, 0); }
  const fh = wpos(LA.parts.armR.hand, [0, -0.05, 0.02]); FAN.position.set(...fh); FAN.rotation.set(0.15 + 0.35 * Math.sin(t * 15) * (1 - cheer(t, w)), LA.root.rotation.y, 0.25);
  [LI.parts.armR, LI.parts.armL].forEach((a, i) => { COUPE[i].position.set(...wpos(a.hand, [0, -0.06, 0.03])); COUPE[i].rotation.set(-0.75 * pl._s[i], LI.root.rotation.y, 0); });
  HANKY.visible = t >= HMOVE && t < REW0;
  if (t < MORI + 0.3) { HANKY.position.set(...wpos(HO.parts.armR.hand, [0, -0.07, 0.02])); HANKY.rotation.set(0, hy + 0.9, 0); }
  else { const bl = bump(t, BLOW0, HAPPY - 0.1, 0.25); HANKY.position.set(...wpos(FO.parts.armR.hand, [0, -0.05 + 0.03 * bl, 0.045 + 0.035 * bl])); HANKY.rotation.set(0.1 * Math.sin(t * 19) * bl, FO.root.rotation.y, 0); }
  // Iris
  const [rk, rg] = irisRing(t);
  IR.up(irisUp(t)); IR.at(rk, rg);
  const look_ = 0.5 * bump(t, KNOW - 0.6, NARR, 0.3), sh = 0.05 * Math.sin(t * 47) * bump(t, MORI, TE('mori') + 0.2, 0.08);
  IR.aim(-0.3 + 0.12 * Math.sin(t * 1.1) + sh, 0.12 - 0.42 * look_);
  // the clock, the confetti
  let m, h;
  if (t >= REW0 && t < REW1) { const k = ease.sineInOut(ramp(t, REW0, REW1)); m = lerp(60, 58 - 180, k); h = lerp(60, 58 - 720, k); }
  else { const x = w < CLK0 ? 58 + 1.4 * clamp(w / CLK0) : 59.4 + 0.6 * clamp((Math.floor((w - CLK0) / 0.26) + ez((w - CLK0) / 0.26 % 1, 0, 0.35)) / 5); m = h = Math.min(x, 60); }
  ball.time(m, h);
  conf.at(w);
  const fm = wpos(FO.parts.headJ, [0, 0.03, 0.12]);
  const nearest = t > SNZ2 - 0.02 ? SNZ2 : SNZ1; const yw = FO.root.rotation.y;
  if (t >= REW0 && t < REW1) burst.rise(t - REW0, [0, 1.6, -5.4]);
  else burst.burst(t < REW0 && t - nearest < 0.9 ? t - nearest : -1, fm, [Math.sin(yw), 0, Math.cos(yw)]);
}
const at_ = (t, fn) => { const v = VIEW; VIEW = 0; pose(t); const r = fn(); VIEW = v; return r; };
MOUTH_U = at_(1.2, () => { const m = wpos(HO.parts.headJ, [0, 0.03, 0.1]); return m; });
const LENS_W = () => IR.j.getWorldPosition(new THREE.Vector3()).toArray();

// ------------------------------------------------------------------ camera
const S_ = ease.sineInOut;
const look = (eye, tgt, fov, ap = 0.6, v = 0) => ({ eye, look: tgt, fov, ap, v });
const nudge = (s, k = 0.05) => ({ ...s, eye: lerp3(s.eye, s.look, k) });
const HD = at_(KNOW, () => headOf(HO, 0.08)), LN = at_(KNOW, LENS_W);
const HD2 = at_(SCARF, () => headOf(HO, 0.08)), LN2 = at_(HAPPY + 0.3, LENS_W);
const LAH = at_(LADY, () => headOf(LA, 0.08)), LIH = at_(LION, () => headOf(LI, 0.08)), FOH = at_(FOX, () => headOf(FO, 0.08));
const FOH2 = at_(HOW + 0.5, () => headOf(FO, 0.08));
const f2 = [Math.sin(YF * D2R), 0, Math.cos(YF * D2R)], s2 = [f2[2], 0, -f2[0]];
// Holmes, the pocket, the great clock over his shoulder: the opening and the end
const OPEN = look([0.5, 1.45, 1.8], [0.2, 1.7, 0], 50, 0.35, -1);
const HCH = look(add3(HD, [0.28, -0.05, 1.35]), add3(HD, [0.03, -0.17, 0]), 43, 0.9, -1);
const ICU = look(add3(LN, [0.2, 0.05, 0.62]), add3(LN, [0, -0.005, 0]), 30, 1.0, -1);
const BALLW = look([3.4, 2.5, 7.4], [-0.1, 2.3, -2.6], 56, 0.25, 0);
const LINE = look([0.0, 1.55, 0.3], [0.0, 1.4, 4.4], 55, 0.4, 1);
const near = (hd, dx, d, fov = 34, dy = 0, ly = -0.12) => look(add3(hd, [dx, dy, -d]), add3(hd, [0, ly, 0]), fov, 0.9, 1);
const LADYC = near(LAH, -0.25, 1.55), LIONC = near(LIH, 0.1, 1.75, 36), FOXC = near(FOH, 0.28, 1.45);
const CLK = look([0.0, 2.6, -3.4], [0, CLOCK[1] - 0.05, CLOCK[2]], 36, 0.3, -1);
const BALLM = look([0.3, 1.9, -4.4], [0, 1.95, 4.4], 50, 0.3, 1);
const FOXS = near(FOH, 0.1, 1.7, 38, -0.06, -0.12);
const MID = lerp3(add3(HF, [0, 1.6, 0]), add3(P_FO, [0, 1.6, 0]), 0.5);
const TWO = look(add3(MID, [-3.9, 0.0, -0.35]), add3(MID, [0, -0.12, 0]), 40, 0.6, 0);
const ICU2 = look(add3(add3(add3(LN2, f2, 0.62), s2, 0.2), [0, 0.05, 0]), add3(LN2, [0, -0.005, 0]), 30, 1.0, 0);
const HCH2 = look(add3(add3(add3(HD2, f2, 0.98), s2, 0.62), [0, -0.05, 0]), add3(HD2, [0, -0.17, 0]), 49, 0.9, -1);
// from where Holmes stands (he is left out of these)
const ff = [Math.sin(YFO * D2R), 0, Math.cos(YFO * D2R)], sf = [ff[2], 0, -ff[0]];
const FOX2 = { ...look(add3(add3(FOH2, ff, 1.5), sf, -0.35), add3(FOH2, [0, -0.13, 0]), 38, 0.9, 1), pov: 1 };
const FOX3 = { ...look(add3(add3(FOH2, ff, 1.75), sf, 0.12), add3(FOH2, [0, -0.13, 0]), 38, 0.8, 1), pov: 1 };
const SMH = [1.55, GY + 1.47, BACK - 10.05];
const SMF = look(add3(SMH, [0.45, 0.1, 3.0]), add3(SMH, [0, 0.0, 0]), 36, 0.8, 1);
pose(0);
const SHOTS = [
  [0, OPEN, nudge(OPEN)],
  [KNOW - 0.12, HCH, nudge(HCH)],
  [NARR - 0.12, BALLW, nudge(BALLW, 0.07)],
  [N_ONE, LINE, nudge(LINE, 0.04)],
  [LADY - 0.12, LADYC, nudge(LADYC)],
  [LION - 0.12, LIONC, nudge(LIONC)],
  [FOX - 0.12, FOXC, nudge(FOXC, 0.07)],
  [HUGE - 0.15, ICU, nudge(ICU)],
  [CHAMP - 0.35, LIONC, nudge(LIONC, 0.07)],
  [THEN - 0.12, ICU, nudge(ICU)],
  [SHE, LADYC, nudge(LADYC, 0.07)],
  [EVERY - 0.12, HCH, nudge(HCH)],
  [LINE0, LINE, nudge(LINE, 0.06)],
  [CLK0, CLK, nudge(CLK, 0.06)],
  [WIDE0, BALLM, nudge(BALLM, 0.04)],
  [FX0, FOXS, nudge(FOXS, 0.03)],
  [HMOVE, TWO, nudge(TWO)],
  [MORI - 0.12, ICU2, nudge(ICU2)],
  [HOW - 0.12, FOX2, nudge(FOX2, 0.03)],
  [SCARF - 0.12, HCH2, nudge(HCH2)],
  [FB0, SMF, nudge(SMF, 0.1)],
  [FB1, FOX2, nudge(FOX2)],
  [THREE_ - 0.12, TWO, nudge(TWO)],
  [HAPPY - 0.12, ICU2, nudge(ICU2)],
  [TE('happy') + 0.15, FOX3, nudge(FOX3, 0.03)],
  [REW0, CLK, nudge(CLK, 0.05)],
  [REW1, OPEN, OPEN],
];
const camKeys = [], CUTS = [];
SHOTS.forEach(([t0, A_, B_], i) => {
  const t1 = i < SHOTS.length - 1 ? SHOTS[i + 1][0] : DUR + 1;
  if (i > 0) CUTS.push(t0);
  camKeys.push({ t: t0, ...A_, stop: true });
  camKeys.push({ t: t1 - 0.002, ...B_, ease: S_ });
});
const viewAt = (t) => { let v = [0, 0]; for (const [t0, s] of SHOTS) if (t >= t0) v = [s.v, s.pov || 0]; return v; };
const rig = new Rig(camKeys, { hand: [[-3, 0], [DUR + 3, 0]] });
const camera = new THREE.PerspectiveCamera(50, W / H, 0.01, 700);

// ------------------------------------------------------------------ light & grade
const G = { bloom: 0.55, thr: 0.8, expo: 1.08, sat: 1.06, con: 1.06, vig: 0.4, lift: [0.012, 0.01, 0.016], gain: [1.03, 1.0, 0.97], fade: 0, fadeCol: [0, 0, 0] };
const GF = { ...G, sat: 0.95, con: 1.05, vig: 0.75, gain: [1.08, 0.98, 0.84], lift: [0.03, 0.02, 0.0], fadeCol: [1, 0.96, 0.88] };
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
  const [vw, pov] = viewAt(t); VIEW = vw;
  pose(t); HO.root.visible = !pov;
  const cs = rig.at(t);
  setCam(cs.eye, cs.look, cs.fov);
  const fb = inFB(t), nm = fb ? 'snowy' : 'ball';
  env.update(t, [[-1e6, nm], [1e6, nm]], { focus: cs.look, shadowSize: clamp(cs.dist * 0.9, 1.5, 9), sunDir: fb ? [0.3, 0.8, -0.5] : [0.25, 1, VIEW > 0 ? -0.45 : 0.45] });
  prac.begin();
  if (fb) { prac.put([1.2, GY + 2.4, BACK - 7.4], '#ffe0b0', 1.4, 7, 1.4); } else {
    const fl = 1 + 0.03 * Math.sin(t * 9) + 0.02 * Math.sin(t * 17);
    for (const p of ball.chand) prac.put(p, '#ffd894', 1.5 * fl, 9, 1.3);
    const z = cs.look[2];
    ball.sconces.slice().sort((a, b) => Math.hypot(a[0] - cs.look[0], a[2] - z) - Math.hypot(b[0] - cs.look[0], b[2] - z)).slice(0, 4).forEach((p) => prac.put(p, '#ffcf80', 0.55 * fl, 3.4, 1.5));
  }
  prac.end();
  setRim(camera, [-0.4, 0.5, VIEW > 0 ? 0.75 : -0.75], '#ffe6b8', 0.5);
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
  digit(won ? '9' : '8', Y, x, H * 0.04, Math.min(spring(t, won ? SCORE_T : TOPIN, { freq: 3.4, damp: 0.45 }), 1.3)); x += BOX_ + GAP;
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
const HOT = /^(moriarty|know|masked|three|lady|lion|fox|huge|hiding|champagne|mostly|looking|everyone|achoo|bless|how|scarf|cold|snow|happy)$/;
const PROPER = { sherlock: 'Sherlock', holmes: 'Holmes', iris: 'Iris', i: 'I', "i'm": "I'm", "i've": "I've", moriarty: 'Moriarty', ai: 'AI', new: 'New', "year's": "Year's", year: 'Year', eve: 'Eve' };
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
const HOOK = [[0.5, N_ONE - 0.05, ['Spot Moriarty', 'before Holmes does.'], BR, 'Moriarty', null], [LINE0 + 0.1, CLK0 - 0.06, ['Which one is Moriarty?', 'Answer before midnight.'], BR, 'midnight.', 0.15], [FB0 + 0.15, FB1 - 0.02, ['The snowman.', 'Boxing Day.'], BR, 'snowman.', 0.13]];
function drawHook(t, measure = false) {
  const R_ = [];
  for (const [a, b, ls, col, hot, yy] of HOOK) {
    if (t < a || t >= b) continue;
    const k = Math.min(spring(t, a, { freq: 3.0, damp: 0.55 }), 1.08) * (1 - ez(t, b - 0.2, b));
    g.save(); g.font = font(800, 72); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    const y0 = H * (yy ?? (t < TOPIN ? 0.07 : 0.15));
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
    const ps = [cs.look]; if (!inFB(tt)) ps.push(headOf(HO, 0), wpos(HO.parts.armR.hand), wpos(LA.parts.armR.hand), headOf(LA, 0), headOf(LI, 0), wpos(LI.parts.armR.hand), wpos(LI.parts.armL.hand), headOf(FO, 0.05), wpos(FO.parts.armR.hand), wpos(FO.parts.armL.hand), LENS_W());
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

// ---- the flashback: a ring round the scarf
function drawClue(t) {
  if (!inFB(t)) return;
  const c = toScreen(add3(SMH, [0, -0.23, 0.1])), r0 = toScreen(add3(SMH, [0.38, -0.23, 0.1]));
  const k = ease.cubicOut(ramp(t, FB0 + 0.15, FB0 + 0.5));
  if (k <= 0) return;
  const r = Math.abs(r0[0] - c[0]);
  g.save(); g.globalAlpha = k; g.strokeStyle = BR; g.lineWidth = 13 * SCALE; g.shadowColor = 'rgba(0,0,0,0.5)'; g.shadowBlur = 10 * SCALE;
  g.beginPath(); g.ellipse(c[0], c[1], r * (1.5 - 0.5 * k), r * 0.52 * (1.5 - 0.5 * k), 0, 0, Math.PI * 2); g.stroke(); g.restore();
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
const faceBoxes = (t) => {
  const o = [];
  if (inFB(t)) { const sb = boxAt(SMH, 0.24, camera, [1.05, 1.9, 1.05]); if (sb) o.push(['snowman', sb]); return o; }
  for (const [n, c] of [...(HO.root.visible ? [['holmes', HO]] : []), ['lady', LA], ['lion', LI], ['fox', FO]]) { const hb = boxAt(headOf(c, 0.095), 0.12); if (hb) o.push([n, hb]); }
  if (HO.root.visible && irisUp(t) > 0.5) { const lb = boxAt(LENS_W(), 0.05, camera, [1.1, 1.1, 1.1]); if (lb) o.push(['iris', lb]); }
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
  for (const [nm, f] of faceBoxes(t)) for (const [rn, r] of R) if (ov(f, r)) hits.push(nm + ' under ' + rn);
  return hits;
}

// ---- the thumbnail
const THUMB_T = +(q.get('thumbT') || (LINE0 + 0.5));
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
  for (const [k, s_] of ['ONE OF THEM', 'IS MORIARTY.'].entries()) { g.strokeText(s_, W / 2, H * 0.855 + k * 92 * SCALE); g.fillStyle = k === 1 ? BR : '#ffffff'; g.fillText(s_, W / 2, H * 0.855 + k * 92 * SCALE); }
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
  cues: { FB0, FB1, TOPIN, UP0, UP1, N_ONE, LINE0, SNZ1, SNZ2, M, CLK0, WIDE0, HMOVE, SCORE_T, REW0, REW1, BLOW0, SNIFF, LI_S, SIPS, DUR, CUTS },
};
window.__dbg = { seek, pose, HO, LA, LI, FO, IR, wpos, headOf, T, TE, rig, camera, THREE, scene, faceCheck, faceBoxes, LENS_W, wOf };
await document.fonts.load(font(800, 64)); await document.fonts.load(font(800, 34)); await document.fonts.load(font(600, 30));
if (q.has('t')) renderAt(+q.get('t'), 1);
window.__ready = true;
