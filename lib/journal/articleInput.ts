/**
 * Shared parsing for the two write paths into an article (create and update),
 * so a rule can't drift between them. Everything here runs on the server: the
 * form validates too, but only to tell the writer sooner.
 */

import {
  buildExcerpt,
  htmlToPlainText,
  readingMinutes,
  sanitizeArticleHtml,
} from "@/lib/journal/sanitize"
import type { Dictionary } from "@/lib/i18n/dictionaries"
import { plainUrl, trimmedOrNull } from "@/lib/journal/profileInput"

export const MIN_TITLE_LENGTH = 6
/** Roughly a paragraph. Below this it isn't an article, and the queue fills with noise. */
export const MIN_BODY_LENGTH = 200

export type ResourceInput = { label: string; url: string }

export type ParsedArticle = {
  title: string
  coverUrl: string | null
  coverKey: string | null
  categoryId: string | null
  proposedCategory: string | null
  contentHtml: string
  contentText: string
  excerpt: string
  readingMinutes: number
  resources: ResourceInput[]
}

/** Writers often paste "example.com/page"; treat a bare domain as https. */
function resourceUrl(value: string | null): string | null {
  if (!value) return null
  const bareDomain = /^[^\s/:@]+\.[^\s/:@]{2,}([/?#]\S*)?$/
  return plainUrl(bareDomain.test(value) ? `https://${value}` : value)
}

export function parseArticleInput(
  body: Record<string, unknown>,
  t: Dictionary
): { error: string } | { data: ParsedArticle } {
  const title = typeof body.title === "string" ? body.title.trim() : ""
  if (title.length < MIN_TITLE_LENGTH) {
    return { error: t.apiErrors.titleTooShort(MIN_TITLE_LENGTH) }
  }

  const contentHtml = sanitizeArticleHtml(
    typeof body.contentHtml === "string" ? body.contentHtml : ""
  )
  const contentText = htmlToPlainText(contentHtml)
  if (contentText.length < MIN_BODY_LENGTH) {
    return { error: t.apiErrors.bodyTooShort(MIN_BODY_LENGTH) }
  }

  const categoryId = trimmedOrNull(body.categoryId, 64)
  const proposedCategory = trimmedOrNull(body.proposedCategory, 60)
  if (!categoryId && !proposedCategory) {
    return { error: t.apiErrors.chooseCategory }
  }

  const rawResources = Array.isArray(body.resources) ? body.resources : []
  const resources: ResourceInput[] = []
  for (const entry of rawResources.slice(0, 20)) {
    const row = (entry ?? {}) as Record<string, unknown>
    const label = trimmedOrNull(row.label, 120)
    const typedUrl = trimmedOrNull(row.url, 2000)
    // A row that was added and left empty isn't a source.
    if (!label && !typedUrl) continue

    const url = resourceUrl(typedUrl)
    // Say so instead of dropping the row: a source that vanished on save looked
    // to the reviewer as if the writer had never given one.
    if (!url) return { error: t.apiErrors.sourceNeedsLink }
    resources.push({ url, label: label ?? url })
  }

  return {
    data: {
      title: title.slice(0, 180),
      coverUrl: plainUrl(body.coverUrl),
      coverKey: trimmedOrNull(body.coverKey, 200),
      // A proposed category only means anything when no real one was picked.
      categoryId,
      proposedCategory: categoryId ? null : proposedCategory,
      contentHtml,
      contentText,
      excerpt: buildExcerpt(contentText),
      readingMinutes: readingMinutes(contentText),
      resources,
    },
  }
}
