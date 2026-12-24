import type { Viewport } from "next";
import "@/app/globals.css";
import { ru as t } from "@/content/ru";
import { fonts } from "@/lib/fonts-ru";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(t, "/", "/ru");
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#DCE5E1" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={t.htmlLang} className={fonts}>
      <body>{children}</body>
    </html>
  );
}
