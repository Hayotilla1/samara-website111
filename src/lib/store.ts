"use client";
import type { EventId } from "./request";

/** What the visitor chose elsewhere on the page, on its way to the form. Nothing personal. */
export type Choice = { guests?: number; event?: EventId; date?: string };
type Listener = (c: Choice) => void;
const listeners = new Set<Listener>();
export const current: Choice = {};
export function choose(c: Choice) { Object.assign(current, c); listeners.forEach((l) => l(c)); }
export function onChoice(l: Listener) { listeners.add(l); return () => void listeners.delete(l); }
