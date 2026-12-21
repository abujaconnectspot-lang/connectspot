"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { Faq, Story, SuccessStory } from "@/types";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 160);
}

async function send(url: string, method: "POST" | "DELETE", body: unknown) {
  const response = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!response.ok || result.ok === false) throw new Error(result.error ?? "That change could not be saved.");
}

function useSave() {
  const router = useRouter();
  const { toast } = useToast();
  const [pending, setPending] = useState(false);

  async function save(url: string, method: "POST" | "DELETE", body: unknown, message: string) {
    setPending(true);
    try {
      await send(url, method, body);
      toast({ title: message, variant: "success" });
      router.refresh();
      return true;
    } catch (error) {
      toast({
        title: "Could not save",
        description: error instanceof Error ? error.message : undefined,
        variant: "error",
      });
      return false;
    } finally {
      setPending(false);
    }
  }

  return { pending, save };
}

export function StoryEditor({ story }: { story?: Story }) {
  const { pending, save } = useSave();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(() => ({
    title: story?.title ?? "",
    slug: story?.slug ?? "",
    excerpt: story?.excerpt ?? "",
    content: story?.content ?? "",
    category: story?.category ?? "Dating advice",
    author_name: story?.author_name ?? "Abuja Connect Spot",
    cover_gradient: story?.cover_gradient ?? "",
    status: (story?.status ?? "draft") as Story["status"],
  }));
  const [slugTouched, setSlugTouched] = useState(Boolean(story));

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit() {
    const success = await save(
      "/api/admin/stories",
      "POST",
      { ...form, id: story?.id },
      story ? "Story updated" : "Story created",
    );
    if (success) setOpen(false);
  }

  async function remove() {
    if (!story) return;
    if (!window.confirm("Delete this story permanently?")) return;
    const success = await save("/api/admin/stories", "DELETE", { id: story.id }, "Story deleted");
    if (success) setOpen(false);
  }

  return (
    <>
      {story ? (
        <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
          Edit
        </Button>
      ) : (
        <Button onClick={() => setOpen(true)} leftIcon={<Plus className="size-4" />}>
          New story
        </Button>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={story ? "Edit story" : "New story"}
        description="Published stories appear on the public /stories page."
        size="xl"
        footer={
          <>
            {story ? (
              <Button variant="danger" size="sm" onClick={remove} disabled={pending}>
                <Trash2 className="size-4" /> Delete
              </Button>
            ) : null}
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button loading={pending} onClick={submit}>
              {form.status === "published" ? "Save & publish" : "Save draft"}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" htmlFor="story-title">
              <Input
                id="story-title"
                value={form.title}
                maxLength={160}
                onChange={(event) => {
                  const value = event.target.value;
                  setForm((current) => ({
                    ...current,
                    title: value,
                    slug: slugTouched ? current.slug : slugify(value),
                  }));
                }}
              />
            </Field>
            <Field label="Slug" htmlFor="story-slug" hint="Lowercase letters, numbers and hyphens.">
              <Input
                id="story-slug"
                value={form.slug}
                maxLength={160}
                onChange={(event) => {
                  setSlugTouched(true);
                  update("slug", slugify(event.target.value));
                }}
              />
            </Field>
            <Field label="Category" htmlFor="story-category">
              <Input
                id="story-category"
                value={form.category}
                maxLength={60}
                onChange={(event) => update("category", event.target.value)}
              />
            </Field>
            <Field label="Author" htmlFor="story-author">
              <Input
                id="story-author"
                value={form.author_name}
                maxLength={80}
                onChange={(event) => update("author_name", event.target.value)}
              />
            </Field>
          </div>
          <Field label="Excerpt" htmlFor="story-excerpt" hint="20–300 characters.">
            <Textarea
              id="story-excerpt"
              rows={2}
              maxLength={300}
              value={form.excerpt}
              onChange={(event) => update("excerpt", event.target.value)}
            />
          </Field>
          <Field label="Content" htmlFor="story-content" hint="Markdown-style paragraphs are fine; plain text is safest.">
            <Textarea
              id="story-content"
              rows={12}
              maxLength={20000}
              value={form.content}
              onChange={(event) => update("content", event.target.value)}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Cover gradient" htmlFor="story-gradient" optional hint="CSS gradient string used as a fallback cover.">
              <Input
                id="story-gradient"
                value={form.cover_gradient}
                maxLength={120}
                onChange={(event) => update("cover_gradient", event.target.value)}
              />
            </Field>
            <Field label="Status" htmlFor="story-status">
              <Select
                id="story-status"
                value={form.status}
                onChange={(event) => update("status", event.target.value as Story["status"])}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </Select>
            </Field>
          </div>
        </div>
      </Modal>
    </>
  );
}

export function SuccessStoryEditor({ story }: { story?: SuccessStory }) {
  const { pending, save } = useSave();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(() => ({
    couple_names: story?.couple_names ?? "",
    story: story?.story ?? "",
    area: story?.area ?? "",
    consent_reference: story?.consent_reference ?? "",
    published: story?.published ?? false,
  }));

  async function submit() {
    const success = await save(
      "/api/admin/success-stories",
      "POST",
      { ...form, id: story?.id },
      story ? "Success story updated" : "Success story created",
    );
    if (success) setOpen(false);
  }

  async function remove() {
    if (!story) return;
    if (!window.confirm("Delete this success story permanently?")) return;
    const success = await save("/api/admin/success-stories", "DELETE", { id: story.id }, "Success story deleted");
    if (success) setOpen(false);
  }

  return (
    <>
      {story ? (
        <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
          Edit
        </Button>
      ) : (
        <Button onClick={() => setOpen(true)} leftIcon={<Plus className="size-4" />}>
          New success story
        </Button>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={story ? "Edit success story" : "New success story"}
        description="Only publish stories with recorded, verifiable consent from both people. Never invent couples or outcomes."
        size="lg"
        footer={
          <>
            {story ? (
              <Button variant="danger" size="sm" onClick={remove} disabled={pending}>
                <Trash2 className="size-4" /> Delete
              </Button>
            ) : null}
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button loading={pending} onClick={submit}>
              Save
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Couple names" htmlFor="success-names" hint="Use the names they consented to share.">
              <Input
                id="success-names"
                value={form.couple_names}
                maxLength={120}
                onChange={(event) => setForm((current) => ({ ...current, couple_names: event.target.value }))}
              />
            </Field>
            <Field label="Area" htmlFor="success-area" optional>
              <Input
                id="success-area"
                value={form.area}
                maxLength={80}
                onChange={(event) => setForm((current) => ({ ...current, area: event.target.value }))}
              />
            </Field>
          </div>
          <Field label="Story" htmlFor="success-story" hint="40–4000 characters. Quote only what they approved.">
            <Textarea
              id="success-story"
              rows={8}
              maxLength={4000}
              value={form.story}
              onChange={(event) => setForm((current) => ({ ...current, story: event.target.value }))}
            />
          </Field>
          <Field
            label="Consent reference"
            htmlFor="success-consent"
            hint="Where the signed consent is stored (e.g. email date, document reference). Required before publishing."
          >
            <Input
              id="success-consent"
              value={form.consent_reference}
              maxLength={200}
              onChange={(event) => setForm((current) => ({ ...current, consent_reference: event.target.value }))}
            />
          </Field>
          <label className="flex items-center gap-2 text-sm text-white">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) => setForm((current) => ({ ...current, published: event.target.checked }))}
              className="size-4 rounded border-white/20 bg-black/30 accent-[#FF5C9E]"
            />
            Publish on the public success stories page
          </label>
          {form.published && !form.consent_reference.trim() ? (
            <p className="rounded-xl border border-danger/25 bg-danger/[0.06] px-3 py-2 text-xs text-danger">
              Add a consent reference before publishing.
            </p>
          ) : null}
        </div>
      </Modal>
    </>
  );
}

export function FaqEditor({ faq }: { faq?: Faq }) {
  const { pending, save } = useSave();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(() => ({
    question: faq?.question ?? "",
    answer: faq?.answer ?? "",
    category: faq?.category ?? "General",
    position: faq?.position ?? 0,
    published: faq?.published ?? true,
  }));

  async function submit() {
    const success = await save(
      "/api/admin/faqs",
      "POST",
      { ...form, id: faq?.id },
      faq ? "FAQ updated" : "FAQ created",
    );
    if (success) setOpen(false);
  }

  async function remove() {
    if (!faq) return;
    if (!window.confirm("Delete this FAQ permanently?")) return;
    const success = await save("/api/admin/faqs", "DELETE", { id: faq.id }, "FAQ deleted");
    if (success) setOpen(false);
  }

  return (
    <>
      {faq ? (
        <Button size="sm" variant="ghost" onClick={() => setOpen(true)}>
          Edit
        </Button>
      ) : (
        <Button onClick={() => setOpen(true)} leftIcon={<Plus className="size-4" />}>
          New FAQ
        </Button>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={faq ? "Edit FAQ" : "New FAQ"}
        description="Published FAQs appear on the public pricing and help pages."
        size="lg"
        footer={
          <>
            {faq ? (
              <Button variant="danger" size="sm" onClick={remove} disabled={pending}>
                <Trash2 className="size-4" /> Delete
              </Button>
            ) : null}
            <Button variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button loading={pending} onClick={submit}>
              Save
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Question" htmlFor="faq-question">
            <Input
              id="faq-question"
              value={form.question}
              maxLength={200}
              onChange={(event) => setForm((current) => ({ ...current, question: event.target.value }))}
            />
          </Field>
          <Field label="Answer" htmlFor="faq-answer">
            <Textarea
              id="faq-answer"
              rows={5}
              maxLength={2000}
              value={form.answer}
              onChange={(event) => setForm((current) => ({ ...current, answer: event.target.value }))}
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Category" htmlFor="faq-category">
              <Input
                id="faq-category"
                value={form.category}
                maxLength={60}
                onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
              />
            </Field>
            <Field label="Position" htmlFor="faq-position" hint="Lower numbers appear first.">
              <Input
                id="faq-position"
                type="number"
                min={0}
                max={999}
                value={form.position}
                onChange={(event) =>
                  setForm((current) => ({ ...current, position: Number(event.target.value) || 0 }))
                }
              />
            </Field>
          </div>
          <label className="flex items-center gap-2 text-sm text-white">
            <input
              type="checkbox"
              checked={form.published}
              onChange={(event) => setForm((current) => ({ ...current, published: event.target.checked }))}
              className="size-4 rounded border-white/20 bg-black/30 accent-[#FF5C9E]"
            />
            Published
          </label>
        </div>
      </Modal>
    </>
  );
}

export function ContentStatusBadge({ published, status }: { published?: boolean; status?: string }) {
  if (status) {
    return (
      <Badge variant={status === "published" ? "success" : status === "archived" ? "neutral" : "warning"}>
        {status}
      </Badge>
    );
  }
  return <Badge variant={published ? "success" : "warning"}>{published ? "published" : "draft"}</Badge>;
}
