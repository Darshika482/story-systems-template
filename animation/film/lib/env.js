// Sky dome, light rig and time of day. env.update(t) blends named presets.
import * as THREE from 'three';
import { makeCanvas, rng } from '../../src/toon.js';
import { ramp, ease, lerp } from './time.js';

const C = (h) => new THREE.Color(h);
export const PRESETS = {
  day: { top: C('#6fb4e6'), hor: C('#d4edf9'), sun: C('#fff3e0'), sunI: 2.5, hemiS: C('#e8f3ff'), hemiG: C('#8a9a70'), hemiI: 1.25, fog: C('#cfe7f4'), fogN: 34, fogF: 140, night: 0, cloud: C('#ffffff'), cloudI: 1, sunDisc: 1 },
  dusk: { top: C('#3e4f8c'), hor: C('#f0a070'), sun: C('#ffb27a'), sunI: 1.3, hemiS: C('#c2a8c8'), hemiG: C('#6a6656'), hemiI: 0.95, fog: C('#caa08c'), fogN: 30, fogF: 120, night: 0.45, cloud: C('#f6c6b0'), cloudI: 1, sunDisc: 0.6 },
  night: { top: C('#0a1633'), hor: C('#24406e'), sun: C('#a9bdff'), sunI: 0.62, hemiS: C('#5068a8'), hemiG: C('#1d2826'), hemiI: 0.62, fog: C('#1b2b4a'), fogN: 24, fogF: 95, night: 1, cloud: C('#3d4f78'), cloudI: 1, sunDisc: 0 },
  dawn: { top: C('#86aedb'), hor: C('#ffd8a6'), sun: C('#ffe0b0'), sunI: 2.0, hemiS: C('#f4e6d6'), hemiG: C('#8a9070'), hemiI: 1.12, fog: C('#efdcc6'), fogN: 30, fogF: 130, night: 0.1, cloud: C('#fff0e0'), cloudI: 1, sunDisc: 0.9 },
  overcast: { top: C('#93a3b1'), hor: C('#d0d7dd'), sun: C('#e9eef3'), sunI: 0.95, hemiS: C('#e2e8ef'), hemiG: C('#7b8670'), hemiI: 1.45, fog: C('#c5cdd4'), fogN: 26, fogF: 110, night: 0, cloud: C('#dde3e8'), cloudI: 1, sunDisc: 0 },
  london: { top: C('#5b5440'), hor: C('#b9a674'), sun: C('#ffd890'), sunI: 0.55, hemiS: C('#d2bf8a'), hemiG: C('#3e3a2c'), hemiI: 0.9, fog: C('#c2b07e'), fogN: 1.5, fogF: 16, night: 0.8, cloud: C('#8a7d58'), cloudI: 1, sunDisc: 0 },
};

function blend(a, b, k) {
  const o = {};
  for (const key of Object.keys(a)) {
    o[key] = a[key].isColor ? a[key].clone().lerp(b[key], k) : lerp(a[key], b[key], k);
  }
  return o;
}

function cloudCanvas(seed) {
  const c = makeCanvas(512, 256), g = c.getContext('2d'), r = rng(seed);
  const puffs = [];
  for (let i = 0; i < 7; i++) puffs.push([110 + i * 48 + (r() - 0.5) * 30, 150 - Math.sin((i / 6) * Math.PI) * 50 + (r() - 0.5) * 16, 38 + Math.sin((i / 6) * Math.PI) * 30 + r() * 12]);
  const draw = (fill, grow, dy) => { g.fillStyle = fill; g.beginPath(); for (const [x, y, rr] of puffs) { g.moveTo(x + rr + grow, y + dy); g.arc(x, y + dy, rr + grow, 0, Math.PI * 2); } g.fill(); };
  draw('rgba(70,80,100,0.9)', 5, 0);
  draw('#e2e9ef', 0, 0);
  draw('#ffffff', -7, -7);
  g.clearRect(0, 196, 512, 60);
  g.fillStyle = 'rgba(70,80,100,0.9)'; g.fillRect(70, 192, 372, 4);
  return c;
}

