"use client"

import { Check, Link as LinkIcon } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"

import { Button } from "@/components/ui/button"
import { useI18n } from "@/components/providers/I18nProvider"

/**
 * Shares the article's short link (/j/xxxxxxxx) instead of the page URL.
 *
 * The page URL carries the Arabic slug, which percent-encodes into hundreds of
 * `%D8%…` characters — that is what made shared links look long and broken in
 * chats and posts. The short link redirects to the same article (app/j/[code]),
 * and link previews still resolve, since scrapers follow the redirect to the
 * article's own Open Graph tags.
 */
export function ShareLink({ title, shortPath }: { title: string; shortPath: string }) {
  const { t } = useI18n()
  const [copied, setCopied] = useState(false)

  const onClick = async () => {
    const url = `${window.location.origin}${shortPath}`

    // Phones: the native share sheet (WhatsApp, Instagram DMs, Telegram…).
    if (navigator.share) {
      try {
        await navigator.share({ title, url })
        return
      } catch (error) {
        // Dismissing the sheet is not a failure; anything else falls through
        // to copying, so the reader still ends up with the link.
        if (error instanceof DOMException && error.name === "AbortError") return
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      toast.success(t.journalShare.linkCopied)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // No clipboard (insecure origin / some in-app browsers): show the link
      // so it can be copied by hand.
      toast(url, { duration: 8000 })
    }
  }

  return (
    <Button variant="outline" onClick={onClick}>
      {copied ? <Check className="me-1.5 h-4 w-4" /> : <LinkIcon className="me-1.5 h-4 w-4" />}
      {t.journalShare.shareLink}
    </Button>
  )
}
