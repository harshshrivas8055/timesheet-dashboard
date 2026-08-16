import { z } from "zod";
import { CATEGORIES } from "@/lib/constants";

// Mirrors two things at once, deliberately:
//   1. EntryForm.jsx's fields — description, hours, entry_date, category,
//      billable — field-for-field, so this schema can be passed straight
//      to zodResolver() with no remapping.
//   2. The CHECK constraints already enforced in supabase/schema.sql
//      (hours > 0, category in the same three values, description not
//      empty after trimming). Validating here isn't a substitute for the
//      DB constraints — it's the same rule enforced earlier, so the user
//      sees a helpful inline error instead of a raw Postgres error after
//      a failed insert.
export const entrySchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, "Description is required")
    .max(200, "Keep the description under 200 characters"),

  // HTML number inputs hand react-hook-form a string ("5", ""), not a
  // number — z.coerce.number() converts before validating so ".positive()"
  // actually runs against a numeric value instead of failing on the string
  // type itself.
  hours: z.coerce
    .number({ invalid_type_error: "Enter a number of hours" })
    .positive("Hours must be greater than 0")
    .max(24, "A single entry can't exceed 24 hours"),

  entry_date: z.string().min(1, "Date is required"),

  category: z.enum(CATEGORIES, {
    errorMap: () => ({ message: "Choose a valid category" }),
  }),

  billable: z.boolean(),
});