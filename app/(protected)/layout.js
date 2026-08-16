import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// This layout wraps every route under app/(protected)/ — currently just
// /dashboard, but any future protected route nests here automatically.
//
// Why this exists ALONGSIDE proxy.js (see lib/supabase/proxy.js + root
// proxy.js) rather than instead of it:
//   - proxy.js is the real security boundary. It runs before this layout,
//     on the edge/node runtime, and redirects unauthenticated requests
//     before any React rendering happens at all.
//   - This layout is a second, redundant check at the React tree level.
//     It exists so that IF proxy's matcher config is ever misconfigured
//     or bypassed, a logged-out user still can't get a rendered dashboard
//     — they get redirected here instead. Defense in depth, not decoration.
//   - Neither of these replaces RLS. Even if both checks were somehow
//     skipped, Supabase's row-level security policies (see
//     supabase/policies.sql) are what actually stop one user from reading
//     another user's time_entries. This layout is about UX/routing, RLS
//     is about data isolation.
//
// This is a Server Component (no "use client") — the session check runs
// on the server, so a logged-out user never even receives the dashboard's
// HTML, rather than receiving it and being redirected client-side after
// a flash of content.
export default async function ProtectedLayout({ children }) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return <>{children}</>;
}