"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ButtonLink } from "@/components/ui/button";
import { LogoMark } from "@/components/brand/logo";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app] unhandled error", error);
  }, [error]);

  return (
    <div className="container-page flex min-h-[80dvh] flex-col items-center justify-center py-20 text-center">
      <LogoMark className="size-16" />
      <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.24em] text-primary">
        Something went wrong
      </p>
      <h1 className="mt-3 font-heading text-3xl font-bold text-white sm:text-4xl">
        We hit an unexpected snag
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        The page could not load. Try again — if it keeps happening, contact support and include the
        reference below.
      </p>
      {error.digest ? (
        <p className="mt-4 rounded-full border border-white/10 bg-black/30 px-4 py-2 font-mono text-xs text-muted-2">
          Reference: {error.digest}
        </p>
      ) : null}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-ink transition hover:bg-primary-soft"
        >
          Try again
        </button>
        <ButtonLink href="/" variant="outline">
          Back to home
        </ButtonLink>
        <Link
          href="/contact"
          className="inline-flex h-11 items-center justify-center rounded-full px-4 text-sm font-semibold text-muted transition hover:text-white"
        >
          Contact support
        </Link>
      </div>
    </div>
  );
}
