/**
 * Every fact about Samara lives here. Collected from public listings on 24 December 2026.
 * The owner has NOT confirmed them. When the owner confirms one, correct `value` and set `confirmed: true`.
 */
type Fact<T> = { value: T; confirmed: boolean };

export const venue = {
  /** true: noindex, robots blocked, "design sample" line in the footer, form never sends anything. */
  draft: true,

  // Google calls it "Samara Restaurant".
  name: { value: "Samara", confirmed: false } as Fact<string>,

  // Google, Yandex, 2GIS.
  address: {
    value: {
      uz: "Yangi Yunusobod koʻchasi 45B, Yunusobod, Toshkent",
      ru: "улица Янги Юнусабад, 45B, Юнусабад, Ташкент",
      street: "Yangi Yunusobod koʻchasi 45B",
      district: "Yunusobod",
      city: "Toshkent",
    },
    confirmed: false,
  },

  // Google, Golden Pages, Yellow Pages.
  phone: { value: { tel: "+998712222216", text: "+998 71 222 22 16" }, confirmed: false },

  // wed-expert: 500 in the main hall. A Yandex review: around 500. CONFLICT: 2GIS says up to 400.
  maxGuests: { value: 500, confirmed: false } as Fact<number>,

  // Google. CONFLICT: 2GIS says 11:00 to 23:00.
  hours: { value: { opens: "09:00", closes: "23:00" }, confirmed: false },

  // Yandex Maps, 24 December 2026.
  yandexRating: { value: { rating: 5.0, count: 1379, date: "2026-12-24" }, confirmed: false },

  // Yandex Maps reviews, 24 December 2026: number of mentions, share that is positive (percent).
  yandexThemes: {
    value: [
      { id: "banquets", mentions: 43, positive: 100 },
      { id: "hall", mentions: 39, positive: 100 },
      { id: "staff", mentions: 35, positive: 81 },
      { id: "atmosphere", mentions: 31, positive: 100 },
      { id: "interior", mentions: 24, positive: 100 },
    ] as const,
    confirmed: false,
  },

  // The wording for these is in uz.ts and ru.ts.
  // terrace: Yandex, and visible in photos. cards: Yandex. kitchen: Yandex, wed-expert. sound: wed-expert.
  features: { value: ["kitchen", "sound", "terrace", "cards"] as const, confirmed: false },

  // Yandex.
  landmarks: { value: { busMetres: 100, metroKm: 1.2 }, confirmed: false },
};

/** Settings of the site, not facts from listings. */
export const settings = {
  seatsPerTable: 10,
  plannerMin: 50,
  plannerStart: 300,
  /** The date field accepts dates up to this many years ahead. */
  maxYearsAhead: 3,
};

export const links = {
  placeId: "ChIJv-HEQUfzrjgRe09EdLsnZ_I",
  yandex: "https://yandex.com/maps/org/samara_restaurant/175392225859/",
  google: "https://www.google.com/maps/search/?api=1&query=Samara%20Restaurant&query_place_id=ChIJv-HEQUfzrjgRe09EdLsnZ_I",
  /**
   * Google's own "share, embed a map" address. It needs no key, so the key never reaches the browser.
   * 0x38aef34741c4e1bf:0xf26727bb74444f7b is the Place ID above, written in the form this address uses.
   */
  googleEmbed: (lang: string) =>
    `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2990!2d69.30418!3d41.36824!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x38aef34741c4e1bf%3A0xf26727bb74444f7b!2sSamara!5e0!3m2!1s${lang}!2s!4v1!5m2!1s${lang}!2s`,
};

// Facts that must not be published before the owner decides are in PRIVATE-NOTES.md, which stays out of git.
