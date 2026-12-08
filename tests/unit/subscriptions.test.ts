import { describe, expect, it } from "vitest";
import {
  addMonths,
  gracePeriodEnd,
  isSubscriptionActive,
  subscriptionStatusLabel,
} from "@/lib/subscriptions";
import type { Subscription } from "@/types";

const NOW = new Date("2026-06-01T12:00:00.000Z");

function sub(partial: Partial<Subscription>): Subscription {
  return {
    id: "00000000-0000-0000-0000-000000000000",
    user_id: "00000000-0000-0000-0000-000000000001",
    plan_id: "00000000-0000-0000-0000-000000000002",
    status: "active",
    current_period_start: "2026-05-01T00:00:00.000Z",
    current_period_end: "2026-07-01T00:00:00.000Z",
    grace_period_ends_at: null,
    paystack_customer_code: null,
    paystack_subscription_code: null,
    paystack_email_token: null,
    cancel_at_period_end: false,
    canceled_at: null,
    created_at: "2026-05-01T00:00:00.000Z",
    updated_at: "2026-05-01T00:00:00.000Z",
    ...partial,
  };
}

describe("isSubscriptionActive", () => {
  it("denies access with no subscription", () => {
    expect(isSubscriptionActive(null, NOW)).toBe(false);
    expect(isSubscriptionActive(undefined, NOW)).toBe(false);
  });

  it("grants access while an active period is in the future", () => {
    expect(isSubscriptionActive(sub({ status: "active" }), NOW)).toBe(true);
  });

  it("denies access once the active period has ended", () => {
    expect(
      isSubscriptionActive(sub({ status: "active", current_period_end: "2026-05-01T00:00:00.000Z" }), NOW),
    ).toBe(false);
  });

  it("keeps access for cancelled plans until the period ends", () => {
    expect(isSubscriptionActive(sub({ status: "canceled" }), NOW)).toBe(true);
    expect(
      isSubscriptionActive(sub({ status: "canceled", current_period_end: "2026-05-01T00:00:00.000Z" }), NOW),
    ).toBe(false);
  });

  it("grants past_due access only inside the grace window", () => {
    expect(
      isSubscriptionActive(
        sub({ status: "past_due", grace_period_ends_at: "2026-06-03T12:00:00.000Z" }),
        NOW,
      ),
    ).toBe(true);
    expect(
      isSubscriptionActive(
        sub({ status: "past_due", grace_period_ends_at: "2026-05-30T12:00:00.000Z" }),
        NOW,
      ),
    ).toBe(false);
    expect(isSubscriptionActive(sub({ status: "past_due", grace_period_ends_at: null }), NOW)).toBe(false);
  });

  it("denies access to expired plans", () => {
    expect(isSubscriptionActive(sub({ status: "expired" }), NOW)).toBe(false);
  });

  it("treats invalid dates as inactive", () => {
    expect(isSubscriptionActive(sub({ status: "active", current_period_end: "not-a-date" }), NOW)).toBe(false);
  });
});

describe("gracePeriodEnd", () => {
  it("adds three days by default", () => {
    const end = gracePeriodEnd(NOW);
    expect(end.getTime() - NOW.getTime()).toBe(3 * 24 * 60 * 60 * 1000);
  });

  it("honours a custom number of days", () => {
    const end = gracePeriodEnd(NOW, 1);
    expect(end.getTime() - NOW.getTime()).toBe(24 * 60 * 60 * 1000);
  });
});

describe("addMonths", () => {
  it("advances by the given number of months without mutating input", () => {
    const start = new Date("2026-01-15T12:00:00");
    const next = addMonths(start, 1);
    expect(next.getMonth()).toBe(1);
    expect(start.getMonth()).toBe(0);
    expect(next.getDate()).toBe(15);
  });
});

describe("subscriptionStatusLabel", () => {
  it("describes each state for the UI", () => {
    expect(subscriptionStatusLabel(null)).toBe("No subscription");
    expect(subscriptionStatusLabel(sub({ status: "active" }))).toBe("Active");
    expect(subscriptionStatusLabel(sub({ status: "active", cancel_at_period_end: true }))).toBe(
      "Active — cancels at period end",
    );
    expect(subscriptionStatusLabel(sub({ status: "past_due" }))).toBe("Payment needed");
    expect(subscriptionStatusLabel(sub({ status: "canceled" }))).toBe("Cancelled");
    expect(subscriptionStatusLabel(sub({ status: "expired" }))).toBe("Expired");
  });
});
