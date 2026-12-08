"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Download, LogOut, ShieldAlert, Trash2 } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Checkbox, Field, Input, Select } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/toast";
import { EnablePushButton } from "@/components/app/actions";
import type { NotificationPreferences, Profile } from "@/types";

const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  email: true,
  push: true,
  matches: true,
  messages: true,
  likes: true,
  billing: true,
  marketing: false,
};

export function SettingsForm({
  profile,
  incognitoEnabled,
}: {
  profile: Profile;
  incognitoEnabled: boolean;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<NotificationPreferences>({
    ...DEFAULT_NOTIFICATIONS,
    ...(profile.notification_preferences ?? {}),
  });
  const [showOnline, setShowOnline] = useState(profile.show_online ?? true);
  const [visibility, setVisibility] = useState(profile.privacy_visibility ?? "everyone");
  const [incognito, setIncognito] = useState(profile.incognito ?? false);
  const [saving, setSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleteAck, setDeleteAck] = useState(false);
  const [deleting, setDeleting] = useState(false);

  function toggle(key: keyof NotificationPreferences, value: boolean) {
    setNotifications((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    setSaving(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          notification_preferences: notifications,
          show_online: showOnline,
          privacy_visibility: visibility,
          incognito,
        }),
      });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not save your settings.");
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

  async function deleteAccount() {
    if (deleteConfirm !== "DELETE" || !deleteAck) return;
    setDeleting(true);
    try {
      const response = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm: "DELETE" }),
      });
      const result = (await response.json()) as { ok: boolean; error?: string };
      if (!response.ok || !result.ok) throw new Error(result.error ?? "Could not delete your account.");
      window.location.href = "/?account=deleted";
    } catch (error) {
      toast({
        title: "Could not delete your account",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      <Card>
        <CardHeader className="p-5">
          <h2 className="font-heading text-base font-bold text-white">Notifications</h2>
          <p className="mt-1 text-xs text-muted-2">
            Choose what we tell you about. Security and billing messages are always sent by email.
          </p>
        </CardHeader>
        <CardBody className="space-y-4 p-5 pt-0">
          <Switch
            id="notif-email"
            label="Email notifications"
            description="Match, message and account emails."
            checked={notifications.email}
            onCheckedChange={(value) => toggle("email", value)}
          />
          <Switch
            id="notif-push"
            label="Push notifications"
            description="Browser alerts when you are away from the app."
            checked={notifications.push}
            onCheckedChange={(value) => toggle("push", value)}
          />
          <Switch
            id="notif-matches"
            label="New matches"
            checked={notifications.matches}
            onCheckedChange={(value) => toggle("matches", value)}
          />
          <Switch
            id="notif-messages"
            label="New messages"
            checked={notifications.messages}
            onCheckedChange={(value) => toggle("messages", value)}
          />
          <Switch
            id="notif-likes"
            label="Likes and super likes"
            checked={notifications.likes}
            onCheckedChange={(value) => toggle("likes", value)}
          />
          <Switch
            id="notif-billing"
            label="Receipts and membership reminders"
            checked={notifications.billing}
            onCheckedChange={(value) => toggle("billing", value)}
          />
          <Switch
            id="notif-marketing"
            label="Product news and offers"
            description="Occasional updates about new features. Off by default."
            checked={notifications.marketing}
            onCheckedChange={(value) => toggle("marketing", value)}
          />
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <EnablePushButton />
            <span className="text-[11px] text-muted-2">Registers this browser for push.</span>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="p-5">
          <h2 className="font-heading text-base font-bold text-white">Privacy</h2>
        </CardHeader>
        <CardBody className="space-y-5 p-5 pt-0">
          <Switch
            id="settings-show-online"
            label="Show when I am online"
            description="Hides your online dot and last-active time from other members."
            checked={showOnline}
            onCheckedChange={setShowOnline}
          />
          <Field label="Who can see my profile" htmlFor="settings-visibility">
            <Select id="settings-visibility" value={visibility} onChange={(event) => setVisibility(event.target.value as typeof visibility)}>
              <option value="everyone">Everyone on the platform</option>
              <option value="verified_only">Verified members only</option>
              <option value="hidden">Hidden (only people I like can see me)</option>
            </Select>
          </Field>
          <Switch
            id="settings-incognito"
            label="Incognito browsing"
            description={
              incognitoEnabled
                ? "Browse without appearing in discovery suggestions or visitor lists."
                : "Not enabled on this deployment yet."
            }
            disabled={!incognitoEnabled}
            checked={incognitoEnabled ? incognito : false}
            onCheckedChange={setIncognito}
          />
          <div className="flex flex-wrap gap-3 pt-1">
            <Button loading={saving} onClick={save}>
              Save settings
            </Button>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader className="p-5">
          <h2 className="font-heading text-base font-bold text-white">Your data & account</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted-2">
            Under the Nigeria Data Protection Act you can access, export and delete your personal data.
          </p>
        </CardHeader>
        <CardBody className="space-y-4 p-5 pt-0">
          <div className="flex flex-wrap items-center gap-3">
            <ButtonLink href="/api/account" variant="surface" leftIcon={<Download className="size-4" />}>
              Download my data
            </ButtonLink>
            <form action="/auth/signout" method="post">
              <Button type="submit" variant="ghost" leftIcon={<LogOut className="size-4" />}>
                Sign out
              </Button>
            </form>
          </div>

          <div className="rounded-2xl border border-danger/25 bg-danger/[0.05] p-4">
            <p className="flex items-center gap-2 text-sm font-semibold text-danger">
              <ShieldAlert className="size-4" aria-hidden="true" /> Delete account
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Your profile is hidden immediately and permanently deleted after 30 days. Billing records are
              retained where required by law. This cannot be undone.
            </p>
            {!deleteOpen ? (
              <Button variant="danger" size="sm" className="mt-3" leftIcon={<Trash2 className="size-4" />} onClick={() => setDeleteOpen(true)}>
                Delete my account
              </Button>
            ) : (
              <div className="mt-3 space-y-3">
                <Checkbox
                  id="delete-ack"
                  checked={deleteAck}
                  onChange={(event) => setDeleteAck(event.target.checked)}
                  label="I understand my profile and data will be deleted permanently."
                />
                <Field label='Type DELETE to confirm' htmlFor="delete-confirm">
                  <Input
                    id="delete-confirm"
                    value={deleteConfirm}
                    onChange={(event) => setDeleteConfirm(event.target.value)}
                    placeholder="DELETE"
                    autoComplete="off"
                  />
                </Field>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    loading={deleting}
                    disabled={deleteConfirm !== "DELETE" || !deleteAck}
                    onClick={deleteAccount}
                  >
                    Permanently close account
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setDeleteOpen(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
