import Image from "next/image";
import type { Dict } from "@/content/uz";
import { venue } from "@/content/venue";
import type { Picture } from "@/lib/photos";
import { EVENTS } from "@/lib/request";
import { fill } from "@/lib/text";
import { AskLink } from "./AskLink";
import { Head } from "./Head";
import s from "./Events.module.css";

export function Events({ t, food }: { t: Dict; food: Picture }) {
  return (
    <section id="events" className={s.section} aria-labelledby="events-h">
      <div className="wrap">
        <h2 id="events-h">{t.events.title}</h2>
        <ul className={s.list}>
          {EVENTS.map((id) => {
            const e = t.events.items[id];
            return (
              <li key={id} className={s.row}>
                <h3><Head>{e.name}</Head></h3>
                <p>{e.text}</p>
                <AskLink event={id} label={fill(t.events.buttonFor, { name: e.name })}>{t.common.ask}</AskLink>
              </li>
            );
          })}
        </ul>
        <div className={s.more}>
          <div className={s.plate}><Image src={food.src} width={food.width} height={food.height} alt={t.events.foodAlt} unoptimized={!food.isPhoto} sizes="(max-width: 899px) 78vw, 460px" /></div>
          <div>
            <h3>{t.events.moreTitle}</h3>
            <ul className={s.features}>{venue.features.value.map((f) => <li key={f}>{t.events.features[f]}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}
