import type { Metadata } from "next";
import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminSuccessStories } from "@/lib/data/admin";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ContentStatusBadge, SuccessStoryEditor } from "@/components/admin/content-editors";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Success stories",
};

export const dynamic = "force-dynamic";

export default async function AdminSuccessStoriesPage() {
  await requireAdmin();
  const stories = await getAdminSuccessStories();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Success stories</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            Only publish real couples who have given written consent. Until then, the public success stories
            page stays hidden. Do not invent couples, quotes or outcomes.
          </p>
        </div>
        <SuccessStoryEditor />
      </div>

      {stories.length === 0 ? (
        <EmptyState
          icon={<HeartHandshake className="size-6" />}
          title="No success stories"
          description="When a couple consents in writing, add their story here and keep the consent reference on file."
        />
      ) : (
        <div className="space-y-3">
          {stories.map((story) => (
            <Card key={story.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-white">{story.couple_names}</h2>
                    <ContentStatusBadge published={story.published} />
                    {!story.consent_confirmed ? (
                      <span className="text-[11px] font-semibold text-danger">No consent on file</span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-xs text-muted-2">
                    {story.area ?? "Abuja"} · Added {formatDate(story.created_at)}
                  </p>
                  <p className="mt-2 line-clamp-2 max-w-3xl text-xs leading-relaxed text-muted">{story.story}</p>
                  {story.consent_reference ? (
                    <p className="mt-1 text-[11px] text-muted-2">Consent: {story.consent_reference}</p>
                  ) : null}
                </div>
                <div className="flex items-center gap-2">
                  {story.published ? (
                    <Link
                      href="/success-stories"
                      target="_blank"
                      className="text-xs font-semibold text-primary-soft hover:underline"
                    >
                      View
                    </Link>
                  ) : null}
                  <SuccessStoryEditor story={story} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
