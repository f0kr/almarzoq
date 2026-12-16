"use client"

import { Button } from "@/components/ui/button"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { PopoverClose } from "@radix-ui/react-popover"
import axios from "axios"

import { apiErrorMessage } from "@/lib/journal/apiError"
import { Pencil } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import toast from "react-hot-toast"
import { useI18n } from "@/components/providers/I18nProvider"

interface JournalCategoryEditProps {
  categoryId: string
  name: string
  nameAr: string | null
  isActive: boolean
}

export default function JournalCategoryEdit({
  categoryId,
  name,
  nameAr,
  isActive,
}: JournalCategoryEditProps) {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const [categoryName, setCategoryName] = useState(name)
  const [arabicName, setArabicName] = useState(nameAr ?? "")
  const [active, setActive] = useState(isActive)

  const router = useRouter()
  const { t } = useI18n()

  const onSubmit = async () => {
    if (categoryName.trim().length < 2) {
      toast.error(t.profile.nameMin)
      return
    }

    try {
      setIsLoading(true)
      await axios.patch(`/api/journal/categories/${categoryId}`, {
        name: categoryName,
        nameAr: arabicName,
        isActive: active,
      })
      toast.success(t.teacher.categoryEdited)
      router.refresh()
      setOpen(false)
    } catch (error) {
      toast.error(apiErrorMessage(error, t.common.somethingWentWrong))
      console.log(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <DropdownMenuItem asChild>
      <Popover open={open}>
        <PopoverTrigger className="flex items-center" asChild>
          <Button onClick={() => setOpen(!open)} variant="ghost" size="icon">
            <Pencil className="h-6 w-6" />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-80 p-0">
          <div className="rounded-lg border bg-card shadow-sm">
            <div className="flex items-center justify-between px-4 py-3 border-b">
              <h4 className="text-sm font-medium">{t.teacher.editCategory}</h4>
              <PopoverClose
                onClick={() => setOpen(false)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                {t.common.close}
              </PopoverClose>
            </div>

            <div className="p-4 space-y-3">
              <Input
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder={t.teacher.nameEnglish}
              />
              <Input
                dir="rtl"
                lang="ar"
                value={arabicName}
                onChange={(e) => setArabicName(e.target.value)}
                placeholder="الاسم بالعربية (اختياري)"
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-clay"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                />
                {t.teacher.offerCategory}
              </label>
            </div>

            <div className="flex justify-end gap-2 px-4 py-3 border-t">
              <Button size="sm" variant="success" onClick={onSubmit} disabled={isLoading}>
                {t.common.save}
              </Button>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </DropdownMenuItem>
  )
}
