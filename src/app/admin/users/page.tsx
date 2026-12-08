import type { Metadata } from "next";
import { Users } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminUsers } from "@/lib/data/admin";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { UserActions } from "@/components/admin/moderation-actions";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Members",
};

export const dynamic = "force-dynamic";

const STATUS_VARIANT = {
  active: "success",
  suspended: "warning",
  banned: "danger",
  deleted: "neutral",
  unknown: "neutral",
} as const;

const STATUSES = ["all", "active", "suspended", "banned", "deleted"] as const;

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const state = await requireAdmin();
  const params = await searchParams;
  const rawStatus = Array.isArray(params.status) ? params.status[0] : params.status;
  const status = STATUSES.includes(rawStatus as (typeof STATUSES)[number])
    ? (rawStatus as (typeof STATUSES)[number])
    : "all";
  const query = (Array.isArray(params.q) ? params.q[0] : params.q) ?? "";
  const users = await getAdminUsers(query, status);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Members</h1>
          <p className="mt-1 text-sm text-muted">Search, review and action member accounts. All changes are audited.</p>
        </div>
        <form action="/admin/users" className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            name="q"
            defaultValue={query}
            placeholder="Search display name"
            className="h-9 rounded-full border border-white/10 bg-black/25 px-4 text-xs text-white placeholder:text-muted-2 focus:border-primary/50 focus:outline-none"
          />
          <select
            name="status"
            defaultValue={status}
            className="h-9 rounded-full border border-white/10 bg-black/25 px-3 text-xs text-white focus:border-primary/50 focus:outline-none"
          >
            {STATUSES.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "All statuses" : item}
              </option>
            ))}
          </select>
          <button type="submit" className="h-9 rounded-full bg-primary px-4 text-xs font-bold text-ink">
            Filter
          </button>
        </form>
      </div>

      {users.length === 0 ? (
        <EmptyState icon={<Users className="size-6" />} title="No members found" description="Try a different search term or status." />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-white/8 text-[11px] uppercase tracking-wide text-muted-2">
                <tr>
                  <th className="px-4 py-3 font-semibold">Member</th>
                  <th className="px-4 py-3 font-semibold">Area</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Joined</th>
                  <th className="px-4 py-3 font-semibold">Last sign-in</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {users.map((user) => (
                  <tr key={user.id} className="align-top">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-white">{user.display_name ?? "Unnamed member"}</p>
                      <p className="text-[11px] text-muted-2">{user.email ?? user.id.slice(0, 8)}</p>
                    </td>
                    <td className="px-4 py-3 text-muted">{user.area ?? "—"}</td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_VARIANT[user.status] ?? "neutral"}>{user.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={user.role === "admin" ? "soft" : "neutral"}>{user.role}</Badge>
                    </td>
                    <td className="px-4 py-3 text-muted">{formatDate(user.created_at)}</td>
                    <td className="px-4 py-3 text-muted">{formatDate(user.last_sign_in_at)}</td>
                    <td className="px-4 py-3 text-right">
                      <UserActions
                        userId={user.id}
                        status={user.status}
                        role={user.role}
                        isSelf={user.id === state.user?.id}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
