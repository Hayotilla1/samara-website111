"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { Dict } from "@/content/uz";
import type { Author, GooglePhoto, GooglePlace, GoogleReview } from "@/lib/google";
import { fill, num } from "@/lib/text";
import s from "./Reviews.module.css";

type T = Dict["reviews"];
type Props = {
  t: T; lang: string; yandexUrl: string; googleUrl: string;
  yandex: { rating: number; count: number };
  themes: readonly { id: keyof T["themes"]; mentions: number; positive: number }[];
};
const point = (lang: string, n: number) => { const v = n.toFixed(1); return lang === "ru" || lang === "uz" ? v.replace(".", ",") : v; };

export function Reviews({ t, lang, yandexUrl, googleUrl, yandex, themes }: Props) {
  const box = useRef<HTMLElement>(null);
  const [place, setPlace] = useState<GooglePlace | null>(null);

  // Ask Google only when the visitor gets near this section. The summary below stays until an answer arrives.
  useEffect(() => {
    if (!box.current) return;
    const stop = new AbortController();
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      fetch(`/api/google?lang=${lang}`, { signal: stop.signal, cache: "no-store" }).then((r) => r.json()).then((d) => { height.current = box.current?.offsetHeight ?? 0; setPlace(d.place ?? null); }).catch(() => {});
    }, { rootMargin: "900px 0px" });
    io.observe(box.current);
    return () => { io.disconnect(); stop.abort(); };
  }, [lang]);

  // The Google block is taller than the summary. If the visitor is already below it, filling in the form, the page must not move.
  // Chrome holds the place by itself; Safari may not, so it is done here.
  const height = useRef(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!place || !el || CSS.supports("overflow-anchor", "auto")) return;
    const hold = () => {
      const grown = el.offsetHeight - height.current;
      if (grown && el.getBoundingClientRect().top + height.current < innerHeight / 2) window.scrollBy({ top: grown, behavior: "instant" });
      height.current = el.offsetHeight;
    };
    hold();
    const ro = new ResizeObserver(hold);
    ro.observe(el);
    return () => ro.disconnect();
  }, [place]);

  return (
    <section id="reviews" ref={box} className={s.section} aria-labelledby="reviews-h">
      <div className="wrap">
        <h2 id="reviews-h">{t.title}</h2>
        {place ? <Google t={t} lang={lang} place={place} /> : (
          <div className={s.summary}>
            <div>
              <p className={s.lead}>{fill(t.fallbackLead, { rating: point(lang, yandex.rating), count: num(yandex.count) })}</p>
              <p className={s.small}>{t.asOf}</p>
              <p className={s.links}>
                <a className="second" href={yandexUrl} target="_blank" rel="noopener">{t.readYandex}</a>
                <a className="second" href={googleUrl} target="_blank" rel="noopener">{t.readGoogle}</a>
              </p>
            </div>
            <dl className={s.themes}>
              {themes.map((x) => (
                <div key={x.id}>
                  <dt>{t.themes[x.id]}</dt>
                  <dd>{fill(t.mentions, { n: x.mentions })}, {x.positive === 100 ? t.allPositive : fill(t.partPositive, { p: x.positive })}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  );
}

const Logo = () => <img className={s.logo} src="/google-maps-logo.svg" alt="Google Maps" width="98" height="18" translate="no" />;
const Stars = ({ n, label }: { n: number; label: string }) => (
  <span className={s.stars} role="img" aria-label={label}>
    {[1, 2, 3, 4, 5].map((i) => <svg key={i} width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.8l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.7l-5.1 2.8L6 11.8l-4.3-4 5.8-.7z" fill={i <= Math.round(n) ? "var(--emerald)" : "none"} stroke="var(--emerald)" strokeWidth="1.3" /></svg>)}
  </span>
);
const Who = ({ a }: { a: Author }) => (
  <>
    {a.avatar && <img className={s.avatar} src={a.avatar} alt="" width="36" height="36" loading="lazy" referrerPolicy="no-referrer" />}
    {a.url ? <a className={s.who} href={a.url} target="_blank" rel="noopener nofollow">{a.name}</a> : <span className={s.who}>{a.name}</span>}
  </>
);

/** Everything from Google sits in its own white area, marked with the Google Maps logo. */
function Google({ t, lang, place }: { t: T; lang: string; place: GooglePlace }) {
  const strip = useRef<HTMLUListElement>(null);
  return (
    <div className={s.google}>
      <div className={s.top}>
        <Logo />
        <p className={s.score}><strong>{point(lang, place.rating)}</strong> <Stars n={place.rating} label={fill(t.ratingOf, { rating: point(lang, place.rating) })} /></p>
        <p>{fill(t.count, { n: num(place.count) })}</p>
        <a className="second" href={place.url} target="_blank" rel="noopener">{t.all}</a>
      </div>
      <div className={s.rest}>
        {place.photos.length > 0 && (
          <>
            <h3 className="sr">{t.photos}</h3>
            <ul className={s.strip} ref={strip} tabIndex={0} aria-label={t.photos}>
              {place.photos.map((p) => <Photo key={p.name} t={t} p={p} strip={strip} />)}
            </ul>
          </>
        )}
        {place.reviews.length > 0 && (
          <>
            <p className={s.small}>{t.order} <a href={lang === "ru" ? "https://support.google.com/contributionpolicy/answer/7400114?hl=ru" : "https://support.google.com/contributionpolicy/answer/7400114"} target="_blank" rel="noopener">{t.policy}</a></p>
            <ul className={s.reviews}>{place.reviews.map((r, i) => <Review key={i} t={t} r={r} />)}</ul>
          </>
        )}
      </div>
    </div>
  );
}

/** Each picture is a paid request, so it is asked for only when the visitor swipes to it. The address lives in memory only. */
function Photo({ t, p, strip }: { t: T; p: GooglePhoto; strip: React.RefObject<HTMLUListElement | null> }) {
  const li = useRef<HTMLLIElement>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (!li.current) return;
    let seen = false;
    const ask = () => {
      if (seen) return;
      seen = true;
      fetch(`/api/google/photo?name=${encodeURIComponent(p.name)}`, { cache: "no-store" }).then((r) => r.json()).then((d) => (d.url ? setUrl(d.url) : setGone(true))).catch(() => setGone(true));
    };
    // Two checks: the strip is near the screen, and this picture is near the visible part of the strip.
    let near = false, inStrip = false;
    const a = new IntersectionObserver(([e]) => { near = e.isIntersecting; if (near && inStrip) ask(); }, { rootMargin: "400px 0px" });
    const b = new IntersectionObserver(([e]) => { inStrip = e.isIntersecting; if (near && inStrip) ask(); }, { root: strip.current, rootMargin: "0px 120px" });
    if (strip.current) a.observe(strip.current);
    b.observe(li.current);
    return () => { a.disconnect(); b.disconnect(); };
  }, [p.name, strip]);
  if (gone) return null;
  return (
    <li ref={li} className={s.photo} style={{ "--ratio": Math.min(1.6, Math.max(0.78, p.width / p.height)) } as React.CSSProperties}>
      {/* A plain img on purpose: next/image would store a copy, which Google does not allow. */}
      <div className={s.frame}>{url && <img src={url} alt={t.photoAlt} referrerPolicy="no-referrer" onError={() => setGone(true)} />}</div>
      <div className={s.credit}>
        <span className="sr">{t.photoBy}</span>
        {p.authors.map((a, i) => <Who key={i} a={a} />)}
        <span className={s.sources}>
          {p.url && <a href={p.url} target="_blank" rel="noopener nofollow">{t.source}</a>}
          {p.report && <a href={p.report} target="_blank" rel="noopener nofollow">{t.report}</a>}
        </span>
      </div>
    </li>
  );
}

function Review({ t, r }: { t: T; r: GoogleReview }) {
  const text = useRef<HTMLParagraphElement>(null);
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const [original, setOriginal] = useState(false);
  useEffect(() => { const el = text.current; if (el && !open) setLong(el.scrollHeight > el.clientHeight + 2); }, [open, original]);
  return (
    <li className={s.review}>
      <div className={s.by}><Who a={r.author} /></div>
      <p className={s.when}><Stars n={r.stars} label={fill(t.stars, { n: r.stars })} /> <span>{r.when}</span></p>
      {r.text && <p ref={text} className={s.text} data-open={open} lang={(original ? r.originalLang : r.textLang) || undefined}>{original ? r.original : r.text}</p>}
      <p className={s.sources}>
        {(long || open) && <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? t.less : t.more}</button>}
        {r.original && <><span>{original ? t.original : t.translated}</span><button type="button" onClick={() => setOriginal(!original)}>{original ? t.showTranslation : t.original}</button></>}
        {r.url && <a href={r.url} target="_blank" rel="noopener nofollow">{t.source}</a>}
        {r.report && <a href={r.report} target="_blank" rel="noopener nofollow">{t.report}</a>}
      </p>
    </li>
  );
}
