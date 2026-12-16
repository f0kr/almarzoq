"use client"

import * as z from "zod"
import axios from "axios"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useRouter } from "next/navigation"
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import toast from "react-hot-toast"
import { Pencil } from "lucide-react"
import { useState } from "react"
import { useI18n } from "@/components/providers/I18nProvider"
import { i18nMessage } from "@/lib/i18n/config"

const formSchema = z.object({
    name: z.string().min(1, {
        message: i18nMessage("auth.nameRequired")
    })
})

interface NameFormProps {
    initialData: {
        name: string
    }
    masterId: string
}

export default function NameForm({ initialData, masterId }: NameFormProps) {
    const [isEditing, setIsEditing] = useState(false)
    const router = useRouter()
    const { t } = useI18n()

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            name: initialData.name || ""
        }
    })

    const { isSubmitting, isValid } = form.formState

    const onSubmit = async (values: z.infer<typeof formSchema>) => {
        try {
            await axios.patch(`/api/masters/${masterId}`, values)
            toast.success(t.teacher.masterUpdated)
            setIsEditing(false)
            router.refresh()
        } catch {
            toast.error(t.common.somethingWentWrong)
        }
    }

    return (
        <div className="mt-6 border bg-muted rounded-lg p-4">
            <div className="font-medium flex items-center justify-between">
                {t.teacher.masterName}
                <Button
                    onClick={() => setIsEditing(!isEditing)}
                    variant="ghost"
                >
                    {isEditing ? (
                        <>{t.common.cancel}</>
                    ) : (
                        <>
                            <Pencil className="h-4 w-4 me-2" />
                            {t.common.edit}
                        </>
                    )}
                </Button>
            </div>
            {!isEditing && (
                <p className="text-sm mt-2">{initialData.name}</p>
            )}
            {isEditing && (
                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-4 mt-4"
                    >
                        <FormField
                            control={form.control}
                            name="name"
                            render={({field}) => (
                                <FormItem>
                                    <FormControl>
                                        <Input disabled={isSubmitting} placeholder={t.teacher.masterName} {...field}/>
                                    </FormControl>
                                    <FormMessage/>
                                </FormItem>
                            )}/>
                        <Button
                            disabled={!isValid || isSubmitting}
                            type="submit"
                        >
                            {t.common.save}
                        </Button>
                    </form>
                </Form>
            )}
        </div>
    )
}
