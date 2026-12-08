import type { HTMLAttributes, ReactNode } from "react";
import { BadgeCheck, Gem, ShieldCheck, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

type BadgeVariant = "primary" | "soft" | "success" | "warning" | "danger" | "neutral" | "outline";

const badgeStyles: Record<BadgeVariant, string> = {
  primary: "bg-primary text-ink",
  soft: "bg-primary/14 text-primary-soft border border-pink-border/70",
  success: "bg-success/12 text-success border border-success/25",
  warning: "bg-warning/12 text-warning border border-warning/25",
  danger: "bg-danger/12 text-danger border border-danger/25",
  neutral: "bg-white/[0.06] text-muted border border-white/10",
  outline: "border border-white/15 text-muted",
};

export function Badge({
  children,
  variant = "neutral",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { variant?: BadgeVariant }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none tracking-wide",
        badgeStyles[variant],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export function PillBadge({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-pink-border bg-primary/[0.08] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-primary-soft",
        className,
      )}
    >
      <Sparkles className="size-3.5" aria-hidden="true" />
      {children}
    </span>
  );
}

export function VerifiedBadge({
  idVerified = false,
  showLabel = false,
  className,
}: {
  idVerified?: boolean;
  showLabel?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-primary/15 text-primary-soft",
        showLabel ? "px-2 py-1 text-[11px] font-semibold" : "p-1",
        className,
      )}
      title={idVerified ? "ID verified" : "Selfie verified"}
    >
      <BadgeCheck className="size-4" aria-hidden="true" />
      {showLabel ? <span>{idVerified ? "ID verified" : "Verified"}</span> : <span className="sr-only">{idVerified ? "ID verified" : "Selfie verified"}</span>}
    </span>
  );
}

export function PremiumBadge({ className }: { className?: string }) {
  return (
    <Badge variant="soft" className={cn("gap-1", className)}>
      <Gem className="size-3" aria-hidden="true" /> Premium
    </Badge>
  );
}

export function SafetyBadge({ className }: { className?: string }) {
  return (
    <Badge variant="success" className={cn("gap-1", className)}>
      <ShieldCheck className="size-3" aria-hidden="true" /> Safe & private
    </Badge>
  );
}
