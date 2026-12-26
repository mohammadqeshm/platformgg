"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Crown, Dices, X } from "lucide-react";
import { compact, fa, normalize } from "@/lib/format";
import { accessLabel, useData, useGames, useStats } from "@/lib/store";
import { CATEGORIES, gameTheme, themeVars } from "@/lib/themes";
import type { Access, CategoryId, Game } from "@/lib/types";
import { Clip, Empty, Page, PageHead, Poster, Rating, SaveButton } from "./bits";
import { CategoryIcon } from "./marks";

/** کاشی کاوش: کلیپ گیم‌پلی وقتی وسط صفحه است خودش پخش می‌شود. */
function Tile({ game, big }: { game: Game; big: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const [seen, setSeen] = useState(false);
  const [hover, setHover] = useState(false);
  const saver = useData((s) => s.dataSaver);
  const st = useStats()(game);
  useEffect(() => {
    const el = ref.current;
    if (!el || !big) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.65 });
    io.observe(el);
    return () => io.disconnect();
  }, [big]);
  return (
    <article ref={ref} style={themeVars(gameTheme(game))} onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)} onPointerLeave={() => setHover(false)}
      className={`themed group relative overflow-hidden rounded-ui bg-panel text-ink ${big ? "col-span-2 row-span-2" : ""}`}>
      <div className="aspect-square size-full"><Poster game={game} xl={big} className="size-full transition-transform duration-700 ease-out-quint group-hover:scale-[1.03]" /></div>
      {game.clip && <Clip src={game.clip} active={!saver && (seen || hover)} className="absolute inset-0 size-full" />}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, var(--ground) 0%, transparent 52%)" }} />
      <SaveButton gameId={game.id} className="absolute end-2 top-2 z-10 grid size-11 place-items-center rounded-full bg-ground/60 opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 aria-pressed:opacity-100" />
      <div className={`absolute inset-x-0 bottom-0 ${big ? "p-5 sm:p-7" : "p-3 sm:p-4"}`}>
        <h2 className={`truncate ${big ? "text-4xl font-black sm:text-6xl" : "text-lg sm:text-xl"}`}><Link href={`/game/${game.id}`} className="after:absolute after:inset-0">{game.title}</Link></h2>
        {big && <p className="mt-1 max-w-md font-medium">{game.tagline}</p>}
        <p className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm"><Rating value={st.rating} />{big && <span>{compact(st.plays)} بازی</span>}<span className="inline-flex items-center gap-1">{game.access === "plus" && <Crown className="size-3.5" />}{accessLabel(game)}</span></p>
      </div>
    </article>
  );
}

const ACCESS: [Access | "all", string][] = [["all", "همه"], ["free", "رایگان"], ["paid", "خریدنی"], ["plus", "اشتراک ویژه"]];
const SORT = [["hot", "پربازی‌ترین"], ["new", "تازه‌ترین"], ["top", "بهترین امتیاز"]] as const;

export function ExploreView({ q: q0 }: { q: string }) {
  const [q, setQ] = useState(q0);
  const [access, setAccess] = useState<Access | "all">("all");
  const [cat, setCat] = useState<CategoryId | null>(null);
  const [sort, setSort] = useState<(typeof SORT)[number][0]>("hot");
  const games = useGames();
  const stats = useStats();
  const router = useRouter();
  const list = useMemo(() => {
    const n = normalize(q);
    return games
      .filter((g) => (access === "all" || g.access === access) && (!cat || g.categories.includes(cat)) && (!n || normalize(g.title + g.tagline + g.devName + g.description).includes(n)))
      .sort((a, b) => (sort === "new" ? b.createdAt - a.createdAt : sort === "top" ? stats(b).rating - stats(a).rating : stats(b).plays - stats(a).plays));
  }, [games, q, access, cat, sort, stats]);
  const clear = () => { setQ(""); setAccess("all"); setCat(null); router.replace("/explore"); };
  return (
    <Page>
      <PageHead title={q ? `نتیجهٔ «${q}»` : "کاوش"}>
        <button className="btn btn-main" onClick={() => { const g = games[Math.floor(Math.random() * games.length)]; if (g) router.push(`/game/${g.id}`); }}><Dices className="size-5" /> یکی را شانسی باز کن</button>
      </PageHead>
      <div className="mb-7 grid gap-3">
        <div className="rail -mx-4 gap-2 px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {CATEGORIES.map((c) => <button key={c.id} className="chip !ps-3" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? null : c.id)}><CategoryIcon id={c.id} className="size-6" />{c.name}</button>)}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="نوع دسترسی" className="flex rounded-ui bg-panel p-1">{ACCESS.map(([id, n]) => <button key={id} aria-pressed={access === id} onClick={() => setAccess(id)} className={`min-h-10 rounded-[calc(var(--radius)*.75)] px-3 text-[0.925rem] sm:px-4 ${access === id ? "bg-raise font-semibold" : "text-mute hover:text-ink"}`}>{n}</button>)}</div>
          <label className="sr-only" htmlFor="sort">ترتیب</label>
          <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="field !w-auto !min-h-12 cursor-pointer">{SORT.map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select>
          <span className="text-mute">{fa(list.length)} بازی</span>
          {(q || cat || access !== "all") && <button onClick={clear} className="flex min-h-10 items-center gap-1 px-2 text-accent"><X className="size-4" /> پاک کردن فیلترها</button>}
        </div>
      </div>
      {list.length ? (
        <div className="grid grid-flow-dense grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4 xl:grid-cols-5">
          {list.map((g, i) => <Tile key={g.id} game={g} big={i % 7 === 0 || i % 7 === 4} />)}
        </div>
      ) : <Empty title="بازی‌ای با این فیلترها نیست"><p>فیلتر کمتری بگذار یا املای دیگری را امتحان کن.</p><button className="btn btn-main mt-5" onClick={clear}>نشان دادن همه</button></Empty>}
    </Page>
  );
}
