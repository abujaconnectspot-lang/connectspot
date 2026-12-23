"use client";

import { Megaphone, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Announcement } from "@/lib/data/settings";

const STORAGE_KEY = "acs-announcement-dismissed";

export function AnnouncementBanner({ announcement }: { announcement: Announcement }) {
  const [dismissed, setDismissed] = useState(true);

  useEffect(() => {
    if (!announcement.enabled || !announcement.message) return;
    try {
      setDismissed(localStorage.getItem(STORAGE_KEY) === announcement.message);
    } catch {
      setDismissed(false);
    }
  }, [announcement]);

  if (!announcement.enabled || !announcement.message || dismissed) return null;

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem(STORAGE_KEY, announcement.message);
    } catch {
      // Storage can be unavailable in private mode.
    }
  }

  return (
    <div className="relative border-b border-pink-border/50 bg-primary/[0.09]">
      <div className="container-page flex items-center gap-3 py-2.5 pr-10 text-[13px]">
        <Megaphone className="size-4 shrink-0 text-primary" aria-hidden="true" />
        <p className="flex-1 text-primary-soft">
          {announcement.message}
          {announcement.href ? (
            <Link
              href={announcement.href}
              className="ml-2 font-semibold underline decoration-primary/50 underline-offset-2 hover:text-foreground"
            >
              {announcement.linkLabel ?? "Learn more"}
            </Link>
          ) : null}
        </p>
        <button
          type="button"
          onClick={dismiss}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-primary-soft/70 transition hover:bg-surface-2/70 hover:text-foreground"
          aria-label="Dismiss announcement"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
  );
}
