import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { ArticleForm } from "@/components/journal/ArticleForm"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { getI18n } from "@/lib/i18n/server"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return { title: t.journal.writeArticle, robots: { index: false, follow: false } }
}

export default async function SubmitArticlePage() {
  const { userId } = await auth()
  const { t } = await getI18n()
  if (!userId) redirect(`/sign-in?redirect_url=${encodeURIComponent("/journal/submit")}`)

  const [categories, profile, user] = await Promise.all([
    db.journalCategory.findMany({
      where: { isActive: true },
      orderBy: [{ position: "asc" }, { name: "asc" }],
      select: { id: true, name: true, nameAr: true },
    }),
    db.editorProfile.findUnique({
      where: { userId },
      select: { displayName: true, avatarUrl: true },
    }),
    db.user.findUnique({ where: { id: userId }, select: { name: true, imageUrl: true } }),
  ])

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 md:py-10">
      <h1 className="font-serif text-3xl font-semibold text-foreground">{t.journal.writeArticle}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {t.journal.submitLedeA}{" "}
        <span className="font-semibold">{t.journal.myArticles}</span>{t.journal.submitLedeB}
      </p>

      <div className="mt-8">
        <ArticleForm
          categories={categories}
          // What the first article seeds the profile with, if there isn't one.
          author={{
            displayName: profile?.displayName ?? (user?.name?.trim() || "كاتب"),
            avatarUrl: profile ? profile.avatarUrl : (user?.imageUrl ?? null),
          }}
          initial={{
            title: "",
            coverUrl: null,
            coverKey: null,
            categoryId: null,
            proposedCategory: null,
            contentHtml: "",
            resources: [],
          }}
        />
      </div>
    </main>
  )
}
