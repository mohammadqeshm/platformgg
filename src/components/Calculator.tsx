"use client";

import { useState } from "react";
import { ECONOMY, quote } from "@/lib/economy";
import { fa, toman } from "@/lib/format";
import { useGames } from "@/lib/store";
import { Poster } from "./bits";

/** «اگر چند نفر با لینک تو بخرند»؛ روی قیمت واقعی همان بازی حساب می‌شود. */
export function Calculator() {
  const games = useGames().filter((g) => g.access === "paid" && g.posterXl);
  const [n, setN] = useState(40);
  const [at, setAt] = useState(0);
  const g = games[at % Math.max(1, games.length)];
  if (!g) return null;
  const q = quote(g.price, true);
  return (
    <div>
      <label htmlFor="sales" className="text-lg">اگر <b>{fa(n)} نفر</b> با لینک تو «{g.title}» را بخرند</label>
      <p className="my-2 font-display text-5xl font-black leading-tight text-accent sm:text-6xl">{toman(n * q.commission)}</p>
      <input id="sales" type="range" min={5} max={500} step={5} value={n} onChange={(e) => setN(+e.target.value)} className="mt-3 h-8 w-full cursor-pointer accent-[var(--accent)]" />
      <div className="mt-5 flex gap-2.5">
        {games.slice(0, 4).map((x, i) => (
          <button key={x.id} aria-pressed={x.id === g.id} aria-label={`حساب کردن برای ${x.title}`} onClick={() => setAt(i)} className={`overflow-hidden rounded-ui transition ${x.id === g.id ? "ring-2 ring-accent ring-offset-2 ring-offset-ground" : "opacity-60 hover:opacity-100"}`}><Poster game={x} className="size-20" /></button>
        ))}
      </div>
    </div>
  );
}

/** تقسیم هر فروش بین سازنده، معرف، خریدار و سایت */
export function SplitBars({ price = 100_000 }: { price?: number }) {
  const rows = [
    { t: "فروش مستقیم", parts: [["سازنده", ECONOMY.devDirect], ["سایت", 1 - ECONOMY.devDirect]] },
    { t: "فروش با لینک معرف", parts: [["سازنده", ECONOMY.devWithRef], ["معرف", ECONOMY.referrer], ["سایت", 1 - ECONOMY.devWithRef - ECONOMY.referrer]] },
  ] as { t: string; parts: [string, number][] }[];
  const tone = ["bg-accent text-on-accent", "bg-line", "bg-raise text-mute"];
  return (
    <div className="grid gap-8">
      {rows.map((r, k) => {
        const base = k ? quote(price, true).paid : price;
        return (
          <div key={r.t}>
            <p className="mb-2.5"><b className="font-display text-lg">{r.t}</b> <span className="text-mute">· پرداختی {toman(base)}</span></p>
            <div className="flex h-24 gap-1">
              {r.parts.map(([n, v]) => (
                <div key={n} style={{ flexGrow: v }} className={`grid min-w-16 basis-0 content-center overflow-hidden rounded-ui px-3 leading-tight sm:px-4 ${n === "سازنده" ? tone[0] : n === "معرف" ? tone[1] : tone[2]}`}>
                  <span className="text-sm">{n}</span><b className="font-display text-xl">{fa(v * 100)}٪</b><span className="hidden text-sm sm:block">{fa(base * v)}</span>
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
