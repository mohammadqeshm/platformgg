import type { Metadata } from "next";
import { AdminView } from "@/components/AdminView";

export const metadata: Metadata = { title: "مدیریت" };

export default function Page() {
  return <AdminView />;
}
