"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, Copy, CreditCard, Play, Share2, Wallet, X } from "lucide-react";
import { ECONOMY, PLANS, quote } from "@/lib/economy";
import { fa, latinDigits, toman } from "@/lib/format";
import { useActiveRef, useAllGames, useData, useMe, useReviews } from "@/lib/store";
import { gameTheme, themeVars } from "@/lib/themes";
import type { Game } from "@/lib/types";
import { useUI } from "@/lib/ui";
import { Avatar, Poster } from "./bits";
import { StarIcon } from "./marks";

function Sheet({ title, children, onClose, style }: { title: string; children: React.ReactNode; onClose: () => void; style?: React.CSSProperties }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} className="sheet themed" aria-label={title} style={style} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="p-5 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4"><h2 className="pt-1.5 text-2xl">{title}</h2><button className="icon-btn -me-2" onClick={onClose} aria-label="بستن"><X className="size-5" /></button></div>
        {children}
      </div>
    </dialog>
  );
}

const Err = ({ children }: { children: React.ReactNode }) => <p role="alert" className="mt-2 text-sm font-medium text-bad">{children}</p>;

/* ---------- ورود با موبایل ---------- */
function Auth({ reason, then, onClose }: { reason?: string; then?: () => void; onClose: () => void }) {
  const [step, setStep] = useState<"phone" | "code" | "name">("phone");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [err, setErr] = useState("");
  const [otp] = useState(() => String(10_000 + Math.floor(Math.random() * 89_999)));
  const { findByPhone, signUp, switchTo } = useData.getState();
  const users = useData((s) => s.users).filter((u) => ["u-player", "u-sara", "u-kaveh", "u-admin"].includes(u.id));
  const toast = useUI((s) => s.toast);
  const done = (n: string) => { toast(`خوش آمدی ${n}`); onClose(); if (then) setTimeout(then, 0); };
  const submit = (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (step === "phone") { if (!/^09\d{9}$/.test(latinDigits(phone))) return setErr("شماره باید ۱۱ رقم باشد و با ۰۹ شروع شود."); setStep("code"); }
    else if (step === "code") { if (latinDigits(code) !== otp) return setErr("کد درست نیست. همان کد بالا را وارد کن."); const u = findByPhone(phone); if (u) { switchTo(u.id); done(u.name); } else setStep("name"); }
    else { if (name.trim().length < 2) return setErr("یک اسم دست‌کم دوحرفی بنویس."); done(signUp(phone, name).name); }
  };
  return (
    <Sheet title={step === "name" ? "اسمت چیست؟" : "ورود یا ساخت حساب"} onClose={onClose}>
      {reason && <p className="mb-4 text-mute">{reason}</p>}
      <form onSubmit={submit} noValidate>
        {step === "phone" && (<><label className="label" htmlFor="phone">شمارهٔ موبایل</label><input id="phone" autoFocus inputMode="tel" autoComplete="tel" dir="ltr" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="09xxxxxxxxx" className="field text-start" aria-invalid={!!err} /></>)}
        {step === "code" && (<><p className="mb-4 rounded-ui bg-raise p-3 text-sm">نسخهٔ آزمایشی پیامک نمی‌فرستد. کد تو: <b dir="ltr" className="font-display text-lg">{fa(Number(otp)).replace(/٬/g, "")}</b></p><label className="label" htmlFor="otp">کد پنج‌رقمی</label><input id="otp" autoFocus inputMode="numeric" autoComplete="one-time-code" dir="ltr" maxLength={5} value={code} onChange={(e) => setCode(e.target.value)} className="field text-center font-display text-2xl tracking-[0.4em]" aria-invalid={!!err} /></>)}
        {step === "name" && (<><label className="label" htmlFor="name">نامی که بقیه می‌بینند</label><input id="name" autoFocus value={name} onChange={(e) => setName(e.target.value)} className="field" aria-invalid={!!err} /></>)}
        {err && <Err>{err}</Err>}
        <button className="btn btn-main mt-5 w-full">{step === "phone" ? "گرفتن کد" : step === "code" ? "ورود" : "ساخت حساب"}</button>
        {step === "code" && <button type="button" className="mt-3 w-full text-sm text-mute hover:text-ink" onClick={() => { setStep("phone"); setErr(""); }}>شماره را اشتباه زدم</button>}
      </form>
      {step === "phone" && (
        <div className="mt-7">
          <p className="mb-2 text-sm text-mute">یا با یک حساب آزمایشی وارد شو:</p>
          <div className="grid grid-cols-2 gap-2">
            {users.map((u) => (
              <button key={u.id} onClick={() => { switchTo(u.id); done(u.name); }} className="flex items-center gap-2.5 rounded-ui bg-raise p-2.5 text-start hover:bg-line">
                <Avatar user={u} size={34} /><span className="min-w-0"><b className="block truncate text-sm leading-tight">{u.name}</b><small className="text-mute">{{ "u-player": "بازیکن", "u-sara": "معرف", "u-kaveh": "سازنده", "u-admin": "مدیر" }[u.id]}</small></span>
              </button>
            ))}
          </div>
        </div>
      )}
    </Sheet>
  );
}

