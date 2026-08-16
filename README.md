# Timesheet Dashboard

An internal dashboard where team members log daily work hours against a
project category, track progress toward a weekly billable-hours target,
and manage entries with full auth isolation between users.

## Features

- **Auth** — Sign up / log in via Supabase Auth (email + password). Every
  protected route redirects logged-out users to `/login`.
- **Protected routes, defense in depth** — enforced at three layers:
  the edge proxy (`proxy.js`), a server-side layout guard
  (`app/(protected)/layout.js`), and Postgres Row Level Security as the
  actual data boundary.
- **Auth header** — profile badge (initials + email) and Sign Out.
- **Timesheet log** — search entries by description (debounced, 300ms)
  and filter by category (`Development`, `Design`, `Client Meeting`).
- **Hours tracker** — billable progress for the current Monday–Sunday
  week: `Logged Billable Hours / Weekly Target Hours × 100`, recomputed
  with `useMemo` whenever entries or the target change.
- **Log actions** — add, edit, and toggle any entry between Billable and
  Non-Billable (optimistic toggle with rollback on failure).
- **UI/UX** — loading skeletons, empty states (no entries vs. no filter
  matches), inline error alerts on failed requests, and a dark mode
  toggle (`next-themes`).

## Tech stack

- **Framework**: Next.js 16 (App Router, Turbopack)
- **Auth & data**: Supabase (`@supabase/ssr`), Postgres with RLS —
  every row in `time_entries` / `user_settings` is scoped to
  `auth.uid()`, so one user can never read or write another's data
  regardless of what the client sends.
- **Forms & validation**: `react-hook-form` + `zod`
  (`lib/validation/entrySchema.js`), mirroring the same constraints
  enforced by the database's `CHECK` constraints.
- **Styling**: Tailwind CSS v4
- **UI patterns**: compound components — `<Timesheet>` /
  `<Timesheet.Header>` / `<Timesheet.Row>` / `<Timesheet.Footer>` share
  layout state via `TimesheetContext`.

## Getting started

### 1. Install dependencies

```bash
npm install
```

### 2. Set up Supabase

1. Create a project at [supabase.com](https://supabase.com).
2. In the Supabase SQL Editor, run the two files in `supabase/` **in
   order**:
   - `schema.sql` — creates `time_entries` and `user_settings`, plus a
     trigger that gives every new signup a default 40-hour weekly
     target.
   - `policies.sql` — enables RLS and adds the per-user isolation
     policies. Do not skip this — without it, `time_entries` and
     `user_settings` are unprotected even though the app's queries
     assume isolation is already in place.
3. Copy your project's URL and anon key (Project Settings → API).

### 3. Configure environment variables

Create `.env.local` in the project root:

```bash
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you'll be
redirected to `/login`. Use `/signup` to create an account; depending
on your Supabase Auth settings ("Confirm email"), you'll either be
signed in immediately or asked to confirm via email before logging in.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project structure

```
app/
  (auth)/login, (auth)/signup     — public auth pages
  (auth)/auth/callback            — Supabase email-confirmation redirect
  (protected)/dashboard           — the timesheet dashboard (auth-gated)
components/
  auth/                           — LoginForm, SignupForm, AuthHeader
  timesheet/                      — Timesheet compound component + rows,
                                     search/filter, hours tracker, states
  ui/                             — Button, Input, Badge, ErrorAlert, ThemeToggle
lib/
  hooks/                          — useAuth, useTimeEntries, useDebounce
  supabase/                       — browser / server / proxy Supabase clients
  validation/                     — zod schema for the entry form
supabase/
  schema.sql, policies.sql        — run these against your Supabase project
```

## Notes on scope

- "Category" (Development / Design / Client Meeting) is how work is
  classified in this build — there is no separate `projects` table or
  project picker. If a real multi-project structure is needed later,
  that would mean a `projects` table, a `project_id` FK on
  `time_entries`, an RLS policy scoping it to the owner, and a project
  select in `EntryForm`.
- The weekly Hours Tracker window is a fixed Monday–Sunday calendar
  week (not a rolling 7 days), matching a standard work week.