import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Lock,
  Play,
  Layers,
  Clock,
} from "lucide-react"
import { getCourseLanding } from "@/actions/getCourseLanding"
import { getCourseDuration } from "@/actions/getCourseDuration"
import { auth } from "@/lib/auth"
import { formatPrice } from "@/lib/format"
import { detectLang, langAttrs } from "@/lib/lang"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { getI18n } from "@/lib/i18n/server"

const BASE_URL = "https://www.almrzoq.academy"
const ENROLL_CONTACT = "https://ig.me/m/almrzoq.academy"

const plainText = (html?: string | null) =>
  (html ?? "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()

export async function generateMetadata({
  params,
}: {
  params: Promise<{ courseId: string }>
}): Promise<Metadata> {
  const { courseId } = await params
  const data = await getCourseLanding({ courseId })
  const { t } = await getI18n()

  if (!data) {
    return { title: t.course.notFound, robots: { index: false, follow: false } }
  }

  const { course } = data
  const summary = plainText(course.description)
  const description = summary
    ? summary.length > 155
      ? `${summary.slice(0, 155).trim()}...`
      : summary
    : t.course.metaFallback(course.title)

  return {
    title: course.title,
    description,
    alternates: { canonical: `/courses/${courseId}` },
    openGraph: {
      title: course.title,
      description,
      url: `/courses/${courseId}`,
      type: "website",
      images: course.imageUrl ? [{ url: course.imageUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: course.title,
      description,
      images: course.imageUrl ? [course.imageUrl] : undefined,
    },
  }
}

export default async function CourseLandingPage({
  params,
}: {
  params: Promise<{ courseId: string }>
}) {
  const { courseId } = await params
  const { userId } = await auth()
  const { t, locale } = await getI18n()

  const data = await getCourseLanding({ courseId, userId })
  if (!data) notFound()

  const {
    course,
    purchase,
    firstChapter,
    resumeChapter,
    resumeNumber,
    completedCount,
    completedChapterIds,
    chapterCount,
    lectureCount,
    freeChapterCount,
  } = data
  const duration = await getCourseDuration(course.id)
  const isFreeCourse = !course.price || course.price === 0
  const price = formatPrice(course.price ?? 0, locale)
  const hasAccess = Boolean(purchase) || isFreeCourse

  // ---- The one thing this page has to get across: where to click to watch. ---
  // `playChapter` is that single destination. For a student with access it's the
  // lesson they left off at; for a visitor it's the free preview, if there is
  // one. It drives the cover image, the button and the highlighted syllabus row
  // alike, so all three agree on where "continue" goes.
  const playChapter = hasAccess
    ? resumeChapter
    : firstChapter?.isFree
      ? firstChapter
      : null
  const progressPct =
    chapterCount > 0 ? Math.round((completedCount / chapterCount) * 100) : 0
  const isFinished = hasAccess && chapterCount > 0 && completedCount >= chapterCount
  const completedIds = new Set(completedChapterIds)

  const ctaLabel = !hasAccess
    ? t.course.enrollFor(price)
    : isFinished
      ? t.course.rewatch
      : completedCount > 0
        ? t.course.continueLearning
        : isFreeCourse && !purchase
          ? t.course.startFree
          : t.course.startLearning

  // Naming the lesson behind the button is what removes the guesswork.
  const ctaHint =
    hasAccess && playChapter
      ? (isFinished
          ? t.course.hintFinished
          : completedCount > 0
            ? t.course.hintUpNext
            : t.course.hintStartsWith)(resumeNumber, chapterCount, playChapter.title)
      : null

  // Descriptions are typed into a plain textarea, so their newlines are the
  // only paragraph markers. They're rendered as text (not injected as HTML)
  // with `whitespace-pre-line`, which keeps those breaks and — together with
  // `bidi-plaintext` — lets each line take its own direction, so an Arabic
  // line and an English one can sit in the same description.
  const description =
    course.description?.trim() || t.course.detailsComing

  // Course structured data for rich results. Free preview chapters are the
  // only publicly viewable syllabus items, so they carry a URL.
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Course",
      name: course.title,
      description: plainText(course.description) || undefined,
      inLanguage: detectLang(course.title),
      url: `${BASE_URL}/courses/${course.id}`,
      image: course.imageUrl || undefined,
      provider: {
        "@type": "EducationalOrganization",
        name: "Almrzoq Academy",
        url: BASE_URL,
      },
      ...(course.teachers.length > 0 && {
        instructor: course.teachers.map((teacher) => ({
          "@type": "Person",
          name: teacher.name,
          jobTitle: teacher.title || "Art Instructor",
          url: `${BASE_URL}/masters/${teacher.id}`,
        })),
      }),
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: "online",
      },
      offers: {
        "@type": "Offer",
        category: isFreeCourse ? "Free" : "Paid",
        price: isFreeCourse ? "0" : String(course.price),
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: `${BASE_URL}/courses/${course.id}`,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: BASE_URL },
        {
          "@type": "ListItem",
          position: 2,
          name: course.title,
          item: `${BASE_URL}/courses/${course.id}`,
        },
      ],
    },
  ]

  return (
    <div className="min-h-dvh bg-background">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Self-contained top bar — this route sits outside the dashboard chrome. */}
      <header className="sticky top-0 z-40 border-b border-border bg-card/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link prefetch={false} href="/" className="flex items-center gap-2">
            <Image src="/logo-symbol.png" alt="Almrzoq Academy" width={32} height={32} className="h-8 w-8" />
            {locale === "ar" ? (
              <span className="font-serif text-sm font-semibold text-foreground">{t.meta.siteName}</span>
            ) : (
              <span className="font-serif text-sm font-semibold text-foreground">Al<span className="text-clay">mrzoq</span> Academy</span>
            )}
          </Link>
          <Button asChild variant="ghost" size="sm">
            <Link prefetch={false} href="/">
              <ArrowLeft className="me-1.5 h-4 w-4 rtl:rotate-180" />
              {t.course.browseCourses}
            </Link>
          </Button>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 pt-8 pb-28 md:py-10">
        {/* Hero */}
        <div className="grid gap-8 md:grid-cols-[1.2fr_1fr] md:items-start">
          <div className="space-y-4">
            {course.category && (
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-primary">
                {course.category.name}
              </p>
            )}
            <h1
              {...langAttrs(course.title)}
              className="font-serif text-3xl font-semibold leading-tight text-foreground md:text-4xl"
            >
              {course.title}
            </h1>

            {course.teachers.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                <span>{t.course.taughtBy}</span>
                {course.teachers.map((teacher, i) => (
                  <span key={teacher.id} {...langAttrs(teacher.name)} className="font-medium text-foreground">
                    <Link prefetch={false} href={`/masters/${teacher.id}`} className="hover:text-primary hover:underline">
                      {teacher.name}
                    </Link>
                    {i < course.teachers.length - 1 ? t.common.listSeparator.trim() : ""}
                  </span>
                ))}
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <Badge variant="clay">
                <Layers className="me-1 h-3.5 w-3.5" />
                {t.course.sections(lectureCount)}
              </Badge>
              <Badge variant="category">
                <BookOpen className="me-1 h-3.5 w-3.5" />
                {t.course.lessons(chapterCount)}
              </Badge>
              {duration && (
                <Badge variant="clay">
                  <Clock className="me-1 h-3.5 w-3.5" />
                  {duration}
                </Badge>
              )}
              {freeChapterCount > 0 && (
                <Badge variant="sage">
                  <Play className="me-1 h-3.5 w-3.5" />
                  {t.course.freePreviews(freeChapterCount)}
                </Badge>
              )}
            </div>
          </div>

          {/* CTA card — sticky on desktop so the action never scrolls away. */}
          <div className="md:sticky md:top-20">
            <Card className="overflow-hidden rounded-2xl border-border bg-card shadow-sm">
              {course.imageUrl && (
                <div className="relative aspect-video w-full bg-secondary">
                  <Image
                    src={course.imageUrl}
                    alt={course.title}
                    fill
                    sizes="(max-width:768px) 100vw, 400px"
                    className="object-cover"
                    unoptimized
                    priority
                  />
                  {/* Students instinctively click the cover, so make that work. */}
                  {playChapter && (
                    <Link prefetch={false}
                      href={`/courses/${course.id}/chapters/${playChapter.id}`}
                      aria-label={`${hasAccess ? ctaLabel : t.course.watchFreePreviewLesson}: ${playChapter.title}`}
                      className="group absolute inset-0 flex flex-col items-center justify-center gap-2.5 bg-ink/30 transition-colors hover:bg-ink/45 focus-visible:ring-4 focus-visible:ring-clay/70 focus-visible:outline-none"
                    >
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cream/95 shadow-lg transition-transform group-hover:scale-105">
                        {/* The play triangle is a media symbol: it points right in RTL too. */}
                        <Play className="h-6 w-6 translate-x-[2px] fill-clay text-clay" />
                      </span>
                      <span className="rounded-full bg-ink/75 px-3 py-1 text-xs font-semibold text-cream">
                        {hasAccess ? ctaLabel : t.course.watchFreePreview}
                      </span>
                    </Link>
                  )}
                </div>
              )}
              <CardContent className="space-y-4 p-5">
                {/* Price is only news before you own the course. Afterwards the
                    headline belongs to how far along you are. */}
                {purchase ? (
                  <div className="space-y-2">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-sage">
                      <CheckCircle2 className="h-4 w-4" />
                      {t.course.enrolled}
                    </p>
                    {chapterCount > 0 && (
                      <>
                        <Progress className="h-2" value={progressPct} variant={isFinished ? "success" : "default"} />
                        <p className="text-xs font-medium text-muted-foreground">
                          {t.course.lessonsComplete(completedCount, chapterCount, progressPct)}
                        </p>
                      </>
                    )}
                  </div>
                ) : (
                  <p className="font-serif text-2xl font-semibold text-foreground">
                    {isFreeCourse ? t.common.free : price}
                  </p>
                )}

                {hasAccess && playChapter ? (
                  <div className="space-y-2">
                    <Button asChild size="lg" variant="soft" className="h-12 w-full text-base">
                      <Link prefetch={false} href={`/courses/${course.id}/chapters/${playChapter.id}`}>
                        <Play className="h-4 w-4 fill-current" />
                        {ctaLabel}
                        <ChevronRight className="h-4 w-4 rtl:rotate-180" />
                      </Link>
                    </Button>
                    {ctaHint && (
                      <p
                        {...langAttrs(playChapter.title)}
                        className="bidi-plaintext text-center text-xs text-muted-foreground"
                      >
                        {ctaHint}
                      </p>
                    )}
                  </div>
                ) : (
                  <Button asChild size="lg" variant="soft" className="h-12 w-full text-base">
                    <a href={ENROLL_CONTACT} target="_blank" rel="noopener noreferrer">
                      {t.course.enrollFor(price)}
                    </a>
                  </Button>
                )}

                {!hasAccess && playChapter && (
                  <p className="text-center text-xs text-muted-foreground">
                    {t.course.orWatchPreview}
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Description — server-rendered so search engines can read it. */}
        <section className="mt-10">
          <h2 className="mb-3 flex items-center gap-2 font-serif text-lg font-semibold text-foreground">
            <GraduationCap className="h-5 w-5 text-primary" />
            {t.course.aboutCourse}
          </h2>
          <div
            lang={detectLang(description)}
            className="bidi-plaintext prose prose-sm max-w-none whitespace-pre-line rounded-xl border border-border bg-paper p-5 text-foreground prose-headings:text-foreground prose-a:text-primary"
          >
            {description}
          </div>
        </section>

        {/* Curriculum */}
        <section className="mt-10">
          <h2 className="mb-4 flex items-center gap-2 font-serif text-lg font-semibold text-foreground">
            <BookOpen className="h-5 w-5 text-primary" />
            {t.course.courseContent}
          </h2>
          <div className="space-y-4">
            {course.lectures.map((lecture) => (
              <div key={lecture.id} className="overflow-hidden rounded-xl border border-border bg-card">
                <div {...langAttrs(lecture.title)} className="border-b border-border bg-paper px-4 py-3 font-medium text-foreground">
                  {lecture.title}
                </div>
                <ul className="divide-y divide-border">
                  {lecture.chapters.map((chapter) => {
                    const canView = chapter.isFree || hasAccess
                    const isDone = completedIds.has(chapter.id)
                    // The same lesson the big button opens, flagged here too —
                    // the syllabus is the other place students go looking.
                    const isNext = playChapter?.id === chapter.id
                    const content = (
                      <div
                        className={cn(
                          "flex items-center gap-3 px-4 py-3",
                          isNext && "bg-clay-tint",
                        )}
                      >
                        {isDone ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" />
                        ) : canView ? (
                          <Play
                            className={cn("h-4 w-4 shrink-0 text-primary", isNext && "fill-current")}
                          />
                        ) : (
                          <Lock className="h-4 w-4 shrink-0 text-muted-foreground" />
                        )}
                        <span
                          {...langAttrs(chapter.title)}
                          className={cn(
                            "flex-1 text-sm text-foreground",
                            isNext && "font-semibold",
                            isDone && !isNext && "text-muted-foreground",
                          )}
                        >
                          {chapter.title}
                        </span>
                        {isNext && (
                          <Badge variant="clay" className="shrink-0 text-[10px]">
                            {hasAccess
                              ? completedCount > 0
                                ? t.course.continueHere
                                : t.course.startHere
                              : t.course.freePreview}
                          </Badge>
                        )}
                        {chapter.isFree && !hasAccess && !isNext && (
                          <Badge variant="sage" className="text-[10px]">{t.common.free}</Badge>
                        )}
                        {canView && (
                          <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" />
                        )}
                      </div>
                    )
                    return (
                      <li key={chapter.id}>
                        {canView ? (
                          <Link prefetch={false}
                            href={`/courses/${course.id}/chapters/${chapter.id}`}
                            className="block transition-colors hover:bg-paper"
                          >
                            {content}
                          </Link>
                        ) : (
                          content
                        )}
                      </li>
                    )
                  })}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Instructors */}
        {course.teachers.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-4 flex items-center gap-2 font-serif text-lg font-semibold text-foreground">
              <GraduationCap className="h-5 w-5 text-primary" />
              {course.teachers.length === 1 ? t.course.yourInstructor : t.course.yourInstructors}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {course.teachers.map((teacher) => (
                <Link prefetch={false}
                  key={teacher.id}
                  href={`/masters/${teacher.id}`}
                  className="group flex items-center gap-4 rounded-xl border border-border bg-card p-4 transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full ring-2 ring-primary/20">
                    <Image
                      src={teacher.profileUrl || "/icons/default-avatar.png"}
                      alt={teacher.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                      unoptimized
                    />
                  </div>
                  <div>
                    <p {...langAttrs(teacher.name)} className="font-semibold text-foreground group-hover:text-primary">
                      {teacher.name}
                    </p>
                    {teacher.title && (
                      <p {...langAttrs(teacher.title)} className="text-sm text-muted-foreground">{teacher.title}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Mobile has no sticky sidebar, so the action rides along at the bottom. */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-card/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden">
        {hasAccess && playChapter ? (
          <Button asChild size="lg" variant="soft" className="h-12 w-full text-base">
            <Link prefetch={false} href={`/courses/${course.id}/chapters/${playChapter.id}`}>
              <Play className="h-4 w-4 fill-current" />
              {ctaLabel}
              <ChevronRight className="h-4 w-4 rtl:rotate-180" />
            </Link>
          </Button>
        ) : (
          <div className="flex items-center gap-3">
            <p className="shrink-0 font-serif text-lg font-semibold text-foreground">
              {isFreeCourse ? t.common.free : price}
            </p>
            <Button asChild size="lg" variant="soft" className="h-12 flex-1 text-base">
              <a href={ENROLL_CONTACT} target="_blank" rel="noopener noreferrer">
                {t.course.enrollNow}
              </a>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
