import { cache } from "react"
import { db } from "@/lib/db"
import { liveArticleWhere } from "@/lib/journal/published"

export type JournalAuthorCard = {
  id: string
  displayName: string
  avatarUrl: string | null
  bio: string | null
  teacherId: string | null
  articleCount: number
}

/**
 * Everyone with at least one live article — the same rule as the journal's
 * author filter, so an author appears here the moment their first article
 * goes live and nobody shows up with an empty page. Most prolific first.
 */
export async function getJournalAuthors(): Promise<JournalAuthorCard[]> {
  try {
    const authors = await db.editorProfile.findMany({
      where: { articles: { some: liveArticleWhere() } },
      select: {
        id: true,
        displayName: true,
        avatarUrl: true,
        bio: true,
        teacherId: true,
        _count: { select: { articles: { where: liveArticleWhere() } } },
      },
    })

    return authors
      .map(({ _count, ...author }) => ({ ...author, articleCount: _count.articles }))
      .sort(
        (a, b) =>
          b.articleCount - a.articleCount || a.displayName.localeCompare(b.displayName)
      )
  } catch (error) {
    console.log("[GET_JOURNAL_AUTHORS]", error)
    return []
  }
}

/**
 * One author's public profile, or null when they don't exist or have nothing
 * live yet — a profile is only public once there is something on it.
 * cache() shares one lookup between generateMetadata and the page.
 */
export const getJournalAuthor = cache(async (authorId: string) => {
  const author = await db.editorProfile.findFirst({
    where: { id: authorId, articles: { some: liveArticleWhere() } },
    select: {
      id: true,
      displayName: true,
      avatarUrl: true,
      bio: true,
      cv: true,
      userId: true,
      instagram: true,
      facebook: true,
      website: true,
      teacherId: true,
    },
  })
  return author
})
