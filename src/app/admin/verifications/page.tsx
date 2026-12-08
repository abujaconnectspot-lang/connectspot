import type { Metadata } from "next";
import { BadgeCheck } from "lucide-react";
import { requireModerator } from "@/lib/auth/session";
import { getPendingVerifications } from "@/lib/data/admin";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ModerationActions } from "@/components/admin/moderation-actions";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Verification queue",
};

export const dynamic = "force-dynamic";

export default async function AdminVerificationsPage() {
  await requireModerator();
  const requests = await getPendingVerifications();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Verification queue</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Compare the submitted image with the member&apos;s profile photos and the pose prompt. Approving grants
          a verified badge; rejecting sends a private note.
        </p>
      </div>

      {requests.length === 0 ? (
        <EmptyState
          icon={<BadgeCheck className="size-6" />}
          title="No verifications waiting"
          description="New selfie and ID requests will appear here."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {requests.map((request) => (
            <Card key={request.id} className="overflow-hidden">
              <div className="relative aspect-[4/3] bg-surface-2">
                {request.media_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={request.media_url}
                    alt={`${request.type} verification for ${request.profile?.display_name ?? "member"}`}
                    className="size-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="grid size-full place-items-center text-xs text-muted-2">
                    Preview unavailable — check the storage bucket permissions.
                  </div>
                )}
                <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                  {request.type}
                </span>
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-center gap-3">
                  <Avatar
                    name={request.profile?.display_name}
                    src={request.profile?.primary_photo_url}
                    id={request.user_id}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {request.profile?.display_name ?? "Member"}
                    </p>
                    <p className="text-[11px] text-muted-2">
                      {request.profile?.area ?? "Abuja"} · {formatDateTime(request.created_at)}
                    </p>
                  </div>
                  <Badge variant="warning">pending</Badge>
                </div>
                {request.pose_prompt ? (
                  <p className="rounded-lg border border-pink-border bg-primary/[0.06] px-3 py-2 text-[11px] text-primary-soft">
                    Pose requested: {request.pose_prompt}
                  </p>
                ) : null}
                <ModerationActions
                  endpoint="/api/admin/verifications"
                  idField="request_id"
                  id={request.id}
                  approveLabel="Approve badge"
                />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
