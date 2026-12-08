import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { FOOTER_LINKS, SITE } from "@/lib/constants";
import { serverEnv } from "@/lib/server/env";

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M19.59 6.69a5.3 5.3 0 0 1-3.1-1v8.2a6.55 6.55 0 1 1-6.55-6.55c.36 0 .71.03 1.06.09v3.38a3.23 3.23 0 1 0 2.23 3.08V2h3.26a5.28 5.28 0 0 0 3.1 4.69v2.99Z" />
    </svg>
  );
}

function SocialLink({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-muted transition hover:border-primary/40 hover:bg-primary/10 hover:text-primary"
    >
      {children}
    </a>
  );
}

export function Footer({ showSuccessStories }: { showSuccessStories: boolean }) {
  const support = serverEnv.supportEmail;
  const columns = {
    explore: FOOTER_LINKS.explore.filter(
      (link) => showSuccessStories || link.href !== "/success-stories",
    ),
    support: FOOTER_LINKS.support,
    legal: FOOTER_LINKS.legal,
  };

  return (
    <footer className="relative mt-24 border-t border-white/8 bg-[#08080c]">
      <div className="pointer-events-none absolute inset-x-0 -top-24 h-24 bg-gradient-to-t from-[#08080c] to-transparent" />
      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo showTagline />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
            A premium, verification-first space for singles in Abuja to meet with intention — safely,
            privately and without the noise.
          </p>
          <div className="mt-5 flex gap-2.5">
            {serverEnv.facebookUrl ? (
              <SocialLink href={serverEnv.facebookUrl} label="Abuja Hook Spot on Facebook">
                <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden="true">
                  <path d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H7v3h3v7h3v-7h3l1-3h-4v-2c0-.6.4-1 1-1Z" />
                </svg>
              </SocialLink>
            ) : null}
            <SocialLink href={SITE.url.includes("localhost") ? "https://www.tiktok.com/@abuja.hook.spot" : "https://www.tiktok.com/@abuja.hook.spot"} label="Abuja Hook Spot on TikTok (@abuja.hook.spot)">
              <TikTokIcon className="size-4" />
            </SocialLink>
            {serverEnv.instagramUrl ? (
              <SocialLink href={serverEnv.instagramUrl} label="Abuja Hook Spot on Instagram">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="size-4" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
              </SocialLink>
            ) : null}
          </div>
        </div>

        <FooterColumn title="Explore" links={columns.explore} />
        <FooterColumn title="Support" links={columns.support} />

        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white">Get in touch</h2>
          <ul className="mt-4 space-y-3 text-sm text-muted">
            <li>
              <a href={`mailto:${support}`} className="inline-flex items-center gap-2 transition hover:text-primary-soft">
                <Mail className="size-4 text-primary" aria-hidden="true" />
                {support}
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <MapPin className="size-4 text-primary" aria-hidden="true" />
              Abuja, Federal Capital Territory
            </li>
          </ul>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-[11px] font-semibold text-muted">
            <span className="grid size-5 place-items-center rounded-full bg-danger/20 text-[9px] font-bold text-danger">
              18+
            </span>
            Adults only. Be safe, be kind.
          </div>
        </div>
      </div>

      <div className="border-t border-white/8">
        <div className="container-page flex flex-col gap-4 py-6 text-xs text-muted-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {columns.legal.map((link) => (
              <Link key={link.href} href={link.href} className="transition hover:text-white">
                {link.label}
              </Link>
            ))}
            <Link href="/privacy#cookies" className="transition hover:text-white">
              Cookie settings
            </Link>
          </div>
          <p className="max-w-xl text-[11px] leading-relaxed">
            © {new Date().getFullYear()} Abuja Hook Spot. All rights reserved. Gallery artwork is
            illustrative and is not presented as members. Success stories are published only with
            written consent.
          </p>
        </div>
      </div>
      <div className="pointer-events-none h-1 bg-gradient-to-r from-transparent via-primary/60 to-transparent" />
    </footer>
  );
}

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: ReadonlyArray<{ href: string; label: string }>;
}) {
  return (
    <div>
      <h2 className="text-[11px] font-bold uppercase tracking-[0.2em] text-white">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-muted transition hover:text-primary-soft">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
