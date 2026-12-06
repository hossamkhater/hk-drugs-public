import React, { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils/cn";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  size?: "sm" | "md" | "lg" | "icon";
  isLoading?: boolean;
}

/**
 * Mobile-First Touch-Optimized Button
 *
 * Meets the 48px touch target guideline by default for rapid handheld clicking
 * in busy pharmacy environments, themed with Deep Navy & Mint Teal tokens.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      variant = "primary",
      size = "md",
      isLoading = false,
      disabled,
      children,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      "relative inline-flex items-center justify-center font-bold rounded-xl transition-all duration-150 active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background";

    const variantStyles = {
      primary:
        "bg-accent text-accent-foreground hover:brightness-105 active:brightness-95 shadow-xs shadow-accent/20",
      secondary:
        "bg-primary text-primary-foreground border border-border/40 hover:opacity-95 active:opacity-90 dark:bg-surface-elevated dark:border-border shadow-xs",
      outline:
        "border border-border bg-surface-elevated text-text hover:bg-muted active:bg-muted/80",
      ghost:
        "text-text-muted hover:bg-muted hover:text-text active:bg-muted/80",
      danger:
        "bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 dark:bg-rose-600 dark:hover:bg-rose-500",
    };

    const sizeStyles = {
      sm: "min-h-[38px] px-3 text-xs gap-1.5",
      md: "min-h-[48px] px-4 text-sm gap-2",
      lg: "min-h-[56px] px-6 text-base gap-2.5",
      icon: "min-h-[48px] min-w-[48px] p-0 rounded-xl",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseStyles, variantStyles[variant], sizeStyles[size], className)}
        {...props}
      >
        {isLoading ? (
          <div className="flex items-center gap-2">
            <svg
              className="animate-spin h-4 w-4 text-current"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span>جاري التحميل...</span>
          </div>
        ) : (
          children
        )}
      </button>
    );
  }
);

Button.displayName = "Button";
