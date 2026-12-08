import { AnnouncementBanner } from "@/components/marketing/announcement-banner";
import { Footer } from "@/components/marketing/footer";
import { Navbar } from "@/components/marketing/navbar";
import { getAccessState } from "@/lib/auth/session";
import { getSuccessStories } from "@/lib/data/content";
import { getSiteSettings } from "@/lib/data/settings";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const [access, settings, stories] = await Promise.all([
    getAccessState(),
    getSiteSettings(),
    getSuccessStories(),
  ]);

  return (
    <div className="flex min-h-dvh flex-col">
      <AnnouncementBanner announcement={settings.announcement} />
      <Navbar authed={Boolean(access.user)} showSuccessStories={stories.length > 0} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer showSuccessStories={stories.length > 0} />
    </div>
  );
}
