"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";

export function ForgotPasswordForm() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!isSupabaseConfigured()) {
      setError("Password reset is not configured on this deployment yet.");
      return;
    }
    const client = createSupabaseBrowserClient();
    if (!client) return;
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    setPending(true);
    try {
      const { error: resetError } = await client.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`,
      });
      if (resetError) throw new Error(resetError.message);
      setSent(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not send the reset email.");
    } finally {
      setPending(false);
    }
  }

  if (sent) {
    return (
      <div className="space-y-4">
        <div className="rounded-2xl border border-success/30 bg-success/[0.08] p-5">
          <p className="text-sm font-semibold text-success">Check your inbox</p>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            If an account exists for that email, we&apos;ve sent a password reset link. The link
            expires shortly, so use it soon. Check spam if it does not arrive within a few minutes.
          </p>
        </div>
        <Button variant="surface" onClick={() => setSent(false)}>
          Use a different email
        </Button>
        <Link href="/login" className="block text-center text-xs font-semibold text-primary-soft hover:text-white">
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label="Email address" htmlFor="forgot-email" hint="We'll email you a secure reset link.">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-2" aria-hidden="true" />
          <Input id="forgot-email" name="email" type="email" autoComplete="email" required className="pl-11" />
        </div>
      </Field>
      {error ? (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger/[0.08] px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}
      <Button type="submit" loading={pending} className="w-full">
        Send reset link
      </Button>
      <Link
        href="/login"
        className="mx-auto flex items-center justify-center gap-1.5 text-xs font-semibold text-muted hover:text-white"
      >
        <ArrowLeft className="size-3.5" /> Back to sign in
      </Link>
    </form>
  );
}
