"use client"

import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger,  } from "@/components/ui/sheet";
import Sidebar from "./Sidebar";
import { useState } from "react";
import { useI18n } from "@/components/providers/I18nProvider";


export default function MobileSideBar() {

    const [open, setOpen] = useState(false);
    const { dir, t } = useI18n();

    return(
        <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger aria-label={t.nav.openMenu} className="md:hidden pe-4 hover:opacity-75 transition">
                 <Menu/>
            </SheetTrigger>
            {/* Radix sides are physical: open from the reading-start edge. */}
            <SheetContent side={dir === "rtl" ? "right" : "left"} className="p-0 bg-sidebar">
                <Sidebar onRouteClick={() => setOpen(false)}/>
            </SheetContent>
        </Sheet>
    )
}