/* ---------- پرداخت ---------- */
function PayFlow({ amount, onWallet, onGateway, wallet, disabled }: { amount: number; wallet: number; onWallet: () => void; onGateway: () => void; disabled?: boolean }) {
  const [method, setMethod] = useState<"wallet" | "gateway">(wallet >= amount ? "wallet" : "gateway");
  const [bank, setBank] = useState(false);
  if (bank) return (
    <div className="mt-6 rounded-ui bg-ink p-5 text-ground">
      <p className="font-display text-lg font-bold">درگاه بانکی آزمایشی</p>
      <p className="mt-1 text-sm">این‌جا در نسخهٔ واقعی صفحهٔ شاپرک باز می‌شود. مبلغ: <b>{toman(amount)}</b></p>
      <div className="mt-4 flex flex-wrap gap-2"><button className="btn bg-ground text-ink" onClick={onGateway}>پرداخت موفق</button><button className="btn" onClick={() => setBank(false)}>انصراف</button></div>
    </div>
  );
  const opt = "flex min-h-14 w-full items-center gap-3 rounded-ui border px-4 text-start transition-colors";
  return (
    <div className="mt-6">
      <div role="radiogroup" aria-label="روش پرداخت" className="grid gap-2">
        <button role="radio" aria-checked={method === "wallet"} onClick={() => setMethod("wallet")} className={`${opt} ${method === "wallet" ? "border-accent bg-raise" : "border-line"}`}><Wallet className="size-5" strokeWidth={1.8} /><span className="flex-1">کیف پول</span><span className="text-sm text-mute">{toman(wallet)}</span></button>
        <button role="radio" aria-checked={method === "gateway"} onClick={() => setMethod("gateway")} className={`${opt} ${method === "gateway" ? "border-accent bg-raise" : "border-line"}`}><CreditCard className="size-5" strokeWidth={1.8} /><span className="flex-1">کارت بانکی</span><span className="text-sm text-mute">همهٔ کارت‌های شتاب</span></button>
      </div>
      {method === "wallet" && wallet < amount && <Err>{toman(amount - wallet)} کم داری. با کارت بپرداز یا کیف پولت را شارژ کن.</Err>}
      <button className="btn btn-main btn-lg mt-4 w-full" disabled={disabled || (method === "wallet" && wallet < amount)} onClick={() => (method === "wallet" ? onWallet() : setBank(true))}>پرداخت {toman(amount)}</button>
    </div>
  );
}

