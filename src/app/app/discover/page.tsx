import type { Metadata } from "next";
import { requireSubscriber } from "@/lib/auth/session";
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
  const state = await requireSubscriber("/app/discover");
  if (!state.user) return null;

  const params = await searchParams;
  const preferences = await getMyPreferences(state.user.id);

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

  const candidates = await getDiscoverCandidates(rpcFilters, 30, 0);

  return <DiscoverBoard candidates={candidates} filters={filters} />;
}
