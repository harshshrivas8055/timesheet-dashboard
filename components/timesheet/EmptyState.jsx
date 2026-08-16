import Button from "@/components/ui/Button";

// hasEntries distinguishes two genuinely different situations that the
// requirements otherwise lump together as "empty state when no logs exist":
//   - hasEntries === false : the user has never logged anything. Show a
//     prompt to add their first entry.
//   - hasEntries === true  : the user has entries, but the current search
//     term / category filter matched none of them. Prompting "log your
//     first entry" here would be misleading — they already have entries,
//     they just can't see them right now. Point at the filter instead.
export default function EmptyState({ hasEntries, onAddClick }) {
  if (hasEntries) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 px-4 py-12 text-center">
        <p className="text-sm font-medium text-neutral-900 dark:text-neutral-50">
          No entries match your filters
        </p>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Try a different search term or switch the category back to &ldquo;All&rdquo;.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <p className="text-sm font-medium text-neutral-900 dark:text-neutral-50">
        No hours logged yet
      </p>
      <p className="max-w-xs text-sm text-neutral-500 dark:text-neutral-400">
        Log your first entry to start tracking billable hours against your
        weekly target.
      </p>
      {onAddClick && (
        <Button onClick={onAddClick} size="sm" className="mt-1">
          + Log hours
        </Button>
      )}
    </div>
  );
}