"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Bookmark,
  Compass,
  Heart,
  MapPin,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Badge, VerifiedBadge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox, Field, Input, Select } from "@/components/ui/form";
import { EmptyState } from "@/components/ui/feedback";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import { ReportButton } from "@/components/app/report-button";
import { INTENTS } from "@/lib/constants";
import { ALL_AREAS } from "@/lib/locations";
import { cn } from "@/lib/utils";
import type { DiscoverCandidate } from "@/types";

export interface DiscoverFilterState {
  ageMin: number;
  ageMax: number;
  areas: string[];
  intents: string[];
  verifiedOnly: boolean;
  onlineNow: boolean;
  distanceKm: number;
  query: string;
  country?: string;
  state?: string;
  city?: string;
  neighbourhood?: string;
}

export function DiscoverBoard({
  candidates,
  filters,
}: {
  candidates: DiscoverCandidate[];
  filters: DiscoverFilterState;
}) {
  const [items, setItems] = useState(candidates);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const { toast } = useToast();

  async function act(
    candidate: DiscoverCandidate,
    kind: "like" | "super_like" | "pass" | "save",
  ) {
    setBusyId(candidate.id);
    try {
      const endpoint = kind === "pass" ? "/api/passes" : kind === "save" ? "/api/saved" : "/api/likes";
      const body =
        kind === "like" || kind === "super_like"
          ? { target_user_id: candidate.id, type: kind }
          : { target_user_id: candidate.id };
      const response = await fetch(endpoint, {
        method: kind === "save" && candidate.is_saved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const result = (await response.json()) as {
        ok: boolean;
        error?: string;
        data?: { matched?: boolean; saved?: boolean };
      };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Action failed.");

      if (kind === "save") {
        const saved = result.data?.saved ?? !candidate.is_saved;
        setItems((current) =>
          current.map((item) => (item.id === candidate.id ? { ...item, is_saved: saved } : item)),
        );
        toast({ title: saved ? "Saved" : "Removed from saved", variant: "info" });
      } else {
        setItems((current) => current.filter((item) => item.id !== candidate.id));
        if (result.data?.matched) {
          toast({
            title: "It's a match!",
            description: `You and ${candidate.display_name ?? "them"} liked each other.`,
            variant: "success",
          });
        } else if (kind !== "pass") {
          toast({ title: kind === "super_like" ? "Super like sent" : "Like sent", variant: "success" });
        }
      }
    } catch (error) {
      toast({ title: "Could not complete that", description: error instanceof Error ? error.message : undefined, variant: "error" });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-heading text-2xl font-bold text-white">Discover Abuja</h1>
          <p className="mt-1 text-sm text-muted">
            {items.length > 0
              ? `${items.length} ${items.length === 1 ? "person" : "people"} to explore`
              : "You have seen everyone for now"}
          </p>
        </div>
        <Button
          variant="surface"
          size="sm"
          leftIcon={<SlidersHorizontal className="size-4" />}
          onClick={() => setFilterOpen(true)}
        >
          Filters
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Compass className="size-6" />}
          title="You're all caught up"
          description="We have shown you everyone matching your filters. Widen your preferences, check back later, or browse your likes."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button variant="outline" onClick={() => setFilterOpen(true)}>
                Adjust filters
              </Button>
              <ButtonLink href="/app/likes">See who liked you</ButtonLink>
            </div>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((candidate) => (
            <ProfileCard
              key={candidate.id}
              candidate={candidate}
              busy={busyId === candidate.id}
              onAct={act}
            />
          ))}
        </div>
      )}

      <FilterModal
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        initial={filters}
      />
    </div>
  );
}

