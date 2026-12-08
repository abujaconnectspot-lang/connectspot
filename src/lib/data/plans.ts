import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { PRICE_KOBO } from "@/lib/constants";
import { serverEnv } from "@/lib/server/env";
import type { Plan } from "@/types";

const FALLBACK_MONTHLY: Plan = {
  id: "fallback-monthly",
  code: "premium_monthly",
  name: "Premium Monthly",
  amount_kobo: PRICE_KOBO,
  interval: "monthly",
  interval_months: 1,
  active: true,
  paystack_plan_code: serverEnv.paystackPlanMonthly || null,
  created_at: new Date(0).toISOString(),
};

const FALLBACK_QUARTERLY: Plan = {
  ...FALLBACK_MONTHLY,
  id: "fallback-quarterly",
  code: "premium_quarterly",
  name: "Premium 3 Months",
  amount_kobo: 5_500_000,
  interval: "quarterly",
  interval_months: 3,
  active: false,
  paystack_plan_code: serverEnv.paystackPlanQuarterly || null,
};

const FALLBACK_SEMIANNUAL: Plan = {
  ...FALLBACK_MONTHLY,
  id: "fallback-semiannual",
  code: "premium_semiannual",
  name: "Premium 6 Months",
  amount_kobo: 10_000_000,
  interval: "semiannual",
  interval_months: 6,
  active: false,
  paystack_plan_code: serverEnv.paystackPlanSemiannual || null,
};

export function fallbackPlans(includeMultiMonth = false): Plan[] {
  return includeMultiMonth
    ? [FALLBACK_MONTHLY, FALLBACK_QUARTERLY, FALLBACK_SEMIANNUAL]
    : [FALLBACK_MONTHLY];
}

export const getPlans = cache(async (): Promise<Plan[]> => {
  if (!isSupabaseConfigured()) return fallbackPlans(true);
  const supabase = await createSupabaseServerClient();
  if (!supabase) return fallbackPlans(true);

  const { data, error } = await supabase
    .from("plans")
    .select("*")
    .order("interval_months", { ascending: true });

  if (error || !data || data.length === 0) {
    return fallbackPlans(true);
  }
  return data as Plan[];
});

export async function getPlanByCode(code: string): Promise<Plan | null> {
  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase.from("plans").select("*").eq("code", code).maybeSingle();
      if (data) return data as Plan;
    }
  }
  return fallbackPlans(true).find((plan) => plan.code === code) ?? null;
}

export const getActivePlans = cache(async (): Promise<Plan[]> => {
  const plans = await getPlans();
  return plans.filter((plan) => plan.active);
});
