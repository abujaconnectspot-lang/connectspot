import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import { PageHero } from "@/components/marketing/page-hero";
import { LegalSection, LegalTemplateNotice } from "@/components/marketing/legal";
import { ButtonLink } from "@/components/ui/button";
import { LEGAL_VERSION, SITE } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Abuja Connect Spot collects, uses, shares and protects personal data under the Nigeria Data Protection Act 2023, and how to exercise your privacy rights.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    url: absoluteUrl("/privacy"),
    images: [OG_IMAGE],
  },
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        eyebrow="Legal"
        title={
          <>
            Privacy{" "}
            <span className="font-serif italic text-gradient">Policy</span>
          </>
        }
        description={`Version ${LEGAL_VERSION}. This policy explains what we collect, why we collect it, who we share it with and how you can exercise your rights under Nigerian data protection law.`}
      >
        <ButtonLink href="/terms" variant="outline">
          Terms of Service
        </ButtonLink>
      </PageHero>

      <div className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-9">
          <LegalTemplateNotice updated={LEGAL_VERSION} />

          <div className="prose-brand rounded-card border border-white/10 bg-surface/40 p-5 text-sm">
            <p>
              <strong>Quick summary:</strong> we collect the information needed to run a verified
              dating platform, protect members and take payments. We do not sell your personal data.
              Photos are stored privately and served through expiring links. You can access, export,
              correct and delete your data.
            </p>
          </div>

          <LegalSection id="controller" title="1. Data controller">
            <p>
              {SITE.name} is operated by <strong>[LEGAL ENTITY NAME]</strong>, registered in Nigeria
              under <strong>[RC NUMBER]</strong>, with its address at{" "}
              <strong>[REGISTERED ADDRESS, ABUJA, FCT]</strong>. We are the data controller for the
              personal data described in this policy.
            </p>
            <p>
              Privacy contact: <strong>[PRIVACY EMAIL]</strong>. Data Protection Officer:{" "}
              <strong>[DPO NAME / ROLE]</strong>. We may appoint a data protection officer or
              representative where required by the Nigeria Data Protection Act 2023 (“NDPA”).
            </p>
          </LegalSection>

          <LegalSection id="data" title="2. What we collect">
            <ul>
              <li>
                <strong>Account data:</strong> email address, password hash, phone number, account
                status, role and authentication metadata.
              </li>
              <li>
                <strong>Profile data:</strong> display name, date of birth, gender, who you are
                looking for, Abuja neighbourhood, bio, occupation, religion, education, interests and
                intention.
              </li>
              <li>
                <strong>Verification data:</strong> selfie and ID images you submit for verification,
                the pose prompt used, and the outcome of the review. ID images are handled separately
                and restricted to authorised reviewers.
              </li>
              <li>
                <strong>Photos and messages:</strong> profile and chat images, messages, and metadata
                such as timestamps and read status.
              </li>
              <li>
                <strong>Activity data:</strong> likes, passes, matches, blocks, reports, login times
                and last-active timestamps.
              </li>
              <li>
                <strong>Payment data:</strong> transaction reference, amount, currency, status, plan,
                and Paystack customer/subscription codes. We do not store full card numbers or CVVs.
              </li>
              <li>
                <strong>Technical data:</strong> IP address, device/browser information, approximate
                region derived from your IP, and security logs. We do not store precise GPS location.
              </li>
              <li>
                <strong>Communications:</strong> messages you send to support, contact form entries and
                moderation correspondence.
              </li>
              <li>
                <strong>Consent records:</strong> your acceptance of the Terms, Privacy Policy, cookie
                choices and any success-story consent.
              </li>
            </ul>
          </LegalSection>

          <LegalSection id="why" title="3. Why we use your data and our lawful bases">
            <p>Under the NDPA, we rely on the following bases:</p>
            <ul>
              <li>
                <strong>Contract:</strong> to create and operate your account, provide discovery,
                chat and video features, and process membership payments.
              </li>
              <li>
                <strong>Legitimate interests:</strong> to verify members, moderate content, prevent
                fraud and scams, secure the platform, and improve features. We balance these interests
                against your rights.
              </li>
              <li>
                <strong>Legal obligation:</strong> to keep tax, payment and fraud-prevention records,
                and to respond to lawful requests from authorities.
              </li>
              <li>
                <strong>Consent:</strong> for optional features such as marketing emails, push
                notifications, publishing a success story, or using non-essential cookies. You can
                withdraw consent at any time.
              </li>
              <li>
                <strong>Vital interests / public interest:</strong> to address an imminent risk to
                someone’s safety, including suspected underage use or threats of harm.
              </li>
            </ul>
          </LegalSection>

          <LegalSection id="sharing" title="4. Who we share data with">
            <p>We share personal data only where necessary, with:</p>
            <ul>
              <li>
                <strong>Supabase</strong> — database, authentication and private file storage.
              </li>
              <li>
                <strong>Paystack</strong> — payment processing, subscriptions and transaction
                verification.
              </li>
              <li>
                <strong>Resend</strong> — transactional email delivery.
              </li>
              <li>
                <strong>Daily</strong> (or another video provider) — private video rooms. Names and
                room details are shared only for a scheduled video date.
              </li>
              <li>
                <strong>Vercel</strong> — hosting, edge delivery and privacy-friendly analytics.
              </li>
              <li>
                <strong>Image moderation providers</strong> — where enabled, images are screened for
                prohibited content.
              </li>
              <li>
                <strong>Professional advisers, auditors and insurers</strong> — subject to
                confidentiality.
              </li>
              <li>
                <strong>Law enforcement or regulators</strong> — where we are legally required, or
                where disclosure is necessary to address fraud, a safety emergency or a serious crime.
              </li>
            </ul>
            <p>
              We do not sell personal data. We do not share your exact location with other members.
              Other members may see your display name, neighbourhood, approximate distance band,
              profile details and photos; they do not see your email, phone number or payment details.
            </p>
            <p>
              Some providers process data outside Nigeria (for example, in the United States or the
              European Union). Where required, we rely on appropriate safeguards under the NDPA and
              contractual data-processing terms.
            </p>
          </LegalSection>

          <LegalSection id="photos" title="5. Photos, private storage and visibility">
            <p>
              Profile photos and chat images are stored in private storage buckets. They are served to
              authorised viewers through signed URLs that expire. We re-encode uploads to remove EXIF
              and GPS metadata. Public marketing pages never display member photos.
            </p>
            <p>
              You control who can see your profile through privacy settings. When you block someone or
              unmatch, they can no longer view your profile or conversation. Deleting a photo removes
              it from your profile; backup copies may persist for a limited period before being
              overwritten.
            </p>
          </LegalSection>

          <LegalSection id="retention" title="6. How long we keep data">
            <ul>
              <li>Active account data is kept while your account is open.</li>
              <li>
                After deletion, profile data and photos are removed from public view immediately and
                deleted from active systems within 30 days, unless a longer period is required for
                fraud prevention, dispute resolution or legal obligations.
              </li>
              <li>
                Payment and tax records may be kept for up to 7 years as required by Nigerian law.
              </li>
              <li>
                Moderation and safety records may be kept for longer where necessary to protect
                members or comply with law, with access restricted.
              </li>
              <li>
                Verification images are retained only as long as needed for the verification and any
                associated dispute, then deleted or anonymised.
              </li>
              <li>Support emails are kept for a reasonable period to resolve and audit enquiries.</li>
            </ul>
          </LegalSection>

          <LegalSection id="security" title="7. Security">
            <p>
              We use row-level security, least-privilege access, private storage, server-side payment
              verification, HMAC-signed webhooks, rate limiting, audit logs and encryption in transit.
              No system is perfectly secure. If a personal data breach occurs, we will assess it and
              notify the Nigeria Data Protection Commission and affected individuals where required by
              law.
            </p>
            <p>
              Keep your password private and use a unique password. We will never ask for your password
              by email or chat.
            </p>
          </LegalSection>

          <LegalSection id="rights" title="8. Your rights">
            <p>Subject to applicable law, you have the right to:</p>
            <ul>
              <li>be informed about how your data is used;</li>
              <li>access the personal data we hold about you;</li>
              <li>request correction of inaccurate or incomplete data;</li>
              <li>request deletion of your data;</li>
              <li>object to or restrict certain processing;</li>
              <li>withdraw consent where processing is based on consent;</li>
              <li>data portability, where applicable;</li>
              <li>lodge a complaint with the Nigeria Data Protection Commission.</li>
            </ul>
            <p>
              You can export or delete your data from Settings. For other requests, email{" "}
              <strong>[PRIVACY EMAIL]</strong> with “PRIVACY” in the subject. We may ask you to verify
              your identity before acting. We aim to respond within 30 days, or within the period
              required by law.
            </p>
          </LegalSection>

          <LegalSection id="cookies" title="9. Cookies and analytics">
            <p>
              We use essential cookies to keep you signed in, protect your session and remember your
              cookie choices. These are necessary to provide the service.
            </p>
            <p>
              We use privacy-friendly analytics that do not require advertising cookies. If we add
              non-essential analytics or marketing cookies in future, we will ask for consent where
              required and update this policy. You can clear or block cookies in your browser, but
              essential cookies are required for sign-in.
            </p>
          </LegalSection>

          <LegalSection id="marketing" title="10. Marketing and notifications">
            <p>
              We may send transactional emails (verification, receipts, security alerts and match
              notifications you have enabled). You can control match-related email and push
              notifications in Settings. Promotional emails require your consent and include an
              unsubscribe link. You can opt out of push notifications in your browser or device
              settings.
            </p>
          </LegalSection>

          <LegalSection id="children" title="11. Children">
            <p>
              {SITE.name} is strictly for adults aged 18 and over. We do not knowingly collect personal
              data from anyone under 18. If we learn that a user is under 18, we will suspend the
              account and delete the data without undue delay, except where retention is required for
              safety or legal reasons. If you believe a minor has created an account, contact us
              immediately.
            </p>
          </LegalSection>

          <LegalSection id="changes" title="12. Changes to this policy">
            <p>
              We may update this policy to reflect changes in our service or the law. Material changes
              will be notified by email or in-app before they take effect. The version and date at the
              top of this page show when it was last drafted.
            </p>
          </LegalSection>

          <LegalSection id="contact" title="13. Contact and complaints">
            <p>
              Contact <strong>[PRIVACY EMAIL]</strong> or write to{" "}
              <strong>[LEGAL ENTITY NAME], [REGISTERED ADDRESS, ABUJA]</strong>. If you are not
              satisfied with our response, you can complain to the Nigeria Data Protection Commission.
            </p>
          </LegalSection>

          <div className="flex flex-wrap gap-3 border-t border-white/8 pt-8">
            <ButtonLink href="/terms" variant="outline">
              Terms of Service
            </ButtonLink>
            <ButtonLink href="/community-guidelines" variant="ghost">
              Community Guidelines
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
