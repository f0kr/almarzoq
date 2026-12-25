"use client"

import * as z from 'zod'
import {zodResolver} from '@hookform/resolvers/zod'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Loader2, PlusCircle } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Chapter, Course, Lecture } from '@prisma/client'
import { LecturesList } from './LecturesList'
import { i18nMessage } from "@/lib/i18n/config"
import { useI18n } from "@/components/providers/I18nProvider"

interface LecturesFormProps {
    initialData: Course & {lectures: Lecture[]},
    chaptersInitialData: Course & {chapters: Chapter[]},
    courseId: string
}

const formSchema = z.object({
    title: z.string().min(1, i18nMessage("teacher.titleRequired"))
})


export default function LecturesForm({
    initialData,
    chaptersInitialData,
    courseId
}: LecturesFormProps) {

    const [isCreating, setIsCreating] = useState(false)
    const [isUpdating, setIsUpdating] = useState(false)

    const toggleCreating = () => {
        setIsCreating((prev) => !prev)
    }

    const router = useRouter()
    const { t } = useI18n()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: ""
        }
    })

    const {isSubmitting, isValid} = form.formState



    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try{
            await axios.post(`/api/courses/${courseId}/lectures`, values)
            toast.success(t.teacher.lectureCreated)
            toggleCreating()
            router.refresh()
            
        }catch (error) {
            toast.error(t.common.somethingWentWrong)
            console.log(error)
        }
    }

    const onReorder = async (updateData: {id: string, position: number}[]) => {
        try {
            setIsUpdating(true)
            await axios.put(`/api/courses/${courseId}/lectures/reorder`, {
                list: updateData
            })
            toast.success(t.teacher.reordered)
            router.refresh()
        }catch (error) {
            toast.error(t.teacher.reorderFailed)
            console.log(error)
        }finally {
            setIsUpdating(false)
        }
    }

    return(
        <div className='relative mt-6 border border-beige bg-card rounded-2xl p-4'>
            {isUpdating && (
                <div className='absolute h-full w-full bg-foreground/10 top-0 end-0 rounded-m flex items-center justify-center'>
                    <Loader2 className='animate-spin h-6 w-6 text-primary'/>
                </div>
            )}
            <div className='font-medium flex items-center justify-between'>
              {t.teacher.courseLectures}
              <Button
              onClick={toggleCreating}
              variant="ghost">
                {isCreating && (
                    <>{t.common.cancel}</>
                )}
                {!isCreating && (
                    <>
                    <PlusCircle className='h-4 w-4 me-2'/>
                    {t.teacher.addLecture}
                    </>
                )}
              </Button>
            </div> 
            {isCreating && (
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4 mt-4'>
                        <FormField
                        control={form.control}
                        name="title"
                        render={({field}) => (
                            <FormItem>
                                <FormControl>
                                   <Input
                                   disabled={isSubmitting}
                                   placeholder={t.teacher.lecturePlaceholder}
                                      {...field}
                                   />
                                </FormControl>
                                <FormMessage/>
                            </FormItem>
                        )}/>
                           <Button disabled={!isValid || isSubmitting} type='submit'>{t.common.create}</Button>
                    </form>
                </Form>
            )}

            {!isCreating && (
                <div className={cn("text-sm mt-2", !initialData.lectures.length && "text-muted-foreground italic")}>
                    {!initialData.lectures.length && "No Lectures"}
                    <LecturesList
                    initialData={chaptersInitialData}
                    onReorder={onReorder}
                    courseId={courseId}
                    items={initialData.lectures || []}
                    />
                </div>
            )}

            {!isCreating && (
                <p className='text-xs text-muted-foreground mt-4'>
                    {t.teacher.dragLectures}
                </p>
            )}

        </div>
    )
}