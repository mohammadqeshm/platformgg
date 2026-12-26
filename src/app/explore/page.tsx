import type { Metadata } from "next";
import { ExploreView } from "@/components/ExploreView";

export const metadata: Metadata = { title: "کاوش", description: "همهٔ بازی‌ها با کلیپ گیم‌پلی؛ یکی را باز کن." };

export default async function ExplorePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const q = (await searchParams).q ?? "";
  return <ExploreView key={q} q={q} />;
}
