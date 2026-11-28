"use client"

import { Check, Loader2, Share2 } from "lucide-react"
import { useCallback, useEffect, useRef, useState } from "react"
import toast from "react-hot-toast"

import { Button } from "@/components/ui/button"
import { useI18n } from "@/components/providers/I18nProvider"

interface ShareStoryProps {
  title: string
  /** Pre-versioned so a republished article mints a fresh card. */
  storyUrl: string
  /** /j/xxxxxxxx — what goes into the share text and the clipboard. */
  shortPath: string
}

/** Clipboard fallback for origins where navigator.clipboard is unavailable. */
function legacyCopy(text: string) {
  const area = document.createElement("textarea")
  area.value = text
  area.setAttribute("readonly", "")
  area.style.position = "fixed"
  area.style.top = "0"
  area.style.opacity = "0"
  document.body.appendChild(area)
  area.select()
  const copied = document.execCommand("copy")
  document.body.removeChild(area)
  if (!copied) throw new Error("copy rejected")
}

/**
 * Share the article as a 1080x1920 story card.
 *
 * No web API posts into someone's Instagram or TikTok story — the deep links
 * that do are native-SDK only. What a web page can do is hand the image to the
 * OS share sheet, where those apps appear as targets.
 *
 * The whole design here is about *transient user activation*: navigator.share
 * only works for a few seconds after the tap that triggered it (about 5s in
 * Chrome, less in iOS Safari), and anything slow or activation-consuming in
 * between kills it. The card is rendered on demand by /api/og/journal and is
 * ~1.4 MB, which routinely takes longer than that window — so:
 *
 * - The card starts downloading when the button scrolls into view, so it is
 *   usually in memory before the reader taps.
 * - A tap that still beats the download never calls navigator.share (it would
 *   only fail with NotAllowedError). The button says it is preparing, then
 *   "Ready — tap to share"; the second tap opens the sheet instantly.
 * - The clipboard write happens only after the sheet has opened — a clipboard
 *   write beforehand consumes the activation outright.
 */

type CardState = "idle" | "loading" | "ready" | "error"
export function ShareStory({ title, storyUrl, shortPath }: ShareStoryProps) {
  const [busy, setBusy] = useState(false)
  const { t } = useI18n()
  const s = t.journalShare
  /** Shared across attempts: a retry reuses the resolved blob instead of refetching. */
  const card = useRef<Promise<Blob> | null>(null)
  const [cardState, setCardState] = useState<CardState>("idle")
  /** The reader tapped before the card arrived; the label tells them to tap again. */
  const [waitedForCard, setWaitedForCard] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)

  // The short link, not location.href: the page URL percent-encodes its
  // Arabic slug into a wall of %D8%… characters.
  const pageUrl = () =>
    typeof window === "undefined" ? "" : `${window.location.origin}${shortPath}`

  const fetchCard = useCallback(() => {
    if (!card.current) {
      setCardState("loading")
      card.current = fetch(storyUrl)
        .then((response) => {
          if (!response.ok) throw new Error(`card render failed: ${response.status}`)
          return response.blob()
        })
        .then(
          (blob) => {
            setCardState("ready")
            return blob
          },
          (error) => {
            // Forget the failed attempt so the next tap retries the render.
            card.current = null
            setCardState("error")
            throw error
          }
        )
    }
    return card.current
  }, [storyUrl])

  const prefetch = useCallback(() => {
    void fetchCard().catch(() => {
      // Reported if and when the reader taps; a background miss stays quiet.
    })
  }, [fetchCard])

  // Fetch once the button is close to the viewport rather than on page load:
  // readers who never reach the share row don't pay for a 1.4 MB image.
  useEffect(() => {
    const button = buttonRef.current
    if (!button) return
    if (typeof IntersectionObserver === "undefined") {
      prefetch()
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          prefetch()
          observer.disconnect()
        }
      },
      { rootMargin: "200px" }
    )
    observer.observe(button)
    return () => observer.disconnect()
  }, [prefetch])

  const copyLink = async () => {
    try {
      const url = pageUrl()
      // navigator.clipboard exists only in a secure context (https, or
      // localhost), and is missing from some in-app browsers.
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(url)
      else legacyCopy(url)
      return true
    } catch {
      return false
    }
  }

  const share = async () => {
    // Too early: opening the sheet now would outlive the tap's activation and
    // fail. Wait for the card instead and let the button ask for a second tap.
    if (cardState !== "ready") {
      setWaitedForCard(true)
      try {
        await fetchCard()
      } catch {
        toast.error(s.cardFailed)
        setWaitedForCard(false)
      }
      return
    }

    setBusy(true)
    setWaitedForCard(false)
    try {
      const blob = await fetchCard()
      const file = new File([blob], "almrzoq-story.png", { type: "image/png" })

      // canShare must be asked about the actual file: iOS Safari reports
      // navigator.share while refusing image payloads in some versions.
      if (navigator.canShare?.({ files: [file] })) {
        // No `url` key: some targets see one and share the link alone, dropping
        // the image. The link rides in `text` instead, which story composers
        // ignore and chat apps keep.
        await navigator.share({ files: [file], title, text: `${title}\n${pageUrl()}` })
        // Only now — before the sheet opens this would spend the activation
        // that navigator.share needs. Best effort; the share already succeeded.
        const copied = await copyLink()
        toast.success(
          copied ? s.sharedCopied : s.shared
        )
        return
      }

      if (navigator.share) {
        await navigator.share({ title, text: title, url: pageUrl() })
        return
      }

      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement("a")
      link.href = objectUrl
      link.download = "almrzoq-story.png"
      link.click()
      URL.revokeObjectURL(objectUrl)

      const copied = await copyLink()
      toast.success(
        window.isSecureContext
          ? copied
            ? s.downloadedCopied
            : s.downloaded
          : s.needsHttps
      )
    } catch (error) {
      // Dismissing the share sheet throws AbortError. Not a failure.
      if (error instanceof DOMException && error.name === "AbortError") return

      // NotAllowedError means the activation window closed before the sheet
      // opened. Saying "try again" is honest here — the retry reuses the
      // already-fetched card, so it will be instant.
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        toast.error(s.timedOut)
        console.log("[share] lost user activation", error)
        return
      }

      console.log("[share]", error)
      toast.error(
        error instanceof Error && error.message.startsWith("card render failed")
          ? s.cardFailed
          : s.shareFailed
      )
    } finally {
      setBusy(false)
    }
  }

  const preparing = waitedForCard && cardState === "loading"
  const readyAfterWait = waitedForCard && cardState === "ready"

  return (
    <Button
      ref={buttonRef}
      variant="soft"
      // Still useful when the observer hasn't fired (e.g. keyboard users).
      onPointerDown={prefetch}
      onFocus={prefetch}
      onClick={share}
      disabled={busy || preparing}
      aria-live="polite"
    >
      {busy || preparing ? (
        <Loader2 className="me-1.5 h-4 w-4 animate-spin" />
      ) : readyAfterWait ? (
        <Check className="me-1.5 h-4 w-4" />
      ) : (
        <Share2 className="me-1.5 h-4 w-4" />
      )}
      {preparing ? s.preparing : readyAfterWait ? s.readyToShare : s.shareAsStory}
    </Button>
  )
}
