-- =============================================================================
-- Location store + profile location columns
-- =============================================================================

create table if not exists public.countries (
  id text primary key,
  name text not null unique
);

create table if not exists public.regions (
  id text primary key,
  country_id text not null references public.countries(id) on delete cascade,
  name text not null
);

create table if not exists public.areas (
  id text primary key,
  region_id text not null references public.regions(id) on delete cascade,
  name text not null
);

create index if not exists regions_country_idx on public.regions(country_id);
create index if not exists areas_region_idx on public.areas(region_id);

-- Seed countries
insert into public.countries (id, name) values
  ('nigeria', 'Nigeria'),
  ('united-states', 'United States'),
  ('united-kingdom', 'United Kingdom'),
  ('canada', 'Canada'),
  ('ghana', 'Ghana'),
  ('south-africa', 'South Africa')
on conflict (id) do nothing;

-- Seed regions
insert into public.regions (id, country_id, name) values
  ('lagos', 'nigeria', 'Lagos'),
  ('fct', 'nigeria', 'Abuja (FCT)'),
  ('rivers', 'nigeria', 'Rivers'),
  ('ogun', 'nigeria', 'Ogun'),
  ('oyo', 'nigeria', 'Oyo'),
  ('edo', 'nigeria', 'Edo'),
  ('delta', 'nigeria', 'Delta'),
  ('other', 'nigeria', 'Other Nigerian states'),
  ('new-york', 'united-states', 'New York'),
  ('california', 'united-states', 'California'),
  ('texas', 'united-states', 'Texas'),
  ('florida', 'united-states', 'Florida'),
  ('georgia', 'united-states', 'Georgia'),
  ('maryland', 'united-states', 'Maryland'),
  ('other-us', 'united-states', 'Other US states'),
  ('england', 'united-kingdom', 'England'),
  ('scotland', 'united-kingdom', 'Scotland'),
  ('wales', 'united-kingdom', 'Wales'),
  ('northern-ireland', 'united-kingdom', 'Northern Ireland'),
  ('ontario', 'canada', 'Ontario'),
  ('quebec', 'canada', 'Quebec'),
  ('british-columbia', 'canada', 'British Columbia'),
  ('alberta', 'canada', 'Alberta'),
  ('other-ca', 'canada', 'Other Canadian provinces'),
  ('greater-accra', 'ghana', 'Greater Accra'),
  ('ashanti', 'ghana', 'Ashanti'),
  ('eastern', 'ghana', 'Eastern'),
  ('other-gh', 'ghana', 'Other Ghanaian regions'),
  ('gauteng', 'south-africa', 'Gauteng'),
  ('western-cape', 'south-africa', 'Western Cape'),
  ('kwazulu-natal', 'south-africa', 'KwaZulu-Natal'),
  ('other-sa', 'south-africa', 'Other South African provinces')
on conflict (id) do nothing;

-- Add location columns to profiles (keep legacy area)
alter table public.profiles add column if not exists country text;
alter table public.profiles add column if not exists state text;
alter table public.profiles add column if not exists city text;
alter table public.profiles add column if not exists neighbourhood text;
create index if not exists profiles_country_idx on public.profiles(country);
