import type { Subscription } from "@/types";

/**
 * Single source of truth for whether a subscription currently grants access.
 * - active / canceled: access until `current_period_end`
 * - past_due: access until the 3-day grace period ends
 * - expired: no access
 */
export function isSubscriptionActive(
  subscription: Pick<
    Subscription,
    "status" | "current_period_end" | "grace_period_ends_at"
  > | null | undefined,
  now: Date = new Date(),
): boolean {
  if (!subscription) return false;
  const periodEnd = subscription.current_period_end
    ? new Date(subscription.current_period_end).getTime()
    : Number.NaN;

  if (subscription.status === "active" || subscription.status === "canceled") {
    return Number.isFinite(periodEnd) && periodEnd > now.getTime();
  }

  if (subscription.status === "past_due") {
    const graceEnd = subscription.grace_period_ends_at
      ? new Date(subscription.grace_period_ends_at).getTime()
      : Number.NaN;
    return Number.isFinite(graceEnd) && graceEnd > now.getTime();
  }

  return false;
}

export function gracePeriodEnd(from: Date = new Date(), days = 3) {
  return new Date(from.getTime() + days * 24 * 60 * 60 * 1000);
}

export function addMonths(date: Date, months: number) {
  const next = new Date(date);
  next.setMonth(next.getMonth() + months);
  return next;
}

export function subscriptionStatusLabel(subscription: Subscription | null): string {
  if (!subscription) return "No subscription";
  switch (subscription.status) {
    case "active":
      return subscription.cancel_at_period_end ? "Active — cancels at period end" : "Active";
    case "past_due":
      return "Payment needed";
    case "canceled":
      return "Cancelled";
    case "expired":
      return "Expired";
    default:
      return "Unknown";
  }
}
