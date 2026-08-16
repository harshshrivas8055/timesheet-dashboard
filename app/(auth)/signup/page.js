import Link from "next/link";
import SignupForm from "@/components/auth/SignupForm";

export const metadata = {
  title: "Sign up · Timesheet Dashboard",
};

// Same reasoning as app/(auth)/login/page.js: this stays a plain Server
// Component. All interactive state (form fields, zod validation, the
// supabase.auth.signUp() call, post-signup messaging) lives in
// SignupForm.jsx, so this file is just the static page frame.
export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-4 dark:bg-neutral-950">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-semibold text-neutral-900 dark:text-neutral-50">
            Create an account
          </h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            Set up your manager account to start logging hours.
          </p>
        </div>

        <SignupForm />

        <p className="mt-6 text-center text-sm text-neutral-500 dark:text-neutral-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-neutral-900 underline underline-offset-4 hover:text-neutral-700 dark:text-neutral-50 dark:hover:text-neutral-300"
          >
            Log in
          </Link>
        </p>
      </div>
    </main>
  );
}