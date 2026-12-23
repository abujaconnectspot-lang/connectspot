import { BadgeCheck } from "lucide-react";
import { cn, getInitials } from "@/lib/utils";

const gradients = [
  "from-[#5b1b3d] to-[#241126]",
  "from-[#3a203f] to-[#17101d]",
  "from-[#4b2130] to-[#1a0f17]",
  "from-[#1f3b3a] to-[#101a1c]",
  "from-[#4a3320] to-[#1d150f]",
  "from-[#2b2b52] to-[#12121f]",
];

function hashString(value: string) {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) | 0;
  }
  return Math.abs(hash);
}

type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";

const sizeClasses: Record<AvatarSize, string> = {
  xs: "size-7 text-[10px]",
  sm: "size-9 text-xs",
  md: "size-11 text-sm",
  lg: "size-16 text-lg",
  xl: "size-24 text-2xl",
};

export function Avatar({
  name,
  src,
  id,
  size = "md",
  verified = false,
  className,
  alt,
}: {
  name?: string | null;
  src?: string | null;
  id?: string;
  size?: AvatarSize;
  verified?: boolean;
  className?: string;
  alt?: string;
}) {
  const gradient = gradients[hashString(id ?? name ?? "abuja") % gradients.length];

  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-gradient-to-br font-semibold text-foreground/80",
        gradient,
        sizeClasses[size],
        className,
      )}
    >
      {src ? (
        // Signed URLs are short-lived and must not be cached by the optimizer.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt ?? name ?? "Member photo"}
          className="size-full object-cover"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : (
        <span aria-hidden="true">{getInitials(name)}</span>
      )}
      {verified ? (
        <span className="absolute -bottom-0.5 -right-0.5 rounded-full bg-background p-0.5">
          <BadgeCheck className="size-4 text-primary" aria-label="Verified member" />
        </span>
      ) : null}
    </span>
  );
}
