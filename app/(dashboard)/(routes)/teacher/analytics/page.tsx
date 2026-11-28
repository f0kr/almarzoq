import { getAnalytics } from "@/actions/getAnalytics"
import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import DataCard from "./_components/DataCard"
import { Chart } from "./_components/Chart"
import { getI18n } from "@/lib/i18n/server"


export default async function AnalyticsPage() {
    const {userId} = await auth()
    const { t } = await getI18n()

    if(!userId) {
        return redirect("/")
    }

    const {
        data,
        totalRevenue,
        totalSales
    } = await getAnalytics(userId)

    return(
        <div className="p-6">
            <h1 className="text-2xl md:text-[28px] font-semibold mb-5">{t.nav.analytics}</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <DataCard
                label={t.teacher.totalSales}
                value={totalSales}
                />
                <DataCard
                label={t.teacher.totalRevenue}
                value={totalRevenue}
                shouldFormat
                />

            </div>
            <Chart
            data={data}
            />
        </div>
    )
}