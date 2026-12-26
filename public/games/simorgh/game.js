import { THREE, boot, rand, clamp, damp, lerp, smooth, makeSky, makeNoise, envFrom, lightBox, Terrain, Particles, glow, softTex, rngFrom } from "../_kit/kit.js";

const nz = makeNoise(77), SUN = new THREE.Vector3(0.35, 0.22, -0.9).normalize();
const path = (d) => Math.sin(d / 260) * 150 + Math.sin(d / 97) * 40;
function height(x, z) {
  const valley = Math.abs(x - path(-z)), r = 1 - Math.abs(nz.fbm(x / 260, z / 260, 5) * 2.1), m = r * r * 118 + nz.fbm(x / 70, z / 70, 4) * 34;
  return lerp(nz.fbm(x / 110, z / 110, 3) * 24 - 7, m - 6, smooth(24, 210, valley));
}
let terr, bird, wings = [], tail = [], trees, sky, sparks, rings = [], feathers = [], clouds = [], sun, water, S = {};
const V = new THREE.Vector3(), F = new THREE.Vector3();

boot({
  id: "simorgh", title: "پر سیمرغ", accent: "#ffc857", fov: 62, far: 1900, exposure: 0.95, bloom: { strength: 0.28, radius: 0.6, threshold: 1 }, vignette: 0.4,
  intro: "تا آفتاب ننشسته پرهای گم‌شده را پس بگیر. شیرجه بزن تا سرعت بگیری، اوج بگیر تا ببینی.",
  help: [["← →", "چرخش"], ["↑ ↓", "شیرجه و اوج"], ["Space", "بال زدن"]], helpTouch: ["نیمهٔ چپ صفحه: هدایت", "دکمه: بال زدن"],
  stick: true, buttons: [{ id: "flap", label: "بال", keys: ["Space", "ShiftLeft"] }],
  hud: [{ id: "f", label: "پر" }, { id: "score", label: "امتیاز" }, { id: "day", label: "نور روز", bar: true }],
  init(G) {
    const { scene } = G; scene.fog = new THREE.Fog("#c79a78", 120, 860);
    sky = makeSky({ top: "#2f5f78", mid: "#d8a272", bot: "#a98360", sun: "#ffc27a", sunDir: SUN.toArray(), sunSize: 0.07, haze: 0.2 }); scene.add(sky);
    scene.environment = envFrom(G.renderer, (s) => { s.background = new THREE.Color("#8fa3a0"); lightBox(s, new THREE.Color(12, 8, 4), 4, 4, 0.4, 3, 2.4, -9); lightBox(s, new THREE.Color(0.9, 1.4, 1.7), 30, 0.3, 30, 0, 12, 0); }); scene.environmentIntensity = 0.55;
    scene.add(new THREE.HemisphereLight("#bcd6dc", "#46502f", 0.95)); sun = new THREE.DirectionalLight("#ffc582", 3.6); sun.position.copy(SUN); scene.add(sun); const fill = new THREE.DirectionalLight("#cfe6e4", 1.5); fill.position.set(-0.3, 0.7, 1); scene.add(fill);

    const grass = new THREE.Color("#2f5a3c"), g2 = new THREE.Color("#6d8a3f"), rock = new THREE.Color("#7c6d5f"), snow = new THREE.Color("#fff3e4"), sand = new THREE.Color("#b59a6b"), w = new THREE.Color();
    terr = new Terrain(height, (o, y, ny, x, z) => { o.copy(grass).lerp(g2, clamp(nz(x / 60, z / 60) + 0.4, 0, 1)); o.lerp(rock, smooth(0.86, 0.66, ny)); o.lerp(sand, smooth(4, 0.5, y)); o.lerp(snow, smooth(78, 96, y + nz(x / 14, z / 14) * 14) * smooth(0.45, 0.75, ny)); o.multiplyScalar(0.92 + nz(x / 5, z / 5) * 0.16); void w; }, { n: 190, step: 7, mat: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true }), snap: 6 }); scene.add(terr.mesh);
    water = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500, 1, 1).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#1f5f68", roughness: 0.62, metalness: 0.05, transparent: true, opacity: 0.93 })); scene.add(water);

    const cone = (r, h, y) => new THREE.ConeGeometry(r, h, 6).translate(0, y, 0), tg = THREE.mergeGeometries([cone(1.7, 3.6, 2.4), cone(1.3, 3.1, 4.2), cone(0.85, 2.6, 6)]);
    trees = new THREE.InstancedMesh(tg, new THREE.MeshStandardMaterial({ color: "#fff", roughness: 1, flatShading: true }), 3600); trees.frustumCulled = false; scene.add(trees);
    terr.onMove = (cx, cz) => {
      let k = 0; const m = new THREE.Matrix4(), qq = new THREE.Quaternion(), C = 13, R = 430, col = new THREE.Color();
      for (let gz = Math.floor((cz - R) / C); gz <= (cz + R) / C; gz++) for (let gx = Math.floor((cx - R) / C); gx <= (cx + R) / C; gx++) {
        if (k >= 3600) break; const r = rngFrom((gx * 73856093) ^ (gz * 19349663)); if (r() > 0.72) continue; const x = (gx + r()) * C, z = (gz + r()) * C, y = height(x, z); if (y < 3 || y > 66 || nz(x / 80, z / 80) < -0.28) continue; if (Math.abs(height(x + 3, z) - y) > 3.4) continue;
        const s = 0.8 + r() * 1.3; m.compose(V.set(x, y - 0.4, z), qq, F.set(s, s * (0.9 + r() * 0.5), s)); trees.setMatrixAt(k, m); trees.setColorAt(k, col.setHSL(0.36 + r() * 0.09 - (r() > 0.93 ? 0.26 : 0), 0.34, 0.15 + r() * 0.1)); k++;
      }
      trees.count = k; trees.instanceMatrix.needsUpdate = true; if (trees.instanceColor) trees.instanceColor.needsUpdate = true;
    };

    bird = makeBird(); scene.add(bird); sparks = new Particles(800); scene.add(sparks.obj);
    for (let i = 0; i < 6; i++) { const g = new THREE.Group(), r = new THREE.Mesh(new THREE.TorusGeometry(8.5, 0.22, 10, 60), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 1.6, 0.5), fog: false })); g.add(r); for (let k = 0; k < 8; k++) { const d = new THREE.Mesh(new THREE.OctahedronGeometry(0.6), r.material); d.position.set(Math.cos(k * 0.785) * 9.6, Math.sin(k * 0.785) * 9.6, 0); g.add(d); } const h = glow("#ffb640", 26, 0.1); g.add(h); scene.add(g); rings.push(g); }
    const fg = featherGeo(0.55, 3.2); for (let i = 0; i < 30; i++) { const g = new THREE.Group(), f = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: "#1fc7b2", emissive: "#ffb430", emissiveIntensity: 1.3, side: THREE.DoubleSide })); g.add(f, glow("#ffc050", 4, 0.3)); scene.add(g); feathers.push(g); }
    for (let i = 0; i < 26; i++) { const c = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color: "#ffe6cc", transparent: true, opacity: 0.13, depthWrite: false, fog: false })); c.scale.set(rand(120, 260), rand(36, 74), 1); c.position.set(rand(-600, 600), rand(70, 190), rand(-900, 0)); scene.add(c); clouds.push(c); }
    this.reset(G);
  },
  reset(G) { Object.assign(S, { x: path(0), y: 46, z: 0, yaw: Math.atan2(-(path(8) - path(0)), 8), pitch: 0, roll: 0, v: 30, day: 1, score: 0, f: 0, next: 0, combo: 0, flap: 0, ph: 0, fi: 0 }); rings.forEach((r, i) => placeRing(r, i)); feathers.forEach((f, i) => placeFeather(f, i)); G.camera.position.set(S.x, S.y + 5, 18); S.wind?.stop(); S.wind = G.sfx.loop({ noise: true, vol: 0.06, cut: 600 }); },
  idle(G, dt) { if (G.state === "over") { S.wind?.stop(); S.wind = null; } auto(G); fly(G, dt); },
  auto(G) { auto(G); },
  update(G, dt) {
    S.day -= dt / 52; if (S.day <= 0) { G.over({ score: S.score, title: "شب شد", win: S.f >= 20 }); return; }
    if (G.hit("flap") && S.flap <= 0) { S.flap = 0.55; S.v = Math.min(62, S.v + 9); S.vup = 8; G.sfx.noise(0.3, { f: 320, to: 900, vol: 0.3 }); }
    fly(G, dt); G.set("day", S.day); G.set("f", S.f); G.set("score", S.score);
    for (const r of rings) { const u = r.userData; if (u.i < S.next) continue; const dx = S.x - u.x, dy = S.y - u.y, dz = S.z - u.z, along = dx * u.nx + dz * u.nz; if (along > 0 && Math.hypot(dx, dz) < 60) { const lat = Math.hypot(dx - along * u.nx, dy, dz - along * u.nz); if (lat < 9.4) { S.combo++; S.score += 150 * S.combo; S.day = Math.min(1, S.day + 0.13); S.v = Math.min(70, S.v + 10); G.flash("#ffd890", 0.4); G.sfx.coin(S.combo + 3); G.sfx.coin(S.combo + 7); G.toast(S.combo > 1 ? "حلقهٔ " + S.combo.toLocaleString("fa-IR") + "× پیاپی" : "از دل نور", "#ffe0a0"); sparks.burst(bird.position, 60, 22, 1.1, 1, [3, 2, 0.6], { drag: 1.5 }); } else { S.combo = 0; } S.next = u.i + 1; } }
    for (const r of rings) if (r.userData.i < S.next - 1) placeRing(r, Math.max(...rings.map((q) => q.userData.i)) + 1);
    for (const f of feathers) { const d = f.position.distanceTo(bird.position); if (d < 6.5) { S.f++; S.score += 25; S.day = Math.min(1, S.day + 0.018); G.sfx.coin(S.f % 12); sparks.burst(f.position, 16, 8, 0.7, 0.7, [1, 3, 2.4]); placeFeather(f, S.fi); } else if (f.position.z > S.z + 40) placeFeather(f, S.fi); }
  },
});

