import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Suspense } from "react"
import { PenLine, Users } from "lucide-react"

import { JournalArticleCard } from "@/components/journal/JournalArticleCard"
import { JournalFilters } from "@/components/journal/JournalFilters"
import { Button } from "@/components/ui/button"
import { getArticles, getJournalEditors } from "@/actions/getArticles"
import { db } from "@/lib/db"
import { getI18n } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return {
    title: t.nav.journal,
    description:
      "مقالات يكتبها فنانون ومتعلمون في أكاديمية المرزوق عن الرسم والتصوير والفن الرقمي — Articles on drawing, painting and digital art from the Almrzoq Academy community.",
    alternates: { canonical: "/journal" },
    openGraph: { title: t.journal.brand, url: "/journal", type: "website" },
  }
}

export default async function JournalPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{
    q?: string
    categoryId?: string
    editorId?: string
    from?: string
    to?: string
  }>
}>) {
  const sp = await searchParams
  const { t } = await getI18n()

  const [articles, categories, editors] = await Promise.all([
    getArticles({
      q: sp.q,
      categoryId: sp.categoryId,
      editorId: sp.editorId,
      from: sp.from,
      to: sp.to,
    }),
    db.journalCategory.findMany({
      where: { isActive: true },
      orderBy: [{ position: "asc" }, { name: "asc" }],
      select: { id: true, name: true, nameAr: true },
    }),
    getJournalEditors(),
  ])

  const filtered = Boolean(sp.q || sp.categoryId || sp.editorId || sp.from || sp.to)

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      {/* Banner: the journal's title over a painting. The gradient is the
          same ink-to-clay wash the home page's path panels use, strong at
          the bottom where the text sits. */}
      <section className="relative isolate flex min-h-[260px] flex-col justify-end overflow-hidden rounded-[22px] shadow-xl shadow-clay/20 sm:min-h-[340px]">
        <Image
          src="/journal/hero.jpg"
          alt=""
          fill
          priority
          sizes="(max-width:1024px) 100vw, 992px"
          className="-z-10 object-cover object-[50%_55%]"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-ink/90 via-ink/40 to-clay/10" />
        <p className="absolute end-4 top-3 text-[10px] text-cream/70 drop-shadow-sm">
          {t.journal.heroCredit}
        </p>
        <div className="p-5 text-cream md:p-8">
          <h1 className="font-serif text-3xl font-semibold drop-shadow-sm md:text-5xl">
            {t.journal.heading}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-cream/85 md:text-base">
            {t.journal.lede}
          </p>
        </div>
      </section>

      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button asChild variant="outline">
          <Link prefetch={false} href="/journal/authors">
            <Users className="me-1.5 h-4 w-4" />
            {t.journalAuthors.meetAuthors}
          </Link>
        </Button>
        <Button asChild variant="soft">
          <Link prefetch={false} href="/journal/submit">
            <PenLine className="me-1.5 h-4 w-4" />
            {t.journal.writeArticle}
          </Link>
        </Button>
      </div>

      <div className="mt-8">
        <Suspense fallback={<div className="h-24" />}>
          <JournalFilters categories={categories} editors={editors} />
        </Suspense>
      </div>

      {articles.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-stone bg-paper p-10 text-center text-sm text-muted-foreground">
          {filtered
            ? t.journal.noMatch
            : t.journal.noneYet}
        </p>
      ) : (
        <>
          <p className="mt-6 text-xs text-muted-foreground">
            {t.journal.articleCount(articles.length)}
          </p>
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <li key={article.id}>
                <JournalArticleCard article={article} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}
