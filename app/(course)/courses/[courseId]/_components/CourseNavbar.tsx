import NavBarRoutes from "@/components/NavBarRoutes";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { getI18n } from "@/lib/i18n/server";

export default async function CourseNavbar(){
  const { t } = await getI18n()
  return(
    <div className="p-4 border-b border-sidebar-border h-full flex items-center gap-3 bg-sidebar shadow-sm">
        <Link prefetch={false}
          href="/"
          className="flex items-center gap-2 text-grey hover:text-primary transition"
        >
          <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" />
          <span className="text-sm font-medium">{t.common.back}</span>
        </Link>
        <NavBarRoutes/>
    </div>
  )
}
