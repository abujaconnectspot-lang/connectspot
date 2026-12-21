"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { BadgeCheck, Loader2, ShieldCheck, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { cn, formatDate } from "@/lib/utils";
import type { VerificationRequest, VerificationStatus } from "@/types";

const POSE_PROMPTS = [
  "Hold up three fingers next to your face",
  "Touch your right ear with your left hand",
  "Hold a piece of paper with today's date",
  "Give a thumbs up beside your cheek",
  "Touch your chin with two fingers",
];

const STATUS_VARIANT: Record<VerificationStatus, "warning" | "success" | "danger"> = {
  pending: "warning",
  approved: "success",
  rejected: "danger",
};

export function VerificationForm({
  selfie,
  id,
  history,
}: {
  selfie: VerificationRequest | null;
  id: VerificationRequest | null;
  history: VerificationRequest[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const fileRef = useRef<HTMLInputElement>(null);
  const [type, setType] = useState<"selfie" | "id">(selfie?.status === "approved" ? "id" : "selfie");
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const posePrompt = POSE_PROMPTS[history.length % POSE_PROMPTS.length];

  async function submit() {
    if (!file) {
      toast({ title: "Choose a photo first", variant: "warning" });
      return;
    }
    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("type", type);
      if (type === "selfie") body.append("pose_prompt", posePrompt);
      const response = await fetch("/api/verification", { method: "POST", body });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not submit your verification.");
      toast({
        title: "Verification submitted",
        description: "Our moderation team usually reviews requests within 24 hours.",
        variant: "success",
      });
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      router.refresh();
    } catch (error) {
      toast({
        title: "Could not submit verification",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <CardHeader className="p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-base font-bold text-white">Selfie verification</h2>
            {selfie ? <Badge variant={STATUS_VARIANT[selfie.status]}>{selfie.status}</Badge> : null}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-2">
            Take a clear selfie matching the pose prompt. This proves you are the person in your photos.
          </p>
        </CardHeader>
        <CardBody className="space-y-3 p-5 pt-0">
          <div className="rounded-xl border border-pink-border bg-primary/[0.06] px-3 py-2.5 text-sm text-primary-soft">
            <span className="font-semibold">Pose:</span> {posePrompt}
          </div>
          {selfie?.status === "pending" ? (
            <p className="text-xs text-warning">Your selfie is awaiting review — submitted {formatDate(selfie.created_at)}.</p>
          ) : null}
          {selfie?.status === "approved" ? (
            <p className="flex items-center gap-1.5 text-xs text-success">
              <BadgeCheck className="size-4" aria-hidden="true" /> Selfie verified
            </p>
          ) : null}
          {selfie?.status === "rejected" ? (
            <p className="text-xs leading-relaxed text-danger">
              Your last selfie was not approved{selfie.notes ? `: ${selfie.notes}` : "."} You can try again.
            </p>
          ) : null}
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-base font-bold text-white">ID verification</h2>
            {id ? <Badge variant={STATUS_VARIANT[id.status]}>{id.status}</Badge> : null}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-2">
            Optional but unlocks the strongest badge. Upload a government-issued ID. It is stored privately and
            only visible to moderators.
          </p>
        </CardHeader>
        <CardBody className="space-y-3 p-5 pt-0">
          {id?.status === "pending" ? (
            <p className="text-xs text-warning">Your ID is awaiting review — submitted {formatDate(id.created_at)}.</p>
          ) : null}
          {id?.status === "approved" ? (
            <p className="flex items-center gap-1.5 text-xs text-success">
              <ShieldCheck className="size-4" aria-hidden="true" /> ID verified
            </p>
          ) : null}
          {id?.status === "rejected" ? (
            <p className="text-xs leading-relaxed text-danger">
              Your last ID was not approved{id.notes ? `: ${id.notes}` : "."} You can try again.
            </p>
          ) : null}
        </CardBody>
      </Card>

      <Card className="lg:col-span-2">
        <CardHeader className="p-5">
          <h2 className="font-heading text-base font-bold text-white">Submit a verification photo</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-2">
            JPG, PNG or WebP up to 8MB. We strip location data automatically. Files are stored in a private bucket.
          </p>
        </CardHeader>
        <CardBody className="space-y-4 p-5 pt-0">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Verification type" htmlFor="verification-type">
              <Select
                id="verification-type"
                value={type}
                onChange={(event) => setType(event.target.value as "selfie" | "id")}
              >
                <option value="selfie">Selfie (pose prompt)</option>
                <option value="id">Government-issued ID</option>
              </Select>
            </Field>
            <Field label="Photo" htmlFor="verification-file">
              <input
                ref={fileRef}
                id="verification-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/heic"
                onChange={(event) => setFile(event.target.files?.[0] ?? null)}
                className="block w-full text-sm text-muted file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-primary/15 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-primary-soft hover:file:bg-primary/25"
              />
            </Field>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button loading={uploading} onClick={submit} leftIcon={<Upload className="size-4" />}>
              Submit for review
            </Button>
            {file ? <span className="text-xs text-muted-2">{file.name}</span> : null}
          </div>
        </CardBody>
      </Card>

      {history.length > 0 ? (
        <Card className="lg:col-span-2">
          <CardHeader className="p-5">
            <h2 className="font-heading text-base font-bold text-white">Verification history</h2>
          </CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-white/8">
              {history.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                  <div>
                    <p className="text-sm font-semibold capitalize text-white">
                      {item.type === "id" ? "ID" : "Selfie"} verification
                    </p>
                    <p className="text-[11px] text-muted-2">
                      Submitted {formatDate(item.created_at)}
                      {item.notes ? ` · ${item.notes}` : ""}
                    </p>
                  </div>
                  <Badge variant={STATUS_VARIANT[item.status]}>{item.status}</Badge>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}

export function PhoneVerificationCard({
  phone,
  verified,
}: {
  phone: string | null;
  verified: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [value, setValue] = useState(phone ?? "");
  const [token, setToken] = useState("");
  const [stage, setStage] = useState<"idle" | "code">("idle");
  const [pending, setPending] = useState<"request" | "verify" | null>(null);

  async function requestCode() {
    setPending("request");
    try {
      const response = await fetch("/api/phone/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: value }),
      });
      const result = (await response.json()) as { ok: boolean; error?: string; data?: { hint?: string } };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not send a code.");
      setStage("code");
      toast({
        title: "Code sent",
        description: result.data?.hint ?? "Enter the 6-digit code sent to your phone.",
        variant: "info",
      });
    } catch (error) {
      toast({
        title: "Could not send code",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setPending(null);
    }
  }

  async function verify() {
    setPending("verify");
    try {
      const response = await fetch("/api/phone/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: value, token }),
      });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "That code is invalid or has expired.");
      toast({ title: "Phone verified", variant: "success" });
      setStage("idle");
      setToken("");
      router.refresh();
    } catch (error) {
      toast({
        title: "Could not verify phone",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setPending(null);
    }
  }

  return (
    <Card>
      <CardHeader className="p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-base font-bold text-white">Phone verification</h2>
          <Badge variant={verified ? "success" : "neutral"}>{verified ? "Verified" : "Not verified"}</Badge>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted-2">
          A verified phone number helps us confirm you are a real person and protect your account. Nigerian and
          international numbers (US, UK, Canada, France) are supported.
        </p>
      </CardHeader>
      <CardBody className="space-y-3 p-5 pt-0">
        {verified ? (
          <p className="flex items-center gap-1.5 text-sm text-success">
            <BadgeCheck className="size-4" aria-hidden="true" /> {phone ?? "Your number is verified"}
          </p>
        ) : (
          <>
            <Field
              label="Mobile number"
              htmlFor="phone-number"
              hint="Include country code. Examples: +234 803 123 4567, +1 415 555 2671, +44 7700 900123, +33 6 12 34 56 78."
            >
              <Input
                id="phone-number"
                type="tel"
                inputMode="tel"
                value={value}
                placeholder="+234 803 123 4567"
                onChange={(event) => setValue(event.target.value)}
                autoComplete="tel"
              />
            </Field>
            {stage === "code" ? (
              <Field label="6-digit code" htmlFor="phone-token" hint="The code expires after a few minutes.">
                <Input
                  id="phone-token"
                  inputMode="numeric"
                  maxLength={6}
                  value={token}
                  onChange={(event) => setToken(event.target.value.replace(/\D/g, ""))}
                  autoComplete="one-time-code"
                />
              </Field>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {stage === "idle" ? (
                <Button loading={pending === "request"} onClick={requestCode}>
                  Send code
                </Button>
              ) : (
                <>
                  <Button
                    loading={pending === "verify"}
                    disabled={token.length !== 6}
                    onClick={verify}
                    leftIcon={<ShieldCheck className="size-4" />}
                  >
                    Verify number
                  </Button>
                  <Button variant="ghost" onClick={() => setStage("idle")}>
                    Change number
                  </Button>
                </>
              )}
            </div>
            <p className={cn("text-[11px] leading-relaxed text-muted-2")}>
              SMS delivery requires an SMS provider connected to Supabase Auth. If no code arrives, contact
              support.
            </p>
          </>
        )}
      </CardBody>
    </Card>
  );
}

export function VerificationLoading() {
  return (
    <div className="grid place-items-center py-20 text-muted">
      <Loader2 className="size-6 animate-spin" aria-hidden="true" />
    </div>
  );
}
