/**
 * Parsing for the journal author profile (EditorProfile). Runs on the server:
 * the profile form validates too, but only to tell the writer sooner.
 */

import type { Dictionary } from "@/lib/i18n/dictionaries"
import { htmlToPlainText, sanitizeArticleHtml } from "@/lib/journal/sanitize"
import { MAX_BIO_LENGTH, MAX_CV_LENGTH } from "@/lib/journal/profileLimits"

const HTTP_URL = /^https?:\/\//i

/** Accepts a full URL or a bare handle; returns a URL or null. */
export function socialUrl(input: unknown, host: string): string | null {
  if (typeof input !== "string") return null
  const value = input.trim()
  if (!value) return null

  if (HTTP_URL.test(value)) {
    try {
      const url = new URL(value)
      return url.hostname.endsWith(host) ? url.toString() : null
    } catch {
      return null
    }
  }

  const handle = value.replace(/^@/, "").replace(/[^A-Za-z0-9._-]/g, "")
  return handle ? `https://${host}/${handle}` : null
}

export function plainUrl(input: unknown): string | null {
  if (typeof input !== "string") return null
  const value = input.trim()
  if (!value || !HTTP_URL.test(value)) return null
  try {
    return new URL(value).toString()
  } catch {
    return null
  }
}

export function trimmedOrNull(input: unknown, max: number): string | null {
  if (typeof input !== "string") return null
  const value = input.trim()
  return value ? value.slice(0, max) : null
}

export type ParsedProfile = {
  displayName: string
  avatarUrl: string | null
  bio: string | null
  cv: string | null
  instagram: string | null
  facebook: string | null
  website: string | null
}

export function parseAuthorProfile(
  body: Record<string, unknown>,
  t: Dictionary
): { error: string } | { data: ParsedProfile } {
  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : ""
  if (displayName.length < 2) {
    return { error: t.apiErrors.authorNameRequired }
  }

  // Same allow-list as article bodies: the CV is rendered to every reader of
  // the author page, so it is stored-XSS input like any article.
  const cvHtml = sanitizeArticleHtml(typeof body.cv === "string" ? body.cv : "")
  const cvText = htmlToPlainText(cvHtml)
  if (cvText.length > MAX_CV_LENGTH) {
    return { error: t.apiErrors.cvTooLong(MAX_CV_LENGTH) }
  }

  return {
    data: {
      displayName: displayName.slice(0, 80),
      avatarUrl: plainUrl(body.avatarUrl),
      bio: trimmedOrNull(body.bio, MAX_BIO_LENGTH),
      // An editor left empty still emits "<p></p>"; store that as no CV.
      cv: cvText || /<img\s[^>]*\bsrc=/i.test(cvHtml) ? cvHtml : null,
      instagram: socialUrl(body.instagram, "instagram.com"),
      facebook: socialUrl(body.facebook, "facebook.com"),
      website: plainUrl(body.website),
    },
  }
}
