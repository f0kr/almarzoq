import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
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

// Arabic companion to Inter / Playfair. It sits *behind* the Latin faces in
// the font stacks (globals.css), so Latin glyphs still come from Inter and
// Playfair while every Arabic glyph — body text and headings alike, course
// titles in English mode, everything in Arabic mode — is set in Alexandria.
//
// Alexandria is drawn large for its em size: next to Inter at the same
// font-size it reads a step bigger. It's self-hosted (Google's Arabic subset,
// variable 100–900) rather than loaded via next/font/google only so the face
// can carry `size-adjust`, which scales just the Arabic glyphs — Latin text
// set in Inter/Playfair, and every font-size in the app, stay as they are.
// The unicode-range matches Google's Arabic subset, as before.
const alexandria = localFont({
  src: "../assets/fonts/Alexandria-Arabic-Variable.woff2",
  variable: "--font-arabic",
  weight: "100 900",
  style: "normal",
  display: "swap",
  declarations: [
    { prop: "size-adjust", value: "88%" },
    {
      prop: "unicode-range",
      value:
        "U+0600-06FF, U+0750-077F, U+0870-0891, U+0897-08E1, U+08E3-08FF, U+200C-200E, U+2010-2011, U+204F, U+2E41, U+FB50-FDFF, U+FE70-FE74, U+FE76-FEFC",
    },
  ],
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
    {/* The font variables go on <html>, not <body>: Tailwind sets the page's
        default font-family on <html> from --font-sans, and that only resolves
        where --font-inter / --font-arabic are defined. On <body> they were out
        of reach, so all body text fell back to the system font. */}
    <html
      // The journal marks <html> when the mobile app opens it, before hydration.
      suppressHydrationWarning
      lang={locale}
      dir={dir}
      className={`${inter.variable} ${playfair.variable} ${geistMono.variable} ${alexandria.variable}`}
    >
      <body className="antialiased">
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
