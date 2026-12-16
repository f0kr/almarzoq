"use client"

import { useI18n } from "@/components/providers/I18nProvider"
import type { Dictionary } from "@/lib/i18n/dictionaries"

/**
 * Inline translated text for places that are configured outside a component
 * body — TanStack column definitions, route tables, option arrays — where
 * calling useI18n() directly isn't possible:
 *
 *   header: ({ column }) => <SortButton column={column}><T get={(t) => t.teacher.colTitle} /></SortButton>
 */
export function T({ get }: { get: (t: Dictionary) => string }) {
  const { t } = useI18n()
  return <>{get(t)}</>
}
