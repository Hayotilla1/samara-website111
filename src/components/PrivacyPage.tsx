import type { Dict } from "@/content/uz";
import { Footer, Header } from "./Chrome";

export function PrivacyPage({ t }: { t: Dict }) {
  const p = t.privacy;
  return (
    <>
      <Header t={t} otherHref={t.lang === "ru" ? "/privacy" : "/ru/privacy"} />
      <main id="main" className="wrap plain" style={{ maxWidth: 820 }}>
        <h1 style={{ fontSize: "clamp(32px, 6vw, 48px)" }}>{p.title}</h1>
        {p.blocks.map((b) => (
          <section key={b.h}><h2 style={{ fontSize: 28, marginBottom: 8 }}>{b.h}</h2><p>{b.p}</p></section>
        ))}
        <p style={{ display: "flex", flexWrap: "wrap", gap: "0 28px" }}>
          <a className="link" href={`https://maps.google.com/help/terms_maps/?hl=${t.lang}`} target="_blank" rel="noopener">{p.googleTerms}</a>
          <a className="link" href={`https://policies.google.com/privacy?hl=${t.lang}`} target="_blank" rel="noopener">{p.googlePrivacy}</a>
          <a className="link" href={t.home}>{p.back}</a>
        </p>
      </main>
      <Footer t={t} />
    </>
  );
}
