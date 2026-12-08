"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Flag,
  HelpCircle,
  Image,
  LayoutDashboard,
  ScrollText,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

export interface AdminDestination {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
}

export function buildAdminDestinations(isAdmin: boolean): AdminDestination[] {
  const destinations: AdminDestination[] = [
    { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
    { href: "/admin/reports", label: "Reports", icon: Flag },
    { href: "/admin/verifications", label: "Verifications", icon: BadgeCheck },
    { href: "/admin/photos", label: "Photos", icon: Image },
    { href: "/admin/users", label: "Members", icon: Users, adminOnly: true },
    { href: "/admin/stories", label: "Stories", icon: Sparkles, adminOnly: true },
    { href: "/admin/success-stories", label: "Success stories", icon: Sparkles, adminOnly: true },
    { href: "/admin/faqs", label: "FAQs", icon: HelpCircle, adminOnly: true },
    { href: "/admin/settings", label: "Settings", icon: Settings, adminOnly: true },
    { href: "/admin/audit", label: "Audit log", icon: ScrollText, adminOnly: true },
  ];
  return destinations.filter((destination) => !destination.adminOnly || isAdmin);
}

function isActive(pathname: string, href: string) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminSidebar({
  destinations,
  displayName,
  role,
}: {
  destinations: AdminDestination[];
  displayName: string;
  role: string;
}) {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-white/8 bg-surface/60 px-4 py-6 backdrop-blur-xl lg:flex">
      <Logo href="/admin" size="sm" className="px-2" />
      <div className="mt-6 flex items-center gap-2 px-3">
        <span className="grid size-7 place-items-center rounded-lg bg-primary/12 text-primary">
          <ShieldCheck className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-white">{displayName}</p>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary-soft">{role}</p>
        </div>
      </div>
      <nav aria-label="Admin navigation" className="mt-4 flex flex-1 flex-col gap-1">
        {destinations.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                active ? "bg-primary/12 text-white" : "text-muted hover:bg-white/[0.05] hover:text-white",
              )}
            >
              <item.icon
                className={cn("size-[18px] shrink-0", active ? "text-primary" : "text-muted-2")}
                aria-hidden="true"
              />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <Link
        href="/app/discover"
        className="mt-3 flex items-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold text-muted transition-colors hover:bg-white/[0.05] hover:text-white"
      >
        <ArrowLeft className="size-4" aria-hidden="true" /> Back to member area
      </Link>
    </aside>
  );
}

export function AdminMobileNav({ destinations }: { destinations: AdminDestination[] }) {
  const pathname = usePathname();
  const items = destinations.slice(0, 5);
  return (
    <nav
      aria-label="Admin navigation"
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
                "flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition-colors",
                active ? "text-primary" : "text-muted-2",
              )}
            >
              <item.icon className="size-5" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
