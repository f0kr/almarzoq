"use client"

import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Chapter, Course, Lecture, Purchase, UserProgress } from "@prisma/client"
import { ListVideo, Menu } from "lucide-react"
import CourseSidebar from "./CourseSidebar"
import { useState } from "react"
import { useI18n } from "@/components/providers/I18nProvider"

interface CourseMobileSidebarProps {
  course: Course & {
    lectures: (Lecture & {
      chapters: (Chapter & {
        userProgress: UserProgress[];
      })[];
    })[];
  };
    purchase: Purchase | null
    progressCount: number
}

export default function CourseMobileSidebar({
    course,
    progressCount,
    purchase
}: CourseMobileSidebarProps){

    const [open, setOpen] = useState(false)
    const { t, dir } = useI18n()

    return(
   <Sheet open={open} onOpenChange={setOpen}>
    <SheetTrigger className="md:hidden px-3 py-2 hover:opacity-85 transition flex items-center me-2 gap-2 bg-gradient-to-br to-muted from-muted rounded-lg hover:bg-primary/30">
        <ListVideo className="h-5 w-5 text-primary" />
        <span className="font-medium text-primary">{t.player.chapters}</span>
    </SheetTrigger>
    <SheetContent side={dir === "rtl" ? "right" : "left"} className="p-0 bg-white w-72">
        <CourseSidebar
        course={course}
        progressCount={progressCount}
        purchase={purchase}
        onChapterClick={() => setOpen(false)}
        />
    </SheetContent>
   </Sheet>
   )
}