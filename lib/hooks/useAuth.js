"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// Self-contained on purpose: no separate AuthProvider/context file. Each
// component that calls useAuth() (currently just AuthHeader) gets its own
// getUser() call + onAuthStateChange subscription. For an app this size
// that's a fine trade — a shared context would save one redundant fetch
// but adds a file and a provider to wire into the root layout for
// marginal benefit. If AuthHeader ends up rendered in many places at
// once, that's the point where lifting this into a context would start
// paying for itself.
export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    // Resolve the current user once on mount...
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      setLoading(false);
    });

    // ...then stay in sync with subsequent auth events (token refresh,
    // sign-out, sign-in in another tab) without the component needing to
    // manually refetch.
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    // router.refresh() forces the (protected) layout's server-side
    // getUser() check to re-run — otherwise a cached server-rendered
    // page could still look "logged in" for a moment after sign-out.
    router.push("/login");
    router.refresh();
  }

  return { user, loading, signOut };
}