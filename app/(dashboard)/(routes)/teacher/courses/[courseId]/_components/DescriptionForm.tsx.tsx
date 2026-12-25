"use client"

import * as z from 'zod'
import {zodResolver} from '@hookform/resolvers/zod'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import {Form, FormControl, FormField, FormItem, FormLabel, FormMessage} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Pencil } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Textarea } from '@/components/ui/textarea'
import { Course } from '@prisma/client'
import { useI18n } from "@/components/providers/I18nProvider"
import { i18nMessage } from "@/lib/i18n/config"

interface DescriptionFormProps {
    initialData: Course,
    courseId: string
}

const formSchema = z.object({
    description: z.string().min(1, {
        message: i18nMessage('teacher.descriptionRequired'),
    })
})


export default function DescriptionForm({
    initialData,
    courseId
}: DescriptionFormProps) {

    const [isEditing, setIsEditing] = useState(false)

    const toggleEditing = () => {
        setIsEditing((prev) => !prev)
    }

    const router = useRouter()
    const { t } = useI18n()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            description: initialData?.description || ""
        }
    })

    const {isSubmitting, isValid} = form.formState

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try{
            await axios.patch(`/api/courses/${courseId}`, values)
            toast.success(t.teacher.courseUpdated)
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
              {t.teacher.courseDescription}
              <Button
              onClick={toggleEditing}
              variant="ghost">
                {isEditing && (
                    <>{t.common.cancel}</>
                )}
                {!isEditing && (
                    <>
                    <Pencil className='h-4 w-4 me-2'/>
                    {t.teacher.editDescription}
                    </>
                )}
              </Button>
            </div>
            {!isEditing && (
                <p className={cn(
                    // Same treatment the public page gives it: keep the
                    // textarea's line breaks and let each line pick its own
                    // direction, so mixed Arabic/English reads correctly here too.
                    "text-sm mt-2 whitespace-pre-line bidi-plaintext",
                    !initialData.description && "text-muted-foreground italic"
                )}>{initialData.description || t.teacher.noDescription}</p>
            )}
            {isEditing && (
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4 mt-4'>
                        <FormField
                        control={form.control}
                        name="description"
                        render={({field}) => (
                            <FormItem>
                                <FormControl>
                                    <Textarea className='bidi-plaintext' disabled={isSubmitting} placeholder={t.teacher.courseDescription} {...field}/>
                                </FormControl>
                                <FormMessage/>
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