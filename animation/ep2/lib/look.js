// Episode 2 look: a rim light on every toon material, a pool of practical lights that each shot
// re-aims (lamps, the fridge, phone glow, monitors) at a fixed light count so no shader ever
// recompiles, additive light shafts, and the post chain: depth of field per sample, then bloom,
// a colour grade and a vignette once per frame.
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';

// ------------------------------------------------------------------ rim light
// A cel-shaded back light: a crisp band on the silhouette edges that face the rim direction.
export const RIM = { dir: { value: new THREE.Vector3(0, 0, -1) }, col: { value: new THREE.Color(0, 0, 0) }, width: { value: 0.58 } };
const _rd = new THREE.Vector3();
export function patchRim(root) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    for (const m of [].concat(o.material)) {
      if (!m || !m.isMeshToonMaterial || m.userData.rim) continue;
      m.userData.rim = true;
      m.onBeforeCompile = (sh) => {
        sh.uniforms.rimDir = RIM.dir; sh.uniforms.rimCol = RIM.col; sh.uniforms.rimW = RIM.width;
        sh.fragmentShader = sh.fragmentShader
          .replace('#include <common>', '#include <common>\nuniform vec3 rimDir; uniform vec3 rimCol; uniform float rimW;')
          .replace('#include <opaque_fragment>', `{
            float fr = 1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
            float rim = smoothstep(rimW, rimW + 0.06, fr) * smoothstep(0.05, 0.4, dot(normal, rimDir));
            outgoingLight += rimCol * rim * (0.3 + 0.7 * diffuseColor.rgb);
          }
          #include <opaque_fragment>`);
      };
      m.customProgramCacheKey = () => 'rim1';
      m.needsUpdate = true;
    }
  });
}
// worldDir: direction from the subject toward the rim light
export function setRim(camera, worldDir, color, k = 1, width = 0.58) {
  _rd.set(...worldDir).normalize().transformDirection(camera.matrixWorldInverse);
  RIM.dir.value.copy(_rd);
  RIM.col.value.set(color).multiplyScalar(k);
  RIM.width.value = width;
}

// ------------------------------------------------------------------ practical lights
// N point lights that stay in the scene; a shot sets the ones it needs, the rest sit at zero.
export class Practicals {
  constructor(scene, n = 5) {
    this.L = [];
    for (let i = 0; i < n; i++) { const l = new THREE.PointLight(0xffffff, 0, 5, 2); scene.add(l); this.L.push(l); }
    this.n = 0;
  }
  begin() { this.n = 0; }
  put(pos, color, intensity, distance = 5, decay = 2) {
    if (intensity <= 0.001 || this.n >= this.L.length) return;
    const l = this.L[this.n++];
    l.position.set(...pos); l.color.set(color); l.intensity = intensity; l.distance = distance; l.decay = decay;
  }
  end() { for (let i = this.n; i < this.L.length; i++) this.L[i].intensity = 0; }
}

// ------------------------------------------------------------------ light shafts
// An additive beam from a window or a lamp: a box that fades along its length and toward its edges.
const shaftVS = 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }';
const shaftFS = `uniform vec3 col; uniform float k; varying vec3 vP;
  void main(){ float along = clamp(-vP.z, 0.0, 1.0); float e = (1.0 - smoothstep(0.3, 0.5, abs(vP.x))) * (1.0 - smoothstep(0.3, 0.5, abs(vP.y)));
    gl_FragColor = vec4(col * k * e * pow(1.0 - along, 1.6) * smoothstep(0.0, 0.08, along), 1.0); }`;
export function makeShaft(parent) {
  const g = new THREE.BoxGeometry(1, 1, 1, 1, 1, 1); g.translate(0, 0, -0.5);
  const m = new THREE.ShaderMaterial({ uniforms: { col: { value: new THREE.Color('#ffffff') }, k: { value: 0 } }, vertexShader: shaftVS, fragmentShader: shaftFS, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false });
  m.userData.outlineParameters = { visible: false };
  const s = new THREE.Mesh(g, m); s.renderOrder = 6; s.frustumCulled = false; s.castShadow = false;
  parent.add(s);
  // from: the window centre; dir: the way the light travels; w, h: the opening; len: how far it reaches
  s.aim = (from, dir, w, h, len, color, k) => {
    s.visible = k > 0.001;
    if (!s.visible) return;
    s.position.set(...from);
    const d = new THREE.Vector3(...dir).normalize();
    s.lookAt(s.position.clone().sub(d));   // local -z along the beam
    s.scale.set(w, h, len);
    m.uniforms.col.value.set(color); m.uniforms.k.value = k;
  };
  return s;
}

// ------------------------------------------------------------------ post
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const quad = (fs, uniforms, extra = {}) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, ...extra }));

