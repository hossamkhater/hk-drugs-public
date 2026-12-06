"use client";

import React from "react";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/providers/ThemeProvider";
import { cn } from "@/lib/utils/cn";

export interface ThemeToggleProps {
  className?: string;
}

/**
 * Compact Header Theme Toggle (Light <-> Dark Mode)
 *
 * - Sun / Moon icons
 * - Accessible Arabic aria-labels & aria-pressed state
 * - Hydration-safe placeholder footprint before mount
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  if (!mounted) {
    return (
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex h-9 w-9 shrink-0 rounded-xl border border-border bg-surface-elevated",
          className
        )}
      />
    );
  }

  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()}
      onClick={toggleTheme}
      aria-label={isDark ? "التبديل إلى الوضع النهاري" : "التبديل إلى الوضع الليلي"}
      aria-pressed={isDark}
      title={isDark ? "الوضع النهاري" : "الوضع الليلي"}
      className={cn(
        "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated text-text hover:border-accent hover:text-accent-ink active:scale-95 transition-all shadow-2xs touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
        className
      )}
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-accent-soft" />
      ) : (
        <Moon className="h-4 w-4 text-primary dark:text-accent-soft" />
      )}
    </button>
  );
}
