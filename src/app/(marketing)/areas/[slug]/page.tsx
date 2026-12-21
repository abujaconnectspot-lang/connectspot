import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { PageHero } from "@/components/marketing/page-hero";
import { Badge, VerifiedBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  AREA_SLUGS,
  INTERNATIONAL_AREAS,
  NIGERIAN_AREAS,
  SITE,
  areaSlug,
  getAreaBySlug,
} from "@/lib/constants";
import { OG_IMAGE } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";

type PageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return AREA_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const area = getAreaBySlug(slug);
  if (!area) return { title: "Area not found" };

  const title = `${area.name} — ${SITE.name}`;
  const description = `Verified dating in ${area.name}. ${area.blurb} See a free preview, then join ${SITE.name} when you are ready.`;

  return {
    title,
    description,
    alternates: { canonical: `/areas/${slug}` },
    openGraph: {
      title,
      description,
      url: absoluteUrl(`/areas/${slug}`),
      images: [OG_IMAGE],
    },
  };
}

const sampleProfiles = [
  { initials: "AD", name: "Ada, 31", interest: "Coffee dates · Serious", tone: "bg-primary/12 text-primary-soft" },
  { initials: "TO", name: "Tobi, 34", interest: "Live music · Marriage-minded", tone: "bg-success/12 text-success" },
];

export default async function AreaPage({ params }: PageProps) {
  const { slug } = await params;
  const area = getAreaBySlug(slug);
  if (!area) notFound();

  const isInternational = INTERNATIONAL_AREAS.some((item) => item.name === area.name);
  const related = (isInternational ? INTERNATIONAL_AREAS : NIGERIAN_AREAS)
    .filter((item) => item.name !== area.name)
    .slice(0, 6);

  return (
    <>
      <PageHero
        eyebrow={isInternational ? "International area" : "Abuja area"}
        title={
          <>
            {area.name} <span className="font-serif italic text-gradient">connections.</span>
          </>
        }
        description={`${area.blurb} Verified profiles, clear intentions and a quieter way to meet people from ${area.name}.`}
      >
        <div className="flex flex-wrap gap-3">
          <ButtonLink
            href={`/join?area=${encodeURIComponent(area.name)}`}
            rightIcon={<ArrowRight className="size-4" />}
          >
            Join {SITE.name}
          </ButtonLink>
          <ButtonLink href={`/matches?area=${encodeURIComponent(area.name)}`} variant="outline">
            Preview discovery
          </ButtonLink>
        </div>
      </PageHero>

      <section className="py-16 sm:py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Area preview</p>
            <h2 className="mt-3 font-heading text-3xl font-bold leading-[1.14] text-foreground sm:text-4xl">
              A calmer way to meet in <span className="font-serif italic text-gradient">{area.name}</span>.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              No exact addresses. No live location. You choose the area you are comfortable sharing,
              and an approximate distance band does the rest.
            </p>
            <ul className="mt-6 space-y-2.5 text-sm text-muted">
              {[
                "Selfie-verified profiles before core access",
                "Filters for intention and shared interests",
                "Private chat and in-app video dates",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-7 rounded-2xl border border-border bg-surface/70 p-4 text-xs leading-relaxed text-muted">
              Profiles below are illustrative samples, not real members. We do not fill empty areas
              with fake accounts.
            </p>
          </div>

          <div className="space-y-3">
            {sampleProfiles.map((profile) => (
              <Card key={profile.name} className="flex items-center gap-3.5 p-5">
                <span
                  aria-hidden="true"
                  className={`grid size-12 shrink-0 place-items-center rounded-full font-serif text-sm font-bold ${profile.tone}`}
                >
                  {profile.initials}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-foreground">{profile.name}</p>
                    <VerifiedBadge />
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-muted">
                    <MapPin className="size-3" aria-hidden="true" /> {area.name}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-2">{profile.interest}</p>
                </div>
                <Badge variant="soft">Sample</Badge>
              </Card>
            ))}
            <div className="flex items-center gap-2.5 rounded-2xl border border-pink-border bg-surface-2/70 p-4">
              <ShieldCheck className="size-5 text-success" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-muted">
                Verification and moderation work the same way for every area, in Nigeria and abroad.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border bg-surface-2/70 py-16 sm:py-20">
        <div className="container-page">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-primary">
                <Sparkles className="size-3.5" aria-hidden="true" /> Keep looking
              </p>
              <h2 className="mt-3 font-heading text-2xl font-bold text-foreground sm:text-3xl">
                Nearby areas you can also explore
              </h2>
            </div>
            <Link href="/areas" className="text-sm font-semibold text-primary-soft underline decoration-pink-border underline-offset-4 hover:text-primary">
              All areas
            </Link>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <Link
                key={item.name}
                href={`/areas/${areaSlug(item.name)}`}
                className="group flex items-center justify-between rounded-2xl border border-border bg-surface/70 p-4 transition hover:border-primary/40 hover:bg-surface-2"
              >
                <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <MapPin className="size-3.5 text-primary" aria-hidden="true" />
                  {item.name}
                </span>
                <ArrowRight className="size-3.5 text-muted transition group-hover:text-primary" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
