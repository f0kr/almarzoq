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
import { Course } from '@prisma/client'
import { formatPrice } from '@/lib/format'
import { useI18n } from "@/components/providers/I18nProvider"

interface PriceFormProps {
initialData: Course,
courseId: string
isFreeCourse: boolean
isChaptersEmpty: boolean
}

const formSchema = z.object({
    price: z.coerce.number(),
})


export default function PriceForm({
    initialData,
    courseId,
    isFreeCourse,
    isChaptersEmpty
}: PriceFormProps) {

    const [isEditing, setIsEditing] = useState(false)

    const toggleEditing = () => {
        setIsEditing((prev) => !prev)
    }

    const router = useRouter()
    const { t, locale } = useI18n()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            price: initialData?.price || undefined
        }
    })

    const {isSubmitting, isValid} = form.formState

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try{
            const payload = isFreeCourse ? { price: 0 } : values
            await axios.patch(`/api/courses/${courseId}`, payload)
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
              {t.teacher.coursePrice}
              <Button
              onClick={toggleEditing}
              variant="ghost"
              disabled={isFreeCourse || isChaptersEmpty}
              >
                {isEditing && (
                    <>{t.common.cancel}</>
                )}
                {!isEditing && (
                    <>
                    <Pencil className='h-4 w-4 me-2'/>
                    {t.teacher.editPrice}
                    </>
                )}
              </Button>
            </div>
            {!isEditing && (
                <p className={cn(
                    "text-sm mt-2",
                    !initialData.price && !isFreeCourse && "text-muted-foreground italic"
                )}>{isChaptersEmpty ? t.teacher.createChaptersFirst : isFreeCourse ? t.common.free : initialData.price != null ? formatPrice(initialData.price, locale) : t.teacher.noPrice}
                </p>
            )}
            {isEditing && (
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4 mt-4'>
                        <FormField
                        control={form.control}
                        name="price"
                        render={({field}) => (
                            <FormItem>
                                <FormControl>
                                    <Input type='number' step="0.01" disabled={isSubmitting} placeholder={t.teacher.setPrice} {...field}/>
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