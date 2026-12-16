"use client"

import { useRouter } from "next/navigation"
import { useState, useTransition } from "react"
import toast from "react-hot-toast"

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
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { PlusCircle } from "lucide-react"

import { columns, GroupRow } from "./Columns"
import { DataTable } from "./DataTable"
import { useI18n } from "@/components/providers/I18nProvider"

type CourseOption = {
  id: string
  title: string
}

export function GroupsClient({
  courses,
  groups,
  onCreate,
  onUpdate,
  onDelete,
}: {
  courses: CourseOption[]
  groups: GroupRow[]
  onCreate: (input: { courseId: string; name: string; url: string }) => Promise<void>
  onUpdate: (input: { id: string; name: string; url: string }) => Promise<void>
  onDelete: (id: string) => Promise<void>
}) {
  const router = useRouter()
  const { t } = useI18n()
  const [isPending, startTransition] = useTransition()

  const [open, setOpen] = useState(false)
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "")
  const [name, setName] = useState("")
  const [url, setUrl] = useState("")

  const onSubmit = () => {
    startTransition(async () => {
      try {
        await onCreate({
          courseId,
          name,
          url,
        })
        toast.success(t.teacher.groupAdded)
        setOpen(false)
        setName("")
        setUrl("")
        router.refresh()
      } catch (error) {
        console.log(error)
        toast.error(t.common.somethingWentWrong)
      }
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="text-2xl font-semibold">{t.nav.groups}</div>
          <div className="text-sm text-muted-foreground">
            {t.teacher.groupsLede}
          </div>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button disabled={courses.length === 0}>
              <PlusCircle className="h-4 w-4 me-2" />
              {t.teacher.newGroup}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{t.teacher.createGroup}</DialogTitle>
              <DialogDescription>
                {t.teacher.createGroupHint}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-sm font-medium">{t.teacher.col.course}</div>
                <Select value={courseId} onValueChange={setCourseId} disabled={isPending}>
                  <SelectTrigger>
                    <SelectValue placeholder={t.teacher.selectCourse} />
                  </SelectTrigger>
                  <SelectContent>
                    {courses.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">{t.teacher.col.name}</div>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isPending}
                  placeholder={t.teacher.groupNameOptional}
                />
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">{t.teacher.col.url}</div>
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  disabled={isPending}
                  placeholder="https://..."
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
                disabled={isPending || courseId.trim() === "" || url.trim() === ""}
                type="button"
                onClick={onSubmit}
              >
                {t.common.create}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <DataTable
        columns={columns}
        data={groups}
        meta={{
          onDelete,
          onUpdate,
        }}
      />
    </div>
  )
}

