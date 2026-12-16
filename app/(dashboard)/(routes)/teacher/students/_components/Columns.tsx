"use client"

import { Button } from "@/components/ui/button"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, Edit, GroupIcon } from "lucide-react"
import Link from "next/link"
import { T } from "@/components/i18n/T"
import { useI18n } from "@/components/providers/I18nProvider"
import { intlLocale } from "@/lib/i18n/config"

function JoinedDate({ value }: { value: string }) {
  const { locale } = useI18n()
  return (
    <span>
      {new Date(value).toLocaleDateString(intlLocale(locale), {
        year: "numeric",
        month: "short",
        day: "numeric",
      })}
    </span>
  )
}

export type Student = {
  id: string
  fullName: string | null
  email: string
  createdAt: number
}

export const columns: ColumnDef<Student>[] = [
  {
    accessorKey: "fullName",
    header: ({column})=> {
        return(
            <Button
            variant="ghost"
            onClick={()=> column.toggleSorting(column.getIsSorted() === "asc")}
            >
             <T get={(t) => t.teacher.col.name} />
             <ArrowUpDown className="ms-2 h-4 w-4"/>
            </Button>
        )
    },
      cell: ({ row }) => {
    const fullName = row.getValue("fullName") as string | null
    return <span>{fullName && fullName.trim() !== "" ? fullName : "unknown"}</span>
  },
  },
  {
    accessorKey: "email",
        header: ({column})=> {
        return(
            <Button
            variant="ghost"
            onClick={()=> column.toggleSorting(column.getIsSorted() === "asc")}
            >
             <T get={(t) => t.teacher.col.email} />
             <ArrowUpDown className="ms-2 h-4 w-4"/>
            </Button>
        )
    },
  },
  {
    accessorKey: "createdAt",
        header: ({column})=> {
        return(
            <Button
            variant="ghost"
            onClick={()=> column.toggleSorting(column.getIsSorted() === "asc")}
            >
             <T get={(t) => t.teacher.col.joinedAt} />
             <ArrowUpDown className="ms-2 h-4 w-4"/>
            </Button>
        )
    },
      cell: ({ row }) => {
    const createdAt = row.getValue("createdAt") as string
    return <JoinedDate value={createdAt} />
  },
  },
  
  {
    id: "actions",
    cell: ({row})=> {
        const {id} = row.original
        
        return(
          <Link href={`/teacher/students/${id}`}>
              <Edit className="h-4 w-4 me-2"/>
                <T get={(t) => t.common.edit} />
          </Link>
        )
    }
  },
]