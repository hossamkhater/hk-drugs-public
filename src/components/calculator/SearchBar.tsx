"use client";

import React, { useState, useEffect, useRef, ChangeEvent, FormEvent } from "react";
import { Search, X, Loader2 } from "lucide-react";

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (currentValue: string) => void;
  onFocusChange?: (focused: boolean) => void;
  compactOnMobile?: boolean;
  isLoading?: boolean;
  onClear?: () => void;
  placeholder?: string;
  className?: string;
  inputRef?: React.RefObject<HTMLInputElement | null>;
}

/**
 * Mobile-First Instant Catalog Search Bar
 */
export function SearchBar({
  value,
  onChange,
  onSubmit,
  onFocusChange,
  compactOnMobile = false,
  isLoading = false,
  onClear,
  placeholder = "ابحث باسم الدواء (عربي/إنجليزي) أو المادة الفعالة أو الشركة...",
  className = "",
  inputRef,
}: SearchBarProps) {
  const [localValue, setLocalValue] = useState(value);
  const internalInputRef = useRef<HTMLInputElement>(null);
  const resolvedRef = inputRef || internalInputRef;
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const blurTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearPendingDebounce = () => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      if (blurTimerRef.current) {
        clearTimeout(blurTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  useEffect(() => {
    clearPendingDebounce();
    debounceTimerRef.current = setTimeout(() => {
      if (localValue !== value) {
        onChange(localValue);
      }
    }, 150);

    return () => clearPendingDebounce();
  }, [localValue, value, onChange]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setLocalValue(e.target.value);
  };

  const handleFocus = () => {
    if (blurTimerRef.current) {
      clearTimeout(blurTimerRef.current);
      blurTimerRef.current = null;
    }
    onFocusChange?.(true);
  };

  const handleBlur = () => {
    if (blurTimerRef.current) {
      clearTimeout(blurTimerRef.current);
    }
    blurTimerRef.current = setTimeout(() => {
      if (
        typeof document !== "undefined" &&
        document.activeElement !== resolvedRef.current
      ) {
        onFocusChange?.(false);
      }
    }, 100);
  };

  const handleClear = () => {
    clearPendingDebounce();
    setLocalValue("");
    onChange("");
    onClear?.();
    resolvedRef.current?.focus();
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    clearPendingDebounce();
    onChange(localValue);
    onSubmit?.(localValue);
    resolvedRef.current?.blur();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`relative w-full ${className}`}
      role="search"
    >
      <div className="relative flex items-center">
        <div className="absolute right-3.5 flex items-center pointer-events-none text-text-muted">
          {isLoading ? (
            <Loader2 className="w-5 h-5 text-accent-ink animate-spin" />
          ) : (
            <Search className="w-5 h-5 text-accent-ink" />
          )}
        </div>

        <input
          ref={resolvedRef}
          type="search"
          enterKeyHint="search"
          value={localValue}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          className={`w-full ${
            compactOnMobile ? "h-11 md:h-13" : "h-12 sm:h-13"
          } rounded-2xl border border-border bg-surface-elevated pr-11 pl-11 text-sm sm:text-base text-text placeholder:text-text-muted shadow-xs focus:border-accent focus:outline-none focus:ring-3 focus:ring-accent/20 transition-all [&::-webkit-search-cancel-button]:hidden [&::-webkit-search-decoration]:hidden`}
        />

        {localValue && (
          <button
            type="button"
            onPointerDown={(e) => e.preventDefault()}
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleClear}
            className="absolute left-2 flex h-9 w-9 items-center justify-center rounded-xl text-text-muted hover:bg-muted hover:text-text active:scale-95 transition-all touch-manipulation"
            aria-label="مسح نص البحث"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </form>
  );
}
