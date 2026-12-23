import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/server/env";
import type { Plan } from "@/types";

const PAYSTACK_BASE = "https://api.paystack.co";

export interface InitializePaymentInput {
  email: string;
  amount: number;
  currency: string;
  reference: string;
  callbackUrl: string;
  planCode?: string | null;
  metadata?: Record<string, unknown>;
}

export interface InitializePaymentResult {
  authorizationUrl: string;
  accessCode: string;
  reference: string;
}

export interface VerifyPaymentResult {
  status: "success" | "failed" | "abandoned" | "pending" | "reversed";
  reference: string;
  amountKobo: number;
  currency: string;
  paidAt: string | null;
  channel: string | null;
  customerEmail: string | null;
  planCode: string | null;
  subscriptionCode: string | null;
  customerCode: string | null;
  raw: Record<string, unknown>;
}

export interface PaymentProvider {
  name: string;
  isConfigured(): boolean;
  initialize(input: InitializePaymentInput): Promise<InitializePaymentResult>;
  verify(reference: string): Promise<VerifyPaymentResult>;
  verifyWebhook(rawBody: string, signature: string | null): boolean;
  disableSubscription(subscriptionCode: string, emailToken: string): Promise<void>;
}

function paystackHeaders() {
  return {
    Authorization: `Bearer ${serverEnv.paystackSecretKey}`,
    "Content-Type": "application/json",
  };
}

async function paystackRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${PAYSTACK_BASE}${path}`, {
    ...init,
    headers: { ...paystackHeaders(), ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  const body = (await response.json().catch(() => ({}))) as {
    status?: boolean;
    message?: string;
    data?: T;
  };
  if (!response.ok || body.status === false) {
    throw new Error(body.message ?? `Paystack request failed (${response.status}).`);
  }
  return body.data as T;
}

export const paystackProvider: PaymentProvider = {
  name: "paystack",

  isConfigured() {
    return Boolean(serverEnv.paystackSecretKey);
  },

  async initialize(input) {
    const data = await paystackRequest<{
      authorization_url: string;
      access_code: string;
      reference: string;
    }>("/transaction/initialize", {
      method: "POST",
      body: JSON.stringify({
        email: input.email,
        amount: input.amount,
        reference: input.reference,
        callback_url: input.callbackUrl,
        plan: input.planCode || undefined,
        currency: input.currency,
        channels: ["card", "bank", "ussd", "bank_transfer", "mobile_money"],
        metadata: input.metadata ?? {},
      }),
    });

    return {
      authorizationUrl: data.authorization_url,
      accessCode: data.access_code,
      reference: data.reference,
    };
  },

  async verify(reference) {
    const data = await paystackRequest<{
      status: string;
      reference: string;
      amount: number;
      currency: string;
      paid_at: string | null;
      channel: string | null;
      customer?: { email?: string };
      plan?: { plan_code?: string } | string | null;
      plan_object?: { plan_code?: string } | null;
      subscription?: { subscription_code?: string; email_token?: string } | null;
      customer_code?: string | null;
      metadata?: Record<string, unknown>;
    }>(`/transaction/verify/${encodeURIComponent(reference)}`);

    const planObject = data.plan_object ?? (typeof data.plan === "object" ? data.plan : null);

    return {
      status: data.status as VerifyPaymentResult["status"],
      reference: data.reference,
      amountKobo: Number(data.amount ?? 0),
      currency: data.currency ?? "NGN",
      paidAt: data.paid_at ?? null,
      channel: data.channel ?? null,
      customerEmail: data.customer?.email ?? null,
      planCode: planObject?.plan_code ?? null,
      subscriptionCode: data.subscription?.subscription_code ?? null,
      customerCode: data.customer_code ?? null,
      raw: data as unknown as Record<string, unknown>,
    };
  },

  verifyWebhook(rawBody, signature) {
    if (!signature || !serverEnv.paystackSecretKey) return false;
    const expected = createHmac("sha512", serverEnv.paystackSecretKey).update(rawBody).digest("hex");
    const a = Buffer.from(expected, "utf8");
    const b = Buffer.from(signature, "utf8");
    if (a.length !== b.length) return false;
    return timingSafeEqual(a, b);
  },

  async disableSubscription(subscriptionCode, emailToken) {
    await paystackRequest("/subscription/disable", {
      method: "POST",
      body: JSON.stringify({ code: subscriptionCode, token: emailToken }),
    });
  },
};

export function getPaymentProvider(): PaymentProvider {
  return paystackProvider;
}

export function planPaystackCode(plan: Plan | null) {
  if (!plan) return null;
  if (plan.paystack_plan_code) return plan.paystack_plan_code;
  if (plan.code === "premium_monthly") return serverEnv.paystackPlanMonthly || null;
  if (plan.code === "premium_quarterly") return serverEnv.paystackPlanQuarterly || null;
  if (plan.code === "premium_semiannual") return serverEnv.paystackPlanSemiannual || null;
  return null;
}

export function paymentReference(userId: string) {
  const random = Math.random().toString(36).slice(2, 10);
  return `acs_${Date.now().toString(36)}_${userId.slice(0, 8)}_${random}`;
}

export function verifyPaystackWebhook(rawBody: string, signature: string | null) {
  return paystackProvider.verifyWebhook(rawBody, signature);
}
