import type { Metadata } from "next";
import Link from "next/link";
import { CalendarClock, Check, CreditCard, Lock, Sparkles } from "lucide-react";
import { requireOnboarded } from "@/lib/auth/session";
import { getActivePlans, getPlans } from "@/lib/data/plans";
import { getPaymentHistory } from "@/lib/data/app";
import { getSiteSettings } from "@/lib/data/settings";
import { isPaystackConfigured } from "@/lib/server/env";
import { isSubscriptionActive, subscriptionStatusLabel } from "@/lib/subscriptions";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { CancelSubscriptionButton } from "@/components/app/billing-actions";
import { SubscribeButton } from "@/components/app/actions";
import { formatDate, formatNaira } from "@/lib/utils";
import type { PaymentStatus } from "@/types";

export const metadata: Metadata = {
  title: "Billing & membership",
};

export const dynamic = "force-dynamic";

const PAYMENT_VARIANT: Record<PaymentStatus, "success" | "warning" | "danger" | "neutral"> = {
  success: "success",
  pending: "warning",
  failed: "danger",
  refunded: "neutral",
};

const STATUS_MESSAGES: Record<string, { title: string; tone: "success" | "warning" | "danger" }> = {
  success: { title: "Payment received. Your membership is active.", tone: "success" },
  failed: { title: "That payment did not go through. No charge was completed.", tone: "danger" },
  reversed: { title: "That payment was reversed by the provider.", tone: "danger" },
  abandoned: { title: "Checkout was closed before payment.", tone: "warning" },
  pending: { title: "Payment is still pending confirmation.", tone: "warning" },
  "missing-reference": { title: "The payment reference was missing.", tone: "danger" },
  "not-configured": { title: "Payments are not configured on this deployment.", tone: "warning" },
  "verification-failed": {
    title: "We could not verify that payment. If you were charged, contact support with your reference.",
    tone: "danger",
  },
};

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const state = await requireOnboarded();
  const params = await searchParams;
  const statusParam = Array.isArray(params.status) ? params.status[0] : params.status;
  const statusMessage = statusParam ? STATUS_MESSAGES[statusParam] : null;
  const reason = Array.isArray(params.reason) ? params.reason[0] : params.reason;

  const [plans, activePlans, payments, settings] = await Promise.all([
    getPlans(),
    getActivePlans(),
    getPaymentHistory(),
    getSiteSettings(),
  ]);

  const subscription = state.subscription;
  const hasAccess = isSubscriptionActive(subscription);
  const visiblePlans = (settings.features.multiMonthPlans ? activePlans : activePlans.filter((plan) => plan.interval === "monthly"));
  const currentPlan = subscription ? plans.find((plan) => plan.id === subscription.plan_id) ?? null : null;

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Billing & membership</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          One simple membership unlocks discovery, likes and unlimited conversations with verified members.
        </p>
      </div>

      {statusMessage ? (
        <div
          className={
            statusMessage.tone === "success"
              ? "rounded-2xl border border-success/30 bg-success/[0.08] px-4 py-3 text-sm text-success"
              : statusMessage.tone === "danger"
                ? "rounded-2xl border border-danger/30 bg-danger/[0.08] px-4 py-3 text-sm text-danger"
                : "rounded-2xl border border-warning/30 bg-warning/[0.08] px-4 py-3 text-sm text-warning"
          }
          role="status"
        >
          {statusMessage.title}
        </div>
      ) : null}

      {reason === "subscription" ? (
        <div className="rounded-2xl border border-primary/25 bg-primary/[0.06] px-4 py-3 text-sm leading-relaxed text-primary-soft">
          An active membership is needed for discovery and chat. Choose a plan below to continue where you
          left off.
        </div>
      ) : null}

      {!isPaystackConfigured() ? (
        <div className="rounded-2xl border border-warning/30 bg-warning/[0.06] px-4 py-3 text-sm leading-relaxed text-warning">
          Checkout is not configured on this deployment yet. Add your Paystack keys and plan codes to enable
          payments. Billing history still loads for existing members.
        </div>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          {visiblePlans.length === 0 ? (
            <EmptyState
              icon={<CreditCard className="size-6" />}
              title="No plans are available"
              description="A plan has not been published yet. Contact support and we will help you activate membership."
              action={<ButtonLink href="/contact">Contact support</ButtonLink>}
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {visiblePlans.map((plan) => {
                const isCurrent = subscription?.plan_id === plan.id && hasAccess;
                return (
                  <Card key={plan.id} className={isCurrent ? "border-primary/50" : undefined}>
                    <CardHeader className="p-5">
                      <div className="flex items-center justify-between gap-2">
                        <h2 className="font-heading text-lg font-bold text-white">{plan.name}</h2>
                        {isCurrent ? <Badge variant="soft">Current</Badge> : null}
                      </div>
                      <p className="mt-2 font-heading text-3xl font-bold text-white">
                        {formatNaira(plan.amount_kobo)}
                        <span className="ml-1 text-sm font-normal text-muted">
                          / {plan.interval_months === 1 ? "month" : `${plan.interval_months} months`}
                        </span>
                      </p>
                    </CardHeader>
                    <CardBody className="space-y-4 p-5 pt-0">
                      <ul className="space-y-2 text-sm text-muted">
                        {[
                          "Unlimited likes and messages",
                          "See who liked you",
                          "Video dates and advanced filters",
                          "Verified-member badge eligibility",
                        ].map((item) => (
                          <li key={item} className="flex items-start gap-2">
                            <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                            {item}
                          </li>
                        ))}
                      </ul>
                      {isCurrent ? (
                        <ButtonLink href="/app/discover" className="w-full" variant="outline">
                          Go to discovery
                        </ButtonLink>
                      ) : (
                        <SubscribeButton planCode={plan.code} label={hasAccess ? "Extend membership" : "Subscribe"} />
                      )}
                    </CardBody>
                  </Card>
                );
              })}
            </div>
          )}

          <Card>
            <CardHeader className="flex flex-wrap items-center justify-between gap-3 p-5">
              <h2 className="font-heading text-base font-bold text-white">Payment history</h2>
              <Badge variant="neutral">{payments.length}</Badge>
            </CardHeader>
            <CardBody className="p-0">
              {payments.length === 0 ? (
                <p className="px-5 py-8 text-center text-sm text-muted">No payments yet.</p>
              ) : (
                <div className="divide-y divide-white/8">
                  {payments.map((payment) => (
                    <div key={payment.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                      <div>
                        <p className="text-sm font-semibold text-white">{formatNaira(payment.amount_kobo)}</p>
                        <p className="text-[11px] text-muted-2">
                          {formatDate(payment.paid_at ?? payment.created_at)} · {payment.reference}
                        </p>
                      </div>
                      <Badge variant={PAYMENT_VARIANT[payment.status]}>{payment.status}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader className="p-5">
              <div className="flex items-center gap-2">
                <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Sparkles className="size-4" aria-hidden="true" />
                </span>
                <h2 className="font-heading text-base font-bold text-white">Your membership</h2>
              </div>
            </CardHeader>
            <CardBody className="space-y-4 p-5 pt-0">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-2">Status</p>
                <p className={hasAccess ? "text-sm font-bold text-success" : "text-sm font-bold text-warning"}>
                  {subscriptionStatusLabel(subscription)}
                </p>
              </div>
              {currentPlan ? (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-2">Plan</p>
                  <p className="text-sm text-white">{currentPlan.name}</p>
                </div>
              ) : null}
              {subscription?.current_period_end ? (
                <div>
                  <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-2">
                    <CalendarClock className="size-3.5" aria-hidden="true" /> Access until
                  </p>
                  <p className="text-sm text-white">{formatDate(subscription.current_period_end)}</p>
                </div>
              ) : null}
              {subscription?.status === "past_due" && subscription.grace_period_ends_at ? (
                <p className="rounded-xl border border-warning/25 bg-warning/[0.06] px-3 py-2 text-xs leading-relaxed text-warning">
                  Your last renewal failed. Access ends on {formatDate(subscription.grace_period_ends_at)} unless
                  payment succeeds.
                </p>
              ) : null}
              {hasAccess && !subscription?.cancel_at_period_end ? (
                <CancelSubscriptionButton periodEnd={subscription?.current_period_end ?? null} />
              ) : null}
              {subscription?.cancel_at_period_end ? (
                <p className="rounded-xl border border-white/10 bg-white/[0.02] px-3 py-2 text-xs leading-relaxed text-muted">
                  Renewal is cancelled. You keep access until {formatDate(subscription.current_period_end)}.
                </p>
              ) : null}
            </CardBody>
          </Card>

          <Card className="p-5 text-xs leading-relaxed text-muted-2">
            <p className="flex items-center gap-1.5 font-semibold text-white">
              <Lock className="size-3.5 text-primary" aria-hidden="true" /> Secure payments
            </p>
            <p className="mt-1.5">
              Payments are processed by Paystack. Card details never touch our servers. The amount shown is in
              Nigerian Naira and includes all applicable taxes.
            </p>
            <p className="mt-2">
              Need a refund or invoice? Read the{" "}
              <Link href="/refund-policy" className="text-primary-soft underline underline-offset-2">
                refund policy
              </Link>{" "}
              or{" "}
              <Link href="/contact" className="text-primary-soft underline underline-offset-2">
                contact support
              </Link>
              .
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
