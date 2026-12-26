"use client";

import { useMemo, useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { ECONOMY, quote } from "@/lib/economy";
import { ago, fa, latinDigits, toman } from "@/lib/format";
import { useData, useGames, useLedger, useMe } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Empty, Page, PageHead, Poster } from "./bits";
import { Calculator } from "./Calculator";
import { useCopy } from "./dialogs";

export function Bars({ days, unit }: { days: { label: string; v: number }[]; unit: (n: number) => string }) {
  const [on, setOn] = useState<number | null>(null);
  const max = Math.max(1, ...days.map((d) => d.v));
  const cur = on === null ? null : days[on];
  return (
    <div>
      <p className="mb-3 min-h-7 text-mute">{cur ? <><b className="text-ink">{unit(cur.v)}</b> · {cur.label}</> : "۱۴ روز گذشته"}</p>
      <div className="flex h-44 items-end gap-1 sm:gap-2" onPointerLeave={() => setOn(null)}>
        {days.map((d, i) => <button key={i} aria-label={`${d.label}: ${unit(d.v)}`} onPointerEnter={() => setOn(i)} onFocus={() => setOn(i)} onBlur={() => setOn(null)} className="group flex h-full flex-1 items-end"><span className={`w-full rounded-t-[3px] transition-colors ${on === i ? "bg-ink" : d.v ? "bg-accent" : "bg-raise"}`} style={{ height: `${Math.max(2.5, (d.v / max) * 100)}%` }} /></button>)}
      </div>
    </div>
  );
}

export function lastDays<T extends { at: number }>(rows: T[], val: (r: T) => number) {
  const fmt = new Intl.DateTimeFormat("fa-IR", { day: "numeric", month: "long" });
  const start = new Date(); start.setHours(0, 0, 0, 0);
  return Array.from({ length: 14 }, (_, k) => {
    const a = start.getTime() - (13 - k) * 86_400_000;
    return { label: fmt.format(a), v: rows.filter((r) => r.at >= a && r.at < a + 86_400_000).reduce((s, r) => s + val(r), 0) };
  });
}

function LinkRow({ id, title, price, poster, code, clicks, sales }: { id: string; title: string; price: number; poster: string; code: string; clicks: number; sales: number }) {
  const [ok, copy] = useCopy();
  const open = useUI((s) => s.open);
  const q = quote(price, true);
  return (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-ui bg-panel p-3">
      <Poster game={{ title, poster }} className="size-[4.5rem] rounded-ui" />
      <div className="min-w-32 flex-1"><b className="font-display text-xl">{title}</b><p className="text-sm text-mute">{price ? <>سهم تو از هر فروش: <b className="text-accent">{toman(q.commission)}</b></> : "رایگان؛ برای آوردن مخاطب"}</p></div>
      <p className="text-sm text-mute">{fa(clicks)} کلیک{price > 0 && <>، {fa(sales)} فروش</>}</p>
      <div className="flex gap-2 max-sm:w-full"><button className="btn btn-main btn-sm flex-1" onClick={() => copy(`${location.origin}/game/${id}?ref=${code}`)}>{ok ? <Check className="size-4" /> : <Copy className="size-4" />} کپی لینک</button><button className="btn btn-soft btn-sm" onClick={() => open({ kind: "share", gameId: id })} aria-label={`اشتراک‌گذاری ${title}`}><Share2 className="size-4" /></button></div>
    </li>
  );
}

