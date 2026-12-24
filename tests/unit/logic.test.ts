import assert from "node:assert/strict";
import { test } from "node:test";
import { ru } from "../../src/content/ru";
import { uz } from "../../src/content/uz";
import { settings, venue } from "../../src/content/venue";
import { HALL, hallSlots, tablesFor } from "../../src/lib/hall";
import { handleRequest } from "../../src/lib/handle-request";
import { allow, allowToday, DAILY } from "../../src/lib/limits";
import { formatPhone, normalizePhone, todayInTashkent, validateRequest } from "../../src/lib/request";
import { num, plural } from "../../src/lib/text";

const now = new Date("2027-01-10T20:30:00Z"); // already 11 January in Tashkent
const good = { date: "2027-05-15", guests: "320", event: "wedding", name: "Test Ism", phone: "+998 90 123 45 67", comment: "", elapsed: 9000, lang: "uz" };
const live = { draft: false, maxYearsAhead: 3, token: "T", chatId: "1", now };

test("phone: common Uzbek ways of writing a number", () => {
  for (const p of ["+998 90 123 45 67", "+998901234567", "998901234567", "90 123 45 67", "901234567", "90-123-45-67", "(90) 123-45-67", "8 90 123 45 67", "00998 90 123 45 67", "+998 (90) 123.45.67", "+998 998901234567"])
    assert.equal(normalizePhone(p), "+998901234567", p);
  assert.equal(normalizePhone("99 812 34 56"), "+998998123456"); // starts with 998 but is a local number
  for (const p of ["", "+998", "12345", "+998 90 123 45", "+998 90 123 4", "+998901234", "+7 901 234 56 78", "90 123 45 67 89", "abc901234567"]) assert.equal(normalizePhone(p), null, p);
});
test("phone mask", () => {
  assert.equal(formatPhone("+998 9012"), "+998 90 12");
  let typed = "+998 "; // digit by digit, as on a phone
  for (const [i, want] of ["9", "90", "90 1", "90 12", "90 123", "90 123 4", "90 123 45", "90 123 45 6", "90 123 45 67", "90 123 45 67"].entries()) { typed = formatPhone(typed + "9012345678"[i]); assert.equal(typed, "+998 " + want); }
  assert.equal(formatPhone("+998 90 123 4", true), "+998 90 123 4"); // unfinished stays unfinished
  assert.equal(formatPhone("+998 +998 90 123 45 67"), "+998 90 123 45 67");
  assert.equal(formatPhone("+998901234567"), "+998 90 123 45 67");
  assert.equal(formatPhone("998901234"), "998901234"); // not touched while typing
  assert.equal(formatPhone("901234567", true), "+998 90 123 45 67");
});
test("dates follow Tashkent time", () => {
  assert.equal(todayInTashkent(now), "2027-01-11");
  const at = (date: string) => validateRequest({ ...good, date }, { today: "2027-01-11", maxYearsAhead: 3 }).errors.date;
  assert.equal(at("2027-01-11"), undefined);
  assert.equal(at("2027-01-10"), "date_past");
  assert.equal(at("2031-01-01"), "date_far");
  assert.equal(at("2027-02-30"), "date_missing");
  assert.equal(at(""), "date_missing");
});
test("request: sent, and the message is complete", async () => {
  let sent = "";
  const fetcher = (async (_: string, init: RequestInit) => { sent = JSON.parse(String(init.body)).text; return Response.json({ ok: true }); }) as unknown as typeof fetch;
  const r = await handleRequest({ ...good, comment: "Savol <b>bor</b>" }, { ...live, fetcher });
  assert.deepEqual(r, { http: 200, reply: { status: "sent" } });
  for (const part of ["15.05.2027, shanba", "320", "Nikoh toʻyi", "Test Ism", "+998901234567", "Savol <b>bor</b>"]) assert.ok(sent.includes(part), part);
});
test("request: Telegram errors never look like success", async () => {
  const say = (f: () => Promise<Response>) => handleRequest(good, { ...live, fetcher: f as unknown as typeof fetch });
  const quiet = console.error; const logs: string[] = []; console.error = (...a) => void logs.push(a.join(" "));
  assert.equal((await say(async () => Response.json({ ok: false }, { status: 400 }))).reply.status, "failed");
  assert.equal((await say(async () => new Response("<html>"))).reply.status, "failed");
  assert.equal((await say(async () => { throw new Error("network"); })).reply.status, "failed");
  console.error = quiet;
  assert.ok(!logs.join().match(/Test Ism|90123/), "no personal data in logs");
});
test("request: demo in draft mode or without keys", async () => {
  const never = (() => { throw new Error("must not send"); }) as unknown as typeof fetch;
  assert.equal((await handleRequest(good, { ...live, draft: true, fetcher: never })).reply.status, "demo");
  assert.equal((await handleRequest(good, { ...live, token: undefined, fetcher: never })).reply.status, "demo");
  assert.equal((await handleRequest(good, { ...live, chatId: "", fetcher: never })).reply.status, "demo");
});
test("request: spam, mistakes and limits", async () => {
  assert.equal((await handleRequest({ ...good, website: "x" }, live)).reply.status, "spam");
  assert.equal((await handleRequest({ ...good, elapsed: 500 }, live)).reply.status, "spam");
  assert.equal((await handleRequest({ ...good, elapsed: undefined }, live)).reply.status, "spam");
  assert.deepEqual((await handleRequest({ elapsed: 9000 }, live)).reply.errors, { date: "date_missing", guests: "guests", event: "event", name: "name", phone: "phone_missing" });
  assert.equal((await handleRequest(good, { ...live, allowed: () => false })).http, 429);
  for (const guests of ["0", "-5", "abc", "1.5", {}, null]) assert.equal(validateRequest({ ...good, guests }, { today: "2027-01-11", maxYearsAhead: 3 }).errors.guests, "guests");
});
test("limits", () => {
  const rule = { count: 2, windowMs: 1000 };
  assert.deepEqual([0, 1, 2, 1500].map((t) => allow("t", "a", rule, 1e6 + t)), [true, true, false, true]);
  assert.equal(allow("t", "b", rule, 1e6), true);
  let n = 0; while (allowToday("googleDetails", now)) n++;
  assert.equal(n, DAILY.googleDetails);
  assert.equal(allowToday("googleDetails", new Date(+now + 864e5)), true);
});
test("hall plan: enough places, nothing overlaps", () => {
  const slots = hallSlots(tablesFor(venue.maxGuests.value, settings.seatsPerTable));
  assert.equal(slots.length, 50);
  slots.forEach((a, i) => {
    assert.ok(Math.hypot(a.x - 180, a.y - 180) + HALL.table <= HALL.radius);
    slots.slice(i + 1).forEach((b) => assert.ok(Math.hypot(a.x - b.x, a.y - b.y) >= HALL.table * 2 + 1));
  });
  assert.deepEqual([50, 320, 321, 500].map((g) => tablesFor(g, 10)), [5, 32, 33, 50]);
});
test("texts: Russian plurals, right Uzbek letters, no forbidden words, nothing empty", () => {
  assert.equal(plural("ru", 1, ru.planner.tables), "1 стол");
  assert.equal(plural("ru", 32, ru.planner.tables), "32 стола");
  assert.equal(plural("ru", 50, ru.planner.tables), "50 столов");
  assert.equal(plural("ru", 321, ru.planner.ask), "Узнать о дате для 321 гостя");
  assert.equal(num(1379), "1\u00a0379");
  const walk = (o: unknown, path = ""): [string, string][] => (typeof o === "string" ? [[path, o]] : Object.entries(o as object).flatMap(([k, v]) => walk(v, `${path}.${k}`)));
  for (const [p, s] of [...walk(uz), ...walk(ru)]) {
    assert.ok(s.trim(), `empty: ${p}`);
    assert.ok(!/['`‘]/.test(s), `wrong apostrophe: ${p}: ${s}`);
    assert.ok(!/unforgettable|luxury|dream|elevate|unutilmas|hashamat|orzu|незабыва|роскош|мечт|lorem/i.test(s), `advertising: ${p}`);
  }
  for (const [p, s] of walk(uz)) assert.ok(!/[oOgG]ʼ/.test(s), `use ʻ: ${p}`);
});
