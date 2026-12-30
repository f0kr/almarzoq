"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { PenLine } from "lucide-react"

import { useI18n } from "@/components/providers/I18nProvider"
import { Button } from "@/components/ui/button"

/**
 * The header's "Write" link. Hidden while an article is being written or
 * edited: there it reads as "submit", and following it threw the text away.
 */
export function WriteButton() {
  const pathname = usePathname()
  const { t } = useI18n()

  if (pathname?.startsWith("/journal/submit")) return null

  return (
    <Button asChild variant="soft" size="sm">
      <Link prefetch={false} href="/journal/submit">
        <PenLine className="me-1.5 h-4 w-4" />
        {t.journal.write}
      </Link>
    </Button>
  )
}
