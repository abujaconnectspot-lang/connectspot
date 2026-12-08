import { getApiSession, jsonOk, handleApiError, ApiError } from "@/lib/api";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getPaymentProvider } from "@/lib/paystack";
import { isPaystackConfigured } from "@/lib/server/env";
import { logAudit } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const session = await getApiSession();
    const { data: subscription } = await session.supabase
      .from("subscriptions")
      .select("*")
      .eq("user_id", session.user.id)
      .maybeSingle();
    if (!subscription) throw new ApiError("You do not have a membership to cancel.", 404);

    if (
      isPaystackConfigured() &&
      subscription.paystack_subscription_code &&
      subscription.paystack_email_token
    ) {
      try {
        await getPaymentProvider().disableSubscription(
          subscription.paystack_subscription_code as string,
          subscription.paystack_email_token as string,
        );
      } catch (error) {
        console.error("[billing] provider cancellation failed", error);
      }
    }

    const admin = createSupabaseAdminClient();
    const { error } = await admin
      .from("subscriptions")
      .update({
        status: "canceled",
        cancel_at_period_end: true,
        canceled_at: new Date().toISOString(),
      })
      .eq("user_id", session.user.id);
    if (error) throw new ApiError("Could not cancel your membership.", 500, error.message);

    await logAudit({
      actorId: session.user.id,
      action: "subscription.cancel_requested",
      targetType: "subscription",
      targetId: subscription.id as string,
    });

    return jsonOk({
      canceled: true,
      access_until: subscription.current_period_end,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
