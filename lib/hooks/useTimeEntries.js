"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { DEFAULT_WEEKLY_TARGET_HOURS } from "@/lib/constants";

// Owns the full data lifecycle for the dashboard: fetching this user's
// entries + their weekly target, and every mutation (add/edit/toggle).
// Everything returned here matches the contract dashboard/page.js already
// expects: { entries, weeklyTarget, loading, error, addEntry, updateEntry,
// toggleBillable }.
export function useTimeEntries() {
  const [entries, setEntries] = useState([]);
  const [weeklyTarget, setWeeklyTarget] = useState(DEFAULT_WEEKLY_TARGET_HOURS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    const supabase = createClient();

    // RLS (supabase/policies.sql) already scopes both of these queries to
    // auth.uid() at the database level — there's no .eq("user_id", ...)
    // here because it would be redundant at best; a user physically cannot
    // read another user's rows no matter what client-side filter is (or
    // isn't) applied. This is the isolation guarantee, not a UI nicety.
    const [entriesResult, settingsResult] = await Promise.all([
      supabase
        .from("time_entries")
        .select("*")
        .order("entry_date", { ascending: false }),
      supabase.from("user_settings").select("weekly_target_hours").single(),
    ]);

    if (entriesResult.error || settingsResult.error) {
      setError(
        entriesResult.error?.message ||
          settingsResult.error?.message ||
          "Something went wrong loading your timesheet."
      );
      setLoading(false);
      return;
    }

    setEntries(entriesResult.data ?? []);
    setWeeklyTarget(
      settingsResult.data?.weekly_target_hours ?? DEFAULT_WEEKLY_TARGET_HOURS
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    // fetchAll's first two statements (setLoading(true), setError(null))
    // are synchronous setState calls, which react-hooks/set-state-in-effect
    // flags on principle (a setState synchronously inside an effect can
    // cascade into an extra render). In practice it's a no-op cascade here
    // — loading/error already start at true/null on mount — and fetchAll
    // is also the same function refetch() exposes below, so those
    // setState calls are load-bearing for manual refetches, not just this
    // initial call. There's no Suspense/RSC alternative available to a
    // "use client" hook that has to run the Supabase *browser* client, so
    // this is an intentional, narrowly-scoped suppression rather than a
    // rewrite.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAll();
  }, [fetchAll]);

  async function addEntry(values) {
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setError("You must be logged in to add an entry.");
      return;
    }

    const { data, error: insertError } = await supabase
      .from("time_entries")
      .insert({ ...values, user_id: user.id })
      .select()
      .single();

    if (insertError) {
      setError(insertError.message);
      return;
    }

    setEntries((prev) => [data, ...prev]);
  }

  async function updateEntry(id, values) {
    const supabase = createClient();
    const { data, error: updateError } = await supabase
      .from("time_entries")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setEntries((prev) => prev.map((entry) => (entry.id === id ? data : entry)));
  }

  async function toggleBillable(id, nextBillable) {
    // Optimistic update: flip the UI immediately, reconcile with the
    // server after. Toggling billable status is a frequent, low-risk
    // action — waiting on a round trip before reflecting it would make
    // a one-click toggle feel sluggish for no real safety benefit.
    setEntries((prev) =>
      prev.map((entry) =>
        entry.id === id ? { ...entry, billable: nextBillable } : entry
      )
    );

    const supabase = createClient();
    const { data, error: toggleError } = await supabase
      .from("time_entries")
      .update({ billable: nextBillable })
      .eq("id", id)
      .select()
      .single();

    if (toggleError) {
      // Roll back the optimistic flip rather than leaving the UI showing
      // a state the database actually rejected.
      setEntries((prev) =>
        prev.map((entry) =>
          entry.id === id ? { ...entry, billable: !nextBillable } : entry
        )
      );
      setError(toggleError.message);
      return;
    }

    setEntries((prev) => prev.map((entry) => (entry.id === id ? data : entry)));
  }

  return {
    entries,
    weeklyTarget,
    loading,
    error,
    addEntry,
    updateEntry,
    toggleBillable,
    refetch: fetchAll,
  };
}