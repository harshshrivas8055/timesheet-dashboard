-- ============================================================
-- Timesheet Dashboard — Database Schema
-- Run this in the Supabase SQL Editor (or via `supabase db push`)
-- ============================================================

-- Enable UUID generation (usually already enabled on Supabase projects)
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- Table: time_entries
-- One row per logged time entry, owned by the authenticated user
-- who created it (user_id references auth.users).
-- ------------------------------------------------------------
create table if not exists public.time_entries (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  description   text not null check (char_length(trim(description)) > 0),
  hours         numeric(5,2) not null check (hours > 0),
  entry_date    date not null,
  category      text not null check (category in ('Development', 'Design', 'Client Meeting')),
  billable      boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Index to speed up per-user queries (the most common access pattern
-- once RLS is applied, every query is implicitly filtered by user_id)
create index if not exists time_entries_user_id_idx on public.time_entries(user_id);
create index if not exists time_entries_entry_date_idx on public.time_entries(entry_date);

-- ------------------------------------------------------------
-- Table: user_settings
-- Stores per-user preferences, e.g. weekly billable hours target,
-- used by the Hours Tracker progress calculation.
-- ------------------------------------------------------------
create table if not exists public.user_settings (
  user_id             uuid primary key references auth.users(id) on delete cascade,
  weekly_target_hours numeric(5,2) not null default 40,
  updated_at          timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Trigger: keep updated_at fresh on every update
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_time_entries_updated_at on public.time_entries;
create trigger trg_time_entries_updated_at
  before update on public.time_entries
  for each row execute function public.set_updated_at();

drop trigger if exists trg_user_settings_updated_at on public.user_settings;
create trigger trg_user_settings_updated_at
  before update on public.user_settings
  for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- Trigger: auto-create a default user_settings row on signup
-- ------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.user_settings (user_id, weekly_target_hours)
  values (new.id, 40)
  on conflict (user_id) do nothing;
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists trg_on_auth_user_created on auth.users;
create trigger trg_on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();