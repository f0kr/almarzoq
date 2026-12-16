import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { redirect } from "next/navigation"
import { PenLine, UserRoundPen } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { langAttrs } from "@/lib/lang"
import { REVIEW_REASON_BY_CODE } from "@/lib/journal/reviewReasons"
import { displayStatus } from "@/lib/journal/published"
import type { ArticleStatus } from "@prisma/client"
import { getI18n } from "@/lib/i18n/server"
import { intlLocale } from "@/lib/i18n/config"
import { journalCategoryName } from "@/lib/journal/categoryName"
import type { Dictionary } from "@/lib/i18n/dictionaries"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t.journal.myArticles, robots: { index: false, follow: false } }
}

/** Status as the author should read it, not as the database spells it. */
const STATUS_VARIANT: Record<ArticleStatus, "sage" | "clay" | "category"> = {
  DRAFT: "category",
  PENDING: "clay",
  CHANGES_REQUESTED: "clay",
  SCHEDULED: "clay",
  PUBLISHED: "sage",
  ARCHIVED: "category",
}

const statusLabel = (t: Dictionary, status: ArticleStatus) => t.journal.status[status]

export default async function MyArticlesPage() {
  const { userId } = await auth()
  const { t, locale } = await getI18n()
  const dateFormat = new Intl.DateTimeFormat(intlLocale(locale), {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
  if (!userId) redirect(`/sign-in?redirect_url=${encodeURIComponent("/journal/mine")}`)

  const profile = await db.editorProfile.findUnique({
    where: { userId },
    include: {
      articles: {
        orderBy: { updatedAt: "desc" },
        include: {
          category: { select: { name: true, nameAr: true } },
          reviews: { orderBy: { createdAt: "desc" }, take: 1 },
        },
      },
    },
  })

  const articles = profile?.articles ?? []

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 md:py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-serif text-3xl font-semibold text-foreground">{t.journal.myArticles}</h1>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline">
            <Link href="/journal/profile">
              <UserRoundPen className="me-1.5 h-4 w-4" />
              {t.journalProfile.editProfile}
            </Link>
          </Button>
          <Button asChild variant="soft">
            <Link href="/journal/submit">
              <PenLine className="me-1.5 h-4 w-4" />
              {t.journal.writeNew}
            </Link>
          </Button>
        </div>
      </div>

      {articles.length === 0 ? (
        <p className="mt-10 rounded-2xl border border-dashed border-stone bg-paper p-8 text-center text-sm text-muted-foreground">
          {t.journal.nothingYet}
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {articles.map((article) => {
            // A scheduled article whose time has passed is already readable,
            // so label it by what readers see, not by the stored status.
            const shown = displayStatus(article)
            const review = article.reviews[0]
            const canEdit =
              article.status === "DRAFT" || article.status === "CHANGES_REQUESTED"

            return (
              <li
                key={article.id}
                className="overflow-hidden rounded-2xl border border-beige bg-card"
              >
                <div className="flex gap-4 p-4">
                  <div className="relative hidden h-20 w-32 shrink-0 overflow-hidden rounded-xl bg-paper sm:block">
                    {article.coverUrl && (
                      <Image
                        src={article.coverUrl}
                        alt=""
                        fill
                        sizes="128px"
                        className="object-cover"
                        unoptimized
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={STATUS_VARIANT[shown]}>{statusLabel(t, shown)}</Badge>
                      {article.category && (
                        <span className="text-xs text-muted-foreground">
                          {journalCategoryName(article.category, locale)}
                        </span>
                      )}
                      {article.proposedCategory && (
                        <span className="text-xs text-muted-foreground">
                          {t.journal.proposed} {article.proposedCategory}
                        </span>
                      )}
                    </div>

                    <h2
                      {...langAttrs(article.title)}
                      className="bidi-plaintext mt-2 font-serif text-lg font-semibold text-foreground"
                    >
                      {article.title}
                    </h2>

                    <p className="mt-1 text-xs text-muted-foreground">
                      {shown === "SCHEDULED" && article.publishedAt
                        ? t.journal.goesLive(dateFormat.format(article.publishedAt))
                        : article.publishedAt
                          ? t.journal.publishedOn(dateFormat.format(article.publishedAt))
                          : t.journal.lastEdited(dateFormat.format(article.updatedAt))}
                      {shown === "PUBLISHED" &&
                        ` · ${t.journal.views(article.viewCount)}`}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {canEdit && (
                        <Button asChild size="sm" variant="soft">
                          <Link href={`/journal/submit/${article.id}`}>
                            {article.status === "CHANGES_REQUESTED" ? t.journal.fixResubmit : t.journal.continueEditing}
                          </Link>
                        </Button>
                      )}
                      {shown === "PUBLISHED" && (
                        <Button asChild size="sm" variant="default">
                          <Link href={`/journal/${article.slug}`}>{t.journal.view}</Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>

                {review && review.decision === "CHANGES_REQUESTED" && (
                  <div className="border-t border-beige bg-destructive/5 px-4 py-3">
                    <p className="text-xs font-semibold text-foreground">{t.journal.reviewNotes}</p>
                    {review.reasons.length > 0 && (
                      <ul className="mt-2 list-disc space-y-1 ps-5 text-sm text-foreground">
                        {review.reasons.map((code) => (
                          <li key={code}>{REVIEW_REASON_BY_CODE.get(code)?.[locale] ?? code}</li>
                        ))}
                      </ul>
                    )}
                    {review.note && (
                      <p {...langAttrs(review.note)} className="bidi-plaintext mt-2 whitespace-pre-line text-sm leading-7 text-foreground">
                        {review.note}
                      </p>
                    )}
                  </div>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}
