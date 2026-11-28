"use client"

import { cn } from "@/lib/utils"

import { Progress } from "./ui/progress"
import { useI18n } from "@/components/providers/I18nProvider"

interface CourseProgressProps {
    value: number
    variant?: "default" | "success"
    size?: "default" | "sm"
}

const colorByVariant = {
    default: "text-grey",
    success: "text-success"
}

const sizeByVariant = {
    default: "text-sm",
    sm: "text-xs"
}
 
export const CourseProgress = ({
    value,
    variant,
    size
}: CourseProgressProps) => {
    const { t } = useI18n()
    return(
        <div>
            <Progress
            className="h-2"
            value={value}
            variant={variant}
            />

            <p className={cn(
                "font-medium mt-2",
                colorByVariant[variant || "default"],
                sizeByVariant[size || "default"]
            )}>
                {value === 100 ? t.courseCard.completed : t.courseCard.percentComplete(Math.round(value))}
            </p>
        </div>
    )
}