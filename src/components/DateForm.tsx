"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Dict } from "@/content/uz";
import type { Reply, Status } from "@/lib/handle-request";
import type { Picture } from "@/lib/photos";
import { EVENTS, formatPhone, todayInTashkent, validateRequest, type ErrorCode, type Errors, type Field } from "@/lib/request";
import { choose, current, onChoice } from "@/lib/store";
import { fill } from "@/lib/text";
import { Head } from "./Head";
import s from "./DateForm.module.css";

type Props = {
  t: Dict["form"]; call: string; events: Dict["events"]["items"]; lang: string; phone: { tel: string; text: string };
  draft: boolean; max: number; maxYearsAhead: number; privacyHref: string; dome: Picture;
};
const EMPTY = { date: "", guests: "", event: "", name: "", phone: "", comment: "" };
const ORDER: Field[] = ["date", "guests", "event", "name", "phone", "comment"];
type Outcome = Status | "offline" | null;

export function DateForm({ t, call, events, lang, phone, draft, max, maxYearsAhead, privacyHref, dome }: Props) {
  const [v, setV] = useState(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [outcome, setOutcome] = useState<Outcome>(null);
  const [sending, setSending] = useState(false);
  const [demo, setDemo] = useState(draft);
  const [today, setToday] = useState("");
  const opened = useRef(0);
  const trap = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const message = useRef<HTMLDivElement>(null);

  useEffect(() => {
    opened.current = performance.now();
    setToday(todayInTashkent());
    const take = (c: typeof current) => {
      setV((old) => ({ ...old, ...(c.guests ? { guests: String(c.guests) } : {}), ...(c.event ? { event: c.event } : {}), ...(c.date ? { date: c.date } : {}) }));
      setErrors((e) => ({ ...e, ...(c.guests ? { guests: undefined } : {}), ...(c.event ? { event: undefined } : {}) }));
      setOutcome((o) => (o === "sent" ? null : o));
    };
    take(current);
    return onChoice(take);
  }, []);
  useEffect(() => { if (outcome) message.current?.focus(); }, [outcome]);

  const set = (field: Field, value: string) => {
    setV((old) => ({ ...old, [field]: value }));
    if (errors[field]) setErrors({ ...errors, [field]: undefined });
    if (field === "date") choose({ date: value });
    if (field === "guests" && Number(value)) choose({ guests: Number(value) });
    if (field === "event") choose({ event: value as (typeof EVENTS)[number] });
  };
  // On the real site, find out early whether Telegram is connected, and say so if it is not.
  const asked = useRef(draft);
  const check = () => {
    if (asked.current) return;
    asked.current = true;
    fetch("/api/request", { cache: "no-store" }).then((r) => r.json()).then((d) => setDemo(Boolean(d.demo))).catch(() => {});
  };
  const showErrors = (e: Errors) => {
    setErrors(e);
    setOutcome(null);
    const first = ORDER.find((f) => e[f]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  async function submit(ev: React.FormEvent) {
    ev.preventDefault();
    if (sending) return;
    const local = validateRequest(v, { today: todayInTashkent(), maxYearsAhead });
    if (!local.data) return showErrors(local.errors);
    setErrors({}); setOutcome(null); setSending(true);
    try {
      const res = await fetch("/api/request", {
        method: "POST", headers: { "content-type": "application/json" }, signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ ...v, lang, website: trap.current?.value ?? "", elapsed: Math.round(performance.now() - opened.current) }),
      });
      const reply = (await res.json().catch(() => ({ status: "failed" }))) as Reply;
      if (reply.status === "invalid") return showErrors(reply.errors ?? {});
      if (reply.status === "sent") setV(EMPTY); // everything else keeps what was typed
      setOutcome(reply.status);
    } catch { setOutcome("offline"); } finally { setSending(false); }
  }

  const field = (name: Field) => ({
    id: `f-${name}`, name, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `e-${name}` : undefined,
  });
  const error = (name: Field) => errors[name] && <Problem id={`e-${name}`} text={t.errors[errors[name] as ErrorCode]} />;
  const phoneLink = <a className={s.tel} href={`tel:${phone.tel}`}>{phone.text}</a>;
  const texts: Record<Exclude<Status, "invalid" | "sent"> | "offline", string> = { demo: t.demoAfter, spam: t.spam, limited: t.limited, failed: t.failed, offline: t.offline };

  return (
    <section id="date" className={`dark ${s.section}`} aria-labelledby="date-h">
      <div className={s.dome} aria-hidden="true"><Image src={dome.src} width={dome.width} height={dome.height} alt="" unoptimized={!dome.isPhoto} sizes="(max-width: 899px) 100vw, 700px" /></div>
      <div className={`wrap ${s.grid}`}>
        <div className={s.head}>
          <h2 id="date-h">{t.title}</h2>
          <p>{t.note}</p>
          {demo && <p className={s.demo}>{t.demoBefore}</p>}
          <noscript><p className={s.demo}>{t.noscript} <a href={`tel:${phone.tel}`}>{phone.text}</a></p></noscript>
        </div>
        <div className={s.panel}>
          {outcome === "sent" ? (
            <div ref={message} tabIndex={-1} role="status" className={s.done}>
              <p className={s.big}><Head>{t.success}</Head></p>
              <button type="button" className="second" onClick={() => { opened.current = performance.now(); setOutcome(null); }}>{t.another}</button>
            </div>
          ) : (
            <form ref={form} onSubmit={submit} onFocus={check} noValidate>
              <div className={s.two}>
                <div className={s.field}>
                  <label htmlFor="f-date">{t.date}</label>
                  <input {...field("date")} type="date" min={today || undefined} value={v.date} onChange={(e) => set("date", e.target.value)} />
                  {error("date")}
                </div>
                <div className={s.field}>
                  <label htmlFor="f-guests">{t.guests}</label>
                  <input {...field("guests")} inputMode="numeric" autoComplete="off" value={v.guests} onChange={(e) => set("guests", e.target.value.replace(/\D/g, "").slice(0, 4))} />
                  {error("guests")}
                </div>
              </div>
              {Number(v.guests) > max && <p className={s.hint}>{fill(t.guestsOver, { n: max })}</p>}
              <fieldset className={s.field} aria-describedby={errors.event ? "e-event" : undefined}>
                <legend>{t.event}</legend>
                <div className={s.kinds}>
                  {EVENTS.map((id) => (
                    <label key={id}><input type="radio" name="event" value={id} checked={v.event === id} onChange={() => set("event", id)} /><span>{events[id].name}</span></label>
                  ))}
                </div>
                {error("event")}
              </fieldset>
              <div className={s.two}>
                <div className={s.field}>
                  <label htmlFor="f-name">{t.name}</label>
                  <input {...field("name")} autoComplete="given-name" maxLength={80} value={v.name} onChange={(e) => set("name", e.target.value)} />
                  {error("name")}
                </div>
                <div className={s.field}>
                  <label htmlFor="f-phone">{t.phone}</label>
                  <input
                    {...field("phone")} type="tel" autoComplete="tel" placeholder="+998 __ ___ __ __" value={v.phone}
                    onFocus={() => !v.phone && set("phone", "+998 ")}
                    onBlur={() => set("phone", v.phone.trim() === "+998" ? "" : formatPhone(v.phone, true))}
                    onChange={(e) => {
                      const el = e.target, typing = el.selectionStart === el.value.length && el.value.length > v.phone.length;
                      set("phone", typing ? formatPhone(el.value) : el.value); // edits in the middle stay as typed
                    }}
                  />
                  {error("phone")}
                </div>
              </div>
              <div className={s.field}>
                <label htmlFor="f-comment">{t.comment}</label>
                <textarea {...field("comment")} rows={3} maxLength={500} value={v.comment} onChange={(e) => set("comment", e.target.value)} />
                {error("comment")}
              </div>
              <div className={s.trap} aria-hidden="true"><label>Website<input ref={trap} name="website" tabIndex={-1} autoComplete="off" /></label></div>
              {outcome && outcome !== "invalid" && (
                <div ref={message} tabIndex={-1} role="alert" className={s.message}><Mark /><p>{texts[outcome]} {phoneLink}</p></div>
              )}
              {Object.values(errors).some(Boolean) && <p role="alert" className={s.fix}>{t.fix}</p>}
              <button className={`main ${s.send}`} disabled={sending}>{sending ? t.sending : t.submit}</button>
              <p className={s.privacy}>{t.privacy} <a href={privacyHref}>{t.privacyLink}</a></p>
            </form>
          )}
        </div>
        <p className={s.or}><a className={s.callLink} href={`tel:${phone.tel}`}>{call}: <span className="nowrap">{phone.text}</span></a></p>
      </div>
    </section>
  );
}
const Mark = () => <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" fill="var(--ink)" /><path d="M11 5.5v7" stroke="#fff" strokeWidth="2.4" /><circle cx="11" cy="16" r="1.5" fill="#fff" /></svg>;
const Problem = ({ id, text }: { id: string; text: string }) => <p id={id} className={s.error}><Mark />{text}</p>;
