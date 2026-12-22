export type NavIconName =
  | "compass"
  | "heart"
  | "message"
  | "video"
  | "user"
  | "bell"
  | "credit-card"
  | "shield"
  | "settings";

export interface NavDestination {
  href: string;
  label: string;
  icon: NavIconName;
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
    { href: "/app/discover", label: "Discover", icon: "compass", primary: true },
    { href: "/app/likes", label: "Likes", icon: "heart", primary: true },
    { href: "/app/matches", label: "Matches", icon: "message", badge: messages, primary: true },
    { href: "/app/video", label: "Video dates", icon: "video" },
    { href: "/app/profile", label: "Profile", icon: "user", primary: true },
    { href: "/app/notifications", label: "Notifications", icon: "bell", badge: notifications, primary: true },
    { href: "/app/billing", label: "Billing", icon: "credit-card" },
    { href: "/app/safety", label: "Safety", icon: "shield" },
    { href: "/app/settings", label: "Settings", icon: "settings" },
    ...(isAdmin ? [{ href: "/admin", label: "Admin", icon: "shield" as const }] : []),
  ];
}
