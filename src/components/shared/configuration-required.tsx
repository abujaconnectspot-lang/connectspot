import Link from "next/link";
import { Database, FileWarning } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Card } from "@/components/ui/card";
import { ButtonLink } from "@/components/ui/button";

export function ConfigurationRequired({ area = "this area" }: { area?: string }) {
  return (
    <div className="container-page flex min-h-[70dvh] flex-col items-center justify-center py-16">
      <Card className="w-full max-w-2xl p-7 sm:p-9">
        <Logo className="mb-8" />
        <div className="mb-4 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-warning/10 text-warning">
            <Database className="size-5" aria-hidden="true" />
          </span>
          <h1 className="font-heading text-2xl font-bold text-white">Backend connection needed</h1>
        </div>
        <p className="text-sm leading-relaxed text-muted">
          {area} needs Supabase credentials before it can load member data. The public marketing site
          works without them.
        </p>
        <div className="mt-5 rounded-2xl border border-white/10 bg-black/30 p-4 font-mono text-[12px] leading-relaxed text-primary-soft">
          NEXT_PUBLIC_SUPABASE_URL=...
          <br />
          NEXT_PUBLIC_SUPABASE_ANON_KEY=...
          <br />
          SUPABASE_SERVICE_ROLE_KEY=...
        </div>
        <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-2">
          <FileWarning className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
          Copy <code className="rounded bg-white/5 px-1">.env.example</code> to{" "}
          <code className="rounded bg-white/5 px-1">.env.local</code>, fill in the values and restart
          the dev server. Then run the SQL migrations in <code className="rounded bg-white/5 px-1">supabase/migrations</code>.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <ButtonLink href="/">Back to home</ButtonLink>
          <ButtonLink href="/contact" variant="outline">
            Contact support
          </ButtonLink>
        </div>
      </Card>
      <p className="mt-6 text-xs text-muted-2">
        Setup guide:{" "}
        <Link href="/how-it-works" className="text-primary-soft underline underline-offset-2">
          How it works
        </Link>{" "}
        · README.md in the repository has the full instructions.
      </p>
    </div>
  );
}
