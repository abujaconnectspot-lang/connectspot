import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Camera,
  Check,
  Clock3,
  FileCheck2,
  Globe2,
  HeartHandshake,
  Lock,
  MapPin,
  MessageCircle,
  ScanFace,
  ShieldCheck,
  Sparkles,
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
  MONEY_BACK_DAYS,
  PRICE_DISPLAY,
  QUARTERLY_MONTHLY_EQUIVALENT,
  QUARTERLY_PRICE_DISPLAY,
  SAFETY_TIPS,
  SITE,
  areaSlug,
} from "@/lib/constants";
import type { Faq, SuccessStory } from "@/types";

const JOIN_LABEL = `Join ${SITE.name}`;
const featuredAreas = ABUJA_AREAS.filter((area) => area.featured).slice(0, 6);

function SampleAvatar({ initials, tone }: { initials: string; tone: "rose" | "sage" | "sand" }) {
  const tones = {
    rose: "bg-primary/12 text-primary-soft",
    sage: "bg-success/12 text-success",
    sand: "bg-warning/12 text-warning",
  } as const;
  return (
    <span
      aria-hidden="true"
      className={`grid size-11 shrink-0 place-items-center rounded-full font-serif text-sm font-bold ${tones[tone]}`}
    >
      {initials}
    </span>
  );
}

function TrustStrip() {
  return (
    <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted" aria-label="Trust signals">
      <li className="inline-flex items-center gap-1.5">
        <ScanFace className="size-3.5 text-primary" aria-hidden="true" /> Selfie-verified profiles
      </li>
      <li className="inline-flex items-center gap-1.5">
        <UserRoundCheck className="size-3.5 text-primary" aria-hidden="true" /> Human-reviewed
      </li>
      <li className="inline-flex items-center gap-1.5">
        <Lock className="size-3.5 text-primary" aria-hidden="true" /> Private by default
      </li>
    </ul>
  );
}

