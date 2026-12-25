"use client"

import { useAuth, useUser } from "@/components/providers/SessionProvider"
import { SignInButton } from "@/components/auth/SignInButton"
import { UserButton } from "@/components/auth/UserButton"
import { LogOut, Presentation } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "./ui/button"
import { SearchInput } from "./SearchInput"
import { isTeacher } from "@/lib/teacher"
import { FaSignInAlt } from "react-icons/fa"
import { cn } from "@/lib/utils"
import { LanguageSwitch } from "./LanguageSwitch"
import { useI18n } from "@/components/providers/I18nProvider"

export default function NavBarRoutes() {
   
    const {userId} = useAuth()
    const {isSignedIn, isLoaded} = useUser()
    const pathname = usePathname()
    const { t, locale } = useI18n()

    if(!isLoaded) return null
    

    const isTeacherPage = pathname?.startsWith("/teacher")
    const isCoursePage = pathname?.includes("/courses")
    const isSearchPage = pathname === "/"

    return(
      <>
      {isSearchPage && (
        <div className="hidden md:block">
            <SearchInput/>
        </div>
      )}
            <div className={cn(`flex min-w-0 overflow-hidden whitespace-nowrap text-base sm:text-lg md:hidden lg:hidden font-serif`,
                            isCoursePage && 'hidden'
            )}>
            {locale === "ar" ? (
              <p>{t.meta.siteName}</p>
            ) : (
              <>
              <div className='text-center flex w-full'>Al<h1 className='italic text-primary me-1'>mrzoq</h1></div>
              <p>Academy</p>
              </>
            )}
            </div>
        <div className="flex shrink-0 gap-x-2 ms-auto ps-1 justify-center items-center">
            <LanguageSwitch />
            {isTeacherPage ? (
                <Link href="/">
                <Button size="sm" variant="ghost">
                    <LogOut className="h-4 w-4 me-2 rtl:rotate-180" />
                    {t.nav.exit}
                </Button>
                </Link>
            ): isCoursePage ? null : isTeacher(userId) ? (
                <Link href="/teacher/courses">
                {/* Icon only on phones: with the label, the row was wider than
                    the screen and pushed the account picture off its edge. */}
                <Button size="sm" variant="ghost" aria-label={t.nav.teacherMode} title={t.nav.teacherMode}>
                    <Presentation className="h-4 w-4 sm:hidden" />
                    <span className="hidden sm:inline">{t.nav.teacherMode}</span>
                </Button>
                </Link>
            ) : null}
            {!isSignedIn? (
            <SignInButton>

             <button className="px-4 py-1.5 bg-card text-clay border border-clay rounded-full text-sm font-semibold shadow-sm hover:bg-paper transition">
                {t.common.signInTitle}
             </button>
            </SignInButton>
            ): (
                <UserButton/>
            )}
        </div>      
        </>
    )
}