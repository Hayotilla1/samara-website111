"use client";
import type { EventId } from "@/lib/request";
import { choose } from "@/lib/store";

export function AskLink({ event, label, children }: { event: EventId; label: string; children: React.ReactNode }) {
  return <a className="second" href="#date" aria-label={label} onClick={() => choose({ event })}>{children}</a>;
}
