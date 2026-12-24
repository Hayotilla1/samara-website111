import type { Dict } from "@/content/uz";
import { venue } from "@/content/venue";
import s from "./Chrome.module.css";
import { LangSwitch } from "./LangSwitch";

export function Header({ t, otherHref }: { t: Dict; otherHref: string }) {
  return (
    <header className={s.header}>
      <div className={`wrap ${s.row}`}>
        <a className={s.name} href={t.home}>{venue.name.value}</a>
        <a className={s.phone} href={`tel:${venue.phone.value.tel}`}>{venue.phone.value.text}</a>
        <LangSwitch href={otherHref} label={t.common.otherLang} title={t.common.otherLangLabel} lang={t.lang === "ru" ? "uz" : "ru"} />
      </div>
    </header>
  );
}

export function Footer({ t }: { t: Dict }) {
  return (
    <footer className={`dark ${s.footer}`}>
      <div className={`wrap ${s.footRow}`}>
        <p className={s.footName}>{venue.name.value}</p>
        <p>{venue.address.value[t.lang === "ru" ? "ru" : "uz"]}</p>
        <a className="link" href={t.privacyHref}>{t.footer.privacy}</a>
        {venue.draft && <p className={s.draft}>{t.footer.draft}</p>}
      </div>
    </footer>
  );
}
