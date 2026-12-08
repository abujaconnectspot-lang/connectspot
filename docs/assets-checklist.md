# Assets checklist

Everything visual the site needs, what exists today, and what must be produced or
commissioned before launch. Keep the "no stock models impersonating members" rule:
public brand art is abstract; member photos are always real, consented uploads.

---

## 1. Brand & icons

| Asset | Status | Where / notes |
| --- | --- | --- |
| Wordmark (`logo.svg`) | ✅ Present | `public/logo.svg` |
| App icon (`icon.svg`) | ✅ Present | `src/app/icon.svg` (Next app icon convention) |
| Web manifest | ✅ Present | `src/app/manifest.ts` |
| Favicon (`.ico` / `.png` set) | ⬜ To produce | Add `src/app/favicon.ico` and PNG sizes (16/32/48). |
| Apple touch icon (180×180) | ⬜ To produce | `src/app/apple-icon.png` (opaque background). |
| Maskable PWA icons (192, 512) | ⬜ To produce | Include safe-area padding; reference from `manifest.ts`. |
| Monochrome icon | ⬜ Optional | For platforms that request it. |

Rules:

- The icon must be legible at 16×16 and on a light and dark background.
- Keep a single accent gradient consistent with the design tokens in
  `src/app/globals.css`.

---

## 2. Social / SEO images

| Asset | Size | Status | Notes |
| --- | --- | --- | --- |
| Default Open Graph image | 1200×630 | ⬜ To produce | Abstract brand art + tagline. Not a stock couple photo. |
| Twitter/X card image | 1200×628 | ⬜ To produce | Can reuse the OG image; ensure text is readable on mobile crops. |
| Per-page OG variants (optional) | 1200×630 | ⬜ Optional | Pricing, safety, stories. |
| Organization logo for JSON-LD | 512×512, square | ⬜ To produce | Referenced as `/icon.svg` currently; a PNG is safer for some crawlers. |

Add `opengraph-image.tsx` (Next ImageResponse) or static files under `src/app` so
each route can set its own image. Test with a link-preview debugger before launch.

---

## 3. Public site imagery

The public marketing pages intentionally use **abstract SVG art**, gradients and
patterns rather than photos of people. This avoids implying stock models are
members.

| Asset | Status | Notes |
| --- | --- | --- |
| Hero art | ✅ Inline SVG / CSS gradients | Custom abstract composition. |
| Section backgrounds / patterns | ✅ CSS (dots, gradients) | Defined in `globals.css`. |
| Neighbourhood visual accents | ✅ CSS gradients | Per-area gradients, no photos. |
| Optional abstract illustrations | ⬜ Optional | If commissioned, keep them non-photographic and model-free. |

If photography is ever used publicly, it must be:

- Licensed for commercial use,
- Not presented as a member or a testimonial,
- Accompanied by a clear "illustrative" disclaimer where there's any ambiguity.

---

## 4. Member-facing content assets

| Asset | Status | Notes |
| --- | --- | --- |
| Empty-state illustrations | ⬜ Optional | Keep minimal; icons + copy are enough. |
| Onboarding guidance imagery | ⬜ Optional | **No example faces** unless clearly labelled "example". |
| Verification pose prompts | ⬜ To define | Text prompts (e.g. "touch your left ear") plus optional diagrams. |
| First-date safety visuals | ⬜ Optional | Could be simple map/location icons, not real venues. |

> Never use stock faces as "example profiles", "example matches" or "success
> stories". That is exactly the kind of fabricated content the product forbids.

---

## 5. Editorial content

| Item | Status | Notes |
| --- | --- | --- |
| Launch guides (4) | ✅ Present in `src/content/stories.ts` | Safety, green flags, intentions, romance scams. |
| Founder/About page | ⬜ To write | Real team, real background. No invented accolades. |
| Support / FAQ copy | ✅ Seeded | `src/content/faqs.ts` and `supabase/seed.sql`. |
| Privacy/legal text | ⚠️ Template | Must be lawyer-reviewed — see `docs/legal-review.md`. |
| Success stories | ⛔ Deliberately empty | Publish only with written consent (`consent_reference`). |

---

## 6. Email templates

| Asset | Status | Notes |
| --- | --- | --- |
| Shared email layout | ✅ Coded | `emailLayout()` in `src/lib/email.ts`. |
| Logo in email | ⬜ To add | Use a hosted PNG on the production domain (not a data URI). |
| Footer legal line | ⬜ To finalize | Registered entity + address + support contact. |
| Brand colours in email | ⬜ To verify | Email clients don't support all CSS; keep it simple. |

---

## 7. Audio / video

| Asset | Status | Notes |
| --- | --- | --- |
| Video date provider | ⬜ External | Daily in production; `mock` locally. Not an asset to ship. |
| Notification sound | ⬜ Optional | Respect reduced-motion/quiet defaults. |

---

## 8. Fonts

| Asset | Status | Notes |
| --- | --- | --- |
| Plus Jakarta Sans (variable) | ✅ Self-hosted | `@fontsource-variable/plus-jakarta-sans`. |
| Playfair Display (variable) | ✅ Self-hosted | `@fontsource-variable/playfair-display`. |

No third-party font CDN is used (privacy + reliability).

---

## 9. Quality bar for any new asset

- Export at 1× and 2× where raster; prefer SVG for icons and brand marks.
- Optimize raster assets (WebP/AVIF) and keep hero images small enough for mobile
  data.
- Provide `alt` text or `aria-hidden` for decorative art.
- Respect `prefers-reduced-motion` for any animation.
- Confirm the asset is licensed for commercial use and, for people, that consent
  exists.
- Add a row to this checklist when you add an asset, and note where it lives.

---

## 10. Pre-launch asset sign-off

- [ ] Icon set complete (favicon, apple icon, maskable PWA icons).
- [ ] OG/Twitter images render correctly in preview tools.
- [ ] No stock faces presented as members or testimonials anywhere.
- [ ] Email logo hosted on the production domain.
- [ ] All images optimized and have sensible `alt` text.
- [ ] Legal/brand placeholders replaced.
