import "server-only";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { GRACE_PERIOD_DAYS } from "@/lib/constants";
import type { Plan, Subscription } from "@/types";

export function addMonths(date: Date, months: number) {
  const next = new Date(date.getTime());
  const targetMonth = next.getUTCMonth() + months;
  const day = next.getUTCDate();
  next.setUTCMonth(targetMonth, 1);
  const daysInMonth = new Date(Date.UTC(next.getUTCFullYear(), next.getUTCMonth() + 1, 0)).getUTCDate();
  next.setUTCDate(Math.min(day, daysInMonth));
  return next;
}

export function intervalMonthsForPlanCode(code: string | null | undefined) {
  if (code === "premium_quarterly") return 3;
  if (code === "premium_semiannual") return 6;
  return 1;
}

export interface RecordPaymentInput {
  userId: string;
  reference: string;
  amountKobo: number;
  amount?: number | null;
  currency?: string | null;
  planCode?: string | null;
  paidAt?: string | null;
  raw?: Record<string, unknown> | null;
  customerCode?: string | null;
  subscriptionCode?: string | null;
  emailToken?: string | null;
}

export interface RecordPaymentResult {
  subscription: Subscription;
  plan: Plan | null;
  periodStart: string;
  periodEnd: string;
}

/**
 * Activates (or extends) a membership after a verified payment. Idempotent:
 * the unique reference on payments and user_id on subscriptions make repeated
 * webhook deliveries safe.
 */
export async function recordSuccessfulPayment({
  userId,
  reference,
  amountKobo,
  amount = null,
  currency = "NGN",
  planCode,
  paidAt,
  raw,
  customerCode,
  subscriptionCode,
  emailToken,
}: RecordPaymentInput): Promise<RecordPaymentResult> {
  const admin = createSupabaseAdminClient();

  const { data: planRow } = await admin
    .from("plans")
    .select("*")
    .eq("code", planCode ?? "")
    .maybeSingle();
  const plan = (planRow as Plan | null) ?? null;
  const months = plan?.interval_months ?? intervalMonthsForPlanCode(planCode);

  const paidDate = paidAt ? new Date(paidAt) : new Date();
  const periodStart = new Date(paidDate.getTime());
  const periodEnd = addMonths(periodStart, months);

  const { data: existingSubscription } = await admin
    .from("subscriptions")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  // Extend from the current period end when the member renews early and that
  // end date is still in the future. Otherwise start from the payment date.
  let startAt = periodStart;
  if (existingSubscription?.current_period_end) {
    const currentEnd = new Date(existingSubscription.current_period_end as string);
    if (currentEnd.getTime() > paidDate.getTime()) startAt = currentEnd;
  }
  const endAt = addMonths(startAt, months);

  const { data: subscription, error: subscriptionError } = await admin
    .from("subscriptions")
    .upsert(
      {
        user_id: userId,
        plan_id: plan?.id && isUuid(plan.id) ? plan.id : null,
        status: "active",
        current_period_start: startAt.toISOString(),
        current_period_end: endAt.toISOString(),
        grace_period_ends_at: null,
        paystack_customer_code: customerCode ?? existingSubscription?.paystack_customer_code ?? null,
        paystack_subscription_code:
          subscriptionCode ?? existingSubscription?.paystack_subscription_code ?? null,
        paystack_email_token: emailToken ?? existingSubscription?.paystack_email_token ?? null,
        cancel_at_period_end: false,
        canceled_at: null,
      },
      { onConflict: "user_id" },
    )
    .select("*")
    .single();

  if (subscriptionError || !subscription) {
    throw new Error(subscriptionError?.message ?? "Could not activate the membership.");
  }

  const { data: existingPayment } = await admin
    .from("payments")
    .select("id")
    .eq("reference", reference)
    .maybeSingle();

  const paymentPayload = {
    user_id: userId,
    subscription_id: subscription.id as string,
    reference,
    amount_kobo: amountKobo,
    amount: amount ?? null,
    currency: currency || "NGN",
    status: "success" as const,
    plan_code: planCode ?? null,
    paid_at: paidDate.toISOString(),
    raw: raw ?? {},
  };

  if (existingPayment?.id) {
    await admin.from("payments").update(paymentPayload).eq("id", existingPayment.id);
  } else {
    await admin.from("payments").insert(paymentPayload);
  }

  return {
    subscription: subscription as Subscription,
    plan,
    periodStart: startAt.toISOString(),
    periodEnd: endAt.toISOString(),
  };
}

export async function markPaymentFailed(reference: string, raw?: Record<string, unknown> | null) {
  try {
    const admin = createSupabaseAdminClient();
    await admin
      .from("payments")
      .update({ status: "failed", raw: raw ?? {} })
      .eq("reference", reference)
      .eq("status", "pending");
  } catch (error) {
    console.error("[billing] could not mark payment failed", error);
  }
}

export async function markSubscriptionPastDue(subscriptionCode: string) {
  const admin = createSupabaseAdminClient();
  const graceEnds = new Date(Date.now() + GRACE_PERIOD_DAYS * 24 * 60 * 60 * 1000);
  const { data } = await admin
    .from("subscriptions")
    .update({
      status: "past_due",
      grace_period_ends_at: graceEnds.toISOString(),
    })
    .eq("paystack_subscription_code", subscriptionCode)
    .select("user_id")
    .maybeSingle();
  return (data?.user_id as string | undefined) ?? null;
}

export async function disableSubscriptionRecord(subscriptionCode: string) {
  const admin = createSupabaseAdminClient();
  const { data } = await admin
    .from("subscriptions")
    .update({
      status: "canceled",
      cancel_at_period_end: true,
      canceled_at: new Date().toISOString(),
    })
    .eq("paystack_subscription_code", subscriptionCode)
    .select("user_id")
    .maybeSingle();
  return (data?.user_id as string | undefined) ?? null;
}

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}