export function Hero() {
  const samples = [
    {
      initials: "AD",
      name: "Ada, 31",
      detail: "Maitama · Serious relationship",
      interests: "Coffee · Books",
      tone: "rose" as const,
    },
    {
      initials: "TO",
      name: "Tobi, 34",
      detail: "Wuse 2 · Marriage-minded",
      interests: "Live music · Food",
      tone: "sage" as const,
    },
    {
      initials: "NN",
      name: "Nneka, 29",
      detail: "United Kingdom · Serious",
      interests: "Travel · Film",
      tone: "sand" as const,
    },
  ];

  return (
    <section className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-16 lg:pb-28">
      <div className="pointer-events-none absolute inset-0 page-glow" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-0 pattern-grid opacity-50 mask-fade-b" aria-hidden="true" />

      <div className="container-page relative grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <div className="max-w-2xl">
          <PillBadge>Verification-first dating · Abuja and beyond</PillBadge>

          <h1 className="mt-6 font-heading text-[2.6rem] font-bold leading-[1.06] tracking-[-0.04em] text-foreground sm:text-6xl lg:text-[4rem]">
            Meet someone real.
            <br />
            <span className="font-serif font-medium italic text-gradient">Go on a real date.</span>
          </h1>

          <p className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-muted sm:text-lg">
            A calm space for adults who are tired of swipe apps. See honest profiles, talk privately
            and meet when it feels right.
          </p>
          <p className="mt-4 text-sm font-semibold text-foreground">
            Verified singles. Real dates. Intentional community.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink href="/join" size="lg" rightIcon={<ArrowRight className="size-4" />}>
              {JOIN_LABEL}
            </ButtonLink>
            <Link
              href="/matches"
              className="inline-flex items-center justify-center gap-1.5 px-2 py-2 text-sm font-semibold text-muted underline decoration-border-strong underline-offset-4 transition hover:text-primary-soft"
            >
              See a sample profile
            </Link>
          </div>

          <TrustStrip />

          <p className="mt-7 max-w-xl border-t border-border pt-5 text-[13px] leading-relaxed text-muted-2">
            Founding memberships are open. We are building this slowly and will never invent member
            counts or testimonials.
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          <Card className="relative overflow-hidden rounded-[2rem] border-pink-border bg-surface shadow-glow" aria-label="Illustrative product preview with sample profiles">
            <div className="flex items-center justify-between border-b border-border bg-surface-2/80 px-5 py-4">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                  Discovery · sample
                </p>
                <p className="mt-1 text-sm font-bold text-foreground">People with clear intentions</p>
              </div>
              <Badge variant="soft">Preview</Badge>
            </div>

            <div className="divide-y divide-border px-4 sm:px-5">
              {samples.map((sample) => (
                <div key={sample.name} className="flex items-center gap-3.5 py-4">
                  <SampleAvatar initials={sample.initials} tone={sample.tone} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-sm font-bold text-foreground">{sample.name}</p>
                      <VerifiedBadge />
                    </div>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                      <MapPin className="size-3" aria-hidden="true" />
                      {sample.detail}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-2">{sample.interests}</p>
                  </div>
                  <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border text-primary">
                    <HeartHandshake className="size-3.5" aria-hidden="true" />
                  </span>
                </div>
              ))}
            </div>

            <div className="border-t border-border bg-surface-2/60 px-5 py-4">
              <div className="flex items-start gap-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary/12 text-primary">
                  <Video className="size-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-foreground">Video date, when you are ready</p>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-muted">
                    A private room for two, before you meet in person.
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <p className="mt-3 text-center text-[10px] text-muted-2">
            Sample profiles are illustrative. They are not real members.
          </p>

          <div className="absolute -left-3 top-20 hidden rounded-2xl border border-pink-border bg-surface px-3.5 py-3 shadow-card sm:block">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-success" aria-hidden="true" />
              <p className="text-[11px] font-semibold text-foreground">Selfie checked by a human</p>
            </div>
          </div>

          <div className="absolute -right-2 bottom-24 hidden rounded-2xl border border-border bg-surface px-3.5 py-3 shadow-card sm:block">
            <div className="flex items-center gap-2">
              <Lock className="size-4 text-primary" aria-hidden="true" />
              <p className="text-[11px] font-semibold text-foreground">Exact location never shown</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container-page relative mt-14 sm:mt-20">
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-2">Start in</span>
          {featuredAreas.map((area) => (
            <Link
              key={area.name}
              href={`/areas/${areaSlug(area.name)}`}
              className="rounded-full border border-border bg-surface/80 px-3.5 py-1.5 text-xs font-medium text-muted transition hover:border-primary/40 hover:text-primary-soft"
            >
              {area.name}
            </Link>
          ))}
          <Link
            href="/areas"
            className="rounded-full border border-pink-border bg-primary/[0.06] px-3.5 py-1.5 text-xs font-semibold text-primary-soft transition hover:bg-primary/10"
          >
            All areas
          </Link>
        </div>
      </div>
    </section>
  );
}

export function FoundingProofSection({ stories }: { stories: SuccessStory[] }) {
  const realStory = stories[0];

  return (
    <section className="border-y border-border bg-surface-2/70 py-18 sm:py-22" id="founding">
      <div className="container-page">
        <SectionHeading
          eyebrow="Founding stage"
          title={
            <>
              Early days. <span className="font-serif italic text-gradient">Honest by design.</span>
            </>
          }
          description="We would rather show you what is real now than borrow credibility from a story that is not ours yet."
        />

        <div className="mt-11 grid gap-4 md:grid-cols-3">
          <Card className="p-6">
            <span className="grid size-10 place-items-center rounded-xl bg-primary/12 text-primary">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-base font-bold text-foreground">Founding memberships open</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              A small first group in Abuja and abroad is shaping this community. No invented numbers,
              no “thousands of members” line.
            </p>
          </Card>

          <Card className="p-6">
            <span className="grid size-10 place-items-center rounded-xl bg-success/12 text-success">
              <MapPin className="size-5" aria-hidden="true" />
            </span>
            <h3 className="mt-5 text-base font-bold text-foreground">Neighbourhoods on the map</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Maitama, Wuse 2, Garki, Asokoro, Gwarinpa and Jabi have their own pages. Members in the
              US, UK, Canada and France can join too.
            </p>
            <Link href="/areas" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary-soft hover:underline">
              Browse areas <ArrowRight className="size-3" aria-hidden="true" />
            </Link>
          </Card>

          <Card className="p-6">
            <span className="grid size-10 place-items-center rounded-xl bg-warning/12 text-warning">
              {realStory ? <HeartHandshake className="size-5" aria-hidden="true" /> : <Clock3 className="size-5" aria-hidden="true" />}
            </span>
            {realStory ? (
              <>
                <h3 className="mt-5 text-base font-bold text-foreground">What early members say</h3>
                <p className="mt-2 font-serif text-lg leading-relaxed text-foreground">
                  “{realStory.story}”
                </p>
                <p className="mt-3 text-xs font-semibold text-primary-soft">
                  {realStory.couple_names} · published with consent
                </p>
              </>
            ) : (
              <>
                <h3 className="mt-5 text-base font-bold text-foreground">What early members say</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  This space stays empty until a real member chooses to share. We will publish
                  feedback only with written consent.
                </p>
              </>
            )}
          </Card>
        </div>
      </div>
    </section>
  );
}

