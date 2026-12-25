import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { parseArticleInput } from "@/lib/journal/articleInput"
import { uniqueSlug } from "@/lib/journal/slug"
import { TERMS_VERSION } from "@/lib/journal/terms"
import { getI18n } from "@/lib/i18n/server"

/** Edit your own article, and optionally resubmit it after a rejection. */
export async function PATCH(
  req: Request,
  { params }: Readonly<{ params: Promise<{ articleId: string }> }>
) {
  const { t } = await getI18n()
  try {
    const { userId } = await auth()
    if (!userId) return new NextResponse(t.apiErrors.unauthorized, { status: 401 })

    const { articleId } = await params

    const article = await db.article.findUnique({
      where: { id: articleId },
      include: { author: { select: { userId: true } } },
    })

    if (!article) return new NextResponse(t.apiErrors.notFound, { status: 404 })
    if (article.author.userId !== userId) {
      return new NextResponse(t.apiErrors.unauthorized, { status: 401 })
    }

    // Only a draft or a returned article is the author's to change. While it
    // sits in the queue it must not move under the reviewer, and once it is
    // live an edit would bypass review entirely.
    if (article.status !== "DRAFT" && article.status !== "CHANGES_REQUESTED") {
      return new NextResponse(
        article.status === "PENDING"
          ? t.apiErrors.articleUnderReview
          : t.apiErrors.publishedNoEdit,
        { status: 409 }
      )
    }

    const body = (await req.json()) as Record<string, unknown>
    const submitting = body.action === "submit"

    const parsed = parseArticleInput(body, t)
    if ("error" in parsed) return new NextResponse(parsed.error, { status: 400 })
    const { data } = parsed

    if (submitting && body.acceptedTerms !== true) {
      return new NextResponse(t.apiErrors.mustAcceptTerms, { status: 400 })
    }

    if (data.categoryId) {
      const category = await db.journalCategory.findFirst({
        where: { id: data.categoryId, isActive: true },
        select: { id: true },
      })
      if (!category) return new NextResponse(t.apiErrors.categoryUnavailable, { status: 400 })
    }

    // Re-slug on a retitle only while the article has never been live, so no
    // published URL can break.
    const slug =
      data.title !== article.title && !article.publishedAt
        ? await uniqueSlug(data.title, async (candidate) => {
            const row = await db.article.findUnique({
              where: { slug: candidate },
              select: { id: true },
            })
            return Boolean(row) && row?.id !== articleId
          })
        : article.slug

    const updated = await db.$transaction(async (tx) => {
      // Resources are small and ordered; replacing them is simpler and more
      // predictable than diffing.
      await tx.articleResource.deleteMany({ where: { articleId } })

      return tx.article.update({
        where: { id: articleId },
        data: {
          slug,
          title: data.title,
          excerpt: data.excerpt,
          coverUrl: data.coverUrl,
          coverKey: data.coverKey,
          contentHtml: data.contentHtml,
          contentText: data.contentText,
          readingMinutes: data.readingMinutes,
          categoryId: data.categoryId,
          proposedCategory: data.proposedCategory,
          ...(submitting
            ? {
                status: "PENDING" as const,
                submittedAt: new Date(),
                termsVersion: TERMS_VERSION,
                termsAcceptedAt: new Date(),
              }
            : {}),
          resources: {
            create: data.resources.map((resource, index) => ({
              label: resource.label,
              url: resource.url,
              position: index,
            })),
          },
        },
      })
    })

    return NextResponse.json({ id: updated.id, slug: updated.slug })
  } catch (error) {
    console.log("[ARTICLE_PATCH]", error)
    return new NextResponse(t.apiErrors.serverError, { status: 500 })
  }
}

/** Authors may delete their own article as long as it was never published. */
export async function DELETE(
  _req: Request,
  { params }: Readonly<{ params: Promise<{ articleId: string }> }>
) {
  const { t } = await getI18n()
  try {
    const { userId } = await auth()
    if (!userId) return new NextResponse(t.apiErrors.unauthorized, { status: 401 })

    const { articleId } = await params

    const article = await db.article.findUnique({
      where: { id: articleId },
      include: { author: { select: { userId: true } } },
    })

    if (!article) return new NextResponse(t.apiErrors.notFound, { status: 404 })
    if (article.author.userId !== userId) {
      return new NextResponse(t.apiErrors.unauthorized, { status: 401 })
    }
    if (article.publishedAt) {
      return new NextResponse(t.apiErrors.publishedNoDelete, { status: 409 })
    }

    await db.article.delete({ where: { id: articleId } })

    return NextResponse.json({ id: articleId })
  } catch (error) {
    console.log("[ARTICLE_DELETE]", error)
    return new NextResponse(t.apiErrors.serverError, { status: 500 })
  }
}
