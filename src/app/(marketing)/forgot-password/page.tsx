import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import { PageHero } from "@/components/marketing/page-hero";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { Card } from "@/components/ui/card";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Forgot password",
  description: "Reset your Abuja Connect Spot password securely by email.",
  alternates: { canonical: "/forgot-password" },
  openGraph: {
    url: absoluteUrl("/forgot-password"),
    images: [OG_IMAGE],
  },
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return (
    <>
      <PageHero
        eyebrow="Account recovery"
        title={
          <>
            Let&apos;s get you{" "}
            <span className="font-serif italic text-gradient">back in</span>
          </>
        }
        description="Enter the email address on your account and we'll send a secure reset link. We won't reveal whether an account exists."
      />
      <div className="container-page py-12">
        <Card className="mx-auto max-w-md p-6 sm:p-8">
          <ForgotPasswordForm />
        </Card>
      </div>
    </>
  );
}
