import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { requireAdmin } from "@/lib/auth/session";
import { getAdminStories } from "@/lib/data/admin";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { ContentStatusBadge, StoryEditor } from "@/components/admin/content-editors";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Stories",
};

export const dynamic = "force-dynamic";

export default async function AdminStoriesPage() {
  await requireAdmin();
  const stories = await getAdminStories();

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Editorial stories</h1>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
            Write useful dating-safety and city guides. Drafts stay private until you publish them.
          </p>
        </div>
        <StoryEditor />
      </div>

      {stories.length === 0 ? (
        <EmptyState
          icon={<Sparkles className="size-6" />}
          title="No stories yet"
          description="Create a guide or announcement. Keep claims factual and never invent members or outcomes."
        />
      ) : (
        <div className="space-y-3">
          {stories.map((story) => (
            <Card key={story.id} className="p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-bold text-white">{story.title}</h2>
                    <ContentStatusBadge status={story.status} />
                  </div>
                  <p className="mt-1 text-xs text-muted-2">
                    /stories/{story.slug} · {story.category} · {story.author_name}
                  </p>
                  <p className="mt-1 text-xs text-muted-2">
                    {story.published_at ? `Published ${formatDate(story.published_at)}` : `Created ${formatDate(story.created_at)}`}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {story.status === "published" ? (
                    <Link
                      href={`/stories/${story.slug}`}
                      target="_blank"
                      className="text-xs font-semibold text-primary-soft hover:underline"
                    >
                      View
                    </Link>
                  ) : null}
                  <StoryEditor story={story} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
