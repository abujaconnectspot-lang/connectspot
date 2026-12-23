import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import { Clock, Mail, MapPin, MessageSquare, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { ContactForm } from "@/components/marketing/contact-form";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { serverEnv } from "@/lib/server/env";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact us",
  description:
    "Contact Abuja Connect Spot support for account help, billing, verification, safety reports or privacy requests. A human replies.",
  alternates: { canonical: "/contact" },
  openGraph: {
    url: absoluteUrl("/contact"),
    images: [OG_IMAGE],
  },
};

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={
          <>
            A human is on the{" "}
            <span className="font-serif italic text-gradient">other side</span>
          </>
        }
        description="Questions about your account, a payment, verification or something that happened on a date? Send a message and we will reply by email."
      >
        <div className="flex flex-wrap gap-2.5">
          <Badge variant="soft">
            <Clock className="size-3" aria-hidden="true" /> Usually within 2 working days
          </Badge>
          <Badge variant="neutral">Support hours: Mon–Sat, 9am–6pm WAT</Badge>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-8 lg:grid-cols-[1fr_0.7fr] lg:gap-12">
          <Card className="p-6 sm:p-8">
            <h2 className="font-heading text-2xl font-bold text-foreground">Send us a message</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-muted">
              Do not include passwords or full card details. For safety reports, include the
              approximate time and the account involved.
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Mail className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-sm font-bold text-foreground">Email</h3>
              <a
                href={`mailto:${serverEnv.supportEmail}`}
                className="mt-1 block text-sm text-primary-soft underline decoration-primary/40 underline-offset-4"
              >
                {serverEnv.supportEmail}
              </a>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Best for account, billing and privacy requests. Include the email address on your
                account.
              </p>
            </Card>

            <Card className="p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-success/10 text-success">
                <ShieldCheck className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-sm font-bold text-foreground">Safety reports</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Report from inside the app wherever possible so we have the account and message
                context. If you cannot sign in, email us with “SAFETY” in the subject.
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                In immediate danger, call <span className="font-semibold text-foreground">112</span>.
              </p>
            </Card>

            <Card className="p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-warning/10 text-warning">
                <MapPin className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-sm font-bold text-foreground">Based in Abuja</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Abuja Connect Spot serves the Federal Capital Territory. We do not operate walk-in
                offices or accept cash payments.
              </p>
            </Card>

            <Card className="p-6">
              <span className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <MessageSquare className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-sm font-bold text-foreground">Privacy requests</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                You can export or delete your data from Settings. For a formal NDPA request, email
                support with “PRIVACY” in the subject and we will verify your identity first.
              </p>
            </Card>
          </div>
        </div>
      </section>
    </>
  );
}