function StepVisual({ step }: { step: 1 | 2 | 3 | 4 }) {
  if (step === 1) {
    return (
      <div className="mt-6 rounded-2xl border border-border bg-surface-2/70 p-4" aria-hidden="true">
        <div className="flex gap-2">
          <span className="size-12 rounded-xl bg-primary/12" />
          <span className="size-12 rounded-xl bg-success/12" />
          <span className="size-12 rounded-xl border border-dashed border-border-strong" />
        </div>
        <div className="mt-3 h-2 w-4/5 rounded-full bg-border" />
        <div className="mt-2 h-2 w-3/5 rounded-full bg-border" />
      </div>
    );
  }
  if (step === 2) {
    return (
      <div className="mt-6 rounded-2xl border border-border bg-surface-2/70 p-4" aria-hidden="true">
        <div className="mx-auto grid size-20 place-items-center rounded-2xl border-2 border-primary/40 bg-surface">
          <ScanFace className="size-8 text-primary" />
        </div>
        <p className="mt-3 text-center text-[11px] font-semibold text-primary-soft">Pose: turn left</p>
      </div>
    );
  }
  if (step === 3) {
    return (
      <div className="mt-6 space-y-2 rounded-2xl border border-border bg-surface-2/70 p-4" aria-hidden="true">
        <div className="flex flex-wrap gap-1.5">
          <span className="rounded-full bg-primary/12 px-2.5 py-1 text-[10px] font-semibold text-primary-soft">Serious</span>
          <span className="rounded-full bg-surface px-2.5 py-1 text-[10px] font-semibold text-muted">Maitama</span>
          <span className="rounded-full bg-surface px-2.5 py-1 text-[10px] font-semibold text-muted">Verified only</span>
        </div>
        <div className="h-10 rounded-xl bg-surface" />
      </div>
    );
  }
  return (
    <div className="mt-6 space-y-2 rounded-2xl border border-border bg-surface-2/70 p-4" aria-hidden="true">
      <div className="ml-auto w-4/5 rounded-2xl rounded-br-sm bg-primary/12 px-3 py-2 text-[10px] text-primary-soft">
        Coffee this week?
      </div>
      <div className="w-3/5 rounded-2xl rounded-bl-sm bg-surface px-3 py-2 text-[10px] text-muted">
        Yes, let’s talk.
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[10px] font-semibold text-success">
        <Video className="size-3" /> Video date available
      </div>
    </div>
  );
}

