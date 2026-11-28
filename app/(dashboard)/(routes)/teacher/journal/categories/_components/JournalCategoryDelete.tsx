"use client"

import { ConfirmModal } from "@/components/modals/ConfirmModal"
import { Button } from "@/components/ui/button"
import axios from "axios"

import { apiErrorMessage } from "@/lib/journal/apiError"
import { Trash } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import toast from "react-hot-toast"
import { useI18n } from "@/components/providers/I18nProvider"

interface JournalCategoryDeleteProps {
  categoryId: string
}

export const JournalCategoryDelete = ({ categoryId }: JournalCategoryDeleteProps) => {
  const router = useRouter()
  const { t } = useI18n()
  const [isLoading, setIsLoading] = useState(false)

  const onDelete = async () => {
    try {
      setIsLoading(true)
      await axios.delete(`/api/journal/categories/${categoryId}`)
      toast.success(t.teacher.categoryDeleted)
      router.refresh()
    } catch (error) {
      // A 409 here means articles still reference it — that sentence is more
      // useful to the admin than "something went wrong".
      toast.error(apiErrorMessage(error, t.common.somethingWentWrong))
      console.log(error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex items-center">
      <ConfirmModal onConfirm={onDelete}>
        <Button size="icon" variant="ghost" disabled={isLoading}>
          <Trash className="h-4 w-4 text-destructive" />
        </Button>
      </ConfirmModal>
    </div>
  )
}
