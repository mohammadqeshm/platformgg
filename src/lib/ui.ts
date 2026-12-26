"use client";

import { create } from "zustand";
import { HOME_THEME, type Theme } from "./themes";
import type { PlanId } from "./types";

export type Modal =
  | { kind: "auth"; reason?: string; then?: () => void }
  | { kind: "game"; gameId: string }
  | { kind: "plus"; plan: PlanId }
  | { kind: "topup" }
  | { kind: "share"; gameId: string }
  | { kind: "rate"; gameId: string; stars?: number }
  | null;

interface UI {
  ready: boolean;
  theme: Theme;
  /** undefined یعنی خانه هنوز باز نشده؛ دسته از آدرس خوانده می‌شود */
  category: string | null | undefined;
  play: { gameId: string; trial: boolean } | null;
  modal: Modal;
  toasts: { id: number; text: string; tone: "ok" | "bad" }[];
  setTheme: (t: Theme) => void;
  setCategory: (c: string | null | undefined) => void;
  open: (m: Modal) => void;
  toast: (text: string, tone?: "ok" | "bad") => void;
  launch: (gameId: string, trial?: boolean) => void;
  stop: () => void;
}

let n = 0;

export const useUI = create<UI>((set) => ({
  ready: false,
  theme: HOME_THEME,
  category: undefined,
  play: null,
  modal: null,
  toasts: [],
  setTheme: (theme) => {
    const s = document.documentElement.style;
    s.setProperty("--ground", theme.ground);
    s.setProperty("--ink", theme.ink);
    s.setProperty("--accent", theme.accent);
    s.setProperty("--on-accent", theme.onAccent);
    s.setProperty("--radius", theme.radius);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#0d0f14");
    set({ theme });
  },
  setCategory: (category) => set({ category }),
  open: (modal) => set({ modal }),
  toast: (text, tone = "ok") => {
    const id = ++n;
    set((s) => ({ toasts: [...s.toasts.slice(-2), { id, text, tone }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 3600);
  },
  launch: (gameId, trial = false) => {
    // باید داخل همان کلیک کاربر باشد تا مرورگر اجازهٔ تمام‌صفحه بدهد
    document.documentElement.requestFullscreen?.().catch(() => {});
    set({ play: { gameId, trial }, modal: null });
  },
  stop: () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    set({ play: null });
  },
}));
