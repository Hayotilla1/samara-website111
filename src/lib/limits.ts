/**
 * Simple limits kept in memory. They hold for one running server process and start again at zero after a restart.
 * On hosting that runs several copies at once (Vercel), each copy counts alone, so also set a quota in Google Cloud.
 */
export const DAILY = {
  /** Requests for rating, reviews and photo names per day. */
  googleDetails: 150,
  /** Requests for one photo per day. One visitor who swipes through everything uses 10. */
  googlePhotos: 600,
};
export const FORM_LIMIT = { count: 5, windowMs: 10 * 60 * 1000 };
export const GOOGLE_LIMIT = { count: 60, windowMs: 10 * 60 * 1000 };

const hits = new Map<string, number[]>();
/** true when this visitor may continue. */
export function allow(bucket: string, who: string, { count, windowMs }: { count: number; windowMs: number }, now = Date.now()) {
  const key = `${bucket}:${who}`;
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.size > 5000) for (const [k, v] of hits) if (now - (v.at(-1) ?? 0) >= windowMs) hits.delete(k);
  if (recent.length >= count) return hits.set(key, recent), false;
  recent.push(now);
  hits.set(key, recent);
  // Forget the address once the window has passed.
  const t = setTimeout(() => { if (Date.now() - (hits.get(key)?.at(-1) ?? 0) >= windowMs) hits.delete(key); }, windowMs + 1000);
  t.unref?.();
  return true;
}

const days = new Map<string, { day: string; used: number }>();
export function allowToday(kind: keyof typeof DAILY, now = new Date()) {
  const day = now.toISOString().slice(0, 10);
  const c = days.get(kind);
  if (!c || c.day !== day) return days.set(kind, { day, used: 1 }), true;
  if (c.used >= DAILY[kind]) return false;
  c.used++;
  return true;
}

/** Address set by the proxy in front of the site. See the nginx note in README. */
export const visitor = (h: Headers) => h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",").at(-1)?.trim() ?? "unknown";
