import { createBrowserClient } from "@supabase/ssr";

// Used from Client Components only (LoginForm, SignupForm, useAuth,
// useTimeEntries, etc). Reads/writes the session via cookies automatically
// — that's the whole point of @supabase/ssr over the plain supabase-js
// client, since it keeps the browser and server in sync on the same
// cookie-based session rather than each holding a separate copy in
// localStorage.
//
// IMPORTANT: memoized as a module-level singleton. This function is
// called independently from several places (LoginForm, SignupForm,
// AuthHeader, useAuth, useTimeEntries) — calling createBrowserClient()
// fresh each time spins up a separate internal GoTrueClient per caller,
// all writing to the same cookie storage key. Supabase explicitly warns
// against this ("Multiple GoTrueClient instances detected") because it
// causes real, hard-to-diagnose bugs: sign-in immediately after sign-out
// in the same tab can intermittently fail with a generic "Invalid login
// credentials" error, since one stale instance's auth state can race
// against another's. Caching the client here means every caller shares
// the exact same instance, eliminating the race entirely.
let browserClient;

export function createClient() {
  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    );
  }
  return browserClient;
}