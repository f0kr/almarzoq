"use client";

import { createContext, useCallback, useContext, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  dirOf,
  type Locale,
} from "@/lib/i18n/config";
import { dictionaries, type Dictionary } from "@/lib/i18n/dictionaries";

type I18nContextValue = {
  locale: Locale;
  dir: "rtl" | "ltr";
  t: Dictionary;
  setLocale: (locale: Locale) => void;
  isSwitching: boolean;
  /** The locale being switched to while the new page is on its way. */
  pendingLocale: Locale | null;
};

const I18nContext = createContext<I18nContextValue | null>(null);

/**
 * The server decides the locale (cookie → Accept-Language) and passes it in;
 * both dictionaries ship to the client so plural/interpolation helpers —
 * which are functions and can't cross the server/client boundary — work in
 * client components too.
 */
export function I18nProvider({
  locale,
  children,
}: {
  locale: Locale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isSwitching, startTransition] = useTransition();
  const [target, setTarget] = useState<Locale | null>(null);

  const setLocale = useCallback(
    (next: Locale) => {
      if (next === locale) return;
      document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
      // Don't touch <html dir> here. Flipping it early mirrored the page while
      // the old language's text was still on screen. The refreshed root layout
      // carries the new lang/dir, and React applies them in the same commit
      // as the new text, so layout and language change together. Until then
      // the switch shows a spinner (isSwitching stays true for the whole
      // transition).
      setTarget(next);
      startTransition(() => router.refresh());
    },
    [locale, router]
  );

  const value = useMemo(
    () => ({
      locale,
      dir: dirOf(locale),
      t: dictionaries[locale],
      setLocale,
      isSwitching,
      pendingLocale: isSwitching ? target : null,
    }),
    [locale, setLocale, isSwitching, target]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <I18nProvider>");
  return ctx;
}
