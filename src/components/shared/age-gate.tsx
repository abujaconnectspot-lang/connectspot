"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LogoMark } from "@/components/brand/logo";

const KEY = "ahs-age-confirmed-v1";

export function AgeGate() {
  const [state, setState] = useState<"checking" | "open" | "denied" | "closed">("checking");

  useEffect(() => {
    try {
      setState(localStorage.getItem(KEY) === "1" ? "closed" : "open");
    } catch {
      setState("open");
    }
  }, []);

  useEffect(() => {
    if (state === "open" || state === "denied") {
      const previous = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = previous;
      };
    }
  }, [state]);

  function confirm() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      // Private mode may block storage; the confirmation still applies for this session.
    }
    setState("closed");
  }

  if (state === "checking" || state === "closed") return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center bg-background/95 p-4 backdrop-blur-md sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      aria-describedby="age-gate-description"
    >
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-surface p-6 shadow-2xl sm:p-8">
        <div className="flex items-center gap-3">
          <LogoMark className="size-12" />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-primary">Abuja Connect Spot</p>
            <h1 id="age-gate-title" className="font-serif text-2xl font-semibold text-white">
              18+ only
            </h1>
          </div>
        </div>

        {state === "denied" ? (
          <div className="mt-6 space-y-4">
            <p className="text-sm leading-relaxed text-muted">
              You must be at least 18 years old to use Abuja Connect Spot. Thanks for being honest — we
              cannot let you continue.
            </p>
            <p className="rounded-2xl border border-white/10 bg-black/25 p-4 text-xs leading-relaxed text-muted-2">
              If you think this is a mistake, ask a parent or guardian for help, or contact{" "}
              <a className="text-primary-soft underline underline-offset-2" href="mailto:support@abujaconnectspot.com">
                support@abujaconnectspot.com
              </a>
              .
            </p>
            <Button variant="surface" className="w-full" onClick={() => setState("open")}>
              Go back
            </Button>
          </div>
        ) : (
          <>
            <p id="age-gate-description" className="mt-5 text-sm leading-relaxed text-muted">
              This is a dating platform for adults in Abuja. By continuing you confirm that you are
              at least 18 years old and agree to our community guidelines.
            </p>
            <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-primary/20 bg-primary/[0.06] p-4">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <p className="text-xs leading-relaxed text-primary-soft/90">
                We verify members, moderate photos and never show your exact location. Minors are not
                permitted and accounts suspected of being underage are removed.
              </p>
            </div>
            <div className="mt-6 space-y-2.5">
              <Button className="w-full" onClick={confirm}>
                I am 18 or older — continue
              </Button>
              <Button variant="ghost" className="w-full" onClick={() => setState("denied")}>
                I am under 18
              </Button>
            </div>
            <p className="mt-5 text-center text-[11px] leading-relaxed text-muted-2">
              By continuing you agree to our{" "}
              <Link href="/terms" className="text-primary-soft underline underline-offset-2">
                Terms
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="text-primary-soft underline underline-offset-2">
                Privacy Policy
              </Link>
              .
            </p>
          </>
        )}
      </div>
    </div>
  );
}
