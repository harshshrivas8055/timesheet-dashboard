import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

// Used from Server Components (e.g. app/(protected)/layout.js) and any
// future Server Actions. `cookies()` is async in current Next.js, so this
// function is async too — every call site does `await createClient()`.
//
// The try/catch around setAll is the standard @supabase/ssr pattern: a
// plain Server Component is technically not allowed to write cookies at
// all (only Server Actions and Route Handlers can). Calling setAll from a
// Server Component throws, which we swallow here — it's safe to ignore
// specifically because proxy.js is what actually refreshes the session on
// every request; this client only needs write access in the contexts
// where Next.js permits it.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Called from a Server Component with no write access to
            // cookies — safe to ignore because proxy.js refreshes the
            // session on every request anyway.
          }
        },
      },
    }
  );
}