import Image from "next/image"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LanguageSwitch } from "@/components/LanguageSwitch"
import { WriteButton } from "@/components/journal/WriteButton"
import { getI18n } from "@/lib/i18n/server"

/**
 * The mobile app opens the journal with ?app=1. Google Play doesn't allow the
 * app to lead people to pages that sell courses, so the ways out to the academy
 * are switched off there (.hide-in-app / .inert-in-app in globals.css).
 * sessionStorage keeps it for that browser tab only, never for a normal visit.
 * It runs inline, before the header, so the button doesn't flash first.
 */
const IN_APP_SCRIPT = `try{if(new URLSearchParams(location.search).get("app")==="1")sessionStorage.setItem("in-app","1");if(sessionStorage.getItem("in-app"))document.documentElement.setAttribute("data-in-app","")}catch(e){}`

/**
 * The journal sits outside the dashboard chrome — like the course landing
 * page — so it carries its own header.
 */
export default async function JournalLayout({ children }: { children: React.ReactNode }) {
  const { t, locale } = await getI18n()
  return (
    <div className="min-h-dvh bg-background">
      <script dangerouslySetInnerHTML={{ __html: IN_APP_SCRIPT }} />
      <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
          <Link prefetch={false} href="/" className="inert-in-app flex items-center gap-2">
            <Image
              src="/logo-symbol.png"
              alt={t.meta.siteName}
              width={32}
              height={32}
              className="h-8 w-8"
            />
            {locale === "ar" ? (
              <span className="font-serif text-sm font-semibold text-foreground">
                {t.journal.brand}
              </span>
            ) : (
              <span className="font-serif text-sm font-semibold text-foreground">
                Al<span className="text-clay">mrzoq</span> Journal
              </span>
            )}
          </Link>

          <div className="flex items-center gap-1">
            <LanguageSwitch className="me-1" />
            <Button asChild variant="ghost" size="sm" className="hide-in-app">
              <Link prefetch={false} href="/">
                <ArrowLeft className="me-1.5 h-4 w-4 rtl:rotate-180" />
                <span className="hidden sm:inline">{t.journal.academy}</span>
              </Link>
            </Button>
            <WriteButton />
          </div>
        </div>
      </header>

      {children}
    </div>
  )
}
