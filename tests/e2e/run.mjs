// Browser tests. Needs Playwright with Chromium. Run after `npm run build`: npm run test:e2e
// The site in this folder is in draft mode, so a second copy with draft: false is built in a temporary folder to test real sending.
import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { startMock } from "./mock.mjs";
const { chromium } = createRequire(import.meta.url)("playwright");

const root = path.resolve(import.meta.dirname, "../..");
const live = fs.mkdtempSync(path.join(os.tmpdir(), "samara-live-"));
for (const f of ["src", "public", "package.json", "package-lock.json", "next.config.ts", "tsconfig.json"]) fs.cpSync(path.join(root, f), path.join(live, f), { recursive: true });
execFileSync("cp", ["-al", path.join(root, "node_modules"), path.join(live, "node_modules")]);
const venueFile = path.join(live, "src/content/venue.ts");
fs.writeFileSync(venueFile, fs.readFileSync(venueFile, "utf8").replace("draft: true,", "draft: false,"));
execFileSync("node", ["node_modules/next/dist/bin/next", "build"], { cwd: live, stdio: "pipe" });

const servers = [];
async function serve(dir, port, env = {}) {
  const p = spawn("node", ["node_modules/next/dist/bin/next", "start", "-p", String(port)], { cwd: dir, env: { ...process.env, TELEGRAM_BOT_TOKEN: "", TELEGRAM_CHAT_ID: "", GOOGLE_MAPS_API_KEY: "", ...env } });
  let log = ""; p.stdout.on("data", (d) => (log += d)); p.stderr.on("data", (d) => (log += d));
  servers.push(p);
  for (let i = 0; i < 80; i++) { if (await fetch(`http://localhost:${port}/robots.txt`).then((r) => r.ok, () => false)) return { url: `http://localhost:${port}`, log: () => log }; await new Promise((r) => setTimeout(r, 100)); }
  throw new Error(`server ${port} did not start: ${log}`);
}
const okMock = await startMock(4801), badMock = await startMock(4802);
badMock.state.google = badMock.state.telegram = "error";
const tg = (n) => ({ TELEGRAM_BOT_TOKEN: "TEST-TOKEN", TELEGRAM_CHAT_ID: "1", TELEGRAM_API_BASE: `http://localhost:${n}` });
const goog = (n) => ({ GOOGLE_MAPS_API_KEY: "SECRET-TEST-KEY", GOOGLE_PLACES_BASE: `http://localhost:${n}` });
const [draft, good, noKeys, broken] = await Promise.all([serve(root, 4810), serve(live, 4811, { ...tg(4801), ...goog(4801) }), serve(live, 4812), serve(live, 4813, { ...tg(4802), ...goog(4802) })]);

const browser = await chromium.launch();
let failed = 0;
const lines = [];
const ok = (cond, what) => { if (!cond) throw new Error(what); };
async function test(name, base, pathName, fn, opts = {}) {
  if (only && !name.includes(only)) return;
  const c = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, ...opts });
  // The site only accepts https pictures; the stand-in speaks http.
  await c.route(/^https:\/\/localhost:480\d\//, async (r) => { const x = await fetch(r.request().url().replace("https", "http")); await r.fulfill({ status: 200, contentType: "image/svg+xml", body: await x.text() }); });
  const p = await c.newPage(); p.setDefaultTimeout(8000);
  const errors = []; p.on("pageerror", (e) => errors.push(String(e)));
  try { await p.goto(base.url + pathName); await fn(p, c); ok(!errors.length, "page error: " + errors[0]); lines.push(`ok    ${name}`); }
  catch (e) { failed++; lines.push(`FAIL  ${name}\n      ${e.message.replace(/\x1b\[\d+m/g, "").split("\n").slice(0, 9).join("\n      ")}`); }
  await c.close();
}
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const START = Date.now();
const only = process.argv[2]; // node tests/e2e/run.mjs "Google"
async function fillForm(p, { date = day(200), phone = "901234567" } = {}) {
  await p.locator("#date").scrollIntoViewIfNeeded();
  await p.fill("#f-date", date); await p.fill("#f-guests", "320"); await p.locator('input[value="wedding"]').check(); await p.fill("#f-name", "Test Ism");
  if (phone) { await p.click("#f-phone"); await p.keyboard.type(phone); }
  await p.fill("#f-comment", "Sinov izohi");
  await p.waitForTimeout(3100); // slower than the spam limit
  await p.click("#date form button.main");
}
const kept = async (p) => { ok((await p.inputValue("#f-name")) === "Test Ism", "name kept"); ok((await p.inputValue("#f-phone")) === "+998 90 123 45 67", "phone kept: " + (await p.inputValue("#f-phone"))); ok((await p.inputValue("#f-comment")) === "Sinov izohi", "comment kept"); };
const alert = (p) => p.locator('#date [role="alert"]').first();

