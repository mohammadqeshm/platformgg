import type { Metadata } from "next";
import { CreatorView } from "@/components/CreatorView";

export const metadata: Metadata = { title: "سازنده" };

export default async function CreatorPage({ params }: { params: Promise<{ id: string }> }) {
  return <CreatorView id={(await params).id} />;
}
