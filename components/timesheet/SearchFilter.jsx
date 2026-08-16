import Input from "@/components/ui/Input";

// This component is deliberately "dumb" — it holds no state and does no
// debouncing itself. `searchTerm` updates onChange immediately (every
// keystroke), and it's the PARENT (dashboard/page.js) that runs the raw
// value through useDebounce before using it to filter entries. Debouncing
// here would mean the input itself lags behind what the user typed, which
// feels broken; debouncing the *derived filtered list* instead keeps the
// input snappy while avoiding wasted re-filtering on every keystroke.
export default function SearchFilter({
  searchTerm,
  onSearchChange,
  category,
  onCategoryChange,
  categories,
}) {
  return (
    <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
      <Input
        type="text"
        placeholder="Search descriptions…"
        value={searchTerm}
        onChange={(event) => onSearchChange(event.target.value)}
        aria-label="Search entries by description"
        className="sm:max-w-xs"
      />

      <select
        value={category}
        onChange={(event) => onCategoryChange(event.target.value)}
        aria-label="Filter by category"
        className="rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-50"
      >
        {categories.map((cat) => (
          <option key={cat} value={cat}>
            {cat}
          </option>
        ))}
      </select>
    </div>
  );
}