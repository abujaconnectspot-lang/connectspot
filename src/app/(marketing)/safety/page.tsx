import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Ban,
  Flag,
  Fingerprint,
  HeartHandshake,
  Lock,
  MessageCircle,
  PhoneCall,
  ShieldCheck,
  UserRoundCheck,
} from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Badge, PillBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/feedback";
import { REPORT_REASONS, SAFETY_TIPS } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Safety centre",
  description:
    "Practical safety advice for dating in Abuja: verification, first-date checklist, avoiding scams and how to report or block someone on Abuja Connect Spot.",
  alternates: { canonical: "/safety" },
  openGraph: {
    url: absoluteUrl("/safety"),
    images: [OG_IMAGE],
  },
};

const beforeMeet = [
  "Meet in a busy, public place — a café, restaurant or mall in a familiar area.",
  "Tell a trusted friend where you are going, who you are meeting and when you expect to be back.",
  "Arrange your own transport there and back. Do not accept a stranger's driver.",
  "Keep your phone charged and share your live location with a friend you trust.",
  "Have a check-in plan: a call or message at an agreed time.",
  "Never leave your drink unattended and do not accept an opened drink from anyone.",
];

const redFlags = [
  "Asks for money, airtime, transport fare, crypto or gift cards",
  "Pushes to move to WhatsApp or Telegram immediately",
  "Refuses a video call or claims the camera is broken every time",
  "Says they are overseas but needs you to receive a package or payment",
  "Threatens to share photos or information if you do not comply",
  "Pressures you to meet somewhere private on the first date",
  "Says they are 18 but their profile or behaviour suggests otherwise",
];

