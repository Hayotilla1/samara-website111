// Local stand-in for Google Places and Telegram, used only by the tests. All names and texts here are test data.
import http from "node:http";
const PLACE = "ChIJv-HEQUfzrjgRe09EdLsnZ_I";
const hue = ["#0E5A50", "#46998A", "#07332F", "#7FB3A6"];
export function startMock(port) {
  const state = { google: "ok", telegram: "ok", telegramCalls: [], details: 0, photos: 0, keys: new Set() };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, `http://localhost:${port}`);
    const json = (d, code = 200) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(d)); };
    if (url.pathname.startsWith("/img/")) {
      const n = Number(url.pathname.slice(5)) || 0, [w, h] = n % 3 === 1 ? [600, 800] : [800, 600];
      res.writeHead(200, { "content-type": "image/svg+xml" });
      return res.end(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><rect width="100%" height="100%" fill="${hue[n % 4]}"/><text x="50%" y="45%" fill="#fff" font-size="60" text-anchor="middle">TEST ${n + 1}</text></svg>`);
    }
    if (url.pathname.startsWith("/bot")) {
      let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => {
        state.telegramCalls.push(JSON.parse(b));
        if (state.telegram === "ok") json({ ok: true, result: {} }); else json({ ok: false, description: "Bad Gateway" }, 502);
      }); return;
    }
    state.keys.add(req.headers["x-goog-api-key"]);
    if (url.pathname.endsWith("/media")) { state.photos++; return json({ photoUri: `http://localhost:${port}/img/${url.pathname.match(/PHOTO_NUMBER_(\d+)/)[1]}` }); }
    state.details++;
    if (state.google !== "ok") return json({ error: { code: 403, status: "PERMISSION_DENIED" } }, 403);
    const who = (n) => ({ displayName: `Test muallif ${n}`, uri: `//maps.google.com/maps/contrib/${n}`, photoUri: "" });
    const long = "Bu sinov matni. Haqiqiy sharh emas, faqat uzun matn qanday koʻrinishini tekshirish uchun yozilgan. ".repeat(6).trim();
    json({
      rating: 4.4, userRatingCount: 1257, googleMapsUri: "https://maps.google.com/?cid=17448",
      photos: Array.from({ length: 10 }, (_, i) => ({ name: `places/${PLACE}/photos/PHOTO_NUMBER_${i}`, widthPx: i % 3 === 1 ? 3000 : 4000, heightPx: i % 3 === 1 ? 4000 : 3000, authorAttributions: [who(i + 1)], googleMapsUri: `https://maps.google.com/photo/${i}`, flagContentUri: `https://maps.google.com/flag/${i}` })),
      reviews: [5, 5, 4, 1, 5].map((r, i) => ({ rating: r, relativePublishTimeDescription: `${i + 1} oy oldin`, text: { text: i === 1 ? long : `Sinov sharhi ${i + 1}.\nIkkinchi qator.`, languageCode: "uz" }, originalText: i === 2 ? { text: "Тестовый отзыв, не настоящий.", languageCode: "ru" } : { text: i === 1 ? long : `Sinov sharhi ${i + 1}.\nIkkinchi qator.`, languageCode: "uz" }, authorAttribution: who(i + 20), googleMapsUri: `https://maps.google.com/review/${i}`, flagContentUri: `https://maps.google.com/rflag/${i}` })),
    });
  });
  return new Promise((ok) => server.listen(port, () => ok({ state, close: () => server.close() })));
}
if (process.argv[1]?.endsWith("mock.mjs")) { await startMock(Number(process.argv[2] || 4999)); console.log("mock ready"); }
