"use client"

import { Category } from "@prisma/client"
import { useState, useTransition } from "react"
import CategoryItem from "./CategoryItem"
import { ListIcon } from "lucide-react"
import { useI18n } from "@/components/providers/I18nProvider"

interface CategoriesProps {
  items: Category[]
}

export default function Categories({ items }: CategoriesProps) {
  const [isPending, startTransition] = useTransition()
  const [activeValue, setActiveValue] = useState<string | null>(null)
  const { t } = useI18n()

  const onSelect = (value: string | null, navigate: () => void) => {
    if (isPending) return

    setActiveValue(value)

    startTransition(() => {
      navigate()
    })
  }

  return (
    <div className="flex items-center flex-wrap gap-2 pb-2">
      {/* ALL */}
      <CategoryItem
        label={t.home.allCategories}
        Icon={ListIcon}
        isPending={isPending}
        isActive={activeValue === null}
        onSelect={onSelect}
      />

      {items.map((item) => (
        <CategoryItem
          key={item.id}
          label={item.name}
          iconUrl={item.iconUrl}
          value={item.id}
          isPending={isPending}
          isActive={activeValue === item.id}
          onSelect={onSelect}
        />
      ))}
    </div>
  )
}
