"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/toast";

const subjects = [
  "Account help",
  "Billing or payment",
  "Safety or a report",
  "Verification",
  "Press or partnership",
  "Privacy request",
  "Something else",
];

export function ContactForm() {
  const { toast } = useToast();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") ?? ""),
      email: String(formData.get("email") ?? ""),
      subject: String(formData.get("subject") ?? ""),
      message: String(formData.get("message") ?? ""),
      website: String(formData.get("website") ?? ""),
      consent: formData.get("consent") === "on",
    };

    setPending(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        details?: { fieldErrors?: Record<string, string[]> };
      };
      if (!response.ok || !body.ok) {
        const fieldError = body.details?.fieldErrors
          ? Object.values(body.details.fieldErrors).flat()[0]
          : null;
        throw new Error(fieldError ?? body.error ?? "Could not send your message.");
      }
      setSuccess(true);
      form.reset();
      toast({
        title: "Message sent",
        description: "A human will reply as soon as possible — usually within two working days.",
        variant: "success",
      });
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : "Could not send your message.");
    } finally {
      setPending(false);
    }
  }

  if (success) {
    return (
      <div className="rounded-card border border-success/25 bg-success/[0.06] p-7">
        <h2 className="font-heading text-xl font-bold text-foreground">Thank you — message received</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          We have your message. A member of the support team will reply to the email address you
          provided. For urgent safety concerns, please also use the report tools in the app or call
          112 if you are in immediate danger.
        </p>
        <Button variant="surface" className="mt-5" onClick={() => setSuccess(false)}>
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" htmlFor="contact-name">
          <Input id="contact-name" name="name" autoComplete="name" required minLength={2} maxLength={80} />
        </Field>
        <Field label="Email address" htmlFor="contact-email">
          <Input id="contact-email" name="email" type="email" autoComplete="email" required />
        </Field>
      </div>
      <Field label="What is this about?" htmlFor="contact-subject">
        <Select id="contact-subject" name="subject" required defaultValue={subjects[0]}>
          {subjects.map((subject) => (
            <option key={subject} value={subject}>
              {subject}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Message" htmlFor="contact-message" hint="Include your account email if you are writing about a specific account.">
        <Textarea id="contact-message" name="message" required minLength={20} maxLength={4000} rows={6} />
      </Field>

      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <Checkbox
        id="contact-consent"
        name="consent"
        label="I am happy for Abuja Connect Spot to reply to this email about my enquiry."
      />

      {error ? (
        <p role="alert" className="rounded-xl border border-danger/30 bg-danger/[0.08] px-4 py-3 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <Button type="submit" loading={pending} rightIcon={<Send className="size-4" />}>
        Send message
      </Button>
      <p className="text-[11px] leading-relaxed text-muted-2">
        We use your details only to respond to this enquiry. See our{" "}
        <a href="/privacy" className="text-primary-soft underline underline-offset-2">
          Privacy Policy
        </a>
        .
      </p>
    </form>
  );
}