export function buildEnv(scene) {
  const uni = {
    top: { value: C('#6fb4e6') }, hor: { value: C('#d4edf9') }, sunDir: { value: new THREE.Vector3(-0.4, 0.55, 0.5).normalize() },
    night: { value: 0 }, sunDisc: { value: 1 }, fogCol: { value: C('#cfe7f4') }, fogAmt: { value: 0 },
  };
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 24), new THREE.ShaderMaterial({
    uniforms: uni, side: THREE.BackSide, depthWrite: false, fog: false,
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); vec4 p = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*p; gl_Position.z = gl_Position.w*0.9999; }',
    fragmentShader: `uniform vec3 top, hor, fogCol; uniform vec3 sunDir; uniform float night, sunDisc, fogAmt; varying vec3 vD;
      float h(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719)))*43758.5453); }
      void main(){
        vec3 d = normalize(vD);
        float y = clamp(d.y, -0.2, 1.0);
        vec3 col = mix(hor, top, pow(clamp(y,0.0,1.0), 0.65));
        float s = max(dot(d, sunDir), 0.0);
        // toon sun with halo rings (day) / moon (night)
        float disc = step(0.9993, s);
        float halo = step(0.9965, s) * 0.35 + step(0.992, s) * 0.18;
        vec3 sunC = mix(vec3(0.97,0.74,0.17), vec3(0.95,0.96,1.0), night);
        col = mix(col, vec3(1.0,1.0,0.97), halo * sunDisc * (1.0-night));
        col = mix(col, sunC, disc * max(sunDisc, night));
        // stars
        vec3 q = floor(d * 220.0);
        float st = step(0.9965, h(q)) * smoothstep(0.05, 0.35, d.y) * night;
        col += vec3(st) * 0.9;
        col = mix(col, fogCol, fogAmt);
        gl_FragColor = vec4(col, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  dome.frustumCulled = false; dome.renderOrder = -10;
  scene.add(dome);

  // clouds: flat toon cards far away, facing the yard
  const clouds = new THREE.Group(); scene.add(clouds);
  const r = rng(91);
  const cloudMats = [];
  for (let i = 0; i < 12; i++) {
    const tex = new THREE.CanvasTexture(cloudCanvas(10 + i)); tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false, depthWrite: false });
    cloudMats.push(m);
    const az = (i / 12) * Math.PI * 2 + r() * 0.3, dist = 170 + r() * 60, y = 34 + r() * 46, s = 38 + r() * 26;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(s, s / 2), m);
    p.position.set(Math.sin(az) * dist, y, Math.cos(az) * dist);
    p.lookAt(0, y * 0.6, 0);
    p.renderOrder = -9;
    clouds.add(p);
  }

  const hemi = new THREE.HemisphereLight(0xe8f3ff, 0x8a9a70, 1.25);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xfff3e0, 2.5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.025; sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  scene.fog = new THREE.Fog(0xcfe7f4, 34, 140);

  const sunDir = new THREE.Vector3(-0.45, 0.62, 0.55).normalize();
  const _sd = new THREE.Vector3();   // a shot may steer the sun (episode 2); episode 1 keeps the fixed direction
  const state = { night: 0 };

  return {
    dome, clouds, hemi, sun, state, uni,
    // keys: [[t, presetName], ...] with linear crossfade between consecutive keys
    update(t, keys, { focus = [0, 1, 0], shadowSize = 8, fogOverride, sunDir: sd } = {}) {
      const dir = sd ? _sd.set(...sd).normalize() : sunDir;
      let p = PRESETS[keys[0][1]];
      for (let i = 1; i < keys.length; i++) {
        const [t1, n1] = keys[i], [t0, n0] = keys[i - 1];
        if (t >= t0 && t <= t1) { p = blend(PRESETS[n0], PRESETS[n1], ease.sineInOut(ramp(t, t0, t1))); break; }
        if (t > t1) p = PRESETS[n1];
      }
      if (fogOverride) p = blend(p, fogOverride.preset, fogOverride.k);
      uni.top.value.copy(p.top); uni.hor.value.copy(p.hor); uni.night.value = p.night; uni.sunDisc.value = p.sunDisc;
      uni.fogCol.value.copy(p.fog); uni.fogAmt.value = ramp(p.fogF, 60, 14) * 0.95;
      uni.sunDir.value.copy(dir);
      hemi.color.copy(p.hemiS); hemi.groundColor.copy(p.hemiG); hemi.intensity = p.hemiI;
      sun.color.copy(p.sun); sun.intensity = p.sunI;
      const f = new THREE.Vector3(...focus);
      sun.position.copy(f).addScaledVector(dir, 30);
      sun.target.position.copy(f);
      const sc = sun.shadow.camera;
      sc.left = -shadowSize; sc.right = shadowSize; sc.top = shadowSize; sc.bottom = -shadowSize; sc.near = 1; sc.far = 70;
      sc.updateProjectionMatrix();
      scene.fog.color.copy(p.fog); scene.fog.near = p.fogN; scene.fog.far = p.fogF;
      for (const m of cloudMats) m.color.copy(p.cloud);
      state.night = p.night; state.preset = p;
      return p;
    },
  };
}
