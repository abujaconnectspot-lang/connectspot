"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Bookmark, Heart, MessageCircle, ShieldAlert } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { BlockButton, UnblockButton } from "@/components/app/actions";
import { cn } from "@/lib/utils";

export function ProfileGallery({
  name,
  photos,
  fallback,
}: {
  name: string | null;
  photos: string[];
  fallback: React.ReactNode;
}) {
  const [active, setActive] = useState(0);
  const current = photos[active] ?? photos[0] ?? null;

  return (
    <div>
      <div className="relative aspect-[4/3] bg-gradient-to-br from-[#3a203f] to-[#17101d]">
        {current ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={current}
            alt={name ?? "Member photo"}
            className="size-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="grid size-full place-items-center">{fallback}</div>
        )}
      </div>
      {photos.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto p-3">
          {photos.map((url, index) => (
            <button
              key={url}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-pressed={index === active}
              className={cn(
                "relative size-16 shrink-0 overflow-hidden rounded-xl border transition",
                index === active ? "border-primary" : "border-white/10 opacity-70 hover:opacity-100",
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt="" className="size-full object-cover" referrerPolicy="no-referrer" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ProfileActions({
  userId,
  name,
  liked,
  saved,
  blocked,
  matchId,
}: {
  userId: string;
  name: string;
  liked: boolean;
  saved: boolean;
  blocked: boolean;
  matchId: string | null;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [isLiked, setIsLiked] = useState(liked);
  const [isSaved, setIsSaved] = useState(saved);
  const [busy, setBusy] = useState<"like" | "save" | null>(null);

  async function like() {
    setBusy("like");
    try {
      const response = await fetch("/api/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_user_id: userId, type: "like" }),
      });
      const result = (await response.json()) as {
        ok: boolean;
        error?: string;
        data?: { matched?: boolean; match_id?: string | null };
      };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not send that like.");
      setIsLiked(true);
      if (result.data?.matched && result.data.match_id) {
        toast({ title: "It's a match!", description: `You and ${name} liked each other.`, variant: "success" });
        router.push(`/app/matches/${result.data.match_id}`);
        return;
      }
      toast({ title: "Like sent", variant: "success" });
      router.refresh();
    } catch (error) {
      toast({
        title: "Could not send that like",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setBusy(null);
    }
  }

  async function toggleSave() {
    setBusy("save");
    try {
      const response = await fetch("/api/saved", {
        method: isSaved ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target_user_id: userId }),
      });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not update saved profiles.");
      setIsSaved((current) => !current);
      toast({ title: isSaved ? "Removed from saved" : "Saved for later", variant: "info" });
    } catch (error) {
      toast({
        title: "Could not update saved profiles",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setBusy(null);
    }
  }

  if (blocked) {
    return (
      <Card className="space-y-3 p-5">
        <p className="flex items-center gap-2 text-sm font-semibold text-white">
          <ShieldAlert className="size-4 text-warning" aria-hidden="true" /> You blocked this member
        </p>
        <p className="text-xs leading-relaxed text-muted">
          They cannot see your profile or message you. Unblock to interact again.
        </p>
        <UnblockButton userId={userId} />
      </Card>
    );
  }

  return (
    <Card className="space-y-3 p-5">
      {matchId ? (
        <ButtonLink href={`/app/matches/${matchId}`} className="w-full" leftIcon={<MessageCircle className="size-4" />}>
          Open conversation
        </ButtonLink>
      ) : (
        <Button
          className="w-full"
          variant={isLiked ? "outline" : "primary"}
          loading={busy === "like"}
          disabled={isLiked}
          leftIcon={<Heart className={cn("size-4", isLiked && "fill-current")} />}
          onClick={like}
        >
          {isLiked ? "Like sent" : "Like"}
        </Button>
      )}
      <div className="flex gap-2">
        <Button
          variant="surface"
          className="flex-1"
          loading={busy === "save"}
          leftIcon={<Bookmark className={cn("size-4", isSaved && "fill-current text-primary")} />}
          onClick={toggleSave}
        >
          {isSaved ? "Saved" : "Save"}
        </Button>
        <BlockButton userId={userId} name={name} />
      </div>
    </Card>
  );
}