export function HowItWorksSection() {
  const steps = [
    {
      icon: UserRoundCheck,
      title: "Build an honest profile",
      body: "Add two or more photos, your intentions and the area you know best. Free to start.",
      visual: 1 as const,
    },
    {
      icon: ScanFace,
      title: "Verify with a live selfie",
      body: "Follow a random pose prompt. A person checks it against your photos before approval.",
      visual: 2 as const,
    },
    {
      icon: Sparkles,
      title: "Discover with intention",
      body: "Filter by area, intention and shared interests. No infinite swipe deck.",
      visual: 3 as const,
    },
    {
      icon: MessageCircle,
      title: "Talk, then meet",
      body: "Chat privately, take a video date when ready, and meet in public when it feels right.",
      visual: 4 as const,
    },
  ];

  return (
    <section className="py-20 sm:py-24" id="how-it-works">
      <div className="container-page">
        <SectionHeading
          eyebrow="How it works"
          title={
            <>
              Four steps. <span className="font-serif italic text-gradient">No games.</span>
            </>
          }
          description="A shorter path from hello to a real conversation — with checks along the way."
        />

        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <Card key={step.title} className="flex flex-col p-5">
              <div className="flex items-start justify-between gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-primary/12 text-primary">
                  <step.icon className="size-5" aria-hidden="true" />
                </span>
                <span className="font-serif text-3xl font-semibold text-primary/25">0{index + 1}</span>
              </div>
              <h3 className="mt-5 text-base font-bold text-foreground">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
              <StepVisual step={step.visual} />
            </Card>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-muted-2">
          Core features open after your selfie is approved. That check protects you and everyone else.
        </p>
      </div>
    </section>
  );
}

