import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarHeart,
  Check,
  HeartHandshake,
  Lock,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Star,
  UserRoundCheck,
  Video,
} from "lucide-react";
import { Accordion } from "@/components/ui/accordion";
import { Badge, PillBadge, SafetyBadge, VerifiedBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, GlassCard } from "@/components/ui/card";
import { EmptyState, SectionHeading } from "@/components/ui/feedback";
import {
  ABUJA_AREAS,
  PRICE_DISPLAY,
  SAFETY_TIPS,
  SITE,
} from "@/lib/constants";
import { formatNumber } from "@/lib/utils";
import type { Faq, PlatformStats, SuccessStory } from "@/types";

export function Hero({ stats }: { stats: PlatformStats | null }) {
  const featuredAreas = ABUJA_AREAS.filter((area) => area.featured).slice(0, 6);

  return (
    <section className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-16 lg:pb-28">
      <div className="pointer-events-none absolute inset-0 page-glow" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 pattern-grid opacity-40 mask-fade-b" aria-hidden="true" />

      <div className="container-page relative grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
        <div className="max-w-2xl">
          <PillBadge>Abuja&apos;s verification-first dating space</PillBadge>

          <h1 className="mt-6 font-heading text-[2.65rem] font-bold leading-[1.04] tracking-[-0.035em] text-white sm:text-6xl lg:text-[4.15rem]">
            Where{" "}
            <span className="font-serif font-medium italic text-gradient">love</span>{" "}
            meets in
            <br className="hidden sm:block" /> Abuja.
          </h1>

          <p className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-muted sm:text-lg">
            A calmer way to meet someone real. Verified profiles, honest intentions and
            neighbourhood-level discovery across Maitama, Wuse, Garki, Gwarinpa, Jabi and beyond.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href="/join" size="lg" rightIcon={<ArrowRight className="size-4" />}>
              Join Abuja Hook Spot
            </ButtonLink>
            <ButtonLink href="/how-it-works" size="lg" variant="outline">
              See how it works
            </ButtonLink>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-2">
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="size-3.5 text-primary" aria-hidden="true" /> Selfie-verified members
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5 text-primary" aria-hidden="true" /> Abuja only
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Lock className="size-3.5 text-primary" aria-hidden="true" /> Private by default
            </span>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-white/8 pt-5">
            {stats && stats.active_members > 0 ? (
              <p className="text-sm text-muted">
                <span className="font-semibold text-white">{formatNumber(stats.active_members)}</span>{" "}
                active members
                {stats.verified_members > 0 ? (
                  <>
                    {" "}
                    ·{" "}
                    <span className="font-semibold text-white">
                      {formatNumber(stats.verified_members)}
                    </span>{" "}
                    verified
                  </>
                ) : null}
              </p>
            ) : (
              <p className="text-sm text-muted">
                <span className="font-semibold text-white">Founding memberships open</span> — be one
                of the first verified members in your neighbourhood.
              </p>
            )}
            <div className="ml-auto hidden items-center gap-1 sm:flex" aria-label="18+ only">
              <span className="grid size-7 place-items-center rounded-full bg-danger/15 text-[10px] font-bold text-danger">
                18+
              </span>
              <span className="text-[11px] text-muted-2">Adults only</span>
            </div>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/10 bg-surface shadow-[0_40px_120px_-40px_rgba(255,92,158,0.4)]">
            <img
              src="/images/hero-1.svg"
              alt="Abstract illustration of two people meeting in Abuja"
              className="absolute inset-0 size-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-background/10 to-transparent" />

            <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/15 bg-background/70 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
                <span className="relative inline-flex size-2 rounded-full bg-success" />
              </span>
              Verified members online
            </div>

            <div className="absolute inset-x-5 bottom-5 space-y-2.5">
              <GlassCard className="flex items-center gap-3 p-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-success/15 text-success">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-white">Selfie verification</p>
                  <p className="text-[11px] text-muted-2">Every profile is checked by a human</p>
                </div>
                <Badge variant="success" className="ml-auto shrink-0">
                  On
                </Badge>
              </GlassCard>
              <GlassCard className="flex items-center gap-3 p-3.5">
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/15 text-primary">
                  <Video className="size-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-white">In-app video dates</p>
                  <p className="text-[11px] text-muted-2">Meet before you meet in person</p>
                </div>
              </GlassCard>
            </div>
          </div>

          <div className="absolute -left-3 top-24 hidden animate-float rounded-2xl border border-pink-border bg-surface/95 p-3.5 shadow-card backdrop-blur-md sm:block">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-full bg-primary text-ink">
                <HeartHandshake className="size-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-white">A real match</p>
                <p className="text-[10px] text-muted-2">Shared interests first</p>
              </div>
            </div>
          </div>

          <div className="absolute -right-2 bottom-28 hidden animate-float-slow rounded-2xl border border-white/10 bg-surface/95 p-3.5 shadow-card backdrop-blur-md sm:block">
            <div className="flex items-center gap-1.5">
              <VerifiedBadge />
              <p className="text-[11px] font-semibold text-white">ID verified</p>
            </div>
            <p className="mt-1 text-[10px] text-muted-2">Higher trust badge, optional</p>
          </div>

          <p className="mt-3 text-center text-[10px] text-muted-2">
            Artwork is illustrative. Not a photograph of a member.
          </p>
        </div>
      </div>

      <div className="container-page relative mt-14 sm:mt-20">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-muted-2">Across</span>
          {featuredAreas.map((area) => (
            <span
              key={area.name}
              className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-muted"
            >
              {area.name}
            </span>
          ))}
          <span className="rounded-full border border-pink-border bg-primary/[0.06] px-3.5 py-1.5 text-xs font-semibold text-primary-soft">
            + more FCT areas
          </span>
        </div>
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  const steps = [
    {
      icon: UserRoundCheck,
      title: "Create your profile",
      body: "Sign up, confirm you are 18+ and tell us what you are looking for. Your first two photos are reviewed before they go live.",
    },
    {
      icon: BadgeCheck,
      title: "Get verified",
      body: "Take a live selfie with a random pose prompt. A human moderator checks it against your photos. Optional ID verification adds a higher trust badge.",
    },
    {
      icon: Sparkles,
      title: "Discover with intent",
      body: "Filter by neighbourhood, age, intention and shared interests. No endless swipe deck — just people who fit what you actually want.",
    },
    {
      icon: MessageCircle,
      title: "Talk, then meet",
      body: "Chat inside the app, move to a video date when you are ready, and meet in public when it feels right. Report or block at any time.",
    },
  ];

  return (
    <section className="border-y border-white/8 bg-[#09090e] py-20 sm:py-24" id="how-it-works">
      <div className="container-page">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              Four steps from{" "}
              <span className="font-serif italic text-gradient">hello</span> to a real date
            </>
          }
          description="We designed the experience to reduce guesswork, fake profiles and wasted time. Every step puts safety and intention first."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <Card key={step.title} className="relative overflow-hidden p-6">
              <span className="absolute right-4 top-3 font-serif text-5xl font-semibold text-white/[0.06]">
                0{index + 1}
              </span>
              <span className="grid size-11 place-items-center rounded-2xl border border-pink-border bg-primary/10 text-primary">
                <step.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-5 text-base font-bold text-white">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </Card>
          ))}
        </div>

        <div className="mt-8 text-center">
          <ButtonLink href="/how-it-works" variant="outline">
            The full walkthrough <ArrowRight className="size-4" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function FeaturesSection() {
  const features = [
    {
      icon: ShieldCheck,
      title: "Verification-first",
      body: "Selfie checks, photo moderation and optional ID verification. Scam reports are reviewed by humans, not ignored.",
      tone: "success" as const,
    },
    {
      icon: MapPin,
      title: "Neighbourhood discovery",
      body: "See the area and an approximate distance band — never an exact address or live location.",
      tone: "primary" as const,
    },
    {
      icon: HeartHandshake,
      title: "Intent matching",
      body: "Serious, casual, friendship or marriage-minded. You choose, and we show people looking for the same thing.",
      tone: "primary" as const,
    },
    {
      icon: Lock,
      title: "Private by default",
      body: "Photos use short-lived signed links. Hide your online status, control who sees you and use incognito when enabled.",
      tone: "success" as const,
    },
    {
      icon: Video,
      title: "Video dates in-app",
      body: "A private room for two. Confirm the person matches their photos before arranging to meet.",
      tone: "primary" as const,
    },
    {
      icon: Star,
      title: "No games, no credit packs",
      body: "One honest membership. No boosts, no pay-per-message, no surprise charges at the end of the month.",
      tone: "primary" as const,
    },
  ];

  return (
    <section className="py-20 sm:py-24" id="features">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <PillBadge>Built for Abuja</PillBadge>
            <h2 className="mt-5 font-heading text-3xl font-bold leading-[1.12] text-white sm:text-4xl">
              Dating that respects your time,{" "}
              <span className="font-serif italic text-gradient">your privacy</span> and your
              boundaries.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              We are not trying to be the biggest app in Nigeria. We are building a smaller,
              verification-heavy community where people show up honestly — and know what happens
              when someone does not.
            </p>
            <div className="mt-7 flex flex-wrap gap-2.5">
              <SafetyBadge />
              <Badge variant="soft">
                <BadgeCheck className="size-3" aria-hidden="true" /> Human moderation
              </Badge>
              <Badge variant="neutral">NDPA-aligned</Badge>
            </div>
            <div className="mt-8">
              <ButtonLink href="/safety" variant="surface">
                Read the safety centre <ArrowRight className="size-4" />
              </ButtonLink>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {features.map((feature) => (
              <Card
                key={feature.title}
                className="group p-5 transition-colors hover:border-white/16 hover:bg-surface-2/80"
              >
                <span
                  className={
                    feature.tone === "success"
                      ? "grid size-10 place-items-center rounded-xl bg-success/10 text-success"
                      : "grid size-10 place-items-center rounded-xl bg-primary/10 text-primary"
                  }
                >
                  <feature.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-[15px] font-bold text-white">{feature.title}</h3>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{feature.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function NeighbourhoodsSection() {
  return (
    <section className="border-y border-white/8 bg-[#09090e] py-20 sm:py-24" id="areas">
      <div className="container-page">
        <SectionHeading
          eyebrow="Your city, your pace"
          title={
            <>
              Find someone{" "}
              <span className="font-serif italic text-gradient">near enough</span> to actually meet
            </>
          }
          description="Long-distance chemistry is lovely. So is a short ride to dinner. Discovery is built around Abuja neighbourhoods and approximate distance bands."
        />

        <div className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ABUJA_AREAS.filter((area) => area.featured).map((area, index) => (
            <Link
              key={area.name}
              href="/matches"
              className="group relative overflow-hidden rounded-2xl border border-white/10 bg-surface/60 p-5 transition hover:border-primary/35 hover:bg-surface-2"
            >
              <div
                className="absolute inset-0 opacity-40 transition group-hover:opacity-60"
                style={{
                  backgroundImage: `radial-gradient(circle at ${20 + ((index * 17) % 60)}% 0%, rgba(255,92,158,0.${
                    index % 2 === 0 ? "18" : "10"
                  }), transparent 60%)`,
                }}
                aria-hidden="true"
              />
              <div className="relative flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-base font-bold text-white">
                    <MapPin className="size-4 text-primary" aria-hidden="true" />
                    {area.name}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{area.blurb}</p>
                </div>
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-white/10 text-muted transition group-hover:border-primary/40 group-hover:text-primary">
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-muted-2">
          Also serving Life Camp, Katampe, Guzape, Central Area, Apo, Durumi, Mabushi, Lugbe, Kubwa,
          Jikwoyi and the rest of the FCT.
        </p>
      </div>
    </section>
  );
}

export function PricingSection({ pricingNote }: { pricingNote?: string | null }) {
  const includes = [
    "Unlimited discovery and filtering",
    "Chat with your matches",
    "In-app video dates",
    "See who liked you",
    "Verified-only filters",
    "Cancel any time from Billing",
  ];

  return (
    <section className="py-20 sm:py-24" id="pricing">
      <div className="container-page">
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <PillBadge>Simple membership</PillBadge>
            <h2 className="mt-5 font-heading text-3xl font-bold leading-[1.12] text-white sm:text-4xl">
              One membership.{" "}
              <span className="font-serif italic text-gradient">Everything included.</span>
            </h2>
            <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted">
              A paid membership funds human moderation, verification and scam prevention. You can
              build your profile for free and subscribe when you are ready to meet people.
            </p>
            <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
              {includes.map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-muted">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-xs leading-relaxed text-muted-2">
              Renews automatically. Cancel any time and keep access until the end of the period you
              have paid for. Payments are handled by Paystack — we never see your card details.
            </p>
          </div>

          <Card className="relative overflow-hidden border-pink-border bg-surface-2/80 p-7 sm:p-8">
            <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/20 blur-3xl" aria-hidden="true" />
            <div className="relative">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                    Premium membership
                  </p>
                  <h3 className="mt-2 font-heading text-xl font-bold text-white">Everything, monthly</h3>
                </div>
                <Badge variant="soft">Most popular</Badge>
              </div>

              <div className="mt-7 flex items-end gap-2">
                <span className="font-heading text-5xl font-bold tracking-tight text-white">
                  {PRICE_DISPLAY}
                </span>
                <span className="pb-1.5 text-sm text-muted-2">/ month</span>
              </div>
              <p className="mt-1 text-xs text-muted-2">
                Billed monthly · renews automatically · cancel any time
              </p>

              <div className="my-7 divider-glow" />

              <ul className="space-y-3">
                {includes.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-white/90">
                    <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>

              <ButtonLink href="/join" size="lg" className="mt-7 w-full">
                Join for {PRICE_DISPLAY} / month
              </ButtonLink>
              <p className="mt-3 text-center text-[11px] text-muted-2">
                Create your profile first. Pay only when you are ready.
              </p>
              {pricingNote ? (
                <p className="mt-4 rounded-xl border border-warning/20 bg-warning/[0.06] p-3 text-center text-[11px] leading-relaxed text-warning">
                  {pricingNote}
                </p>
              ) : null}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}

export function SafetySection() {
  return (
    <section className="border-y border-white/8 bg-[#09090e] py-20 sm:py-24" id="safety">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <PillBadge>Safety first, always</PillBadge>
            <h2 className="mt-5 font-heading text-3xl font-bold leading-[1.12] text-white sm:text-4xl">
              A safer space to be{" "}
              <span className="font-serif italic text-gradient">curious</span>.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              Dating involves trust. We give you practical tools to protect yourself and a clear
              route to a human when something feels wrong.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/safety">
                Visit the safety centre <ArrowRight className="size-4" />
              </ButtonLink>
              <ButtonLink href="/community-guidelines" variant="outline">
                Community rules
              </ButtonLink>
            </div>
            <div className="mt-8 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
              <p className="text-sm font-semibold text-white">In an emergency</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Call <span className="font-semibold text-white">112</span> (Nigeria emergency line)
                or go to the nearest police station. Abuja Hook Spot is not an emergency service.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {SAFETY_TIPS.slice(0, 4).map((tip) => (
              <Card key={tip.title} className="p-5">
                <span className="grid size-9 place-items-center rounded-xl bg-success/10 text-success">
                  <ShieldCheck className="size-4" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-sm font-bold text-white">{tip.title}</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{tip.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  const items = faqs.slice(0, 6).map((faq) => ({
    value: faq.id,
    title: faq.question,
    content: <p>{faq.answer}</p>,
  }));

  return (
    <section className="py-20 sm:py-24" id="faq">
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <PillBadge>Questions</PillBadge>
          <h2 className="mt-5 font-heading text-3xl font-bold leading-[1.12] text-white sm:text-4xl">
            The honest{" "}
            <span className="font-serif italic text-gradient">answers</span>.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Still unsure? Message our support team — a human replies.
          </p>
          <div className="mt-6">
            <ButtonLink href="/contact" variant="outline">
              Contact support
            </ButtonLink>
          </div>
        </div>
        <Accordion items={items} defaultOpen={items[0]?.value} />
      </div>
    </section>
  );
}

export function SuccessStoriesSection({ stories }: { stories: SuccessStory[] }) {
  if (stories.length === 0) {
    return (
      <section className="border-y border-white/8 bg-[#09090e] py-16 sm:py-20" id="success-stories">
        <div className="container-page">
          <SectionHeading
            eyebrow="Success stories"
            title={
              <>
                Real stories,{" "}
                <span className="font-serif italic text-gradient">real consent</span>
              </>
            }
            description="We only publish a couple's story when both people give written permission. We do not invent testimonials to make the platform look busier than it is."
          />
          <EmptyState
            className="mx-auto mt-9 max-w-2xl"
            icon={<CalendarHeart className="size-6" />}
            title="No published stories yet"
            description="As members meet and choose to share their experience, their stories will appear here. Every one will be real, edited only for clarity and published with explicit consent."
          />
        </div>
      </section>
    );
  }

  return (
    <section className="border-y border-white/8 bg-[#09090e] py-20 sm:py-24" id="success-stories">
      <div className="container-page">
        <SectionHeading
          eyebrow="Success stories"
          title={
            <>
              They met in{" "}
              <span className="font-serif italic text-gradient">Abuja</span>
            </>
          }
          description="Published with written consent from both people. Some names are shortened at their request."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {stories.slice(0, 3).map((story) => (
            <Card key={story.id} className="p-6">
              <div className="flex items-center gap-2">
                <Badge variant="soft">{story.area ?? "Abuja"}</Badge>
                <BadgeCheck className="size-4 text-primary" aria-label="Consent confirmed" />
              </div>
              <p className="mt-4 font-serif text-lg leading-relaxed text-white">“{story.story}”</p>
              <p className="mt-4 text-sm font-semibold text-primary-soft">{story.couple_names}</p>
            </Card>
          ))}
        </div>
        <div className="mt-8 text-center">
          <ButtonLink href="/success-stories" variant="outline">
            Read all stories
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function FinalCtaSection() {
  return (
    <section className="py-20 sm:py-28">
      <div className="container-page">
        <GlassCard className="relative overflow-hidden px-6 py-14 text-center sm:px-12 sm:py-20">
          <div className="pointer-events-none absolute inset-0 bg-radial-pink opacity-80" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-0 pattern-dots opacity-20" aria-hidden="true" />
          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-pink-border bg-primary/15 text-primary">
              <HeartHandshake className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-6 font-heading text-3xl font-bold leading-[1.1] text-white sm:text-5xl">
              Meet someone worth{" "}
              <span className="font-serif italic text-gradient">logging off</span> for.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              Create your profile, get verified and see who is looking for the same thing in Abuja.
              Membership is {PRICE_DISPLAY} per month, with no sneaky extras.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/join" size="lg">
                Join now
              </ButtonLink>
              <ButtonLink href="/pricing" size="lg" variant="outline">
                See membership details
              </ButtonLink>
            </div>
            <p className="mt-5 text-[11px] text-muted-2">
              18+ only · {SITE.name} · Abuja, Nigeria
            </p>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
