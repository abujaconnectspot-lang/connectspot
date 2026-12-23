"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowDown, ArrowUp, BadgeCheck, ImagePlus, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { LocationCascade } from "@/components/locations/LocationCascade";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { ABUJA_AREAS, EDUCATION_LEVELS, GENDERS, INTENTS, INTERESTS, MAX_PHOTOS, RELIGIONS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Gender, Photo, Preferences, Profile } from "@/types";

export interface ProfileFormState {
  display_name: string;
  bio: string;
  area: string;
  country: string;
  state: string;
  city: string;
  neighbourhood: string;
  occupation: string;
  religion: string;
  education: string;
  interests: string[];
  intent: string;
  looking_for: Gender[];
  show_online: boolean;
  privacy_visibility: "everyone" | "verified_only" | "hidden";
  incognito: boolean;
}

export function toProfileForm(profile: Profile): ProfileFormState {
  return {
    display_name: profile.display_name ?? "",
    bio: profile.bio ?? "",
    area: profile.area ?? ABUJA_AREAS[0].name,
    country: profile.country ?? "",
    state: profile.state ?? "",
    city: profile.city ?? profile.area ?? "",
    neighbourhood: profile.neighbourhood ?? profile.area ?? "",
    occupation: profile.occupation ?? "",
    religion: profile.religion ?? "",
    education: profile.education ?? "",
    interests: profile.interests ?? [],
    intent: profile.intent ?? "serious",
    looking_for: profile.looking_for ?? [],
    show_online: profile.show_online ?? true,
    privacy_visibility: profile.privacy_visibility ?? "everyone",
    incognito: profile.incognito ?? false,
  };
}

