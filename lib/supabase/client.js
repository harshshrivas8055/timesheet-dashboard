import { createBrowserClient } from "@supabase/ssr";

// Used from Client Components only (LoginForm, SignupForm, useAuth,
// useTimeEntries, etc). Reads/writes the session via cookies automatically
// — that's the whole point of @supabase/ssr over the plain supabase-js
// client, since it keeps the browser and server in sync on the same
// cookie-based session rather than each holding a separate copy in
// localStorage.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}