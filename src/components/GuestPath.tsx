"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import type { Dict } from "@/content/uz";
import type { Picture } from "@/lib/photos";
import { Head } from "./Head";
import s from "./GuestPath.module.css";

type Step = { id: "garden" | "entrance" | "hall" | "table"; line: string; alt: string; pic: Picture };

// Outlines in a 1 × 1 square: a willow crown, a flower canopy, the dome, a table with its ten seats.
const seats = Array.from({ length: 10 }, (_, i) => {
  const p = (k: number, r: number) => { const a = ((i + k) * Math.PI) / 5 - Math.PI / 2; return `${(0.5 + r * Math.cos(a)).toFixed(4)} ${(0.5 + r * Math.sin(a)).toFixed(4)}`; };
  return `${i ? "L" : "M"}${p(-0.4, 0.44)}C${p(-0.36, 0.515)} ${p(0.36, 0.515)} ${p(0.4, 0.44)}`;
}).join("") + "Z";
const SHAPES: Record<Step["id"], string> = {
  garden: "M0 1V.56C0 .2 .2 0 .5 0S1 .2 1 .56V1Z",
  entrance: "M0 .15Q.16-.03 .34 .075Q.5 .17 .66 .075Q.84-.03 1 .15C.95 .36 .94 .7 .94 1H.06C.06 .7 .05 .36 0 .15Z",
  hall: "M.5 0A.5 .5 0 0 1 .5 1A.5 .5 0 0 1 .5 0Z",
  table: seats,
};

export function GuestPath({ t, steps }: { t: Omit<Dict["path"], "steps">; steps: Step[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState(0);
  const now = steps[at];
  const move = (by: number) => setAt((i) => (i + by + steps.length) % steps.length);
  return (
    <section id="path" className={`dark ${s.section}`} aria-labelledby="path-h">
      <svg width="0" height="0" className={s.defs} aria-hidden="true">
        {steps.map((x) => <clipPath key={x.id} id={`cut-${x.id}`} clipPathUnits="objectBoundingBox"><path d={SHAPES[x.id]} /></clipPath>)}
      </svg>
      <div className="wrap">
        <h2 id="path-h"><Head>{t.title}</Head></h2>
        {steps.some((x) => !x.pic.isPhoto) && <p className={s.note}>{t.drawn}</p>}
        <div className={s.way}>
          <svg className={`${s.line} ${s.tall}`} viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true"><path d="M34 0V50C34 110 70 90 70 150S34 190 34 250 70 290 70 350V400" /></svg>
          <svg className={`${s.line} ${s.wide}`} viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true"><path d="M-60 30H50C100 30 100 62 150 62S200 30 250 30 300 62 350 62H460" /></svg>
          <ol className={s.steps}>
            {steps.map((x, i) => (
              <li key={x.id} className={s.step}>
                <button type="button" className={s.open} aria-label={`${t.open}: ${x.alt}`} onClick={() => { setAt(i); dialog.current?.showModal(); }}>
                  <span className={s.cut} style={{ clipPath: `url(#cut-${x.id})` }}>
                    <Image src={x.pic.src} width={x.pic.width} height={x.pic.height} alt="" unoptimized={!x.pic.isPhoto} sizes="(max-width: 899px) 66vw, 290px" />
                  </span>
                </button>
                <p>{x.line}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <dialog
        ref={dialog} className={s.dialog} aria-label={now.alt}
        onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); }}
      >
        <div className={s.sheet}>
          <Image key={now.id} className={s.large} src={now.pic.src} width={now.pic.width} height={now.pic.height} alt={now.alt} unoptimized={!now.pic.isPhoto} sizes="(max-width: 899px) 100vw, 900px" loading="lazy" />
          <p aria-live="polite">{now.line} {!now.pic.isPhoto && <span className={s.note}>{t.drawnOne}</span>}</p>
          <div className={s.buttons}>
            <button type="button" onClick={() => move(-1)} aria-label={t.prev}><Arrow back /></button>
            <button type="button" onClick={() => move(1)} aria-label={t.next}><Arrow /></button>
            <button type="button" className={s.close} onClick={() => dialog.current?.close()}>{t.close}</button>
          </div>
        </div>
      </dialog>
    </section>
  );
}
const Arrow = ({ back }: { back?: boolean }) => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" style={back ? { transform: "scaleX(-1)" } : undefined}><path d="M4 12H20M13 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
);
