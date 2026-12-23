import { NextResponse, type NextRequest } from "next/server";
import { getPaymentProvider } from "@/lib/paystack";
import { isPaystackConfigured, serverEnv } from "@/lib/server/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { recordSuccessfulPayment, markPaymentFailed } from "@/lib/billing";
import { getExchangeRates, convertBaseAmountToCurrency, PAYSTACK_SUPPORTED_CURRENCIES } from "@/lib/currencies";
import { sendSubscriptionReceiptEmail } from "@/lib/email";
import { formatDate, formatNaira } from "@/lib/utils";

export const dynamic = "force-dynamic";

/**
 * Paystack redirect target. This is a convenience path for the browser only —
 * the webhook remains the source of truth. A payment is never marked successful
 * without a server-side verify call to Paystack.
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const reference = url.searchParams.get("reference") ?? url.searchParams.get("trxref");
  const fallback = new URL("/app/billing", url.origin);

  if (!reference) {
    fallback.searchParams.set("status", "missing-reference");
    return NextResponse.redirect(fallback, { status: 303 });
  }
  if (!isPaystackConfigured()) {
    fallback.searchParams.set("status", "not-configured");
    return NextResponse.redirect(fallback, { status: 303 });
  }

  const admin = createSupabaseAdminClient();
  const { data: payment } = await admin
    .from("payments")
    .select("*")
    .eq("reference", reference)
    .maybeSingle();

  try {
    const result = await getPaymentProvider().verify(reference);

    if (result.status === "success") {
      const userId =
        (result.raw?.metadata as { user_id?: string } | undefined)?.user_id ??
        (payment?.user_id as string | undefined);
      const planCode =
        (result.raw?.metadata as { plan_code?: string } | undefined)?.plan_code ??
        (payment?.plan_code as string | null | undefined) ??
        null;

      if (!userId) throw new Error("Payment is missing a member reference.");
      const paymentCurrency = String(result.currency ?? payment?.currency ?? "NGN").toUpperCase();
      if (!PAYSTACK_SUPPORTED_CURRENCIES.includes(paymentCurrency as never)) {
        throw new Error("Unsupported payment currency.");
      }
      const rates = await getExchangeRates();
      const expectedAmount = convertBaseAmountToCurrency(
        Number(payment?.amount_kobo ?? 2_000_000),
        paymentCurrency,
        rates,
      );
      const verifiedAmount = result.amountKobo / 100;
      if (Math.abs(verifiedAmount - expectedAmount) > Math.max(0.5, expectedAmount * 0.01)) {
        throw new Error("Verified amount does not match the expected price.");
      }

      const { subscription, plan, periodEnd } = await recordSuccessfulPayment({
        userId,
        reference,
        amountKobo: result.amountKobo,
        amount: result.amountKobo / 100,
        currency: result.currency,
        planCode,
        paidAt: result.paidAt,
        raw: result.raw,
        customerCode: result.customerCode,
        subscriptionCode: result.subscriptionCode,
        emailToken:
          (result.raw?.subscription as { email_token?: string } | undefined)?.email_token ?? null,
      });

      const { data: profile } = await admin
        .from("profiles")
        .select("display_name, notification_preferences")
        .eq("id", userId)
        .maybeSingle();
      const preferences = (profile?.notification_preferences ?? {}) as { billing?: boolean };
      if (result.customerEmail && preferences.billing !== false) {
        await sendSubscriptionReceiptEmail({
          to: result.customerEmail,
          name: (profile?.display_name as string | null) ?? "there",
          amountDisplay: formatNaira(result.amountKobo),
          periodEnd: formatDate(periodEnd),
        });
      }
      void subscription;
      void plan;

      fallback.searchParams.set("status", "success");
      return NextResponse.redirect(fallback, { status: 303 });
    }

    if (["failed", "reversed", "abandoned"].includes(result.status)) {
      await markPaymentFailed(reference, result.raw);
    }
    fallback.searchParams.set("status", result.status);
    return NextResponse.redirect(fallback, { status: 303 });
  } catch (error) {
    console.error("[billing] verification failed", error);
    fallback.searchParams.set("status", "verification-failed");
    return NextResponse.redirect(fallback, { status: 303 });
  }
}
