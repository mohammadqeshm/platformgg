// هستهٔ مشترک بازی‌های «خان هشتم»: رندر، پس‌پردازش، ورودی، صدا، رابط داخل بازی و پیام به پلتفرم.
import * as THREE from "./three.bundle.js";
export { THREE };

export const params = new URLSearchParams(location.search);
export const DEMO = params.has("demo");
const STEP = params.has("step");
const CLEAN = params.has("clean");

/* ---------- ریاضی و تصادف ---------- */
export const fa = (n) => Math.round(n).toLocaleString("fa-IR");
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function rngFrom(seed) {
  let s = seed >>> 0;
  return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const rnd = rngFrom(DEMO ? Number(params.get("seed") || 8) : (Date.now() ^ (Math.random() * 1e9)));
export const rand = (a, b) => a + (b - a) * rnd();
export const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
export function makeNoise(seed = 1) {
  const r = rngFrom(seed), p = new Uint8Array(512), base = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [base[i], base[j]] = [base[j], base[i]]; }
  for (let i = 0; i < 512; i++) p[i] = base[i & 255];
  const g = (h, x, y) => { switch (h & 7) { case 0: return x + y; case 1: return x - y; case 2: return -x + y; case 3: return -x - y; case 4: return x * 1.4; case 5: return -x * 1.4; case 6: return y * 1.4; default: return -y * 1.4; } };
  const f = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const n = (x, y) => {
    const X = Math.floor(x), Y = Math.floor(y), xf = x - X, yf = y - Y, xi = X & 255, yi = Y & 255, u = f(xf), v = f(yf);
    const a = p[xi] + yi, b = p[xi + 1] + yi;
    return lerp(lerp(g(p[a], xf, yf), g(p[b], xf - 1, yf), u), lerp(g(p[a + 1], xf, yf - 1), g(p[b + 1], xf - 1, yf - 1), u), v);
  };
  n.fbm = (x, y, o = 4) => { let s = 0, a = 0.5, f2 = 1; for (let i = 0; i < o; i++) { s += a * n(x * f2, y * f2); a *= 0.5; f2 *= 2.03; } return s; };
  return n;
}

/* ---------- بافت‌ها ---------- */
export function tex(w, h, draw, { rx = 1, ry = 1, srgb = true } = {}) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = 8;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export function speckle(g, w, h, n, colors, min = 1, max = 3, alpha = 0.2) {
  g.save();
  for (let i = 0; i < n; i++) { g.globalAlpha = alpha * rnd(); g.fillStyle = pick(colors); const s = rand(min, max); g.fillRect(rnd() * w, rnd() * h, s, s); }
  g.restore();
}
let _soft;
export function softTex() {
  return (_soft ??= tex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "#fff"); r.addColorStop(0.25, "#ffffff9a"); r.addColorStop(0.6, "#ffffff24"); r.addColorStop(1, "#fff0");
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  }));
}
export function glow(color, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity, fog: false }));
  s.scale.setScalar(size); return s;
}

/* ---------- خم جاده و تونل در فضای دوربین ---------- */
export const BEND = { value: new THREE.Vector2() };
export function bend(mat) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.uBend = BEND;
    s.vertexShader = "uniform vec2 uBend;\n" + s.vertexShader.replace("#include <project_vertex>",
      "#include <project_vertex>\n mvPosition.xy += uBend * mvPosition.z * mvPosition.z;\n gl_Position = projectionMatrix * mvPosition;");
  };
  mat.customProgramCacheKey = () => "k8bend";
  return mat;
}

