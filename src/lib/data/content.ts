import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { FALLBACK_STORIES } from "@/content/stories";
import { FALLBACK_FAQS } from "@/content/faqs";
import type { Faq, Story, SuccessStory } from "@/types";

export const getPublishedStories = cache(async (): Promise<Story[]> => {
  if (!isSupabaseConfigured()) return FALLBACK_STORIES;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return FALLBACK_STORIES;

  const { data, error } = await supabase
    .from("stories")
    .select("*")
    .eq("status", "published")
    .order("published_at", { ascending: false });

  if (error || !data || data.length === 0) {
    if (error) console.error("[content] failed to load stories", error.message);
    return FALLBACK_STORIES;
  }
  return data as Story[];
});

export const getStoryBySlug = cache(async (slug: string): Promise<Story | null> => {
  const stories = await getPublishedStories();
  return stories.find((story) => story.slug === slug) ?? null;
});

export const getSuccessStories = cache(async (): Promise<SuccessStory[]> => {
  if (!isSupabaseConfigured()) return [];
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("success_stories")
    .select("*")
    .eq("published", true)
    .eq("consent_confirmed", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[content] failed to load success stories", error.message);
    return [];
  }
  return (data as SuccessStory[]) ?? [];
});

export const getFaqs = cache(async (): Promise<Faq[]> => {
  if (!isSupabaseConfigured()) return FALLBACK_FAQS;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return FALLBACK_FAQS;

  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .eq("published", true)
    .order("position", { ascending: true });

  if (error || !data || data.length === 0) {
    if (error) console.error("[content] failed to load FAQs", error.message);
    return FALLBACK_FAQS;
  }
  return data as Faq[];
});
