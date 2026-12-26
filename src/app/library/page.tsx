import type { Metadata } from "next";
import { LibraryView } from "@/components/LibraryView";

export const metadata: Metadata = { title: "کتابخانه" };

export default function Page() {
  return <LibraryView />;
}
