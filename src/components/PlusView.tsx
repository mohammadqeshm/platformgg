"use client";

import { useState } from "react";
import { PLANS } from "@/lib/economy";
import { fa, jalali } from "@/lib/format";
import { isPlus, useGames, useMe } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { GameCard, Page, Poster } from "./bits";

export function PlusView() {
  const games = useGames().filter((g) => g.access === "plus");
  const me = useMe();
  const open = useUI((s) => s.open);
  const [plan, setPlan] = useState<(typeof PLANS)[number]["id"]>("season");
  const active = isPlus(me);
  return (
    <div>
      <section className="relative -mt-[var(--top)] overflow-hidden pt-[calc(var(--top)+3rem)]">
        <div className="absolute inset-0 grid grid-cols-2 opacity-45">{games.slice(0, 2).map((g) => <Poster key={g.id} game={g} xl eager className="size-full" />)}</div>
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, var(--ground) 4%, color-mix(in oklab, var(--ground) 60%, transparent))" }} />
        <Page className="relative grid items-end gap-12 lg:grid-cols-[minmax(0,1fr)_420px]">
          <div>
            <h1 className="text-5xl font-black leading-tight sm:text-7xl">اشتراک ویژه</h1>
            <p className="mt-4 max-w-xl text-xl">بازی‌های ویژه باز می‌شوند و دیگر هیچ تبلیغی بین تو و شروع بازی نیست.</p>
            <ul className="mt-8 grid max-w-xl gap-4">
              {[["همهٔ بازی‌های ویژه", `الان ${fa(games.length)} بازی، و هر بازی ویژه‌ای که بعداً بیاید`], ["بدون تبلیغ", "بازی‌های رایگان مستقیم شروع می‌شوند"], ["بدون تمدید خودکار", "پولی بی‌خبر از کارتت کم نمی‌شود"]].map(([t, d]) => <li key={t}><b className="font-display text-xl">{t}</b><p className="text-mute">{d}</p></li>)}
            </ul>
            <p className="mt-6 text-mute">بازی‌های خریدنی جدا هستند و با اشتراک باز نمی‌شوند.</p>
          </div>
          <div className="rounded-ui bg-panel p-6">
            {active && <p className="mb-4 rounded-ui bg-accent p-3 font-semibold text-on-accent">اشتراکت تا {jalali(me!.plusUntil!)} فعال است. می‌توانی تمدیدش کنی.</p>}
            <div role="radiogroup" aria-label="مدت اشتراک" className="grid gap-2">
              {PLANS.map((p) => (
                <button key={p.id} role="radio" aria-checked={plan === p.id} onClick={() => setPlan(p.id)} className={`flex items-center justify-between rounded-ui border-2 p-4 text-start transition-colors ${plan === p.id ? "border-accent bg-raise" : "border-line hover:border-mute"}`}>
                  <span><b className="block font-display text-lg">{p.name}</b><span className="text-sm text-mute">{p.note}</span></span><span className="font-display text-xl font-bold">{fa(p.price)} <small className="text-sm font-medium text-mute">تومان</small></span>
                </button>
              ))}
            </div>
            <button className="btn btn-main btn-lg mt-4 w-full" onClick={() => open({ kind: "plus", plan })}>{active ? "تمدید اشتراک" : "گرفتن اشتراک"}</button>
          </div>
        </Page>
      </section>
      <Page className="pt-8"><h2 className="mb-6 text-3xl font-black">با اشتراک باز می‌شوند</h2><div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 xl:grid-cols-5">{games.map((g) => <GameCard key={g.id} game={g} />)}</div></Page>
    </div>
  );
}
