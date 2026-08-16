import { updateSession } from "@/lib/supabase/proxy";

// Next.js 16 renamed middleware.ts/js to proxy.ts/js (the framework team's
// reasoning: "middleware" was too easily confused with Express.js
// middleware — "proxy" better describes a network boundary in front of
// the app). Same runtime, same request/response APIs, same `config`
// export — only the filename and the exported function name changed from
// `middleware` to `proxy`.
//
// This file is intentionally thin. All the actual session-refresh +
// redirect logic lives in lib/supabase/proxy.js so it's colocated with
// the other Supabase client setup rather than mixed into this top-level
// framework entry point.
export async function proxy(request) {
  return updateSession(request);
}

// Runs on every request EXCEPT static assets and images — those never
// need a session check, and excluding them keeps every genuine page/API
// request fast rather than reprocessing chrome that doesn't change based
// on auth state.
export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};