export function ProfileEditor({
  profile,
  photos: initialPhotos,
  preferences,
  incognitoEnabled,
}: {
  profile: Profile;
  photos: Array<Photo & { url: string | null }>;
  preferences: Preferences | null;
  incognitoEnabled: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [form, setForm] = useState<ProfileFormState>(() => toProfileForm(profile));
  const [photos, setPhotos] = useState(initialPhotos);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [busyPhoto, setBusyPhoto] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const approvedCount = photos.filter((photo) => photo.moderation_status === "approved").length;

  function update<K extends keyof ProfileFormState>(key: K, value: ProfileFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function toggleInterest(interest: string) {
    setForm((current) => ({
      ...current,
      interests: current.interests.includes(interest)
        ? current.interests.filter((item) => item !== interest)
        : current.interests.length >= 12
          ? current.interests
          : [...current.interests, interest],
    }));
  }

  function toggleLookingFor(value: Gender) {
    setForm((current) => ({
      ...current,
      looking_for: current.looking_for.includes(value)
        ? current.looking_for.filter((item) => item !== value)
        : [...current.looking_for, value],
    }));
  }

  async function save() {
    setSaving(true);
    const payload: Record<string, unknown> = {
      display_name: form.display_name.trim(),
      bio: form.bio.trim(),
      area: form.city || form.area,
      country: form.country,
      state: form.state,
      city: form.city,
      neighbourhood: form.neighbourhood,
      interests: form.interests,
      intent: form.intent,
      looking_for: form.looking_for,
      show_online: form.show_online,
      privacy_visibility: form.privacy_visibility,
      incognito: form.incognito,
    };
    if (form.occupation.trim()) payload.occupation = form.occupation.trim();
    if (form.religion) payload.religion = form.religion;
    if (form.education) payload.education = form.education;

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not save your profile.");
      toast({ title: "Profile saved", variant: "success" });
      router.refresh();
    } catch (error) {
      toast({
        title: "Could not save your profile",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  async function upload(file: File) {
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/profile/photos", { method: "POST", body });
      const result = (await response.json()) as {
        ok: boolean;
        error?: string;
        data?: { id: string; url: string | null; position: number; moderation_status: Photo["moderation_status"] };
      };
      if (!response.ok || !result.ok || !result.data) {
        throw new Error(result.error ?? "Could not upload that photo.");
      }
      setPhotos((current) => [
        ...current,
        {
          id: result.data!.id,
          user_id: profile.id,
          path: "",
          position: result.data!.position,
          moderation_status: result.data!.moderation_status,
          created_at: new Date().toISOString(),
          url: result.data!.url,
        },
      ]);
      toast({
        title: "Photo uploaded",
        description:
          result.data.moderation_status === "approved"
            ? "It is live on your profile."
            : "It will appear once moderation approves it.",
        variant: "success",
      });
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    } catch (error) {
      toast({
        title: "Upload failed",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setUploading(false);
    }
  }

  async function removePhoto(id: string) {
    setBusyPhoto(id);
    try {
      const response = await fetch(`/api/profile/photos?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not remove that photo.");
      setPhotos((current) => current.filter((photo) => photo.id !== id));
      router.refresh();
    } catch (error) {
      toast({
        title: "Could not remove photo",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setBusyPhoto(null);
    }
  }

  async function move(index: number, direction: -1 | 1) {
    const next = [...photos];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setPhotos(next);
    try {
      const response = await fetch("/api/profile/photos", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: next.map((photo) => photo.id) }),
      });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not reorder photos.");
    } catch (error) {
      toast({
        title: "Could not reorder photos",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <div className="space-y-4">
        <Card>
          <CardHeader className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-base font-bold text-white">Verification</h2>
              <Badge variant={profile.verified_selfie ? "success" : "warning"}>
                {profile.verified_selfie ? "Verified" : "Not verified"}
              </Badge>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-2">
              Get a blue verified badge by taking a live selfie that matches your profile photo.
            </p>
          </CardHeader>
          <CardBody className="p-5 pt-0">
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/app/verification"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-ink transition hover:brightness-110"
              >
                <BadgeCheck className="size-4" aria-hidden="true" />
                {profile.verified_selfie ? "Manage verification" : "Get Verified"}
              </Link>
              {profile.verified_selfie ? (
                <span className="text-xs text-success">Your selfie badge is active.</span>
              ) : (
                <span className="text-xs text-muted-2">Manual review by our team.</span>
              )}
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader className="p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-heading text-base font-bold text-white">Your photos</h2>
              <Badge variant={photos.length >= 2 ? "success" : "warning"}>
                {photos.length}/{MAX_PHOTOS}
              </Badge>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-muted-2">
              The first approved photo is your main picture. Every photo is reviewed before it goes live.
            </p>
          </CardHeader>
          <CardBody className="space-y-3 p-5 pt-0">
            <div className="grid grid-cols-2 gap-2.5">
              {photos.map((photo, index) => (
                <div
                  key={photo.id}
                  className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-white/10 bg-surface-2"
                >
                  {photo.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={photo.url}
                      alt={`Profile photo ${index + 1}`}
                      className="size-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="grid size-full place-items-center">
                      <Avatar name={form.display_name} id={photo.id} size="lg" />
                    </div>
                  )}
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {index === 0 ? "Main" : index + 1}
                  </span>
                  {photo.moderation_status !== "approved" ? (
                    <span className="absolute inset-x-1.5 bottom-1.5 rounded-lg bg-black/70 px-2 py-1 text-center text-[10px] font-semibold capitalize text-warning">
                      {photo.moderation_status}
                    </span>
                  ) : null}
                  <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
                    <button
                      type="button"
                      aria-label="Move photo earlier"
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                      className="grid size-6 place-items-center rounded-full bg-black/65 text-white disabled:opacity-30"
                    >
                      <ArrowUp className="size-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Move photo later"
                      disabled={index === photos.length - 1}
                      onClick={() => move(index, 1)}
                      className="grid size-6 place-items-center rounded-full bg-black/65 text-white disabled:opacity-30"
                    >
                      <ArrowDown className="size-3" />
                    </button>
                    <button
                      type="button"
                      aria-label="Delete photo"
                      disabled={busyPhoto === photo.id}
                      onClick={() => removePhoto(photo.id)}
                      className="grid size-6 place-items-center rounded-full bg-black/65 text-danger disabled:opacity-30"
                    >
                      {busyPhoto === photo.id ? <Loader2 className="size-3 animate-spin" /> : <Trash2 className="size-3" />}
                    </button>
                  </div>
                </div>
              ))}
              {photos.length < MAX_PHOTOS ? (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  disabled={uploading}
                  className="grid aspect-[3/4] place-items-center rounded-xl border border-dashed border-white/15 bg-white/[0.02] text-muted transition hover:border-primary/50 hover:text-primary-soft disabled:opacity-60"
                >
                  <span className="flex flex-col items-center gap-1.5 text-xs font-semibold">
                    {uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-5" />}
                    Add photo
                  </span>
                </button>
              ) : null}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file);
              }}
            />
            <p className="text-[11px] leading-relaxed text-muted-2">
              JPG, PNG or WebP up to 8MB. We strip location data automatically. At least two approved
              photos are required to appear in discovery.
            </p>
            {approvedCount < 2 ? (
              <p className="rounded-xl border border-warning/25 bg-warning/[0.06] px-3 py-2 text-[11px] leading-relaxed text-warning">
                {approvedCount} approved photo{approvedCount === 1 ? "" : "s"}. Add clear photos of yourself
                to be eligible for discovery.
              </p>
            ) : null}
          </CardBody>
        </Card>

        {preferences ? (
          <Card className="p-5 text-xs leading-relaxed text-muted-2">
            <p className="font-semibold text-white">Discovery preferences</p>
            <p className="mt-1">
              Ages {preferences.age_min}–{preferences.age_max} · within {preferences.distance_km}km
              {preferences.areas.length > 0 ? ` · ${preferences.areas.join(", ")}` : ""}
            </p>
            <p className="mt-2">Change these from the filters on the Discover page.</p>
          </Card>
        ) : null}
      </div>

      <div className="space-y-4">
        <Card>
          <CardHeader className="p-5">
            <h2 className="font-heading text-base font-bold text-white">About you</h2>
            <p className="mt-1 text-xs text-muted-2">Your exact location is never shown — only your neighbourhood.</p>
          </CardHeader>
          <CardBody className="space-y-4 p-5 pt-0">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Display name" htmlFor="profile-name">
                <Input
                  id="profile-name"
                  value={form.display_name}
                  maxLength={40}
                  onChange={(event) => update("display_name", event.target.value)}
                />
              </Field>
              <Field label="Location" htmlFor="profile-location">
                <LocationCascade
                  value={{ country: form.country, state: form.state, city: form.city, neighbourhood: form.neighbourhood }}
                  onChange={(next) => {
                    update("country", next.country);
                    update("state", next.state);
                    update("city", next.city);
                    update("neighbourhood", next.neighbourhood);
                    update("area", next.city || form.area);
                  }}
                />
              </Field>
            </div>

            <Field
              label="Bio"
              htmlFor="profile-bio"
              hint={`${form.bio.length}/600 — at least 40 characters.`}
            >
              <Textarea
                id="profile-bio"
                rows={5}
                maxLength={600}
                value={form.bio}
                onChange={(event) => update("bio", event.target.value)}
                placeholder="What should a potential match know about you?"
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Occupation" htmlFor="profile-occupation" optional>
                <Input
                  id="profile-occupation"
                  value={form.occupation}
                  maxLength={80}
                  onChange={(event) => update("occupation", event.target.value)}
                />
              </Field>
              <Field label="Faith" htmlFor="profile-religion" optional>
                <Select id="profile-religion" value={form.religion} onChange={(event) => update("religion", event.target.value)}>
                  <option value="">Prefer not to say</option>
                  {RELIGIONS.map((religion) => (
                    <option key={religion} value={religion}>
                      {religion}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Education" htmlFor="profile-education" optional>
                <Select id="profile-education" value={form.education} onChange={(event) => update("education", event.target.value)}>
                  <option value="">Prefer not to say</option>
                  {EDUCATION_LEVELS.map((level) => (
                    <option key={level} value={level}>
                      {level}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Looking for" htmlFor="profile-intent">
                <Select id="profile-intent" value={form.intent} onChange={(event) => update("intent", event.target.value)}>
                  {INTENTS.map((intent) => (
                    <option key={intent.value} value={intent.value}>
                      {intent.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <div>
              <p className="text-[13px] font-semibold text-white/90">Show me</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {GENDERS.map((gender) => (
                  <Chip
                    key={gender.value}
                    active={form.looking_for.includes(gender.value)}
                    onClick={() => toggleLookingFor(gender.value)}
                  >
                    {gender.label}
                  </Chip>
                ))}
              </div>
              {form.looking_for.length === 0 ? (
                <p className="mt-1.5 text-xs text-danger">Choose at least one option.</p>
              ) : null}
            </div>

            <div>
              <p className="text-[13px] font-semibold text-white/90">
                Interests <span className="font-normal text-muted-2">({form.interests.length}/12, minimum 3)</span>
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {INTERESTS.map((interest) => (
                  <Chip key={interest} active={form.interests.includes(interest)} onClick={() => toggleInterest(interest)}>
                    {interest}
                  </Chip>
                ))}
              </div>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader className="p-5">
            <h2 className="font-heading text-base font-bold text-white">Privacy</h2>
          </CardHeader>
          <CardBody className="space-y-5 p-5 pt-0">
            <Switch
              id="profile-show-online"
              label="Show when I am online"
              description="Turn this off to hide your online status from other members."
              checked={form.show_online}
              onCheckedChange={(value) => update("show_online", value)}
            />
            <Field label="Profile visibility" htmlFor="profile-visibility" hint="Control who can find you in discovery.">
              <Select
                id="profile-visibility"
                value={form.privacy_visibility}
                onChange={(event) =>
                  update("privacy_visibility", event.target.value as ProfileFormState["privacy_visibility"])
                }
              >
                <option value="everyone">Everyone on the platform</option>
                <option value="verified_only">Verified members only</option>
                <option value="hidden">Hidden (only people I like can see me)</option>
              </Select>
            </Field>
            <Switch
              id="profile-incognito"
              label="Incognito browsing"
              description={
                incognitoEnabled
                  ? "Browse profiles without appearing in their visitors or discovery suggestions."
                  : "Not enabled on this deployment yet."
              }
              disabled={!incognitoEnabled}
              checked={incognitoEnabled ? form.incognito : false}
              onCheckedChange={(value) => update("incognito", value)}
            />
            <div className="flex flex-wrap gap-3 pt-1">
              <Button loading={saving} onClick={save}>
                Save changes
              </Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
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
