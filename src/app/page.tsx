import { HomeView } from "@/components/HomeView";
import { SEED_GAMES } from "@/lib/seed";
import { categoryById, gameTheme, HOME_THEME, themeCss } from "@/lib/themes";

export default async function HomePage({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const category = categoryById((await searchParams).c);
  const first = SEED_GAMES.find((g) => g.featured);
  const theme = category?.theme ?? (first ? { ...gameTheme(first), radius: HOME_THEME.radius } : HOME_THEME);
  return (
    <>
      <style>{themeCss(theme)}</style>
      <HomeView initial={category?.id ?? null} />
    </>
  );
}
