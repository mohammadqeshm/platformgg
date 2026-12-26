"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Crown } from "lucide-react";
import { ECONOMY } from "@/lib/economy";
import { compact, fa } from "@/lib/format";
import { goCategory } from "@/lib/gate";
import { accessLabel, useGames, useMyPlays, useStats } from "@/lib/store";
import { CATEGORIES, categoryById, gameTheme, HOME_THEME, themeVars, type Category } from "@/lib/themes";
import type { CategoryId, Game } from "@/lib/types";
import { useUI } from "@/lib/ui";
import { GameCard, Page, Poster, Rating, SaveButton } from "./bits";
import { Calculator } from "./Calculator";
import { CategoryIcon, Mark } from "./marks";

/* ---------- صحنهٔ اول ---------- */
function Stage({ items, category }: { items: Game[]; category?: Category }) {
  const [raw, setRaw] = useState(0);
  const i = raw % Math.max(1, items.length);
  const [hold, setHold] = useState(false);
  const box = useRef<HTMLElement>(null);
  const setTheme = useUI((s) => s.setTheme);
  const busy = useUI((s) => !!s.play || !!s.modal);
  const g = items[i];
  const stats = useStats();

  useEffect(() => {
    if (g && !category) setTheme({ ...gameTheme(g), radius: HOME_THEME.radius });
  }, [g, category, setTheme]);

  useEffect(() => {
    if (hold || busy || items.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => { if (!document.hidden) setRaw(i + 1); }, 9000);
    return () => clearTimeout(t);
  }, [i, hold, busy, items.length]);

  // چراغ‌قوهٔ دستهٔ ترسناک: موس نور را می‌برد؛ روی لمس خودش پرسه می‌زند
  const horror = category?.id === "horror";
  useEffect(() => {
    const el = box.current;
    if (!horror || !el) return;
    let raf = 0, x = 45, y = 45, tx = 45, ty = 45, free = true;
    const move = (e: PointerEvent) => { if (e.pointerType !== "mouse") return; const r = el.getBoundingClientRect(); free = false; tx = ((e.clientX - r.left) / r.width) * 100; ty = ((e.clientY - r.top) / r.height) * 100; };
    const loop = (t: number) => { raf = requestAnimationFrame(loop); if (free) { tx = 42 + Math.sin(t / 1900) * 22; ty = 48 + Math.sin(t / 1300) * 14; } x += (tx - x) * 0.09; y += (ty - y) * 0.09; el.style.setProperty("--mx", `${x}%`); el.style.setProperty("--my", `${y}%`); };
    raf = requestAnimationFrame(loop); el.addEventListener("pointermove", move);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", move); };
  }, [horror]);

  if (!g) return null;
  const st = stats(g);
  return (
    <section ref={box} onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)} aria-label={category ? category.name : "بازی‌های شاخص"}
      className="relative -mt-[var(--top)] flex min-h-[620px] flex-col justify-end overflow-hidden pt-[62vw] sm:pt-0 lg:h-[min(80dvh,800px)]">
      <div className="stage-art absolute inset-x-0 top-0 aspect-square sm:inset-0 sm:aspect-auto lg:start-[12%]">
        {items.map((x, k) => (Math.abs(k - i) <= 1 || k === 0 ? (
          <div key={x.id} className={`absolute inset-0 transition-opacity duration-1000 ${k === i ? "opacity-100" : "opacity-0"}`} aria-hidden={k !== i}>
            <div className="size-full overflow-hidden"><Poster game={x} xl eager={k === i} className={`size-full ${k === i ? "drift" : ""}`} /></div>
          </div>
        ) : null))}
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, color-mix(in oklab, var(--ground) 70%, transparent), transparent 22%)" }} />
        {horror && <div className="lamp absolute inset-0" style={{ background: "radial-gradient(circle 23rem at var(--mx,45%) var(--my,45%), transparent 0%, transparent 34%, color-mix(in oklab, var(--ground) 88%, transparent) 100%)" }} />}
      </div>

      <div className="relative grid gap-8 px-4 pb-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:px-8 lg:pb-12">
        <div key={category?.id ?? g.id} className="rise max-w-2xl">
          {category ? (
            <>
              <h1 className="text-[clamp(3.4rem,10vw,8.5rem)] font-black leading-[1.12]">{category.name}</h1>
              <p className="mt-1 font-display text-xl font-medium sm:text-2xl">{category.line}</p>
              <p className="mt-4 max-w-md text-mute"><b className="text-ink">{g.title}</b> · {g.tagline}</p>
            </>
          ) : (
            <>
              <h1 className="text-[clamp(3.4rem,10vw,8.5rem)] font-black leading-[1.12]"><Link href={`/game/${g.id}`}>{g.title}</Link></h1>
              <p className="mt-1 max-w-lg font-display text-xl font-medium sm:text-2xl">{g.tagline}</p>
              <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-1">
                <Rating value={st.rating} /> <span className="text-mute">{compact(st.plays)} بار بازی شده</span>
                <span className="inline-flex items-center gap-1.5 text-mute">{g.access === "plus" && <Crown className="size-4 text-accent" />}{accessLabel(g)}</span>
              </p>
            </>
          )}
          <div className="mt-6 flex items-center gap-2">
            <Link href={`/game/${g.id}`} className="btn btn-main btn-lg">{category ? `برو سراغ ${g.title}` : "برو سراغش"}</Link>
            <SaveButton gameId={g.id} className="grid size-14 place-items-center rounded-ui bg-ground/60 hover:bg-raise" />
          </div>
        </div>
        {items.length > 1 && (
          <div className="rail -mx-4 gap-2.5 px-4 py-1.5 sm:mx-0 sm:px-1.5" role="tablist" aria-label="انتخاب بازی">
            {items.map((x, k) => (
              <button key={x.id} role="tab" aria-selected={k === i} aria-label={x.title} onClick={() => setRaw(k)} className={`relative size-[72px] flex-none overflow-hidden rounded-ui transition duration-300 ${k === i ? "ring-2 ring-accent ring-offset-2 ring-offset-ground" : "opacity-65 hover:opacity-100"}`}>
                <Poster game={x} className="size-full" />
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ---------- هشت در ---------- */
function Doors() {
  const games = useGames();
  return (
    <section aria-labelledby="doors" className="pt-14 sm:pt-20">
      <h2 id="doors" className="px-4 text-3xl font-black sm:px-6 sm:text-4xl lg:px-8">هشت در، پشت هرکدام یک دنیا</h2>
      <div className="rail mt-7 gap-2 px-4 sm:px-6 lg:gap-2.5 lg:px-8">
        {CATEGORIES.map((c) => {
          const lead = games.find((g) => g.id === c.lead) ?? games.find((g) => g.categories.includes(c.id));
          return (
            <button key={c.id} onClick={() => goCategory(c.id)} style={themeVars(c.theme)} aria-label={`${c.name}، ${c.line}`}
              className="gate themed group relative h-64 w-[8.4rem] flex-none snap-start overflow-hidden bg-ground text-ink transition-[flex-grow] duration-500 ease-out-quint sm:h-[21rem] lg:h-[25rem] lg:w-0 lg:flex-1 lg:hover:flex-[2.1] lg:focus-visible:flex-[2.1]">
              {lead && <Poster game={lead} className="absolute inset-0 size-full max-w-none transition duration-700 ease-out-quint group-hover:scale-105" />}
              <span className="absolute inset-0" style={{ background: "linear-gradient(to top, var(--ground) 8%, color-mix(in oklab, var(--ground) 30%, transparent) 46%, transparent)" }} />
              <span className="absolute inset-x-0 bottom-0 grid justify-items-center gap-1.5 px-1 pb-5"><CategoryIcon id={c.id} className="size-9 text-accent" /><b className="whitespace-nowrap font-display text-[1.05rem] font-bold">{c.name}</b></span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/* ---------- ماشین‌حساب معرفی ---------- */
function EarnBand() {
  return (
    <section className="mt-20 bg-panel" style={{ backgroundImage: "linear-gradient(to left, transparent, color-mix(in oklab, var(--accent) 9%, transparent))" }}>
      <Page className="!pb-0">
        <div className="grid items-center gap-10 py-14 lg:grid-cols-2 lg:gap-16 lg:py-20">
          <div>
            <h2 className="text-3xl font-black leading-tight sm:text-5xl">بازی را معرفی کن، {fa(ECONOMY.referrer * 100)}٪ هر فروش مال تو</h2>
            <p className="mt-4 max-w-lg text-lg text-mute">لینک اختصاصی‌ات را در کانال یا پیجت بگذار. مخاطبت {fa(ECONOMY.buyerDiscount * 100)}٪ ارزان‌تر می‌خرد و سهم تو همان لحظه به کیف پولت می‌آید.</p>
            <Link href="/earn" className="btn btn-main btn-lg mt-7">لینک من را بساز</Link>
          </div>
          <Calculator />
        </div>
      </Page>
    </section>
  );
}

/** بازی‌های تازه‌تر با تعداد بازی کمتر هم داغ حساب می‌شوند */
const heat = (g: Game, plays: number) => plays / Math.pow((Date.now() - g.createdAt) / 86_400_000 + 3, 0.6);

const SORTS = [["hot", "داغ"], ["new", "تازه"], ["top", "بهترین امتیاز"], ["free", "رایگان‌ها"]] as const;

function Grid({ games, sortable = true }: { games: Game[]; sortable?: boolean }) {
  const [sort, setSort] = useState<(typeof SORTS)[number][0]>("hot");
  const stats = useStats();
  const list = useMemo(() => {
    const l = [...games];
    if (sort === "new") return l.sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "top") return l.sort((a, b) => stats(b).rating - stats(a).rating);
    l.sort((a, b) => heat(b, stats(b).plays) - heat(a, stats(a).plays));
    return sort === "free" ? l.filter((g) => g.access === "free") : l;
  }, [games, sort, stats]);
  return (
    <>
      {sortable && <div className="rail mb-6 gap-2">{SORTS.map(([id, n]) => <button key={id} className="chip" aria-pressed={sort === id} onClick={() => setSort(id)}>{n}</button>)}</div>}
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-10 xl:grid-cols-4 2xl:grid-cols-5">{list.map((g) => <GameCard key={g.id} game={g} />)}</div>
    </>
  );
}

function Resume() {
  const plays = useMyPlays().slice(0, 6);
  const games = useGames();
  const ready = useUI((s) => s.ready);
  const list = plays.map((p) => ({ p, g: games.find((g) => g.id === p.gameId) })).filter((x): x is { p: (typeof plays)[number]; g: Game } => !!x.g);
  if (!ready || !list.length) return null;
  return (
    <section className="pt-14" aria-labelledby="resume">
      <h2 id="resume" className="text-2xl sm:text-3xl">از همان‌جا ادامه بده</h2>
      <div className="rail -mx-4 mt-5 gap-3 px-4 sm:mx-0 sm:px-0">
        {list.map(({ p, g }) => (
          <Link key={g.id} href={`/game/${g.id}`} className="flex w-72 flex-none items-center gap-4 rounded-ui bg-panel p-2.5 transition-colors hover:bg-raise">
            <Poster game={g} className="size-20 rounded-[calc(var(--radius)*.8)]" />
            <span className="min-w-0"><b className="block truncate font-display text-lg">{g.title}</b><span className="text-sm text-mute">{p.best ? `رکورد تو ${fa(p.best)}` : `${fa(p.count)} بار بازی کردی`}</span></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function HomeView({ initial }: { initial: CategoryId | null }) {
  const live = useUI((s) => s.category);
  const category = categoryById(live === undefined ? initial : live);
  const games = useGames();

  useEffect(() => {
    const ui = useUI.getState();
    ui.setCategory(initial);
    const cat = categoryById(initial);
    if (cat) ui.setTheme(cat.theme); // بدون دسته، رنگ را بازی شاخص صحنه تعیین می‌کند
    return () => ui.setCategory(undefined);
  }, [initial]);
  useEffect(() => {
    const pop = () => { if (location.pathname === "/") goCategory(categoryById(new URLSearchParams(location.search).get("c"))?.id ?? null, false); };
    addEventListener("popstate", pop);
    return () => removeEventListener("popstate", pop);
  }, []);

  const inCat = useMemo(() => {
    if (!category) return [];
    const l = games.filter((g) => g.categories.includes(category.id));
    return l.sort((a, b) => Number(b.id === category.lead) - Number(a.id === category.lead) || a.categories.indexOf(category.id) - b.categories.indexOf(category.id));
  }, [games, category]);
  const featured = useMemo(() => games.filter((g) => g.featured).slice(0, 6), [games]);

  if (category) return (
    <div key={category.id}>
      <Stage items={inCat} category={category} />
      <Page className="pt-6 lg:pt-10">
        <div className="rail -mx-4 mb-8 gap-2 px-4 sm:-mx-6 sm:px-6 lg:hidden" role="group" aria-label="دسته‌های دیگر">
          {CATEGORIES.map((c) => <button key={c.id} className="chip !ps-3" aria-pressed={c.id === category.id} onClick={() => goCategory(c.id)}><CategoryIcon id={c.id} className="size-6" />{c.name}</button>)}
        </div>
        <Grid games={inCat} sortable={inCat.length > 4} />
        <button onClick={() => goCategory(null)} className="btn btn-line mt-14">برگشت به همهٔ بازی‌ها</button>
      </Page>
    </div>
  );
  return (
    <div>
      <Stage items={featured} />
      <Page className="!pb-0"><Resume /></Page>
      <Doors />
      <Page className="pt-16 sm:pt-20"><h2 className="mb-5 text-3xl font-black sm:text-4xl">همهٔ بازی‌ها</h2><Grid games={games} /></Page>
      <EarnBand />
      <footer className="bg-deep">
        <Page className="!pb-10 pt-12">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div className="flex items-center gap-5"><Mark className="size-16 text-accent" /><p className="font-display text-xl font-bold leading-relaxed sm:text-2xl">هفت خان را رستم رفت.<br />هشتمی مال توست.</p></div>
            <nav aria-label="پیوندهای پایانی" className="flex flex-wrap gap-x-6 gap-y-2 text-mute">{[["/explore", "کاوش"], ["/studio/new", "انتشار بازی"], ["/earn", "کسب درآمد"], ["/plus", "اشتراک ویژه"]].map(([h, n]) => <Link key={h} href={h} className="hover:text-ink">{n}</Link>)}</nav>
          </div>
        </Page>
      </footer>
    </div>
  );
}
