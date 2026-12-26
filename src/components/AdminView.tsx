"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, ExternalLink, Play, Star, X } from "lucide-react";
import { ago, compact, fa, toman } from "@/lib/format";
import { accessLabel, useAllGames, useData, useLedger, useMe, useStats } from "@/lib/store";
import { categoryById, gameTheme, themeVars } from "@/lib/themes";
import type { Game } from "@/lib/types";
import { useUI } from "@/lib/ui";
import { Empty, Page, PageHead, Poster, Rating } from "./bits";
import { StatusTag } from "./StudioView";

const REASONS = ["بازی باز نمی‌شود", "روی گوشی کار نمی‌کند", "پوستر کیفیت لازم را ندارد", "محتوا با قوانین نمی‌خواند"];

function Pending({ game }: { game: Game }) {
  const review = useData((s) => s.review);
  const { launch, toast } = useUI.getState();
  const [no, setNo] = useState(false);
  const [why, setWhy] = useState("");
  return (
    <li className="themed grid gap-6 rounded-ui bg-panel p-5 text-ink sm:grid-cols-[200px_minmax(0,1fr)] sm:p-6" style={themeVars(gameTheme(game))}>
      <Poster game={game} className="aspect-square w-full rounded-ui max-sm:max-w-52" />
      <div className="min-w-0">
        <h3 className="text-3xl font-black">{game.title}</h3>
        <p className="mt-1 text-sm text-mute">{game.devName} · {ago(game.createdAt)} · {accessLabel(game)} · {game.categories.map((c) => categoryById(c)?.name).join("، ")}</p>
        <p className="mt-3 line-clamp-4 max-w-prose whitespace-pre-line">{game.description}</p>
        <p className="mt-3 flex items-center gap-1.5 text-sm text-mute"><ExternalLink className="size-4 flex-none" /><a href={game.url} target="_blank" rel="noreferrer" dir="ltr" className="truncate hover:text-ink">{game.url}</a></p>
        {no ? (
          <form className="mt-5 max-w-xl" onSubmit={(e) => { e.preventDefault(); if (!why.trim()) return; review(game.id, false, why.trim()); toast("به سازنده خبر داده شد"); }}>
            <label className="label" htmlFor={`why-${game.id}`}>چرا رد می‌شود؟ سازنده همین را می‌بیند.</label>
            <div className="mb-2 flex flex-wrap gap-2">{REASONS.map((r) => <button type="button" key={r} className="chip !bg-raise !min-h-9 !text-sm" data-on={why === r} onClick={() => setWhy(r)}>{r}</button>)}</div>
            <textarea id={`why-${game.id}`} rows={2} className="field" value={why} onChange={(e) => setWhy(e.target.value)} />
            <div className="mt-3 flex gap-2"><button className="btn btn-main btn-sm" disabled={!why.trim()}>فرستادن و رد کردن</button><button type="button" className="btn btn-soft btn-sm" onClick={() => setNo(false)}>برگشت</button></div>
          </form>
        ) : (
          <div className="mt-6 flex flex-wrap gap-2">
            <button className="btn btn-main" onClick={() => { review(game.id, true); toast(`«${game.title}» منتشر شد`); }}><Check className="size-5" /> تأیید و انتشار</button>
            <button className="btn btn-soft" onClick={() => launch(game.id)}><Play className="size-4 -scale-x-100" /> بازی کردن</button>
            <Link className="btn btn-soft" href={`/game/${game.id}`}>دیدن صفحه</Link>
            <button className="btn btn-soft" onClick={() => setNo(true)}><X className="size-4" /> رد کردن</button>
          </div>
        )}
      </div>
    </li>
  );
}

