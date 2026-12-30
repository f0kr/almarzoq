"use client"

import { useRouter } from "next/navigation"
import { startTransition, useEffect } from "react"

import { EmptyState } from "@/components/EmptyState"
import { useI18n } from "@/components/providers/I18nProvider"
import { Button } from "@/components/ui/button"

export interface ErrorStateProps {
  error: Error & { digest?: string }
  reset: () => void
}

/**
 * What a reader sees when a page fails to load, e.g. when the database is too
 * busy to answer. Used by the error.tsx files, which keep the section's own
 * header around it.
 */
export function ErrorState({ error, reset }: ErrorStateProps) {
  const { t } = useI18n()
  const router = useRouter()

  useEffect(() => {
    console.error("[PAGE_ERROR]", error.digest ?? error)
  }, [error])

  // reset() alone re-renders the failed result the browser already has. The
  // refresh asks the server again; the transition keeps the two together.
  const retry = () =>
    startTransition(() => {
      router.refresh()
      reset()
    })

  return (
    <div role="alert" className="px-4 py-16">
      <EmptyState
        title={t.errorPage.title}
        description={t.errorPage.body}
        action={<Button onClick={retry}>{t.errorPage.retry}</Button>}
      />
    </div>
  )
}
