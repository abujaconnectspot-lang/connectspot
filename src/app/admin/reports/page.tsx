import type { Metadata } from "next";
import Link from "next/link";
import { Flag } from "lucide-react";
import { requireModerator } from "@/lib/auth/session";
import { getAdminReports } from "@/lib/data/admin";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ReportActions } from "@/components/admin/moderation-actions";
import { REPORT_REASONS } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";
import type { ReportStatus } from "@/types";

export const metadata: Metadata = {
  title: "Reports",
};

export const dynamic = "force-dynamic";

const STATUSES: Array<{ value: ReportStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "reviewing", label: "Reviewing" },
  { value: "resolved", label: "Resolved" },
  { value: "dismissed", label: "Dismissed" },
];

const STATUS_VARIANT = {
  open: "danger",
  reviewing: "warning",
  resolved: "success",
  dismissed: "neutral",
} as const;

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireModerator();
  const params = await searchParams;
  const raw = Array.isArray(params.status) ? params.status[0] : params.status;
  const status = STATUSES.some((item) => item.value === raw) ? (raw as ReportStatus | "all") : "open";
  const reports = await getAdminReports(status);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Reports</h1>
          <p className="mt-1 text-sm text-muted">Investigate, update the reporter, and document every decision.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {STATUSES.map((item) => (
            <Link
              key={item.value}
              href={`/admin/reports?status=${item.value}`}
              className={
                status === item.value
                  ? "rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-ink"
                  : "rounded-full border border-white/10 px-3 py-1.5 text-xs font-semibold text-muted hover:border-white/25 hover:text-white"
              }
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>

      {reports.length === 0 ? (
        <EmptyState icon={<Flag className="size-6" />} title="No reports in this view" description="Try another status filter." />
      ) : (
        <div className="space-y-3">
          {reports.map((report) => (
            <Card key={report.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-white">
                      {REPORT_REASONS.find((reason) => reason.value === report.reason)?.label ?? report.reason}
                    </h2>
                    <Badge variant={STATUS_VARIANT[report.status as keyof typeof STATUS_VARIANT] ?? "neutral"}>{report.status}</Badge>
                    <Badge variant="outline">{report.target_type}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-2">
                    Reported: {report.target?.display_name ?? report.target_user_id} · By:{" "}
                    {report.reporter?.display_name ?? report.reporter_id} · {formatDateTime(report.created_at)}
                  </p>
                  {report.details ? (
                    <p className="mt-2 max-w-3xl whitespace-pre-wrap rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2 text-xs leading-relaxed text-muted">
                      {report.details}
                    </p>
                  ) : null}
                  {report.resolution_note ? (
                    <p className="mt-2 text-xs text-muted-2">
                      <span className="font-semibold text-white/80">Internal note:</span> {report.resolution_note}
                    </p>
                  ) : null}
                </div>
                <ReportActions reportId={report.id} status={report.status} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
