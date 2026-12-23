import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import { Suspense } from "react";
import Link from "next/link";
import { BadgeCheck, HeartHandshake, Lock, ShieldCheck } from "lucide-react";
import { AuthForm } from "@/components/auth/auth-form";
import { Logo } from "@/components/brand/logo";
import { Card } from "@/components/ui/card";
import { PRICE_DISPLAY } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Join Abuja Connect Spot",
  description:
    "Create your Abuja Connect Spot profile. It's free to start — verify your age, build your profile and subscribe when you're ready to meet people.",
  alternates: { canonical: "/join" },
  openGraph: {
    url: absoluteUrl("/join"),
    images: [OG_IMAGE],
  },
};

const perks = [
  { icon: BadgeCheck, text: "Verification-first profiles with human review" },
  { icon: HeartHandshake, text: "Matches based on intention, area and shared interests" },
  { icon: Lock, text: "Private photos, no exact location sharing" },
  { icon: ShieldCheck, text: "Report, block and get help from a real support team" },
];

export default function JoinPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <div className="lg:sticky lg:top-28">
          <Logo showTagline />
          <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.24em] text-primary">Join the community</p>
          <h1 className="mt-3 font-heading text-4xl font-bold leading-tight text-foreground sm:text-5xl">
            Start with a profile,{" "}
            <span className="font-serif italic text-gradient">not a paywall</span>.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
            Creating an account is free. Build your profile, verify your selfie, and subscribe when
            you&apos;re ready. Membership is {PRICE_DISPLAY} per month — no hidden charges.
          </p>
          <div className="mt-7 space-y-3">
            {perks.map((perk) => (
              <p key={perk.text} className="flex items-start gap-2.5 text-sm text-muted">
                <perk.icon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                {perk.text}
              </p>
            ))}
          </div>
          <p className="mt-7 text-xs leading-relaxed text-muted-2">
            Already have an account?{" "}
            <Link href="/login" className="text-primary-soft underline underline-offset-2">
              Sign in
            </Link>
            . By joining you confirm you are 18+ and agree to our{" "}
            <Link href="/terms" className="text-primary-soft underline underline-offset-2">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="text-primary-soft underline underline-offset-2">
              Privacy Policy
            </Link>
            .
          </p>
        </div>

        <Card className="p-6 sm:p-8">
          <Suspense fallback={<div className="h-96 skeleton" />}>
            <AuthForm mode="join" />
          </Suspense>
        </Card>
      </div>
    </div>
  );
}
