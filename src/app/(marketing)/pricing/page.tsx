import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import {
  ArrowRight,
  CalendarClock,
  Check,
  CreditCard,
  LockKeyhole,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Accordion } from "@/components/ui/accordion";
import { Badge, PillBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/feedback";
import { MONEY_BACK_DAYS, SITE } from "@/lib/constants";
import { CurrencySelector } from "@/components/marketing/currency-selector";
import { getActivePlans } from "@/lib/data/plans";
import { getSiteSettings } from "@/lib/data/settings";
import { formatNaira, absoluteUrl } from "@/lib/utils";
import type { Plan } from "@/types";

export const metadata: Metadata = {
  title: "Pricing & membership",
  description:
    "Membership is ₦20,000 monthly or ₦55,000 for 3 months. Free profile preview, 7-day money-back guarantee, clear cancellation, secure Paystack checkout.",
  alternates: { canonical: "/pricing" },
  openGraph: {
    url: absoluteUrl("/pricing"),
    images: [OG_IMAGE],
  },
};

const included = [
  "Access to compatible matches",
  "Private messaging",
  "Video dating",
  "Verified profiles",
  "Location-based matching",
  "Unlimited discovery and advanced filters",
  "Private, real-time chat with matches",
  "In-app video dates",
  "Human moderation and scam checks",
  "Cancel any time from Billing",
];

function intervalLabel(plan: Plan) {
  if (plan.interval === "monthly") return "per month";
  if (plan.interval === "quarterly") return "per 3 months";
  if (plan.interval === "semiannual") return "per 6 months";
  return `per ${plan.interval_months} months`;
}

const billingFaqs = [
  {
    value: "renewal",
    title: "When will I be charged?",
    content: (
      <p>
        Your first payment is taken at checkout. The subscription then renews automatically at the
        end of each paid period using the payment method you authorised through Paystack. We will
        email a receipt for every successful payment.
      </p>
    ),
  },
  {
    value: "cancel",
    title: "How do I cancel?",
    content: (
      <p>
        Sign in, open Billing and choose Cancel subscription. Your access continues until the end of
        the period you have already paid for, and you will not be charged again. You can also email
        support and we will help you cancel.
      </p>
    ),
  },
  {
    value: "refund",
    title: "What if it is not right for me?",
    content: (
      <p>
        Your first payment has a 7-day money-back guarantee. Email support within 7 days of that
        payment and we will refund it. Read the <a href="/refund-policy">Refund Policy</a> for the
        full terms.
      </p>
    ),
  },
  {
    value: "payment-methods",
    title: "What can I pay with?",
    content: (
      <p>
        Paystack supports debit and credit cards, bank transfer, USSD and mobile money. Your card
        details are entered on Paystack&apos;s secure checkout and never reach our servers.
      </p>
    ),
  },
  {
    value: "hides",
    title: "Are there hidden charges?",
    content: (
      <p>
        No. There are no credit packs, boosts, pay-per-message fees or adverts. The price shown at
        checkout includes everything. Any multi-month plan is clearly labelled with its total price
        and renewal period.
      </p>
    ),
  },
  {
    value: "free",
    title: "Can I look around before paying?",
    content: (
      <p>
        Yes. Create an account, verify your age, build your profile and explore a limited sample of
        discovery for free. Likes, full discovery, chat and video dates require an active membership.
        You will always see the price before you pay.
      </p>
    ),
  },
];

export default async function PricingPage() {
  const [plans, settings] = await Promise.all([getActivePlans(), getSiteSettings()]);
  const visiblePlans = plans.length > 0 ? plans : [];
  const showMultiMonth = settings.features.multiMonthPlans;

  return (
    <>
      <PageHero
        eyebrow="Membership"
        title={
          <>
            One price.{" "}
            <span className="font-serif italic text-gradient">No games.</span>
          </>
        }
        description="Abuja Connect Spot is funded by memberships, not adverts or pay-per-message credits. Build your profile for free and subscribe when you are ready to meet people."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/join" rightIcon={<ArrowRight className="size-4" />}>
            Create your free profile
          </ButtonLink>
          <ButtonLink href="#billing" variant="outline">
            Billing questions
          </ButtonLink>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <div className="mb-6">
            <CurrencySelector />
          </div>
          <div className={`grid gap-4 ${visiblePlans.length > 1 ? "lg:grid-cols-3" : "mx-auto max-w-xl"}`}>
            {visiblePlans.map((plan, index) => {
              const featured = plan.interval === "monthly" || index === 0;
              return (
                <Card
                  key={plan.id}
                  className={
                    featured
                      ? "relative overflow-hidden border-pink-border bg-surface-2/80 p-7"
                      : "relative overflow-hidden p-7"
                  }
                >
                  {featured ? (
                    <div className="pointer-events-none absolute -right-16 -top-16 size-44 rounded-full bg-primary/20 blur-3xl" aria-hidden="true" />
                  ) : null}
                  <div className="relative">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                          {plan.interval === "monthly" ? "Monthly membership" : "Multi-month membership"}
                        </p>
                        <h2 className="mt-2 font-heading text-xl font-bold text-foreground">{plan.name}</h2>
                      </div>
                      {featured ? <Badge variant="soft">Most flexible</Badge> : null}
                    </div>

                    <div className="mt-7 flex items-end gap-2">
                      <span className="font-heading text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
                        {formatNaira(plan.amount_kobo)}
                      </span>
                      <span className="pb-1.5 text-sm text-muted-2">{intervalLabel(plan)}</span>
                    </div>
                    <p className="mt-1 text-xs text-muted-2">
                      {plan.interval === "monthly"
                        ? "Renews monthly · cancel any time"
                        : `${plan.interval_months} months of access · renews at the end of the period`}
                    </p>

                    <div className="my-6 divider-glow" />

                    <ul className="space-y-2.5">
                      {included.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-foreground">
                          <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>

                    <ButtonLink href={`/join?plan=${encodeURIComponent(plan.code)}`} className="mt-7 w-full" size="lg">
                      Choose {plan.name}
                    </ButtonLink>
                    <p className="mt-3 text-center text-[11px] text-muted-2">
                      Secure checkout by Paystack
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>

          <div className="mx-auto mt-6 flex max-w-3xl items-start gap-3 rounded-2xl border border-success/25 bg-success/[0.06] p-4 sm:p-5">
            <ShieldCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden="true" />
            <p className="text-[13px] leading-relaxed text-foreground">
              <strong>{MONEY_BACK_DAYS}-day money-back guarantee.</strong> If your first membership
              payment is not right, email {SITE.email} within {MONEY_BACK_DAYS} days and we will
              refund it. You can also cancel any time and keep access until the paid period ends.
            </p>
          </div>

          {!showMultiMonth ? (
            <p className="mx-auto mt-5 max-w-xl text-center text-[11px] leading-relaxed text-muted-2">
              Multi-month plans are not currently on sale. Only the price shown above will be
              charged.
            </p>
          ) : null}

          {settings.pricingNote ? (
            <p className="mx-auto mt-5 max-w-2xl rounded-2xl border border-warning/20 bg-warning/[0.06] p-4 text-center text-xs leading-relaxed text-warning">
              {settings.pricingNote}
            </p>
          ) : null}

          <div className="mx-auto mt-10 grid max-w-4xl gap-4 sm:grid-cols-3">
            {[
              {
                icon: LockKeyhole,
                title: "PCI-compliant checkout",
                body: "Card details go directly to Paystack. We never see or store your full card number.",
              },
              {
                icon: RefreshCw,
                title: "No surprise renewal",
                body: "The renewal date and amount are shown in Billing. Cancel any time before renewal.",
              },
              {
                icon: ShieldCheck,
                title: "Access after cancellation",
                body: "Cancel and keep the access you already paid for until the period ends.",
              },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl border border-border bg-surface/70 p-5">
                <item.icon className="size-5 text-primary" aria-hidden="true" />
                <p className="mt-3 text-sm font-bold text-foreground">{item.title}</p>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface-2/70 py-16 sm:py-20" id="billing">
        <div className="container-page grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <PillBadge>Billing, explained</PillBadge>
            <h2 className="mt-5 font-heading text-3xl font-bold text-foreground sm:text-4xl">
              Clear terms.{" "}
              <span className="font-serif italic text-gradient">No traps.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              If anything about billing is unclear, contact support before you pay. We would rather
              answer a question than resolve a dispute.
            </p>
            <div className="mt-6 space-y-3">
              <ButtonLink href="/refund-policy" variant="outline">
                Refund policy
              </ButtonLink>
              <ButtonLink href="/contact" variant="ghost">
                Ask a billing question
              </ButtonLink>
            </div>
            <div className="mt-8 flex items-start gap-2.5 rounded-2xl border border-border bg-surface/70 p-4">
              <CalendarClock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-muted">
                If a renewal payment fails, we may keep limited access for up to 3 days while the
                payment is retried. After that, the account returns to free mode until payment is
                completed.
              </p>
            </div>
          </div>

          <Accordion items={billingFaqs} defaultOpen="renewal" />
        </div>
      </section>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Compare"
            title={
              <>
                Free account vs{" "}
                <span className="font-serif italic text-gradient">membership</span>
              </>
            }
            description="You can create, verify and edit your profile for free. Membership unlocks the parts of the platform that involve meeting other people."
          />
          <div className="mx-auto mt-8 max-w-3xl overflow-hidden rounded-card border border-border">
            <table className="w-full text-left text-sm">
              <thead className="bg-surface-2/80 text-xs uppercase tracking-wider text-muted-2">
                <tr>
                  <th className="px-5 py-4 font-semibold">Feature</th>
                  <th className="px-4 py-4 text-center font-semibold">Free</th>
                  <th className="px-4 py-4 text-center font-semibold text-primary">Member</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface/40">
                {[
                  ["Create and edit your profile", true, true],
                  ["Selfie and phone verification", true, true],
                  ["Discovery and filters", false, true],
                  ["Likes, passes and matches", false, true],
                  ["Private chat", false, true],
                  ["In-app video dates", false, true],
                  ["See who liked you", false, true],
                  ["Cancel any time", true, true],
                ].map(([label, free, paid]) => (
                  <tr key={String(label)}>
                    <td className="px-5 py-3.5 text-muted">{label}</td>
                    <td className="px-4 py-3.5 text-center">
                      {free ? (
                        <Check className="mx-auto size-4 text-success" aria-label="Included" />
                      ) : (
                        <XCircle className="mx-auto size-4 text-muted-2/50" aria-label="Not included" />
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-center">
                      {paid ? (
                        <Check className="mx-auto size-4 text-success" aria-label="Included" />
                      ) : (
                        <XCircle className="mx-auto size-4 text-muted-2/50" aria-label="Not included" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/join" size="lg">
              Join now
            </ButtonLink>
            <ButtonLink href="/login" size="lg" variant="outline">
              Member login
            </ButtonLink>
          </div>
          <p className="mt-5 flex items-center justify-center gap-2 text-center text-[11px] text-muted-2">
            <CreditCard className="size-3.5" aria-hidden="true" /> Payments processed by Paystack ·
            18+ only
          </p>
        </div>
      </section>
    </>
  );
}
