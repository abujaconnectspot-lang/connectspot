import type { Metadata } from "next";
import {
  FaqSection,
  FeaturesSection,
  FinalCtaSection,
  Hero,
  HowItWorksSection,
  NeighbourhoodsSection,
  PricingSection,
  SafetySection,
  SuccessStoriesSection,
} from "@/components/marketing/sections";
import { getPublishedStories, getFaqs, getSuccessStories } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/settings";
import { getPlatformStats } from "@/lib/data/stats";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Abuja Hook Spot — Meet verified singles across Abuja",
  description:
    "A premium, verification-first dating platform for Abuja. Meet compatible singles in Maitama, Wuse, Garki, Asokoro, Gwarinpa, Jabi and beyond. 18+ only.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Abuja Hook Spot — Where Love Meets in Abuja",
    description:
      "Verified profiles, neighbourhood discovery, private chat and in-app video dates for singles in Abuja.",
    url: absoluteUrl("/"),
  },
};

export default async function HomePage() {
  const [stats, faqs, settings, stories, articles] = await Promise.all([
    getPlatformStats(),
    getFaqs(),
    getSiteSettings(),
    getSuccessStories(),
    getPublishedStories(),
  ]);

  const shouldShowStories = stories.length > 0;
  const shouldShowJournal = articles.length > 0 && settings.features.stories;

  return (
    <>
      <Hero stats={stats} />
      <HowItWorksSection />
      <FeaturesSection />
      <NeighbourhoodsSection />
      <PricingSection pricingNote={settings.pricingNote} />
      <SafetySection />
      {shouldShowStories ? <SuccessStoriesSection stories={stories} /> : null}

      {shouldShowJournal ? (
        <section className="py-20 sm:py-24">
          <div className="container-page">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary">Journal</p>
                <h2 className="mt-3 font-heading text-3xl font-bold text-white sm:text-4xl">
                  Dating in Abuja,{" "}
                  <span className="font-serif italic text-gradient">without the noise</span>
                </h2>
              </div>
              <a
                href="/stories"
                className="text-sm font-semibold text-primary-soft underline decoration-primary/40 underline-offset-4 hover:text-white"
              >
                Read the journal
              </a>
            </div>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {articles.slice(0, 3).map((article) => (
                <a
                  key={article.id}
                  href={`/stories/${article.slug}`}
                  className="group overflow-hidden rounded-card border border-white/10 bg-surface/60 transition hover:border-primary/35"
                >
                  <div className={`h-28 bg-gradient-to-br ${article.cover_gradient ?? "from-primary/30 to-surface"}`} />
                  <div className="p-5">
                    <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
                      {article.category}
                    </p>
                    <h3 className="mt-2 text-base font-bold leading-snug text-white transition group-hover:text-primary-soft">
                      {article.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted">
                      {article.excerpt}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <FaqSection faqs={faqs} />
      <FinalCtaSection />
    </>
  );
}