function BuyGame({ game, onClose }: { game: Game; onClose: () => void }) {
  const me = useMe();
  const active = useActiveRef(game.id);
  const users = useData((s) => s.users);
  const buy = useData((s) => s.buyGame);
  const { open, toast, launch } = useUI.getState();
  const [code, setCode] = useState(active?.code ?? "");
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");
  const owner = code ? users.find((u) => u.code === code.trim().toUpperCase()) : undefined;
  const valid = !!owner && owner.id !== me?.id;
  const q = quote(game.price, valid);
  const go = (method: "wallet" | "gateway") => { const r = buy(game.id, valid ? code : "", method); if (r.ok) setDone(true); else setErr(r.error); };
  if (!me) return (
    <Sheet title={`خرید ${game.title}`} onClose={onClose} style={themeVars(gameTheme(game))}><p className="mb-5 text-mute">بازی به حسابت وصل می‌شود تا روی هر دستگاهی بازش کنی.</p><button className="btn btn-main w-full" onClick={() => open({ kind: "auth", then: () => open({ kind: "game", gameId: game.id }) })}>ورود و ادامهٔ خرید</button></Sheet>
  );
  if (done) return (
    <Sheet title="مال تو شد" onClose={onClose} style={themeVars(gameTheme(game))}>
      <div className="flex items-center gap-4"><Poster game={game} className="size-24 rounded-ui" /><p className="text-mute">{game.title} در کتابخانه‌ات است. هر وقت خواستی از هر دستگاهی بازی کن.</p></div>
      <button className="btn btn-main btn-lg mt-6 w-full" onClick={() => launch(game.id)}><Play className="size-5 -scale-x-100" fill="currentColor" /> شروع بازی</button>
      <button className="btn btn-soft mt-2 w-full" onClick={() => open({ kind: "share", gameId: game.id })}><Share2 className="size-4" /> معرفی کن و از هر فروش سهم بگیر</button>
    </Sheet>
  );
  return (
    <Sheet title={`خرید ${game.title}`} onClose={onClose} style={themeVars(gameTheme(game))}>
      <div className="flex gap-4">
        <Poster game={game} className="size-28 rounded-ui" />
        <dl className="grid flex-1 content-center gap-1.5">
          <div className="flex justify-between"><dt className="text-mute">قیمت</dt><dd>{toman(q.price)}</dd></div>
          {valid && <div className="flex justify-between text-accent"><dt>تخفیف دعوت</dt><dd>{toman(q.discount)}−</dd></div>}
          <div className="flex justify-between font-display text-lg font-bold"><dt>پرداختی</dt><dd>{toman(q.paid)}</dd></div>
        </dl>
      </div>
      <label className="label mt-6" htmlFor="ref">کد دعوت</label>
      <input id="ref" dir="ltr" value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setErr(""); }} placeholder="مثلاً SARA8" className="field text-start uppercase" />
      <p className={`mt-2 text-sm ${code && !valid ? "text-bad" : valid ? "text-accent" : "text-mute"}`}>{!code ? `با کد دعوت ${fa(ECONOMY.buyerDiscount * 100)}٪ ارزان‌تر می‌خری.` : valid ? `با دعوت ${owner!.name}. تخفیف اعمال شد.` : owner ? "این کد خودت است؛ برای خرید خودت کار نمی‌کند." : "چنین کدی پیدا نشد."}</p>
      {err && <Err>{err}</Err>}
      <PayFlow amount={q.paid} wallet={me.wallet} onWallet={() => go("wallet")} onGateway={() => go("gateway")} />
      <button className="sr-only" onClick={() => toast("")} tabIndex={-1} aria-hidden="true" />
    </Sheet>
  );
}

function BuyPlus({ planId, onClose }: { planId: (typeof PLANS)[number]["id"]; onClose: () => void }) {
  const me = useMe();
  const plan = PLANS.find((p) => p.id === planId)!;
  const buy = useData((s) => s.buyPlus);
  const { open, toast } = useUI.getState();
  const [err, setErr] = useState("");
  const go = (m: "wallet" | "gateway") => { const r = buy(planId, m); if (r.ok) { toast("اشتراک ویژه فعال شد"); onClose(); } else setErr(r.error); };
  return (
    <Sheet title={`اشتراک ${plan.name}`} onClose={onClose}>
      {me ? (<><p className="text-mute">همهٔ بازی‌های ویژه باز می‌شوند و پیش از بازی‌های رایگان تبلیغ نمی‌بینی. تمدید خودکار ندارد.</p>{err && <Err>{err}</Err>}<PayFlow amount={plan.price} wallet={me.wallet} onWallet={() => go("wallet")} onGateway={() => go("gateway")} /></>)
        : <button className="btn btn-main w-full" onClick={() => open({ kind: "auth", then: () => open({ kind: "plus", plan: planId }) })}>ورود و ادامه</button>}
    </Sheet>
  );
}

