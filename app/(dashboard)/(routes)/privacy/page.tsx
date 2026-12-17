import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";
import { PRIVACY_UPDATED, privacySections } from "@/lib/legal/privacy";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.privacy.title,
    description: t.privacy.metaDescription,
    alternates: { canonical: "/privacy" },
  };
}

/** Public privacy policy, linked from the sidebar, the app and the store listings. */
export default async function PrivacyPage() {
  const { t, locale } = await getI18n();
  const updated = new Intl.DateTimeFormat(locale === "ar" ? "ar-u-nu-latn" : "en-US", {
    dateStyle: "long",
  }).format(new Date(PRIVACY_UPDATED));

  return (
    <article className="mx-auto max-w-3xl space-y-8 p-6 pb-16">
      <header className="space-y-2">
        <h1 className="font-serif text-2xl font-semibold md:text-[28px]">{t.privacy.title}</h1>
        <p className="text-sm text-grey">
          {t.privacy.lastUpdated}: {updated}
        </p>
      </header>

      {privacySections(locale).map((section) => (
        <section key={section.heading} className="space-y-3">
          <h2 className="font-serif text-lg font-semibold">{section.heading}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-relaxed">{paragraph}</p>
          ))}
          {section.items && (
            <ul className="list-disc space-y-1.5 ps-5 text-sm leading-relaxed">
              {section.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
          {section.note && <p className="text-sm leading-relaxed">{section.note}</p>}
        </section>
      ))}
    </article>
  );
}
