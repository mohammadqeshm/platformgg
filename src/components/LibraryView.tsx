"use client";

import Link from "next/link";
import { useState } from "react";
import { ago, duration, fa } from "@/lib/format";
import { useGames, useMe, useMyPlays, useOwned, useSaved } from "@/lib/store";
import type { Game } from "@/lib/types";
import { useUI } from "@/lib/ui";
import { Empty, GameCard, Page, PageHead, Poster } from "./bits";

const TABS = [["saved", "ذخیره‌شده"], ["owned", "خریده‌ها"], ["recent", "بازی‌شده"]] as const;

export function LibraryView() {
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("saved");
  const games = useGames();
  const me = useMe();
  const saved = useSaved();
  const owned = useOwned();
  const plays = useMyPlays();
  const ready = useUI((s) => s.ready);
  const open = useUI((s) => s.open);
  const by = (id: string) => games.find((g) => g.id === id);
  const lists = { saved: saved.map(by).filter((g): g is Game => !!g), owned: [...owned].map(by).filter((g): g is Game => !!g), recent: plays.filter((p) => by(p.gameId)) };
  const total = plays.reduce((a, p) => a + p.seconds, 0);
  if (!ready) return <Page className="min-h-dvh"><PageHead title="کتابخانه" /></Page>;
  return (
    <Page className="min-h-[80dvh]">
      <PageHead title="کتابخانه">{total > 60 && <p className="text-mute">تا امروز <b className="text-ink">{duration(total)}</b> بازی کرده‌ای</p>}</PageHead>
      <div role="tablist" className="rail mb-8 gap-2">{TABS.map(([id, n]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className="chip">{n} <span className="opacity-70">{fa(lists[id].length)}</span></button>)}</div>
      {!me && <p className="mb-8 flex flex-wrap items-center gap-3 rounded-ui bg-panel p-4">این فهرست فقط روی همین مرورگر است. <button className="font-semibold text-accent" onClick={() => open({ kind: "auth" })}>وارد شو تا همه‌جا همراهت باشد</button></p>}
      {tab === "recent" ? (
        lists.recent.length ? (
          <ul className="grid gap-2 lg:grid-cols-2">
            {lists.recent.map((p) => { const g = by(p.gameId)!; return (
              <li key={p.gameId}><Link href={`/game/${g.id}`} className="flex items-center gap-4 rounded-ui bg-panel p-3 hover:bg-raise"><Poster game={g} className="size-20 rounded-ui" /><span className="min-w-0 flex-1"><b className="block font-display text-lg">{g.title}</b><span className="text-sm text-mute">{ago(p.lastAt)} · {duration(p.seconds)} · {fa(p.count)} بار</span></span>{p.best > 0 && <span className="text-end"><small className="block text-mute">رکورد</small><b className="font-display text-xl">{fa(p.best)}</b></span>}</Link></li>
            ); })}
          </ul>
        ) : <Empty title="هنوز بازی نکرده‌ای"><p>هر بازی‌ای را شروع کنی، رکورد و زمانش این‌جا می‌ماند.</p><Link href="/explore" className="btn btn-main mt-5">یک بازی پیدا کن</Link></Empty>
      ) : lists[tab].length ? (
        <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 xl:grid-cols-5">{lists[tab].map((g) => <GameCard key={g.id} game={g} />)}</div>
      ) : tab === "saved" ? <Empty title="چیزی ذخیره نکرده‌ای"><p>روی نشانک کنار هر بازی بزن تا این‌جا جمع شوند و دنبالشان نگردی.</p><Link href="/explore" className="btn btn-main mt-5">رفتن به کاوش</Link></Empty>
        : <Empty title="هنوز بازی‌ای نخریده‌ای"><p>بازی‌های خریدنی را اول {fa(90)} ثانیه رایگان امتحان کن.</p><Link href="/explore" className="btn btn-main mt-5">دیدن بازی‌ها</Link></Empty>}
    </Page>
  );
}