export default function SafetyPage() {
  return (
    <>
      <PageHero
        eyebrow="Safety centre"
        title={
          <>
            Trust is earned.{" "}
            <span className="font-serif italic text-gradient">Start there.</span>
          </>
        }
        description="No platform can promise that every person is safe. What we can do is verify, moderate, give you control and act when someone breaks the rules. Here is how to protect yourself — and how to get help."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/community-guidelines" rightIcon={<ArrowRight className="size-4" />}>
            Read the community rules
          </ButtonLink>
          <ButtonLink href="/contact" variant="outline">
            Contact support
          </ButtonLink>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {SAFETY_TIPS.map((tip) => (
              <Card key={tip.title} className="p-6">
                <span className="grid size-10 place-items-center rounded-xl bg-success/10 text-success">
                  <ShieldCheck className="size-5" aria-hidden="true" />
                </span>
                <h2 className="mt-4 text-base font-bold text-foreground">{tip.title}</h2>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{tip.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface-2/60 py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div>
            <PillBadge>First date checklist</PillBadge>
            <h2 className="mt-5 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              Before you{" "}
              <span className="font-serif italic text-gradient">meet</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Excitement is normal. So is being careful. A genuine match will respect your boundaries
              and your request to take things slowly.
            </p>
            <ul className="mt-6 space-y-3">
              {beforeMeet.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted">
                  <BadgeCheck className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <PillBadge>Red flags</PillBadge>
            <h2 className="mt-5 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              When to{" "}
              <span className="font-serif italic text-gradient">walk away</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Trust the pattern, not the excuse. If any of these appear, stop engaging and report the
              account.
            </p>
            <ul className="mt-6 space-y-3">
              {redFlags.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-2xl border border-danger/25 bg-danger/[0.06] p-4">
              <p className="text-sm font-bold text-foreground">Never send money. Ever.</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                No genuine match needs airtime, transport fare, hospital bills, data bundles or
                crypto. Requests for money are the most common sign of a dating scam.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="How we protect you"
            title={
              <>
                Tools you can use{" "}
                <span className="font-serif italic text-gradient">right now</span>
              </>
            }
            description="Every member has access to these safety controls, whether or not they have an active membership."
          />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: UserRoundCheck,
                title: "Verification",
                body: "Selfie checks with a random pose prompt, optional ID verification and photo moderation. Verified profiles can be prioritised in your filters.",
              },
              {
                icon: Flag,
                title: "Report",
                body: "Report a profile, message or photo from inside the app. Choose a reason and add context. Reports go to a human moderation queue.",
              },
              {
                icon: Ban,
                title: "Block and unmatch",
                body: "Blocking hides you from each other immediately. Unmatching closes the conversation. Neither person is told who reported whom.",
              },
              {
                icon: Fingerprint,
                title: "Privacy controls",
                body: "Hide your online status, limit who can see you and keep photos behind signed links. Exact locations are never shown.",
              },
              {
                icon: Lock,
                title: "Secure data",
                body: "Row-level security limits access to your data. You can request an export or initiate account deletion from Settings.",
              },
              {
                icon: MessageCircle,
                title: "Conversation safeguards",
                body: "Suspicious links and contact details are flagged in chat, and message rate limits reduce spam and scam blasts.",
              },
            ].map((item) => (
              <Card key={item.title} className="p-6">
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <item.icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-base font-bold text-foreground">{item.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-muted">{item.body}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface-2/60 py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <PillBadge>Reporting</PillBadge>
            <h2 className="mt-5 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              How to report{" "}
              <span className="font-serif italic text-gradient">someone</span>
            </h2>
            <ol className="mt-6 space-y-4">
              {[
                "Open the profile or conversation and tap the report button.",
                "Choose the closest reason — fake profile, scam, harassment, solicitation, inappropriate content, suspected underage, spam or other.",
                "Add details and, if it is safe to do so, keep screenshots.",
                "Submit. You can block the person immediately while the report is reviewed.",
                "We review the report, may request more information, and act under our community guidelines. We do not tell the other person who reported them.",
              ].map((step, index) => (
                <li key={step} className="flex gap-3.5">
                  <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                    {index + 1}
                  </span>
                  <p className="text-sm leading-relaxed text-muted">{step}</p>
                </li>
              ))}
            </ol>
            <div className="mt-6 flex flex-wrap gap-2">
              {REPORT_REASONS.map((reason) => (
                <Badge key={reason.value} variant="neutral">
                  {reason.label}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <Card className="border-danger/25 p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-danger/10 text-danger">
                  <PhoneCall className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-foreground">If you are in immediate danger</h3>
                  <p className="text-xs text-muted-2">Nigeria emergency line</p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Call <span className="font-bold text-foreground">112</span> or go to the nearest police
                station. Abuja Connect Spot is not an emergency service and cannot dispatch help.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted-2">
                For concerns involving a child, contact the Nigeria Police Force or NAPTIP. If you
                are unsure, call 112 and explain the situation.
              </p>
            </Card>
            <Card className="p-6">
              <div className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                  <HeartHandshake className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-sm font-bold text-foreground">Support, not judgment</h3>
                  <p className="text-xs text-muted-2">Reach a human</p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                If you have experienced harassment, fraud or an unsafe date, you can contact our
                support team. We will listen, explain your options and help where we can.
              </p>
              <ButtonLink href="/contact" size="sm" variant="surface" className="mt-4">
                Contact support
              </ButtonLink>
            </Card>
            <Card className="p-6">
              <h3 className="text-sm font-bold text-foreground">Underage users</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Abuja Connect Spot is strictly 18+. If you believe a member is under 18, report the
                profile immediately and select “Suspected underage user”. We prioritise these reports
                and remove accounts that cannot prove they meet the age requirement.
              </p>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page text-center">
          <SectionHeading
            eyebrow="One more thing"
            title={
              <>
                You do not owe anyone{" "}
                <span className="font-serif italic text-gradient">your time</span>
              </>
            }
            description="You can leave a date, end a call or stop a conversation at any point. Politeness is not a contract. Your safety always comes first."
          />
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/join">Join with confidence</ButtonLink>
            <ButtonLink href="/community-guidelines" variant="outline">
              Community guidelines
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}
