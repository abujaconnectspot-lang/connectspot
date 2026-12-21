import { expect, test } from "@playwright/test";

/**
 * Public smoke tests. These run in "no-env" mode by default (no Supabase,
 * Paystack, Resend or video provider configured), which is how the app must
 * still render its marketing, legal and guidance surfaces.
 *
 * The age gate and cookie banner are dismissed up-front so navigation is not
 * blocked by their fixed overlays.
 */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem("acs-age-confirmed-v1", "1");
      localStorage.setItem(
        "acs-cookie-consent",
        JSON.stringify({ choice: "essential", at: new Date().toISOString(), version: 1 }),
      );
    } catch {
      /* storage can be unavailable; the tests below do not depend on it */
    }
  });
});

test("home page renders the hero and primary calls to action", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle(/Abuja Connect Spot/i);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Meet someone real/i);
  await expect(page.locator('a[href="/join"]').first()).toBeVisible();
  await expect(page.locator('a[href="/login"]').first()).toBeVisible();
  await expect(page.getByText(/Verified singles\. Real dates\. Intentional community\./i).first()).toBeVisible();
});

test("pricing shows the real monthly price and guarantee terms", async ({ page }) => {
  await page.goto("/pricing");

  await expect(page.getByRole("heading", { level: 1 })).toContainText(/One price/i);
  await expect(page.getByText(/₦20,000/).first()).toBeVisible();
  await expect(page.getByText(/7-day money-back guarantee/i).first()).toBeVisible();
  await expect(page.getByText(/renew/i).first()).toBeVisible();
});

test("refund policy explains the 7-day guarantee", async ({ page }) => {
  await page.goto("/refund-policy");

  await expect(page.getByText("Template for legal review")).toBeVisible();
  await expect(page.getByRole("heading", { name: /7-day money-back guarantee/i })).toBeVisible();
  await expect(page.getByText(/first membership payment/i).first()).toBeVisible();
});

test("legal pages carry the template-for-review notice", async ({ page }) => {
  for (const path of ["/terms", "/privacy", "/community-guidelines"]) {
    await page.goto(path);
    await expect(page.getByText("Template for legal review")).toBeVisible();
  }
});

test("area pages render distinct local content", async ({ page }) => {
  await page.goto("/areas");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Meet by area/i);

  await page.goto("/areas/maitama");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Maitama/i);
  await expect(page.locator('a[href*="/join?area=Maitama"]').first()).toBeVisible();
});

test("stories hub lists editorial guides and opens an article", async ({ page }) => {
  await page.goto("/stories");

  const firstStory = page
    .getByRole("link", { name: /First dates in Abuja that actually feel safe/i })
    .first();
  await expect(firstStory).toBeVisible();
  await expect(firstStory).toHaveAttribute("href", /\/stories\/safe-first-dates-in-abuja/);

  await firstStory.click();
  await page.waitForURL(/\/stories\/safe-first-dates-in-abuja/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/First dates in Abuja/i);
});

test("success stories stay honest when there is no consented content", async ({ page }) => {
  await page.goto("/success-stories");

  await expect(page.getByText(/No published stories yet/i)).toBeVisible();
  await expect(page.getByText(/will not manufacture testimonials/i)).toBeVisible();
});

test("member area explains that configuration is required instead of crashing", async ({ page }) => {
  await page.goto("/app");
  await expect(page.getByRole("heading", { name: /Backend connection needed/i })).toBeVisible();
});

test("admin area explains that configuration is required instead of crashing", async ({ page }) => {
  await page.goto("/admin");
  await expect(page.getByRole("heading", { name: /Backend connection needed/i })).toBeVisible();
});

test("unknown routes render the 404 page", async ({ page }) => {
  const response = await page.goto("/this-page-does-not-exist-1234");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/This page is not here/i);
});

test("sitemap and robots are served", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBeTruthy();
  expect(await sitemap.text()).toContain("<urlset");

  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBeTruthy();
  expect(await robots.text()).toContain("Sitemap:");
});
