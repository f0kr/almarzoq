"use client"

import { useConfettiStore } from "@/hooks/use-confetti-store"
import { cn } from "@/lib/utils"
import MuxPlayer from "@mux/mux-player-react"
import axios from "axios"
import { Loader2, Lock } from "lucide-react"
import { useRouter } from "next/navigation"
import { useEffect, useState } from "react"
import toast from "react-hot-toast"
import { useChapterLoading } from "./ChapterLoadingProvider"
import { useI18n } from "@/components/providers/I18nProvider"

interface VideoPlayerProps{
    playbackId: string
    courseId: string
    lectureId: string
    chapterId: string
    nextChapterId?: string
    isLocked: boolean
    completeOnEnd: boolean
    /** Progress is per-account, so signed-out viewers have nothing to save. */
    canTrackProgress: boolean
    title: string
}

export const VideoPlayer = ({
    playbackId,
    courseId,
    lectureId,
    chapterId,
    nextChapterId,
    isLocked,
    completeOnEnd,
    canTrackProgress,
    title
}: VideoPlayerProps)=>{

    const [isReady, setIsReady] = useState(false)
    const router = useRouter()
    const confetti = useConfettiStore()
    const { t } = useI18n()
    const { markReady } = useChapterLoading()

    // Locked chapters (or ones without a video) never fire onCanPlay, so
    // release the page skeleton right away.
    useEffect(() => {
        if (isLocked || !playbackId) markReady()
    }, [isLocked, playbackId, markReady])

    const goToNextChapter = () => {
        if(nextChapterId) {
            router.push(`/courses/${courseId}/chapters/${nextChapterId}`)
        }
    }

    const onEnd = async () => {
        if (!completeOnEnd) return

        // Signed-out viewers can watch free chapters but have no account to
        // record progress against — saving would 401, so just move them on.
        if (!canTrackProgress) {
            goToNextChapter()
            return
        }

        try{
            await axios.put(`/api/courses/${courseId}/lectures/${lectureId}/chapters/${chapterId}/progress`, {
                isCompleted: true
            })

            if(!nextChapterId) {
                confetti.onOpen()
            }

            toast.success(t.player.progressUpdated)
            router.refresh()

            goToNextChapter()
        }catch {
            toast.error(t.common.somethingWentWrong)
        }
    }
   
    return(
        // Player controls (scrubber, play/volume order) stay LTR in every locale,
        // as in every video player.
        <div className="relative aspect-video" dir="ltr">
            {!isReady && !isLocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-foreground">
                    <Loader2 className="h-8 w-8 animate-spin text-secondary"/>
                </div>
            )}
            {isLocked && (
                <div className="absolute inset-0 flex items-center justify-center bg-foreground flex-col gap-y-2 text-secondary">
                    <Lock className="h-8 w-8"/>
                    <p className="text-sm">
                        {t.player.locked}
                    </p>
                </div>
            )}      
            {!isLocked && (
                <MuxPlayer
                title={title}
                className={cn(
                    !isReady && "hidden"
                )}
                onCanPlay={()=> {
                    setIsReady(true)
                    markReady()
                }}
                onError={()=> markReady()}
                onEnded={onEnd}
                autoPlay
                playbackId={playbackId}
                />
            )}      
        </div>
    )
}