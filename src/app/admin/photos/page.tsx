import type { Metadata } from "next";
import { Image as ImageIcon } from "lucide-react";
import { requireModerator } from "@/lib/auth/session";
import { getPendingPhotos } from "@/lib/data/admin";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ModerationActions } from "@/components/admin/moderation-actions";
import { formatDateTime } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Photo moderation",
};

export const dynamic = "force-dynamic";

export default async function AdminPhotosPage() {
  await requireModerator();
  const photos = await getPendingPhotos();

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Photo moderation</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Check for clear faces, no minors, no nudity, no contact details and no impersonation. Reject with a
          short reason so the member can upload a better photo.
        </p>
      </div>

      {photos.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="size-6" />}
          title="No photos waiting"
          description="New uploads will appear here until they are approved."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {photos.map((photo) => (
            <Card key={photo.id} className="overflow-hidden">
              <div className="relative aspect-[3/4] bg-surface-2">
                {photo.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={photo.url}
                    alt={`Pending photo for ${photo.profile?.display_name ?? "member"}`}
                    className="size-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="grid size-full place-items-center px-4 text-center text-xs text-muted-2">
                    Preview unavailable — check the storage bucket permissions.
                  </div>
                )}
                <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                  {photo.position === 0 ? "Main" : `Photo ${photo.position + 1}`}
                </span>
              </div>
              <div className="space-y-3 p-4">
                <div className="flex items-center gap-3">
                  <Avatar
                    name={photo.profile?.display_name}
                    src={photo.profile?.primary_photo_url}
                    id={photo.user_id}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {photo.profile?.display_name ?? "Member"}
                    </p>
                    <p className="text-[11px] text-muted-2">{formatDateTime(photo.created_at)}</p>
                  </div>
                  <Badge variant="warning">pending</Badge>
                </div>
                <ModerationActions
                  endpoint="/api/admin/photos"
                  idField="user_id"
                  id={photo.id}
                  approveLabel="Approve photo"
                />
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