function placeRing(r, i) { const d = 130 + i * 150, x = path(d) + Math.sin(i * 1.9) * 22, z = -d, y = Math.max(height(x, z), 0) + 26 + Math.sin(i * 1.3) * 11, dx = path(d + 6) - path(d - 6), l = Math.hypot(dx, 12); Object.assign(r.userData, { i, x, y, z, nx: dx / l, nz: -12 / l }); r.position.set(x, y, z); r.rotation.set(0, Math.atan2(-dx, 12), 0); }
function placeFeather(f, i) { S.fi = i + 1; const d = 60 + i * 25, k = Math.floor(i / 5), x = path(d) + Math.sin(k * 2.1) * 30 + Math.sin(i * 0.9) * 5, z = -d; f.position.set(x, Math.max(height(x, z), 0) + 16 + Math.sin(k) * 7 + Math.sin(i * 1.2) * 3, z); }
function auto(G) { const r = rings.find((o) => o.userData.i === S.next); if (!r) return; const u = r.userData; const dx = u.x - S.x, dz = u.z - S.z, dy = u.y - S.y, want = Math.atan2(-dx, -dz); let e = want - S.yaw; e = Math.atan2(Math.sin(e), Math.cos(e)); G.axis.x = clamp(-e * 2.4, -1, 1); G.axis.y = clamp(-(Math.atan2(dy, Math.hypot(dx, dz)) - S.pitch) * 3, -1, 1); }
function fly(G, dt) {
  const { camera } = G; S.flap -= dt; S.vup = damp(S.vup || 0, 0, 2, dt);
  S.roll = damp(S.roll, -G.axis.x * 0.95, 3.6, dt); S.pitch = damp(S.pitch, clamp(-G.axis.y * 0.72, -0.8, 0.62), 2.6, dt); S.yaw += S.roll * dt * 1.25;
  S.v = damp(S.v, 31 - S.pitch * 26, 0.7, dt); const c = Math.cos(S.pitch); F.set(-Math.sin(S.yaw) * c, Math.sin(S.pitch), -Math.cos(S.yaw) * c); S.x += F.x * S.v * dt; S.y += F.y * S.v * dt + S.vup * dt; S.z += F.z * S.v * dt;
  const gy = Math.max(height(S.x, S.z), 0) + 2.6; if (S.y < gy) { S.y = gy; if (S.pitch < 0) { S.pitch = 0.25; if (S.v > 34 && G.state === "play") { G.shake = 0.7; S.v *= 0.8; S.combo = 0; G.sfx.noise(0.25, { f: 400, vol: 0.3 }); } } sparks.emit(S.x, gy - 2.2, S.z, rand(-4, 4), rand(2, 7), rand(-4, 4), 0.7, 1.3, [0.7, 0.8, 0.8], { gravity: 9, alpha: 0.6 }); } S.y = Math.min(S.y, 165);
  bird.position.set(S.x, S.y, S.z); bird.rotation.set(S.pitch, S.yaw, S.roll, "YXZ");
  const beat = S.flap > 0 ? 17 : S.pitch > 0.12 ? 8.5 : S.pitch < -0.25 ? 0 : 3.4; S.ph += beat * dt; const amp = S.flap > 0 ? 0.8 : S.pitch > 0.12 ? 0.55 : S.pitch < -0.25 ? 0 : 0.2; S.amp = damp(S.amp || 0, amp, 6, dt); S.fold = damp(S.fold || 0, S.pitch < -0.25 ? 0.65 : 0, 4, dt);
  for (const w of wings) { const s = w.userData.s; w.rotation.z = s * (Math.sin(S.ph) * S.amp + 0.12); w.rotation.y = -s * S.fold; w.userData.tip.rotation.z = s * (Math.sin(S.ph - 0.9) * S.amp * 0.9 + 0.08); w.userData.tip.rotation.y = -s * S.fold * 0.9; }
  const t = performance.now() * 0.001; for (const r of tail) { const p = r.geometry.attributes.position, o = r.userData.o; for (let i = 0; i < p.count; i++) { const z = o[i * 3 + 2]; p.setX(i, o[i * 3] + Math.sin(t * 3.4 - z * 0.55 + r.userData.k) * z * 0.075 - S.roll * z * z * 0.012); p.setY(i, o[i * 3 + 1] + Math.sin(t * 2.6 - z * 0.5 + r.userData.k * 2) * z * 0.06 - S.pitch * z * 0.1); } p.needsUpdate = true; }
  V.set(0, 0, 6.5).applyEuler(bird.rotation).add(bird.position); sparks.emit(V.x + rand(-1.5, 1.5), V.y + rand(-0.6, 0.6), V.z, rand(-1, 1), rand(-1.4, 0.2), rand(-1, 1), 1.7, rand(0.14, 0.34), [1.5, 1, 0.35], { alpha: 0.7 });
  if (S.v > 42) for (const s of [-1, 1]) { V.set(s * 6.2, 0.2, 0.6).applyEuler(bird.rotation).add(bird.position); sparks.emit(V.x, V.y, V.z, 0, 0, 0, 0.5, 0.5, [0.8, 0.9, 0.9], { alpha: 0.4 }); }
  sparks.update(dt); terr.update(S.x - Math.sin(S.yaw) * 300, S.z - Math.cos(S.yaw) * 300); water.position.set(S.x, 0, S.z);
  for (const r of rings) { r.children[0].rotation.z += dt * 0.4; r.scale.setScalar(1 + Math.sin(t * 2 + r.userData.i) * 0.03); } feathers.forEach((f, i) => { f.rotation.y = t * 1.6 + i; f.children[0].rotation.z = 0.35 + Math.sin(t * 2 + i) * 0.2; });
  for (const k of clouds) { if (k.position.z > S.z + 60) { k.position.z = S.z - 900; k.position.x = S.x + rand(-600, 600); } }
  S.cy = damp(S.cy ?? S.yaw, S.yaw, 3, dt); S.cp = damp(S.cp ?? 0, S.pitch, 2.6, dt); const D = 15.5 + S.v * 0.07; V.set(S.x + Math.sin(S.cy) * D * Math.cos(S.cp), S.y + 4.6 - Math.sin(S.cp) * D * 0.8, S.z + Math.cos(S.cy) * D * Math.cos(S.cp)); V.y = Math.max(V.y, height(V.x, V.z) + 2); camera.position.lerp(V, 1 - Math.exp(-7 * dt)); camera.lookAt(S.x + F.x * 14, S.y + F.y * 14 + 1, S.z + F.z * 14); camera.rotation.z += S.roll * 0.22; camera.fov = damp(camera.fov, camera.baseFov + clamp(S.v - 32, 0, 36) * 0.55, 3, dt); camera.updateProjectionMatrix(); S.wind?.set({ vol: 0.02 + S.v * 0.0022, cut: 300 + S.v * 22 });
}
function featherGeo(w, l) { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(w, l * 0.25, w * 0.9, l * 0.8, 0, l); s.bezierCurveTo(-w * 0.55, l * 0.8, -w * 0.6, l * 0.25, 0, 0); const g = new THREE.ShapeGeometry(s, 8); return g; }
function tint(g, a, b, axis, len) { const p = g.attributes.position, c = new Float32Array(p.count * 3), A = new THREE.Color(a), B = new THREE.Color(b), o = new THREE.Color(); for (let i = 0; i < p.count; i++) { const k = clamp(Math.abs(p.getComponent(i, axis)) / len, 0, 1); o.copy(A).lerp(B, k * k); c.set([o.r, o.g, o.b], i * 3); } g.setAttribute("color", new THREE.BufferAttribute(c, 3)); return g; }
function makeBird() {
  const b = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7, metalness: 0.12 });
  const body = tint(new THREE.SphereGeometry(1, 20, 14).scale(0.72, 0.66, 2.1), "#12756f", "#0d4a56", 2, 2.1); b.add(new THREE.Mesh(body, mat));
  const neck = tint(new THREE.CylinderGeometry(0.26, 0.52, 1.7, 12).rotateX(-Math.PI / 2 + 0.35).translate(0, 0.42, -2.3), "#c9912a", "#12857c", 2, 3); b.add(new THREE.Mesh(neck, mat)); const headG = tint(new THREE.SphereGeometry(0.42, 14, 12).scale(1, 0.95, 1.25).translate(0, 0.76, -3.15), "#14877d", "#e2ac3c", 1, 1); b.add(new THREE.Mesh(headG, mat));
  const gold = new THREE.MeshStandardMaterial({ color: "#e8b445", metalness: 0.8, roughness: 0.25, side: THREE.DoubleSide, emissive: "#a86a10", emissiveIntensity: 0.4 }); const beak = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.75, 8).rotateX(-Math.PI / 2 - 0.15).translate(0, 0.7, -3.9), gold); b.add(beak);
  for (let i = -2; i <= 2; i++) { const c = new THREE.Mesh(featherGeo(0.1, 0.95), gold); c.position.set(i * 0.07, 1.05, -3.0); c.rotation.set(-0.7 - Math.abs(i) * 0.1, 0, -i * 0.32); b.add(c); }
  const row = (n, x0, x1, l0, l1, w, y, c1, c2, fan) => { const gs = []; for (let i = 0; i < n; i++) { const k = i / (n - 1), l = lerp(l0, l1, k), g = tint(featherGeo(w, l), c1, c2, 1, l); g.rotateX(Math.PI / 2); g.rotateY(-fan * k); g.translate(lerp(x0, x1, k), y - k * 0.02 + (i % 2) * 0.015, -0.5); gs.push(g); } return THREE.mergeGeometries(gs); };
  for (const s of [-1, 1]) {
    const w = new THREE.Group(), tip = new THREE.Group(); const inner = THREE.mergeGeometries([row(8, 0.2, 3.1, 2.5, 3, 0.42, 0, "#0f6f70", "#d9a033", 0.1), row(8, 0.2, 3.1, 1.5, 1.7, 0.4, 0.07, "#1aa08f", "#0c5560", 0.1), row(8, 0.1, 3.1, 0.85, 0.95, 0.36, 0.13, "#f0c25a", "#1a9c8c", 0.1)]);
    const outer = THREE.mergeGeometries([row(9, 0, 1.7, 3.1, 4.2, 0.4, 0, "#0e6468", "#eab440", -1.05), row(8, 0, 1.6, 1.7, 1.9, 0.38, 0.07, "#1aa08f", "#0c5560", -0.95), row(7, 0, 1.6, 0.9, 1, 0.34, 0.12, "#f0c25a", "#1a9c8c", -0.8)]);
    const arm = tint(new THREE.CapsuleGeometry(0.2, 3, 4, 10).rotateZ(Math.PI / 2).translate(1.6, 0.05, -0.55), "#12807a", "#12807a", 0, 3), arm2 = tint(new THREE.CapsuleGeometry(0.15, 1.6, 4, 10).rotateZ(Math.PI / 2).translate(0.8, 0.05, -0.55), "#12807a", "#c9912a", 0, 2);
    // بال راست و چپ آینه‌ای
    w.add(new THREE.Mesh(inner, mat), new THREE.Mesh(arm, mat)); tip.add(new THREE.Mesh(outer, mat), new THREE.Mesh(arm2, mat)); tip.position.x = 3.15; w.add(tip); const m = new THREE.Group(); m.scale.x = s; m.position.set(s * 0.45, 0.2, -0.6); const holder = w; holder.userData = { s: 1, tip }; m.add(holder); b.add(m); wings.push(holder);
  }
  const colors = [["#1aa08f", "#f2c04a"], ["#0f7f78", "#eaa52e"], ["#e6b040", "#1a9c8c"], ["#0f7f78", "#eaa52e"], ["#1aa08f", "#f2c04a"]];
  colors.forEach((c, i) => { const L = 8 - Math.abs(i - 2) * 0.9, g = new THREE.PlaneGeometry(1, L, 2, 22).rotateX(-Math.PI / 2).translate(0, 0, L / 2), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const z = p.getZ(k) / L, wd = 0.24 + 0.36 * z + (z > 0.78 ? Math.sin((z - 0.78) / 0.22 * Math.PI) * 0.5 - (z - 0.78) * 1.9 : 0); p.setX(k, p.getX(k) * Math.max(0.05, wd) + (i - 2) * (0.16 + z * 0.75)); p.setY(k, -Math.abs(i - 2) * 0.05); } tint(g, c[0], c[1], 2, L); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.7, metalness: 0.12, emissive: "#5a3406", emissiveIntensity: 0.25 })); m.position.z = 1.7; m.frustumCulled = false; m.userData = { o: p.array.slice(), k: i }; b.add(m); tail.push(m); });
  b.scale.setScalar(1.05); return b;
}
