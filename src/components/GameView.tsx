"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Crown, Hand, Mouse, Play, Share2, Smartphone, Timer, Wifi, X } from "lucide-react";
import { ECONOMY, quote } from "@/lib/economy";
import { ago, compact, fa, jalali, toman } from "@/lib/format";
import { entitlement, useActiveRef, useAllGames, useData, useGames, useMe, useMyPlays, useOwned, useReviews, useStats } from "@/lib/store";
import { categoryById, gameTheme } from "@/lib/themes";
import type { Game } from "@/lib/types";
import { useUI } from "@/lib/ui";
import { Avatar, Clip, Empty, GameCard, Page, Poster, SaveButton, Stars } from "./bits";
import { StarPicker } from "./dialogs";
import { CategoryIcon } from "./marks";

function Cta({ game, wide }: { game: Game; wide?: boolean }) {
  const me = useMe();
  const owned = useOwned();
  const ref = useActiveRef(game.id);
  const { launch, open } = useUI.getState();
  const right = entitlement(game, me, owned);
  const q = quote(game.price, !!ref);
  const play = <Play className="size-5 -scale-x-100" fill="currentColor" />;
  if (right === "play") return <button onClick={() => launch(game.id)} className={`btn btn-main btn-lg ${wide ? "w-full" : ""}`}>{play} بازی کن</button>;
  return (
    <div className={`flex gap-2 max-sm:[&>*]:px-3 max-sm:[&>*]:text-base ${wide ? "w-full" : ""}`}>
      {right === "buy"
        ? <button onClick={() => open({ kind: "game", gameId: game.id })} className="btn btn-main btn-lg flex-1">خرید {ref && <s className="text-base font-medium opacity-70">{fa(q.price)}</s>} {toman(q.paid)}</button>
        : <button onClick={() => open({ kind: "plus", plan: "month" })} className="btn btn-main btn-lg flex-1"><Crown className="size-5" /> با اشتراک ویژه</button>}
      <button onClick={() => launch(game.id, true)} className="btn btn-lg bg-raise/80 hover:bg-line sm:flex-1">{fa(ECONOMY.trialSeconds)} ثانیه امتحان</button>
    </div>
  );
}

