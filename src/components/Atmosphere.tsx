"use client";

import { useEffect, useRef } from "react";
import type { Atmos } from "@/lib/themes";
import { useUI } from "@/lib/ui";

type P = { x: number; y: number; z: number; a: number; s: number };
const COUNT: Record<Atmos, number> = { still: 0, embers: 46, fog: 7, pollen: 34, streaks: 26, stars: 130, tiles: 13, sand: 60, snow: 90 };

/** هوای هر دسته: یک بوم سبک دوبعدی پشت محتوا. هنگام بازی، تب پنهان یا کم‌تحرکی خاموش است. */
export function Atmosphere() {
  const ref = useRef<HTMLCanvasElement>(null);
  const atmos = useUI((s) => s.theme.atmos);
  const accent = useUI((s) => s.theme.accent);
  const paused = useUI((s) => !!s.play);

  useEffect(() => {
    const cv = ref.current;
    const g = cv?.getContext("2d");
    if (!cv || !g) return;
    let w = 0, h = 0, raf = 0, last = 0, t = 0;
    const small = innerWidth < 768;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const R = Math.random;
    const ps: P[] = Array.from({ length: Math.round(COUNT[atmos] * (small ? 0.5 : 1)) }, () => ({ x: R(), y: R(), z: 0.25 + R() * 0.75, a: R() * 6.28, s: R() }));
    // مه نرم است؛ با یک‌هشتم وضوح و یک تصویر آماده کشیده می‌شود تا روی گوشی ضعیف هم سبک بماند
    const k8 = atmos === "fog" ? 8 : 1;
    const puff = document.createElement("canvas");
    puff.width = puff.height = 64;
    const pg = puff.getContext("2d");
    if (pg) {
      const k = pg.createRadialGradient(32, 32, 0, 32, 32, 32);
      k.addColorStop(0, "rgba(150,172,160,0.05)"); k.addColorStop(1, "rgba(150,172,160,0)");
      pg.fillStyle = k; pg.fillRect(0, 0, 64, 64);
    }
    const size = () => { w = cv.width = Math.ceil(innerWidth / k8); h = cv.height = Math.ceil(innerHeight / k8); };
    size();
    g.clearRect(0, 0, w, h);
    if (atmos === "still" || paused) return;

    const draw = (dt: number) => {
      t += dt;
      g.clearRect(0, 0, w, h);
      g.fillStyle = g.strokeStyle = accent;
      for (const p of ps) {
        switch (atmos) {
          case "embers": {
            p.y -= dt * (0.05 + p.z * 0.11); p.x += Math.sin(t * 1.4 + p.a) * dt * 0.02;
            if (p.y < -0.05) { p.y = 1.05; p.x = R(); }
            g.globalAlpha = (0.25 + p.z * 0.6) * (0.6 + 0.4 * Math.sin(t * 7 + p.a)) * Math.min(1, p.y * 1.6);
            const r = 0.8 + p.z * 1.9; g.beginPath(); g.ellipse(p.x * w, p.y * h, r * 0.7, r * 1.5, 0, 0, 7); g.fill(); break;
          }
          case "fog": {
            p.x += dt * (0.008 + p.z * 0.012); if (p.x > 1.45) p.x = -0.45;
            const r = (0.3 + p.z * 0.35) * Math.max(w, 700 / k8);
            g.globalAlpha = 1; g.drawImage(puff, p.x * w - r, (0.45 + p.y * 0.6) * h - r, r * 2, r * 2); break;
          }
          case "pollen": {
            p.x += Math.sin(t * 0.4 + p.a) * dt * 0.018; p.y += Math.cos(t * 0.33 + p.a * 2) * dt * 0.014 - dt * 0.004; if (p.y < -0.03) p.y = 1.03;
            g.globalAlpha = 0.5 * Math.max(0, Math.sin(t * 0.9 + p.a)) * p.z + 0.05; const r = 1.2 + p.z * 2;
            g.beginPath(); g.arc(p.x * w, p.y * h, r, 0, 7); g.fill(); g.globalAlpha *= 0.18; g.beginPath(); g.arc(p.x * w, p.y * h, r * 4, 0, 7); g.fill(); break;
          }
          case "streaks": {
            p.x += dt * (0.5 + p.z * 1.5); if (p.x > 1.3) { p.x = -0.35 - R() * 0.5; p.y = R(); }
            const l = 60 + p.z * 240, x = p.x * w, y = p.y * h, k = g.createLinearGradient(x - l, 0, x, 0); k.addColorStop(0, "transparent"); k.addColorStop(1, accent);
            g.globalAlpha = 0.05 + p.z * 0.17; g.fillStyle = k; g.fillRect(x - l, y, l, 1 + p.z); break;
          }
          case "stars": {
            p.x -= dt * 0.004 * p.z; if (p.x < 0) p.x = 1;
            g.fillStyle = p.s > 0.86 ? accent : "#dfe9ff"; g.globalAlpha = (0.16 + p.z * 0.6) * (0.65 + 0.35 * Math.sin(t * (0.6 + p.s * 2) + p.a)); const r = p.z * 1.5; g.fillRect(p.x * w, p.y * h, r, r); break;
          }
          case "tiles": {
            p.y -= dt * 0.012 * p.z; p.a += dt * 0.09 * (p.s - 0.5); if (p.y < -0.15) { p.y = 1.15; p.x = R(); }
            g.globalAlpha = 0.07 + p.z * 0.07; g.lineWidth = 1.2; const r = 16 + p.z * 40; g.save(); g.translate(p.x * w, p.y * h); g.rotate(p.a); g.strokeRect(-r, -r, r * 2, r * 2); g.rotate(Math.PI / 4); g.strokeRect(-r, -r, r * 2, r * 2); g.restore(); break;
          }
          case "sand": {
            p.x += dt * (0.05 + p.z * 0.12); p.y += Math.sin(t + p.a) * dt * 0.01; if (p.x > 1.02) { p.x = -0.02; p.y = R(); }
            g.fillStyle = "#d8b98c"; g.globalAlpha = 0.08 + p.z * 0.24; g.fillRect(p.x * w, p.y * h, 1 + p.z * 5, 1); break;
          }
          case "snow": {
            p.y += dt * (0.04 + p.z * 0.09); p.x += (0.012 + Math.sin(t * 0.7 + p.a) * 0.014) * dt * 2; if (p.y > 1.02) { p.y = -0.02; p.x = R(); }
            g.fillStyle = "#eaf4ff"; g.globalAlpha = 0.16 + p.z * 0.5; g.beginPath(); g.arc((((p.x % 1) + 1) % 1) * w, p.y * h, 0.6 + p.z * 1.7, 0, 7); g.fill(); break;
          }
        }
      }
    };
    if (still) { draw(0.5); return; }
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 31) return; // حدود ۳۰ فریم کافی است و باتری را نگه می‌دارد
      const dt = Math.min(0.08, (now - last) / 1000 || 0.03);
      last = now;
      if (!document.hidden) draw(dt);
    };
    raf = requestAnimationFrame(loop);
    addEventListener("resize", size);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); };
  }, [atmos, accent, paused]);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] size-full" />;
}
