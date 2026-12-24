import type { CleanRequest, EventId } from "./request";

const EVENT_UZ: Record<EventId, string> = { wedding: "Nikoh toʻyi", osh: "Ertalabki osh", birthday: "Tugʻilgan kun va yubiley", memorial: "Xotira oshi" };
const DAYS = ["yakshanba", "dushanba", "seshanba", "chorshanba", "payshanba", "juma", "shanba"];

export function messageText(r: CleanRequest, lang: string) {
  const [y, m, d] = r.date.split("-");
  return [
    "Saytdan yangi soʻrov",
    "",
    `Sana: ${d}.${m}.${y}, ${DAYS[new Date(r.date + "T00:00:00Z").getUTCDay()]}`,
    `Mehmonlar: ${r.guests}`,
    `Marosim: ${EVENT_UZ[r.event]}`,
    `Ism: ${r.name}`,
    `Telefon: ${r.phone}`,
    ...(r.comment ? [`Izoh: ${r.comment}`] : []),
    `Til: ${lang === "ru" ? "ruscha" : "oʻzbekcha"}`,
  ].join("\n");
}

/** Plain text on purpose: nothing the visitor types can become formatting or a hidden link. */
export async function sendToTelegram(text: string, token: string, chatId: string, fetcher: typeof fetch = fetch) {
  const base = process.env.TELEGRAM_API_BASE || "https://api.telegram.org";
  try {
    const res = await fetcher(`${base}/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    const body = (await res.json().catch(() => null)) as { ok?: boolean } | null;
    if (res.ok && body?.ok === true) return true;
    console.error(`telegram: request refused, status ${res.status}`); // never the text, name or phone
  } catch {
    console.error("telegram: no answer");
  }
  return false;
}
