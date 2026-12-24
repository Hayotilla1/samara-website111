import { fetchPlace } from "@/lib/google";
import { allow, allowToday, GOOGLE_LIMIT, visitor } from "@/lib/limits";

export const dynamic = "force-dynamic";
const json = (data: unknown) => Response.json(data, { headers: { "cache-control": "no-store" } });

/** `place: null` means: show the fallback. The reason stays on the server. */
export async function GET(req: Request) {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key || req.headers.get("sec-fetch-site") === "cross-site") return json({ place: null });
  if (!allow("google", visitor(req.headers), GOOGLE_LIMIT) || !allowToday("googleDetails")) return json({ place: null });
  return json({ place: await fetchPlace(key, new URL(req.url).searchParams.get("lang") === "ru" ? "ru" : "uz") });
}
