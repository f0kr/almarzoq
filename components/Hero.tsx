import { getI18n } from "@/lib/i18n/server"
import { HeroPaths } from "./HeroPaths"

interface HeroProps {
  stats?: { value: string; label: string }[]
}

/* Atelier hero: eyebrow chip, serif headline with italic clay accents, then
   the two-panel journal / courses card (HeroPaths), and optional serif stats.
   Centred at every width so the headline sits over the card's seam. */
export async function Hero({ stats }: HeroProps) {
  const { t } = await getI18n()
  return (
    <section className="mx-auto max-w-4xl px-6 pt-10 pb-4 md:pt-14 text-center">
      <span className="inline-block rounded-full bg-clay-tint px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-clay mb-5">
        {t.home.heroEyebrow}
      </span>
      <h1 className="mx-auto max-w-2xl font-serif font-semibold text-4xl md:text-5xl leading-[1.05] mb-8 md:mb-10">
        {t.home.heroTitleA}<em className="text-primary">{t.home.heroTitleArt}</em>{t.home.heroTitleB}
        {t.home.heroTitleC}<em className="text-primary">{t.home.heroTitleMasters}</em>{t.home.heroTitleD}
      </h1>
      <HeroPaths />
      {stats && stats.length > 0 && (
        <div className="mt-9 flex justify-center gap-8">
          {stats.map((s) => (
            <div key={s.label}>
              <div className="font-serif font-semibold text-2xl md:text-[28px]">{s.value}</div>
              <div className="text-xs text-grey">{s.label}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