function ProfileCard({
  candidate,
  busy,
  onAct,
}: {
  candidate: DiscoverCandidate;
  busy: boolean;
  onAct: (candidate: DiscoverCandidate, kind: "like" | "super_like" | "pass" | "save") => void;
}) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const photos = candidate.photo_urls ?? [];
  const currentPhoto = photos[photoIndex] ?? candidate.primary_photo_url ?? null;

  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-[4/5] bg-gradient-to-br from-[#3a203f] to-[#17101d]">
        {currentPhoto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={currentPhoto}
            alt={candidate.display_name ?? "Member photo"}
            className="size-full object-cover"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="grid size-full place-items-center">
            <Avatar name={candidate.display_name} id={candidate.id} size="xl" />
          </div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
          <div className="flex flex-wrap gap-1.5">
            {candidate.liked_you ? (
              <Badge variant="soft">
                <Heart className="size-3" aria-hidden="true" /> Likes you
              </Badge>
            ) : null}
            {candidate.verified_selfie || candidate.verified_id ? <VerifiedBadge /> : null}
          </div>
          <button
            type="button"
            onClick={() => onAct(candidate, "save")}
            aria-label={candidate.is_saved ? "Remove from saved" : "Save profile"}
            aria-pressed={candidate.is_saved}
            className={cn(
              "grid size-9 place-items-center rounded-full border border-white/15 bg-black/40 backdrop-blur transition",
              candidate.is_saved ? "text-primary" : "text-white hover:text-primary",
            )}
          >
            <Bookmark className={cn("size-4", candidate.is_saved && "fill-current")} />
          </button>
        </div>

        {photos.length > 1 ? (
          <div className="absolute inset-x-0 top-14 flex justify-center gap-1.5 px-4">
            {photos.map((_, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Show photo ${index + 1}`}
                onClick={() => setPhotoIndex(index)}
                className={cn(
                  "h-1 flex-1 rounded-full transition-opacity",
                  index === photoIndex ? "bg-white" : "bg-white/35 hover:bg-white/60",
                )}
              />
            ))}
          </div>
        ) : null}

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-4 pt-16">
          <div className="flex items-center gap-2">
            <h2 className="font-heading text-xl font-bold text-white">
              {candidate.display_name ?? "Member"}
              {candidate.age ? <span className="font-normal text-white/80">, {candidate.age}</span> : null}
            </h2>
            {candidate.verified_selfie || candidate.verified_id ? <VerifiedBadge idVerified={candidate.verified_id && !candidate.verified_selfie} /> : null}
            {candidate.liked_you ? <Sparkles className="size-4 text-primary" aria-hidden="true" /> : null}
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-white/85">
            {candidate.area ? (
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" aria-hidden="true" /> {candidate.area}
              </span>
            ) : null}
            {candidate.distance_band ? <span>{candidate.distance_band}</span> : null}
            {candidate.intent ? (
              <span>{INTENTS.find((item) => item.value === candidate.intent)?.short}</span>
            ) : null}
          </p>
        </div>
      </div>

      <div className="p-4">
        {candidate.bio ? (
          <p className="line-clamp-3 text-sm leading-relaxed text-muted">{candidate.bio}</p>
        ) : (
          <p className="text-sm italic text-muted-2">No bio yet.</p>
        )}

        {candidate.shared_interests && candidate.shared_interests.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {candidate.shared_interests.slice(0, 3).map((interest) => (
              <Badge key={interest} variant="soft">
                {interest}
              </Badge>
            ))}
          </div>
        ) : null}

        <div className="mt-4 flex items-center gap-2">
          <Button
            variant="surface"
            size="icon"
            aria-label="Pass"
            disabled={busy}
            onClick={() => onAct(candidate, "pass")}
            className="text-muted hover:text-danger"
          >
            <X className="size-5" />
          </Button>
          <Button
            variant="primary"
            className="flex-1"
            disabled={busy}
            leftIcon={<Heart className="size-4" />}
            onClick={() => onAct(candidate, "like")}
          >
            Like
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Super like"
            disabled={busy}
            onClick={() => onAct(candidate, "super_like")}
          >
            <Star className="size-4" />
          </Button>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs">
          <Link href={`/app/people/${candidate.id}`} className="font-semibold text-primary-soft hover:text-primary">
            View full profile
          </Link>
          <ReportButton targetUserId={candidate.id} className="inline-flex items-center gap-1 text-[11px] font-medium text-muted-2 hover:text-danger" />
        </div>
      </div>
    </Card>
  );
}

function FilterModal({
  open,
  onClose,
  initial,
}: {
  open: boolean;
  onClose: () => void;
  initial: DiscoverFilterState;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [state, setState] = useState(initial);

  function apply() {
    const params = new URLSearchParams(searchParams.toString());
    params.set("ageMin", String(state.ageMin));
    params.set("ageMax", String(state.ageMax));
    params.set("distance", String(state.distanceKm));
    params.set("verified", state.verifiedOnly ? "1" : "0");
    params.set("online", state.onlineNow ? "1" : "0");
    if (state.query.trim()) params.set("q", state.query.trim());
    else params.delete("q");
    if (state.areas.length) params.set("areas", state.areas.join(","));
    else params.delete("areas");
    if (state.intents.length) params.set("intents", state.intents.join(","));
    else params.delete("intents");
    onClose();
    router.push(`/app/discover?${params.toString()}`);
  }

  function reset() {
    const params = new URLSearchParams();
    onClose();
    router.push(`/app/discover${params.toString() ? `?${params}` : ""}`);
  }

  function toggleArea(name: string) {
    setState((current) => ({
      ...current,
      areas: current.areas.includes(name)
        ? current.areas.filter((item) => item !== name)
        : [...current.areas, name],
    }));
  }

  function toggleIntent(value: string) {
    setState((current) => ({
      ...current,
      intents: current.intents.includes(value)
        ? current.intents.filter((item) => item !== value)
        : [...current.intents, value],
    }));
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Discovery filters"
      description="Narrow down who you see. We only show members who match every filter."
      footer={
        <>
          <Button variant="ghost" onClick={reset}>
            Reset
          </Button>
          <Button onClick={apply}>Apply filters</Button>
        </>
      }
    >
      <div className="space-y-5">
        <Field label="Search by name" htmlFor="filter-query" optional>
          <Input
            id="filter-query"
            value={state.query}
            maxLength={80}
            onChange={(e) => setState((current) => ({ ...current, query: e.target.value }))}
            placeholder="First name"
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Age min" htmlFor="filter-age-min">
            <Input
              id="filter-age-min"
              type="number"
              min={18}
              max={99}
              value={state.ageMin}
              onChange={(e) => setState((current) => ({ ...current, ageMin: Number(e.target.value) }))}
            />
          </Field>
          <Field label="Age max" htmlFor="filter-age-max">
            <Input
              id="filter-age-max"
              type="number"
              min={18}
              max={99}
              value={state.ageMax}
              onChange={(e) => setState((current) => ({ ...current, ageMax: Number(e.target.value) }))}
            />
          </Field>
        </div>
        <Field label="Maximum distance" htmlFor="filter-distance" hint={`${state.distanceKm} km`}>
          <input
            id="filter-distance"
            type="range"
            min={5}
            max={150}
            step={5}
            value={state.distanceKm}
            onChange={(e) => setState((current) => ({ ...current, distanceKm: Number(e.target.value) }))}
            className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#FF5C9E]"
          />
        </Field>
        <div>
          <p className="text-[13px] font-semibold text-white/90">Intention</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {INTENTS.map((intent) => (
              <FilterChip
                key={intent.value}
                active={state.intents.includes(intent.value)}
                onClick={() => toggleIntent(intent.value)}
              >
                {intent.short}
              </FilterChip>
            ))}
          </div>
        </div>
        <div>
          <p className="text-[13px] font-semibold text-white/90">Neighbourhood</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {ALL_AREAS.map((area) => (
              <FilterChip key={area.name} active={state.areas.includes(area.name)} onClick={() => toggleArea(area.name)}>
                {area.name}
              </FilterChip>
            ))}
          </div>
        </div>
        <div className="space-y-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
          <Checkbox
            id="filter-verified"
            checked={state.verifiedOnly}
            onChange={(e) => setState((current) => ({ ...current, verifiedOnly: e.target.checked }))}
            label="Verified members only"
          />
          <Checkbox
            id="filter-online"
            checked={state.onlineNow}
            onChange={(e) => setState((current) => ({ ...current, onlineNow: e.target.checked }))}
            label="Online in the last 15 minutes"
          />
        </div>
      </div>
    </Modal>
  );
}

function FilterChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors",
        active
          ? "border-primary bg-primary/15 text-primary-soft"
          : "border-white/12 bg-white/[0.02] text-muted hover:border-white/25 hover:text-white",
      )}
    >
      {children}
    </button>
  );
}
