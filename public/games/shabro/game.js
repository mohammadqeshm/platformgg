import { THREE, boot, bend, BEND, rand, rnd, pick, clamp, damp, tex, speckle, makeSky, makeNoise, envFrom, lightBox, softTex, glow, Particles } from "../_kit/kit.js";
import { makeCar } from "../_kit/cars.js";

const LANES = [-5.7, -1.9, 1.9, 5.7], HALF = 7.9, FAR = 420;
let car, traffic = [], road, lamps, pools, city = [], rail, rain, sparks, sky, skyline, lampLights = [], head;
let S = {};

boot({
  id: "shabro", title: "شب‌رو", accent: "#f2d21b", fov: 62, far: 1600, exposure: 1.1, bloom: { strength: 0.55, radius: 0.6, threshold: 0.95 },
  intro: "اتوبان خیس، دو صبح. از لای ماشین‌ها رد شو؛ هرچه نزدیک‌تر، نیترو بیشتر.",
  help: [["← →", "فرمان"], ["Space", "نیترو"], ["↓", "ترمز"]], helpTouch: ["نیمهٔ چپ صفحه: فرمان", "دکمه: نیترو"],
  stick: true, buttons: [{ id: "nitro", label: "نیترو", keys: ["Space", "ShiftLeft"] }],
  hud: [{ id: "score", label: "امتیاز" }, { id: "spd", label: "سرعت" }, { id: "nitro", label: "نیترو", bar: true, color: "#f2d21b" }, { id: "hp", label: "بدنه", bar: true, color: "#ff5a3c" }],
  init(G) {
    const { scene } = G;
    scene.fog = new THREE.FogExp2("#141a24", 0.0052);
    sky = makeSky({ top: "#04060c", mid: "#1b2230", bot: "#2b2a26", stars: 0.6 }); scene.add(sky);
    scene.environment = envFrom(G.renderer, (s) => { s.background = new THREE.Color("#05070b"); for (let i = 0; i < 6; i++) lightBox(s, new THREE.Color(9, 7, 3), 0.6, 0.2, 3, i % 2 ? 5 : -5, 5, -10 + i * 4); lightBox(s, new THREE.Color(0.5, 0.7, 1.3), 24, 5, 0.3, 0, 3, -13); });
    scene.environmentIntensity = 0.9;
    scene.add(new THREE.HemisphereLight("#53627e", "#1b1710", 0.9));

    // آسفالت خیس
    const map = tex(512, 1024, (g, w, h) => {
      g.fillStyle = "#1a1c20"; g.fillRect(0, 0, w, h); speckle(g, w, h, 16000, ["#000", "#3b4048", "#5a5f66"], 1, 3, 0.5);
      for (let i = 0; i < 5; i++) { g.fillStyle = "#0c0d1040"; const x = rand(40, w - 40); g.fillRect(x, 0, rand(8, 22), h); }
      const u = w / 16.6, cx = w / 2;
      g.fillStyle = "#e6e7e2"; for (const x of [-3.8, 0, 3.8]) for (let k = 0; k < 2; k++) g.fillRect(cx + x * u - 2.4, k * h * 0.5 + 40, 5, h * 0.22);
      g.fillStyle = "#e9c21a"; g.fillRect(cx - 7.6 * u - 3, 0, 6, h); g.fillRect(cx + 7.6 * u - 3, 0, 6, h);
    }, { ry: FAR / 24 });
    const rough = tex(256, 512, (g, w, h) => { g.fillStyle = "#8a8a8a"; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { const x = rnd() * w, y = rnd() * h, r = rand(14, 60), k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, "#2a2a2ad0"); k.addColorStop(1, "#2a2a2a00"); g.fillStyle = k; g.fillRect(0, 0, w, h); } }, { ry: FAR / 40, srgb: false });
    const geo = new THREE.PlaneGeometry(16.6, FAR, 2, 110).rotateX(-Math.PI / 2); geo.translate(0, 0, -FAR / 2 + 20);
    road = new THREE.Mesh(geo, bend(new THREE.MeshStandardMaterial({ map, roughnessMap: rough, roughness: 0.72, metalness: 0.15 }))); road.frustumCulled = false; scene.add(road);
    const side = new THREE.Mesh(new THREE.PlaneGeometry(340, FAR, 2, 110).rotateX(-Math.PI / 2).translate(0, -0.4, -FAR / 2 + 20), bend(new THREE.MeshStandardMaterial({ color: "#0e1013", roughness: 0.9 }))); side.frustumCulled = false; scene.add(side);

    // گاردریل با نوار نور
    rail = new THREE.Group(); scene.add(rail);
    for (const x of [-1, 1]) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.75, FAR, 1, 1, 110).translate(x * (HALF + 0.55), 0.36, -FAR / 2 + 20), bend(new THREE.MeshStandardMaterial({ color: "#6d7076", metalness: 0.6, roughness: 0.4 })));
      const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, FAR, 1, 1, 110).translate(x * (HALF + 0.38), 0.66, -FAR / 2 + 20), bend(new THREE.MeshBasicMaterial({ color: x < 0 ? new THREE.Color(2.4, 1.6, 0.25) : new THREE.Color(1.7, 0.2, 0.12) })));
      b.frustumCulled = l.frustumCulled = false; rail.add(b, l);
    }

    // چراغ‌های اتوبان
    const N = 24, gap = 34; const pole = THREE.mergeGeometries([new THREE.CylinderGeometry(0.09, 0.14, 9, 8).translate(0, 4.5, 0), new THREE.BoxGeometry(3.2, 0.12, 0.14).translate(-1.6, 9, 0)]);
    lamps = new THREE.InstancedMesh(pole, bend(new THREE.MeshStandardMaterial({ color: "#4b4f55", metalness: 0.7, roughness: 0.4 })), N);
    const bulbs = new THREE.InstancedMesh(new THREE.BoxGeometry(1.1, 0.1, 0.4).translate(-2.9, 8.93, 0), bend(new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 6.4, 2.2) })), N);
    pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(13, 24, 1, 6).rotateX(-Math.PI / 2).translate(-4.6, 0.03, 0), bend(new THREE.MeshBasicMaterial({ map: softTex(), color: "#c08a2a", transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false })), N);
    lamps.frustumCulled = bulbs.frustumCulled = pools.frustumCulled = false; lamps.userData = { N, gap, bulbs }; scene.add(lamps, bulbs, pools);
    for (let i = 0; i < 2; i++) { const l = new THREE.PointLight("#ffc65c", 160, 34, 1.7); lampLights.push(l); scene.add(l); }

    // شهر
    const win = tex(256, 256, (g, w, h) => { g.fillStyle = "#000"; g.fillRect(0, 0, w, h); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (rnd() < 0.34) { g.fillStyle = pick(["#ffdf9a", "#ffd070", "#cfe2ff", "#ffb35c", "#8a7a58"]); g.globalAlpha = rand(0.3, 1); g.fillRect(x * 16 + 3, y * 16 + 4, 10, 8); } });
    const cm = bend(new THREE.MeshStandardMaterial({ color: "#171a20", emissive: "#fff", emissiveMap: win, emissiveIntensity: 0.95, roughness: 0.7 }));
    for (let c = 0; c < 2; c++) {
      const gs = []; for (let i = 0; i < 44; i++) {
        const w = rand(9, 20), d = rand(9, 20), h = rand(10, 34) + (rnd() < 0.2 ? rand(20, 50) : 0), s = i % 2 ? 1 : -1, b = new THREE.BoxGeometry(w, h, d); const uv = b.attributes.uv, o = Math.floor(rnd() * 16) / 16;
        for (let k = 0; k < uv.count; k++) { const top = k >= 8 && k < 16; uv.setXY(k, top ? 0.001 : uv.getX(k) * Math.round(w / 1.8) / 16 + o, top ? 0.001 : uv.getY(k) * Math.round(h / 2.2) / 16 + o); }
        b.translate(s * (HALF + rand(18, 78) + w / 2), h / 2 - 3, -(i / 44) * 300 + rand(-5, 5)); gs.push(b);
      }
      const m = new THREE.Mesh(THREE.mergeGeometries(gs), cm); m.frustumCulled = false; m.position.z = 20 - c * 300; city.push(m); scene.add(m);
    }

    // البرز و برج
    skyline = new THREE.Group(); scene.add(skyline);
    const nz = makeNoise(5), mg = new THREE.PlaneGeometry(2600, 330, 220, 14), P = mg.attributes.position, cl = new Float32Array(P.count * 3), cc = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), k = (P.getY(i) + 165) / 330, r = 120 + Math.abs(nz.fbm(x / 420, 3, 5)) * 420 + nz(x / 40, 9) * 24; P.setY(i, k * r - 10); const snow = clamp((k * r - 130 + nz(x / 18, k * 9) * 60) / 60, 0, 1); cc.set("#131a26").lerp(new THREE.Color("#5d7190"), snow * 0.8); cl.set([cc.r, cc.g, cc.b], i * 3); }
    mg.setAttribute("color", new THREE.BufferAttribute(cl, 3)); const mt = new THREE.Mesh(mg, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); mt.scale.set(1.5, 1.35, 1); mt.position.set(0, 0, -1250); skyline.add(mt);
    const dk = new THREE.MeshBasicMaterial({ color: "#222a36", fog: false }), tw = new THREE.Group();
    tw.add(new THREE.Mesh(new THREE.CylinderGeometry(4, 9, 170, 12).translate(0, 85, 0), dk), new THREE.Mesh(new THREE.CylinderGeometry(17, 7, 26, 16).translate(0, 176, 0), dk), new THREE.Mesh(new THREE.CylinderGeometry(0.8, 3, 70, 8).translate(0, 222, 0), dk));
    const band = new THREE.Mesh(new THREE.CylinderGeometry(17.4, 15, 5, 16, 1, true).translate(0, 180, 0), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, 1.3, 0.6), fog: false })); tw.add(band);
    const beacon = glow("#ff3020", 34); beacon.position.y = 256; tw.add(beacon); tw.userData.beacon = beacon; tw.scale.setScalar(0.95); tw.position.set(-170, -6, -900); skyline.add(tw); skyline.userData.tw = tw;

    car = makeCar("sport", "#3a3f4a", { fix: bend, metal: 0.6, rough: 0.26, lights: 0.75 }); scene.add(car);
    const ug = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 7).rotateX(-Math.PI / 2).translate(0, 0.05, 0), new THREE.MeshBasicMaterial({ map: softTex(), color: "#ff2a12", transparent: true, opacity: 0.12, blending: THREE.AdditiveBlending, depthWrite: false })); ug.position.z = 3; car.add(ug);
    head = new THREE.SpotLight("#f3ecd8", 420, 110, 0.4, 0.8, 1.4); head.position.set(0, 1, -2); head.target.position.set(0, 0, -30); car.add(head, head.target);
    const key = new THREE.PointLight("#ffd9a0", 26, 9, 1.6); key.position.set(-2.6, 3.4, 4.2); car.add(key); const back = new THREE.PointLight("#ff3a20", 3, 7, 1.8); back.position.set(0, 0.9, 3.2); car.add(back);
    for (const x of [-0.5, 0.5]) { const f = glow("#7fb2ff", 1); f.position.set(x, 0.42, 2.7); f.visible = false; car.add(f); (car.userData.fl ??= []).push(f); }

    const colors = ["#d9d6cc", "#8c1f1a", "#c9a227", "#3a5a7a", "#e8e8e6", "#4a4d52", "#1f4a3c"];
    for (let i = 0; i < 15; i++) { const k = i < 8 ? "sedan" : i < 12 ? "van" : "truck", c = makeCar(k, pick(colors), { fix: bend, lights: 0.9 }); c.position.z = 999; scene.add(c); traffic.push(c); }

    const R = 700, rp = new Float32Array(R * 6); for (let i = 0; i < R; i++) { const x = rand(-26, 26), y = rand(0, 18), z = rand(-60, 10); rp.set([x, y, z, x + 0.03, y + 0.55, z - 0.5], i * 6); }
    const rg = new THREE.BufferGeometry(); rg.setAttribute("position", new THREE.BufferAttribute(rp, 3)); rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: "#9fb4d4", transparent: true, opacity: 0.2 })); rain.frustumCulled = false; scene.add(rain);
    sparks = new Particles(500); scene.add(sparks.obj);
    G.camera.position.set(0, 3.1, 8.2);
    this.reset(G);
  },
  reset(G) {
    Object.assign(S, { x: 0, vx: 0, v: 30, base: 46, dist: 0, score: 0, hp: 3, nitro: 0.4, inv: 0, combo: 0, comboT: 0, curve: 0, cT: 0, hill: 0, hT: 0, next: 0, on: false, bx: 0 });
    traffic.forEach((c) => { c.position.z = 999; c.userData.live = false; }); for (let i = 0; i < 7; i++) spawn(-70 - i * 38);
    S.engine?.stop(); S.wind?.stop(); S.engine = G.sfx.loop({ f: 60, vol: 0.05, cut: 420 }); S.wind = G.sfx.loop({ noise: true, vol: 0.05, cut: 900 }); G.set("hp", 1);
  },
  idle(G, dt) { S.v = damp(S.v, 34, 1, dt); if (G.state === "over") { S.engine?.stop(); S.wind?.stop(); S.engine = S.wind = null; S.v = damp(S.v, 0, 2, dt); } world(G, dt); },
  auto(G) {
    const near = LANES.map((l) => { let d = 200; for (const c of traffic) if (c.userData.live && c.position.z < 7 && Math.abs(c.userData.x - l) < 2.4) d = Math.min(d, -c.position.z); return d - Math.abs(l - S.x) * 5; });
    S.aim ??= 0; const best = near.indexOf(Math.max(...near)); if (near[S.aim] < near[best] - 24) S.aim = best; G.axis.x = clamp((LANES[S.aim] - S.x) * 0.55, -1, 1); if (S.nitro > 0.75) S.boostD = 2.6; S.boostD = (S.boostD || 0) - 1 / 30;
  },
  update(G, dt) {
    const boost = (G.down("nitro") || S.boostD > 0) && S.nitro > 0; S.on = boost;
    S.base = Math.min(80, S.base + dt * 0.42);
    const target = (G.axis.y < -0.5 ? S.base * 0.55 : S.base) + (boost ? 34 : 0);
    S.v = damp(S.v, target, boost ? 2.4 : 1.3, dt); if (boost) S.nitro = Math.max(0, S.nitro - dt * 0.28); else S.nitro = Math.min(1, S.nitro + dt * 0.02);
    S.vx = damp(S.vx, G.axis.x * (13 + S.v * 0.07), 7, dt); S.x += (S.vx - S.curve * 5200 * dt * 0) * dt - S.curve * S.v * S.v * 2.2 * dt;
    if (Math.abs(S.x) > HALF - 1.1) { S.x = clamp(S.x, -HALF + 1.1, HALF - 1.1); if (Math.abs(S.vx) > 5) { for (let i = 0; i < 6; i++) sparks.emit(S.x + Math.sign(S.x), 0.6, rand(-2, 2), -Math.sign(S.x) * rand(0, 4), rand(1, 5), S.v * 0.6, 0.4, 0.16, [3, 1.8, 0.6], { gravity: 14 }); G.shake = Math.max(G.shake, 0.12); S.v *= 0.985; } S.vx *= 0.4; }
    S.inv -= dt; S.comboT -= dt; if (S.comboT < 0) S.combo = 0;
    S.score += S.v * dt * (1 + S.combo * 0.15) * (boost ? 1.6 : 1);
    if (S.dist > S.next) { spawn(-rand(300, 340)); S.next = S.dist + Math.max(17, 42 - G.time * 0.16); }
    for (const c of traffic) {
      const u = c.userData; if (!u.live) continue; const pz = c.position.z; c.position.z += (S.v - u.v) * dt;
      if (rnd() < dt * 0.05 && c.position.z < -50 && u.len < 6) u.tx = clamp(u.tx + pick([-3.8, 3.8]), -5.7, 5.7); u.x = damp(u.x, u.tx, 1.4, dt); c.rotation.y = (u.x - u.tx) * 0.05;
      const dx = Math.abs(u.x - S.x), reach = u.len / 2 + 2.1;
      if (S.inv <= 0 && dx < (u.w + 1.75) / 2 && Math.abs(c.position.z) < reach) {
        S.hp--; S.inv = 1.8; S.combo = 0; S.v *= 0.35; u.v = Math.min(60, S.v + 34); u.tx = u.x + Math.sign(u.x - S.x || 1) * 1.5; G.shake = 1.3; G.flash("#ff3b1f", 0.7); G.sfx.boom(0.6); G.sfx.noise(0.4, { f: 2600, vol: 0.25 });
        sparks.burst({ x: (S.x + u.x) / 2, y: 0.9, z: c.position.z > 0 ? 1.8 : -1.8 }, 60, 13, 0.8, 0.22, [4, 2, 0.7], { gravity: 12 }); G.set("hp", S.hp / 3); if (S.hp <= 0) { G.over({ score: S.score, title: "لهِ له!" }); return; }
      } else if (pz <= 0 && c.position.z > 0 && dx < 3.1 && S.inv <= 0) { S.combo++; S.comboT = 3; S.nitro = Math.min(1, S.nitro + 0.13); S.score += 60 * S.combo; G.sfx.coin(S.combo); G.sfx.noise(0.25, { f: 700, to: 2400, vol: 0.2 }); if (S.combo > 1) G.toast(S.combo.toLocaleString("fa-IR") + "× از بیخ گوش!", "#f2d21b"); }
      if (c.position.z > 30) u.live = false;
    }
    G.set("score", S.score); G.set("spd", Math.round(S.v * 3.6)); G.set("nitro", S.nitro); world(G, dt);
  },
});

