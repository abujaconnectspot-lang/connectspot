import type { Metadata } from "next";
import { ScrollText } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { getAuditLog } from "@/lib/data/admin";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Audit log",
};

export const dynamic = "force-dynamic";

export default async function AdminAuditPage() {
  await requireAdmin();
  const rows = await getAuditLog();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Audit log</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          A record of moderation and administrative actions. Never includes passwords, payment card details or
          private message content.
        </p>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          icon={<ScrollText className="size-6" />}
          title="No audit entries yet"
          description="Actions taken in the admin area will be recorded here."
        />
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left text-sm">
              <thead className="border-b border-white/8 text-[11px] uppercase tracking-wide text-muted-2">
                <tr>
                  <th className="px-4 py-3 font-semibold">When</th>
                  <th className="px-4 py-3 font-semibold">Actor</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Target</th>
                  <th className="px-4 py-3 font-semibold">Metadata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {rows.map((row) => (
                  <tr key={row.id} className="align-top">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-2">
                      {formatDateTime(row.created_at)}
                    </td>
                    <td className="px-4 py-3 text-xs text-white">{row.actor_name ?? "System"}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-primary-soft">{row.action}</td>
                    <td className="px-4 py-3 text-xs text-muted">
                      {row.target_type ? `${row.target_type}: ` : ""}
                      {row.target_id ?? "—"}
                    </td>
                    <td className="max-w-[320px] px-4 py-3">
                      <code className="block break-words whitespace-pre-wrap text-[11px] text-muted-2">
                        {Object.keys(row.metadata ?? {}).length > 0 ? JSON.stringify(row.metadata) : "—"}
                      </code>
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
