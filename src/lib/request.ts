/** Rules for the date request. Used by the form in the browser and again on the server. */
export const EVENTS = ["wedding", "osh", "birthday", "memorial"] as const;
export type EventId = (typeof EVENTS)[number];
export type ErrorCode = "date_missing" | "date_past" | "date_far" | "guests" | "event" | "name" | "phone_missing" | "phone_bad" | "comment";
export type Field = "date" | "guests" | "event" | "name" | "phone" | "comment";
export type Errors = Partial<Record<Field, ErrorCode>>;
export type CleanRequest = { date: string; guests: number; event: EventId; name: string; phone: string; comment: string };

/** Today in Tashkent as YYYY-MM-DD, wherever the server or the visitor is. */
export const todayInTashkent = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);

/** Accepts +998 90 123 45 67, 998901234567, 90-123-45-67, 8 90 123 45 67, 00998... Returns +998XXXXXXXXX or null. */
export function normalizePhone(input: string): string | null {
  if (/[^\d\s+()\-.–—\u00a0]/.test(input)) return null;
  let d = input.replace(/\D/g, "");
  if (d.startsWith("00")) d = d.slice(2);
  if (d.length === 15 && d.startsWith("998998")) d = d.slice(3); // +998 already in the field, full number pasted after it
  if (d.length === 9 && /^\s*\(?\+/.test(input)) return null; // "+998 90 123 4" is an unfinished number, not the local 99 890 12 34
  if (d.length === 12 && d.startsWith("998")) d = d.slice(3);
  else if (d.length === 10 && (d.startsWith("8") || d.startsWith("0"))) d = d.slice(1);
  return /^[2-9]\d{8}$/.test(d) ? `+998${d}` : null;
}

/**
 * The mask, +998 90 123 45 67. While typing it only acts on text that starts with +998:
 * 998 12... can be the start of 99 812 34 56, so guessing would break it. When the visitor leaves the field, any full number is tidied.
 */
export function formatPhone(input: string, done = false): string {
  const typedCode = input.startsWith("+998");
  // While someone types after "+998", the digits are taken as they come. A whole number pasted there has 12 digits or more.
  const after = typedCode ? input.replace(/\D/g, "").slice(3) : "";
  const full = done || after.length >= 12 || (input.startsWith("+") && !typedCode) ? normalizePhone(input) : null;
  if (!full && !typedCode) return input;
  const d = (full ? full.slice(4) : after).slice(0, 9);
  return d ? ["+998", d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(" ") : "+998 ";
}

const isDate = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s + "T00:00:00Z").toISOString().startsWith(s);
const str = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g, " ").trim().slice(0, max) : "");

export function validateRequest(raw: Record<string, unknown>, opts: { today: string; maxYearsAhead: number }): { errors: Errors; data: CleanRequest | null } {
  const errors: Errors = {};
  const date = str(raw.date, 10);
  if (!isDate(date)) errors.date = "date_missing";
  else if (date < opts.today) errors.date = "date_past";
  else if (date > `${Number(opts.today.slice(0, 4)) + opts.maxYearsAhead}${opts.today.slice(4)}`) errors.date = "date_far";

  const guestsText = String(raw.guests ?? "").trim();
  const guests = /^\d{1,5}$/.test(guestsText) ? Number(guestsText) : 0;
  if (guests < 1 || guests > 5000) errors.guests = "guests";

  const event = EVENTS.find((e) => e === raw.event);
  if (!event) errors.event = "event";

  const name = str(raw.name, 80).replace(/\n/g, " ");
  if (name.length < 2) errors.name = "name";

  const phoneText = str(raw.phone, 40);
  const phone = normalizePhone(phoneText);
  if (!phoneText.replace(/\D/g, "").replace(/^998$/, "")) errors.phone = "phone_missing";
  else if (!phone) errors.phone = "phone_bad";

  const comment = str(raw.comment, 1000);
  if (comment.length > 500) errors.comment = "comment";

  return { errors, data: Object.keys(errors).length ? null : { date, guests, event: event!, name, phone: phone!, comment } };
}
