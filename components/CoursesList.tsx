import { Category, Course } from "@prisma/client"
import { CourseCard } from "./CourseCard"
import { auth } from "@/lib/auth"
import { SignInButton } from "@/components/auth/SignInButton"
import { EmptyState } from "./EmptyState"
import Reveal from "./Reveal"
import { getI18n } from "@/lib/i18n/server"

type CourseWithProgressWithCategory = Course & {
    category: Category | null
    chapters: {id: string}[]
    progress: number | null
    teachers?: {id: string, name: string, profileUrl?: string | null}[]
}

interface CoursesListProps {
    items: CourseWithProgressWithCategory[]
}

export async function CoursesList({ 
items
}: CoursesListProps){

    const {userId} = await auth()
    const { t } = await getI18n()

    return(
      <div>
        <div className="grid sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-4 gap-4">
            {items.map((item, index)=> (
                <Reveal key={item.id} delay={(index % 4) * 70} className="h-full">
                <CourseCard
                id={item.id}
                title={item.title}
                imageUrl={item.imageUrl!}
                chaptersLength={item.chapters.length}
                price={item.price!}
                progress={item.progress}
                category={item?.category?.name || t.common.uncategorized}
                masters={(item.teachers ?? []).filter((t)=> t.name).map((t)=> ({ name: t.name, profileUrl: t.profileUrl }))}
                />
                </Reveal>
            ))}
        </div>
        {items.length === 0 && userId && (
            <EmptyState
                className="mt-10"
                title={t.home.noCoursesTitle}
                description={t.home.noCoursesBody}
            />
        )}
        {items.length === 0 && !userId && (
            <EmptyState
                className="mt-10"
                title={t.home.signInToTrackTitle}
                description={t.home.signInToTrackBody}
                action={
                    <SignInButton mode="modal">
                        <button className="rounded-full bg-card px-6 py-2.5 text-sm font-semibold text-clay border border-clay transition hover:bg-paper">
                            {t.common.signIn}
                        </button>
                    </SignInButton>
                }
            />
        )}
       </div>
    )
    
}
