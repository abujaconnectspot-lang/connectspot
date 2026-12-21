import { FileWarning } from "lucide-react";

export function LegalTemplateNotice({ updated }: { updated?: string }) {
  return (
    <div className="rounded-2xl border border-warning/25 bg-warning/[0.06] p-4 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-warning/15 text-warning">
          <FileWarning className="size-4" aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-bold text-foreground">Template for legal review</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
            This document is a working template, not legal advice. It must be reviewed and approved
            by a qualified Nigerian lawyer before launch. Replace every{" "}
            <span className="font-mono text-[12px]">[BRACKETED]</span> placeholder with accurate
            business details. {updated ? `Last drafted: ${updated}.` : null}
          </p>
        </div>
      </div>
    </div>
  );
}

export function LegalSection({
  id,
  title,
  children,
}: {
  id?: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="font-heading text-xl font-bold text-foreground sm:text-2xl">{title}</h2>
      <div className="prose-brand mt-3">{children}</div>
    </section>
  );
}
