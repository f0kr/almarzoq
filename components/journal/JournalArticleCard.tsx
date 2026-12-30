import Link from "next/link"
import { Clock, Eye } from "lucide-react"

import type { ArticleCard } from "@/actions/getArticles"
import { AuthorAvatar } from "@/components/journal/AuthorAvatar"
import { CoverImage } from "@/components/journal/CoverImage"
import { Badge } from "@/components/ui/badge"
import { langAttrs } from "@/lib/lang"
import { getI18n } from "@/lib/i18n/server"
import { intlLocale } from "@/lib/i18n/config"
import { journalCategoryName } from "@/lib/journal/categoryName"

/**
 * One article in a journal grid: cover, title, excerpt, then a byline strip.
 * Shared by the journal home and the author profile, so the two grids can't
 * drift apart. `showAuthor={false}` drops the byline's name and avatar on the
 * author's own page, where every card would repeat the same person.
 */
export async function JournalArticleCard({
  article,
  showAuthor = true,
}: {
  article: ArticleCard
  showAuthor?: boolean
}) {
  const { t, locale } = await getI18n()
  const dateFormat = new Intl.DateTimeFormat(intlLocale(locale), { dateStyle: "long" })

  return (
    // Not one big <Link>: the author's name is a link of its own, and links
    // can't nest. The title's link stretches over the whole card instead
    // (its ::after covers it), and the author link sits above that layer.
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-beige bg-card transition-all focus-within:ring-2 focus-within:ring-clay/40 hover:-translate-y-0.5 hover:shadow-md">
      <CoverImage
        src={article.coverUrl}
        fit="cover"
        className="aspect-16/10"
        sizes="(max-width:640px) 100vw, (max-width:1024px) 50vw, 340px"
      >
        {article.category && (
          <Badge
            variant="category"
            className="absolute start-3 top-3 max-w-[calc(100%-1.5rem)] truncate"
          >
            {journalCategoryName(article.category, locale)}
          </Badge>
        )}
      </CoverImage>

      <div className="flex flex-1 flex-col p-4">
        <h2
          {...langAttrs(article.title)}
          className="bidi-plaintext wrap-break-word font-serif text-lg font-semibold leading-snug text-foreground group-hover:text-clay"
        >
          <Link prefetch={false}
            href={`/journal/${article.slug}`}
            className="outline-none after:absolute after:inset-0 after:content-['']"
          >
            {article.title}
          </Link>
        </h2>

        {article.excerpt && (
          <p
            dir="rtl"
            lang="ar"
            className="bidi-plaintext font-serif mt-2 line-clamp-3 text-sm leading-7 text-muted-foreground"
          >
            {article.excerpt}
          </p>
        )}

        <div className="mt-4 flex items-center gap-2 border-t border-beige pt-3">
          {showAuthor ? (
            <span className="min-w-0 flex-1">
              <Link prefetch={false}
                href={`/journal/authors/${article.author.id}`}
                className="relative z-10 inline-flex max-w-full items-center gap-2 rounded-full pe-1 hover:text-clay focus-visible:outline-2 focus-visible:outline-clay"
              >
                <AuthorAvatar
                  name={article.author.displayName}
                  avatarUrl={article.author.avatarUrl}
                  size={28}
                />
                <span {...langAttrs(article.author.displayName)} className="truncate text-xs font-medium hover:underline">
                  {article.author.displayName}
                </span>
              </Link>
            </span>
          ) : (
            <span className="min-w-0 flex-1 truncate text-[11px] text-muted-foreground">
              {article.publishedAt && dateFormat.format(article.publishedAt)}
            </span>
          )}
          {article.readingMinutes && (
            <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Clock className="h-3 w-3" />
              {t.journal.minutes(article.readingMinutes)}
            </span>
          )}
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Eye className="h-3 w-3" />
            {article.viewCount}
          </span>
        </div>

        {showAuthor && article.publishedAt && (
          <p className="mt-1 text-[11px] text-muted-foreground">
            {dateFormat.format(article.publishedAt)}
          </p>
        )}
      </div>
    </article>
  )
}
