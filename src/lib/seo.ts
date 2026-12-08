import type { Metadata, Viewport } from "next";

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Abuja Hook Spot — Where Love Meets in Abuja",
    template: "%s | Abuja Hook Spot",
  },
  description:
    "A premium, verification-first dating platform for singles in Abuja. Meet compatible people in Maitama, Wuse, Garki, Gwarinpa, Jabi and beyond. Subscription-based, safety-focused, 18+.",
  keywords: [
    "Abuja dating",
    "Abuja singles",
    "Nigerian dating platform",
    "meet singles in Abuja",
    "verified dating Abuja",
    "Abuja Hook Spot",
  ],
  applicationName: "Abuja Hook Spot",
  authors: [{ name: "Abuja Hook Spot" }],
  creator: "Abuja Hook Spot",
  publisher: "Abuja Hook Spot",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: SITE_URL,
    siteName: "Abuja Hook Spot",
    title: "Abuja Hook Spot — Where Love Meets in Abuja",
    description:
      "A premium, verification-first dating platform for singles in Abuja. Verified profiles, real conversations, and video dates.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abuja Hook Spot — Where Love Meets in Abuja",
    description:
      "A premium, verification-first dating platform for singles in Abuja. 18+ only.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "dating",
};

export const viewport: Viewport = {
  themeColor: "#0B0B10",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};
