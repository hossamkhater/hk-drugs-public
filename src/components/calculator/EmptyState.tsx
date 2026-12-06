"use client";

import React from "react";
import { SearchX, Pill, RefreshCw, WifiOff } from "lucide-react";

export interface EmptyStateProps {
  type: "no-results" | "offline-empty" | "loading-catalog";
  query?: string;
  onRetrySync?: () => void;
  className?: string;
}

export function EmptyState({
  type,
  query,
  onRetrySync,
  className = "",
}: EmptyStateProps) {
  if (type === "offline-empty") {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-amber-500/40 bg-surface p-8 sm:p-10 text-center shadow-2xs ${className}`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500/12 text-amber-600 dark:text-amber-400 mb-3">
          <WifiOff className="w-7 h-7" />
        </div>
        <h3 className="text-base font-extrabold text-text">
          الدليل المحلي غير محمّل بعد
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-text-muted max-w-sm leading-relaxed">
          للاستخدام لأول مرة بدون إنترنت، يلزم الاتصال بالإنترنت مرة واحدة لتحميل قاعدة الأسعار (~35,929 صنف) وحفظها على جهازك.
        </p>
        {onRetrySync && (
          <button
            type="button"
            onClick={onRetrySync}
            className="mt-4 inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-accent text-accent-foreground text-xs font-extrabold hover:bg-accent/90 active:scale-95 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>إعادة محاولة التحميل</span>
          </button>
        )}
      </div>
    );
  }

  if (type === "loading-catalog") {
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-2xl border border-border bg-surface p-8 sm:p-10 text-center shadow-2xs ${className}`}
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent-ink mb-3">
          <Pill className="w-7 h-7 animate-pulse" />
        </div>
        <h3 className="text-base font-extrabold text-text">
          جاري تجهيز دليل الأسعار المحلي...
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-text-muted max-w-sm leading-relaxed">
          يتم الآن تحميل وفهرسة الأدوية ومستحضرات العناية للعمل بسرعة فائقة وبدون إنترنت.
        </p>
      </div>
    );
  }

  const trimmedQuery = (query || "").trim();

  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface p-8 sm:p-12 text-center shadow-2xs ${className}`}
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/12 text-danger mb-3">
        <SearchX className="w-7 h-7" />
      </div>
      <h3 className="text-base font-extrabold text-text">
        لا توجد نتائج مطابقة
      </h3>
      <p className="mt-1 text-xs sm:text-sm text-text-muted max-w-sm leading-relaxed">
        {trimmedQuery ? (
          <>
            لم يتم العثور على أي صنف يطابق{" "}
            <strong className="text-text">&quot;{trimmedQuery}&quot;</strong>.
            جرّب البحث بجزء من الاسم العربي أو الإنجليزي أو اسم المادة الفعالة أو الشركة، أو اختر &quot;الكل&quot; في الفلاتر.
          </>
        ) : (
          "لم يتم العثور على أصناف مطابقة للتصفية الحالية."
        )}
      </p>
    </div>
  );
}
