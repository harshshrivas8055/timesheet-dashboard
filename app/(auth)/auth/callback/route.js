import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// This is what SignupForm.jsx's emailRedirectTo points at. Without this
// route existing, clicking the confirmation link in the email just 404s —
// which is exactly the bug this file fixes. Supabase's email link carries
// a one-time `code` param; this route's only job is to trade that code for
// a real session cookie via exchangeCodeForSession, then send the user
// somewhere useful.
export async function GET(request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/dashboard";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }

  // No code, or the exchange failed (e.g. link already used, expired) —
  // send them to login with a query flag rather than a raw error page.
  // LoginForm doesn't currently read this param; it's here so you can
  // wire up a "your confirmation link expired, please log in" message
  // later without changing this route again.
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
