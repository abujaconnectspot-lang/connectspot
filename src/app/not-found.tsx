import { ButtonLink } from "@/components/ui/button";
import { LogoMark } from "@/components/brand/logo";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[80dvh] flex-col items-center justify-center py-20 text-center">
      <LogoMark className="size-16" />
      <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.24em] text-primary">404</p>
      <h1 className="mt-3 font-heading text-3xl font-bold text-white sm:text-4xl">
        This page is not here
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
        The link may be broken, or the page may have moved. Let&apos;s get you back to somewhere
        useful.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <ButtonLink href="/">Back to home</ButtonLink>
        <ButtonLink href="/matches" variant="outline">
          Explore matches
        </ButtonLink>
        <ButtonLink href="/contact" variant="ghost">
          Contact support
        </ButtonLink>
      </div>
    </div>
  );
}
