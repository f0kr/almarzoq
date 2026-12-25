import { AuthorGridSkeleton } from "@/components/journal/JournalSkeletons"
import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <main aria-busy className="mx-auto max-w-5xl px-4 py-8 md:py-10">
      <Skeleton className="mb-6 h-8 w-28 rounded-full" />
      <Skeleton className="h-4 w-24" />
      <Skeleton className="mt-3 h-9 w-64" />
      <Skeleton className="mt-3 h-4 w-full max-w-xl" />
      <div className="mt-8">
        <AuthorGridSkeleton />
      </div>
    </main>
  )
}
