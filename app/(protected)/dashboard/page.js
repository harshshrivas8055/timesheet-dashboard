"use client";

import { useMemo, useState } from "react";
import AuthHeader from "@/components/auth/AuthHeader";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ErrorAlert from "@/components/ui/ErrorAlert";
import Button from "@/components/ui/Button";
import Timesheet from "@/components/timesheet/Timesheet";
import SearchFilter from "@/components/timesheet/SearchFilter";
import HoursTracker from "@/components/timesheet/HoursTracker";
import EmptyState from "@/components/timesheet/EmptyState";
import SkeletonRow from "@/components/timesheet/SkeletonRow";
import EntryForm from "@/components/timesheet/EntryForm";
import { useTimeEntries } from "@/lib/hooks/useTimeEntries";
import { useDebounce } from "@/lib/hooks/useDebounce";
import { CATEGORIES } from "@/lib/constants";

export default function DashboardPage() {
  // --- data layer -----------------------------------------------------
  // useTimeEntries owns all Supabase reads/writes for this user (RLS means
  // the query is already scoped server-side, but we still treat `entries`
  // as "this user's entries" everywhere below). It returns the raw,
  // unfiltered list plus the weekly target from user_settings.
  const {
    entries,
    weeklyTarget,
    loading,
    error,
    addEntry,
    updateEntry,
    toggleBillable,
  } = useTimeEntries();

  // --- local UI state ---------------------------------------------------
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null); // null = "add" mode

  // Debounce the raw keystrokes so we're not re-filtering on every
  // character — the filter itself is still done client-side against
  // entries already in memory, no network call is debounced here.
  const debouncedSearch = useDebounce(searchTerm, 300);

  // --- derived list for display ------------------------------------------
  // Intentionally kept separate from the HoursTracker calculation below:
  // search/category filtering is a *display* concern, but billable
  // progress should always reflect ALL of this week's logged hours,
  // regardless of what the user currently has typed in the search box.
  const filteredEntries = useMemo(() => {
    const term = debouncedSearch.trim().toLowerCase();
    return entries.filter((entry) => {
      const matchesSearch =
        term.length === 0 ||
        entry.description.toLowerCase().includes(term);
      const matchesCategory =
        categoryFilter === "All" || entry.category === categoryFilter;
      return matchesSearch && matchesCategory;
    });
  }, [entries, debouncedSearch, categoryFilter]);

  // --- modal handlers -----------------------------------------------------
  function openAddForm() {
    setEditingEntry(null);
    setIsFormOpen(true);
  }

  function openEditForm(entry) {
    setEditingEntry(entry);
    setIsFormOpen(true);
  }

  function closeForm() {
    setIsFormOpen(false);
    setEditingEntry(null);
  }

  async function handleFormSubmit(values) {
    if (editingEntry) {
      await updateEntry(editingEntry.id, values);
    } else {
      await addEntry(values);
    }
    closeForm();
  }

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-neutral-900 dark:text-neutral-50">
              Timesheet
            </h1>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Log and review your logged hours.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <AuthHeader />
          </div>
        </div>

        {error && (
          <div className="mb-4">
            <ErrorAlert message={error} />
          </div>
        )}

        {/* Billable progress always reflects the full entry set, not the
            filtered/searched view — see comment above filteredEntries. */}
        <div className="mb-6">
          <HoursTracker entries={entries} weeklyTarget={weeklyTarget} />
        </div>

        <Timesheet>
          <Timesheet.Header>
            <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <SearchFilter
                searchTerm={searchTerm}
                onSearchChange={setSearchTerm}
                category={categoryFilter}
                onCategoryChange={setCategoryFilter}
                categories={["All", ...CATEGORIES]}
              />
              <Button onClick={openAddForm}>+ Log hours</Button>
            </div>
          </Timesheet.Header>

          {loading && (
            <>
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </>
          )}

          {!loading && !error && filteredEntries.length === 0 && (
            <EmptyState hasEntries={entries.length > 0} onAddClick={openAddForm} />
          )}

          {!loading &&
            filteredEntries.map((entry) => (
              <Timesheet.Row
                key={entry.id}
                entry={entry}
                onEdit={() => openEditForm(entry)}
                onToggleBillable={() => toggleBillable(entry.id, !entry.billable)}
              />
            ))}

          <Timesheet.Footer count={filteredEntries.length} total={entries.length} />
        </Timesheet>
      </div>

      {isFormOpen && (
        <EntryForm
          initialValues={editingEntry}
          onSubmit={handleFormSubmit}
          onClose={closeForm}
        />
      )}
    </div>
  );
}