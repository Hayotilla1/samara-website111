import { PrivacyPage } from "@/components/PrivacyPage";
import { uz as t } from "@/content/uz";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata(t, "/privacy", "/ru/privacy", t.privacy.title);

export default function Page() {
  return <PrivacyPage t={t} />;
}
