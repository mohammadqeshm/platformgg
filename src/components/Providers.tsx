"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { useData } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { HOME_THEME } from "@/lib/themes";
import { Atmosphere } from "./Atmosphere";
import { Dialogs } from "./dialogs";
import { PlayOverlay } from "./PlayOverlay";

export function Providers({ children }: { children: React.ReactNode }) {
  const path = usePathname();

  useEffect(() => {
    void Promise.resolve(useData.persist.rehydrate()).then(() => useUI.setState({ ready: true }));
    // همگام ماندن چند تب؛ مثلاً خرید در یک تب و دیدن سهم معرف در تب دیگر
    const sync = (e: StorageEvent) => { if (e.key === "khan8:v1") void useData.persist.rehydrate(); };
    addEventListener("storage", sync);
    return () => removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    const run = () => {
      const code = new URLSearchParams(location.search).get("ref");
      if (code) useData.getState().trackRef(code, path.startsWith("/game/") ? decodeURIComponent(path.split("/")[2]) : "");
    };
    if (useUI.getState().ready) return run();
    return useUI.subscribe((s, p) => { if (s.ready && !p.ready) run(); });
  }, [path]);

  useEffect(() => {
    // صفحه‌های بدون تم اختصاصی به رنگ خانه برمی‌گردند
    if (path !== "/" && !path.startsWith("/game/")) useUI.getState().setTheme(HOME_THEME);
    useUI.setState({ modal: null });
  }, [path]);

  return (
    <>
      <Atmosphere />
      {children}
      <Dialogs />
      <PlayOverlay />
    </>
  );
}
