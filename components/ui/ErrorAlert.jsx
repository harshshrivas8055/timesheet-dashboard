// message = null/undefined renders nothing, so callers can do
// {error && <ErrorAlert message={error} />} OR just always render
// <ErrorAlert message={error} /> unconditionally — both work.
export default function ErrorAlert({ message }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300"
    >
      {message}
    </div>
  );
}