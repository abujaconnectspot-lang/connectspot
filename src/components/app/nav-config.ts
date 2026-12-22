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
