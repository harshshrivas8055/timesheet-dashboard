import Link from "next/link";
import LoginForm from "@/components/auth/LoginForm";

export const metadata = {
  title: "Log in · Timesheet Dashboard",
};

// This stays a Server Component on purpose — it does no client-side work
// itself, it just lays out the page shell. All interactive logic (form
// state, Supabase auth call, redirects) lives in LoginForm.jsx, which is
// the client component. Keeping the boundary here avoids shipping unnecessary
// client JS for what is otherwise a static page frame.
export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 dark:bg-neutral-950">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Log in to track hours against your projects.
          </p>
        </div>

        <LoginForm />

        <p className="mt-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
          Don&apos;t have an account?{" "}
          <Link
            href="/signup"
            className="font-medium text-neutral-900 underline underline-offset-4 hover:text-neutral-700 dark:text-neutral-50 dark:hover:text-neutral-300"
          >
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}