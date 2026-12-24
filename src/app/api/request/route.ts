import { settings, venue } from "@/content/venue";
import { handleRequest, isDemo } from "@/lib/handle-request";
import { allow, FORM_LIMIT, visitor } from "@/lib/limits";

export const dynamic = "force-dynamic";
const env = () => ({ draft: venue.draft, token: process.env.TELEGRAM_BOT_TOKEN, chatId: process.env.TELEGRAM_CHAT_ID });
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });

/** Lets the form say "this is a demo" before anything is typed. */
export const GET = () => json({ demo: isDemo(env()) });

export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") === "cross-site") return json({ status: "spam" }, 403);
  const text = await req.text();
  if (text.length > 10_000) return json({ status: "spam" }, 413);
  let body: unknown;
  try { body = JSON.parse(text); } catch { return json({ status: "spam" }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ status: "spam" }, 400);

  const result = await handleRequest(body as Record<string, unknown>, {
    ...env(),
    maxYearsAhead: settings.maxYearsAhead,
    allowed: () => allow("form", visitor(req.headers), FORM_LIMIT),
  }).catch(() => ({ http: 502, reply: { status: "failed" as const } }));
  return json(result.reply, result.http);
}
