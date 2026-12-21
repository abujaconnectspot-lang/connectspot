import Link from "next/link";
import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export type ButtonVariant = "primary" | "outline" | "soft" | "ghost" | "surface" | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-ink font-bold hover:bg-primary-soft active:bg-primary-dark shadow-[0_10px_28px_-14px_rgba(168,50,95,0.75)]",
  outline:
    "border border-pink-border bg-primary/[0.06] text-primary-soft hover:bg-primary/[0.13] hover:border-primary/50",
  soft: "bg-primary/15 text-primary-soft hover:bg-primary/25",
  ghost: "text-muted hover:text-white hover:bg-white/[0.06]",
  surface: "border border-border bg-surface-2/80 text-foreground hover:bg-surface-3 hover:border-border-strong",
  danger: "bg-danger text-[#22050b] font-bold hover:bg-[#ff738a]",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 px-3.5 text-[13px] gap-1.5 rounded-full",
  md: "h-11 px-5 text-sm gap-2 rounded-full",
  lg: "h-13 px-7 text-[15px] gap-2.5 rounded-full",
  icon: "size-10 rounded-full",
};

export function buttonClasses(
  variant: ButtonVariant = "primary",
  size: ButtonSize = "md",
  className?: string,
) {
  return cn(
    "inline-flex items-center justify-center whitespace-nowrap font-semibold transition-all duration-200 select-none",
    "disabled:pointer-events-none disabled:opacity-50",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
    variants[variant],
    sizes[size],
    className,
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "primary", size = "md", loading, leftIcon, rightIcon, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={buttonClasses(variant, size, className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : leftIcon}
      {children}
      {rightIcon}
    </button>
  );
});

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  className?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  external?: boolean;
  ariaLabel?: string;
  onClick?: () => void;
}

export function ButtonLink({
  href,
  children,
  className,
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  external,
  ariaLabel,
  onClick,
}: ButtonLinkProps) {
  const classes = buttonClasses(variant, size, className);
  if (external) {
    return (
      <a
        href={href}
        className={classes}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        onClick={onClick}
      >
        {leftIcon}
        {children}
        {rightIcon}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} aria-label={ariaLabel} onClick={onClick}>
      {leftIcon}
      {children}
      {rightIcon}
    </Link>
  );
}
