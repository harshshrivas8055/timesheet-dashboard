// Purely presentational, no state or interactivity — the column widths
// here are intentionally sized to loosely match TimesheetRow's real
// columns (description / hours / date / category / billable toggle) so
// the loading state doesn't visually "jump" once real rows swap in.
export default function SkeletonRow() {
  return (
    <div
      className="flex items-center gap-4 border-b border-neutral-100 px-4 py-3 dark:border-neutral-800"
      aria-hidden="true"
    >
      <div className="h-4 flex-1 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
      <div className="h-4 w-14 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
      <div className="h-4 w-20 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
      <div className="h-4 w-24 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
      <div className="h-4 w-10 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800" />
    </div>
  );
}