// depth of field: gather from a golden-angle disk; each tap counts if its own blur reaches this
// pixel (so a soft foreground spills over a sharp background, never the other way round)
const DOF_FS = `uniform sampler2D tColor, tDepth; uniform float near, far, focus, ap, maxR; uniform vec2 px; varying vec2 vUv;
  float lin(float d){ float z = d * 2.0 - 1.0; return 2.0 * near * far / (far + near - z * (far - near)); }
  float coc(float z){ return min(ap * abs(1.0 - focus / z), maxR); }
  void main(){
    float zc = lin(texture2D(tDepth, vUv).x), cc = coc(zc);
    vec3 acc = texture2D(tColor, vUv).rgb; float ws = 1.0;
    for (int i = 0; i < 40; i++) {
      float r = sqrt((float(i) + 0.5) / 40.0) * maxR, a = float(i) * 2.39996323;
      vec2 uv = vUv + vec2(cos(a), sin(a)) * r * px;
      float zs = lin(texture2D(tDepth, uv).x), cs = coc(zs);
      float reach = zs < zc - 0.02 ? cs : min(cs, cc);
      float w = clamp(reach - r + 0.75, 0.0, 1.0);
      acc += texture2D(tColor, uv).rgb * w; ws += w;
    }
    gl_FragColor = vec4(acc / ws, 1.0);
  }`;

const BRIGHT_FS = `uniform sampler2D tex; uniform float thr, knee; varying vec2 vUv;
  void main(){ vec3 c = texture2D(tex, vUv).rgb; float l = max(c.r, max(c.g, c.b));
    float s = clamp(l - thr + knee, 0.0, 2.0 * knee); s = s * s / (4.0 * knee + 1e-4);
    float w = max(s, l - thr) / max(l, 1e-4); gl_FragColor = vec4(c * w, 1.0); }`;
const BLUR_FS = `uniform sampler2D tex; uniform vec2 dir; varying vec2 vUv;
  void main(){ vec3 c = texture2D(tex, vUv).rgb * 0.2270270270;
    c += texture2D(tex, vUv + dir * 1.3846153846).rgb * 0.3162162162; c += texture2D(tex, vUv - dir * 1.3846153846).rgb * 0.3162162162;
    c += texture2D(tex, vUv + dir * 3.2307692308).rgb * 0.0702702703; c += texture2D(tex, vUv - dir * 3.2307692308).rgb * 0.0702702703;
    gl_FragColor = vec4(c, 1.0); }`;
// final: bloom in, exposure, a soft shoulder, linear -> sRGB, then a grade in display space and the vignette
const OUT_FS = `uniform sampler2D tex, b0, b1, b2, b3; uniform float bloom, expo, sat, con, vig, fade; uniform vec3 lift, gain, fadeCol; uniform vec2 asp; varying vec2 vUv;
  vec3 toS(vec3 c){ c = max(c, 0.0); return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
  void main(){
    vec3 c = texture2D(tex, vUv).rgb;
    c += bloom * (texture2D(b0, vUv).rgb * 0.5 + texture2D(b1, vUv).rgb * 0.7 + texture2D(b2, vUv).rgb * 0.9 + texture2D(b3, vUv).rgb * 1.1);
    c *= expo;
    c = c / (1.0 + max(c - 0.85, 0.0) * 0.6);         // highlights roll off instead of clipping flat
    vec3 s = toS(c);
    s = gain * (s + lift * (1.0 - s));
    float l = dot(s, vec3(0.299, 0.587, 0.114));
    s = mix(vec3(l), s, sat);
    s = clamp((s - 0.5) * con + 0.5, 0.0, 1.0);
    vec2 q = (vUv - 0.5) * asp; float v = smoothstep(0.35, 0.95, length(q));
    s *= 1.0 - vig * v;
    s = mix(s, fadeCol, fade);
    gl_FragColor = vec4(s, 1.0);
  }`;

