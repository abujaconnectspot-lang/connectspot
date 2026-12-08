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
    <svg
      viewBox="0 0 140 160"
      className={cn("shrink-0", className)}
      role="img"
      aria-label="Abuja Hook Spot"
    >
      <defs>
        <linearGradient id="ahs-logo-pink" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFC2DC" />
          <stop offset="0.55" stopColor="#FF5C9E" />
          <stop offset="1" stopColor="#C92A66" />
        </linearGradient>
        <filter id="ahs-logo-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="2.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter="url(#ahs-logo-glow)">
        <path
          d="M70 148c-4-3-52-38-52-75 0-20 16-33 34-27 8 3 14 9 18 16 4-7 10-13 18-16 18-6 34 7 34 27 0 37-48 72-52 75Z"
          fill="#0B0B10"
          stroke="url(#ahs-logo-pink)"
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        <path
          d="M43 68c7-7 17-6 23 1-9 1-16 6-20 14-4-5-6-10-3-15Z"
          fill="#ffffff"
          opacity="0.22"
        />
        <path
          d="M70 8c-10 0-17 7-17 17 0 13 17 29 17 29s17-16 17-29c0-10-7-17-17-17Z"
          fill="#FF5C9E"
          stroke="#FFC2DC"
          strokeWidth="1.6"
        />
        <circle cx="70" cy="25" r="5.5" fill="#0B0B10" />
      </g>
      <path d="M112 34l2.2 6 6 2.2-6 2.2-2.2 6-2.2-6-6-2.2 6-2.2Z" fill="#FFC2DC" opacity="0.9" />
    </svg>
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
