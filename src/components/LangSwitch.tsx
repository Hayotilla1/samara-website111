"use client";
import { useEffect } from "react";
import { choose, current, type Choice } from "@/lib/store";

const KEY = "samara:place";
type Saved = { id: string; part: number; choice: Choice };

/** Opens the same page in the other language at the same place, and carries over date, guests and event. */
export function LangSwitch({ href, label, title, lang }: { href: string; label: string; title: string; lang: string }) {
  useEffect(() => {
    let saved: Saved | null = null;
    try { saved = JSON.parse(sessionStorage.getItem(KEY) ?? "null"); sessionStorage.removeItem(KEY); } catch {}
    if (!saved) return;
    choose(saved.choice);
    const go = () => {
      const el = document.getElementById(saved.id);
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + el.offsetHeight * saved.part, behavior: "instant" });
    };
    go();
    document.fonts?.ready.then(go); // text can move once the fonts are in
  }, []);

  const remember = (e: React.MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    const all = [...document.querySelectorAll<HTMLElement>("main > section[id]")];
    const now = all.filter((x) => x.getBoundingClientRect().top <= 1).at(-1);
    if (!now) return;
    const place: Saved = { id: now.id, part: -now.getBoundingClientRect().top / now.offsetHeight, choice: current };
    try { sessionStorage.setItem(KEY, JSON.stringify(place)); } catch {}
  };
  return <a className="link" href={href} hrefLang={lang} lang={lang} aria-label={`${label}. ${title}`} onClick={remember}>{label}</a>;
}
