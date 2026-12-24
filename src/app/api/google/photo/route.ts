import { fetchPhotoUrl, PHOTO_NAME } from "@/lib/google";
import { allow, allowToday, GOOGLE_LIMIT, visitor } from "@/lib/limits";

export const dynamic = "force-dynamic";
const json = (data: unknown) => Response.json(data, { headers: { "cache-control": "no-store" } });

export async function GET(req: Request) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  const name = new URL(req.url).searchParams.get("name") ?? "";
  // Only photos of this one place, so nobody can use the key for anything else.
  if (!key || !PHOTO_NAME.test(name) || req.headers.get("sec-fetch-site") === "cross-site") return json({ url: null });
  if (!allow("google", visitor(req.headers), GOOGLE_LIMIT) || !allowToday("googlePhotos")) return json({ url: null });
  return json({ url: await fetchPhotoUrl(key, name) });
}
