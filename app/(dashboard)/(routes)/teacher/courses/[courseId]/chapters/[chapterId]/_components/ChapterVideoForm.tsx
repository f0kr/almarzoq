"use client"

import * as z from 'zod'
import axios from 'axios'
import { Button } from '@/components/ui/button'
import { ImageIcon, Pencil, PlusCircle, VideoIcon } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { Chapter, Course, MuxData } from '@prisma/client'
import MuxPlayer from "@mux/mux-player-react"
import FileUpload from '@/components/FileUpload'
import { useI18n } from "@/components/providers/I18nProvider"

interface ChapterVideoFormProps {
    initialData: Chapter & {muxData?: MuxData | null}
    courseId: string
    lectureId: string
    chapterId: string
}

const formSchema = z.object({
    videoUrl: z.string().min(1)
})


export default function ChapterVideoForm({
    initialData,
    courseId,
    lectureId,
    chapterId
}: ChapterVideoFormProps) {

    const [isEditing, setIsEditing] = useState(false)

    const toggleEditing = () => {
        setIsEditing((prev) => !prev)
    }

    const router = useRouter()
    const { t } = useI18n()


    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try{
            await axios.patch(`/api/courses/${courseId}/lectures/${lectureId}/chapters/${chapterId}`, values)
            toast.success(t.teacher.chapterUpdated)
            toggleEditing()
            router.refresh()
            
        }catch (error) {
            toast.error(t.common.somethingWentWrong)
            console.log(error)
        }
    }

    return(
        <div className='mt-6 border border-beige bg-card rounded-2xl p-4'>
            <div className='font-medium flex items-center justify-between'>
              {t.teacher.chapterVideo}
              <Button
              onClick={toggleEditing}
              variant="ghost">
                {isEditing && (
                    <>{t.common.cancel}</>
                )}
                {!isEditing && !initialData.videoUrl &&(
                    <>
                    <PlusCircle className='h-4 w-4 me-2'/>
                    {t.teacher.addVideo}
                    </>
                )}
                {!isEditing && initialData.videoUrl && (
                    <>
                    <Pencil className='h-4 w-4 me-2'/>
                    {t.teacher.editVideo}
                    </>
                )}
              </Button>
            </div>
            {!isEditing && (
                !initialData.videoUrl ? (
                    <div className='flex items-center rounded-md justify-center h-60 bg-secondary '>
                        <VideoIcon className='h-10 w-10 text-muted-foreground '/>
                    </div>
                ) : (
                    <div className='relative aspect-video mt-2'>
                        <MuxPlayer
                        playbackId={initialData?.muxData?.playbackId || ''}
                        />
                    </div>
                )
            )}
            {isEditing && (
                <div>
                    <FileUpload
                    endpoint='chapterVideo'
                    onChange={(url) => {
                        if (url) {
                            onSubmit({videoUrl: url})
                        }
                    }}
                    />
                    <div className='text-xs text-muted-foreground mt-4'>
                        {t.teacher.uploadVideo}
                    </div>
                </div>
            )}
            {initialData.videoUrl && !isEditing && (
                <div className='text-xs text-muted-foreground mt-2'>
                    {t.teacher.videoProcessing}
                </div>
            )}
        </div>
    )
}