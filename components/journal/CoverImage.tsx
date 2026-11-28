import Image from "next/image"
import { cn } from "@/lib/utils"

interface CoverImageProps {
  src: string | null
  alt?: string
  /**
   * - "cover": fills a fixed frame (pass aspect classes in className) and crops
   *   the overflow, anchored to the top where a portrait's subject usually is.
   *   For grids, where every card must be the same height.
   * - "mounted": the picture at its own shape, never cropped, never padded with
   *   filler — set on a paper mount like a print in a gallery, and capped in
   *   height so a tall phone photo can't push the article off the screen.
   */
  fit: "cover" | "mounted"
  className?: string
  sizes: string
  priority?: boolean
  children?: React.ReactNode
}

/**
 * An article cover. Authors upload whatever they have — 16:9 screenshots,
 * phone portraits, square scans — so there is no one frame that suits them all.
 *
 * The previous approach contained the image in a fixed frame and filled the
 * leftover space with a blown-up, blurred copy of itself; on real covers that
 * read as muddy smears. Now a fixed frame only exists where a grid needs one
 * ("cover", cropped), and everywhere else the picture keeps its own shape
 * ("mounted"), so there is no leftover space to fill.
 */
export function CoverImage({
  src,
  alt = "",
  fit,
  className,
  sizes,
  priority,
  children,
}: CoverImageProps) {
  if (fit === "cover") {
    return (
      <div className={cn("relative w-full overflow-hidden bg-paper", className)}>
        {src && (
          <Image
            src={src}
            alt={alt}
            fill
            sizes={sizes}
            unoptimized
            priority={priority}
            className="object-cover object-top"
          />
        )}
        {children}
      </div>
    )
  }

  return (
    <div
      className={cn(
        "relative flex w-full justify-center rounded-2xl border border-beige bg-paper p-2.5 sm:p-4",
        className
      )}
    >
      {src && (
        // A plain <img>: the frame takes the picture's own proportions, which
        // next/image can only do with known dimensions. Covers are served
        // unoptimised anyway, so nothing is lost.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          fetchPriority={priority ? "high" : undefined}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="block h-auto max-h-[70vh] w-auto max-w-full rounded-lg shadow-sm ring-1 ring-ink/5"
        />
      )}
      {children}
    </div>
  )
}
