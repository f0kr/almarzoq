"use client"

import * as z from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"

import { apiErrorMessage } from "@/lib/journal/apiError"
import { useForm } from "react-hook-form"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { useI18n } from "@/components/providers/I18nProvider"
import { i18nMessage } from "@/lib/i18n/config"

const formSchema = z.object({
  name: z.string().min(2, i18nMessage("profile.nameMin")),
  nameAr: z.string().optional(),
})

export default function JournalCategoryForm() {
  const [isEditing, setIsEditing] = useState(false)
  const toggleEditing = () => setIsEditing((prev) => !prev)

  const router = useRouter()
  const { t } = useI18n()

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", nameAr: "" },
  })

  const { isSubmitting, isValid } = form.formState

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await axios.post("/api/journal/categories", {
        name: values.name,
        nameAr: values.nameAr,
      })
      toast.success(t.teacher.categoryAdded)
      form.reset({ name: "", nameAr: "" })
      toggleEditing()
      router.refresh()
    } catch (error) {
      // The API answers 409 with a readable sentence; show it rather than
      // the usual catch-all.
      toast.error(apiErrorMessage(error, t.common.somethingWentWrong))
      console.log(error)
    }
  }

  return (
    <div className="mt-6 border border-beige bg-card rounded-2xl p-4 md:w-[50%] w-[70%]">
      <div className="font-medium flex items-center justify-between">
        {t.nav.journalCategories}
        <Button onClick={toggleEditing} variant="ghost">
          {isEditing ? (
            t.common.cancel
          ) : (
            <>
              <PlusCircle className="h-4 w-4 me-2" />
              {t.teacher.addCategory}
            </>
          )}
        </Button>
      </div>

      {!isEditing && (
        <p className="text-sm mt-2 text-muted-foreground">
          {t.teacher.journalCatsHint}
        </p>
      )}

      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.teacher.nameEnglish}</FormLabel>
                  <FormControl>
                    <Input
                      disabled={isSubmitting}
                      placeholder={t.teacher.nameEnglishPlaceholder}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nameAr"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.teacher.nameArabic}</FormLabel>
                  <FormControl>
                    <Input
                      dir="rtl"
                      lang="ar"
                      disabled={isSubmitting}
                      placeholder="مثال: التقنيات"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    {t.teacher.nameArabicHint}
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex items-center gap-x-2">
              <Button disabled={!isValid || isSubmitting} type="submit">
                {t.common.save}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </div>
  )
}
