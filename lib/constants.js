// Single source of truth for the three fixed categories. Used by:
//   - EntryForm.jsx        (the <select> options)
//   - SearchFilter.jsx     (category filter dropdown, via dashboard/page.js
//                            which prepends "All")
//   - entrySchema.js        (z.enum(CATEGORIES) — validation matches the UI)
//   - supabase/schema.sql   (the CHECK constraint uses the same three
//                            literal strings — keep these in sync manually
//                            if you ever add a category, since SQL can't
//                            import this file)
export const CATEGORIES = ["Development", "Design", "Client Meeting"];

// Mirrors the default in supabase/schema.sql's user_settings table
// (weekly_target_hours default 40). Only used client-side as a fallback
// before the real value loads from Supabase — see useTimeEntries.js.
export const DEFAULT_WEEKLY_TARGET_HOURS = 40;