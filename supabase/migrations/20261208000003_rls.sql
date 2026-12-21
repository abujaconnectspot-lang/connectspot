-- =============================================================================
-- Abuja Connect Spot — Row Level Security
-- Migration 0003
--
-- Principles:
--   * Members can read and edit their own rows.
--   * Other members are only visible through the privacy-safe views
--     public.public_profiles / public.public_photos.
--   * Money, roles, verification badges and onboarding state are written by
--     server routes using the service role after an explicit authorisation check.
--   * Service-role requests bypass RLS by design.
-- =============================================================================

alter table public.areas enable row level security;
alter table public.profiles enable row level security;
alter table public.photos enable row level security;
alter table public.preferences enable row level security;
alter table public.likes enable row level security;
alter table public.passes enable row level security;
alter table public.matches enable row level security;
alter table public.match_reads enable row level security;
alter table public.messages enable row level security;
alter table public.video_sessions enable row level security;
alter table public.blocks enable row level security;
alter table public.reports enable row level security;
alter table public.verification_requests enable row level security;
alter table public.saved_profiles enable row level security;
alter table public.plans enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;
alter table public.webhook_events enable row level security;
alter table public.notifications enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.stories enable row level security;
alter table public.success_stories enable row level security;
alter table public.faqs enable row level security;
alter table public.app_settings enable row level security;
alter table public.consents enable row level security;
alter table public.audit_log enable row level security;

-- -----------------------------------------------------------------------------
-- Areas / plans / settings
-- -----------------------------------------------------------------------------
drop policy if exists "areas are public" on public.areas;
create policy "areas are public" on public.areas
  for select to anon, authenticated using (true);

drop policy if exists "plans are public" on public.plans;
create policy "plans are public" on public.plans
  for select to anon, authenticated using (true);

drop policy if exists "settings are public" on public.app_settings;
create policy "settings are public" on public.app_settings
  for select to anon, authenticated using (true);

drop policy if exists "admins manage settings" on public.app_settings;
create policy "admins manage settings" on public.app_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- Profiles
-- -----------------------------------------------------------------------------
drop policy if exists "members read own profile" on public.profiles;
create policy "members read own profile" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_moderator());

drop policy if exists "members update own profile" on public.profiles;
create policy "members update own profile" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

drop policy if exists "admins update profiles" on public.profiles;
create policy "admins update profiles" on public.profiles
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- -----------------------------------------------------------------------------
-- Photos
-- -----------------------------------------------------------------------------
drop policy if exists "photos read own approved or moderated" on public.photos;
create policy "photos read own approved or moderated" on public.photos
  for select to authenticated
  using (user_id = auth.uid() or moderation_status = 'approved' or public.is_moderator());

drop policy if exists "members add pending photos" on public.photos;
create policy "members add pending photos" on public.photos
  for insert to authenticated
  with check (user_id = auth.uid() and moderation_status = 'pending');

drop policy if exists "moderators update photos" on public.photos;
create policy "moderators update photos" on public.photos
  for update to authenticated
  using (public.is_moderator())
  with check (public.is_moderator());

drop policy if exists "members delete own photos" on public.photos;
create policy "members delete own photos" on public.photos
  for delete to authenticated
  using (user_id = auth.uid() or public.is_moderator());

-- -----------------------------------------------------------------------------
-- Preferences
-- -----------------------------------------------------------------------------
drop policy if exists "members manage own preferences" on public.preferences;
create policy "members manage own preferences" on public.preferences
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- Likes / passes
-- -----------------------------------------------------------------------------
drop policy if exists "members read their likes" on public.likes;
create policy "members read their likes" on public.likes
  for select to authenticated
  using (liker_id = auth.uid() or likee_id = auth.uid() or public.is_moderator());

drop policy if exists "members send likes" on public.likes;
create policy "members send likes" on public.likes
  for insert to authenticated
  with check (liker_id = auth.uid());

drop policy if exists "members remove own likes" on public.likes;
create policy "members remove own likes" on public.likes
  for delete to authenticated
  using (liker_id = auth.uid());

drop policy if exists "members read own passes" on public.passes;
create policy "members read own passes" on public.passes
  for select to authenticated
  using (passer_id = auth.uid());

drop policy if exists "members create passes" on public.passes;
create policy "members create passes" on public.passes
  for insert to authenticated
  with check (passer_id = auth.uid());

drop policy if exists "members remove own passes" on public.passes;
create policy "members remove own passes" on public.passes
  for delete to authenticated
  using (passer_id = auth.uid());

-- -----------------------------------------------------------------------------
-- Matches / read receipts
-- -----------------------------------------------------------------------------
drop policy if exists "members read their matches" on public.matches;
create policy "members read their matches" on public.matches
  for select to authenticated
  using (user_a = auth.uid() or user_b = auth.uid() or public.is_moderator());

drop policy if exists "members read own read receipt" on public.match_reads;
create policy "members read own read receipt" on public.match_reads
  for select to authenticated
  using (user_id = auth.uid() or public.is_moderator());

-- -----------------------------------------------------------------------------
-- Messages
-- -----------------------------------------------------------------------------
drop policy if exists "participants read messages" on public.messages;
create policy "participants read messages" on public.messages
  for select to authenticated
  using (public.is_match_participant(match_id) or public.is_moderator());

drop policy if exists "participants send messages" on public.messages;
create policy "participants send messages" on public.messages
  for insert to authenticated
  with check (sender_id = auth.uid() and public.is_match_participant(match_id));

