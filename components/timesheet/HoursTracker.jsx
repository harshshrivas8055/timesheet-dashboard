"use client";

import { useMemo } from "react";
import { startOfWeek, endOfWeek, isWithinInterval, parseISO } from "date-fns";

// This is the component the assessment's useMemo requirement is actually
// about: recalculating billableHours/percentage by scanning `entries` is
// cheap here, but the point is to demonstrate the pattern — this only
// recomputes when `entries` or `weeklyTarget` actually change, not on
// every render of the dashboard (e.g. typing in the search box, which
// re-renders the parent but doesn't change these dependencies).
export default function HoursTracker({ entries, weeklyTarget }) {
  const { billableHours, percentage } = useMemo(() => {
    const now = new Date();

    // Design decision (documented for the README): "this week" is defined
    // as a Monday–Sunday calendar week, not a rolling 7-day window. This
    // matches a standard work week rather than resetting mid-week relative
    // to "today".
    const start = startOfWeek(now, { weekStartsOn: 1 });
    const end = endOfWeek(now, { weekStartsOn: 1 });

    const hoursThisWeek = entries
      .filter((entry) => {
        if (!entry.billable) return false;
        const entryDate = parseISO(entry.entry_date);
        return isWithinInterval(entryDate, { start, end });
      })
      .reduce((sum, entry) => sum + Number(entry.hours), 0);

    const target = Number(weeklyTarget) || 0;
    const pct = target > 0 ? (hoursThisWeek / target) * 100 : 0;

    return { billableHours: hoursThisWeek, percentage: pct };
  }, [entries, weeklyTarget]);

  const displayPercentage = Math.round(percentage);
  // Clamp only the visual bar width — the numeric label below is allowed
  // to show >100% so a user who exceeded their target can actually see that.
  const barWidth = Math.min(percentage, 100);
  const isOverTarget = percentage > 100;

  return (
    <div className="rounded-lg border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="mb-2 flex items-baseline justify-between">
        <p className="text-sm font-medium text-neutral-700 dark:text-neutral-300">
          Billable hours this week
        </p>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          {billableHours.toFixed(2)} / {Number(weeklyTarget || 0).toFixed(2)} hrs
        </p>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
        <div
          className={`h-full rounded-full transition-all ${
            isOverTarget
              ? "bg-emerald-500"
              : "bg-neutral-900 dark:bg-neutral-100"
          }`}
          style={{ width: `${barWidth}%` }}
        />
      </div>

      <p className="mt-1 text-right text-xs text-neutral-500 dark:text-neutral-400">
        {displayPercentage}%{isOverTarget ? " — target exceeded" : ""}
      </p>
    </div>
  );
}