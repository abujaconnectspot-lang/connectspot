import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Analytics } from "@vercel/analytics/next";
import "@fontsource-variable/plus-jakarta-sans";
import "@fontsource-variable/playfair-display";
import "./globals.css";
import { metadata as siteMetadata, viewport as siteViewport } from "@/lib/seo";
import { Providers } from "@/components/shared/providers";
import { CookieConsent } from "@/components/shared/cookie-consent";
import { AgeGate } from "@/components/shared/age-gate";
import { SITE } from "@/lib/constants";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = siteMetadata;
export const viewport: Viewport = siteViewport;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;

  const organizationJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    url: SITE.url,
    logo: absoluteUrl("/abuja-connect-spot-logo.png"),
    description: SITE.description,
    areaServed: [
      { "@type": "City", name: "Abuja", addressCountry: "NG" },
      { "@type": "Country", name: "United States" },
      { "@type": "Country", name: "United Kingdom" },
      { "@type": "Country", name: "Canada" },
      { "@type": "Country", name: "France" },
    ],
    email: SITE.email,
    sameAs: [SITE.twitterHandle ? `https://x.com/${SITE.twitterHandle.replace("@", "")}` : null].filter(
      Boolean,
    ),
  };

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: SITE.url,
    inLanguage: "en-NG",
    description: SITE.description,
    publisher: { "@type": "Organization", name: SITE.name },
  };

  return (
    <html lang="en-NG" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="min-h-dvh bg-background text-foreground antialiased">
        <a
          href="#main"
          className="fixed left-4 top-4 z-[300] -translate-y-24 rounded-full bg-primary px-5 py-3 text-sm font-bold text-ink transition focus:translate-y-0"
        >
          Skip to content
        </a>
        <Providers>
          {children}
          <CookieConsent />
          <AgeGate />
        </Providers>
        <Analytics />
        <script
          type="application/ld+json"
          nonce={nonce}
          dangerouslySetInnerHTML={{ __html: JSON.stringify([organizationJsonLd, websiteJsonLd]) }}
        />
      </body>
    </html>
  );
}
