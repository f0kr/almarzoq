import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <main aria-busy className="mx-auto max-w-3xl px-6 py-8 sm:px-10 md:py-12">
      <div className="mb-6 flex items-center justify-between gap-3">
        <Skeleton className="h-8 w-28 rounded-full" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>
      <Skeleton className="h-9 w-full" />
      <Skeleton className="mt-3 h-9 w-2/3" />
      <div className="mt-5 flex items-center gap-3 border-y border-beige py-4">
        <Skeleton className="h-11 w-11 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      <Skeleton className="mt-8 aspect-16/10 rounded-2xl" />
      <div className="mt-10 space-y-4">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-11/12" />
        <Skeleton className="h-4 w-3/5" />
      </div>
    </main>
  )
}
