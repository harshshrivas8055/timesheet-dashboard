import "./globals.css";
import { ThemeProvider } from "next-themes";

export const metadata = {
  title: "Timesheet Dashboard",
  description: "Log and track billable hours against weekly targets.",
};

// Note vs. the original plan: this wraps ThemeProvider only, not a
// separate AuthProvider. Auth state is handled by useAuth.js instead,
// which each component that needs it (currently just AuthHeader) calls
// directly via its own Supabase subscription — see the comment in
// lib/hooks/useAuth.js for why a shared context wasn't worth adding yet.
//
// suppressHydrationWarning on <html> is required by next-themes: it sets
// class="dark" (or not) via an inline script that runs before React
// hydrates, specifically to avoid a flash of the wrong theme on load.
// That means the server-rendered class and the client's first-paint class
// can legitimately differ for one instant — this tells React that
// specific mismatch is expected, not a bug to warn about.
export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-white text-neutral-900 dark:bg-neutral-950 dark:text-neutral-50">
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}