"use client";

import { useTimesheetContext } from "./TimesheetContext";

// Two stacked pieces:
//   1. A flexible toolbar row — whatever the consumer passes as children
//      (in dashboard/page.js, that's <SearchFilter> + the "+ Log hours"
//      button). Timesheet.Header doesn't know or care what's in there.
//   2. A column-label strip below it, hidden on small screens, that uses
//      the SAME gridClass as TimesheetRow — so "Description / Hours /
//      Date / Category / Billable" lines up with the actual data columns
//      underneath. This is the concrete payoff of sharing TimesheetContext.
export default function TimesheetHeader({ children }) {
  const { gridClass } = useTimesheetContext();

  return (
    <div className="border-b border-neutral-200 dark:border-neutral-800">
      <div className="flex items-center px-4 py-3">{children}</div>

      <div
        className={`hidden ${gridClass} sm:grid border-t border-neutral-100 px-4 py-2 text-xs font-medium uppercase tracking-wide text-neutral-400 dark:border-neutral-800 dark:text-neutral-500`}
      >
        <span>Description</span>
        <span>Hours</span>
        <span>Date</span>
        <span>Category</span>
        <span>Billable</span>
        <span className="justify-self-end">Edit</span>
      </div>
    </div>
  );
}