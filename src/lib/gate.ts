"use client";

import { flushSync } from "react-dom";
import { categoryById, HOME_THEME } from "./themes";
import { useUI } from "./ui";

/** عوض کردن دسته بدون رفتن به صفحهٔ تازه؛ آدرس به‌روز می‌شود تا دکمهٔ برگشت و اشتراک‌گذاری کار کند. */
export function goCategory(id: string | null, push = true) {
  const { category, setCategory, setTheme } = useUI.getState();
  if ((category ?? null) === id) return;
  const apply = () =>
    flushSync(() => {
      setCategory(id);
      setTheme(categoryById(id)?.theme ?? HOME_THEME);
    });
  if (push) window.history.pushState(null, "", id ? `/?c=${id}` : "/");
  const root = document.documentElement;
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    apply();
    window.scrollTo(0, 0);
    return;
  }
  root.classList.add("gating");
  const vt = document.startViewTransition(() => {
    apply();
    window.scrollTo(0, 0);
  });
  vt.finished.finally(() => root.classList.remove("gating"));
}
