import { ArticleGridSkeleton } from "@/components/journal/JournalSkeletons"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <main aria-busy className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <Skeleton className="h-[260px] rounded-[22px] sm:h-[340px]" />
      <div className="mt-5 flex justify-end gap-2">
        <Skeleton className="h-9 w-36 rounded-full" />
        <Skeleton className="h-9 w-36 rounded-full" />
      </div>
      <Skeleton className="mt-8 h-24 rounded-2xl" />
      <div className="mt-10">
        <ArticleGridSkeleton />
      </div>
    </main>
  )
}
