import type { Metadata } from "next";
import { BadgeCheck } from "lucide-react";
import { requireModerator } from "@/lib/auth/session";
import { getPendingVerifications, getVerificationHistory } from "@/lib/data/admin";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { VerificationActions } from "@/components/admin/moderation-actions";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Verification queue",
};

export const dynamic = "force-dynamic";

function statusVariant(status: string) {
  if (status === "approved") return "success" as const;
  if (status === "rejected" || status === "revoked") return "danger" as const;
  if (status === "pending") return "warning" as const;
  return "neutral" as const;
}

function statusLabel(status: string) {
  if (status === "pending") return "Pending review";
  if (status === "approved") return "Verified";
  if (status === "rejected") return "Rejected";
  if (status === "revoked") return "Revoked";
  return status;
}

export default async function AdminVerificationsPage() {
  await requireModerator();
  const [requests, history] = await Promise.all([getPendingVerifications(), getVerificationHistory(60)]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Verification requests</h1>
        <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted">
          Compare the live selfie against the member&apos;s current profile photo and the requested pose.
          Approve only when the same person is clearly shown. Rejections and revocations require a reason,
          and the member is notified privately.
        </p>
      </div>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white/90">Pending review</h2>
          <Badge variant="warning">{requests.length} pending</Badge>
        </div>

        {requests.length === 0 ? (
          <EmptyState
            icon={<BadgeCheck className="size-6" />}
            title="No verifications waiting"
            description="New selfie verification requests will appear here."
          />
        ) : (
          <div className="grid gap-4 xl:grid-cols-2">
            {requests.map((request) => (
              <Card key={request.id} className="overflow-hidden">
                <div className="grid grid-cols-2 gap-px bg-white/10">
                  <div className="relative aspect-[4/5] bg-surface-2">
                    {request.media_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={request.media_url}
                        alt={`Submitted selfie for ${request.profile?.display_name ?? "member"}`}
                        className="size-full object-contain bg-black/30"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="grid size-full place-items-center p-4 text-center text-xs text-muted-2">
                        Selfie preview unavailable (file may have been deleted by retention policy).
                      </div>
                    )}
                    <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                      Submitted selfie
                    </span>
                  </div>
                  <div className="relative aspect-[4/5] bg-surface-2">
                    {request.profile_photo_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={request.profile_photo_url}
                        alt={`Profile photo for ${request.profile?.display_name ?? "member"}`}
                        className="size-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="grid size-full place-items-center p-4 text-center text-xs text-muted-2">
                        No approved profile photo on file.
                      </div>
                    )}
                    <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                      Profile photo
                    </span>
                  </div>
                </div>
                <div className="space-y-3 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={request.profile?.display_name}
                      src={request.profile_photo_url ?? request.profile?.primary_photo_url}
                      id={request.user_id}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-white">
                        {request.profile?.display_name ?? "Member"}
                      </p>
                      <p className="text-[11px] text-muted-2">
                        {request.profile?.area ?? "Abuja"} · Submitted {formatDateTime(request.created_at)}
                      </p>
                    </div>
                    <Badge variant={statusVariant(request.status)}>{statusLabel(request.status)}</Badge>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] text-muted-2">
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-1">Type: {request.type}</span>
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-2 py-1">User ID: {request.user_id.slice(0, 8)}…</span>
                  </div>

                  {request.pose_prompt ? (
                    <p className="rounded-lg border border-pink-border bg-primary/[0.06] px-3 py-2 text-[11px] leading-relaxed text-primary-soft">
                      <span className="font-semibold">Requested pose:</span> {request.pose_prompt}
                    </p>
                  ) : null}

                  <VerificationActions requestId={request.id} status={request.status} />
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-white/90">Verification history</h2>
          <span className="text-xs text-muted-2">Recent reviewed requests</span>
        </div>

        {history.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-white/12 bg-surface/40 px-5 py-8 text-center text-sm text-muted">
            No reviewed verification requests yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-card border border-white/10 bg-surface/50">
            <div className="divide-y divide-white/8">
              {history.map((item) => (
                <div key={item.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex min-w-0 items-start gap-3">
                    <Avatar
                      name={item.profile?.display_name}
                      src={item.profile_photo_url ?? item.profile?.primary_photo_url}
                      id={item.user_id}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-white">{item.profile?.display_name ?? "Member"}</p>
                        <Badge variant={statusVariant(item.status)}>{statusLabel(item.status)}</Badge>
                        <span className="text-[11px] capitalize text-muted-2">{item.type}</span>
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-muted-2">
                        Submitted {formatDateTime(item.created_at)}
                        {item.reviewed_at ? ` · Reviewed ${formatDateTime(item.reviewed_at)}` : ""}
                        {item.reviewer_name ? ` · by ${item.reviewer_name}` : ""}
                      </p>
                      {item.pose_prompt ? (
                        <p className="mt-1 text-[11px] text-muted-2">Pose: {item.pose_prompt}</p>
                      ) : null}
                      {item.rejection_reason ? (
                        <p className="mt-1 text-[11px] text-danger/90">Reason: {item.rejection_reason}</p>
                      ) : item.notes ? (
                        <p className="mt-1 text-[11px] text-muted-2">Note: {item.notes}</p>
                      ) : null}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    {item.media_url ? (
                      <a
                        href={item.media_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs font-semibold text-primary-soft underline underline-offset-2"
                      >
                        View selfie
                      </a>
                    ) : (
                      <span className="text-[11px] text-muted-2">Selfie unavailable</span>
                    )}
                    <VerificationActions requestId={item.id} status={item.status} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
