import type { Metadata } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  CreditCard,
  Flag,
  HeartHandshake,
  MessageCircle,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
} from "lucide-react";
import { requireModerator } from "@/lib/auth/session";
import { getAdminMetrics, getAdminReports, getPendingVerifications } from "@/lib/data/admin";
import { Badge } from "@/components/ui/badge";
import { Card, CardBody, CardHeader, StatCard } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { formatDate, formatNaira, formatNumber } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Admin dashboard",
};

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireModerator();

  const [metrics, reports, verifications] = await Promise.all([
    getAdminMetrics(),
    getAdminReports("open"),
    getPendingVerifications(),
  ]);

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Good to see you</h1>
        <p className="mt-1 text-sm text-muted">
          Live numbers from the database. Nothing on this page is pre-filled or estimated.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Members" value={formatNumber(metrics.members)} hint="Onboarded, active accounts" icon={<Users className="size-4" />} />
        <StatCard
          label="Verified members"
          value={formatNumber(metrics.verified_members)}
          hint={
            metrics.members > 0
              ? `${Math.round((metrics.verified_members / metrics.members) * 100)}% of members`
              : "No members yet"
          }
          icon={<BadgeCheck className="size-4" />}
          accent="success"
        />
        <StatCard
          label="Active subscriptions"
          value={formatNumber(metrics.active_subscriptions)}
          hint={`MRR ${formatNaira(metrics.mrr_kobo)}`}
          icon={<CreditCard className="size-4" />}
        />
        <StatCard
          label="Revenue (30 days)"
          value={formatNaira(metrics.revenue_30d_kobo)}
          hint="Successful payments only"
          icon={<TrendingUp className="size-4" />}
          accent="success"
        />
        <StatCard label="New signups (30 days)" value={formatNumber(metrics.signups_30d)} icon={<UserPlus className="size-4" />} />
        <StatCard label="Cancellations (30 days)" value={formatNumber(metrics.churn_30d)} icon={<CreditCard className="size-4" />} accent="warning" />
        <StatCard label="Open reports" value={formatNumber(metrics.open_reports)} icon={<Flag className="size-4" />} accent={metrics.open_reports > 0 ? "danger" : "primary"} />
        <StatCard label="Pending verifications" value={formatNumber(metrics.pending_verifications)} icon={<ShieldCheck className="size-4" />} accent={metrics.pending_verifications > 0 ? "warning" : "primary"} />
        <StatCard label="Active matches" value={formatNumber(metrics.matches_total)} icon={<HeartHandshake className="size-4" />} />
        <StatCard label="Messages (24h)" value={formatNumber(metrics.messages_24h)} icon={<MessageCircle className="size-4" />} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2 p-5">
            <div>
              <h2 className="font-heading text-base font-bold text-white">Open reports</h2>
              <p className="mt-1 text-xs text-muted-2">Oldest first — every report needs a decision.</p>
            </div>
            <Link href="/admin/reports" className="text-xs font-semibold text-primary-soft hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardBody className="p-0">
            {reports.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-muted">No open reports. Nice.</p>
            ) : (
              <div className="divide-y divide-white/8">
                {reports.slice(0, 6).map((report) => (
                  <div key={report.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {report.reason.replace(/_/g, " ")}
                      </p>
                      <p className="truncate text-[11px] text-muted-2">
                        {report.target?.display_name ?? "Member"} · {formatDate(report.created_at)}
                      </p>
                    </div>
                    <Badge variant={report.status === "open" ? "danger" : "warning"}>{report.status}</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="flex flex-wrap items-center justify-between gap-2 p-5">
            <div>
              <h2 className="font-heading text-base font-bold text-white">Verification queue</h2>
              <p className="mt-1 text-xs text-muted-2">Approve or reject with a short reason.</p>
            </div>
            <Link href="/admin/verifications" className="text-xs font-semibold text-primary-soft hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardBody className="p-0">
            {verifications.length === 0 ? (
              <p className="px-5 py-8 text-center text-sm text-muted">Nothing waiting for review.</p>
            ) : (
              <div className="divide-y divide-white/8">
                {verifications.slice(0, 6).map((request) => (
                  <div key={request.id} className="flex items-center justify-between gap-3 px-5 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-white">
                        {request.profile?.display_name ?? "Member"}
                      </p>
                      <p className="truncate text-[11px] capitalize text-muted-2">
                        {request.type} · {formatDate(request.created_at)}
                      </p>
                    </div>
                    <Badge variant="warning">pending</Badge>
                  </div>
                ))}
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {verifications.length === 0 && reports.length === 0 ? (
        <EmptyState
          icon={<ShieldCheck className="size-6" />}
          title="Queues are clear"
          description="New reports, verification requests and photos will appear here for review."
        />
      ) : null}
    </div>
  );
}
