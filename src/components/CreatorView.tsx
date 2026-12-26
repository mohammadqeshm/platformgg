"use client";

import Link from "next/link";
import { compact, fa } from "@/lib/format";
import { useData, useGames, useStats } from "@/lib/store";
import { useUI } from "@/lib/ui";
import { Avatar, Empty, GameCard, Page } from "./bits";

export function CreatorView({ id }: { id: string }) {
  const games = useGames().filter((g) => g.devId === id);
  const user = useData((s) => s.users).find((u) => u.id === id);
  const stats = useStats();
  const ready = useUI((s) => s.ready);
  const name = user?.name ?? games[0]?.devName;
  if (!name) return <Page className="min-h-[80dvh] pt-20">{ready && <Empty title="این سازنده پیدا نشد"><Link href="/explore" className="btn btn-main mt-4">دیدن بازی‌ها</Link></Empty>}</Page>;
  const hue = user?.hue ?? [...id].reduce((a, c) => a + c.charCodeAt(0) * 7, 0) % 360;
  return (
    <Page className="min-h-[80dvh]">
      <header className="flex flex-wrap items-center gap-6 pb-12 pt-10">
        <Avatar user={{ name: name.replace(/^(استودیو|کارگاه)\s/, ""), hue }} size={104} />
        <div><h1 className="text-4xl font-black sm:text-6xl">{name}</h1>{user?.bio && <p className="mt-2 text-lg">{user.bio}</p>}<p className="mt-2 text-mute">{fa(games.length)} بازی، {compact(games.reduce((a, g) => a + stats(g).plays, 0))} بار بازی شده</p></div>
      </header>
      {games.length ? <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-3 sm:gap-x-5 xl:grid-cols-4">{games.map((g) => <GameCard key={g.id} game={g} big />)}</div> : <Empty title="هنوز بازی منتشرشده‌ای ندارد" />}
    </Page>
  );
}
