-- =============================================================================
-- Abuja Connect Spot — functions, triggers and safe read models
-- Migration 0002
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Role helpers. SECURITY DEFINER so they can read profiles without recursing
-- through RLS. They return false for anonymous callers.
-- -----------------------------------------------------------------------------
create or replace function public.current_user_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role = 'admin' from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((select role in ('admin', 'moderator') from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.is_match_participant(p_match_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.matches
    where id = p_match_id
      and (user_a = auth.uid() or user_b = auth.uid())
  );
$$;

-- -----------------------------------------------------------------------------
-- updated_at maintenance
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Profile guard: enforce 18+, protect elevated fields from self-service edits,
-- and keep updated_at accurate. Service-role writes (auth.uid() is null) are
-- allowed to set protected fields; API routes always re-check authorisation.
-- -----------------------------------------------------------------------------
create or replace function public.guard_profile_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.dob is not null and new.dob > (current_date - interval '18 years') then
    raise exception 'You must be at least 18 years old to use Abuja Connect Spot.'
      using errcode = 'check_violation';
  end if;

  if tg_op = 'UPDATE' then
    if auth.uid() is not null and auth.uid() = old.id and not public.is_admin() then
      if new.role is distinct from old.role
        or new.status is distinct from old.status
        or new.verified_selfie is distinct from old.verified_selfie
        or new.verified_id is distinct from old.verified_id
        or new.verified_phone is distinct from old.verified_phone
        or new.phone is distinct from old.phone
        or new.onboarded_at is distinct from old.onboarded_at
        or new.deleted_at is distinct from old.deleted_at
        or new.created_at is distinct from old.created_at then
        raise exception 'Those account fields can only be changed by support.'
          using errcode = 'insufficient_privilege';
      end if;
    end if;
    new.updated_at = now();
  end if;

  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- New auth user → profile row + recorded consents.
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  suggested_name text;
  terms_version text;
begin
  suggested_name := left(
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'New member'
    ),
    40
  );

  insert into public.profiles (id, display_name, status, role)
  values (new.id, suggested_name, 'active', 'member')
  on conflict (id) do nothing;

  terms_version := coalesce(nullif(new.raw_user_meta_data ->> 'terms_version', ''), '2026-01');

  if (new.raw_user_meta_data ->> 'accepted_terms') = 'true' then
    insert into public.consents (user_id, kind, version, accepted)
    values (new.id, 'terms', terms_version, true);
  end if;

  if (new.raw_user_meta_data ->> 'accepted_privacy') = 'true' then
    insert into public.consents (user_id, kind, version, accepted)
    values (new.id, 'privacy', terms_version, true);
  end if;

  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Reciprocal like → match. The pair is stored in canonical UUID order so the
-- unique constraint prevents duplicates. Both members get an in-app notification.
-- -----------------------------------------------------------------------------
create or replace function public.handle_new_like()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  matched_id uuid;
  low_id uuid;
  high_id uuid;
begin
  if not exists (
    select 1 from public.likes
    where liker_id = new.likee_id and likee_id = new.liker_id
  ) then
    return new;
  end if;

  low_id := least(new.liker_id, new.likee_id);
  high_id := greatest(new.liker_id, new.likee_id);

  insert into public.matches (user_a, user_b, status)
  values (low_id, high_id, 'active')
  on conflict (user_a, user_b) do update
    set status = 'active',
        unmatched_at = null,
        unmatched_by = null
  returning id into matched_id;

  insert into public.notifications (user_id, type, payload)
  values
    (new.liker_id, 'match', jsonb_build_object('match_id', matched_id, 'user_id', new.likee_id)),
    (new.likee_id, 'match', jsonb_build_object('match_id', matched_id, 'user_id', new.liker_id));

  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Read receipts. SECURITY DEFINER because members have no UPDATE policy on
-- messages; the participant check below is what authorises the write.
-- -----------------------------------------------------------------------------
create or replace function public.mark_match_read(p_match_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
declare
  now_ts timestamptz := now();
begin
  if auth.uid() is null or not public.is_match_participant(p_match_id) then
    raise exception 'Not a participant in this conversation.'
      using errcode = 'insufficient_privilege';
  end if;

  insert into public.match_reads (match_id, user_id, last_read_at)
  values (p_match_id, auth.uid(), now_ts)
  on conflict (match_id, user_id) do update set last_read_at = excluded.last_read_at;

  update public.messages
  set read_at = now_ts
  where match_id = p_match_id
    and sender_id <> auth.uid()
    and read_at is null;

  return now_ts;
end;
$$;

-- -----------------------------------------------------------------------------
-- Public, privacy-safe read models. The underlying tables are not readable by
-- other members, so private columns (phone, preferences, role, flags) cannot leak.
-- -----------------------------------------------------------------------------
create or replace view public.public_profiles
with (security_invoker = false)
as
select
  p.id,
  p.display_name,
  (extract(year from age(p.dob)))::int as age,
  p.gender,
  p.bio,
  p.area,
  p.intent,
  p.religion,
  p.education,
  p.occupation,
  p.interests,
  p.verified_selfie,
  p.verified_id,
  p.verified_phone,
  case when p.show_online then p.last_active_at else null end as last_active_at,
  p.show_online,
  p.privacy_visibility,
  p.incognito,
  p.created_at
from public.profiles p
where p.status = 'active'
  and p.onboarded_at is not null
  and p.deleted_at is null
  and (
    p.privacy_visibility <> 'hidden'
    or p.id = auth.uid()
    or exists (
      select 1 from public.matches m
      where m.status = 'active'
        and (
          (m.user_a = p.id and m.user_b = auth.uid())
          or (m.user_b = p.id and m.user_a = auth.uid())
        )
    )
  );

create or replace view public.public_photos
with (security_invoker = false)
as
select ph.id, ph.user_id, ph.position, ph.created_at
from public.photos ph
join public.profiles p on p.id = ph.user_id
where ph.moderation_status = 'approved'
  and p.status = 'active'
  and p.onboarded_at is not null
  and p.deleted_at is null;

-- -----------------------------------------------------------------------------
-- Real, database-derived platform counts. Never fabricate these numbers in UI.
-- -----------------------------------------------------------------------------
create or replace function public.platform_stats()
returns table (active_members bigint, verified_members bigint, matches_total bigint)
language sql
stable
security definer
set search_path = public
as $$
  select
    (select count(*) from public.profiles
      where status = 'active' and onboarded_at is not null and deleted_at is null),
    (select count(*) from public.profiles
      where status = 'active' and onboarded_at is not null and deleted_at is null
        and (verified_selfie or verified_id)),
    (select count(*) from public.matches where status = 'active');
$$;

-- -----------------------------------------------------------------------------
-- Discovery RPC. Applies blocks, passes, existing likes/matches and privacy
-- rules server-side. Distance is approximate and only derived from the chosen
-- neighbourhood centroid — exact member coordinates are never stored.
-- -----------------------------------------------------------------------------
create or replace function public.discover_candidates(
  p_age_min int default 18,
  p_age_max int default 99,
  p_areas text[] default null,
  p_intents text[] default null,
  p_religions text[] default null,
  p_education text[] default null,
  p_verified_only boolean default false,
  p_online_now boolean default false,
  p_distance_km int default null,
  p_query text default null,
  p_lat double precision default null,
  p_lng double precision default null,
  p_limit int default 30,
  p_offset int default 0
)
returns table (
  id uuid,
  display_name text,
  age int,
  gender text,
  bio text,
  area text,
  intent text,
  religion text,
  education text,
  occupation text,
  interests text[],
  verified_selfie boolean,
  verified_id boolean,
  verified_phone boolean,
  last_active_at timestamptz,
  show_online boolean,
  distance_km double precision,
  shared_interests text[],
  match_score int,
  liked_you boolean,
  is_saved boolean,
  created_at timestamptz
)
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  viewer uuid := auth.uid();
begin
  if viewer is null then
    return;
  end if;

  return query
  with me as (
    select p.interests
    from public.profiles p
    where p.id = viewer
  ),
  candidates as (
    select
      p.id,
      p.display_name,
      (extract(year from age(p.dob)))::int as age,
      p.gender,
      p.bio,
      p.area,
      p.intent,
      p.religion,
      p.education,
      p.occupation,
      p.interests,
      p.verified_selfie,
      p.verified_id,
      p.verified_phone,
      case when p.show_online then p.last_active_at else null end as last_active_at,
      p.show_online,
      p.created_at,
      case
        when p_lat is not null and p_lng is not null and ar.lat is not null and ar.lng is not null then
          6371 * 2 * asin(
            sqrt(
              power(sin(radians(ar.lat - p_lat) / 2), 2)
              + cos(radians(p_lat)) * cos(radians(ar.lat))
                * power(sin(radians(ar.lng - p_lng) / 2), 2)
            )
          )
        else null
      end as distance_km,
      array(
        select unnest(p.interests)
        intersect
        select unnest(me.interests)
      ) as shared_interests,
      exists (
        select 1 from public.likes l
        where l.liker_id = p.id and l.likee_id = viewer
      ) as liked_you,
      exists (
        select 1 from public.saved_profiles sp
        where sp.user_id = viewer and sp.target_user_id = p.id
      ) as is_saved
    from public.profiles p
    left join public.areas ar on ar.name = p.area
    cross join me
    where p.id <> viewer
      and p.status = 'active'
      and p.onboarded_at is not null
      and p.deleted_at is null
      and p.privacy_visibility <> 'hidden'
      and p.incognito = false
      and p.dob is not null
      and (extract(year from age(p.dob)))::int between p_age_min and p_age_max
      and not exists (
        select 1 from public.blocks b
        where (b.blocker_id = viewer and b.blocked_id = p.id)
           or (b.blocker_id = p.id and b.blocked_id = viewer)
      )
      and not exists (
        select 1 from public.passes ps
        where ps.passer_id = viewer and ps.passed_id = p.id
      )
      and not exists (
        select 1 from public.likes l
        where l.liker_id = viewer and l.likee_id = p.id
      )
      and not exists (
        select 1 from public.matches m
        where m.status = 'active'
          and (
            (m.user_a = viewer and m.user_b = p.id)
            or (m.user_b = viewer and m.user_a = p.id)
          )
      )
      and (p_areas is null or cardinality(p_areas) = 0 or p.area = any(p_areas))
      and (p_intents is null or cardinality(p_intents) = 0 or p.intent = any(p_intents))
      and (p_religions is null or cardinality(p_religions) = 0 or p.religion = any(p_religions))
      and (p_education is null or cardinality(p_education) = 0 or p.education = any(p_education))
      and (not p_verified_only or p.verified_selfie)
      and (not p_online_now or p.last_active_at > now() - interval '15 minutes')
      and (p_query is null or p_query = '' or p.display_name ilike '%' || p_query || '%')
  )
  select
    c.id,
    c.display_name,
    c.age,
    c.gender,
    c.bio,
    c.area,
    c.intent,
    c.religion,
    c.education,
    c.occupation,
    c.interests,
    c.verified_selfie,
    c.verified_id,
    c.verified_phone,
    c.last_active_at,
    c.show_online,
    c.distance_km,
    c.shared_interests,
    (
      40
      + least(30, coalesce(cardinality(c.shared_interests), 0) * 6)
      + case when c.verified_selfie then 15 else 0 end
      + case when c.last_active_at > now() - interval '15 minutes' then 10 else 0 end
    )::int as match_score,
    c.liked_you,
    c.is_saved,
    c.created_at
  from candidates c
  where p_distance_km is null
     or c.distance_km is null
     or c.distance_km <= p_distance_km
  order by match_score desc, c.last_active_at desc nulls last, c.created_at desc
  limit greatest(1, least(p_limit, 60))
  offset greatest(0, p_offset);
end;
$$;

-- -----------------------------------------------------------------------------
-- Housekeeping used by the scheduled cron route. Returns the number of rows
-- whose access lapsed so the job can log it.
-- -----------------------------------------------------------------------------
create or replace function public.expire_lapsed_subscriptions()
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  changed bigint := 0;
  batch bigint;
begin
  update public.subscriptions
  set status = 'expired', updated_at = now()
  where status in ('active', 'canceled')
    and current_period_end is not null
    and current_period_end < now();
  get diagnostics batch = row_count;
  changed := changed + batch;

  update public.subscriptions
  set status = 'expired', updated_at = now()
  where status = 'past_due'
    and grace_period_ends_at is not null
    and grace_period_ends_at < now();
  get diagnostics batch = row_count;
  changed := changed + batch;

  return changed::integer;
end;
$$;

-- -----------------------------------------------------------------------------
-- Triggers
-- -----------------------------------------------------------------------------
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard
  before insert or update on public.profiles
  for each row execute function public.guard_profile_change();

drop trigger if exists subscriptions_updated on public.subscriptions;
create trigger subscriptions_updated
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

drop trigger if exists stories_updated on public.stories;
create trigger stories_updated
  before update on public.stories
  for each row execute function public.set_updated_at();

drop trigger if exists app_settings_updated on public.app_settings;
create trigger app_settings_updated
  before update on public.app_settings
  for each row execute function public.set_updated_at();

drop trigger if exists likes_create_match on public.likes;
create trigger likes_create_match
  after insert on public.likes
  for each row execute function public.handle_new_like();

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- Grants. RLS still applies to every table below (see migration 0003).
-- -----------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;

grant select on public.areas, public.plans, public.stories, public.success_stories,
  public.faqs, public.app_settings to anon, authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.photos to authenticated;
grant select, insert, update, delete on public.preferences to authenticated;
grant select, insert, delete on public.likes to authenticated;
grant select, insert, delete on public.passes to authenticated;
grant select on public.matches, public.match_reads to authenticated;
grant select, insert on public.messages to authenticated;
grant select, insert, update on public.video_sessions to authenticated;
grant select, insert, delete on public.blocks to authenticated;
grant select, insert, update on public.reports to authenticated;
grant select, insert, update on public.verification_requests to authenticated;
grant select, insert, delete on public.saved_profiles to authenticated;
grant select on public.subscriptions, public.payments to authenticated;
grant select, insert, update, delete on public.notifications to authenticated;
grant select, insert, update, delete on public.push_subscriptions to authenticated;
grant select, insert on public.consents to authenticated;
grant select on public.audit_log to authenticated;

grant select on public.public_profiles, public.public_photos to authenticated;

grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_moderator() to authenticated;
grant execute on function public.is_match_participant(uuid) to authenticated;
grant execute on function public.mark_match_read(uuid) to authenticated;
grant execute on function public.platform_stats() to anon, authenticated;
grant execute on function public.discover_candidates(
  int, int, text[], text[], text[], text[], boolean, boolean, int, text,
  double precision, double precision, int, int
) to authenticated;
