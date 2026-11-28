/**
 * Locale plumbing shared by middleware (edge), server components and the
 * client provider — so nothing here may import from next/headers.
 *
 * The locale lives in a cookie rather than the URL: every page stays at the
 * same address in both languages (short links, QR codes and shared course
 * links keep working), and the choice follows the visitor across the site.
 */

export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "en";
export const LOCALE_COOKIE = "locale";
/** One year — a language choice is a long-lived preference. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (locales as readonly string[]).includes(value);
}

export function dirOf(locale: Locale): "rtl" | "ltr" {
  return locale === "ar" ? "rtl" : "ltr";
}

/**
 * Pick the best supported locale from an Accept-Language header — which is
 * how the browser (or the phone's OS, for in-app WebViews) reports the
 * device language. Honours q-weights; "ar-SA", "ar-IQ" etc. all map to "ar".
 */
export function matchLocale(acceptLanguage: string | null | undefined): Locale {
  if (!acceptLanguage) return defaultLocale;

  const ranked = acceptLanguage
    .split(",")
    .map((part, index) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params
        .map((p) => p.trim())
        .find((p) => p.startsWith("q="));
      return {
        base: tag.toLowerCase().split("-")[0],
        q: q ? Number(q.slice(2)) || 0 : 1,
        index,
      };
    })
    .filter((entry) => entry.base && entry.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index);

  return ranked.find((entry) => isLocale(entry.base))?.base as Locale ?? defaultLocale;
}

/** BCP 47 tag for Intl formatters. Arabic keeps Western digits (0-9), which
 *  is what the audience reads on prices and dates across the Gulf/Iraq web. */
export function intlLocale(locale: Locale): string {
  return locale === "ar" ? "ar-u-nu-latn" : "en-US";
}

/**
 * Validation messages for zod schemas declared at module scope, where no
 * dictionary is in reach: `z.string().min(1, i18nMessage("teacher.titleRequired"))`.
 * <FormMessage> resolves the key against the active dictionary at render time.
 */
export const I18N_MESSAGE_PREFIX = "i18n:";
export function i18nMessage(path: string): string {
  return I18N_MESSAGE_PREFIX + path;
}

/** Walks a dotted path ("teacher.titleRequired") into a dictionary. */
export function resolveMessage(dict: unknown, message: string): string {
  if (!message.startsWith(I18N_MESSAGE_PREFIX)) return message;
  const value = message
    .slice(I18N_MESSAGE_PREFIX.length)
    .split(".")
    .reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], dict);
  return typeof value === "string" ? value : message;
}
