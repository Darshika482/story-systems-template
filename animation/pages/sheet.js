// Character model sheet: 4-view turnaround + 5 expressions, rendered in 3D with toon outlines.
import * as THREE from 'three';
import { makeRenderer, addDaylight, setOutlineWidth } from '../src/toon.js';
import { buildYou, buildHolmes } from '../src/characters.js';
import { deg } from '../src/rig.js';

const CHARS = {
  holmes: {
    build: buildHolmes, title: 'SHERLOCK HOLMES',
    palette: [['TWEED', '#857b6e'], ['SUIT', '#3a3d45'], ['SKIN', '#efc6a6'], ['HAIR', '#2c2522'], ['PIPE', '#4b2c1b'], ['BRASS', '#c9a03c']],
    exprs: [['NEUTRAL', 'neutral'], ['DEDUCING', 'deducing'], ['SURPRISED', 'surprised'], ['BORED', 'bored'], ['THINKING', 'thinking', 'thinkingPose']],
  },
  you: {
    build: buildYou, title: 'YOU',
    palette: [['HOODIE', '#283d68'], ['JOGGERS', '#8f939b'], ['SKIN', '#e9b994'], ['HAIR', '#6a4329'], ['SNEAKERS', '#f4f4f1']],
    exprs: [['NEUTRAL', 'neutral'], ['CONFUSED', 'confused'], ['SHOCKED', 'shocked'], ['NERVOUS', 'nervous'], ['EXHAUSTED', 'exhausted']],
  },
};

const W = 2560, H = 1600, PR = 2;

async function main() {
  const which = new URLSearchParams(location.search).get('char') || 'holmes';
  const spec = CHARS[which];
  await Promise.all([document.fonts.load('700 40px Poppins'), document.fonts.load('600 40px Poppins')]);

  const sheet = document.createElement('canvas'); sheet.width = W; sheet.height = H;
  document.body.appendChild(sheet);
  const g = sheet.getContext('2d');
  g.fillStyle = '#ebe7e1'; g.fillRect(0, 0, W, H);

  const scene = new THREE.Scene();
  const ch = spec.build();
  scene.add(ch.root);
  const { sun } = addDaylight(scene, { target: new THREE.Vector3(0, 1, 0), shadowSize: 1.6 });
  sun.position.set(-1.6, 8.5, 4.2);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.ShadowMaterial({ opacity: 0.2 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.material.userData.outlineParameters = { visible: false };
  scene.add(floor);

  const { renderer, effect } = makeRenderer(600, 820, { alpha: true, pixelRatio: PR });
  const view = (w, h, camera, outlinePx) => {
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
    setOutlineWidth(scene, outlinePx, h);
    effect.render(scene, camera);
    return renderer.domElement;
  };

  // --- header
  g.fillStyle = '#2a2522'; g.font = '700 76px Poppins'; g.textBaseline = 'alphabetic';
  g.fillText(spec.title, 80, 118);
  g.font = '600 26px Poppins'; g.fillStyle = '#8a847c'; g.letterSpacing = '3px';
  g.fillText('WHAT IF… SERIES  ·  CHARACTER SHEET  ·  V1', 84, 158);
  // palette chips, right aligned
  let px = W - 80;
  for (const [name, hex] of [...spec.palette].reverse()) {
    const cw = 118; px -= cw;
    g.fillStyle = hex; g.strokeStyle = 'rgba(40,30,25,0.55)'; g.lineWidth = 3;
    g.beginPath(); g.arc(px + cw / 2, 70, 26, 0, Math.PI * 2); g.fill(); g.stroke();
    g.fillStyle = '#5b5650'; g.font = '600 17px Poppins'; g.textAlign = 'center'; g.letterSpacing = '1px';
    g.fillText(name, px + cw / 2, 126); g.fillStyle = '#8a847c'; g.fillText(hex.toUpperCase(), px + cw / 2, 148);
    g.textAlign = 'left';
  }

  // --- turnaround
  const turnCam = new THREE.PerspectiveCamera(15, 600 / 820, 0.1, 100);
  turnCam.position.set(0, 1.0, 8.7); turnCam.lookAt(0, 0.97, 0);
  const views = [['FRONT', 0], ['3/4', 38], ['SIDE', 90], ['BACK', 180]];
  g.strokeStyle = 'rgba(90,80,70,0.18)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(80, 930); g.lineTo(W - 80, 930); g.stroke();
  views.forEach(([label, yaw], i) => {
    ch.root.rotation.y = deg(yaw);
    const c = view(600, 820, turnCam, 2.6);
    g.drawImage(c, 80 + i * 600, 170, 600, 820);
    g.fillStyle = '#4a4540'; g.font = '600 30px Poppins'; g.letterSpacing = '4px'; g.textAlign = 'center';
    g.fillText(label, 80 + i * 600 + 300, 1032);
    g.textAlign = 'left';
  });
  ch.root.rotation.y = 0;

  // --- expressions
  g.strokeStyle = 'rgba(90,80,70,0.18)'; g.beginPath(); g.moveTo(80, 1068); g.lineTo(W - 80, 1068); g.stroke();
  const headCam = new THREE.PerspectiveCamera(13, 460 / 380, 0.1, 100);
  spec.exprs.forEach(([label, name, pose], i) => {
    if (pose) ch[pose](); else ch.neutralPose();
    ch.setExpression(name);
    ch.root.rotation.y = deg(-10);
    ch.root.updateMatrixWorld(true);
    const hp = new THREE.Vector3(); ch.parts.headJ.getWorldPosition(hp);
    hp.y += 0.04;
    headCam.position.set(hp.x + 0.25, hp.y + 0.05, hp.z + 2.6); headCam.lookAt(hp.x, hp.y - 0.02, hp.z);
    const x = 80 + i * 480, y = 1092;
    g.fillStyle = '#f5f2ee'; g.beginPath(); g.roundRect(x + 10, y, 460, 470, 26); g.fill();
    const c = view(460, 380, headCam, 2.8);
    g.save(); g.beginPath(); g.roundRect(x + 10, y, 460, 470, 26); g.clip();
    g.drawImage(c, x + 10, y + 12, 460, 380);
    g.restore();
    g.fillStyle = '#4a4540'; g.font = '600 26px Poppins'; g.letterSpacing = '3px'; g.textAlign = 'center';
    g.fillText(label, x + 10 + 230, y + 440);
    g.textAlign = 'left';
  });

  window.__result = sheet.toDataURL('image/png');
  window.__done = true;
}

main().catch((e) => { console.error(e.stack || e); window.__done = true; window.__result = 'data:,'; });
