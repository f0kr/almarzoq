"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/providers/I18nProvider";
import type { Locale } from "@/lib/i18n/config";

const OPTIONS: { value: Locale; label: string }[] = [
  { value: "en", label: "En" },
  { value: "ar", label: "Ar" },
];

/** Segmented En / Ar pill. The label never changes with the locale, so a
 *  visitor who can't read the current language can still find theirs.
 *  While the other language loads, the highlight moves to the chosen option
 *  and its label becomes a spinner; the page itself switches in one go when
 *  the new language arrives. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { locale, setLocale, isSwitching, pendingLocale, t } = useI18n();

  return (
    <div
      role="radiogroup"
      aria-label={t.common.language}
      className={cn(
        "inline-flex items-center rounded-full border border-beige bg-paper p-0.5 text-xs font-semibold",
        isSwitching && "cursor-progress",
        className
      )}
      dir="ltr"
      aria-busy={isSwitching}
    >
      {OPTIONS.map((option) => {
        // The highlight moves to the tapped option straight away, so the tap
        // visibly registered even though the page hasn't changed yet.
        const active = option.value === (pendingLocale ?? locale);
        const loading = option.value === pendingLocale;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={isSwitching}
            onClick={() => setLocale(option.value)}
            className={cn(
              "inline-flex min-w-8 items-center justify-center rounded-full px-2.5 py-1 leading-none transition disabled:cursor-progress",
              active
                ? "bg-clay text-clay-tint shadow-sm"
                : "text-grey hover:text-ink"
            )}
          >
            {loading ? (
              // Same footprint as the label, so the pill doesn't change size.
              <Loader2 className="h-3 w-[1.1em] animate-spin" aria-label={option.label} />
            ) : (
              option.label
            )}
          </button>
        );
      })}
    </div>
  );
}
