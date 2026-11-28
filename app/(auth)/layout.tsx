import type { Metadata } from "next";
import { LanguageSwitch } from "@/components/LanguageSwitch";

export const metadata: Metadata = {
    robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="relative flex items-center justify-center min-h-dvh px-4 py-16">
            <div className="absolute end-4 top-4 pt-[env(safe-area-inset-top,0px)]">
                <LanguageSwitch />
            </div>
            {children}
        </div>
    );
}