import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"
import { db } from "@/lib/db"
import { readCachedPng, writeCachedPng } from "@/lib/ogCache"
import { liveArticleWhere } from "@/lib/journal/published"
import { hasArabic } from "@/lib/lang"
import { bindRtlLine } from "@/lib/og"
import { measurerFor, wrapToWidth } from "@/lib/textMeasure"
import { imageSize } from "@/lib/imageSize"
import { htmlToPlainText } from "@/lib/journal/sanitize"
import { dictionaries } from "@/lib/i18n/dictionaries"

export const runtime = "nodejs"

/** Instagram / Facebook / TikTok stories are all 1080x1920. */
const WIDTH = 1080
const HEIGHT = 1920

/** Side margin; everything is centred in the 900px column between. */
const SIDE = 90
const COLUMN = WIDTH - SIDE * 2
/**
 * Story apps draw their own chrome over the edges — profile row and progress
 * bars at the top, the reply bar at the bottom — so content stays inside.
 */
const SAFE_TOP = 230
const SAFE_BOTTOM = 240
const GAP = 40
/** The cover never shrinks below this or grows past this, whatever its shape. */
const COVER_MIN_H = 360
const COVER_MAX_H = 860

// Atelier palette — globals.css can't be read from here, so the tokens are
// mirrored. Keep in sync with :root in app/globals.css.
const CREAM = "#faf5f0"
const INK = "#272727"
const GREY = "#4a4a4c"
const CLAY = "#9c6349"
const CLAY_TINT = "#f4ece6"

// Bump when the card's design changes.
const CACHE_VERSION = "v1"

/**
 * Keyed by everything the card draws rather than by updatedAt, so a new author
 * name or category label gets a new card, and a save that changes none of it
 * doesn't.
 */
function cacheKey(id: string, drawn: unknown) {
  const hash = createHash("sha256").update(JSON.stringify(drawn)).digest("hex").slice(0, 32)
  return `almarzoq:og-journal:${CACHE_VERSION}:${id}:${hash}`
}

const FONT_DIR = join(process.cwd(), "assets", "fonts")

// Read once per lambda instance rather than per request.
let fontsPromise: Promise<
  { name: string; data: Buffer; weight: 500 | 600 | 700; style: "normal" }[]
> | null = null

function loadFonts() {
  fontsPromise ??= Promise.all([
    readFile(join(FONT_DIR, "PlayfairDisplay-Bold.ttf")),
    readFile(join(FONT_DIR, "Inter-Medium.ttf")),
    readFile(join(FONT_DIR, "Inter-SemiBold.ttf")),
    readFile(join(FONT_DIR, "Alexandria-SemiBold.ttf")),
  ]).then(([playfair, interMedium, interSemiBold, arabicFont]) => [
    { name: "Playfair", data: playfair, weight: 700 as const, style: "normal" as const },
    { name: "Inter", data: interMedium, weight: 500 as const, style: "normal" as const },
    { name: "Inter", data: interSemiBold, weight: 600 as const, style: "normal" as const },
    // Must stay a distinct family name — see the chapter card route for why.
    { name: "Arabic", data: arabicFont, weight: 600 as const, style: "normal" as const },
  ])

  return fontsPromise
}

/** The formats satori can decode. Anything else makes the whole render throw. */
const DECODABLE = { png: "image/png", jpeg: "image/jpeg", gif: "image/gif" } as const

/**
 * Turn image bytes into something satori can draw, or null.
 *
 * The format is read from the bytes, never trusted from a Content-Type
 * header. That is the bug this guards against: on a Vercel preview, a request
 * for /logo-symbol.png is redirected to Vercel's login page and comes back as
 * `200 text/html`, and handing that to satori as an "image" crashed every
 * card with "failed to pipe response … is not iterable". An image satori
 * can't decode (WebP, AVIF, an error page) is simply left off the card.
 */
function toDrawable(body: Buffer) {
  const size = imageSize(body)
  if (!size || !(size.format in DECODABLE)) return null
  const type = DECODABLE[size.format as keyof typeof DECODABLE]
  return { src: `data:${type};base64,${body.toString("base64")}`, size }
}

