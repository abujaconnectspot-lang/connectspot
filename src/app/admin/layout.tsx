import { isSupabaseConfigured } from "@/lib/env";
import { requireModerator } from "@/lib/auth/session";
import { ConfigurationRequired } from "@/components/shared/configuration-required";
import { AdminSidebar, AdminMobileNav, buildAdminDestinations } from "@/components/admin/nav";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) {
    return <ConfigurationRequired area="The admin area" />;
  }

  const state = await requireModerator();
  const destinations = buildAdminDestinations(state.isAdmin);
  const displayName = state.profile?.display_name ?? state.user?.email ?? "Moderator";
  const role = state.isAdmin ? "Administrator" : "Moderator";

  return (
    <div className="min-h-dvh bg-background">
      <AdminSidebar destinations={destinations} displayName={displayName} role={role} />
      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-white/8 bg-background/85 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-primary">Operations</p>
              <p className="font-heading text-sm font-bold text-white">Abuja Connect Spot admin</p>
            </div>
            <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[11px] font-semibold text-muted">
              {role}
            </span>
          </div>
        </header>
        <main id="main" className="mx-auto max-w-7xl px-4 pb-24 pt-6 sm:px-6 lg:px-8 lg:pb-12">
          {children}
        </main>
      </div>
      <AdminMobileNav destinations={destinations} />
    </div>
  );
}
