import Image from "next/image";
import type { Dict } from "@/content/uz";
import { venue } from "@/content/venue";
import { facadeSvg, picture } from "@/lib/photos";
import s from "./Hero.module.css";

export async function Hero({ t }: { t: Dict }) {
  const pic = await picture("exterior");
  return (
    <section id="top" className={s.hero}>
      <div className={s.inner}>
        {pic.isPhoto ? (
          <div className={s.photo}><Image src={pic.src} width={pic.width} height={pic.height} alt={t.hero.photoAlt} preload sizes="(max-width: 899px) 100vw, 760px" /></div>
        ) : (
          <div className={s.scene} role="img" aria-label={t.hero.alt} dangerouslySetInnerHTML={{ __html: facadeSvg().replace("<svg ", '<svg aria-hidden="true" ') }} />
        )}
        <div className={s.words}>
          {/* The carpet leaves the door and becomes the button. */}
          <svg className={`${s.carpet} ${s.down}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><Carpet d="M50 0C50 17 91.9 3 91.9 29V100" /></svg>
          <h1 className={s.title} data-lang={t.lang}>{t.hero.title}</h1>
          <p className={s.text}>{t.hero.text}</p>
        </div>
        <div className={s.act}>
          <a className={`main ${s.button}`} href="#date">{t.common.ask}</a>
          <svg className={`${s.carpet} ${s.across}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><Carpet d="M100 0C100 74 86 100 64 100H0" /></svg>
          <a className={`link ${s.phone}`} href={`tel:${venue.phone.value.tel}`}>{venue.phone.value.text}</a>
        </div>
      </div>
    </section>
  );
}

/** Red runner with a darker woven line along each edge. */
const Carpet = ({ d }: { d: string }) => <><path d={d} /><path className={s.edge} d={d} /><path className={s.middle} d={d} /></>;
