"use client";

import { cn } from "@/lib/utils";
import { useI18n } from "@/components/providers/I18nProvider";
import type { Locale } from "@/lib/i18n/config";

const OPTIONS: { value: Locale; label: string }[] = [
  { value: "en", label: "En" },
  { value: "ar", label: "Ar" },
];

/** Segmented En / Ar pill. The label never changes with the locale, so a
 *  visitor who can't read the current language can still find theirs. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { locale, setLocale, isSwitching, t } = useI18n();

  return (
    <div
      role="radiogroup"
      aria-label={t.common.language}
      className={cn(
        "inline-flex items-center rounded-full border border-beige bg-paper p-0.5 text-xs font-semibold",
        isSwitching && "opacity-60",
        className
      )}
      dir="ltr"
    >
      {OPTIONS.map((option) => {
        const active = option.value === locale;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            disabled={isSwitching}
            onClick={() => setLocale(option.value)}
            className={cn(
              "min-w-8 rounded-full px-2.5 py-1 leading-none transition",
              active
                ? "bg-clay text-clay-tint shadow-sm"
                : "text-grey hover:text-ink"
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
