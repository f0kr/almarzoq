import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { Search } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { db } from "@/lib/db"
import Reveal from "@/components/Reveal"
import { langAttrs } from "@/lib/lang"
import { getI18n } from "@/lib/i18n/server"

const formatBioSnippet = (bio: string | null | undefined, fallback: string) => {
  if (!bio) return fallback

  const text = bio.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()
  if (!text) return fallback

  return text.length > 140 ? `${text.slice(0, 140).trim()}...` : text
}

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n()
  return {
    title: t.masters.metaTitle,
    description: t.masters.metaDescription,
    alternates: { canonical: "/masters" },
    openGraph: {
      title: `${t.masters.metaTitle} | ${t.meta.siteName}`,
      description: t.masters.metaOgDescription,
      url: "/masters",
      type: "website",
    },
  }
}

export default async function MastersPage({
  searchParams,
}: Readonly<{
  searchParams: Promise<{ q?: string }>
}>) {
  const sp = await searchParams
  const { t } = await getI18n()
  const query = sp?.q?.toString().trim() ?? ""
  const hasQuery = Boolean(query)

  const masters = await db.teacher.findMany({
    where: {
      isPublished: true,
      ...(hasQuery
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { title: { contains: query, mode: "insensitive" } },
              { bio: { contains: query, mode: "insensitive" } },
            ],
          }
        : {}),
    },
    orderBy: { createdAt: "desc" },
    include: {
      courses: {
        select: {
          id: true,
          purchases: {
            select: { userId: true },
          },
          isPublished: true,
        },
      },
    },
  })

  return (
    <div className="relative min-h-[calc(100dvh-80px)]">
      <div className="relative mx-auto max-w-5xl px-4 py-10 space-y-8">
        <div className="space-y-2">
          <p className="text-[11px] font-semibold uppercase tracking-[0.35em] text-primary">
            {t.nav.masters}
          </p>
          <h1 className="text-3xl font-semibold text-foreground">
            {t.masters.heading}
          </h1>
          <p className="max-w-3xl text-sm md:text-base text-muted-foreground">
            {t.masters.lede}
          </p>
        </div>

        <form className="flex flex-col gap-3 sm:flex-row sm:items-center" method="GET">
          <div className="relative w-full">
            <Search className="absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input
              type="search"
              name="q"
              defaultValue={query}
              placeholder={t.masters.searchPlaceholder}
              className="h-11 w-full rounded-full border-border bg-card ps-10 pe-12 text-sm"
            />
            {hasQuery && (
              <Button
                asChild
                variant="ghost"
                type="button"
                className="absolute end-2 top-1/2 h-7 -translate-y-1/2 rounded-full px-3 text-xs"
              >
                <Link prefetch={false} href="/masters">{t.masters.clear}</Link>
              </Button>
            )}
          </div>
          <Button type="submit" className="h-11 sm:w-28">
            {t.masters.search}
          </Button>
        </form>

        {masters.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center shadow-sm">
            <p className="text-base font-semibold text-foreground">
              {hasQuery ? t.masters.noMatchTitle : t.masters.noneTitle}
            </p>
            <p className="mt-2 text-sm text-muted-foreground">
              {hasQuery ? t.masters.noMatchBody : t.masters.noneBody}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {masters.map((master, index) => {
              const courseCount = master.courses.length
              const studentIds = new Set<string>()
              master.courses.forEach((course) => {
                course.purchases.forEach((p) => studentIds.add(p.userId))
              })
              const studentCount = studentIds.size

              return (
                <Reveal key={master.id} delay={(index % 3) * 80}>
                <Link prefetch={false} href={`/masters/${master.id}`} className="group block">
                  <Card className="relative w-full overflow-hidden rounded-2xl border-border bg-card px-6 py-5 transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg">
                    <div className="absolute start-0 top-0 h-full w-1 bg-gradient-to-b from-tan to-clay" aria-hidden />
                    <span className="absolute end-5 top-1/2 -translate-y-1/2 text-primary text-xl transition-transform group-hover:translate-x-1 rtl:group-hover:-translate-x-1" aria-hidden>{t.common.arrow}</span>
                    <div className="absolute start-7 top-1/2 h-16 w-16 -translate-y-1/2 overflow-hidden rounded-full border-4 border-white shadow-lg ring-2 ring-primary/20 group-hover:ring-primary/30">
                      <Image
                        src={master.profileUrl || "/icons/default-avatar.png"}
                        alt={master.name || t.masters.profileAlt}
                        fill
                        sizes="64px"
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                    <CardContent className="ps-24 pe-2 sm:pe-4">
                      <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                        <span className="rounded-full bg-clay px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-clay-tint">
                          {t.masters.teacherBadge}
                        </span>
                        <span {...langAttrs(master.title)} className="text-xs font-medium text-muted-foreground line-clamp-1">
                          {master.title || t.masters.titleSoon}
                        </span>
                      </div>
                      <h3 {...langAttrs(master.name)} className="mt-2 text-xl font-semibold text-foreground transition-colors group-hover:text-primary">
                        {master.name}
                      </h3>
                      <div className="mt-1 flex flex-wrap gap-2 text-xs font-medium text-muted-foreground">
                        <span className="flex items-center gap-1 rounded-full bg-paper border border-beige px-2.5 py-1">
                          <span className="h-2 w-2 rounded-full bg-primary" aria-hidden />
                          {t.masters.courseCount(courseCount)}
                        </span>
                        <span className="flex items-center gap-1 rounded-full bg-paper border border-beige px-2.5 py-1">
                          <span className="h-2 w-2 rounded-full bg-success" aria-hidden />
                          {t.masters.studentCount(studentCount)}
                        </span>
                      </div>
                      <p {...langAttrs(master.bio)} className="mt-1 text-xs md:text-sm leading-relaxed text-muted-foreground line-clamp-2">
                        {formatBioSnippet(master.bio, t.masters.bioFallback)}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
                </Reveal>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
