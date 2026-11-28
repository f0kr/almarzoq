import { redirect } from "next/navigation"
import type { ArticleStatus } from "@prisma/client"

import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { isTeacher } from "@/lib/teacher"
import { displayStatus } from "@/lib/journal/published"
import { getI18n } from "@/lib/i18n/server"
import {
  ArticleReviewCard,
  type ReviewArticle,
} from "./_components/ArticleReviewCard"

/** Queue order: what needs a decision first, then what is already settled. */
const SECTIONS = [
  "PENDING",
  "SCHEDULED",
  "CHANGES_REQUESTED",
  "PUBLISHED",
  "ARCHIVED",
] as const satisfies readonly ArticleStatus[]

export default async function TeacherJournalPage() {
  const { userId } = await auth()
  const { t } = await getI18n()
  if (!userId || !isTeacher(userId)) return redirect("/")

  const [articles, categories, teachers] = await Promise.all([
    db.article.findMany({
      // Drafts are private to their author until submitted.
      where: { status: { not: "DRAFT" } },
      orderBy: [{ submittedAt: "desc" }, { updatedAt: "desc" }],
      include: {
        author: { select: { displayName: true, avatarUrl: true, teacherId: true } },
        category: { select: { name: true } },
        resources: { orderBy: { position: "asc" }, select: { label: true, url: true } },
      },
    }),
    db.journalCategory.findMany({
      where: { isActive: true },
      orderBy: [{ position: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
    db.teacher.findMany({
      where: { isPublished: true },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ])

  const rows: (ReviewArticle & { status: ArticleStatus })[] = articles.map((article) => ({
    id: article.id,
    slug: article.slug,
    title: article.title,
    excerpt: article.excerpt,
    coverUrl: article.coverUrl,
    contentHtml: article.contentHtml,
    // Grouped by what readers see: once its time has passed, a scheduled
    // article belongs under Published even before the cron flips it.
    status: displayStatus(article),
    readingMinutes: article.readingMinutes,
    submittedAt: article.submittedAt?.toISOString() ?? null,
    publishedAt: article.publishedAt?.toISOString() ?? null,
    categoryId: article.categoryId,
    categoryName: article.category?.name ?? null,
    proposedCategory: article.proposedCategory,
    authorName: article.author.displayName,
    authorAvatar: article.author.avatarUrl,
    authorTeacherId: article.author.teacherId,
    resources: article.resources,
  }))

  const pendingCount = rows.filter((row) => row.status === "PENDING").length

  return (
    <div className="p-6 space-y-8">
      <div>
        <h1 className="font-serif font-semibold text-2xl md:text-[28px]">{t.teacher.journalQueue}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {pendingCount === 0
            ? t.teacher.queueEmpty
            : t.teacher.queueWaiting(pendingCount)}
        </p>
      </div>

      {SECTIONS.map((status) => {
        const section = t.teacher.queueSections[status]
        const sectionRows = rows.filter((row) => row.status === status)
        if (sectionRows.length === 0) return null

        return (
          <section key={status}>
            <h2 className="font-serif text-lg font-semibold">
              {section.title}
              <span className="ms-2 text-sm font-normal text-muted-foreground">
                {sectionRows.length} · {section.blurb}
              </span>
            </h2>
            <ul className="mt-3 space-y-3">
              {sectionRows.map((row) => (
                <ArticleReviewCard
                  key={row.id}
                  article={row}
                  categories={categories}
                  teachers={teachers}
                />
              ))}
            </ul>
          </section>
        )
      })}

      {rows.length === 0 && (
        <p className="rounded-2xl border border-dashed border-stone bg-paper p-8 text-center text-sm text-muted-foreground">
          {t.teacher.noSubmissions}
        </p>
      )}
    </div>
  )
}
