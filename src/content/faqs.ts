import type { Faq } from "@/types";

/**
 * Canonical landing-page FAQs. These are intentionally static so every visitor
 * sees the same honest answers about price, verification, refunds, privacy and
 * coverage — even before Supabase is configured.
 */
export const LANDING_FAQS: Faq[] = [
  {
    id: "landing-price",
    question: "What does membership cost?",
    answer:
      "₦20,000 per month. A 3-month plan is ₦55,000, which works out to about ₦18,333 per month. Both include discovery, chat and video dates. There are no credit packs, boosts or pay-per-message fees.",
    category: "Membership",
    position: 1,
    published: true,
  },
  {
    id: "landing-free",
    question: "Can I look around before paying?",
    answer:
      "Yes. You can create a profile and explore a limited sample of how discovery works for free. Likes, full discovery, chat and video dates start when your membership is active.",
    category: "Membership",
    position: 2,
    published: true,
  },
  {
    id: "landing-verification",
    question: "How does verification actually work?",
    answer:
      "You take a live selfie using a random pose prompt. A human moderator compares it with your profile photos before approval. Phone verification uses a one-time code; government ID verification is optional and adds a higher trust badge. Core features require an approved selfie.",
    category: "Safety",
    position: 3,
    published: true,
  },
  {
    id: "landing-fake-profiles",
    question: "How do you handle fake profiles and bad behaviour?",
    answer:
      "Photos and selfies are reviewed by people, not just software. Every profile has a report and block button. Reports go to a moderation queue where a human reviews them. We remove accounts that impersonate people, ask for money or break our Community Guidelines.",
    category: "Safety",
    position: 4,
    published: true,
  },
  {
    id: "landing-refund",
    question: "What if it is not right for me?",
    answer:
      "Your first payment has a 7-day money-back guarantee. Email support within 7 days of that payment and we will refund it. You can also cancel at any time from Billing and keep access until the end of the period you paid for. See the Refund Policy for the full terms.",
    category: "Billing",
    position: 5,
    published: true,
  },
  {
    id: "landing-privacy",
    question: "How is my private information handled?",
    answer:
      "We follow the Nigeria Data Protection Act 2023. We collect only what the service needs, restrict access with row-level security, use short-lived signed links for photos, and never show your exact location to other members. You can export or delete your data. Read the Privacy Policy for details.",
    category: "Privacy",
    position: 6,
    published: true,
  },
  {
    id: "landing-nearby",
    question: "What if nobody is near me?",
    answer:
      "Abuja is our home base, but membership is open internationally. You can choose an Abuja neighbourhood or a country such as the United States, United Kingdom, Canada or France. If your area has few members yet, you can browse nearby areas and wait for a real match rather than padding the app with fake profiles.",
    category: "Discovery",
    position: 7,
    published: true,
  },
  {
    id: "landing-cancel",
    question: "How do I cancel?",
    answer:
      "Sign in, open Billing and choose Cancel subscription. Renewal stops immediately and your access continues until the end of the period you already paid for. You can also email support and we will help.",
    category: "Billing",
    position: 8,
    published: true,
  },
  {
    id: "landing-payment",
    question: "Is payment secure?",
    answer:
      "Payments are processed by Paystack. Card details go to Paystack's checkout and never reach our servers. We verify every payment on our server before granting access. We do not store bank details in the app.",
    category: "Billing",
    position: 9,
    published: true,
  },
];

export const FALLBACK_FAQS: Faq[] = LANDING_FAQS;
