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
import { Combobox } from '@/components/ui/Combobox'
import { useI18n } from "@/components/providers/I18nProvider"

interface CategoryFormProps {
    initialData: Course,
    courseId: string,
    options: {label: string, value: string}[]
}

const formSchema = z.object({
    categoryId: z.string().min(1)
})


export default function CategoryForm({
    initialData,
    courseId,
    options
}: CategoryFormProps) {

    const [isEditing, setIsEditing] = useState(false)

    const toggleEditing = () => {
        setIsEditing((prev) => !prev)
    }

    const router = useRouter()
    const { t } = useI18n()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            categoryId: initialData?.categoryId || ""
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

    const selectedOption = options.find((option) => option.value === initialData.categoryId)

    return(
        <div className='mt-6 border border-beige bg-card rounded-2xl p-4'>
            <div className='font-medium flex items-center justify-between'>
              {t.teacher.courseCategory}
              <Button
              onClick={toggleEditing}
              variant="ghost">
                {isEditing && (
                    <>{t.common.cancel}</>
                )}
                {!isEditing && (
                    <>
                    <Pencil className='h-4 w-4 me-2'/>
                    {t.teacher.editCategoryBtn}
                    </>
                )}
              </Button>
            </div>
            {!isEditing && (
                <p className={cn(
                    "text-sm mt-2",
                    !initialData.categoryId && "text-muted-foreground italic"
                )}>{selectedOption?.label || t.teacher.noCategorySet}</p>
            )}
            {isEditing && (
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4 mt-4'>
                        <FormField
                        control={form.control}
                        name="categoryId"
                        render={({field}) => (
                            <FormItem>
                                <FormControl>
                                    <Combobox
                                    options={options}
                                    value={field.value}
                                    onChange={field.onChange}
                                    />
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