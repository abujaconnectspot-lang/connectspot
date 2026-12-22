"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button, buttonClasses } from "@/components/ui/button";

export default function AppError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] route error", { message: error.message, digest: error.digest });
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl items-center justify-center px-4 py-16">
      <div className="w-full rounded-[28px] border border-border bg-surface p-8 text-center shadow-sm">
        <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-danger/[0.08] text-danger">
          <AlertTriangle className="size-7" aria-hidden="true" />
        </div>
        <h1 className="mt-5 font-heading text-2xl font-bold text-foreground">We hit an unexpected snag</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Something went wrong loading this page. Please try again. If it keeps happening, contact support.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Button onClick={reset} leftIcon={<RefreshCw className="size-4" />}>
            Try again
          </Button>
          <Link href="/app/discover" className={buttonClasses("outline", "md")}>
            Go to Discover
          </Link>
        </div>
        {error.digest ? (
          <p className="mt-5 text-[11px] text-muted-2">Error reference: {error.digest}</p>
        ) : null}
      </div>
    </div>
  );
}
