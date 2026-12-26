"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ExternalLink, ImageOff, Play, Plus, X } from "lucide-react";
import { quote } from "@/lib/economy";
import { compact, fa, latinDigits, toman } from "@/lib/format";
import { accessLabel, useAllGames, useData, useLedger, useMe, useStats } from "@/lib/store";
import { CATEGORIES, categoryById, gameTheme, themeVars } from "@/lib/themes";
import type { Access, CategoryId, Game, GameStatus } from "@/lib/types";
import { useUI } from "@/lib/ui";
import { Empty, Page, PageHead, Poster, Rating } from "./bits";
import { SplitBars } from "./Calculator";
import { Bars, lastDays } from "./EarnView";
import { CategoryIcon } from "./marks";

export const STATUS: Record<GameStatus, [string, string]> = { published: ["منتشر شده", "bg-accent text-on-accent"], pending: ["در صف بررسی", "bg-raise text-ink"], rejected: ["رد شده", "bg-bad text-black"] };
export const StatusTag = ({ s }: { s: GameStatus }) => <span className={`whitespace-nowrap rounded-ui px-3 py-1 text-sm font-semibold ${STATUS[s][1]}`}>{STATUS[s][0]}</span>;

export function StudioView() {
  const me = useMe();
  const ready = useUI((s) => s.ready);
  const open = useUI((s) => s.open);
  const all = useAllGames();
  const stats = useStats();
  const { purchases } = useLedger();
  const mine = useMemo(() => all.filter((g) => g.devId === me?.id), [all, me]);
  const sales = useMemo(() => purchases.filter((p) => mine.some((g) => g.id === p.gameId)), [purchases, mine]);
  if (!ready) return <Page className="min-h-dvh"><PageHead title="استودیو سازنده" /></Page>;
  if (!me || !mine.length) return (
    <Page className="min-h-[80dvh]">
      <PageHead title="استودیو سازنده" />
      <div className="grid gap-14 lg:grid-cols-2 lg:gap-20"><div className="max-w-2xl">
        <p className="text-xl leading-relaxed">بازی وبت را با یک لینک، یک پوستر و چند خط توضیح بفرست. بعد از تأیید مدیر، همان روز روی سایت است.</p>
        <p className="mt-4 text-mute">بازی رایگان، پولی یا ویژهٔ مشترک‌ها؛ انتخابش با خودت است. معرف‌ها با لینکشان برایت مشتری می‌آورند و فقط وقتی فروختند سهم می‌گیرند.</p>
        <div className="mt-8 flex flex-wrap gap-2"><Link href="/studio/new" className="btn btn-main btn-lg"><Plus className="size-5" /> انتشار اولین بازی</Link>{!me && <button className="btn btn-soft btn-lg" onClick={() => open({ kind: "auth" })}>ورود به استودیو</button>}</div>
      </div><SplitBars /></div>
    </Page>
  );
  const income = sales.reduce((a, p) => a + p.devShare, 0);
  return (
    <Page>
      <PageHead title="استودیو سازنده"><Link href="/studio/new" className="btn btn-main"><Plus className="size-5" /> بازی تازه</Link></PageHead>
      <section className="grid gap-8 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-end lg:gap-16">
        <div><p className="text-mute">سهم تو از فروش</p><p className="font-display text-5xl font-black sm:text-6xl">{fa(income)} <small className="text-xl font-medium text-mute">تومان</small></p><p className="mt-2 text-mute">{fa(sales.length)} فروش، {compact(mine.reduce((a, g) => a + stats(g).plays, 0))} بار بازی</p></div>
        <Bars days={lastDays(sales, (p) => p.devShare)} unit={toman} />
      </section>
      <h2 className="mb-4 mt-14 text-2xl">بازی‌های تو</h2>
      <ul className="grid gap-2">
        {mine.map((g) => { const st = stats(g); return (
          <li key={g.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-ui bg-panel p-3">
            <Poster game={g} className="size-20 rounded-ui" />
            <div className="min-w-40 flex-1"><Link href={`/game/${g.id}`} className="font-display text-xl font-bold hover:text-accent">{g.title}</Link><p className="text-sm text-mute">{accessLabel(g)} · {g.categories.map((c) => categoryById(c)?.name).join("، ")}</p>{g.rejectReason && <p className="mt-1 text-sm text-bad">دلیل رد: {g.rejectReason}</p>}</div>
            <Rating value={st.rating} /> <span className="text-mute">{compact(st.plays)} بازی</span><StatusTag s={g.status} />
          </li>
        ); })}
      </ul>
    </Page>
  );
}

/* ---------- فرم انتشار ---------- */
const URL_RE = /^(https?:\/\/[^\s]+\.[^\s]+|\/[^\s]+)$/i;
const ACCENTS = ["oklch(0.74 0.18 48)", "oklch(0.6 0.21 27)", "oklch(0.84 0.14 86)", "oklch(0.8 0.15 145)", "oklch(0.77 0.105 168)", "oklch(0.86 0.1 215)", "oklch(0.72 0.14 260)", "oklch(0.81 0.1 5)"];

function Field({ id, label, need, err, hint, children }: { id: string; label: string; need?: boolean; err?: string; hint?: string; children: React.ReactNode }) {
  return <div><label className="label" htmlFor={id}>{label}{!need && <span className="font-normal text-mute"> (اختیاری)</span>}</label>{children}{err ? <p role="alert" className="mt-1.5 text-sm text-bad">{err}</p> : hint && <p className="mt-1.5 text-sm text-mute">{hint}</p>}</div>;
}

export function PublishView() {
  const me = useMe();
  const router = useRouter();
  const submit = useData((s) => s.submitGame);
  const { open, toast } = useUI.getState();
  const [f, setF] = useState({ title: "", url: "", poster: "", tagline: "", description: "", price: "", clip: "", shots: "", desktop: "", touch: "", session: "" });
  const [cats, setCats] = useState<CategoryId[]>([]);
  const [access, setAccess] = useState<Access>("free");
  const [accent, setAccent] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const [more, setMore] = useState(false);
  const [test, setTest] = useState(false);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF((s) => ({ ...s, [k]: e.target.value }));
  const price = Number(latinDigits(f.price).replace(/\D/g, "")) || 0;
  const errs = {
    title: f.title.trim().length < 2 && "اسم بازی را بنویس.",
    url: !URL_RE.test(f.url.trim()) && "لینک کامل بازی را بگذار؛ مثل https://game.example.ir",
    poster: !URL_RE.test(f.poster.trim()) && "لینک مستقیم یک تصویر مربعی را بگذار.",
    description: f.description.trim().length < 15 && "در یکی دو جمله بگو بازی دربارهٔ چیست.",
    price: access === "paid" && (price < 10_000 || price > 2_000_000) && "قیمت بین ۱۰ هزار تا ۲ میلیون تومان باشد.",
  };
  const show = (k: keyof typeof errs) => (tried && errs[k] ? (errs[k] as string) : undefined);
  const draft: Pick<Game, "title" | "poster" | "tagline" | "categories" | "palette" | "access" | "price"> = { title: f.title || "اسم بازی", poster: URL_RE.test(f.poster) ? f.poster : "", tagline: f.tagline || "یک جملهٔ کوتاه که آدم را بکشاند تو.", categories: cats.length ? cats : ["action"], palette: accent ? { accent } : undefined, access, price };
  const q = quote(price, false), qr = quote(price, true);

  const send = () => {
    const g = submit({ title: f.title, url: f.url, poster: f.poster, tagline: f.tagline, description: f.description, categories: cats, access, price, clip: f.clip, shots: f.shots.split(/\s+/).filter((s) => URL_RE.test(s)), session: f.session, controls: { desktop: f.desktop || undefined, touch: f.touch || undefined }, palette: accent ? { accent } : undefined });
    toast(`«${g.title}» رفت برای بررسی`); router.push("/studio");
  };
  const go = (e: React.FormEvent) => {
    e.preventDefault(); setTried(true);
    const bad = Object.entries(errs).find(([, v]) => v)?.[0];
    if (bad) { document.getElementById(bad)?.focus(); return; }
    if (me) send(); else open({ kind: "auth", reason: "برای انتشار بازی باید بدانیم سازنده‌اش کیست.", then: send });
  };
  return (
    <Page>
      <PageHead title="انتشار بازی" />
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(300px,400px)]">
        <form onSubmit={go} noValidate className="grid content-start gap-7">
          <Field id="title" label="اسم بازی" need err={show("title")}><input id="title" className="field font-display !text-xl font-bold" value={f.title} onChange={set("title")} maxLength={40} aria-invalid={!!show("title")} /></Field>
          <Field id="url" label="لینک بازی" need err={show("url")} hint="بازی باید داخل قاب سایت باز شود. اول با دکمهٔ امتحان مطمئن شو.">
            <div className="flex gap-2"><input id="url" dir="ltr" inputMode="url" className="field text-start" value={f.url} onChange={(e) => { set("url")(e); setTest(false); }} placeholder="https://" aria-invalid={!!show("url")} /><button type="button" className="btn btn-soft" disabled={!URL_RE.test(f.url.trim())} onClick={() => setTest((t) => !t)}>{test ? <X className="size-4" /> : <Play className="size-4 -scale-x-100" />} {test ? "بستن" : "امتحان"}</button></div>
            {test && <div className="mt-3"><iframe src={f.url.trim()} title="امتحان بازی" className="aspect-video w-full rounded-ui border-0 bg-black" allow="autoplay; fullscreen" sandbox={/^https?:/i.test(f.url) ? "allow-scripts allow-same-origin allow-pointer-lock allow-popups" : undefined} /><a href={f.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm text-mute hover:text-ink"><ExternalLink className="size-4" /> اگر سیاه ماند، سرور بازی اجازهٔ نمایش در قاب نمی‌دهد</a></div>}
          </Field>
          <Field id="poster" label="لینک پوستر (مربع ۱×۱)" need err={show("poster")} hint="دست‌کم ۶۴۰×۶۴۰ پیکسل، jpg یا webp"><input id="poster" dir="ltr" inputMode="url" className="field text-start" value={f.poster} onChange={set("poster")} placeholder="https://" aria-invalid={!!show("poster")} /></Field>
          <Field id="description" label="توضیحات" need err={show("description")}><textarea id="description" rows={5} className="field" value={f.description} onChange={set("description")} aria-invalid={!!show("description")} /></Field>
          <fieldset><legend className="label">دسته <span className="font-normal text-mute">(تا دو تا؛ تم صفحهٔ بازی از اولی می‌آید)</span></legend>
            <div className="flex flex-wrap gap-2">{CATEGORIES.map((c) => <button type="button" key={c.id} className="chip !ps-3" aria-pressed={cats.includes(c.id)} onClick={() => setCats((l) => (l.includes(c.id) ? l.filter((x) => x !== c.id) : [...l, c.id].slice(-2)))}><CategoryIcon id={c.id} className="size-6" />{c.name}</button>)}</div>
          </fieldset>
          <fieldset><legend className="label">دسترسی</legend>
            <div className="flex flex-wrap gap-2">{([["free", "رایگان"], ["paid", "پولی"], ["plus", "ویژهٔ مشترک‌ها"]] as const).map(([id, n]) => <button type="button" key={id} className="chip" aria-pressed={access === id} onClick={() => setAccess(id)}>{n}</button>)}</div>
            {access === "paid" && <div className="mt-4 max-w-md"><Field id="price" label="قیمت (تومان)" need err={show("price")}><input id="price" inputMode="numeric" className="field font-display text-xl" value={price ? fa(price) : ""} onChange={set("price")} aria-invalid={!!show("price")} /></Field>{price >= 10_000 && <p className="mt-2 text-sm text-mute">سهم تو: {toman(q.devShare)} در فروش مستقیم، {toman(qr.devShare)} با لینک معرف.</p>}</div>}
          </fieldset>
          <button type="button" aria-expanded={more} onClick={() => setMore((m) => !m)} className="btn btn-soft justify-self-start">{more ? "بستن جزئیات" : "جزئیات بیشتر"}</button>
          {more && (
            <div className="grid gap-7">
              <Field id="tagline" label="جملهٔ کوتاه"><input id="tagline" className="field" maxLength={70} value={f.tagline} onChange={set("tagline")} /></Field>
              <fieldset><legend className="label">رنگ صفحهٔ بازی</legend><div className="flex flex-wrap gap-2">{ACCENTS.map((a) => <button type="button" key={a} aria-label="انتخاب رنگ" aria-pressed={accent === a} onClick={() => setAccent(accent === a ? null : a)} className="size-11 rounded-full ring-offset-2 ring-offset-ground aria-pressed:ring-2 aria-pressed:ring-ink" style={{ background: a }} />)}</div></fieldset>
              <Field id="shots" label="لینک اسکرین‌شات‌ها" hint="هر لینک در یک خط"><textarea id="shots" dir="ltr" rows={3} className="field text-start" value={f.shots} onChange={set("shots")} /></Field>
              <Field id="clip" label="لینک کلیپ گیم‌پلی (mp4 بی‌صدا)"><input id="clip" dir="ltr" className="field text-start" value={f.clip} onChange={set("clip")} /></Field>
              <div className="grid gap-7 sm:grid-cols-2"><Field id="desktop" label="کنترل با کامپیوتر"><input id="desktop" className="field" value={f.desktop} onChange={set("desktop")} /></Field><Field id="touch" label="کنترل با گوشی"><input id="touch" className="field" value={f.touch} onChange={set("touch")} /></Field></div>
              <Field id="session" label="زمان هر دور"><input id="session" className="field" value={f.session} onChange={set("session")} placeholder="مثلاً ۳ تا ۵ دقیقه" /></Field>
            </div>
          )}
          <button className="btn btn-main btn-lg justify-self-start">فرستادن برای بررسی</button>
        </form>

        <aside className="lg:sticky lg:top-[calc(var(--top)+1rem)] lg:self-start" aria-label="پیش‌نمایش">
          <p className="mb-3 text-mute">پیش‌نمایش صفحهٔ بازی</p>
          <div className="themed overflow-hidden rounded-ui bg-ground text-ink transition-colors duration-500" style={themeVars(gameTheme(draft))}>
            <div className="relative aspect-square">{draft.poster ? <Poster key={draft.poster} game={draft} className="size-full" /> : <div className="grid size-full place-items-center bg-panel text-mute"><div className="grid justify-items-center gap-2"><ImageOff className="size-8" strokeWidth={1.5} /> پوستر این‌جا می‌آید</div></div>}<div className="absolute inset-0" style={{ background: "linear-gradient(to top, var(--ground), transparent 45%)" }} /></div>
            <div className="-mt-14 relative grid gap-2 p-6"><h2 className="break-words text-4xl font-black">{draft.title}</h2><p className="text-mute">{draft.tagline}</p><span className="btn btn-main mt-3">{access === "free" ? "بازی کن" : access === "paid" ? `خرید ${price ? toman(price) : ""}` : "اشتراک ویژه"}</span></div>
          </div>
        </aside>
      </div>
      <div className="mt-14">{!me && <Empty title="هنوز وارد نشده‌ای"><p>فرم را پر کن؛ موقع فرستادن وارد حسابت می‌شوی و چیزی پاک نمی‌شود.</p></Empty>}</div>
    </Page>
  );
}
