import { NextResponse } from "next/server";
import { getPaymentProvider } from "@/lib/paystack";
import { isPaystackConfigured } from "@/lib/server/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  recordSuccessfulPayment,
  markPaymentFailed,
  markSubscriptionPastDue,
  disableSubscriptionRecord,
} from "@/lib/billing";

export const dynamic = "force-dynamic";

interface PaystackEvent {
  event: string;
  data: Record<string, unknown> & {
    id?: number | string;
    reference?: string;
    amount?: number;
    currency?: string;
    paid_at?: string;
    metadata?: { user_id?: string; plan_code?: string } | null;
    customer?: { email?: string; customer_code?: string };
    subscription?: { subscription_code?: string; email_token?: string } | null;
    subscription_code?: string;
  };
}

export async function POST(request: Request) {
  if (!isPaystackConfigured()) {
    return NextResponse.json({ ok: false, error: "Payments are not configured." }, { status: 503 });
  }

  const rawBody = await request.text();
  const signature = request.headers.get("x-paystack-signature");
  if (!getPaymentProvider().verifyWebhook(rawBody, signature)) {
    return NextResponse.json({ ok: false, error: "Invalid signature." }, { status: 401 });
  }

  let event: PaystackEvent;
  try {
    event = JSON.parse(rawBody) as PaystackEvent;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid payload." }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const eventId = `${event.event}:${String(event.data?.id ?? event.data?.reference ?? Date.now())}`;

  const { error: insertError } = await admin.from("webhook_events").insert({
    id: eventId,
    provider: "paystack",
    event_type: event.event,
    payload: event.data ?? {},
  });
  if (insertError) {
    if (insertError.code === "23505") {
      return NextResponse.json({ ok: true, duplicate: true });
    }
    console.error("[paystack] could not persist webhook event", insertError.message);
  }

  try {
    switch (event.event) {
      case "charge.success": {
        const data = event.data;
        const userId = data.metadata?.user_id;
        if (userId && data.reference) {
          await recordSuccessfulPayment({
            userId,
            reference: data.reference,
            amountKobo: Number(data.amount ?? 0),
            amount: Number(data.amount ?? 0) / 100,
            currency: data.currency ?? "NGN",
            planCode: data.metadata?.plan_code ?? null,
            paidAt: data.paid_at ?? null,
            raw: data,
            customerCode: data.customer?.customer_code ?? null,
            subscriptionCode: data.subscription?.subscription_code ?? null,
            emailToken: data.subscription?.email_token ?? null,
          });
        }
        break;
      }
      case "charge.failed": {
        if (event.data.reference) await markPaymentFailed(event.data.reference, event.data);
        break;
      }
      case "invoice.payment_failed": {
        const code = event.data.subscription?.subscription_code ?? event.data.subscription_code;
        if (code) await markSubscriptionPastDue(code);
        break;
      }
      case "subscription.disable":
      case "subscription.not_renew": {
        const code = event.data.subscription_code ?? event.data.subscription?.subscription_code;
        if (code) await disableSubscriptionRecord(code);
        break;
      }
      default:
        break;
    }
  } catch (error) {
    console.error("[paystack] webhook handling failed", event.event, error);
    // Returning 500 asks Paystack to retry; the webhook_events row already
    // exists, so a retry will be recognised as a duplicate. Remove it so the
    // retry is processed again.
    await admin.from("webhook_events").delete().eq("id", eventId);
    return NextResponse.json({ ok: false, error: "Webhook processing failed." }, { status: 500 });
  }

  await admin
    .from("webhook_events")
    .update({ processed_at: new Date().toISOString() })
    .eq("id", eventId);

  return NextResponse.json({ ok: true });
}
