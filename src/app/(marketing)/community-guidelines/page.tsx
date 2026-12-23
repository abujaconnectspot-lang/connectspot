import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/seo";
import { PageHero } from "@/components/marketing/page-hero";
import { LegalSection, LegalTemplateNotice } from "@/components/marketing/legal";
import { ButtonLink } from "@/components/ui/button";
import { LEGAL_VERSION, SITE } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Community Guidelines",
  description:
    "The rules that keep Abuja Connect Spot safer: consent, honesty, respect, no minors, no solicitation and no scams. How enforcement works.",
  alternates: { canonical: "/community-guidelines" },
  openGraph: {
    url: absoluteUrl("/community-guidelines"),
    images: [OG_IMAGE],
  },
};

export default function CommunityGuidelinesPage() {
  return (
    <>
      <PageHero
        eyebrow="Community"
        title={
          <>
            Community{" "}
            <span className="font-serif italic text-gradient">Guidelines</span>
          </>
        }
        description={`Version ${LEGAL_VERSION}. These rules apply to every member. They are part of our Terms of Service and exist to protect real people looking for real connection.`}
      >
        <ButtonLink href="/safety" variant="outline">
          Safety centre
        </ButtonLink>
      </PageHero>

      <div className="container-page py-12 sm:py-16">
        <div className="mx-auto max-w-3xl space-y-9">
          <LegalTemplateNotice updated={LEGAL_VERSION} />

          <div className="rounded-card border border-pink-border bg-primary/[0.05] p-5">
            <p className="text-sm leading-relaxed text-primary-soft">
              <strong className="text-foreground">The short version:</strong> be a real person, be 18+,
              be honest about what you want, treat people with respect, ask before you escalate, and
              never ask for money. If someone breaks these rules, report them.
            </p>
          </div>

          <LegalSection id="real" title="1. Be a real person">
            <ul>
              <li>Use your own recent photos and an accurate display name.</li>
              <li>Do not impersonate anyone, including celebrities or other members.</li>
              <li>Do not use AI-generated or heavily edited images to misrepresent your appearance.</li>
              <li>One account per person. Do not create accounts to evade a suspension or ban.</li>
              <li>Keep your age accurate. You must be at least 18 to use {SITE.name}.</li>
            </ul>
          </LegalSection>

          <LegalSection id="consent" title="2. Consent is non-negotiable">
            <ul>
              <li>Ask before sending sexual content, intimate images or explicit messages.</li>
              <li>Do not pressure anyone for photos, a phone number, an address or a meeting.</li>
              <li>“No”, “not yet” and silence are all answers. Respect them without guilt-tripping.</li>
              <li>Never share or threaten to share someone’s private photos or messages.</li>
              <li>Do not record a video date or voice call without the other person’s clear consent.</li>
            </ul>
          </LegalSection>

          <LegalSection id="respect" title="3. Treat people with respect">
            <ul>
              <li>No harassment, stalking, threats, hate speech or targeted abuse.</li>
              <li>No discrimination based on ethnicity, religion, gender, disability, sexual orientation or any protected characteristic.</li>
              <li>No body-shaming, degrading sexual comments or unsolicited explicit content.</li>
              <li>Do not continue contacting someone after they have asked you to stop, unmatched or blocked you.</li>
              <li>Disagreements happen. Disengage instead of escalating.</li>
            </ul>
          </LegalSection>

          <LegalSection id="minors" title="4. No minors — ever">
            <p>
              {SITE.name} is strictly 18+. Any account that belongs to, is used by, or is intended to
              contact a person under 18 will be removed. We report suspected child sexual exploitation
              or abuse to the Nigeria Police Force and relevant authorities. Do not share, request or
              discuss sexual content involving minors. This is a criminal offence.
            </p>
          </LegalSection>

          <LegalSection id="money" title="5. No money, scams or solicitation">
            <ul>
              <li>Do not ask for money, airtime, transport fare, data, gift cards, crypto or bank details.</li>
              <li>Do not promote investments, business opportunities or “financial advice” to matches.</li>
              <li>Do not solicit sex work, escort services or paid companionship.</li>
              <li>Do not advertise products, services, social accounts or referral links.</li>
              <li>Do not use romance to obtain money, property or financial information from anyone.</li>
            </ul>
            <p>
              If someone asks you for money, stop engaging and report them. No genuine match needs you
              to solve a financial emergency.
            </p>
          </LegalSection>

          <LegalSection id="content" title="6. Photos and content">
            <ul>
              <li>No nudity, sexual acts, graphic violence, gore or content that glorifies self-harm.</li>
              <li>No photos of other people without their permission.</li>
              <li>No weapons, illegal drugs or criminal activity.</li>
              <li>No contact details in your bio or photos (phone numbers, emails, social handles, QR codes).</li>
              <li>No content that infringes copyright or other rights.</li>
              <li>No spam, chain messages or repetitive bulk outreach.</li>
            </ul>
            <p>
              Photos are moderated. Content that is uncertain may be held for human review. Repeated
              violations can lead to removal from the platform.
            </p>
          </LegalSection>

          <LegalSection id="off-platform" title="7. Keep early conversations on the platform">
            <p>
              We encourage you to chat and video date in-app until you trust someone. Moving to
              WhatsApp or Telegram immediately is a common scam pattern and removes the safety tools
              and reporting context we can provide. If someone insists on moving off-platform before
              you are comfortable, treat it as a red flag.
            </p>
          </LegalSection>

          <LegalSection id="reporting" title="8. Reporting and blocking">
            <ul>
              <li>Use the report button on a profile, message or photo.</li>
              <li>Choose the closest reason and add details if it is safe to do so.</li>
              <li>Block or unmatch immediately if you feel unsafe — you do not need permission.</li>
              <li>You can report after a date or after someone has left the platform.</li>
              <li>We do not tell the other person who reported them.</li>
            </ul>
            <p>
              False or malicious reports are also a violation. Report in good faith.
            </p>
          </LegalSection>

          <LegalSection id="enforcement" title="9. How enforcement works">
            <p>
              Depending on severity and history, we may issue a warning, remove content, restrict
              features, suspend an account or permanently ban it. Serious cases — including threats,
              fraud, sexual exploitation or suspected underage use — may be reported to law enforcement
              without notice.
            </p>
            <p>
              We aim to be fair and proportionate. You can appeal by emailing{" "}
              <strong>[SUPPORT EMAIL]</strong> with the email address on your account. Appeals are
              reviewed by a different moderator where practicable.
            </p>
          </LegalSection>

          <LegalSection id="privacy" title="10. Respect privacy">
            <ul>
              <li>Do not screenshot or share another member’s profile, photos or messages without consent.</li>
              <li>Do not reveal someone’s address, workplace, family or other identifying information.</li>
              <li>Do not attempt to find someone’s exact location or bypass our privacy controls.</li>
              <li>Do not add members to groups, newsletters or external lists without consent.</li>
            </ul>
          </LegalSection>

          <LegalSection id="contact" title="11. Questions">
            <p>
              If you are unsure whether something is allowed, ask before you post or send it. Email{" "}
              <strong>[SUPPORT EMAIL]</strong> or use the safety centre for practical guidance.
            </p>
          </LegalSection>

          <div className="flex flex-wrap gap-3 border-t border-border pt-8">
            <ButtonLink href="/safety" variant="outline">
              Safety centre
            </ButtonLink>
            <ButtonLink href="/terms" variant="ghost">
              Terms of Service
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