function spawn(z) {
  const c = traffic.filter((t) => !t.userData.live); if (!c.length) return; const o = pick(c), lane = pick(LANES), u = o.userData;
  if (traffic.some((t) => t.userData.live && Math.abs(t.userData.x - lane) < 2 && Math.abs(t.position.z - z) < 16)) return;
  const row = traffic.filter((t) => t.userData.live && Math.abs(t.position.z - z) < 15).length; if (row >= 2) return;
  u.live = true; u.x = u.tx = lane; u.v = rand(19, 27); o.position.set(lane, 0, z);
}
const M = new THREE.Matrix4(), Qn = new THREE.Quaternion(), flip = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI), V = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
function world(G, dt) {
  const { camera } = G; S.dist += S.v * dt;
  if (rnd() < dt * 0.25) S.cT = rand(-1, 1) * 0.00032; if (rnd() < dt * 0.2) S.hT = rand(-1.6, 0.8) * 0.00012;
  S.curve = damp(S.curve, S.cT, 0.5, dt); S.hill = damp(S.hill, S.hT, 0.5, dt); BEND.value.set(S.curve, S.hill); S.bx += S.curve * S.v * dt * 160; skyline.position.x = -S.bx % 400;
  road.material.map.offset.y = (S.dist / 24) % 1; road.material.roughnessMap.offset.y = (S.dist / 40) % 1;
  const { N, gap, bulbs } = lamps.userData, off = S.dist % (gap * 2);
  for (let i = 0; i < N; i++) { const r = i % 2, z = 28 - Math.floor(i / 2) * gap * 1 - r * gap * 0.5 + (S.dist % gap) - 0; V.set(r ? HALF + 1.2 : -HALF - 1.2, 0, z); M.compose(V, r ? Qn.identity() : flip, one); lamps.setMatrixAt(i, M); bulbs.setMatrixAt(i, M); pools.setMatrixAt(i, M); }
  lamps.instanceMatrix.needsUpdate = bulbs.instanceMatrix.needsUpdate = pools.instanceMatrix.needsUpdate = true; void off;
  lampLights[0].position.set(-6, 7.5, ((S.dist % gap) + gap) % gap - 12); lampLights[1].position.set(6, 7.5, ((S.dist + gap / 2) % gap) - 12);
  for (const m of city) { m.position.z += S.v * dt; if (m.position.z > 330) m.position.z -= 600; }
  car.position.x = S.x; car.rotation.set(S.on ? -0.018 : 0, -S.vx * 0.013, -S.vx * 0.0045); car.position.y = Math.sin(S.dist * 0.7) * 0.012; car.visible = S.inv <= 0 || Math.floor(S.inv * 12) % 2 === 0;
  car.userData.wheels.forEach((w, i) => { w.children.forEach((k) => (k.rotation.x -= (S.v * dt) / 0.36)); if (i < 2) w.rotation.y = -S.vx * 0.03; });
  car.userData.fl.forEach((f) => { f.visible = S.on; f.scale.setScalar(rand(0.8, 1.5)); });
  if (S.on) for (const x of [-0.5, 0.5]) sparks.emit(S.x + x, 0.42, 2.8, rand(-0.4, 0.4), rand(-0.1, 0.5), S.v * 0.7, 0.24, 0.5, [0.5, 1, 2.6]);
  for (let i = 0; i < 2; i++) sparks.emit(S.x + (i ? 0.85 : -0.85), 0.1, 2.2, rand(-1, 1), rand(0.6, 2), S.v * 0.45, 0.45, 0.55, [0.3, 0.32, 0.36], { grow: 2.5, alpha: 0.13 });
  for (const c of traffic) { if (!c.userData.live) { c.visible = false; continue; } c.visible = true; c.position.x = c.userData.x; c.userData.wheels.forEach((w) => (w.children[1].rotation.x -= c.userData.v * dt * 2)); }
  rain.position.z = (rain.position.z + (S.v * 0.6 + 8) * dt) % 10; rain.position.y = -((performance.now() * 0.02) % 6);
  skyline.userData.tw.userData.beacon.material.opacity = 0.5 + 0.5 * Math.sin(performance.now() * 0.004);
  const k = (S.v - 30) / 80; camera.position.x = damp(camera.position.x, S.x * 0.82, 6, dt); camera.position.z = damp(camera.position.z, 7.2 + k * 1.3, 3, dt); camera.position.y = 2.85; camera.fov = damp(camera.fov, camera.baseFov + (S.on ? 20 : k * 8), 4, dt); camera.updateProjectionMatrix();
  camera.lookAt(S.x * 0.9, 1.15, -14); camera.rotation.z -= S.vx * 0.0035; if (S.on) G.shake = Math.max(G.shake, 0.05);
  S.engine?.set({ f: 42 + S.v * 1.5, cut: 300 + S.v * 9, vol: 0.05 }); S.wind?.set({ vol: 0.02 + k * 0.08 }); sparks.update(dt);
}
