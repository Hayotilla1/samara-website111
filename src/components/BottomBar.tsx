"use client";
import { useEffect, useState } from "react";
import s from "./BottomBar.module.css";

/** Phone only. Steps aside while the form is on screen. */
export function BottomBar({ label, ask, call, tel }: { label: string; ask: string; call: string; tel: string }) {
  const [away, setAway] = useState(false);
  useEffect(() => {
    const form = document.getElementById("date");
    if (!form) return;
    const io = new IntersectionObserver(([e]) => setAway(e.isIntersecting), { rootMargin: "0px 0px -80px" });
    io.observe(form);
    return () => io.disconnect();
  }, []);
  return (
    <nav className={s.bar} data-away={away} inert={away} aria-label={label}>
      <a className="main" href="#date">{ask}</a>
      <a className="second" href={`tel:${tel}`}>{call}</a>
    </nav>
  );
}
