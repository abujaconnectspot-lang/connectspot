import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import { PageHero } from "@/components/marketing/page-hero";
import { LegalSection, LegalTemplateNotice } from "@/components/marketing/legal";
import { ButtonLink } from "@/components/ui/button";
import { LEGAL_VERSION, SITE } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that govern your use of Abuja Connect Spot, including eligibility, membership, payments, acceptable use, moderation and liability.",
  alternates: { canonical: "/terms" },
  openGraph: {
    url: absoluteUrl("/terms"),
    images: [OG_IMAGE],
  },
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title={
          <>
            Terms of{" "}
            <span className="font-serif italic text-gradient">Service</span>
          </>
        }
        description={`Version ${LEGAL_VERSION}. These terms form a binding agreement between you and ${SITE.name}. Please read them before creating an account or paying for membership.`}
      >
        <ButtonLink href="/privacy" variant="outline">
          Privacy Policy
        </ButtonLink>
      </PageHero>

      <div className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-9">
          <LegalTemplateNotice updated={LEGAL_VERSION} />

          <div className="prose-brand rounded-card border border-white/10 bg-surface/40 p-5 text-sm">
            <p>
              <strong>Quick summary (not a substitute for the terms):</strong> you must be 18+,
              provide accurate information, pay the membership fee if you subscribe, treat other
              members with respect, and follow our Community Guidelines. We may suspend accounts that
              break the rules. You can cancel any time.
            </p>
          </div>

          <LegalSection id="who-we-are" title="1. Who we are">
            <p>
              {SITE.name} (“we”, “us”, “our”) is operated by{" "}
              <strong>[LEGAL ENTITY NAME]</strong>, a company registered in Nigeria under company
              number <strong>[RC NUMBER]</strong>, with its registered address at{" "}
              <strong>[REGISTERED ADDRESS, ABUJA, FCT]</strong>. Our contact email is{" "}
              <strong>[SUPPORT EMAIL]</strong>.
            </p>
            <p>
              {SITE.name} is an adults-only dating platform focused on the Federal Capital Territory.
              We are not a matchmaking agency, an emergency service, a counselling service or a
              background-check provider.
            </p>
          </LegalSection>

          <LegalSection id="eligibility" title="2. Eligibility">
            <p>To use {SITE.name} you must:</p>
            <ul>
              <li>be at least 18 years old at the time you create an account;</li>
              <li>have the legal capacity to enter into a binding contract;</li>
              <li>not be prohibited from using the service under Nigerian law or any law that applies to you;</li>
              <li>not have been previously banned from the platform;</li>
              <li>use the service for personal, non-commercial purposes.</li>
            </ul>
            <p>
              We may ask for proof of age or identity. Providing false information, including a false
              date of birth, is a material breach of these terms and may result in immediate removal.
              If we reasonably believe a user is under 18, we will suspend the account while we
              investigate and may report the matter to the relevant authorities.
            </p>
          </LegalSection>

          <LegalSection id="account" title="3. Your account">
            <p>
              You are responsible for keeping your login details secure and for all activity on your
              account. Do not share your account, sell it, or create an account on behalf of someone
              else. Tell us immediately at <strong>[SUPPORT EMAIL]</strong> if you believe your
              account has been compromised.
            </p>
            <p>
              You must provide accurate profile information, including recent photographs of
              yourself. You may not use photographs of another person, AI-generated likenesses
              presented as yourself, or images you do not have the right to use.
            </p>
          </LegalSection>

          <LegalSection id="membership" title="4. Membership and payment">
            <p>
              You may create a profile for free. Discovery, chat, video dates and certain other
              features require an active paid membership. The price, billing period and renewal terms
              are shown clearly before checkout.
            </p>
            <p>
              Payments are processed by <strong>Paystack</strong> or another licensed payment
              processor. By subscribing, you authorise recurring charges at the stated interval until
              you cancel. We verify every payment on our servers. We do not store your full card
              number, CVV or bank credentials.
            </p>
            <p>
              If a renewal payment fails, we may retry it and may keep limited access for a short
              grace period. If payment is not completed, your membership will expire and paid
              features will be unavailable until you subscribe again.
            </p>
            <p>
              Prices may change in future. We will give reasonable notice before a price change
              applies to your existing subscription, and you may cancel before the new price takes
              effect.
            </p>
            <p>
              Refunds and cancellation are governed by our <a href="/refund-policy">Refund Policy</a>{" "}
              and applicable Nigerian consumer law.
            </p>
          </LegalSection>

          <LegalSection id="acceptable-use" title="5. Acceptable use">
            <p>You agree not to:</p>
            <ul>
              <li>harass, threaten, stalk, defraud or impersonate any person;</li>
              <li>create a profile for anyone other than yourself;</li>
              <li>solicit money, gifts, crypto, airtime or financial information from other members;</li>
              <li>advertise, promote or solicit sex work, escort services or any commercial service;</li>
              <li>post nudity, sexual content, graphic violence or content that exploits or endangers a person;</li>
              <li>upload malware, scrape the service, bypass security controls or attempt to access another member’s data;</li>
              <li>use the service to contact someone under 18 or to share content involving minors;</li>
              <li>discriminate against or abuse other members on the basis of protected characteristics;</li>
              <li>use automated tools, bots or scripts to interact with the service;</li>
              <li>breach any applicable law, including the Nigeria Data Protection Act 2023 and the Cybercrimes Act 2015.</li>
            </ul>
            <p>
              We may remove content, restrict features, suspend or ban accounts, and report suspected
              criminal activity to law enforcement. We do not have to give advance notice where there
              is a risk to another person or to the platform.
            </p>
          </LegalSection>

          <LegalSection id="content" title="6. Your content and our licence">
            <p>
              You retain ownership of the content you upload. To operate the platform, you grant us a
              non-exclusive, worldwide, royalty-free licence to host, store, reproduce, resize,
              moderate and display your content solely for the purpose of providing the service. This
              licence ends when you delete the content or your account, except for backups and records
              we are required to keep by law.
            </p>
            <p>
              You confirm that you own or have all necessary rights to the content you upload and that
              it does not infringe anyone else’s rights. We may remove content that violates these
              terms or our Community Guidelines.
            </p>
            <p>
              All platform content, branding, software and design — excluding your content — belongs to
              us or our licensors and may not be copied or used without permission.
            </p>
          </LegalSection>

          <LegalSection id="moderation" title="7. Verification and moderation">
            <p>
              Verification is designed to increase trust, but it is not a guarantee of a person’s
              identity, intentions or conduct. A verified badge means we have completed the checks
              described at the time; it is not an endorsement.
            </p>
            <p>
              We review reports and may request additional information. We aim to act fairly, but we
              may make decisions based on the information available to us. You can appeal a
              moderation decision by contacting <strong>[SUPPORT EMAIL]</strong>.
            </p>
          </LegalSection>

          <LegalSection id="safety" title="8. Safety and meeting in person">
            <p>
              You are responsible for your own safety when communicating with or meeting another
              member. Meet in public places, tell a trusted person where you are going, arrange your
              own transport, and never send money to someone you have not met. Read our{" "}
              <a href="/safety">Safety Centre</a>.
            </p>
            <p>
              We do not conduct criminal background checks. We do not supervise dates or video calls.
              To the maximum extent permitted by law, you accept the risks of meeting people you meet
              through the service.
            </p>
          </LegalSection>

          <LegalSection id="disclaimers" title="9. Disclaimers and limitation of liability">
            <p>
              The service is provided on an “as available” basis. We do not guarantee that you will
              find a match, that another member’s information is accurate, or that the service will be
              uninterrupted or error-free.
            </p>
            <p>
              To the maximum extent permitted by Nigerian law, we exclude liability for indirect,
              incidental, special or consequential losses, and for loss of profits, goodwill or data.
              Where liability cannot be excluded, our total liability arising out of or in connection
              with the service is limited to the amount you paid us in the 3 months before the event
              giving rise to the claim.
            </p>
            <p>
              Nothing in these terms limits liability that cannot lawfully be limited, including
              liability for death or personal injury caused by our negligence, or for fraud.
            </p>
          </LegalSection>

          <LegalSection id="termination" title="10. Suspension, termination and deletion">
            <p>
              You may stop using the service at any time. You can delete your account from Settings.
              Deletion removes your profile from public view immediately and begins a recovery window
              described in our Privacy Policy, after which data is deleted or anonymised, except
              records we must retain for legal, tax, fraud-prevention or safety reasons.
            </p>
            <p>
              We may suspend or terminate your access if you breach these terms, create risk for other
              members, or if required by law. If we terminate for our convenience and you have paid
              for unused time, we will refund the unused portion unless the termination results from
              your breach.
            </p>
          </LegalSection>

          <LegalSection id="law" title="11. Governing law and disputes">
            <p>
              These terms are governed by the laws of the Federal Republic of Nigeria. The courts of
              the Federal Capital Territory have exclusive jurisdiction, except where mandatory
              consumer law gives you another forum.
            </p>
            <p>
              Before starting formal proceedings, please contact us so we can try to resolve the issue
              informally. We will attempt to respond within a reasonable time.
            </p>
          </LegalSection>

          <LegalSection id="changes" title="12. Changes to these terms">
            <p>
              We may update these terms from time to time. If a change is material, we will notify you
              by email or in-app before it takes effect. Continued use after the effective date means
              you accept the updated terms. If you do not agree, you may cancel and stop using the
              service.
            </p>
          </LegalSection>

          <LegalSection id="contact" title="13. Contact">
            <p>
              Questions about these terms? Email <strong>[SUPPORT EMAIL]</strong> or write to{" "}
              <strong>[LEGAL ENTITY NAME], [REGISTERED ADDRESS, ABUJA]</strong>. We are based in Abuja,
              Nigeria.
            </p>
          </LegalSection>

          <div className="flex flex-wrap gap-3 border-t border-white/8 pt-8">
            <ButtonLink href="/privacy" variant="outline">
              Privacy Policy
            </ButtonLink>
            <ButtonLink href="/community-guidelines" variant="ghost">
              Community Guidelines
            </ButtonLink>
            <ButtonLink href="/refund-policy" variant="ghost">
              Refund Policy
            </ButtonLink>
          </div>
        </div>
      </div>
    </>
  );
}
