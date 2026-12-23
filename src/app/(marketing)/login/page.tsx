import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import { Suspense } from "react";
import Link from "next/link";
import { ShieldCheck, Sparkles } from "lucide-react";
import { AuthForm } from "@/components/auth/auth-form";
import { Logo } from "@/components/brand/logo";
import { Card } from "@/components/ui/card";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to Abuja Connect Spot to continue discovering verified singles in Abuja.",
  alternates: { canonical: "/login" },
  openGraph: {
    url: absoluteUrl("/login"),
    images: [OG_IMAGE],
  },
};

export default function LoginPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <Logo showTagline />
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.24em] text-primary">Welcome back</p>
          <h1 className="mt-3 font-heading text-4xl font-bold leading-tight text-foreground sm:text-5xl">
            Good to see you{" "}
            <span className="font-serif italic text-gradient">again</span>.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
            Sign in to pick up where you left off — your matches, messages and profile are right here.
          </p>
          <div className="mt-7 space-y-3 text-sm text-muted">
            <p className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              Your account is protected by Supabase Auth. We never store passwords in plain text.
            </p>
            <p className="flex items-start gap-2.5">
              <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              New here?{" "}
              <Link href="/join" className="text-primary-soft underline underline-offset-2">
                Create a profile
              </Link>{" "}
              — it&apos;s free to start.
            </p>
          </div>
        </div>

        <Card className="p-6 sm:p-8">
          <Suspense fallback={<div className="h-72 skeleton" />}>
            <AuthForm mode="login" />
          </Suspense>
        </Card>
      </div>
    </div>
  );
}