/** Remote images (cover, avatar): a failed fetch just leaves them off. */
async function fetchImage(url: string) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) })
    if (!res.ok) return null
    return toDrawable(Buffer.from(await res.arrayBuffer()))
  } catch {
    return null
  }
}

// The logo ships with the app, so it's read from disk rather than fetched
// from the deployment's own URL (which preview protection puts behind a login).
let logoPromise: Promise<ReturnType<typeof toDrawable>> | null = null
function loadLogo() {
  logoPromise ??= readFile(join(process.cwd(), "public", "logo-symbol.png"))
    .then(toDrawable)
    .catch(() => null)
  return logoPromise
}

type Family = "Arabic" | "Playfair" | "Inter"
type Weight = 500 | 600 | 700

/** Text widths for every face the card uses, measured with HarfBuzz. */
async function loadMeasure() {
  const [playfair, interMedium, interSemiBold, arabic] = await Promise.all([
    measurerFor("PlayfairDisplay-Bold.ttf"),
    measurerFor("Inter-Medium.ttf"),
    measurerFor("Inter-SemiBold.ttf"),
    measurerFor("Alexandria-SemiBold.ttf"),
  ])
  return (text: string, family: Family, weight: Weight, size: number) =>
    (family === "Arabic"
      ? arabic
      : family === "Playfair"
        ? playfair
        : weight === 500
          ? interMedium
          : interSemiBold)(text, size)
}
type Measure = Awaited<ReturnType<typeof loadMeasure>>

/**
 * Lines for a block of text at the largest size that fits in `maxLines`,
 * broken against the real width of the column. Nothing is ever cut: if no
 * size fits, the smallest one is used with as many lines as it takes.
 */
function fitText(
  measure: Measure,
  text: string,
  family: Family,
  weight: Weight,
  sizes: number[],
  maxLines: number
) {
  let lines: string[] = []
  for (const size of sizes) {
    lines = wrapToWidth(text, COLUMN, (line) => measure(line, family, weight, size))
    if (lines.length <= maxLines) return { size, lines }
  }
  return { size: sizes[sizes.length - 1], lines }
}

/**
 * The card's description: whole sentences from the start of the article, so
 * it never stops mid-thought the way the stored 180-character excerpt does.
 * Falls back to the excerpt only when the very first sentence is too long.
 */