function TopUp({ onClose }: { onClose: () => void }) {
  const me = useMe();
  const topUp = useData((s) => s.topUp);
  const toast = useUI((s) => s.toast);
  const [raw, setRaw] = useState("100000");
  const amount = Number(latinDigits(raw).replace(/\D/g, "")) || 0;
  if (!me) return null;
  return (
    <Sheet title="کیف پول" onClose={onClose}>
      <p className="font-display text-4xl font-black">{fa(me.wallet)} <small className="text-lg font-medium text-mute">تومان</small></p>
      <label className="label mt-6" htmlFor="amt">مبلغ شارژ (تومان)</label>
      <input id="amt" inputMode="numeric" value={amount ? fa(amount) : ""} onChange={(e) => setRaw(e.target.value)} className="field font-display text-xl" />
      <div className="mt-2 flex flex-wrap gap-2">{[50_000, 100_000, 200_000, 500_000].map((v) => <button key={v} className="chip !bg-raise" data-on={amount === v} onClick={() => setRaw(String(v))}>{fa(v / 1000)} هزار</button>)}</div>
      <button className="btn btn-main btn-lg mt-6 w-full" disabled={amount < 10_000} onClick={() => { topUp(amount); toast(`${toman(amount)} شارژ شد`); onClose(); }}>شارژ از درگاه آزمایشی</button>
      <Link href="/earn" onClick={onClose} className="mt-4 block text-center text-sm text-mute hover:text-ink">گردش حساب و برداشت</Link>
    </Sheet>
  );
}

/* ---------- اشتراک‌گذاری ---------- */
export function useCopy() {
  const toast = useUI((s) => s.toast);
  const [ok, setOk] = useState(false);
  return [ok, async (text: string) => {
    try { await navigator.clipboard.writeText(text); } catch { const t = document.createElement("textarea"); t.value = text; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); }
    setOk(true); toast("کپی شد"); setTimeout(() => setOk(false), 1800);
  }] as const;
}

