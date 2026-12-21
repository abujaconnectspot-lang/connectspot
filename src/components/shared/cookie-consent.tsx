"use client";

import { Cookie } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

const KEY = "acs-cookie-consent";

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      setVisible(!localStorage.getItem(KEY));
    } catch {
      setVisible(true);
    }
  }, []);

  function decide(choice: "essential" | "all") {
    try {
      localStorage.setItem(KEY, JSON.stringify({ choice, at: new Date().toISOString(), version: 1 }));
    } catch {
      // Ignore storage failures; the banner will simply show again.
    }
    setVisible(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie and privacy choices"
      aria-live="polite"
      className="fixed inset-x-3 bottom-3 z-[90] mx-auto max-w-3xl rounded-2xl border border-white/12 bg-surface/95 p-4 shadow-2xl backdrop-blur-xl sm:bottom-5 sm:p-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <div className="flex items-start gap-3">
          <span className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
            <Cookie className="size-4" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold text-white">Your privacy, your choice</p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              We use essential cookies to keep you signed in and protect your account. Our
              privacy-friendly analytics do not use cookies.{" "}
              <Link href="/privacy#cookies" className="text-primary-soft underline underline-offset-2">
                Read more
              </Link>
              .
            </p>
          </div>
        </div>
        <div className="flex shrink-0 gap-2 sm:ml-auto">
          <button
            type="button"
            onClick={() => decide("essential")}
            className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-muted transition hover:bg-white/5 hover:text-white"
          >
            Essential only
          </button>
          <button
            type="button"
            onClick={() => decide("all")}
            className="rounded-full bg-primary px-4 py-2 text-xs font-bold text-ink transition hover:bg-primary-soft"
          >
            Accept all
          </button>
        </div>
      </div>
    </div>
  );
}
