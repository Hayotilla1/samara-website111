import "server-only";
import { links } from "@/content/venue";

/**
 * Live data from the Places API (New). Google allows storing the Place ID and nothing else,
 * so every request is `no-store` and nothing here is written to disk, cached or logged.
 * https://developers.google.com/maps/documentation/places/web-service/policies
 */
const BASE = () => process.env.GOOGLE_PLACES_BASE || "https://places.googleapis.com/v1";
export const PHOTO_NAME = new RegExp(`^places/${links.placeId}/photos/[A-Za-z0-9_-]{10,2000}$`);
const PHOTO_WIDTH = 800; // enough for a 320 px wide picture on a sharp phone screen

export type Author = { name: string; url: string | null; avatar: string | null };
export type GooglePhoto = { name: string; width: number; height: number; authors: Author[]; url: string | null; report: string | null };
export type GoogleReview = { author: Author; stars: number; when: string; text: string; textLang: string; original: string | null; originalLang: string | null; url: string | null; report: string | null };
export type GooglePlace = { rating: number; count: number; url: string; photos: GooglePhoto[]; reviews: GoogleReview[] };

/** Only real web links reach the page. The API sometimes leaves out "https:". */
export function safeUrl(u: unknown): string | null {
  if (typeof u !== "string" || !u) return null;
  try {
    const url = new URL(u.startsWith("//") ? `https:${u}` : u);
    if (url.protocol === "http:") url.protocol = "https:";
    return url.protocol === "https:" ? url.href : null;
  } catch { return null; }
}

const author = (a: any): Author => ({ name: String(a?.displayName ?? ""), url: safeUrl(a?.uri), avatar: safeUrl(a?.photoUri) });

export function parsePlace(p: any): GooglePlace | null {
  if (typeof p?.rating !== "number" || typeof p?.userRatingCount !== "number") return null;
  return {
    rating: p.rating,
    count: p.userRatingCount,
    url: safeUrl(p.googleMapsUri) ?? links.google,
    photos: (Array.isArray(p.photos) ? p.photos : []).slice(0, 10).filter((x: any) => PHOTO_NAME.test(x?.name)).map((x: any) => ({
      name: x.name,
      width: Number(x.widthPx) || 4,
      height: Number(x.heightPx) || 3,
      authors: (x.authorAttributions ?? []).map(author).filter((a: Author) => a.name),
      url: safeUrl(x.googleMapsUri),
      report: safeUrl(x.flagContentUri),
    })),
    // All reviews Google returns, in Google's order, unchanged.
    reviews: (Array.isArray(p.reviews) ? p.reviews : []).map((r: any) => {
      const text = String(r?.text?.text ?? r?.originalText?.text ?? "");
      const original = r?.originalText?.text;
      return {
        author: author(r?.authorAttribution),
        stars: Number(r?.rating) || 0,
        when: String(r?.relativePublishTimeDescription ?? ""),
        text,
        textLang: String(r?.text?.languageCode ?? r?.originalText?.languageCode ?? ""),
        original: original && original !== text ? String(original) : null,
        originalLang: r?.originalText?.languageCode ?? null,
        url: safeUrl(r?.googleMapsUri),
        report: safeUrl(r?.flagContentUri),
      };
    }),
  };
}

export async function fetchPlace(key: string, lang: string): Promise<GooglePlace | null> {
  try {
    const res = await fetch(`${BASE()}/places/${links.placeId}?languageCode=${lang}&regionCode=UZ`, {
      headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": "rating,userRatingCount,reviews,photos,googleMapsUri" },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) return parsePlace(await res.json());
    console.error(`google places: details refused, status ${res.status}`);
  } catch { console.error("google places: details, no answer"); }
  return null;
}

/** Returns the short-lived picture address on Google's servers. The visitor's browser loads the picture from there. */
export async function fetchPhotoUrl(key: string, name: string): Promise<string | null> {
  try {
    const res = await fetch(`${BASE()}/${name}/media?maxWidthPx=${PHOTO_WIDTH}&skipHttpRedirect=true`, {
      headers: { "X-Goog-Api-Key": key },
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (res.ok) return safeUrl(((await res.json()) as { photoUri?: string }).photoUri);
    console.error(`google places: photo refused, status ${res.status}`);
  } catch { console.error("google places: photo, no answer"); }
  return null;
}
