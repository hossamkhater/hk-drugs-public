"use client";

import React, { useState, useMemo, useEffect } from "react";
import { LayoutGrid, X, Search, Check } from "lucide-react";
import { normalizeArabic } from "@/lib/utils/arabic";
import type { GroupCount } from "@/types/catalog";

export interface GroupFilterBarProps {
  groups: GroupCount[];
  selectedGroup: string;
  onSelectGroup: (group: string) => void;
  totalCount: number;
  className?: string;
}

/**
 * Therapeutic Category / Group (`g`) Filter Bar + Searchable Modal Picker
 */
export function GroupFilterBar({
  groups,
  selectedGroup,
  onSelectGroup,
  totalCount,
  className = "",
}: GroupFilterBarProps) {
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [groupQuery, setGroupQuery] = useState("");

  useEffect(() => {
    if (!isPickerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsPickerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isPickerOpen]);

  const filteredModalGroups = useMemo(() => {
    const q = normalizeArabic(groupQuery);
    if (!q) return groups;
    return groups.filter((item) => normalizeArabic(item.group).includes(q));
  }, [groups, groupQuery]);

  if (groups.length <= 1 && selectedGroup === "all") {
    return null;
  }

  return (
    <>
      <div className={`flex items-center gap-1.5 ${className}`}>
        {groups.length > 3 && (
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              setGroupQuery("");
              setIsPickerOpen(true);
            }}
            className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-xl border border-border bg-surface-elevated text-text hover:border-accent hover:text-accent-ink text-[11px] font-bold shrink-0 shadow-2xs active:scale-95 transition-all touch-manipulation"
            title="عرض كل التصنيفات والمجموعات"
          >
            <LayoutGrid className="w-3.5 h-3.5 text-accent-ink" />
            <span>التصنيفات ({groups.length.toLocaleString("ar-EG")})</span>
          </button>
        )}

        <div className="flex-1 min-w-0 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => onSelectGroup("all")}
            className={`inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-xl text-[11px] font-bold shrink-0 transition-all active:scale-95 touch-manipulation ${
              selectedGroup === "all"
                ? "bg-primary text-primary-foreground dark:bg-accent dark:text-accent-foreground shadow-2xs"
                : "bg-surface border border-border text-text-muted hover:bg-muted hover:text-text"
            }`}
          >
            <span>كل التصنيفات</span>
            <span className="text-[10px] opacity-80 tnum">
              ({totalCount.toLocaleString("ar-EG")})
            </span>
          </button>

          {groups.map((item) => {
            const isSelected = selectedGroup === item.group;
            return (
              <button
                key={item.group}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() =>
                  onSelectGroup(isSelected ? "all" : item.group)
                }
                className={`inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-xl text-[11px] font-bold shrink-0 transition-all active:scale-95 touch-manipulation ${
                  isSelected
                    ? "bg-primary text-primary-foreground dark:bg-accent dark:text-accent-foreground shadow-2xs"
                    : "bg-surface border border-border text-text-muted hover:bg-muted hover:text-text"
                }`}
              >
                <span>{item.group}</span>
                <span
                  className={`rounded-md px-1 text-[10px] tnum ${
                    isSelected
                      ? "bg-white/15 dark:bg-slate-950/20"
                      : "bg-muted text-text-muted"
                  }`}
                >
                  {item.count.toLocaleString("ar-EG")}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* All Categories Modal Picker */}
      {isPickerOpen && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end sm:justify-center items-center bg-slate-950/60 dark:bg-slate-950/75 backdrop-blur-xs sm:p-4 animate-in fade-in duration-150"
          role="dialog"
          aria-modal="true"
          aria-labelledby="group-picker-title"
        >
          <div
            className="flex-1 w-full sm:hidden"
            onClick={() => setIsPickerOpen(false)}
          />
          <div className="w-full max-w-lg max-h-[85dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-surface border border-border shadow-2xl overflow-hidden">
            <div className="px-4 py-3.5 border-b border-border flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <LayoutGrid className="w-4 h-4 text-accent-ink" />
                <h3
                  id="group-picker-title"
                  className="text-sm font-extrabold text-text"
                >
                  اختر التصنيف أو المجموعة العلاجية ({groups.length.toLocaleString("ar-EG")})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPickerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-xl text-text-muted hover:bg-muted hover:text-text"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-border/70">
              <div className="relative flex items-center">
                <Search className="w-4 h-4 text-text-muted absolute right-3 pointer-events-none" />
                <input
                  type="search"
                  value={groupQuery}
                  onChange={(e) => setGroupQuery(e.target.value)}
                  placeholder="ابحث داخل التصنيفات..."
                  className="w-full h-10 rounded-xl border border-border bg-surface-elevated pr-9 pl-3 text-xs sm:text-sm text-text placeholder:text-text-muted focus:border-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
              <button
                type="button"
                onClick={() => {
                  onSelectGroup("all");
                  setIsPickerOpen(false);
                }}
                className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold transition-colors ${
                  selectedGroup === "all"
                    ? "bg-accent/15 text-accent-ink border border-accent/40"
                    : "hover:bg-muted text-text border border-transparent"
                }`}
              >
                <span className="flex items-center gap-2">
                  {selectedGroup === "all" && <Check className="w-4 h-4" />}
                  <span>كل التصنيفات</span>
                </span>
                <span className="text-xs font-extrabold tnum">
                  {totalCount.toLocaleString("ar-EG")}
                </span>
              </button>

              {filteredModalGroups.map((item) => {
                const isSelected = selectedGroup === item.group;
                return (
                  <button
                    key={item.group}
                    type="button"
                    onClick={() => {
                      onSelectGroup(item.group);
                      setIsPickerOpen(false);
                    }}
                    className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold transition-colors ${
                      isSelected
                        ? "bg-accent/15 text-accent-ink border border-accent/40"
                        : "hover:bg-muted text-text border border-transparent"
                    }`}
                  >
                    <span className="flex items-center gap-2 text-right">
                      {isSelected && <Check className="w-4 h-4 shrink-0" />}
                      <span>{item.group}</span>
                    </span>
                    <span className="rounded-lg bg-muted px-2 py-0.5 text-xs font-extrabold text-text-muted tnum">
                      {item.count.toLocaleString("ar-EG")}
                    </span>
                  </button>
                );
              })}

              {filteredModalGroups.length === 0 && (
                <p className="py-8 text-center text-xs text-text-muted">
                  لا توجد تصنيفات مطابقة
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
