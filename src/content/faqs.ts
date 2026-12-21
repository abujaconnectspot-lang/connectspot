import type { Faq } from "@/types";

export const FALLBACK_FAQS: Faq[] = [
  {
    id: "faq-1",
    question: "How much does Abuja Hook Spot cost?",
    answer:
      "Membership is ₦20,000 per month. The subscription renews automatically each month until you cancel, and you get full access to discovery, matches, chat and video dates while it is active. There are no hidden charges.",
    category: "Membership",
    position: 1,
    published: true,
  },
  {
    id: "faq-2",
    question: "Why is membership paid?",
    answer:
      "A paid membership helps us fund human moderation, verification and scam prevention — which means fewer bots, fewer fake profiles and a more intentional community. You can create an account and build your profile before paying; full access starts after your subscription is active.",
    category: "Membership",
    position: 2,
    published: true,
  },
  {
    id: "faq-3",
    question: "How does verification work?",
    answer:
      "You take a live selfie in the app using a random pose prompt. A member of our team compares it with your profile photos and approves or rejects it. You can also optionally verify a government ID for a higher trust badge, and verify your phone number with a one-time code (Nigeria, US, UK, Canada, and France supported). Verification usually takes one to two working days.",
    category: "Trust & safety",
    position: 3,
    published: true,
  },
  {
    id: "faq-4",
    question: "Can I join without paying?",
    answer:
      "Yes. You can create an account, complete the 18+ age check and set up your profile for free. To browse matches, chat and join video dates, you need an active subscription. You will always see the price and renewal terms before checkout.",
    category: "Membership",
    position: 4,
    published: true,
  },
  {
    id: "faq-5",
    question: "How do I cancel my subscription?",
    answer:
      "Sign in, open Billing, and choose Cancel subscription. Your access continues until the end of the period you have already paid for, and you will not be charged again. You can also email support and we will help you cancel.",
    category: "Billing",
    position: 5,
    published: true,
  },
  {
    id: "faq-6",
    question: "Will people see my exact location?",
    answer:
      "No. We only show your chosen Abuja neighbourhood and an approximate distance band. Your exact coordinates are never displayed to other members, and you can hide your online status.",
    category: "Privacy",
    position: 6,
    published: true,
  },
  {
    id: "faq-7",
    question: "What payment methods can I use?",
    answer:
      "Payments are processed securely by Paystack. You can pay with a debit or credit card, bank transfer or USSD. We verify every payment on our server; your card details never pass through our servers and we do not store them.",
    category: "Billing",
    position: 7,
    published: true,
  },
  {
    id: "faq-8",
    question: "How do I report someone?",
    answer:
      "Use the report button on a profile or inside a chat, choose the closest reason and add any details. You can also block or unmatch immediately. Reports go to our moderation queue, and we do not tell the other person who reported them.",
    category: "Trust & safety",
    position: 8,
    published: true,
  },
  {
    id: "faq-9",
    question: "Do you offer refunds?",
    answer:
      "Subscriptions can be cancelled at any time and remain active until the end of the paid period. Refunds are handled case by case in line with our Refund Policy and your statutory rights. Contact support and we will review your request with you.",
    category: "Billing",
    position: 9,
    published: true,
  },
  {
    id: "faq-10",
    question: "How is my data protected?",
    answer:
      "We follow the Nigeria Data Protection Act 2023. We collect only what we need, restrict access with row-level security, and give you tools to export or delete your data. Read our Privacy Policy for the full details and your rights.",
    category: "Privacy",
    position: 10,
    published: true,
  },
];
