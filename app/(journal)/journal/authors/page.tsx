import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

import { getJournalAuthors } from "@/actions/getJournalAuthors"
import { AuthorAvatar } from "@/components/journal/AuthorAvatar"
import Reveal from "@/components/Reveal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { langAttrs } from "@/lib/lang"
import { getI18n } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  const a = t.journalAuthors
  return {
    title: a.metaTitle,
    description: a.metaDescription,
    alternates: { canonical: "/journal/authors" },
    openGraph: {
      title: `${a.metaTitle} | ${t.journal.brand}`,
      description: a.metaDescription,
      url: "/journal/authors",
      type: "website",
    },
  }
}

/** "Meet the authors": every journal writer with something published. */
export default async function JournalAuthorsPage() {
  const { t } = await getI18n()
  const a = t.journalAuthors
  const authors = await getJournalAuthors()

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <Button asChild variant="ghost" size="sm" className="-ms-3 mb-4">
        <Link prefetch={false} href="/journal">
          <ArrowLeft className="me-1.5 h-4 w-4 rtl:rotate-180" />
          {t.journal.allArticles}
        </Link>
      </Button>

      <p className="eyebrow text-clay">{t.journal.brand}</p>
      <h1 className="mt-2 font-serif text-3xl font-semibold text-foreground md:text-4xl">
        {a.heading}
      </h1>
      <p className="mt-2 max-w-xl text-sm text-muted-foreground">{a.lede}</p>

      {authors.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-stone bg-paper p-10 text-center text-sm text-muted-foreground">
          {a.none}
        </p>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((author, index) => (
            <li key={author.id}>
              <Reveal delay={(index % 3) * 80} className="h-full">
                <Link prefetch={false}
                  href={`/journal/authors/${author.id}`}
                  className="group relative flex h-full flex-col items-center overflow-hidden rounded-2xl border border-beige bg-card px-5 pb-6 pt-8 text-center transition-all hover:-translate-y-0.5 hover:border-clay/30 hover:shadow-md"
                >
                  <span
                    aria-hidden
                    className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r rtl:bg-gradient-to-l from-tan to-clay"
                  />
                  <AuthorAvatar
                    name={author.displayName}
                    avatarUrl={author.avatarUrl}
                    size={84}
                    className="ring-4 ring-clay-tint transition group-hover:ring-clay/30"
                  />
                  <h2
                    {...langAttrs(author.displayName)}
                    className="mt-4 font-serif text-lg font-semibold text-foreground group-hover:text-clay"
                  >
                    {author.displayName}
                  </h2>
                  <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                    <Badge variant="clay">{t.journal.articleCount(author.articleCount)}</Badge>
                    {author.teacherId && <Badge variant="sage">{t.journal.academyMaster}</Badge>}
                  </div>
                  {author.bio && (
                    <p
                      {...langAttrs(author.bio)}
                      className="bidi-plaintext mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground"
                    >
                      {author.bio}
                    </p>
                  )}
                  <span aria-hidden className="mt-auto pt-4 text-lg text-clay transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1">
                    {t.common.arrow}
                  </span>
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
