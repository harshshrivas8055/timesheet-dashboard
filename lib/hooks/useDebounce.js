"use client";

import { useEffect, useState } from "react";

// Generic — used here for the timesheet search box, but doesn't know
// anything about timesheets. Returns `value` itself, delayed: every time
// `value` changes, the pending update is cancelled and rescheduled, so
// only the value that survives `delayMs` without being superseded ever
// actually gets returned. That's what makes it a debounce and not just
// setTimeout-and-forget.
export function useDebounce(value, delayMs = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedValue(value);
    }, delayMs);

    return () => clearTimeout(timeoutId);
  }, [value, delayMs]);

  return debouncedValue;
}