function storyDescription(contentHtml: string, excerpt: string | null) {
  const text = htmlToPlainText(contentHtml)
  const sentences = text.match(/[^.!?؟…]+[.!?؟…]+["»”)]*\s*/g) ?? []
  let out = ""
  for (const sentence of sentences) {
    if ((out + sentence).trim().length > 240) break
    out += sentence
    if (out.trim().length >= 110) break
  }
  return out.trim() || excerpt?.trim() || ""
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params

  const article = await db.article.findFirst({
    where: {
      slug: decodeURIComponent(slug),
      ...liveArticleWhere(),
    },
    select: {
      id: true,
      title: true,
      excerpt: true,
      contentHtml: true,
      coverUrl: true,
      updatedAt: true,
      readingMinutes: true,
      category: { select: { name: true, nameAr: true } },
      author: { select: { displayName: true, avatarUrl: true } },
    },
  })

  // Unpublished articles have no shareable card — the same rule the page uses.
  if (!article) return new Response("Not found", { status: 404 })

  // `v` pins the URL to updatedAt, so a hit carrying one can be cached hard —
  // any edit mints a different URL.
  const versioned =
    new URL(request.url).searchParams.get("v") === article.updatedAt.getTime().toString(36)

  const pngResponse = (png: Buffer, cache: "hit" | "miss") =>
    new Response(new Uint8Array(png), {
      headers: {
        "content-type": "image/png",
        "cache-control": versioned
          ? "public, max-age=31536000, immutable"
          : "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
        "x-og-cache": cache,
      },
    })

  const { id, updatedAt: _updatedAt, ...drawn } = article
  const key = cacheKey(id, drawn)
  const cached = await readCachedPng(key)
  if (cached) return pngResponse(cached, "hit")

  const [fonts, measure, logo, cover, avatar] = await Promise.all([
    loadFonts(),
    loadMeasure(),
    loadLogo(),
    article.coverUrl ? fetchImage(article.coverUrl) : null,
    article.author.avatarUrl ? fetchImage(article.author.avatarUrl) : null,
  ])

  // The card speaks the article's language, not the viewer's: it is cached
  // per article version and shared onwards to people in any locale.
  const arabic = hasArabic(article.title)
  const t = dictionaries[arabic ? "ar" : "en"]
  const fontFor = (text: string, latin: "Playfair" | "Inter"): Family =>
    hasArabic(text) ? "Arabic" : latin

  /**
   * One run of text in a box exactly as wide as the text really is. satori
   * over-measures Arabic and draws it from the box's left edge, so without
   * this nothing that contains Arabic can be centred (see lib/textMeasure.ts).
   */
  const run = (
    text: string,
    family: Family,
    weight: Weight,
    size: number,
    style: Record<string, string | number> = {}
  ) => {
    const tracking = typeof style.letterSpacing === "number" ? style.letterSpacing : 0
    const width = Math.ceil(measure(text, family, weight, size) + tracking * [...text].length) + 2
    return (
      <div
        style={{
          display: "flex",
          flexShrink: 0,
          width,
          whiteSpace: "nowrap",
          fontFamily: family,
          fontWeight: weight,
          fontSize: size,
          ...style,
        }}
      >
        {bindRtlLine(text)}
      </div>
    )
  }

  // ---- Text first: it is never cut, so the cover gets whatever room is left.
  const titleText = article.title.trim()
  const titleFamily = fontFor(titleText, "Playfair")
  const title = fitText(measure, titleText, titleFamily, 700, [88, 80, 72, 64, 58, 52, 46], 3)
  const TITLE_LH = 1.38

  const descriptionText = storyDescription(article.contentHtml, article.excerpt)
  const descFamily = fontFor(descriptionText, "Inter")
  const descWeight: Weight = descFamily === "Arabic" ? 600 : 500
  const description = descriptionText
    ? fitText(measure, descriptionText, descFamily, descWeight, [38, 35, 32, 30, 28], 5)
    : null
  const DESC_LH = 1.6

  const categoryLabel = article.category
    ? arabic
      ? article.category.nameAr || article.category.name
      : article.category.name
    : null
  const minutes = article.readingMinutes
    ? arabic
      ? `قراءة ${t.journal.minutes(article.readingMinutes)}`
      : t.teacher.minRead(article.readingMinutes)
    : null

  const textHeight =
    (categoryLabel ? 64 + GAP : 0) +
    title.lines.length * title.size * TITLE_LH +
    GAP + 4 + GAP + // divider
    (description ? description.lines.length * description.size * DESC_LH + GAP : 0) +
    96 // author row

  const coverRoom = Math.max(
    COVER_MIN_H,
    Math.min(COVER_MAX_H, HEIGHT - SAFE_TOP - SAFE_BOTTOM - textHeight - GAP * 2)
  )

  // The cover at its own proportions, as large as fits — never cropped. A
  // cover whose size can't be read gets a contained fixed frame instead.
  const coverBox = cover
    ? cover.size
      ? (() => {
          const scale = Math.min(COLUMN / cover.size.width, coverRoom / cover.size.height)
          return {
            width: Math.round(cover.size.width * scale),
            height: Math.round(cover.size.height * scale),
          }
        })()
      : { width: COLUMN, height: Math.min(coverRoom, 600) }
    : null

  const authorText = article.author.displayName.trim()
  const initial = article.author.displayName.trim().charAt(0) || "؟"
  const wordmark = arabic ? t.journal.brand : "ALMRZOQ JOURNAL"

  const image = new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          width: WIDTH,
          height: HEIGHT,
          // Two stops only — satori flattens multi-stop gradients.
          backgroundImage: `linear-gradient(180deg, ${CLAY_TINT} 0%, ${CREAM} 55%)`,
        }}
      >
        {/* Masthead */}
        <div
          style={{
            position: "absolute",
            top: 118,
            left: 0,
            width: WIDTH,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: 16,
          }}
        >
          {logo ? <img src={logo.src} width={48} height={48} /> : null}
          {run(wordmark, arabic ? "Arabic" : "Inter", 600, arabic ? 30 : 24, {
            color: CLAY,
            letterSpacing: arabic ? 0 : 4,
          })}
        </div>

        {/* Everything else: one centred column, spread evenly between the
            story apps' top and bottom chrome. */}
        <div
          style={{
            position: "absolute",
            top: SAFE_TOP,
            left: SIDE,
            width: COLUMN,
            height: HEIGHT - SAFE_TOP - SAFE_BOTTOM,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: GAP,
          }}
        >
          {cover && coverBox ? (
            <div
              style={{
                display: "flex",
                flexShrink: 0,
                width: coverBox.width,
                height: coverBox.height,
                borderRadius: 28,
                overflow: "hidden",
                boxShadow: "0 16px 36px rgba(39,39,39,0.13)",
                border: `1px solid rgba(39,39,39,0.06)`,
                background: CREAM,
              }}
            >
              <img
                src={cover.src}
                width={coverBox.width}
                height={coverBox.height}
                style={{ objectFit: cover.size ? "fill" : "contain" }}
              />
            </div>
          ) : null}

          {categoryLabel ? (
            <div
              style={{
                display: "flex",
                flexShrink: 0,
                padding: "10px 30px",
                borderRadius: 999,
                background: CLAY,
              }}
            >
              {run(categoryLabel, fontFor(categoryLabel, "Inter"), 600, 28, { color: CREAM })}
            </div>
          ) : null}

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              flexShrink: 0,
            }}
          >
            {title.lines.map((line, i) => (
              <div key={i} style={{ display: "flex" }}>
                {run(line, titleFamily, 700, title.size, { lineHeight: TITLE_LH, color: INK })}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", width: 72, height: 4, borderRadius: 4, background: CLAY }} />

          {description ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                flexShrink: 0,
              }}
            >
              {description.lines.map((line, i) => (
                <div key={i} style={{ display: "flex" }}>
                  {run(line, descFamily, descWeight, description.size, {
                    lineHeight: DESC_LH,
                    color: GREY,
                  })}
                </div>
              ))}
            </div>
          ) : null}

          {/* Byline. For an Arabic card the avatar is last in DOM order so it
              sits on the right, where an Arabic reader starts. */}
          <div
            style={{
              display: "flex",
              flexDirection: arabic ? "row" : "row-reverse",
              alignItems: "center",
              gap: 22,
            }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: arabic ? "flex-end" : "flex-start",
                gap: 4,
              }}
            >
              {run(authorText, fontFor(authorText, "Inter"), 600, 34, { color: INK })}
              {minutes ? (
                // One measured box per word: satori drops the hard space
                // between a digit and an Arabic word ("3دقائق").
                <div style={{ display: "flex", flexDirection: arabic ? "row-reverse" : "row", gap: 9 }}>
                  {minutes.split(" ").map((word, i) => (
                    <div key={i} style={{ display: "flex" }}>
                      {run(word, fontFor(word, "Inter"), arabic ? 600 : 500, 25, { color: GREY })}
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                width: 92,
                height: 92,
                borderRadius: 999,
                overflow: "hidden",
                background: CLAY_TINT,
                border: `3px solid ${CREAM}`,
                boxShadow: "0 6px 16px rgba(39,39,39,0.12)",
              }}
            >
              {avatar ? (
                <img src={avatar.src} width={92} height={92} style={{ objectFit: "cover" }} />
              ) : (
                <div
                  style={{
                    display: "flex",
                    fontFamily: fontFor(initial, "Inter"),
                    fontWeight: 600,
                    fontSize: 42,
                    color: CLAY,
                  }}
                >
                  {initial}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    ),
    { width: WIDTH, height: HEIGHT, fonts }
  )

  const png = Buffer.from(await image.arrayBuffer())
  // A cover or avatar that failed to load this once must not be left off the
  // card for a month, so only complete cards are kept.
  const complete = (!article.coverUrl || cover) && (!article.author.avatarUrl || avatar)
  if (complete) await writeCachedPng(key, `og-journal-${id}`, png)

  return pngResponse(png, "miss")
}
