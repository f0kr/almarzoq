import type { Locale } from "@/lib/i18n/config"

/** Journal categories carry an optional Arabic name; show it to Arabic
 *  readers and fall back to the English name everywhere else. */
export function journalCategoryName(
  category: { name: string; nameAr?: string | null },
  locale: Locale
): string {
  return locale === "ar" ? category.nameAr || category.name : category.name
}
