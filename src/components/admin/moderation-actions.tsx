"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, ShieldAlert, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";

type ModerationMode = "approve" | "reject";

async function postJson(url: string, body: unknown) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!response.ok || result.ok === false) {
    throw new Error(result.error ?? "That action could not be completed.");
  }
}

function useModerationMutation() {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function run(
    url: string,
    body: unknown,
    successTitle: string,
  ): Promise<boolean> {
    setPending(true);
    try {
      await postJson(url, body);
      toast({ title: successTitle, variant: "success" });
      router.refresh();
      return true;
    } catch (error) {
      toast({
        title: "Action failed",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
      return false;
    } finally {
      setPending(false);
    }
  }

  return { pending, run };
}

export function ReportActions({
  reportId,
  status,
}: {
  reportId: string;
  status: "open" | "reviewing" | "resolved" | "dismissed";
}) {
  const { pending, run } = useModerationMutation();
  const [open, setOpen] = useState<null | "review" | "resolve" | "dismiss">(null);
  const [note, setNote] = useState("");
  const [suspend, setSuspend] = useState(false);

  async function submit() {
    if (!open) return;
    const success = await run(
      "/api/admin/reports",
      { report_id: reportId, action: open, note: note.trim() || undefined, suspend_target: suspend },
      `Report ${open === "review" ? "marked as reviewing" : `${open}d`}`,
    );
    if (success) setOpen(null);
  }

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {status === "open" || status === "reviewing" ? (
          <>
            <Button size="sm" variant="outline" onClick={() => setOpen("resolve")}>
              Resolve
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setOpen("dismiss")}>
              Dismiss
            </Button>
          </>
        ) : null}
        {status === "open" ? (
          <Button size="sm" variant="ghost" onClick={() => setOpen("review")}>
            Start review
          </Button>
        ) : null}
      </div>

      <Modal
        open={open !== null}
        onClose={() => setOpen(null)}
        title={open === "resolve" ? "Resolve report" : open === "dismiss" ? "Dismiss report" : "Start review"}
        description="The reporter receives a private update. Notes are never shown to the reported member unless you choose to suspend them."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(null)}>
              Cancel
            </Button>
            <Button loading={pending} onClick={submit}>
              Confirm
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Internal note" htmlFor="report-note" optional>
            <Textarea
              id="report-note"
              rows={3}
              maxLength={1000}
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="What did you find and what did you do?"
            />
          </Field>
          {open !== "review" ? (
            <Checkbox
              id="report-suspend"
              checked={suspend}
              onChange={(event) => setSuspend(event.target.checked)}
              label="Also suspend the reported account pending further review"
            />
          ) : null}
        </div>
      </Modal>
    </>
  );
}

