"use client";

import { useMemo } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { ECONOMY, PLANS, quote } from "./economy";
import { fa, latinDigits, toman, uid } from "./format";
import { DEMO_USERS, SEED_CLICKS, SEED_GAMES, SEED_NOTICES, SEED_PURCHASES, SEED_REVIEWS, SEED_TX } from "./seed";
import type { Click, Game, Notice, PlanId, PlayStat, Purchase, Review, Tx, User, Withdrawal } from "./types";

/*
 * انبار دادهٔ نسخهٔ نمایشی. همه‌چیز در localStorage همین مرورگر می‌ماند.
 * برای اتصال بک‌اند کافی است بدنهٔ همین اکشن‌ها به درخواست API تبدیل شود؛ امضای آن‌ها ثابت بماند، صفحه‌ها تغییری نمی‌خواهند.
 */

export const GUEST = "guest";

export type GameDraft = Pick<Game, "title" | "url" | "poster" | "description"> &
  Partial<Pick<Game, "tagline" | "categories" | "access" | "price" | "shots" | "clip" | "controls" | "palette" | "session">>;

interface Data {
  users: User[];
  currentId: string | null;
  games: Game[];
  overrides: Record<string, Partial<Game>>;
  saves: Record<string, string[]>;
  reviews: Review[];
  plays: PlayStat[];
  purchases: Purchase[];
  txs: Tx[];
  clicks: Click[];
  withdrawals: Withdrawal[];
  notices: Notice[];
  ref: { code: string; gameId: string; at: number } | null;
  dataSaver: boolean;
}

type Result = { ok: true } | { ok: false; error: string };

interface Actions {
  findByPhone: (phone: string) => User | undefined;
  signUp: (phone: string, name: string) => User;
  switchTo: (id: string) => void;
  logout: () => void;
  toggleSave: (gameId: string) => boolean;
  startPlay: (gameId: string) => void;
  endPlay: (gameId: string, seconds: number, best: number) => void;
  rate: (gameId: string, stars: number, text: string) => void;
  buyGame: (gameId: string, code: string, method: "wallet" | "gateway") => Result;
  buyPlus: (plan: PlanId, method: "wallet" | "gateway") => Result;
  topUp: (amount: number) => void;
  withdraw: (amount: number, sheba: string) => Result;
  settle: (id: string, ok: boolean) => void;
  trackRef: (code: string, gameId: string) => void;
  submitGame: (d: GameDraft) => Game;
  review: (gameId: string, ok: boolean, reason?: string) => void;
  patchGame: (gameId: string, patch: Partial<Game>) => void;
  readNotices: () => void;
  setDataSaver: (v: boolean) => void;
  reset: () => void;
}

const initial: Data = {
  users: DEMO_USERS,
  currentId: null,
  games: [],
  overrides: {},
  saves: { "u-player": ["simorgh", "aal"] },
  reviews: [],
  plays: [],
  purchases: [],
  txs: [],
  clicks: [],
  withdrawals: [
    { id: "w-seed", userId: "u-sara", userName: "سارا نیک‌راد", amount: 200_000, sheba: "IR820540102680020817909002", status: "waiting", at: Date.now() - 5 * 3_600_000 },
  ],
  notices: SEED_NOTICES,
  ref: null,
  dataSaver: false,
};

const HUES = [12, 40, 95, 160, 200, 230, 280, 330];
const makeCode = (users: User[]) => {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  for (;;) {
    const c = Array.from({ length: 6 }, () => abc[Math.floor(Math.random() * abc.length)]).join("");
    if (!users.some((u) => u.code === c)) return c;
  }
};

