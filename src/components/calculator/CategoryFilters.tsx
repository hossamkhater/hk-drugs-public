"use client";

import React from "react";
import type { TypeFilter } from "@/types/catalog";

export interface CategoryFiltersProps {
  selectedType: TypeFilter;
  onSelectType: (type: TypeFilter) => void;
  counts?: {
    all: number;
    drugs: number;
    cosmetics: number;
  };
  compact?: boolean;
  className?: string;
}

/**
 * Quick Type Filter Tabs: الكل / الأدوية / العناية والتجميل with accurate counts
 */
export function CategoryFilters({
  selectedType,
  onSelectType,
  counts,
  compact = false,
  className = "",
}: CategoryFiltersProps) {
  const options: { label: string; value: TypeFilter; count?: number }[] = [
    { label: "الكل", value: "all", count: counts?.all },
    { label: "الأدوية", value: 0, count: counts?.drugs },
    { label: "العناية والتجميل", value: 1, count: counts?.cosmetics },
  ];

  return (
    <div
      className={`flex items-center ${
        compact ? "gap-1.5 md:gap-2 py-0.5 md:py-1" : "gap-2 py-1"
      } overflow-x-auto no-scrollbar ${className}`}
      role="tablist"
      aria-label="تصفية حسب النوع"
    >
      {options.map((opt) => {
        const isSelected = selectedType === opt.value;

        return (
          <button
            key={String(opt.value)}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSelectType(opt.value)}
            className={`${
              compact
                ? "min-h-[38px] md:min-h-[42px] px-3 md:px-3.5 text-xs md:text-sm"
                : "min-h-[42px] px-3.5 text-xs sm:text-sm"
            } rounded-xl font-bold transition-all duration-150 select-none active:scale-95 touch-manipulation flex items-center justify-center gap-1.5 shrink-0 ${
              isSelected
                ? "bg-accent text-accent-foreground shadow-xs shadow-accent/25"
                : "bg-surface border border-border text-text-muted hover:bg-muted hover:text-text"
            }`}
          >
            <span>{opt.label}</span>
            {typeof opt.count === "number" && (
              <span
                className={`inline-flex items-center justify-center rounded-lg px-1.5 py-0.2 text-[10px] font-extrabold tnum ${
                  isSelected
                    ? "bg-accent-foreground/15 text-accent-foreground"
                    : "bg-muted text-text-muted"
                }`}
              >
                {opt.count.toLocaleString("ar-EG")}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
