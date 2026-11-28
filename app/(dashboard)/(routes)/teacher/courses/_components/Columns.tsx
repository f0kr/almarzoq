"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenuContent, DropdownMenuTrigger, DropdownMenu, DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { Course } from "@prisma/client"
import { ColumnDef } from "@tanstack/react-table"
import { ArrowUpDown, MoreHorizontal, Pencil } from "lucide-react"
import Link from "next/link"
import { useI18n } from "@/components/providers/I18nProvider"
import { formatPrice } from "@/lib/format"
import { T } from "@/components/i18n/T"


function Price({ value }: { value: number }) {
  const { locale } = useI18n()
  return <div>{formatPrice(value, locale)}</div>
}

export const columns: ColumnDef<Course>[] = [
  {
    accessorKey: "title",
    header: ({column})=> {
        return(
            <Button
            variant="ghost"
            onClick={()=> column.toggleSorting(column.getIsSorted() === "asc")}
            >
             <T get={(t) => t.teacher.col.title} />
             <ArrowUpDown className="ms-2 h-4 w-4"/>
            </Button>
        )
    },
  },
  {
    accessorKey: "price",
        header: ({column})=> {
        return(
            <Button
            variant="ghost"
            onClick={()=> column.toggleSorting(column.getIsSorted() === "asc")}
            >
             <T get={(t) => t.teacher.col.price} />
             <ArrowUpDown className="ms-2 h-4 w-4"/>
            </Button>
        )
    },
    cell: ({row})=> {
        const price = parseFloat(row.getValue("price") || "0")
        return <Price value={price} />
    }
  },
  {
    accessorKey: "isPublished",
        header: ({column})=> {
        return(
            <Button
            variant="ghost"
            onClick={()=> column.toggleSorting(column.getIsSorted() === "asc")}
            >
             <T get={(t) => t.teacher.col.published} />
             <ArrowUpDown className="ms-2 h-4 w-4"/>
            </Button>
        )
    },
    cell: ({row})=> {
        const isPublished = row.getValue("isPublished") || false

        return(
            <Badge variant={isPublished ? "sage" : "clay"}>
                {isPublished ? <T get={(t) => t.teacher.published} /> : <T get={(t) => t.teacher.draft} />}
            </Badge>
        )
    }
  },
  {
    id: "actions",
    cell: ({row})=> {
        const {id} = row.original

        return(
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-4 w-4">
                        <span className="sr-only"><T get={(t) => t.nav.openMenu} /></span>
                        <MoreHorizontal className="h-4 w-4"/>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <Link href={`/teacher/courses/${id}`}>
                    <DropdownMenuItem>
                        <Pencil className="h-4 w-4 me-2"/>
                        <T get={(t) => t.common.edit} />
                    </DropdownMenuItem>
                    </Link>
                </DropdownMenuContent>
            </DropdownMenu>
        )
    }
  }
]