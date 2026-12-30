import Image from "next/image"
import Link from "next/link"
import { BookOpen, GraduationCap, type LucideIcon } from "lucide-react"

import { getI18n } from "@/lib/i18n/server"
import { cn } from "@/lib/utils"

/**
 * Background photos for the two panels. Until real ones exist each panel
 * draws a sepia placeholder in CSS (a sketch-hatched surface for the journal,
 * a drafting grid for the courses). To switch to photos, put the files in
 * public/hero/ and set the paths here — the sepia wash on top keeps any photo
 * on-palette and the text readable.
 */
const PANEL_IMAGES: Record<"journal" | "courses", string | null> = {
  journal: "/hero/vitruvian-man.jpg", // Leonardo, Vitruvian Man — ink and notebook script
  courses: "/hero/libyan-sibyl.jpg", // Michelangelo, studies for the Libyan Sibyl — red chalk
}

/** Which part of each photo stays in view when the panel is wider than the
 *  photo: both are portrait sheets with the head near the top. The files are
 *  cropped inside the scanned sheet's edge, so no border shows at the seam. */
const PANEL_FOCUS: Record<"journal" | "courses", string> = {
  journal: "object-[50%_28%]",
  courses: "object-[50%_4%]",
}

type PanelProps = {
  /** Which side the seam is on, in reading order: the first panel ends at it. */
  seam: "end" | "start"
  kind: "journal" | "courses"
  href: string
  icon: LucideIcon
  title: string
  description: string
  cta: string
  arrow: string
}

/**
 * The two doors under the hero headline: the journal and the course catalogue,
 * side by side in one card with a disc marking the seam. Shown to every
 * visitor, signed in or not — it replaces the hero's lede and button row.
 */
export async function HeroPaths({ className }: { className?: string }) {
  const { t } = await getI18n()
  const h = t.home

  return (
    <div
      className={cn(
        "relative mx-auto grid w-full max-w-3xl grid-cols-2 overflow-hidden rounded-[22px]",
        "shadow-xl shadow-clay/25",
        className
      )}
    >
      <Panel
        seam="end"
        kind="journal"
        href="/journal"
        icon={BookOpen}
        title={h.pathJournalTitle}
        description={h.pathJournalBody}
        cta={h.pathJournalCta}
        arrow={t.common.arrow}
      />
      <Panel
        seam="start"
        kind="courses"
        href="#courses"
        icon={GraduationCap}
        title={h.pathCoursesTitle}
        description={h.pathCoursesBody}
        cta={h.pathCoursesCta}
        arrow={t.common.arrow}
      />

      {/* The seam: a hairline with a cream disc on it. Physical centring is
          correct in both directions — the seam is the middle either way. */}
      <span aria-hidden className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-cream/45" />
      <span
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-7 w-7 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cream/90 shadow-md sm:h-11 sm:w-11"
      />
    </div>
  )
}

function Panel({ seam, kind, href, icon: Icon, title, description, cta, arrow }: PanelProps) {
  const image = PANEL_IMAGES[kind]

  return (
    <Link prefetch={false}
      href={href}
      className={cn(
        "group relative isolate flex min-h-[13.5rem] flex-col items-center justify-center gap-2 overflow-hidden py-6 text-center text-cream outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-cream/70 sm:min-h-[17rem] sm:gap-3",
        // Extra room on the seam side so the disc never touches the title.
        seam === "end" ? "ps-3 pe-5 sm:ps-6 sm:pe-9" : "ps-5 pe-3 sm:ps-9 sm:pe-6"
      )}
    >
      {/* Background: photo when provided, sepia placeholder otherwise. Scales a
          touch on hover so the panel reads as a door, not a banner. */}
      <div className="absolute inset-0 -z-10 transition-transform duration-500 ease-out group-hover:scale-[1.04]">
        {image ? (
          <Image src={image} alt="" fill sizes="(max-width:768px) 50vw, 384px" className={cn("object-cover", PANEL_FOCUS[kind])} />
        ) : (
          <div className={cn("h-full w-full", kind === "journal" ? "hero-panel-journal" : "hero-panel-courses")} />
        )}
      </div>
      {/* Sepia wash: keeps any photo on-palette and the cream text legible. */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ink/25 via-clay/35 to-ink/55" />

      <Icon className="h-8 w-8 stroke-[1.5] sm:h-10 sm:w-10" aria-hidden />
      <h2 className="font-serif text-[17px] font-semibold leading-snug drop-shadow-sm sm:text-2xl">
        {title}
      </h2>
      <p className="max-w-[16rem] text-[11px] leading-relaxed text-cream/85 sm:text-sm">
        {description}
      </p>
      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-cream/80 px-3.5 py-1.5 text-[11px] font-semibold transition-colors group-hover:bg-cream group-hover:text-clay sm:mt-3 sm:px-5 sm:py-2 sm:text-sm">
        {cta}
        <span aria-hidden>{arrow}</span>
      </span>
    </Link>
  )
}
