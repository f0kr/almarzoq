"use client"

import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/format"
import axios from "axios"
import { useState } from "react"
import toast from "react-hot-toast"
import { useI18n } from "@/components/providers/I18nProvider"

interface CourseEnrollButtonProps {
    price: number
    courseId: string
}

export const CourseEnrollButton = ({
price,
courseId
}: CourseEnrollButtonProps)=> {
    const [isLoading, setIsLoading] = useState(false)
    const { t, locale } = useI18n()

    const onClick = async ()=> {
        try{
            setIsLoading(true)
            const response = await axios.post(`/api/courses/${courseId}/checkout`)

            window.location.assign(response.data.url)
        }catch (error) {
            toast.error(t.common.somethingWentWrong)
        }finally {
            setIsLoading(false)
        }
    }
    return(
        <Button
        onClick={onClick}
        disabled={isLoading}
        size="sm"
        className="w-full md:w-auto"
        >
            {t.course.enrollFor(formatPrice(price, locale))}
        </Button>
    )
}