export function EarnView() {
  const me = useMe();
  const ready = useUI((s) => s.ready);
  const open = useUI((s) => s.open);
  const games = useGames();
  const { purchases, clicks, txs } = useLedger();
  const withdrawals = useData((s) => s.withdrawals);
  const withdraw = useData((s) => s.withdraw);
  const toast = useUI((s) => s.toast);
  const [okCode, copyCode] = useCopy();
  const [amt, setAmt] = useState("");
  const [sheba, setSheba] = useState("");
  const [err, setErr] = useState("");
  const [allFree, setAllFree] = useState(false);
  const mine = useMemo(() => purchases.filter((p) => p.refUserId === me?.id), [purchases, me]);
  const taps = useMemo(() => clicks.filter((c) => c.refUserId === me?.id), [clicks, me]);

  if (!ready) return <Page className="min-h-dvh"><PageHead title="کسب درآمد" /></Page>;
  if (!me) return (
    <Page className="min-h-[80dvh]">
      <PageHead title="کسب درآمد" />
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-20"><div className="max-w-2xl">
        <p className="text-xl leading-relaxed">بازی خریدنی را با لینک خودت معرفی کن. هر کس با آن بخرد {fa(ECONOMY.buyerDiscount * 100)}٪ تخفیف می‌گیرد و {fa(ECONOMY.referrer * 100)}٪ مبلغ به کیف پول تو می‌آید.</p>
        <ol className="mt-8 grid gap-5">{[["وارد حسابت شو", "کد دعوتت همان لحظه ساخته می‌شود."], ["لینک بازی را بردار", "برای تلگرام، ایتا، بله و اینستاگرام متن آماده داری."], ["برداشت کن", `از ${toman(ECONOMY.minWithdraw)} به بالا، به شبای خودت.`]].map(([t, d], i) => <li key={t} className="flex gap-5"><b className="font-display text-4xl font-black leading-none text-accent">{fa(i + 1)}</b><div><b className="text-lg">{t}</b><p className="text-mute">{d}</p></div></li>)}</ol>
        <button className="btn btn-main btn-lg mt-9" onClick={() => open({ kind: "auth" })}>ساختن کد دعوت</button>
      </div><div className="self-start rounded-ui bg-panel p-6 sm:p-9"><Calculator /></div></div>
    </Page>
  );
  const income = mine.reduce((a, p) => a + p.commission, 0);
  const paid = games.filter((g) => g.access === "paid" && g.devId !== me.id).sort((a, b) => b.price - a.price);
  const free = games.filter((g) => g.access !== "paid");
  const row = (id: string) => ({ clicks: taps.filter((c) => c.gameId === id).length, sales: mine.filter((p) => p.gameId === id).length, code: me.code });
  const amount = Number(latinDigits(amt).replace(/\D/g, "")) || 0;
  const waiting = withdrawals.filter((w) => w.userId === me.id && w.status === "waiting");
  return (
    <Page>
      <PageHead title="کسب درآمد"><button onClick={() => copyCode(me.code)} className="btn btn-soft">کد دعوت: <b dir="ltr">{me.code}</b> {okCode ? <Check className="size-4" /> : <Copy className="size-4" />}</button></PageHead>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-12">
        <div className="grid content-start gap-12">
          <section>
            <p className="text-mute">درآمد از معرفی</p>
            <p className="font-display text-5xl font-black sm:text-7xl">{fa(income)} <small className="text-xl font-medium text-mute">تومان</small></p>
            <p className="mt-2 text-mute">{fa(taps.length)} کلیک، {fa(mine.length)} فروش{taps.length > 0 && <>، یعنی {fa((mine.length / taps.length) * 100, 1)}٪ خریده‌اند</>}</p>
            <div className="mt-8"><Bars days={lastDays(mine, (p) => p.commission)} unit={toman} /></div>
          </section>
          <section>
            <h2 className="mb-4 text-2xl">لینک‌های تو</h2>
            <ul className="grid gap-2">{[...paid, ...(allFree ? free : [])].map((g) => <LinkRow key={g.id} id={g.id} title={g.title} price={g.price} poster={g.poster} {...row(g.id)} />)}</ul>
            {!allFree && <button className="btn btn-soft btn-sm mt-3" onClick={() => setAllFree(true)}>نشان دادن بازی‌های رایگان</button>}
          </section>
          <section>
            <h2 className="mb-4 text-2xl">گردش حساب</h2>
            {txs.some((t) => t.userId === me.id) ? (
              <ul>{txs.filter((t) => t.userId === me.id).slice(0, 14).map((t) => <li key={t.id} className="flex items-center gap-4 border-b border-line/50 py-3 last:border-0"><span className="min-w-0 flex-1">{t.note}<small className="block text-mute">{ago(t.at)}</small></span><b dir="ltr" className={`font-display ${t.amount > 0 ? "text-accent" : ""}`}>{t.amount > 0 ? "+" : "−"}{fa(Math.abs(t.amount))}</b></li>)}</ul>
            ) : <Empty title="هنوز گردشی نداری"><p>اولین فروش لینکت این‌جا ثبت می‌شود.</p></Empty>}
          </section>
        </div>
        <aside className="lg:sticky lg:top-[calc(var(--top)+1rem)] lg:self-start">
          <div className="rounded-ui bg-panel p-6">
            <p className="text-mute">موجودی کیف پول</p>
            <p className="font-display text-3xl font-black">{toman(me.wallet)}</p>
            <button className="btn btn-soft btn-sm mt-3" onClick={() => open({ kind: "topup" })}>شارژ</button>
            <form className="mt-7" noValidate onSubmit={(e) => { e.preventDefault(); const r = withdraw(amount, sheba); if (r.ok) { setAmt(""); setErr(""); toast("درخواست برداشت ثبت شد"); } else setErr(r.error); }}>
              <h2 className="mb-3 text-xl">برداشت</h2>
              <label className="label" htmlFor="wamt">مبلغ (تومان)</label><input id="wamt" inputMode="numeric" className="field" value={amount ? fa(amount) : ""} onChange={(e) => setAmt(e.target.value)} placeholder={fa(ECONOMY.minWithdraw)} />
              <label className="label mt-4" htmlFor="sheba">شمارهٔ شبا</label><input id="sheba" dir="ltr" className="field text-start" value={sheba} onChange={(e) => setSheba(e.target.value)} placeholder="IR…" />
              {err && <p role="alert" className="mt-2 text-sm text-bad">{err}</p>}
              <button className="btn btn-main mt-4 w-full">ثبت درخواست</button>
            </form>
            {waiting.map((w) => <p key={w.id} className="mt-4 text-sm text-mute">{toman(w.amount)} در انتظار واریز است.</p>)}
          </div>
        </aside>
      </div>
    </Page>
  );
}
