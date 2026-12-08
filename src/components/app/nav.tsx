"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  Compass,
  CreditCard,
  Heart,
  MessageCircle,
  Settings,
  ShieldCheck,
  UserRound,
  Video,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

export interface NavDestination {
  href: string;
  label: string;
  icon: typeof Compass;
  badge?: number;
  primary?: boolean;
}

export function buildDestinations({
  messages,
  notifications,
  isAdmin,
}: {
  messages: number;
  notifications: number;
  isAdmin: boolean;
}): NavDestination[] {
  return [
    { href: "/app/discover", label: "Discover", icon: Compass, primary: true },
    { href: "/app/likes", label: "Likes", icon: Heart, primary: true },
    { href: "/app/matches", label: "Matches", icon: MessageCircle, badge: messages, primary: true },
    { href: "/app/video", label: "Video dates", icon: Video },
    { href: "/app/profile", label: "Profile", icon: UserRound, primary: true },
    { href: "/app/notifications", label: "Notifications", icon: Bell, badge: notifications, primary: true },
    { href: "/app/billing", label: "Billing", icon: CreditCard },
    { href: "/app/safety", label: "Safety", icon: ShieldCheck },
    { href: "/app/settings", label: "Settings", icon: Settings },
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }] : []),
  ];
}

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Badge({ count }: { count?: number }) {
  if (!count || count <= 0) return null;
  return (
    <span className="ml-auto grid min-w-5 place-items-center rounded-full bg-primary px-1.5 text-[10px] font-bold leading-5 text-ink">
      {count > 99 ? "99+" : count}
    </span>
  );
}

export function AppSidebar({ destinations, displayName }: { destinations: NavDestination[]; displayName: string }) {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/8 bg-surface/60 px-4 py-6 backdrop-blur-xl lg:flex">
      <Logo href="/app/discover" size="sm" className="px-2" />
      <p className="mt-6 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-muted-2">
        {displayName || "Member"}
      </p>
      <nav aria-label="Member navigation" className="mt-3 flex flex-1 flex-col gap-1">
        {destinations.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-primary/12 text-white"
                  : "text-muted hover:bg-white/[0.05] hover:text-white",
              )}
            >
              <item.icon
                className={cn("size-[18px] shrink-0", active ? "text-primary" : "text-muted-2")}
                aria-hidden="true"
              />
              <span>{item.label}</span>
              <Badge count={item.badge} />
            </Link>
          );
        })}
      </nav>
      <div className="mt-4 rounded-2xl border border-white/8 bg-white/[0.02] p-3">
        <p className="text-xs font-semibold text-white">Keep it real</p>
        <p className="mt-1 text-[11px] leading-relaxed text-muted-2">
          Report anything that feels off. Support reviews every report.
        </p>
      </div>
    </aside>
  );
}

const MOBILE_HREFS = ["/app/discover", "/app/likes", "/app/matches", "/app/profile"];

export function AppMobileNav({ destinations }: { destinations: NavDestination[] }) {
  const pathname = usePathname();
  const items = destinations.filter(
    (item) => MOBILE_HREFS.includes(item.href) || item.href === "/app/notifications",
  );
  return (
    <nav
      aria-label="Member navigation"
      className="safe-bottom fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-background/90 backdrop-blur-xl lg:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 px-1">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "relative flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition-colors",
                active ? "text-primary" : "text-muted-2",
              )}
            >
              <item.icon className="size-5" aria-hidden="true" />
              <span>{item.label === "Notifications" ? "Alerts" : item.label}</span>
              {item.badge && item.badge > 0 ? (
                <span className="absolute right-[22%] top-1.5 size-2 rounded-full bg-primary" aria-hidden="true" />
              ) : null}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
