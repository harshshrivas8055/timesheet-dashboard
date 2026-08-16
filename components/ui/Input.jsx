import { forwardRef } from "react";

// forwardRef here isn't optional styling preference — it's load-bearing.
// react-hook-form's register("fieldName") spreads a `ref` prop onto
// whatever it's attached to, and it needs that ref to point at the real
// DOM <input> so it can read/set its value directly. A plain function
// component would silently drop that ref (or throw a console warning) and
// registered fields would stop working correctly.
const Input = forwardRef(function Input({ className = "", ...props }, ref) {
  return (
    <input
      ref={ref}
      className={`w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-50 dark:placeholder:text-neutral-500 ${className}`}
      {...props}
    />
  );
});

export default Input;