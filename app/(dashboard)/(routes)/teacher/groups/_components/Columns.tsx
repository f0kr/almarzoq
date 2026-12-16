"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import toast from "react-hot-toast"
import { useI18n } from "@/components/providers/I18nProvider"

import { ConfirmModal } from "@/components/modals/ConfirmModal"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal, Pencil, Trash, Users } from "lucide-react"
import { T } from "@/components/i18n/T"

export type GroupRow = {
  id: string
  name: string | null
  url: string
  courseId: string
  courseTitle: string
  studentIds: string[]
  createdAt: string
}

export type GroupsTableMeta = {
  onDelete: (id: string) => Promise<void>
  onUpdate: (input: { id: string; name: string; url: string }) => Promise<void>
}

function GroupActions({ group, meta }: { group: GroupRow; meta: GroupsTableMeta }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const { t } = useI18n()

  const [open, setOpen] = useState(false)
  const [name, setName] = useState(group.name ?? "")
  const [url, setUrl] = useState(group.url)

  const onDelete = () => {
    startTransition(async () => {
      try {
        await meta.onDelete(group.id)
        toast.success(t.teacher.groupDeleted)
        router.refresh()
      } catch (error) {
        console.log(error)
        toast.error(t.common.somethingWentWrong)
      }
    })
  }

  const onSave = () => {
    startTransition(async () => {
      try {
        await meta.onUpdate({
          id: group.id,
          name,
          url,
        })
        toast.success(t.teacher.groupUpdated)
        setOpen(false)
        router.refresh()
      } catch (error) {
        console.log(error)
        toast.error(t.common.somethingWentWrong)
      }
    })
  }

  return (
    <div className="flex items-center justify-end">
      <Dialog open={open} onOpenChange={setOpen}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0" disabled={isPending}>
              <span className="sr-only"><T get={(t) => t.nav.openMenu} /></span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DialogTrigger asChild>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <Pencil className="h-4 w-4" />
                {t.common.edit}
              </DropdownMenuItem>
            </DialogTrigger>
            <DropdownMenuItem
              onSelect={(e) => {
                e.preventDefault()
                router.push(`/teacher/groups/${group.id}`)
              }}
            >
              <Users className="h-4 w-4" />
              {t.nav.students}
            </DropdownMenuItem>
            <ConfirmModal onConfirm={onDelete}>
              <DropdownMenuItem
                variant="destructive"
                onSelect={(e) => e.preventDefault()}
              >
                <Trash className="h-4 w-4" />
                {t.common.delete}
              </DropdownMenuItem>
            </ConfirmModal>
          </DropdownMenuContent>
        </DropdownMenu>

        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t.teacher.editGroup}</DialogTitle>
            <DialogDescription>{group.courseTitle}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="text-sm font-medium">{t.teacher.col.name}</div>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={isPending}
                placeholder={t.teacher.groupName}
              />
            </div>
            <div className="space-y-2">
              <div className="text-sm font-medium">{t.teacher.col.url}</div>
              <Input
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                disabled={isPending}
                placeholder="https://..."
                type="url"
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={isPending}
              type="button"
              onClick={() => setOpen(false)}
            >
              {t.common.cancel}
            </Button>
            <Button
              disabled={isPending || url.trim() === ""}
              type="button"
              onClick={onSave}
            >
              {t.common.save}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export const columns: ColumnDef<GroupRow>[] = [
  {
    accessorKey: "name",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        <T get={(t) => t.teacher.col.name} />
        <ArrowUpDown className="ms-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const name = row.getValue("name") as string | null
      return <span>{name && name.trim() !== "" ? name : <T get={(t) => t.teacher.unknown} />}</span>
    },
  },
  {
    accessorKey: "url",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        <T get={(t) => t.teacher.col.url} />
        <ArrowUpDown className="ms-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "courseTitle",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        <T get={(t) => t.teacher.col.course} />
        <ArrowUpDown className="ms-2 h-4 w-4" />
      </Button>
    ),
  },
  {
    accessorKey: "studentIds",
    header: ({ column }) => (
      <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
      >
        <T get={(t) => t.teacher.col.studentNumber} />
        <ArrowUpDown className="ms-2 h-4 w-4" />
      </Button>
    ),
    cell: ({ row }) => {
      const studentIds = row.getValue("studentIds") || []
      const count = Array.isArray(studentIds) ? studentIds.length : 0

      return (
        <Badge variant={count > 0 ? "sage" : "level"}>
          {count}
        </Badge>
      )
    },
  },
  {
    id: "actions",
    cell: ({ row, table }) => {
      const group = row.original
      const meta = table.options.meta as GroupsTableMeta | undefined

      if (!meta) return null

      return <GroupActions group={group} meta={meta} />
    },
  },
]
