-- Idempotent reference data for managed libSQL/Turso.

INSERT INTO areas (name, lat, lng, featured, blurb) VALUES
  ('Maitama', 9.086, 7.495, 1, 'Quiet, leafy streets and upscale lounges.'),
  ('Wuse 2', 9.078, 7.476, 1, 'Buzzing restaurants, rooftops and nightlife.'),
  ('Garki', 9.033, 7.483, 1, 'Central, easy to reach and full of life.'),
  ('Asokoro', 9.045, 7.528, 1, 'Calm streets and a quieter kind of evening.'),
  ('Gwarinpa', 9.107, 7.404, 1, 'A large neighbourhood with a strong community.'),
  ('Jabi', 9.067, 7.427, 1, 'Lakeside walks, galleries and relaxed weekends.'),
  ('Utako', 9.064, 7.449, 1, 'A practical base with plenty of places to meet.'),
  ('Wuye', 9.055, 7.452, 1, 'Close to the city centre, with a local feel.'),
  ('Life Camp', 9.087, 7.405, 0, 'Green, residential and easy-going.'),
  ('Katampe', 9.094, 7.465, 0, 'A quieter part of the capital.'),
  ('Guzape', 9.055, 7.520, 0, 'Leafy streets and a slower pace.'),
  ('Central Area', 9.057, 7.495, 0, 'The heart of Abuja.'),
  ('Apo', 9.003, 7.480, 0, 'Residential, calm and close to the centre.'),
  ('Durumi', 9.030, 7.470, 0, 'A small neighbourhood with a local feel.'),
  ('Mabushi', 9.070, 7.460, 0, 'Close to restaurants and everyday conveniences.'),
  ('Lugbe', 8.958, 7.377, 0, 'A growing area on the edge of the city.'),
  ('Kubwa', 9.158, 7.324, 0, 'Big community, big hearts.'),
  ('Jikwoyi', 9.016, 7.558, 0, 'A quieter edge of the capital.'),
  ('Other (Abuja)', 9.057, 7.495, 0, 'Somewhere else in the FCT.'),
  ('United States', 39.8283, -98.5795, 0, 'Joining from the United States.'),
  ('United Kingdom', 55.3781, -3.4360, 0, 'Joining from the United Kingdom.'),
  ('Canada', 56.1304, -106.3468, 0, 'Joining from Canada.'),
  ('France', 46.2276, 2.2137, 0, 'Joining from France.'),
  ('Other (International)', 0, 0, 0, 'Somewhere else in the world.')
ON CONFLICT (name) DO UPDATE SET
  lat = excluded.lat,
  lng = excluded.lng,
  featured = excluded.featured,
  blurb = excluded.blurb;

INSERT INTO plans (id, code, name, amount_kobo, "interval", interval_months, active) VALUES
  ('10000000-0000-4000-8000-000000000001', 'premium_monthly', 'Premium Monthly', 2000000, 'monthly', 1, 1),
  ('10000000-0000-4000-8000-000000000002', 'premium_quarterly', 'Premium 3 Months', 5500000, 'quarterly', 3, 1),
  ('10000000-0000-4000-8000-000000000003', 'premium_semiannual', 'Premium 6 Months', 10000000, 'semiannual', 6, 0)
ON CONFLICT (code) DO UPDATE SET
  name = excluded.name,
  amount_kobo = excluded.amount_kobo,
  "interval" = excluded."interval",
  interval_months = excluded.interval_months,
  active = excluded.active;

INSERT INTO app_settings (key, value) VALUES
  ('announcement', '{"enabled":false,"message":""}'),
  ('feature_flags', '{"multiMonthPlans":true,"videoDates":true,"incognito":false,"stories":true,"pushNotifications":true}'),
  ('pricing_note', '{"text":""}')
ON CONFLICT (key) DO UPDATE SET value = excluded.value;

INSERT INTO faqs (id, question, answer, category, position, published) VALUES
  ('20000000-0000-4000-8000-000000000001', 'What does membership cost?', '₦20,000 per month. A 3-month plan is ₦55,000, which works out to about ₦18,333 per month. Both include discovery, chat and video dates. There are no credit packs, boosts or pay-per-message fees.', 'Membership', 1, 1),
  ('20000000-0000-4000-8000-000000000002', 'Can I look around before paying?', 'Yes. You can create a profile and explore a limited sample of how discovery works for free. Likes, full discovery, chat and video dates start when your membership is active.', 'Membership', 2, 1),
  ('20000000-0000-4000-8000-000000000003', 'How does verification actually work?', 'You take a live selfie using a random pose prompt. A human moderator compares it with your profile photos before approval. Phone verification uses a one-time code; government ID verification is optional and adds a higher trust badge. Core features require an approved selfie.', 'Safety', 3, 1),
  ('20000000-0000-4000-8000-000000000004', 'How do you handle fake profiles and bad behaviour?', 'Photos and selfies are reviewed by people, not just software. Every profile has a report and block button. Reports go to a moderation queue where a human reviews them. We remove accounts that impersonate people, ask for money or break our Community Guidelines.', 'Safety', 4, 1),
  ('20000000-0000-4000-8000-000000000005', 'What if it is not right for me?', 'Your first payment has a 7-day money-back guarantee. Email support within 7 days of that payment and we will refund it. You can also cancel at any time from Billing and keep access until the end of the period you paid for. See the Refund Policy for the full terms.', 'Billing', 5, 1),
  ('20000000-0000-4000-8000-000000000006', 'How is my private information handled?', 'We follow the Nigeria Data Protection Act 2023. We collect only what the service needs, restrict server access, use short-lived signed links for photos, and never show your exact location to other members. You can export or delete your data. Read the Privacy Policy for details.', 'Privacy', 6, 1),
  ('20000000-0000-4000-8000-000000000007', 'What if nobody is near me?', 'Abuja is our home base, but membership is open internationally. You can choose an Abuja neighbourhood or a country such as the United States, United Kingdom, Canada or France. If your area has few members yet, you can browse nearby areas and wait for a real match rather than padding the app with fake profiles.', 'Discovery', 7, 1),
  ('20000000-0000-4000-8000-000000000008', 'How do I cancel?', 'Sign in, open Billing and choose Cancel subscription. Renewal stops immediately and your access continues until the end of the period you already paid for. You can also email support and we will help.', 'Billing', 8, 1),
  ('20000000-0000-4000-8000-000000000009', 'Is payment secure?', 'Payments are processed by Paystack. Card details go to Paystack''s checkout and never reach our servers. We verify every payment on our server before granting access. We do not store bank details in the app.', 'Billing', 9, 1)
ON CONFLICT (id) DO UPDATE SET
  question = excluded.question,
  answer = excluded.answer,
  category = excluded.category,
  position = excluded.position,
  published = excluded.published;
