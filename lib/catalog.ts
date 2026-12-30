import { revalidateTag, unstable_cache } from "next/cache"
import { db } from "@/lib/db"

/**
 * The published catalogue, shared by every visitor of the home page and the
 * mobile app's home feed. Nothing in here may depend on who is asking.
 *
 * Teacher edits call revalidateCatalog(), so they show at once; the five
 * minutes only cover changes made outside the app's own API routes.
 */
const CATALOG_TAG = "catalog"
const CACHE = { tags: [CATALOG_TAG], revalidate: 300 }

export function revalidateCatalog() {
  revalidateTag(CATALOG_TAG, { expire: 0 })
}

const loadCourses = unstable_cache(
  () =>
    db.course.findMany({
      where: { isPublished: true },
      include: {
        category: true,
        chapters: { where: { isPublished: true }, select: { id: true } },
        teachers: { select: { id: true, name: true, profileUrl: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
  ["catalog-courses"],
  CACHE
)

const loadCategories = unstable_cache(
  () => db.category.findMany({ orderBy: { name: "asc" } }),
  ["catalog-categories"],
  CACHE
)

/** The cache stores JSON, so dates come back as strings on a hit. */
const withDates = <T extends { createdAt: Date; updatedAt: Date }>(row: T): T => ({
  ...row,
  createdAt: new Date(row.createdAt),
  updatedAt: new Date(row.updatedAt),
})

export async function getPublishedCourses() {
  const courses = await loadCourses()
  return courses.map((course) => ({
    ...withDates(course),
    category: course.category && withDates(course.category),
  }))
}

export async function getCategories() {
  return (await loadCategories()).map(withDates)
}
