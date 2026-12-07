import type { Metadata } from "next"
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
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-foreground md:text-4xl">
            {t.journal.heading}
          </h1>
          <p className="mt-2 max-w-xl text-sm text-muted-foreground">
            {t.journal.lede}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/journal/authors">
              <Users className="me-1.5 h-4 w-4" />
              {t.journalAuthors.meetAuthors}
            </Link>
          </Button>
          <Button asChild variant="soft">
            <Link href="/journal/submit">
              <PenLine className="me-1.5 h-4 w-4" />
              {t.journal.writeArticle}
            </Link>
          </Button>
        </div>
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
