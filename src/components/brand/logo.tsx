import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/constants";
import { cn } from "@/lib/utils";

const logoSizes = {
  sm: "h-8 w-auto",
  md: "h-10 w-auto",
  lg: "h-14 w-auto",
} as const;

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
  const inner = (
    <span className={cn("inline-flex flex-col gap-1", className)}>
      <LogoMark className={cn(logoSizes[size], markClassName)} />
      {showTagline ? (
        <span className="pl-0.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-primary-soft">
          {SITE.tagline}
        </span>
      ) : null}
    </span>
  );

  if (!href) return inner;
  return (
    <Link href={href} aria-label={`${SITE.name} home`} className="inline-flex rounded-lg">
      {inner}
    </Link>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <Image
      src="/abuja-connect-spot-logo.png"
      alt={SITE.name}
      width={320}
      height={292}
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