function Shots({ game }: { game: Game }) {
  const [at, setAt] = useState<number | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const n = game.shots.length;
  useEffect(() => { const d = dlg.current; if (at !== null && d && !d.open) d.showModal(); if (at === null) d?.close(); }, [at]);
  if (!n && !game.clip) return null;
  const step = (k: number) => setAt((v) => ((v ?? 0) + k + n) % n);
  return (
    <section aria-labelledby="shots">
      <h2 id="shots" className="mb-4 text-2xl">از داخل بازی</h2>
      <LiveClip game={game} />
      <div className="grid grid-cols-2 gap-2">
        {game.shots.map((s, i) => (
          <button key={s} onClick={() => setAt(i)} aria-label={`بزرگ کردن تصویر ${fa(i + 1)}`} className={`overflow-hidden rounded-ui bg-panel ${i === 0 && n % 2 ? "col-span-2" : ""}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s} alt={`تصویر ${fa(i + 1)} از ${game.title}`} loading="lazy" className="aspect-video w-full object-cover transition-transform duration-500 ease-out-quint hover:scale-105" />
          </button>
        ))}
      </div>
      <dialog ref={dlg} aria-label="تصویرهای بازی" onCancel={() => setAt(null)} onClick={(e) => { if (e.target === dlg.current) setAt(null); }} onKeyDown={(e) => { if (e.key === "ArrowLeft") step(1); if (e.key === "ArrowRight") step(-1); }}
        className="themed m-auto w-[min(1200px,96vw)] max-w-none overflow-visible bg-transparent p-0 backdrop:bg-black/90">
        {at !== null && (
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={game.shots[at]} alt={`تصویر ${fa(at + 1)} از ${game.title}`} className="w-full rounded-ui" />
            <div className="mt-3 flex items-center justify-center gap-2">
              <button className="icon-btn bg-raise" aria-label="قبلی" onClick={() => step(-1)}><ChevronRight className="size-5" /></button><span className="min-w-16 text-center">{fa(at + 1)} از {fa(n)}</span>
              <button className="icon-btn bg-raise" aria-label="بعدی" onClick={() => step(1)}><ChevronLeft className="size-5" /></button><button className="icon-btn bg-raise" aria-label="بستن" onClick={() => setAt(null)}><X className="size-5" /></button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}

function Board({ game }: { game: Game }) {
  const me = useMe();
  const mine = useMyPlays().find((p) => p.gameId === game.id)?.best ?? 0;
  const rows = useMemo(() => [...(game.board ?? []).map((b) => ({ ...b, me: false })), ...(mine ? [{ name: me?.name ?? "تو", score: mine, me: true }] : [])].sort((a, b) => b.score - a.score), [game.board, mine, me]);
  if (!rows.length) return null;
  const top = rows[0].score;
  return (
    <section aria-labelledby="board">
      <h2 id="board" className="mb-4 text-2xl">جدول رکورد</h2>
      <ol className="grid gap-1.5">
        {rows.map((r, i) => (
          <li key={r.name + i} className={`relative flex min-h-11 items-center gap-4 overflow-hidden rounded-ui px-4 ${r.me ? "bg-accent font-bold text-on-accent" : "bg-panel"}`}>
            {!r.me && <span className="absolute inset-y-0 start-0 bg-raise" style={{ width: `${(r.score / top) * 100}%` }} />}
            <span className="relative w-5 font-display font-bold">{fa(i + 1)}</span><span className="relative flex-1">{r.name}{r.me && " (تو)"}</span><span className="relative font-display font-bold">{fa(r.score)}</span>
          </li>
        ))}
      </ol>
      {!mine && game.url.startsWith("/games/") && <p className="mt-3 text-sm text-mute">یک دور بازی کن تا اسمت این‌جا بیاید.</p>}
    </section>
  );
}

function Reviews({ game }: { game: Game }) {
  const list = useReviews(game.id);
  const st = useStats()(game);
  const me = useMe();
  const played = useMyPlays().some((p) => p.gameId === game.id);
  const ready = useUI((s) => s.ready);
  const open = useUI((s) => s.open);
  const mine = list.find((r) => r.userId === me?.id);
  const [all, setAll] = useState(false);
  return (
    <section aria-labelledby="reviews">
      <h2 id="reviews" className="mb-4 text-2xl">نظر بازیکن‌ها</h2>
      <div className="flex flex-wrap items-center justify-between gap-5 rounded-ui bg-panel p-5">
        <div className="flex items-center gap-4"><b className="font-display text-5xl font-black leading-none">{st.votes ? fa(st.rating, 1) : "—"}</b><div><Stars value={st.rating} className="size-[1.1rem]" /><p className="text-sm text-mute">{fa(st.votes)} رأی</p></div></div>
        {ready && (played || mine
          ? <div><p className="text-sm text-mute">{mine ? "امتیاز تو" : "تو چند ستاره می‌دهی؟"}</p><div className="-ms-1"><StarPicker value={mine?.stars ?? 0} onChange={(stars) => open({ kind: "rate", gameId: game.id, stars })} size="size-8" /></div></div>
          : <p className="max-w-44 text-sm text-mute">بعد از اولین دور بازی می‌توانی ستاره بدهی.</p>)}
      </div>
      <ul className="mt-5 grid gap-6">
        {list.slice(0, all ? undefined : 4).map((r) => (
          <li key={r.id} className="flex gap-3.5">
            <Avatar user={{ name: r.userName, hue: r.hue }} size={42} />
            <div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-x-3"><b>{r.userName}</b><Stars value={r.stars} className="size-3.5" /><span className="text-sm text-mute" suppressHydrationWarning>{ago(r.createdAt)}</span></p>{r.text && <p className="mt-0.5 text-mute">{r.text}</p>}</div>
          </li>
        ))}
      </ul>
      {list.length > 4 && !all && <button className="btn btn-soft btn-sm mt-5" onClick={() => setAll(true)}>دیدن همهٔ {fa(list.length)} نظر</button>}
      {!list.length && <p className="mt-5 text-mute">هنوز کسی نظر نداده. اولین نفر باش.</p>}
    </section>
  );
}

function Bay({ game }: { game: Game }) {
  const ref = useActiveRef(game.id);
  return (
    <div className="relative aspect-square w-full overflow-hidden bg-panel sm:rounded-ui lg:aspect-auto lg:h-[calc(100dvh-var(--top)-2rem)] lg:max-h-[860px]">
      <Poster game={game} xl eager className="drift absolute inset-0 size-full" />
      <div className="absolute inset-0" style={{ background: "linear-gradient(to top, var(--ground) 2%, color-mix(in oklab, var(--ground) 45%, transparent) 26%, transparent 48%)" }} />
      <div className="absolute inset-x-0 bottom-0 grid gap-3 p-4 sm:p-7">
        {ref && game.access === "paid" && <p className="w-fit rounded-ui bg-accent px-4 py-1.5 text-sm font-semibold text-on-accent">با دعوت {ref.owner.name}، {fa(ECONOMY.buyerDiscount * 100)}٪ ارزان‌تر</p>}
        <div className="hidden lg:block"><Cta game={game} wide /></div>
        <p className="text-sm">{game.access === "free" ? "بدون دانلود، همین‌جا باز می‌شود" : "بدون دانلود، روی همهٔ دستگاه‌های خودت"}</p>
      </div>
    </div>
  );
}

/** گیم‌پلی واقعی در قاب اصلی خودش؛ فقط وقتی دیده می‌شود پخش و دانلود می‌شود. */
function LiveClip({ game }: { game: Game }) {
  const box = useRef<HTMLDivElement>(null);
  const saver = useData((s) => s.dataSaver);
  const busy = useUI((s) => !!s.play);
  const [seen, setSeen] = useState(false);
  const [manual, setManual] = useState(false);
  const [auto, setAuto] = useState(false);
  useEffect(() => {
    if (!box.current) return;
    const lite = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => { setAuto(!lite && !calm); setSeen(e.isIntersecting); }, { threshold: 0.35 });
    io.observe(box.current);
    return () => io.disconnect();
  }, []);
  if (!game.clip) return null;
  const on = seen && !busy && ((auto && !saver) || manual);
  return (
    <div ref={box} className="relative mb-2 aspect-video overflow-hidden rounded-ui bg-panel">
      {game.shots[0] && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={game.shots[0]} alt="" loading="lazy" className="absolute inset-0 size-full object-cover" />
      )}
      <Clip src={game.clip} active={on} className="absolute inset-0 size-full" />
      {(!auto || saver) && !manual && <button onClick={() => setManual(true)} className="btn btn-main btn-sm absolute bottom-3 start-3"><Play className="size-4 -scale-x-100" fill="currentColor" /> پخش گیم‌پلی</button>}
    </div>
  );
}

export function GameView({ id }: { id: string }) {
  const all = useAllGames();
  const games = useGames();
  const ready = useUI((s) => s.ready);
  const setTheme = useUI((s) => s.setTheme);
  const open = useUI((s) => s.open);
  const me = useMe();
  const stats = useStats();
  const game = all.find((g) => g.id === id);
  const visible = game && (game.status === "published" || me?.role === "admin" || game.devId === me?.id);

  useEffect(() => { if (game) setTheme(gameTheme(game)); }, [game, setTheme]);

  if (!visible) return ready ? (
    <Page className="pt-24"><Empty title="این بازی پیدا نشد"><p>شاید لینک ناقص است یا بازی از سایت برداشته شده.</p><Link href="/explore" className="btn btn-main mt-5">دیدن بازی‌ها</Link></Empty></Page>
  ) : <div className="min-h-dvh" />;

  const st = stats(game);
  const near = games.filter((g) => g.id !== game.id && g.categories.some((c) => game.categories.includes(c))).slice(0, 5);
  const facts = [
    game.controls?.desktop && { icon: Mouse, k: "با کامپیوتر", v: game.controls.desktop },
    game.controls?.touch && { icon: Smartphone, k: "با گوشی", v: game.controls.touch },
    game.session && { icon: Timer, k: "هر دور", v: game.session },
    game.sizeKb && { icon: Wifi, k: "مصرف اینترنت بار اول", v: `حدود ${fa(game.sizeKb)} کیلوبایت` },
  ].filter((f): f is { icon: typeof Mouse; k: string; v: string } => !!f);

  return (
    <div>
      <div className="mx-auto max-w-[1700px] sm:px-6 lg:px-8">
        {game.status !== "published" && <p className="mx-4 mb-4 rounded-ui bg-raise p-4 sm:mx-0">این صفحه پیش‌نمایش است. بازی هنوز {game.status === "pending" ? "در صف بررسی است" : "منتشر نشده"} و بقیه آن را نمی‌بینند.</p>}
        <div className="grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-12">
          {/* چپ: بازی */}
          <div className="lg:sticky lg:top-[calc(var(--top)+0.5rem)] lg:order-2 lg:self-start"><Bay game={game} /></div>

          {/* راست: معرفی */}
          <div className="grid content-start gap-12 px-4 pb-10 sm:px-0 lg:pt-4">
            <header>
              <div className="flex flex-wrap gap-2">
                {game.categories.map((c) => { const cat = categoryById(c); return cat && <Link key={c} href={`/?c=${c}`} className="flex items-center gap-1.5 text-mute hover:text-accent"><CategoryIcon id={c} className="size-6" />{cat.name}</Link>; })}
              </div>
              <h1 className="mt-2 break-words text-[clamp(3rem,7vw,6rem)] font-black leading-[1.15]">{game.title}</h1>
              {game.tagline && <p className="mt-1 font-display text-xl font-medium">{game.tagline}</p>}
              <p className="mt-3 text-mute">ساختهٔ <Link href={`/creator/${game.devId}`} className="font-semibold text-ink underline decoration-line underline-offset-4 hover:decoration-accent">{game.devName}</Link></p>
              <dl className="mt-6 flex flex-wrap gap-x-9 gap-y-4">
                {[["بار بازی شده", compact(st.plays)], ["امتیاز", st.votes ? fa(st.rating, 1) : "—"], ["نفر ذخیره کرده‌اند", compact(st.saves)]].map(([k, v]) => <div key={k} className="flex flex-col-reverse"><dt className="text-sm text-mute">{k}</dt><dd className="font-display text-2xl font-bold leading-tight">{v}</dd></div>)}
              </dl>
              <div className="mt-6 flex flex-wrap gap-2">
                <SaveButton gameId={game.id} label className="btn btn-soft" />
                <button className="btn btn-soft" onClick={() => open({ kind: "share", gameId: game.id })}><Share2 className="size-[1.1rem]" /> {game.access === "paid" ? "معرفی و درآمد" : "معرفی به دوستان"}</button>
              </div>
            </header>
            <div className="max-w-[62ch] whitespace-pre-line text-[1.05rem] leading-[1.95]">{game.description}</div>
            {facts.length > 0 && (
              <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                {facts.map(({ icon: Icon, k, v }) => <div key={k} className="flex gap-3.5"><Icon className="mt-1 size-5 flex-none text-accent" strokeWidth={1.8} /><div><dt className="text-sm text-mute">{k}</dt><dd>{v}</dd></div></div>)}
              </dl>
            )}
            <Shots game={game} />
            <Board game={game} />
            <Reviews game={game} />
            <p className="flex items-center gap-2 text-sm text-mute"><Hand className="size-4" /> انتشار در خان هشتم: <span suppressHydrationWarning>{jalali(game.createdAt)}</span></p>
          </div>
        </div>
      </div>
      {near.length > 0 && <Page className="pt-12"><h2 className="mb-6 text-3xl font-black">از همین حال‌وهوا</h2><div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 xl:grid-cols-5">{near.map((g) => <GameCard key={g.id} game={g} />)}</div></Page>}
      <div className="sticky bottom-[calc(68px+env(safe-area-inset-bottom))] z-10 bg-gradient-to-t from-ground via-ground/95 to-transparent px-4 pb-3 pt-6 lg:hidden"><Cta game={game} wide /></div>
    </div>
  );
}