export function VerificationSection() {
  const checks = [
    {
      icon: Camera,
      title: "What we check",
      items: [
        "A live selfie using a random pose prompt",
        "A human comparison with your profile photos",
        "A one-time code for your phone number",
        "Optional government ID for a higher trust badge",
      ],
    },
    {
      icon: ShieldCheck,
      title: "Who reviews it",
      items: [
        "Trained moderators approve or reject selfies",
        "Photos are reviewed before they go live",
        "Reports and blocks go to a human queue",
        "Impersonation and money requests are removed",
      ],
    },
    {
      icon: Lock,
      title: "How we handle data",
      items: [
        "NDPA 2023 principles guide our practices",
        "Exact location is never shown to members",
        "Photos use short-lived signed links",
        "You can export or delete your data",
      ],
    },
  ];

  return (
    <section className="border-y border-border bg-surface-2/70 py-20 sm:py-24" id="verification">
      <div className="container-page grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <PillBadge>Verification and safety</PillBadge>
          <h2 className="mt-5 font-heading text-3xl font-bold leading-[1.14] text-foreground sm:text-4xl">
            Trust you can see. <span className="font-serif italic text-gradient">Privacy you keep.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            We tell you exactly what happens to your information and who looks at it. No vague
            “enterprise-grade” claims.
          </p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <SafetyBadge />
            <Badge variant="soft">
              <BadgeCheck className="size-3" aria-hidden="true" /> Human moderation
            </Badge>
            <Badge variant="neutral">NDPA-aligned</Badge>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/safety" variant="outline">
              Safety centre
            </ButtonLink>
            <Link href="/privacy" className="inline-flex items-center px-2 text-sm font-semibold text-primary-soft underline decoration-pink-border underline-offset-4 hover:text-primary">
              Privacy Policy
            </Link>
          </div>
          <p className="mt-8 rounded-2xl border border-border bg-surface/70 p-4 text-xs leading-relaxed text-muted">
            In an emergency, call 112 in Nigeria or your local emergency number. {SITE.name} is not an
            emergency service.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {checks.map((check, index) => (
            <Card key={check.title} className={`p-5 ${index === 2 ? "sm:col-span-2" : ""}`}>
              <span className="grid size-10 place-items-center rounded-xl bg-success/12 text-success">
                <check.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-[15px] font-bold text-foreground">{check.title}</h3>
              <ul className="mt-3 space-y-2.5">
                {check.items.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[13px] leading-relaxed text-muted">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-success" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>

      <div className="container-page mt-12">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SAFETY_TIPS.slice(0, 4).map((tip) => (
            <div key={tip.title} className="rounded-2xl border border-border bg-surface/70 p-4">
              <p className="text-sm font-bold text-foreground">{tip.title}</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{tip.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function NeighbourhoodsSection() {
  return (
    <section className="py-20 sm:py-24" id="areas">
      <div className="container-page">
        <SectionHeading
          eyebrow="Area by area"
          title={
            <>
              Start where you are. <span className="font-serif italic text-gradient">Meet nearby.</span>
            </>
          }
          description="Abuja is our home base, but the doors are open beyond it. Each area has its own page, not a generic shared link."
        />

        <div className="mt-11 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {featuredAreas.map((area, index) => (
            <Link
              key={area.name}
              href={`/areas/${areaSlug(area.name)}`}
              className="group rounded-2xl border border-border bg-surface/70 p-5 transition hover:border-primary/40 hover:bg-surface-2"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="flex items-center gap-1.5 text-base font-bold text-foreground">
                    <MapPin className="size-4 text-primary" aria-hidden="true" />
                    {area.name}
                  </p>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{area.blurb}</p>
                </div>
                <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted transition group-hover:border-primary/40 group-hover:text-primary">
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/70">
                Area {String(index + 1).padStart(2, "0")}
              </p>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <ButtonLink href="/areas" variant="outline">
            See every area <ArrowRight className="size-4" />
          </ButtonLink>
          <span className="inline-flex items-center gap-1.5 text-xs text-muted">
            <Globe2 className="size-3.5 text-primary" aria-hidden="true" />
            International members are welcome
          </span>
        </div>
      </div>
    </section>
  );
}

export function PricingSection({ pricingNote }: { pricingNote?: string | null }) {
  const includes = [
    "Discovery and filters",
    "Chat with your matches",
    "In-app video dates",
    "See who liked you",
    "Verified-only filters",
    "Human moderation",
  ];

  return (
    <section className="border-y border-border bg-surface-2/70 py-20 sm:py-24" id="pricing">
      <div className="container-page grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <PillBadge>Membership, explained</PillBadge>
          <h2 className="mt-5 font-heading text-3xl font-bold leading-[1.14] text-foreground sm:text-4xl">
            Pay for care, <span className="font-serif italic text-gradient">not for attention.</span>
          </h2>
          <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-muted">
            Your membership funds verification, human moderation and scam prevention. It also keeps
            the space free of adverts, boosts and pay-per-message charges.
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
            Create your profile and preview the experience free. Pay only when you want to start real
            conversations.
          </p>
        </div>

        <Card className="relative overflow-hidden border-pink-border bg-surface p-7 sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 size-48 rounded-full bg-primary/10 blur-3xl" aria-hidden="true" />
          <div className="relative">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary">
                  One membership
                </p>
                <h3 className="mt-2 font-heading text-xl font-bold text-foreground">Everything included</h3>
              </div>
              <Badge variant="soft">{MONEY_BACK_DAYS}-day guarantee</Badge>
            </div>

            <div className="mt-7 flex items-end gap-2">
              <span className="font-heading text-5xl font-bold tracking-tight text-foreground">
                {PRICE_DISPLAY}
              </span>
              <span className="pb-1.5 text-sm text-muted-2">/ month</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Or {QUARTERLY_PRICE_DISPLAY} for 3 months — about {QUARTERLY_MONTHLY_EQUIVALENT} per month.
            </p>

            <div className="my-7 divider-glow" />

            <ul className="space-y-3">
              {includes.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            <ButtonLink href="/join" size="lg" className="mt-7 w-full">
              {JOIN_LABEL}
            </ButtonLink>

            <p className="mt-4 text-[11px] leading-relaxed text-muted-2">
              Renews monthly until you cancel. Cancel in Billing any time; access continues to the end
              of the period you paid for. Your first payment has a {MONEY_BACK_DAYS}-day money-back
              guarantee. Payments handled by Paystack.
            </p>
            <Link href="/refund-policy" className="mt-2 inline-block text-[11px] font-semibold text-primary-soft underline underline-offset-2">
              Read the Refund Policy
            </Link>

            {pricingNote ? (
              <p className="mt-4 rounded-xl border border-warning/20 bg-warning/[0.06] p-3 text-center text-[11px] leading-relaxed text-warning">
                {pricingNote}
              </p>
            ) : null}
          </div>
        </Card>
      </div>
    </section>
  );
}

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  const items = faqs.map((faq) => ({
    value: faq.id,
    title: faq.question,
    content: <p>{faq.answer}</p>,
  }));

  return (
    <section className="py-20 sm:py-24" id="faq">
      <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div>
          <PillBadge>Good questions</PillBadge>
          <h2 className="mt-5 font-heading text-3xl font-bold leading-[1.14] text-foreground sm:text-4xl">
            The <span className="font-serif italic text-gradient">honest answers.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Still unsure? Write to {SITE.email}. A person will reply.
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
      <section className="border-y border-border bg-surface-2/70 py-16 sm:py-20" id="success-stories">
        <div className="container-page">
          <EmptyState
            className="mx-auto mt-6 max-w-2xl"
            icon={<CalendarHeartIcon />}
            title="No published stories yet"
            description="When members choose to share a real experience with written consent, it will appear here. We do not invent testimonials."
          />
        </div>
      </section>
    );
  }

  return (
    <section className="border-y border-border bg-surface-2/70 py-20 sm:py-24" id="success-stories">
      <div className="container-page">
        <SectionHeading
          eyebrow="Success stories"
          title={
            <>
              Real stories, <span className="font-serif italic text-gradient">real consent</span>
            </>
          }
          description="Published only with written permission from everyone involved."
        />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {stories.slice(0, 3).map((story) => (
            <Card key={story.id} className="p-6">
              <div className="flex items-center gap-2">
                <Badge variant="soft">{story.area ?? "Abuja"}</Badge>
                <BadgeCheck className="size-4 text-success" aria-label="Consent confirmed" />
              </div>
              <p className="mt-4 font-serif text-lg leading-relaxed text-foreground">“{story.story}”</p>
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

function CalendarHeartIcon() {
  return <FileCheck2 className="size-6" aria-hidden="true" />;
}

const COMMUNITY_MOMENTS = [
  {
    src: "/images/site/whatsapp-1.jpg",
    alt: "Abuja Connect Spot community moment",
  },
  {
    src: "/images/site/whatsapp-2.jpg",
    alt: "Abuja Connect Spot community gathering",
  },
  {
    src: "/images/site/whatsapp-3.jpg",
    alt: "Abuja Connect Spot community connection",
  },
] as const;

export function CommunityMomentsSection() {
  return (
    <section className="py-16 sm:py-20">
      <div className="container-page">
        <div className="max-w-2xl">
          <PillBadge>Real moments</PillBadge>
          <h2 className="mt-5 font-heading text-3xl font-bold leading-[1.14] text-foreground sm:text-4xl">
            Community, <span className="font-serif italic text-gradient">in real life.</span>
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Abuja Connect Spot is built around real people and intentional connection — online and offline.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {COMMUNITY_MOMENTS.map((photo, index) => (
            <div
              key={photo.src}
              className="group relative overflow-hidden rounded-[1.5rem] border border-border bg-surface-2 shadow-card"
            >
              <div className="relative aspect-[4/5]">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 640px) 33vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.02]"
                  priority={index === 0}
                />
              </div>
            </div>
          ))}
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
          <div className="pointer-events-none absolute inset-0 bg-radial-pink opacity-70" aria-hidden="true" />
          <div className="pointer-events-none absolute inset-0 pattern-dots opacity-20" aria-hidden="true" />
          <div className="relative mx-auto max-w-2xl">
            <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-pink-border bg-primary/10 text-primary">
              <HeartHandshake className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-6 font-heading text-3xl font-bold leading-[1.12] text-foreground sm:text-5xl">
              Start with a <span className="font-serif italic text-gradient">real profile.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-[15px] leading-relaxed text-muted sm:text-base">
              Create your profile, verify your selfie and see whether this feels calmer than the apps
              you have tried. Founding memberships are open in Abuja and abroad.
            </p>
            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <ButtonLink href="/join" size="lg">
                {JOIN_LABEL}
              </ButtonLink>
              <Link href="/pricing" className="inline-flex items-center px-2 text-sm font-semibold text-primary-soft underline decoration-pink-border underline-offset-4 hover:text-primary">
                Read membership terms
              </Link>
            </div>
            <p className="mt-6 text-[11px] text-muted-2">
              18+ only · {SITE.name} · Abuja roots, international welcome
            </p>
          </div>
        </GlassCard>
      </div>
    </section>
  );
}
