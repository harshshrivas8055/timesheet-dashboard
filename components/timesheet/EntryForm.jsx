"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { entrySchema } from "@/lib/validation/entrySchema";
import { CATEGORIES } from "@/lib/constants";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

// initialValues = null            -> "add" mode
// initialValues = { ...entry }    -> "edit" mode, form is pre-filled
//
// Field names deliberately match the `time_entries` table columns exactly
// (description, hours, entry_date, category, billable) so the values this
// form produces can be passed straight into addEntry()/updateEntry() in
// useTimeEntries without any remapping.
export default function EntryForm({ initialValues, onSubmit, onClose }) {
  const isEditing = Boolean(initialValues);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(entrySchema),
    defaultValues: {
      description: initialValues?.description ?? "",
      hours: initialValues?.hours ?? "",
      entry_date: initialValues?.entry_date ?? new Date().toISOString().slice(0, 10),
      category: initialValues?.category ?? CATEGORIES[0],
      billable: initialValues?.billable ?? true,
    },
  });

  // Small accessibility touch: Escape closes the modal, same as clicking
  // the overlay or the Cancel button.
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleFormSubmit(values) {
    await onSubmit(values);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-lg bg-white p-6 shadow-lg dark:bg-neutral-900"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="entry-form-title"
      >
        <h2
          id="entry-form-title"
          className="mb-4 text-lg font-semibold text-neutral-900 dark:text-neutral-50"
        >
          {isEditing ? "Edit entry" : "Log hours"}
        </h2>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="description"
              className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              Description
            </label>
            <Input
              id="description"
              placeholder="e.g. Homepage redesign review"
              aria-invalid={!!errors.description}
              {...register("description")}
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="hours"
                className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
              >
                Hours
              </label>
              <Input
                id="hours"
                type="number"
                step="0.25"
                min="0"
                aria-invalid={!!errors.hours}
                {...register("hours")}
              />
              {errors.hours && (
                <p className="mt-1 text-sm text-red-600">{errors.hours.message}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="entry_date"
                className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
              >
                Date
              </label>
              <Input
                id="entry_date"
                type="date"
                aria-invalid={!!errors.entry_date}
                {...register("entry_date")}
              />
              {errors.entry_date && (
                <p className="mt-1 text-sm text-red-600">{errors.entry_date.message}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="category"
              className="mb-1 block text-sm font-medium text-neutral-700 dark:text-neutral-300"
            >
              Category
            </label>
            <select
              id="category"
              aria-invalid={!!errors.category}
              className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-50"
              {...register("category")}
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && (
              <p className="mt-1 text-sm text-red-600">{errors.category.message}</p>
            )}
          </div>

          <label className="flex items-center gap-2 text-sm text-neutral-700 dark:text-neutral-300">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-neutral-300"
              {...register("billable")}
            />
            Billable
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving…" : isEditing ? "Save changes" : "Add entry"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}