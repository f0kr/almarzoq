import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { parseArticleInput } from "@/lib/journal/articleInput"
import { uniqueSlug } from "@/lib/journal/slug"
import { TERMS_VERSION } from "@/lib/journal/terms"
import { getI18n } from "@/lib/i18n/server"

/**
 * The byline lives on the author profile (edited at /journal/profile), not on
 * the article. A first-time writer gets one seeded from their account.
 */
async function ensureAuthorProfile(userId: string) {
  const existing = await db.editorProfile.findUnique({ where: { userId }, select: { id: true } })
  if (existing) return existing

  const user = await db.user.findUnique({
    where: { id: userId },
    select: { name: true, imageUrl: true },
  })
  // upsert, not create: two first submissions racing would otherwise collide
  // on the unique userId.
  return db.editorProfile.upsert({
    where: { userId },
    create: {
      userId,
      displayName: user?.name?.trim() || "كاتب",
      avatarUrl: user?.imageUrl ?? null,
    },
    update: {},
    select: { id: true },
  })
}

/** Create an article — saved as a draft, or sent straight to the review queue. */
export async function POST(req: Request) {
  const { t } = await getI18n()
  try {
    const { userId } = await auth()
    if (!userId) return new NextResponse(t.apiErrors.unauthorized, { status: 401 })

    const body = (await req.json()) as Record<string, unknown>
    const submitting = body.action === "submit"

    const parsed = parseArticleInput(body, t)
    if ("error" in parsed) return new NextResponse(parsed.error, { status: 400 })
    const { data } = parsed

    // The declaration is only required to *submit*; a draft is still private.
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

    const author = await ensureAuthorProfile(userId)

    const slug = await uniqueSlug(data.title, async (candidate) =>
      Boolean(
        await db.article.findUnique({ where: { slug: candidate }, select: { id: true } })
      )
    )

    const article = await db.article.create({
      data: {
        slug,
        title: data.title,
        excerpt: data.excerpt,
        coverUrl: data.coverUrl,
        coverKey: data.coverKey,
        contentHtml: data.contentHtml,
        contentText: data.contentText,
        readingMinutes: data.readingMinutes,
        status: submitting ? "PENDING" : "DRAFT",
        submittedAt: submitting ? new Date() : null,
        termsVersion: submitting ? TERMS_VERSION : null,
        termsAcceptedAt: submitting ? new Date() : null,
        authorId: author.id,
        categoryId: data.categoryId,
        proposedCategory: data.proposedCategory,
        resources: {
          create: data.resources.map((resource, index) => ({
            label: resource.label,
            url: resource.url,
            position: index,
          })),
        },
      },
    })

    return NextResponse.json({ id: article.id, slug: article.slug }, { status: 201 })
  } catch (error) {
    console.log("[ARTICLE_CREATE]", error)
    return new NextResponse(t.apiErrors.serverError, { status: 500 })
  }
}