function Share({ game, onClose }: { game: Game; onClose: () => void }) {
  const me = useMe();
  const open = useUI((s) => s.open);
  const [ok, copy] = useCopy();
  const [ok2, copy2] = useCopy();
  const link = `${location.origin}/game/${game.id}${me ? `?ref=${me.code}` : ""}`;
  const q = quote(game.price, true);
  const caption = game.access === "paid" && me ? `«${game.title}» را بدون دانلود، همین‌جا توی مرورگر بازی کن. با لینک من ${fa(ECONOMY.buyerDiscount * 100)}٪ تخفیف داری:` : `«${game.title}» را بدون دانلود و نصب همین‌جا بازی کن:`;
  const e = encodeURIComponent;
  const apps: [string, string][] = [["تلگرام", `https://t.me/share/url?url=${e(link)}&text=${e(caption)}`], ["واتساپ", `https://wa.me/?text=${e(`${caption}\n${link}`)}`], ["ایتا", `https://eitaa.com/share/url?url=${e(link)}&text=${e(caption)}`], ["بله", `https://ble.ir/share/url?url=${e(link)}&text=${e(caption)}`]];
  return (
    <Sheet title={`معرفی ${game.title}`} onClose={onClose} style={themeVars(gameTheme(game))}>
      {me ? <p className="text-mute">{game.access === "paid" ? <>هر کس با این لینک بخرد {toman(q.discount)} تخفیف می‌گیرد و <b className="text-accent">{toman(q.commission)}</b> به کیف پول تو می‌آید.</> : "کد دعوت تو داخل لینک است و بازدیدهایش در بخش کسب درآمد شمرده می‌شود."}</p>
        : <p className="text-mute">وارد حسابت شو تا کد دعوت تو داخل لینک برود و از فروش‌ها سهم بگیری. <button className="text-accent underline underline-offset-4" onClick={() => open({ kind: "auth", then: () => open({ kind: "share", gameId: game.id }) })}>ورود</button></p>}
      <div className="mt-5 flex items-center gap-2 rounded-ui bg-deep p-1.5 ps-3"><span dir="ltr" className="min-w-0 flex-1 truncate text-start text-sm">{link.replace(/^https?:\/\//, "")}</span><button className="btn btn-main btn-sm" onClick={() => copy(link)}>{ok ? <Check className="size-4" /> : <Copy className="size-4" />} کپی لینک</button></div>
      <div className="mt-3 grid grid-cols-4 gap-2">{apps.map(([n, u]) => <a key={n} href={u} target="_blank" rel="noreferrer" className="btn btn-soft btn-sm !px-2">{n}</a>)}</div>
      <div className="mt-6 rounded-ui bg-raise p-4"><div className="mb-1 flex items-center justify-between"><b className="text-sm">متن آماده برای کانال</b><button className="flex items-center gap-1.5 text-sm text-accent" onClick={() => copy2(`${caption}\n${link}`)}>{ok2 ? <Check className="size-4" /> : <Copy className="size-4" />} کپی متن</button></div><p className="text-sm text-mute">{caption}</p></div>
    </Sheet>
  );
}

/* ---------- امتیاز ---------- */
export function StarPicker({ value, onChange, size = "size-11" }: { value: number; onChange: (n: number) => void; size?: string }) {
  const [h, setH] = useState(0);
  return (
    <div role="radiogroup" aria-label="امتیاز از پنج" className="flex" onPointerLeave={() => setH(0)}>
      {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${fa(n)} ستاره`} onPointerEnter={() => setH(n)} onClick={() => onChange(n)} className="p-1 text-accent transition-transform hover:scale-110"><StarIcon fill={(h || value) >= n ? 1 : 0} className={size} /></button>)}
    </div>
  );
}

function Rate({ game, stars, onClose }: { game: Game; stars?: number; onClose: () => void }) {
  const me = useMe();
  const mine = useReviews(game.id).find((r) => r.userId === me?.id);
  const rate = useData((s) => s.rate);
  const { toast, open } = useUI.getState();
  const [n, setN] = useState(stars ?? mine?.stars ?? 0);
  const [text, setText] = useState(mine?.text ?? "");
  const words = ["", "دوست نداشتم", "می‌شد بهتر باشد", "بد نبود", "خوب بود", "شاهکار"];
  return (
    <Sheet title={`${game.title} چطور بود؟`} onClose={onClose} style={themeVars(gameTheme(game))}>
      <div className="flex items-center gap-4"><StarPicker value={n} onChange={setN} /><span className="text-mute">{words[n]}</span></div>
      <label className="label mt-5" htmlFor="rv">نظرت (اختیاری)</label>
      <textarea id="rv" rows={3} maxLength={400} value={text} onChange={(e) => setText(e.target.value)} className="field resize-none" placeholder="چه چیزش یادت ماند؟" />
      <button className="btn btn-main mt-4 w-full" disabled={!n} onClick={() => { const save = () => { useData.getState().rate(game.id, n, text); toast("نظرت ثبت شد"); }; if (me) { rate(game.id, n, text); toast("نظرت ثبت شد"); onClose(); } else open({ kind: "auth", reason: "برای ثبت نظر وارد حسابت شو.", then: save }); }}>ثبت نظر</button>
    </Sheet>
  );
}

export function Dialogs() {
  const modal = useUI((s) => s.modal);
  const open = useUI((s) => s.open);
  const games = useAllGames();
  if (!modal) return null;
  const close = () => open(null);
  if (modal.kind === "auth") return <Auth reason={modal.reason} then={modal.then} onClose={close} />;
  if (modal.kind === "plus") return <BuyPlus key={modal.plan} planId={modal.plan} onClose={close} />;
  if (modal.kind === "topup") return <TopUp onClose={close} />;
  const game = games.find((g) => g.id === modal.gameId);
  if (!game) return null;
  if (modal.kind === "game") return <BuyGame key={game.id} game={game} onClose={close} />;
  if (modal.kind === "share") return <Share game={game} onClose={close} />;
  return <Rate game={game} stars={modal.stars} onClose={close} />;
}
