-- =============================================================================
-- Abuja Connect Spot — development / first-run seed
--
-- This file intentionally contains NO fake members, testimonials or success
-- stories. Success stories stay hidden until an admin publishes a real,
-- consented story through the admin dashboard.
-- =============================================================================

insert into public.areas (name, lat, lng, featured, blurb)
values
  ('Maitama', 9.086, 7.495, true, 'Quiet, leafy streets and upscale lounges.'),
  ('Wuse 2', 9.078, 7.476, true, 'Buzzing restaurants, rooftops and nightlife.'),
  ('Garki', 9.033, 7.483, true, 'Central, connected and always alive.'),
  ('Asokoro', 9.045, 7.528, true, 'Calm hills and a more discreet pace.'),
  ('Gwarinpa', 9.107, 7.404, true, 'Space, greenery and great local spots.'),
  ('Jabi', 9.067, 7.427, true, 'Lakeside evenings and lively hangouts.'),
  ('Utako', 9.064, 7.449, true, 'Work, food and after-dark energy.'),
  ('Wuye', 9.055, 7.452, true, 'A growing favourite for young professionals.'),
  ('Life Camp', 9.087, 7.405, false, 'Relaxed residential living.'),
  ('Katampe', 9.094, 7.465, false, 'Hillside views and new estates.'),
  ('Guzape', 9.055, 7.520, false, 'Quiet, elevated and scenic.'),
  ('Central Area', 9.057, 7.495, false, 'The heart of the city.'),
  ('Apo', 9.003, 7.480, false, 'Friendly neighbourhood energy.'),
  ('Durumi', 9.030, 7.470, false, 'Close to everything, easy to love.'),
  ('Mabushi', 9.070, 7.460, false, 'Business by day, cosy by night.'),
  ('Lugbe', 8.958, 7.377, false, 'Airport-side and growing fast.'),
  ('Kubwa', 9.158, 7.324, false, 'Big community, big hearts.'),
  ('Jikwoyi', 9.016, 7.558, false, 'A quieter edge of the capital.'),
  ('Other (Abuja)', 9.057, 7.495, false, 'Somewhere else in the FCT.')
on conflict (name) do update set
  lat = excluded.lat,
  lng = excluded.lng,
  featured = excluded.featured,
  blurb = excluded.blurb;

-- Monthly and 3-month plans are active at launch. The 6-month plan stays off.
insert into public.plans (code, name, amount_kobo, "interval", interval_months, active)
values
  ('premium_monthly', 'Premium Monthly', 2000000, 'monthly', 1, true),
  ('premium_quarterly', 'Premium 3 Months', 5500000, 'quarterly', 3, true),
  ('premium_semiannual', 'Premium 6 Months', 10000000, 'semiannual', 6, false)
on conflict (code) do update set
  name = excluded.name,
  amount_kobo = excluded.amount_kobo,
  "interval" = excluded."interval",
  interval_months = excluded.interval_months,
  active = excluded.active;

insert into public.app_settings (key, value)
values
  ('announcement', '{"enabled": false, "message": ""}'::jsonb),
  ('feature_flags', '{"multiMonthPlans": true, "videoDates": true, "incognito": false, "stories": true, "pushNotifications": true}'::jsonb),
  ('pricing_note', '{"text": ""}'::jsonb)
on conflict (key) do nothing;

insert into public.faqs (question, answer, category, position, published)
select v.question, v.answer, v.category, v.position, v.published
from (values
  ('What does membership cost?', 'Membership is ₦20,000 per month, or ₦55,000 for 3 months. Full access includes discovery, chat and video dates. There are no credit packs, boosts or pay-per-message fees.', 'Membership', 1, true),
  ('Why is membership paid?', 'A paid membership helps us fund human moderation, verification and scam prevention — which means fewer bots, fewer fake profiles and a more intentional community. You can create an account and build your profile before paying; full access starts after your subscription is active.', 'Membership', 2, true),
  ('How does verification work?', 'You take a live selfie in the app using a random pose prompt. A human moderator compares it with your profile photos and approves or rejects it. You can also optionally verify a government ID for a higher trust badge. Phone codes for Nigeria, the US, UK, Canada and France are supported.', 'Trust & safety', 3, true),
  ('Can I look around before paying?', 'Yes. You can create an account, complete the 18+ age check and preview how discovery works for free. Likes, full discovery, chat and video dates need an active membership. You always see the price and renewal terms before checkout.', 'Membership', 4, true),
  ('How do I cancel my subscription?', 'Sign in, open Billing, and choose Cancel subscription. Your access continues until the end of the period you have already paid for, and you will not be charged again. You can also email support and we will help you cancel.', 'Billing', 5, true),
  ('Will people see my exact location?', 'No. We only show your chosen area and an approximate distance band. Your exact coordinates are never displayed to other members, and you can hide your online status.', 'Privacy', 6, true),
  ('What payment methods can I use?', 'Payments are processed securely by Paystack. You can pay with a debit or credit card, bank transfer or USSD. We verify every payment on our server; your card details never pass through our servers and we do not store them.', 'Billing', 7, true),
  ('How do I report someone?', 'Use the report button on a profile or inside a chat, choose the closest reason and add any details. You can also block or unmatch immediately. Reports go to our moderation queue, and we do not tell the other person who reported them.', 'Trust & safety', 8, true),
  ('Do you offer refunds?', 'Your first payment has a 7-day money-back guarantee. Email support within 7 days of that payment and we will refund it. You can also cancel any time and keep access until the end of the paid period. See the Refund Policy for full terms.', 'Billing', 9, true),
  ('How is my data protected?', 'We follow the Nigeria Data Protection Act 2023. We collect only what we need, restrict access with row-level security, and give you tools to export or delete your data. Read our Privacy Policy for the full details and your rights.', 'Privacy', 10, true),
  ('What if nobody is near me?', 'Abuja is our home base, but membership is open internationally. You can choose an Abuja neighbourhood or a country such as the United States, United Kingdom, Canada or France. We would rather wait for a real match than fill the app with fake profiles.', 'Discovery', 11, true)
) as v(question, answer, category, position, published)
where not exists (
  select 1 from public.faqs f where f.question = v.question
);
