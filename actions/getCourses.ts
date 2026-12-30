import { db } from "@/lib/db";
import { getPublishedCourses } from "@/lib/catalog";
import { Category, Course } from "@prisma/client";
import Fuse from "fuse.js";
import { getProgress } from "./getProgress";

type CourseWithProgressWithCategory = Course & {
    category: Category | null
    chapters: {id : string}[]
    progress: number | null
    teachers: { id: string, name: string, profileUrl: string | null }[]
}

type GetCourses = {
    userId?: string | null
    title?: string
    categoryId?: string
    free?: Boolean
}

export async function getCourses({
 userId,
 title,
 categoryId,
 free
}: GetCourses): Promise<CourseWithProgressWithCategory[]>{
try{
const [published, purchases] = await Promise.all([
    getPublishedCourses(),
    userId
        ? db.purchase.findMany({ where: { userId }, select: { courseId: true } })
        : [],
])
const purchasedIds = new Set(purchases.map((purchase) => purchase.courseId))

const allCourses = published.filter(
    (course) =>
        (!categoryId || course.categoryId === categoryId) &&
        (!free || course.price === 0)
)

    // Fuzzy search over course titles AND teacher names: typo-tolerant,
    // case-insensitive, and script-agnostic (works for Arabic and Latin
    // alike — Prisma's `contains` was case-sensitive, which silently broke
    // Latin-script queries). Results come back ranked by relevance.
    const courses = title?.trim()
        ? new Fuse(allCourses, {
              keys: [
                  { name: "title", weight: 2 },
                  { name: "teachers.name", weight: 1 },
              ],
              threshold: 0.35,
              ignoreLocation: true,
          })
              .search(title.trim())
              .map((result) => result.item)
        : allCourses

    const coursesWithProgress: CourseWithProgressWithCategory[] = await Promise.all(
       courses.map(async course => {
        if(!purchasedIds.has(course.id)){
            return{
                ...course,
                progress: null
            }
        }

        const progressPercentage = await getProgress(course.id , userId || "" )


        return{
            ...course,
            progress: progressPercentage
        }
       }) 
    )

    return coursesWithProgress

}catch (error){
    console.log("GET_COURSES", error)
    return []
}
}
