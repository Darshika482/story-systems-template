// Shared look for the series: soft cel shading + ink outlines (2.5D).
import * as THREE from 'three';
import { OutlineEffect } from 'three/addons/effects/OutlineEffect.js';

export const INK = [0.10, 0.075, 0.06]; // outline colour (warm near-black)

// Seeded RNG so every render is identical run to run.
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Soft cel ramp: dark side, a soft terminator, lit side.
let _ramp;
export function toonRamp() {
  if (_ramp) return _ramp;
  const vals = [70, 92, 150, 222, 245, 255, 255, 255];
  const data = new Uint8Array(vals.length * 4);
  vals.forEach((v, i) => data.set([v, v, v, 255], i * 4));
  _ramp = new THREE.DataTexture(data, vals.length, 1, THREE.RGBAFormat);
  _ramp.minFilter = _ramp.magFilter = THREE.LinearFilter;
  _ramp.generateMipmaps = false;
  _ramp.needsUpdate = true;
  return _ramp;
}

// opts: map, outline (bool, default true), outlineScale, side, transparent, opacity
export function toon(color, opts = {}) {
  const m = new THREE.MeshToonMaterial({
    color: new THREE.Color(color),
    gradientMap: toonRamp(),
    map: opts.map || null,
    side: opts.side ?? THREE.FrontSide,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
  });
  if (opts.emissive) { m.emissive = new THREE.Color(opts.emissive); m.emissiveIntensity = opts.emissiveIntensity ?? 1; }
  m.userData.outline = opts.outline !== false;
  m.userData.outlineScale = opts.outlineScale ?? 1;
  m.userData.outlineParameters = { visible: m.userData.outline, color: INK };
  return m;
}

export function flat(color, opts = {}) {
  const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(color), transparent: !!opts.transparent, opacity: opts.opacity ?? 1, side: opts.side ?? THREE.FrontSide, map: opts.map || null });
  m.userData.outline = opts.outline === true;
  m.userData.outlineScale = opts.outlineScale ?? 1;
  m.userData.outlineParameters = { visible: m.userData.outline, color: INK };
  return m;
}

// Outline width is given in output pixels for a frame `heightPx` tall.
export function setOutlineWidth(scene, px, heightPx) {
  const base = px / (heightPx / 2);
  scene.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      const p = m.userData.outlineParameters || (m.userData.outlineParameters = { visible: false });
      p.thickness = base * (m.userData.outlineScale ?? 1);
      p.color = p.color || INK;
    }
  });
}

export function makeRenderer(width, height, { alpha = false, pixelRatio = 2 } = {}) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha, preserveDrawingBuffer: true });
  r.setPixelRatio(pixelRatio);
  r.setSize(width, height, false);
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  if (alpha) r.setClearColor(0x000000, 0);
  const effect = new OutlineEffect(r, { defaultThickness: 0.003, defaultColor: INK, defaultKeepAlive: true });
  return { renderer: r, effect };
}

// Sunny-day rig: warm key from upper left, cool sky fill.
export function addDaylight(scene, { target = new THREE.Vector3(0, 1, 0), shadowSize = 4, key = 2.4 } = {}) {
  const hemi = new THREE.HemisphereLight(0xe8f3ff, 0x8a9a70, 1.25);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff3e0, key);
  sun.position.set(target.x - 4, target.y + 7, target.z + 5);
  sun.target.position.copy(target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const s = sun.shadow.camera;
  s.left = -shadowSize; s.right = shadowSize; s.top = shadowSize; s.bottom = -shadowSize; s.near = 0.5; s.far = 30;
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.02;
  sun.shadow.radius = 6;
  scene.add(sun, sun.target);
  return { hemi, sun };
}

