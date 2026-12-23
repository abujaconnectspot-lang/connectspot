import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import {
   FaqSection,
  FinalCtaSection,
  FoundingProofSection,
  Hero,
  HowItWorksSection,
  NeighbourhoodsSection,
  PricingSection,
  SuccessStoriesSection,
  VerificationSection,
} from "@/components/marketing/sections";
import { ButtonLink } from "@/components/ui/button";
import { LANDING_FAQS } from "@/content/faqs";
import { getPublishedStories, getSuccessStories } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/settings";
import { OG_IMAGE } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";

const title = "Abuja Connect Spot — Verified dating, real dates";
const description =
  "Verification-first dating for adults in Nigeria, United States, United Kingdom, Canada, Ghana, South Africa and other supported countries. Real profiles, private chat and video dates. Build your profile free.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  openGraph: {
    title,
    description,
    url: absoluteUrl("/"),
    images: [OG_IMAGE],
  },
};

export default async function HomePage() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  const [settings, stories, articles] = await Promise.all([
    getSiteSettings(),
    getSuccessStories(),
    getPublishedStories(),
  ]);

  const shouldShowStories = stories.length > 0;
  const shouldShowJournal = articles.length > 0 && settings.features.stories;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: LANDING_FAQS.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        nonce={nonce}
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />

      <Hero />
      <FoundingProofSection stories={stories} />
      <HowItWorksSection />
      <VerificationSection />
           <NeighbourhoodsSection />
      <PricingSection pricingNote={settings.pricingNote} />

      {shouldShowStories ? <SuccessStoriesSection stories={stories} /> : null}

      {shouldShowJournal ? (
        <section className="py-20 sm:py-24">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Journal</p>
                <h2 className="mt-3 font-heading text-3xl font-bold text-foreground sm:text-4xl">
                  Dating with <span className="font-serif italic text-gradient">a little more care</span>
                </h2>
              </div>
              <Link href="/stories" className="text-sm font-semibold text-primary-soft underline decoration-pink-border underline-offset-4 hover:text-primary">
                Read the journal
              </Link>
            </div>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {articles.slice(0, 3).map((article) => (
                <Link
                  key={article.id}
                  href={`/stories/${article.slug}`}
                  className="group overflow-hidden rounded-card border border-border bg-surface/70 transition hover:border-primary/35"
                >
                  <div className={`h-28 bg-gradient-to-br ${article.cover_gradient ?? "from-primary/20 to-surface-2"}`} />
                  <div className="p-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                      {article.category}
                    </p>
                    <h3 className="mt-2 text-base font-bold leading-snug text-foreground transition group-hover:text-primary-soft">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted">
                      {article.excerpt}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <FaqSection faqs={LANDING_FAQS} />

      <section className="border-t border-border py-12">
        <div className="container-page flex flex-col items-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
          <p className="text-sm text-muted">
            Want the full walkthrough before joining?
          </p>
          <ButtonLink href="/how-it-works" variant="outline">
            See how it works
          </ButtonLink>
        </div>
      </section>

      <FinalCtaSection />
    </>
  );
}
