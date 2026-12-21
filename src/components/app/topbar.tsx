"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Bell,
  ChevronDown,
  CreditCard,
  LogOut,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TITLES: Record<string, string> = {
  "/app/discover": "Discover",
  "/app/likes": "Likes",
  "/app/matches": "Matches",
  "/app/video": "Video dates",
  "/app/profile": "Your profile",
  "/app/notifications": "Notifications",
  "/app/billing": "Billing",
  "/app/safety": "Safety centre",
  "/app/settings": "Settings",
  "/app/verification": "Verification",
  "/app/onboarding": "Set up your profile",
};

export function AppTopbar({
  displayName,
  email,
  avatarUrl,
  isAdmin,
  isSubscribed,
  planLabel,
  notificationCount,
}: {
  displayName: string;
  email: string;
  avatarUrl: string | null;
  isAdmin: boolean;
  isSubscribed: boolean;
  planLabel: string;
  notificationCount: number;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const title =
    Object.entries(TITLES).find(([href]) => pathname === href || pathname.startsWith(`${href}/`))?.[1] ??
    "Abuja Connect Spot";

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-30 border-b border-white/8 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="font-heading text-lg font-bold text-white lg:text-xl">{title}</span>
          {!isSubscribed ? (
            <Badge variant="warning" className="hidden sm:inline-flex">
              Free account
            </Badge>
          ) : null}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/app/notifications"
            aria-label={
              notificationCount > 0
                ? `Notifications, ${notificationCount} unread`
                : "Notifications"
            }
            className="relative grid size-10 place-items-center rounded-full border border-white/10 text-muted transition-colors hover:bg-white/5 hover:text-white"
          >
            <Bell className="size-[18px]" aria-hidden="true" />
            {notificationCount > 0 ? (
              <span className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[9px] font-bold leading-4 text-ink">
                {notificationCount > 9 ? "9+" : notificationCount}
              </span>
            ) : null}
          </Link>

          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-haspopup="menu"
              aria-expanded={open}
              className="flex items-center gap-2 rounded-full border border-white/10 py-1 pl-1 pr-2 transition-colors hover:bg-white/5"
            >
              <Avatar name={displayName} src={avatarUrl} size="sm" />
              <span className="hidden max-w-28 truncate text-sm font-semibold text-white sm:block">
                {displayName.split(" ")[0]}
              </span>
              <ChevronDown className={cn("size-4 text-muted-2 transition-transform", open && "rotate-180")} aria-hidden="true" />
            </button>

            {open ? (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 overflow-hidden rounded-2xl border border-white/10 bg-surface shadow-2xl"
              >
                <div className="border-b border-white/8 p-4">
                  <p className="truncate text-sm font-bold text-white">{displayName}</p>
                  <p className="truncate text-xs text-muted-2">{email}</p>
                  <div className="mt-2 flex items-center gap-1.5">
                    {isSubscribed ? (
                      <Badge variant="soft">
                        <Sparkles className="size-3" aria-hidden="true" /> {planLabel}
                      </Badge>
                    ) : (
                      <Badge variant="warning">No active membership</Badge>
                    )}
                  </div>
                </div>
                <div className="p-1.5">
                  <MenuLink href="/app/profile" icon={UserRound} label="Your profile" />
                  <MenuLink href="/app/billing" icon={CreditCard} label="Billing & membership" />
                  <MenuLink href="/app/settings" icon={Settings} label="Settings" />
                  {isAdmin ? <MenuLink href="/admin" icon={ShieldCheck} label="Admin dashboard" /> : null}
                </div>
                <div className="border-t border-white/8 p-1.5">
                  <form action="/auth/signout" method="post">
                    <button
                      type="submit"
                      role="menuitem"
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-white"
                    >
                      <LogOut className="size-4" aria-hidden="true" /> Sign out
                    </button>
                  </form>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {!isSubscribed ? (
        <div className="flex flex-wrap items-center justify-center gap-2 border-t border-warning/20 bg-warning/[0.06] px-4 py-2 text-center text-[12px] text-warning sm:text-xs">
          <span>Your profile is live, but discovery and chat need active membership.</span>
          <ButtonLink href="/app/billing" size="sm" variant="outline" className="h-7 px-3 text-[11px]">
            Subscribe
          </ButtonLink>
        </div>
      ) : null}
    </header>
  );
}

function MenuLink({
  href,
  icon: Icon,
  label,
}: {
  href: string;
  icon: typeof UserRound;
  label: string;
}) {
  return (
    <Link
      href={href}
      role="menuitem"
      className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition-colors hover:bg-white/5 hover:text-white"
    >
      <Icon className="size-4" aria-hidden="true" /> {label}
    </Link>
  );
}
