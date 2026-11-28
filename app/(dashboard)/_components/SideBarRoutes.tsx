'use client';

import SideItem from './SideItem';
import {Layout, Compass, List, BarChart, Group, PersonStanding, InfoIcon, GroupIcon, Tags, Newspaper, } from 'lucide-react'
import { usePathname } from 'next/navigation';
import { FaChalkboardTeacher } from 'react-icons/fa';
import { useI18n } from '@/components/providers/I18nProvider';
import type { Dictionary } from '@/lib/i18n/dictionaries';


type NavKey = keyof Dictionary['nav'];

const guestRoutes: { icon: React.ComponentType<any>; label: NavKey; href: string }[] = [
    {
        icon: Layout,
        label: 'dashboard',
        href: '/dashboard', 
    },

    {
        icon: Compass,
        label: 'courses',
        href: '/', 
    },
    
    {
        icon: FaChalkboardTeacher,
        label: 'masters',
        href: '/masters',
    },

    {
        icon: Newspaper,
        label: 'journal',
        href: '/journal',
    },

    {
        icon: InfoIcon,
        label: 'aboutUs',
        href: '/about-us',
    },
]

const teacherRoutes: { icon: React.ComponentType<any>; label: NavKey; href: string }[] = [
    {
        icon: List,
        label: 'courses',
        href: '/teacher/courses', 
    },
    {
        icon: BarChart,
        label: 'analytics',
        href: '/teacher/analytics', 
    },
        {
        icon: Group,
        label: 'categories',
        href: '/teacher/categories',
    },
    {
        icon: PersonStanding ,
        label: 'students',
        href: '/teacher/students',
    },
    {
        icon: FaChalkboardTeacher,
        label: 'masters',
        href: '/teacher/masters',
    },
    {
        icon: GroupIcon,
        label: 'groups',
        href: '/teacher/groups',
    },
    {
        icon: Newspaper,
        label: 'journal',
        href: '/teacher/journal',
    },
    {
        icon: Tags,
        label: 'journalCategories',
        href: '/teacher/journal/categories',
    }
]

const SideBarRoutes = ({ onRouteClick }: { onRouteClick?: () => void }) => {
    const pathname = usePathname()
    const { t } = useI18n()
    const isTeacherPage = pathname?.startsWith('/teacher')
    const routes = isTeacherPage ? teacherRoutes : guestRoutes

    return (
        <div className='flex flex-col w-full'>
            {routes.map((route) => (
                <SideItem
                    key={route.href}
                    icon={route.icon}
                    label={t.nav[route.label]}
                    href={route.href}
                    onClick={onRouteClick}
                />
            ))}
        </div>
    );
};

export default SideBarRoutes;