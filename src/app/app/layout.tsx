import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/env";
import { requireAccess } from "@/lib/auth/session";
import { getMyPhotos, getNavBadges } from "@/lib/data/app";
import { ConfigurationRequired } from "@/components/shared/configuration-required";
import { AppSidebar, AppMobileNav } from "@/components/app/nav";
import { buildDestinations } from "@/components/app/nav-config";
import { AppTopbar } from "@/components/app/topbar";

export const dynamic = "force-dynamic";

export default async function MemberLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return <ConfigurationRequired area="The member area" />;
  }

  const state = await requireAccess();
  if (!state.user) redirect("/login");

  const [photos, badges] = await Promise.all([getMyPhotos(state.user.id), getNavBadges()]);
  const avatarUrl = photos[0]?.url ?? null;
  const displayName = state.profile?.display_name ?? "Member";
  const destinations = buildDestinations({
    messages: badges.messages,
    notifications: badges.notifications,
    isAdmin: state.isAdmin,
  });

  return (
    <div className="min-h-dvh bg-background">
      <AppSidebar destinations={destinations} displayName={displayName} />
      <div className="lg:pl-64">
        <AppTopbar
          displayName={displayName}
          email={state.user.email ?? ""}
          avatarUrl={avatarUrl}
          isAdmin={state.isAdmin}
          isSubscribed={state.isSubscribed}
          planLabel="Premium"
          notificationCount={badges.notifications}
        />
        <main id="main" className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:pb-12 lg:pt-8">
          {children}
        </main>
      </div>
      <AppMobileNav destinations={destinations} />
    </div>
  );
}