export function AdminView() {
  const me = useMe();
  const ready = useUI((s) => s.ready);
  const { toast } = useUI.getState();
  const all = useAllGames();
  const stats = useStats();
  const users = useData((s) => s.users);
  const withdrawals = useData((s) => s.withdrawals);
  const { settle, patchGame, switchTo, reset } = useData.getState();
  const { purchases } = useLedger();
  const [tab, setTab] = useState<"queue" | "games" | "money">("queue");
  if (!ready) return <Page className="min-h-dvh"><PageHead title="مدیریت" /></Page>;
  if (me?.role !== "admin") return (
    <Page className="min-h-[80dvh]"><PageHead title="مدیریت" /><Empty title="این بخش برای مدیر سایت است"><p>در نسخهٔ آزمایشی می‌توانی با حساب مدیر وارد شوی و بازی‌ها را تأیید کنی.</p><button className="btn btn-main mt-5" onClick={() => { switchTo("u-admin"); toast("وارد حساب مدیر شدی"); }}>ورود با حساب مدیر</button></Empty></Page>
  );
  const queue = all.filter((g) => g.status === "pending"), rest = all.filter((g) => g.status !== "pending"), wait = withdrawals.filter((w) => w.status === "waiting");
  const gross = purchases.reduce((a, p) => a + p.paid, 0), net = purchases.reduce((a, p) => a + p.paid - p.commission - p.devShare, 0);
  return (
    <Page className="min-h-[80dvh]">
      <PageHead title="مدیریت"><p className="text-mute">{fa(rest.filter((g) => g.status === "published").length)} بازی منتشرشده، {fa(users.length)} کاربر، {fa(purchases.length)} فروش</p></PageHead>
      <div role="tablist" className="rail mb-8 gap-2">{([["queue", "صف بررسی", queue.length], ["games", "بازی‌ها", rest.length], ["money", "تسویه", wait.length]] as const).map(([id, n, c]) => <button key={id} role="tab" aria-selected={tab === id} className="chip" onClick={() => setTab(id)}>{n} <span className="opacity-70">{fa(c)}</span></button>)}</div>
      {tab === "queue" && (queue.length ? <ul className="grid gap-3">{queue.map((g) => <Pending key={g.id} game={g} />)}</ul> : <Empty title="صف خالی است"><p>بازی تازه‌ای برسد، این‌جا و در اعلان‌ها می‌بینی‌اش.</p></Empty>)}
      {tab === "games" && (
        <ul className="grid gap-2">{rest.map((g) => { const st = stats(g); const live = g.status === "published"; return (
          <li key={g.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-ui bg-panel p-3">
            <Poster game={g} className="size-16 rounded-ui" /><div className="min-w-36 flex-1"><Link href={`/game/${g.id}`} className="font-display text-lg font-bold hover:text-accent">{g.title}</Link><p className="text-sm text-mute">{g.devName}</p></div>
            <Rating value={st.rating} /><span className="text-mute">{compact(st.plays)} بازی</span><StatusTag s={g.status} />
            <button className="btn btn-soft btn-sm" aria-pressed={!!g.featured} onClick={() => patchGame(g.id, { featured: !g.featured })}><Star className="size-4" fill={g.featured ? "currentColor" : "none"} /> صحنهٔ اول</button>
            <button className="btn btn-soft btn-sm" onClick={() => patchGame(g.id, live ? { status: "rejected", rejectReason: "مدیر بازی را از سایت برداشت." } : { status: "published", rejectReason: undefined })}>{live ? "برداشتن از سایت" : "انتشار دوباره"}</button>
          </li>
        ); })}</ul>
      )}
      {tab === "money" && (
        <div className="grid gap-10">
          <p className="text-lg">فروش کل <b className="font-display text-2xl">{toman(gross)}</b>، سهم سایت بعد از سازنده و معرف <b className="font-display text-2xl text-accent">{toman(net)}</b></p>
          <section><h2 className="mb-4 text-2xl">درخواست‌های برداشت</h2>
            {withdrawals.length ? <ul className="grid gap-2">{withdrawals.map((w) => <li key={w.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-ui bg-panel p-4"><div className="min-w-40 flex-1"><b>{w.userName}</b><p dir="ltr" className="text-end text-sm text-mute">{w.sheba}</p></div><b className="font-display text-lg">{toman(w.amount)}</b><span className="text-sm text-mute">{ago(w.at)}</span>{w.status === "waiting" ? <div className="flex gap-2"><button className="btn btn-main btn-sm" onClick={() => { settle(w.id, true); toast("واریز ثبت شد"); }}>واریز شد</button><button className="btn btn-soft btn-sm" onClick={() => settle(w.id, false)}>رد</button></div> : <span className="text-mute">{w.status === "paid" ? "پرداخت شده" : "رد شده"}</span>}</li>)}</ul> : <Empty title="درخواستی نیست" />}
          </section>
          <section className="rounded-ui bg-panel p-6"><h2 className="text-xl">پاک کردن دادهٔ آزمایشی</h2><p className="mb-4 mt-1 text-mute">همهٔ حساب‌ها، خریدها و بازی‌هایی که در این مرورگر ساخته‌ای پاک می‌شود.</p><button className="btn btn-line btn-sm" onClick={() => { if (confirm("همهٔ دادهٔ این مرورگر پاک شود؟")) { reset(); toast("به حالت اول برگشت"); } }}>پاک کردن همه</button></section>
        </div>
      )}
    </Page>
  );
}
