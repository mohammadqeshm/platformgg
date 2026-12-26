import type { Metadata } from "next";
import { StudioView } from "@/components/StudioView";

export const metadata: Metadata = { title: "استودیو سازنده" };

export default function Page() {
  return <StudioView />;
}
