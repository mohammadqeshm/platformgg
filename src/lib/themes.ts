import type { CSSProperties } from "react";
import type { CategoryId, Game } from "./types";

export type Atmos = "still" | "embers" | "fog" | "pollen" | "streaks" | "stars" | "tiles" | "sand" | "snow";

export interface Theme {
  ground: string;
  ink: string;
  accent: string;
  onAccent: string;
  radius: string;
  atmos: Atmos;
}

export interface Category {
  id: CategoryId;
  name: string;
  line: string;
  /** بازی شاخص که درِ این دسته را می‌سازد */
  lead: string;
  theme: Theme;
}

export const HOME_THEME: Theme = {
  ground: "oklch(0.155 0.012 262)",
  ink: "oklch(0.95 0.012 88)",
  accent: "oklch(0.93 0.03 88)",
  onAccent: "oklch(0.17 0.015 262)",
  radius: "8px",
  atmos: "still",
};

export const CATEGORIES: Category[] = [
  {
    id: "action",
    name: "اکشن",
    line: "نفس نگیر.",
    lead: "avardgah",
    theme: { ground: "oklch(0.165 0.034 38)", ink: "oklch(0.95 0.02 70)", accent: "oklch(0.74 0.18 48)", onAccent: "oklch(0.17 0.04 38)", radius: "4px", atmos: "embers" },
  },
  {
    id: "horror",
    name: "ترسناک",
    line: "چراغ را خاموش نکن.",
    lead: "aal",
    theme: { ground: "oklch(0.125 0.012 168)", ink: "oklch(0.89 0.018 105)", accent: "oklch(0.6 0.21 27)", onAccent: "oklch(0.98 0.01 90)", radius: "0px", atmos: "fog" },
  },
  {
    id: "adventure",
    name: "ماجراجویی",
    line: "راه را گم کن، چیزی پیدا می‌شود.",
    lead: "simorgh",
    theme: { ground: "oklch(0.2 0.038 172)", ink: "oklch(0.955 0.025 95)", accent: "oklch(0.84 0.14 86)", onAccent: "oklch(0.2 0.04 172)", radius: "14px", atmos: "pollen" },
  },
  {
    id: "racing",
    name: "مسابقه‌ای",
    line: "چراغ سبز است. معطل چه هستی؟",
    lead: "shabro",
    theme: { ground: "oklch(0.18 0.014 250)", ink: "oklch(0.96 0.006 250)", accent: "oklch(0.88 0.175 100)", onAccent: "oklch(0.18 0.02 250)", radius: "3px", atmos: "streaks" },
  },
  {
    id: "space",
    name: "فضایی",
    line: "این‌جا بالا و پایین ندارد.",
    lead: "haftorang",
    theme: { ground: "oklch(0.155 0.05 270)", ink: "oklch(0.96 0.015 230)", accent: "oklch(0.86 0.1 215)", onAccent: "oklch(0.17 0.05 265)", radius: "10px", atmos: "stars" },
  },
  {
    id: "puzzle",
    name: "معمایی",
    line: "عجله نکن. جواب همین‌جاست.",
    lead: "khesht",
    theme: { ground: "oklch(0.205 0.05 330)", ink: "oklch(0.96 0.015 350)", accent: "oklch(0.81 0.1 5)", onAccent: "oklch(0.21 0.06 335)", radius: "18px", atmos: "tiles" },
  },
  {
    id: "strategy",
    name: "استراتژی",
    line: "سه حرکت جلوتر فکر کن.",
    lead: "dezh",
    theme: { ground: "oklch(0.2 0.026 66)", ink: "oklch(0.95 0.025 85)", accent: "oklch(0.77 0.105 168)", onAccent: "oklch(0.19 0.03 160)", radius: "6px", atmos: "sand" },
  },
  {
    id: "survival",
    name: "بقا",
    line: "فقط تا صبح دوام بیاور.",
    lead: "chelleh",
    theme: { ground: "oklch(0.2 0.03 240)", ink: "oklch(0.965 0.012 230)", accent: "oklch(0.83 0.125 68)", onAccent: "oklch(0.2 0.03 240)", radius: "8px", atmos: "snow" },
  },
];

export const categoryById = (id?: string | null) => CATEGORIES.find((c) => c.id === id);

export function gameTheme(g: Pick<Game, "categories" | "palette">): Theme {
  const base = categoryById(g.categories[0])?.theme ?? HOME_THEME;
  return { ...base, ...g.palette };
}

export const themeVars = (t: Theme) =>
  ({
    "--ground": t.ground,
    "--ink": t.ink,
    "--accent": t.accent,
    "--on-accent": t.onAccent,
    "--radius": t.radius,
  }) as CSSProperties;

export const themeCss = (t: Theme) =>
  `:root{--ground:${t.ground};--ink:${t.ink};--accent:${t.accent};--on-accent:${t.onAccent};--radius:${t.radius}}`;
