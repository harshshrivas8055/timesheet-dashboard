import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

// Called by the root proxy.js (Next.js 16's renamed middleware.js) on
// every matching request. Two jobs:
//   1. Refresh the Supabase session cookie if the access token has
//      expired, so users don't get silently logged out mid-session.
//   2. Redirect unauthenticated requests away from protected routes
//      BEFORE any React rendering happens — this is the real security
//      boundary; app/(protected)/layout.js is a second, redundant check
//      in case this one is ever bypassed by a misconfigured matcher.
//
// IMPORTANT (this is Supabase's own guidance, not just a style note):
// don't add logic between createServerClient(...) and
// supabase.auth.getUser() below. Doing so risks accidentally reading a
// stale user object and randomly logging people out — genuinely easy to
// get wrong and hard to debug, so the ordering here is deliberate.
export async function updateSession(request) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const isAuthRoute =
    request.nextUrl.pathname.startsWith("/login") ||
    request.nextUrl.pathname.startsWith("/signup") ||
    request.nextUrl.pathname.startsWith("/auth");

  if (!user && !isAuthRoute) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  // Must return supabaseResponse as-is (not a new NextResponse) — it
  // carries the refreshed session cookies. Returning anything else here
  // drops the refreshed session and reintroduces random logouts.
  return supabaseResponse;
}