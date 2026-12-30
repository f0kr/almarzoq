import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, Facebook, FileText, Globe, GraduationCap, Instagram, Newspaper, UserRound, UserRoundPen } from "lucide-react"

import { getArticles } from "@/actions/getArticles"
import { getJournalAuthor } from "@/actions/getJournalAuthors"
import { AuthorAvatar } from "@/components/journal/AuthorAvatar"
import { JournalArticleCard } from "@/components/journal/JournalArticleCard"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { detectLang, langAttrs } from "@/lib/lang"
import { sanitizeArticleHtml } from "@/lib/journal/sanitize"
import { isTeacher } from "@/lib/teacher"
import { getI18n } from "@/lib/i18n/server"

const BASE_URL = "https://www.almrzoq.academy"

type Props = Readonly<{ params: Promise<{ authorId: string }> }>

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { authorId } = await params
  const { t } = await getI18n()
  const author = await getJournalAuthor(authorId)

  if (!author) {
    return { title: t.journalAuthors.notFound, robots: { index: false, follow: false } }
  }

  const bio = author.bio?.replace(/\s+/g, " ").trim()
  const description = bio
    ? bio.length > 155
      ? `${bio.slice(0, 155).trim()}…`
      : bio
    : t.journalAuthors.metaFallback(author.displayName)
  const url = `/journal/authors/${author.id}`

  return {
    title: author.displayName,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${author.displayName} | ${t.journal.brand}`,
      description,
      url,
      type: "profile",
      images: author.avatarUrl ? [{ url: author.avatarUrl }] : undefined,
    },
  }
}

/**
 * An author's public page: who they are, then everything they've published.
 * Modelled on the masters profile (/masters/[id]) so the two read as family.
 */
export default async function JournalAuthorPage({ params }: Props) {
  const { authorId } = await params
  const { t } = await getI18n()
  const a = t.journalAuthors

  const author = await getJournalAuthor(authorId)
  if (!author) notFound()

  const [articles, { userId }] = await Promise.all([getArticles({ editorId: author.id }), auth()])
  const canEdit = Boolean(userId && (userId === author.userId || isTeacher(userId)))
  const editHref =
    userId === author.userId ? "/journal/profile" : `/journal/profile?authorId=${author.id}`
  // Sanitised on save too; this is the "never rendered without it" half.
  const cvHtml = author.cv ? sanitizeArticleHtml(author.cv) : null

  const socials = [
    author.instagram && { href: author.instagram, label: "Instagram", icon: Instagram },
    author.facebook && { href: author.facebook, label: "Facebook", icon: Facebook },
    author.website && { href: author.website, label: t.masterProfile.website, icon: Globe },
  ].filter(Boolean) as { href: string; label: string; icon: typeof Globe }[]

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Person",
      name: author.displayName,
      description: author.bio || undefined,
      image: author.avatarUrl || undefined,
      url: `${BASE_URL}/journal/authors/${author.id}`,
      sameAs: [
        ...socials.map((s) => s.href),
        ...(author.teacherId ? [`${BASE_URL}/masters/${author.teacherId}`] : []),
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Journal", item: `${BASE_URL}/journal` },
        { "@type": "ListItem", position: 2, name: "Authors", item: `${BASE_URL}/journal/authors` },
        { "@type": "ListItem", position: 3, name: author.displayName },
      ],
    },
  ]

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="mb-4 flex items-center justify-between gap-2">
        <Button asChild variant="ghost" size="sm" className="-ms-3">
          <Link prefetch={false} href="/journal/authors">
            <ArrowLeft className="me-1.5 h-4 w-4 rtl:rotate-180" />
            {a.allAuthors}
          </Link>
        </Button>
        {canEdit && (
          <Button asChild variant="outline" size="sm">
            <Link prefetch={false} href={editHref}>
              <UserRoundPen className="me-1.5 h-4 w-4" />
              {t.journalProfile.editProfile}
            </Link>
          </Button>
        )}
      </div>

      {/* Header card: banner, avatar, name, badges, links. */}
      <section className="overflow-hidden rounded-[20px] border border-border bg-card shadow-sm">
        <div aria-hidden className="h-28 bg-gradient-to-r rtl:bg-gradient-to-l from-tan via-clay-tint to-paper md:h-40" />
        <div className="relative -mt-14 px-4 pb-6 md:px-8 md:pb-8">
          <div className="flex flex-col gap-4 rounded-2xl bg-card/90 p-4 shadow-sm ring-1 ring-border backdrop-blur md:flex-row md:items-end md:justify-between md:p-5">
            <div className="flex items-center gap-4 md:gap-6">
              <AuthorAvatar
                name={author.displayName}
                avatarUrl={author.avatarUrl}
                size={104}
                className="border-4 border-white shadow-lg ring-2 ring-clay/20"
              />
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="category">{a.authorBadge}</Badge>
                  <Badge variant="clay">{t.journal.articleCount(articles.length)}</Badge>
                  {author.teacherId && <Badge variant="sage">{t.journal.academyMaster}</Badge>}
                </div>
                <h1
                  {...langAttrs(author.displayName)}
                  className="font-serif text-2xl font-semibold leading-tight text-foreground wrap-break-word md:text-3xl"
                >
                  {author.displayName}
                </h1>
              </div>
            </div>

            {(socials.length > 0 || author.teacherId) && (
              <div className="flex flex-wrap gap-2">
                {author.teacherId && (
                  <Link prefetch={false}
                    href={`/masters/${author.teacherId}`}
                    className="hide-in-app flex items-center gap-2 rounded-full border border-sage bg-sage-pale px-3 py-1.5 text-xs font-semibold text-sage-deep transition hover:bg-sage hover:text-sage-pale"
                  >
                    <GraduationCap className="h-4 w-4" />
                    {a.masterPage}
                  </Link>
                )}
                {socials.map(({ href, label, icon: Icon }) => (
                  <a
                    key={href}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="flex items-center gap-2 rounded-full border border-beige bg-paper px-3 py-1.5 text-xs font-semibold text-grey transition hover:border-clay/40 hover:text-clay"
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* About — the author's own words. Plain text from the profile form,
              so it renders as text, never as HTML. */}
          <div className="mt-6 rounded-xl border border-border bg-paper p-5">
            <div className="flex items-center gap-2 font-serif text-base font-semibold text-foreground">
              <UserRound className="h-4 w-4 text-clay" />
              {a.about}
            </div>
            {author.bio ? (
              <p
                {...langAttrs(author.bio)}
                className="bidi-plaintext mt-3 whitespace-pre-line text-sm leading-7 text-foreground"
              >
                {author.bio}
              </p>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">{a.noBio}</p>
            )}
          </div>

          {cvHtml && (
            <div className="mt-6 rounded-xl border border-border bg-card p-5 md:p-6">
              <div className="flex items-center gap-2 font-serif text-base font-semibold text-foreground">
                <FileText className="h-4 w-4 text-clay" />
                {t.journalProfile.cv}
              </div>
              {/* Written in the same RTL editor as articles, so it renders the
                  way the article body does; prose-article lets any Latin
                  paragraph take its own direction. */}
              <div
                dir="rtl"
                lang={detectLang(cvHtml)}
                className="prose-article mt-3"
                dangerouslySetInnerHTML={{ __html: cvHtml }}
              />
            </div>
          )}
        </div>
      </section>

      {/* Everything they've published. */}
      <section className="mt-10">
        <h2 className="mb-5 flex items-center gap-2 font-serif text-xl font-semibold text-foreground">
          <Newspaper className="h-5 w-5 text-clay" />
          {a.articlesBy(author.displayName)}
        </h2>
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <li key={article.id}>
              <JournalArticleCard article={article} showAuthor={false} />
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
