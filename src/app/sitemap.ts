import type { MetadataRoute } from "next";
import { venue } from "@/content/venue";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  if (venue.draft) return [];
  const url = (p: string) => new URL(p, siteUrl()).href;
  return [["/", "/ru"], ["/privacy", "/ru/privacy"]].flatMap(([uz, ru]) => {
    const alternates = { languages: { uz: url(uz), ru: url(ru) } };
    return [{ url: url(uz), alternates }, { url: url(ru), alternates }];
  });
}
