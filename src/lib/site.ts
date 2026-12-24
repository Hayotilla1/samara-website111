import type { Metadata } from "next";
import type { Dict } from "@/content/uz";
import { venue } from "@/content/venue";

export const siteUrl = () => {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return new URL(process.env.NEXT_PUBLIC_SITE_URL || (vercel ? `https://${vercel}` : "http://localhost:3000"));
};

/** `uz` and `ru` are the addresses of the same page in both languages. */
export function pageMetadata(t: Dict, uz: string, ru: string, title?: string): Metadata {
  const url = t.lang === "ru" ? ru : uz;
  return {
    metadataBase: siteUrl(),
    title: title ? `${title} | ${venue.name.value}` : t.meta.title,
    description: t.meta.description,
    robots: venue.draft ? { index: false, follow: false } : { index: true, follow: true },
    alternates: { canonical: url, languages: { uz, ru, "x-default": uz } },
    openGraph: { type: "website", siteName: venue.name.value, title: t.meta.title, description: t.meta.description, url, locale: t.locale },
    twitter: { card: "summary_large_image" },
    formatDetection: { telephone: false },
  };
}
