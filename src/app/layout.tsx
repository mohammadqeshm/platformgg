import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/estedad";
import "@fontsource-variable/rubik";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: { default: "خان هشتم | بازی‌های سه‌بعدی، همین‌جا توی مرورگر", template: "%s | خان هشتم" },
  description: "بازی‌های سه‌بعدی فارسی را بدون دانلود و نصب روی موبایل و کامپیوتر بازی کن، بازی خودت را منتشر کن و از معرفی بازی‌ها درآمد بگیر.",
  openGraph: { siteName: "خان هشتم", locale: "fa_IR", type: "website", images: ["/art/posters/avardgah-xl.webp"] },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#0d0f14" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="themed antialiased">
        <Providers>
          <Shell>{children}</Shell>
        </Providers>
      </body>
    </html>
  );
}