export const useData = create<Data & Actions>()(
  persist(
    (set, get) => {
      const me = () => get().users.find((u) => u.id === get().currentId);
      const pay = (userId: string, amount: number) =>
        set((s) => ({ users: s.users.map((u) => (u.id === userId ? { ...u, wallet: u.wallet + amount } : u)) }));
      const tx = (t: Omit<Tx, "id" | "at">) => set((s) => ({ txs: [{ ...t, id: uid("t"), at: Date.now() }, ...s.txs] }));
      const notify = (userId: string, text: string, href?: string) =>
        set((s) => ({ notices: [{ id: uid("n"), userId, text, href, at: Date.now(), read: false }, ...s.notices] }));
      const allGames = () => mergeGames(get().games, get().overrides);

      return {
        ...initial,

        findByPhone: (phone) => get().users.find((u) => u.phone === latinDigits(phone)),

        signUp: (phone, name) => {
          const u: User = {
            id: uid("u"), name: name.trim(), phone: latinDigits(phone), role: "player", code: makeCode(get().users),
            hue: HUES[Math.floor(Math.random() * HUES.length)], wallet: 0, createdAt: Date.now(),
          };
          set((s) => ({ users: [...s.users, u] }));
          get().switchTo(u.id);
          notify(u.id, "خوش آمدی. کد دعوت تو ساخته شد؛ از بخش کسب درآمد بردارش.", "/earn");
          return u;
        },

        switchTo: (id) =>
          set((s) => {
            // کتابخانه و رکوردهای مهمان به حساب تازه می‌رسد
            const guest = s.saves[GUEST] ?? [];
            const saves = { ...s.saves, [id]: [...new Set([...(s.saves[id] ?? []), ...guest])], [GUEST]: [] };
            const plays = s.plays.filter((p) => p.userId !== GUEST);
            for (const g of s.plays.filter((p) => p.userId === GUEST)) {
              const i = plays.findIndex((p) => p.userId === id && p.gameId === g.gameId);
              if (i < 0) plays.push({ ...g, userId: id });
              else plays[i] = { ...plays[i], count: plays[i].count + g.count, seconds: plays[i].seconds + g.seconds, best: Math.max(plays[i].best, g.best), lastAt: Math.max(plays[i].lastAt, g.lastAt) };
            }
            return { currentId: id, saves, plays };
          }),

        logout: () => set({ currentId: null }),

        toggleSave: (gameId) => {
          const id = get().currentId ?? GUEST;
          const list = get().saves[id] ?? [];
          const has = list.includes(gameId);
          set((s) => ({ saves: { ...s.saves, [id]: has ? list.filter((g) => g !== gameId) : [gameId, ...list] } }));
          return !has;
        },

        startPlay: (gameId) => {
          const userId = get().currentId ?? GUEST;
          set((s) => {
            const i = s.plays.findIndex((p) => p.userId === userId && p.gameId === gameId);
            const plays = [...s.plays];
            if (i < 0) plays.push({ userId, gameId, count: 1, seconds: 0, best: 0, lastAt: Date.now() });
            else plays[i] = { ...plays[i], count: plays[i].count + 1, lastAt: Date.now() };
            return { plays };
          });
        },

        endPlay: (gameId, seconds, best) => {
          const userId = get().currentId ?? GUEST;
          set((s) => ({
            plays: s.plays.map((p) =>
              p.userId === userId && p.gameId === gameId
                ? { ...p, seconds: p.seconds + Math.round(seconds), best: Math.max(p.best, Math.round(best)), lastAt: Date.now() }
                : p,
            ),
          }));
        },

        rate: (gameId, stars, text) => {
          const u = me();
          if (!u) return;
          const r: Review = { id: uid("r"), gameId, userId: u.id, userName: u.name, hue: u.hue, stars, text: text.trim(), createdAt: Date.now() };
          set((s) => ({ reviews: [r, ...s.reviews.filter((x) => !(x.gameId === gameId && x.userId === u.id))] }));
        },

        buyGame: (gameId, code, method) => {
          const u = me();
          const g = allGames().find((x) => x.id === gameId);
          if (!u) return { ok: false, error: "اول وارد حسابت شو." };
          if (!g || g.access !== "paid") return { ok: false, error: "این بازی فروشی نیست." };
          if (get().purchases.some((p) => p.userId === u.id && p.gameId === gameId)) return { ok: false, error: "این بازی را قبلاً خریده‌ای." };
          const owner = code ? get().users.find((x) => x.code === code.trim().toUpperCase()) : undefined;
          const valid = owner && owner.id !== u.id ? owner : undefined;
          const q = quote(g.price, !!valid);
          if (method === "wallet") {
            if (u.wallet < q.paid) return { ok: false, error: `موجودی کیف پولت ${toman(u.wallet)} است و کافی نیست.` };
            pay(u.id, -q.paid);
          }
          set((s) => ({
            purchases: [{ id: uid("p"), userId: u.id, gameId, price: q.price, paid: q.paid, refUserId: valid?.id, commission: q.commission, devShare: q.devShare, at: Date.now() }, ...s.purchases],
            ref: null,
          }));
          tx({ userId: u.id, kind: "purchase", amount: -q.paid, note: `خرید ${g.title}${method === "gateway" ? " از درگاه" : ""}` });
          if (valid) {
            pay(valid.id, q.commission);
            tx({ userId: valid.id, kind: "commission", amount: q.commission, note: `سهم معرفی ${g.title}` });
            notify(valid.id, `یک نفر با لینک تو ${g.title} را خرید. ${toman(q.commission)} به کیف پولت آمد.`, "/earn");
          }
          if (get().users.some((x) => x.id === g.devId)) {
            pay(g.devId, q.devShare);
            tx({ userId: g.devId, kind: "sale", amount: q.devShare, note: `فروش ${g.title}` });
            notify(g.devId, `${g.title} فروش رفت. سهم تو ${toman(q.devShare)}.`, "/studio");
          }
          return { ok: true };
        },

        buyPlus: (planId, method) => {
          const u = me();
          const plan = PLANS.find((p) => p.id === planId);
          if (!u || !plan) return { ok: false, error: "اول وارد حسابت شو." };
          if (method === "wallet") {
            if (u.wallet < plan.price) return { ok: false, error: `موجودی کیف پولت ${toman(u.wallet)} است و کافی نیست.` };
            pay(u.id, -plan.price);
          }
          const from = Math.max(Date.now(), u.plusUntil ?? 0);
          set((s) => ({ users: s.users.map((x) => (x.id === u.id ? { ...x, plusUntil: from + plan.days * 86_400_000 } : x)) }));
          tx({ userId: u.id, kind: "plus", amount: -plan.price, note: `اشتراک ویژهٔ ${plan.name}` });
          return { ok: true };
        },

        topUp: (amount) => {
          const u = me();
          if (!u || amount <= 0) return;
          pay(u.id, amount);
          tx({ userId: u.id, kind: "topup", amount, note: "شارژ کیف پول" });
        },

        withdraw: (amount, shebaRaw) => {
          const u = me();
          const sheba = latinDigits(shebaRaw).replace(/\s/g, "").toUpperCase().replace(/^(?!IR)/, "IR");
          if (!u) return { ok: false, error: "اول وارد حسابت شو." };
          if (!/^IR\d{24}$/.test(sheba)) return { ok: false, error: "شمارهٔ شبا باید ۲۴ رقم بعد از IR باشد." };
          if (amount < ECONOMY.minWithdraw) return { ok: false, error: `کمترین مبلغ برداشت ${toman(ECONOMY.minWithdraw)} است.` };
          if (amount > u.wallet) return { ok: false, error: "این مبلغ از موجودی‌ات بیشتر است." };
          pay(u.id, -amount);
          set((s) => ({ withdrawals: [{ id: uid("w"), userId: u.id, userName: u.name, amount, sheba, status: "waiting", at: Date.now() }, ...s.withdrawals] }));
          tx({ userId: u.id, kind: "withdraw", amount: -amount, note: "درخواست برداشت" });
          notify("u-admin", `${u.name} درخواست برداشت ${toman(amount)} دارد.`, "/admin");
          return { ok: true };
        },

        settle: (id, ok) => {
          const w = get().withdrawals.find((x) => x.id === id);
          if (!w || w.status !== "waiting") return;
          set((s) => ({ withdrawals: s.withdrawals.map((x) => (x.id === id ? { ...x, status: ok ? "paid" : "rejected" } : x)) }));
          if (ok) notify(w.userId, `${toman(w.amount)} به شبای تو واریز شد.`, "/earn");
          else {
            pay(w.userId, w.amount);
            tx({ userId: w.userId, kind: "refund", amount: w.amount, note: "برگشت برداشت" });
            notify(w.userId, "درخواست برداشت رد شد و پول به کیف پولت برگشت.", "/earn");
          }
        },

        trackRef: (codeRaw, gameId) => {
          const code = codeRaw.trim().toUpperCase();
          const owner = get().users.find((u) => u.code === code);
          if (!owner || owner.id === get().currentId) return;
          const last = get().ref;
          if (last && last.code === code && last.gameId === gameId && Date.now() - last.at < 60_000) return;
          set((s) => ({
            ref: { code, gameId, at: Date.now() },
            clicks: [{ id: uid("c"), refUserId: owner.id, gameId, at: Date.now() }, ...s.clicks],
          }));
        },

        submitGame: (d) => {
          const u = me();
          const devId = u?.id ?? GUEST;
          const g: Game = {
            id: uid("g"), title: d.title.trim(), tagline: d.tagline?.trim() || "", description: d.description.trim(), url: d.url.trim(), poster: d.poster.trim(),
            clip: d.clip?.trim() || undefined, shots: d.shots ?? [], categories: d.categories?.length ? d.categories : ["action"],
            access: d.access ?? "free", price: d.access === "paid" ? d.price ?? 0 : 0, palette: d.palette, session: d.session, controls: d.controls,
            devId, devName: u?.name ?? "ناشناس", status: "pending", createdAt: Date.now(), external: /^https?:/i.test(d.url.trim()),
            base: { plays: 0, rating: 0, votes: 0, saves: 0 },
          };
          set((s) => ({ games: [g, ...s.games] }));
          notify("u-admin", `«${g.title}» از ${g.devName} منتظر بررسی است.`, "/admin");
          return g;
        },

        review: (gameId, ok, reason) => {
          const g = allGames().find((x) => x.id === gameId);
          if (!g) return;
          get().patchGame(gameId, ok ? { status: "published", rejectReason: undefined, createdAt: Date.now() } : { status: "rejected", rejectReason: reason });
          notify(g.devId, ok ? `«${g.title}» تأیید و منتشر شد.` : `«${g.title}» تأیید نشد. دلیل: ${reason}`, ok ? `/game/${gameId}` : "/studio");
        },

        patchGame: (gameId, patch) =>
          set((s) =>
            s.games.some((g) => g.id === gameId)
              ? { games: s.games.map((g) => (g.id === gameId ? { ...g, ...patch } : g)) }
              : { overrides: { ...s.overrides, [gameId]: { ...s.overrides[gameId], ...patch } } },
          ),

        readNotices: () => {
          const id = get().currentId;
          set((s) => ({ notices: s.notices.map((n) => (n.userId === id ? { ...n, read: true } : n)) }));
        },

        setDataSaver: (v) => set({ dataSaver: v }),
        reset: () => set({ ...initial }),
      };
    },
    { name: "khan8:v1", storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);

function mergeGames(own: Game[], overrides: Record<string, Partial<Game>>): Game[] {
  return [...own, ...SEED_GAMES.map((g) => (overrides[g.id] ? { ...g, ...overrides[g.id] } : g))];
}

/* ---------- انتخابگرها ---------- */

export function useAllGames() {
  const games = useData((s) => s.games);
  const overrides = useData((s) => s.overrides);
  return useMemo(() => mergeGames(games, overrides), [games, overrides]);
}

export function useGames() {
  const all = useAllGames();
  return useMemo(() => all.filter((g) => g.status === "published"), [all]);
}

export const useMe = () => {
  const users = useData((s) => s.users);
  const id = useData((s) => s.currentId);
  return useMemo(() => users.find((u) => u.id === id) ?? null, [users, id]);
};

export const isPlus = (u: User | null) => !!u?.plusUntil && u.plusUntil > Date.now();

export function useOwned() {
  const me = useMe();
  const purchases = useData((s) => s.purchases);
  return useMemo(() => new Set(purchases.filter((p) => p.userId === me?.id).map((p) => p.gameId)), [purchases, me]);
}

export function useSaved() {
  const id = useData((s) => s.currentId) ?? GUEST;
  const saves = useData((s) => s.saves);
  return useMemo(() => saves[id] ?? [], [saves, id]);
}

export function useMyPlays() {
  const id = useData((s) => s.currentId) ?? GUEST;
  const plays = useData((s) => s.plays);
  return useMemo(() => plays.filter((p) => p.userId === id).sort((a, b) => b.lastAt - a.lastAt), [plays, id]);
}

export interface GameStats {
  plays: number;
  rating: number;
  votes: number;
  saves: number;
}

export function useStats(): (g: Game) => GameStats {
  const reviews = useData((s) => s.reviews);
  const plays = useData((s) => s.plays);
  const saves = useData((s) => s.saves);
  return useMemo(
    () => (g: Game) => {
      const mine = reviews.filter((r) => r.gameId === g.id);
      const votes = g.base.votes + mine.length;
      const sum = g.base.rating * g.base.votes + mine.reduce((a, r) => a + r.stars, 0);
      return {
        plays: g.base.plays + plays.filter((p) => p.gameId === g.id).reduce((a, p) => a + p.count, 0),
        rating: votes ? sum / votes : 0,
        votes,
        saves: g.base.saves + Object.values(saves).filter((l) => l.includes(g.id)).length,
      };
    },
    [reviews, plays, saves],
  );
}

export function useReviews(gameId: string) {
  const reviews = useData((s) => s.reviews);
  return useMemo(() => [...reviews, ...SEED_REVIEWS].filter((r) => r.gameId === gameId).sort((a, b) => b.createdAt - a.createdAt), [reviews, gameId]);
}

/** دادهٔ واقعی مرورگر به‌اضافهٔ سابقهٔ نمایشی */
export function useLedger() {
  const purchases = useData((s) => s.purchases);
  const clicks = useData((s) => s.clicks);
  const txs = useData((s) => s.txs);
  return useMemo(
    () => ({ purchases: [...purchases, ...SEED_PURCHASES], clicks: [...clicks, ...SEED_CLICKS], txs: [...txs, ...SEED_TX].sort((a, b) => b.at - a.at) }),
    [purchases, clicks, txs],
  );
}

const freshRef = (at: number) => Date.now() - at <= ECONOMY.refDays * 86_400_000;

/** کد دعوت معتبر برای کاربر فعلی، اگر از لینک کسی آمده باشد */
export function useActiveRef(gameId?: string) {
  const ref = useData((s) => s.ref);
  const users = useData((s) => s.users);
  const id = useData((s) => s.currentId);
  return useMemo(() => {
    if (!ref || !freshRef(ref.at)) return null;
    if (gameId && ref.gameId && ref.gameId !== gameId) return null;
    const owner = users.find((u) => u.code === ref.code);
    return owner && owner.id !== id ? { code: ref.code, owner } : null;
  }, [ref, users, id, gameId]);
}

export type Entitlement = "play" | "buy" | "plus";
export function entitlement(g: Game, me: User | null, owned: Set<string>): Entitlement {
  if (g.access === "free" || g.devId === me?.id || me?.role === "admin") return "play";
  if (g.access === "paid") return owned.has(g.id) ? "play" : "buy";
  return isPlus(me) ? "play" : "plus";
}

export const accessLabel = (g: Game) => (g.access === "free" ? "رایگان" : g.access === "plus" ? "اشتراک ویژه" : `${fa(g.price / 1000)} هزار تومان`);
