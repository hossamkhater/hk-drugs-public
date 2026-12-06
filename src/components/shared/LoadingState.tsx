import React from "react";
import { cn } from "@/lib/utils/cn";

export interface LoadingStateProps {
  message?: string;
  className?: string;
  fullScreen?: boolean;
}

/**
 * Reusable Loading State Component
 */
export function LoadingState({
  message = "جاري التحميل...",
  className,
  fullScreen = false,
}: LoadingStateProps) {
  const content = (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 p-6 text-center select-none",
        className
      )}
      role="status"
      aria-live="polite"
    >
      <div className="relative flex items-center justify-center">
        {/* Soft pulse outer ring */}
        <div className="absolute h-12 w-12 rounded-full bg-accent/20 animate-ping" />
        {/* Main spinning indicator */}
        <div className="h-10 w-10 rounded-full border-3 border-border border-t-accent animate-spin" />
      </div>
      <p className="text-sm font-semibold text-text tracking-wide animate-pulse">
        {message}
      </p>
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/90 backdrop-blur-xs">
        {content}
      </div>
    );
  }

  return content;
}
