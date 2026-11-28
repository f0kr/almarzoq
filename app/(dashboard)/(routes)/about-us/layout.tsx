import type { Metadata } from "next";
import { getI18n } from "@/lib/i18n/server";

// The page itself is a client component, so its metadata lives here.
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.nav.aboutUs,
    description: t.about.metaDescription,
    alternates: { canonical: "/about-us" },
    openGraph: {
      title: `${t.nav.aboutUs} | ${t.meta.siteName}`,
      description: t.about.metaOgDescription,
      url: "/about-us",
      type: "website",
    },
  };
}

export default function AboutUsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
