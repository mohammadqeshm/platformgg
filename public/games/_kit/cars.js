// ماشین‌های رویه‌ای: از نیم‌رخ دوبعدی اکسترود می‌شوند.
import { THREE } from "./kit.js";

const wheelG = new THREE.CylinderGeometry(0.36, 0.36, 0.26, 20).rotateZ(Math.PI / 2);
const rimG = new THREE.CylinderGeometry(0.21, 0.21, 0.28, 8).rotateZ(Math.PI / 2);

function extrude(points, width, holes = [], bevel = 0.07) {
  const s = new THREE.Shape(); s.moveTo(...points[0]);
  for (const p of points.slice(1)) { if (p.length === 4) s.quadraticCurveTo(...p); else if (p.length === 3) s.absarc(p[0], p[1], p[2], 0, Math.PI, false); else s.lineTo(...p); }
  const g = new THREE.ExtrudeGeometry(s, { depth: width - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -(width - bevel * 2) / 2); g.rotateY(Math.PI / 2); return g;
}

export const SHAPES = {
  sport: {
    w: 1.94, body: [[2.2, 0.3], [1.35 + 0.44, 0.27], [1.35, 0.3, 0.44], [-1.35 + 0.44, 0.27], [-1.35, 0.3, 0.44], [-2.15, 0.32], [-2.3, 0.45, -2.26, 0.78], [-2.2, 0.98, -1.75, 1.0], [0, 1.0, 0.75, 0.93], [1.8, 0.84, 2.2, 0.6], [2.32, 0.46, 2.2, 0.3]],
    cab: [[-1.72, 0.96], [-1.1, 1.36, -0.45, 1.38], [0.2, 1.38, 1.0, 0.92]], cw: 1.52, axles: [1.35, -1.35], h: 1.38, tail: [2.28, 0.78], head: [-2.12, 0.66],
  },
  sedan: { // نیم‌رخ جعبه‌ای و خاطره‌انگیز
    w: 1.72, body: [[2.1, 0.34], [1.3 + 0.42, 0.3], [1.3, 0.32, 0.42], [-1.25 + 0.42, 0.3], [-1.25, 0.32, 0.42], [-2.1, 0.34], [-2.14, 0.9], [-1.4, 0.98], [0.75, 0.98], [2.05, 0.88], [2.14, 0.6]],
    cab: [[-1.35, 0.96], [-0.95, 1.46], [0.25, 1.48], [0.8, 0.96]], cw: 1.44, axles: [1.3, -1.25], h: 1.48, tail: [2.14, 0.76], head: [-2.13, 0.72],
  },
  van: {
    w: 1.9, body: [[2.3, 0.36], [1.5 + 0.44, 0.32], [1.5, 0.34, 0.44], [-1.5 + 0.44, 0.32], [-1.5, 0.34, 0.44], [-2.35, 0.36], [-2.38, 2.05], [-2.1, 2.2], [0.9, 2.2], [1.5, 1.25], [2.3, 1.1]],
    cab: [[0.75, 1.3], [0.55, 2.05], [0.92, 2.1], [1.42, 1.28]], cw: 1.86, axles: [1.5, -1.5], h: 2.2, tail: [2.38, 0.95], head: [-2.32, 0.8],
  },
  truck: {
    w: 2.4, body: [[4.0, 0.5], [2.9 + 0.5, 0.45], [2.9, 0.45, 0.5], [-2.4 + 0.5, 0.45], [-2.4, 0.45, 0.5], [-4.1, 0.5], [-4.1, 3.3], [2.0, 3.3], [2.05, 1.1], [2.3, 1.1], [2.3, 2.7], [3.6, 2.6], [4.0, 1.4]],
    cab: [[3.3, 1.6], [3.3, 2.4], [3.7, 2.4], [4.02, 1.6]], cw: 2.3, axles: [2.9, -2.4], h: 3.3, tail: [4.18, 0.9], head: [-4.05, 0.85], long: true,
  },
  rally: {
    w: 1.95, body: [[2.2, 0.62], [1.45 + 0.6, 0.55], [1.45, 0.45, 0.6], [-1.45 + 0.6, 0.55], [-1.45, 0.45, 0.6], [-2.2, 0.62], [-2.25, 1.12], [-0.95, 1.14], [-0.9, 1.14], [0.95, 1.12], [2.0, 1.02], [2.28, 0.85]],
    cab: [[-0.95, 1.1], [-0.85, 1.78], [0.25, 1.8], [0.95, 1.1]], cw: 1.6, axles: [1.45, -1.45], h: 1.82, tail: [2.28, 0.95], head: [-2.22, 0.92], big: 1.45,
  },
};
const cache = {};

/** ماشین رو به -Z؛ مبدأ روی زمین و وسط ماشین. */
export function makeCar(kind, color, { fix = (m) => m, lights = 1, metal = 0.55, rough = 0.32 } = {}) {
  const S = SHAPES[kind], g = new THREE.Group();
  const geo = (cache[kind] ??= { body: extrude(S.body, S.w), cab: extrude(S.cab, S.cw, [], 0.05), roof: new THREE.BoxGeometry(S.cw * 0.9, 0.05, 0.95) });
  const paint = fix(new THREE.MeshStandardMaterial({ color, metalness: metal, roughness: rough }));
  const glass = fix(new THREE.MeshStandardMaterial({ color: "#07090c", metalness: 0.9, roughness: 0.08 }));
  const dark = fix(new THREE.MeshStandardMaterial({ color: "#0c0c0e", roughness: 0.8 }));
  const rim = fix(new THREE.MeshStandardMaterial({ color: "#a9adb4", metalness: 0.9, roughness: 0.25 }));
  const red = fix(new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4 * lights, 0.12, 0.08) }));
  const white = fix(new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6 * lights, 2.5 * lights, 2.2 * lights) }));
  const body = new THREE.Mesh(geo.body, paint); body.castShadow = true; g.add(body);
  const cab = new THREE.Mesh(geo.cab, glass); cab.castShadow = true; g.add(cab);
  if (!S.long && kind !== "van") { const r = new THREE.Mesh(geo.roof, paint); r.position.set(0, S.h + 0.03, kind === "sport" ? 0.42 : kind === "rally" ? 0.3 : 0.35); g.add(r); }
  const wheels = [], bigK = S.big || (S.long ? 1.35 : 1);
  for (const z of S.axles) for (const x of [-1, 1]) {
    const w = new THREE.Group(); w.add(new THREE.Mesh(wheelG, dark), new THREE.Mesh(rimG, rim)); w.scale.setScalar(bigK); w.position.set(x * (S.w / 2 - 0.12 + (S.big ? 0.1 : 0)), 0.36 * bigK, -z); g.add(w); wheels.push(w);
  }
  const [tz, ty] = S.tail;
  if (kind === "sport") { const t = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.07, 0.06), red); t.position.set(0, ty + 0.06, tz + 0.02); g.add(t); const sp = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.05, 0.34), dark); sp.position.set(0, 1.14, 2.0); g.add(sp); const d = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.22, 0.12), dark); d.position.set(0, 0.42, 2.2); g.add(d); const pl = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.13, 0.03), fix(new THREE.MeshStandardMaterial({ color: "#d9d9d2", roughness: 0.5 }))); pl.position.set(0, 0.62, 2.3); g.add(pl); for (const x of [-0.62, 0.62]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 14).rotateX(Math.PI / 2), rim); e.position.set(x, 0.36, 2.3); g.add(e); } }
  for (const x of [-1, 1]) {
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.06), red); t.position.set(x * (S.w / 2 - 0.3), ty, tz + 0.02); g.add(t);
    const h = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.14, 0.06), white); h.position.set(x * (S.w / 2 - 0.32), S.head[1], S.head[0] - 0.06); g.add(h);
  }
  g.userData = { wheels, paint, red, len: S.long ? 8.2 : 4.5, w: S.w };
  return g;
}
