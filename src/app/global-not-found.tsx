import type { Metadata } from "next";
import "./globals.css";
import { ru } from "@/content/ru";
import { uz } from "@/content/uz";
import { fonts } from "@/lib/fonts-ru";

export const metadata: Metadata = { title: "404 | Samara", robots: { index: false } };

export default function NotFound() {
  return (
    <html lang="uz-Latn" className={fonts}>
      <body>
        <main className="wrap plain">
          {[uz, ru].map((t) => (
            <section key={t.lang} lang={t.htmlLang}>
              <h1>{t.notFound.title}</h1>
              <p><a className="link" href={t.home}>{t.notFound.link}</a></p>
            </section>
          ))}
        </main>
      </body>
    </html>
  );
}