export class Post {
  constructor(renderer, W, H, scale = 1) {
    this.r = renderer; this.W = W; this.H = H; this.scale = scale;
    const hf = { type: THREE.HalfFloatType };
    const depthTexture = new THREE.DepthTexture(W, H); depthTexture.type = THREE.UnsignedIntType;
    this.sample = new THREE.WebGLRenderTarget(W, H, { ...hf, samples: 4, depthTexture });
    this.dof = new THREE.WebGLRenderTarget(W, H, hf);
    this.acc = new THREE.WebGLRenderTarget(W, H, hf);
    this.levels = [2, 4, 8, 16].map((d) => [new THREE.WebGLRenderTarget(Math.ceil(W / d), Math.ceil(H / d), hf), new THREE.WebGLRenderTarget(Math.ceil(W / d), Math.ceil(H / d), hf)]);
    this.qDof = quad(DOF_FS, { tColor: { value: this.sample.texture }, tDepth: { value: depthTexture }, near: { value: 0.03 }, far: { value: 600 }, focus: { value: 3 }, ap: { value: 0 }, maxR: { value: 1 }, px: { value: new THREE.Vector2(1 / W, 1 / H) } });
    this.qAdd = quad('uniform sampler2D tex; uniform float w; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tex, vUv).rgb * w, 1.0); }', { tex: { value: null }, w: { value: 1 } }, { blending: THREE.AdditiveBlending, transparent: true });
    this.qBright = quad(BRIGHT_FS, { tex: { value: this.acc.texture }, thr: { value: 1.2 }, knee: { value: 0.4 } });
    this.qBlur = quad(BLUR_FS, { tex: { value: null }, dir: { value: new THREE.Vector2() } });
    this.qCopy = quad('uniform sampler2D tex; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(tex, vUv).rgb, 1.0); }', { tex: { value: null } });
    this.qOut = quad(OUT_FS, {
      tex: { value: this.acc.texture }, b0: { value: this.levels[0][0].texture }, b1: { value: this.levels[1][0].texture }, b2: { value: this.levels[2][0].texture }, b3: { value: this.levels[3][0].texture },
      bloom: { value: 0.35 }, expo: { value: 1 }, sat: { value: 1 }, con: { value: 1 }, vig: { value: 0.25 }, fade: { value: 0 },
      lift: { value: new THREE.Vector3() }, gain: { value: new THREE.Vector3(1, 1, 1) }, fadeCol: { value: new THREE.Vector3() }, asp: { value: new THREE.Vector2(W / H, 1) },
    });
  }
  // start a frame's accumulation
  begin() { const r = this.r; r.setRenderTarget(this.acc); r.setClearColor(0x000000, 1); r.clear(); }
  // render one sub-frame sample (draw(target) renders the scene into it), apply depth of field, add with weight w
  addSample(draw, camera, lens, w) {
    const r = this.r;
    r.setRenderTarget(this.sample); r.autoClear = true; draw();
    let src = this.sample.texture;
    const apPx = lens.ap * this.scale;
    if (apPx > 0.35) {
      const u = this.qDof.material.uniforms;
      u.near.value = camera.near; u.far.value = camera.far; u.focus.value = lens.focus; u.ap.value = apPx; u.maxR.value = Math.min(Math.max(apPx * 1.6, 1), 26 * this.scale);
      r.setRenderTarget(this.dof); this.qDof.render(r); src = this.dof.texture;
    }
    r.setRenderTarget(this.acc); r.autoClear = false;
    this.qAdd.material.uniforms.tex.value = src; this.qAdd.material.uniforms.w.value = w; this.qAdd.render(r);
    r.autoClear = true;
  }
  // bloom chain and grade to the canvas. g: { bloom, thr, expo, sat, con, vig, lift[3], gain[3], fade, fadeCol[3] }
  finish(g) {
    const r = this.r;
    const ub = this.qBright.material.uniforms; ub.thr.value = g.thr ?? 1.2; ub.knee.value = 0.45;
    let src = null;
    this.levels.forEach(([a, b], i) => {
      if (i === 0) { r.setRenderTarget(a); this.qBright.render(r); }
      else { this.qCopy.material.uniforms.tex.value = src; r.setRenderTarget(a); this.qCopy.render(r); }
      const ub2 = this.qBlur.material.uniforms;
      for (let pass = 0; pass < 2; pass++) {
        ub2.tex.value = a.texture; ub2.dir.value.set(1 / a.width, 0); r.setRenderTarget(b); this.qBlur.render(r);
        ub2.tex.value = b.texture; ub2.dir.value.set(0, 1 / a.height); r.setRenderTarget(a); this.qBlur.render(r);
      }
      src = a.texture;
    });
    const u = this.qOut.material.uniforms;
    u.bloom.value = g.bloom ?? 0.35; u.expo.value = g.expo ?? 1; u.sat.value = g.sat ?? 1; u.con.value = g.con ?? 1; u.vig.value = g.vig ?? 0.25;
    u.lift.value.set(...(g.lift || [0, 0, 0])); u.gain.value.set(...(g.gain || [1, 1, 1]));
    u.fade.value = g.fade ?? 0; u.fadeCol.value.set(...(g.fadeCol || [0, 0, 0]));
    r.setRenderTarget(null); this.qOut.render(r);
  }
}

// Blend named grades: keys [[t, name], ...] like the sky presets
export function gradeAt(t, keys, G) {
  const lerp = (a, b, k) => a + (b - a) * k;
  const mix = (A, B, k) => {
    const o = {};
    for (const f of Object.keys(A)) o[f] = Array.isArray(A[f]) ? A[f].map((x, i) => lerp(x, B[f][i], k)) : lerp(A[f], B[f], k);
    return o;
  };
  let g = G[keys[0][1]];
  for (let i = 1; i < keys.length; i++) {
    const [t0, n0] = keys[i - 1], [t1, n1] = keys[i];
    if (t >= t0 && t <= t1) { const k = t1 > t0 ? (t - t0) / (t1 - t0) : 1; g = mix(G[n0], G[n1], 0.5 - 0.5 * Math.cos(Math.PI * k)); break; }
    if (t > t1) g = G[n1];
  }
  return g;
}
