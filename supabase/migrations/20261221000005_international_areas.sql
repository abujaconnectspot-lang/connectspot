-- Allow international members (US, UK, Canada, France, and others).
insert into public.areas (name, lat, lng, featured, blurb)
values
  ('United States', 39.8283, -98.5795, false, 'Joining from the United States.'),
  ('United Kingdom', 55.3781, -3.4360, false, 'Joining from the United Kingdom.'),
  ('Canada', 56.1304, -106.3468, false, 'Joining from Canada.'),
  ('France', 46.2276, 2.2137, false, 'Joining from France.'),
  ('Other (International)', 0.0, 0.0, false, 'Somewhere else in the world.')
on conflict (name) do update set
  lat = excluded.lat,
  lng = excluded.lng,
  featured = excluded.featured,
  blurb = excluded.blurb;