import { getApiSession, jsonOk, handleApiError, readJson, ApiError } from "@/lib/api";
import { paymentInitSchema } from "@/lib/validation";
import { getPlanByCode } from "@/lib/data/plans";
import { getPaymentProvider, paymentReference, planPaystackCode } from "@/lib/paystack";
import { isPaystackConfigured, serverEnv } from "@/lib/server/env";
import { getExchangeRates, convertBaseAmountToCurrency, PAYSTACK_SUPPORTED_CURRENCIES } from "@/lib/currencies";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const session = await getApiSession();
    if (!session.access.isOnboarded) throw new ApiError("Finish your profile before subscribing.", 403);

    const { plan_code, currency: currencyRaw } = paymentInitSchema.parse(await readJson(request));
    const currency = (currencyRaw ?? "NGN").toUpperCase();
    if (!PAYSTACK_SUPPORTED_CURRENCIES.includes(currency as never)) {
      throw new ApiError("That currency is not supported for payments.", 422);
    }
    const plan = await getPlanByCode(plan_code);
    if (!plan || !plan.active) {
      throw new ApiError("That membership plan is not available.", 422);
    }
    if (!isPaystackConfigured()) {
      throw new ApiError(
        "Payments are not configured on this deployment yet. Add PAYSTACK_SECRET_KEY (and the plan codes) to enable checkout.",
        503,
      );
    }

    const reference = paymentReference(session.user.id);
    const rates = await getExchangeRates();
    const amountInCurrency = convertBaseAmountToCurrency(plan.amount_kobo, currency, rates);
    const admin = createSupabaseAdminClient();
    const { error: paymentError } = await admin.from("payments").insert({
      user_id: session.user.id,
      reference,
      amount_kobo: plan.amount_kobo,
      amount: amountInCurrency,
      currency,
      status: "pending",
      plan_code: plan.code,
    });
    if (paymentError) throw new ApiError("Could not start checkout.", 500, paymentError.message);

    const provider = getPaymentProvider();
    try {
      const result = await provider.initialize({
        email: session.user.email ?? "",
        amount: Math.round(amountInCurrency * 100),
        currency,
        reference,
        callbackUrl: `${serverEnv.siteUrl}/api/billing/verify?reference=${encodeURIComponent(reference)}`,
        planCode: planPaystackCode(plan),
        metadata: {
          user_id: session.user.id,
          plan_code: plan.code,
          plan_id: plan.id,
          currency,
        },
      });

      return jsonOk({
        authorization_url: result.authorizationUrl,
        access_code: result.accessCode,
        reference: result.reference,
      });
    } catch (error) {
      await admin.from("payments").update({ status: "failed" }).eq("reference", reference);
      throw new ApiError(
        error instanceof Error ? error.message : "Paystack could not start this payment.",
        502,
      );
    }
  } catch (error) {
    return handleApiError(error);
  }
}
