"use client";
import { memo, useId, useState } from "react";
import type { Dict } from "@/content/uz";
import type { Slot } from "@/lib/hall";
import { choose } from "@/lib/store";
import { fill, plural } from "@/lib/text";
import { Head } from "./Head";
import s from "./Planner.module.css";

type Props = {
  t: Dict["planner"] & { call: string };
  lang: string; phone: { tel: string; text: string };
  max: number; min: number; start: number; seats: number; slots: Slot[];
};

/** Every table is drawn once. Moving the slider only switches the ones that change. */
const Table = memo(function Table({ x, y, on }: Slot & { on: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle className={s.spot} r="1.7" />
      <g className={s.table} data-on={on}>
        <circle className={s.chairs} r="11.9" />
        <circle className={s.top} r="8.4" />
      </g>
    </g>
  );
});

const SAILS = [-2, -1, 0, 1, 2].map((i) => { const x = 180 + i * 24; return `M${x - 9} 43Q${x - 5} 24 ${x + 8} ${17 + Math.abs(i) * 2}Q${x + 12} 32 ${x + 8} 43Z`; }).join("");

export function Planner({ t, lang, phone, max, min, start, seats, slots }: Props) {
  const [typed, setTyped] = useState(String(start));
  const [guests, setGuests] = useState(start); // last number that makes sense
  const id = useId();
  const over = guests > max;
  const tables = Math.ceil(Math.min(guests, max) / seats);

  const type = (v: string) => {
    const digits = v.replace(/\D/g, "").slice(0, 4);
    setTyped(digits);
    if (Number(digits) >= min) setGuests(Number(digits));
  };
  const tidy = () => { const n = Math.max(min, Number(typed) || min); setGuests(n); setTyped(String(n)); };

  return (
    <section id="planner" className={s.section} aria-labelledby={`${id}h`}>
      <div className={`wrap ${s.grid}`}>
        <div className={s.head}>
          <h2 id={`${id}h`}><Head>{t.title}</Head></h2>
          <p>{t.intro}</p>
        </div>

        <div className={s.count}>
          <label htmlFor={`${id}n`}>{t.guests}</label>
          <input
            id={`${id}n`} className={s.number} inputMode="numeric" autoComplete="off" value={typed} aria-describedby={`${id}r`}
            onChange={(e) => type(e.target.value)} onBlur={tidy} onFocus={(e) => e.target.select()}
            onKeyDown={(e) => {
              const step = e.key === "ArrowUp" ? 10 : e.key === "ArrowDown" ? -10 : 0;
              if (e.key === "Enter") tidy();
              if (step) { e.preventDefault(); const n = Math.min(9990, Math.max(min, guests + step)); setGuests(n); setTyped(String(n)); }
            }}
          />
        </div>

        <figure className={s.plan}>
          <svg viewBox="0 0 360 360" role="img" aria-label={fill(t.planAlt, { n: tables })}>
            <circle className={s.wall} cx="180" cy="180" r="175" />
            <circle className={s.floor} cx="180" cy="180" r="170" />
            <circle className={s.ring} cx="180" cy="180" r="124" />
            <circle className={s.ring} cx="180" cy="180" r="72" />
            <path className={s.gap} d="M164 353.5Q180 355 196 353.5" />
            <path className={s.stage} d="M104 28.5A170 170 0 0 1 256 28.5L240 57Q180 71 120 57Z" />
            <path className={s.sails} d={SAILS} />
            <text className={s.stageText} x="180" y="57.5">{t.stage}</text>
            <text className={s.doorText} x="180" y="341">{t.door}</text>
            {slots.map((p, i) => <Table key={i} x={p.x} y={p.y} on={i < tables} />)}
          </svg>
        </figure>

        <div className={s.controls}>
          <input
            type="range" className={s.range} min={min} max={max} step={10} value={Math.min(guests, max)} aria-label={t.slider}
            style={{ "--at": `${((Math.min(guests, max) - min) / (max - min)) * 100}%` } as React.CSSProperties}
            onChange={(e) => { setGuests(Number(e.target.value)); setTyped(e.target.value); }}
          />
          <p className={s.ends} aria-hidden="true"><span>{min}</span><span>{max}</span></p>
          <div id={`${id}r`} aria-live="polite" className={s.result}>
            {over ? (
              <><p className={s.big}><Head>{t.over}</Head></p><p>{fill(t.overWhy, { n: max })}</p></>
            ) : (
              <><p className={s.big}>{plural(lang, tables, t.tables)}</p><p>{fill(t.seats, { n: seats })} {t.approx}</p></>
            )}
          </div>
          {over ? (
            <a className={`main ${s.go}`} href={`tel:${phone.tel}`}>{t.call}: <span className="nowrap">{phone.text}</span></a>
          ) : (
            <a className={`main ${s.go}`} href="#date" onClick={() => choose({ guests })}>{plural(lang, guests, t.ask)}</a>
          )}
        </div>
      </div>
    </section>
  );
}
