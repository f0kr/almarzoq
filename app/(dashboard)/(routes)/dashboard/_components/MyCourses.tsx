"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Clock, LayoutGrid, LucideIcon } from "lucide-react";
import { CourseCard } from "@/components/CourseCard";
import { EmptyState } from "@/components/EmptyState";
import { IconBadge } from "@/components/IconBadge";
import { cn } from "@/lib/utils";
import { useI18n } from "@/components/providers/I18nProvider";
import type { Dictionary } from "@/lib/i18n/dictionaries";

export type DashboardCourseItem = {
    id: string;
    title: string;
    imageUrl: string;
    chaptersLength: number;
    price: number;
    progress: number | null;
    category: string;
    masters: { name: string; profileUrl?: string | null }[];
    status: "in-progress" | "completed";
};

type Filter = "all" | "in-progress" | "completed";

const buildFilters = (t: Dictionary["dashboard"]): {
    value: Filter;
    label: string;
    icon: LucideIcon;
    variant?: "default" | "success";
    empty: { title: string; description: string };
}[] => [
    {
        value: "all",
        label: t.allCourses,
        icon: LayoutGrid,
        empty: {
            title: t.emptyAllTitle,
            description: t.emptyAllBody,
        },
    },
    {
        value: "in-progress",
        label: t.inProgress,
        icon: Clock,
        empty: {
            title: t.emptyProgressTitle,
            description: t.emptyProgressBody,
        },
    },
    {
        value: "completed",
        label: t.completed,
        icon: CheckCircle2,
        variant: "success",
        empty: {
            title: t.emptyCompletedTitle,
            description: t.emptyCompletedBody,
        },
    },
];

export default function MyCourses({ items }: { items: DashboardCourseItem[] }) {
    const [filter, setFilter] = useState<Filter>("all");
    const { t } = useI18n();
    const filters = useMemo(() => buildFilters(t.dashboard), [t]);

    const counts = useMemo(
        () => ({
            all: items.length,
            "in-progress": items.filter((i) => i.status === "in-progress").length,
            completed: items.filter((i) => i.status === "completed").length,
        }),
        [items]
    );

    const visible = useMemo(
        () => (filter === "all" ? items : items.filter((i) => i.status === filter)),
        [items, filter]
    );

    const active = filters.find((f) => f.value === filter)!;

    return (
        <div className="space-y-6">
            <div
                role="tablist"
                aria-label={t.dashboard.filterCourses}
                className="grid grid-cols-1 gap-4 sm:grid-cols-3"
            >
                {filters.map((f) => {
                    const isActive = f.value === filter;
                    const count = counts[f.value];
                    return (
                        <button
                            key={f.value}
                            role="tab"
                            type="button"
                            aria-selected={isActive}
                            onClick={() => setFilter(f.value)}
                            className={cn(
                                "flex items-center gap-x-3.5 rounded-2xl border bg-card p-4 text-start transition",
                                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                isActive
                                    ? "border-clay shadow-sm ring-1 ring-clay"
                                    : "border-beige hover:border-tan hover:bg-paper"
                            )}
                        >
                            <IconBadge variant={f.variant} icon={f.icon} />
                            <div className="min-w-0">
                                <p className="text-[13px] text-grey">{f.label}</p>
                                <p className="font-serif text-xl font-semibold">
                                    {t.dashboard.courses(count)}
                                </p>
                            </div>
                        </button>
                    );
                })}
            </div>

            {visible.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {visible.map((item) => (
                        <CourseCard
                            key={item.id}
                            id={item.id}
                            title={item.title}
                            imageUrl={item.imageUrl}
                            chaptersLength={item.chaptersLength}
                            price={item.price}
                            progress={item.progress}
                            category={item.category}
                            masters={item.masters}
                        />
                    ))}
                </div>
            ) : (
                <EmptyState
                    className="mt-10"
                    title={active.empty.title}
                    description={active.empty.description}
                />
            )}
        </div>
    );
}
