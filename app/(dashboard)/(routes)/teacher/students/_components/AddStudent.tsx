"use client"

import * as z from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import axios from 'axios'
import { useForm } from 'react-hook-form'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Pencil } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useI18n } from "@/components/providers/I18nProvider"
import { i18nMessage } from "@/lib/i18n/config"

interface CategoryFormProps {
  initialData: {
    categoryName: string | null
  }
}

const formSchema = z.object({
  categoryName: z.string().min(2, i18nMessage("profile.nameMin")),
})


export default function CategoryForm({
  initialData,
}: CategoryFormProps) {

  const [isEditing, setIsEditing] = useState(false)
  const toggleEditing = () => setIsEditing((prev) => !prev)

  const router = useRouter()
  const { t } = useI18n()

  const form = useForm<z.infer<typeof formSchema>>({
  resolver: zodResolver(formSchema),
  defaultValues: {
    categoryName: initialData.categoryName ?? "",
  }
})


  const { isSubmitting, isValid } = form.formState

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    try {
      await axios.post(`/api/student/`, values)
      toast.success(t.teacher.studentAdded)
      toggleEditing()
      router.refresh()

    } catch (error) {
      toast.error(t.common.somethingWentWrong)
      console.log(error)
    }
  }

  return (
    <div className='mt-6 border border-beige bg-card rounded-2xl p-4 md:w-[50%] w-[70%]'>
      <div className='font-medium flex items-center justify-between'>
        {t.teacher.categoryName}
        <Button
          onClick={toggleEditing}
          variant="ghost"
        >
          {isEditing ? t.common.cancel : (
            <>
              <Pencil className='h-4 w-4 me-2' />
              {t.teacher.editCategoryBtn}
            </>
          )}
        </Button>
      </div>

      {!isEditing && (
                <p className={cn(
                    "text-sm mt-2",
                    !initialData.categoryName && "text-muted-foreground italic"
                )}>{initialData.categoryName ? initialData.categoryName : t.teacher.noCategoryName}</p>
      )}

      {isEditing && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4 mt-4'>
            <FormField
              control={form.control}
              name="categoryName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t.teacher.categoryName}</FormLabel>
                  <FormControl>
                    <Input
                      disabled={isSubmitting}
                      placeholder={t.teacher.enterCategoryName}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className='flex items-center gap-x-2'>
              <Button disabled={!isValid || isSubmitting} type='submit'>
                {t.common.save}
              </Button>
            </div>
          </form>
        </Form>
      )}
    </div>
  )
}
