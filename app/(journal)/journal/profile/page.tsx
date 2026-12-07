import type { Metadata } from "next"
import { notFound, redirect } from "next/navigation"

import { AuthorProfileForm } from "@/components/journal/AuthorProfileForm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { getI18n } from "@/lib/i18n/server"
import { liveArticleWhere } from "@/lib/journal/published"
import { isTeacher } from "@/lib/teacher"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t.journalProfile.metaTitle, robots: { index: false, follow: false } }
}

/**
 * Edit a journal author profile. Your own by default; an admin can open
 * anyone's with ?authorId=… (linked from the author page).
 */
export default async function AuthorProfilePage({
  searchParams,
}: Readonly<{ searchParams: Promise<{ authorId?: string }> }>) {
  const { userId } = await auth()
  const { authorId } = await searchParams
  const { t } = await getI18n()

  if (!userId) {
    const back = `/journal/profile${authorId ? `?authorId=${encodeURIComponent(authorId)}` : ""}`
    redirect(`/sign-in?redirect_url=${encodeURIComponent(back)}`)
  }

  const select = {
    id: true,
    userId: true,
    displayName: true,
    avatarUrl: true,
    bio: true,
    cv: true,
    instagram: true,
    facebook: true,
    website: true,
    // Whether the public page exists yet.
    articles: { where: liveArticleWhere(), select: { id: true }, take: 1 },
  } as const

  const profile = authorId
    ? await db.editorProfile.findUnique({ where: { id: authorId }, select })
    : await db.editorProfile.findUnique({ where: { userId }, select })

  // Someone else's profile: admins only. Answer as if it doesn't exist, so
  // the page doesn't confirm which ids are real.
  if (authorId && (!profile || (profile.userId !== userId && !isTeacher(userId)))) notFound()

  const isOwn = !profile || profile.userId === userId

  // No profile yet: start from the account, like a first article does.
  const user = profile
    ? null
    : await db.user.findUnique({ where: { id: userId }, select: { name: true, imageUrl: true } })

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 md:py-10">
      <h1 className="font-serif text-3xl font-semibold text-foreground">
        {isOwn ? t.journalProfile.heading : t.journalProfile.headingOther(profile!.displayName)}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">{t.journalProfile.lede}</p>

      <div className="mt-8">
        <AuthorProfileForm
          authorId={isOwn ? undefined : profile!.id}
          publicHref={profile && profile.articles.length > 0 ? `/journal/authors/${profile.id}` : null}
          initial={{
            displayName: profile?.displayName ?? user?.name ?? "",
            avatarUrl: profile ? profile.avatarUrl : (user?.imageUrl ?? null),
            bio: profile?.bio ?? null,
            cv: profile?.cv ?? null,
            instagram: profile?.instagram ?? null,
            facebook: profile?.facebook ?? null,
            website: profile?.website ?? null,
          }}
        />
      </div>
    </main>
  )
}
