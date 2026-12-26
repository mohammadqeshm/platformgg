"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bell, Compass, Crown, Gamepad2, HandCoins, House, LayoutGrid, Library, LogOut, Plus, Search, ShieldCheck, Upload, Wallet, Wifi, X,
} from "lucide-react";
import { ago, normalize, toman } from "@/lib/format";
import { CATEGORIES } from "@/lib/themes";
import { accessLabel, isPlus, useData, useGames, useMe } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { goCategory } from "@/lib/gate";
import { Avatar } from "./bits";
import { CategoryIcon, Logo, Mark } from "./marks";

const MAIN = [
  { href: "/", label: "خانه", icon: House },
  { href: "/explore", label: "کاوش", icon: Compass },
  { href: "/library", label: "کتابخانه", icon: Library },
];
const WORK = [
  { href: "/earn", label: "کسب درآمد", icon: HandCoins },
  { href: "/studio", label: "استودیو سازنده", icon: Gamepad2 },
];

function useGoCategory() {
  const path = usePathname();
  const router = useRouter();
  return (id: string | null) => {
    if (path === "/") goCategory(id);
    else router.push(id ? `/?c=${id}` : "/");
  };
}

function Sidebar() {
  const path = usePathname();
  const category = useUI((s) => s.category);
  const go = useGoCategory();
  const me = useMe();
  const row = "group flex min-h-11 w-full items-center gap-3 rounded-ui px-3 text-[0.975rem] transition-colors";
  const on = "bg-raise text-ink font-semibold";
  const off = "text-mute hover:text-ink hover:bg-panel";
  return (
    <aside className="fixed inset-y-0 start-0 z-30 hidden w-[var(--side)] flex-col bg-deep/80 lg:flex">
      <Link href="/" onClick={(e) => { if (path === "/") { e.preventDefault(); go(null); } }} className="flex h-[var(--top)] shrink-0 items-center px-5" aria-label="خان هشتم، خانه">
        <Logo />
      </Link>
      <nav aria-label="منوی اصلی" className="flex-1 overflow-y-auto px-3 pb-4 [scrollbar-width:none]">
        {MAIN.map(({ href, label, icon: Icon }) => {
          const active = path === href && !(href === "/" && category);
          return (
            <Link key={href} href={href} onClick={(e) => { if (href === "/" && path === "/") { e.preventDefault(); go(null); } }} aria-current={active ? "page" : undefined} className={`${row} ${active ? on : off}`}>
              <Icon className="size-[1.35rem]" strokeWidth={1.8} /> {label}
            </Link>
          );
        })}
        <div className="my-3 h-px bg-line/60" />
        {CATEGORIES.map((c) => {
          const active = path === "/" && category === c.id;
          return (
            <button key={c.id} onClick={() => go(active ? null : c.id)} aria-pressed={active} className={`${row} ${active ? "bg-accent font-bold text-on-accent" : off}`}>
              <CategoryIcon id={c.id} className={`size-[1.6rem] -ms-0.5 transition-transform duration-300 ${active ? "" : "group-hover:scale-110"}`} /> {c.name}
            </button>
          );
        })}
        <div className="my-3 h-px bg-line/60" />
        {[...WORK, ...(me?.role === "admin" ? [{ href: "/admin", label: "مدیریت", icon: ShieldCheck }] : [])].map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined} className={`${row} ${path.startsWith(href) ? on : off}`}>
            <Icon className="size-[1.35rem]" strokeWidth={1.8} /> {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

function SearchBox({ autoFocus, onDone }: { autoFocus?: boolean; onDone?: () => void }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const games = useGames();
  const router = useRouter();
  const box = useRef<HTMLFormElement>(null);
  const n = normalize(q);
  const hits = n ? games.filter((g) => normalize(g.title + g.tagline + g.devName + g.categories.map((c) => CATEGORIES.find((x) => x.id === c)?.name).join("")).includes(n)).slice(0, 6) : [];
  useEffect(() => {
    const close = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const slash = (e: KeyboardEvent) => { if (e.key === "/" && !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName)) { e.preventDefault(); box.current?.querySelector("input")?.focus(); } };
    addEventListener("pointerdown", close); addEventListener("keydown", slash);
    return () => { removeEventListener("pointerdown", close); removeEventListener("keydown", slash); };
  }, []);
  const pick = (href: string) => { setOpen(false); setQ(""); onDone?.(); router.push(href); };
  return (
    <form ref={box} role="search" className="relative w-full" onSubmit={(e) => { e.preventDefault(); if (hits[i]) pick(`/game/${hits[i].id}`); else if (q.trim()) pick(`/explore?q=${encodeURIComponent(q.trim())}`); }}>
      <Search className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-mute" strokeWidth={1.8} />
      <input
        autoFocus={autoFocus} value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setI(0); setOpen(true); }}
        onKeyDown={(e) => { if (e.key === "ArrowDown") { e.preventDefault(); setI((x) => Math.min(hits.length - 1, x + 1)); } if (e.key === "ArrowUp") { e.preventDefault(); setI((x) => Math.max(0, x - 1)); } if (e.key === "Escape") { setOpen(false); onDone?.(); } }}
        placeholder="اسم بازی، سازنده یا دسته" aria-label="جست‌وجوی بازی" className="field !min-h-11 !ps-11" />
      {open && n && (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-ui bg-raise shadow-2xl shadow-black/50">
          {hits.length ? hits.map((g, k) => (
            <button type="button" key={g.id} onMouseEnter={() => setI(k)} onClick={() => pick(`/game/${g.id}`)} className={`flex w-full items-center gap-3 p-2.5 text-start ${k === i ? "bg-line" : ""}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.poster} alt="" className="size-12 rounded-[calc(var(--radius)*0.7)] object-cover" />
              <span className="min-w-0 flex-1"><b className="block font-display">{g.title}</b><span className="block truncate text-sm text-mute">{g.devName}</span></span>
              <span className="text-sm text-mute">{accessLabel(g)}</span>
            </button>
          )) : <p className="p-4 text-mute">بازی‌ای با «{q}» پیدا نشد.</p>}
        </div>
      )}
    </form>
  );
}

function Pop({ label, trigger, children, className = "" }: { label: string; trigger: React.ReactNode; children: (close: () => void) => React.ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    addEventListener("pointerdown", down); addEventListener("keydown", esc);
    return () => { removeEventListener("pointerdown", down); removeEventListener("keydown", esc); };
  }, [open]);
  return (
    <div ref={box} className="relative">
      <button onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={label} className="icon-btn relative">{trigger}</button>
      {open && <div className={`absolute end-0 top-[calc(100%+10px)] z-50 max-h-[78dvh] w-[min(320px,calc(100vw-24px))] overflow-auto rounded-ui bg-raise shadow-2xl shadow-black/60 ${className}`}>{children(() => setOpen(false))}</div>}
    </div>
  );
}

function Notices() {
  const me = useMe();
  const all = useData((s) => s.notices);
  const read = useData((s) => s.readNotices);
  if (!me) return null;
  const list = all.filter((n) => n.userId === me.id).slice(0, 12);
  const fresh = list.filter((n) => !n.read).length;
  return (
    <Pop label={fresh ? `اعلان‌ها، ${fresh} تازه` : "اعلان‌ها"} trigger={<><Bell className="size-[1.35rem]" strokeWidth={1.8} />{fresh > 0 && <span className="absolute end-2.5 top-2.5 size-2.5 rounded-full bg-bad ring-2 ring-ground" />}</>}>
      {(close) => (
        <div>
          <div className="flex items-center justify-between px-4 pb-2 pt-4"><b className="font-display text-lg">اعلان‌ها</b>{fresh > 0 && <button onClick={read} className="text-sm text-accent hover:underline">همه را خواندم</button>}</div>
          {list.length ? list.map((n) => (
            <Link key={n.id} href={n.href ?? "#"} onClick={() => { read(); close(); }} className="block px-4 py-3 hover:bg-line">
              <p className={n.read ? "text-mute" : ""}>{n.text}</p><span className="text-sm text-mute">{ago(n.at)}</span>
            </Link>
          )) : <p className="px-4 pb-5 text-mute">فعلاً خبری نیست. فروش لینک‌ها و وضعیت بازی‌هایت این‌جا می‌آید.</p>}
        </div>
      )}
    </Pop>
  );
}

function Account() {
  const me = useMe();
  const users = useData((s) => s.users);
  const { switchTo, logout, setDataSaver } = useData.getState();
  const saver = useData((s) => s.dataSaver);
  const open = useUI((s) => s.open);
  if (!me) return <button onClick={() => open({ kind: "auth" })} className="btn btn-soft btn-sm">ورود</button>;
  const item = "flex min-h-11 w-full items-center gap-3 px-4 text-start hover:bg-line";
  return (
    <Pop label={`حساب ${me.name}`} trigger={<Avatar user={me} size={34} />}>
      {(close) => (
        <div className="pb-2">
          <div className="flex items-center gap-3 p-4">
            <Avatar user={me} size={46} />
            <div className="min-w-0"><b className="block truncate font-display text-lg leading-tight">{me.name}</b><span className="text-sm text-mute">{isPlus(me) ? "اشتراک ویژه فعال است" : me.role === "admin" ? "مدیر سایت" : `کد دعوت ${me.code}`}</span></div>
          </div>
          <button className={item} onClick={() => { close(); open({ kind: "topup" }); }}><Wallet className="size-5" strokeWidth={1.8} /><span className="flex-1">کیف پول</span><span className="text-sm text-mute">{toman(me.wallet)}</span></button>
          <Link href="/plus" onClick={close} className={item}><Crown className="size-5" strokeWidth={1.8} /> اشتراک ویژه</Link>
          <Link href="/earn" onClick={close} className={item}><HandCoins className="size-5" strokeWidth={1.8} /> کسب درآمد</Link>
          <Link href="/studio" onClick={close} className={item}><Gamepad2 className="size-5" strokeWidth={1.8} /> استودیو سازنده</Link>
          {me.role === "admin" && <Link href="/admin" onClick={close} className={item}><ShieldCheck className="size-5" strokeWidth={1.8} /> مدیریت</Link>}
          <button className={item} role="switch" aria-checked={saver} onClick={() => setDataSaver(!saver)}>
            <Wifi className="size-5" strokeWidth={1.8} /><span className="flex-1">صرفه‌جویی اینترنت</span>
            <span className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${saver ? "justify-end bg-accent" : "bg-line"}`}><i className={`size-5 rounded-full ${saver ? "bg-on-accent" : "bg-ink"}`} /></span>
          </button>
          <div className="mx-4 my-2 h-px bg-line" />
          <p className="px-4 pb-1 text-sm text-mute">تعویض حساب آزمایشی</p>
          {users.filter((u) => u.id !== me.id).slice(0, 6).map((u) => (
            <button key={u.id} className={item} onClick={() => { switchTo(u.id); close(); useUI.getState().toast(`حالا ${u.name} هستی`); }}><Avatar user={u} size={26} /> {u.name}</button>
          ))}
          <button className={`${item} text-mute`} onClick={() => { logout(); close(); }}><LogOut className="size-5" strokeWidth={1.8} /> خروج</button>
        </div>
      )}
    </Pop>
  );
}

function Topbar() {
  const [find, setFind] = useState(false);
  const [solid, setSolid] = useState(false);
  const ready = useUI((s) => s.ready);
  useEffect(() => {
    const f = () => setSolid(scrollY > 24);
    f(); addEventListener("scroll", f, { passive: true });
    return () => removeEventListener("scroll", f);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-20 flex h-[var(--top)] items-center gap-2 px-3 transition-colors duration-300 sm:px-5 lg:ps-[calc(var(--side)+2rem)] lg:pe-8 ${solid ? "bg-ground/95" : ""}`}>
      {find ? (
        <div className="flex w-full items-center gap-1 lg:hidden"><SearchBox autoFocus onDone={() => setFind(false)} /><button className="icon-btn" aria-label="بستن جست‌وجو" onClick={() => setFind(false)}><X className="size-5" /></button></div>
      ) : (
        <>
          <Link href="/" className="lg:hidden" aria-label="خان هشتم، خانه"><Logo /></Link>
          <div className="hidden w-full max-w-md lg:block"><SearchBox /></div>
          <div className="ms-auto flex items-center gap-1 sm:gap-2">
            <button className="icon-btn lg:hidden" aria-label="جست‌وجو" onClick={() => setFind(true)}><Search className="size-[1.35rem]" strokeWidth={1.8} /></button>
            <Link href="/studio/new" className="btn btn-soft btn-sm hidden sm:inline-flex"><Upload className="size-4" /> انتشار بازی</Link>
            {ready && <><Notices /><Account /></>}
          </div>
        </>
      )}
    </header>
  );
}

function MobileNav() {
  const path = usePathname();
  const category = useUI((s) => s.category);
  const go = useGoCategory();
  const items = [
    { href: "/", label: "خانه", icon: House }, { href: "/explore", label: "کاوش", icon: Compass }, { href: "/studio/new", label: "انتشار", icon: Plus },
    { href: "/library", label: "کتابخانه", icon: LayoutGrid }, { href: "/earn", label: "درآمد", icon: HandCoins },
  ];
  return (
    <nav aria-label="منوی پایین" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 bg-deep pb-[env(safe-area-inset-bottom)] lg:hidden">
      {items.map(({ href, label, icon: Icon }) => {
        const active = path === href;
        return (
          <Link key={href} href={href} onClick={(e) => { if (href === "/" && path === "/" && category) { e.preventDefault(); go(null); } }} aria-current={active ? "page" : undefined}
            className={`flex h-[68px] flex-col items-center justify-center gap-1 text-[0.78rem] font-medium ${active ? "text-accent" : "text-mute"}`}>
            <Icon className="size-[1.4rem]" strokeWidth={active ? 2.2 : 1.7} /> {label}
          </Link>
        );
      })}
    </nav>
  );
}

function Toasts() {
  const toasts = useUI((s) => s.toasts);
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-24 z-[120] flex flex-col items-center gap-2 px-4 lg:bottom-8">
      {toasts.map((t) => (
        <p key={t.id} className={`flex items-center gap-2.5 rounded-ui px-5 py-3 font-medium shadow-xl shadow-black/50 [animation:toast-in_.35s_var(--ease-out-quint)] ${t.tone === "bad" ? "bg-bad text-black" : "bg-ink text-ground"}`}><Mark className="size-4" />{t.text}</p>
      ))}
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a href="#main" className="fixed start-4 top-2 z-[90] -translate-y-20 rounded-ui bg-accent px-4 py-2 text-on-accent focus:translate-y-0">رفتن به محتوا</a>
      <Sidebar />
      <Topbar />
      <main id="main" className="shell relative z-[2]">{children}</main>
      <MobileNav />
      <Toasts />
    </>
  );
}
