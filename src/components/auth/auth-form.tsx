"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { ArrowRight, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { safeNextPath } from "@/lib/utils";

type Mode = "login" | "join";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(
    searchParams.get("error") === "account"
      ? "This account is not available. Contact support if you need help."
      : searchParams.get("error") === "link"
        ? "That link is invalid or has expired. Please try again."
        : null,
  );
  const [notice, setNotice] = useState<string | null>(
    searchParams.get("confirmed") === "1" ? "Email confirmed. You can sign in now." : null,
  );

  const nextPath = safeNextPath(searchParams.get("next"), mode === "join" ? "/app/onboarding" : "/app/discover");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);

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
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          next: nextPath,
          acceptedTerms: mode === "join",
          acceptedPrivacy: mode === "join",
        }),
      });
      const payload = (await response.json().catch(() => null)) as { ok?: boolean; error?: string; data?: { authenticated?: boolean; confirmationRequired?: boolean; next?: string } } | null;

      if (!response.ok || !payload?.ok) {
        throw new Error(payload?.error || "Something went wrong.");
      }

      if (mode === "login") {
        toast({ title: "Signed in", variant: "success" });
        startTransition(() => {
          router.replace(nextPath);
          router.refresh();
        });
        return;
      }

      if (payload.data?.authenticated) {
        toast({ title: "Account created", description: "Let's build your profile.", variant: "success" });
        startTransition(() => {
          router.replace(payload.data?.next || "/app/onboarding");
          router.refresh();
        });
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
        <h2 className="font-heading text-2xl font-bold text-foreground">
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
        <div className="space-y-3 rounded-2xl border border-border bg-surface-2/60 p-4">
          <Checkbox
            id="auth-adult"
            name="adult"
            label={
              <span>
                I confirm I am <strong className="text-foreground">18 years or older</strong>. Abuja Connect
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
          <Link href="/forgot-password" className="font-semibold text-primary-soft hover:text-foreground">
            Forgot password?
          </Link>
        </div>
      )}

      {error ? (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger/[0.08] px-4 py-3 text-sm text-danger">
          {error.toLowerCase().includes("already exists") ? (
            <>
              An account with this email already exists.{" "}
              <Link href="/login" className="font-semibold underline underline-offset-2">
                Log in instead
              </Link>
              .
            </>
          ) : (
            error
          )}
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
            <Link href="/join" className="font-semibold text-primary-soft hover:text-foreground">
              Create an account
            </Link>
          </>
        ) : (
          <>
            Already a member?{" "}
            <Link href="/login" className="font-semibold text-primary-soft hover:text-foreground">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}
