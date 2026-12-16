"use client"

import * as z from 'zod'
import axios from 'axios'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import {
    Form,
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

type FormValues = { name: string }

export function MastersFormClient() {
    const router = useRouter()
    const { t } = useI18n()
    const formSchema = useMemo(
        () => z.object({ name: z.string().min(1, { message: t.auth.nameRequired }) }),
        [t]
    )

    const form = useForm<FormValues>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: ''
        }
    })

    const { isSubmitting, isValid } = form.formState

    const onSubmit = async (values: FormValues) => {
        try {
            const response = await axios.post("/api/masters", values)
            router.push(`/teacher/masters/${response.data.id}`)
            toast.success(t.teacher.masterCreated)
        } catch {
            toast.error(t.teacher.tryAgain)
        }
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
                <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>
                                {t.teacher.masterName}
                            </FormLabel>
                            <FormControl>
                                <Input disabled={isSubmitting} placeholder={t.teacher.masterName} {...field} />
                            </FormControl>
                            <FormDescription>
                                {t.teacher.masterNameHint}
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <div className='flex items-center gap-x-2'>
                    <Button
                        type='submit'
                        disabled={!isValid || isSubmitting}
                    >
                        {t.common.continue}
                    </Button>
                </div>
            </form>
        </Form>
    )
}
