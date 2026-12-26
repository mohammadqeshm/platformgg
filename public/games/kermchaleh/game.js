import { THREE, boot, bend, BEND, rand, rnd, clamp, damp, Particles, glow } from "../_kit/kit.js";

const R = 9, FAR = 340, TAU = Math.PI * 2;
let tube, pod, gates = [], gems = [], core, fx, spin, S = {}, trail;
const PAL = [["#ff2d55", "#20e0d0"], ["#ff8a1f", "#4aa8ff"], ["#9dff3c", "#ff3ca8"], ["#ffe14a", "#6a5cff"]].map((p) => p.map((c) => new THREE.Color(c)));

boot({
  id: "kermchaleh", title: "کرم‌چاله", accent: "#ff5272", fov: 78, far: 700, exposure: 1.1, bloom: { strength: 0.45, radius: 0.55, threshold: 0.9 }, ca: 0.01, vignette: 0.5, overDelay: 500,
  intro: "دیوارهٔ تونل زمین توست. بچرخ، از شکاف‌ها رد شو و پلک نزن.",
  help: [["← →", "چرخش"], ["Space", "شکست زمان"]], helpTouch: ["سمت چپ یا راست صفحه را نگه دار"], buttons: [{ id: "slow", label: "زمان", keys: ["Space", "ShiftLeft"] }],
  hud: [{ id: "score", label: "مسافت" }, { id: "gem", label: "بلور" }, { id: "slow", label: "زمان", bar: true, color: "#20e0d0" }],
  init(G) {
    const { scene, camera } = G; scene.background = new THREE.Color("#020104"); scene.fog = new THREE.Fog("#050208", 90, 330); spin = new THREE.Group(); scene.add(spin);
    const g = new THREE.CylinderGeometry(R + 0.6, R + 0.6, FAR, 72, 120, true).rotateX(Math.PI / 2).translate(0, 0, -FAR / 2 + 14);
    tube = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { t: { value: 0 }, a: { value: PAL[0][0].clone() }, b: { value: PAL[0][1].clone() }, uBend: BEND, pulse: { value: 0 } },
      vertexShader: "uniform vec2 uBend;varying vec3 p;varying float d;void main(){p=position;vec4 m=modelViewMatrix*vec4(position,1.);m.xy+=uBend*m.z*m.z;d=-m.z;gl_Position=projectionMatrix*m;}",
      fragmentShader: `uniform float t,pulse;uniform vec3 a,b;varying vec3 p;varying float d;float h(vec2 q){return fract(sin(dot(q,vec2(12.9,78.2)))*43758.5);}
      void main(){float an=atan(p.y,p.x)/6.28318+.5,z=p.z-t;float sec=an*24.;vec2 id=vec2(floor(sec),floor(z/7.));vec2 f=vec2(fract(sec),fract(z/7.));float r=h(id);
      float edge=smoothstep(.05,.0,min(f.x,1.-f.x))+smoothstep(.035,.0,min(f.y,1.-f.y));vec3 c=vec3(.016,.012,.026)*(.6+r);c+=mix(a,b,step(.5,fract(id.x/12.)))*edge*.16;
      float lit=step(.88,r);c+=mix(a,b,step(.5,h(id+3.)))*lit*smoothstep(.12,.2,f.x)*smoothstep(.88,.8,f.x)*smoothstep(.3,.42,f.y)*smoothstep(.7,.58,f.y)*1.7*smoothstep(4.,40.,d);
      float ring=smoothstep(.5,.0,abs(fract(z/42.)-.5)*42.);c+=mix(a,b,.5+.5*sin(floor(z/42.)*2.))*ring*1.7;
      float str=smoothstep(.985,1.,h(vec2(floor(an*260.),floor(z/60.))))*smoothstep(0.,.3,fract(z/60.))*smoothstep(1.,.6,fract(z/60.));c+=vec3(.7,.8,1.)*str*.5;
      c*=1.+pulse*1.6;float fo=smoothstep(330.,70.,d);c=mix(mix(a,vec3(1.),.35)*.5,c,fo);gl_FragColor=vec4(c,1.);}` })); tube.frustumCulled = false; scene.add(tube);
    core = glow("#fff", 90, 1); scene.add(core);
    const mk = (span, inner) => { const s = new THREE.Shape(); s.absarc(0, 0, R + 0.4, 0, span, false); s.absarc(0, 0, inner, span, 0, true); const e = new THREE.ExtrudeGeometry(s, { depth: 1.5, bevelEnabled: false, curveSegments: Math.ceil(span * 9) }); return [e, new THREE.EdgesGeometry(e, 30)]; };
    const kinds = [mk(1.2, 5.6), mk(1.9, 5.2), mk(2.9, 4.8), mk(0.55, 1.4)];
    const plate = bend(new THREE.MeshStandardMaterial({ color: "#15121d", metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide }));
    for (let i = 0; i < 16; i++) { const o = new THREE.Group(); o.userData.arcs = []; for (let k = 0; k < 4; k++) { const a = new THREE.Group(); const [m, e] = kinds[k], line = bend(new THREE.LineBasicMaterial({ color: "#fff", fog: true })); const rim = new THREE.Mesh(m, plate), l = new THREE.LineSegments(e, line); rim.frustumCulled = l.frustumCulled = false; a.add(rim, l); a.userData = { k, line }; o.add(a); o.userData.arcs.push(a); } spin.add(o); gates.push(o); }
    // نوارهای درخشان روی لبهٔ موانع
    for (const o of gates) for (const a of o.userData.arcs) { const span = [1.2, 1.9, 2.9, 0.55][a.userData.k], inner = [5.6, 5.2, 4.8, 1.4][a.userData.k]; const t = new THREE.Mesh(new THREE.TorusGeometry(inner, 0.09, 6, Math.ceil(span * 12), span), bend(new THREE.MeshBasicMaterial({ color: "#fff" }))); t.position.z = 1.5; t.frustumCulled = false; a.add(t); a.userData.neon = t.material; }
    for (let i = 0; i < 26; i++) { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.42).scale(1, 1.5, 1), bend(new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 3.4, 3) }))); m.frustumCulled = false; spin.add(m); gems.push(m); }
    pod = new THREE.Group(); const silver = new THREE.MeshStandardMaterial({ color: "#d9dde6", metalness: 0.9, roughness: 0.2 }), dk = new THREE.MeshStandardMaterial({ color: "#14141c", metalness: 0.8, roughness: 0.2 }); pod.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.5, 6, 16).rotateX(Math.PI / 2).scale(1.15, 0.62, 1), silver), new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10).scale(0.9, 0.55, 1.7).translate(0, 0.2, -0.35), dk)); for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.07, 0.75), silver); f.position.set(s * 0.8, -0.02, 0.5); f.rotation.set(0, s * 0.4, s * 0.25); pod.add(f); const l = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.9), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 3.2, 3) })); l.position.set(s * 1.22, 0.1, 0.55); pod.add(l); } const eg = glow("#46fff0", 1.5, 0.4); eg.position.z = 1.5; pod.add(eg); scene.add(pod);
    const pl = new THREE.PointLight("#9ff", 14, 26, 1.6); pl.position.set(0, -4, -3); scene.add(pl); scene.add(new THREE.HemisphereLight("#ffd0e0", "#4060a0", 0.9));
    fx = new Particles(900); scene.add(fx.obj); camera.position.set(0, -2.6, 9); this.reset(G);
  },
  reset(G) { Object.assign(S, { a: 0, va: 0, d: 0, v: 46, gem: 0, slow: 1, tint: 0, pi: 0, ts: 1, last: 0, score: 0 }); S.n = 0; gates.forEach((o, i) => setGate(o, -110 - i * 34)); gems.forEach((m, i) => setGem(m, -60 - i * 14)); S.hum?.stop(); S.hum = G.sfx.loop({ f: 70, vol: 0.05, cut: 300, type: "sawtooth" }); },
  idle(G, dt) { if (G.state === "over") { S.hum?.stop(); S.hum = null; S.v = damp(S.v, 6, 2, dt); } else { S.va = damp(S.va, 0.4, 2, dt); } fall(G, dt); },
  auto(G) { const g = gates.filter((o) => o.position.z < -4).sort((a, b) => b.position.z - a.position.z).slice(0, 2); if (!g.length) return; let best = 0, bs = -1; for (let k = -14; k <= 14; k++) { const a = S.a + k * 0.22; let s = 9; for (const [i, o] of g.entries()) { const c = clear(o, a); s = Math.min(s, c * (i ? 1.6 : 1)); } s -= Math.abs(k) * 0.012; if (s > bs) { bs = s; best = k * 0.22; } } G.axis.x = clamp(best * 3.4, -1, 1); if (g[0].position.z > -46 && clear(g[0], S.a) < 0.1) S.v = Math.min(S.v, 48); },
  update(G, dt) {
    let ax = G.axis.x; if (!ax && G.ptr.down) ax = G.ptr.x > 0 ? 1 : -1; const sl = G.down("slow") && S.slow > 0; S.slow = clamp(S.slow + (sl ? -0.42 : 0.05) * dt, 0, 1); S.ts = damp(S.ts, sl ? 0.42 : 1, 8, dt); G.grade.sat.value = 0.35 + S.ts * 0.65;
    S.va = damp(S.va, ax * 3.5, 11, dt); S.v = Math.min(118, S.v + dt * 0.95); fall(G, dt * S.ts); S.score = S.d + S.gem * 50; G.set("score", S.score); G.set("gem", S.gem); G.set("slow", S.slow);
    for (const o of gates) { const z = o.position.z; if (z > -1.7 && z < 0.9 && o.userData.ok !== 1) { if (clear(o, S.a) < 0.07 && !G.demo) { fx.burst(pod.position, 140, 26, 1.2, 1, [4, 1.2, 1.4], { drag: 1 }); pod.visible = false; G.shake = 2; G.flash("#ff3050", 0.9); G.sfx.boom(0.8); G.over({ score: S.score, title: "متلاشی شدی" }); return; } if (z > 0.2) { o.userData.ok = 1; tube.material.uniforms.pulse.value = 1; const c = clear(o, S.a); if (c < 0.3 && c > 0) { S.gem += 1; G.sfx.coin(8); G.toast("مو از ماست!", "#ff8aa0"); } G.sfx.noise(0.16, { f: 1800, to: 300, vol: 0.12 }); } } }
    for (const m of gems) if (Math.abs(m.position.z) < 1.6 && Math.abs(ang(m.userData.a - S.a)) < 0.24) { S.gem++; S.slow = Math.min(1, S.slow + 0.08); G.sfx.coin(S.gem % 12); fx.burst(pod.position, 14, 10, 0.5, 0.6, [0.6, 3, 2.8]); setGem(m, -FAR + 4); }
    const lvl = Math.floor(S.d / 700) % PAL.length; if (lvl !== S.pi) { S.pi = lvl; G.toast("لایهٔ " + (Math.floor(S.d / 700) + 1).toLocaleString("fa-IR"), "#fff"); G.flash("#fff", 0.5); }
  },
});
const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a));
function clear(o, a) { let m = 9; for (const arc of o.userData.arcs) { if (!arc.visible) continue; const span = [1.2, 1.9, 2.9, 0.55][arc.userData.k], c = o.rotation.z + arc.rotation.z + span / 2; m = Math.min(m, Math.abs(ang(a - Math.PI / 2 - c)) - span / 2 - 0.1); } return Math.max(0, m); }
function setGate(o, z) { S.n++; o.position.z = z; o.userData.ok = 0; o.userData.w = S.n > 8 && rnd() < 0.45 ? rand(-1, 1) * Math.min(1.5, 0.5 + S.n * 0.02) : 0; o.rotation.z = rnd() * TAU; const t = rnd(), arcs = o.userData.arcs; arcs.forEach((a) => (a.visible = false)); const on = (k, r) => { arcs[k].visible = true; arcs[k].rotation.z = r; }; if (S.n < 5) on(0, 0); else if (t < 0.3) on(1, 0); else if (t < 0.55) { on(0, 0); on(1, Math.PI * 0.9); } else if (t < 0.8) on(2, 0); else { on(3, 0); on(0, Math.PI); } }
function setGem(m, z) { m.position.z = z; const row = Math.floor((S.gi = (S.gi || 0) + 1) / 5); m.userData.a = row * 1.9 + (S.gi % 5) * 0.16; m.position.x = Math.sin(m.userData.a) * (R - 1.5); m.position.y = -Math.cos(m.userData.a) * (R - 1.5); }
function fall(G, dt) {
  const { camera } = G, st = S.v * dt; S.d += st; S.a += S.va * dt; const u = tube.material.uniforms; u.t.value = S.d; u.pulse.value = Math.max(0, u.pulse.value - dt * 3); u.a.value.lerp(PAL[S.pi][0], dt * 2); u.b.value.lerp(PAL[S.pi][1], dt * 2);
  const w = S.d / 260; BEND.value.set(Math.sin(w * 1.3) * 0.00055, Math.cos(w) * 0.00045); // دوربین ثابت است و کل تونل می‌چرخد
  spin.rotation.z = -S.a; tube.rotation.z = -S.a; let far = 0; for (const o of gates) far = Math.min(far, o.position.z); for (const o of gates) { o.position.z += st; o.rotation.z += o.userData.w * dt; if (o.position.z > 12) { setGate(o, far - Math.max(26, 38 - S.n * 0.06) - S.v * 0.1); far = o.position.z; } for (const a of o.userData.arcs) { const c = a.userData.k % 2 ? u.b.value : u.a.value; a.userData.line.color.copy(c).multiplyScalar(1.4); a.userData.neon.color.copy(c).multiplyScalar(3); } }
  for (const m of gems) { m.position.z += st; m.rotation.y += dt * 3; if (m.position.z > 10) setGem(m, m.position.z - 26 * 14); }
  if (G.state !== "over") pod.visible = true; pod.position.set(0, -R + 1.7 + Math.sin(S.d * 0.05) * 0.08, 0); pod.rotation.set(0, -S.va * 0.07, -S.va * 0.17); if (pod.visible) for (const s of [-1.2, 1.2]) fx.emit(s, pod.position.y + 0.1, 1.2, S.va * 1.4, 0, S.v * 0.35, 0.16, 0.2, [0.3, 1.4, 1.3], { alpha: 0.7 }); fx.emit(0, pod.position.y, 1.8, rand(-0.6, 0.6), rand(-0.3, 0.3), S.v * 0.4, 0.14, 0.34, [0.4, 1.3, 1.3], { alpha: 0.5 });
  fx.update(dt); const z = -330; core.position.set(BEND.value.x * z * z, BEND.value.y * z * z, z + 20); core.scale.setScalar(74 + Math.sin(S.d * 0.03) * 8); core.material.color.copy(u.a.value).lerp(new THREE.Color("#fff"), 0.7);
  camera.position.set(0, -R + 4.7, 7.4); camera.lookAt(BEND.value.x * 2500, -R + 3.4 + BEND.value.y * 2500, -26); camera.rotation.z += S.va * 0.055; camera.fov = damp(camera.fov, camera.baseFov + (S.v - 46) * 0.24, 3, dt); camera.updateProjectionMatrix(); S.hum?.set({ f: 50 + S.v * 0.9, cut: 200 + S.v * 8 }); void trail; void clamp;
}
