// A 9:16 story frame on the backyard set, with a caption, rendered like the reference shorts.
import * as THREE from 'three';
import { makeRenderer, addDaylight, setOutlineWidth } from '../src/toon.js';
import { buildYou, buildHolmes } from '../src/characters.js';
import { buildBackyard, skyTexture } from '../src/backyard.js';
import { deg } from '../src/rig.js';

const OUT_W = 1080, OUT_H = 1920;
const V = (x, y, z) => new THREE.Vector3(x, y, z);

function drawCaption(g, text, y) {
  g.font = '600 92px Poppins'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.letterSpacing = '0px';
  g.lineJoin = 'round';
  g.shadowColor = 'rgba(0,0,0,0.45)'; g.shadowBlur = 18; g.shadowOffsetY = 6;
  g.strokeStyle = 'rgba(20,16,14,0.85)'; g.lineWidth = 14; g.strokeText(text, OUT_W / 2, y);
  g.shadowColor = 'transparent';
  g.fillStyle = '#ffffff'; g.fillText(text, OUT_W / 2, y);
}

async function main() {
  const q = new URLSearchParams(location.search);
  const caption = q.get('caption') ?? 'sherlock holmes';
  await document.fonts.load('600 40px Poppins');

  const scene = new THREE.Scene();
  scene.background = skyTexture(OUT_W, OUT_H);
  buildBackyard(scene);
  const { sun } = addDaylight(scene, { target: V(0, 0.8, -1), shadowSize: 6, key: 2.5 });
  sun.position.set(-5, 9, 6);

  const holmes = buildHolmes();
  holmes.root.position.set(-0.62, 0, 0.25);
  holmes.root.rotation.y = deg(28);
  holmes.setExpression('deducing');
  // raise the magnifying glass toward YOU
  holmes.reach(1, V(0.3, 1.42, 0.32), V(0.9, 0.8, -0.4));
  holmes.aimHand(1, V(0.25, 1, 0.35), V(0.2, 0, -1));
  scene.add(holmes.root);

  const you = buildYou();
  you.root.position.set(0.62, 0, -0.05);
  you.root.rotation.y = deg(-24);
  you.setExpression('confused');
  scene.add(you.root);

  const cam = new THREE.PerspectiveCamera(62, OUT_W / OUT_H, 0.1, 300);
  cam.position.set(0.1, 1.8, 3.75);
  cam.lookAt(0, 1.0, -0.4);

  const { renderer, effect } = makeRenderer(OUT_W, OUT_H, { pixelRatio: 2 });
  setOutlineWidth(scene, 3.2, OUT_H);
  effect.render(scene, cam);

  const out = document.createElement('canvas'); out.width = OUT_W; out.height = OUT_H;
  document.body.appendChild(out);
  const g = out.getContext('2d');
  g.imageSmoothingQuality = 'high';
  g.drawImage(renderer.domElement, 0, 0, OUT_W, OUT_H);
  if (caption) drawCaption(g, caption, OUT_H * 0.665);

  window.__result = out.toDataURL('image/png');
  window.__done = true;
}

main().catch((e) => { console.error(e.stack || e); window.__done = true; window.__result = 'data:,'; });
