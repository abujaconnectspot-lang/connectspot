import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe2, MapPin, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SectionHeading } from "@/components/ui/feedback";
import {
  INTERNATIONAL_AREAS,
  NIGERIAN_AREAS,
  SITE,
  areaSlug,
} from "@/lib/constants";
import { OG_IMAGE } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Areas — Abuja Connect Spot",
  description:
    "Browse verification-first dating by area. Explore Abuja neighbourhoods or join from the US, UK, Canada and France.",
  alternates: { canonical: "/areas" },
  openGraph: {
    title: "Areas — Abuja Connect Spot",
    description: "Meet by area, not by algorithm. Abuja neighbourhoods and international members.",
    url: absoluteUrl("/areas"),
    images: [OG_IMAGE],
  },
};

function AreaCard({ name, blurb, badge }: { name: string; blurb: string; badge?: string }) {
  return (
    <Link
      href={`/areas/${areaSlug(name)}`}
      className="group rounded-2xl border border-border bg-surface/70 p-5 transition hover:border-primary/40 hover:bg-surface-2"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-base font-bold text-foreground">
            <MapPin className="size-4 text-primary" aria-hidden="true" />
            {name}
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{blurb}</p>
        </div>
        <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border text-muted transition group-hover:border-primary/40 group-hover:text-primary">
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </span>
      </div>
      {badge ? (
        <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary/70">
          {badge}
        </p>
      ) : null}
    </Link>
  );
}

export default function AreasPage() {
  const featured = NIGERIAN_AREAS.filter((area) => area.featured);
  const other = NIGERIAN_AREAS.filter((area) => !area.featured);

  return (
    <>
      <PageHero
        eyebrow="Areas"
        title={
          <>
            Meet by area, <span className="font-serif italic text-gradient">not by algorithm.</span>
          </>
        }
        description="Every neighbourhood has its own page. Start where you know, then widen the circle when you are ready."
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/join" rightIcon={<ArrowRight className="size-4" />}>
            Join {SITE.name}
          </ButtonLink>
          <ButtonLink href="/matches" variant="outline">
            See a free preview
          </ButtonLink>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="container-page">
          <SectionHeading
            eyebrow="Abuja neighbourhoods"
            title={<>Your part of the city, <span className="font-serif italic text-gradient">first.</span></>}
            description="Discovery shows an area and an approximate distance band. It never shows an exact address or live location."
          />
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((area) => (
              <AreaCard key={area.name} name={area.name} blurb={area.blurb} badge="Featured area" />
            ))}
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {other.map((area) => (
              <AreaCard key={area.name} name={area.name} blurb={area.blurb} />
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-border bg-surface-2/70 py-16 sm:py-20" id="international">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">International</p>
            <h2 className="mt-3 font-heading text-3xl font-bold leading-[1.14] text-foreground sm:text-4xl">
              Abuja roots. <span className="font-serif italic text-gradient">Open doors.</span>
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              You can join from outside Nigeria and choose your country as your area. Verification and
              safety checks work the same way everywhere.
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1.5 text-[11px] font-semibold text-muted">
              <Globe2 className="size-3.5 text-primary" aria-hidden="true" />
              Phone codes supported: +234, +1, +44, +33
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {INTERNATIONAL_AREAS.map((area) => (
              <AreaCard key={area.name} name={area.name} blurb={area.blurb} />
            ))}
            <div className="rounded-2xl border border-pink-border bg-surface p-5">
              <span className="grid size-9 place-items-center rounded-xl bg-primary/12 text-primary">
                <ShieldCheck className="size-4" aria-hidden="true" />
              </span>
              <p className="mt-4 text-sm font-bold text-foreground">Same checks everywhere</p>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">
                Selfie review, human moderation and private chat apply to every member.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
