import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import {
  ArrowRight,
  BadgeCheck,
  CalendarHeart,
  Check,
  CreditCard,
  HeartHandshake,
  Lock,
  MessageCircle,
  ShieldCheck,
  UserRoundPlus,
  Video,
} from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Badge, PillBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/feedback";
import { PRICE_DISPLAY } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "How Abuja Connect Spot works: create a profile, verify your selfie, discover compatible members by Abuja neighbourhood, chat and take a private video date.",
  alternates: { canonical: "/how-it-works" },
  openGraph: {
    url: absoluteUrl("/how-it-works"),
    images: [OG_IMAGE],
  },
};

const steps = [
  {
    icon: UserRoundPlus,
    title: "Create your account",
    body: "Sign up with your email, confirm you are 18 or older, and agree to the Terms and Privacy Policy. No payment is needed to create an account.",
    details: [
      "Email and password, or password reset by email",
      "18+ declaration checked again against your date of birth",
      "Your account starts hidden until your profile is complete",
    ],
  },
  {
    icon: BadgeCheck,
    title: "Build and verify your profile",
    body: "Add at least two clear photos, a short bio, your Abuja neighbourhood and what you are looking for. Photos are moderated before they appear.",
    details: [
      "Uploads are re-encoded to strip location and camera metadata",
      "Selfie verification with a random pose prompt",
      "Optional government ID verification for a higher trust badge",
      "Phone number verification with a one-time code (Nigeria, US, UK, Canada, France)",
    ],
  },
  {
    icon: HeartHandshake,
    title: "Discover with intention",
    body: "Set your preferences — age range, neighbourhoods, intention, religion, education and distance. You see people who match, not an endless deck.",
    details: [
      "Verified-only and online-now filters",
      "Shared interests surfaced first",
      "Approximate distance bands, never exact location",
      "Pass, like or super-like with clear daily limits",
    ],
  },
  {
    icon: MessageCircle,
    title: "Match and talk",
    body: "When two people like each other, a private chat opens. You can report, block or unmatch from any conversation without notifying the other person.",
    details: [
      "Real-time messages and photo sharing",
      "Suspicious contact details and scam patterns are flagged",
      "Incognito and online-status controls in Settings",
      "Human moderation queue for reports",
    ],
  },
  {
    icon: Video,
    title: "Take a video date",
    body: "Invite a match to a private, two-person video room. No phone number or personal link is shared. You both join from inside the app.",
    details: [
      "Room links expire and are only issued to the two matched members",
      "Camera and microphone permissions requested only when joining",
      "End the call at any time; the room is closed afterwards",
    ],
  },
  {
    icon: CalendarHeart,
    title: "Meet safely in person",
    body: "When you are ready, meet in a public place in Abuja. Tell a trusted friend where you are going and arrange your own transport.",
    details: [
      "Use the safety centre checklist before a first date",
      "Never send money, airtime or transport fare to a match",
      "Report anything that feels wrong — even after the date",
    ],
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <PageHero
        eyebrow="The walkthrough"
        title={
          <>
            From sign-up to a{" "}
            <span className="font-serif italic text-gradient">real date</span>
          </>
        }
        description="A clear look at how Abuja Connect Spot works, what we ask of you, and what you should expect from other members. No dark patterns, no surprise charges."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/join" rightIcon={<ArrowRight className="size-4" />}>
            Create your profile
          </ButtonLink>
          <ButtonLink href="/pricing" variant="outline">
            See membership details
          </ButtonLink>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="grid gap-5">
            {steps.map((step, index) => (
              <Card key={step.title} className="relative overflow-hidden p-6 sm:p-8">
                <div className="grid gap-6 lg:grid-cols-[auto_1fr_1fr] lg:items-start">
                  <div className="flex items-center gap-3 lg:block">
                    <span className="grid size-12 place-items-center rounded-2xl border border-pink-border bg-primary/10 text-primary">
                      <step.icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-serif text-2xl font-semibold text-foreground/20 lg:mt-3 lg:block">
                      0{index + 1}
                    </span>
                  </div>
                  <div>
                    <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">{step.title}</h2>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
                  </div>
                  <ul className="space-y-2.5">
                    {step.details.map((detail) => (
                      <li key={detail} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-muted">
                        <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface-2/60 py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <PillBadge>Membership</PillBadge>
            <h2 className="mt-5 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              What {PRICE_DISPLAY} a month{" "}
              <span className="font-serif italic text-gradient">actually buys</span>
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-muted">
              One membership, full access. No credit packs, no paid boosts and no advertising. The
              fee funds verification, human moderation and the running of the platform.
            </p>
            <div className="mt-6 space-y-3">
              {[
                "Full discovery, filters and likes",
                "Private chat with your matches",
                "In-app video dates",
                "See who liked you",
                "Human moderation and scam checks",
                "Cancel any time — access continues to the end of the paid period",
              ].map((item) => (
                <p key={item} className="flex items-start gap-2.5 text-sm text-muted">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  {item}
                </p>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/pricing">Full pricing</ButtonLink>
              <ButtonLink href="/refund-policy" variant="outline">
                Refund policy
              </ButtonLink>
            </div>
          </div>

          <div className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <CreditCard className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Payments by Paystack</h3>
                  <p className="text-xs text-muted-2">Card, bank transfer, USSD and mobile money</p>
                </div>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">
                Payment details are entered on Paystack&apos;s PCI-compliant checkout. We verify
                every payment server-side and never store your card number or CVV.
              </p>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-success/10 text-success">
                  <Lock className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Your privacy</h3>
                  <p className="text-xs text-muted-2">Private storage and short-lived links</p>
                </div>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">
                Photos live in private storage and are served through signed links that expire. Exact
                coordinates are never stored or shown. You can export or delete your data from
                Settings.
              </p>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-warning/10 text-warning">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Real humans, real consequences</h3>
                  <p className="text-xs text-muted-2">Reports are reviewed, not auto-closed</p>
                </div>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">
                Fake profiles, scams, harassment and solicitation are against our rules. Accounts
                that break them can be suspended or banned, and serious cases may be reported to the
                authorities.
              </p>
              <div className="mt-3">
                <Badge variant="soft">Moderation queue with audit trail</Badge>
              </div>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Ready when you are"
            title={
              <>
                Start with a profile, not a{" "}
                <span className="font-serif italic text-gradient">paywall</span>
              </>
            }
            description="Create an account and build your profile for free. Subscribe when you want to start meeting people."
          />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/join" size="lg">
              Join now
            </ButtonLink>
            <ButtonLink href="/safety" size="lg" variant="outline">
              Read the safety centre
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
