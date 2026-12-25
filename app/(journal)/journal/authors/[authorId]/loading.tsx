import { ArticleGridSkeleton } from "@/components/journal/JournalSkeletons"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <main aria-busy className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <Skeleton className="mb-4 h-8 w-28 rounded-full" />
      <Skeleton className="h-72 rounded-[20px]" />
      <div className="mt-8">
        <ArticleGridSkeleton count={3} />
      </div>
    </main>
  )
}
