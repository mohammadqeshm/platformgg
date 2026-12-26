import type { Metadata } from "next";
import { EarnView } from "@/components/EarnView";

export const metadata: Metadata = { title: "کسب درآمد" };

export default function Page() {
  return <EarnView />;
}
