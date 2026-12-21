"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/brand/logo";
import { ButtonLink } from "@/components/ui/button";
import { PUBLIC_NAV } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Navbar({
  authed,
  showSuccessStories,
}: {
  authed: boolean;
  showSuccessStories: boolean;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const reduceMotion = useReducedMotion();

  const links = [
    ...PUBLIC_NAV,
    ...(showSuccessStories ? [{ href: "/success-stories", label: "Success Stories" }] : []),
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll, {});
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-all duration-300",
        scrolled || open
          ? "border-border bg-background/90 shadow-[0_16px_50px_-38px_rgba(74,30,50,0.45)] backdrop-blur-xl"
          : "border-transparent bg-background/70",
      )}
    >
      <nav className="container-page flex h-17 items-center justify-between gap-4" aria-label="Main navigation">
        <Logo size="sm" className="py-2" />

        <div className="hidden items-center gap-1 xl:flex">
          {links.map((link) => {
            const active =
              link.href === "/" ? pathname === "/" : pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3 py-2 text-[13px] font-medium transition-colors",
                  active ? "text-primary-soft" : "text-muted hover:text-foreground",
                )}
              >
                {link.label}
                {active ? (
                  <span className="absolute inset-x-3 -bottom-0.5 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
                ) : null}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-2.5 sm:flex">
          {authed ? (
            <ButtonLink href="/app/discover" size="sm" rightIcon={<span aria-hidden="true">→</span>}>
              Open app
            </ButtonLink>
          ) : (
            <>
              <ButtonLink href="/login" variant="outline" size="sm">
                Login
              </ButtonLink>
              <ButtonLink href="/join" size="sm">
                Join now
              </ButtonLink>
            </>
          )}
        </div>

        <button
          type="button"
          className="grid size-10 place-items-center rounded-full border border-border bg-surface/70 text-foreground sm:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border bg-background/95 backdrop-blur-xl sm:hidden"
          >
            <div className="container-page flex flex-col gap-1 py-5">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-base font-semibold text-foreground transition hover:bg-surface-2"
                >
                  {link.label}
                </Link>
              ))}
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                {authed ? (
                  <ButtonLink href="/app/discover" className="col-span-2" onClick={() => setOpen(false)}>
                    Open app
                  </ButtonLink>
                ) : (
                  <>
                    <ButtonLink href="/login" variant="outline" onClick={() => setOpen(false)}>
                      Login
                    </ButtonLink>
                    <ButtonLink href="/join" onClick={() => setOpen(false)}>
                      Join now
                    </ButtonLink>
                  </>
                )}
              </div>
              <p className="mt-4 text-center text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-2">
                18+ only · Abuja and beyond
              </p>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
