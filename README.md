# Samara

Website for the Samara banquet hall in Yunusobod, Tashkent. Uzbek at `/`, Russian at `/ru`.

It is a **design sample** until `draft` is switched off (see below).

## Run it

Needs Node.js 20.9 or newer.

```bash
npm install
```

```bash
npm run dev
```

Open http://localhost:3000. It works without any keys: the form is a demo and says so, and the reviews section shows a short summary from Yandex Maps.

To show it on a phone in the same Wi-Fi, build it and open `http://<your computer's address>:3000` on the phone:

```bash
npm run build
```

```bash
npm start
```

## Where things are

| What | File |
|---|---|
| Facts (phone, address, hours, capacity), each with source and `confirmed` | `src/content/venue.ts` |
| Uzbek and Russian text | `src/content/uz.ts`, `src/content/ru.ts` |
| Colours and shared styles | `src/app/globals.css` |
| Drawings and the script that makes them | `public/art/`, `scripts/draw.py` |
| Limits for the form and for Google | `src/lib/limits.ts` |

After the owner confirms a fact, set `confirmed: true` next to it in `venue.ts`. This is a note for you, it changes nothing on the page.

## Connect Telegram

1. In Telegram, open **@BotFather**, send `/newbot` and follow the steps. It gives you a token.
2. The administrator opens the new bot and presses **Start**. For a group: add the bot to the group and write any message there.
3. Open `https://api.telegram.org/bot<TOKEN>/getUpdates` in a browser and find `"chat":{"id":...}`. That number is the chat ID (for groups it starts with a minus).
4. Copy `.env.example` to `.env.local` and fill in `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID`. On a hosting service, put them into its environment settings.
5. Restart the site, switch draft off, and send yourself a test request.

While `draft` is `true` the form never sends anything, even with a token. Requests are not stored and not written to the log. If Telegram does not answer, the visitor sees that, keeps everything they typed, and gets the phone number.

## Connect Google (rating, photos, reviews)

1. In [Google Cloud Console](https://console.cloud.google.com/) create a project and connect a billing account. Google requires one even for free use.
2. In **APIs & Services → Library** enable **Places API (New)**.
3. In **Credentials** create an API key. Restrict it to **Places API (New)**. If your server has a fixed IP address, restrict it to that address too.
4. Put it into `GOOGLE_MAPS_API_KEY`. The key is only used on the server.

### Do not get a surprise bill

Places requests cost money after a free monthly amount. When this was written (December 2026) Google charged about $25 per 1,000 requests for place details with reviews and $7 per 1,000 photos, with 1,000 of each free per month. Check the [current prices](https://developers.google.com/maps/billing-and-pricing/pricing). The site asks for data only when a visitor gets near the section, and for each photo only when the visitor swipes to it.

Three protections. Set up all three:

1. **In the code:** `DAILY` in `src/lib/limits.ts`, 150 detail requests and 600 photos per day. The counter is in memory: it starts again after a restart, and on Vercel each running copy counts alone. So it is not enough by itself.
2. **Quota (the real cap):** Google Cloud → **APIs & Services → Places API (New) → Quotas & System Limits**. Lower the *per day* limits for GetPlace and GetPhotoMedia, for example to 150 and 600.
3. **Budget alert:** **Billing → Budgets & alerts → Create budget**, for example $5 with mail at 50%, 90% and 100%. An alert only sends mail, it does not stop spending.

When a limit is reached or Google does not answer, visitors see the summary, not an error.

Google's rules this code follows: nothing from Google is stored or cached except the Place ID, photos do not go through `next/image`, every photo and review shows its author and a link, reviews stay in Google's order, and the Google Maps logo is shown.

## Replace the drawings with photos

Put your files into `public/photos/` with these names (jpg, png, webp or avif) and build again:

`exterior`, `garden`, `entrance`, `hall`, `dome`, `table`, `food`

For example `public/photos/hall.jpg`. Big phone photos are fine, the site makes small copies. `exterior` works best wide, the others with the main thing in the middle. You can replace them one by one. When all four pictures of the guest's path are photos, the line "these are drawings" disappears.

Use only photos you took or have written permission for. Not from Google Maps, Yandex or Dribbble.

## Switch draft off

Only after the owner agrees and confirms the facts:

1. In `src/content/venue.ts` set `draft: false`.
2. Set `NEXT_PUBLIC_SITE_URL` to the real address.
3. Build and publish again.

This opens the site to search engines, removes the "design sample" line and lets the form send requests. In draft mode search engines are blocked; only Telegram's preview robot may read the page, so a link you send shows its picture.

## Publish it

**Vercel:** import the repository and add the environment variables.

**Your own server with Docker:**

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://your-domain -t samara .
```

```bash
docker run -d --restart unless-stopped -p 127.0.0.1:3000:3000 --env-file .env.local samara
```

Put nginx with HTTPS in front of it. The visitor's address is needed for the form limit, so nginx must set it itself:

```nginx
location / {
  proxy_pass http://127.0.0.1:3000;
  proxy_set_header Host $host;
  proxy_set_header X-Real-IP $remote_addr;
}
```

## Tests

```bash
npm test
```

```bash
npm run build
```

```bash
npm run test:e2e
```

The browser tests need Playwright with Chromium (`npm install --no-save playwright && npx playwright install chromium`). They use a local stand-in for Telegram and Google, so they send nothing and cost nothing.
