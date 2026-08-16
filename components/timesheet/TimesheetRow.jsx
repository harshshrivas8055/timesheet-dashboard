"use client";

import { useTimesheetContext } from "./TimesheetContext";
import Badge from "@/components/ui/Badge";

// entry: { id, description, hours, entry_date, category, billable }
// onEdit: opens EntryForm pre-filled with this entry (handled by parent)
// onToggleBillable: flips billable <-> non-billable for THIS entry only —
// intentionally a separate, one-click action from "Edit", since toggling
// billable status is called out as its own requirement, not something
// that should require opening the full form.
export default function TimesheetRow({ entry, onEdit, onToggleBillable }) {
  const { gridClass } = useTimesheetContext();

  // entry_date is a plain "YYYY-MM-DD" string from Postgres `date`. Appending
  // T00:00:00 avoids the classic off-by-one-day bug where new Date("2026-08-16")
  // is parsed as UTC midnight and then rendered as the previous day in
  // timezones behind UTC.
  const formattedDate = new Date(`${entry.entry_date}T00:00:00`).toLocaleDateString(
    undefined,
    { month: "short", day: "numeric" }
  );

  return (
    <div
      className={`grid ${gridClass} border-b border-neutral-100 px-4 py-3 text-sm last:border-b-0 dark:border-neutral-800`}
    >
      <span
        className="truncate text-neutral-900 dark:text-neutral-50"
        title={entry.description}
      >
        {entry.description}
      </span>

      <span className="text-neutral-600 dark:text-neutral-400">
        {Number(entry.hours).toFixed(2)}h
      </span>

      <span className="text-neutral-600 dark:text-neutral-400">{formattedDate}</span>

      <span>
        <Badge variant="neutral">{entry.category}</Badge>
      </span>

      <button
        type="button"
        onClick={onToggleBillable}
        aria-label={`Mark as ${entry.billable ? "non-billable" : "billable"}`}
        className={`justify-self-start rounded-full px-2 py-0.5 text-xs font-medium transition-colors ${
          entry.billable
            ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
            : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
        }`}
      >
        {entry.billable ? "Billable" : "Non-billable"}
      </button>

      <button
        type="button"
        onClick={onEdit}
        className="justify-self-end text-xs font-medium text-neutral-500 underline-offset-2 hover:text-neutral-900 hover:underline dark:text-neutral-400 dark:hover:text-neutral-50"
      >
        Edit
      </button>
    </div>
  );
}