/* ---------- آسمان ---------- */
export function makeSky({ top, mid, bot, sun, sunDir = [0, 0.2, -1], sunSize = 0.03, stars = 0, haze = 0.25 }) {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false,
    uniforms: {
      top: { value: new THREE.Color(top) }, mid: { value: new THREE.Color(mid) }, bot: { value: new THREE.Color(bot) },
      sunC: { value: new THREE.Color(sun || 0) }, dir: { value: new THREE.Vector3(...sunDir).normalize() },
      size: { value: sun ? sunSize : 0 }, stars: { value: stars }, haze: { value: haze }, t: { value: 0 },
    },
    vertexShader: "varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}",
    fragmentShader: `varying vec3 d;uniform vec3 top,mid,bot,sunC,dir;uniform float size,stars,haze,t;
      float h3(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.55);}
      void main(){vec3 n=normalize(d);float y=n.y;
        vec3 c=mix(mid,top,smoothstep(0.,.65,y));c=mix(c,bot,smoothstep(.0,-.25,y));
        float s=max(dot(n,dir),0.);
        if(size>0.){c+=sunC*(pow(s,8.)*haze+pow(s,64.)*haze*1.4);c+=sunC*smoothstep(1.-size*.05,1.-size*.042,s)*1.5;}
        if(stars>0.&&y>-.1){vec3 q=n*170.;vec3 id=floor(q);float r=h3(id);if(r>.9965){float k=length(fract(q)-.5);c+=vec3(.9,.95,1.)*smoothstep(.42,.05,k)*stars*(.6+.4*sin(t*2.+r*900.))*smoothstep(-.05,.25,y);}}
        gl_FragColor=vec4(c,1.);}`,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32), m);
  mesh.frustumCulled = false; mesh.renderOrder = -100; mesh.u = m.uniforms;
  return mesh;
}
export function envFrom(renderer, build, sigma = 0.03) {
  const s = new THREE.Scene(); build(s);
  const p = new THREE.PMREMGenerator(renderer); const rt = p.fromScene(s, sigma); p.dispose();
  return rt.texture;
}
export function lightBox(s, color, w, h, d, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
  m.position.set(x, y, z); s.add(m); return m;
}

/* ---------- زمین بی‌پایان ---------- */
export class Terrain {
  constructor(height, color, { n = 128, step = 3, mat, snap = 8 }) {
    Object.assign(this, { height, color, n, step, snap, cx: NaN, cz: NaN, onMove: null });
    const g = new THREE.PlaneGeometry(n * step, n * step, n, n); g.rotateX(-Math.PI / 2);
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array((n + 1) * (n + 1) * 3), 3));
    this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true;
    this.h = new Float32Array((n + 3) * (n + 3)); this.col = new THREE.Color();
  }
  update(x, z) {
    const q = this.step * this.snap, cx = Math.round(x / q) * q, cz = Math.round(z / q) * q;
    if (cx === this.cx && cz === this.cz) return;
    this.cx = cx; this.cz = cz;
    const { n, step, h, mesh, height, col } = this, W = n + 3, half = (n * step) / 2;
    for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) h[j * W + i] = height(cx - half + (i - 1) * step, cz - half + (j - 1) * step);
    const P = mesh.geometry.attributes.position, N = mesh.geometry.attributes.normal, U = mesh.geometry.attributes.uv, C = mesh.geometry.attributes.color;
    let k = 0;
    for (let j = 1; j <= n + 1; j++) for (let i = 1; i <= n + 1; i++, k++) {
      const wx = cx - half + (i - 1) * step, wz = cz - half + (j - 1) * step, y = h[j * W + i];
      const nx = h[j * W + i - 1] - h[j * W + i + 1], nz = h[(j - 1) * W + i] - h[(j + 1) * W + i], ny = 2 * step, l = Math.hypot(nx, ny, nz);
      P.setXYZ(k, wx, y, wz); N.setXYZ(k, nx / l, ny / l, nz / l); U.setXY(k, wx / 14, wz / 14);
      this.color(col, y, ny / l, wx, wz); C.setXYZ(k, col.r, col.g, col.b);
    }
    P.needsUpdate = N.needsUpdate = U.needsUpdate = C.needsUpdate = true;
    this.onMove?.(cx, cz, half);
  }
}

