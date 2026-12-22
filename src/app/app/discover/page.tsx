import type { Metadata } from "next";
import { requireVerified } from "@/lib/auth/session";
import { getDiscoverCandidates, getMyPreferences } from "@/lib/data/app";
import { DiscoverBoard, type DiscoverFilterState } from "@/components/app/discover";
import type { DiscoverFilters } from "@/types";

export const metadata: Metadata = {
  title: "Discover",
};

export const dynamic = "force-dynamic";

function single(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function list(value: string | string[] | undefined) {
  const raw = single(value);
  return raw ? raw.split(",").map((item) => item.trim()).filter(Boolean) : [];
}

export default async function DiscoverPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const state = await requireVerified("/app/discover");
  if (!state.user) return null;

  try {
    const params = await searchParams;
    const preferences = await getMyPreferences(state.user.id).catch((error) => {
      console.error("[discover] failed to load preferences", { userId: state.user?.id, error });
      return null;
    });

    const ageMin = Number(single(params.ageMin) ?? preferences?.age_min ?? 21) || 21;
    const ageMax = Number(single(params.ageMax) ?? preferences?.age_max ?? 45) || 45;
    const distanceKm = Number(single(params.distance) ?? preferences?.distance_km ?? 50) || 50;

    const filters: DiscoverFilterState = {
      ageMin,
      ageMax,
      areas: list(params.areas).length > 0 ? list(params.areas) : preferences?.areas ?? [],
      intents: list(params.intents).length > 0 ? list(params.intents) : preferences?.intents ?? [],
      verifiedOnly: single(params.verified) === "1" || Boolean(preferences?.verified_only),
      onlineNow: single(params.online) === "1",
      distanceKm,
      query: single(params.q) ?? "",
    };

    const rpcFilters: DiscoverFilters = {
      ageMin: filters.ageMin,
      ageMax: filters.ageMax,
      areas: filters.areas,
      intents: filters.intents,
      verifiedOnly: filters.verifiedOnly,
      onlineNow: filters.onlineNow,
      distanceKm: filters.distanceKm,
      query: filters.query,
    };

    const candidates = await getDiscoverCandidates(rpcFilters, 30, 0).catch((error) => {
      console.error("[discover] failed to load candidates", { userId: state.user?.id, error });
      return [];
    });

    return <DiscoverBoard candidates={candidates} filters={filters} />;
  } catch (error) {
    // Re-throw Next.js redirects/not-found so framework routing still works.
    if (error && typeof error === "object" && "digest" in error) {
      const digest = String((error as { digest?: unknown }).digest ?? "");
      if (digest.startsWith("NEXT_REDIRECT") || digest.startsWith("NEXT_NOT_FOUND")) throw error;
    }
    console.error("[discover] render failed", { userId: state.user.id, error });
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold text-foreground">Discover is having trouble loading</h1>
        <p className="mt-3 text-sm text-muted">Please refresh the page. If this keeps happening, contact support.</p>
      </div>
    );
  }
}
