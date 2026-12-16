import { Button } from "@/components/ui/button"
import Link from "next/link"
import { columns } from "./_components/Columns"
import { DataTable } from "./_components/DataTable"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { db } from "@/lib/db"
import { getI18n } from "@/lib/i18n/server"

const CoursesPage = async () => {

    const {userId} = await auth()
    const { t } = await getI18n()

    if(!userId) return redirect("/")

    const courses = await db.course.findMany({
        where: {
            userId
        },
        orderBy: {
            createdAt: "desc"
        }
    })

    return(
        <div className="p-6">
            <h1 className="text-2xl md:text-[28px] font-semibold">{t.nav.courses}</h1>
            <DataTable columns={columns} data={courses} />
        </div>
    )
}

export default CoursesPage