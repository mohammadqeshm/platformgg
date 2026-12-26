"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ExternalLink, Maximize, X } from "lucide-react";
import { ECONOMY } from "@/lib/economy";
import { fa, toman } from "@/lib/format";
import { isPlus, useAllGames, useData, useGames, useMe } from "@/lib/store";
import { gameTheme, themeVars } from "@/lib/themes";
import type { Game } from "@/lib/types";
import { useUI } from "@/lib/ui";
import { Poster } from "./bits";
import { Mark } from "./marks";

const pickAd = (games: Game[], skipId: string) => {
  const l = games.filter((g) => g.access !== "free" && g.id !== skipId && g.posterXl);
  return l[Math.floor(Math.random() * l.length)];
};

/** تبلیغ فقط همین‌جا دیده می‌شود: پیش از بازی رایگان و برای کسی که اشتراک ندارد. */
function PreRoll({ skipId, onDone }: { skipId: string; onDone: () => void }) {
  const games = useGames();
  const [ad] = useState(() => pickAd(games, skipId));
  const [left, setLeft] = useState<number>(ECONOMY.adSeconds);
  const stop = useUI((s) => s.stop);
  useEffect(() => { const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000); return () => clearInterval(t); }, []);
  useEffect(() => { if (!ad) onDone(); }, [ad, onDone]);
  if (!ad) return null;
  return (
    <div className="themed absolute inset-0 z-10 overflow-hidden bg-ground text-ink" style={themeVars(gameTheme(ad))}>
      <Poster game={ad} xl eager className="drift absolute inset-0 size-full opacity-70" />
      <div className="absolute inset-0 bg-gradient-to-t from-deep via-deep/50 to-transparent" />
      <p className="absolute end-16 top-5 text-sm">تبلیغ</p>
      <div className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-6 p-6 sm:p-12">
        <div className="max-w-xl">
          <h2 className="text-5xl font-black sm:text-7xl">{ad.title}</h2><p className="mt-2 text-lg">{ad.tagline}</p>
          <Link href={`/game/${ad.id}`} onClick={stop} className="btn btn-line mt-5">دیدن این بازی</Link>
        </div>
        <div className="grid justify-items-start gap-3">
          <button disabled={left > 0} onClick={onDone} className="btn btn-main btn-lg">{left > 0 ? <>بازی تا {fa(left)} ثانیهٔ دیگر</> : "رد کردن و شروع بازی"}</button>
          <Link href="/plus" onClick={stop} className="text-sm underline underline-offset-4">با اشتراک ویژه تبلیغ نمی‌بینی</Link>
        </div>
      </div>
    </div>
  );
}

export function PlayOverlay() {
  const play = useUI((s) => s.play);
  return play ? <Stage key={play.gameId + String(play.trial)} gameId={play.gameId} trial={play.trial} /> : null;
}

function Stage({ gameId, trial }: { gameId: string; trial: boolean }) {
  const game = useAllGames().find((g) => g.id === gameId);
  const me = useMe();
  const { stop, open } = useUI.getState();
  const [ad, setAd] = useState(() => game?.access === "free" && !isPlus(me));
  const [loaded, setLoaded] = useState(false);
  const [left, setLeft] = useState<number>(ECONOMY.trialSeconds);
  const frame = useRef<HTMLIFrameElement>(null);
  const t0 = useRef(0);
  const best = useRef(0);
  const over = trial && left <= 0;

  useEffect(() => { document.body.style.overflow = "hidden"; return () => { document.body.style.overflow = ""; }; }, []);
  useEffect(() => {
    if (ad) return;
    t0.current = Date.now(); useData.getState().startPlay(gameId); frame.current?.contentWindow?.focus();
    return () => { useData.getState().endPlay(gameId, (Date.now() - t0.current) / 1000, best.current); };
  }, [ad, gameId]);
  useEffect(() => {
    const on = (e: MessageEvent) => { if (e.source !== frame.current?.contentWindow || e.data?.source !== "khan8") return; if (e.data.type === "over") best.current = Math.max(best.current, Number(e.data.score) || 0); if (e.data.type === "ready") setLoaded(true); };
    addEventListener("message", on); return () => removeEventListener("message", on);
  }, []);
  useEffect(() => { if (!trial || ad || !loaded) return; const t = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000); return () => clearInterval(t); }, [trial, ad, loaded]);

  const exit = useCallback(() => {
    const sec = t0.current ? (Date.now() - t0.current) / 1000 : 0;
    stop();
    const st = useData.getState();
    const rated = st.reviews.some((r) => r.gameId === gameId && r.userId === st.currentId);
    if (!trial && sec > 25 && !rated) setTimeout(() => open({ kind: "rate", gameId }), 250);
  }, [stop, open, gameId, trial]);

  if (!game) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={`بازی ${game.title}`} className="themed fixed inset-0 z-[80] bg-black" style={themeVars(gameTheme(game))}>
      {!over && (
        <iframe ref={frame} src={game.url} title={game.title} onLoad={() => { if (game.external) setLoaded(true); if (!ad) frame.current?.contentWindow?.focus(); }}
          allow="autoplay; fullscreen; gamepad; accelerometer; gyroscope; clipboard-write" sandbox={game.external ? "allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-popups allow-orientation-lock" : undefined} className="absolute inset-0 size-full border-0" />
      )}
      {!loaded && !ad && !over && (
        <div className="absolute inset-0 grid place-items-center bg-ground"><div className="grid justify-items-center gap-5"><Mark className="size-16 animate-pulse text-accent" /><p className="text-mute">{game.title} دارد باز می‌شود</p></div></div>
      )}
      {ad && <PreRoll skipId={game.id} onDone={() => setAd(false)} />}
      {over && (
        <div className="absolute inset-0 grid place-items-center overflow-hidden bg-ground p-6 text-ink">
          <Poster game={game} xl className="absolute inset-0 size-full opacity-30" />
          <div className="relative max-w-md text-center"><h2 className="text-4xl font-black sm:text-5xl">تازه داشت گرم می‌شد</h2><p className="mt-3 text-mute">زمان امتحان رایگان {game.title} تمام شد.</p><button className="btn btn-main btn-lg mt-7" onClick={() => { stop(); open({ kind: "game", gameId }); }}>خرید با {toman(game.price)}</button></div>
        </div>
      )}
      <div className="absolute end-3 top-3 z-20 flex flex-row-reverse items-center gap-2 text-white [inset-block-start:max(0.75rem,env(safe-area-inset-top))]">
        <button onClick={exit} aria-label="خروج از بازی" className="grid size-11 place-items-center rounded-full bg-black/55 hover:bg-black/80"><X className="size-5" /></button>
        {game.external && <a href={game.url} target="_blank" rel="noreferrer" aria-label="باز کردن در تب جدید" title="اگر بازی این‌جا باز نشد، در تب جدید بازش کن" className="grid size-11 place-items-center rounded-full bg-black/55 hover:bg-black/80"><ExternalLink className="size-5" /></a>}
        {game.external && <button onClick={() => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => {}); }} aria-label="تمام‌صفحه" className="grid size-11 place-items-center rounded-full bg-black/55 hover:bg-black/80"><Maximize className="size-5" /></button>}
      </div>
      {trial && !ad && !over && loaded && <p className="pointer-events-none absolute inset-x-0 top-4 z-10 mx-auto w-fit rounded-full bg-black/60 px-4 py-1.5 text-sm text-white max-sm:top-16">امتحان رایگان: {fa(left)} ثانیه</p>}
    </div>
  );
}
