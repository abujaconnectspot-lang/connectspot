import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  href = "/",
  className,
  markClassName,
  showTagline = false,
  size = "md",
}: {
  href?: string | null;
  className?: string;
  markClassName?: string;
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const markSizes = { sm: "size-8", md: "size-10", lg: "size-14" } as const;
  const textSizes = { sm: "text-lg", md: "text-xl", lg: "text-3xl" } as const;

  const inner = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark className={cn(markSizes[size], markClassName)} />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-serif font-semibold tracking-[-0.01em] text-white",
            textSizes[size],
          )}
        >
          Abuja Hook Spot
        </span>
        {showTagline ? (
          <span className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.28em] text-primary-soft/80">
            Where love meets in Abuja
          </span>
        ) : (
          <span className="mt-1 flex items-center gap-1.5" aria-hidden="true">
            <span className="h-px w-5 bg-primary/60" />
            <Flourish className="h-1.5 w-10 text-primary/80" />
            <span className="h-px w-2 bg-primary/40" />
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} aria-label="Abuja Hook Spot home" className="inline-flex rounded-lg">
      {inner}
    </Link>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/abuja-connect-spot-logo.png"
      alt="Abuja Hook Spot logo"
      width={160}
      height={160}
      className={cn("shrink-0 object-contain", className)}
      priority
    />
  );
}

export function Flourish({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 12" fill="none" className={className} aria-hidden="true">
      <path
        d="M1 7c14 5 30 4 45-1 9-3 19-4 33-1"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <path d="M18 8c3-3 6-4 10-5M40 4c2-3 5-4 9-5M58 4c2-2 4-3 7-4" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      <circle cx="17" cy="4.5" r="1.2" fill="currentColor" />
      <circle cx="45" cy="1.5" r="1" fill="currentColor" />
      <circle cx="66" cy="1.5" r="1.1" fill="currentColor" />
    </svg>
  );
}
