import { intlLocale, type Locale } from "@/lib/i18n/config"

export const formatPrice = (price: number, locale: Locale = "en") => {
    return new Intl.NumberFormat(intlLocale(locale), {
        style: "currency",
        currency: "USD",
    }).format(price)
}