await Promise.all([
  // ---- form
  test("form: valid request is sent once, complete", good, "/", async (p) => {
    const before = okMock.state.telegramCalls.length;
    await fillForm(p); await p.getByText("Soʻrovingiz yuborildi. Administrator siz bilan bogʻlanadi.").waitFor();
    const text = okMock.state.telegramCalls[before].text;
    ok(okMock.state.telegramCalls.length === before + 1 && ["320", "Nikoh toʻyi", "Test Ism", "+998901234567", "Sinov izohi"].every((x) => text.includes(x)), "message: " + text);
  }),
  test("form: missing phone", good, "/", async (p) => { await fillForm(p, { phone: "" }); await p.getByText("Telefon raqamingizni yozing.").waitFor(); ok(await p.evaluate(() => document.activeElement.id === "f-phone"), "focus goes to the phone"); }),
  test("form: past date", good, "/ru", async (p) => { await fillForm(p, { date: day(-3) }); await p.getByText("Эта дата уже прошла.").waitFor(); ok(await p.evaluate(() => document.activeElement.id === "f-date"), "focus goes to the date"); }),
  test("form: no Telegram token says demo, never success", noKeys, "/", async (p) => { await fillForm(p); await alert(p).getByText("Bu namuna.").waitFor(); ok(!(await p.getByText("Soʻrovingiz yuborildi").count()), "no success"); await kept(p); }),
  test("form: Telegram error keeps everything and shows the phone", broken, "/", async (p) => { await fillForm(p); await alert(p).getByText("xabar xizmati javob bermadi").waitFor(); ok(await alert(p).locator('a[href="tel:+998712222216"]').isVisible(), "phone"); await kept(p); }),
  test("form: no internet", good, "/ru", async (p, c) => { await p.locator("#date").scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await c.setOffline(true); await fillForm(p); await alert(p).getByText("нет связи с интернетом").waitFor(); await kept(p); }),
  test("form: draft mode is a demo", draft, "/ru", async (p) => { await p.getByText("запрос никому не уйдёт").waitFor(); await fillForm(p); await alert(p).getByText("запрос никому не отправлен").waitFor(); }),
  // ---- planner
  ...["50", "320", "500"].map((n) => test(`planner: ${n} guests`, draft, "/", async (p) => {
    await p.fill("#planner input[inputmode]", n);
    const on = await p.locator('#planner g[data-on="true"]').count(); ok(on === n / 10, `${on} tables`);
    await p.getByText(`${n / 10} ta stol`, { exact: true }).waitFor();
    await p.getByRole("link", { name: `${n} mehmon uchun sana soʻrash` }).click();
    ok((await p.inputValue("#f-guests")) === n, "number reaches the form");
  })),
  test("planner: above 500", draft, "/ru", async (p) => { await p.fill("#planner input[inputmode]", "640"); await p.getByText("Позвоните нам, найдём решение.").waitFor(); ok(await p.locator('#planner a[href="tel:+998712222216"]').isVisible(), "phone"); ok((await p.locator('#planner g[data-on="true"]').count()) === 50, "hall is full"); }),
  test("planner: keyboard and touch", draft, "/", async (p) => {
    const r = p.locator('#planner input[type="range"]'), n = p.locator("#planner input[inputmode]"); await r.focus(); await p.keyboard.press("ArrowRight"); ok((await n.inputValue()) === "310", "arrow"); await p.keyboard.press("End"); ok((await n.inputValue()) === "500", "End"); await p.keyboard.press("Home"); ok((await n.inputValue()) === "50", "Home");
    await r.scrollIntoViewIfNeeded(); const b = await r.boundingBox(); await p.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); ok(Math.abs(Number(await n.inputValue()) - 280) <= 20, "tap: " + (await n.inputValue()));
    await n.fill("7"); await n.blur(); ok((await n.inputValue()) === "50", "small numbers become 50");
  }),
  // ---- Google
  test("Google: with a key", good, "/", async (p) => {
    const urls = []; p.on("response", async (r) => { if (r.url().includes("/api/")) urls.push(await r.text().catch(() => "")); });
    await p.locator("#reviews").scrollIntoViewIfNeeded(); await p.getByAltText("Google Maps", { exact: true }).waitFor();
    ok((await p.locator("#reviews ul").last().locator("> li").count()) === 5, "5 reviews"); ok(await p.getByLabel("5 dan 1 yulduz").count(), "low review is shown");
    await p.locator("#reviews ul li img").first().waitFor(); const first = await p.locator("#reviews ul li img").count(); ok(first <= 3, `${first} photos before swiping`);
    const strip = p.locator("#reviews ul").first(); ok((await strip.locator("> li").count()) === 10, "10 places"); await strip.evaluate((e) => (e.scrollLeft = 1000)); await p.waitForTimeout(900); ok((await p.locator("#reviews ul li img").count()) > first, "more after swiping");
    for (const li of await strip.locator("> li").all()) { ok(await li.locator('a[href*="/maps/contrib/"]').count(), "author"); ok(await li.locator('a[href*="/photo/"]').count(), "source"); }
    for (const li of await p.locator("#reviews ul").last().locator("> li").all()) { ok(await li.locator('a[href*="/maps/contrib/"]').count(), "review author"); ok(await li.locator('a[href*="/review/"]').count(), "review source"); }
    await p.getByRole("button", { name: "Toʻliq oʻqish" }).first().click(); ok(await p.getByRole("button", { name: "Qisqartirish" }).count(), "opens in full");
    ok((await p.evaluate(() => document.documentElement.scrollWidth - 390)) <= 0, "no sideways scrolling with Google data");
    ok(!(urls.join() + (await p.content())).includes("SECRET-TEST-KEY"), "key stays on the server"); ok(okMock.state.keys.has("SECRET-TEST-KEY"), "key was used");
  }),
  test("Google: arriving above the form does not move the form", good, "/", async (p) => {
    // Chromium with its own place-holding switched off stands in for Safari.
    await p.addStyleTag({ content: "* { overflow-anchor: none !important }" }); await p.evaluate(() => { const real = CSS.supports.bind(CSS); CSS.supports = (...a) => a[0] !== "overflow-anchor" && real(...a); });
    const y = () => p.evaluate(() => Math.round(document.querySelector("#f-name").getBoundingClientRect().top));
    await p.route("**/api/google?*", async (r) => { await new Promise((ok) => setTimeout(ok, 1200)); await r.continue(); });
    await p.evaluate(() => document.querySelector("#f-name").scrollIntoView({ behavior: "instant", block: "center" })); await p.waitForTimeout(400); const before = await y(), tall = await p.evaluate(() => document.body.scrollHeight);
    await p.getByAltText("Google Maps", { exact: true }).waitFor(); const after = await y(); ok((await p.evaluate(() => document.body.scrollHeight)) > tall + 500, "the block is taller"); ok(Math.abs(after - before) < 3, `moved from ${before} to ${after}`);
  }),
  test("Google: without a key", noKeys, "/", async (p) => { await p.locator("#reviews").scrollIntoViewIfNeeded(); await p.waitForTimeout(700); await p.getByText("43 marta, hammasi ijobiy").waitFor(); ok(!(await p.getByAltText("Google Maps", { exact: true }).count()), "no Google block"); }),
  test("Google: failed request", broken, "/ru", async (p) => { await p.locator("#reviews").scrollIntoViewIfNeeded(); await p.waitForTimeout(700); await p.getByText("упоминаний: 43, все положительные").waitFor(); ok(badMock.state.details > 0, "Google was asked"); }),
  // ---- page
  ...["/", "/ru", "/privacy", "/ru/privacy"].flatMap((x) => [360, 768, 1440].map((width) => test(`no sideways scrolling: ${x} at ${width}`, draft, x, async (p) => { await p.waitForTimeout(200); const o = await p.evaluate(() => { const w = innerWidth, bad = [...document.querySelectorAll("main p, main a, main h1, main h2, main h3, main input, main li, header a")].find((e) => !e.closest("dialog, [aria-hidden=true]") && e.offsetParent && !e.name?.includes("website") && e.getBoundingClientRect().right > w + 1); return [document.documentElement.scrollWidth - w, bad?.outerHTML.slice(0, 80)]; }); ok(o[0] <= 0 && !o[1], o.join(" ")); }, { viewport: { width, height: 800 }, isMobile: width < 900 }))),
  test("language switch keeps the place and the choices", draft, "/", async (p) => {
    await p.locator("#events a").nth(1).click(); await p.waitForTimeout(1200); // the page glides to the form first
    const part = () => p.evaluate(() => { const r = document.querySelector("#events").getBoundingClientRect(); return -r.top / r.height; });
    await p.locator("#events").evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + scrollY + 300, behavior: "instant" })); await p.waitForTimeout(150); const before = await part();
    await p.evaluate(() => document.querySelector('a[hreflang="ru"]').click()); await p.waitForURL("**/ru"); await p.waitForTimeout(600);
    const after = await part(); ok(before > 0.1 && Math.abs(after - before) < 0.03, `was at ${before.toFixed(2)}, now at ${after.toFixed(2)}`); ok(await p.locator('input[value="osh"]').isChecked(), "event kept");
    ok((await p.evaluate(() => sessionStorage.length)) === 0, "nothing left in the browser");
  }),
  test("large picture opens and closes with keyboard", draft, "/", async (p) => { await p.locator("#path button").first().focus(); await p.keyboard.press("Enter"); const d = p.locator("dialog[open]"); await d.waitFor(); await p.keyboard.press("ArrowRight"); await d.getByText("qizil gilam").waitFor(); await p.keyboard.press("Escape"); ok(!(await d.count()), "closed"); }),
  test("map loads only after a tap", draft, "/", async (p) => { const g = []; p.on("request", (r) => /google|yandex/.test(new URL(r.url()).host) && g.push(r.url())); await p.locator("#route").scrollIntoViewIfNeeded(); await p.waitForTimeout(500); ok(!g.length, "early request " + g[0]); await p.getByRole("button", { name: "Xaritani koʻrsatish" }).click(); ok(await p.locator("#route iframe").count(), "map"); }),
  test("bottom bar steps aside for the form", draft, "/", async (p) => { const bar = p.locator("nav"); ok(!(await bar.getAttribute("inert")), "visible"); await p.locator("#f-name").scrollIntoViewIfNeeded(); await p.waitForTimeout(500); ok((await bar.boundingBox()).y >= 844, "hidden over the form"); }),
  test("works without JavaScript", draft, "/ru", async (p) => { ok(await p.getByRole("heading", { level: 1 }).isVisible(), "title"); ok(await p.locator('#top a[href="tel:+998712222216"]').isVisible(), "call"); ok(await p.locator('#route a[href*="query_place_id"]').isVisible(), "directions"); ok(await p.locator("#date noscript p").isVisible(), "form note"); }, { javaScriptEnabled: false }),
  test("draft mode: noindex, robots, footer line", draft, "/", async (p) => { ok((await p.locator('meta[name="robots"]').getAttribute("content")) === "noindex, nofollow", "meta"); const r = await (await p.request.get(draft.url + "/robots.txt")).text(); ok(/User-Agent: \*\nDisallow: \//.test(r), r); ok(await p.getByText("Dizayn namunasi. Samara restoranining rasmiy sayti emas.").count(), "footer"); }),
  test("draft off: indexable, no sample line", good, "/ru", async (p) => { ok((await p.locator('meta[name="robots"]').getAttribute("content")) === "index, follow", "meta"); ok(!(await p.getByText("Образец дизайна").count()), "footer"); ok((await (await p.request.get(good.url + "/sitemap.xml")).text()).includes("/ru"), "sitemap"); }),
  test("head: hreflang, share image, structured data without ratings", draft, "/ru", async (p) => {
    ok((await p.locator('link[rel="alternate"][hreflang]').count()) === 3, "hreflang"); const img = await p.locator('meta[property="og:image"]').getAttribute("content"); const r = await p.request.get(draft.url + new URL(img).pathname); ok(r.ok() && r.headers()["content-type"] === "image/png", "share image");
    const d = JSON.parse(await p.locator('script[type="application/ld+json"]').textContent()); ok(d["@type"] === "EventVenue" && !JSON.stringify(d).match(/rating|review/i), "schema");
  }),
  test("404", draft, "/yoq", async (p) => { ok((await p.request.get(draft.url + "/yoq")).status() === 404, "status"); await p.getByText("Bunday sahifa yoʻq").waitFor(); }),
]);
// ---- server only
const post = (body, ip) => fetch(good.url + "/api/request", { method: "POST", headers: { "x-real-ip": ip }, body: JSON.stringify(body) });
const full = { date: day(90), guests: 100, event: "osh", name: "Test Ism", phone: "901112233", elapsed: 9999, lang: "uz" };
const codes = []; for (let i = 0; i < 6; i++) codes.push((await post(full, "10.0.0.9")).status);
const check = (name, cond, extra = "") => { if (!cond) failed++; lines.push(`${cond ? "ok   " : "FAIL "} ${name}${cond ? "" : " " + extra}`); };
check("api: sixth request in ten minutes is refused", codes.join() === "200,200,200,200,200,429", codes.join());
check("api: broken body, hidden field, foreign photo name", (await fetch(good.url + "/api/request", { method: "POST", body: "{" })).status === 400 && (await post({ ...full, website: "x" }, "1")).status === 400 && (await (await fetch(good.url + "/api/google/photo?name=places/OTHER/photos/AAAAAAAAAAAAAA")).json()).url === null);
check("server log holds no personal data and no key", ![draft, good, noKeys, broken].some((s) => /Test Ism|901234567|901112233|SECRET-TEST-KEY|TEST-TOKEN/.test(s.log())));
const files = fs.readdirSync(path.join(root, ".next/static"), { recursive: true }).filter((f) => f.endsWith(".js")).map((f) => fs.readFileSync(path.join(root, ".next/static", f), "utf8")).join("") + (await (await fetch(draft.url)).text());
const phones = [...new Set((files.match(/\+998[\d \u00a0]{9,13}/g) ?? []).map((x) => x.replace(/\D/g, "").slice(0, 12)))].filter((x) => !["998712222216", "998901234567"].includes(x)); // the hall and the sample in the hint
check("the site shows no other phone and no Telegram link", !phones.length && !/t\.me\//.test(files), phones.join());

console.log(lines.sort().join("\n"), `\n\n${lines.length - failed} passed, ${failed} failed, ${Math.round((Date.now() - START) / 1000)} s`);
await browser.close(); servers.forEach((s) => s.kill()); okMock.close(); badMock.close(); fs.rmSync(live, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
