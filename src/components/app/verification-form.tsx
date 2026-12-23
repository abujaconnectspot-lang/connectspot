"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BadgeCheck, Camera, Loader2, RefreshCcw, ShieldCheck, Upload, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Checkbox, Field, Input } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";
import { cn, formatDate } from "@/lib/utils";
import type { VerificationRequest, VerificationStatus } from "@/types";

const POSE_PROMPTS = [
  "Hold up three fingers next to your face",
  "Touch your right ear with your left hand",
  "Hold a piece of paper with today's date written on it",
  "Give a thumbs up beside your cheek",
  "Touch your chin with two fingers",
  "Smile and tilt your head slightly to the left",
];

function statusLabel(status: VerificationStatus | "not_verified") {
  if (status === "pending") return "Pending review";
  if (status === "approved") return "Verified";
  if (status === "rejected") return "Rejected";
  if (status === "revoked") return "Revoked";
  return "Not verified";
}

function statusVariant(status: VerificationStatus | "not_verified"): "warning" | "success" | "danger" | "neutral" {
  if (status === "pending") return "warning";
  if (status === "approved") return "success";
  if (status === "rejected" || status === "revoked") return "danger";
  return "neutral";
}

function pickPose() {
  return POSE_PROMPTS[Math.floor(Math.random() * POSE_PROMPTS.length)];
}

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
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [posePrompt, setPosePrompt] = useState<string>(() => pickPose());
  const [consent, setConsent] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedDataUrl, setCapturedDataUrl] = useState<string | null>(null);
  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [startingCamera, setStartingCamera] = useState(false);
  const idFileRef = useRef<HTMLInputElement>(null);
  const [idFile, setIdFile] = useState<File | null>(null);
  const [idUploading, setIdUploading] = useState(false);

  const selfieStatus: VerificationStatus | "not_verified" = selfie?.status ?? "not_verified";
  const canSubmitSelfie = selfieStatus !== "pending";

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraReady(false);
  }

  useEffect(() => {
    return () => { streamRef.current?.getTracks().forEach((t) => t.stop()); };
  }, []);

  async function startCamera() {
    setCameraError(null);
    if (!consent) { setCameraError("Please confirm consent before enabling the camera."); return; }
    if (!navigator.mediaDevices?.getUserMedia) { setCameraError("Camera access is not supported in this browser. Please use a modern browser with a camera."); return; }
    setStartingCamera(true);
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 1280 } }, audio: false });
      streamRef.current = stream;
      if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
      setCameraReady(true);
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") setCameraError("Camera permission was denied. Please allow camera access in your browser settings and try again.");
      else if (name === "NotFoundError" || name === "DevicesNotFoundError") setCameraError("No camera was found on this device.");
      else setCameraError("Could not start the camera. Please check permissions and try again.");
    } finally { setStartingCamera(false); }
  }

  function capture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 1280;
    canvas.width = width; canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, width, height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    setCapturedDataUrl(dataUrl);
    canvas.toBlob((blob) => { if (blob) setCapturedBlob(blob); }, "image/jpeg", 0.92);
    stopCamera();
  }

  function retake() { setCapturedDataUrl(null); setCapturedBlob(null); void startCamera(); }

  async function submitSelfie() {
    if (!capturedBlob) { toast({ title: "Capture a selfie first", description: "Use your camera to take a live selfie matching the pose.", variant: "warning" }); return; }
    if (!consent) { toast({ title: "Consent required", description: "Please confirm consent before submitting your selfie.", variant: "warning" }); return; }
    setSubmitting(true);
    try {
      const body = new FormData();
      body.append("file", capturedBlob, "selfie-verification.jpg");
      body.append("type", "selfie");
      body.append("pose_prompt", posePrompt);
      body.append("consent", "true");
      const response = await fetch("/api/verification", { method: "POST", body });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not submit your verification.");
      toast({ title: "Selfie submitted for review", description: "Our moderation team will review it manually. You'll be notified when there's a decision.", variant: "success" });
      setCapturedBlob(null); setCapturedDataUrl(null); setConsent(false); setPosePrompt(pickPose()); router.refresh();
    } catch (error) {
      toast({ title: "Could not submit verification", description: error instanceof Error ? error.message : undefined, variant: "error" });
    } finally { setSubmitting(false); }
  }

  async function submitId() {
    if (!idFile) { toast({ title: "Choose an ID photo first", variant: "warning" }); return; }
    setIdUploading(true);
    try {
      const body = new FormData();
      body.append("file", idFile); body.append("type", "id"); body.append("consent", "true");
      const response = await fetch("/api/verification", { method: "POST", body });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not submit your ID.");
      toast({ title: "ID submitted", description: "We'll review it privately.", variant: "success" });
      setIdFile(null); if (idFileRef.current) idFileRef.current.value = ""; router.refresh();
    } catch (error) { toast({ title: "Could not submit ID", description: error instanceof Error ? error.message : undefined, variant: "error" }); }
    finally { setIdUploading(false); }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="lg:col-span-2">
        <CardHeader className="p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-base font-bold text-white">Selfie verification</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted-2">Take a live selfie matching the pose prompt. Gallery uploads are not allowed. Your selfie is stored privately and only reviewed by authorised moderators.</p>
            </div>
            <Badge variant={statusVariant(selfieStatus)}>{statusLabel(selfieStatus)}</Badge>
          </div>
        </CardHeader>
        <CardBody className="space-y-4 p-5 pt-0">
          <div className="rounded-xl border border-pink-border bg-primary/[0.06] px-3 py-2.5 text-sm text-primary-soft">
            <span className="font-semibold">Pose to copy:</span> {posePrompt}
            <button type="button" onClick={() => setPosePrompt(pickPose())} className="ml-2 text-xs font-semibold underline underline-offset-2 hover:text-primary">Change pose</button>
          </div>
          {selfie?.status === "pending" ? <p className="text-xs text-warning">Your selfie is awaiting manual review — submitted {formatDate(selfie.created_at)}.</p> : null}
          {selfie?.status === "approved" ? <p className="flex items-center gap-1.5 text-xs text-success"><BadgeCheck className="size-4" aria-hidden="true" /> Selfie verified. Your blue badge is visible on your profile.</p> : null}
          {selfie?.status === "rejected" ? <p className="text-xs leading-relaxed text-danger">Your last selfie was not approved{selfie.rejection_reason ? ": " + selfie.rejection_reason : selfie.notes ? ": " + selfie.notes : "."} You can submit a new selfie below.</p> : null}
          {selfie?.status === "revoked" ? <p className="text-xs leading-relaxed text-danger">Your verification badge was removed{selfie.rejection_reason ? ": " + selfie.rejection_reason : selfie.notes ? ": " + selfie.notes : "."} You can submit a new selfie for review.</p> : null}
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <Checkbox id="selfie-consent" checked={consent} onChange={(e) => setConsent(e.target.checked)} label="I consent to capturing a live selfie for identity verification. I understand it will be stored privately, reviewed by authorised moderators, and kept under the selfie retention policy." />
          </div>
          {!canSubmitSelfie ? (
            <div className="rounded-xl border border-white/10 bg-surface/40 p-4 text-sm text-muted">You already have a selfie verification request pending review. You can submit a new one after it has been reviewed.</div>
          ) : (
            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
              <div className="space-y-3">
                <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black/40">
                  <div className="aspect-[4/5] sm:aspect-video">
                    {capturedDataUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={capturedDataUrl} alt="Captured selfie preview" className="size-full object-contain" />
                    ) : (
                      <video ref={videoRef} autoPlay playsInline muted className={cn("size-full object-cover", !cameraReady && "hidden")} />
                    )}
                    {!capturedDataUrl && !cameraReady ? (
                      <div className="grid size-full place-items-center p-6 text-center"><div><Camera className="mx-auto size-10 text-muted-2" aria-hidden="true" /><p className="mt-3 text-sm font-semibold text-white">Camera preview</p><p className="mt-1 text-xs leading-relaxed text-muted-2">Enable your camera to take a live selfie. We do not accept gallery uploads for selfie verification.</p></div></div>
                    ) : null}
                  </div>
                </div>
                <canvas ref={canvasRef} className="hidden" />
                {cameraError ? <p className="text-xs leading-relaxed text-danger">{cameraError}</p> : null}
                <div className="flex flex-wrap gap-2">
                  {!cameraReady && !capturedDataUrl ? <Button onClick={startCamera} loading={startingCamera} leftIcon={<Camera className="size-4" />} disabled={!consent}>Enable camera</Button> : null}
                  {cameraReady && !capturedDataUrl ? (<><Button onClick={capture} leftIcon={<Camera className="size-4" />}>Capture selfie</Button><Button variant="ghost" onClick={stopCamera} leftIcon={<X className="size-4" />}>Stop camera</Button></>) : null}
                  {capturedDataUrl ? (<><Button onClick={retake} variant="outline" leftIcon={<RefreshCcw className="size-4" />}>Retake</Button><Button onClick={submitSelfie} loading={submitting} leftIcon={<Upload className="size-4" />}>Submit for review</Button></>) : null}
                </div>
              </div>
              <div className="space-y-3 rounded-2xl border border-white/10 bg-surface/40 p-4 text-xs leading-relaxed text-muted-2">
                <p className="font-semibold text-white">Before you capture</p>
                <ul className="list-disc space-y-1 pl-4"><li>Use good lighting and face the camera.</li><li>Copy the pose prompt exactly.</li><li>Make sure your face matches your profile photo.</li><li>No filters, no gallery uploads, no screenshots.</li></ul>
                <p className="font-semibold text-white">Privacy &amp; retention</p>
                <p>Your selfie is stored in a private verification bucket. Only authorised admins can review it. Resolved verification selfies are automatically removed after 30 days by the retention policy.</p>
              </div>
            </div>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-base font-bold text-white">ID verification</h2>
            {id ? <Badge variant={statusVariant(id.status)}>{statusLabel(id.status)}</Badge> : <Badge variant="neutral">Not verified</Badge>}
          </div>
          <p className="mt-1 text-xs leading-relaxed text-muted-2">Optional. Upload a government-issued ID for an additional trust signal. Stored privately and reviewed by moderators.</p>
        </CardHeader>
        <CardBody className="space-y-3 p-5 pt-0">
          {id?.status === "pending" ? <p className="text-xs text-warning">Your ID is awaiting review — submitted {formatDate(id.created_at)}.</p> : null}
          {id?.status === "approved" ? <p className="flex items-center gap-1.5 text-xs text-success"><ShieldCheck className="size-4" aria-hidden="true" /> ID verified</p> : null}
          {id?.status === "rejected" ? <p className="text-xs leading-relaxed text-danger">Your last ID was not approved{id.rejection_reason ? ": " + id.rejection_reason : id.notes ? ": " + id.notes : "."}</p> : null}
          {id?.status === "revoked" ? <p className="text-xs leading-relaxed text-danger">Your ID verification was revoked{id.rejection_reason ? ": " + id.rejection_reason : id.notes ? ": " + id.notes : "."}</p> : null}
          <Field label="ID photo" htmlFor="id-file">
            <input ref={idFileRef} id="id-file" type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/heic" onChange={(event) => setIdFile(event.target.files?.[0] ?? null)} className="block w-full text-sm text-muted file:mr-3 file:cursor-pointer file:rounded-full file:border-0 file:bg-primary/15 file:px-4 file:py-2 file:text-xs file:font-semibold file:text-primary-soft hover:file:bg-primary/25" />
          </Field>
          <Button loading={idUploading} onClick={submitId} leftIcon={<Upload className="size-4" />} disabled={!idFile || id?.status === "pending"}>Submit ID for review</Button>
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="p-5"><h2 className="font-heading text-base font-bold text-white">Status guide</h2></CardHeader>
        <CardBody className="space-y-2 p-5 pt-0 text-xs text-muted-2">
          <p><span className="font-semibold text-white">Not verified:</span> You have not been verified yet.</p>
          <p><span className="font-semibold text-white">Pending review:</span> Your selfie was submitted and is waiting for an admin.</p>
          <p><span className="font-semibold text-white">Verified:</span> Your selfie was approved and your badge is active.</p>
          <p><span className="font-semibold text-white">Rejected:</span> The request was not approved. Check the reason and resubmit.</p>
          <p><span className="font-semibold text-white">Revoked:</span> A previous badge was removed. You can request verification again.</p>
        </CardBody>
      </Card>

      {history.length > 0 ? (
        <Card className="lg:col-span-2">
          <CardHeader className="p-5"><h2 className="font-heading text-base font-bold text-white">Verification history</h2></CardHeader>
          <CardBody className="p-0">
            <div className="divide-y divide-white/8">
              {history.map((item) => (
                <div key={item.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-3">
                  <div>
                    <p className="text-sm font-semibold capitalize text-white">{item.type === "id" ? "ID" : "Selfie"} verification</p>
                    <p className="text-[11px] text-muted-2">Submitted {formatDate(item.created_at)}{item.reviewed_at ? " · Reviewed " + formatDate(item.reviewed_at) : ""}</p>
                    {(item.rejection_reason || item.notes) ? <p className="mt-0.5 text-[11px] text-muted-2">Reason/note: {item.rejection_reason ?? item.notes}</p> : null}
                  </div>
                  <Badge variant={statusVariant(item.status)}>{statusLabel(item.status)}</Badge>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}

export function PhoneVerificationCard({ phone, verified }: { phone: string | null; verified: boolean; }) {
  const router = useRouter();
  const { toast } = useToast();
  const [value, setValue] = useState(phone ?? "");
  const [token, setToken] = useState("");
  const [stage, setStage] = useState<"idle" | "code">("idle");
  const [pending, setPending] = useState<"request" | "verify" | null>(null);

  async function requestCode() {
    setPending("request");
    try {
      const response = await fetch("/api/phone/request", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: value }) });
      const result = (await response.json()) as { ok: boolean; error?: string; data?: { hint?: string } };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not send a code.");
      setStage("code");
      toast({ title: "Code sent", description: result.data?.hint ?? "Enter the 6-digit code sent to your phone.", variant: "info" });
    } catch (error) {
      toast({ title: "Could not send code", description: error instanceof Error ? error.message : undefined, variant: "error" });
    } finally { setPending(null); }
  }

  async function verify() {
    setPending("verify");
    try {
      const response = await fetch("/api/phone/verify", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone: value, token }) });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "That code is invalid or has expired.");
      toast({ title: "Phone verified", variant: "success" });
      setStage("idle"); setToken(""); router.refresh();
    } catch (error) {
      toast({ title: "Could not verify phone", description: error instanceof Error ? error.message : undefined, variant: "error" });
    } finally { setPending(null); }
  }

  return (
    <Card>
      <CardHeader className="p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading text-base font-bold text-white">Phone verification</h2>
          <Badge variant={verified ? "success" : "neutral"}>{verified ? "Verified" : "Not verified"}</Badge>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-muted-2">A verified phone number helps us confirm you are a real person and protect your account. Nigerian and international numbers (US, UK, Canada, France) are supported.</p>
      </CardHeader>
      <CardBody className="space-y-3 p-5 pt-0">
        {verified ? (
          <p className="flex items-center gap-1.5 text-sm text-success"><BadgeCheck className="size-4" aria-hidden="true" /> {phone ?? "Your number is verified"}</p>
        ) : (
          <>
            <Field label="Mobile number" htmlFor="phone-number" hint="Include country code. Examples: +234 803 123 4567, +1 415 555 2671, +44 7700 900123, +33 6 12 34 56 78.">
              <Input id="phone-number" type="tel" inputMode="tel" value={value} placeholder="+234 803 123 4567" onChange={(event) => setValue(event.target.value)} autoComplete="tel" />
            </Field>
            {stage === "code" ? (
              <Field label="6-digit code" htmlFor="phone-token" hint="The code expires after a few minutes.">
                <Input id="phone-token" inputMode="numeric" maxLength={6} value={token} onChange={(event) => setToken(event.target.value.replace(/\D/g, ""))} autoComplete="one-time-code" />
              </Field>
            ) : null}
            <div className="flex flex-wrap gap-2">
              {stage === "idle" ? (
                <Button loading={pending === "request"} onClick={requestCode}>Send code</Button>
              ) : (
                <>
                  <Button loading={pending === "verify"} disabled={token.length !== 6} onClick={verify} leftIcon={<ShieldCheck className="size-4" />}>Verify number</Button>
                  <Button variant="ghost" onClick={() => setStage("idle")}>Change number</Button>
                </>
              )}
            </div>
            <p className={cn("text-[11px] leading-relaxed text-muted-2")}>If no code arrives, confirm SMS delivery is configured for this deployment or contact support.</p>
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


