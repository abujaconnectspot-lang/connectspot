import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import { ShieldAlert } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Account suspended",
  description: "This Abuja Connect Spot account has been suspended.",
  alternates: { canonical: "/suspended" },
  openGraph: {
    url: absoluteUrl("/suspended"),
    images: [OG_IMAGE],
  },
  robots: { index: false, follow: false },
};

export default function SuspendedPage() {
  return (
    <div className="container-page flex min-h-[70dvh] items-center justify-center py-16">
      <Card className="w-full max-w-lg p-7 text-center sm:p-9">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-danger/10 text-danger">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.22em] text-danger">Account status</p>
        <h1 className="mt-3 font-heading text-3xl font-bold text-foreground">This account is suspended</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Your account is not currently available. This can happen when a report is being reviewed or
          when our Community Guidelines have been breached.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          If you believe this is a mistake, contact support with the email address on your account and
          we&apos;ll review it.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/contact">Contact support</ButtonLink>
          <ButtonLink href="/" variant="outline">
            Back to home
          </ButtonLink>
        </div>
      </Card>
    </div>
  );
}
