"use client"

import { Button } from "@/components/ui/button"
import { useConfettiStore } from "@/hooks/use-confetti-store"
import axios from "axios"
import { CheckCircle, XCircle } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import toast from "react-hot-toast"
import { useI18n } from "@/components/providers/I18nProvider"

interface CourseProgressButtonProps {
    chapterId: string
    lectureId: string
    courseId: string
    nextChapterId?: string
    isCompleted?: boolean
}

export const CourseProgressButton = (
{
    chapterId,
    courseId,
    lectureId,
    nextChapterId,
    isCompleted
}: CourseProgressButtonProps
)=> {

    const router = useRouter()
    const confetti = useConfettiStore()
    const [isLoading, setIsLoading] = useState(false)
    const { t } = useI18n()

    const onClick = async ()=> {
        try{
            setIsLoading(true)
            await axios.put(`/api/courses/${courseId}/lectures/${lectureId}/chapters/${chapterId}/progress`, {
                isCompleted: !isCompleted
            })

            if(!isCompleted && !nextChapterId) {
                confetti.onOpen()
            }

            if(!isCompleted && nextChapterId) {
                router.push(`/courses/${courseId}/chapters/${nextChapterId}`)
            }

            toast.success(t.player.progressUpdated)
            router.refresh()

        } catch {
            toast.error(t.common.somethingWentWrong)
        }finally {
            setIsLoading(false)
        }
    }
    const Icon = isCompleted ? XCircle : CheckCircle

    return(
        <Button
        onClick={onClick}
        disabled={isLoading}
        type="button"
        variant={isCompleted ? "outline" : "default"}
        className="w-full md:w-auto"

        >
            {isCompleted ? t.player.setUncompleted : t.player.setCompleted}
        </Button>
    )
}