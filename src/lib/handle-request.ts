import { todayInTashkent, validateRequest, type Errors } from "./request";
import { messageText, sendToTelegram } from "./telegram";

export const MIN_FILL_MS = 3000;
export type Status = "sent" | "demo" | "invalid" | "spam" | "limited" | "failed";
export type Reply = { status: Status; errors?: Errors };
type Config = { draft: boolean; maxYearsAhead: number; token?: string; chatId?: string; fetcher?: typeof fetch; now?: Date; allowed?: () => boolean };

export const isDemo = (c: Pick<Config, "draft" | "token" | "chatId">) => c.draft || !c.token || !c.chatId;

export async function handleRequest(body: Record<string, unknown>, c: Config): Promise<{ http: number; reply: Reply }> {
  // Hidden field filled in, or sent faster than a person can type.
  if (body.website || !(Number(body.elapsed) >= MIN_FILL_MS)) return { http: 400, reply: { status: "spam" } };
  const { errors, data } = validateRequest(body, { today: todayInTashkent(c.now), maxYearsAhead: c.maxYearsAhead });
  if (!data) return { http: 422, reply: { status: "invalid", errors } };
  // Only complete requests count, so typing mistakes never lock a visitor out.
  if (c.allowed && !c.allowed()) return { http: 429, reply: { status: "limited" } };
  if (isDemo(c)) return { http: 200, reply: { status: "demo" } };
  const ok = await sendToTelegram(messageText(data, String(body.lang)), c.token!, c.chatId!, c.fetcher);
  return ok ? { http: 200, reply: { status: "sent" } } : { http: 502, reply: { status: "failed" } };
}