export function ModerationActions({
  endpoint,
  idField,
  id,
  approveLabel = "Approve",
  rejectLabel = "Reject",
  extra,
}: {
  endpoint: string;
  idField: string;
  id: string;
  approveLabel?: string;
  rejectLabel?: string;
  extra?: Record<string, unknown>;
}) {
  const { pending, run } = useModerationMutation();
  const [mode, setMode] = useState<ModerationMode | null>(null);
  const [note, setNote] = useState("");

  async function submit(action: ModerationMode) {
    const success = await run(
      endpoint,
      { [idField]: id, action, note: note.trim() || undefined, ...extra },
      action === "approve" ? "Approved" : "Rejected",
    );
    if (success) {
      setMode(null);
      setNote("");
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        <Button size="sm" leftIcon={<Check className="size-3.5" />} onClick={() => setMode("approve")}>
          {approveLabel}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          leftIcon={<X className="size-3.5" />}
          onClick={() => setMode("reject")}
        >
          {rejectLabel}
        </Button>
      </div>

      <Modal
        open={mode !== null}
        onClose={() => setMode(null)}
        title={mode === "approve" ? "Approve" : "Reject"}
        description={
          mode === "approve"
            ? "This will make the submission live and notify the member."
            : "The member is notified privately. Add a short reason so they know what to fix."
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setMode(null)}>
              Cancel
            </Button>
            <Button
              variant={mode === "reject" ? "danger" : "primary"}
              loading={pending}
              onClick={() => mode && submit(mode)}
            >
              {mode === "reject" ? "Reject" : "Approve"}
            </Button>
          </>
        }
      >
        <Field label="Note to member" htmlFor="moderation-note" optional>
          <Textarea
            id="moderation-note"
            rows={3}
            maxLength={1000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </Field>
      </Modal>
    </>
  );
}

export function UserActions({
  userId,
  status,
  role,
  isSelf,
}: {
  userId: string;
  status: string;
  role: string;
  isSelf: boolean;
}) {
  const { pending, run } = useModerationMutation();
  const [action, setAction] = useState<string>("");
  const [note, setNote] = useState("");
  const [open, setOpen] = useState(false);

  const options = [
    ...(status !== "active" ? [{ value: "reinstate", label: "Reinstate account" }] : []),
    ...(status !== "suspended" ? [{ value: "suspend", label: "Suspend account" }] : []),
    ...(status !== "banned" ? [{ value: "ban", label: "Ban account" }] : []),
    ...(role === "moderator" ? [{ value: "remove_role", label: "Remove moderator role" }] : []),
    ...(role === "admin" ? [] : [{ value: "make_moderator", label: "Make moderator" }]),
    ...(role === "admin" ? [] : [{ value: "make_admin", label: "Make administrator" }]),
  ];

  async function submit() {
    if (!action) return;
    const success = await run(
      "/api/admin/users",
      { user_id: userId, action, note: note.trim() || undefined },
      "Member updated",
    );
    if (success) {
      setOpen(false);
      setAction("");
      setNote("");
    }
  }

  return (
    <>
      <Button size="sm" variant="ghost" onClick={() => setOpen(true)} disabled={isSelf}>
        Manage
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Manage member"
        description="Every action is written to the audit log. Members are notified about suspensions and bans."
        footer={
          <>
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              variant={action === "ban" ? "danger" : "primary"}
              loading={pending}
              disabled={!action}
              onClick={submit}
            >
              Apply action
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Action" htmlFor="user-action">
            <Select id="user-action" value={action} onChange={(event) => setAction(event.target.value)}>
              <option value="">Choose an action</option>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Internal note" htmlFor="user-note" optional>
            <Textarea
              id="user-note"
              rows={3}
              maxLength={1000}
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </Field>
          {action === "ban" || action === "suspend" ? (
            <p className="flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/[0.06] px-3 py-2 text-xs leading-relaxed text-danger">
              <ShieldAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              This immediately ends the member's access. Use only after reviewing evidence.
            </p>
          ) : null}
        </div>
      </Modal>
    </>
  );
}
export function VerificationActions({
  requestId,
  status,
}: {
  requestId: string;
  status: "pending" | "approved" | "rejected" | "revoked";
}) {
  const { pending, run } = useModerationMutation();
  const [mode, setMode] = useState<"approve" | "reject" | "revoke" | null>(null);
  const [note, setNote] = useState("");

  async function submit(action: "approve" | "reject" | "revoke") {
    if ((action === "reject" || action === "revoke") && !note.trim()) {
      // UI guard; server enforces too.
      return;
    }
    const success = await run(
      "/api/admin/verifications",
      { request_id: requestId, action, note: note.trim() || undefined },
      action === "approve" ? "Verification approved" : action === "reject" ? "Verification rejected" : "Verification revoked",
    );
    if (success) {
      setMode(null);
      setNote("");
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-1.5">
        {status === "pending" ? (
          <>
            <Button size="sm" leftIcon={<Check className="size-3.5" />} onClick={() => setMode("approve")}>
              Approve
            </Button>
            <Button size="sm" variant="ghost" leftIcon={<X className="size-3.5" />} onClick={() => setMode("reject")}>
              Reject
            </Button>
          </>
        ) : null}
        {status === "approved" ? (
          <Button size="sm" variant="danger" onClick={() => setMode("revoke")}>
            Revoke badge
          </Button>
        ) : null}
      </div>

      <Modal
        open={mode !== null}
        onClose={() => setMode(null)}
        title={mode === "approve" ? "Approve verification" : mode === "reject" ? "Reject verification" : "Revoke verification badge"}
        description={
          mode === "approve"
            ? "This will grant the verified badge and notify the member."
            : mode === "reject"
              ? "Provide a clear rejection reason. The member will be notified and can resubmit."
              : "This removes the verified badge from the member's profile and notifies them. Provide a reason."
        }
        footer={
          <>
            <Button variant="ghost" onClick={() => setMode(null)}>Cancel</Button>
            <Button
              variant={mode === "approve" ? "primary" : "danger"}
              loading={pending}
              disabled={(mode === "reject" || mode === "revoke") && !note.trim()}
              onClick={() => mode && submit(mode)}
            >
              {mode === "approve" ? "Approve" : mode === "reject" ? "Reject" : "Revoke badge"}
            </Button>
          </>
        }
      >
        <Field
          label={mode === "approve" ? "Note to member" : mode === "reject" ? "Rejection reason" : "Revocation reason"}
          htmlFor="verification-note"
          optional={mode === "approve"}
        >
          <Textarea
            id="verification-note"
            rows={3}
            maxLength={1000}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={mode === "reject" ? "e.g. Face does not match profile photos, or pose prompt not followed." : mode === "revoke" ? "Explain why the badge is being removed." : "Optional note"}
          />
        </Field>
      </Modal>
    </>
  );
}
