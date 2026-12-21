import type { Metadata, Viewport } from "next";
import { SITE } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";

const SITE_URL = SITE.url;

const title = "Abuja Connect Spot — Verified dating, real dates";
const description =
  "Verification-first dating for adults in Abuja and beyond. Real profiles, private chat and video dates. Build your profile free.";

export const OG_IMAGE = {
  url: absoluteUrl("/opengraph-image"),
  width: 1200,
  height: 630,
  alt: "Abuja Connect Spot — verified dating, real dates",
} as const;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: title,
    template: `%s | ${SITE.name}`,
  },
  description,
  keywords: [
    "Abuja Connect Spot",
    "verified dating Abuja",
    "Abuja singles",
    "Nigerian dating platform",
    "international dating",
    "meet singles in Abuja",
    "real dates Abuja",
  ],
  applicationName: SITE.name,
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  publisher: SITE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_NG",
    url: SITE_URL,
    siteName: SITE.name,
    title,
    description,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [OG_IMAGE.url],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  category: "dating",
};

export const viewport: Viewport = {
  themeColor: "#FFF9F6",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};
