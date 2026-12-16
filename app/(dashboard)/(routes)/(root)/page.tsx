import { db } from "@/lib/db";
import Categories from "./_components/Categories";
import { getCourses } from "@/actions/getCourses";
import { auth } from "@/lib/auth";
import { CoursesList } from "@/components/CoursesList";
import { SearchInput } from "@/components/SearchInput";
import { Hero } from "@/components/Hero";
import { Suspense } from "react";
import { getI18n } from "@/lib/i18n/server";
import { HeroPaths } from "@/components/HeroPaths";

interface SearchPageProps {
  searchParams: Promise<{
    title: string
    categoryId: string
  }>
}

export default async function SearchPage({
  searchParams
}: SearchPageProps) {

  const {userId} = await auth()
  const sp = await searchParams
  const { t } = await getI18n()

    const categories = await db.category.findMany({
        orderBy: {
            name: "asc"
        }
    })

    const courses = await getCourses({
      userId,
      ...sp
    })
    return (
      <>
      {!userId ? (
        <Hero />
      ) : (
        <div className="px-6 pt-8 pb-2">
          <h1 className="font-serif font-semibold text-2xl md:text-3xl mb-1">
            {t.home.welcomeTitleA}<em className="text-primary">{t.home.welcomeTitleArt}</em>{t.home.welcomeTitleB}
          </h1>
          <p className="text-sm text-grey">
            {t.home.welcomeLede}
          </p>
          <HeroPaths className="mt-6" />
        </div>
      )}
      <div className="px-6 pt-6 md:hidden md:mb-0 block">
        <Suspense fallback={<div>{t.common.loading}</div>}>
          <SearchInput />
        </Suspense>
      </div>
       <div id="courses" className="p-6 space-y-4">
        <Categories
        items={categories}
        />
        <CoursesList items={courses}/>
       </div>
      </>
    );
}