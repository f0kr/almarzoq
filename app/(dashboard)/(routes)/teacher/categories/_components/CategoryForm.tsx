"use client"

import * as z from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import axios from "axios"
import { useForm } from "react-hook-form"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { PlusCircle } from "lucide-react"
import { useState } from "react"
import toast from "react-hot-toast"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/utils"
import FileUpload from "@/components/FileUpload"
import { useI18n } from "@/components/providers/I18nProvider"
import { useMemo } from "react"

interface CategoryFormProps {
  initialData: {
    name: string
    iconUrl: string
  }
}

const buildSchema = (nameMin: string) => z.object({
  categoryName: z.string().min(2, nameMin),
  iconUrl: z.string().url().nullable()
})
type FormValues = z.infer<ReturnType<typeof buildSchema>>

export default function CategoryForm({
  initialData
}: CategoryFormProps) {
  const [isEditing, setIsEditing] = useState(false)
  const toggleEditing = () => setIsEditing((prev) => !prev)

  const router = useRouter()
  const { t } = useI18n()
  const formSchema = useMemo(() => buildSchema(t.profile.nameMin), [t])

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      categoryName: initialData.name ?? "",
      iconUrl: initialData.iconUrl ?? null
    }
  })

  const { isSubmitting, isValid } = form.formState

  const onSubmit = async (values: FormValues) => {
    try {
      // send the full payload expected by your API
      await axios.post(`/api/categories/`, {
        categoryName: values.categoryName,
        iconUrl: values.iconUrl
      })
      toast.success(t.teacher.categoryAdded)
      toggleEditing()
      router.refresh()
    } catch (error) {
      toast.error(t.common.somethingWentWrong)
      console.log(error)
    }
  }

  return (
    <div className="mt-6 border border-beige bg-card rounded-2xl p-4 md:w-[50%] w-[70%]">
      <div className="font-medium flex items-center justify-between">
        {t.teacher.categoryName}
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
        <p
          className={cn(
            "text-sm mt-2",
            !initialData.name && "text-muted-foreground italic"
          )}
        >
          {initialData.name ? initialData.name : t.teacher.noCategoryName}
        </p>
      )}

      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 mt-4">
            <FormField
              control={form.control}
              name="categoryName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.teacher.categoryName}</FormLabel>
                  <FormControl>
                    <Input disabled={isSubmitting} placeholder={t.teacher.enterCategoryName} {...field} />
                  </FormControl>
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

          <div>
            <FileUpload
              endpoint="categoryIcon"
              onChange={(url) => {
                if (!url) return
                // set the uploaded URL in the form but DO NOT auto-submit
                form.setValue("iconUrl", url)
                // open editor so user can enter name and click Save
                setIsEditing(true)
                // re-run validation for categoryName (in case it already has a valid value)
                form.trigger("categoryName")
                toast.success(t.teacher.iconUploaded)
              }}
            />
            <div className="text-xs text-muted-foreground mt-4">{t.teacher.aspectHint}</div>
          </div>
        </Form>
      )}
    </div>
  )
}
