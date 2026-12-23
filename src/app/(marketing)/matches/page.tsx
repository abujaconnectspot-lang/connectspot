import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import {
  ArrowRight,
  BadgeCheck,
  Heart,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
} from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Badge, PillBadge, SafetyBadge, VerifiedBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/feedback";
import { AREA_NAMES, INTERESTS } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Matches preview",
  description:
    "Preview how discovery works on Abuja Connect Spot: neighbourhood filters, shared interests, intent matching and verified profiles. Profile cards shown are illustrative placeholders.",
  alternates: { canonical: "/matches" },
  openGraph: {
    url: absoluteUrl("/matches"),
    images: [OG_IMAGE],
  },
};

const filters = [
  { label: "Age", value: "25 – 36" },
  { label: "Area", value: "Wuse 2, Jabi" },
  { label: "Intent", value: "Serious" },
  { label: "Distance", value: "Within 15 km" },
];

const previewCards = [
  {
    area: "Maitama",
    distance: "Under 3 km",
    intent: "Serious",
    interests: ["Food & restaurants", "Live music", "Travel"],
    gradient: "from-[#5b1b3d] via-[#31142a] to-[#120910]",
  },
  {
    area: "Wuse 2",
    distance: "3–8 km",
    intent: "Marriage-minded",
    interests: ["Faith", "Cooking", "Afrobeats"],
    gradient: "from-[#3a203f] via-[#241428] to-[#100a14]",
  },
  {
    area: "Gwarinpa",
    distance: "8–15 km",
    intent: "Friendship first",
    interests: ["Fitness", "Football", "Movies"],
    gradient: "from-[#1f3b3a] via-[#122624] to-[#08100f]",
  },
];

