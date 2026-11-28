import { readFile } from "node:fs/promises"
import { join } from "node:path"

/**
 * True rendered width of a line of text, measured with HarfBuzz.
 *
 * satori (behind next/og) measures Arabic as if its letters were unjoined,
 * then draws them joined — which is narrower. Every Arabic line's box ends up
 * wider than its text, and the text is drawn from the box's left edge, so
 * nothing can be centred or right-aligned reliably. Shaping each line with
 * HarfBuzz (the engine Chrome and Android use) gives the real width; the card
 * then sizes each line's box to it, and the drawn glyphs fill the box exactly.
 *
 * Server-only: reads font files and loads HarfBuzz's WebAssembly build.
 */

const FONT_DIR = join(process.cwd(), "assets", "fonts")

export type FontFile =
  | "PlayfairDisplay-Bold.ttf"
  | "Inter-Medium.ttf"
  | "Inter-SemiBold.ttf"
  | "IBMPlexSansArabic-SemiBold.ttf"

type Shaper = (text: string, fontSize: number) => number

const shapers = new Map<FontFile, Promise<Shaper>>()

/** A width function for one font file, created once per server instance. */
export function measurerFor(file: FontFile): Promise<Shaper> {
  let shaper = shapers.get(file)
  if (!shaper) {
    shaper = (async () => {
      const hb = await import("harfbuzzjs")
      const data = await readFile(join(FONT_DIR, file))
      const face = new hb.Face(new hb.Blob(data), 0)
      // A new font's scale is the face's units-per-em, so advances come back
      // in font units and scale linearly to any pixel size.
      const font = new hb.Font(face)
      const upem = face.upem

      return (text: string, fontSize: number) => {
        const buffer = new hb.Buffer()
        // Hard spaces, as satori receives them, so the advance matches.
        buffer.addText(text.replace(/ /g, " "))
        buffer.guessSegmentProperties()
        hb.shape(font, buffer)
        const advance = buffer
          .getGlyphPositions()
          .reduce((sum, position) => sum + position.xAdvance, 0)
        return (advance * fontSize) / upem
      }
    })()
    shapers.set(file, shaper)
  }
  return shaper
}

/**
 * Greedy word wrap against a real width. Nothing is dropped: a single word
 * wider than the column gets a line of its own and simply runs long.
 */
export function wrapToWidth(
  text: string,
  maxWidth: number,
  measure: (line: string) => number
): string[] {
  const lines: string[] = []
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const current = lines[lines.length - 1]
    if (current && measure(`${current} ${word}`) <= maxWidth) {
      lines[lines.length - 1] = `${current} ${word}`
    } else {
      lines.push(word)
    }
  }
  return lines.length ? lines : [text]
}
