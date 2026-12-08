"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import type { SiteSettings } from "@/lib/data/settings";

export function AdminSettingsForm({ settings }: { settings: SiteSettings }) {
  const router = useRouter();
  const { toast } = useToast();
  const [announcement, setAnnouncement] = useState(settings.announcement);
  const [features, setFeatures] = useState(settings.features);
  const [pricingNote, setPricingNote] = useState(settings.pricingNote ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          announcement: {
            enabled: announcement.enabled,
            message: announcement.message,
            href: announcement.href ?? "",
            linkLabel: announcement.linkLabel ?? "",
          },
          features,
          pricingNote,
        }),
      });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not save settings.");
      toast({ title: "Settings saved", variant: "success" });
      router.refresh();
    } catch (error) {
      toast({
        title: "Could not save settings",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="p-5">
          <h2 className="font-heading text-base font-bold text-white">Site announcement</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-2">
            Shown as a dismissible banner across the site. Leave it off when there is nothing to say.
          </p>
        </CardHeader>
        <CardBody className="space-y-4 p-5 pt-0">
          <Switch
            id="announcement-enabled"
            label="Show announcement banner"
            checked={announcement.enabled}
            onCheckedChange={(value) => setAnnouncement((current) => ({ ...current, enabled: value }))}
          />
          <Field label="Message" htmlFor="announcement-message">
            <Textarea
              id="announcement-message"
              rows={2}
              maxLength={300}
              value={announcement.message}
              onChange={(event) => setAnnouncement((current) => ({ ...current, message: event.target.value }))}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Link URL" htmlFor="announcement-href" optional>
              <Input
                id="announcement-href"
                value={announcement.href ?? ""}
                maxLength={300}
                onChange={(event) => setAnnouncement((current) => ({ ...current, href: event.target.value }))}
              />
            </Field>
            <Field label="Link label" htmlFor="announcement-label" optional>
              <Input
                id="announcement-label"
                value={announcement.linkLabel ?? ""}
                maxLength={60}
                onChange={(event) => setAnnouncement((current) => ({ ...current, linkLabel: event.target.value }))}
              />
            </Field>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="p-5">
          <h2 className="font-heading text-base font-bold text-white">Feature flags</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-2">
            These switch features across the app. Only enable what you have tested and staffed.
          </p>
        </CardHeader>
        <CardBody className="space-y-4 p-5 pt-0">
          <Switch
            id="feature-multimonth"
            label="Multi-month plans"
            description="Show quarterly and six-month plans on pricing and billing."
            checked={features.multiMonthPlans}
            onCheckedChange={(value) => setFeatures((current) => ({ ...current, multiMonthPlans: value }))}
          />
          <Switch
            id="feature-video"
            label="Video dates"
            description="Requires a configured video provider. Invites are saved even when disabled."
            checked={features.videoDates}
            onCheckedChange={(value) => setFeatures((current) => ({ ...current, videoDates: value }))}
          />
          <Switch
            id="feature-incognito"
            label="Incognito browsing"
            description="Premium perk. Exact location is still never stored."
            checked={features.incognito}
            onCheckedChange={(value) => setFeatures((current) => ({ ...current, incognito: value }))}
          />
          <Switch
            id="feature-stories"
            label="Editorial stories"
            description="Show the public stories hub and articles."
            checked={features.stories}
            onCheckedChange={(value) => setFeatures((current) => ({ ...current, stories: value }))}
          />
          <Switch
            id="feature-push"
            label="Push notifications"
            description="Allow members to register browsers for push alerts."
            checked={features.pushNotifications}
            onCheckedChange={(value) => setFeatures((current) => ({ ...current, pushNotifications: value }))}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="p-5">
          <h2 className="font-heading text-base font-bold text-white">Pricing note</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-2">
            Optional line shown near the pricing table, for example a launch note.
          </p>
        </CardHeader>
        <CardBody className="space-y-4 p-5 pt-0">
          <Field label="Note" htmlFor="pricing-note" optional>
            <Textarea
              id="pricing-note"
              rows={2}
              maxLength={500}
              value={pricingNote}
              onChange={(event) => setPricingNote(event.target.value)}
            />
          </Field>
          <Button loading={saving} onClick={save}>
            Save settings
          </Button>
        </CardBody>
      </Card>
    </div>
  );
}
