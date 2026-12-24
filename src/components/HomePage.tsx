import type { Dict } from "@/content/uz";
import { links, settings, venue } from "@/content/venue";
import { hallSlots, tablesFor } from "@/lib/hall";
import { picture } from "@/lib/photos";
import { siteUrl } from "@/lib/site";
import { BottomBar } from "./BottomBar";
import { DateForm } from "./DateForm";
import { Events } from "./Events";
import { Footer, Header } from "./Chrome";
import { GuestPath } from "./GuestPath";
import { Hero } from "./Hero";
import { Planner } from "./Planner";
import { Reviews } from "./Reviews";
import { Route } from "./Route";

const STEPS = ["garden", "entrance", "hall", "table"] as const;

export async function HomePage({ t }: { t: Dict }) {
  const phone = venue.phone.value;
  const max = venue.maxGuests.value;
  const [exterior, dome, food, ...steps] = await Promise.all([picture("exterior"), picture("dome"), picture("food"), ...STEPS.map(picture)]);
  const schema = {
    "@context": "https://schema.org",
    "@type": "EventVenue",
    name: venue.name.value,
    description: t.meta.venueType,
    url: new URL(t.home, siteUrl()).href,
    image: new URL(exterior.src, siteUrl()).href,
    telephone: phone.tel,
    maximumAttendeeCapacity: max,
    address: { "@type": "PostalAddress", streetAddress: venue.address.value.street, addressLocality: venue.address.value.city, addressRegion: venue.address.value.district, addressCountry: "UZ" },
    openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"], ...venue.hours.value },
    hasMap: links.google,
  };
  return (
    <>
      <a className="skip" href="#main">{t.common.skip}</a>
      <Header t={t} otherHref={t.lang === "ru" ? "/" : "/ru"} />
      <main id="main">
        <Hero t={t} />
        <Planner
          t={{ ...t.planner, call: t.common.call }} lang={t.lang} phone={phone} max={max} min={settings.plannerMin} start={settings.plannerStart}
          seats={settings.seatsPerTable} slots={hallSlots(tablesFor(max, settings.seatsPerTable))}
        />
        <GuestPath t={t.path} steps={STEPS.map((id, i) => ({ id, ...t.path.steps[id], pic: steps[i] }))} />
        <Events t={t} food={food} />
        <Reviews t={t.reviews} lang={t.lang} yandexUrl={links.yandex} googleUrl={links.google} yandex={venue.yandexRating.value} themes={venue.yandexThemes.value} />
        <DateForm t={t.form} call={t.common.call} events={t.events.items} lang={t.lang} phone={phone} draft={venue.draft} max={max} maxYearsAhead={settings.maxYearsAhead} privacyHref={t.privacyHref} dome={dome} />
        <Route t={t} />
      </main>
      <Footer t={t} />
      <BottomBar label={t.common.quickActions} ask={t.common.ask} call={t.common.call} tel={phone.tel} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </>
  );
}
