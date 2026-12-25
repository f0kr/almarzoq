import { Skeleton } from "@/components/ui/skeleton"

/* Placeholders for the journal's pages, each matching the layout it stands in
   for so nothing jumps when the content arrives. */

const range = (count: number) => Array.from({ length: count }, (_, i) => i)

/** Matches JournalArticleCard. */
export function ArticleGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {range(count).map((i) => (
        <div key={i} className="overflow-hidden rounded-2xl border border-beige bg-card">
          <Skeleton className="aspect-16/10 rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-5 w-4/5" />
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-2/3" />
            <div className="flex items-center gap-2 border-t border-beige pt-3">
              <Skeleton className="h-7 w-7 rounded-full" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

/** Matches /journal/authors. */
export function AuthorGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {range(count).map((i) => (
        <div
          key={i}
          className="flex flex-col items-center gap-3 rounded-2xl border border-beige bg-card px-5 pb-6 pt-8"
        >
          <Skeleton className="h-21 w-21 rounded-full" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-20 rounded-full" />
          <Skeleton className="h-3 w-full" />
        </div>
      ))}
    </div>
  )
}

/** A title over stacked panels: writing, my articles, author profile. */
export function JournalPanelsSkeleton() {
  return (
    <main aria-busy className="mx-auto max-w-4xl px-4 py-8 md:py-10">
      <Skeleton className="h-9 w-52" />
      <Skeleton className="mt-3 h-4 w-full max-w-md" />
      <div className="mt-8 space-y-4">
        {range(3).map((i) => (
          <Skeleton key={i} className="h-32 rounded-2xl" />
        ))}
      </div>
    </main>
  )
}
