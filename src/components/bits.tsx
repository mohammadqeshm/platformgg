"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bookmark, Crown, Play } from "lucide-react";
import { compact, fa } from "@/lib/format";
import { accessLabel, useData, useSaved, useStats } from "@/lib/store";
import type { Game, User } from "@/lib/types";
import { useUI } from "@/lib/ui";
import { StarIcon } from "./marks";

export function Avatar({ user, size = 40 }: { user: Pick<User, "name" | "hue">; size?: number }) {
  return (
    <span aria-hidden="true" className="grid flex-none place-items-center rounded-full font-display font-bold leading-none" style={{ width: size, height: size, fontSize: size * 0.42, background: `oklch(0.72 0.11 ${user.hue})`, color: `oklch(0.2 0.05 ${user.hue})` }}>
      {user.name.trim().charAt(0)}
    </span>
  );
}

export function Stars({ value, className = "size-4" }: { value: number; className?: string }) {
  return (
    <span className="inline-flex gap-0.5 text-accent" role="img" aria-label={`${fa(value, 1)} از ۵ ستاره`}>
      {[0, 1, 2, 3, 4].map((i) => <StarIcon key={i} fill={Math.max(0, Math.min(1, value - i))} className={className} />)}
    </span>
  );
}

export function Rating({ value, className = "" }: { value: number; className?: string }) {
  if (!value) return <span className={`text-mute ${className}`}>بدون امتیاز</span>;
  return <span className={`inline-flex items-center gap-1 ${className}`} aria-label={`امتیاز ${fa(value, 1)} از ۵`}><StarIcon className="size-4 text-accent" /> {fa(value, 1)}</span>;
}

export function Poster({ game, xl, className = "", eager }: { game: Pick<Game, "title" | "poster" | "posterXl">; xl?: boolean; className?: string; eager?: boolean }) {
  const [bad, setBad] = useState(false);
  if (bad || !game.poster) return <span className={`grid place-items-center bg-raise font-display text-3xl font-black text-mute ${className}`}>{game.title || "پوستر"}</span>;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={game.poster || game.posterXl} srcSet={xl && game.posterXl ? `${game.poster} 640w, ${game.posterXl} 1600w` : undefined} sizes={xl && game.posterXl ? "(max-width: 640px) 60vw, 1100px" : undefined} alt={`پوستر ${game.title}`} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : "auto"} decoding="async" onError={() => setBad(true)} className={`object-cover ${className}`} />
  );
}

/** کلیپ گیم‌پلی؛ فقط وقتی لازم است دانلود می‌شود. */
export function Clip({ src, active, className = "" }: { src: string; active: boolean; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (active) v.play().catch(() => {});
    else { v.pause(); v.currentTime = 0; }
  }, [active]);
  return <video ref={ref} src={active || shown ? src : undefined} muted loop playsInline preload="none" onPlaying={() => setShown(true)} onEmptied={() => setShown(false)} aria-hidden="true" className={`object-cover transition-opacity duration-300 ${active && shown ? "opacity-100" : "opacity-0"} ${className}`} />;
}

export function SaveButton({ gameId, className = "icon-btn", label }: { gameId: string; className?: string; label?: boolean }) {
  const saved = useSaved().includes(gameId);
  const toggle = useData((s) => s.toggleSave);
  const toast = useUI((s) => s.toast);
  return (
    <button className={className} aria-pressed={saved} aria-label={saved ? "برداشتن از کتابخانه" : "ذخیره در کتابخانه"}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toast(toggle(gameId) ? "به کتابخانه‌ات رفت" : "از کتابخانه برداشته شد"); }}>
      <Bookmark className="size-5" strokeWidth={1.9} fill={saved ? "currentColor" : "none"} /> {label && (saved ? "ذخیره شد" : "ذخیره")}
    </button>
  );
}

export function GameCard({ game, big, eager }: { game: Game; big?: boolean; eager?: boolean }) {
  const [hover, setHover] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const saver = useData((s) => s.dataSaver);
  const st = useStats()(game);
  const enter = (e: React.PointerEvent) => { if (e.pointerType !== "mouse" || saver) return; clearTimeout(timer.current); timer.current = setTimeout(() => setHover(true), 220); };
  const leave = () => { clearTimeout(timer.current); setHover(false); };
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <article className="group relative min-w-0" onPointerEnter={enter} onPointerLeave={leave}>
      <div className="relative aspect-square overflow-hidden rounded-ui bg-panel">
        <Poster game={game} xl={big} eager={eager} className="size-full transition-transform duration-700 ease-out-quint group-hover:scale-[1.04]" />
        {game.clip && <Clip src={game.clip} active={hover} className="absolute inset-0 size-full" />}
        <span className="absolute bottom-3 start-3 grid size-11 translate-y-2 place-items-center rounded-full bg-accent text-on-accent opacity-0 transition duration-300 ease-out-quint group-hover:translate-y-0 group-hover:opacity-100"><Play className="size-5 -scale-x-100" fill="currentColor" /></span>
      </div>
      <div className="flex items-start gap-1 pt-3">
        <div className="min-w-0 flex-1">
          <h3 className={`truncate ${big ? "text-2xl" : "text-lg"} leading-snug`}><Link href={`/game/${game.id}`} className="after:absolute after:inset-0 focus-visible:after:outline-2">{game.title}</Link></h3>
          <p className="truncate text-sm text-mute">{game.devName}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-mute">
            <Rating value={st.rating} className="text-ink" /> <span>{compact(st.plays)} بازی</span>
            <span className={`inline-flex items-center gap-1 ${game.access === "free" ? "" : "font-semibold text-accent"}`}>{game.access === "plus" && <Crown className="size-3.5" />}{accessLabel(game)}</span>
          </p>
        </div>
        <SaveButton gameId={game.id} className="icon-btn relative z-10 -me-2 -mt-1 text-mute hover:text-ink aria-pressed:text-accent" />
      </div>
    </article>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="grid justify-items-start gap-3 rounded-ui bg-panel p-8 sm:p-10">
      <h3 className="text-xl">{title}</h3>
      <div className="max-w-prose text-mute">{children}</div>
    </div>
  );
}

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-8 pt-6 sm:pt-10">
      <h1 className="text-4xl font-black sm:text-5xl">{title}</h1>
      {children}
    </header>
  );
}

export const Page = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-[1500px] px-4 pb-16 sm:px-6 lg:px-8 ${className}`}>{children}</div>
);
