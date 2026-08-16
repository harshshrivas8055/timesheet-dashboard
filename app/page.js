import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// "/" never renders anything of its own — it's a traffic director. This
// runs server-side (no "use client"), so the redirect happens before any
// HTML reaches the browser, rather than flashing a page and then bouncing.
//
// Technically redundant with proxy.js, which also checks auth on every
// request — but proxy.js's matcher is about *protecting* routes, and this
// page's job is different: even a logged-IN user hitting "/" needs
// somewhere to go, since there's no dashboard content to show at the root
// path itself.
export default async function RootPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  redirect(user ? "/dashboard" : "/login");
}