export function canvasTexture(canvas, { repeat = [1, 1], aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = aniso;
  return t;
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

// ---------- procedural textures ----------

export function grassTexture(seed = 7) {
  const c = makeCanvas(1024, 1024); const g = c.getContext('2d'); const r = rng(seed);
  g.fillStyle = '#4f9a41'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 90; i++) { // soft mottling
    const x = r() * 1024, y = r() * 1024, rad = 40 + r() * 120;
    const grd = g.createRadialGradient(x, y, 0, x, y, rad);
    const light = r() > 0.5;
    grd.addColorStop(0, light ? 'rgba(110,180,90,0.10)' : 'rgba(40,110,40,0.10)');
    grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  g.lineCap = 'round';
  for (let i = 0; i < 2600; i++) { // little dark blade dashes
    const x = r() * 1024, y = r() * 1024, len = 7 + r() * 11, a = -Math.PI / 2 + (r() - 0.5) * 0.9;
    g.strokeStyle = r() < 0.93 ? `rgba(40,108,42,${0.45 + r() * 0.35})` : `rgba(110,178,90,${0.35 + r() * 0.25})`;
    g.lineWidth = 2.2 + r() * 1.6;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke();
    // wrap edges so it tiles
    if (x > 1000) { g.beginPath(); g.moveTo(x - 1024, y); g.lineTo(x - 1024 + Math.cos(a) * len, y + Math.sin(a) * len); g.stroke(); }
    if (y < 24) { g.beginPath(); g.moveTo(x, y + 1024); g.lineTo(x + Math.cos(a) * len, y + 1024 + Math.sin(a) * len); g.stroke(); }
  }
  return c;
}

export function woodTexture(seed = 3, base = '#b98252') {
  const c = makeCanvas(256, 1024); const g = c.getContext('2d'); const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 256, 1024);
  for (let i = 0; i < 26; i++) {
    const x = r() * 256, w = 2 + r() * 5;
    g.strokeStyle = r() < 0.7 ? 'rgba(120,70,35,0.28)' : 'rgba(230,180,130,0.22)';
    g.lineWidth = w;
    g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y <= 1024; y += 64) g.lineTo(x + Math.sin(y * 0.01 + i) * 4, y);
    g.stroke();
  }
  for (let i = 0; i < 3; i++) { // knots
    const x = 30 + r() * 196, y = r() * 1024;
    g.fillStyle = 'rgba(110,62,30,0.45)'; g.beginPath(); g.ellipse(x, y, 7, 16, 0, 0, Math.PI * 2); g.fill();
  }
  return c;
}

export function tweedTexture(seed = 11, base = '#7d7468') {
  const c = makeCanvas(256, 256); const g = c.getContext('2d'); const r = rng(seed);
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  const band = 16; // herringbone columns
  for (let col = 0; col < 256 / band; col++) {
    const dir = col % 2 ? 1 : -1;
    for (let y = -band; y < 256 + band; y += 5) {
      g.strokeStyle = (y / 5) % 2 ? 'rgba(60,52,44,0.35)' : 'rgba(170,160,145,0.30)';
      g.lineWidth = 2;
      g.beginPath(); g.moveTo(col * band, y); g.lineTo(col * band + band, y + dir * band * 0.6); g.stroke();
    }
  }
  for (let i = 0; i < 1400; i++) { // flecks
    g.fillStyle = r() < 0.5 ? 'rgba(40,34,30,0.25)' : 'rgba(200,190,175,0.25)';
    g.fillRect(r() * 256, r() * 256, 1.5, 1.5);
  }
  return c;
}

export function sidingTexture(base = '#a9c7b4') {
  const c = makeCanvas(256, 256); const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 32) {
    const grd = g.createLinearGradient(0, y, 0, y + 32);
    grd.addColorStop(0, 'rgba(255,255,255,0.10)'); grd.addColorStop(0.8, 'rgba(0,0,0,0.0)'); grd.addColorStop(1, 'rgba(0,0,0,0.22)');
    g.fillStyle = grd; g.fillRect(0, y, 256, 32);
    g.fillStyle = 'rgba(40,50,45,0.55)'; g.fillRect(0, y + 30, 256, 2);
  }
  return c;
}
