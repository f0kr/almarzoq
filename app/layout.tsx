import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Geist_Mono, IBM_Plex_Sans_Arabic, Noto_Naskh_Arabic } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "@/components/providers/SessionProvider";
import ToasterProvider from "@/components/providers/ToasterProvider";
import { ConfettiProvider } from "@/components/providers/ConfettiProvider";
import { I18nProvider } from "@/components/providers/I18nProvider";
import { getI18n } from "@/lib/i18n/server";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Arabic companions to Inter / Playfair. They sit *behind* the Latin faces in
// the font stacks (globals.css), so Latin glyphs still come from Inter and
// Playfair while Arabic glyphs — course titles in English mode, everything in
// Arabic mode — get a designed face instead of the system fallback.
const plexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-arabic-sans",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const naskhArabic = Noto_Naskh_Arabic({
  variable: "--font-arabic-serif",
  subsets: ["arabic"],
  display: "swap",
});


export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // lets iOS/in-app browsers (Telegram) compute safe-area insets instead of
  // shifting the layout viewport, which displaced the fixed/sticky navbar
  viewportFit: "cover",
  // --cream from globals.css; meta tags can't reference CSS vars
  themeColor: "#fcfaf7",
  // Atelier is light-only. Without this, a phone set to dark gets the page
  // auto-inverted by Chrome / Samsung Internet / in-app WebViews. Mirrors
  // `color-scheme` in globals.css — WebViews check the meta tag, not the CSS.
  colorScheme: "only light",
};

const SITE_NAME = "Almrzoq Academy";
const SITE_DESCRIPTION =
  "Structured online courses in drawing, painting and digital art — taught by working professional artists. Learn at your own pace and build a portfolio you are proud of.";

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getI18n();
  const title = t.meta.siteTitle;
  const description = t.meta.siteDescription;

  return {
    title: {
      default: title,
      template: `%s | ${t.meta.siteName}`,
    },
    description,
    applicationName: t.meta.siteName,
    metadataBase: new URL("https://www.almrzoq.academy"),
    alternates: {
      canonical: "/",
    },
    openGraph: {
      title,
      description,
      // The page URL, not the image — Next resolves opengraph-image.jpg itself.
      url: "/",
      siteName: t.meta.siteName,
      locale: locale === "ar" ? "ar_AR" : "en_US",
      alternateLocale: locale === "ar" ? ["en_US"] : ["ar_AR"],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

// Site-wide identity for rich results. Rendered once in the root layout so
// every page inherits it.
const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "EducationalOrganization",
  name: SITE_NAME,
  alternateName: "Almrzoq Academy",
  url: "https://www.almrzoq.academy",
  logo: "https://www.almrzoq.academy/logo-full.png",
  description: SITE_DESCRIPTION,
  sameAs: [
    "https://www.instagram.com/hasanin_art",
    "https://www.facebook.com/share/1BhfVPtcWs/",
  ],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: "https://www.almrzoq.academy",
  // Courses are taught in Arabic; the site chrome is English or Arabic.
  inLanguage: ["ar", "en"],
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: "https://www.almrzoq.academy/?title={search_term_string}",
    },
    "query-input": "required name=search_term_string",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { locale, dir } = await getI18n();

  return (
    <SessionProvider>
    <html lang={locale} dir={dir}>
      <body
        className={`${inter.variable} ${playfair.variable} ${geistMono.variable} ${plexArabic.variable} ${naskhArabic.variable} antialiased`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([organizationJsonLd, websiteJsonLd]),
          }}
        />
        <I18nProvider locale={locale}>
        <ConfettiProvider/>
        <ToasterProvider/>
        {children}
        </I18nProvider>
      </body>
    </html>
    </SessionProvider>
  );
}
