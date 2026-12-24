"use client";
import { useState } from "react";
import s from "./Route.module.css";

export function MapOnTap({ src, title, show, note }: { src: string; title: string; show: string; note: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={s.map}>
      {open ? <iframe src={src} title={title} allowFullScreen referrerPolicy="no-referrer-when-downgrade" /> : (
        <>
          {/* Not a map: rings that mark the round building. */}
          <svg viewBox="0 0 400 400" aria-hidden="true">{[190, 150, 112, 76].map((r) => <circle key={r} cx="200" cy="200" r={r} />)}<circle className={s.dot} cx="200" cy="200" r="44" /></svg>
          <div className={s.tap}><button type="button" className="second" onClick={() => setOpen(true)}>{show}</button><p>{note}</p></div>
        </>
      )}
    </div>
  );
}
