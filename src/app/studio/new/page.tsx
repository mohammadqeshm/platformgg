import type { Metadata } from "next";
import { PublishView } from "@/components/StudioView";

export const metadata: Metadata = { title: "انتشار بازی" };

export default function Page() {
  return <PublishView />;
}
