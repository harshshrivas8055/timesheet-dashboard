// Was an empty file — Timesheet.Footer resolved to `undefined`, so
// rendering <Timesheet.Footer /> in dashboard/page.js crashed the whole
// dashboard with "Element type is invalid... you likely forgot to
// export your component from the file it's defined in."
//
// count = filteredEntries.length, total = entries.length (see
// dashboard/page.js). When a search/category filter is active these
// differ, so we surface both rather than just one number.
export default function TimesheetFooter({ count, total }) {
  const isFiltered = count !== total;

  return (
    <div className="border-t border-neutral-100 px-4 py-2.5 text-xs text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
      {isFiltered
        ? `Showing ${count} of ${total} ${total === 1 ? "entry" : "entries"}`
        : `${total} ${total === 1 ? "entry" : "entries"}`}
    </div>
  );
}