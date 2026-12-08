import type { MetadataRoute } from "next";
import { SITE } from "@/lib/constants";
import { getPublishedStories } from "@/lib/data/content";

export const revalidate = 3600;

const PUBLIC_PATHS = [
  { path: "/", priority: 1, changeFrequency: "weekly" as const },
  { path: "/how-it-works", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/pricing", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/matches", priority: 0.6, changeFrequency: "weekly" as const },
  { path: "/stories", priority: 0.7, changeFrequency: "weekly" as const },
  { path: "/safety", priority: 0.7, changeFrequency: "monthly" as const },
  { path: "/success-stories", priority: 0.6, changeFrequency: "monthly" as const },
  { path: "/join", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/login", priority: 0.5, changeFrequency: "yearly" as const },
  { path: "/contact", priority: 0.5, changeFrequency: "yearly" as const },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" as const },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" as const },
  { path: "/community-guidelines", priority: 0.3, changeFrequency: "yearly" as const },
  { path: "/refund-policy", priority: 0.3, changeFrequency: "yearly" as const },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const stories = await getPublishedStories();
  const now = new Date();

  return [
    ...PUBLIC_PATHS.map((item) => ({
      url: `${SITE.url}${item.path}`,
      lastModified: now,
      changeFrequency: item.changeFrequency,
      priority: item.priority,
    })),
    ...stories.map((story) => ({
      url: `${SITE.url}/stories/${story.slug}`,
      lastModified: story.updated_at ? new Date(story.updated_at) : now,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
}
