-- =============================================================================
-- Abuja Connect Spot — core schema
-- Migration 0001
--
-- Conventions:
--   * All user-owned rows reference public.profiles(id), which itself references
--     auth.users(id) with ON DELETE CASCADE.
--   * Soft-delete/status columns are used instead of hard deletes for member
--     data so moderation history survives. Auth deletion is handled separately.
--   * No fabricated content is seeded here. See supabase/seed.sql.
-- =============================================================================

create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

-- -----------------------------------------------------------------------------
-- Areas (approximate neighbourhood centroids; exact member location is never
-- stored or shown publicly).
-- -----------------------------------------------------------------------------
create table public.areas (
  name text primary key,
  lat double precision not null,
  lng double precision not null,
  featured boolean not null default false,
  blurb text,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Profiles
-- -----------------------------------------------------------------------------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  dob date,
  gender text check (gender in ('woman', 'man', 'non_binary')),
  looking_for text[] not null default '{}',
  bio text,
  area text references public.areas(name) on update cascade on delete set null,
  intent text check (intent in ('serious', 'casual', 'friendship', 'marriage')),
  religion text,
  education text,
  occupation text,
  interests text[] not null default '{}',
  verified_selfie boolean not null default false,
  verified_id boolean not null default false,
  verified_phone boolean not null default false,
  phone text,
  last_active_at timestamptz not null default now(),
  status text not null default 'active' check (status in ('active', 'suspended', 'banned', 'deleted')),
  role text not null default 'member' check (role in ('member', 'moderator', 'admin')),
  onboarded_at timestamptz,
  deleted_at timestamptz,
  privacy_visibility text not null default 'everyone'
    check (privacy_visibility in ('everyone', 'verified_only', 'hidden')),
  incognito boolean not null default false,
  show_online boolean not null default true,
  notification_preferences jsonb not null default jsonb_build_object(
    'email', true,
    'push', true,
    'matches', true,
    'messages', true,
    'likes', true,
    'billing', true,
    'marketing', false
  ),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index profiles_phone_key on public.profiles (phone) where phone is not null;
create index profiles_status_idx on public.profiles (status, onboarded_at);
create index profiles_last_active_idx on public.profiles (last_active_at desc);
create index profiles_area_idx on public.profiles (area);
create index profiles_display_name_trgm_idx on public.profiles using gin (display_name gin_trgm_ops);

-- -----------------------------------------------------------------------------
-- Photos
-- -----------------------------------------------------------------------------
create table public.photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  path text not null unique,
  position smallint not null default 0 check (position between 0 and 5),
  moderation_status text not null default 'pending'
    check (moderation_status in ('pending', 'approved', 'rejected')),
  moderation_reason text,
  created_at timestamptz not null default now()
);

create index photos_user_idx on public.photos (user_id, position);
create index photos_moderation_idx on public.photos (moderation_status, created_at);

-- -----------------------------------------------------------------------------
-- Discovery preferences (one row per member)
-- -----------------------------------------------------------------------------
create table public.preferences (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  age_min int not null default 18 check (age_min between 18 and 99),
  age_max int not null default 45 check (age_max between 18 and 99),
  areas text[] not null default '{}',
  intents text[] not null default '{}',
  religions text[] not null default '{}',
  education text[] not null default '{}',
  verified_only boolean not null default false,
  distance_km int not null default 50 check (distance_km between 1 and 150),
  updated_at timestamptz not null default now(),
  constraint preferences_age_order check (age_max >= age_min)
);

-- -----------------------------------------------------------------------------
-- Likes, passes, matches
-- -----------------------------------------------------------------------------
create table public.likes (
  liker_id uuid not null references public.profiles(id) on delete cascade,
  likee_id uuid not null references public.profiles(id) on delete cascade,
  type text not null default 'like' check (type in ('like', 'super_like')),
  created_at timestamptz not null default now(),
  primary key (liker_id, likee_id),
  constraint likes_no_self check (liker_id <> likee_id)
);

create index likes_likee_idx on public.likes (likee_id, created_at desc);
create index likes_liker_created_idx on public.likes (liker_id, created_at desc);

create table public.passes (
  passer_id uuid not null references public.profiles(id) on delete cascade,
  passed_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (passer_id, passed_id),
  constraint passes_no_self check (passer_id <> passed_id)
);

create index passes_passer_idx on public.passes (passer_id, created_at desc);

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  user_a uuid not null references public.profiles(id) on delete cascade,
  user_b uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'active' check (status in ('active', 'unmatched')),
  created_at timestamptz not null default now(),
  unmatched_at timestamptz,
  unmatched_by uuid references public.profiles(id) on delete set null,
  constraint matches_order check (user_a < user_b),
  constraint matches_unique unique (user_a, user_b)
);

create index matches_user_a_idx on public.matches (user_a, status);
create index matches_user_b_idx on public.matches (user_b, status);

create table public.match_reads (
  match_id uuid not null references public.matches(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  last_read_at timestamptz not null default now(),
  primary key (match_id, user_id)
);

-- -----------------------------------------------------------------------------
-- Chat
-- -----------------------------------------------------------------------------
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text check (body is null or char_length(body) between 1 and 2000),
  image_path text,
  flagged boolean not null default false,
  flag_reasons text[] not null default '{}',
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint messages_body_or_image check (body is not null or image_path is not null)
);

create index messages_match_created_idx on public.messages (match_id, created_at desc);
create index messages_unread_idx on public.messages (match_id, created_at) where read_at is null;
create index messages_flagged_idx on public.messages (flagged, created_at desc) where flagged;

