"use client";

import { useAuth } from "@/lib/hooks/useAuth";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";

// Deliberately takes no props — it reads the current user directly from
// useAuth(), so it can be dropped into any protected page (dashboard now,
// future pages later) without threading a `user` prop down through
// every layout in between.
export default function AuthHeader() {
  const { user, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="h-9 w-24 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800" />
    );
  }

  // No user + not loading = the (protected) layout should already have
  // redirected to /login before this ever renders. This is just a safe
  // fallback, not the primary guard.
  if (!user) return null;

  const initials = user.email?.slice(0, 2).toUpperCase() ?? "??";

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2">
        <Badge>{initials}</Badge>
        <span className="hidden max-w-[10rem] truncate text-sm text-neutral-600 dark:text-neutral-300 sm:inline">
          {user.email}
        </span>
      </div>
      <Button variant="ghost" size="sm" onClick={signOut}>
        Sign out
      </Button>
    </div>
  );
}