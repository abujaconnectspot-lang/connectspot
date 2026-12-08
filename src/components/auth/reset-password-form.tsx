"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";

export function ResetPasswordForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    const password = String(formData.get("password") ?? "");
    const confirm = String(formData.get("confirm") ?? "");
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }
    setPending(true);
    try {
      const { error: updateError } = await client.auth.updateUser({ password });
      if (updateError) throw new Error(updateError.message);
      router.replace("/login?reset=1");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not update your password.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <Field label="New password" htmlFor="reset-password" hint="At least 8 characters. Use a password you don't use elsewhere.">
        <div className="relative">
          <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-2" aria-hidden="true" />
          <Input id="reset-password" name="password" type="password" autoComplete="new-password" required minLength={8} className="pl-11" />
        </div>
      </Field>
      <Field label="Confirm new password" htmlFor="reset-confirm">
        <Input id="reset-confirm" name="confirm" type="password" autoComplete="new-password" required minLength={8} />
      </Field>
      {error ? (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger/[0.08] px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}
      <Button type="submit" loading={pending} className="w-full">
        Update password
      </Button>
    </form>
  );
}
