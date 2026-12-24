import type { Dict } from "@/content/uz";
import { links, venue } from "@/content/venue";
import { MapOnTap } from "./MapOnTap";
import s from "./Route.module.css";

export function Route({ t }: { t: Dict }) {
  const r = t.route;
  return (
    <section id="route" className={s.section} aria-labelledby="route-h">
      <div className={`wrap ${s.grid}`}>
        <div className={s.info}>
          <h2 id="route-h">{r.title}</h2>
          <address>{venue.address.value[t.lang === "ru" ? "ru" : "uz"]}</address>
          <p>{r.hours}</p>
          <ul><li>{r.bus}</li><li>{r.metro}</li></ul>
          <p className={s.buttons}>
            <a className="second" href={links.google} target="_blank" rel="noopener" translate="no">{r.google}</a>
            <a className="second" href={links.yandex} target="_blank" rel="noopener">{r.yandex}</a>
          </p>
        </div>
        <MapOnTap src={links.googleEmbed(t.lang)} title={r.mapTitle} show={r.showMap} note={r.mapNote} />
      </div>
    </section>
  );
}