/* ---------- ذره‌ها ---------- */
export class Particles {
  constructor(max, { additive = true, map = softTex() } = {}) {
    this.max = max; this.i = 0;
    this.p = new Float32Array(max * 3); this.v = new Float32Array(max * 3); this.c = new Float32Array(max * 4); this.s = new Float32Array(max);
    this.life = new Float32Array(max); this.full = new Float32Array(max); this.g = new Float32Array(max); this.a = new Float32Array(max); this.grow = new Float32Array(max); this.dr = new Float32Array(max);
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(this.p, 3)); g.setAttribute("col", new THREE.BufferAttribute(this.c, 4)); g.setAttribute("size", new THREE.BufferAttribute(this.s, 1));
    this.mat = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { map: { value: map }, k: { value: 500 } },
      vertexShader: "attribute vec4 col;attribute float size;varying vec4 c;uniform float k;void main(){c=col;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=min(size*k/max(-m.z,.1),380.);gl_Position=projectionMatrix*m;}",
      fragmentShader: "varying vec4 c;uniform sampler2D map;void main(){float a=texture2D(map,gl_PointCoord).a*c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb,a);}",
    });
    this.obj = new THREE.Points(g, this.mat); this.obj.frustumCulled = false; this.obj.renderOrder = 5;
  }
  emit(x, y, z, vx, vy, vz, life, size, color, { gravity = 0, alpha = 1, grow = 0, drag = 0 } = {}) {
    const i = this.i = (this.i + 1) % this.max, a = i * 3, b = i * 4;
    this.p[a] = x; this.p[a + 1] = y; this.p[a + 2] = z; this.v[a] = vx; this.v[a + 1] = vy; this.v[a + 2] = vz;
    this.c[b] = color[0]; this.c[b + 1] = color[1]; this.c[b + 2] = color[2]; this.c[b + 3] = alpha;
    this.life[i] = this.full[i] = life; this.s[i] = size; this.g[i] = gravity; this.a[i] = alpha; this.grow[i] = grow; this.dr[i] = drag;
  }
  burst(pos, n, speed, life, size, color, o) {
    for (let i = 0; i < n; i++) { const u = rnd() * 6.283, w = rnd() * 2 - 1, q = Math.sqrt(1 - w * w), s = speed * (0.3 + rnd() * 0.7); this.emit(pos.x, pos.y, pos.z, Math.cos(u) * q * s, w * s, Math.sin(u) * q * s, life * (0.5 + rnd() * 0.5), size * (0.5 + rnd() * 0.8), color, o); }
  }
  shift(dx, dy, dz) { for (let i = 0; i < this.max; i++) { this.p[i * 3] += dx; this.p[i * 3 + 1] += dy; this.p[i * 3 + 2] += dz; } }
  update(dt) {
    for (let i = 0; i < this.max; i++) {
      if (this.life[i] <= 0) { if (this.c[i * 4 + 3] !== 0) this.c[i * 4 + 3] = 0; continue; }
      this.life[i] -= dt; const a = i * 3, k = Math.max(0, this.life[i] / this.full[i]);
      if (this.dr[i]) { const d = Math.exp(-this.dr[i] * dt); this.v[a] *= d; this.v[a + 1] *= d; this.v[a + 2] *= d; }
      this.v[a + 1] -= this.g[i] * dt;
      this.p[a] += this.v[a] * dt; this.p[a + 1] += this.v[a + 1] * dt; this.p[a + 2] += this.v[a + 2] * dt;
      this.c[i * 4 + 3] = this.a[i] * Math.min(1, k * 1.6) * Math.min(1, (1 - k) * 12 + 0.2); this.s[i] = Math.max(0.01, this.s[i] + this.grow[i] * dt);
    }
    const g = this.obj.geometry.attributes; g.position.needsUpdate = g.col.needsUpdate = g.size.needsUpdate = true;
  }
}

