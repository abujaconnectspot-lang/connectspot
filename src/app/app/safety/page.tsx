import type { Metadata } from "next";
import Link from "next/link";
import { Ban, Flag, ShieldCheck } from "lucide-react";
import { requireOnboarded } from "@/lib/auth/session";
import { getBlockedProfiles, getMyReports } from "@/lib/data/app";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { UnblockButton } from "@/components/app/actions";
import { REPORT_REASONS, SAFETY_TIPS } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Safety centre",
};

export const dynamic = "force-dynamic";

const STATUS_VARIANT = {
  open: "warning",
  reviewing: "primary",
  resolved: "success",
  dismissed: "neutral",
} as const;

export default async function SafetyPage() {
  await requireOnboarded();
  const [blocked, reports] = await Promise.all([getBlockedProfiles(), getMyReports(20)]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-2xl font-bold text-white">Safety centre</h1>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted">
          Dating should feel safe. These tools let you control who reaches you, and our moderation team
          reviews every report.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <ShieldCheck className="size-5 text-primary" aria-hidden="true" />
          <h2 className="mt-3 font-heading text-base font-bold text-white">Emergency</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            In immediate danger, call Nigeria&apos;s national emergency line on{" "}
            <a href="tel:112" className="font-semibold text-primary-soft underline underline-offset-2">
              112
            </a>
            . Share your live location with someone you trust.
          </p>
        </Card>
        <Card className="p-5">
          <Flag className="size-5 text-primary" aria-hidden="true" />
          <h2 className="mt-3 font-heading text-base font-bold text-white">Report anything</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Use the report link on any profile or chat. Reports are private and never shared with the
            person you report.
          </p>
        </Card>
        <Card className="p-5">
          <Ban className="size-5 text-primary" aria-hidden="true" />
          <h2 className="mt-3 font-heading text-base font-bold text-white">Block instantly</h2>
          <p className="mt-1 text-sm leading-relaxed text-muted">
            Blocking hides your profile and closes any conversation. You can unblock someone from this
            page later.
          </p>
        </Card>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-bold text-white">Blocked members</h2>
          <Badge variant="neutral">{blocked.length}</Badge>
        </div>
        {blocked.length === 0 ? (
          <div className="rounded-card border border-dashed border-white/12 bg-surface/40 px-5 py-8 text-center text-sm text-muted">
            You have not blocked anyone.
          </div>
        ) : (
          <div className="divide-y divide-white/8 overflow-hidden rounded-card border border-white/10 bg-surface/50">
            {blocked.map((profile) => (
              <div key={profile.id} className="flex items-center gap-3 p-3.5">
                <Avatar name={profile.display_name} src={profile.primary_photo_url} id={profile.id} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{profile.display_name ?? "Member"}</p>
                  <p className="truncate text-xs text-muted-2">{profile.area ?? "Abuja"}</p>
                </div>
                <UnblockButton userId={profile.id} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-bold text-white">Your reports</h2>
          <Badge variant="neutral">{reports.length}</Badge>
        </div>
        {reports.length === 0 ? (
          <EmptyState
            icon={<Flag className="size-6" />}
            title="No reports filed"
            description="If someone breaks the community guidelines, report them and we will investigate."
            action={
              <ButtonLink href="/community-guidelines" variant="outline">
                Read the guidelines
              </ButtonLink>
            }
          />
        ) : (
          <div className="divide-y divide-white/8 overflow-hidden rounded-card border border-white/10 bg-surface/50">
            {reports.map((report) => (
              <div key={report.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {REPORT_REASONS.find((reason) => reason.value === report.reason)?.label ?? report.reason}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-2">Submitted {formatDate(report.created_at)}</p>
                  {report.resolution_note ? (
                    <p className="mt-1 text-xs text-muted">Update: {report.resolution_note}</p>
                  ) : null}
                </div>
                <Badge variant={STATUS_VARIANT[report.status]}>{report.status}</Badge>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-heading text-xl font-bold text-white">Before you meet</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {SAFETY_TIPS.map((tip) => (
            <Card key={tip.title}>
              <CardHeader className="p-4">
                <h3 className="text-sm font-bold text-white">{tip.title}</h3>
              </CardHeader>
              <CardBody className="p-4 pt-2 text-sm leading-relaxed text-muted">{tip.body}</CardBody>
            </Card>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-2">
          Need help from our team?{" "}
          <Link href="/contact" className="text-primary-soft underline underline-offset-2">
            Contact support
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
