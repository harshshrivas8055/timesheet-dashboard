-- ============================================================
-- Timesheet Dashboard — Row Level Security (RLS) Policies
-- Run this AFTER schema.sql
-- ============================================================

-- ------------------------------------------------------------
-- time_entries
-- ------------------------------------------------------------
alter table public.time_entries enable row level security;

-- SELECT: users can only read their own entries
create policy "time_entries_select_own"
  on public.time_entries
  for select
  using (auth.uid() = user_id);

-- INSERT: users can only create entries for themselves
create policy "time_entries_insert_own"
  on public.time_entries
  for insert
  with check (auth.uid() = user_id);

-- UPDATE: users can only update their own entries
create policy "time_entries_update_own"
  on public.time_entries
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- DELETE: users can only delete their own entries
create policy "time_entries_delete_own"
  on public.time_entries
  for delete
  using (auth.uid() = user_id);

-- ------------------------------------------------------------
-- user_settings
-- ------------------------------------------------------------
alter table public.user_settings enable row level security;

create policy "user_settings_select_own"
  on public.user_settings
  for select
  using (auth.uid() = user_id);

create policy "user_settings_insert_own"
  on public.user_settings
  for insert
  with check (auth.uid() = user_id);

create policy "user_settings_update_own"
  on public.user_settings
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- No delete policy on user_settings — settings are cleaned up
-- automatically via `on delete cascade` when the auth user is removed.