"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Ban, Check, Heart, Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

async function callApi(
  url: string,
  method: string,
  body?: unknown,
): Promise<{ ok: boolean; error?: string; data?: Record<string, unknown> }> {
  const response = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
    data?: Record<string, unknown>;
  };
  return { ok: response.ok && result.ok !== false, error: result.error, data: result.data };
}

export function LikeBackButton({ userId, name }: { userId: string; name: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function likeBack() {
    setPending(true);
    const result = await callApi("/api/likes", "POST", { target_user_id: userId, type: "like" });
    setPending(false);
    if (!result.ok) {
      toast({ title: "Could not like back", description: result.error, variant: "error" });
      return;
    }
    toast({
      title: result.data?.matched ? "It's a match!" : "Like sent",
      description: result.data?.matched ? `You and ${name} liked each other.` : undefined,
      variant: "success",
    });
    router.refresh();
  }

  return (
    <Button size="sm" loading={pending} leftIcon={<Heart className="size-4" />} onClick={likeBack}>
      Like back
    </Button>
  );
}

export function BlockButton({
  userId,
  name,
  variant = "outline",
}: {
  userId: string;
  name: string;
  variant?: "outline" | "danger" | "ghost";
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState(false);

  async function block() {
    setPending(true);
    const result = await callApi("/api/blocks", "POST", { target_user_id: userId });
    setPending(false);
    if (!result.ok) {
      toast({ title: "Could not block", description: result.error, variant: "error" });
      return;
    }
    toast({ title: `Blocked ${name}`, description: "They can no longer contact you or see your profile.", variant: "success" });
    router.push("/app/safety");
    router.refresh();
  }

  if (!confirm) {
    return (
      <Button size="sm" variant={variant} leftIcon={<Ban className="size-4" />} onClick={() => setConfirm(true)}>
        Block
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Button size="sm" variant="danger" loading={pending} onClick={block}>
        Confirm block
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>
        Cancel
      </Button>
    </div>
  );
}

export function UnblockButton({ userId }: { userId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function unblock() {
    setPending(true);
    const result = await callApi("/api/blocks", "DELETE", { target_user_id: userId });
    setPending(false);
    if (!result.ok) {
      toast({ title: "Could not unblock", description: result.error, variant: "error" });
      return;
    }
    toast({ title: "Unblocked", variant: "success" });
    router.refresh();
  }

  return (
    <Button size="sm" variant="surface" loading={pending} onClick={unblock}>
      Unblock
    </Button>
  );
}

export function UnmatchButton({ matchId }: { matchId: string }) {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState(false);

  async function unmatch() {
    setPending(true);
    const result = await callApi(`/api/matches/${matchId}/unmatch`, "POST");
    setPending(false);
    if (!result.ok) {
      toast({ title: "Could not unmatch", description: result.error, variant: "error" });
      return;
    }
    toast({ title: "Conversation closed", variant: "success" });
    router.push("/app/matches");
    router.refresh();
  }

  if (!confirm) {
    return (
      <Button size="sm" variant="ghost" onClick={() => setConfirm(true)}>
        Unmatch
      </Button>
    );
  }
  return (
    <div className="flex items-center gap-2">
      <Button size="sm" variant="danger" loading={pending} onClick={unmatch}>
        Confirm
      </Button>
      <Button size="sm" variant="ghost" onClick={() => setConfirm(false)}>
        Cancel
      </Button>
    </div>
  );
}

export function MarkAllReadButton() {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function markAll() {
    setPending(true);
    const result = await callApi("/api/notifications/read-all", "POST");
    setPending(false);
    if (!result.ok) {
      toast({ title: "Could not update notifications", description: result.error, variant: "error" });
      return;
    }
    router.refresh();
  }

  return (
    <Button size="sm" variant="surface" loading={pending} leftIcon={<Check className="size-4" />} onClick={markAll}>
      Mark all read
    </Button>
  );
}

export function EnablePushButton() {
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function enable() {
    setPending(true);
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        throw new Error("Push notifications are not supported in this browser.");
      }
      const key = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
      if (!key) throw new Error("Push is not configured on this deployment yet.");
      const permission = await Notification.requestPermission();
      if (permission !== "granted") throw new Error("Notification permission was not granted.");
      const registration = await navigator.serviceWorker.register("/sw.js");
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key),
      });
      const result = await callApi("/api/push/subscribe", "POST", subscription.toJSON());
      if (!result.ok) throw new Error(result.error ?? "Could not save subscription.");
      toast({ title: "Push notifications enabled", variant: "success" });
    } catch (error) {
      toast({
        title: "Could not enable push",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setPending(false);
    }
  }

  return (
    <Button size="sm" variant="surface" loading={pending} onClick={enable}>
      Enable push
    </Button>
  );
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let index = 0; index < rawData.length; index += 1) {
    outputArray[index] = rawData.charCodeAt(index);
  }
  return outputArray;
}

export function SubscribeButton({ planCode, label = "Subscribe" }: { planCode: string; label?: string }) {
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function subscribe() {
    setPending(true);
    setError(null);
    const result = await callApi("/api/billing/initialize", "POST", { plan_code: planCode });
    if (!result.ok) {
      setPending(false);
      setError(result.error ?? "Could not start checkout.");
      return;
    }
    const url = result.data?.authorization_url as string | undefined;
    if (url) {
      window.location.href = url;
    } else {
      setPending(false);
      setError("Paystack did not return a checkout URL. Check the payment configuration.");
    }
  }

  return (
    <div>
      <Button loading={pending} size="lg" className="w-full" onClick={subscribe}>
        {label}
      </Button>
      {error ? <p className="mt-2 text-center text-xs text-danger">{error}</p> : null}
    </div>
  );
}

export function SignOutButton() {
  return (
    <Button type="submit" variant="surface" leftIcon={<LogOut className="size-4" />}>
      Sign out
    </Button>
  );
}

export function RefreshPending() {
  return <Loader2 className="size-4 animate-spin text-muted" />;
}
