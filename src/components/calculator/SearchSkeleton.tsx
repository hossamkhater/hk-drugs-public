"use client";

import React from "react";
import { Loader2 } from "lucide-react";

export interface SearchSkeletonProps {
  count?: number;
  className?: string;
}

export function SearchSkeleton({
  count = 4,
  className = "",
}: SearchSkeletonProps) {
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center gap-2 text-xs font-semibold text-accent-ink px-1 animate-pulse">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        <span>جاري البحث في الدليل المحلي...</span>
      </div>

      {[...Array(count)].map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-border bg-surface p-4 shadow-2xs space-y-3 animate-pulse"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-4 w-12 rounded-full bg-muted" />
              <div className="h-4 w-24 rounded-full bg-muted" />
            </div>
            <div className="h-4 w-10 rounded bg-muted" />
          </div>

          <div className="space-y-1.5">
            <div className="h-5 w-3/4 rounded-lg bg-muted" />
            <div className="h-3.5 w-1/2 rounded-lg bg-muted/70" />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border/70">
            <div className="h-6 w-24 rounded-lg bg-muted" />
            <div className="flex items-center gap-2">
              <div className="h-10 w-20 rounded-xl bg-muted" />
              <div className="h-10 w-20 rounded-xl bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
