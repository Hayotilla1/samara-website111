// Writes UZBEK-CHECK.md: every Uzbek line next to the Russian one. Run: npx tsx scripts/uzbek-list.ts
import fs from "node:fs";
import { ru } from "../src/content/ru";
import { uz } from "../src/content/uz";
// These came with the brief and are used as they were given.
const given = new Set(["Katta toʻy uchun katta zal", "Yunusobodda 500 mehmongacha. Sanani soʻrang, administrator sizga qoʻngʻiroq qiladi.", "Sanani soʻrash", "Qoʻngʻiroq qilish", "Mehmonlaringiz sigʻadimi?", "Nikoh toʻyi", "Ertalabki osh", "Tugʻilgan kun va yubiley", "Xotira oshi", "Soʻrovingiz yuborildi. Administrator siz bilan bogʻlanadi.", "Русский", "Сайт на русском языке", "Google Maps", "uz", "uz-Latn", "uz_UZ", "/", "/privacy"]);
const names: Record<string, string> = { meta: "Search engines and sharing", common: "Buttons and shared", hero: "Opening", planner: "Guest planner", path: "Guest's path", events: "Events", reviews: "Reviews", form: "Date form", route: "Directions", footer: "Footer", privacy: "Privacy page", notFound: "Page not found" };
const cell = (s: string) => s.replace(/\|/g, "\\|");
let out = "# Uzbek text to check\n\nEvery Uzbek line written for this site. Lines given in the brief are not here. To correct one, edit `src/content/uz.ts`.\n\n`{n}` and similar are places for numbers and names.\n", total = 0;
const seen = new Set<string>();
for (const [key, title] of Object.entries(names)) {
  const rows: string[] = [];
  const walk = (a: unknown, b: unknown) => {
    if (typeof a === "string") { if (!given.has(a) && !seen.has(a)) { seen.add(a); total++; rows.push(`| ${cell(a)} | ${cell(String(b))} |`); } }
    else for (const k of Object.keys(a as object)) walk((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]);
  };
  walk(uz[key as keyof typeof uz], ru[key as keyof typeof ru]);
  if (rows.length) out += `\n## ${title}\n\n| Uzbek | Russian |\n|---|---|\n${rows.join("\n")}\n`;
}
fs.writeFileSync("UZBEK-CHECK.md", out);
console.log(total, "lines");
