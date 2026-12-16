"use client"

import * as z from 'zod'
import {zodResolver} from '@hookform/resolvers/zod'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import {Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage} from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Pencil } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Chapter } from '@prisma/client'
import { Checkbox } from '@/components/ui/checkbox'
import { useI18n } from "@/components/providers/I18nProvider"

interface ChapterAccessFormProps {
    initialData: Chapter
    courseId: string
    lectureId: string
    chapterId: string
}

const formSchema = z.object({
    isFree: z.boolean(),
})


export default function ChapterAccessForm({
    initialData,
    courseId,
    lectureId,
    chapterId
}: ChapterAccessFormProps) {

    const [isEditing, setIsEditing] = useState(false)

    const toggleEditing = () => {
        setIsEditing((prev) => !prev)
    }

    const router = useRouter()
    const { t } = useI18n()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            isFree: !!initialData.isFree
        }
    })

    const {isSubmitting, isValid} = form.formState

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
              {t.teacher.chapterAccess}
              <Button
              onClick={toggleEditing}
              variant="ghost">
                {isEditing && (
                    <>{t.common.cancel}</>
                )}
                {!isEditing && (
                    <>
                    <Pencil className='h-4 w-4 me-2'/>
                    {t.teacher.editAccess}
                    </>
                )}
              </Button>
            </div>
            {!isEditing && (
                <div className={cn(
                    "text-sm mt-2",
                    !initialData.isFree && "text-muted-foreground italic"
                )}>
                    {initialData.isFree ? (
                        <>{t.teacher.chapterFree}</>
                    ) : (
                        <>{t.teacher.chapterPaid}</>
                    )}
                </div>
            )}
            {isEditing && (
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4 mt-4'>
                        <FormField
                        control={form.control}
                        name="isFree"
                        render={({field}) => (
                            <FormItem className='flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4'>
                                <FormControl>
                                    <Checkbox
                                        checked={field.value}
                                        onCheckedChange={field.onChange}
                                    />
                                </FormControl>
                                <div className='space-y-1 leading-none'>
                                     <FormDescription>
                                        {t.teacher.chapterFreeHint}
                                     </FormDescription>
                                </div>
                            </FormItem>
                        )}/>
                           <div className='flex items-center gap-x-2'>
                           <Button disabled={!isValid || isSubmitting} type='submit'>{t.common.save}</Button>
                           </div>
                    </form>
                </Form>
            )}
        </div>
    )
}