"use client";

import { TimesheetProvider } from "./TimesheetContext";
import TimesheetHeader from "./TimesheetHeader";
import TimesheetRow from "./TimesheetRow";
import TimesheetFooter from "./TimesheetFooter";

// The compound component root. Deliberately thin — its only two jobs are:
//   1. Provide TimesheetContext so Header/Row/Footer can share the grid
//      column layout (see TimesheetContext.js for why that's needed).
//   2. Render the outer card chrome (border, rounded corners) that
//      visually contains whatever mix of Header / Row / EmptyState /
//      SkeletonRow / Footer the consumer passes as children.
//
// It does NOT map over an `entries` array internally. The consumer
// (app/(protected)/dashboard/page.js) explicitly maps entries to
// <Timesheet.Row> itself:
//
//   <Timesheet>
//     <Timesheet.Header>...</Timesheet.Header>
//     {entries.map(e => <Timesheet.Row key={e.id} entry={e} .../>)}
//     <Timesheet.Footer count={...} total={...} />
//   </Timesheet>
//
// This keeps the API closer to <table><tr/></table> — explicit and
// inspectable — than a black box that hides how rows get rendered.
function Timesheet({ children }) {
  return (
    <TimesheetProvider>
      <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
        {children}
      </div>
    </TimesheetProvider>
  );
}

Timesheet.Header = TimesheetHeader;
Timesheet.Row = TimesheetRow;
Timesheet.Footer = TimesheetFooter;

export default Timesheet;