/* ---------- صدا (بدون هیچ فایل صوتی) ---------- */
class Sound {
  constructor() { this.muted = false; try { this.muted = localStorage.getItem("k8:mute") === "1"; } catch {} }
  wake() {
    if (DEMO) return;
    if (!this.ctx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      this.ctx = new C(); this.out = this.ctx.createGain(); this.out.gain.value = this.muted ? 0 : 0.55;
      const comp = this.ctx.createDynamicsCompressor(); this.out.connect(comp).connect(this.ctx.destination);
      const b = this.nb = this.ctx.createBuffer(1, this.ctx.sampleRate * 2, this.ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    this.ctx.resume?.();
  }
  toggle() { this.muted = !this.muted; try { localStorage.setItem("k8:mute", this.muted ? "1" : "0"); } catch {} if (this.out) this.out.gain.setTargetAtTime(this.muted ? 0 : 0.55, this.ctx.currentTime, 0.05); return this.muted; }
  tone(f, d = 0.15, { type = "sine", vol = 0.2, to = f, delay = 0 } = {}) {
    if (!this.ctx) return; const t = this.ctx.currentTime + delay, o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(this.out); o.start(t); o.stop(t + d + 0.02);
  }
  noise(d = 0.2, { vol = 0.2, f = 1200, to = f, q = 0.8, type = "bandpass" } = {}) {
    if (!this.ctx) return; const t = this.ctx.currentTime, s = this.ctx.createBufferSource(), b = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.nb; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(Math.max(30, to), t + d);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b).connect(g).connect(this.out); s.start(t, Math.random()); s.stop(t + d + 0.02);
  }
  boom(v = 0.5) { this.noise(0.7, { vol: v, f: 900, to: 60, type: "lowpass" }); this.tone(120, 0.5, { to: 32, vol: v }); }
  coin(n = 0) { const f = 660 * Math.pow(1.0595, n); this.tone(f, 0.1, { type: "triangle", vol: 0.18 }); this.tone(f * 1.5, 0.22, { type: "triangle", vol: 0.16, delay: 0.07 }); }
  loop({ type = "sawtooth", f = 60, vol = 0.05, cut = 500, noise = false }) {
    if (!this.ctx) return { set() {}, stop() {} };
    const g = this.ctx.createGain(), b = this.ctx.createBiquadFilter(); b.type = "lowpass"; b.frequency.value = cut; g.gain.value = 0; let s;
    if (noise) { s = this.ctx.createBufferSource(); s.buffer = this.nb; s.loop = true; } else { s = this.ctx.createOscillator(); s.type = type; s.frequency.value = f; }
    s.connect(b).connect(g).connect(this.out); s.start(); g.gain.setTargetAtTime(vol, this.ctx.currentTime, 0.4);
    const c = this.ctx; return { set(o) { const t = c.currentTime; if (o.f && s.frequency) s.frequency.setTargetAtTime(o.f, t, 0.06); if (o.vol !== undefined) g.gain.setTargetAtTime(o.vol, t, 0.1); if (o.cut) b.frequency.setTargetAtTime(o.cut, t, 0.1); }, stop() { g.gain.setTargetAtTime(0, c.currentTime, 0.15); setTimeout(() => { try { s.stop(); } catch {} }, 900); } };
  }
}

/* ---------- راه‌انداز ---------- */
const el = (cls, html = "", tag = "div") => { const e = document.createElement(tag); e.className = cls; e.innerHTML = html; document.body.appendChild(e); return e; };
const post = (type, data = {}) => { if (window.parent !== window) window.parent.postMessage({ source: "khan8", type, ...data }, "*"); };
const icon = (m) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/>${m ? '<path d="m16 9 5 6m0-6-5 6"/>' : '<path d="M15.5 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'}</svg>`;

export function boot(cfg) {
  document.documentElement.style.setProperty("--a", cfg.accent || "#fff");
  const touch = matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
  if (touch) document.body.classList.add("touch");
  if (CLEAN) document.body.classList.add("clean");

  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" }); }
  catch { el("screen", "<h1>" + cfg.title + "</h1><p>مرورگر شما گرافیک سه‌بعدی را پشتیبانی نمی‌کند. مرورگر را به‌روز کنید یا با دستگاه دیگری امتحان کنید.</p>"); post("ready"); return; }
  renderer.domElement.className = "view"; document.body.prepend(renderer.domElement);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = cfg.exposure ?? 1;
  if (cfg.shadows) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; }

  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(cfg.fov || 60, 1, cfg.near || 0.1, cfg.far || 1200);
  const composer = new THREE.EffectComposer(renderer, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: touch ? 2 : 4 }));
  composer.addPass(new THREE.RenderPass(scene, camera));
  const B = { strength: 0.6, radius: 0.55, threshold: 0.9, ...cfg.bloom };
  const bloom = new THREE.UnrealBloomPass(new THREE.Vector2(4, 4), B.strength, B.radius, B.threshold); composer.addPass(bloom);
  composer.addPass(new THREE.OutputPass());
  const grade = new THREE.ShaderPass({
    uniforms: { tDiffuse: { value: null }, t: { value: 0 }, vig: { value: cfg.vignette ?? 0.55 }, grain: { value: cfg.grain ?? 0.035 }, ca: { value: cfg.ca ?? 0.004 }, flash: { value: 0 }, flashC: { value: new THREE.Color(1, 1, 1) }, sat: { value: 1 } },
    vertexShader: "varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: `uniform sampler2D tDiffuse;uniform float t,vig,grain,ca,flash,sat;uniform vec3 flashC;varying vec2 vUv;
      void main(){vec2 d=vUv-.5;float r=dot(d,d);vec2 o=d*r*ca*4.;
      vec3 c=vec3(texture2D(tDiffuse,vUv+o).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-o).b);
      c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,sat);c*=1.-vig*smoothstep(.08,.55,r);
      c+=(fract(sin(dot(vUv*vec2(917.,731.)+t,vec2(12.99,78.23)))*43758.5)-.5)*grain;
      c=mix(c,flashC,clamp(flash*(.35+r*1.6),0.,1.));gl_FragColor=vec4(c,1.);}`,
  });
  composer.addPass(grade);

  /* --- رابط --- */
  const hud = el("hud"), slots = document.createElement("div"); slots.className = "slots"; hud.appendChild(slots);
  const vals = {};
  for (const s of cfg.hud || []) {
    const d = document.createElement("div"); d.className = "slot"; d.innerHTML = `<small>${s.label}</small>${s.bar ? `<div class="bar" style="--c:${s.color || "var(--a)"}"><i></i></div>` : "<b></b>"}`;
    slots.appendChild(d); vals[s.id] = { bar: !!s.bar, e: d.querySelector(s.bar ? "i" : "b"), small: d.querySelector("small"), last: null };
  }
  const toastEl = document.createElement("div"); toastEl.className = "toast"; hud.appendChild(toastEl);
  const hintEl = document.createElement("div"); hintEl.className = "hintline"; hud.appendChild(hintEl);

  const snd = new Sound();
  const muteB = el("mute", icon(snd.muted), "button"); muteB.setAttribute("aria-label", "قطع و وصل صدا"); muteB.onclick = () => { muteB.innerHTML = icon(snd.toggle()); muteB.blur(); };

  /* --- ورودی --- */
  const keys = new Set(), pressed = new Set(), held = new Set();
  const stick = { on: false, id: null, x: 0, y: 0, ox: 0, oy: 0 }, stickEl = el("stick", "<i></i>"), pads = el("pads");
  const G = {
    THREE, scene, camera, renderer, composer, bloom, grade: grade.uniforms, sfx: snd, touch, demo: DEMO, hudEl: hud,
    state: "ready", time: 0, axis: { x: 0, y: 0 }, ptr: { x: 0, y: 0, down: false, seen: false, tap: false }, look: { x: 0, y: 0 },
    key: (c) => keys.has(c),
    down: (id) => held.has(id) || (cfg.buttons || []).some((b) => b.id === id && b.keys.some((k) => keys.has(k))),
    hit: (id) => pressed.has(id),
    press: (id) => pressed.add(id),
    set(id, v) { const o = vals[id]; if (!o || o.last === v) return; o.last = v; if (o.bar) o.e.style.transform = `scaleX(${clamp(v, 0, 1)})`; else o.e.textContent = typeof v === "number" ? fa(v) : v; },
    label(id, t) { const o = vals[id]; if (o) o.small.textContent = t; },
    toast(t, c) { toastEl.textContent = t; toastEl.style.color = c || ""; toastEl.classList.remove("on"); void toastEl.offsetWidth; toastEl.classList.add("on"); },
    hint(t) { if (hintEl.textContent !== t) hintEl.textContent = t; },
    flash(c, a = 0.6) { grade.uniforms.flashC.value.set(c); grade.uniforms.flash.value = a; },
    shake: 0,
    over({ win = false, title, score = 0, note = "" }) {
      if (G.state !== "play") return; G.state = "over"; document.exitPointerLock?.();
      let best = 0; try { best = Number(localStorage.getItem("k8:best:" + cfg.id) || 0); if (score > best) localStorage.setItem("k8:best:" + cfg.id, String(Math.round(score))); } catch {}
      post("over", { score: Math.round(score), win });
      if (DEMO) { G.begin(); return; }
      setTimeout(() => {
        over.innerHTML = `<h1 style="font-size:clamp(34px,7vw,68px)">${title || (win ? "بردی!" : "باختی")}</h1><div class="score">${fa(score)}</div><p>${score > best && best > 0 ? "رکورد تازه! قبلی " + fa(best) + " بود." : best > 0 ? "بهترین رکوردت " + fa(Math.max(best, score)) : note || "این اولین رکورد توست."}</p><button class="go">دوباره</button>`;
        over.hidden = false; const b = over.querySelector("button"); b.onclick = (e) => { e.stopPropagation(); G.begin(); }; b.focus({ preventScroll: true });
      }, cfg.overDelay ?? 700);
    },
    choose(title, opts) {
      G.state = "choose"; document.exitPointerLock?.();
      return new Promise((res) => {
        const done = (i) => { s.remove(); G.state = "play"; last = performance.now(); res(i); };
        if (DEMO) { G.state = "play"; res(Math.floor(rnd() * opts.length)); return; }
        const s = el("screen", `<h1 style="font-size:clamp(28px,5vw,50px)">${title}</h1><div class="opts">${opts.map((o) => `<button class="opt"><b>${o.t}</b><span>${o.d}</span></button>`).join("")}</div>`);
        s.querySelectorAll("button").forEach((b, i) => (b.onclick = () => done(i)));
      });
    },
    begin() {
      snd.wake(); start.hidden = over.hidden = true; G.state = "play"; G.time = 0; G.shake = 0; grade.uniforms.flash.value = 0; grade.uniforms.sat.value = 1; keys.clear(); held.clear(); pressed.clear();
      cfg.reset(G); renderer.domElement.focus?.({ preventScroll: true }); if (cfg.lock && !touch && !DEMO) renderer.domElement.requestPointerLock?.()?.catch?.(() => {}); post("start"); last = performance.now();
    },
  };
  renderer.domElement.tabIndex = 0;
  for (const b of cfg.buttons || []) {
    if (b.pad === false) continue;
    const e = document.createElement("button"); e.textContent = b.label; e.setAttribute("aria-label", b.label); pads.appendChild(e);
    e.addEventListener("pointerdown", (ev) => { ev.preventDefault(); ev.stopPropagation(); e.setPointerCapture(ev.pointerId); held.add(b.id); pressed.add(b.id); e.classList.add("on"); });
    const up = () => { held.delete(b.id); e.classList.remove("on"); }; e.addEventListener("pointerup", up); e.addEventListener("pointercancel", up);
  }
  addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    if (e.code === "KeyM" && !e.repeat) muteB.click();
    if ((e.code === "Enter" || e.code === "Space") && !e.repeat && !start.hidden) { G.begin(); return; }
    if (e.repeat) return; keys.add(e.code); for (const b of cfg.buttons || []) if (b.keys.includes(e.code)) pressed.add(b.id);
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  addEventListener("blur", () => { keys.clear(); held.clear(); });
  const cv = renderer.domElement;
  let lookId = null, lx = 0, ly = 0;
  const ndc = (e) => { G.ptr.x = (e.clientX / innerWidth) * 2 - 1; G.ptr.y = 1 - (e.clientY / innerHeight) * 2; G.ptr.seen = true; };
  cv.addEventListener("pointerdown", (e) => {
    ndc(e); if (G.state !== "play") return;
    if (cfg.lock && !touch && document.pointerLockElement !== cv) cv.requestPointerLock?.()?.catch?.(() => {});
    const left = e.clientX < innerWidth * 0.5;
    if (e.pointerType === "touch" && cfg.stick && (left || !cfg.lookPad) && !stick.on) {
      stick.on = true; stick.id = e.pointerId; stick.ox = e.clientX; stick.oy = e.clientY; stickEl.style.cssText = `display:block;left:${e.clientX}px;top:${e.clientY}px`; stickEl.firstChild.style.transform = "";
    } else if (cfg.lookPad && e.pointerType === "touch") { lookId = e.pointerId; lx = e.clientX; ly = e.clientY; }
    else if (e.button === 2) pressed.add("alt");
    else { G.ptr.down = true; }
    G.ptr.tap = true;
  });
  cv.addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("pointermove", (e) => {
    if (e.pointerId === stick.id) { const dx = e.clientX - stick.ox, dy = e.clientY - stick.oy, l = Math.hypot(dx, dy) || 1, m = Math.min(l, 56); stick.x = (dx / l) * (m / 56); stick.y = -(dy / l) * (m / 56); stickEl.firstChild.style.transform = `translate(${(dx / l) * m}px,${(dy / l) * m}px)`; return; }
    if (e.pointerId === lookId) { G.look.x += (e.clientX - lx) * 2.2; G.look.y += (e.clientY - ly) * 2.2; lx = e.clientX; ly = e.clientY; return; }
    if (document.pointerLockElement === cv) { G.look.x += clamp(e.movementX, -120, 120); G.look.y += clamp(e.movementY, -120, 120); return; }
    if (cfg.lock && G.ptr.down) { G.look.x += e.movementX * 1.6; G.look.y += e.movementY * 1.6; }
    ndc(e);
  });
  const release = (e) => { if (e.pointerId === stick.id) { stick.on = false; stick.id = null; stick.x = stick.y = 0; stickEl.style.display = "none"; } else if (e.pointerId === lookId) lookId = null; else G.ptr.down = false; };
  addEventListener("pointerup", release); addEventListener("pointercancel", release);

  /* --- صفحه‌ها --- */
  const start = el("screen", `<h1>${cfg.title}</h1><p>${cfg.intro}</p><button class="go">شروع</button>
    <div class="keys kb">${(cfg.help || []).map(([k, t]) => `<span><kbd>${k}</kbd>${t}</span>`).join("")}</div><div class="keys tc">${(cfg.helpTouch || []).map((t) => `<span>${t}</span>`).join("")}</div>`);
  start.querySelector("button").onclick = (e) => { e.stopPropagation(); G.begin(); };
  const over = el("screen"); over.hidden = true;

  /* --- اندازه و کیفیت خودکار --- */
  const Q = [1, 0.85, 0.7, 0.55]; let q = 0, acc = 0, cnt = 0;
  const maxPR = touch ? 1.6 : 1.75;
  const size = () => {
    const w = innerWidth, h = innerHeight, pr = (STEP ? 1 : Math.min(devicePixelRatio || 1, maxPR)) * Q[q];
    renderer.setPixelRatio(pr); renderer.setSize(w, h, false); composer.setPixelRatio(pr); composer.setSize(w, h);
    camera.aspect = w / h; camera.fov = (cfg.fov || 60) * (w < h ? cfg.portraitFov || 1.25 : 1); camera.baseFov = camera.fov; camera.updateProjectionMatrix(); cfg.resize?.(G, w, h);
  };
  addEventListener("resize", size); size();

  let last = performance.now(); const save = new THREE.Vector3();
  const frame = (dt) => {
    let x = (keys.has("ArrowRight") || keys.has("KeyD") ? 1 : 0) - (keys.has("ArrowLeft") || keys.has("KeyA") ? 1 : 0), y = (keys.has("ArrowUp") || keys.has("KeyW") ? 1 : 0) - (keys.has("ArrowDown") || keys.has("KeyS") ? 1 : 0);
    if (stick.on) { x = stick.x; y = stick.y; } G.axis.x = x; G.axis.y = y;
    if (G.state === "play") { G.time += dt; if (DEMO) cfg.auto?.(G, dt); cfg.update(G, dt); } else if (G.state !== "choose") cfg.idle?.(G, dt);
    pressed.clear(); G.ptr.tap = false; G.look.x = G.look.y = 0;
    const u = grade.uniforms; u.t.value = (u.t.value + dt) % 10; u.flash.value = Math.max(0, u.flash.value - dt * 1.8);
    save.copy(camera.position);
    if (G.shake > 0.001) { G.shake *= Math.exp(-6 * dt); camera.position.x += (Math.random() - 0.5) * G.shake; camera.position.y += (Math.random() - 0.5) * G.shake; }
    composer.render(dt); camera.position.copy(save);
  };
  const run = () => {
  cfg.init(G); size(); last = performance.now();
  if (STEP) window.__frame = (dt = 1 / 30, n = 1) => { for (let i = 0; i < n - 1; i++) { const r = composer.render; composer.render = () => {}; frame(dt); composer.render = r; } frame(dt); };
  else {
    const loop = (now) => {
      requestAnimationFrame(loop); if (document.hidden) { last = now; return; }
      const raw = (now - last) / 1000; last = now; frame(clamp(raw, 0.001, 0.05));
      if (raw < 0.25) { acc += raw; cnt++; if (cnt >= 50) { const avg = acc / cnt; acc = cnt = 0; if (avg > 0.027 && q < Q.length - 1) { q++; if (q === Q.length - 1) bloom.enabled = false; size(); } } }
    };
    requestAnimationFrame(loop);
  }
  if (DEMO) G.begin();
  post("ready"); window.__G = G;
  };
  Promise.resolve().then(run); // بعد از ارزیابی کامل ماژول بازی
  return G;
}
