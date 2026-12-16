"use client"

import * as z from "zod"
import axios from "axios"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import FileUpload from '@/components/FileUpload'
import toast from "react-hot-toast"
import { ImageIcon, Pencil, PlusCircle } from "lucide-react"
import { useState } from "react"
import Image from "next/image"
import { useI18n } from "@/components/providers/I18nProvider"

const formSchema = z.object({
    profileUrl: z.string().optional()
})

interface ProfileUrlFormProps {
    initialData: {
        profileUrl: string | null
    }
    masterId: string
}

export default function ProfileUrlForm({ initialData, masterId }: ProfileUrlFormProps) {
    const [isEditing, setIsEditing] = useState(false)
    const router = useRouter()
    const { t } = useI18n()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            profileUrl: initialData.profileUrl || ""
        }
    })

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            await axios.patch(`/api/masters/${masterId}`, values)
            toast.success(t.teacher.imageUpdated)
            setIsEditing(false)
            router.refresh()
        } catch {
            toast.error(t.common.somethingWentWrong)
        }
    }

    return (
        <div className="mt-6 border bg-muted rounded-lg p-4">
            <div className="font-medium flex items-center justify-between">
                {t.teacher.profileImage}
                <Button
                    onClick={() => setIsEditing(!isEditing)}
                    variant="ghost"
                >
                  {isEditing && (
                      <>{t.common.cancel}</>
                  )}
                  {!isEditing && !initialData.profileUrl &&(
                      <>
                      <PlusCircle className='h-4 w-4 me-2'/>
                      {t.teacher.uploadImage}
                      </>
                  )}
                  {!isEditing && initialData.profileUrl && (
                      <>
                      <Pencil className='h-4 w-4 me-2'/>
                      {t.teacher.editImage}
                      </>
                  )}
                </Button>
            </div>
            {!isEditing && (
                !initialData.profileUrl ? (
                    <div className='flex items-center rounded-md justify-center h-60 bg-secondary '>
                        <ImageIcon className='h-10 w-10 text-muted-foreground '/>
                    </div>
                ) : (
                    <div className='relative aspect-video mt-2'>
                        <Image
                        alt='Upload'
                        fill
                        className='object-cover rounded-md'
                        src={initialData.profileUrl}
                        />
                    </div>
                )
            )}
            {isEditing && (
                <div>
                    <FileUpload
                    endpoint='profileUrl'
                    onChange={(url) => {
                        if (url) {
                            onSubmit({profileUrl: url})
                        }
                    }}
                    />
                    <div className='text-xs text-muted-foreground mt-4'>
                        16:9 aspect ratio recommended
                    </div>
                </div>
            )}
        </div>
    )
}
