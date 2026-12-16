"use client"

import { ConfirmModal } from "@/components/modals/ConfirmModal"
import { Button } from "@/components/ui/button"
import { useConfettiStore } from "@/hooks/use-confetti-store"
import axios from "axios"
import { Trash } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import toast from "react-hot-toast"
import { useI18n } from "@/components/providers/I18nProvider"

interface ActionsProps {
    disabled: boolean
    courseId: string
    isPublished: boolean
}

export const Actions = ({
    disabled,
    courseId,
    isPublished
}: ActionsProps) => {

    const router = useRouter()
    const { t } = useI18n()

    const confetti = useConfettiStore()

    const [isLoading, setIsLoading] = useState(false)

    const onClick = async ()=>{
        try{
            setIsLoading(true)

            if(isPublished){
                await axios.patch(`/api/courses/${courseId}/unpublish`)
                toast.success(t.teacher.courseUnpublished)
            }else{
                await axios.patch(`/api/courses/${courseId}/publish`)
                toast.success(t.teacher.coursePublished)
                confetti.onOpen()
            }

            router.refresh()

        }catch {
            toast.error(t.common.somethingWentWrong)
        }finally{
            setIsLoading(false)
        }
    }

    const onDelete = async ()=> {
        try{
            setIsLoading(true)

            await axios.delete(`/api/courses/${courseId}`)
            toast.success(t.teacher.courseDeleted)

            router.refresh()
            router.push(`/teacher/courses`)
        }catch(error){
            console.log(error)
            toast.error(t.common.somethingWentWrong)
        }finally{
            setIsLoading(false)
        }
    }


    return (
        <div className="flex items-center gap-x-2">
            <Button
                disabled={disabled || isLoading}
                onClick={onClick}
                variant="outline"
                size="sm"
            >
                {isPublished ? t.teacher.unpublish : t.teacher.publish}
            </Button>
            <ConfirmModal onConfirm={onDelete}>
            <Button
                size="sm"
                disabled={isLoading}
            >
                <Trash className="h-4 w-4" />
            </Button>
            </ConfirmModal>
        </div>
    )
}