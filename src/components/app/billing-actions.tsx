"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export function CancelSubscriptionButton({ periodEnd }: { periodEnd: string | null }) {
  const router = useRouter();
  const { toast } = useToast();
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);

  async function cancel() {
    setPending(true);
    try {
      const response = await fetch("/api/billing/cancel", { method: "POST" });
      const result = (await response.json()) as { ok: boolean; error?: string; data?: { access_until?: string } };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not cancel your membership.");
      toast({
        title: "Membership cancelled",
        description: "You keep access until the end of the current period.",
        variant: "success",
      });
      router.refresh();
    } catch (error) {
      toast({
        title: "Could not cancel",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setPending(false);
    }
  }

  if (!confirm) {
    return (
      <Button variant="ghost" size="sm" onClick={() => setConfirm(true)}>
        Cancel renewal
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="danger" size="sm" loading={pending} onClick={cancel}>
        Confirm cancellation
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setConfirm(false)}>
        Keep membership
      </Button>
      <span className="text-[11px] text-muted-2">
        Access continues until {periodEnd ? new Date(periodEnd).toLocaleDateString("en-NG") : "the period ends"}.
      </span>
    </div>
  );
}