-- -----------------------------------------------------------------------------
-- Video dates
-- -----------------------------------------------------------------------------
drop policy if exists "participants read video sessions" on public.video_sessions;
create policy "participants read video sessions" on public.video_sessions
  for select to authenticated
  using (public.is_match_participant(match_id) or public.is_moderator());

drop policy if exists "participants create video sessions" on public.video_sessions;
create policy "participants create video sessions" on public.video_sessions
  for insert to authenticated
  with check (created_by = auth.uid() and public.is_match_participant(match_id));

drop policy if exists "participants update video sessions" on public.video_sessions;
create policy "participants update video sessions" on public.video_sessions
  for update to authenticated
  using (public.is_match_participant(match_id))
  with check (public.is_match_participant(match_id));

-- -----------------------------------------------------------------------------
-- Blocks
-- -----------------------------------------------------------------------------
drop policy if exists "members read own blocks" on public.blocks;
create policy "members read own blocks" on public.blocks
  for select to authenticated
  using (blocker_id = auth.uid());

drop policy if exists "members create blocks" on public.blocks;
create policy "members create blocks" on public.blocks
  for insert to authenticated
  with check (blocker_id = auth.uid());

drop policy if exists "members remove own blocks" on public.blocks;
create policy "members remove own blocks" on public.blocks
  for delete to authenticated
  using (blocker_id = auth.uid());

-- -----------------------------------------------------------------------------
-- Reports
-- -----------------------------------------------------------------------------
drop policy if exists "members create reports" on public.reports;
create policy "members create reports" on public.reports
  for insert to authenticated
  with check (reporter_id = auth.uid() and target_user_id <> auth.uid());

drop policy if exists "members read own reports" on public.reports;
create policy "members read own reports" on public.reports
  for select to authenticated
  using (reporter_id = auth.uid() or public.is_moderator());

drop policy if exists "moderators update reports" on public.reports;
create policy "moderators update reports" on public.reports
  for update to authenticated
  using (public.is_moderator())
  with check (public.is_moderator());

-- -----------------------------------------------------------------------------
-- Verification requests
-- -----------------------------------------------------------------------------
drop policy if exists "members create verification requests" on public.verification_requests;
create policy "members create verification requests" on public.verification_requests
  for insert to authenticated
  with check (
    user_id = auth.uid()
    and status = 'pending'
    and reviewed_by is null
  );

drop policy if exists "members read own verification requests" on public.verification_requests;
create policy "members read own verification requests" on public.verification_requests
  for select to authenticated
  using (user_id = auth.uid() or public.is_moderator());

drop policy if exists "moderators update verification requests" on public.verification_requests;
create policy "moderators update verification requests" on public.verification_requests
  for update to authenticated
  using (public.is_moderator())
  with check (public.is_moderator());

-- -----------------------------------------------------------------------------
-- Saved profiles
-- -----------------------------------------------------------------------------
drop policy if exists "members manage saved profiles" on public.saved_profiles;
create policy "members manage saved profiles" on public.saved_profiles
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- Billing (read-only to members; writes are service-role only)
-- -----------------------------------------------------------------------------
drop policy if exists "members read own subscription" on public.subscriptions;
create policy "members read own subscription" on public.subscriptions
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "members read own payments" on public.payments;
create policy "members read own payments" on public.payments
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- -----------------------------------------------------------------------------
-- Notifications
-- -----------------------------------------------------------------------------
drop policy if exists "members read own notifications" on public.notifications;
create policy "members read own notifications" on public.notifications
  for select to authenticated
  using (user_id = auth.uid());

drop policy if exists "members update own notifications" on public.notifications;
create policy "members update own notifications" on public.notifications
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

drop policy if exists "members delete own notifications" on public.notifications;
create policy "members delete own notifications" on public.notifications
  for delete to authenticated
  using (user_id = auth.uid());

drop policy if exists "members manage push subscriptions" on public.push_subscriptions;
create policy "members manage push subscriptions" on public.push_subscriptions
  for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- Editorial content
-- -----------------------------------------------------------------------------
drop policy if exists "published stories are public" on public.stories;
create policy "published stories are public" on public.stories
  for select to anon, authenticated
  using (status = 'published');

drop policy if exists "moderators read all stories" on public.stories;
create policy "moderators read all stories" on public.stories
  for select to authenticated
  using (public.is_moderator());

drop policy if exists "consented success stories are public" on public.success_stories;
create policy "consented success stories are public" on public.success_stories
  for select to anon, authenticated
  using (published = true and consent_confirmed = true);

drop policy if exists "moderators read all success stories" on public.success_stories;
create policy "moderators read all success stories" on public.success_stories
  for select to authenticated
  using (public.is_moderator());

drop policy if exists "published faqs are public" on public.faqs;
create policy "published faqs are public" on public.faqs
  for select to anon, authenticated
  using (published = true);

drop policy if exists "moderators read all faqs" on public.faqs;
create policy "moderators read all faqs" on public.faqs
  for select to authenticated
  using (public.is_moderator());

-- -----------------------------------------------------------------------------
-- Consents / audit log
-- -----------------------------------------------------------------------------
drop policy if exists "members read own consents" on public.consents;
create policy "members read own consents" on public.consents
  for select to authenticated
  using (user_id = auth.uid() or public.is_moderator());

drop policy if exists "members record own consents" on public.consents;
create policy "members record own consents" on public.consents
  for insert to authenticated
  with check (user_id = auth.uid());

drop policy if exists "admins read audit log" on public.audit_log;
create policy "admins read audit log" on public.audit_log
  for select to authenticated
  using (public.is_admin());

-- webhook_events intentionally has RLS enabled with no member policies.
