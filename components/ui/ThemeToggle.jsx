"use client";

import { useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

// Nothing to subscribe to — we only need this hook for its two-snapshot
// trick (server snapshot vs. client snapshot), not for actual updates.
function subscribe() {
  return () => {};
}

// next-themes can't know the actual resolved theme until after the
// component mounts in the browser (it reads localStorage / matchMedia,
// neither of which exist during server rendering). Rendering the real
// icon before that would risk a server/client markup mismatch — a
// fixed-size placeholder holds the layout steady and avoids it.
//
// Previously this used useEffect(() => setMounted(true), []), which
// triggers a synchronous setState from inside an effect body (flagged by
// react-hooks/set-state-in-effect — that pattern causes an extra
// cascading render). useSyncExternalStore gives the same "false on the
// server, true after hydration" result without an effect: the server
// snapshot always returns false, the client snapshot always returns
// true, and React reconciles the difference as part of the normal
// hydration pass instead of a follow-up render.
export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );

  if (!mounted) {
    return <div className="h-9 w-9" aria-hidden="true" />;
  }

  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="flex h-9 w-9 items-center justify-center rounded-md text-neutral-600 transition-colors hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}