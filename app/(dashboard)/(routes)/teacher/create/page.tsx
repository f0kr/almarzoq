"use client"

import * as z from 'zod'
import axios from 'axios'
import {zodResolver} from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import {Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { useI18n } from "@/components/providers/I18nProvider"
import { useMemo } from 'react'

type FormValues = { title: string }


export default function CreatePage() {

    const router = useRouter()
    const { t } = useI18n()
    const formSchema = useMemo(
        () => z.object({ title: z.string().min(1, { message: t.teacher.titleRequired }) }),
        [t]
    )

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            title: ''
        }
    })

    const {isSubmitting, isValid} = form.formState

    const onSubmit = async (values: FormValues) => {
        try{
          const response = await axios.post("/api/courses", values)
          router.push(`/teacher/courses/${response.data.id}`)
          toast.success(t.teacher.courseCreated)
        }catch {
            toast.error(t.teacher.tryAgain)
        }
    }

    return(
        <div className="max-w-5xl mx-auto flex md:items-center md:justify-center h-full p-6">
          <div className="max-w-lg w-full">
            <h1 className='text-3xl font-semibold'>{t.teacher.nameYourA}<em className='italic text-primary'>{t.teacher.nameYourAccent}</em></h1>
            <p className='text-sm text-muted-foreground mt-2'>{t.teacher.nameYourLede}</p>
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-8 mt-8'>
                  <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                        <FormLabel>
                            {t.teacher.courseTitle}
                        </FormLabel>
                        <FormControl> 
                            <Input disabled={isSubmitting} placeholder={t.teacher.courseTitle} {...field} />

                        </FormControl>
                        <FormDescription>
                            {t.teacher.courseTitleHint}
                        </FormDescription>
                        <FormMessage />
                    </FormItem>
                  )
                    }
                  />
                  <div className='flex items-center gap-x-2'>
                    <Link href="/">
                    <Button
                    type='button'
                    variant="ghost"
                    >
                        {t.common.cancel}
                    </Button>
                    </Link>
                    <Button
                    type='submit'
                    disabled={!isValid || isSubmitting}
                    >
                        {t.common.continue} {t.common.arrow}
                    </Button>
                  </div>
                </form>
            </Form>
          </div>
        </div>
    )
}