import type { ReactNode } from "react";
import { PillBadge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export function PageHero({
  eyebrow,
  title,
  description,
  children,
  align = "left",
  className,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <section className={cn("relative overflow-hidden border-b border-border bg-background pb-14 pt-12 sm:pb-20 sm:pt-16", className)}>
      <div className="pointer-events-none absolute inset-0 page-glow" aria-hidden="true" />
      <div className={cn("container-page relative", align === "center" && "text-center")}>
        <div className={cn("max-w-3xl", align === "center" && "mx-auto")}>
          {eyebrow ? <PillBadge>{eyebrow}</PillBadge> : null}
          <h1 className="mt-5 font-heading text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-6xl">
            {title}
          </h1>
          {description ? (
            <div className="mt-5 max-w-2xl text-[15px] leading-relaxed text-muted sm:text-lg">
              {description}
            </div>
          ) : null}
          {children ? <div className="mt-8">{children}</div> : null}
        </div>
      </div>
    </section>
  );
}
