"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { LocationCascade } from "@/components/locations/LocationCascade";
import { useToast } from "@/components/ui/toast";
import {
  ABUJA_AREAS,
  EDUCATION_LEVELS,
  GENDERS,
  INTENTS,
  INTERESTS,
  MAX_PHOTOS,
  RELIGIONS,
} from "@/lib/constants";
import { cn, latestAllowedDob } from "@/lib/utils";
import type { Gender, Intent, Preferences } from "@/types";

interface UploadedPhoto {
  id: string;
  url: string | null;
  position: number;
}

const STEPS = ["Basics", "About you", "Bio & interests", "Photos", "Preferences", "Review"];

export function OnboardingWizard({
  initialName,
  initialPreferences,
}: {
  initialName: string;
  initialPreferences: Preferences | null;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [displayName, setDisplayName] = useState(initialName);
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [lookingFor, setLookingFor] = useState<Gender[]>([]);
  const [country, setCountry] = useState("");
  const [state, setState] = useState("");
  const [city, setCity] = useState("");
  const [neighbourhood, setNeighbourhood] = useState("");
  const [intent, setIntent] = useState<Intent | "">("");
  const [religion, setReligion] = useState("");
  const [education, setEducation] = useState("");
  const [occupation, setOccupation] = useState("");
  const [bio, setBio] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [photos, setPhotos] = useState<UploadedPhoto[]>([]);
  const [ageMin, setAgeMin] = useState(initialPreferences?.age_min ?? 24);
  const [ageMax, setAgeMax] = useState(initialPreferences?.age_max ?? 42);
  const [distanceKm, setDistanceKm] = useState(initialPreferences?.distance_km ?? 50);
  const [preferredAreas, setPreferredAreas] = useState<string[]>(initialPreferences?.areas ?? []);
  const [verifiedOnly, setVerifiedOnly] = useState(initialPreferences?.verified_only ?? false);
  const [terms, setTerms] = useState(false);
  const [privacy, setPrivacy] = useState(false);

  function toggle<T>(list: T[], value: T, setter: (next: T[]) => void) {
    setter(list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);
  }

  function validateStep(index: number): string | null {
    if (index === 0) {
      if (displayName.trim().length < 2) return "Add the name you want members to see.";
      if (!dob) return "Add your date of birth.";
      if (new Date(`${dob}T00:00:00Z`).getTime() > new Date(`${latestAllowedDob(18)}T00:00:00Z`).getTime()) {
        return "You must be at least 18 to use Abuja Connect Spot.";
      }
      if (!gender) return "Choose how you identify.";
      if (lookingFor.length === 0) return "Choose who you would like to meet.";
    }
    if (index === 1) {
      if (!city) return "Choose your location.";
      if (!intent) return "Choose what you are looking for.";
    }
    if (index === 2) {
      if (bio.trim().length < 40) return "Write at least 40 characters so people can get a feel for you.";
      if (interests.length < 3) return "Pick at least three interests.";
    }
    if (index === 3 && photos.length < 2) return "Add at least two photos.";
    if (index === 4 && ageMax < ageMin) return "Maximum age must be greater than the minimum.";
    if (index === 5 && (!terms || !privacy)) return "Please accept the Terms and Privacy Policy.";
    return null;
  }

  function next() {
    const message = validateStep(step);
    if (message) {
      setError(message);
      return;
    }
    setError(null);
    setStep((value) => Math.min(value + 1, STEPS.length - 1));
  }

  function back() {
    setError(null);
    setStep((value) => Math.max(value - 1, 0));
  }

  async function handleFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        if (photos.length >= MAX_PHOTOS) break;
        const form = new FormData();
        form.append("file", file);
        const response = await fetch("/api/profile/photos", { method: "POST", body: form });
        const result = (await response.json()) as
          | { ok: true; data: { id: string; url: string | null; position: number } }
          | { ok: false; error: string };
        if (!response.ok || !result.ok) {
          throw new Error(result.ok ? "Upload failed." : result.error);
        }
        setPhotos((current) => [...current, result.data]);
      }
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Could not upload that photo.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  async function removePhoto(id: string) {
    setPhotos((current) => current.filter((photo) => photo.id !== id));
    await fetch(`/api/profile/photos?id=${encodeURIComponent(id)}`, { method: "DELETE" });
  }

  async function submit() {
    const message = validateStep(5);
    if (message) {
      setError(message);
      return;
    }
    setError(null);
    setSaving(true);
    try {
      const response = await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          display_name: displayName,
          dob,
          gender,
          looking_for: lookingFor,
          area: city,
          country,
          state,
          city,
          neighbourhood,
          bio,
          interests,
          intent,
          religion,
          education,
          occupation,
          photo_ids: photos.map((photo) => photo.id),
          preferences: {
            age_min: ageMin,
            age_max: ageMax,
            areas: preferredAreas,
            intents: [],
            religions: [],
            education: [],
            verified_only: verifiedOnly,
            distance_km: distanceKm,
          },
          consent: { terms: true, privacy: true },
        }),
      });
      const result = (await response.json()) as
        | { ok: true; data: unknown }
        | { ok: false; error: string; details?: unknown };
      if (!response.ok || !result.ok) {
        throw new Error(result.ok ? "Could not save." : result.error);
      }
      toast({ title: "Profile complete", description: "Welcome to Abuja Connect Spot.", variant: "success" });
      router.push("/app/billing?welcome=1");
      router.refresh();
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not save your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-6">
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-2">
          <span>
            Step {step + 1} of {STEPS.length}
          </span>
          <span className="text-primary">{STEPS[step]}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/8">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <Card className="p-5 sm:p-7">
        {step === 0 ? (
          <div className="space-y-5">
            <StepHeading title="The basics" body="This is what other members will see first." />
            <Field label="Display name" htmlFor="display_name">
              <Input id="display_name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={40} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Date of birth" htmlFor="dob" hint="You must be 18 or older.">
                <Input id="dob" type="date" value={dob} max={latestAllowedDob(18)} onChange={(e) => setDob(e.target.value)} />
              </Field>
              <Field label="I am a" htmlFor="gender">
                <Select id="gender" value={gender} onChange={(e) => setGender(e.target.value as Gender)}>
                  <option value="">Select</option>
                  {GENDERS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <div>
              <p className="text-[13px] font-semibold text-white/90">I would like to meet</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {GENDERS.map((option) => (
                  <Chip
                    key={option.value}
                    active={lookingFor.includes(option.value)}
                    onClick={() => toggle(lookingFor, option.value, setLookingFor)}
                  >
                    {option.label}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {step === 1 ? (
          <div className="space-y-5">
            <StepHeading title="About you" body="Your location and intention help us rank better matches." />
            <Field label="Location" htmlFor="location" hint="Only your neighbourhood is ever shown — never your exact location.">
              <LocationCascade
                value={{ country, state, city, neighbourhood }}
                onChange={(next) => {
                  setCountry(next.country);
                  setState(next.state);
                  setCity(next.city);
                  setNeighbourhood(next.neighbourhood);
                }}
              />
            </Field>
            <Field label="What are you looking for?" htmlFor="intent">
              <Select id="intent" value={intent} onChange={(e) => setIntent(e.target.value as Intent)}>
                <option value="">Select</option>
                {INTENTS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </Select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Religion" htmlFor="religion" optional>
                <Select id="religion" value={religion} onChange={(e) => setReligion(e.target.value)}>
                  <option value="">Prefer not to say</option>
                  {RELIGIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Education" htmlFor="education" optional>
                <Select id="education" value={education} onChange={(e) => setEducation(e.target.value)}>
                  <option value="">Prefer not to say</option>
                  {EDUCATION_LEVELS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>
            <Field label="Occupation" htmlFor="occupation" optional>
              <Input id="occupation" value={occupation} onChange={(e) => setOccupation(e.target.value)} maxLength={80} placeholder="e.g. Product designer" />
            </Field>
          </div>
        ) : null}

        {step === 2 ? (
          <div className="space-y-5">
            <StepHeading title="Your story" body="A real bio and shared interests lead to better conversations." />
            <Field label="Bio" htmlFor="bio" hint={`${bio.length}/600 · at least 40 characters`}>
              <Textarea id="bio" rows={5} value={bio} maxLength={600} onChange={(e) => setBio(e.target.value)} placeholder="What should a match know about you? What do you enjoy doing for fun?" />
            </Field>
            <div>
              <p className="text-[13px] font-semibold text-white/90">Interests <span className="font-normal text-muted-2">(pick 3–12)</span></p>
              <div className="mt-2 flex flex-wrap gap-2">
                {INTERESTS.map((interest) => (
                  <Chip
                    key={interest}
                    active={interests.includes(interest)}
                    onClick={() => toggle(interests, interest, setInterests)}
                  >
                    {interest}
                  </Chip>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {step === 3 ? (
          <div className="space-y-5">
            <StepHeading title="Add photos" body={`Add ${2}–${MAX_PHOTOS} clear photos of yourself. They are stored privately and shown only to members.`} />
            <div className="grid grid-cols-3 gap-3">
              {photos.map((photo) => (
                <div key={photo.id} className="group relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-black/30">
                  {photo.url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo.url} alt="Your uploaded photo" className="size-full object-cover" />
                  ) : (
                    <div className="grid size-full place-items-center text-xs text-muted-2">Pending</div>
                  )}
                  <button
                    type="button"
                    onClick={() => removePhoto(photo.id)}
                    aria-label="Remove photo"
                    className="absolute right-1.5 top-1.5 grid size-7 place-items-center rounded-full bg-black/70 text-white transition hover:bg-danger"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              ))}
              {photos.length < MAX_PHOTOS ? (
                <button
                  type="button"
                  onClick={() => fileInput.current?.click()}
                  disabled={uploading}
                  className="grid aspect-square place-items-center rounded-2xl border border-dashed border-white/20 bg-white/[0.02] text-muted transition hover:border-primary/50 hover:text-primary disabled:opacity-50"
                >
                  {uploading ? <Loader2 className="size-5 animate-spin" /> : <ImagePlus className="size-6" />}
                </button>
              ) : null}
            </div>
            <input
              ref={fileInput}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
              multiple
              className="sr-only"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <p className="text-xs leading-relaxed text-muted-2">
              Photos are re-encoded to strip location data and screened by our team before appearing
              in discovery. First photo becomes your main photo.
            </p>
          </div>
        ) : null}

        {step === 4 ? (
          <div className="space-y-5">
            <StepHeading title="Your preferences" body="Fine-tune who appears in your discovery. You can change this any time." />
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Minimum age" htmlFor="age_min">
                <Input id="age_min" type="number" min={18} max={99} value={ageMin} onChange={(e) => setAgeMin(Number(e.target.value))} />
              </Field>
              <Field label="Maximum age" htmlFor="age_max">
                <Input id="age_max" type="number" min={18} max={99} value={ageMax} onChange={(e) => setAgeMax(Number(e.target.value))} />
              </Field>
            </div>
            <Field label="Maximum distance" htmlFor="distance" hint={`${distanceKm} km from your location`}>
              <input
                id="distance"
                type="range"
                min={5}
                max={150}
                step={5}
                value={distanceKm}
                onChange={(e) => setDistanceKm(Number(e.target.value))}
                className="h-2 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-[#FF5C9E]"
              />
            </Field>
            <div>
              <p className="text-[13px] font-semibold text-white/90">Preferred areas <span className="font-normal text-muted-2">(leave blank for all areas)</span></p>
              <div className="mt-2 flex flex-wrap gap-2">
                {ABUJA_AREAS.map((option) => (
                  <Chip
                    key={option.name}
                    active={preferredAreas.includes(option.name)}
                    onClick={() => toggle(preferredAreas, option.name, setPreferredAreas)}
                  >
                    {option.name}
                  </Chip>
                ))}
              </div>
            </div>
            <label className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-sm text-muted">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="mt-0.5 size-4 accent-[#FF5C9E]"
              />
              <span>
                <span className="font-semibold text-white">Show verified members only</span>
                <span className="mt-0.5 block text-xs text-muted-2">
                  This hides members who have not completed selfie verification.
                </span>
              </span>
            </label>
          </div>
        ) : null}

        {step === 5 ? (
          <div className="space-y-5">
            <StepHeading title="Review & finish" body="Check the details below, then accept the terms to publish your profile." />
            <dl className="grid gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-sm sm:grid-cols-2">
              <Summary label="Name" value={displayName} />
              <Summary label="Location" value={neighbourhood || city} />
              <Summary label="Looking for" value={INTENTS.find((item) => item.value === intent)?.short ?? intent} />
              <Summary label="Photos" value={`${photos.length} uploaded`} />
              <Summary label="Age range" value={`${ageMin}–${ageMax}`} />
              <Summary label="Interests" value={`${interests.length} selected`} />
            </dl>
            <div className="space-y-3">
              <Checkbox
                id="terms"
                checked={terms}
                onChange={(e) => setTerms(e.target.checked)}
                label={
                  <>
                    I agree to the{" "}
                    <a href="/terms" className="text-primary-soft underline underline-offset-2">Terms of Service</a>{" "}
                    and confirm I am 18 or older.
                  </>
                }
              />
              <Checkbox
                id="privacy"
                checked={privacy}
                onChange={(e) => setPrivacy(e.target.checked)}
                label={
                  <>
                    I have read the{" "}
                    <a href="/privacy" className="text-primary-soft underline underline-offset-2">Privacy Policy</a>{" "}
                    and understand how my data is used.
                  </>
                }
              />
            </div>
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="mt-5 rounded-xl border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        ) : null}

        <div className="mt-7 flex items-center justify-between gap-3">
          <Button type="button" variant="ghost" onClick={back} disabled={step === 0} leftIcon={<ArrowLeft className="size-4" />}>
            Back
          </Button>
          {step < STEPS.length - 1 ? (
            <Button type="button" onClick={next} rightIcon={<ArrowRight className="size-4" />} disabled={uploading}>
              Continue
            </Button>
          ) : (
            <Button type="button" onClick={submit} loading={saving} rightIcon={<Check className="size-4" />}>
              Publish profile
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}

function StepHeading({ title, body }: { title: string; body: string }) {
  return (
    <div>
      <h2 className="font-heading text-xl font-bold text-white">{title}</h2>
      <p className="mt-1 text-sm leading-relaxed text-muted">{body}</p>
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

function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[11px] font-semibold uppercase tracking-wider text-muted-2">{label}</dt>
      <dd className="mt-0.5 text-white">{value || "—"}</dd>
    </div>
  );
}
