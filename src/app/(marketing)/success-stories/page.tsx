import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import { CalendarHeart, HeartHandshake, Quote, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { getSuccessStories } from "@/lib/data/content";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Success stories",
  description:
    "Real Abuja Connect Spot success stories, published only with written consent from both people. No invented testimonials or stock photography.",
  alternates: { canonical: "/success-stories" },
  openGraph: {
    url: absoluteUrl("/success-stories"),
    images: [OG_IMAGE],
  },
};

export const dynamic = "force-dynamic";

export default async function SuccessStoriesPage() {
  const stories = await getSuccessStories();

  return (
    <>
      <PageHero
        eyebrow="Success stories"
        title={
          <>
            Real people. Real consent.{" "}
            <span className="font-serif italic text-gradient">No fiction.</span>
          </>
        }
        description="We publish a story only when both people confirm in writing that we may share it. If there are no stories below, it is because we have not received consented stories yet — not because we are hiding a list."
      >
        <div className="flex flex-wrap gap-2.5">
          <Badge variant="soft">
            <ShieldCheck className="size-3" aria-hidden="true" /> Written consent required
          </Badge>
          <Badge variant="neutral">Names shortened on request</Badge>
          <Badge variant="neutral">No stock photos</Badge>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          {stories.length === 0 ? (
            <div className="mx-auto max-w-3xl">
              <EmptyState
                icon={<CalendarHeart className="size-6" />}
                title="No published stories yet"
                description={
                  <>
                    Abuja Connect Spot is new, and we will not manufacture testimonials to look
                    established. When members meet and choose to share their experience, their
                    consented stories will appear here.
                    <br />
                    <br />
                    If you met someone here and would like to share your story, contact us. We will
                    ask both of you to confirm consent before anything is published.
                  </>
                }
                action={
                  <ButtonLink href="/contact" variant="surface">
                    Share your story
                  </ButtonLink>
                }
              />
            </div>
          ) : (
            <div className="grid gap-5 md:grid-cols-2">
              {stories.map((story) => (
                <Card key={story.id} className="relative overflow-hidden p-7">
                  <Quote className="absolute right-5 top-5 size-10 text-primary/10" aria-hidden="true" />
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="soft">{story.area ?? "Abuja"}</Badge>
                    <Badge variant="success">Consent on file</Badge>
                  </div>
                  <p className="mt-5 font-serif text-lg leading-relaxed text-foreground/95">
                    “{story.story}”
                  </p>
                  <p className="mt-5 text-sm font-semibold text-primary-soft">{story.couple_names}</p>
                  <p className="mt-1 text-[11px] text-muted-2">Published with written consent from both people.</p>
                </Card>
              ))}
            </div>
          )}

          <div className="mx-auto mt-12 max-w-3xl rounded-card border border-border bg-surface/50 p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <HeartHandshake className="size-5" aria-hidden="true" />
              </span>
              <h2 className="font-heading text-xl font-bold text-foreground">Our consent standard</h2>
            </div>
            <ul className="mt-4 space-y-2.5 text-sm leading-relaxed text-muted">
              <li>· Both people confirm in writing that the story and names may be published.</li>
              <li>· We never publish private messages, exact locations or identifying details.</li>
              <li>· Either person can ask us to remove the story at any time.</li>
              <li>· We do not pay for testimonials or use actors to pose as members.</li>
              <li>· Editorial changes are limited to clarity and length, never to invent facts.</li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
