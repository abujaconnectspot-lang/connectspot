import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import Link from "next/link";
import { ArrowRight, BookOpen, Clock, Sparkles } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/feedback";
import { getPublishedStories } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/settings";
import { formatDate, absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Stories & dating guides",
  description:
    "Practical editorial guides on dating safely in Abuja: first-date ideas, green flags, clear intentions and how to spot romance scams.",
  alternates: { canonical: "/stories" },
  openGraph: {
    url: absoluteUrl("/stories"),
    images: [OG_IMAGE],
  },
};

export default async function StoriesPage() {
  const [stories, settings] = await Promise.all([getPublishedStories(), getSiteSettings()]);

  if (!settings.features.stories) {
    return (
      <>
        <PageHero
          eyebrow="Journal"
          title="Stories & dating guides"
          description="Our editorial journal is temporarily unavailable."
        />
        <div className="container-page py-16">
          <EmptyState
            icon={<BookOpen className="size-6" />}
            title="The journal is taking a short break"
            description="Check back soon, or visit the safety centre for practical dating advice in the meantime."
            action={<ButtonLink href="/safety">Safety centre</ButtonLink>}
          />
        </div>
      </>
    );
  }

  const [featured, ...rest] = stories;

  return (
    <>
      <PageHero
        eyebrow="The journal"
        title={
          <>
            Better dating,{" "}
            <span className="font-serif italic text-gradient">one honest read</span> at a time
          </>
        }
        description="Practical, non-preachy guides to dating in Abuja — written by our editorial team and reviewed for accuracy. No listicles pretending to be science."
      >
        <div className="flex flex-wrap gap-2.5">
          <Badge variant="soft">
            <Sparkles className="size-3" aria-hidden="true" /> Editorial, not testimonials
          </Badge>
          <Badge variant="neutral">Safety-led</Badge>
          <Badge variant="neutral">Abuja-specific</Badge>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          {stories.length === 0 ? (
            <EmptyState
              icon={<BookOpen className="size-6" />}
              title="No articles published yet"
              description="Our editorial team is working on the first guides. In the meantime, the safety centre has practical advice for meeting people safely."
              action={<ButtonLink href="/safety">Visit the safety centre</ButtonLink>}
            />
          ) : (
            <>
              {featured ? (
                <Link
                  href={`/stories/${featured.slug}`}
                  className="group grid overflow-hidden rounded-card border border-border bg-surface/60 transition hover:border-primary/35 lg:grid-cols-[0.9fr_1.1fr]"
                >
                  <div className={`relative min-h-56 bg-gradient-to-br ${featured.cover_gradient ?? "from-primary/30 to-surface"}`}>
                    <div className="absolute inset-0 pattern-dots opacity-20" aria-hidden="true" />
                    <div className="absolute inset-x-6 bottom-6">
                      <Badge variant="soft">{featured.category}</Badge>
                      <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground/60">
                        Featured guide
                      </p>
                    </div>
                  </div>
                  <div className="p-6 sm:p-8">
                    <h2 className="font-heading text-2xl font-bold leading-tight text-foreground transition group-hover:text-primary-soft sm:text-3xl">
                      {featured.title}
                    </h2>
                    <p className="mt-3 text-sm leading-relaxed text-muted">{featured.excerpt}</p>
                    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-muted-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="size-3" aria-hidden="true" />
                        {formatDate(featured.published_at)}
                      </span>
                      <span>{featured.author_name}</span>
                    </div>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-primary-soft">
                      Read the guide <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                    </span>
                  </div>
                </Link>
              ) : null}

              {rest.length > 0 ? (
                <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((story) => (
                    <Link
                      key={story.id}
                      href={`/stories/${story.slug}`}
                      className="group overflow-hidden rounded-card border border-border bg-surface/60 transition hover:border-primary/35"
                    >
                      <div className={`relative h-32 bg-gradient-to-br ${story.cover_gradient ?? "from-primary/30 to-surface"}`}>
                        <div className="absolute inset-0 pattern-dots opacity-15" aria-hidden="true" />
                        <div className="absolute inset-x-4 bottom-3">
                          <Badge variant="soft">{story.category}</Badge>
                        </div>
                      </div>
                      <div className="p-5">
                        <h3 className="text-base font-bold leading-snug text-foreground transition group-hover:text-primary-soft">
                          {story.title}
                        </h3>
                        <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted">
                          {story.excerpt}
                        </p>
                        <p className="mt-4 text-[11px] text-muted-2">{formatDate(story.published_at)}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : null}
            </>
          )}

          <div className="mt-12 rounded-card border border-border bg-surface/50 p-6 text-center">
            <p className="text-sm leading-relaxed text-muted">
              These guides are editorial content, not member testimonials or professional advice. For
              immediate safety concerns, call <span className="font-semibold text-foreground">112</span>.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/safety" variant="surface">
                Safety centre
              </ButtonLink>
              <ButtonLink href="/community-guidelines" variant="ghost">
                Community guidelines
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
