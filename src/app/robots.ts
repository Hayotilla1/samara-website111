import type { MetadataRoute } from "next";
import { venue } from "@/content/venue";
import { siteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (venue.draft)
    return {
      rules: [
        { userAgent: "*", disallow: "/" },
        { userAgent: "TelegramBot", allow: "/" }, // so the link still shows its picture in a chat
      ],
    };
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: new URL("/sitemap.xml", siteUrl()).href };
}
