-- =============================================================================
-- Abuja Connect Spot — Realtime
--
-- Adds the tables that the member area streams over Supabase Realtime to the
-- `supabase_realtime` publication. Row Level Security still applies to each
-- streamed row: a member only receives rows they are allowed to `select`.
--
-- `messages` powers live chat; `matches` powers the inbox badge and the
-- "it's a match" moment; `notifications` powers the bell. Add new tables here
-- only after confirming their RLS policies are correct — Realtime honours RLS
-- but will silently drop rows a subscriber is not allowed to read.
-- =============================================================================

do $$
begin
  -- The publication is created by Supabase. Guard for self-hosted Postgres
  -- where it may not exist yet.
  if not exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    create publication supabase_realtime;
  end if;
end $$;

do $$
begin
  -- Adding an already-published table raises duplicate_object; ignore it so the
  -- migration stays idempotent across `db push`, `db reset` and re-runs.
  begin
    alter publication supabase_realtime add table public.messages;
  exception
    when duplicate_object then null;
  end;

  begin
    alter publication supabase_realtime add table public.matches;
  exception
    when duplicate_object then null;
  end;

  begin
    alter publication supabase_realtime add table public.notifications;
  exception
    when duplicate_object then null;
  end;
end $$;

-- Realtime sends only the changed columns for `update` events by default. We
-- want the full row so clients can re-render without a follow-up fetch.
alter table public.messages replica identity full;
alter table public.matches replica identity full;
alter table public.notifications replica identity full;
