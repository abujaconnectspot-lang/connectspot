import type { Metadata } from "next";
import { PageHero } from "@/components/marketing/page-hero";
import { LegalSection, LegalTemplateNotice } from "@/components/marketing/legal";
import { ButtonLink } from "@/components/ui/button";
import { LEGAL_VERSION, SITE } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Refund Policy",
  description:
    "How cancellation, refunds, duplicate charges and chargebacks work for Abuja Hook Spot memberships paid through Paystack.",
  alternates: { canonical: "/refund-policy" },
  openGraph: { url: absoluteUrl("/refund-policy") },
};

export default function RefundPolicyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title={
          <>
            Refund{" "}
            <span className="font-serif italic text-gradient">Policy</span>
          </>
        }
        description={`Version ${LEGAL_VERSION}. This policy explains when refunds are available for ${SITE.name} memberships, how to cancel, and how to raise a billing problem.`}
      >
        <ButtonLink href="/pricing" variant="outline">
          Membership details
        </ButtonLink>
      </PageHero>

      <div className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-9">
          <LegalTemplateNotice updated={LEGAL_VERSION} />

          <div className="rounded-card border border-white/10 bg-surface/40 p-5">
            <p className="text-sm leading-relaxed text-muted">
              <strong className="text-white">In short:</strong> you can cancel at any time. When you
              cancel, your membership stays active until the end of the period you have already paid
              for and does not renew. We do not generally refund a period that has already started,
              but we will correct duplicate or unauthorised charges and honour any rights you have
              under Nigerian consumer law.
            </p>
          </div>

          <LegalSection id="cancel" title="1. Cancelling your membership">
            <ol>
              <li>Sign in to your account.</li>
              <li>Open Billing from the member menu.</li>
              <li>Choose Cancel subscription and confirm.</li>
            </ol>
            <p>
              You will keep full access until the end of the current paid period. You will not be
              charged again. If you cancel after a renewal has already been charged, the cancellation
              applies to the next period; the current period is not automatically refunded.
            </p>
            <p>
              If you cannot access your account, email <strong>[SUPPORT EMAIL]</strong> from the email
              address on the account and we will help. We may ask you to verify your identity.
            </p>
          </LegalSection>

          <LegalSection id="when" title="2. When we may issue a refund">
            <p>We will review refund requests in good faith. Refunds may be issued where:</p>
            <ul>
              <li>you were charged twice for the same period;</li>
              <li>you were charged after successfully cancelling, due to our error;</li>
              <li>the charge was unauthorised or fraudulent, subject to investigation;</li>
              <li>a technical fault prevented access for a significant part of the paid period and we could not fix it;</li>
              <li>applicable Nigerian consumer law requires a refund.</li>
            </ul>
          </LegalSection>

          <LegalSection id="when-not" title="3. When we usually do not refund">
            <ul>
              <li>you changed your mind after the paid period started;</li>
              <li>you did not use the service during the period;</li>
              <li>you did not find a match or a relationship;</li>
              <li>your account was suspended or banned for breaking our Terms or Community Guidelines;</li>
              <li>you forgot to cancel before renewal and the new period has started (we may, at our discretion, offer a goodwill credit if you contact us promptly);</li>
              <li>a third-party service (such as your bank or Paystack) caused a delay outside our control.</li>
            </ul>
          </LegalSection>

          <LegalSection id="how" title="4. How to request a refund">
            <p>
              Email <strong>[SUPPORT EMAIL]</strong> with “REFUND” in the subject and include:
            </p>
            <ul>
              <li>the email address on your account;</li>
              <li>the Paystack transaction reference, if you have it;</li>
              <li>the date and amount of the charge;</li>
              <li>a short explanation of what happened.</li>
            </ul>
            <p>
              We aim to acknowledge requests within 2 working days and to make a decision within 10
              working days after receiving the information we need. Approved refunds are returned to
              the original payment method through Paystack. Bank processing times vary and are outside
              our control.
            </p>
          </LegalSection>

          <LegalSection id="duplicate" title="5. Duplicate and unauthorised charges">
            <p>
              If you see a charge you do not recognise, contact us immediately and also notify your
              bank. Do not share your card number, CVV or one-time password with anyone, including
              someone claiming to be from {SITE.name}. We will never ask for those details by email or
              chat.
            </p>
          </LegalSection>

          <LegalSection id="chargebacks" title="6. Chargebacks">
            <p>
              Please contact us before raising a chargeback with your bank. A chargeback can take
              weeks and may result in your account being restricted while the dispute is investigated.
              If a chargeback is raised in error, we will provide transaction evidence to Paystack and
              your bank. If a chargeback is upheld in your favour, we will close the associated
              membership.
            </p>
          </LegalSection>

          <LegalSection id="price" title="7. Price changes">
            <p>
              We will give reasonable notice before changing the membership price. The new price applies
              to your subscription from your next renewal after the notice period. You may cancel
              before then. Amounts already paid are not affected by a future price change.
            </p>
          </LegalSection>

          <LegalSection id="law" title="8. Your statutory rights">
            <p>
              Nothing in this policy limits any right you have under the Federal Competition and
              Consumer Protection Act 2018, the Nigeria Data Protection Act 2023 or other applicable
              Nigerian law. If this policy conflicts with mandatory law, the law prevails.
            </p>
            <p>
              If you are not satisfied with our response, you may contact the Federal Competition and
              Consumer Protection Commission (FCCPC) or seek independent legal advice.
            </p>
          </LegalSection>

          <LegalSection id="contact" title="9. Contact">
            <p>
              Billing questions: <strong>[SUPPORT EMAIL]</strong>. Postal address:{" "}
              <strong>[LEGAL ENTITY NAME], [REGISTERED ADDRESS, ABUJA]</strong>. Support hours are
              Monday to Saturday, 9am–6pm WAT, excluding public holidays.
            </p>
          </LegalSection>

          <div className="flex flex-wrap gap-3 border-t border-white/8 pt-8">
            <ButtonLink href="/pricing" variant="outline">
              Pricing
            </ButtonLink>
            <ButtonLink href="/terms" variant="ghost">
              Terms of Service
            </ButtonLink>
            <ButtonLink href="/contact" variant="ghost">
              Contact support
            </ButtonLink>
          </div>
        </div>
      </div>
    </>
  );
}
