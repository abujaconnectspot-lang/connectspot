import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { ArrowLeft, CalendarDays, Clock, ShieldCheck, UserRound } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getPublishedStories, getStoryBySlug } from "@/lib/data/content";
import { OG_IMAGE } from "@/lib/seo";
import { absoluteUrl, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);
  if (!story) return { title: "Story not found" };
  return {
    title: story.title,
    description: story.excerpt,
    alternates: { canonical: `/stories/${story.slug}` },
    openGraph: {
      type: "article",
      title: story.title,
      description: story.excerpt,
      url: absoluteUrl(`/stories/${story.slug}`),
      images: [OG_IMAGE],
      publishedTime: story.published_at ?? undefined,
      authors: [story.author_name],
    },
  };
}

function readingTime(content: string) {
  const words = content.trim().split(/\s+/).length;
  return Math.max(2, Math.ceil(words / 220));
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const story = await getStoryBySlug(slug);
  if (!story) notFound();

  const related = (await getPublishedStories())
    .filter((item) => item.slug !== story.slug)
    .slice(0, 2);

  return (
    <>
      <PageHero
        eyebrow={story.category}
        title={story.title}
        description={story.excerpt}
      >
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-2">
          <span className="inline-flex items-center gap-1.5">
            <UserRound className="size-3.5 text-primary" aria-hidden="true" />
            {story.author_name}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="size-3.5 text-primary" aria-hidden="true" />
            {formatDate(story.published_at)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="size-3.5 text-primary" aria-hidden="true" />
            {readingTime(story.content)} min read
          </span>
          <Badge variant="neutral">Editorial</Badge>
        </div>
      </PageHero>

      <article className="py-12 sm:py-16">
        <div className="container-page grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
          <div>
            <div className="overflow-hidden rounded-card border border-border">
              <div className={`h-44 bg-gradient-to-br sm:h-56 ${story.cover_gradient ?? "from-primary/30 to-surface"}`}>
                <div className="size-full pattern-grid opacity-30" aria-hidden="true" />
              </div>
            </div>

            <div className="prose-brand mt-8 max-w-none">
              <ReactMarkdown
                components={{
                  a: ({ href, children }) => {
                    const external = href?.startsWith("http");
                    return (
                      <a
                        href={href}
                        target={external ? "_blank" : undefined}
                        rel={external ? "noopener noreferrer" : undefined}
                      >
                        {children}
                      </a>
                    );
                  },
                }}
              >
                {story.content}
              </ReactMarkdown>
            </div>

            <div className="mt-10 flex items-start gap-3 rounded-2xl border border-border bg-surface/50 p-5">
              <ShieldCheck className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-muted">
                This is editorial guidance, not legal, medical or professional advice. If you are in
                immediate danger, call <span className="font-semibold text-foreground">112</span>. To
                report someone on Abuja Connect Spot, use the report button inside the app.
              </p>
            </div>

            <div className="mt-8">
              <Link
                href="/stories"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-soft hover:text-foreground"
              >
                <ArrowLeft className="size-4" /> All stories
              </Link>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
            <Card className="p-5">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                Keep reading
              </p>
              <div className="mt-4 space-y-4">
                {related.length > 0 ? (
                  related.map((item) => (
                    <Link key={item.id} href={`/stories/${item.slug}`} className="group block">
                      <p className="text-sm font-semibold leading-snug text-foreground transition group-hover:text-primary-soft">
                        {item.title}
                      </p>
                      <p className="mt-1 text-[11px] text-muted-2">
                        {item.category} · {formatDate(item.published_at)}
                      </p>
                    </Link>
                  ))
                ) : (
                  <p className="text-sm text-muted">More guides are on the way.</p>
                )}
              </div>
            </Card>
            <Card className="p-5">
              <p className="text-sm font-bold text-foreground">Meet someone real in Abuja</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Verified profiles, private chat and video dates. Membership is ₦20,000 per month.
              </p>
              <ButtonLink href="/join" size="sm" className="mt-4 w-full">
                Join Abuja Connect Spot
              </ButtonLink>
            </Card>
          </aside>
        </div>
      </article>
    </>
  );
}
