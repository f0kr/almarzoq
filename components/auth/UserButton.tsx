"use client";

import Image from "next/image";
import Link from "next/link";
import { LogOut, UserCog } from "lucide-react";
import { useSession } from "@/components/providers/SessionProvider";
import { useI18n } from "@/components/providers/I18nProvider";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function UserButton() {
  const { user, signOut } = useSession();
  const { t } = useI18n();

  if (!user) return null;

  const initial = (user.name?.trim() || user.email)[0]?.toUpperCase() ?? "?";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label={t.nav.accountMenu}
          className="relative flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-primary-foreground text-sm font-semibold shadow-sm transition hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {user.imageUrl ? (
            <Image
              alt=""
              src={user.imageUrl}
              fill
              sizes="32px"
              className="object-cover"
            />
          ) : (
            initial
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex items-center gap-2.5">
            <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary text-primary-foreground text-sm font-semibold">
              {user.imageUrl ? (
                <Image
                  alt=""
                  src={user.imageUrl}
                  fill
                  sizes="36px"
                  className="object-cover"
                />
              ) : (
                initial
              )}
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              {user.name && (
                <span className="truncate text-sm font-medium">{user.name}</span>
              )}
              <span className="truncate text-xs text-muted-foreground">
                {user.email}
              </span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard/profile">
            <UserCog className="h-4 w-4 me-2" />
            {t.nav.editProfile}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => signOut()}>
          <LogOut className="h-4 w-4 me-2 rtl:rotate-180" />
          {t.common.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
