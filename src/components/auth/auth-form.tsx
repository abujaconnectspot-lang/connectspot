"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { safeNextPath } from "@/lib/utils";

type Mode = "login" | "join";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "account"
      ? "This account is not available. Contact support if you need help."
      : null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  const nextPath = safeNextPath(searchParams.get("next"), mode === "join" ? "/app/onboarding" : "/app/discover");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

    if (!isSupabaseConfigured()) {
      setError(
        "Sign-in is not configured on this deployment yet. Add your Supabase project URL and anon key to .env.local.",
      );
      return;
    }

    const client = createSupabaseBrowserClient();
    if (!client) {
      setError("Sign-in is not available right now. Please try again later.");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim();
    const password = String(formData.get("password") ?? "");

    if (mode === "join") {
      const adult = formData.get("adult") === "on";
      const terms = formData.get("terms") === "on";
      if (!adult || !terms) {
        setError("Please confirm you are 18 or older and accept the Terms and Privacy Policy.");
        return;
      }
    }

    setPending(true);
    try {
      if (mode === "login") {
        const { error: signInError } = await client.auth.signInWithPassword({ email, password });
        if (signInError) throw new Error(signInError.message);
        toast({ title: "Signed in", variant: "success" });
        router.replace(nextPath);
        router.refresh();
        return;
      }

      const { data, error: signUpError } = await client.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/app/onboarding")}`,
          data: {
            accepted_terms: true,
            accepted_privacy: true,
            age_confirmed: true,
            terms_version: "2026-01",
          },
        },
      });
      if (signUpError) throw new Error(signUpError.message);

      if (data.session) {
        toast({ title: "Account created", description: "Let's build your profile.", variant: "success" });
        router.replace("/app/onboarding");
        router.refresh();
        return;
      }

      setNotice(
        "Check your inbox — we've sent a confirmation link. Open it to activate your account, then sign in.",
      );
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Something went wrong.";
      setError(
        message.toLowerCase().includes("invalid login")
          ? "That email and password combination is not correct."
          : message,
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div>
        <h2 className="font-heading text-2xl font-bold text-white">
          {mode === "login" ? "Sign in" : "Create your account"}
        </h2>
        <p className="mt-1 text-sm text-muted">
          {mode === "login"
            ? "Use the email and password you signed up with."
            : "Email and password first. You'll complete your profile next."}
        </p>
      </div>

      <Field label="Email address" htmlFor="auth-email">
        <div className="relative">
          <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-2" aria-hidden="true" />
          <Input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            required
            placeholder="you@example.com"
            className="pl-11"
          />
        </div>
      </Field>

      <Field
        label="Password"
        htmlFor="auth-password"
        hint={mode === "join" ? "At least 8 characters. Use a unique password." : undefined}
      >
        <div className="relative">
          <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-2" aria-hidden="true" />
          <Input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            required
            minLength={8}
            placeholder="••••••••"
            className="pl-11"
          />
        </div>
      </Field>

      {mode === "join" ? (
        <div className="space-y-3 rounded-2xl border border-white/10 bg-black/20 p-4">
          <Checkbox
            id="auth-adult"
            name="adult"
            label={
              <span>
                I confirm I am <strong className="text-white">18 years or older</strong>. Abuja Hook
                Spot is strictly for adults.
              </span>
            }
          />
          <Checkbox
            id="auth-terms"
            name="terms"
            label={
              <span>
                I agree to the{" "}
                <Link href="/terms" className="text-primary-soft underline underline-offset-2">
                  Terms of Service
                </Link>
                ,{" "}
                <Link href="/privacy" className="text-primary-soft underline underline-offset-2">
                  Privacy Policy
                </Link>{" "}
                and{" "}
                <Link href="/community-guidelines" className="text-primary-soft underline underline-offset-2">
                  Community Guidelines
                </Link>
                .
              </span>
            }
          />
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3 text-xs">
          <span className="inline-flex items-center gap-1.5 text-muted-2">
            <ShieldCheck className="size-3.5 text-primary" aria-hidden="true" /> Secure sign-in
          </span>
          <Link href="/forgot-password" className="font-semibold text-primary-soft hover:text-white">
            Forgot password?
          </Link>
        </div>
      )}

      {error ? (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger/[0.08] px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}
      {notice ? (
        <p role="status" className="rounded-xl border border-success/30 bg-success/[0.08] px-4 py-3 text-sm text-success">
          {notice}
        </p>
      ) : null}

      <Button type="submit" loading={pending} className="w-full" size="lg" rightIcon={<ArrowRight className="size-4" />}>
        {mode === "login" ? "Sign in" : "Create free account"}
      </Button>

      <p className="text-center text-xs text-muted-2">
        {mode === "login" ? (
          <>
            New to Abuja Connect Spot?{" "}
            <Link href="/join" className="font-semibold text-primary-soft hover:text-white">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already a member?{" "}
            <Link href="/login" className="font-semibold text-primary-soft hover:text-white">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
