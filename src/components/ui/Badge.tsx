import React, { HTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: "primary" | "secondary" | "success" | "warning" | "error" | "outline";
}

/**
 * Clean Status & Metadata Badge (WCAG AA compliant in Light & Dark modes)
 */
export function Badge({
  children,
  variant = "primary",
  className,
  ...props
}: BadgeProps) {
  const variantStyles = {
    primary: "bg-accent/15 text-accent-ink border-accent/30",
    secondary: "bg-muted text-text border-border",
    success:
      "bg-emerald-500/12 text-emerald-700 border-emerald-500/30 dark:text-emerald-300 dark:border-emerald-400/30",
    warning:
      "bg-amber-500/12 text-amber-800 border-amber-500/30 dark:text-amber-300 dark:border-amber-400/30",
    error:
      "bg-rose-500/12 text-rose-700 border-rose-500/30 dark:text-rose-300 dark:border-rose-400/30",
    outline: "border-border text-text-muted bg-transparent",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors",
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
