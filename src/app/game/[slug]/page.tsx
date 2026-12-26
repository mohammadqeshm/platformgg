import type { Metadata } from "next";
import { GameView } from "@/components/GameView";
import { SEED_GAMES } from "@/lib/seed";
import { gameTheme, themeCss } from "@/lib/themes";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return SEED_GAMES.map((g) => ({ slug: g.id }));
}

/** پیش‌نمایش درست لینک در تلگرام، ایتا و بقیه */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const g = SEED_GAMES.find((x) => x.id === slug);
  if (!g) return { title: "بازی" };
  return {
    title: g.title,
    description: g.tagline,
    openGraph: { title: `${g.title} | خان هشتم`, description: g.tagline, images: [g.posterXl ?? g.poster] },
    twitter: { card: "summary_large_image", images: [g.posterXl ?? g.poster] },
  };
}

export default async function GamePage({ params }: Props) {
  const { slug } = await params;
  const g = SEED_GAMES.find((x) => x.id === slug);
  return (
    <>
      {g && <style>{themeCss(gameTheme(g))}</style>}
      <GameView id={slug} />
    </>
  );
}
