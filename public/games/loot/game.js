import { THREE, boot, rand, rnd, clamp, damp, lerp, smooth, tex, speckle, makeSky, makeNoise, envFrom, lightBox, Terrain, Particles, glow, rngFrom } from "../_kit/kit.js";
import { makeCar } from "../_kit/cars.js";

const nz = makeNoise(21), SUN = new THREE.Vector3(-0.55, 0.2, -0.8).normalize();
const path = (d) => Math.sin(d / 210) * 90 + Math.sin(d / 83 + 1) * 34;
function height(x, z) {
  const d = nz(x / 95, z / 130), r = 1 - Math.abs(nz(x / 60 + 7, z / 85 + z * 0.001));
  let y = d * 15 + r * r * 9 + nz(x / 17, z / 23) * 1.1;
  const off = Math.abs(x - path(-z)); y = lerp(nz(x / 80, z / 60) * 9 + nz(x / 30, z / 34) * 2.2, y + smooth(40, 170, off) * 22, smooth(10, 75, off)); return y;
}
let car, terr, dust, sun, sky, rocks, gates = [], S = {}, tilt = new THREE.Group(), n = new THREE.Vector3(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), arrow;
const rockList = [];

boot({
  id: "loot", title: "لوت", accent: "#ff7a45", fov: 60, far: 1500, shadows: true, exposure: 1.05, bloom: { strength: 0.35, radius: 0.7, threshold: 1 },
  intro: "کلوت‌ها، شن و آفتابی که دارد می‌رود. از دروازه‌ها رد شو تا وقتت تمام نشود.",
  help: [["← →", "فرمان"], ["↑", "گاز"], ["↓", "ترمز"], ["Space", "توربو"]], helpTouch: ["نیمهٔ چپ صفحه: فرمان", "گاز خودکار است"],
  stick: true, buttons: [{ id: "turbo", label: "توربو", keys: ["Space", "ShiftLeft"] }],
  hud: [{ id: "time", label: "زمان" }, { id: "score", label: "امتیاز" }, { id: "spd", label: "سرعت" }, { id: "turbo", label: "توربو", bar: true }],
  init(G) {
    const { scene } = G; scene.fog = new THREE.Fog("#d58a63", 60, 520);
    sky = makeSky({ top: "#6d5a78", mid: "#e39a6d", bot: "#c67a55", sun: "#ffc98a", sunDir: SUN.toArray(), sunSize: 0.09, haze: 0.55 }); scene.add(sky);
    scene.environment = envFrom(G.renderer, (s) => { s.background = new THREE.Color("#b87a5a"); lightBox(s, new THREE.Color(14, 8, 4), 4, 4, 0.4, -6, 2.4, -9); lightBox(s, new THREE.Color(0.6, 0.55, 0.9), 30, 0.3, 30, 0, 12, 0); }); scene.environmentIntensity = 0.6;
    scene.add(new THREE.HemisphereLight("#b79ac0", "#8a4a2c", 0.95));
    sun = new THREE.DirectionalLight("#ffb070", 4.2); sun.castShadow = true; sun.shadow.mapSize.set(1536, 1536); const c = sun.shadow.camera; c.left = c.bottom = -60; c.right = c.top = 60; c.far = 260; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.6; scene.add(sun, sun.target);

    const ripple = tex(512, 512, (g, w, h) => { const im = g.createImageData(w, h), p = makeNoise(3); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const a = Math.sin(((y / h) * 26 + Math.sin((x / w) * 6.283 * 2) * 0.7 + Math.sin((x / w) * 6.283 * 5 + 2) * 0.22) * 6.283) * 0.5 + 0.5, v = 110 + a * 90 + p(x / 3, y / 3) * 40, k = (y * w + x) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; } g.putImageData(im, 0, 0); }, { srgb: false });
    const sand = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, bumpMap: ripple, bumpScale: 2.2 });
    const a = new THREE.Color("#c4683a"), b = new THREE.Color("#e6a063"), d = new THREE.Color("#8d4527");
    terr = new Terrain(height, (o, y, ny, x, z) => { o.copy(a).lerp(b, clamp(0.5 + nz(x / 40, z / 40) + y * 0.02, 0, 1)).lerp(d, smooth(0.93, 0.75, ny) * 0.7); }, { n: 170, step: 3.4, mat: sand, snap: 10 }); scene.add(terr.mesh);

    // کلوت‌ها
    const strat = tex(64, 256, (g, w, h) => { for (let y = 0; y < h; y += 4) { g.fillStyle = `hsl(${18 + rand(-5, 8)} ${46 + rand(-8, 10)}% ${40 + rand(-10, 14)}%)`; g.fillRect(0, y, w, 5); } speckle(g, w, h, 1500, ["#4a2413", "#e8b083"], 1, 3, 0.4); });
    const rg = new THREE.CylinderGeometry(0.62, 1, 1, 11, 7), P = rg.attributes.position, r2 = makeNoise(4); for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + r2(Math.atan2(z, x) * 1.6 + 5, y * 2.2) * 0.5 + (Math.abs((y * 7) % 1) > 0.5 ? 0.05 : -0.05); P.setXYZ(i, x * k, y, z * k); } rg.translate(0, 0.42, 0); rg.computeVertexNormals();
    rocks = new THREE.InstancedMesh(rg, new THREE.MeshStandardMaterial({ map: strat, roughness: 0.95 }), 260); rocks.castShadow = rocks.receiveShadow = true; rocks.frustumCulled = false; scene.add(rocks);
    terr.onMove = (cx, cz, half) => {
      rockList.length = 0; let k = 0; const m = new THREE.Matrix4(), e = new THREE.Euler(), C = 26;
      for (let gz = Math.floor((cz - half) / C); gz <= (cz + half) / C; gz++) for (let gx = Math.floor((cx - half) / C); gx <= (cx + half) / C; gx++) {
        const r = rngFrom((gx * 73856093) ^ (gz * 19349663)), v = r(); if (v > 0.42 || k >= 260) continue; const x = (gx + r()) * C, z = (gz + r()) * C, off = Math.abs(x - path(-z)); if (off < 17) continue;
        const big = off > 60 ? 1 : 0.45, s = (3 + r() * 9) * big, h = (6 + r() * 22) * big; m.compose(new THREE.Vector3(x, height(x, z) - 1, z), new THREE.Quaternion().setFromEuler(e.set(0, r() * 6.28, 0)), new THREE.Vector3(s, h, s * (1 + r()))); rocks.setMatrixAt(k++, m); rockList.push([x, z, s * 1.15]);
      }
      rocks.count = k; rocks.instanceMatrix.needsUpdate = true;
    };

    car = new THREE.Group(); const body = makeCar("rally", "#c9beab", { metal: 0.3, rough: 0.5, lights: 0.8 }); car.add(tilt); tilt.add(body); car.userData = body.userData; scene.add(car);
    const dk = new THREE.MeshStandardMaterial({ color: "#16130f", roughness: 0.6, metalness: 0.4 }); const rack = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 1.2), dk); rack.position.set(0, 1.92, 0.3); tilt.add(rack); for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.1, 12).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 2.6, 1.8) })); l.position.set(-0.54 + i * 0.36, 2.03, -0.33); tilt.add(l); }
    const spare = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.16, 10, 20), dk); spare.rotation.x = Math.PI / 2; spare.position.set(0, 1.3, 1.5); tilt.add(spare); const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 1.2), new THREE.MeshStandardMaterial({ color: "#d8481f" })); stripe.position.set(0, 1.2, -1.45); tilt.add(stripe);

    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group(); for (const x of [-7, 7]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 9, 8).translate(0, 3.5, 0), dk); p.position.x = x; p.castShadow = true; g.add(p); const fg = new THREE.PlaneGeometry(1.7, 3.4, 8, 4).translate(Math.sign(x) * 0.95, 6, 0), f = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: "#e4501f", side: THREE.DoubleSide, emissive: "#e4501f", emissiveIntensity: 0.35 })); f.position.x = x; f.castShadow = true; g.add(f); (g.userData.flags ??= []).push([f, fg.attributes.position.array.slice()]); const l = glow("#ff9a50", 5, 0.8); l.position.set(x, 8.3, 0); g.add(l); }
      const line = new THREE.Mesh(new THREE.BoxGeometry(14, 0.05, 0.05), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.3, 0.5) })); line.position.y = 7.8; g.add(line); scene.add(g); gates.push(g);
    }
    dust = new Particles(700, { additive: false }); scene.add(dust.obj); this.reset(G);
  },
  reset(G) {
    Object.assign(S, { z: 0, x: path(0), y: 0, yaw: 0, v: 18, vy: 0, air: 0, time: 26, score: 0, turbo: 0.5, gate: 0, steer: 0, combo: 0, hit: 0 }); S.yaw = Math.atan2(-(path(5) - path(0)), 5); gates.forEach((g, i) => place(g, i)); S.next = 0; S.engine?.stop(); S.engine = G.sfx.loop({ f: 50, vol: 0.06, cut: 380 }); G.camera.position.set(S.x, height(S.x, 0) + 5, 12);
  },
  idle(G, dt) { if (G.state === "over") { S.engine?.stop(); S.engine = null; S.v = damp(S.v, 0, 1.2, dt); } else auto(G); drive(G, dt, G.state === "over" ? 0 : 0.5); },
  auto(G) { auto(G); S.tb = S.turbo > 0.9 ? 1.5 : (S.tb || 0) - 1 / 30; },
  update(G, dt) {
    S.time -= dt; if (S.time <= 0) { G.over({ score: S.score, title: "آفتاب رفت" }); return; } G.set("time", S.time.toLocaleString("fa-IR", { maximumFractionDigits: 1, minimumFractionDigits: 1 }));
    const tb = (G.down("turbo") || S.tb > 0) && S.turbo > 0; if (tb) S.turbo = Math.max(0, S.turbo - dt * 0.35); else S.turbo = Math.min(1, S.turbo + dt * 0.03); drive(G, dt, G.axis.y < -0.4 ? -1 : 1, tb); G.set("score", S.score); G.set("turbo", S.turbo); G.set("spd", Math.round(S.v * 3.6));
    const g = gates.find((o) => o.userData.i === S.next); const u = g.userData;
    if (S.z < u.z) { const off = Math.abs(S.x - u.x); if (off < 8.5) { S.combo++; S.time += Math.max(3.4, 6.6 - S.next * 0.09); S.score += 200 + S.combo * 40; S.turbo = Math.min(1, S.turbo + 0.22); G.sfx.coin(Math.min(12, S.combo)); G.toast("+" + (200 + S.combo * 40).toLocaleString("fa-IR"), "#ffb27a"); G.flash("#ffb070", 0.25); } else { S.combo = 0; S.time -= 2; G.toast("دروازه جا ماند", "#fff"); G.sfx.tone(200, 0.3, { type: "sawtooth", to: 90 }); } S.next++; place(g, S.next + gates.length - 1); }
  },
});
function place(g, i) { const d = 90 + i * 95, x = path(d) + Math.sin(i * 2.3) * 7, z = -d; g.userData.i = i; g.userData.x = x; g.userData.z = z; g.position.set(x, height(x, z) - 0.6, z); g.rotation.y = Math.atan2(-(path(d + 4) - path(d - 4)), 8); }
function auto(G) { const g = gates.find((o) => o.userData.i === S.next); const d = -S.z + 24, tx = g && g.userData.z > S.z - 60 ? g.userData.x : path(d), tz = g && g.userData.z > S.z - 60 ? g.userData.z - 4 : -d; const want = Math.atan2(-(tx - S.x), -(tz - S.z)); G.axis.x = clamp((S.yaw - want) * 2.6, -1, 1); }
function drive(G, dt, gas, turbo) {
  const { camera } = G; S.steer = damp(S.steer, G.axis.x, 7, dt); const ground = height(S.x, S.z), onG = S.y <= ground + 0.12;
  if (onG) { const slope = (height(S.x - Math.sin(S.yaw) * 2, S.z - Math.cos(S.yaw) * 2) - ground) / 2; S.v = damp(S.v, gas < 0 ? 6 : gas === 0 ? 0 : 41 + (turbo ? 20 : 0) - slope * 26, gas < 0 ? 2.4 : 0.85, dt); }
  S.yaw -= S.steer * dt * (onG ? 1.65 : 0.5) * clamp(S.v / 14, 0, 1);
  S.x -= Math.sin(S.yaw) * S.v * dt; S.z -= Math.cos(S.yaw) * S.v * dt;
  for (const [rx, rz, rr] of rockList) { const dx = S.x - rx, dz = S.z - rz, d = Math.hypot(dx, dz), R = rr + 1.3; if (d < R) { S.x = rx + (dx / d) * R; S.z = rz + (dz / d) * R; if (S.v > 14 && S.hit <= 0) { G.shake = 1; G.sfx.boom(0.45); S.combo = 0; S.hit = 0.6; dust.burst({ x: S.x, y: S.y + 1, z: S.z }, 24, 7, 1.1, 2, [0.7, 0.42, 0.26], { alpha: 0.6, drag: 1.5 }); } S.v *= 0.9; } } S.hit -= dt;
  const g2 = height(S.x, S.z); S.vy -= 24 * dt; S.y += S.vy * dt;
  if (S.y <= g2) { if (S.air > 0.45) { G.shake = Math.min(0.8, S.air * 0.6); S.score += Math.round(S.air * 120); if (S.air > 0.8 && G.state === "play") G.toast("پرش " + S.air.toLocaleString("fa-IR", { maximumFractionDigits: 1 }) + " ثانیه", "#ffd9b0"); G.sfx.noise(0.35, { f: 300, vol: 0.35 }); dust.burst({ x: S.x, y: g2 + 0.3, z: S.z }, 34, 9, 1.2, 2.4, [0.86, 0.55, 0.34], { alpha: 0.5, drag: 2, grow: 2 }); } S.air = 0; const nv = (g2 - (S.py ?? g2)) / dt; S.vy = clamp(nv, -30, 22); S.y = g2; } else { S.air += dt; } S.py = g2; if (S.y < g2) S.y = g2; if (G.state === "play") S.score += S.v * dt * 0.5;
  const e = 1.6; n.set(height(S.x - e, S.z) - height(S.x + e, S.z), 2 * e, height(S.x, S.z - e) - height(S.x, S.z + e)).normalize(); q.setFromUnitVectors(up, n); car.quaternion.slerp(S.air > 0.1 ? new THREE.Quaternion().setFromUnitVectors(up, up) : q, 1 - Math.exp(-9 * dt)); car.position.set(S.x, S.y, S.z); tilt.rotation.set(S.air > 0.1 ? clamp(S.vy * 0.012, -0.25, 0.3) : 0, S.yaw - S.steer * 0.12, S.steer * 0.07, "YXZ");
  car.userData.wheels.forEach((w, i) => { w.children.forEach((k) => (k.rotation.x -= (S.v * dt) / 0.52)); if (i < 2) w.rotation.y = -S.steer * 0.45; });
  if (S.air < 0.1 && S.v > 8) for (let i = 0; i < 3; i++) { const sx = i % 2 ? 0.9 : -0.9, bx = S.x + Math.sin(S.yaw) * 2 + Math.cos(S.yaw) * sx, bz = S.z + Math.cos(S.yaw) * 2 - Math.sin(S.yaw) * sx; dust.emit(bx, S.y + 0.35, bz, rand(-1.8, 1.8), rand(1.4, 4.5), rand(-1.8, 1.8), rand(0.9, 1.9), rand(1, 2), [0.84, rand(0.5, 0.56), 0.34], { alpha: 0.32, grow: 2.8, drag: 0.7 }); }
  if (turbo) for (const s of [-0.5, 0.5]) dust.emit(S.x + Math.sin(S.yaw) * 2.4 + Math.cos(S.yaw) * s, S.y + 0.7, S.z + Math.cos(S.yaw) * 2.4 - Math.sin(S.yaw) * s, 0, 0.5, 0, 0.2, 0.9, [3, 1.2, 0.3]);
  terr.update(S.x - Math.sin(S.yaw) * 130, S.z - Math.cos(S.yaw) * 130); dust.update(dt); sun.position.set(S.x, S.y, S.z).addScaledVector(SUN, 130); sun.target.position.set(S.x - Math.sin(S.yaw) * 18, S.y, S.z - Math.cos(S.yaw) * 18);
  const t = performance.now() * 0.004; for (const g of gates) for (const [f, o] of g.userData.flags) { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(o[i * 3] * 2 + t * 2) * 0.25 * Math.abs(o[i * 3])); p.needsUpdate = true; }
  S.cy = damp(S.cy ?? S.yaw, S.yaw, 3.6, dt); const back = 9.2 + S.v * 0.055, cx = S.x + Math.sin(S.cy) * back, cz = S.z + Math.cos(S.cy) * back, cyy = Math.max(S.y + 3.3, height(cx, cz) + 1.6); camera.position.x = cx; camera.position.z = cz; camera.position.y = damp(camera.position.y, cyy, 5, dt); camera.lookAt(S.x - Math.sin(S.yaw) * 6, S.y + 1.5, S.z - Math.cos(S.yaw) * 6); camera.rotation.z += S.steer * 0.02; camera.fov = damp(camera.fov, camera.baseFov + (turbo ? 16 : S.v * 0.12), 4, dt); camera.updateProjectionMatrix(); S.engine?.set({ f: 38 + S.v * 1.7, cut: 260 + S.v * 10 });
  void rnd; void arrow;
}
