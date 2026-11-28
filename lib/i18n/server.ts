import { cookies, headers } from "next/headers";
import { cache } from "react";
import { LOCALE_COOKIE, dirOf, isLocale, matchLocale, type Locale } from "./config";
import { dictionaries } from "./dictionaries";

/**
 * The visitor's locale: their saved choice (cookie) if any, otherwise the
 * browser/device language. Middleware persists the detected value as a
 * cookie, but on the very first request that cookie isn't on the request
 * yet — hence the Accept-Language fallback here too.
 */
export const getLocale = cache(async (): Promise<Locale> => {
  const saved = (await cookies()).get(LOCALE_COOKIE)?.value;
  if (isLocale(saved)) return saved;
  return matchLocale((await headers()).get("accept-language"));
});

/** `const { t, locale } = await getI18n()` in server components. */
export async function getI18n() {
  const locale = await getLocale();
  return { locale, dir: dirOf(locale), t: dictionaries[locale] };
}
