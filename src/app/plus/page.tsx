import type { Metadata } from "next";
import { PlusView } from "@/components/PlusView";

export const metadata: Metadata = { title: "اشتراک ویژه" };

export default function Page() {
  return <PlusView />;
}