-- -----------------------------------------------------------------------------
-- Video dates
-- -----------------------------------------------------------------------------
create table public.video_sessions (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  room_name text,
  scheduled_for timestamptz,
  started_at timestamptz,
  ended_at timestamptz,
  status text not null default 'invited'
    check (status in ('invited', 'scheduled', 'accepted', 'declined', 'active', 'ended', 'canceled')),
  created_by uuid not null references public.profiles(id) on delete cascade,
  accepted_at timestamptz,
  created_at timestamptz not null default now()
);

create index video_sessions_match_idx on public.video_sessions (match_id, created_at desc);

-- -----------------------------------------------------------------------------
-- Safety
-- -----------------------------------------------------------------------------
create table public.blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  constraint blocks_no_self check (blocker_id <> blocked_id)
);

create index blocks_blocked_idx on public.blocks (blocked_id);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  target_user_id uuid not null references public.profiles(id) on delete cascade,
  target_type text not null default 'user' check (target_type in ('user', 'message', 'photo')),
  target_id uuid,
  reason text not null check (reason in (
    'fake_profile', 'scam', 'harassment', 'solicitation',
    'inappropriate', 'underage', 'spam', 'other'
  )),
  details text check (details is null or char_length(details) <= 1000),
  status text not null default 'open'
    check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  resolved_by uuid references public.profiles(id) on delete set null,
  resolution_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index reports_status_idx on public.reports (status, created_at);
create index reports_target_idx on public.reports (target_user_id, created_at desc);

create table public.verification_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null check (type in ('selfie', 'id')),
  media_path text not null,
  pose_prompt text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewed_at timestamptz,
  notes text,
  created_at timestamptz not null default now()
);

create index verification_requests_status_idx on public.verification_requests (status, created_at);
create index verification_requests_user_idx on public.verification_requests (user_id, created_at desc);

create table public.saved_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  target_user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, target_user_id),
  constraint saved_no_self check (user_id <> target_user_id)
);

-- -----------------------------------------------------------------------------
-- Billing
-- -----------------------------------------------------------------------------
create table public.plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  amount_kobo int not null check (amount_kobo > 0),
  "interval" text not null check ("interval" in ('monthly', 'quarterly', 'semiannual')),
  interval_months int not null check (interval_months between 1 and 12),
  active boolean not null default true,
  paystack_plan_code text,
  created_at timestamptz not null default now()
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  plan_id uuid references public.plans(id) on delete set null,
  status text not null default 'active'
    check (status in ('active', 'past_due', 'canceled', 'expired')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  grace_period_ends_at timestamptz,
  paystack_customer_code text,
  paystack_subscription_code text,
  paystack_email_token text,
  cancel_at_period_end boolean not null default false,
  canceled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index subscriptions_status_idx on public.subscriptions (status, current_period_end);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  subscription_id uuid references public.subscriptions(id) on delete set null,
  reference text not null unique,
  amount_kobo int not null check (amount_kobo >= 0),
  currency text not null default 'NGN',
  status text not null default 'pending'
    check (status in ('pending', 'success', 'failed', 'refunded')),
  plan_code text,
  paid_at timestamptz,
  raw jsonb,
  created_at timestamptz not null default now()
);

create index payments_user_idx on public.payments (user_id, created_at desc);
create index payments_status_idx on public.payments (status, created_at desc);

create table public.webhook_events (
  id text primary key,
  provider text not null default 'paystack',
  event_type text,
  payload jsonb not null default '{}',
  processed_at timestamptz,
  created_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Notifications
-- -----------------------------------------------------------------------------
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  payload jsonb not null default '{}',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_user_idx on public.notifications (user_id, created_at desc);
create index notifications_unread_idx on public.notifications (user_id, created_at) where read_at is null;

create table public.push_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  user_agent text,
  created_at timestamptz not null default now(),
  last_used_at timestamptz
);

create index push_subscriptions_user_idx on public.push_subscriptions (user_id);

-- -----------------------------------------------------------------------------
-- Editorial content
-- -----------------------------------------------------------------------------
create table public.stories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text not null,
  content text not null,
  category text not null,
  author_name text not null,
  cover_gradient text,
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index stories_status_idx on public.stories (status, published_at desc);

create table public.success_stories (
  id uuid primary key default gen_random_uuid(),
  couple_names text not null,
  story text not null,
  area text,
  consent_confirmed boolean not null default false,
  consent_reference text,
  photo_path text,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  category text not null,
  position int not null default 0,
  published boolean not null default true
);

create index faqs_position_idx on public.faqs (published, position);

create table public.app_settings (
  key text primary key,
  value jsonb not null default '{}',
  updated_at timestamptz not null default now()
);

create table public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('terms', 'privacy', 'marketing', 'photo', 'video')),
  version text not null,
  accepted boolean not null default true,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);

create index consents_user_idx on public.consents (user_id, created_at desc);

create table public.audit_log (
  id bigint generated by default as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  target_type text,
  target_id text,
  metadata jsonb not null default '{}',
  ip_address inet,
  created_at timestamptz not null default now()
);

create index audit_log_created_idx on public.audit_log (created_at desc);
create index audit_log_actor_idx on public.audit_log (actor_id, created_at desc);

-- -----------------------------------------------------------------------------
-- Private storage buckets. All access goes through server-signed URLs.
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('profile-photos', 'profile-photos', false, 8388608, array['image/jpeg','image/png','image/webp','image/avif','image/heic','image/heif','image/tiff']),
  ('chat-images', 'chat-images', false, 8388608, array['image/jpeg','image/png','image/webp','image/avif','image/heic','image/heif','image/tiff']),
  ('verification', 'verification', false, 8388608, array['image/jpeg','image/png','image/webp','image/avif','image/heic','image/heif','image/tiff'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
