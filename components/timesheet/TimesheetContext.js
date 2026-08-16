"use client";

import { createContext, useContext } from "react";

// This is the actual reason a compound component needs a context here at
// all: Row and the header's column-label strip must render the exact same
// grid-template-columns, or the description/hours/date/category/billable
// columns won't line up. Without a shared source of truth, that class
// string would need to be hand-copied into multiple files and would
// silently drift the moment one of them changes.
//
// Columns: description (flexible) | hours | date | category | billable toggle | actions
// Note: intentionally does NOT include the `grid` display utility itself —
// only column/gap/alignment. That's so each consumer can compose its own
// display value: TimesheetRow always shows (`grid ${gridClass}`), while
// TimesheetHeader's column-label strip is hidden on mobile
// (`hidden ${gridClass} sm:grid`). Baking `grid` into this constant would
// make that second case set `display: grid` and `display: none` on the
// same element at the same breakpoint — a real conflict, not just untidy.
export const TIMESHEET_GRID_CLASS =
  "grid-cols-[1fr_4rem_5.5rem_7.5rem_5.5rem_3.5rem] items-center gap-3";

const TimesheetContext = createContext(null);

export function TimesheetProvider({ children }) {
  return (
    <TimesheetContext.Provider value={{ gridClass: TIMESHEET_GRID_CLASS }}>
      {children}
    </TimesheetContext.Provider>
  );
}

// Enforces the compound-component contract: Timesheet.Row/.Header/.Footer
// only work nested inside <Timesheet>. Failing loudly here beats a
// confusing "cannot read property of undefined" deeper in a consumer's
// styling code.
export function useTimesheetContext() {
  const context = useContext(TimesheetContext);
  if (!context) {
    throw new Error(
      "Timesheet.* subcomponents must be rendered inside <Timesheet>. " +
        "Wrap them like: <Timesheet><Timesheet.Row ... /></Timesheet>."
    );
  }
  return context;
}