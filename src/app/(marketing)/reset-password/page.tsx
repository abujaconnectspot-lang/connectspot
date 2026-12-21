import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import { PageHero } from "@/components/marketing/page-hero";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";
import { Card } from "@/components/ui/card";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Reset password",
  description: "Choose a new password for your Abuja Connect Spot account.",
  alternates: { canonical: "/reset-password" },
  openGraph: {
    url: absoluteUrl("/reset-password"),
    images: [OG_IMAGE],
  },
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <>
      <PageHero
        eyebrow="Account recovery"
        title={
          <>
            Choose a new{" "}
            <span className="font-serif italic text-gradient">password</span>
          </>
        }
        description="Pick something strong and unique. You'll use it to sign in from now on."
      />
      <div className="container-page py-12">
        <Card className="mx-auto max-w-md p-6 sm:p-8">
          <ResetPasswordForm />
        </Card>
      </div>
    </>
  );
}