export default function MatchesPreviewPage() {
  return (
    <>
      <PageHero
        eyebrow="Matches preview"
        title={
          <>
            People who fit the life you{" "}
            <span className="font-serif italic text-gradient">actually live</span>
          </>
        }
        description="This is a preview of how discovery looks inside the app. The cards below are illustrative placeholders — not real members, photos or testimonials."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/join" rightIcon={<ArrowRight className="size-4" />}>
            Join to see real profiles
          </ButtonLink>
          <ButtonLink href="/how-it-works" variant="outline">
            How membership works
          </ButtonLink>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start lg:gap-16">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="primary">Preview mode</Badge>
              <Badge variant="neutral">Illustrative only</Badge>
              <Badge variant="soft">
                <BadgeCheck className="size-3" aria-hidden="true" /> Verified members only
              </Badge>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {filters.map((filter) => (
                <span
                  key={filter.label}
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-2/60 px-3.5 py-2 text-xs text-muted"
                >
                  <span className="text-muted-2">{filter.label}</span>
                  <span className="font-semibold text-foreground">{filter.value}</span>
                </span>
              ))}
              <span className="inline-flex items-center gap-2 rounded-full border border-pink-border bg-primary/[0.08] px-3.5 py-2 text-xs font-semibold text-primary-soft">
                <SlidersHorizontal className="size-3.5" aria-hidden="true" /> All filters
              </span>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {previewCards.map((card, index) => (
                <Card
                  key={card.area}
                  className="relative overflow-hidden p-0"
                  aria-label={`Illustrative profile preview ${index + 1}`}
                >
                  <div className={`relative aspect-[4/3] bg-gradient-to-br ${card.gradient}`}>
                    <div className="absolute inset-0 pattern-dots opacity-20" aria-hidden="true" />
                    <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                      <Badge variant="neutral" className="backdrop-blur">
                        <Sparkles className="size-3" aria-hidden="true" /> Preview
                      </Badge>
                      <VerifiedBadge />
                    </div>
                    <div className="absolute inset-x-4 bottom-4">
                      <p className="font-serif text-xl font-semibold text-foreground/90">Verified member photo</p>
                      <p className="mt-1 text-[11px] text-foreground/50">
                        Photos are only visible to signed-in members.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-3 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-foreground">Member profile</p>
                      <span className="inline-flex items-center gap-1 text-[11px] text-muted-2">
                        <MapPin className="size-3 text-primary" aria-hidden="true" />
                        {card.area} · {card.distance}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="soft">{card.intent}</Badge>
                      {card.interests.map((interest) => (
                        <Badge key={interest} variant="neutral">
                          {interest}
                        </Badge>
                      ))}
                    </div>
                    <div className="flex gap-2 pt-1">
                      <span className="grid h-9 flex-1 place-items-center rounded-full border border-border text-xs text-muted-2">
                        Pass
                      </span>
                      <span className="grid h-9 flex-1 place-items-center rounded-full bg-primary/15 text-xs font-semibold text-primary-soft">
                        <Heart className="mr-1 size-3.5" aria-hidden="true" /> Like
                      </span>
                    </div>
                  </div>
                </Card>
              ))}

              <Card className="flex flex-col items-center justify-center border-dashed p-6 text-center">
                <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <Lock className="size-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-sm font-bold text-foreground">Real profiles unlock after membership</p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">
                  We do not publish member photos, names or private details on the public site.
                </p>
                <ButtonLink href="/join" size="sm" className="mt-4">
                  Create an account
                </ButtonLink>
              </Card>
            </div>

            <p className="mt-5 text-[11px] leading-relaxed text-muted-2">
              Profiles in this preview are design placeholders. No real member is depicted, and no
              member count, match count or testimonial is fabricated. Live platform numbers appear
              only when the database has real data to report.
            </p>
          </div>

          <div className="space-y-4 lg:sticky lg:top-28">
            <Card className="p-6">
              <PillBadge>Discovery</PillBadge>
              <h2 className="mt-4 font-heading text-2xl font-bold text-foreground">
                Search less.{" "}
                <span className="font-serif italic text-gradient">Notice more.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                The discovery engine ranks people by preference fit, shared interests, verification
                and recent activity — not by who paid for a boost.
              </p>
              <div className="mt-5 space-y-3">
                {[
                  { icon: Search, label: "Filter by what matters", body: "Age, area, intention, faith, education, distance and verification." },
                  { icon: Heart, label: "Shared interests first", body: "Common ground is surfaced so opening a conversation is easier." },
                  { icon: ShieldCheck, label: "Verification-weighted", body: "Verified profiles rank higher. Unverified profiles can be filtered out entirely." },
                  { icon: MapPin, label: "Approximate distance", body: "Only a distance band is shown — never an exact address or live location." },
                ].map((item) => (
                  <div key={item.label} className="flex gap-3">
                    <span className="mt-0.5 grid size-8 shrink-0 place-items-center rounded-lg bg-surface-2/60 text-primary">
                      <item.icon className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[13px] font-semibold text-foreground">{item.label}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted">{item.body}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center gap-2">
                <SafetyBadge />
                <Badge variant="neutral">18+</Badge>
              </div>
              <h3 className="mt-4 text-sm font-bold text-foreground">What you will never see</h3>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
                <li>· A member&apos;s exact coordinates or home address</li>
                <li>· Phone numbers or emails on a public profile</li>
                <li>· Photos of people who have not consented to be shown</li>
                <li>· Fake online counts or invented success stories</li>
              </ul>
              <ButtonLink href="/safety" size="sm" variant="surface" className="mt-4">
                Safety centre <ArrowRight className="size-3.5" />
              </ButtonLink>
            </Card>
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface-2/60 py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Coverage"
            title={
              <>
                Across the{" "}
                <span className="font-serif italic text-gradient">whole FCT</span>
              </>
            }
            description="Choose your neighbourhood and how far you are willing to travel. You can change this any time."
          />
          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2">
            {AREA_NAMES.map((area) => (
              <span
                key={area}
                className="rounded-full border border-border bg-surface-2/60 px-3 py-1.5 text-xs text-muted"
              >
                {area}
              </span>
            ))}
          </div>
          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap justify-center gap-2">
            {INTERESTS.slice(0, 12).map((interest) => (
              <span key={interest} className="inline-flex items-center gap-1.5 rounded-full bg-primary/[0.06] px-3 py-1.5 text-xs text-primary-soft">
                <Star className="size-3" aria-hidden="true" /> {interest}
              </span>
            ))}
          </div>
          <div className="mt-9 text-center">
            <ButtonLink href="/join" size="lg">
              Join Abuja Connect Spot
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
