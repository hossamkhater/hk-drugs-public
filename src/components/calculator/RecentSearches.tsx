"use client";

import React, { useState, useEffect } from "react";
import { History, X, Trash2 } from "lucide-react";
import { HK_PUBLIC_STORAGE_KEYS } from "@/lib/offline/db";

export interface RecentSearchesProps {
  onSelectSearch: (query: string) => void;
  className?: string;
}

const STORAGE_KEY = HK_PUBLIC_STORAGE_KEYS.recentSearches;
const MAX_RECENT_ITEMS = 10;

export function RecentSearches({
  onSelectSearch,
  className = "",
}: RecentSearchesProps) {
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setRecentSearches(parsed.slice(0, MAX_RECENT_ITEMS));
        }
      }
    } catch (e) {
      console.warn("Failed reading recent searches from localStorage", e);
    }
  }, []);

  const handleClearAll = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.warn("Failed clearing recent searches from localStorage", e);
    }
  };

  const handleRemoveOne = (e: React.MouseEvent, queryToRemove: string) => {
    e.stopPropagation();
    const updated = recentSearches.filter((item) => item !== queryToRemove);
    setRecentSearches(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn("Failed updating recent searches in localStorage", e);
    }
  };

  const handleClickItem = (query: string) => {
    const updated = [
      query,
      ...recentSearches.filter((item) => item !== query),
    ].slice(0, MAX_RECENT_ITEMS);
    setRecentSearches(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn("Failed updating recent searches", e);
    }
    onSelectSearch(query);
  };

  if (!isMounted || recentSearches.length === 0) {
    return null;
  }

  return (
    <div className={`space-y-2 ${className}`}>
      <div className="flex items-center justify-between text-xs text-text-muted px-1">
        <div className="flex items-center gap-1.5 font-bold text-text">
          <History className="w-3.5 h-3.5 text-accent-ink" />
          <span>عمليات البحث الأخيرة:</span>
        </div>
        <button
          type="button"
          onClick={handleClearAll}
          className="inline-flex items-center gap-1 text-[11px] text-text-muted hover:text-danger transition-colors"
        >
          <Trash2 className="w-3 h-3" />
          <span>مسح الكل</span>
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {recentSearches.map((query) => (
          <button
            key={query}
            type="button"
            onClick={() => handleClickItem(query)}
            className="group inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface px-2.5 py-1 text-xs font-semibold text-text hover:border-accent hover:text-accent-ink active:scale-95 transition-all shadow-2xs"
          >
            <span>{query}</span>
            <span
              onClick={(e) => handleRemoveOne(e, query)}
              className="rounded-full p-0.5 text-text-muted hover:bg-muted hover:text-danger transition-colors"
              title="إزالة من السجل"
              aria-label={`إزالة ${query}`}
            >
              <X className="w-3 h-3" />
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function recordRecentSearch(query: string): void {
  if (typeof window === "undefined" || typeof localStorage === "undefined") {
    return;
  }

  const trimmed = query.trim();
  if (!trimmed || trimmed.length < 2) return;

  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    let list: string[] = [];
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) list = parsed;
    }
    const updated = [trimmed, ...list.filter((q) => q !== trimmed)].slice(
      0,
      MAX_RECENT_ITEMS
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch (e) {
    console.warn("Failed recording recent search in localStorage", e);
  }
}
